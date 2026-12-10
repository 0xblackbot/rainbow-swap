const TELEGRAM_SWAP_PREFIX = 'swap_v1_';

interface TelegramSwapLink {
    input: string;
    output: string;
    amount?: string;
    referral?: string;
}

export const isTelegramSwapLink = (startParam: string | undefined) =>
    startParam?.startsWith(TELEGRAM_SWAP_PREFIX) === true;

export const decodeTelegramSwapLink = (
    startParam: string
): TelegramSwapLink | undefined => {
    const encoded = startParam.slice(TELEGRAM_SWAP_PREFIX.length);
    if (encoded.length > 512 || !/^[A-Za-z0-9_-]+$/.test(encoded)) {
        return undefined;
    }

    try {
        const binary = atob(encoded.replace(/-/g, '+').replace(/_/g, '/'));
        const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
        const payload: unknown = JSON.parse(new TextDecoder().decode(bytes));
        if (
            typeof payload === 'object' &&
            payload !== null &&
            'input' in payload &&
            typeof payload.input === 'string' &&
            payload.input !== '' &&
            'output' in payload &&
            typeof payload.output === 'string' &&
            payload.output !== ''
        ) {
            return {
                input: payload.input,
                output: payload.output,
                amount:
                    'amount' in payload && typeof payload.amount === 'string'
                        ? payload.amount
                        : undefined,
                referral:
                    'referral' in payload &&
                    typeof payload.referral === 'string' &&
                    payload.referral !== ''
                        ? payload.referral
                        : undefined
            };
        }
    } catch (error) {
        if (!(error instanceof SyntaxError || error instanceof DOMException)) {
            throw error;
        }
    }

    return undefined;
};

export const truncateSwapAmount = (amount: string, decimals: number) => {
    const [whole, fraction] = amount.split('.');
    return fraction === undefined || decimals === 0
        ? whole
        : `${whole}.${fraction.slice(0, decimals)}`;
};

export const readSwapLinkAmount = (
    amount: string | null | undefined,
    decimals: number
) => {
    if (!amount || !/^\d+(?:\.\d+)?$/.test(amount) || !/[1-9]/.test(amount)) {
        return '';
    }

    return (amount.split('.')[1]?.length ?? 0) <= decimals ? amount : '';
};

export const updateSwapAmountSearch = (search: string, amount: string) => {
    const params = new URLSearchParams(search);
    const values = params.getAll('amount');
    const normalizedAmount = amount.replace(/\.$/, '');
    if (/[1-9]/.test(normalizedAmount)) {
        if (values.length === 1 && values[0] === normalizedAmount) {
            return search;
        }
        params.set('amount', normalizedAmount);
    } else {
        if (values.length === 0) {
            return search;
        }
        params.delete('amount');
    }

    const query = params.toString();
    return query === '' ? '' : `?${query}`;
};
