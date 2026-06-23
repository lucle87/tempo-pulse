// Cau hinh server Tempo Pulse - API du lieu on-chain cho chinh chain Tempo.

export type NetworkName = "mainnet" | "testnet";

export const NETWORK: NetworkName =
  (process.env.TEMPO_NETWORK as NetworkName) || "mainnet";

type Net = {
  chainId: number;
  rpcHttp: string;
  explorer: string;
  // Cac stablecoin TIP-20 pho bien tren Tempo de tra balance.
  tokens: { symbol: string; address: `0x${string}`; decimals: number }[];
  testnet: boolean;
};

export const CONFIG: Record<NetworkName, Net> = {
  mainnet: {
    chainId: 4217,
    rpcHttp: process.env.TEMPO_RPC_URL || "https://rpc.tempo.xyz",
    explorer: "https://explore.tempo.xyz",
    tokens: [
      { symbol: "USDT0", address: "0x20c00000000000000000000014f22ca97301eb73", decimals: 6 },
      { symbol: "USDC.e", address: "0x20c000000000000000000000b9537d11c60e8b50", decimals: 6 },
    ],
    testnet: false,
  },
  testnet: {
    chainId: 42431,
    rpcHttp: process.env.TEMPO_RPC_URL || "https://rpc.moderato.tempo.xyz",
    explorer: "https://explore.testnet.tempo.xyz",
    tokens: [
      { symbol: "pathUSD", address: "0x20c0000000000000000000000000000000000000", decimals: 6 },
    ],
    testnet: true,
  },
};

export const active = CONFIG[NETWORK];

// Gia moi lan goi.
export const PRICE = process.env.PULSE_PRICE || "0.010000";
export const PRICE_AMOUNT = process.env.PULSE_PRICE_AMOUNT || "0.01";

// Token nhan tien: USDC.e tren Tempo (default). Da kiem chung qua 4 nguon
// (Apollo, Tempo Activity Score, AgentCash, Cloudflare docs) la token agent dung
// de tra duoc. KHONG dung USDT0 (0x20c0...14f22ca97301eb73) thi agent khong tra.
export const PAY_TOKEN = (process.env.PAY_TOKEN ||
  "0x20c000000000000000000000b9537d11c60e8b50") as `0x${string}`;

export const RECIPIENT_ADDRESS = (process.env.NEXT_PUBLIC_RECIPIENT_ADDRESS ||
  process.env.RECIPIENT_ADDRESS ||
  "0x0000000000000000000000000000000000000000") as `0x${string}`;

export const BASE_URL = process.env.BASE_URL || "http://localhost:3000";

export const REALM_HOST = (() => {
  try {
    return new URL(BASE_URL).host;
  } catch {
    return "localhost:3000";
  }
})();

export const MPP_SECRET_KEY =
  process.env.MPP_SECRET_KEY || "dev-secret-change-me-in-production-please-32b";
