import {Asset} from 'rainbow-swap-sdk';
import {ChangeEvent, forwardRef} from 'react';

import {AssetSelector} from './asset-selector/asset-selector';
import styles from './custom-input.module.css';
import {QuoteValue} from './quote-value';
import {useAssetBalanceSelector} from '../../../store/wallet/wallet-selectors';
import {
    formatNumber,
    formatTokenBalance
} from '../../../utils/format-number.utils';
import {getMaxSentAmount} from '../../../utils/get-max-sent-amount.utils';
import {getClassName} from '../../../utils/style.utils';
import {truncateSwapAmount} from '../../../utils/swap-link.utils';
import {Button} from '../../button/button';
import {Skeleton} from '../../skeleton/skeleton';

interface Props {
    inputValue: string;
    onInputValueChange: (newInputValue: string) => void;
    assetValue: Asset;
    onAssetValueChange: (newAssetValue: Asset) => void;
    disabled: boolean;
    isError: boolean;
    isLoading: boolean;
    isRoutePending: boolean;
    inputAssetUsdAmount: number;
}

export const CustomInput = forwardRef<HTMLInputElement, Props>(
    (
        {
            inputValue,
            onInputValueChange,
            assetValue,
            onAssetValueChange,
            disabled,
            isError,
            isLoading,
            isRoutePending,
            inputAssetUsdAmount
        },
        ref
    ) => {
        const balance = useAssetBalanceSelector(assetValue.address);

        const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
            const value = e.target.value.replace(/,/g, '.');
            if (/^\d*(?:\.\d*)?$/.test(value)) {
                const amount = value.startsWith('.') ? '0' + value : value;
                onInputValueChange(
                    truncateSwapAmount(amount, assetValue.decimals)
                );
            }
        };

        const setMaxAssetAmount = () => {
            const checkedBalance = getMaxSentAmount(
                balance,
                assetValue.address
            );

            onInputValueChange(checkedBalance);
        };

        return (
            <div className={styles.container}>
                <label
                    htmlFor="swap-send-amount"
                    className={styles.container_label}
                >
                    You send
                </label>
                <div className={styles.input_container}>
                    <div className={styles.input_wrapper}>
                        <input
                            id="swap-send-amount"
                            type="text"
                            inputMode="decimal"
                            autoComplete="off"
                            disabled={disabled}
                            className={getClassName(
                                styles.input_field,
                                isError ? styles.input_field_error : ''
                            )}
                            onChange={handleInputChange}
                            value={inputValue}
                            placeholder="0"
                            required={true}
                            ref={ref}
                        />
                    </div>
                    <Skeleton isLoading={isLoading}>
                        <AssetSelector
                            value={assetValue}
                            headerTitle="Select input token"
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
                        ${formatNumber(inputAssetUsdAmount, 2)}
                    </QuoteValue>
                    <Skeleton isLoading={isLoading}>
                        <div className={styles.input_info_balance}>
                            <p>
                                {formatTokenBalance(balance)}{' '}
                                {assetValue.symbol}
                            </p>
                            <Button
                                size="xs"
                                mode="bezeled"
                                className={styles.max_button}
                                onClick={setMaxAssetAmount}
                                disabled={disabled}
                            >
                                <span>Max</span>
                            </Button>
                        </div>
                    </Skeleton>
                </div>
            </div>
        );
    }
);
