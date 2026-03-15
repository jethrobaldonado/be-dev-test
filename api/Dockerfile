FROM node:24-alpine

WORKDIR /app

COPY package.json yarn.lock ./
COPY api/package.json ./api/

RUN yarn install

COPY . .

WORKDIR /app/api

EXPOSE 3000

CMD ["sh", "-c", "yarn db:push && yarn import:customers && yarn start"]