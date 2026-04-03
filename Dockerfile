FROM php:8.4-cli

RUN apt-get update && apt-get install -y \
        postgresql-client \
        libpq-dev \
        unzip \
    && docker-php-ext-install pdo pdo_pgsql \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /var/www

COPY backend/ .
COPY set-up.sql ./set-up.sql

RUN composer install --no-dev --optimize-autoloader

RUN chmod -R 775 storage bootstrap/cache

EXPOSE 8000

CMD cp .env.example .env \
    && php artisan migrate --force \
    && PGPASSWORD=password psql -h postgres -U postgres -d fridge_app -f /var/www/set-up.sql \
    && exec php artisan serve --host=0.0.0.0 --port=8000
