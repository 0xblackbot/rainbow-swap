import {toPlainDecimal} from './big-int.utils';
import {truncateSwapAmount} from './swap-link.utils';

export const formatTokenBalance = (balance: string) => {
    const shortened = truncateSwapAmount(balance, 2);
    return /[1-9]/.test(shortened) ? shortened : balance;
};

export function formatNumber(number: number, fixedValue: number): string {
    if (isNaN(number)) {
        return '0';
    }

    const value = number.toString();
    const decimalPart = value.split('.')[1];

    if (decimalPart === undefined || decimalPart.length <= fixedValue) {
        return toPlainDecimal(value);
    }

    const decimalsMultiplier = Math.pow(10, fixedValue);
    const roundedNumber =
        Math.floor(number * decimalsMultiplier) / decimalsMultiplier;

    return toPlainDecimal(roundedNumber.toFixed(fixedValue));
}
