FROM mcr.microsoft.com/devcontainers/javascript-node:24

USER root

RUN sudo apt-get update && sudo apt-get install -y gh

RUN sudo apt-get update && sudo apt-get install -y php8.4 composer php-xml php-pcov php-pgsql

USER node

RUN mkdir -p /home/node/app

RUN composer global require laravel/installer

ENV PATH="/home/node/.composer/vendor/bin/:${PATH}"
