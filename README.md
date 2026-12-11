# Rainbow 🌈

An open source repository for the Rainbow Swap frontend interface and smart contracts maintained by [Blackbot](https://blackbot.technology/). Rainbow Swap is an aggregator on TON 💎.

![main banner](docs/assets/main%20banner.png)

### Interfaces

- TMA: [@rainbow_swap_bot](https://t.me/rainbow_swap_bot)
- Web: [rainbow.ag](https://rainbow.ag)

[Swap links and amount prefill](docs/swap-links.md)

### Agent integrations

- Browser agents can call `get_swap_quote` on Rainbow.ag. [WebMCP guide](docs/features/webmcp-swap-quotes.md)
- Remote MCP clients can connect to `https://api.rainbow.ag/api/mcp` over
  Streamable HTTP and call `get_best_route`. [Official MCP Registry entry](https://registry.modelcontextprotocol.io/v0.1/servers/ag.rainbow%2Fswap/versions/latest) · [Agent discovery catalog](https://rainbow.ag/.well-known/ard.json)

### Socials / Contact

- Telegram Channel: [@rainbow_swap](https://t.me/rainbow_swap)
- Community Chat: [@rainbow_swap_chat](https://t.me/rainbow_swap_chat)
- Email: [info.blackbot@gmail.com](mailto:info.blackbot@gmail.com)

### Problem

TON DEXes have fragmented liquidity, each with its own set of liquid tokens. As the TON ecosystem grows, this uneven distribution worsens, leading to inefficient trades and arbitrage opportunities. Users often lose money due to the high price impact when swapping tokens on a single DEX.

### Solution

Rainbow Swap searches supported TON DEX pools for the best estimated swap
result. It can split a trade across multiple routes and compares the combined
output after pool fees, price impact, and estimated execution costs such as
network gas. You review the quote and approve the swap once in your wallet.

### Examples

![Not example](docs/assets/not%20example.png)
![USDT example](docs/assets/usdt%20example.png)

### Results

Our user-friendly interface allows seamless swaps with the most efficient routes, considering swap distribution and gas costs. Swap now with our bot [@rainbow_swap_bot](https://t.me/rainbow_swap_bot) and share your thoughts and suggestions in [Community Chat](https://t.me/rainbow_swap_chat)! 🌈🚀

# Development info

### Getting Started

1. Clone repository

```
git clone https://github.com/0xblackbot/rainbow-swap.git && cd rainbow-swap
```

2. Install dependencies

```
yarn
```

3. Start the development server

```
yarn start
```

[Instructions for running the development application as TMA](docs/TMA-development.md)

Before opening a pull request, ensure the code passes all pipeline checks. You can run:

```
yarn ts
yarn lint
```

### Smart contract

[Rainbow routing wallet](contracts/rainbow-wallet/README.md) smart contract acts as a middleman, enabling seamless swaps between two different decentralized exchanges (DEXes) in a single transaction.

To guard against asset loss (there have been no such cases yet), it also allows users to withdraw GRAM or jettons, similar to a Jetton Wallet contract.

Events diagram:

![smart contract events diagram](docs/assets/smart-contract-events-diagram.svg)

Smart contracts are written using [FunC](https://docs.ton.org/develop/func/overview).  
All code can be found in the [contracts](contracts) folder.

To build `Rainbow routing wallet` smart contract run

```
yarn build:contract
```

### License

This project is licensed under the Apache License 2.0 - see the [LICENSE](LICENSE) file for details.
