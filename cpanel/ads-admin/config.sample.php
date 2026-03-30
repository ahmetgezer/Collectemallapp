<?php
/**
 * Copy this file as config.php and edit values for your hosting.
 */

return [
    // Admin login credentials for panel
    'admin_user' => 'admin',
    // Generate with: password_hash('your-strong-password', PASSWORD_DEFAULT)
    'admin_pass_hash' => '$2y$10$replace_with_password_hash',

    // Absolute path to ads root on your hosting
    // Example: /home/username/public_html/ads
    'ads_root' => '/home/username/public_html/ads',

    // Public base URL for ads folder
    'ads_public_base_url' => 'https://collectemallapp.com/ads',

    // File where unified ads config is stored
    // Usually: /home/username/public_html/ads/ads.json
    'ads_config_path' => '/home/username/public_html/ads/ads.json',

    // Where panel keeps snapshots for rollback
    // Example: /home/username/private/ads-history
    'history_dir' => '/home/username/private/ads-history',

    // Allowed upload folders inside /ads
    'allowed_folders' => ['news_ads', 'library_ads', 'recommendation_ads'],

    // Push token registry file (JSON). Must be writable by PHP.
    // Example: /home/username/private/push-tokens.json
    'push_tokens_path' => '/home/username/private/push-tokens.json',

    // Shared secret for app -> push-register endpoint
    // Put same value into app env: PUSH_REGISTER_KEY / EXPO_PUBLIC_PUSH_REGISTER_KEY
    'push_register_key' => 'replace-with-long-random-secret',
];
