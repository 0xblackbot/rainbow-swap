import {Asset, AssetsRecord} from 'rainbow-swap-sdk';

import {DEFAULT_ASSETS_RECORD} from '../../data/assets-record';
import {LoadableEntityState} from '../types';
import {createEntity} from '../utils/create-entity';

export interface AssetsState {
    list: LoadableEntityState<Asset[]>;
    isFilteredList: boolean;
    record: AssetsRecord;
    lastRequestId?: string;
}

export const assetsInitialState: AssetsState = {
    list: createEntity(Object.values(DEFAULT_ASSETS_RECORD)),
    isFilteredList: false,
    record: DEFAULT_ASSETS_RECORD
};
