# Swap links

The website and Mini App share the same swap form. Website links use two token
slugs or TON addresses in raw or friendly format, with an optional decimal
input amount. For example,
`/USDT/TON?amount=100` opens `/USDT/GRAM?amount=100`. Both names resolve to the
native asset ID `ton`. New native-coin links use `GRAM`.

The form resolves both tokens before applying a positive amount at the input
token's exact precision. An invalid amount leaves the field empty. If the pair
cannot be resolved, the usual form displays “Pair not found” in the input-error
line and leaves the linked amount unapplied until the user starts a fresh swap.
The amount and token controls are disabled while a linked pair is being resolved.

The current amount is reflected in the URL without adding history entries.
When the pair is reversed, the amount stays as entered up to the new input
token's precision. Excess digits are truncated. The form removes `amount` from
the link when the input is empty or zero. URL updates preserve unrelated query
parameters such as the web referral `r`, as well as the current fragment.
Wallet balances and Max use plain decimal strings. The form converts these
amounts to integer smallest units for route requests and balance checks.
Swap becomes available when the current request returns transaction messages
for the selected pair, exact amount, wallet, and route settings.

Telegram referral links continue to pass their existing value through
`startapp`. A native launch link can also use
`startapp=swap_v1_<base64url>`, with unpadded base64url-encoded UTF-8 JSON.
The object has string fields `input` and `output` and optional string fields
`amount` and `referral`. The Mini App seeds the form from this payload on a
launch at its root. On reload, a pair already in the URL and its current amount
take precedence. The optional referral follows existing Telegram attribution.
Shareable web links contain the pair and amount without Telegram session data.

## Search indexing

The homepage stays at `/` and opens the default GRAM → USDT swap. The explicit
`/GRAM/USDT` link opens the same swap and declares `/` as canonical. Other swap
directions declare their preferred pair path as canonical. Canonical URLs omit
amounts, referrals and fragments. The homepage can still read and update `amount`
in its query string.

A confirmed invalid pair keeps the form and its error visible and adds
`noindex`. A listed pair awaiting token data keeps its build-time metadata.
Unlisted links declare a canonical after resolving the pair. Failed, empty,
or filtered responses cannot confirm that a linked token is missing.

Generate the two indexing files in the backend repository, then copy `sitemap.xml`
to `public/` and `sitemap-pairs.json` to `data/` together. The root-site build
checks that the lists match and emits static HTML for each listed URL. The HTML
includes a pair description, token addresses where the URL uses them, and ordinary
links to selected pairs. The details start below the viewport while JavaScript
loads, and React replaces them with the live swap form. They appear at the top
of the page when JavaScript is disabled.

Netlify serves those files at their extensionless paths and uses a separate swap
shell for other links, so unknown routes do not inherit the homepage canonical.
