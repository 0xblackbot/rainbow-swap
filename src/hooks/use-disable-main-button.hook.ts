import {useEffect} from 'react';

const DEFAULT_TEXT_COLOR = '#FFFFFF';
const DEFAULT_HINT_COLOR = '#96969d';
let activeGuards = 0;
let restoreMainButton: (() => void) | undefined;

export const disableMainButton = () => {
    if (activeGuards === 0) {
        const button = window.Telegram.WebApp.MainButton;
        const {color, textColor, isActive} = button;
        button.disable();
        button.color = DEFAULT_HINT_COLOR;
        button.textColor = DEFAULT_TEXT_COLOR;

        restoreMainButton = () => {
            button.color = color;
            button.textColor = textColor;
            if (isActive) {
                button.enable();
            }
        };
    }
    activeGuards += 1;

    return () => {
        activeGuards -= 1;
        if (activeGuards === 0) {
            restoreMainButton?.();
            restoreMainButton = undefined;
        }
    };
};

export const useDisableMainButton = (condition: boolean) => {
    useEffect(() => (condition ? disableMainButton() : undefined), [condition]);
};
