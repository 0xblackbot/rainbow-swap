import {PropsWithChildren} from 'react';

import styles from './custom-input.module.css';
import {getClassName} from '../../../utils/style.utils';

interface Props extends PropsWithChildren {
    isPending: boolean;
    className: string;
    as?: 'p' | 'span';
}

export const QuoteValue = ({
    isPending,
    className,
    as: Element = 'p',
    children
}: Props) => {
    return (
        <Element
            className={getClassName(
                className,
                isPending ? styles.quote_pulsing : ''
            )}
            aria-hidden={isPending || undefined}
        >
            {children}
        </Element>
    );
};
