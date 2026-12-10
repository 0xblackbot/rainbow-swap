import {getQueryId} from 'rainbow-swap-sdk';
import {useEffect, useRef} from 'react';

import {useRequestedSwapPair} from './use-set-assets-from-router-params.hook';
import {useDispatch} from '../store';
import {loadAssetsListActions} from '../store/assets/assets-actions';
import {useAssetsSearchValueSelector} from '../store/initialized/runtime-selectors';
import {useUserAssetsSelector} from '../store/wallet/wallet-selectors';

export const useUpdateAssetsList = () => {
    const dispatch = useDispatch();

    const {inputAssetSlug, outputAssetSlug} = useRequestedSwapPair();
    const initialInputAssetSlug = useRef(inputAssetSlug);
    const initialOutputAssetSlug = useRef(outputAssetSlug);

    const userAssets = useUserAssetsSelector();
    const searchValue = useAssetsSearchValueSelector();

    useEffect(() => {
        dispatch(
            loadAssetsListActions.submit({
                userAssets: [
                    initialInputAssetSlug.current ?? '',
                    initialOutputAssetSlug.current ?? '',
                    ...userAssets
                ],
                searchValue,
                requestId: getQueryId().toString()
            })
        );
    }, [dispatch, userAssets, searchValue]);
};
