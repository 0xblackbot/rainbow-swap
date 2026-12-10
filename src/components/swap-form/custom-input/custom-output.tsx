import {Asset} from 'rainbow-swap-sdk';
import {FC, memo} from 'react';

import {AssetSelector} from './asset-selector/asset-selector';
import styles from './custom-input.module.css';
import {useIsRoutesLoadingSelector} from '../../../store/swap-routes/swap-routes-selectors';
import {useAssetBalanceSelector} from '../../../store/wallet/wallet-selectors';
import {
    formatNumber,
    formatTokenBalance
} from '../../../utils/format-number.utils';
import {calcPercentDiff, formatPercentDiff} from '../../../utils/percent.utils';
import {getClassName} from '../../../utils/style.utils';
import {Skeleton} from '../../skeleton/skeleton';

interface Props {
    inputValue: string;
    isRoutePending: boolean;
    assetValue: Asset;
    onAssetValueChange: (newAssetValue: Asset) => void;
    disabled: boolean;
    isLoading: boolean;
    inputAssetUsdAmount: number;
    outputAssetUsdAmount: number;
}

export const CustomOutput: FC<Props> = memo(
    ({
        inputValue,
        isRoutePending,
        assetValue,
        onAssetValueChange,
        disabled,
        isLoading,
        inputAssetUsdAmount,
        outputAssetUsdAmount
    }) => {
        const isRoutesLoading = useIsRoutesLoadingSelector();
        const balance = useAssetBalanceSelector(assetValue.address);
        const percentDiff = calcPercentDiff(
            inputAssetUsdAmount,
            outputAssetUsdAmount
        );

        return (
            <div className={styles.container}>
                <p className={styles.container_label}>You receive</p>
                <div className={styles.input_container}>
                    <div
                        className={getClassName(
                            styles.input_wrapper,
                            styles.output_wrapper
                        )}
                    >
                        <span
                            aria-hidden={isRoutePending}
                            className={getClassName(
                                styles.span_field,
                                isRoutesLoading ? styles.span_pulsing : ''
                            )}
                        >
                            {inputValue}
                        </span>
                    </div>
                    <Skeleton isLoading={isLoading}>
                        <AssetSelector
                            value={assetValue}
                            headerTitle="Select output token"
                            disabled={disabled}
                            onChange={onAssetValueChange}
                        />
                    </Skeleton>
                </div>

                <div className={styles.input_info}>
                    <p className={styles.input_usd_balance}>
                        ${formatNumber(outputAssetUsdAmount, 2)}{' '}
                        <span
                            className={
                                percentDiff && percentDiff > 0.01
                                    ? styles.output_positive_diff
                                    : ''
                            }
                        >
                            {formatPercentDiff(percentDiff)}
                        </span>
                    </p>
                    <Skeleton isLoading={isLoading}>
                        <div className={styles.input_info_balance}>
                            <p>
                                {formatTokenBalance(balance)}{' '}
                                {assetValue.symbol}
                            </p>
                        </div>
                    </Skeleton>
                </div>
            </div>
        );
    }
);
