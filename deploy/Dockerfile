# Сервер «Задворок»: правила берёт из src/ (state.js и данные), без сторонних пакетов
FROM node:24-alpine
WORKDIR /app
COPY package.json ./
COPY server ./server
COPY src ./src
ENV HOST=0.0.0.0 PORT=8080 DB=/data/zadvorki.sqlite TRUST_PROXY=1
EXPOSE 8080
CMD ["node", "--disable-warning=ExperimentalWarning", "server/index.js"]
