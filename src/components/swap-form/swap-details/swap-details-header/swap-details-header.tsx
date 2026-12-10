import {FC} from 'react';

import styles from './swap-details-header.module.css';
import {SwapDetailsHeaderProps} from './swap-details-header.props';
import {TooltipIcon} from '../../../../shared/tooltip/tooltip-icon';
import {useHasSwapRouteErrorSelector} from '../../../../store/swap-routes/swap-routes-selectors';
import {useExchangeRate} from '../../hooks/use-exchange-rate.hook';

const NO_ROUTES = 'No routes available';

export const SwapDetailsHeader: FC<SwapDetailsHeaderProps> = ({
    inputAsset,
    outputAsset,
    routesLength,
    isRoutePending
}) => {
    const exchangeRate = useExchangeRate(inputAsset, outputAsset);
    const hasRouteError = useHasSwapRouteErrorSelector();

    if (routesLength === 0) {
        const message = hasRouteError
            ? 'Couldn’t load routes. Try again.'
            : NO_ROUTES;

        return (
            <p
                className={styles.error_text}
                data-placeholder={isRoutePending ? NO_ROUTES : undefined}
            >
                {isRoutePending ? null : message}
            </p>
        );
    }

    if (inputAsset.address === outputAsset.address) {
        return (
            <div className={styles.attention_container}>
                <p className={styles.attention_text}>Arbitrage mode!</p>
                <TooltipIcon
                    text={
                        "Arbitrage is a high-risk swap. Many people and bots are attempting the same swap as you, creating a 'race' for profit, where only the first one to complete the swap will succeed."
                    }
                />
            </div>
        );
    }

    return (
        <p className={styles.rate_text} onClick={exchangeRate.toggleRate}>
            <span>{exchangeRate.text}</span>
            <span className={styles.usd_text}> {exchangeRate.usdText}</span>
        </p>
    );
};
