FROM mcr.microsoft.com/devcontainers/javascript-node:24

USER root
RUN TERM=xterm /bin/bash -c "$(curl -fsSL https://php.new/install/linux/8.4)" -- --silent

RUN mkdir -p /home/node/.config && \
    mv /root/.config/herd-lite /home/node/.config/herd-lite && \
    chown -R node:node /home/node/.config/herd-lite

USER node

RUN mkdir /home/node/app
RUN git config --global credential.helper 'cache --timeout=10800'

ENV PATH="/home/node/.config/herd-lite/bin:${PATH}"