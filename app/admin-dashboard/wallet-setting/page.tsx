"use client";

import React, { useState, useEffect, useCallback } from "react";
import { toast, Toaster } from "sonner";
import {
  Wallet,
  Plus,
  Pencil,
  Trash2,
  Copy,
  Check,
  X,
  Loader2,
  Power,
} from "lucide-react";

import {
  CARD,
  TILE,
  GREEN_TILE,
  ACCENT,
  DIVIDER,
  PAGE_TITLE,
  PAGE_SUBTITLE,
  PRIMARY_BTN,
  SECONDARY_BTN,
  DANGER_BTN,
  CARD_TITLE,
  LABEL,
  INPUT,
} from "@/components/admin-dashboard/ui";

// ─── Types ────────────────────────────────────────────────────────────────────
interface DepositAddressItem {
  id: string;
  coin: string;
  name: string;
  label: string;
  address: string;
  network: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface AddressForm {
  coin: string;
  name: string;
  label: string;
  address: string;
  network: string;
  isActive: boolean;
}

// Coins usable as /user-dashboard/deposit/[id] — id is the URL segment
const COINS = [
  { id: "xrp", name: "XRP", network: "XRP Ledger" },
  { id: "bitcoin", name: "Bitcoin", network: "Bitcoin" },
  { id: "ethereum", name: "Ethereum", network: "ERC20" },
  { id: "usdt-trc20", name: "USDT", network: "TRC20" },
  { id: "usdc-erc20", name: "USDC", network: "ERC20" },
  { id: "bnb-bep20", name: "BNB", network: "BEP20" },
  { id: "solana", name: "Solana", network: "Solana" },
  { id: "litecoin", name: "Litecoin", network: "Litecoin" },
  { id: "doge", name: "Dogecoin", network: "Dogecoin" },
  { id: "cardano", name: "Cardano", network: "Cardano" },
];

const coinInfo = (id: string) => COINS.find((c) => c.id === id);

const EMPTY_FORM: AddressForm = {
  coin: "xrp",
  name: "XRP",
  label: "",
  address: "",
  network: "XRP Ledger",
  isActive: true,
};

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function WalletSettingPage() {
  const [addresses, setAddresses] = useState<DepositAddressItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DepositAddressItem | null>(null);
  const [deleting, setDeleting] = useState<DepositAddressItem | null>(null);
  const [form, setForm] = useState<AddressForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deletingInFlight, setDeletingInFlight] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refreshAddresses = useCallback(() => setRefreshKey((k) => k + 1), []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch("/api/admin/deposit-addresses");
        const data = await res.json();
        if (cancelled) return;
        if (res.ok && data.success) {
          setAddresses(data.addresses || []);
        } else {
          toast.error(data.error || "Failed to load wallet addresses");
        }
      } catch {
        if (!cancelled) toast.error("Failed to load wallet addresses");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [refreshKey]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (item: DepositAddressItem) => {
    setEditing(item);
    setForm({
      coin: item.coin,
      name: item.name,
      label: item.label || "",
      address: item.address,
      network: item.network,
      isActive: item.isActive,
    });
    setModalOpen(true);
  };

  const handleCoinChange = (coinId: string) => {
    const info = coinInfo(coinId);
    setForm((f) => ({
      ...f,
      coin: coinId,
      name: info?.name ?? f.name,
      network: info?.network ?? f.network,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.address.trim() || !form.name.trim() || !form.network.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(
        editing ? `/api/admin/deposit-addresses/${editing.id}` : "/api/admin/deposit-addresses",
        {
          method: editing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            coin: form.coin,
            name: form.name.trim(),
            label: form.label.trim() || undefined,
            address: form.address.trim(),
            network: form.network.trim(),
            isActive: form.isActive,
          }),
        }
      );
      const data = await res.json();

      if (res.ok && data.success) {
        toast.success(editing ? "Address updated" : "Address added");
        setModalOpen(false);
        refreshAddresses();
      } else {
        toast.error(data.error || "Failed to save address");
      }
    } catch {
      toast.error("Failed to save address");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item: DepositAddressItem) => {
    try {
      const res = await fetch(`/api/admin/deposit-addresses/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          coin: item.coin,
          name: item.name,
          label: item.label || undefined,
          address: item.address,
          network: item.network,
          isActive: !item.isActive,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(item.isActive ? "Address deactivated" : "Address activated");
        refreshAddresses();
      } else {
        toast.error(data.error || "Failed to update address");
      }
    } catch {
      toast.error("Failed to update address");
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeletingInFlight(true);
    try {
      const res = await fetch(`/api/admin/deposit-addresses/${deleting.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success("Address deleted");
        setDeleting(null);
        refreshAddresses();
      } else {
        toast.error(data.error || "Failed to delete address");
      }
    } catch {
      toast.error("Failed to delete address");
    } finally {
      setDeletingInFlight(false);
    }
  };

  const handleCopy = (item: DepositAddressItem) => {
    navigator.clipboard.writeText(item.address);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <>
      <Toaster position="top-center" richColors />
      <div className="max-w-7xl mx-auto space-y-8">

        {/* ── Page Header ── */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex-1">
            <h1 className={PAGE_TITLE}>Wallet Settings</h1>
            <div className="flex items-center gap-4 mt-2">
              <p className={PAGE_SUBTITLE}>
                Manage the crypto deposit addresses shown to users at checkout
              </p>
              <div className="h-[1px] flex-1 bg-border dark:bg-white/[0.07]" />
            </div>
          </div>

          <button onClick={openAdd} className={`${PRIMARY_BTN} px-5 py-2.5 text-xs`}>
            <Plus className="w-4 h-4" /> Add Address
          </button>
        </div>

        {/* ── Addresses card ── */}
        <div className={`${CARD} overflow-hidden`}>
          <div className={`px-6 py-4 border-b ${DIVIDER} flex items-center justify-between`}>
            <div>
              <h2 className={CARD_TITLE}>
                <Wallet className={`w-4 h-4 ${ACCENT}`} />
                Deposit Addresses
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Active addresses appear on the user deposit checkout page
              </p>
            </div>
            <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${ACCENT} border border-emerald-500/20 bg-emerald-500/10`}>
              {addresses.length} configured
            </span>
          </div>

          {loading ? (
            <div className="py-16 text-center text-muted-foreground">
              <Loader2 className="mx-auto mb-3 h-8 w-8 animate-spin text-emerald-400" />
              <p className="text-sm">Loading addresses...</p>
            </div>
          ) : addresses.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground">
              <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full ${GREEN_TILE}`}>
                <Wallet className={`h-6 w-6 ${ACCENT}`} />
              </div>
              <p className="text-sm font-semibold text-foreground">No deposit addresses yet</p>
              <p className="mt-1 text-xs">Add an address to start accepting deposits.</p>
              <button onClick={openAdd} className={`${PRIMARY_BTN} mt-5 px-5 py-2.5 text-xs`}>
                <Plus className="w-4 h-4" /> Add Address
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className={`text-muted-foreground text-[10px] font-bold uppercase tracking-wider border-b ${DIVIDER}`}>
                    <th className="px-6 py-4">Coin</th>
                    <th className="px-6 py-4">Address</th>
                    <th className="px-6 py-4">Network</th>
                    <th className="px-6 py-4 text-center">Active</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${DIVIDER}`}>
                  {addresses.map((item) => (
                    <tr key={item.id} className="group hover:bg-muted/30 transition-colors">
                      {/* Coin */}
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-foreground">{item.name}</span>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                            {item.coin}
                            {item.label ? ` · ${item.label}` : ""}
                          </span>
                        </div>
                      </td>

                      {/* Address */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <code className="text-xs font-mono text-foreground/80 bg-muted/50 dark:bg-white/[0.04] border border-border dark:border-white/[0.08] rounded-lg px-2.5 py-1.5 max-w-[280px] truncate">
                            {item.address}
                          </code>
                          <button
                            onClick={() => handleCopy(item)}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-all cursor-pointer shrink-0"
                            title="Copy address"
                          >
                            {copiedId === item.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Network */}
                      <td className="px-6 py-4">
                        <span className="text-xs font-semibold text-muted-foreground">
                          {item.network}
                        </span>
                      </td>

                      {/* Active toggle */}
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => handleToggleActive(item)}
                          className={`w-11 h-6 rounded-full border-2 relative transition-all cursor-pointer ${item.isActive ? "bg-emerald-500 border-emerald-500" : "bg-muted/50 border-border"}`}
                          title={item.isActive ? "Deactivate" : "Activate"}
                        >
                          <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${item.isActive ? "left-5" : "left-0.5"}`} />
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openEdit(item)}
                            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-all cursor-pointer"
                            title="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleting(item)}
                            className="p-2 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-all cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Info note */}
        <div className={`${TILE} px-5 py-4 flex items-start gap-3`}>
          <Power className={`w-4 h-4 mt-0.5 shrink-0 ${ACCENT}`} />
          <p className="text-xs text-muted-foreground leading-relaxed">
            Only <span className="font-semibold text-foreground">active</span> addresses are shown to users.
            If a coin has multiple active addresses, users can pick which one to pay on the checkout screen.
            Changes take effect immediately — no redeploy needed.
          </p>
        </div>
      </div>

      {/* ── Add / Edit modal ── */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => !saving && setModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className={`${CARD} w-full max-w-md p-7`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-extrabold tracking-tight text-foreground">
                {editing ? "Edit Address" : "Add Deposit Address"}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-full text-muted-foreground hover:bg-muted dark:hover:bg-white/[0.06] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={LABEL}>Coin</label>
                  <select
                    value={form.coin}
                    onChange={(e) => handleCoinChange(e.target.value)}
                    className={`${INPUT} mt-1.5 px-4 py-2.5 cursor-pointer`}
                  >
                    {COINS.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL}>Name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="XRP"
                    className={`${INPUT} mt-1.5 px-4 py-2.5`}
                    required
                  />
                </div>
              </div>

              <div>
                <label className={LABEL}>
                  Label <span className="font-normal text-muted-foreground/70">(optional — shown when multiple wallets exist)</span>
                </label>
                <input
                  type="text"
                  value={form.label}
                  onChange={(e) => setForm({ ...form, label: e.target.value })}
                  placeholder="e.g. Main wallet, Cold storage"
                  className={`${INPUT} mt-1.5 px-4 py-2.5`}
                />
              </div>

              <div>
                <label className={LABEL}>Wallet Address</label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder={form.coin === "xrp" ? "r..." : "Deposit address"}
                  className={`${INPUT} mt-1.5 px-4 py-2.5 font-mono`}
                  required
                />
              </div>

              <div>
                <label className={LABEL}>Network</label>
                <input
                  type="text"
                  value={form.network}
                  onChange={(e) => setForm({ ...form, network: e.target.value })}
                  placeholder="XRP Ledger"
                  className={`${INPUT} mt-1.5 px-4 py-2.5`}
                  required
                />
              </div>

              <label className="flex items-center gap-3 cursor-pointer select-none">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, isActive: !form.isActive })}
                  className={`w-11 h-6 rounded-full border-2 relative transition-all cursor-pointer shrink-0 ${form.isActive ? "bg-emerald-500 border-emerald-500" : "bg-muted/50 border-border"}`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${form.isActive ? "left-5" : "left-0.5"}`} />
                </button>
                <span className="text-sm font-semibold text-foreground">Active</span>
                <span className="text-xs text-muted-foreground">— visible to users on the deposit page</span>
              </label>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className={`${SECONDARY_BTN} flex-1 py-2.5 text-xs`}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button type="submit" className={`${PRIMARY_BTN} flex-1 py-2.5 text-xs`} disabled={saving}>
                  {saving ? (
                    <>Saving <Loader2 className="w-3.5 h-3.5 animate-spin" /></>
                  ) : editing ? (
                    "Save Changes"
                  ) : (
                    "Add Address"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete confirm modal ── */}
      {deleting && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => !deletingInFlight && setDeleting(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className={`${CARD} w-full max-w-sm p-8 text-center`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-5 h-16 w-16 rounded-full flex items-center justify-center bg-red-500/10 border border-red-500/25">
              <Trash2 className="h-7 w-7 text-red-500" />
            </div>
            <h2 className="mb-2 text-xl font-extrabold tracking-tight text-foreground">
              Delete address?
            </h2>
            <p className="mb-1 text-sm text-muted-foreground">
              This will remove the deposit address
            </p>
            <p className="mb-6 font-mono text-xs text-foreground break-all">
              {deleting.address}
            </p>
            <p className="mb-6 text-[11px] text-amber-600 dark:text-amber-400 font-semibold">
              Users will no longer see this address at checkout. Existing deposits are not affected.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleting(null)}
                className={`${SECONDARY_BTN} flex-1 py-2.5 text-xs`}
                disabled={deletingInFlight}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className={`${DANGER_BTN} flex-1 py-2.5 text-xs`}
                disabled={deletingInFlight}
              >
                {deletingInFlight ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  "Delete"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
