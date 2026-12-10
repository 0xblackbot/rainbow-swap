import {emptyFn} from '@rnw-community/shared';
import {Asset} from 'rainbow-swap-sdk';
import {createContext} from 'react';

import {DEFAULT_ASSETS_RECORD} from '../../data/assets-record';
import {TON, USDT} from '../../globals';

interface SwapFormContextValues {
    outputAssetAddress: string;
    setOutputAssetAddress: (address: string) => void;
    inputAssetAddress: string;
    setInputAssetAddress: (address: string) => void;
    inputAssetAmount: string;
    setInputAssetAmount: (amount: string) => void;
    inputAsset: Asset;
    outputAsset: Asset;
    pairLinkError?: string;
    isPairLinkLoading: boolean;
    updateSwapForm: (changes: {
        inputAssetAddress?: string;
        outputAssetAddress?: string;
        inputAssetAmount?: string;
    }) => void;
}

export const SwapFormContext = createContext<SwapFormContextValues>({
    outputAssetAddress: USDT,
    setOutputAssetAddress: emptyFn,
    inputAssetAddress: TON,
    setInputAssetAddress: emptyFn,
    inputAssetAmount: '',
    setInputAssetAmount: emptyFn,
    isPairLinkLoading: false,
    updateSwapForm: emptyFn,
    inputAsset: DEFAULT_ASSETS_RECORD[TON],
    outputAsset: DEFAULT_ASSETS_RECORD[USDT]
});
