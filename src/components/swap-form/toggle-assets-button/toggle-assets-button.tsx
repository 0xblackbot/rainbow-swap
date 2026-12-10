import {FC} from 'react';

import styles from './toggle-assets-button.module.css';
import {ArrowUpDownIcon} from '../../../assets/icons/ArrowUpDownIcon/ArrowUpDownIcon';

interface Props {
    disabled: boolean;
    onClick: () => void;
}

export const ToggleAssetsButton: FC<Props> = ({disabled, onClick}) => (
    <button
        className={styles.currency_selector_button}
        disabled={disabled}
        onClick={onClick}
        aria-label="Swap input and output assets"
    >
        <ArrowUpDownIcon height="20px" width="20px" className={styles.icon} />
    </button>
);
