<?php
declare(strict_types=1);

session_start();

$configPath = __DIR__ . '/config.php';
if (!file_exists($configPath)) {
    http_response_code(500);
    echo "config.php not found. Copy config.sample.php to config.php and edit it.";
    exit;
}

$cfg = require $configPath;

function h(string $v): string
{
    return htmlspecialchars($v, ENT_QUOTES, 'UTF-8');
}

function is_assoc_array($value): bool
{
    return is_array($value) && array_keys($value) !== range(0, count($value) - 1);
}

function read_json_file(string $filePath): array
{
    if (!file_exists($filePath)) {
        throw new RuntimeException("JSON file not found: {$filePath}");
    }
    $raw = file_get_contents($filePath);
    if ($raw === false) {
        throw new RuntimeException("Failed to read file: {$filePath}");
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded) || !is_assoc_array($decoded)) {
        throw new RuntimeException("Invalid JSON object: {$filePath}");
    }
    return $decoded;
}

function write_json_file(string $filePath, array $data): void
{
    $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
    if ($json === false) {
        throw new RuntimeException('Failed to encode JSON');
    }
    $ok = file_put_contents($filePath, $json . PHP_EOL);
    if ($ok === false) {
        throw new RuntimeException("Failed to write file: {$filePath}");
    }
}

function safe_basename(string $name): string
{
    $name = trim($name);
    $name = preg_replace('/[^a-zA-Z0-9._-]+/', '-', $name) ?? '';
    $name = preg_replace('/-+/', '-', $name) ?? '';
    $name = trim($name, '-');
    return $name;
}

function ensure_dir(string $dir): void
{
    if (!is_dir($dir)) {
        if (!mkdir($dir, 0775, true) && !is_dir($dir)) {
            throw new RuntimeException("Failed to create directory: {$dir}");
        }
    }
}

function now_stamp(): string
{
    return str_replace([':', '.'], '-', date('c'));
}

function create_snapshot(array $cfg, string $action, string $note, array $adsConfig): string
{
    $historyDir = (string) $cfg['history_dir'];
    ensure_dir($historyDir);
    $fileName = now_stamp() . '-' . $action . '.json';
    $payload = [
        'meta' => [
            'action' => $action,
            'note' => $note,
            'actor' => (string) ($cfg['admin_user'] ?? 'admin'),
            'createdAt' => gmdate('c'),
        ],
        'config' => $adsConfig,
    ];
    write_json_file($historyDir . '/' . $fileName, $payload);
    return $fileName;
}

function list_snapshots(string $historyDir): array
{
    if (!is_dir($historyDir)) {
        return [];
    }
    $all = scandir($historyDir);
    if (!is_array($all)) {
        return [];
    }
    $files = array_values(array_filter($all, static function ($item): bool {
        return is_string($item) && str_ends_with($item, '.json');
    }));
    rsort($files, SORT_STRING);
    $rows = [];
    foreach (array_slice($files, 0, 50) as $file) {
        $full = $historyDir . '/' . $file;
        $row = [
            'file' => $file,
            'action' => '-',
            'createdAt' => '-',
            'version' => '-',
            'note' => '',
        ];
        $raw = @file_get_contents($full);
        if ($raw !== false) {
            $decoded = json_decode($raw, true);
            if (is_array($decoded)) {
                $row['action'] = (string) ($decoded['meta']['action'] ?? '-');
                $row['createdAt'] = (string) ($decoded['meta']['createdAt'] ?? '-');
                $row['version'] = (string) ($decoded['config']['version'] ?? '-');
                $row['note'] = (string) ($decoded['meta']['note'] ?? '');
            }
        }
        $rows[] = $row;
    }
    return $rows;
}

function next_version($current)
{
    if (is_int($current) || is_float($current)) {
        return $current + 1;
    }
    if (is_string($current)) {
        if (preg_match('/^\d+$/', $current) === 1) {
            return (string) (((int) $current) + 1);
        }
        if (preg_match('/^\d+\.\d+\.\d+$/', $current) === 1) {
            [$ma, $mi, $pa] = array_map('intval', explode('.', $current));
            return "{$ma}.{$mi}." . ($pa + 1);
        }
    }
    return (string) time();
}

