import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tempo Pulse - On-chain data API for Tempo",
  description: "Wallet & token data read directly from the Tempo blockchain. Pay-per-call via MPP.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#0b0d12", color: "#e8eaf0", fontFamily: "ui-sans-serif, system-ui, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
