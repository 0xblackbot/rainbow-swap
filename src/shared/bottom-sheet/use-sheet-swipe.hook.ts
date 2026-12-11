import {PointerEvent, RefObject, useLayoutEffect, useRef} from 'react';

const DISMISS_DISTANCE = 72;
const DRAG_START_DISTANCE = 6;

interface Swipe {
    pointerId: number;
    startX: number;
    startY: number;
    offset?: number;
    dismissFrame?: number;
    panel: HTMLDivElement;
}

const resetDragStyles = (panel: HTMLDivElement) => {
    delete panel.dataset.dragging;
    panel.style.removeProperty('transform');
};

const isHeaderButton = (target: EventTarget | null) =>
    target instanceof Element && target.closest('button') !== null;

const preventNativeGesture = (event: TouchEvent) => {
    if (event.cancelable && !isHeaderButton(event.target)) {
        event.preventDefault();
    }
};

export const useSheetSwipe = (
    panelRef: RefObject<HTMLDivElement | null>,
    isOpen: boolean,
    onClose: () => void
) => {
    const activeSwipe = useRef<Swipe | null>(null);
    const headerRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const header = headerRef.current;
        if (!isOpen || !header) {
            return;
        }

        // A fast flick can still generate a native click after the sheet closes.
        header.addEventListener('touchstart', preventNativeGesture, {
            passive: false
        });

        return () => {
            header.removeEventListener('touchstart', preventNativeGesture);
            const swipe = activeSwipe.current;
            if (!swipe) {
                return;
            }

            activeSwipe.current = null;
            if (swipe.dismissFrame !== undefined) {
                cancelAnimationFrame(swipe.dismissFrame);
            }
            resetDragStyles(swipe.panel);
        };
    }, [isOpen]);

    const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
        const panel = panelRef.current;
        if (
            !isOpen ||
            activeSwipe.current ||
            !panel?.parentElement ||
            event.pointerType !== 'touch' ||
            !event.isPrimary ||
            isHeaderButton(event.target)
        ) {
            return;
        }

        event.currentTarget.setPointerCapture(event.pointerId);
        activeSwipe.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            panel
        };
    };

    const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
        const swipe = activeSwipe.current;
        if (swipe?.pointerId !== event.pointerId) {
            return;
        }

        const distance = event.clientY - swipe.startY;
        if (swipe.offset === undefined) {
            const anchor = swipe.panel.parentElement;
            if (
                !anchor ||
                distance < DRAG_START_DISTANCE ||
                distance <= Math.abs(event.clientX - swipe.startX)
            ) {
                return;
            }
            swipe.offset =
                swipe.panel.getBoundingClientRect().top -
                anchor.getBoundingClientRect().top;
            swipe.panel.dataset.dragging = '';
        }

        const offset = Math.max(0, swipe.offset + distance);
        swipe.panel.style.transform = `translate3d(0, ${offset}px, 0)`;
    };

    const endSwipe = (event: PointerEvent<HTMLDivElement>) => {
        const swipe = activeSwipe.current;
        if (
            swipe?.pointerId !== event.pointerId ||
            swipe.dismissFrame !== undefined
        ) {
            return;
        }

        const distance = event.clientY - swipe.startY;
        if (
            event.type === 'pointerup' &&
            distance >= DISMISS_DISTANCE &&
            distance > Math.abs(event.clientX - swipe.startX)
        ) {
            // Let the browser finish the touch and release pointer capture before closing.
            swipe.dismissFrame = requestAnimationFrame(onClose);
            return;
        }

        activeSwipe.current = null;
        resetDragStyles(swipe.panel);
    };

    return {
        ref: headerRef,
        onPointerDown,
        onPointerMove,
        onPointerUp: endSwipe,
        onPointerCancel: endSwipe,
        onLostPointerCapture: endSwipe
    };
};
