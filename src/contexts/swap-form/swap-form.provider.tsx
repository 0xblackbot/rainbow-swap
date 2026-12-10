import {FC, PropsWithChildren, useLayoutEffect} from 'react';

import {SwapFormContext} from './swap-form.context';
import {WEB_LINK} from '../../globals';
import {useSyncSwapFormWithRouter} from '../../hooks/use-set-assets-from-router-params.hook';

export const SwapFormProvider: FC<PropsWithChildren> = ({children}) => {
    const form = useSyncSwapFormWithRouter();
    const {inputAsset, outputAsset, linkStatus, canonicalPath} = form;
    const hasResolvedLink = linkStatus !== 'pending';
    const pair = `${inputAsset.symbol} to ${outputAsset.symbol}`;

    useLayoutEffect(() => {
        if (!hasResolvedLink) {
            return;
        }

        const fallbackMetadata = Array.from(
            document.head.querySelectorAll('[data-app-metadata-fallback]')
        );
        fallbackMetadata.forEach(element => element.remove());

        return () => {
            document.head.append(...fallbackMetadata);
        };
    }, [hasResolvedLink]);

    return (
        <SwapFormContext.Provider value={form}>
            {linkStatus === 'ready' && (
                <>
                    <title>{`Swap ${pair} | Rainbow Swap`}</title>
                    <meta
                        name="description"
                        content={`Swap ${pair} on TON. Rainbow Swap compares routes across TON decentralized exchanges.`}
                    />
                    <link
                        rel="canonical"
                        href={`${WEB_LINK}${canonicalPath}`}
                    />
                </>
            )}
            {linkStatus === 'missing' && (
                <>
                    <title>Pair not found | Rainbow Swap</title>
                    <meta name="robots" content="noindex" />
                </>
            )}
            {children}
        </SwapFormContext.Provider>
    );
};
