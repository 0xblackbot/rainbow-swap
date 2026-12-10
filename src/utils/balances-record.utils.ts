import {AxiosResponse} from 'axios';

import {fromNano} from './big-int.utils';
import {TON, TON_DECIMALS} from '../globals';
import {BalancesArray} from '../interfaces/balance-object.interface';
import {TonBalanceArray} from '../interfaces/ton-balance-response.interface';
import {BalancesRecord} from '../types/balances-record.type';

export const getBalancesRecord = async (
    jettonsResponse: AxiosResponse<BalancesArray>,
    accountResponse: AxiosResponse<TonBalanceArray>
) => {
    const {Address} = await import('@ton/core');

    const balancesRecord: BalancesRecord = {};

    jettonsResponse.data.balances.forEach(balanceObject => {
        const parsedAddress = Address.parse(
            balanceObject.jetton.address
        ).toString();
        balancesRecord[parsedAddress] = fromNano(
            BigInt(balanceObject.balance),
            balanceObject.jetton.decimals
        );
    });

    const tonBalance = accountResponse.data.balance;
    if (typeof tonBalance === 'number' && !Number.isSafeInteger(tonBalance)) {
        throw new Error('TON balance could not be read as an exact integer');
    }
    balancesRecord[TON] = fromNano(BigInt(tonBalance), TON_DECIMALS);

    return balancesRecord;
};
