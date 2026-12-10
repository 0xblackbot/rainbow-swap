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
    initialFocus?: RefObject<HTMLInputElement | null>;
}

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
    initialFocus,
    children
}) => {
    const [isVisible, setIsVisible] = useState(false);
    const headerId = useId();
    const dialogRef = useRef<HTMLDialogElement>(null);

    usePreventScroll(isOpen);
    useTrackPageView(headerTitle, isOpen);
    useEnableBackButton(isOpen, onClose);

    useEffect(() => {
        if (isOpen) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setIsVisible(true);
        } else {
            const timer = setTimeout(() => setIsVisible(false), 400);
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    useLayoutEffect(() => {
        const dialog = dialogRef.current;
        if (isOpen && isVisible && dialog && !dialog.open) {
            dialog.showModal();
            (initialFocus?.current ?? dialog).focus({preventScroll: true});
        } else if (!isOpen && dialog?.open) {
            dialog.close();
            returnFocus?.current?.focus({preventScroll: true});
        }
    }, [initialFocus, isOpen, isVisible, returnFocus]);

    const className = getClassName(
        styles.modal_backdrop,
        isOpen ? styles.open : styles.close
    );
    const content = (
        <ContentContainer>
            <div
                className={styles.modal_content}
                onClick={e => e.stopPropagation()}
            >
                {isVisible && (
                    <>
                        <div className={styles.header_container}>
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
                                    width="24px"
                                    height="24px"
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
                onKeyDown={wrapDialogFocus}
                onClose={() => {
                    if (isOpen && !dialogRef.current?.open) {
                        onClose();
                        returnFocus.current?.focus({preventScroll: true});
                    }
                }}
            >
                {content}
            </dialog>
        );
    }

    return (
        <div className={className} onClick={onClose}>
            {content}
        </div>
    );
};
