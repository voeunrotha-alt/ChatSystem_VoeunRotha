#!/usr/bin/env bash
set -e

cd /var/www/html

echo "Starting Laravel container..."

if [ ! -f ".env" ]; then
    echo ".env file not found inside laravel-app."
    echo "Please create laravel-app/.env"
    exit 1
fi

if [ ! -d "vendor" ]; then
    echo "Installing Composer packages..."
    composer install --no-interaction --prefer-dist
fi

DB_HOST=$(grep -E '^DB_HOST=' .env | cut -d= -f2- | tr -d '\r')
DB_USERNAME=$(grep -E '^DB_USERNAME=' .env | cut -d= -f2- | tr -d '\r')
DB_PASSWORD=$(grep -E '^DB_PASSWORD=' .env | cut -d= -f2- | tr -d '\r')
DB_DATABASE=$(grep -E '^DB_DATABASE=' .env | cut -d= -f2- | tr -d '\r')

echo "Waiting for MySQL (${DB_HOST}/${DB_DATABASE})..."
for i in $(seq 1 30); do
  if php -r "try { new PDO('mysql:host=${DB_HOST};port=3306;dbname=${DB_DATABASE}', '${DB_USERNAME}', '${DB_PASSWORD}', [PDO::ATTR_TIMEOUT => 2]); exit(0); } catch (Throwable \$e) { exit(1); }"; then
    echo "MySQL is ready."
    break
  fi
  if [ "$i" -eq 30 ]; then
    echo "MySQL did not become ready in time."
    exit 1
  fi
  sleep 2
done

php artisan config:clear || true

echo "Running migrations..."
php artisan migrate --force

echo "Seeding demo user..."
php artisan db:seed --force || true

php artisan cache:clear || true

echo "Starting Laravel server..."
exec php artisan serve --host=0.0.0.0 --port=8000
