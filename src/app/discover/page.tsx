"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import SwipeCard, { CardData } from "@/components/SwipeCard";
import { supabase } from "@/lib/supabase";
import { addMatch } from "@/lib/matches";

// ── Constants ──────────────────────────────────────────────────────────────

const CATEGORIES = [
  { id: "all",        label: "All" },
  { id: "ai",         label: "AI" },
  { id: "healthtech", label: "HealthTech" },
  { id: "spacetech",  label: "SpaceTech" },
  { id: "climatetech",label: "ClimateTech" },
  { id: "fintech",    label: "FinTech" },
  { id: "biotech",    label: "Biotech" },
  { id: "hardware",   label: "Hardware" },
  { id: "edtech",     label: "EdTech" },
];

// ── Mock data ──────────────────────────────────────────────────────────────

type CofounderCard = CardData & { hasIdea: boolean; categories: string[] };

// randomuser.me gives consistent portrait photos per seed — purely for demo
const PH = (seed: string, gender: "men" | "women", n: number) =>
  `https://randomuser.me/api/portraits/${gender}/${n}.jpg`;

const ALL_COFOUNDERS: CofounderCard[] = [
  // Has idea
  { id: 1, type: "Co-founder", hasIdea: true, categories: ["ai"],
    avatarUrl: PH("lena", "women", 44),
    name: "Lena Müller", tagline: "Building an AI-powered legal contract tool. Need a business co-founder.", location: "Berlin",
    tags: ["AI", "LegalTech", "B2B"], lookingFor: "Business co-founder — sales & GTM",
    meta: [{ label: "Skills", value: "ML / Full-stack" }, { label: "Stage", value: "Idea" }, { label: "Equity", value: "50/50" }],
    contact: { email: "lena.mueller@clausify.de", linkedin: "linkedin.com/in/lena-mueller-berlin" } },
  { id: 2, type: "Co-founder", hasIdea: true, categories: ["healthtech"],
    avatarUrl: PH("yuki", "women", 31),
    name: "Dr. Yuki Tanaka", tagline: "Ex-Charité doctor building a digital diagnostics tool for rare diseases.", location: "Berlin",
    tags: ["HealthTech", "AI", "B2B"], lookingFor: "CTO / ML Engineer",
    meta: [{ label: "Background", value: "Medicine" }, { label: "Stage", value: "Pre-seed" }, { label: "Equity", value: "Open" }],
    contact: { email: "yuki.tanaka@raredx.io", linkedin: "linkedin.com/in/dr-yuki-tanaka" } },
  { id: 3, type: "Co-founder", hasIdea: true, categories: ["spacetech"],
    avatarUrl: PH("nico", "men", 22),
    name: "Nico Braun", tagline: "Aerospace engineer. Building a real-time satellite imagery platform for logistics.", location: "Berlin",
    tags: ["SpaceTech", "Deep Tech", "B2B"], lookingFor: "Business co-founder — enterprise sales",
    meta: [{ label: "Background", value: "Aerospace" }, { label: "Stage", value: "Idea" }, { label: "Equity", value: "50/50" }],
    contact: { email: "nico.braun@orbitview.space", linkedin: "linkedin.com/in/nico-braun-space" } },
  { id: 4, type: "Co-founder", hasIdea: true, categories: ["climatetech"],
    avatarUrl: PH("sara", "women", 55),
    name: "Sara Kim", tagline: "Ex-Zalando product lead building a carbon footprint tracker for SMEs.", location: "Berlin",
    tags: ["ClimateTech", "SaaS", "B2B"], lookingFor: "Technical co-founder",
    meta: [{ label: "Background", value: "Product" }, { label: "Stage", value: "Idea" }, { label: "Equity", value: "50/50" }],
    contact: { email: "sara.kim@ecotrace.io", linkedin: "linkedin.com/in/sara-kim-product" } },
  { id: 5, type: "Co-founder", hasIdea: true, categories: ["fintech"],
    avatarUrl: PH("erik", "men", 37),
    name: "Erik Svensson", tagline: "Ex-N26 engineer building embedded insurance for gig-economy workers.", location: "Berlin",
    tags: ["FinTech", "Insurance", "B2C"], lookingFor: "Business co-founder — GTM & partnerships",
    meta: [{ label: "Skills", value: "Backend / Infra" }, { label: "Stage", value: "Pre-seed" }, { label: "Equity", value: "Open" }],
    contact: { email: "erik.svensson@gigcover.com", linkedin: "linkedin.com/in/erik-svensson-fintech" } },
  { id: 6, type: "Co-founder", hasIdea: true, categories: ["biotech"],
    avatarUrl: PH("fatima", "women", 63),
    name: "Dr. Fatima Al-Hassan", tagline: "Biochemist at FU Berlin spinning out a drug discovery AI from her lab.", location: "Berlin",
    tags: ["Biotech", "AI", "Deep Tech"], lookingFor: "CEO / commercial co-founder",
    meta: [{ label: "Background", value: "Biochemistry" }, { label: "Stage", value: "Pre-seed" }, { label: "Patents", value: "2" }],
    contact: { email: "fatima.alhassan@fu-berlin.de", linkedin: "linkedin.com/in/dr-fatima-al-hassan" } },
  { id: 7, type: "Co-founder", hasIdea: true, categories: ["edtech"],
    avatarUrl: PH("marco", "men", 48),
    name: "Marco Rossi", tagline: "Former teacher turned product manager. Building adaptive learning for K-12.", location: "Berlin",
    tags: ["EdTech", "AI", "B2C"], lookingFor: "Technical co-founder — full-stack + AI",
    meta: [{ label: "Background", value: "Product / Teaching" }, { label: "Stage", value: "Idea" }, { label: "Equity", value: "50/50" }],
    contact: { email: "marco.rossi@learnloop.io", linkedin: "linkedin.com/in/marco-rossi-edtech" } },
  { id: 8, type: "Co-founder", hasIdea: true, categories: ["hardware"],
    avatarUrl: PH("priya", "women", 19),
    name: "Priya Sharma", tagline: "Robotics engineer. Building affordable exoskeleton aids for elderly care.", location: "Berlin",
    tags: ["Hardware", "HealthTech", "Deep Tech"], lookingFor: "Business co-founder",
    meta: [{ label: "Background", value: "Robotics" }, { label: "Stage", value: "Prototype" }, { label: "Equity", value: "Open" }],
    contact: { email: "priya.sharma@exoaid.tech", linkedin: "linkedin.com/in/priya-sharma-robotics" } },
  // No idea
  { id: 9, type: "Co-founder", hasIdea: false, categories: ["ai", "fintech"],
    avatarUrl: PH("max", "men", 11),
    name: "Max Becker", tagline: "Ex-BCG consultant. Strong in strategy and business development. Ready to go all-in.", location: "Berlin",
    tags: ["Strategy", "FinTech", "AI"], lookingFor: "A founder with a clear problem to solve",
    meta: [{ label: "Skills", value: "Strategy / Ops" }, { label: "Availability", value: "Full-time" }, { label: "Equity", value: "Open" }],
    contact: { email: "max.becker@gmail.com", linkedin: "linkedin.com/in/max-becker-strategy" } },
  { id: 10, type: "Co-founder", hasIdea: false, categories: ["healthtech", "biotech"],
    avatarUrl: PH("aisha", "women", 72),
    name: "Aisha Ndiaye", tagline: "ML engineer, PhD TU Berlin. Wants to work on a hard health or biotech problem.", location: "Berlin",
    tags: ["AI", "HealthTech", "Biotech"], lookingFor: "A founder with a health or biotech idea",
    meta: [{ label: "Skills", value: "ML / AI" }, { label: "Availability", value: "Part-time" }, { label: "Equity", value: "Open" }],
    contact: { email: "aisha.ndiaye@tu-berlin.de", linkedin: "linkedin.com/in/aisha-ndiaye-ml" } },
  { id: 11, type: "Co-founder", hasIdea: false, categories: ["climatetech", "hardware"],
    avatarUrl: PH("jonas", "men", 60),
    name: "Jonas Weber", tagline: "Hardware engineer, 5 years at Bosch. Passionate about climate and energy transition.", location: "Berlin",
    tags: ["ClimateTech", "Hardware", "Deep Tech"], lookingFor: "Founder with a climate or hardware vision",
    meta: [{ label: "Skills", value: "Hardware / EE" }, { label: "Availability", value: "Full-time" }, { label: "Notice", value: "1 month" }],
    contact: { email: "jonas.weber@protonmail.com", linkedin: "linkedin.com/in/jonas-weber-hardware" } },
  { id: 12, type: "Co-founder", hasIdea: false, categories: ["spacetech", "ai"],
    avatarUrl: PH("elena", "women", 9),
    name: "Elena Petrova", tagline: "Data scientist at DLR. Wants to work on satellite data or AI applications.", location: "Berlin",
    tags: ["SpaceTech", "AI", "Data"], lookingFor: "Founder with a space or AI idea",
    meta: [{ label: "Skills", value: "Data Science" }, { label: "Availability", value: "Part-time" }, { label: "Equity", value: "Open" }],
    contact: { email: "elena.petrova@dlr.de", linkedin: "linkedin.com/in/elena-petrova-dlr" } },
  { id: 13, type: "Co-founder", hasIdea: false, categories: ["fintech", "ai"],
    avatarUrl: PH("david", "men", 83),
    name: "David Osei", tagline: "Chartered accountant turned software engineer. Interested in fintech or AI automation.", location: "Berlin",
    tags: ["FinTech", "AI", "Accounting"], lookingFor: "Founder with a B2B SaaS idea",
    meta: [{ label: "Skills", value: "Finance / Engineering" }, { label: "Availability", value: "Full-time" }, { label: "Notice", value: "Immediate" }],
    contact: { email: "david.osei@outlook.com", linkedin: "linkedin.com/in/david-osei-fintech" } },
  { id: 14, type: "Co-founder", hasIdea: false, categories: ["edtech", "ai"],
    avatarUrl: PH("hana", "women", 26),
    name: "Hana Nakamura", tagline: "Product designer at Duolingo Berlin. Ready to co-found an AI or EdTech startup.", location: "Berlin",
    tags: ["Design", "EdTech", "AI"], lookingFor: "Technical co-founder with a product vision",
    meta: [{ label: "Skills", value: "Product Design" }, { label: "Availability", value: "Full-time" }, { label: "Equity", value: "Open" }],
    contact: { email: "hana.nakamura@duolingo.com", linkedin: "linkedin.com/in/hana-nakamura-design" } },
];

