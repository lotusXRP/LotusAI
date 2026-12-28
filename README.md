
# LotusAI

A responsive XRP Ledger intelligence workspace.

## Features

- Paper-trading agent swarm with scenario sizing, risk gates, and a session-local paper order log
- Clearly labeled illustrative ledger and market snapshot
- Interactive AI-style analyst chat
- XRP and RLUSD watchlist
- Responsive navigation and dark/light themes

The swarm is a local simulation, not an autonomous trading system. It uses only the prices and balance entered in the form, enforces a 2% maximum risk setting, a 25% maximum exposure, and a 1.5 minimum reward/risk ratio, and never connects to an exchange or sends live orders. Its paper order log is cleared when the page is refreshed. The displayed ledger and asset data are illustrative, not live feeds.

## Installation

The app has no third-party dependencies.

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:3000`.

## Development

```bash
npm test
npm run dev
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md)

## Security

See [SECURITY.md](SECURITY.md)

## License

MIT
