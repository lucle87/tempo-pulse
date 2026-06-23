// Endpoint tra du lieu on-chain Tempo, gate bang MPP.
// THU TU QUAN TRONG: doi tien (402) TRUOC, validate address SAU.
// Ly do: AgentCash/agent khi discover se probe endpoint khong kem body de lay
// challenge 402. Neu validate address truoc, no nhan 400 "Missing address" va
// bao fail (dung loi tung gap o QR Forge). Charge truoc thi probe luon thay 402.

import { NextRequest } from "next/server";
import { Mppx, tempo } from "mppx/server";
import {
  active,
  PAY_TOKEN,
  PRICE_AMOUNT,
  RECIPIENT_ADDRESS,
  MPP_SECRET_KEY,
  REALM_HOST,
} from "@/lib/config";
import { fetchOnchain } from "@/lib/onchain";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const mppx = Mppx.create({
  methods: [
    tempo({
      currency: PAY_TOKEN,
      recipient: RECIPIENT_ADDRESS,
      testnet: active.testnet,
    }),
  ],
  secretKey: MPP_SECRET_KEY,
  realm: REALM_HOST,
});

async function build(addressInput: string) {
  const data = await fetchOnchain(addressInput);
  return {
    ...data,
    disclaimer:
      "On-chain data read directly from the Tempo blockchain. Informational only, not financial advice.",
  };
}

// Doc address tu body mot cach an toan (khong nem loi neu thieu body).
async function readAddress(request: NextRequest): Promise<string> {
  try {
    const body = await request.clone().json();
    return (body?.address || "").toString().trim();
  } catch {
    return "";
  }
}

export async function POST(request: NextRequest) {
  const url = new URL(request.url);

  // ===== Preview (test, bo qua thanh toan) =====
  const previewKey = url.searchParams.get("preview");
  const PREVIEW_KEY = process.env.PREVIEW_KEY;
  const isPreview = Boolean(PREVIEW_KEY) && previewKey === PREVIEW_KEY;

  if (isPreview) {
    const address = await readAddress(request);
    if (!address) {
      return Response.json(
        { error: "Missing 'address'. Provide a wallet or token address on Tempo." },
        { status: 400 }
      );
    }
    try {
      const data = await build(address);
      return Response.json({ _preview: true, ...data });
    } catch (err: any) {
      return Response.json({ error: err?.message || "failed" }, { status: 502 });
    }
  }

  // ===== MPP: thu phi TRUOC (ep host = domain chinh de realm dung) =====
  let reqForMpp: Request = request;
  try {
    const fixedUrl = new URL(request.url);
    fixedUrl.host = REALM_HOST;
    fixedUrl.protocol = "https:";
    const headers = new Headers(request.headers);
    headers.set("host", REALM_HOST);
    headers.set("x-forwarded-host", REALM_HOST);
    reqForMpp = new Request(fixedUrl.toString(), {
      method: request.method,
      headers,
      body: await request.clone().arrayBuffer(),
    });
  } catch {
    reqForMpp = request;
  }

  const paid = await mppx.tempo.charge({
    amount: PRICE_AMOUNT,
    recipient: RECIPIENT_ADDRESS,
  })(reqForMpp);

  // Chua tra -> tra challenge 402 NGAY, chua can dung toi address.
  if (paid.status === 402) {
    return paid.challenge;
  }

  // ===== Da tra tien roi moi validate va doc on-chain =====
  const address = await readAddress(request);
  if (!address) {
    return Response.json(
      { error: "Missing 'address'. Provide a wallet or token address on Tempo." },
      { status: 400 }
    );
  }

  try {
    const data = await build(address);
    return paid.withReceipt(Response.json(data));
  } catch (err: any) {
    return Response.json(
      { error: "Failed to read on-chain data: " + (err?.message || "unknown") },
      { status: 502 }
    );
  }
}
