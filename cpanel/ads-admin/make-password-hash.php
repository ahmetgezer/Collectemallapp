<?php
declare(strict_types=1);

/**
 * Usage:
 *   php make-password-hash.php "your-strong-password"
 */

if (PHP_SAPI !== 'cli') {
    echo "Run from CLI only.\n";
    exit(1);
}

$pass = $argv[1] ?? '';
if ($pass === '') {
    echo "Provide password.\n";
    exit(1);
}

echo password_hash($pass, PASSWORD_DEFAULT) . PHP_EOL;
