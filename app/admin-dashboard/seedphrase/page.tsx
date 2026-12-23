"use client";

import React, { useState, useCallback, useEffect } from "react";
import { Activity, Check, X, Clock, Key, Copy, Trash2, Wallet, AlertTriangle } from "lucide-react";
import { getWalletById } from "@/lib/wallets";
import {
  CARD,
  GREEN_TILE,
  ACCENT,
  PAGE_TITLE,
  PAGE_SUBTITLE,
} from "@/components/admin-dashboard/ui";

// Helpers
const getStatusClasses = (status: string) => {
  switch (status) {
    case "approved":
      return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
    case "rejected":
      return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
    default:
      return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400";
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case "approved":
      return <Check className="w-4 h-4 mr-1" />;
    case "rejected":
      return <X className="w-4 h-4 mr-1" />;
    default:
      return <Clock className="w-4 h-4 mr-1" />;
  }
};

type PendingAction = {
  type: "approve" | "reject" | "delete";
  id: string;
  userName?: string;
} | null;

export default function AdminSeedphrasePage() {
  const [seedphrases, setSeedphrases] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [copiedWord, setCopiedWord] = useState<{ seedphraseId: string; wordIndex: number } | null>(null);

  const loadSeedphrases = useCallback(async () => {
    setError(null);
    try {
      setLoading(true);
      const res = await fetch("/api/admin/seedphrases", { cache: "no-store" });
      if (!res.ok) {
        setSeedphrases([]);
        setError("Failed to load seed phrases");
        return;
      }
      const data = await res.json();
      setSeedphrases(
        (Array.isArray(data) ? data : []).map((s: any) => ({
          ...s,
          id: s.id || s._id,
        }))
      );
    } catch (e: any) {
      setSeedphrases([]);
      setError(e?.message || "Unable to load seed phrases");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!mounted) return;
      await loadSeedphrases();
    })();
    return () => {
      mounted = false;
    };
  }, [loadSeedphrases]);

  const handleAction = useCallback(async (id: string, newStatus: string) => {
    setError(null);
    try {
      setLoading(true);
      const res = await fetch(`/api/admin/seedphrases`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (!res.ok) {
        const msg = await res.json().catch(() => ({}));
        setError(msg?.error || `Failed to update status (${res.status})`);
        return;
      }
      await loadSeedphrases();
    } catch (e: any) {
      setError(e?.message || "Action failed");
    } finally {
      setLoading(false);
    }
  }, [loadSeedphrases]);

  const handleDelete = useCallback(async (id: string) => {
    setError(null);
    try {
      setLoading(true);
      const res = await fetch(`/api/admin/seedphrases?id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const msg = await res.json().catch(() => ({}));
        setError(msg?.error || `Failed to delete (${res.status})`);
        return;
      }
      await loadSeedphrases();
    } catch (e: any) {
      setError(e?.message || "Delete failed");
    } finally {
      setLoading(false);
    }
  }, [loadSeedphrases]);

  const copyToClipboard = useCallback(async (text: string, seedphraseId: string, wordIndex?: number) => {
    try {
      await navigator.clipboard.writeText(text);
      if (wordIndex !== undefined) {
        setCopiedWord({ seedphraseId, wordIndex });
        setTimeout(() => setCopiedWord(null), 2000);
      }
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  }, []);

  // Confirmation modal trigger helpers
  const requestAction = useCallback((type: "approve" | "reject" | "delete", id: string, userName?: string) => {
    setPendingAction({ type, id, userName });
  }, []);

  const confirmPendingAction = useCallback(async () => {
    if (!pendingAction) return;
    const { type, id } = pendingAction;
    setPendingAction(null);
    if (type === "approve") {
      await handleAction(id, "approved");
    } else if (type === "reject") {
      await handleAction(id, "rejected");
    } else if (type === "delete") {
      await handleDelete(id);
    }
  }, [pendingAction, handleAction, handleDelete]);

  const StatusPill = ({ status }: { status: string }) => (
    <div
      className={`inline-flex items-center px-3 py-1 text-xs font-medium rounded-full ${getStatusClasses(
        status
      )}`}
    >
      {getStatusIcon(status)}
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </div>
  );

  const modalCopy = (() => {
    if (!pendingAction) return null;
    const name = pendingAction.userName || "this user";
    switch (pendingAction.type) {
      case "approve":
        return {
          title: "Approve Seed Phrase",
          message: `Are you sure you want to approve the seed phrase submission from ${name}?`,
          confirmLabel: "Approve",
          confirmClasses: "bg-emerald-600 hover:bg-emerald-500 text-white",
          icon: <Check className="w-6 h-6 text-emerald-600 dark:text-emerald-300" />,
        };
      case "reject":
        return {
          title: "Reject Seed Phrase",
          message: `Are you sure you want to reject the seed phrase submission from ${name}?`,
          confirmLabel: "Reject",
          confirmClasses: "bg-red-600 hover:bg-red-700 text-white",
          icon: <X className="w-6 h-6 text-red-600" />,
        };
      case "delete":
        return {
          title: "Delete Submission",
          message: `Are you sure you want to permanently delete the seed phrase submission from ${name}? This action cannot be undone.`,
          confirmLabel: "Delete",
          confirmClasses: "bg-red-600 hover:bg-red-700 text-white",
          icon: <AlertTriangle className="w-6 h-6 text-red-600" />,
        };
      default:
        return null;
    }
  })();

  return (
    <div className="min-w-0 w-full space-y-6">
      {/* Header */}
      <div className="flex-1">
        <h1 className={PAGE_TITLE}>Seed Phrase Review</h1>
        <div className="flex items-center gap-4">
          <p className={PAGE_SUBTITLE}>Review and manage all user wallet seed phrase submissions</p>
          <div className="h-[1px] flex-1 bg-border dark:bg-white/[0.07]" />
        </div>
      </div>

      {/* Seedphrases List */}
      <div className={`${CARD} min-w-0 p-4 sm:p-6`}>
        <div className="flex items-center justify-between gap-3 mb-5 pb-4 border-b border-border/60 dark:border-white/[0.07]">
          <h2 className="text-base font-bold tracking-tight text-foreground min-w-0">
            All Seed Phrase Submissions
          </h2>
          <div className={`p-2 rounded-xl shrink-0 ${GREEN_TILE}`}>
            <Key className={`w-4 h-4 ${ACCENT}`} />
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-8 text-sm text-emerald-600 dark:text-emerald-300">
            <Activity className="w-5 h-5 animate-spin mr-2 shrink-0" />
            Loading seed phrases...
          </div>
        )}

        {/* Empty State */}
        {!loading && seedphrases.length === 0 && (
          <div className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
            <Key className="w-10 h-10 mb-3 text-emerald-600 dark:text-emerald-300" />
            <p className="text-base sm:text-lg font-medium text-foreground">No seed phrases found</p>
            <p className="text-sm mt-1">Once users submit seed phrases, they&apos;ll appear here.</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="my-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400 break-words">
            {error}
          </div>
        )}

        {/* Seedphrases List */}
        {!loading && seedphrases.length > 0 && (
          <div className="divide-y divide-border/60 dark:divide-white/[0.07]">
            {seedphrases.map((seedphrase) => {
              const walletIcon =
                seedphrase.walletIcon ||
                getWalletById(seedphrase.walletType)?.icon ||
                "";
              const words: string[] = Array.isArray(seedphrase.seedPhrase)
                ? seedphrase.seedPhrase
                : [];

              return (
                <div
                  key={seedphrase.id}
                  className="py-4 first:pt-1 last:pb-1 transition-colors"
                >
                  {/* Header */}
                  <div className="flex flex-col sm:flex-row items-start justify-between gap-3 sm:gap-4">
                    <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0 w-full">
                      {/* Wallet Icon */}
                      <div
                        className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center overflow-hidden shrink-0 border border-border/60 dark:border-white/10"
                        style={{
                          backgroundColor: walletIcon
                            ? `${seedphrase.walletColor || "#10b981"}15`
                            : seedphrase.walletColor || "#0d3b2e",
                        }}
                      >
                        {walletIcon ? (
                          <img
                            src={walletIcon}
                            alt={seedphrase.walletName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-white font-bold text-lg">
                            {(seedphrase.walletName || "?").charAt(0)}
                          </span>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h3 className="font-semibold text-foreground break-words">
                            {seedphrase.userName || "Unknown User"}
                          </h3>
                          <StatusPill status={seedphrase.status} />
                        </div>
                        <p className="text-sm text-muted-foreground mb-1.5 break-all">
                          {seedphrase.userEmail}
                        </p>
                        <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground flex-wrap">
                          <span className="inline-flex items-center gap-1.5 text-foreground">
                            <Wallet className="w-4 h-4 text-muted-foreground shrink-0" />
                            <span className="break-words">{seedphrase.walletName}</span>
                          </span>
                          <span className="hidden sm:inline">•</span>
                          <span>{new Date(seedphrase.submittedAt).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 shrink-0 flex-wrap w-full sm:w-auto justify-end pt-1 sm:pt-0">
                      {seedphrase.status === "pending" ? (
                        <>
                          <button
                            type="button"
                            onClick={() => requestAction("approve", seedphrase.id, seedphrase.userName)}
                            className="px-3.5 py-1.5 bg-[#0d3b2e] border border-emerald-400/30 text-emerald-100 rounded-full text-xs font-bold hover:bg-[#11503d] hover:border-emerald-400/50 transition disabled:opacity-50 cursor-pointer inline-flex items-center"
                            disabled={loading}
                          >
                            <Check className="w-3.5 h-3.5 mr-1" />
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => requestAction("reject", seedphrase.id, seedphrase.userName)}
                            className="px-3.5 py-1.5 bg-red-600 text-white rounded-full text-xs font-bold hover:bg-red-500 transition disabled:opacity-50 cursor-pointer inline-flex items-center"
                            disabled={loading}
                          >
                            <X className="w-3.5 h-3.5 mr-1" />
                            Reject
                          </button>
                        </>
                      ) : (
                        <div className="text-xs sm:text-sm text-muted-foreground px-1">
                          {seedphrase.status.charAt(0).toUpperCase() + seedphrase.status.slice(1)}
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => requestAction("delete", seedphrase.id, seedphrase.userName)}
                        aria-label="Delete submission"
                        className="p-2 text-muted-foreground hover:text-red-600 hover:bg-red-500/10 rounded-full transition cursor-pointer"
                        disabled={loading}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpandedId(expandedId === seedphrase.id ? null : seedphrase.id)}
                        aria-label={expandedId === seedphrase.id ? "Collapse seed phrase" : "Expand seed phrase"}
                        className="px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted rounded-full transition cursor-pointer"
                      >
                        {expandedId === seedphrase.id ? "▲" : "▼"}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Seed Phrase */}
                  {expandedId === seedphrase.id && (
                    <div className="mt-4 p-3 sm:p-4 bg-muted/40 dark:bg-black/25 border border-border/60 dark:border-white/[0.06] rounded-xl">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                        {words.length}-Word Seed Phrase
                      </h4>
                      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                        {words.map((word: string, index: number) => (
                          <div
                            key={index}
                            className="flex items-center gap-2 bg-card border border-border rounded-lg px-2.5 py-2 min-w-0"
                          >
                            <span className="text-xs font-medium text-muted-foreground w-5 shrink-0">
                              {index + 1}.
                            </span>
                            <span className="flex-1 text-sm text-foreground font-mono truncate">
                              {word}
                            </span>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(word, seedphrase.id, index)}
                              className={`p-1 transition cursor-pointer shrink-0 ${copiedWord?.seedphraseId === seedphrase.id && copiedWord?.wordIndex === index
                                  ? "text-emerald-500"
                                  : "text-muted-foreground hover:text-foreground"
                                }`}
                              title="Copy word"
                            >
                              {copiedWord?.seedphraseId === seedphrase.id && copiedWord?.wordIndex === index ? (
                                <Check className="w-3.5 h-3.5" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(words.join(" "), seedphrase.id)}
                        className="mt-3 text-sm text-emerald-600 dark:text-emerald-300 hover:underline font-medium inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Copy className="w-4 h-4" />
                        Copy full seed phrase
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {pendingAction && modalCopy && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4"
          onClick={() => setPendingAction(null)}
        >
          <div
            className="bg-card w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl shadow-xl border border-border p-5 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
                {modalCopy.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-foreground">
                  {modalCopy.title}
                </h3>
                <p className="text-sm text-muted-foreground mt-1 break-words">
                  {modalCopy.message}
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 mt-5">
              <button
                type="button"
                onClick={() => setPendingAction(null)}
                className="px-4 py-2 rounded-full text-xs font-bold border border-border text-foreground hover:bg-muted transition cursor-pointer w-full sm:w-auto"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmPendingAction}
                className={`px-4 py-2 rounded-full text-xs font-bold transition disabled:opacity-50 cursor-pointer w-full sm:w-auto ${modalCopy.confirmClasses}`}
                disabled={loading}
              >
                {modalCopy.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}