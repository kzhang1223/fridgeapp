FROM node:24-alpine

ENV NEXT_TELEMETRY_DISABLED=1

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

RUN SKIP_ENV_VALIDATION=1 npm run build

EXPOSE 3000

CMD ["npm", "start"]
