# WebMCP swap quotes

Rainbow.ag exposes one read-only browser tool, `get_swap_quote`, for agents in
browsers that support WebMCP. It takes `inputToken`, `outputToken`, and
`inputAmount`. Specify tokens by Rainbow link slug or TON jetton master
address. `GRAM` and `TON` both select the native asset. Enter a positive amount
as a plain decimal string at the input token's precision.

1. Rainbow resolves the token identities and requests a fresh wallet-free
   estimate from `/api/best-route` using the swap defaults.
2. The tool returns the resolved token identities and verification status,
   estimated output before any inline referral fee, minimum output after fees
   and slippage, routing fee percentage, and estimated gas in GRAM. It returns
   a clear error for invalid input, an unknown token, an unavailable route,
   or a failed lookup.
3. The prefilled Rainbow.ag link lets the user review a current route in the
   swap form and approve it in their wallet. The tool leaves the active form
   as it was and uses no wallet or referral information.

Test on localhost with the WebMCP testing flag enabled or in a browser agent
that already supports WebMCP. Chrome's origin trial token for
`https://rainbow.ag` is served in the HTML `<head>`. Replace it in
[index.html](../../index.html) when renewing the trial. The regular swap app
also works in browsers without WebMCP and in the Telegram Mini App.
[Chrome WebMCP guide](https://developer.chrome.com/docs/ai/webmcp)
