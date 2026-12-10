import {readFileSync} from 'node:fs';
import type {Plugin} from 'vite';

interface SwapPage {
    path: string;
    inputSymbol: string;
    outputSymbol: string;
}

const SITE_URL = 'https://rainbow.ag';
const DEFAULT_PAIR_PATH = '/GRAM/USDT';
const assetAddress = /^[A-Za-z0-9_-]{48}$/;
const pairPath = /^\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+$/;
const metadataPlaceholder =
    /<!-- swap-page:metadata -->[\s\S]*?<!-- \/swap-page:metadata -->/;
const rootPlaceholder = '<div id="root"></div>';
const entities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
};

const escapeHtml = (value: string) =>
    value.replace(/[&<>"']/g, character => entities[character]);

const showAddress = (symbol: string, slug: string | undefined) =>
    slug && assetAddress.test(slug)
        ? `<dt>${escapeHtml(symbol)} jetton master address</dt><dd><code>${slug}</code></dd>`
        : '';

const renderPage = (shell: string, page: SwapPage, links: SwapPage[]) => {
    const {path, inputSymbol, outputSymbol} = page;
    const pair = `${inputSymbol} to ${outputSymbol}`;
    const title = `Swap ${pair} | Rainbow Swap`;
    const description = `Swap ${pair} on TON. Rainbow Swap compares routes across TON decentralized exchanges.`;
    const [, inputSlug, outputSlug] = path.split('/');
    const addresses =
        showAddress(inputSymbol, inputSlug) +
        showAddress(outputSymbol, outputSlug);
    const heading = path === '/' ? 'Rainbow Swap' : `Swap ${pair}`;
    const linkItems = links
        .map(link => {
            const label =
                link.path === '/'
                    ? 'Rainbow Swap'
                    : `Swap ${link.inputSymbol} to ${link.outputSymbol}`;
            return `<li><a href="${escapeHtml(link.path)}">${escapeHtml(label)}</a></li>`;
        })
        .join('');

    return shell
        .replace(
            metadataPlaceholder,
            () => `<title data-app-metadata-fallback>${escapeHtml(title)}</title>
        <meta name="description" content="${escapeHtml(description)}" data-app-metadata-fallback>
        <link rel="canonical" href="${SITE_URL}${path}" data-app-metadata-fallback>`
        )
        .replace(
            rootPlaceholder,
            () => `${rootPlaceholder}
        <section id="swap-page-details" class="swap-page-details" data-canonical-path="${path}" aria-labelledby="swap-page-heading">
            <h1 id="swap-page-heading">${escapeHtml(heading)}</h1>
            <p>${escapeHtml(description)}</p>
            ${addresses ? `<dl>${addresses}</dl>` : ''}
            <nav aria-label="Swap links"><ul>${linkItems}</ul></nav>
        </section>`
        );
};

export const swapPages: Plugin = {
    name: 'swap-pages',
    apply: 'build',
    generateBundle: {
        order: 'post',
        handler(_options, bundle) {
            const index = bundle['index.html'];
            if (index?.type !== 'asset' || typeof index.source !== 'string') {
                throw new Error('Vite did not emit the swap HTML shell');
            }
            const shell = index.source;
            if (
                !metadataPlaceholder.test(shell) ||
                !shell.includes(rootPlaceholder)
            ) {
                throw new Error(
                    'The swap HTML shell is missing its page placeholders'
                );
            }

            const pages = JSON.parse(
                readFileSync(
                    new URL('../data/sitemap-pairs.json', import.meta.url),
                    'utf8'
                )
            ) as SwapPage[];
            const [home, ...pairs] = pages;
            const sitemap = readFileSync(
                new URL('../public/sitemap.xml', import.meta.url),
                'utf8'
            );
            const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)];
            const pagesByPath = new Map(pages.map(page => [page.path, page]));
            if (
                home?.path !== '/' ||
                pagesByPath.has(DEFAULT_PAIR_PATH) ||
                pagesByPath.size !== pages.length ||
                pairs.some(page => !pairPath.test(page.path)) ||
                locations.length !== pages.length ||
                locations.some(
                    (location, i) =>
                        location[1] !== `${SITE_URL}${pages[i].path}`
                )
            ) {
                throw new Error(
                    'The sitemap and pair list must contain the same canonical URLs'
                );
            }

            const featured = pairs
                .filter(page => {
                    const [, input, output] = page.path.split('/');
                    return (
                        (input === 'GRAM' || input === 'USDT') &&
                        !assetAddress.test(output)
                    );
                })
                .slice(0, 6);
            index.source = renderPage(shell, home, featured);
            this.emitFile({
                type: 'asset',
                fileName: 'swap-shell.html',
                source: shell
            });
            this.emitFile({
                type: 'asset',
                fileName: `${DEFAULT_PAIR_PATH.slice(1)}.html`,
                source: index.source
            });

            for (const page of pairs) {
                const [, input, output] = page.path.split('/');
                const reversePath = `/${output}/${input}`;
                const reverse =
                    reversePath === DEFAULT_PAIR_PATH
                        ? undefined
                        : pagesByPath.get(reversePath);
                this.emitFile({
                    type: 'asset',
                    fileName: `${page.path.slice(1)}.html`,
                    source: renderPage(
                        shell,
                        page,
                        reverse ? [home, reverse] : [home]
                    )
                });
            }
        }
    }
};
