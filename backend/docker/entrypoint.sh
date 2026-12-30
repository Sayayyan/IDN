#!/bin/sh
set -eu

cd /var/www/html

mkdir -p \
    storage/app/private \
    storage/app/public \
    storage/framework/cache/data \
    storage/framework/cache/locks \
    storage/framework/sessions \
    storage/framework/views \
    storage/logs \
    bootstrap/cache

# Always rebuild the cached config from the current environment.
rm -f bootstrap/cache/config.php

# Generate an application key once and keep it in the persistent storage volume.
if [ -z "${APP_KEY:-}" ]; then
    KEY_FILE="storage/app/.app_key"

    if [ ! -s "$KEY_FILE" ]; then
        echo "APP_KEY is not set; generating a new application key..."
        php artisan key:generate --show > "$KEY_FILE"
        chmod 600 "$KEY_FILE"
    fi

    APP_KEY="$(cat "$KEY_FILE")"
    export APP_KEY
fi

chown -R www-data:www-data storage bootstrap/cache

echo "Waiting for the database to accept connections..."
until php -r '
    try {
        new PDO(
            "mysql:host=".getenv("DB_HOST").";port=".getenv("DB_PORT").";dbname=".getenv("DB_DATABASE"),
            (string) getenv("DB_USERNAME"),
            (string) getenv("DB_PASSWORD"),
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_TIMEOUT => 3]
        );
        exit(0);
    } catch (Throwable $exception) {
        exit(1);
    }
'; do
    sleep 2
done

php artisan migrate --force

# Seed the initial content and accounts once, on the first boot of the volume.
if [ ! -f storage/app/.seeded ]; then
    echo "Seeding initial database content..."
    php artisan db:seed --force
    touch storage/app/.seeded
fi

php artisan storage:link --force >/dev/null 2>&1 || true
php artisan config:cache
php artisan view:cache >/dev/null 2>&1 || true

chown -R www-data:www-data storage bootstrap/cache

exec "$@"
