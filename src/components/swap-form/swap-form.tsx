import {Asset} from 'rainbow-swap-sdk';
import {useCallback, useMemo, useRef} from 'react';

import {ConnectWalletButton} from './connect-wallet-button/connect-wallet-button';
import {CustomInput} from './custom-input/custom-input';
import {CustomOutput} from './custom-input/custom-output';
import {useInputError} from './hooks/use-input-error.hook';
import {PendingSwap} from './pending-swap/pending-swap';
import {SwapButton} from './swap-button/swap-button';
import {SwapDetails} from './swap-details/swap-details';
import {SwapDisabled} from './swap-disabled/swap-disabled';
import styles from './swap-form.module.css';
import {ToggleAssetsButton} from './toggle-assets-button/toggle-assets-button';
import {RefreshIcon} from '../../assets/icons/RefreshIcon/RefreshIcon';
import {SettingsIcon} from '../../assets/icons/SettingsIcon/SettingsIcon';
import {useCompliance} from '../../compliance/use-compliance.hook';
import {useModals} from '../../contexts/modals/modals.hook';
import {useSwapForm} from '../../contexts/swap-form/swap-form.hook';
import {IS_TMA} from '../../globals';
import {trackButtonClick} from '../../hooks/use-analytics.hook';
import {useIsMainButtonAvailable} from '../../hooks/use-is-main-button-available.hook';
import {useRefreshRoutes} from '../../hooks/use-refresh-routes.hook';
import {useWalletAddress} from '../../hooks/use-wallet-address.hook';
import {ContentContainer} from '../../shared/content-container/content-container';
import {FormButton} from '../../shared/form-button/form-button';
import {useIsAssetsInitializedSelector} from '../../store/initialized/runtime-selectors';
import {useAppStatusSelector} from '../../store/security/security-selectors';
import {
    useDisabledDexGroupsSelector,
    useMaxSlippageSelector,
    useMaxSplitsSelector,
    useRiskToleranceSelector
} from '../../store/settings/settings-selectors';
import {
    useIsRoutesLoadingSelector,
    useSwapQuoteAmountsSelector
} from '../../store/swap-routes/swap-routes-selectors';
import {toNano, toPlainDecimal} from '../../utils/big-int.utils';
import {swapAssets} from '../../utils/swap-assets.utils';
import {truncateSwapAmount} from '../../utils/swap-link.utils';