type EventData = {
  id: number; name: string; organiser: string; type: "Hackathon" | "Workshop" | "Meetup" | "Conference";
  date: string; time: string; location: string; tags: string[]; description: string; spots: number;
};

const EVENTS: EventData[] = [
  { id: 1, name: "BAD1 Hackathon", organiser: "BAD1", type: "Hackathon",
    date: "31 May 2026", time: "09:00", location: "Factory Berlin, Mitte",
    tags: ["AI", "ClimateTech", "FinTech"], description: "48-hour hackathon. Build a product from scratch with a team you meet on the day.",
    spots: 120 },
  { id: 2, name: "Founder AI Workshop", organiser: "Berlin Founders Club", type: "Workshop",
    date: "7 June 2026", time: "10:00", location: "Soho House Berlin",
    tags: ["AI", "Product"], description: "Hands-on workshop on integrating AI into your startup — from prototype to production.",
    spots: 30 },
  { id: 3, name: "SpaceTech Meetup Berlin", organiser: "Berlin Deep Tech", type: "Meetup",
    date: "14 June 2026", time: "19:00", location: "TU Berlin, Main Building",
    tags: ["SpaceTech", "Deep Tech", "Hardware"], description: "Founders, researchers, and engineers connecting around space and hard tech.",
    spots: 80 },
  { id: 4, name: "HealthTech Demo Day", organiser: "Charité Innovation Hub", type: "Conference",
    date: "21 June 2026", time: "14:00", location: "Charité Campus Mitte",
    tags: ["HealthTech", "Biotech"], description: "Startups from the Charité ecosystem present their latest health and biotech demos.",
    spots: 200 },
  { id: 5, name: "Climate x Hardware Sprint", organiser: "Impact Hub Berlin", type: "Hackathon",
    date: "28 June 2026", time: "10:00", location: "Impact Hub, Kreuzberg",
    tags: ["ClimateTech", "Hardware", "Deep Tech"], description: "Build hardware prototypes addressing climate challenges. Teams of 3–5.",
    spots: 60 },
  { id: 6, name: "FinTech After Dark", organiser: "Berlin FinTech", type: "Meetup",
    date: "4 July 2026", time: "19:30", location: "Betahaus, Kreuzberg",
    tags: ["FinTech", "Payments", "Crypto"], description: "Informal drinks and pitches. Meet the people shaping fintech in Berlin.",
    spots: 150 },
  { id: 7, name: "BioTech Founders Dinner", organiser: "BioCity Berlin", type: "Meetup",
    date: "10 July 2026", time: "19:00", location: "BioCity Campus, Adlershof",
    tags: ["Biotech", "HealthTech"], description: "Exclusive dinner for founders and researchers working at the intersection of bio and tech.",
    spots: 25 },
  { id: 8, name: "EdTech Innovation Lab", organiser: "TU Berlin x BAD1", type: "Workshop",
    date: "17 July 2026", time: "09:00", location: "TU Berlin, MAR Building",
    tags: ["EdTech", "AI", "Product"], description: "A day of rapid prototyping for founders building the future of education.",
    spots: 40 },
];

type ProjectData = {
  id: number; company: string; name: string; description: string;
  deadline: string; budget: string; peopleRequired: number; tags: string[];
};

