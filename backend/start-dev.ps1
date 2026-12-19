# Starts the Laravel dev server with multiple PHP workers.
#
# `php artisan serve` is single-threaded by default on Windows, so every
# concurrent request (a page load hits 3-5 endpoints) queues behind the
# previous one and the frontend feels like it "hangs". Setting
# PHP_CLI_SERVER_WORKERS spawns a worker pool instead.
#
# Usage:  powershell -File start-dev.ps1   (or right-click > Run with PowerShell)

$env:PHP_CLI_SERVER_WORKERS = "8"
php artisan serve --host=127.0.0.1 --port=8000
