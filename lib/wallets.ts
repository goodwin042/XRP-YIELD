export interface WalletInfo {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
}

// Wallet brand data shared by the connect-wallet pages and stored on submissions.
// `icon` is an optional image URL; when empty the UI renders a colored monogram.
// Logos live in /public/WALLET_IMG.
export const WALLETS: WalletInfo[] = [
  { id: "xaman", name: "Xaman", icon: "/WALLET_IMG/xaman.png", color: "#1B1F24", description: "Connect your Xaman wallet to manage your XRP holdings and interact with the XRP Ledger ecosystem." },
  { id: "trustwallet", name: "Trust Wallet", icon: "/WALLET_IMG/trustwallet.png", color: "#3375BB", description: "Connect your Trust Wallet to securely manage cryptocurrencies across multiple blockchain networks." },
  { id: "ledger", name: "Ledger", icon: "/WALLET_IMG/Ledger.png", color: "#111827", description: "Connect your Ledger hardware wallet for the highest level of security for your crypto assets." },
  { id: "safepal", name: "SafePal", icon: "/WALLET_IMG/SafePal.png", color: "#2563EB", description: "Connect your SafePal wallet to manage assets across multiple chains with built-in security features." },
  { id: "tangem", name: "Tangem", icon: "/WALLET_IMG/Tangem.png", color: "#0F172A", description: "Connect your Tangem card wallet for simple, secure, and private access to your crypto." },
  { id: "dcent", name: "D'CENT", icon: "/WALLET_IMG/DCENT.png", color: "#6D28D9", description: "Connect your D'CENT wallet to manage digital assets with enhanced security and biometric protection." },
  { id: "bifrost", name: "Bifrost", icon: "/WALLET_IMG/Bifrost.png", color: "#EA580C", description: "Connect your Bifrost wallet for multi-chain asset management and decentralized finance access." },
  { id: "exodus", name: "Exodus", icon: "/WALLET_IMG/Exodus.png", color: "#4F46E5", description: "Connect your Exodus wallet to manage, exchange, and grow your crypto portfolio." },
  { id: "metamask", name: "MetaMask", icon: "/WALLET_IMG/MetaMask.png", color: "#F6851B", description: "Connect your MetaMask wallet to access Ethereum, BNB Chain, Polygon, Arbitrum, Base, and other EVM networks." },
  { id: "trezor", name: "Trezor", icon: "/WALLET_IMG/Trezor.png", color: "#00854D", description: "Connect your Trezor hardware wallet for secure offline storage of your cryptocurrency." },
  { id: "keystone", name: "Keystone", icon: "/WALLET_IMG/Keystone.png", color: "#111827", description: "Connect your Keystone hardware wallet for air-gapped, high-security crypto management." },
  { id: "ellipal", name: "Ellipal", icon: "/WALLET_IMG/Ellipal.png", color: "#1E88E5", description: "Connect your Ellipal hardware wallet for completely offline, tamper-proof asset storage." },
  { id: "onekey", name: "OneKey", icon: "/WALLET_IMG/OneKey.png", color: "#0F172A", description: "Connect your OneKey wallet for secure management of assets across multiple blockchains." },
  { id: "arculus", name: "Arculus", icon: "/WALLET_IMG/Arculus.png", color: "#7C3AED", description: "Connect your Arculus card wallet for seamless, secure access to your crypto assets." },
  { id: "joey", name: "Joey Wallet", icon: "/WALLET_IMG/Joey.png", color: "#DB2777", description: "Connect your Joey Wallet to manage your digital assets with a simple, friendly interface." },
  { id: "gemwallet", name: "Gem Wallet", icon: "/WALLET_IMG/Gem.png", color: "#F97316", description: "Connect your Gem Wallet to manage, swap, and grow your crypto portfolio." },
  { id: "zengo", name: "Zengo", icon: "/WALLET_IMG/Zengo.png", color: "#3B82F6", description: "Connect your Zengo wallet for keyless, MPC-secured crypto management." },
  { id: "atomicwallet", name: "Atomic Wallet", icon: "/WALLET_IMG/Atomic.png", color: "#2EB67D", description: "Connect your Atomic Wallet to manage assets across hundreds of cryptocurrencies and tokens." },
  { id: "guarda", name: "Guarda Wallet", icon: "/WALLET_IMG/Guarda.png", color: "#0891B2", description: "Connect your Guarda wallet for multi-chain asset management and built-in exchange." },
  { id: "edge", name: "Edge Wallet", icon: "/WALLET_IMG/Edge.png", color: "#1E293B", description: "Connect your Edge wallet for private, secure management of your crypto assets." },
  { id: "mathwallet", name: "MathWallet", icon: "/WALLET_IMG/MathWallet.png", color: "#0D9488", description: "Connect your MathWallet to access DeFi, NFTs, and multi-chain assets in one place." },
  { id: "klever", name: "Klever Wallet", icon: "/WALLET_IMG/Klever.png", color: "#22C55E", description: "Connect your Klever Wallet to manage crypto assets with built-in swap and earn features." },
];

export const getWalletById = (id: string): WalletInfo | undefined =>
  WALLETS.find((w) => w.id === id);
