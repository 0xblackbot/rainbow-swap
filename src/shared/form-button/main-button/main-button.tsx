import {getQueryId} from 'rainbow-swap-sdk';
import {FC, useEffect, useMemo} from 'react';

import {MainButtonProps} from './main-button.props';
import {disableMainButton} from '../../../hooks/use-disable-main-button.hook';

interface MainButtonState extends MainButtonProps {
    id: number;
}

const BUTTONS_STACK: MainButtonState[] = [];
let releaseActionGuard: (() => void) | undefined;

const updateMainButton = (
    previous?: MainButtonState,
    next?: MainButtonState
) => {
    const button = window.Telegram.WebApp.MainButton;

    if (previous?.onClick !== next?.onClick) {
        if (previous) {
            button.offClick(previous.onClick);
        }
        if (next) {
            button.onClick(next.onClick);
        }
    }
    if (next && previous?.text !== next.text) {
        button.setText(next.text);
    }

    if (next?.disabled && !releaseActionGuard) {
        releaseActionGuard = disableMainButton();
    } else if (!next?.disabled && releaseActionGuard) {
        releaseActionGuard();
        releaseActionGuard = undefined;
    }
};

export const MainButton: FC<MainButtonProps> = ({text, onClick, disabled}) => {
    const ID = useMemo(() => getQueryId(), []);

    useEffect(() => {
        const buttonStateIndex = BUTTONS_STACK.findIndex(
            item => item.id === ID
        );

        const next = {id: ID, text, onClick, disabled};
        const topIndex = BUTTONS_STACK.length - 1;

        if (buttonStateIndex === -1 || buttonStateIndex === topIndex) {
            updateMainButton(BUTTONS_STACK[topIndex], next);
        }

        if (buttonStateIndex === -1) {
            BUTTONS_STACK.push(next);
        } else {
            BUTTONS_STACK[buttonStateIndex] = next;
        }
    }, [ID, text, onClick, disabled]);

    useEffect(() => {
        return () => {
            const buttonStateIndex = BUTTONS_STACK.findIndex(
                item => item.id === ID
            );

            if (buttonStateIndex !== -1) {
                const isLast = buttonStateIndex === BUTTONS_STACK.length - 1;

                if (isLast) {
                    updateMainButton(
                        BUTTONS_STACK[buttonStateIndex],
                        BUTTONS_STACK[buttonStateIndex - 1]
                    );
                }

                BUTTONS_STACK.splice(buttonStateIndex, 1);
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return null;
};
