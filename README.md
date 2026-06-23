# Tempo Pulse - On-chain data API for the Tempo blockchain

MPP service: agent gui mot dia chi (vi hoac token) -> server doc THANG tu Tempo RPC
bang viem -> tra ve du lieu on-chain co cau truc (balance, tx count, token supply...).
Tra phi per-call qua MPP tren Tempo.

## Vi sao dang lam
Agent MPP song tren Tempo, tra tien bang stablecoin Tempo - nhung CHUA co API du lieu
on-chain cho chinh Tempo. CoinGecko/Mobula lam chain lon, khong lam Tempo. Day lap
khoang trong do: data ve chinh cai chain ma agent dang chay. Khach va minh cung mot chain.
Nguon data = blockchain cong khai (free, doc bang viem), KHONG mua lai cua ai.

## Endpoint
POST /api/onchain  body: { "address": "0x..." }
- Neu la VI: tra balance stablecoin (USDT0, USDC) + so giao dich.
- Neu la TOKEN: tra name, symbol, decimals, total supply.

## Chay local
```
npm install
cp .env.example .env   # dien RECIPIENT_ADDRESS (ca 2 dong)
npm run dev
```
Kiem tra: /openapi.json, /llms.txt, trang chu.

## Test khong can tra tien (preview)
Them PREVIEW_KEY=xxx vao .env, restart, roi:
```
curl.exe -X POST "http://localhost:3000/api/onchain?preview=xxx" -H "Content-Type: application/json" -d "{\"address\":\"0x...\"}"
```
Dung mot dia chi vi hoac token co that tren Tempo de thay data.
XOA PREVIEW_KEY tren production khi xong.

## Deploy + dang ky (giong 2 service truoc)
1. Push GitHub -> import Vercel -> ENV (BASE_URL = url Vercel domain chinh, RECIPIENT ca 2 dong,
   MPP_SECRET_KEY, CONTACT_EMAIL, TEMPO_NETWORK=mainnet).
2. Validate: npx -y @agentcash/discovery@latest discover "https://<url>"
3. Dang ky: mppscan.com/register.

## Luu y thang than
- Tempo moi launch (3/2026), data on-chain con it -> ket qua co the "mong" luc dau. Vao som.
- mppx da co @modelcontextprotocol/sdk san (tranh loi build).
- realm da ep = domain chinh (REALM_HOST) de khop khi dang ky mppscan.
- RPC cong khai co rate limit; neu dong, dien TEMPO_RPC_URL = RPC rieng (Chainstack free).
- PAY_TOKEN da set USDC.e (0x20c0...b9537d11c60e8b50) - token AgentCash/Apollo/Agent
  that dung de tra. Da kiem chung 4 nguon. KHONG dung USDT0 thi agent khong tra duoc.
- Thi truong agent con nho. Day la dat cho som + lap khoang trong data Tempo.
