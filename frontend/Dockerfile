#stage 1 compile stuff
FROM node:20 AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

#stage 2 upload the compile stuff on nginx image
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html