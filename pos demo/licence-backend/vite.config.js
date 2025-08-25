import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.js'],
            refresh: true,
        }),
    ],
    server: {
        port: 8000,
        strictPort: false,
        host: '127.0.0.1',
        hmr: {
            port: 8000,
            host: '127.0.0.1'
        }
    }
});
