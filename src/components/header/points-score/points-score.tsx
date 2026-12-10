import styles from './points-score.module.css';
import {useModals} from '../../../contexts/modals/modals.hook';
import {useWalletAddress} from '../../../hooks/use-wallet-address.hook';
import {usePointsSelector} from '../../../store/wallet/wallet-selectors';

export const PointsScore = () => {
    const walletAddress = useWalletAddress();
    const modals = useModals();
    const points = usePointsSelector();

    const handleClick = () => modals.openPointsModal();

    return (
        <button
            type="button"
            className={styles.container}
            onClick={handleClick}
        >
            <span className={styles.rim}>
                <span className={styles.container_body}>
                    <span className={styles.text}>
                        {walletAddress && points > 0
                            ? `${points} XP`
                            : 'Farm XP'}
                    </span>
                </span>
            </span>
        </button>
    );
};
