import {createReducer} from '@reduxjs/toolkit';

import {loadSwapRoutesActions} from './swap-routes-actions';
import {
    emptyBestRouteResponse,
    swapRouteInitialState,
    SwapRoutesState
} from './swap-routes-state';
import {createEntity} from '../utils/create-entity';

export const swapRoutesReducers = createReducer<SwapRoutesState>(
    swapRouteInitialState,
    builder => {
        builder.addCase(loadSwapRoutesActions.submit, (state, {payload}) => {
            const quoteAmounts = state.quoteAmounts;
            if (
                quoteAmounts &&
                (payload.inputAssetAmount === '0' ||
                    quoteAmounts.inputAssetAddress !==
                        payload.inputAssetAddress ||
                    quoteAmounts.outputAssetAddress !==
                        payload.outputAssetAddress)
            ) {
                state.quoteAmounts = undefined;
            }

            state.bestRouteResponse = createEntity(
                state.routeRequestKey === payload.routeRequestKey
                    ? state.bestRouteResponse.data
                    : emptyBestRouteResponse,
                true
            );
            state.lastRequestId = payload.requestId;
            state.routeRequestKey = payload.routeRequestKey;
        });
        builder.addCase(
            loadSwapRoutesActions.success,
            (state, {payload: {requestId, ...payload}}) => {
                if (state.lastRequestId === requestId) {
                    const {
                        inputAsset,
                        outputAsset,
                        inputAssetUsdAmount,
                        outputAssetAmount,
                        outputAssetUsdAmount
                    } = payload.displayData;
                    state.bestRouteResponse = createEntity(payload);
                    state.quoteAmounts =
                        outputAssetAmount > 0
                            ? {
                                  inputAssetAddress: inputAsset.address,
                                  outputAssetAddress: outputAsset.address,
                                  inputAssetUsdAmount,
                                  outputAssetAmount,
                                  outputAssetUsdAmount
                              }
                            : undefined;
                    state.lastRequestId = undefined;
                }
            }
        );
        builder.addCase(loadSwapRoutesActions.fail, (state, {payload}) => {
            if (state.lastRequestId === payload.requestId) {
                state.bestRouteResponse = createEntity(
                    emptyBestRouteResponse,
                    false,
                    payload.error
                );
                state.quoteAmounts = undefined;
                state.lastRequestId = undefined;
            }
        });
    }
);