const MOCK_PROJECTS: ProjectData[] = [
  { id: 1, company: "Clausify", name: "ML Contract Parser", description: "Build an NLP pipeline to extract and classify key clauses from legal documents.",
    deadline: "30 June 2026", budget: "€3,000", peopleRequired: 2, tags: ["AI", "NLP", "Python"] },
  { id: 2, company: "Rootly", name: "IoT Sensor Dashboard", description: "Real-time dashboard for monitoring soil, humidity, and light across urban farming units.",
    deadline: "15 July 2026", budget: "€2,000", peopleRequired: 1, tags: ["IoT", "React", "Hardware"] },
  { id: 3, company: "Volara", name: "Mobility Data API", description: "Design and build a public REST API for aggregated city mobility data. Full docs required.",
    deadline: "31 July 2026", budget: "€5,000", peopleRequired: 2, tags: ["Backend", "Go", "API Design"] },
  { id: 4, company: "EcoTrace", name: "Carbon Tracking MVP", description: "Build the core data ingestion and reporting module for a carbon footprint SaaS product.",
    deadline: "20 July 2026", budget: "€4,500", peopleRequired: 3, tags: ["ClimateTech", "Full-stack", "React"] },
  { id: 5, company: "MedLink AI", name: "Patient Intake Chatbot", description: "Conversational AI to pre-screen patients and route them to the right department.",
    deadline: "10 August 2026", budget: "€6,000", peopleRequired: 2, tags: ["AI", "HealthTech", "LLM"] },
  { id: 6, company: "LearnLoop", name: "Adaptive Quiz Engine", description: "Build an adaptive question engine that adjusts difficulty based on learner performance.",
    deadline: "5 August 2026", budget: "€3,500", peopleRequired: 2, tags: ["EdTech", "AI", "Python"] },
];

// ── Sub-components ─────────────────────────────────────────────────────────

