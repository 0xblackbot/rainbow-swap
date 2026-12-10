import react from '@vitejs/plugin-react';
import {Buffer} from 'node:buffer';
import {visualizer} from 'rollup-plugin-visualizer';
import {defineConfig} from 'vite';
import type {Plugin} from 'vite';
import mkcert from 'vite-plugin-mkcert';
import Terminal from 'vite-plugin-terminal';

// eslint-disable-next-line import/extensions -- Node's native config loader needs the extension.
import {swapPages} from './scripts/swap-pages.ts';

const matchesNodeModule = (id: string, packages: string[]) =>
    packages.some(packageName => id.includes(`/node_modules/${packageName}/`));

const tonConnectAssets: Plugin = {
    name: 'tonconnect-assets',
    apply: 'build',
    transform(code, id) {
        if (!id.endsWith('/node_modules/@tonconnect/ui/lib/index.mjs')) {
            return;
        }

        // Let the browser fetch wallet modal fonts and artwork when used.
        return code.replace(
            /(["'])data:(font\/woff2|image\/webp);base64,([A-Za-z0-9+/]+={0,2})\1/g,
            (_literal, _quote: string, mime: string, data: string) => {
                const extension = mime === 'font/woff2' ? 'woff2' : 'webp';
                const reference = this.emitFile({
                    type: 'asset',
                    name: `tonconnect-ui.${extension}`,
                    source: Buffer.from(data, 'base64')
                });
                return `import.meta.ROLLDOWN_FILE_URL_${reference}`;
            }
        );
    }
};

// https://vitejs.dev/config/
export default defineConfig(({mode}) => {
    const isDev = mode === 'development';
    const shouldAnalyze = process.env.VITE_ANALYZE === 'true';
    const apiProxyTarget = process.env.VITE_API_PROXY_TARGET;
    const base = process.env.VITE_BASE_URL ?? '/';

    return {
        base,
        server: {
            proxy: apiProxyTarget
                ? {'/api': {target: apiProxyTarget, changeOrigin: true}}
                : undefined
        },
        plugins: [
            react(),
            tonConnectAssets,
            ...(base === '/' ? [swapPages] : []),
            ...(isDev ? [mkcert({force: true}), Terminal()] : []),
            ...(shouldAnalyze ? [visualizer({open: true})] : [])
        ],
        build: {
            minify: 'terser',
            rolldownOptions: {
                output: {
                    codeSplitting: {
                        groups: [
                            {
                                name: 'react',
                                test: id =>
                                    matchesNodeModule(id, [
                                        'react',
                                        'react-dom',
                                        'react-router'
                                    ])
                            },
                            {
                                name: 'redux',
                                test: id =>
                                    matchesNodeModule(id, [
                                        '@reduxjs/toolkit',
                                        'react-redux',
                                        'redux-persist'
                                    ])
                            },
                            {
                                name: 'ton',
                                test: id =>
                                    matchesNodeModule(id, [
                                        '@ton/core',
                                        '@ton/crypto',
                                        '@tonconnect/ui'
                                    ])
                            },
                            {
                                name: 'ui',
                                test: id =>
                                    matchesNodeModule(id, [
                                        '@floating-ui/react',
                                        'react-toastify',
                                        'swiper'
                                    ])
                            },
                            {
                                name: 'rxjs',
                                test: id =>
                                    matchesNodeModule(id, [
                                        'rxjs',
                                        'redux-observable'
                                    ])
                            }
                        ]
                    }
                }
            }
        }
    };
});
