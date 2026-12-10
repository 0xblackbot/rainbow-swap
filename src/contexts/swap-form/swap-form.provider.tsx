import {FC, PropsWithChildren, useLayoutEffect} from 'react';

import {SwapFormContext} from './swap-form.context';
import {useSyncSwapFormWithRouter} from '../../hooks/use-set-assets-from-router-params.hook';

export const SwapFormProvider: FC<PropsWithChildren> = ({children}) => {
    const form = useSyncSwapFormWithRouter();
    const {inputAsset, outputAsset} = form;

    useLayoutEffect(() => {
        // Keep the HTML fallback until React takes ownership of page metadata.
        const fallbackMetadata = Array.from(
            document.head.querySelectorAll('[data-app-metadata-fallback]')
        );
        fallbackMetadata.forEach(element => element.remove());

        return () => {
            document.head.append(...fallbackMetadata);
        };
    }, []);

    return (
        <SwapFormContext.Provider value={form}>
            <title>{`Swap ${inputAsset.symbol} to ${outputAsset.symbol} | Rainbow Swap`}</title>
            <meta
                name="description"
                content={`Swap ${inputAsset.symbol} to ${outputAsset.symbol} at best rates and minimal price impact.`}
            />
            <link
                rel="canonical"
                href={`https://rainbow.ag/${inputAsset.slug}/${outputAsset.slug}`}
            />
            {children}
        </SwapFormContext.Provider>
    );
};
