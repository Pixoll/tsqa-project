FROM node:22-alpine AS build

WORKDIR /app

RUN npm i -g newman

COPY api.postman_collection.json .
COPY api.postman_environment.json .

CMD ["newman", "run", "api.postman_collection.json", "-e", "api.postman_environment.json"]
