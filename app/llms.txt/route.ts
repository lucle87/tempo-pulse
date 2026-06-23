import { PRICE, BASE_URL } from "@/lib/config";

export const dynamic = "force-dynamic";

export async function GET() {
  const text = `# Tempo Pulse - On-chain data for the Tempo blockchain

Look up any wallet or token address on Tempo and get on-chain data read directly
from the chain: balances, transaction counts, token supply, and metadata.
The first on-chain data API built for Tempo - the chain where MPP agents already live.
Pay-per-call via MPP on Tempo. No API key, no signup.

## Why this exists
MPP agents transact on Tempo and pay in Tempo stablecoins, but there is no simple
on-chain data API for Tempo itself. Big data providers (CoinGecko, Mobula) cover
large chains, not Tempo. This fills that gap: data about the chain the agents run on.

## When to use this
- Check a wallet's stablecoin balance (USDT0, USDC.e) before acting on Tempo
- Verify a token contract: name, symbol, decimals, total supply
- Inspect a counterparty address (tx count, holdings) before a transaction
- Any agent operating on Tempo that needs to read on-chain state

## Endpoint
POST ${BASE_URL}/api/onchain   (price: ${PRICE} USD per call, paid via MPP on Tempo)

Request body (JSON):
{ "address": "0x..." }   // a wallet OR a token contract address on Tempo

Response (200, JSON) - for a WALLET:
{
  "type": "wallet",
  "address": "0x...",
  "chain": "Tempo",
  "balances": [ { "symbol": "USDT0", "amount": "12.5", "raw": "12500000", "address": "0x..." } ],
  "txCount": 42,
  "explorer": "https://explore.tempo.xyz/address/0x...",
  "disclaimer": "..."
}

Response (200, JSON) - for a TOKEN:
{
  "type": "token",
  "address": "0x...",
  "chain": "Tempo",
  "name": "...", "symbol": "...", "decimals": 6,
  "totalSupply": "1000000",
  "explorer": "https://explore.tempo.xyz/token/0x...",
  "disclaimer": "..."
}

## Payment
Unpaid requests return HTTP 402 with a WWW-Authenticate: Payment challenge
(method="tempo", intent="charge"). Pay with mppx, then retry.
Use: npx mppx ${BASE_URL}/api/onchain --method POST -J '{"address":"0x..."}'

## Notes
- Data read directly from Tempo RPC. Informational only, not financial advice.
- Discovery document: ${BASE_URL}/openapi.json
`;
  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
