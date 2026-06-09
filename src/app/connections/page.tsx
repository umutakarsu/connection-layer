"use client";

import { useEffect, useRef, useState } from "react";
import BottomNav from "@/components/BottomNav";
import NetworkGraph, { GraphEdge, GraphNode } from "@/components/NetworkGraph";
import { fetchJson } from "@/lib/fetchJson";

// Demo graph used until a real one comes back from the API.
// Lets you see the look + the path animation without seed data in Supabase.
const ME_ID = "me";
const DEMO_NODES: GraphNode[] = [
  { id: ME_ID, label: "You", ring: 0 },
  { id: "alex", label: "Alex Tan", ring: 1, badge: "Eng" },
  { id: "lena", label: "Lena Müller", ring: 1, badge: "Student" },
  { id: "marco", label: "Marco Bianchi", ring: 1, badge: "Founder" },
  { id: "sarah", label: "Sarah L.", ring: 1, badge: "LegalTech" },
  { id: "jonas", label: "Jonas Weber", ring: 1, badge: "Climate" },
  { id: "ahmed", label: "Ahmed H.", ring: 1, badge: "Quantum" },

  { id: "kelly", label: "Kelly Park", ring: 2, parentId: "alex", badge: "BCI" },
  { id: "nora", label: "Nora R.", ring: 2, parentId: "alex", badge: "Hardware" },
  { id: "yuki", label: "Yuki S.", ring: 2, parentId: "lena", badge: "Fintech" },
  { id: "dario", label: "Dario M.", ring: 2, parentId: "marco", badge: "DTC" },
  { id: "elena", label: "Elena F.", ring: 2, parentId: "sarah", badge: "Lawyer" },
  { id: "tom", label: "Tom K.", ring: 2, parentId: "jonas", badge: "Climate" },
  { id: "rashid", label: "Rashid A.", ring: 2, parentId: "ahmed", badge: "Photonics" },
];
const DEMO_EDGES: GraphEdge[] = [
  { from: ME_ID, to: "alex" },
  { from: ME_ID, to: "lena" },
  { from: ME_ID, to: "marco" },
  { from: ME_ID, to: "sarah" },
  { from: ME_ID, to: "jonas" },
  { from: ME_ID, to: "ahmed" },
  { from: "alex", to: "kelly" },
  { from: "alex", to: "nora" },
  { from: "lena", to: "yuki" },
  { from: "marco", to: "dario" },
  { from: "sarah", to: "elena" },
  { from: "jonas", to: "tom" },
  { from: "ahmed", to: "rashid" },
];

type Suggestion = {
  bridgeId: string;
  targetId: string;
  reason: string;
  draftMessage: string;
  score: number;
  bridgeName?: string;
  targetName?: string;
};

type Stats = {
  profileEdges: number;
  externalEdges: number;
  externalContacts: number;
};

