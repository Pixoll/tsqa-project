FROM node:22-bookworm-slim AS build

WORKDIR /app

RUN apt-get update && apt-get install -y curl

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

CMD ["npm", "run", "preview", "--", "--host"]
