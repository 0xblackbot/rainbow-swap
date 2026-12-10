import {useEffect, useState} from 'react';
import {useLocation, useNavigate, useParams} from 'react-router';

import {TELEGRAM_SWAP_LINK, TON, TON_DECIMALS, USDT} from '../globals';
import {useDispatch, useSelector} from '../store';
import {
    useAssetSelector,
    useAssetsRecordSelector
} from '../store/assets/assets-selectors';
import {assetsInitializedAction} from '../store/initialized/runtime-actions';
import {useIsAssetsInitializedSelector} from '../store/initialized/runtime-selectors';
import {findAssetBySlug} from '../utils/asset.utils';
import {
    readSwapLinkAmount,
    updateSwapAmountSearch
} from '../utils/swap-link.utils';

interface SwapFormState {
    inputAssetAddress: string;
    outputAssetAddress: string;
    inputAssetAmount: string;
    linkStatus: 'pending' | 'ready' | 'missing';
}

export const useRequestedSwapPair = () => {
    const {inputAssetSlug, outputAssetSlug} = useParams();
    const launch =
        inputAssetSlug === undefined ? TELEGRAM_SWAP_LINK : undefined;

    return {
        inputAssetSlug: inputAssetSlug ?? launch?.input,
        outputAssetSlug: outputAssetSlug ?? launch?.output,
        launchAmount: launch?.amount
    };
};

export const useSyncSwapFormWithRouter = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const {pathname, state} = useLocation();
    const requestedPair = useRequestedSwapPair();
    const [initialLink] = useState(() => ({
        ...requestedPair,
        amount:
            new URLSearchParams(window.location.search).get('amount') ??
            requestedPair.launchAmount
    }));
    const hasRequestedPair = initialLink.inputAssetSlug !== undefined;

    const [form, setForm] = useState<SwapFormState>(() => ({
        inputAssetAddress: TON,
        outputAssetAddress: USDT,
        inputAssetAmount: hasRequestedPair
            ? ''
            : readSwapLinkAmount(initialLink.amount, TON_DECIMALS),
        linkStatus: hasRequestedPair ? 'pending' : 'ready'
    }));

    const {
        inputAssetAddress,
        outputAssetAddress,
        inputAssetAmount,
        linkStatus
    } = form;
    const inputAsset = useAssetSelector(inputAssetAddress);
    const outputAsset = useAssetSelector(outputAssetAddress);
    const pairPath = `/${inputAsset.slug}/${outputAsset.slug}`;
    const isDefaultPair =
        inputAssetAddress === TON && outputAssetAddress === USDT;
    const assetsRecord = useAssetsRecordSelector();
    const isAssetsInitialized = useIsAssetsInitializedSelector();
    const assetsRequest = useSelector(({assets}) => {
        if (linkStatus !== 'pending') {
            return 'idle';
        }
        if (assets.lastRequestId !== undefined) {
            return 'loading';
        }
        // Only a successful, nonempty catalog response can rule out a linked token.
        return assets.list.error ||
            assets.isFilteredList ||
            assets.list.data.length === 0
            ? 'failed'
            : 'idle';
    });
    const assetsLoadError = assetsRequest === 'failed';
    const isPairLinkLoading = linkStatus === 'pending' && !assetsLoadError;

    useEffect(() => {
        if (linkStatus !== 'pending') {
            return;
        }

        const linkedInput = findAssetBySlug(
            initialLink.inputAssetSlug,
            assetsRecord
        );
        const linkedOutput = findAssetBySlug(
            initialLink.outputAssetSlug,
            assetsRecord
        );
        if (linkedInput && linkedOutput) {
            if (linkedInput.address === linkedOutput.address) {
                // eslint-disable-next-line react-hooks/set-state-in-effect
                setForm(current => ({...current, linkStatus: 'missing'}));
                return;
            }

            setForm({
                inputAssetAddress: linkedInput.address,
                outputAssetAddress: linkedOutput.address,
                inputAssetAmount: readSwapLinkAmount(
                    initialLink.amount,
                    linkedInput.decimals
                ),
                linkStatus: 'ready'
            });
            if (!isAssetsInitialized) {
                dispatch(assetsInitializedAction());
            }
        } else if (isAssetsInitialized && assetsRequest === 'idle') {
            setForm(current => ({...current, linkStatus: 'missing'}));
        }
    }, [
        assetsRequest,
        assetsRecord,
        dispatch,
        initialLink,
        isAssetsInitialized,
        linkStatus
    ]);

    useEffect(() => {
        if (linkStatus !== 'ready') {
            return;
        }

        const {pathname: browserPath, search, hash} = window.location;
        const keepHomepage =
            pathname === '/' && !hasRequestedPair && isDefaultPair;
        const swapPath = keepHomepage ? '/' : pairPath;
        const swapSearch = updateSwapAmountSearch(search, inputAssetAmount);
        if (swapPath !== pathname) {
            void navigate(
                {pathname: swapPath, search: swapSearch, hash},
                {replace: true, preventScrollReset: true, state}
            );
        } else if (swapSearch !== search) {
            // Amount edits do not change the route or its router history state.
            window.history.replaceState(
                window.history.state,
                '',
                browserPath + swapSearch + hash
            );
        }
    }, [
        hasRequestedPair,
        inputAssetAmount,
        isDefaultPair,
        linkStatus,
        navigate,
        pairPath,
        pathname,
        state
    ]);

    const updateSwapForm = (
        changes: Partial<Omit<SwapFormState, 'linkStatus'>>
    ) => {
        if (isPairLinkLoading) {
            return;
        }

        setForm(current => {
            const next: SwapFormState = {
                ...current,
                ...changes,
                linkStatus: 'ready'
            };
            return current.linkStatus === next.linkStatus &&
                current.inputAssetAddress === next.inputAssetAddress &&
                current.outputAssetAddress === next.outputAssetAddress &&
                current.inputAssetAmount === next.inputAssetAmount
                ? current
                : next;
        });
    };

    return {
        inputAsset,
        outputAsset,
        inputAssetAddress,
        outputAssetAddress,
        inputAssetAmount,
        isPairLinkLoading,
        linkStatus,
        canonicalPath: isDefaultPair ? '/' : pairPath,
        updateSwapForm,
        pairLinkError:
            linkStatus === 'missing'
                ? 'Pair not found'
                : linkStatus === 'pending' && assetsLoadError
                  ? 'Could not load the tokens for this link.'
                  : undefined,
        setInputAssetAddress: (address: string) =>
            updateSwapForm({inputAssetAddress: address}),
        setOutputAssetAddress: (address: string) =>
            updateSwapForm({outputAssetAddress: address}),
        setInputAssetAmount: (amount: string) =>
            updateSwapForm({inputAssetAmount: amount})
    };
};