function load_push_store(string $tokensPath): array
{
    $default = ['updatedAt' => gmdate('c'), 'tokens' => []];
    if ($tokensPath === '') return $default;
    if (!file_exists($tokensPath)) return $default;
    $raw = @file_get_contents($tokensPath);
    if ($raw === false || trim($raw) === '') return $default;
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) return $default;
    if (isset($decoded['tokens']) && is_array($decoded['tokens'])) {
        return [
            'updatedAt' => (string) ($decoded['updatedAt'] ?? gmdate('c')),
            'tokens' => $decoded['tokens'],
        ];
    }
    if (array_is_list($decoded)) {
        $map = [];
        foreach ($decoded as $entry) {
            if (!is_array($entry)) continue;
            $tk = trim((string) ($entry['token'] ?? ''));
            if ($tk !== '') $map[$tk] = $entry;
        }
        return ['updatedAt' => gmdate('c'), 'tokens' => $map];
    }
    return $default;
}

function save_push_store(string $tokensPath, array $store): void
{
    if ($tokensPath === '') throw new RuntimeException('push_tokens_path missing');
    $dir = dirname($tokensPath);
    ensure_dir($dir);
    $store['updatedAt'] = gmdate('c');
    $json = json_encode($store, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
    if ($json === false) throw new RuntimeException('Failed to encode push token store');
    if (file_put_contents($tokensPath, $json . PHP_EOL) === false) {
        throw new RuntimeException('Failed to save push token store');
    }
}

function expo_send_chunk(array $messages): array
{
    $endpoint = 'https://exp.host/--/api/v2/push/send';
    $payload = json_encode($messages, JSON_UNESCAPED_SLASHES);
    if ($payload === false) {
        throw new RuntimeException('Failed to encode push payload');
    }

    if (function_exists('curl_init')) {
        $ch = curl_init($endpoint);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Accept: application/json'],
            CURLOPT_POSTFIELDS => $payload,
            CURLOPT_TIMEOUT => 20,
        ]);
        $res = curl_exec($ch);
        if ($res === false) {
            $err = curl_error($ch);
            curl_close($ch);
            throw new RuntimeException('Expo push request failed: ' . $err);
        }
        $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        $decoded = json_decode($res, true);
        if (!is_array($decoded)) {
            throw new RuntimeException('Invalid Expo push response');
        }
        if ($httpCode < 200 || $httpCode >= 300) {
            $msg = (string) ($decoded['errors'][0]['message'] ?? ('HTTP ' . $httpCode));
            throw new RuntimeException('Expo push error: ' . $msg);
        }
        return $decoded;
    }

    $opts = [
        'http' => [
            'method' => 'POST',
            'header' => "Content-Type: application/json\r\nAccept: application/json\r\n",
            'content' => $payload,
            'timeout' => 20,
        ],
    ];
    $ctx = stream_context_create($opts);
    $res = @file_get_contents($endpoint, false, $ctx);
    if ($res === false) throw new RuntimeException('Expo push request failed');
    $decoded = json_decode($res, true);
    if (!is_array($decoded)) throw new RuntimeException('Invalid Expo push response');
    return $decoded;
}

