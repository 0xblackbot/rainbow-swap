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
        builder.addCase(loadSwapRoutesActions.submit, (state, {payload}) => ({
            ...state,
            bestRouteResponse: createEntity(
                state.routeRequestKey === payload.routeRequestKey
                    ? state.bestRouteResponse.data
                    : emptyBestRouteResponse,
                true
            ),
            lastRequestId: payload.requestId,
            routeRequestKey: payload.routeRequestKey
        }));
        builder.addCase(
            loadSwapRoutesActions.success,
            (state, {payload: {requestId, ...payload}}) => {
                if (state.lastRequestId === requestId) {
                    state.bestRouteResponse = createEntity(payload);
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
                state.lastRequestId = undefined;
            }
        });
    }
);
