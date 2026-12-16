import { defineConfig } from 'vite';
// /api — сервер игры (npm run server, порт 4650)
export default defineConfig({ base: './', build: { chunkSizeWarningLimit: 1200 }, server: { proxy: { '/api': 'http://127.0.0.1:4650' } } });
