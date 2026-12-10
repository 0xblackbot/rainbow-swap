export interface TonBalanceArray {
    address: string;
    balance: string | number;
    last_activity: string;
    status: string;
    interfaces: string[];
    name: string;
    is_scam: boolean;
    memo_required: boolean;
    get_methods: string[];
    is_wallet: boolean;
}
