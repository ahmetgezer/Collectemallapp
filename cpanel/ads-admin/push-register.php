<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$configPath = __DIR__ . '/config.php';
if (!file_exists($configPath)) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'config.php not found']);
    exit;
}
$cfg = require $configPath;

function json_out(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES);
    exit;
}

function read_body_json(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        throw new RuntimeException('Invalid JSON body');
    }
    return $decoded;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_out(405, ['ok' => false, 'error' => 'Method not allowed']);
}

$expectedKey = (string) ($cfg['push_register_key'] ?? '');
$receivedKey = (string) ($_SERVER['HTTP_X_REGISTER_KEY'] ?? '');
if ($expectedKey === '' || !hash_equals($expectedKey, $receivedKey)) {
    json_out(401, ['ok' => false, 'error' => 'Unauthorized']);
}

try {
    $body = read_body_json();
    $token = trim((string) ($body['token'] ?? ''));
    if ($token === '') {
        throw new RuntimeException('Missing token');
    }
    if (preg_match('/^ExponentPushToken\[[A-Za-z0-9_\-]+\]$/', $token) !== 1) {
        throw new RuntimeException('Invalid Expo push token format');
    }

    $uid = trim((string) ($body['uid'] ?? ''));
    $email = trim((string) ($body['email'] ?? ''));
    $platform = trim((string) ($body['platform'] ?? ''));
    $appVariant = strtolower(trim((string) ($body['appVariant'] ?? 'free')));
    $appVersion = trim((string) ($body['appVersion'] ?? ''));
    $lastSeenAt = trim((string) ($body['lastSeenAt'] ?? ''));
    if ($lastSeenAt === '') {
        $lastSeenAt = gmdate('c');
    }

    $tokensPath = (string) ($cfg['push_tokens_path'] ?? '');
    if ($tokensPath === '') {
        throw new RuntimeException('push_tokens_path missing in config');
    }
    $dir = dirname($tokensPath);
    if (!is_dir($dir) && !mkdir($dir, 0775, true) && !is_dir($dir)) {
        throw new RuntimeException('Failed to create token directory');
    }

    $store = [
        'updatedAt' => gmdate('c'),
        'tokens' => [],
    ];
    if (file_exists($tokensPath)) {
        $raw = file_get_contents($tokensPath);
        if ($raw !== false && trim($raw) !== '') {
            $decoded = json_decode($raw, true);
            if (is_array($decoded)) {
                if (isset($decoded['tokens']) && is_array($decoded['tokens'])) {
                    $store = $decoded;
                } elseif (array_is_list($decoded)) {
                    // Legacy format: token array
                    $map = [];
                    foreach ($decoded as $entry) {
                        if (!is_array($entry)) continue;
                        $tk = trim((string) ($entry['token'] ?? ''));
                        if ($tk !== '') $map[$tk] = $entry;
                    }
                    $store = ['updatedAt' => gmdate('c'), 'tokens' => $map];
                }
            }
        }
    }

    $tokens = is_array($store['tokens'] ?? null) ? $store['tokens'] : [];
    $existing = is_array($tokens[$token] ?? null) ? $tokens[$token] : [];
    $tokens[$token] = [
        'token' => $token,
        'uid' => $uid,
        'email' => $email,
        'platform' => $platform,
        'appVariant' => $appVariant !== '' ? $appVariant : 'free',
        'appVersion' => $appVersion,
        'createdAt' => (string) ($existing['createdAt'] ?? gmdate('c')),
        'lastSeenAt' => $lastSeenAt,
        'updatedAt' => gmdate('c'),
    ];

    $store['tokens'] = $tokens;
    $store['updatedAt'] = gmdate('c');

    $json = json_encode($store, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
    if ($json === false) {
        throw new RuntimeException('Failed to encode token JSON');
    }
    if (file_put_contents($tokensPath, $json . PHP_EOL) === false) {
        throw new RuntimeException('Failed to write token registry');
    }

    json_out(200, ['ok' => true, 'count' => count($tokens)]);
} catch (Throwable $e) {
    json_out(400, ['ok' => false, 'error' => $e->getMessage()]);
}
