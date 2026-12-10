import {DexGroupIdEnum, getQueryId} from 'rainbow-swap-sdk';
import {useCallback, useEffect, useMemo, useRef} from 'react';

import {RiskTolerance} from '../enums/risk-tolerance.enum';
import {REFRESH_ROUTE_INTERVAL} from '../globals';
import {useDispatch, useSelector} from '../store';
import {loadSwapRoutesActions} from '../store/swap-routes/swap-routes-actions';
import {loadBalancesActions} from '../store/wallet/wallet-actions';

export const useRefreshRoutes = (
    nanoInputAssetAmount: string,
    inputAssetAddress: string,
    outputAssetAddress: string,
    walletAddress: string | undefined,
    riskTolerance: RiskTolerance,
    maxSplits: number,
    maxSlippage: string,
    disabledDexGroups: DexGroupIdEnum[]
) => {
    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const dispatch = useDispatch();
    const hasAmount = nanoInputAssetAmount !== '0';

    const request = useMemo(() => {
        const query = {
            inputAssetAmount: nanoInputAssetAmount,
            inputAssetAddress,
            outputAssetAddress,
            senderAddress: walletAddress,
            riskTolerance,
            maxSplits,
            maxSlippage: Number(maxSlippage),
            disabledDexGroups
        };
        return {...query, routeRequestKey: JSON.stringify(query)};
    }, [
        nanoInputAssetAmount,
        inputAssetAddress,
        outputAssetAddress,
        walletAddress,
        riskTolerance,
        maxSplits,
        maxSlippage,
        disabledDexGroups
    ]);

    const isRouteReady = useSelector(
        ({swapRoutes}) =>
            swapRoutes.routeRequestKey === request.routeRequestKey &&
            swapRoutes.lastRequestId === undefined
    );

    const requestRoute = useCallback(() => {
        dispatch(
            loadSwapRoutesActions.submit({
                ...request,
                requestId: getQueryId().toString()
            })
        );
    }, [dispatch, request]);

    useEffect(requestRoute, [requestRoute]);

    const handleRefreshRoutes = useCallback(() => {
        if (hasAmount) {
            requestRoute();
        }
        if (walletAddress) {
            dispatch(loadBalancesActions.submit(walletAddress));
        } else {
            dispatch(loadBalancesActions.success({}));
        }
    }, [dispatch, hasAmount, requestRoute, walletAddress]);

    const startInterval = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
        }

        const interval = setInterval(
            handleRefreshRoutes,
            REFRESH_ROUTE_INTERVAL
        );
        intervalRef.current = interval;
    }, [handleRefreshRoutes]);

    const stopInterval = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    }, []);

    const handleManualRefresh = useCallback(() => {
        stopInterval();
        handleRefreshRoutes();
        startInterval();
    }, [handleRefreshRoutes, startInterval, stopInterval]);

    useEffect(() => {
        if (hasAmount) {
            startInterval();
        } else {
            stopInterval();
        }

        const handleVisibilityChange = () => {
            if (document.visibilityState === 'hidden') {
                stopInterval();
            } else if (hasAmount) {
                handleRefreshRoutes();
                startInterval();
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            document.removeEventListener(
                'visibilitychange',
                handleVisibilityChange
            );
            stopInterval();
        };
    }, [handleRefreshRoutes, hasAmount, startInterval, stopInterval]);

    return {handleManualRefresh, isRouteReady};
};
