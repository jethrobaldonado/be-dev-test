FROM node:24-alpine

WORKDIR /app

COPY package.json ./

COPY . .

RUN yarn

EXPOSE 3000

CMD ["npx", "tsx", "watch", "app.ts"]