export default function ConnectionsHubPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [goal, setGoal] = useState("");
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[] | null>(null);
  const [active, setActive] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [sending, setSending] = useState<string | null>(null);
  const [sent, setSent] = useState<Set<string>>(new Set());
  const [showImport, setShowImport] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchJson<Stats>("/api/connections").then((r) => {
      if (r.ok && r.data) setStats(r.data);
    });
  }, []);

  // The demo graph uses string ids that don't exist server-side — when we
  // get a real suggestion, we fall back to highlighting a deterministic
  // demo pair so the visual still moves. In production these would be real ids.
  const highlight = (() => {
    if (!suggestions?.length) return undefined;
    const demoPairs = [
      { bridgeId: "alex", targetId: "kelly" },
      { bridgeId: "jonas", targetId: "tom" },
      { bridgeId: "ahmed", targetId: "rashid" },
    ];
    return demoPairs[active % demoPairs.length];
  })();

  async function findConnection() {
    if (goal.trim().length < 5) return;
    setLoading(true);
    setError(null);
    setNote(null);
    setSuggestions(null);
    setActive(0);
    const r = await fetchJson<{ suggestions: Suggestion[]; note?: string }>(
      "/api/intros/suggest",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal, save: false }),
      }
    );
    if (r.ok) {
      setSuggestions(r.data?.suggestions ?? []);
      if (r.data?.note) setNote(r.data.note);
    } else if (r.status === 401) {
      setError("Sign in to use the agent.");
    } else {
      setError(r.error ?? "Something went wrong");
    }
    setLoading(false);
  }

  async function send(s: Suggestion) {
    const key = `${s.bridgeId}:${s.targetId}`;
    setSending(key);
    const r = await fetchJson("/api/intros", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bridgeId: s.bridgeId,
        targetProfileId: s.targetId,
        goal,
        context: s.reason,
        draftMessage: s.draftMessage,
      }),
    });
    if (r.ok) setSent((p) => new Set(p).add(key));
    else setError(r.error ?? "Failed to send");
    setSending(null);
  }

  async function handleCsv(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const fd = new FormData();
    fd.append("file", file);
    const r = await fetchJson<{ externalContacts: number }>("/api/connections/import", {
      method: "POST",
      body: fd,
    });
    if (r.ok && r.data) {
      setStats((prev) => prev && {
        ...prev,
        externalContacts: prev.externalContacts + r.data!.externalContacts,
      });
    } else {
      setError(r.error ?? "Import failed");
    }
    if (fileInput.current) fileInput.current.value = "";
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a]">
      <div className="max-w-[460px] mx-auto w-full flex flex-col pb-28 min-h-screen sm:border-x sm:border-white/6">
        <div className="px-6 pt-5 pb-3">
          <span className="text-xs font-bold tracking-[0.25em] uppercase text-white/90">
            Scout
          </span>
        </div>

        <div className="px-6">
          <h1 className="text-2xl font-bold tracking-tight mb-1">Connection Layer</h1>
          <p className="text-sm text-white/40 mb-1 leading-relaxed">
            All your relationships. One place.
          </p>
          <p className="text-xs text-white/25 mb-4">
            Track every connection across WhatsApp, email, LinkedIn &amp; more.
          </p>

          <>
          {/* Graph */}
          <div className="border border-white/10 rounded-3xl bg-gradient-to-b from-white/[0.03] to-transparent overflow-hidden">
            <NetworkGraph
              nodes={DEMO_NODES}
              edges={DEMO_EDGES}
              meId={ME_ID}
              highlight={highlight}
              height={360}
            />
            <div className="px-4 pb-3 -mt-2 flex items-center justify-between text-[10px] tracking-[0.12em] uppercase text-white/35">
              <span>
                <span className="text-white/80">{DEMO_NODES.filter((n) => n.ring === 1).length}</span> direct ·{" "}
                <span className="text-white/80">{DEMO_NODES.filter((n) => n.ring === 2).length}</span> 2-hop
              </span>
              {stats && (
                <span>
                  <span className="text-white/80">{stats.externalContacts}</span> contacts imported
                </span>
              )}
            </div>
          </div>

          {error && <p className="text-sm text-red-400 mt-4">{error}</p>}

          {/* Connected Apps */}
          <div className="mt-6">
            <p className="text-[10px] tracking-[0.15em] uppercase text-white/40 mb-3">
              Connected apps
            </p>
            <div className="border border-white/10 rounded-2xl bg-white/[0.02] divide-y divide-white/8">
              {/* LinkedIn */}
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#0A66C2] flex items-center justify-center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                  </div>
                  <div>
                    <p className="text-sm text-white/90 font-medium">LinkedIn</p>
                    <p className="text-[10px] text-white/35">CSV import active</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] tracking-[0.1em] uppercase text-green-400">Connected</span>
                  <div className="w-9 h-5 rounded-full bg-green-500/30 border border-green-500/50 flex items-center justify-end px-0.5">
                    <div className="w-4 h-4 rounded-full bg-green-400" />
                  </div>
                </div>
              </div>

              {/* WhatsApp */}
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#25D366] flex items-center justify-center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  </div>
                  <div>
                    <p className="text-sm text-white/90 font-medium">WhatsApp</p>
                    <p className="text-[10px] text-white/35">Sync conversations</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] tracking-[0.1em] uppercase text-amber-400/80">Coming soon</span>
                  <div className="w-9 h-5 rounded-full bg-white/8 border border-white/15 flex items-center justify-start px-0.5">
                    <div className="w-4 h-4 rounded-full bg-white/25" />
                  </div>
                </div>
              </div>

              {/* Gmail */}
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                    <svg width="16" height="12" viewBox="0 0 24 18" fill="none"><path d="M1.636 18h4.364V8.727L0 5.455V16.364c0 .904.732 1.636 1.636 1.636z" fill="#4285F4"/><path d="M18 18h4.364c.904 0 1.636-.732 1.636-1.636V5.455L18 8.727z" fill="#34A853"/><path d="M18 1.636V8.727l6-3.272V3.273c0-2.022-2.31-3.176-3.927-1.964z" fill="#FBBC04"/><path d="M6 8.727V1.636l6 4.91 6-4.91v7.09L12 13.637z" fill="#EA4335"/><path d="M0 3.273v2.182l6 3.272V1.636L3.927 1.31C2.31.096 0 1.25 0 3.273z" fill="#C5221F"/></svg>
                  </div>
                  <div>
                    <p className="text-sm text-white/90 font-medium">Gmail</p>
                    <p className="text-[10px] text-white/35">Track email interactions</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] tracking-[0.1em] uppercase text-white/25">Connect</span>
                  <div className="w-9 h-5 rounded-full bg-white/8 border border-white/15 flex items-center justify-start px-0.5">
                    <div className="w-4 h-4 rounded-full bg-white/25" />
                  </div>
                </div>
              </div>

              {/* Calendly */}
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#006BFF] flex items-center justify-center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M19.655 14.262c-.207.592-.556 1.13-1.013 1.575a4.309 4.309 0 01-1.564 1.026 4.593 4.593 0 01-1.833.382H9.862a4.593 4.593 0 01-1.833-.382 4.309 4.309 0 01-1.564-1.026 4.42 4.42 0 01-1.013-1.575A5.136 5.136 0 015.07 12.5c0-.612.13-1.212.382-1.762a4.42 4.42 0 011.013-1.575 4.309 4.309 0 011.564-1.026A4.593 4.593 0 019.862 7.755h5.393c.637 0 1.258.13 1.833.382a4.309 4.309 0 011.564 1.026c.457.445.806.983 1.013 1.575.252.55.382 1.15.382 1.762s-.13 1.212-.382 1.762zM12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2z"/></svg>
                  </div>
                  <div>
                    <p className="text-sm text-white/90 font-medium">Calendly</p>
                    <p className="text-[10px] text-white/35">Track meetings</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] tracking-[0.1em] uppercase text-white/25">Connect</span>
                  <div className="w-9 h-5 rounded-full bg-white/8 border border-white/15 flex items-center justify-start px-0.5">
                    <div className="w-4 h-4 rounded-full bg-white/25" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Incoming Intro Requests */}
          <div className="mt-8">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] tracking-[0.15em] uppercase text-white/40">
                Incoming intro requests
              </p>
              <span className="text-[10px] text-white/25 border border-white/10 rounded-full px-2 py-0.5">
                3 pending
              </span>
            </div>

            {/* Request 1 — expanded */}
            <div className="border border-white/15 rounded-2xl p-4 flex flex-col gap-3 bg-white/[0.03] mb-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-xs font-semibold text-white">SP</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white font-semibold">Sarah Park</p>
                  <p className="text-[11px] text-white/40 truncate">PM at Stripe · wants intro to Marco Bianchi</p>
                </div>
                <span className="text-[10px] text-amber-400/80 bg-amber-400/10 border border-amber-400/25 rounded-full px-2 py-0.5 whitespace-nowrap">2h ago</span>
              </div>
              <div className="border border-white/10 bg-white/[0.02] rounded-xl p-3">
                <p className="text-[10px] tracking-[0.12em] uppercase text-white/35 mb-1.5">Their message</p>
                <p className="text-xs text-white/65 leading-relaxed">
                  Hey! I saw you know Marco — we&apos;re exploring DTC logistics at Stripe and his experience would be super relevant. Mind making an intro?
                </p>
              </div>
              <div className="flex gap-2">
                <button className="flex-1 bg-white text-[#0a0a0a] rounded-full py-2.5 text-xs font-semibold tracking-[0.05em] hover:opacity-90 transition-opacity">Make intro →</button>
                <button className="px-4 text-xs text-white/40 hover:text-white/70 transition-colors">Later</button>
              </div>
            </div>

            {/* Request 2 — collapsed */}
            <div className="border border-white/10 rounded-2xl p-4 flex flex-col gap-3 bg-white/[0.02] mb-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-xs font-semibold text-white">JK</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white/90 font-medium">James Kim</p>
                  <p className="text-[11px] text-white/40 truncate">Founder, Aero Labs · wants intro to Nora R.</p>
                </div>
                <span className="text-[10px] text-white/30 border border-white/10 rounded-full px-2 py-0.5 whitespace-nowrap">1d ago</span>
              </div>
              <div className="flex gap-2">
                <button className="flex-1 bg-white/10 border border-white/15 text-white rounded-full py-2.5 text-xs font-semibold tracking-[0.05em] hover:bg-white/15 transition-colors">View request</button>
                <button className="px-4 text-xs text-white/40 hover:text-white/70 transition-colors">Later</button>
              </div>
            </div>

            {/* Request 3 — completed */}
            <div className="border border-white/8 rounded-2xl p-4 flex items-center gap-3 bg-white/[0.01] opacity-60">
              <div className="w-9 h-9 rounded-full bg-white/8 flex items-center justify-center text-xs font-semibold text-white/50">LM</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white/50 font-medium">Lena Müller</p>
                <p className="text-[11px] text-white/30 truncate">Introduced to Alex Tan · 3 days ago</p>
              </div>
              <span className="text-[10px] text-green-400/70">✓ Done</span>
            </div>
          </div>

          {/* Relationship Intelligence */}
          <div className="mt-8">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] tracking-[0.15em] uppercase text-white/40">Relationship intelligence</p>
              <span className="text-[10px] text-white/25">Last 7 days</span>
            </div>
            <div className="border border-white/10 rounded-2xl bg-white/[0.02] divide-y divide-white/8">
              <div className="flex items-center gap-3 px-4 py-3">
                <div className="w-7 h-7 rounded-full bg-[#25D366]/15 flex items-center justify-center">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/></svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white/70">You messaged <span className="text-white font-medium">Alex Tan</span> on WhatsApp</p>
                  <p className="text-[10px] text-white/30 mt-0.5">3 days ago</p>
                </div>
              </div>
              <div className="flex items-center gap-3 px-4 py-3">
                <div className="w-7 h-7 rounded-full bg-[#0A66C2]/15 flex items-center justify-center">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="#0A66C2"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white/70"><span className="text-white font-medium">Jonas Weber</span> viewed your LinkedIn profile</p>
                  <p className="text-[10px] text-white/30 mt-0.5">5 days ago</p>
                </div>
              </div>
              <div className="flex items-center gap-3 px-4 py-3">
                <div className="w-7 h-7 rounded-full bg-white/8 flex items-center justify-center">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white/70">Meeting with <span className="text-white font-medium">Marco Bianchi</span> via Calendly</p>
                  <p className="text-[10px] text-white/30 mt-0.5">1 week ago</p>
                </div>
              </div>
              <div className="flex items-center gap-3 px-4 py-3">
                <div className="w-7 h-7 rounded-full bg-[#EA4335]/15 flex items-center justify-center">
                  <svg width="12" height="10" viewBox="0 0 24 18" fill="none"><path d="M1.636 18h4.364V8.727L0 5.455V16.364c0 .904.732 1.636 1.636 1.636z" fill="#4285F4"/><path d="M18 18h4.364c.904 0 1.636-.732 1.636-1.636V5.455L18 8.727z" fill="#34A853"/><path d="M18 1.636V8.727l6-3.272V3.273c0-2.022-2.31-3.176-3.927-1.964z" fill="#FBBC04"/><path d="M6 8.727V1.636l6 4.91 6-4.91v7.09L12 13.637z" fill="#EA4335"/><path d="M0 3.273v2.182l6 3.272V1.636L3.927 1.31C2.31.096 0 1.25 0 3.273z" fill="#C5221F"/></svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white/70">Email thread with <span className="text-white font-medium">Sarah L.</span> — 4 replies</p>
                  <p className="text-[10px] text-white/30 mt-0.5">1 week ago</p>
                </div>
              </div>
              <div className="flex items-center gap-3 px-4 py-3">
                <div className="w-7 h-7 rounded-full bg-[#25D366]/15 flex items-center justify-center">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/></svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white/70"><span className="text-white font-medium">Ahmed H.</span> sent you a voice note</p>
                  <p className="text-[10px] text-white/30 mt-0.5">1 week ago</p>
                </div>
              </div>
            </div>
          </div>

          {/* Import — collapsed by default */}
          <div className="mt-8 border border-white/8 rounded-2xl">
            <button
              onClick={() => setShowImport((v) => !v)}
              className="w-full flex items-center justify-between px-4 py-3 text-sm text-white/70 hover:text-white"
            >
              <span>Import more contacts — LinkedIn CSV</span>
              <span className="text-white/40 text-xs">{showImport ? "−" : "+"}</span>
            </button>
            {showImport && (
              <div className="px-4 pb-4 border-t border-white/8 pt-3">
                <p className="text-[11px] text-white/40 leading-relaxed mb-3">
                  LinkedIn → Settings → Data Privacy → Get a copy → Connections.
                  Only name, company, title, URL is stored.
                </p>
                <input
                  ref={fileInput}
                  type="file"
                  accept=".csv"
                  onChange={handleCsv}
                  className="hidden"
                />
                <button
                  onClick={() => fileInput.current?.click()}
                  className="w-full bg-white/10 hover:bg-white/15 border border-white/15 text-white rounded-full py-2.5 text-xs font-semibold tracking-[0.05em] transition-colors"
                >
                  Upload Connections.csv
                </button>
              </div>
            )}
          </div>
          </>
        </div>

        <BottomNav />
      </div>
    </main>
  );
}
