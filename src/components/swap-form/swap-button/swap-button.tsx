import {isDefined} from '@rnw-community/shared';
import {Asset} from 'rainbow-swap-sdk';
import {FC} from 'react';

import {useCompliance} from '../../../compliance/use-compliance.hook';
import {useModals} from '../../../contexts/modals/modals.hook';
import {
    trackButtonClick,
    trackSwapConfirmation
} from '../../../hooks/use-analytics.hook';
import {useSendTransaction} from '../../../hooks/use-send-transaction.hook';
import {FormButton} from '../../../shared/form-button/form-button';
import {store, useDispatch} from '../../../store';
import {
    useSwapDisplayDataSelector,
    useSwapMessageCountSelector,
    useSwapMessagesSelector
} from '../../../store/swap-routes/swap-routes-selectors';
import {setPendingSwapAction} from '../../../store/wallet/wallet-actions';

interface Props {
    inputAsset: Asset;
    outputAsset: Asset;
    isRouteReady: boolean;
}

export const SwapButton: FC<Props> = ({
    inputAsset,
    outputAsset,
    isRouteReady
}) => {
    const modal = useModals();
    const {requireAcceptance} = useCompliance();
    const dispatch = useDispatch();
    const sendTransaction = useSendTransaction();

    const swapMessages = useSwapMessagesSelector();
    const swapMessageCount = useSwapMessageCountSelector();
    const swapDisplayData = useSwapDisplayDataSelector();
    const canSwap = isRouteReady && swapMessages.length > 0;

    const handleClick = async () => {
        const routeState = store.getState().swapRoutes;
        if (
            !canSwap ||
            routeState.lastRequestId !== undefined ||
            routeState.bestRouteResponse.data.swapMessages !== swapMessages ||
            !requireAcceptance()
        ) {
            return;
        }

        trackButtonClick('Confirm'); // used old name for analytics
        const transactionInfo = await sendTransaction(swapMessages);

        if (isDefined(transactionInfo)) {
            trackSwapConfirmation({
                walletAddress: transactionInfo.senderRawAddress,
                bocHash: transactionInfo.bocHash,
                usdValue: swapDisplayData.inputAssetUsdAmount,
                inputAssetAddress: inputAsset.address,
                inputAssetSymbol: inputAsset.symbol,
                inputAssetAmount: swapDisplayData.inputAssetAmount,
                outputAssetAddress: outputAsset.address,
                outputAssetSymbol: outputAsset.symbol,
                outputAssetAmount: swapDisplayData.outputAssetAmount,
                nativeBaselineOutputAmount:
                    swapDisplayData.nativeBaselineOutputAmount,
                priceImprovementAmount: swapDisplayData.priceImprovementAmount
            });

            dispatch(
                setPendingSwapAction({
                    bocHash: transactionInfo.bocHash,
                    expectedMessageCount: swapMessageCount
                })
            );
            modal.openHistoryModal();
        }
    };

    return <FormButton text="Swap" onClick={handleClick} disabled={!canSwap} />;
};