export const SwapScreen = () => {
    const walletAddress = useWalletAddress();
    const {
        isAccepted: isComplianceAccepted,
        requireAcceptance: requireComplianceAcceptance
    } = useCompliance();
    const inputRef = useRef<HTMLInputElement>(null);
    const isMainButtonAvailable = useIsMainButtonAvailable();
    const modals = useModals();

    const appStatus = useAppStatusSelector();
    const isAssetsInitialized = useIsAssetsInitializedSelector();
    const quoteAmounts = useSwapQuoteAmountsSelector();
    const riskTolerance = useRiskToleranceSelector();
    const maxSplits = useMaxSplitsSelector();
    const maxSlippage = useMaxSlippageSelector();
    const disabledDexGroups = useDisabledDexGroupsSelector();
    const isRoutesLoading = useIsRoutesLoadingSelector();

    const {
        inputAssetAddress,
        outputAssetAddress,
        setOutputAssetAddress,
        inputAssetAmount,
        setInputAssetAmount,
        inputAsset,
        outputAsset,
        pairLinkError,
        isPairLinkLoading,
        updateSwapForm
    } = useSwapForm();

    const shouldReviewCompliance =
        !isComplianceAccepted && (IS_TMA || Boolean(walletAddress));

    const nanoInputAssetAmount = useMemo(
        () => toNano(inputAssetAmount, inputAsset.decimals),
        [inputAssetAmount, inputAsset.decimals]
    );
    const isValidInputAssetAmount = nanoInputAssetAmount > 0n;

    const inputError = useInputError(nanoInputAssetAmount);

    const {handleManualRefresh, isRouteReady} = useRefreshRoutes(
        nanoInputAssetAmount.toString(),
        inputAssetAddress,
        outputAssetAddress,
        walletAddress,
        riskTolerance,
        maxSplits,
        maxSlippage,
        disabledDexGroups
    );
    const isRoutePending = isValidInputAssetAmount && !isRouteReady;
    const displayedQuote =
        isValidInputAssetAmount &&
        quoteAmounts &&
        quoteAmounts.inputAssetAddress === inputAssetAddress &&
        quoteAmounts.outputAssetAddress === outputAssetAddress
            ? quoteAmounts
            : undefined;
    const outputAssetAmount = displayedQuote
        ? toPlainDecimal(displayedQuote.outputAssetAmount.toString())
        : '';
    const inputAssetUsdAmount = displayedQuote?.inputAssetUsdAmount ?? 0;
    const outputAssetUsdAmount = displayedQuote?.outputAssetUsdAmount ?? 0;

    const handleConnectClick = useCallback(() => inputRef.current?.blur(), []);
    const handleToggleAssetsClick = () => {
        trackButtonClick('Toggle Assets');
        updateSwapForm({
            inputAssetAddress: outputAssetAddress,
            outputAssetAddress: inputAssetAddress,
            inputAssetAmount: truncateSwapAmount(
                inputAssetAmount,
                outputAsset.decimals
            )
        });
        window.Telegram.WebApp.HapticFeedback.impactOccurred('medium');
    };
    const handleInputAssetValueChange = (newValue: Asset) => {
        swapAssets(
            newValue.address,
            outputAssetAddress,
            address =>
                updateSwapForm({
                    inputAssetAddress: address,
                    inputAssetAmount: truncateSwapAmount(
                        inputAssetAmount,
                        newValue.decimals
                    )
                }),
            handleToggleAssetsClick
        );
    };
    const handleOutputAssetValueChange = (newValue: Asset) => {
        swapAssets(
            newValue.address,
            inputAssetAddress,
            setOutputAssetAddress,
            handleToggleAssetsClick
        );
    };
    const handleEnterSendAmount = useCallback(() => {
        trackButtonClick('Enter amount');
        inputRef.current?.focus();
    }, []);
    const handleSettingsClick = () => {
        trackButtonClick('Swap Form Settings');
        modals.openSettingsModal();
    };

    return (
        <>
            <ContentContainer>
                <div className={styles.body_div}>
                    <div className={styles.swapform_header}>
                        <p className={styles.error_text} aria-live="polite">
                            {pairLinkError ?? (!isRoutesLoading && inputError)}
                        </p>
                        <div className={styles.icons_div}>
                            <PendingSwap />
                            <RefreshIcon
                                width="22px"
                                height="22px"
                                onClick={handleManualRefresh}
                                disabled={!isValidInputAssetAmount}
                                isAnimating={isValidInputAssetAmount}
                            />
                            <button
                                type="button"
                                className={styles.settings_button}
                                aria-label="Open settings"
                                onClick={handleSettingsClick}
                            >
                                <SettingsIcon width={22} height={22} />
                            </button>
                        </div>
                    </div>
                    <div className={styles.input_asset_container}>
                        <CustomInput
                            ref={inputRef}
                            inputValue={inputAssetAmount}
                            onInputValueChange={setInputAssetAmount}
                            assetValue={inputAsset}
                            onAssetValueChange={handleInputAssetValueChange}
                            disabled={isPairLinkLoading}
                            isError={!!inputError}
                            isLoading={
                                !isAssetsInitialized || isPairLinkLoading
                            }
                            isRoutePending={isRoutePending}
                            inputAssetUsdAmount={inputAssetUsdAmount}
                        />
                        <ToggleAssetsButton
                            disabled={isPairLinkLoading}
                            onClick={handleToggleAssetsClick}
                        />
                    </div>
                    <div className={styles.output_asset_container}>
                        <CustomOutput
                            inputValue={outputAssetAmount}
                            isRoutePending={isRoutePending}
                            assetValue={outputAsset}
                            onAssetValueChange={handleOutputAssetValueChange}
                            disabled={isPairLinkLoading}
                            isLoading={
                                !isAssetsInitialized || isPairLinkLoading
                            }
                            inputAssetUsdAmount={inputAssetUsdAmount}
                            outputAssetUsdAmount={outputAssetUsdAmount}
                        />
                    </div>
                    {shouldReviewCompliance ? (
                        <FormButton
                            text="Review and confirm"
                            onClick={requireComplianceAcceptance}
                        />
                    ) : walletAddress ? (
                        isValidInputAssetAmount ? (
                            <SwapButton
                                inputAsset={inputAsset}
                                outputAsset={outputAsset}
                                isRouteReady={isRouteReady}
                            />
                        ) : (
                            <FormButton
                                text="Enter amount"
                                onClick={handleEnterSendAmount}
                            />
                        )
                    ) : (
                        <ConnectWalletButton onClick={handleConnectClick} />
                    )}
                    {!isMainButtonAvailable && (
                        <div className={styles.ident_container} />
                    )}

                    <SwapDetails
                        isValidInputAssetAmount={isValidInputAssetAmount}
                        isRoutePending={isRoutePending}
                        inputAsset={inputAsset}
                        outputAsset={outputAsset}
                    />
                    {appStatus.isSwapsEnabled ? null : (
                        <SwapDisabled message={appStatus.message} />
                    )}
                </div>
            </ContentContainer>
        </>
    );
};
