"use client";

import React, { useState, useEffect } from "react";
import { Wallet, Link2, Check, Clock, ShieldCheck, Loader2 } from "lucide-react";
import Link from "next/link";

import { WALLETS, WalletInfo } from "@/lib/wallets";

// ─── Design tokens (same as other user-dashboard pages) ─────────────────────
const CARD =
  "relative overflow-hidden rounded-3xl border border-border bg-card " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

const TILE =
  "rounded-2xl border border-border bg-muted/30 " +
  "dark:border-white/[0.08] dark:bg-[#0b0d0c] " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.06)_0%,rgba(0,0,0,0)_55%)]";

const ACCENT = "text-emerald-600 dark:text-emerald-300";

const GREEN_TILE =
  "bg-emerald-900/10 dark:bg-[#0d3b2e] border border-emerald-500/20 dark:border-emerald-400/20";

const PRIMARY_BTN =
  "group flex cursor-pointer items-center justify-center gap-2 rounded-full " +
  "border border-emerald-400/30 bg-[#0d3b2e] text-emerald-100 font-bold text-sm " +
  "transition-all duration-300 hover:bg-[#11503d] hover:border-emerald-400/50 " +
  "active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed";

interface WalletStatus extends WalletInfo {
  status?: 'pending' | 'approved' | 'rejected';
}

function WalletIcon({ wallet, size = "w-12 h-12" }: { wallet: WalletStatus; size?: string }) {
  if (wallet.icon) {
    return (
      <div
        className={`${size} rounded-xl flex items-center justify-center overflow-hidden shrink-0`}
        style={{ backgroundColor: `${wallet.color}15` }}
      >
        <img src={wallet.icon} alt={wallet.name} className="w-full h-full object-contain" />
      </div>
    );
  }
  return (
    <div
      className={`${size} rounded-xl flex items-center justify-center shrink-0`}
      style={{ backgroundColor: wallet.color }}
    >
      <span className="text-white font-black text-lg">{wallet.name.charAt(0)}</span>
    </div>
  );
}

export default function ConnectWalletPage() {
  const [wallets, setWallets] = useState<WalletStatus[]>(
    WALLETS.map((w) => ({ ...w }))
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const res = await fetch('/api/seedphrases', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          const submissions: any[] = data.seedphrases || [];

          // Latest submission per wallet wins (API returns newest first)
          const statusMap = new Map<string, 'pending' | 'approved' | 'rejected'>();
          for (const s of submissions) {
            if (!statusMap.has(s.walletType)) {
              statusMap.set(s.walletType, s.status);
            }
          }

          setWallets((prev) =>
            prev.map((wallet) => ({
              ...wallet,
              status: statusMap.get(wallet.id),
            }))
          );
        }
      } catch (error) {
        console.error('Error fetching submissions:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSubmissions();
  }, []);

  return (
    <div className="min-h-screen">
      <main className="mx-auto max-w-7xl py-8 md:py-5">
        <div className="space-y-8">
          {/* Page Header */}
          <div className="flex items-center gap-3">
            {/* <div className={`p-2.5 ${GREEN_TILE} rounded-2xl`}>
              <Wallet className={`w-6 h-6 ${ACCENT}`} />
            </div> */}
            <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                Connect Your Wallet
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Link a supported wallet to enable deposits and withdrawals
              </p>
            </div>
          </div>

          {/* Security Notice */}
          <div className={`flex items-start gap-3 rounded-2xl p-4 ${GREEN_TILE}`}>
            <ShieldCheck className={`mt-0.5 h-5 w-5 shrink-0 ${ACCENT}`} />
            <div>
              <p className={`mb-1 text-sm font-semibold ${ACCENT}`}>
                Secure Connection
              </p>
              <p className="text-xs text-muted-foreground">
                Your recovery phrase is encrypted and stored securely. Submissions are reviewed by our team before activation — we never share your phrase.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className={`h-8 w-8 animate-spin ${ACCENT}`} />
            </div>
          ) : (
            /* Wallet Grid */
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {wallets.map((wallet) => (
                <div key={wallet.id} className={`${CARD} p-6 transition-all hover:border-emerald-500/40`}>
                  {/* Wallet Header */}
                  <div className="mb-4 flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <WalletIcon wallet={wallet} />
                      <div>
                        <h3 className="font-bold text-foreground">{wallet.name}</h3>
                        {wallet.status === 'approved' && (
                          <div className="mt-0.5 flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                            <Check className="h-3 w-3" />
                            <span>Connected</span>
                          </div>
                        )}
                        {wallet.status === 'pending' && (
                          <div className="mt-0.5 flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                            <Clock className="h-3 w-3" />
                            <span>Pending review</span>
                          </div>
                        )}
                        {wallet.status === 'rejected' && (
                          <div className="mt-0.5 flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400">
                            <span>Rejected — resubmit</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="mb-5 line-clamp-2 text-xs text-muted-foreground">
                    {wallet.description}
                  </p>

                  {/* Action */}
                  {wallet.status === 'approved' ? (
                    <div className={`${PRIMARY_BTN} w-full py-3`}>
                      <Check className="h-4 w-4" />
                      Connected
                    </div>
                  ) : wallet.status === 'pending' ? (
                    <div className={`${TILE} flex w-full cursor-not-allowed items-center justify-center gap-2 py-3 text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400`}>
                      <Clock className="h-4 w-4" />
                      Pending Approval
                    </div>
                  ) : (
                    <Link
                      href={`/user-dashboard/connect-wallet/${wallet.id}`}
                      className={`${PRIMARY_BTN} w-full py-3 text-xs uppercase tracking-widest`}
                    >
                      {/* <Link2 className="h-4 w-4" /> */}
                      Connect Wallet
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
