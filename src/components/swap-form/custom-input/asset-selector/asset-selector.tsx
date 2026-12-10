import {Asset} from 'rainbow-swap-sdk';
import {FC, memo, useCallback, useEffect, useId, useRef, useState} from 'react';

import {AssetList} from './asset-list/asset-list';
import styles from './asset-selector.module.css';
import {ChevronDownIcon} from '../../../../assets/icons/ChevronDownIcon/ChevronDownIcon';
import {IS_TMA} from '../../../../globals';
import {BottomSheet} from '../../../../shared/bottom-sheet/bottom-sheet';
import {FormButton} from '../../../../shared/form-button/form-button';
import {useDispatch} from '../../../../store';
import {setAssetsSearchValue} from '../../../../store/initialized/runtime-actions';
import {describeAssetIdentity} from '../../../../utils/asset.utils';
import {Button} from '../../../button/button';

interface Props {
    value: Asset;
    headerTitle: string;
    disabled?: boolean;
    onChange: (newValue: Asset) => void;
}

export const AssetSelector: FC<Props> = memo(
    ({value, headerTitle, disabled, onChange}) => {
        const dispatch = useDispatch();
        const [isOpen, setIsOpen] = useState(false);
        const descriptionId = useId();
        const triggerRef = useRef<HTMLButtonElement>(null);
        const searchRef = useRef<HTMLInputElement>(null);

        useEffect(() => {
            if (!isOpen) {
                dispatch(setAssetsSearchValue(''));
            }
        }, [dispatch, isOpen]);

        const handleOpen = () => setIsOpen(true);
        const handleDismiss = useCallback(() => setIsOpen(false), []);

        const handleChange = (newValue: Asset) => {
            setIsOpen(false);
            onChange(newValue);
        };

        return (
            <>
                <Button
                    ref={triggerRef}
                    size="m"
                    mode="bezeled"
                    className={styles.selected_asset_button}
                    aria-label={`${headerTitle}, ${value.symbol}`}
                    aria-describedby={descriptionId}
                    aria-haspopup="dialog"
                    aria-expanded={isOpen}
                    disabled={disabled}
                    onClick={handleOpen}
                >
                    <img
                        className={styles.img}
                        src={value.image}
                        alt=""
                        aria-hidden="true"
                    />
                    <span>{value.symbol}</span>
                    <ChevronDownIcon />
                </Button>
                <span id={descriptionId} hidden>
                    {describeAssetIdentity(value)}
                </span>

                <BottomSheet
                    isOpen={isOpen}
                    headerTitle={headerTitle}
                    onClose={handleDismiss}
                    returnFocus={triggerRef}
                    initialFocus={IS_TMA ? undefined : searchRef}
                >
                    <AssetList searchRef={searchRef} onChange={handleChange} />
                    <FormButton
                        text="Close"
                        containerClassName={styles.footer_container}
                        onClick={handleDismiss}
                    ></FormButton>
                </BottomSheet>
            </>
        );
    }
);
