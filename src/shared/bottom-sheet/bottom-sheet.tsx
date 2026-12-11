import {EmptyFn} from '@rnw-community/shared';
import {
    FC,
    KeyboardEvent,
    PropsWithChildren,
    RefObject,
    useEffect,
    useId,
    useLayoutEffect,
    useRef,
    useState
} from 'react';

import styles from './bottom-sheet.module.css';
import {useSheetSwipe} from './use-sheet-swipe.hook';
import {XIcon} from '../../assets/icons/XIcon/XIcon';
import {useTrackPageView} from '../../hooks/use-analytics.hook';
import {useEnableBackButton} from '../../hooks/use-enable-back-button.hook';
import {usePreventScroll} from '../../hooks/use-prevent-scrolling.hook';
import {getClassName} from '../../utils/style.utils';
import {ContentContainer} from '../content-container/content-container';

interface Props extends PropsWithChildren {
    isOpen: boolean;
    onClose: EmptyFn;
    headerTitle: string;
    returnFocus?: RefObject<HTMLButtonElement | null>;
}

const CLOSE_FALLBACK_MS = 500;

const wrapDialogFocus = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== 'Tab') {
        return;
    }

    const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>(
        'button:not(:disabled)'
    );
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    const [edge, next] = event.shiftKey ? [first, last] : [last, first];

    if (event.target === edge && next) {
        event.preventDefault();
        next.focus({preventScroll: true});
    }
};

export const BottomSheet: FC<Props> = ({
    isOpen,
    onClose,
    headerTitle,
    returnFocus,
    children
}) => {
    const [isVisible, setIsVisible] = useState(isOpen);
    const headerId = useId();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const restoreKeyboardFocus = useRef(false);

    // Mount the content in the same commit that starts the transition.
    if (isOpen && !isVisible) {
        setIsVisible(true);
    }

    const swipeHandlers = useSheetSwipe(panelRef, isOpen, onClose);
    usePreventScroll(isOpen);
    useTrackPageView(headerTitle, isOpen);
    useEnableBackButton(isOpen, onClose);

    useEffect(() => {
        if (!isOpen && isVisible) {
            const timer = setTimeout(
                () => setIsVisible(false),
                CLOSE_FALLBACK_MS
            );
            return () => clearTimeout(timer);
        }
    }, [isOpen, isVisible]);

    useLayoutEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) {
            return;
        }

        if (!isOpen) {
            delete dialog.dataset.entryReady;
            if (!dialog.open) {
                return;
            }

            dialog.close();
            const trigger = returnFocus?.current;
            if (restoreKeyboardFocus.current) {
                trigger?.focus({preventScroll: true});
            } else if (document.activeElement === trigger) {
                trigger?.blur();
            }
            return;
        }

        if (!dialog.open) {
            restoreKeyboardFocus.current =
                returnFocus?.current?.matches(':focus-visible') ?? false;
            // Focus the dialog before the browser can scroll to a moving child.
            dialog.autofocus = true;
            dialog.showModal();
            if (document.activeElement !== dialog) {
                dialog.focus({preventScroll: true});
            }
        }

        if (dialog.hasAttribute('data-entry-ready')) {
            return;
        }

        // Give the native dialog and the updated viewport one paint before the slide.
        let frame = requestAnimationFrame(() => {
            frame = requestAnimationFrame(() => {
                dialog.dataset.entryReady = '';
            });
        });
        return () => cancelAnimationFrame(frame);
    }, [isOpen, returnFocus]);

    const className = getClassName(
        styles.modal_backdrop,
        isOpen ? styles.open : ''
    );
    const content = (
        <ContentContainer>
            <div
                ref={panelRef}
                className={styles.modal_content}
                onClick={e => e.stopPropagation()}
                onTransitionEnd={event => {
                    if (
                        !isOpen &&
                        event.target === event.currentTarget &&
                        event.propertyName === 'transform'
                    ) {
                        setIsVisible(false);
                    }
                }}
            >
                {isVisible && (
                    <>
                        <div
                            className={styles.header_container}
                            {...swipeHandlers}
                        >
                            <p id={headerId} className={styles.header_text}>
                                {headerTitle}
                            </p>
                            <button
                                className={styles.header_button}
                                onClick={onClose}
                                type="button"
                                aria-label="Close"
                            >
                                <XIcon
                                    className={styles.xIcon}
                                    width="18px"
                                    height="18px"
                                />
                            </button>
                        </div>
                        {children}
                    </>
                )}
            </div>
        </ContentContainer>
    );

    if (returnFocus) {
        return (
            <dialog
                ref={dialogRef}
                className={className}
                aria-labelledby={headerId}
                inert={!isOpen}
                onClick={onClose}
                onPointerDownCapture={() => {
                    restoreKeyboardFocus.current = false;
                }}
                onKeyDown={event => {
                    restoreKeyboardFocus.current = true;
                    wrapDialogFocus(event);
                }}
                onCancel={event => {
                    event.preventDefault();
                    onClose();
                }}
            >
                {content}
            </dialog>
        );
    }

    return (
        <div className={className} inert={!isOpen} onClick={onClose}>
            {content}
        </div>
    );
};
