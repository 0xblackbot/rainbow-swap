import {Asset} from 'rainbow-swap-sdk';

import {BalancesRecord} from '../../../../../../types/balances-record.type';

export interface AssetListItemProps {
    isLoading: boolean;
    selectedAddress: string;
    assets: Asset[];
    balances: BalancesRecord;
    onChange: (asset: Asset) => void;
}
