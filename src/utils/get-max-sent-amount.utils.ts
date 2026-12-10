import {fromNano, toNano} from './big-int.utils';
import {
    GAS_AMOUNT,
    JETTON_TRANSFER_GAS_AMOUNT,
    TON,
    TON_DECIMALS
} from '../globals';

const MAX_BATCH_SIZE = 4n;
const TON_GAS_RESERVE =
    (GAS_AMOUNT + 3n * JETTON_TRANSFER_GAS_AMOUNT) * MAX_BATCH_SIZE;

export const getMaxSentAmount = (balance: string, address: string) => {
    if (address !== TON) {
        return balance;
    }

    const available = toNano(balance, TON_DECIMALS) - TON_GAS_RESERVE;
    return fromNano(available > 0n ? available : 0n, TON_DECIMALS);
};
