<?php

/**
 * Serverless entry point for Vercel (vercel-php runtime).
 *
 * Only /tmp is writable on Vercel, so Laravel's storage directory is moved
 * there before the framework boots. Every request is routed here by
 * vercel.json and handed to the normal public/index.php front controller.
 */
$storage = '/tmp/storage';

foreach (['framework/cache/data', 'framework/views', 'framework/sessions', 'logs'] as $dir) {
    if (! is_dir("{$storage}/{$dir}")) {
        mkdir("{$storage}/{$dir}", 0755, true);
    }
}

$_ENV['LARAVEL_STORAGE_PATH'] = $_SERVER['LARAVEL_STORAGE_PATH'] = $storage;

require __DIR__.'/../public/index.php';
