import {ReactElement, useId} from 'react';
import {RowComponentProps} from 'react-window';

import styles from './asset-list-item.module.css';
import {AssetListItemProps} from './asset-list-item.props';
import {AlertIcon} from '../../../../../../assets/icons/AlertIcon/AlertIcon';
import {TON} from '../../../../../../globals';
import {formatNumber} from '../../../../../../utils/format-number.utils';
import {Skeleton} from '../../../../../skeleton/skeleton';

export const AssetListItem = ({
    ariaAttributes,
    index,
    style,
    isLoading,
    dataArray
}: RowComponentProps<AssetListItemProps>): ReactElement | null => {
    const descriptionId = useId();

    if (isLoading) {
        return (
            <div style={style} aria-hidden="true">
                <div className={styles.container}>
                    <Skeleton isLoading={true} className={styles.img} />
                    <div className={styles.info_container}>
                        <div className={styles.info_container_row}>
                            <Skeleton isLoading={true}>
                                <p>symbol</p>
                            </Skeleton>
                            <Skeleton isLoading={true}>
                                <p>balance</p>
                            </Skeleton>
                        </div>
                        <div className={styles.info_container_row}>
                            <Skeleton isLoading={true}>
                                <p>some long name</p>
                            </Skeleton>
                            <Skeleton isLoading={true}>
                                <p>dollar balance</p>
                            </Skeleton>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // List end
    if (index >= dataArray.length) {
        return (
            <div style={style} {...ariaAttributes}>
                <p className={styles.search_hint_text}>
                    Pss, try to search tokens...
                </p>
            </div>
        );
    }

    const item = dataArray[index];

    const usdAmount = parseFloat(item.balance) * item.asset.usdExchangeRate;
    const identity =
        item.asset.address === TON
            ? 'Native asset on TON.'
            : `TON jetton master address ${item.asset.address}.`;
    const verification =
        item.asset.verification === 'whitelist'
            ? 'Allowlisted.'
            : 'Unverified.';

    return (
        <div style={style} {...ariaAttributes}>
            <button
                type="button"
                className={styles.token_button}
                aria-label={`Select ${item.asset.name} (${item.asset.symbol})`}
                aria-describedby={descriptionId}
                onClick={item.onClick}
            >
                <img
                    className={styles.img}
                    src={item.asset.image}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                />
                <span className={styles.info_container}>
                    <span className={styles.info_container_row}>
                        <span className={styles.info_container_row}>
                            <span className={styles.asset_symbol}>
                                {item.asset.symbol}
                            </span>
                            {item.asset.verification !== 'whitelist' && (
                                <AlertIcon width={16} height={16} />
                            )}
                        </span>
                        <span className={styles.coin_balance}>
                            {item.balance}
                        </span>
                    </span>
                    <span className={styles.info_container_row}>
                        <span className={styles.asset_name}>
                            {item.asset.name}
                        </span>
                        <span className={styles.dollar_balance}>
                            ≈{formatNumber(usdAmount, 2)}$
                        </span>
                    </span>
                </span>
            </button>
            <span id={descriptionId} hidden>
                {`${identity} ${verification} Balance ${item.balance} ${item.asset.symbol}.`}
            </span>
        </div>
    );
};
