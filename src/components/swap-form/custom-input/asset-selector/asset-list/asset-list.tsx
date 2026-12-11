import {Asset} from 'rainbow-swap-sdk';
import {ChangeEvent, FC, useEffect, useMemo, useRef} from 'react';
import {List, useListRef} from 'react-window';

import {AssetListItem} from './asset-list-item/asset-list-item';
import {AssetListItemProps} from './asset-list-item/asset-list-item.props';
import {SearchIcon} from '../../../../../assets/icons/SearchIcon/SearchIcon';
import {XCircledIcon} from '../../../../../assets/icons/XCircledIcon/XCircledIcon';
import {useDivHeight} from '../../../../../hooks/use-div-height.hook';
import {useDispatch} from '../../../../../store';
import {
    useAssetsListSelector,
    useIsAssetsLoadingSelector
} from '../../../../../store/assets/assets-selectors';
import {setAssetsSearchValue} from '../../../../../store/initialized/runtime-actions';
import {useAssetsSearchValueSelector} from '../../../../../store/initialized/runtime-selectors';
import {useBalancesRecordSelector} from '../../../../../store/wallet/wallet-selectors';
import {AssetNoResult} from '../asset-no-result/asset-no-result';
import styles from '../asset-selector.module.css';
import {sortAssets} from '../utils/sort-assets.utils';

interface Props {
    selectedAddress: string;
    onChange: (newValue: Asset) => void;
}

export const AssetList: FC<Props> = ({selectedAddress, onChange}) => {
    const dispatch = useDispatch();
    const divHeight = useDivHeight();
    const searchRef = useRef<HTMLInputElement>(null);

    const listRef = useListRef(null);

    const searchValue = useAssetsSearchValueSelector();
    const assetsList = useAssetsListSelector();
    const isAssetsLoading = useIsAssetsLoadingSelector();
    const balancesRecord = useBalancesRecordSelector();

    const sortedAssetsList = useMemo(
        () => sortAssets(assetsList, balancesRecord),
        [assetsList, balancesRecord]
    );

    const rowProps: AssetListItemProps = {
        isLoading: isAssetsLoading,
        selectedAddress,
        assets: sortedAssetsList,
        balances: balancesRecord,
        onChange
    };
    const isListEmpty = !isAssetsLoading && sortedAssetsList.length === 0;
    const itemCount = sortedAssetsList.length + (searchValue === '' ? 1 : 0);

    useEffect(() => {
        if (!isAssetsLoading && listRef.current) {
            listRef.current.scrollToRow({index: 0, align: 'start'});
        }
    }, [isAssetsLoading, listRef]);

    const handleInputChange = (event: ChangeEvent<HTMLInputElement>) =>
        dispatch(setAssetsSearchValue(event.target.value));
    const handleInputClear = () => {
        dispatch(setAssetsSearchValue(''));
        searchRef.current?.focus();
    };

    return (
        <>
            <div className={styles.modalInputContainer}>
                <input
                    ref={searchRef}
                    className={styles.modalInput}
                    aria-label="Search tokens"
                    placeholder="Search tokens"
                    value={searchValue}
                    onChange={handleInputChange}
                />
                <SearchIcon
                    className={styles.searchIcon}
                    width="18px"
                    height="18px"
                />
                {searchValue && (
                    <button
                        type="button"
                        className={styles.xcircleIcon}
                        aria-label="Clear token search"
                        onClick={handleInputClear}
                    >
                        <XCircledIcon width="20px" height="20px" />
                    </button>
                )}
            </div>
            <div ref={divHeight.ref} className={styles.assets_list}>
                {isListEmpty ? (
                    <AssetNoResult />
                ) : (
                    <List
                        listRef={listRef}
                        rowHeight={66}
                        rowProps={rowProps}
                        rowCount={
                            isAssetsLoading
                                ? Math.max(15, itemCount)
                                : itemCount
                        }
                        rowComponent={AssetListItem}
                        style={{
                            width: '100%',
                            height: divHeight.height
                        }}
                    />
                )}
            </div>
        </>
    );
};
