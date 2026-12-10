import {useMemo} from 'react';

import {useSwapForm} from '../../../contexts/swap-form/swap-form.hook';
import {TON, TON_DECIMALS} from '../../../globals';
import {useWalletAddress} from '../../../hooks/use-wallet-address.hook';
import {useSwapMessagesSelector} from '../../../store/swap-routes/swap-routes-selectors';
import {useAssetBalanceSelector} from '../../../store/wallet/wallet-selectors';
import {toNano} from '../../../utils/big-int.utils';

export const useInputError = (nanoInputAssetAmount: bigint) => {
    const walletAddress = useWalletAddress();
    const {inputAsset} = useSwapForm();

    const inputAssetBalance = useAssetBalanceSelector(inputAsset.address);

    const tonBalance = useAssetBalanceSelector(TON);
    const swapMessages = useSwapMessagesSelector();

    return useMemo(() => {
        if (!walletAddress) {
            return undefined;
        }

        if (
            toNano(inputAssetBalance, inputAsset.decimals) <
            nanoInputAssetAmount
        ) {
            return `You don't have enough ${inputAsset.symbol}`;
        }

        let nanoTonSendAmount = 0n;

        for (const message of swapMessages) {
            nanoTonSendAmount += BigInt(message.amount);
        }

        if (toNano(tonBalance, TON_DECIMALS) < nanoTonSendAmount) {
            return `Not enough GRAM to pay gas fees`;
        }

        return undefined;
    }, [
        walletAddress,
        inputAsset.symbol,
        inputAsset.decimals,
        nanoInputAssetAmount,
        inputAssetBalance,
        swapMessages,
        tonBalance
    ]);
};
