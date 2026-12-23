"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Headset,
  Send,
  Loader2,
  Clock,
  ChevronDown,
  ChevronUp,
  Ticket,
  MessageSquareReply,
  Inbox,
  CircleDot,
  CheckCircle2,
  LifeBuoy,
  Paperclip,
  X,
} from "lucide-react";
import { toast } from "sonner";

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const CARD =
  "bg-card border border-border rounded-3xl " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

const TILE =
  "bg-muted/50 dark:bg-white/[0.03] border border-border dark:border-white/[0.06] rounded-2xl";

const ACCENT = "text-emerald-600 dark:text-emerald-300";

const INPUT =
  "w-full rounded-2xl border border-border bg-muted/40 text-foreground text-sm outline-none transition-all " +
  "px-4 py-3 dark:border-white/10 dark:bg-white/[0.04] placeholder:text-muted-foreground/60 " +
  "focus:border-emerald-400/40 focus:ring-2 focus:ring-emerald-400/10";

const PRIMARY_BTN =
  "inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs font-black uppercase tracking-widest " +
  "bg-gradient-to-r from-emerald-600 to-emerald-800 hover:from-emerald-500 hover:to-emerald-700 text-white " +
  "shadow-lg shadow-emerald-950/30 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";

// ─── Types ─────────────────────────────────────────────────────────────────────

type TicketStatus = "new" | "read" | "replied" | "resolved";

interface TicketReply {
  adminEmail: string;
  message: string;
  sentAt: string;
}

interface HelpTicket {
  id: string;
  subject: string;
  category: string;
  message: string;
  status: TicketStatus;
  attachmentUrl: string | null;
  replies: TicketReply[];
  createdAt: string;
  updatedAt: string;
}

// ─── Constants ─────────────────────────────────────────────────────────────────

const CATEGORIES = [
  "Account & Login",
  "Deposit Issue",
  "Withdrawal Issue",
  "Investment Question",
  "KYC Verification",
  "Referral & Rewards",
  "Technical Issue",
  "Other",
];

const STATUS_STYLES: Record<TicketStatus, string> = {
  new: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
  read: "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30",
  replied: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  resolved: "bg-muted text-muted-foreground border-border",
};

const STATUS_LABELS: Record<TicketStatus, string> = {
  new: "Open",
  read: "In Review",
  replied: "Replied",
  resolved: "Resolved",
};

const SUBJECT_MAX = 140;
const MESSAGE_MAX = 2000;
const MESSAGE_MIN = 10;
const IMAGE_MAX_BYTES = 5 * 1024 * 1024;

// ─── Helpers ───────────────────────────────────────────────────────────────────

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

// ─── Sub-components ────────────────────────────────────────────────────────────

const StatusBadge = ({ status }: { status: TicketStatus }) => (
  <span
    className={`inline-flex items-center gap-1 shrink-0 text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border ${STATUS_STYLES[status]}`}
  >
    {status === "resolved" ? (
      <CheckCircle2 className="w-3 h-3" />
    ) : (
      <CircleDot className="w-3 h-3" />
    )}
    {STATUS_LABELS[status]}
  </span>
);

