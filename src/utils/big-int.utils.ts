export const toNano = (src: string, decimals: number) => {
    const precision = 10n ** BigInt(decimals);

    // Check sign
    let neg = false;
    while (src.startsWith('-')) {
        neg = !neg;
        src = src.slice(1);
    }
    // Split string
    if (src === '.') {
        throw Error('Invalid number');
    }
    const parts = src.split('.');
    if (parts.length > 2) {
        throw Error('Invalid number');
    }
    // Prepare parts
    let whole = parts[0];
    let frac = parts[1];
    if (!whole) {
        whole = '0';
    }
    if (!frac) {
        frac = '';
    }
    if (frac.length > decimals) {
        throw Error('Invalid number');
    }
    while (frac.length < decimals) {
        frac += '0';
    }
    // Convert
    let r = BigInt(whole) * precision + BigInt(frac);
    if (neg) {
        r = -r;
    }
    return r;
};

export const fromNano = (value: bigint, decimals: number) => {
    if (decimals === 0) {
        return value.toString();
    }

    const sign = value < 0n ? '-' : '';
    const digits = (value < 0n ? -value : value)
        .toString()
        .padStart(decimals + 1, '0');
    const whole = digits.slice(0, -decimals);
    const fraction = digits.slice(-decimals).replace(/0+$/, '');
    return fraction ? `${sign}${whole}.${fraction}` : sign + whole;
};

export const toPlainDecimal = (value: string) => {
    const match = /^(-?)(\d+)(?:\.(\d+))?e([+-]?\d{1,3})$/i.exec(value);
    if (!match) {
        return value;
    }

    const [, sign, whole, fraction = '', exponent] = match;
    const digits = whole + fraction;
    const point = whole.length + Number(exponent);
    if (point <= 0) {
        return `${sign}0.${'0'.repeat(-point)}${digits}`;
    }
    if (point >= digits.length) {
        return sign + digits.padEnd(point, '0');
    }
    return `${sign}${digits.slice(0, point)}.${digits.slice(point)}`;
};
