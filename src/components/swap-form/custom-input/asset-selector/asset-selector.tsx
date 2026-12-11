import {Asset} from 'rainbow-swap-sdk';
import {FC, memo, useCallback, useEffect, useId, useRef, useState} from 'react';

import {AssetList} from './asset-list/asset-list';
import styles from './asset-selector.module.css';
import {ChevronDownIcon} from '../../../../assets/icons/ChevronDownIcon/ChevronDownIcon';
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

const KEYBOARD_VIEWPORT_INSET = 100;
const KEYBOARD_DISMISS_FALLBACK_MS = 500;
const IOS_KEYBOARD_DISMISS_MS = 350;

const isIOS = () =>
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const isKeyboardCoveringPicker = (viewport: VisualViewport) =>
    viewport.scale === 1 &&
    document.documentElement.clientHeight - viewport.height >
        KEYBOARD_VIEWPORT_INSET;

export const AssetSelector: FC<Props> = memo(
    ({value, headerTitle, disabled, onChange}) => {
        const dispatch = useDispatch();
        const [isOpen, setIsOpen] = useState(false);
        const descriptionId = useId();
        const triggerRef = useRef<HTMLButtonElement>(null);
        const cancelPendingOpen = useRef<(() => void) | null>(null);
        const tappedWhileEditing = useRef(false);

        useEffect(() => () => cancelPendingOpen.current?.(), [disabled]);

        useEffect(() => {
            if (!isOpen) {
                dispatch(setAssetsSearchValue(''));
            }
        }, [dispatch, isOpen]);

        const handleOpen = () => {
            if (cancelPendingOpen.current) {
                return;
            }

            const needsIOSKeyboardFallback =
                tappedWhileEditing.current && isIOS();
            tappedWhileEditing.current = false;
            const focusedElement = document.activeElement;
            if (focusedElement instanceof HTMLInputElement) {
                focusedElement.blur();
            }

            const viewport = window.visualViewport;
            const keyboardViewport =
                viewport && isKeyboardCoveringPicker(viewport)
                    ? viewport
                    : null;
            if (!keyboardViewport && !needsIOSKeyboardFallback) {
                setIsOpen(true);
                return;
            }

            // Start the slide once the keyboard clears the bottom of the screen.
            const openPicker = () => {
                cancelPendingOpen.current?.();
                setIsOpen(true);
            };
            const handleResize = () => {
                if (
                    keyboardViewport &&
                    !isKeyboardCoveringPicker(keyboardViewport)
                ) {
                    openPicker();
                }
            };
            const handleOutsidePress = (event: PointerEvent) => {
                if (
                    event.target instanceof Node &&
                    !triggerRef.current?.contains(event.target)
                ) {
                    cancelPendingOpen.current?.();
                }
            };
            const timeout = setTimeout(
                openPicker,
                keyboardViewport
                    ? KEYBOARD_DISMISS_FALLBACK_MS
                    : IOS_KEYBOARD_DISMISS_MS
            );
            keyboardViewport?.addEventListener('resize', handleResize);
            document.addEventListener('pointerdown', handleOutsidePress, true);
            cancelPendingOpen.current = () => {
                clearTimeout(timeout);
                keyboardViewport?.removeEventListener('resize', handleResize);
                document.removeEventListener(
                    'pointerdown',
                    handleOutsidePress,
                    true
                );
                cancelPendingOpen.current = null;
            };
        };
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
                    onPointerDownCapture={event => {
                        tappedWhileEditing.current =
                            event.pointerType === 'touch' &&
                            document.activeElement instanceof HTMLInputElement;
                    }}
                    onPointerCancel={() => {
                        tappedWhileEditing.current = false;
                    }}
                    onKeyDown={() => {
                        tappedWhileEditing.current = false;
                    }}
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
                >
                    <AssetList
                        selectedAddress={value.address}
                        onChange={handleChange}
                    />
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
