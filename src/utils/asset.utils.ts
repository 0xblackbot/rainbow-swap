import {isDefined} from '@rnw-community/shared';
import {Address} from '@ton/core';
import {Asset, AssetsRecord} from 'rainbow-swap-sdk';

import {TON} from '../globals';

export const EMPTY_ASSET: Asset = {
    address: 'unknown_token',
    slug: 'unknown_token',
    symbol: '???',
    name: 'Unknown token',
    image: '/icons/unknown_asset.png',
    decimals: 0,
    exchangeRate: '0',
    usdExchangeRate: 0,
    verification: 'none',
    totalSupply: '0',
    fdv: 0
};

export const getAsset = (address: string, assetsRecord: AssetsRecord): Asset =>
    assetsRecord[address] != null
        ? assetsRecord[address]
        : {...EMPTY_ASSET, address};

export const describeAssetIdentity = ({address, verification}: Asset) => {
    const identity =
        address === TON
            ? 'Native asset on TON.'
            : `TON jetton master address ${address}.`;
    const status =
        verification === 'whitelist' ? 'Allowlisted.' : 'Unverified.';

    return `${identity} ${status}`;
};

export const findAssetBySlug = (
    slug: string | undefined,
    assetsRecord: AssetsRecord
) => {
    if (!isDefined(slug)) {
        return undefined;
    }

    const uppercaseSlug = slug.toUpperCase();
    if (uppercaseSlug === 'TON' || uppercaseSlug === 'GRAM') {
        return assetsRecord[TON];
    }

    const assetBySlug = Object.values(assetsRecord).find(
        item => item.slug === slug || item.slug === uppercaseSlug
    );

    if (isDefined(assetBySlug)) {
        return assetBySlug;
    }

    if (Object.prototype.hasOwnProperty.call(assetsRecord, slug)) {
        return assetsRecord[slug];
    }

    try {
        return assetsRecord[Address.parse(slug).toString({bounceable: true})];
    } catch (error) {
        // A deep-link segment can also be an unrecognized token symbol.
        if (!(error instanceof Error)) {
            throw error;
        }
        return undefined;
    }
};
