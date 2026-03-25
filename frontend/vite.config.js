import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [
        react(),
        // VitePWA disabled for build - enable for production PWA
        // VitePWA plugin has Windows path issue with spaces
    ],
    optimizeDeps: {
        exclude: ['pako', 'fast-png']
    },
    server: {
        port: 5176,
        open: true,
        proxy: {
            '/api': {
                target: 'http://localhost:3555',
                changeOrigin: true,
                secure: false,
            },
        },
    },
})
