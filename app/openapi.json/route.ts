// GET /openapi.json - discovery document chuan mppscan.

import { PRICE, RECIPIENT_ADDRESS, BASE_URL } from "@/lib/config";

export const dynamic = "force-dynamic";

export async function GET() {
  const doc = {
    openapi: "3.1.0",
    info: {
      title: "Tempo Pulse",
      version: "1.0.0",
      description:
        "On-chain data for the Tempo blockchain. Look up any wallet or token address and get balances, transaction counts, token supply, and metadata, read directly from Tempo. The first on-chain data API built for Tempo, where MPP agents already live. Pay-per-call via MPP on Tempo. No API key, no signup.",
      "x-guidance":
        "Use Tempo Pulse WHEN you need on-chain data about an address on the Tempo blockchain. Pass an 'address' (a wallet or a TIP-20/ERC-20 token contract). For a wallet, you get stablecoin balances (USDT0, USDC.e) and transaction count. For a token, you get name, symbol, decimals, and total supply. Useful for agents operating on Tempo that need to check a counterparty balance, verify a token, or inspect an address before acting. Unpaid requests return HTTP 402 with a Tempo payment challenge; pay with mppx and retry. Full agent docs at /llms.txt.",
      contact: {
        name: "Tempo Pulse",
        email: process.env.CONTACT_EMAIL || "lucle87@example.com",
        url: BASE_URL,
      },
    },
    servers: [{ url: BASE_URL }],
    "x-docs": { llmsTxt: BASE_URL + "/llms.txt" },
    "x-discovery": { ownershipProofs: [RECIPIENT_ADDRESS] },
    paths: {
      "/api/onchain": {
        post: {
          operationId: "getTempoOnchainData",
          summary: "Tempo on-chain lookup - balances, token info, tx count",
          tags: ["data", "blockchain", "tempo", "onchain", "wallet", "token"],
          "x-agent-guidance": {
            whenToUse:
              'Use when an agent needs on-chain data for an address on the Tempo blockchain: wallet balances (USDT0, USDC.e) and tx count, or token name/symbol/decimals/supply. For checking a counterparty or verifying a token before acting on Tempo.',
            input:
              'POST JSON: { address (wallet or TIP-20/ERC-20 token contract on Tempo, 0x...) }.',
            output:
              "type ('wallet'|'token'), balances[] or token metadata, txCount, and an explorer link.",
            paymentFlow:
              'First call returns HTTP 402 with a Tempo MPP challenge. Pay with mppx (USDC.e on Tempo), then retry the same request to get 200.',
          },
          "x-payment-info": {
            price: { mode: "fixed", amount: PRICE, currency: "USD" },
            protocols: [{ mpp: {} }],
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    address: {
                      type: "string",
                      description:
                        "A wallet address or a TIP-20/ERC-20 token contract address on Tempo (0x...).",
                    },
                  },
                  required: ["address"],
                },
              },
            },
          },
          responses: {
            "200": {
              description: "On-chain data for the address.",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      type: { type: "string", description: "'wallet' or 'token'." },
                      address: { type: "string" },
                      chain: { type: "string" },
                      balances: {
                        type: "array",
                        items: {
                          type: "object",
                          properties: {
                            symbol: { type: "string" },
                            address: { type: "string" },
                            amount: { type: "string" },
                            raw: { type: "string" },
                          },
                        },
                      },
                      txCount: { type: "integer" },
                      name: { type: "string" },
                      symbol: { type: "string" },
                      decimals: { type: "integer" },
                      totalSupply: { type: "string" },
                      explorer: { type: "string" },
                      disclaimer: { type: "string" },
                    },
                    required: ["type", "address", "chain"],
                  },
                },
              },
            },
            "400": { description: "Bad Request - missing or invalid address." },
            "402": { description: "Payment Required" },
          },
        },
      },
    },
  };

  return Response.json(doc, { headers: { "Cache-Control": "no-store" } });
}