function FilterBar({ hasIdea, setHasIdea, category, setCategory, showFilters }: {
  hasIdea: boolean | null; setHasIdea: (v: boolean | null) => void;
  category: string; setCategory: (v: string) => void;
  showFilters: boolean;
}) {
  if (!showFilters) return null;
  return (
    <div className="pb-3 animate-in slide-in-from-top-2 duration-200">
      <div className="flex gap-1.5 mb-2">
        {[{ val: null, label: "All" }, { val: true, label: "Has idea" }, { val: false, label: "Looking for idea" }].map((opt) => (
          <button key={String(opt.val)} onClick={() => setHasIdea(opt.val as boolean | null)}
            className={`flex-shrink-0 text-[11px] px-3 py-1.5 rounded-full transition-colors ${
              hasIdea === opt.val ? "bg-white text-[#0a0a0a] font-semibold" : "bg-white/8 text-white/50 hover:bg-white/15"
            }`}>
            {opt.label}
          </button>
        ))}
      </div>
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
        {CATEGORIES.filter(c => c.id !== "all").map((cat) => (
          <button key={cat.id} onClick={() => setCategory(cat.id === category ? "all" : cat.id)}
            className={`flex-shrink-0 text-[11px] px-3 py-1.5 rounded-full transition-colors ${
              category === cat.id ? "bg-white text-[#0a0a0a] font-semibold" : "bg-white/8 text-white/50 hover:bg-white/15"
            }`}>
            {cat.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const EVENT_TYPE_EMOJI: Record<string, string> = { Hackathon: "⚡", Workshop: "🛠️", Meetup: "🤝", Conference: "🎤" };

// Flexible event shape — works for both static mock and DB rows
type AnyEvent = {
  id: number | string;
  name: string;
  organiser?: string;
  type?: string;
  topic?: string;
  date: string;
  time?: string;
  location: string;
  tags: string[];
  description?: string;
  spots?: number;
};

function EventCard({ event, joined, onJoin }: { event: AnyEvent; joined: boolean; onJoin: () => Promise<void> }) {
  const [registering, setRegistering] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function handleJoin() {
    setRegistering(true);
    setErr(null);
    try { await onJoin(); } catch (e) { setErr(String(e)); }
    setRegistering(false);
  }

  const typeLabel = event.type ?? event.topic ?? "Event";
  const locationShort = event.location?.split(",")[0] ?? event.location;

  if (joined) return (
    <div className="border border-green-500/30 bg-green-500/5 rounded-3xl px-5 py-4 flex items-center gap-3">
      <span className="text-green-400 text-lg">✓</span>
      <div>
        <p className="text-sm font-semibold text-white">{event.name}</p>
        <p className="text-xs text-white/40">{event.date}{event.time ? ` · ${event.time}` : ""}</p>
      </div>
    </div>
  );
  return (
    <div className="border border-white/10 rounded-3xl bg-[#111] overflow-hidden">
      <div className="px-5 pt-5 pb-3">
        <div className="flex items-start justify-between mb-3">
          <span className="text-[10px] tracking-[0.2em] uppercase text-white/40 border border-white/15 rounded-full px-3 py-1">
            {EVENT_TYPE_EMOJI[typeLabel] ?? "📅"} {typeLabel}
          </span>
          <span className="text-[11px] text-white/40">📍 {locationShort}</span>
        </div>
        <h2 className="text-[20px] font-bold tracking-tight leading-tight mb-1">{event.name}</h2>
        {event.organiser && <p className="text-xs text-white/40 mb-1">{event.organiser}</p>}
        {event.description && <p className="text-sm text-white/50 leading-relaxed">{event.description}</p>}
      </div>
      <div className="flex gap-5 px-5 pb-3">
        {[["Date", event.date], ...(event.time ? [["Time", event.time]] : []), ...(event.spots != null ? [["Spots", String(event.spots)]] : [])].map(([label, value]) => (
          <div key={label} className="flex flex-col gap-0.5">
            <span className="text-[9px] tracking-[0.2em] uppercase text-white/35">{label}</span>
            <span className="text-[13px] font-medium text-white">{value}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5 px-5 pb-4">
        {event.tags.map((tag) => <span key={tag} className="text-[11px] text-white/70 border border-white/15 rounded-full px-2.5 py-0.5">{tag}</span>)}
      </div>
      <div className="px-5 pb-5">
        {err && <p className="text-xs text-red-400 mb-2 text-center">{err}</p>}
        <button onClick={handleJoin} disabled={registering}
          className="w-full py-3 rounded-2xl bg-white text-[#0a0a0a] text-sm font-semibold hover:bg-white/90 transition-colors disabled:opacity-50">
          {registering ? "Registering…" : "Register →"}
        </button>
      </div>
    </div>
  );
}

function ProjectCard({ project, applied, onApply, onDetails }: {
  project: ProjectData; applied?: boolean; onApply?: () => void; onDetails?: () => void;
}) {
  return (
    <div className="border border-white/10 rounded-3xl bg-[#111] px-5 py-4">
      <div className="flex items-start justify-between mb-2">
        <span className="text-[10px] tracking-[0.2em] uppercase text-white/40 border border-white/15 rounded-full px-3 py-1">{project.company}</span>
        <span className="text-[11px] text-white/30">Due {project.deadline}</span>
      </div>
      <h3 className="text-[18px] font-bold tracking-tight mb-1">{project.name}</h3>
      <p className="text-sm text-white/50 mb-3 leading-relaxed line-clamp-2">{project.description}</p>
      <div className="flex gap-4 mb-3">
        {[["Budget", project.budget], ["People", String(project.peopleRequired)]].map(([label, value]) => (
          <div key={label} className="flex flex-col gap-0.5">
            <span className="text-[9px] tracking-[0.2em] uppercase text-white/35">{label}</span>
            <span className="text-[13px] font-medium text-white">{value}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5 mb-4">
        {project.tags.map((t) => <span key={t} className="text-[11px] text-white/70 border border-white/15 rounded-full px-2.5 py-0.5">{t}</span>)}
      </div>
      <div className="flex gap-2">
        {onDetails && (
          <button onClick={onDetails} className="flex-shrink-0 px-4 py-2.5 rounded-2xl border border-white/15 text-sm text-white/50 hover:border-white/30 hover:text-white/80 transition-colors">
            Details
          </button>
        )}
        {applied ? (
          <div className="flex-1 py-2.5 rounded-2xl border border-green-500/30 bg-green-500/5 text-sm text-green-400 text-center">
            ✓ Applied
          </div>
        ) : (
          <button onClick={onApply} className="flex-1 py-2.5 rounded-2xl border border-white/20 text-sm text-white/70 hover:border-white/40 hover:text-white transition-colors">
            Apply →
          </button>
        )}
      </div>
    </div>
  );
}

// ── Business: Post form ────────────────────────────────────────────────────

const PROJECT_TAGS = ["AI", "HealthTech", "SpaceTech", "ClimateTech", "FinTech", "Biotech", "Hardware", "EdTech", "Web3", "Sustainability", "Backend", "Frontend", "Design", "Data", "Other"];

function PostProjectForm({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [budget, setBudget] = useState("");
  const [people, setPeople] = useState("");
  const [website, setWebsite] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  function toggleTag(tag: string) {
    setSelectedTags((prev) => prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]);
  }

  async function handleSubmit() {
    setLoading(true);
    await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, deadline, budget, people, website, tags: selectedTags }),
    });
    setLoading(false);
    setSaved(true);
    setTimeout(() => onDone(), 1500);
  }

  return (
    <div className="flex flex-col gap-3 pb-6">
      <button onClick={onDone} className="text-xs tracking-[0.15em] uppercase text-white/35 hover:text-white/60 transition-colors text-left mb-2">← Back</button>
      <h2 className="text-xl font-bold tracking-tight mb-1">Post a project</h2>
      <p className="text-sm text-white/40 mb-2">Builders will browse and apply.</p>

      <input type="text" placeholder="Project name" value={name} onChange={(e) => setName(e.target.value)}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-[14px] text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/40 transition-colors" />
      <input type="text" placeholder="Short description" value={description} onChange={(e) => setDescription(e.target.value)}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-[14px] text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/40 transition-colors" />

      {/* Category tags */}
      <div className="flex flex-col gap-2">
        <label className="text-[10px] tracking-[0.2em] uppercase text-white/35 px-1">Categories</label>
        <div className="flex flex-wrap gap-2">
          {PROJECT_TAGS.map((tag) => (
            <button key={tag} type="button" onClick={() => toggleTag(tag)}
              className={`text-[11px] px-3 py-1.5 rounded-full border transition-colors ${selectedTags.includes(tag) ? "border-white/60 bg-white/10 text-white" : "border-white/15 text-white/40 hover:border-white/30 hover:text-white/70"}`}>
              {tag}
            </button>
          ))}
        </div>
      </div>
      <input type="text" placeholder="People required (e.g. 2)" value={people} onChange={(e) => setPeople(e.target.value)}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-[14px] text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/40 transition-colors" />

      {/* Budget with € prefix */}
      <div className="flex items-center bg-white/5 border border-white/10 rounded-xl overflow-hidden focus-within:border-white/40 transition-colors">
        <span className="px-4 text-sm text-white/50 border-r border-white/10 py-[14px]">€</span>
        <input type="number" min="0" placeholder="Budget" value={budget} onChange={(e) => setBudget(e.target.value)}
          className="flex-1 bg-transparent px-4 py-[14px] text-sm text-white placeholder:text-white/30 focus:outline-none" />
      </div>

      {/* Website link */}
      <input type="url" placeholder="Website / challenge link (optional)" value={website} onChange={(e) => setWebsite(e.target.value)}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-[14px] text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/40 transition-colors" />

      {/* Deadline */}
      <div className="flex flex-col gap-1">
        <label className="text-[10px] tracking-[0.2em] uppercase text-white/35 px-1">Deadline</label>
        <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)}
          min={new Date().toISOString().split("T")[0]}
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-[14px] text-sm text-white focus:outline-none focus:border-white/40 transition-colors [color-scheme:dark]" />
      </div>

      <div className="h-px bg-white/6 my-2" />
      {saved ? (
        <div className="w-full py-4 rounded-2xl bg-green-500/15 border border-green-500/30 text-green-400 text-sm font-semibold text-center">
          ✓ Project saved — going back…
        </div>
      ) : (
        <button onClick={handleSubmit} disabled={!name || !description || !deadline || !budget || !people || loading}
          className="w-full py-4 rounded-2xl bg-white text-[#0a0a0a] text-sm font-semibold disabled:opacity-30 hover:opacity-90 transition-opacity">
          {loading ? "Saving…" : "Post project →"}
        </button>
      )}
    </div>
  );
}

function CreateEventForm({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [topic, setTopic] = useState("");
  const [showLuma, setShowLuma] = useState(false);
  const [lumaUrl, setLumaUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSubmit() {
    setLoading(true);
    await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, location, date, topic, luma_url: lumaUrl || null }),
    });
    setLoading(false);
    setSaved(true);
    setTimeout(() => onDone(), 1500);
  }

  return (
    <div className="flex flex-col gap-3 pb-6">
      <button onClick={onDone} className="text-xs tracking-[0.15em] uppercase text-white/35 hover:text-white/60 transition-colors text-left mb-2">← Back</button>
      <h2 className="text-xl font-bold tracking-tight mb-1">Create an event</h2>
      <p className="text-sm text-white/40 mb-2">Workshops, hackathons, meetups — anything goes.</p>

      {/* Luma import */}
      {!showLuma ? (
        <button onClick={() => setShowLuma(true)}
          className="flex items-center justify-center gap-2 border border-white/15 rounded-xl px-4 py-3 text-sm text-white/50 hover:border-white/30 hover:text-white/80 transition-colors">
          <span className="text-base">🌐</span> Import from Luma
        </button>
      ) : (
        <div className="flex gap-2">
          <input type="url" placeholder="Paste Luma event URL…" value={lumaUrl} onChange={(e) => setLumaUrl(e.target.value)} autoFocus
            className="flex-1 bg-white/5 border border-white/20 rounded-xl px-4 py-[14px] text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/40 transition-colors" />
          <button onClick={() => setShowLuma(false)}
            className="px-4 py-[14px] text-white/30 hover:text-white/60 transition-colors text-sm">✕</button>
        </div>
      )}

      <div className="h-px bg-white/6" />

      {[
        { placeholder: "Event name", value: name, set: setName },
        { placeholder: "Location", value: location, set: setLocation },
        { placeholder: "Topic (e.g. AI, HealthTech…)", value: topic, set: setTopic },
      ].map(({ placeholder, value, set }) => (
        <input key={placeholder} type="text" placeholder={placeholder} value={value} onChange={(e) => set(e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-[14px] text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/40 transition-colors" />
      ))}

      <div className="flex flex-col gap-1">
        <label className="text-[10px] tracking-[0.2em] uppercase text-white/35 px-1">Date</label>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
          min={new Date().toISOString().split("T")[0]}
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-[14px] text-sm text-white focus:outline-none focus:border-white/40 transition-colors [color-scheme:dark]" />
      </div>

      <div className="h-px bg-white/6 my-2" />
      {saved ? (
        <div className="w-full py-4 rounded-2xl bg-green-500/15 border border-green-500/30 text-green-400 text-sm font-semibold text-center">
          ✓ Event saved — going back…
        </div>
      ) : (
        <button onClick={handleSubmit} disabled={!name || !location || !date || !topic || loading}
          className="w-full py-4 rounded-2xl bg-white text-[#0a0a0a] text-sm font-semibold disabled:opacity-30 hover:opacity-90 transition-opacity">
          {loading ? "Saving…" : "Create event →"}
        </button>
      )}
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────

type RoleKey = "builder" | "business";
type BuilderTab = "Co-founders" | "Projects" | "Events";
type BusinessView = "home" | "post-project" | "create-event" | "my-projects" | "my-events";

// ── Business sub-screens ───────────────────────────────────────────────────

type DbProject = { id: string; name: string; deadline: string | null; budget: number | null; description: string; people_required: number; tags: string[]; };
type DbEvent   = { id: string; name: string; date: string; location: string; topic: string; description?: string; };
type Application = { project_id: string; user_id: string; user_name: string; message: string | null; created_at: string; };
type Registration = { event_id: string; user_id: string; user_name: string; created_at: string; };

function MyProjectsView({ onBack }: { onBack: () => void }) {
  const [projects, setProjects] = useState<DbProject[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/projects?mine=true").then((r) => r.json()),
      fetch("/api/project-applications?as_owner=true").then((r) => r.json()),
    ]).then(([projs, apps]) => {
      setProjects(Array.isArray(projs) ? projs : []);
      setApplications(Array.isArray(apps) ? apps : []);
      setLoading(false);
    });
  }, []);

  function applicantsFor(projectId: string) {
    return applications.filter((a) => a.project_id === projectId);
  }

  return (
    <div className="flex flex-col gap-3 pb-6">
      <button onClick={onBack} className="text-xs tracking-[0.15em] uppercase text-white/35 hover:text-white/60 transition-colors text-left mb-2">← Back</button>
      <h2 className="text-xl font-bold tracking-tight mb-1">My Projects</h2>
      <p className="text-sm text-white/40 mb-2">Projects you posted and their applicants.</p>

      {loading ? (
        <p className="text-sm text-white/30 py-10 text-center">Loading…</p>
      ) : projects.length === 0 ? (
        <p className="text-sm text-white/30 py-10 text-center">No projects yet — post one from the dashboard.</p>
      ) : projects.map((p) => {
        const applicants = applicantsFor(p.id);
        const isOpen = expanded === p.id;
        return (
          <div key={p.id} className="border border-white/10 rounded-2xl overflow-hidden">
            <button onClick={() => setExpanded(isOpen ? null : p.id)}
              className="w-full text-left px-4 py-4 hover:bg-white/[0.02] transition-colors">
              <div className="flex items-start justify-between mb-1">
                <span className="font-semibold text-sm text-white">{p.name}</span>
                <span className="text-[10px] text-white/40 border border-white/10 rounded-full px-2 py-0.5 ml-2 flex-shrink-0">
                  {applicants.length} applicant{applicants.length !== 1 ? "s" : ""}
                </span>
              </div>
              {p.deadline && <p className="text-xs text-white/35">Due {p.deadline}</p>}
              {p.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {p.tags.map((t) => <span key={t} className="text-[10px] text-white/40 border border-white/8 rounded-full px-2 py-0.5">{t}</span>)}
                </div>
              )}
              <div className="text-[10px] text-white/25 mt-2 tracking-wider">{isOpen ? "▲ collapse" : "▼ see applicants"}</div>
            </button>

            {isOpen && (
              <div className="border-t border-white/8 px-4 py-3 bg-white/[0.02]">
                {applicants.length === 0 ? (
                  <p className="text-xs text-white/30 py-2 text-center">No applicants yet.</p>
                ) : applicants.map((a, i) => (
                  <div key={i} className={`py-3 ${i > 0 ? "border-t border-white/6" : ""}`}>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-white">{a.user_name || "Builder"}</span>
                      <span className="text-[10px] text-white/30">{new Date(a.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
                    </div>
                    {a.message && <p className="text-xs text-white/50 mt-1 leading-relaxed">{a.message}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function MyEventsView({ onBack }: { onBack: () => void }) {
  const [events, setEvents] = useState<DbEvent[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/events?mine=true").then((r) => r.json()),
      fetch("/api/event-registrations?as_owner=true").then((r) => r.json()),
    ]).then(([evts, regs]) => {
      setEvents(Array.isArray(evts) ? evts : []);
      setRegistrations(Array.isArray(regs) ? regs : []);
      setLoading(false);
    });
  }, []);

  function registrantsFor(eventId: string) {
    return registrations.filter((r) => r.event_id === eventId);
  }

  return (
    <div className="flex flex-col gap-3 pb-6">
      <button onClick={onBack} className="text-xs tracking-[0.15em] uppercase text-white/35 hover:text-white/60 transition-colors text-left mb-2">← Back</button>
      <h2 className="text-xl font-bold tracking-tight mb-1">My Events</h2>
      <p className="text-sm text-white/40 mb-2">Events you created and who registered.</p>

      {loading ? (
        <p className="text-sm text-white/30 py-10 text-center">Loading…</p>
      ) : events.length === 0 ? (
        <p className="text-sm text-white/30 py-10 text-center">No events yet — create one from the dashboard.</p>
      ) : events.map((e) => {
        const registrants = registrantsFor(e.id);
        const isOpen = expanded === e.id;
        return (
          <div key={e.id} className="border border-white/10 rounded-2xl overflow-hidden">
            <button onClick={() => setExpanded(isOpen ? null : e.id)}
              className="w-full text-left px-4 py-4 hover:bg-white/[0.02] transition-colors">
              <div className="flex items-start justify-between mb-1">
                <span className="font-semibold text-sm text-white">{e.name}</span>
                <span className="text-[10px] text-white/40 border border-white/10 rounded-full px-2 py-0.5 ml-2 flex-shrink-0">
                  {registrants.length} registered
                </span>
              </div>
              <p className="text-xs text-white/35">📍 {e.location} · {e.date}</p>
              {e.topic && <p className="text-xs text-white/30 mt-0.5">{e.topic}</p>}
              <div className="text-[10px] text-white/25 mt-2 tracking-wider">{isOpen ? "▲ collapse" : "▼ see registrants"}</div>
            </button>

            {isOpen && (
              <div className="border-t border-white/8 px-4 py-3 bg-white/[0.02]">
                {registrants.length === 0 ? (
                  <p className="text-xs text-white/30 py-2 text-center">No registrants yet.</p>
                ) : registrants.map((r, i) => (
                  <div key={i} className={`flex items-center justify-between py-2.5 ${i > 0 ? "border-t border-white/6" : ""}`}>
                    <span className="text-sm text-white">{r.user_name || "Builder"}</span>
                    <span className="text-[10px] text-white/30">{new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Real profile helpers ───────────────────────────────────────────────────

type RealProfile = {
  id: string; full_name: string; role: string; has_idea: boolean | null;
  categories: string[] | null; tagline: string | null; looking_for: string | null; location: string | null;
  avatar_url?: string | null;
};

let _cardIdCounter = 1000;
function profileToCard(p: RealProfile): CofounderCard {
  const cats = p.categories ?? [];
  const catLabel = cats.slice(0, 2).join(", ") || "Tech";
  return {
    id: _cardIdCounter++,
    userId: p.id,
    avatarUrl: p.avatar_url ?? undefined,
    type: "Co-founder",
    hasIdea: p.has_idea ?? false,
    categories: cats.map((c) => c.toLowerCase()),
    name: p.full_name || "Builder",
    tagline: p.tagline || (p.has_idea
      ? `Building something in ${catLabel}. Looking for the right co-founder.`
      : `Experienced in ${catLabel}. Ready to join a great idea.`),
    location: p.location || "Berlin",
    tags: cats.length ? cats : ["Builder"],
    lookingFor: p.looking_for || (p.has_idea ? "Technical or business co-founder" : "A founder with a problem worth solving"),
    meta: [
      { label: "Has idea", value: p.has_idea ? "Yes 💡" : "No 🔍" },
      ...(cats.length ? [{ label: "Focus", value: catLabel }] : []),
    ],
  };
}

export default function DiscoverPage() {
  const router = useRouter();
  const [role, setRole] = useState<RoleKey>("builder");
  const [isAdmin, setIsAdmin] = useState(false);
  const [viewingAs, setViewingAs] = useState<RoleKey>("builder");
  const [userInitial, setUserInitial] = useState("·");

  // Builder state
  const [builderTab, setBuilderTab] = useState<BuilderTab>("Co-founders");
  const [ideaFilter, setIdeaFilter] = useState<boolean | null>(null);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [cardStack, setCardStack] = useState<CofounderCard[]>([]);
  const [lastUndoCard, setLastUndoCard] = useState<CofounderCard | null>(null);
  const [connectCount, setConnectCount] = useState(0);
  const [lastAction, setLastAction] = useState<"pass" | "connect" | null>(null);
  const [joinedEvents, setJoinedEvents] = useState<Set<string>>(new Set());
  const [appliedProjects, setAppliedProjects] = useState<Set<string>>(new Set());
  const [selectedCard, setSelectedCard] = useState<CofounderCard | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectData | null>(null);
  const [dbProjects, setDbProjects] = useState<ProjectData[]>([]);
  const [dbEvents, setDbEvents] = useState<AnyEvent[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [matchName, setMatchName] = useState<string | null>(null);

  // Business state
  const [businessView, setBusinessView] = useState<BusinessView>("home");
  const [postedProjects, setPostedProjects] = useState<ProjectData[]>([]);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const meta = data.user?.user_metadata ?? {};
      const name = meta.full_name ?? data.user?.email ?? "";
      if (name) setUserInitial(name[0].toUpperCase());
      const userRole = meta.role as string;
      if (userRole === "admin") { setIsAdmin(true); }
      else { setRole((userRole as RoleKey) ?? "builder"); }
      // Upsert own profile so we appear in others' stacks
      fetch("/api/profiles", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
    });
    // Load real builder profiles for swipe stack (fall back to mock if empty)
    fetch("/api/profiles").then((r) => r.json()).then((profiles: RealProfile[]) => {
      if (Array.isArray(profiles) && profiles.length > 0) {
        setCardStack(profiles.map(profileToCard));
      } else {
        setCardStack(ALL_COFOUNDERS);
      }
    }).catch(() => setCardStack(ALL_COFOUNDERS));
    // Load real projects and events
    fetch("/api/projects").then((r) => r.json()).then((data) => {
      if (Array.isArray(data) && data.length > 0) setDbProjects(data);
    });
    fetch("/api/events").then((r) => r.json()).then((data) => {
      if (Array.isArray(data) && data.length > 0) setDbEvents(data);
    });
    // Load persisted registrations and applications
    fetch("/api/event-registrations").then((r) => r.json()).then((ids: string[]) => {
      if (Array.isArray(ids)) setJoinedEvents(new Set(ids.map(String)));
    });
    fetch("/api/project-applications").then((r) => r.json()).then((ids: string[]) => {
      if (Array.isArray(ids)) setAppliedProjects(new Set(ids.map(String)));
    });
  }, []);

  // Recompute filtered cards when filters change (only applied to mock stack)
  const [baseStack, setBaseStack] = useState<CofounderCard[]>([]);
  useEffect(() => { setBaseStack(cardStack); }, []); // capture initial load once
  useEffect(() => {
    if (baseStack.length === 0) return;
    let filtered = baseStack;
    if (ideaFilter !== null) filtered = filtered.filter((c) => c.hasIdea === ideaFilter);
    if (categoryFilter !== "all") filtered = filtered.filter((c) => c.categories.includes(categoryFilter));
    setCardStack(filtered);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ideaFilter, categoryFilter]);

  const effectiveRole: RoleKey = isAdmin ? viewingAs : role;
  const currentCard = cardStack[0];

  function handleUndo() {
    if (!lastUndoCard) return;
    setCardStack((prev) => [lastUndoCard, ...prev]);
    setLastUndoCard(null);
    setLastAction(null);
  }

  function handlePass() {
    setLastAction("pass");
    setLastUndoCard(cardStack[0] ?? null);
    setCardStack((prev) => prev.slice(1));
    setTimeout(() => setLastAction(null), 600);
  }

  function handleConnect() {
    setLastAction("connect");
    setLastUndoCard(cardStack[0] ?? null);
    const card = cardStack[0];
    if (card?.userId) {
      fetch("/api/match-invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receiver_id: card.userId }),
      });
    } else if (card) {
      addMatch(card);
    }
    setConnectCount((c) => c + 1);
    setMatchName(card?.name ?? null);
    setCardStack((prev) => prev.slice(1));
    setTimeout(() => {
      setLastAction(null);
      setMatchName(null);
    }, 1800);
  }

  const isScrollTab = effectiveRole === "builder" && builderTab !== "Co-founders";

  return (
    <main className={`${isScrollTab ? "min-h-[100dvh]" : "h-[100dvh] overflow-hidden"} bg-[#0a0a0a] flex flex-col pb-[72px]`}>
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 pt-4 pb-1">
        <span className="text-xs font-bold tracking-[0.25em] uppercase text-white/90">Scout</span>
        <button onClick={() => router.push("/settings")} className="w-8 h-8 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-sm hover:bg-white/20 transition-colors">{userInitial}</button>
      </div>

      {/* Admin switcher */}
      {isAdmin && (
        <div className="px-5 pb-2">
          <div className="flex items-center gap-2 bg-white/[0.04] border border-white/10 rounded-2xl px-3 py-2">
            <span className="text-[10px] tracking-[0.2em] uppercase text-white/30 flex-shrink-0">Viewing as</span>
            <div className="flex gap-1.5">
              {(["builder", "business"] as RoleKey[]).map((r) => (
                <button key={r} onClick={() => setViewingAs(r)}
                  className={`flex-shrink-0 text-[10px] tracking-[0.1em] uppercase px-2.5 py-1 rounded-full border transition-colors ${viewingAs === r ? "border-white/50 bg-white/10 text-white" : "border-white/10 text-white/35 hover:text-white/60"}`}>
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Builder view ── */}
      {effectiveRole === "builder" && (
        <>
          {/* Tabs */}
          <div className="flex items-center gap-2 px-5 pb-1">
            <div className="flex gap-1.5 flex-1 overflow-x-auto no-scrollbar">
              {(["Co-founders", "Projects", "Events"] as BuilderTab[]).map((tab) => (
                <button key={tab} onClick={() => setBuilderTab(tab)}
                  className={`flex-shrink-0 text-[11px] tracking-[0.1em] uppercase px-3.5 py-1.5 rounded-full transition-colors ${builderTab === tab ? "bg-white text-[#0a0a0a] font-semibold" : "text-white/40 hover:text-white/70"}`}>
                  {tab}
                </button>
              ))}
            </div>
            {builderTab === "Co-founders" && (
              <button
                onClick={() => setShowFilters((v) => !v)}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${showFilters ? "bg-white/15 text-white" : "text-white/40 hover:text-white/70"}`}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/>
                  <line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/>
                  <line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/>
                  <line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/>
                  <line x1="17" y1="16" x2="23" y2="16"/>
                </svg>
              </button>
            )}
          </div>

          <div className={`px-5 pt-1 ${isScrollTab ? "pb-4" : "flex-1 flex flex-col overflow-hidden"}`}>
            {builderTab === "Co-founders" && (
              <div className="flex flex-col h-full">
                <FilterBar hasIdea={ideaFilter} setHasIdea={setIdeaFilter} category={categoryFilter} setCategory={setCategoryFilter} showFilters={showFilters} />
                {cardStack.length === 0 && !currentCard ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center gap-5 px-8">
                    <div className="w-20 h-20 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center">
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-white/30">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                      </svg>
                    </div>
                    <div>
                      <h2 className="text-xl font-bold tracking-tight mb-2">You&apos;ve seen everyone</h2>
                      <p className="text-sm text-white/40 leading-relaxed">New co-founders join every day. Check back soon or adjust your filters.</p>
                    </div>
                    {(ideaFilter !== null || categoryFilter !== "all") && (
                      <button
                        onClick={() => { setIdeaFilter(null); setCategoryFilter("all"); }}
                        className="text-sm text-white/60 border border-white/15 rounded-full px-5 py-2 hover:bg-white/10 transition-colors"
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                ) : currentCard ? (
                  <>
                    <div className="flex-1 min-h-0">
                      <SwipeCard key={currentCard.id} card={currentCard} onPass={handlePass} onConnect={handleConnect} onCardClick={() => setSelectedCard(currentCard)} />
                    </div>
                    {/* Tinder-style action buttons */}
                    <div className="flex items-center justify-center gap-4 mt-3 flex-shrink-0">
                      {/* Pass (X) */}
                      <button
                        onClick={handlePass}
                        className="w-[54px] h-[54px] rounded-full border-2 border-red-400/40 flex items-center justify-center text-red-400 hover:border-red-400 hover:bg-red-400/10 hover:scale-105 active:scale-95 transition-all"
                      >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                        </svg>
                      </button>
                      {/* Undo */}
                      <button
                        onClick={handleUndo}
                        disabled={!lastUndoCard}
                        className={`w-[40px] h-[40px] rounded-full border-2 flex items-center justify-center transition-all ${lastUndoCard ? "border-amber-400/40 text-amber-400 hover:border-amber-400 hover:bg-amber-400/10 hover:scale-105 active:scale-95" : "border-white/10 text-white/15 cursor-default"}`}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
                        </svg>
                      </button>
                      {/* Connect (heart) */}
                      <button
                        onClick={handleConnect}
                        className="w-[54px] h-[54px] rounded-full border-2 border-emerald-400/40 flex items-center justify-center text-emerald-400 hover:border-emerald-400 hover:bg-emerald-400/10 hover:scale-105 active:scale-95 transition-all"
                      >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                        </svg>
                      </button>
                    </div>
                    <p className="text-center text-[10px] text-white/15 mt-1.5 mb-0.5 tracking-[0.1em] uppercase flex-shrink-0">
                      {cardStack.length} remaining
                    </p>
                  </>
                ) : null}
              </div>
            )}

            {builderTab === "Projects" && (
              <div className="flex flex-col gap-4 pt-1">
                {(dbProjects.length > 0 ? dbProjects : MOCK_PROJECTS).map((p) => (
                  <ProjectCard key={p.id} project={p}
                    applied={appliedProjects.has(String(p.id))}
                    onApply={async () => {
                      const id = String(p.id);
                      setAppliedProjects((prev) => new Set([...prev, id]));
                      await fetch("/api/project-applications", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ project_id: id }),
                      });
                    }}
                    onDetails={() => setSelectedProject(p)}
                  />
                ))}
              </div>
            )}

            {builderTab === "Events" && (
              <div className="flex flex-col gap-4 pt-1">
                {(dbEvents.length > 0 ? dbEvents : EVENTS).map((event) => (
                  <EventCard key={event.id} event={event} joined={joinedEvents.has(String(event.id))}
                    onJoin={async () => {
                      const id = String(event.id);
                      const res = await fetch("/api/event-registrations", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ event_id: id }),
                      });
                      if (!res.ok) {
                        const json = await res.json().catch(() => ({}));
                        throw new Error(json?.error ?? "Registration failed");
                      }
                      setJoinedEvents((prev) => new Set([...prev, id]));
                    }} />
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* ── Business view ── */}
      {effectiveRole === "business" && (
        <div className="flex-1 flex flex-col px-5 pt-2">
          {businessView === "home" && (
            <>
              <h1 className="text-2xl font-bold tracking-tight mb-1">Dashboard</h1>
              <p className="text-sm text-white/40 mb-6">Post projects and run events for the BAD1 community.</p>

              <p className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-3">Create</p>
              <div className="flex flex-col gap-3 mb-6">
                <button onClick={() => setBusinessView("post-project")}
                  className="flex items-center gap-4 border border-white/10 rounded-2xl px-4 py-4 hover:border-white/25 transition-colors text-left">
                  <div className="w-10 h-10 rounded-xl bg-white/8 border border-white/10 flex items-center justify-center text-xl">📋</div>
                  <div>
                    <p className="font-semibold text-sm text-white">Post a project</p>
                    <p className="text-xs text-white/40 mt-0.5">Describe a real problem, set a budget, and let BAD1 builders propose solutions</p>
                  </div>
                  <span className="ml-auto text-white/20 text-xs">›</span>
                </button>
                <button onClick={() => setBusinessView("create-event")}
                  className="flex items-center gap-4 border border-white/10 rounded-2xl px-4 py-4 hover:border-white/25 transition-colors text-left">
                  <div className="w-10 h-10 rounded-xl bg-white/8 border border-white/10 flex items-center justify-center text-xl">⚡</div>
                  <div>
                    <p className="font-semibold text-sm text-white">Create an event</p>
                    <p className="text-xs text-white/40 mt-0.5">Hackathons, workshops, meetups</p>
                  </div>
                  <span className="ml-auto text-white/20 text-xs">›</span>
                </button>
              </div>

              <p className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-3">Manage</p>
              <div className="flex flex-col gap-3">
                <button onClick={() => setBusinessView("my-projects")}
                  className="flex items-center gap-4 border border-white/10 rounded-2xl px-4 py-4 hover:border-white/25 transition-colors text-left">
                  <div className="w-10 h-10 rounded-xl bg-white/8 border border-white/10 flex items-center justify-center text-xl">📁</div>
                  <div>
                    <p className="font-semibold text-sm text-white">My Projects</p>
                    <p className="text-xs text-white/40 mt-0.5">View posted projects and applicants</p>
                  </div>
                  <span className="ml-auto text-white/20 text-xs">›</span>
                </button>
                <button onClick={() => setBusinessView("my-events")}
                  className="flex items-center gap-4 border border-white/10 rounded-2xl px-4 py-4 hover:border-white/25 transition-colors text-left">
                  <div className="w-10 h-10 rounded-xl bg-white/8 border border-white/10 flex items-center justify-center text-xl">📅</div>
                  <div>
                    <p className="font-semibold text-sm text-white">My Events</p>
                    <p className="text-xs text-white/40 mt-0.5">View created events and registrations</p>
                  </div>
                  <span className="ml-auto text-white/20 text-xs">›</span>
                </button>
              </div>
            </>
          )}

          {businessView === "post-project" && (
            <PostProjectForm onDone={() => setBusinessView("home")} />
          )}

          {businessView === "create-event" && (
            <CreateEventForm onDone={() => setBusinessView("home")} />
          )}

          {businessView === "my-projects" && (
            <MyProjectsView onBack={() => setBusinessView("home")} />
          )}

          {businessView === "my-events" && (
            <MyEventsView onBack={() => setBusinessView("home")} />
          )}
        </div>
      )}

      <BottomNav />

      {/* Project detail modal */}
      {selectedProject && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center" onClick={() => setSelectedProject(null)}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
          <div
            className="relative w-full max-w-lg bg-[#111] border border-white/12 rounded-t-3xl px-5 pt-5 pb-10 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-5" />
            <div className="flex items-start justify-between mb-3">
              <span className="text-[10px] tracking-[0.2em] uppercase text-white/40 border border-white/15 rounded-full px-3 py-1">{selectedProject.company}</span>
              <span className="text-[11px] text-white/30">Due {selectedProject.deadline}</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight mb-2">{selectedProject.name}</h2>
            <p className="text-sm text-white/60 leading-relaxed mb-5">{selectedProject.description}</p>
            <div className="h-px bg-white/8 mb-5" />
            <div className="flex gap-6 flex-wrap mb-5">
              {[["Budget", selectedProject.budget], ["People needed", String(selectedProject.peopleRequired)]].map(([label, value]) => (
                <div key={label} className="flex flex-col gap-0.5">
                  <span className="text-[9px] tracking-[0.2em] uppercase text-white/35">{label}</span>
                  <span className="text-[13px] font-medium text-white">{value}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5 mb-6">
              {selectedProject.tags.map((t) => <span key={t} className="text-[11px] text-white/70 border border-white/15 rounded-full px-2.5 py-0.5">{t}</span>)}
            </div>
            {appliedProjects.has(String(selectedProject.id)) ? (
              <div className="w-full py-3.5 rounded-2xl border border-green-500/30 bg-green-500/5 text-sm text-green-400 text-center">✓ Application sent</div>
            ) : (
              <button onClick={async () => {
                const id = String(selectedProject.id);
                setAppliedProjects((prev) => new Set([...prev, id]));
                await fetch("/api/project-applications", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ project_id: id }),
                });
                setSelectedProject(null);
              }} className="w-full py-3.5 rounded-2xl bg-white text-[#0a0a0a] text-sm font-semibold hover:bg-white/90 transition-colors">
                Apply →
              </button>
            )}
          </div>
        </div>
      )}

      {/* Match animation overlay */}
      {matchName && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="flex flex-col items-center gap-4 animate-in zoom-in-75 duration-500">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center animate-pulse">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="white" stroke="none">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white">It&apos;s a match!</h2>
            <p className="text-sm text-white/60">You and <span className="text-white font-medium">{matchName}</span> liked each other</p>
          </div>
        </div>
      )}

      {/* Profile detail modal */}
      {selectedCard && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center" onClick={() => setSelectedCard(null)}>
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
          <div
            className="relative w-full max-w-lg bg-[#111] border-t border-white/10 rounded-t-[28px] px-5 pt-4 pb-10 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-6" />

            {/* Avatar / initials */}
            {selectedCard.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={selectedCard.avatarUrl} alt={selectedCard.name}
                className="w-full aspect-[4/3] object-cover rounded-2xl mb-5" />
            ) : (
              <div className="w-full aspect-[4/3] rounded-2xl bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460] flex items-center justify-center mb-5">
                <span className="text-6xl font-bold text-white/20">
                  {selectedCard.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2)}
                </span>
              </div>
            )}

            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-[28px] font-bold tracking-tight">{selectedCard.name}</h2>
            </div>
            <div className="flex items-center gap-1.5 mb-4">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white/40">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
              </svg>
              <span className="text-sm text-white/40">{selectedCard.location}</span>
              <span className="text-white/15 mx-1">·</span>
              <span className="text-sm text-white/40">{selectedCard.type}</span>
            </div>

            <p className="text-[15px] text-white/60 leading-relaxed mb-6">{selectedCard.tagline}</p>

            {/* Hinge-style prompt cards */}
            <div className="flex flex-col gap-3 mb-6">
              <div className="bg-white/[0.04] border border-white/8 rounded-2xl px-4 py-4">
                <p className="text-[10px] tracking-[0.15em] uppercase text-white/35 mb-2">Looking for</p>
                <p className="text-[15px] font-medium text-white/85 leading-relaxed">{selectedCard.lookingFor}</p>
              </div>

              {selectedCard.meta.length > 0 && (
                <div className="bg-white/[0.04] border border-white/8 rounded-2xl px-4 py-4">
                  <p className="text-[10px] tracking-[0.15em] uppercase text-white/35 mb-3">Details</p>
                  <div className="flex flex-wrap gap-x-8 gap-y-3">
                    {selectedCard.meta.map(({ label, value }) => (
                      <div key={label}>
                        <span className="text-[10px] tracking-[0.12em] uppercase text-white/30 block">{label}</span>
                        <span className="text-[14px] font-medium text-white/80">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-6">
              {selectedCard.tags.map((tag) => (
                <span key={tag} className="text-[12px] text-white/70 bg-white/[0.06] rounded-full px-3 py-1">{tag}</span>
              ))}
            </div>

            {/* Contact */}
            {selectedCard.contact && (
              <div className="bg-white/[0.04] border border-white/8 rounded-2xl px-4 py-4 mb-6">
                <p className="text-[10px] tracking-[0.15em] uppercase text-white/35 mb-3">Contact</p>
                <div className="flex flex-col gap-3">
                  {selectedCard.contact.email && (
                    <a href={`mailto:${selectedCard.contact.email}`}
                      className="flex items-center gap-3 text-sm text-white/70 hover:text-white transition-colors">
                      <div className="w-8 h-8 rounded-full bg-white/8 flex items-center justify-center">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="22,6 12,14 2,6"/>
                        </svg>
                      </div>
                      <span className="text-[13px]">{selectedCard.contact.email}</span>
                    </a>
                  )}
                  {selectedCard.contact.linkedin && (
                    <a href={`https://${selectedCard.contact.linkedin}`} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-3 text-sm text-white/70 hover:text-white transition-colors">
                      <div className="w-8 h-8 rounded-full bg-[#0A66C2]/20 flex items-center justify-center">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="#0A66C2"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                      </div>
                      <span className="text-[13px]">{selectedCard.contact.linkedin}</span>
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-3">
              <button onClick={() => { handlePass(); setSelectedCard(null); }}
                className="flex-1 py-4 rounded-full border-2 border-red-400/30 text-sm font-semibold text-red-400 hover:bg-red-400/10 transition-colors">
                Pass
              </button>
              <button onClick={() => { handleConnect(); setSelectedCard(null); }}
                className="flex-1 py-4 rounded-full bg-emerald-500 text-white text-sm font-semibold hover:bg-emerald-400 transition-colors">
                Like
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
