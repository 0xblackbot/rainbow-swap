import {isAxiosError} from 'axios';
import {getAssetsList, getBestRoute} from 'rainbow-swap-sdk';
import type {Asset, BestRouteParams} from 'rainbow-swap-sdk';

import {DEFAULT_ASSETS_RECORD} from '../data/assets-record';
import {TON, WEB_LINK} from '../globals';
import {settingsInitialState} from '../store/settings/settings-state';
import {findAssetBySlug} from '../utils/asset.utils';
import {toNano, toPlainDecimal} from '../utils/big-int.utils';
import {readSwapLinkAmount} from '../utils/swap-link.utils';

const MAX_TOKEN_LENGTH = 80;
const MAX_AMOUNT_LENGTH = 300;
const MAX_JETTON_DECIMALS = 255; // TEP-64 token metadata limit.
const REQUEST_TIMEOUT_MS = 10_000;

const tokenSchema = {
    type: 'string',
    minLength: 1,
    maxLength: MAX_TOKEN_LENGTH,
    description:
        'Use a Rainbow swap link slug or a TON jetton master address. GRAM (also TON) means the native asset.'
};

const isTokenIdentifier = (value: unknown): value is string =>
    typeof value === 'string' &&
    value.length <= MAX_TOKEN_LENGTH &&
    value.trim() !== '';

const describeToken = (asset: Asset) => ({
    symbol: asset.address === TON ? 'GRAM' : asset.symbol,
    address: asset.address === TON ? null : asset.address,
    verification:
        asset.verification === 'whitelist' ? 'allowlisted' : 'unverified'
});

const swapQuoteTool = {
    name: 'get_swap_quote',
    title: 'Get a Rainbow swap quote',
    description:
        'Get a live exact-input swap estimate on TON without a wallet, plus a prefilled Rainbow link for review and approval.',
    inputSchema: {
        type: 'object',
        properties: {
            inputToken: tokenSchema,
            outputToken: tokenSchema,
            inputAmount: {
                type: 'string',
                maxLength: MAX_AMOUNT_LENGTH,
                pattern: '^\\d+(?:\\.\\d+)?$',
                description:
                    'Positive amount to sell in token units, such as "100" or "0.000000001". Use a plain decimal string at the input token’s precision.'
            }
        },
        required: ['inputToken', 'outputToken', 'inputAmount'],
        additionalProperties: false
    },
    annotations: {readOnlyHint: true, untrustedContentHint: true},
    async execute(input: unknown, context?: {signal?: AbortSignal}) {
        if (
            typeof input !== 'object' ||
            input === null ||
            !('inputToken' in input) ||
            !isTokenIdentifier(input.inputToken) ||
            !('outputToken' in input) ||
            !isTokenIdentifier(input.outputToken) ||
            !('inputAmount' in input) ||
            typeof input.inputAmount !== 'string' ||
            input.inputAmount.length > MAX_AMOUNT_LENGTH ||
            input.inputAmount.trim() !== input.inputAmount ||
            !readSwapLinkAmount(input.inputAmount, MAX_AMOUNT_LENGTH)
        ) {
            return {
                status: 'invalid_input',
                message:
                    'Provide two token identifiers and a positive decimal input amount.'
            };
        }

        const inputToken = input.inputToken.trim();
        const outputToken = input.outputToken.trim();
        const {inputAmount} = input;
        const signal = context?.signal;
        const requestOptions = {signal, timeout: REQUEST_TIMEOUT_MS};

        try {
            let inputAsset = findAssetBySlug(inputToken, DEFAULT_ASSETS_RECORD);
            let outputAsset = findAssetBySlug(
                outputToken,
                DEFAULT_ASSETS_RECORD
            );
            if (!inputAsset || !outputAsset) {
                const assetsList = await getAssetsList(
                    {userAssets: [inputToken, outputToken], limit: 0},
                    requestOptions
                );
                const assets = Object.fromEntries(
                    assetsList.map(asset => [asset.address, asset])
                );
                inputAsset ??= findAssetBySlug(inputToken, assets);
                outputAsset ??= findAssetBySlug(outputToken, assets);
            }

            if (!inputAsset || !outputAsset) {
                return {
                    status: 'token_not_found',
                    message: !inputAsset
                        ? 'Input token not found. Use its Rainbow swap link slug or TON jetton master address.'
                        : 'Output token not found. Use its Rainbow swap link slug or TON jetton master address.'
                };
            }
            if (inputAsset.address === outputAsset.address) {
                return {
                    status: 'invalid_input',
                    message: 'Choose two different tokens.'
                };
            }
            if (
                !Number.isInteger(inputAsset.decimals) ||
                inputAsset.decimals < 0 ||
                inputAsset.decimals > MAX_JETTON_DECIMALS
            ) {
                return {
                    status: 'unavailable',
                    message:
                        'Rainbow could not determine the input token’s precision.'
                };
            }
            if (!readSwapLinkAmount(inputAmount, inputAsset.decimals)) {
                return {
                    status: 'invalid_input',
                    message: `The input token supports up to ${inputAsset.decimals} decimal places.`
                };
            }

            const params: BestRouteParams = {
                inputAssetAddress: inputAsset.address,
                outputAssetAddress: outputAsset.address,
                inputAssetAmount: toNano(
                    inputAmount,
                    inputAsset.decimals
                ).toString(),
                maxDepth: settingsInitialState.riskTolerance,
                maxSplits: settingsInitialState.maxSplits,
                maxSlippage: Number(settingsInitialState.maxSlippage)
            };
            const data = await getBestRoute(params, requestOptions);
            const quote = data.displayData;
            if (quote.routes.length === 0) {
                return {
                    status: 'no_route',
                    message: 'No route is available for this pair and amount.'
                };
            }

            const swapUrl = new URL(
                `/${encodeURIComponent(inputAsset.slug)}/${encodeURIComponent(outputAsset.slug)}`,
                WEB_LINK
            );
            swapUrl.searchParams.set('amount', inputAmount);

            return {
                status: 'ok',
                inputToken: describeToken(quote.inputAsset),
                outputToken: describeToken(quote.outputAsset),
                inputAmount,
                estimatedOutputBeforeInlineFee: toPlainDecimal(
                    String(quote.outputAssetAmount)
                ),
                minimumOutputAmount: toPlainDecimal(
                    String(quote.minOutputAssetAmount)
                ),
                maxSlippagePercent: quote.maxSlippage,
                routingFeePercent: quote.routingFeePercent,
                estimatedGasFeeGram: toPlainDecimal(String(quote.roughGasFee)),
                swapUrl: swapUrl.href
            };
        } catch (error) {
            signal?.throwIfAborted();
            if (isAxiosError(error) && error.response?.status === 429) {
                return {
                    status: 'rate_limited',
                    message: 'Too many quote requests. Please try again later.'
                };
            }
            return {
                status: 'unavailable',
                message: 'Rainbow could not load a quote. Please try again.'
            };
        }
    }
};

export const registerSwapQuoteTool = async () => {
    const {modelContext} = document as Document & {
        modelContext?: {
            registerTool: (tool: typeof swapQuoteTool) => void | Promise<void>;
        };
    };
    try {
        await modelContext?.registerTool(swapQuoteTool);
    } catch (error) {
        console.warn(
            'Could not register the Rainbow WebMCP quote tool.',
            error
        );
    }
};
