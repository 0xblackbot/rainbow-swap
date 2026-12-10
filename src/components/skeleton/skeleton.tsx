import {FC, PropsWithChildren} from 'react';

import styles from './skeleton.module.css';
import {getClassName} from '../../utils/style.utils';

interface Props extends PropsWithChildren {
    isLoading: boolean;
    className?: string;
    inert?: boolean;
}

export const Skeleton: FC<Props> = ({
    isLoading,
    className,
    inert,
    children
}) => (
    <div
        inert={inert}
        aria-hidden={inert || undefined}
        className={getClassName(
            className ?? '',
            isLoading ? styles.skeleton_loading : ''
        )}
    >
        {children}
    </div>
);
