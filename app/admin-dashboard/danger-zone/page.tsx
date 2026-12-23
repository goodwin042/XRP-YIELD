"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  AlertTriangle,
  Loader2,
  Trash2,
  RefreshCw,
  Database,
} from "lucide-react";
import { toast } from "sonner";
import {
  CARD,
  DIVIDER,
  SECONDARY_BTN,
  PAGE_TITLE,
  PAGE_SUBTITLE,
} from "@/components/admin-dashboard/ui";

interface CollectionInfo {
  name: string;
  count: number;
  description: string;
}

type PendingDelete = { mode: "single" | "bulk"; names: string[] } | null;

export default function DangerZonePage() {
  const [collections, setCollections] = useState<CollectionInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pending, setPending] = useState<PendingDelete>(null);
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  const fetchCollections = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/danger-zone");
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || "Failed to load collections");
        return;
      }
      setCollections(data.collections || []);
      setSelected(new Set());
    } catch {
      toast.error("Failed to load collections");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCollections();
  }, [fetchCollections]);

  const toggle = (name: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === collections.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(collections.map((c) => c.name)));
    }
  };

  const totalSelectedDocs = collections
    .filter((c) => selected.has(c.name))
    .reduce((sum, c) => sum + Math.max(c.count, 0), 0);

  const requiredText =
    pending?.mode === "single" ? pending.names[0] : "DELETE";
  const canConfirm =
    !!pending && confirmText.trim() === requiredText && !deleting;

  const executeDelete = async () => {
    if (!pending || !canConfirm) return;
    setDeleting(true);
    try {
      const res = await fetch("/api/admin/danger-zone", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ collections: pending.names }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || "Delete failed");
        return;
      }
      const failed = (data.results || []).filter((r: any) => r.error);
      const deletedTotal = (data.results || []).reduce(
        (s: number, r: any) => s + (r.deleted || 0),
        0
      );
      if (failed.length > 0) {
        toast.error(
          `${failed.length} collection(s) failed: ${failed
            .map((f: any) => f.name)
            .join(", ")}`
        );
      } else {
        toast.success(
          `Deleted ${deletedTotal.toLocaleString()} document(s) from ${pending.names.length} collection(s)`
        );
      }
      setPending(null);
      setConfirmText("");
      await fetchCollections();
    } catch {
      toast.error("Delete request failed");
    } finally {
      setDeleting(false);
    }
  };

  const openConfirm = (mode: "single" | "bulk", names: string[]) => {
    setConfirmText("");
    setPending({ mode, names });
  };

  return (
    <>
          <div className="mb-8">
            <h1 className={PAGE_TITLE}>Danger Zone</h1>
            <div className="flex items-center gap-4 mt-2">
              <p className={PAGE_SUBTITLE}>
                Database collections — permanent document deletion. This cannot be undone.
              </p>
              <div className="h-[1px] flex-1 bg-border dark:bg-white/[0.07]" />
            </div>
          </div>

          <div className="mb-4 flex flex-wrap items-center gap-3">
            <button
              onClick={fetchCollections}
              className={`${SECONDARY_BTN} px-4 py-2 text-[11px]`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            {selected.size > 0 && (
              <button
                onClick={() => openConfirm("bulk", Array.from(selected))}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-600 text-white text-[11px] font-bold hover:bg-red-500 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete selected ({selected.size})
              </button>
            )}
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-auto">
              {collections.length} collection(s) —{" "}
              {collections.reduce((s, c) => s + Math.max(c.count, 0), 0).toLocaleString()}{" "}
              total documents
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-24">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : collections.length === 0 ? (
            <div className="rounded-xl border border-border bg-card p-12 text-center">
              <Database className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
              <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
                No collections found
              </p>
            </div>
          ) : (
            <div className={`${CARD} overflow-hidden`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className={`border-b ${DIVIDER}`}>
                      <th className="px-4 py-3 w-10">
                        <input
                          type="checkbox"
                          checked={selected.size === collections.length && collections.length > 0}
                          onChange={toggleAll}
                          className="w-4 h-4 accent-red-600 cursor-pointer"
                        />
                      </th>
                      <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        Collection
                      </th>
                      <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground text-right">
                        Documents
                      </th>
                      <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        What it stores
                      </th>
                      <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground text-right">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {collections.map((c) => {
                      const isSelected = selected.has(c.name);
                      return (
                        <tr
                          key={c.name}
                          className={`border-b ${DIVIDER} last:border-0 transition-colors ${
                            isSelected ? "bg-red-500/5" : "hover:bg-secondary/20"
                          }`}
                        >
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggle(c.name)}
                              className="w-4 h-4 accent-red-600 cursor-pointer"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-xs font-bold text-foreground">
                              {c.name}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span
                              className={`text-xs font-bold tabular-nums ${
                                c.count > 0 ? "text-foreground" : "text-muted-foreground"
                              }`}
                            >
                              {c.count >= 0 ? c.count.toLocaleString() : "—"}
                            </span>
                          </td>
                          <td className="px-4 py-3 max-w-md">
                            <span className="text-[11px] text-muted-foreground leading-relaxed">
                              {c.description}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => openConfirm("single", [c.name])}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 text-red-500 border border-red-500/30 text-[10px] font-bold hover:bg-red-500 hover:text-white transition-colors rounded-full"
                            >
                              <Trash2 className="w-3 h-3" />
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
      {/* Confirmation Modal */}
      {pending && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => !deleting && setPending(null)}
        >
          <div
            className="bg-background border border-red-500/40 rounded-2xl shadow-2xl w-full max-w-lg p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-500/15 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold tracking-tight text-foreground">
                  {pending.mode === "single" ? "Delete Collection" : "Delete Multiple Collections"}
                </h2>
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  This permanently deletes documents — it cannot be undone
                </p>
              </div>
            </div>

            <div className="rounded-lg bg-red-500/10 border border-red-500/30 p-3 mb-4 max-h-40 overflow-y-auto">
              {pending.names.map((n) => (
                <p key={n} className="text-xs font-bold text-red-400">
                  {n}
                </p>
              ))}
              {pending.mode === "bulk" && (
                <p className="text-[10px] font-bold text-muted-foreground mt-2">
                  ≈ {totalSelectedDocs.toLocaleString()} documents will be removed
                </p>
              )}
            </div>

            <p className="text-xs text-muted-foreground mb-2">
              Type{" "}
              <span className="font-bold text-foreground">
                {pending.mode === "single" ? pending.names[0] : "DELETE"}
              </span>{" "}
              to confirm:
            </p>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder={requiredText}
              disabled={deleting}
              className="w-full px-4 py-2.5 rounded-lg bg-secondary border border-border text-sm font-mono text-foreground outline-none focus:border-red-500 mb-5"
              autoFocus
            />

            <div className="flex gap-3">
              <button
                onClick={() => setPending(null)}
                disabled={deleting}
                className="flex-1 px-4 py-2.5 rounded-full bg-muted text-foreground font-semibold text-xs hover:bg-muted/80 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={executeDelete}
                disabled={!canConfirm}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-red-600 text-white font-bold text-xs hover:bg-red-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {deleting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                Delete permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