const TicketCard = ({
  ticket,
  expanded,
  onToggle,
}: {
  ticket: HelpTicket;
  expanded: boolean;
  onToggle: () => void;
}) => {
  const hasReplies = ticket.replies.length > 0;

  return (
    <div className={`${CARD} overflow-hidden transition-all`}>
      <button
        onClick={onToggle}
        className="w-full text-left p-5 md:p-6 cursor-pointer"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Ticket className={`w-4 h-4 shrink-0 ${ACCENT}`} />
              <h3 className="text-sm font-extrabold tracking-tight text-foreground truncate">
                {ticket.subject}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-[11px] text-muted-foreground">
              {ticket.category && (
                <span className="font-bold uppercase tracking-wider text-primary/80">
                  {ticket.category}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatDate(ticket.createdAt)}
              </span>
              {hasReplies && (
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                  <MessageSquareReply className="w-3 h-3" />
                  {ticket.replies.length} repl{ticket.replies.length === 1 ? "y" : "ies"}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <StatusBadge status={ticket.status} />
            {expanded ? (
              <ChevronUp className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            )}
          </div>
        </div>
      </button>

      {expanded && (
        <div className="px-5 md:px-6 pb-6 space-y-4 border-t border-border/60 dark:border-white/[0.06] pt-5">
          {/* Original message */}
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">
              Your message
            </p>
            <div className="bg-muted/50 dark:bg-white/[0.03] border border-border dark:border-white/[0.06] rounded-2xl p-4 text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
              {ticket.message}
            </div>
            {ticket.attachmentUrl && (
              <a
                href={ticket.attachmentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ticket.attachmentUrl}
                  alt="Attached image"
                  className="max-h-56 rounded-2xl border border-border object-cover hover:opacity-90 transition-opacity"
                />
              </a>
            )}
          </div>

          {/* Support replies */}
          {hasReplies && (
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-2 flex items-center gap-1.5">
                <LifeBuoy className="w-3 h-3" />
                Support responses
              </p>
              <div className="space-y-3">
                {ticket.replies.map((reply, i) => (
                  <div
                    key={i}
                    className="bg-emerald-500/[0.06] border border-emerald-500/20 rounded-2xl p-4"
                  >
                    <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-2">
                      Support Team · {formatDate(reply.sentAt)}
                    </p>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
                      {reply.message}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {ticket.status === "new" && (
            <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
              <Clock className="w-3 h-3" />
              Awaiting review by our support team.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function HelpPage() {
  const [tickets, setTickets] = useState<HelpTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [category, setCategory] = useState(CATEGORIES[0]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchTickets = useCallback(async () => {
    try {
      const response = await fetch("/api/user-dashboard/help");
      const data = await response.json();
      if (data.error) {
        toast.error(data.error);
        return;
      }
      setTickets(data.messages || []);
    } catch {
      toast.error("Failed to load your requests");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/user-dashboard/help")
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data.error) {
          toast.error(data.error);
          return;
        }
        setTickets(data.messages || []);
      })
      .catch(() => {
        if (!cancelled) toast.error("Failed to load your requests");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Revoke the object URL if the component unmounts with a preview active
  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (file.size > IMAGE_MAX_BYTES) {
      toast.error("Image must be 5MB or less");
      return;
    }

    setImagePreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
    setImageFile(file);
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!subject.trim()) {
      toast.error("Please enter a subject");
      return;
    }
    if (message.trim().length < MESSAGE_MIN) {
      toast.error(`Please describe your issue in at least ${MESSAGE_MIN} characters`);
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("category", category);
      formData.append("subject", subject.trim());
      formData.append("message", message.trim());
      if (imageFile) formData.append("image", imageFile);

      const response = await fetch("/api/user-dashboard/help", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();

      if (data.error) {
        toast.error(data.error);
        return;
      }

      toast.success(data.message || "Request submitted");
      setSubject("");
      setMessage("");
      setCategory(CATEGORIES[0]);
      removeImage();
      await fetchTickets();
    } catch {
      toast.error("Failed to submit your request");
    } finally {
      setSubmitting(false);
    }
  };

  const openCount = tickets.filter((t) => t.status !== "resolved").length;
  const repliedCount = tickets.filter((t) => t.status === "replied").length;

  return (
    <div className="w-full pt-4 mb-5 md:pt-10">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* ── Page Title ── */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              Help &amp; Support
            </h1>
            <div className="flex items-center gap-4 mt-1">
              <p className="text-muted-foreground text-sm whitespace-nowrap">
                {loading
                  ? "Loading…"
                  : `${tickets.length} request${tickets.length !== 1 ? "s" : ""} · ${openCount} open`}
              </p>
              <div className="h-[1px] flex-1 bg-border dark:bg-white/[0.07]" />
            </div>
          </div>
        </div>

        {/* ── Quick info strip ── */}
        {!loading && tickets.length > 0 && (
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Total Requests", value: tickets.length },
              { label: "Open", value: openCount },
              { label: "With Reply", value: repliedCount },
            ].map((s) => (
              <div key={s.label} className={`${TILE} px-4 py-3`}>
                <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                  {s.label}
                </p>
                <p className="text-lg font-extrabold tabular-nums tracking-tight text-foreground mt-0.5">
                  {s.value}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* ── Main grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] gap-6 items-start">
          {/* New request form */}
          <div className={`${CARD} p-6 md:p-7 lg:sticky lg:top-6`}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 dark:bg-[#0d3b2e] dark:border-emerald-400/20 flex items-center justify-center">
                <Headset className={`w-5 h-5 ${ACCENT}`} />
              </div>
              <div>
                <h2 className="text-base font-extrabold tracking-tight text-foreground">
                  New Request
                </h2>
                <p className="text-[11px] text-muted-foreground">
                  Tell us what&apos;s wrong — we&apos;ll reply by email &amp; here.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={`${INPUT} cursor-pointer appearance-none`}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">
                  Subject
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value.slice(0, SUBJECT_MAX))}
                  placeholder="e.g. Withdrawal not received"
                  className={INPUT}
                />
                <p className="text-[10px] text-muted-foreground/70 mt-1.5 text-right tabular-nums">
                  {subject.length}/{SUBJECT_MAX}
                </p>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">
                  Describe your issue
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value.slice(0, MESSAGE_MAX))}
                  rows={6}
                  placeholder="Include any relevant details — transaction IDs, dates, amounts, screenshots descriptions, etc."
                  className={`${INPUT} resize-y min-h-[140px]`}
                />
                <p className="text-[10px] text-muted-foreground/70 mt-1.5 text-right tabular-nums">
                  {message.length}/{MESSAGE_MAX}
                </p>
              </div>

              {/* Optional image attachment */}
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageSelect}
                />
                {imagePreview ? (
                  <div className="flex items-center gap-3 rounded-2xl border border-border bg-muted/40 dark:border-white/10 dark:bg-white/[0.04] p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imagePreview}
                      alt="Attachment preview"
                      className="w-14 h-14 rounded-xl object-cover border border-border shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-foreground truncate">
                        {imageFile?.name}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {imageFile
                          ? `${(imageFile.size / 1024 / 1024).toFixed(2)} MB`
                          : ""}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={removeImage}
                      aria-label="Remove image"
                      className="p-2 rounded-full text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full flex items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/30 dark:border-white/10 dark:bg-white/[0.02] px-4 py-3.5 text-xs font-bold text-muted-foreground hover:border-emerald-400/40 hover:text-foreground transition-all cursor-pointer"
                  >
                    <Paperclip className="w-4 h-4" />
                    Attach image (optional)
                  </button>
                )}
                <p className="text-[10px] text-muted-foreground/70 mt-1.5">
                  PNG, JPG or WebP up to 5MB — helpful for screenshots.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting || !subject.trim() || message.trim().length < MESSAGE_MIN}
                className={`${PRIMARY_BTN} w-full`}
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {submitting ? "Submitting…" : "Submit Request"}
              </button>
            </form>
          </div>

          {/* My requests */}
          <div className="space-y-4 min-w-0">
            {loading ? (
              <div className={`${CARD} flex items-center justify-center py-24`}>
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : tickets.length === 0 ? (
              <div className={`${CARD} flex flex-col items-center justify-center py-20 text-muted-foreground px-6 text-center`}>
                <Inbox className="h-12 w-12 mb-4 opacity-40" />
                <p className="text-sm font-bold uppercase tracking-widest">
                  No requests yet
                </p>
                <p className="text-xs mt-2 max-w-xs">
                  When you submit a request, it will appear here and our team&apos;s
                  replies will show up in this thread.
                </p>
              </div>
            ) : (
              tickets.map((ticket) => (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  expanded={expandedId === ticket.id}
                  onToggle={() =>
                    setExpandedId(expandedId === ticket.id ? null : ticket.id)
                  }
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
