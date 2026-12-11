import {Asset} from 'rainbow-swap-sdk';
import {FC, memo} from 'react';

import {AssetSelector} from './asset-selector/asset-selector';
import styles from './custom-input.module.css';
import {QuoteValue} from './quote-value';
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
                        <QuoteValue
                            as="span"
                            isPending={isRoutePending}
                            className={styles.span_field}
                        >
                            {inputValue}
                        </QuoteValue>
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
                    <QuoteValue
                        isPending={isRoutePending}
                        className={styles.input_usd_balance}
                    >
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
                    </QuoteValue>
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
