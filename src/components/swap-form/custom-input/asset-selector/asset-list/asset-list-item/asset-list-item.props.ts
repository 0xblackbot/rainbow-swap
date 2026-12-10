import {Asset} from 'rainbow-swap-sdk';

export interface AssetListItemProps {
    isLoading: boolean;
    selectedAddress: string;
    dataArray: {
        asset: Asset;
        balance: string;
        onClick: () => void;
    }[];
}
