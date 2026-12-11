import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from "path";

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '')
    return {
        server: {
            port: parseInt(env.VITE_PORT),
            https: false,
            open: true,
        },
        build: {
            outDir: 'build',
            sourcemap: false,
            minify: 'esbuild',
        },
        optimizeDeps: {
            include: [
                '@emotion/react',
                '@emotion/styled',
                '@mui/material/Tooltip',
            ],
        },
        plugins: [
            react({
                jsxImportSource: '@emotion/react',
                babel: {
                    plugins: ['@emotion/babel-plugin'],
                },
            }),
        ],
        resolve: {
            alias: {
                "@": path.resolve(__dirname, "./src"),
                "@pages": path.resolve(__dirname, "./src/pages"),
                "@components": path.resolve(__dirname, "./src/components"),
                "@hooks": path.resolve(__dirname, "./src/hooks"),
                "@utils": path.resolve(__dirname, "./src/utils"),
                "@redux": path.resolve(__dirname, "./src/redux"),
                "@assets": path.resolve(__dirname, "./src/assets"),
                "@constants": path.resolve(__dirname, "./src/constants"),
            }
        },
    }
})