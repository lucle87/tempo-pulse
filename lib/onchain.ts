// Doc du lieu on-chain Tempo bang viem qua RPC cong khai (free).
// Khong phu thuoc API ben thu ba - nguon la chinh blockchain.

import { createPublicClient, http, formatUnits, isAddress, getAddress } from "viem";
import { active } from "./config";

// ERC-20 / TIP-20 ABI toi thieu can dung.
const ERC20_ABI = [
  { type: "function", name: "balanceOf", stateMutability: "view", inputs: [{ name: "a", type: "address" }], outputs: [{ type: "uint256" }] },
  { type: "function", name: "totalSupply", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
  { type: "function", name: "decimals", stateMutability: "view", inputs: [], outputs: [{ type: "uint8" }] },
  { type: "function", name: "symbol", stateMutability: "view", inputs: [], outputs: [{ type: "string" }] },
  { type: "function", name: "name", stateMutability: "view", inputs: [], outputs: [{ type: "string" }] },
] as const;

function client() {
  return createPublicClient({
    transport: http(active.rpcHttp, { timeout: 6000, retryCount: 1, retryDelay: 300 }),
  });
}

export type WalletInfo = {
  type: "wallet";
  address: string;
  chain: string;
  balances: { symbol: string; address: string; amount: string; raw: string }[];
  txCount: number;
  explorer: string;
};

export type TokenInfo = {
  type: "token";
  address: string;
  chain: string;
  name: string;
  symbol: string;
  decimals: number;
  totalSupply: string;
  rawTotalSupply: string;
  explorer: string;
};

// Phan biet input la dia chi gi va tra ve dung loai data.
export async function fetchOnchain(input: string): Promise<WalletInfo | TokenInfo> {
  const addr = input.trim();
  if (!isAddress(addr)) {
    throw new Error("Invalid address. Provide a valid 0x address (wallet or token).");
  }
  const checksum = getAddress(addr);
  const c = client();

  // Thu doc nhu mot token truoc (co symbol + totalSupply => la token).
  try {
    const [symbol, name, decimals, totalSupply] = await Promise.all([
      c.readContract({ address: checksum, abi: ERC20_ABI, functionName: "symbol" }),
      c.readContract({ address: checksum, abi: ERC20_ABI, functionName: "name" }),
      c.readContract({ address: checksum, abi: ERC20_ABI, functionName: "decimals" }),
      c.readContract({ address: checksum, abi: ERC20_ABI, functionName: "totalSupply" }),
    ]);
    const dec = Number(decimals);
    return {
      type: "token",
      address: checksum,
      chain: active.testnet ? "Tempo Testnet" : "Tempo",
      name: String(name),
      symbol: String(symbol),
      decimals: dec,
      totalSupply: formatUnits(totalSupply as bigint, dec),
      rawTotalSupply: (totalSupply as bigint).toString(),
      explorer: `${active.explorer}/token/${checksum}`,
    };
  } catch {
    // Khong phai token contract -> xu ly nhu vi.
  }

  // Coi nhu vi: doc balance cac stablecoin + so giao dich.
  const balances: WalletInfo["balances"] = [];
  await Promise.all(
    active.tokens.map(async (t) => {
      try {
        const raw = (await c.readContract({
          address: t.address,
          abi: ERC20_ABI,
          functionName: "balanceOf",
          args: [checksum],
        })) as bigint;
        if (raw > 0n) {
          balances.push({
            symbol: t.symbol,
            address: t.address,
            amount: formatUnits(raw, t.decimals),
            raw: raw.toString(),
          });
        }
      } catch {
        // bo qua token loi
      }
    })
  );

  let txCount = 0;
  try {
    txCount = await c.getTransactionCount({ address: checksum });
  } catch {
    txCount = 0;
  }

  return {
    type: "wallet",
    address: checksum,
    chain: active.testnet ? "Tempo Testnet" : "Tempo",
    balances,
    txCount,
    explorer: `${active.explorer}/address/${checksum}`,
  };
}