function require_login(array $cfg): void
{
    if (!empty($_SESSION['ads_admin_ok'])) {
        return;
    }
    if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['action'] ?? '') === 'login') {
        $u = (string) ($_POST['user'] ?? '');
        $p = (string) ($_POST['pass'] ?? '');
        $ok = hash_equals((string) $cfg['admin_user'], $u)
            && password_verify($p, (string) $cfg['admin_pass_hash']);
        if ($ok) {
            $_SESSION['ads_admin_ok'] = true;
            header('Location: ' . $_SERVER['PHP_SELF']);
            exit;
        }
        $_SESSION['login_error'] = 'Invalid credentials';
        header('Location: ' . $_SERVER['PHP_SELF']);
        exit;
    }

    $err = (string) ($_SESSION['login_error'] ?? '');
    unset($_SESSION['login_error']);
    ?>
    <!doctype html>
    <html lang="en">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>Ads Admin Login</title>
      <style>
        body { font-family: Arial, sans-serif; background: #0f1221; color: #fff; margin: 0; }
        .card { max-width: 420px; margin: 80px auto; padding: 20px; background: #171b31; border: 1px solid #2a3258; border-radius: 12px; }
        input { width: 100%; padding: 10px; margin: 8px 0; border-radius: 8px; border: 1px solid #2a3258; background: #101427; color: #fff; }
        button { width: 100%; padding: 10px; border-radius: 8px; border: 0; background: #5c8dff; color: #fff; font-weight: 600; cursor: pointer; }
        .err { color: #ff8b8b; font-size: 13px; }
      </style>
    </head>
    <body>
      <div class="card">
        <h2>Collect 'Em All Ads Admin</h2>
        <?php if ($err !== ''): ?>
          <p class="err"><?php echo h($err); ?></p>
        <?php endif; ?>
        <form method="post">
          <input type="hidden" name="action" value="login" />
          <label>User</label>
          <input type="text" name="user" required />
          <label>Password</label>
          <input type="password" name="pass" required />
          <button type="submit">Login</button>
        </form>
      </div>
    </body>
    </html>
    <?php
    exit;
}

require_login($cfg);

$status = '';
$statusType = 'ok';

try {
    ensure_dir((string) $cfg['ads_root']);
    ensure_dir((string) $cfg['history_dir']);
    if (!file_exists((string) $cfg['ads_config_path'])) {
        write_json_file((string) $cfg['ads_config_path'], ['version' => 1]);
    }
    $adsConfig = read_json_file((string) $cfg['ads_config_path']);
} catch (Throwable $e) {
    http_response_code(500);
    echo 'Configuration error: ' . h($e->getMessage());
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = (string) ($_POST['action'] ?? '');

    try {
        if ($action === 'logout') {
            session_destroy();
            header('Location: ' . $_SERVER['PHP_SELF']);
            exit;
        }

        if ($action === 'save_json') {
            $raw = (string) ($_POST['json'] ?? '');
            $decoded = json_decode($raw, true);
            if (!is_array($decoded) || !is_assoc_array($decoded)) {
                throw new RuntimeException('JSON must be an object');
            }
            create_snapshot($cfg, 'save', 'manual save', $adsConfig);
            write_json_file((string) $cfg['ads_config_path'], $decoded);
            $adsConfig = $decoded;
            $status = 'Draft saved';
        } elseif ($action === 'publish') {
            $raw = (string) ($_POST['json'] ?? '');
            $decoded = json_decode($raw, true);
            if (!is_array($decoded) || !is_assoc_array($decoded)) {
                throw new RuntimeException('JSON must be an object');
            }
            create_snapshot($cfg, 'publish-before', 'before publish', $adsConfig);
            $customVersion = trim((string) ($_POST['custom_version'] ?? ''));
            $decoded['version'] = $customVersion !== '' ? $customVersion : next_version($decoded['version'] ?? null);
            $decoded['updatedAt'] = gmdate('c');
            write_json_file((string) $cfg['ads_config_path'], $decoded);
            create_snapshot($cfg, 'publish-after', 'after publish', $decoded);
            $adsConfig = $decoded;
            $status = 'Published. Version: ' . (string) $decoded['version'];
        } elseif ($action === 'rollback') {
            $file = safe_basename((string) ($_POST['snapshot_file'] ?? ''));
            if ($file === '' || !str_ends_with($file, '.json')) {
                throw new RuntimeException('Invalid snapshot file');
            }
            $full = rtrim((string) $cfg['history_dir'], '/') . '/' . $file;
            if (!file_exists($full)) {
                throw new RuntimeException('Snapshot file not found');
            }
            $snapshot = read_json_file($full);
            if (!isset($snapshot['config']) || !is_array($snapshot['config']) || !is_assoc_array($snapshot['config'])) {
                throw new RuntimeException('Snapshot config invalid');
            }
            create_snapshot($cfg, 'rollback-before', 'before rollback', $adsConfig);
            $restored = $snapshot['config'];
            $restored['updatedAt'] = gmdate('c');
            $restored['rollbackFrom'] = $file;
            write_json_file((string) $cfg['ads_config_path'], $restored);
            create_snapshot($cfg, 'rollback-after', 'after rollback', $restored);
            $adsConfig = $restored;
            $status = 'Rollback done: ' . $file;
        } elseif ($action === 'upload_image') {
            $folder = (string) ($_POST['folder'] ?? '');
            if (!in_array($folder, $cfg['allowed_folders'], true)) {
                throw new RuntimeException('Invalid upload folder');
            }
            if (!isset($_FILES['image']) || !is_array($_FILES['image'])) {
                throw new RuntimeException('No image selected');
            }
            $file = $_FILES['image'];
            if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
                throw new RuntimeException('Upload failed with error code: ' . (string) ($file['error'] ?? -1));
            }
            $tmp = (string) ($file['tmp_name'] ?? '');
            if ($tmp === '' || !is_uploaded_file($tmp)) {
                throw new RuntimeException('Invalid uploaded file');
            }
            $orig = safe_basename((string) ($_POST['file_name'] ?? ''));
            if ($orig === '') {
                $orig = safe_basename((string) ($file['name'] ?? ''));
            }
            if ($orig === '') {
                $orig = 'ad-' . time() . '.png';
            }
            $ext = strtolower(pathinfo($orig, PATHINFO_EXTENSION));
            if (!in_array($ext, ['png', 'jpg', 'jpeg', 'webp'], true)) {
                throw new RuntimeException('Only PNG/JPG/WEBP are allowed');
            }
            $targetDir = rtrim((string) $cfg['ads_root'], '/') . '/' . $folder;
            ensure_dir($targetDir);
            $targetPath = $targetDir . '/' . $orig;
            if (!move_uploaded_file($tmp, $targetPath)) {
                throw new RuntimeException('Failed to move uploaded file');
            }
            @chmod($targetPath, 0664);
            $url = rtrim((string) $cfg['ads_public_base_url'], '/') . '/' . $folder . '/' . $orig;
            $status = 'Image uploaded: ' . $url;
        } elseif ($action === 'send_push') {
            $title = trim((string) ($_POST['push_title'] ?? ''));
            $body = trim((string) ($_POST['push_body'] ?? ''));
            $variant = strtolower(trim((string) ($_POST['push_variant'] ?? 'all')));
            $deepLink = trim((string) ($_POST['push_deeplink'] ?? ''));
            if ($title === '' || $body === '') {
                throw new RuntimeException('Push title and body are required');
            }
            if (!in_array($variant, ['all', 'free', 'pro'], true)) {
                $variant = 'all';
            }

            $tokensPath = (string) ($cfg['push_tokens_path'] ?? '');
            if ($tokensPath === '') {
                throw new RuntimeException('push_tokens_path missing in config.php');
            }
            $store = load_push_store($tokensPath);
            $tokenMap = is_array($store['tokens'] ?? null) ? $store['tokens'] : [];
            if (count($tokenMap) === 0) {
                throw new RuntimeException('No registered push tokens found');
            }

            $messages = [];
            $tokenToMeta = [];
            foreach ($tokenMap as $token => $meta) {
                $tk = trim((string) $token);
                if ($tk === '') continue;
                if (preg_match('/^ExponentPushToken\[[A-Za-z0-9_\-]+\]$/', $tk) !== 1) continue;
                $metaVariant = strtolower(trim((string) ($meta['appVariant'] ?? 'free')));
                if ($variant !== 'all' && $metaVariant !== $variant) continue;
                $msgData = [
                    'type' => 'admin_broadcast',
                    'sentAt' => gmdate('c'),
                    'variant' => $variant,
                ];
                if ($deepLink !== '') {
                    $msgData['deeplink'] = $deepLink;
                }
                $messages[] = [
                    'to' => $tk,
                    'title' => $title,
                    'body' => $body,
                    'sound' => 'default',
                    'channelId' => 'default',
                    'priority' => 'high',
                    'data' => $msgData,
                ];
                $tokenToMeta[$tk] = is_array($meta) ? $meta : [];
            }

            if (count($messages) === 0) {
                throw new RuntimeException('No tokens matched selected target');
            }

            $chunks = array_chunk($messages, 100);
            $sent = 0;
            $errors = 0;
            $invalidTokens = [];
            $errorReasons = [];

            foreach ($chunks as $chunk) {
                $response = expo_send_chunk($chunk);
                $dataRows = is_array($response['data'] ?? null) ? $response['data'] : [];
                foreach ($dataRows as $idx => $row) {
                    $msgToken = (string) ($chunk[$idx]['to'] ?? '');
                    $rowStatus = (string) ($row['status'] ?? '');
                    if ($rowStatus === 'ok') {
                        $sent++;
                        continue;
                    }
                    $errors++;
                    $msg = trim((string) ($row['message'] ?? ''));
                    $detailError = strtolower((string) ($row['details']['error'] ?? ''));
                    if ($detailError !== '' || $msg !== '') {
                        $errorReasons[] = trim(($detailError !== '' ? $detailError : '') . ($msg !== '' ? ' ' . $msg : ''));
                    }
                    if ($detailError === 'devicenotregistered' && $msgToken !== '') {
                        $invalidTokens[] = $msgToken;
                    }
                }
            }

            $invalidTokens = array_values(array_unique($invalidTokens));
            if (count($invalidTokens) > 0) {
                foreach ($invalidTokens as $tk) {
                    unset($tokenMap[$tk]);
                }
                $store['tokens'] = $tokenMap;
                save_push_store($tokensPath, $store);
            }

            $reasonText = '';
            if (count($errorReasons) > 0) {
                $uniqReasons = array_slice(array_values(array_unique($errorReasons)), 0, 3);
                $reasonText = ' | reasons: ' . implode(' ; ', $uniqReasons);
            }
            $status = sprintf(
                'Push sent. Target: %s, total: %d, success: %d, errors: %d, removed invalid: %d%s',
                strtoupper($variant),
                count($messages),
                $sent,
                $errors,
                count($invalidTokens),
                $reasonText
            );
        }
    } catch (Throwable $e) {
        $status = $e->getMessage();
        $statusType = 'err';
    }
}

$jsonPretty = json_encode($adsConfig, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) ?: '{}';
$snapshots = list_snapshots((string) $cfg['history_dir']);
$versionText = (string) ($adsConfig['version'] ?? '-');
$pushStore = load_push_store((string) ($cfg['push_tokens_path'] ?? ''));
$tokenCount = count(is_array($pushStore['tokens'] ?? null) ? $pushStore['tokens'] : []);
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Collect 'Em All - Ads Admin (cPanel)</title>
  <style>
    :root { --bg:#0f1221; --p:#171b31; --line:#2a3258; --txt:#e8edff; --mut:#9aa4d3; --a:#5c8dff; --err:#ff8b8b; --ok:#67d39b; }
    * { box-sizing:border-box; }
    body { margin:0; background:var(--bg); color:var(--txt); font-family:Arial,sans-serif; }
    .shell { max-width:1200px; margin:0 auto; padding:18px; }
    .head { display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:10px; }
    .head h1 { margin:0; font-size:22px; }
    .layout { display:grid; grid-template-columns:1fr 360px; gap:14px; }
    .card { background:var(--p); border:1px solid var(--line); border-radius:12px; overflow:hidden; }
    .cardHead { padding:10px; border-bottom:1px solid var(--line); display:flex; justify-content:space-between; align-items:center; gap:8px; }
    .tools { display:flex; gap:6px; flex-wrap:wrap; }
    input, button, select, textarea { border:1px solid var(--line); border-radius:8px; background:#101427; color:var(--txt); }
    input, select { padding:8px 10px; }
    button { padding:8px 10px; cursor:pointer; background:#1a2346; }
    button.primary { background:var(--a); border-color:var(--a); color:#fff; }
    textarea { width:100%; min-height:560px; padding:10px; resize:vertical; font-family:Consolas,monospace; font-size:13px; line-height:1.45; border:0; border-top:1px solid var(--line); }
    .status { margin-bottom:10px; padding:10px; border-radius:10px; border:1px solid var(--line); background:#111833; }
    .status.ok { color:var(--ok); }
    .status.err { color:var(--err); border-color:#5c2f3f; }
    table { width:100%; border-collapse:collapse; font-size:12px; }
    th, td { border-bottom:1px solid var(--line); padding:8px; text-align:left; vertical-align:top; }
    th { color:var(--mut); }
    .sub { color:var(--mut); font-size:12px; }
    .uploadBox { padding:10px; border-bottom:1px solid var(--line); display:grid; gap:8px; }
    @media (max-width: 1024px) { .layout { grid-template-columns:1fr; } textarea { min-height:380px; } }
  </style>
</head>
<body>
  <div class="shell">
    <div class="head">
      <h1>Collect 'Em All Ads Admin (cPanel)</h1>
      <form method="post" style="margin:0;">
        <input type="hidden" name="action" value="logout" />
        <button type="submit">Logout</button>
      </form>
    </div>

    <?php if ($status !== ''): ?>
      <div class="status <?php echo h($statusType); ?>"><?php echo h($status); ?></div>
    <?php endif; ?>

    <div class="layout">
      <section class="card">
        <div class="cardHead">
          <strong>ads.json editor</strong>
          <span class="sub">Current version: <?php echo h($versionText); ?></span>
        </div>
        <form method="post">
          <input type="hidden" name="action" value="save_json" />
          <div class="tools" style="padding:10px;">
            <button type="submit">Save draft</button>
          </div>
          <textarea name="json"><?php echo h($jsonPretty); ?></textarea>
        </form>
        <form method="post" style="padding:10px; border-top:1px solid var(--line); display:flex; gap:8px; flex-wrap:wrap;">
          <input type="hidden" name="action" value="publish" />
          <input type="hidden" name="json" value="<?php echo h($jsonPretty); ?>" id="publishJsonMirror" />
          <input type="text" name="custom_version" placeholder="Custom version (optional)" />
          <button type="submit" class="primary" onclick="syncJson()">Publish</button>
        </form>
      </section>

      <aside class="card">
        <div class="cardHead"><strong>Image upload</strong></div>
        <form method="post" enctype="multipart/form-data" class="uploadBox">
          <input type="hidden" name="action" value="upload_image" />
          <select name="folder" required>
            <?php foreach ($cfg['allowed_folders'] as $f): ?>
              <option value="<?php echo h((string) $f); ?>"><?php echo h((string) $f); ?></option>
            <?php endforeach; ?>
          </select>
          <input type="text" name="file_name" placeholder="file-name.png (optional)" />
          <input type="file" name="image" accept="image/png,image/jpeg,image/webp" required />
          <button type="submit" class="primary">Upload image</button>
        </form>

        <div class="cardHead">
          <strong>Push notification</strong>
          <span class="sub">Registered tokens: <?php echo h((string) $tokenCount); ?></span>
        </div>
        <form method="post" class="uploadBox">
          <input type="hidden" name="action" value="send_push" />
          <input type="text" name="push_title" placeholder="Title" required />
          <input type="text" name="push_body" placeholder="Body" required />
          <select name="push_variant">
            <option value="all">All users</option>
            <option value="free">Free users</option>
            <option value="pro">Pro users</option>
          </select>
          <input type="text" name="push_deeplink" placeholder="Deep link (optional) e.g. celapp://library" />
          <button type="submit" class="primary">Send push</button>
          <div class="sub">App endpoint: /ads-admin/push-register.php</div>
        </form>

        <div class="cardHead"><strong>History / rollback</strong></div>
        <div style="max-height:430px; overflow:auto;">
          <table>
            <thead>
              <tr><th>When</th><th>Action</th><th>Version</th><th></th></tr>
            </thead>
            <tbody>
            <?php if (count($snapshots) === 0): ?>
              <tr><td colspan="4">No snapshots yet.</td></tr>
            <?php else: ?>
              <?php foreach ($snapshots as $row): ?>
                <tr>
                  <td><?php echo h((string) $row['createdAt']); ?></td>
                  <td><?php echo h((string) $row['action']); ?></td>
                  <td><?php echo h((string) $row['version']); ?></td>
                  <td>
                    <form method="post" style="margin:0;">
                      <input type="hidden" name="action" value="rollback" />
                      <input type="hidden" name="snapshot_file" value="<?php echo h((string) $row['file']); ?>" />
                      <button type="submit">Rollback</button>
                    </form>
                  </td>
                </tr>
              <?php endforeach; ?>
            <?php endif; ?>
            </tbody>
          </table>
        </div>
      </aside>
    </div>
  </div>
  <script>
    function syncJson() {
      const ta = document.querySelector('textarea[name="json"]');
      const input = document.getElementById('publishJsonMirror');
      if (ta && input) input.value = ta.value;
    }
  </script>
</body>
</html>
