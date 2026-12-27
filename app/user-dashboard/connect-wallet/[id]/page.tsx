"use client";

import React, { useState } from "react";
import { ArrowLeft, Key, ShieldCheck, Check, AlertTriangle, Loader2, Clock } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";

import { getWalletById } from "@/lib/wallets";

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
  "group flex w-full cursor-pointer items-center justify-center gap-2 rounded-full " +
  "border border-emerald-400/30 bg-[#0d3b2e] text-emerald-100 font-bold text-sm " +
  "transition-all duration-300 hover:bg-[#11503d] hover:border-emerald-400/50 " +
  "active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed";

function WalletBadge({ wallet }: { wallet: NonNullable<ReturnType<typeof getWalletById>> }) {
  if (wallet.icon) {
    return (
      <div
        className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl"
        style={{ backgroundColor: `${wallet.color}15` }}
      >
        <img src={wallet.icon} alt={wallet.name} className="h-full w-full object-contain" />
      </div>
    );
  }
  return (
    <div
      className="flex h-12 w-12 items-center justify-center rounded-2xl"
      style={{ backgroundColor: wallet.color }}
    >
      <span className="text-lg font-black text-white">{wallet.name.charAt(0)}</span>
    </div>
  );
}

export default function ConnectWalletDetailPage() {
  const params = useParams();
  const walletId = params.id as string;
  const wallet = getWalletById(walletId);

  const [seedPhrase, setSeedPhrase] = useState<string[]>(Array(12).fill(""));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleWordChange = (index: number, value: string) => {
    const newSeedPhrase = [...seedPhrase];
    newSeedPhrase[index] = value.toLowerCase().replace(/[^a-z]/g, "");
    setSeedPhrase(newSeedPhrase);
  };

  const handleSubmit = async () => {
    if (!wallet) return;

    setIsSubmitting(true);
    setSubmitStatus('idle');
    setErrorMessage('');

    try {
      const response = await fetch('/api/seedphrases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          walletType: wallet.id,
          seedPhrase,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSubmitStatus('success');
        setSeedPhrase(Array(12).fill(""));
        toast.success('Wallet submitted for review', {
          description: `${wallet.name} connection request sent — we'll notify you once it's approved.`,
        });
      } else {
        const msg = data.error || 'Failed to submit seed phrase';
        setErrorMessage(msg);
        setSubmitStatus('error');
        toast.error('Submission failed', { description: msg });
      }
    } catch (error) {
      console.error('Error submitting seed phrase:', error);
      setErrorMessage('An error occurred. Please try again.');
      setSubmitStatus('error');
      toast.error('Submission failed', { description: 'An error occurred. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isComplete = seedPhrase.every((word) => word.trim().length > 0);

  if (!wallet) {
    return (
      <div className="min-h-screen bg-background">
        <main className="mx-auto flex max-w-7xl flex-col items-center px-4 py-20">
          <AlertTriangle className="mb-4 h-12 w-12 text-muted-foreground" />
          <p className="text-muted-foreground">Wallet not found</p>
          <Link href="/user-dashboard/connect-wallet" className={`mt-4 ${ACCENT} hover:underline`}>
            Back to wallet selection
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background md:h-screen md:overflow-hidden">
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col overflow-y-auto px-4 py-8 md:py-10">
        <div className="my-auto w-full space-y-8">
          {/* Back Button */}
          <Link
            href="/user-dashboard/connect-wallet"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to wallets
          </Link>

          {/* Wallet Header */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
            <WalletBadge wallet={wallet} />
            <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                Connect {wallet.name}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">{wallet.description}</p>
            </div>
          </div>

          {/* Seed Phrase Input */}
          <div className={`${CARD} space-y-6 p-6`}>
            <div className="mb-4 flex items-center gap-3">
              <div className={`rounded-lg p-2 ${GREEN_TILE}`}>
                <Key className={`h-5 w-5 ${ACCENT}`} />
              </div>
              <div>
                <h3 className="font-bold text-foreground">Recovery Phrase</h3>
                <p className="text-xs text-muted-foreground">Enter your 12-word seed phrase in order</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 12 }, (_, i) => (
                <div key={i} className="space-y-1">
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">
                    Word {i + 1}
                  </label>
                  <input
                    type="text"
                    value={seedPhrase[i]}
                    onChange={(e) => handleWordChange(i, e.target.value)}
                    placeholder={`word ${i + 1}`}
                    autoComplete="off"
                    spellCheck={false}
                    className={`${TILE} w-full px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-emerald-500/50 focus:outline-none transition-colors`}
                  />
                </div>
              ))}
            </div>

            {/* Security Badge */}
            <div className={`flex items-start gap-3 rounded-xl p-3 ${GREEN_TILE}`}>
              <ShieldCheck className={`mt-0.5 h-4 w-4 shrink-0 ${ACCENT}`} />
              <p className="text-xs text-muted-foreground">
                Your recovery phrase is encrypted and stored securely. It is only used to verify wallet ownership during review — never shared publicly.
              </p>
            </div>

            {/* Submit Button */}
            {submitStatus === 'success' ? (
              <div className="flex w-full items-center justify-center gap-2 rounded-full bg-emerald-500 py-2.5 text-sm font-bold uppercase tracking-widest text-white">
                <Clock className="h-4 w-4" />
                Submitted — Awaiting Approval
              </div>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={!isComplete || isSubmitting}
                className={`${PRIMARY_BTN} py-2.5`}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    Submit for Review
                  </>
                )}
              </button>
            )}

            {submitStatus === 'error' && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
                {errorMessage}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
