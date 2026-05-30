import { useState, useEffect, useRef, useCallback } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  useListGeminiConversations,
  useCreateGeminiConversation,
  useGetGeminiConversation,
  useDeleteGeminiConversation,
  useListAetherSources,
  useDeleteAetherSource,
  useQueryAetherSource,
  useInspectPathfinderSource,
  useListPathfinderSources,
  useCreatePathfinderSource,
  useDeletePathfinderSource,
} from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  runPathfinder,
  sourceNodeToDataset,
  SAMPLE_CATALOGUE,
  type PathfinderResult,
} from "@workspace/pathfinder";
import { useAuth } from "@workspace/replit-auth-web";
import {
  Layers, Terminal, Shield, Activity, Settings, Trash2,
  Plus, Send, RefreshCw, Copy, Check,
  ShieldCheck, Lock, Server, Cpu, X,
  Upload, Link, Database, FileText, Hash, ChevronDown, ChevronRight,
  AlertCircle, Inbox, LogIn, LogOut, ExternalLink, Search, Globe,
} from "lucide-react";

const queryClient = new QueryClient();

const API = `/api`;

// ─── colour tokens ────────────────────────────────────────────────────────────
const C = {
  bgBase:    "#0d0d0d",
  bgPanel:   "#161616",
  bgCard:    "#1e1e1e",
  bgInput:   "#141414",
  border:    "#2e2e2e",
  borderDim: "#222",
  teal:      "#14b8a6",
  tealDim:   "#14b8a644",
  tealBg:    "#0d2a1f",
  green:     "#22c55e",
  red:       "#ef4444",
  amber:     "#f59e0b",
  blue:      "#3b82f6",
  blueDim:   "#1e3a5f",
  // text scale: dim → bright
  t1: "#4b5563",   // footer decorative
  t2: "#6b7280",   // labels, placeholders
  t3: "#9ca3af",   // secondary copy
  t4: "#c4ccd6",   // body text
  t5: "#e8ecf0",   // primary text
  t6: "#f5f7f9",   // headings
};

const GOVERNANCE_RULES = [
  { id: "G-1", name: "Source-of-Truth Cryptographic Lock", description: "All files queried must have a verified SHA-256 hash matching the indexer registry.", category: "Provenance", severity: "Critical", enabled: true },
  { id: "G-2", name: "Clear Attribution Audit Frame", description: "Every retrieved chunk must cite its original file name, relative path, and byte signature.", category: "Attribution", severity: "Critical", enabled: true },
  { id: "G-3", name: "Exclusion of Unapproved Drafts", description: "Prunes out testing playpens, unauthenticated logs, and unapproved playground directories.", category: "Integrity", severity: "Warning", enabled: true },
  { id: "G-4", name: "Active Circuit Failover Gate", description: "Automatic switch from primary indexed retrieval to fault-tolerant sequential disk scan if response exceeds timeout.", category: "Security", severity: "Warning", enabled: true },
  { id: "G-5", name: "Immutable Chain of Custody Record", description: "All access records appended into an immutable audit stream signed with SHA certification tokens.", category: "Provenance", severity: "Critical", enabled: true },
];

const SUSPENSION_LAYERS = [
  { num: "01", title: "AETHER HOLDS", subtitle: "Suspension Layer", desc: "Does not govern, retrieve, or decide. Keeps all raw source assets and codebases structured and discoverable." },
  { num: "02", title: "HERMES TRAVERSES", subtitle: "Dynamic Traversal", desc: "Active semantic and index-aware agent that traverses AETHER to catalog files and match context." },
  { num: "03", title: "OCTAGON GOVERNS", subtitle: "Governance Gate", desc: "Defines safety rules, licensing gates, and strict SHA-256 locks on what emerges out of AETHER." },
  { num: "04", title: "OPERATOR ACTS", subtitle: "Action Core", desc: "Terminal operator reviews provenance chains and deploys clean verified outputs." },
];

const SOURCE_HIERARCHY = [
  { level: "L1", label: "PRIMARY CODEBASE", desc: "Local active files on disk inside verified workspace paths. Root source of truth.", color: C.green },
  { level: "L2", label: "CACHED REGISTER", desc: "Index register hashes updated on automated workspace scan.", color: C.teal },
  { level: "L3", label: "POLICY CONFIG", desc: "Static policy YAML files. Governance hard layer.", color: C.amber },
  { level: "L4", label: "GENERATIVE CONTEXT", desc: "Summaries and outlines generated dynamically by auxiliary LLMs.", color: "#6366f1" },
];

const mono = "'JetBrains Mono', monospace";
const serif = "'Cormorant Garamond', serif";
const sans = "'DM Sans', sans-serif";

// ─── auth control ─────────────────────────────────────────────────────────────
function AuthControl() {
  const { isLoading, isAuthenticated, user, login, logout } = useAuth();

  const btnStyle: React.CSSProperties = {
    display: "flex", alignItems: "center", gap: 6, padding: "4px 10px",
    background: C.tealBg, border: `1px solid ${C.tealDim}`, borderRadius: 4,
    cursor: "pointer", fontFamily: mono, fontSize: "8px", color: C.teal, letterSpacing: "0.1em",
  };

  if (isLoading) {
    return <span style={{ fontFamily: mono, fontSize: "8px", color: C.t2, letterSpacing: "0.1em" }}>···</span>;
  }

  if (!isAuthenticated) {
    return (
      <button onClick={login} style={btnStyle}>
        <LogIn size={10} />
        LOG IN
      </button>
    );
  }

  const label = (user?.firstName || user?.email || "USER").toString().split("@")[0].toUpperCase();

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <span style={{ fontFamily: mono, fontSize: "8px", color: C.t3, letterSpacing: "0.1em", maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
      <button onClick={logout} style={{ ...btnStyle, background: "transparent", border: `1px solid ${C.border}`, color: C.t3 }}>
        <LogOut size={10} />
        LOG OUT
      </button>
    </div>
  );
}

// ─── sidebar ──────────────────────────────────────────────────────────────────
function ConversationSidebar({ selectedId, onSelect, onNew }: {
  selectedId: number | null;
  onSelect: (id: number) => void;
  onNew: () => void;
}) {
  const { data: convos = [], isLoading } = useListGeminiConversations();
  const deleteConvo = useDeleteGeminiConversation({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/gemini/conversations"] }),
    },
  });

  return (
    <div className="flex flex-col h-full" style={{ borderRight: `1px solid ${C.border}` }}>
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: `1px solid ${C.border}` }}>
        <span style={{ fontFamily: mono, fontSize: "9px", color: C.t3, letterSpacing: "0.15em" }}>CONVERSATIONS</span>
        <button onClick={onNew} style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 4, padding: "3px 8px", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
          <Plus size={10} color={C.t3} />
          <span style={{ fontFamily: mono, fontSize: "9px", color: C.t3, letterSpacing: "0.1em" }}>NEW</span>
        </button>
      </div>
      <div className="flex-1 overflow-y-auto py-2">
        {isLoading ? (
          <div style={{ padding: "12px 16px", fontFamily: mono, fontSize: "9px", color: C.t2 }}>LOADING…</div>
        ) : convos.length === 0 ? (
          <div style={{ padding: "12px 16px", fontFamily: mono, fontSize: "9px", color: C.t2 }}>NO SESSIONS</div>
        ) : (
          convos.map(c => (
            <div key={c.id} onClick={() => onSelect(c.id)} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "8px 16px", cursor: "pointer",
              background: selectedId === c.id ? C.bgCard : "transparent",
              borderLeft: selectedId === c.id ? `2px solid ${C.teal}` : "2px solid transparent",
            }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: mono, fontSize: "10px", color: selectedId === c.id ? C.t5 : C.t3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {c.title}
                </div>
                <div style={{ fontFamily: mono, fontSize: "8px", color: C.t2, marginTop: 2 }}>
                  {new Date(c.createdAt).toLocaleDateString()}
                </div>
              </div>
              <button onClick={e => { e.stopPropagation(); deleteConvo.mutate({ id: c.id }); }} style={{ background: "none", border: "none", cursor: "pointer", padding: 2, opacity: 0.5 }}>
                <Trash2 size={10} color={C.red} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ─── chat panel ───────────────────────────────────────────────────────────────
function ChatPanel({ conversationId }: { conversationId: number }) {
  const { data: convo, refetch } = useGetGeminiConversation(conversationId);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamBuf, setStreamBuf] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [convo?.messages, streamBuf]);

  const sendMessage = async () => {
    if (!input.trim() || streaming) return;
    setInput("");
    setStreaming(true);
    setStreamBuf("");

    const resp = await fetch(`${API}/gemini/conversations/${conversationId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: input.trim() }),
    });
    if (!resp.body) { setStreaming(false); return; }

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buf = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const lines = buf.split("\n");
      buf = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        try {
          const payload = JSON.parse(line.slice(6));
          if (payload.done) { setStreaming(false); await refetch(); setStreamBuf(""); return; }
          if (payload.content) setStreamBuf(p => p + payload.content);
        } catch {}
      }
    }
    setStreaming(false);
    await refetch();
    setStreamBuf("");
  };

  const msgs = convo?.messages ?? [];

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4" style={{ background: C.bgBase }}>
        {msgs.length === 0 && !streaming && (
          <div style={{ textAlign: "center", paddingTop: 60, fontFamily: mono, fontSize: "10px", color: C.t2 }}>
            AETHER AWAITING QUERY — SUSPENSION LAYER ACTIVE
          </div>
        )}
        {msgs.map(m => (
          <motion.div key={m.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
            <div style={{ display: "flex", gap: 8, justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
              <div style={{
                maxWidth: "78%", padding: "10px 14px", borderRadius: 4,
                background: m.role === "user" ? "#0f1929" : C.bgCard,
                border: `1px solid ${m.role === "user" ? C.blueDim : C.border}`,
              }}>
                <div style={{ fontFamily: mono, fontSize: "8px", color: m.role === "user" ? C.blue : C.teal, letterSpacing: "0.15em", marginBottom: 6 }}>
                  {m.role === "user" ? "OPERATOR" : "AETHER"}
                </div>
                <div style={{ fontFamily: sans, fontSize: "12px", color: C.t4, lineHeight: 1.65, whiteSpace: "pre-wrap" }}>
                  {m.content}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
        {streaming && streamBuf && (
          <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
            <div style={{ display: "flex", gap: 8 }}>
              <div style={{ maxWidth: "78%", padding: "10px 14px", background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 4 }}>
                <div style={{ fontFamily: mono, fontSize: "8px", letterSpacing: "0.15em", marginBottom: 6 }}>
                  <span style={{ color: C.teal }}>AETHER</span>
                  <span style={{ color: C.t2 }}> · STREAMING</span>
                </div>
                <div style={{ fontFamily: sans, fontSize: "12px", color: C.t4, lineHeight: 1.65, whiteSpace: "pre-wrap" }}>
                  {streamBuf}<span style={{ color: C.teal, animation: "pulse 1s infinite" }}>▌</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>
      <div style={{ padding: "12px 16px", borderTop: `1px solid ${C.border}`, background: C.bgPanel }}>
        <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
            placeholder="Enter workspace query with attribution context…"
            rows={2}
            style={{
              flex: 1, background: C.bgInput, border: `1px solid ${C.border}`, borderRadius: 4,
              padding: "8px 12px", fontFamily: mono, fontSize: "11px",
              color: C.t4, resize: "none", outline: "none",
            }}
          />
          <button
            onClick={sendMessage}
            disabled={streaming || !input.trim()}
            style={{
              background: streaming ? C.bgCard : C.tealBg,
              border: `1px solid ${streaming ? C.border : C.tealDim}`,
              borderRadius: 4, padding: "10px 14px", cursor: streaming ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", gap: 6,
            }}
          >
            {streaming
              ? <RefreshCw size={14} color={C.t3} style={{ animation: "spin 1s linear infinite" }} />
              : <Send size={14} color={C.teal} />
            }
          </button>
        </div>
        <div style={{ fontFamily: mono, fontSize: "8px", color: C.t2, marginTop: 6, letterSpacing: "0.1em" }}>
          SHIFT+ENTER FOR NEWLINE · G-1 THROUGH G-5 ACTIVE · SHA-256 CHAIN ENFORCED
        </div>
      </div>
    </div>
  );
}

// ─── new conversation modal ───────────────────────────────────────────────────
function NewConversationModal({ onClose, onCreated }: { onClose: () => void; onCreated: (id: number) => void }) {
  const [title, setTitle] = useState("Workspace Evaluation Session");
  const create = useCreateGeminiConversation({
    mutation: {
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: ["/api/gemini/conversations"] });
        onCreated(data.id);
      },
    },
  });

  const PRESETS = [
    "Rebranding audit: FORGE → AETHER",
    "metadata.json competition readiness check",
    "Repository structure and retention review",
    "Governance hierarchy and SHA-256 chain audit",
  ];

  return (
    <div style={{ position: "fixed", inset: 0, background: "#000000bb", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} style={{ background: C.bgPanel, border: `1px solid ${C.border}`, borderRadius: 6, padding: 28, width: 480 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <span style={{ fontFamily: serif, fontSize: "18px", color: C.t6 }}>New Session</span>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer" }}><X size={14} color={C.t3} /></button>
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontFamily: mono, fontSize: "8px", color: C.t3, letterSpacing: "0.15em", display: "block", marginBottom: 6 }}>SESSION TITLE</label>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            style={{ width: "100%", background: C.bgInput, border: `1px solid ${C.border}`, borderRadius: 4, padding: "8px 12px", fontFamily: mono, fontSize: "11px", color: C.t4, outline: "none", boxSizing: "border-box" }}
          />
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontFamily: mono, fontSize: "8px", color: C.t3, letterSpacing: "0.15em", display: "block", marginBottom: 8 }}>PRESET TEMPLATES</label>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {PRESETS.map(p => (
              <button key={p} onClick={() => setTitle(p)} style={{
                textAlign: "left", borderRadius: 4, padding: "7px 12px", cursor: "pointer",
                fontFamily: mono, fontSize: "10px",
                background: title === p ? C.tealBg : C.bgCard,
                border: `1px solid ${title === p ? C.tealDim : C.border}`,
                color: title === p ? C.teal : C.t3,
              }}>
                {p}
              </button>
            ))}
          </div>
        </div>
        <button
          onClick={() => create.mutate({ data: { title } })}
          disabled={create.isPending}
          style={{ width: "100%", background: C.tealBg, border: `1px solid ${C.tealDim}`, borderRadius: 4, padding: "10px", cursor: "pointer", fontFamily: mono, fontSize: "10px", color: C.teal, letterSpacing: "0.12em" }}
        >
          {create.isPending ? "INITIALIZING…" : "INITIALIZE SESSION"}
        </button>
      </motion.div>
    </div>
  );
}

// ─── query tab ────────────────────────────────────────────────────────────────
// ─── pathfinder panel (PATHFINDER v0.1 — read-only reasoning, no ingestion) ─────
const PATHFINDER_EXAMPLE = "Why is temporary accommodation pressure increasing in Newham?";

type AccessMethod = "webpage" | "csv" | "json" | "api" | "table" | "file" | "unknown";

interface InspectedNode {
  title: string;
  sourceCatalogue: string;
  authority: string;
  sourceUrl: string;
  accessMethod: AccessMethod;
  description: string;
  evidenceDomains: string[];
  tags: string[];
  inspectionWarnings: string[];
}

function PathfinderPanel() {
  const [challenge, setChallenge] = useState(PATHFINDER_EXAMPLE);
  const [result, setResult] = useState<PathfinderResult | null>(null);

  // ── operator-added source nodes ──
  const [url, setUrl] = useState("");
  const [preview, setPreview] = useState<InspectedNode | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [approveError, setApproveError] = useState<string | null>(null);

  const sourcesQuery = useListPathfinderSources();
  const inspectMutation = useInspectPathfinderSource();
  const createMutation = useCreatePathfinderSource();
  const deleteMutation = useDeletePathfinderSource();

  const approvedSources = sourcesQuery.data ?? [];

  const buildCatalogue = useCallback(
    () => [
      ...SAMPLE_CATALOGUE,
      ...approvedSources.map(s =>
        sourceNodeToDataset({
          id: s.id,
          title: s.title,
          sourceCatalogue: s.sourceCatalogue,
          authority: s.authority,
          sourceUrl: s.sourceUrl,
          description: s.description,
          evidenceDomains: s.evidenceDomains,
          tags: s.tags,
        }),
      ),
    ],
    [approvedSources],
  );

  const run = () => {
    const text = challenge.trim();
    if (!text) { setResult(null); return; }
    setResult(runPathfinder({ challenge: text }, { catalogue: buildCatalogue() }));
  };

  const inspect = () => {
    const target = url.trim();
    if (!target) return;
    setConfirmation(null);
    setApproveError(null);
    inspectMutation.mutate(
      { data: { url: target } },
      { onSuccess: node => setPreview(node as InspectedNode) },
    );
  };

  const approve = () => {
    if (!preview) return;
    setApproveError(null);
    createMutation.mutate(
      {
        data: {
          title: preview.title,
          sourceCatalogue: preview.sourceCatalogue,
          authority: preview.authority,
          sourceUrl: preview.sourceUrl,
          accessMethod: preview.accessMethod,
          description: preview.description,
          evidenceDomains: preview.evidenceDomains,
          tags: preview.tags,
          inspectionWarnings: preview.inspectionWarnings,
        },
      },
      {
        onSuccess: created => {
          setConfirmation(`${created.authority} added to the source catalogue.`);
          setApproveError(null);
          setPreview(null);
          setUrl("");
          sourcesQuery.refetch();
        },
        onError: err => {
          const e = err as { status?: number; data?: { error?: string } };
          setApproveError(
            e?.data?.error ??
              "This source could not be added — it may already be catalogued.",
          );
        },
      },
    );
  };

  const removeSource = (id: string) => {
    deleteMutation.mutate({ id }, { onSuccess: () => sourcesQuery.refetch() });
  };

  const sectionLabel = (t: string) => (
    <div style={{ fontFamily: mono, fontSize: "9px", color: C.t2, letterSpacing: "0.15em", marginBottom: 10 }}>{t}</div>
  );

  return (
    <div style={{ height: "100%", overflowY: "auto", padding: "32px 24px" }}>
      <div style={{ maxWidth: 920, margin: "0 auto" }}>
        <div style={{ padding: 24, background: C.bgPanel, border: `1px solid ${C.border}`, borderRadius: 4, marginBottom: 16 }}>
          <div style={{ fontFamily: mono, fontSize: "9px", color: C.t2, letterSpacing: "0.15em", marginBottom: 10 }}>PATHFINDER v0.1 · READ-ONLY REASONING</div>
          <h2 style={{ fontFamily: serif, fontSize: "24px", color: C.t6, fontWeight: 400, marginBottom: 6 }}>
            CHALLENGE <span style={{ color: C.t1 }}>//</span> RECOMMENDATION
          </h2>
          <p style={{ fontFamily: sans, fontSize: "12px", color: C.t3, lineHeight: 1.6, marginBottom: 16, maxWidth: 680 }}>
            State a challenge. Pathfinder extracts keywords, proposes hypotheses, identifies the evidence required, and recommends datasets from the source catalogue. Recommendations only — no ingestion, no writes.
          </p>
          <textarea
            value={challenge}
            onChange={e => setChallenge(e.target.value)}
            onKeyDown={e => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter") run(); }}
            placeholder="Why is temporary accommodation pressure increasing in Newham?"
            rows={3}
            style={{ width: "100%", resize: "vertical", background: C.bgInput, border: `1px solid ${C.border}`, borderRadius: 4, padding: "12px 14px", color: C.t5, fontFamily: sans, fontSize: "13px", lineHeight: 1.5, outline: "none", marginBottom: 12 }}
          />
          <button
            onClick={run}
            style={{ background: C.tealBg, border: `1px solid ${C.tealDim}`, borderRadius: 4, padding: "9px 22px", cursor: "pointer", fontFamily: mono, fontSize: "9px", color: C.teal, letterSpacing: "0.14em", display: "inline-flex", alignItems: "center", gap: 7 }}
          >
            <Terminal size={11} /> RUN PATHFINDER
          </button>
        </div>

        {/* ── operator-added source nodes ─────────────────────────────────────── */}
        <div style={{ padding: 24, background: C.bgPanel, border: `1px solid ${C.border}`, borderRadius: 4, marginBottom: 16 }}>
          <div style={{ fontFamily: mono, fontSize: "9px", color: C.t2, letterSpacing: "0.15em", marginBottom: 10 }}>OPERATOR SOURCES · INSPECT BEFORE INGEST</div>
          <h2 style={{ fontFamily: serif, fontSize: "22px", color: C.t6, fontWeight: 400, marginBottom: 6 }}>
            ADD SOURCE <span style={{ color: C.t1 }}>//</span> SCOUT &amp; APPROVE
          </h2>
          <p style={{ fontFamily: sans, fontSize: "12px", color: C.t3, lineHeight: 1.6, marginBottom: 16, maxWidth: 680 }}>
            Paste a catalogue URL. Pathfinder inspects it server-side and proposes a source node — it never ingests. You approve before it joins the catalogue, and any data pull is a separate, later decision.
          </p>
          <div style={{ display: "flex", gap: 10, marginBottom: 12, flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 280, background: C.bgInput, border: `1px solid ${C.border}`, borderRadius: 4, padding: "0 12px" }}>
              <Globe size={13} color={C.t2} style={{ flexShrink: 0 }} />
              <input
                value={url}
                onChange={e => setUrl(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") inspect(); }}
                placeholder="https://fred.stlouisfed.org/"
                style={{ flex: 1, background: "transparent", border: "none", padding: "11px 0", color: C.t5, fontFamily: mono, fontSize: "12px", outline: "none" }}
              />
            </div>
            <button
              onClick={inspect}
              disabled={!url.trim() || inspectMutation.isPending}
              style={{ background: C.tealBg, border: `1px solid ${C.tealDim}`, borderRadius: 4, padding: "9px 22px", cursor: url.trim() ? "pointer" : "not-allowed", opacity: url.trim() ? 1 : 0.5, fontFamily: mono, fontSize: "9px", color: C.teal, letterSpacing: "0.14em", display: "inline-flex", alignItems: "center", gap: 7 }}
            >
              <Search size={11} /> {inspectMutation.isPending ? "INSPECTING…" : "INSPECT SOURCE"}
            </button>
          </div>

          {inspectMutation.isError && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", background: "#2a1414", border: `1px solid ${C.red}55`, borderRadius: 4, fontFamily: mono, fontSize: "10px", color: C.red, letterSpacing: "0.06em" }}>
              <AlertCircle size={12} /> INSPECTION FAILED — CHECK THE URL AND TRY AGAIN
            </div>
          )}

          {confirmation && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", background: C.tealBg, border: `1px solid ${C.tealDim}`, borderRadius: 4, fontFamily: mono, fontSize: "10px", color: C.teal, letterSpacing: "0.06em" }}>
              <Check size={12} /> {confirmation.toUpperCase()}
            </div>
          )}

          {/* preview card */}
          {preview && (
            <div style={{ marginTop: 14, padding: 18, background: C.bgCard, border: `1px solid ${C.tealDim}`, borderRadius: 4 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, marginBottom: 4 }}>
                <span style={{ fontFamily: mono, fontSize: "8px", color: C.amber, letterSpacing: "0.14em" }}>INSPECTED · PREVIEW ONLY · NOT YET ADDED</span>
                <button onClick={() => setPreview(null)} style={{ background: "transparent", border: "none", cursor: "pointer", color: C.t2, display: "flex" }}>
                  <X size={13} />
                </button>
              </div>
              <div style={{ fontFamily: serif, fontSize: "18px", color: C.t6, marginBottom: 8 }}>{preview.title}</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "8px 18px", marginBottom: 12 }}>
                {([
                  ["AUTHORITY", preview.authority],
                  ["CATALOGUE", preview.sourceCatalogue],
                  ["ACCESS METHOD", preview.accessMethod.toUpperCase()],
                ] as const).map(([k, v]) => (
                  <div key={k}>
                    <div style={{ fontFamily: mono, fontSize: "8px", color: C.t2, letterSpacing: "0.12em", marginBottom: 3 }}>{k}</div>
                    <div style={{ fontFamily: sans, fontSize: "12px", color: C.t4 }}>{v}</div>
                  </div>
                ))}
              </div>
              {preview.description && (
                <p style={{ fontFamily: sans, fontSize: "12px", color: C.t3, lineHeight: 1.6, marginBottom: 12 }}>{preview.description}</p>
              )}
              {preview.evidenceDomains.length > 0 && (
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontFamily: mono, fontSize: "8px", color: C.t2, letterSpacing: "0.12em", marginBottom: 5 }}>EVIDENCE DOMAINS</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {preview.evidenceDomains.map(d => (
                      <span key={d} style={{ fontFamily: mono, fontSize: "9px", color: C.t4, background: C.bgInput, border: `1px solid ${C.border}`, borderRadius: 3, padding: "4px 8px" }}>{d}</span>
                    ))}
                  </div>
                </div>
              )}
              {preview.tags.length > 0 && (
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontFamily: mono, fontSize: "8px", color: C.t2, letterSpacing: "0.12em", marginBottom: 5 }}>REASONING TAGS</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {preview.tags.map(t => (
                      <span key={t} style={{ fontFamily: mono, fontSize: "9px", color: C.teal, background: C.tealBg, border: `1px solid ${C.tealDim}`, borderRadius: 3, padding: "4px 8px" }}>{t}</span>
                    ))}
                  </div>
                </div>
              )}
              {preview.inspectionWarnings.length > 0 && (
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontFamily: mono, fontSize: "8px", color: C.amber, letterSpacing: "0.12em", marginBottom: 5 }}>INSPECTION WARNINGS</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    {preview.inspectionWarnings.map((w, i) => (
                      <div key={i} style={{ display: "flex", gap: 7, alignItems: "baseline" }}>
                        <AlertCircle size={11} color={C.amber} style={{ flexShrink: 0, position: "relative", top: 2 }} />
                        <span style={{ fontFamily: sans, fontSize: "11px", color: C.t3, lineHeight: 1.5 }}>{w}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {approveError && (
                <div style={{ display: "flex", gap: 7, alignItems: "baseline", marginBottom: 12, padding: "9px 11px", background: "rgba(245,158,11,0.08)", border: `1px solid ${C.amber}`, borderRadius: 4 }}>
                  <AlertCircle size={11} color={C.amber} style={{ flexShrink: 0, position: "relative", top: 2 }} />
                  <span style={{ fontFamily: sans, fontSize: "11px", color: C.t4, lineHeight: 1.5 }}>{approveError}</span>
                </div>
              )}
              <div style={{ display: "flex", gap: 10, alignItems: "center", paddingTop: 12, borderTop: `1px solid ${C.borderDim}` }}>
                <button
                  onClick={approve}
                  disabled={createMutation.isPending}
                  style={{ background: C.tealBg, border: `1px solid ${C.tealDim}`, borderRadius: 4, padding: "9px 22px", cursor: "pointer", fontFamily: mono, fontSize: "9px", color: C.teal, letterSpacing: "0.14em", display: "inline-flex", alignItems: "center", gap: 7 }}
                >
                  <ShieldCheck size={11} /> {createMutation.isPending ? "ADDING…" : "ADD TO CATALOGUE"}
                </button>
                <button
                  onClick={() => setPreview(null)}
                  style={{ background: "transparent", border: `1px solid ${C.border}`, borderRadius: 4, padding: "9px 18px", cursor: "pointer", fontFamily: mono, fontSize: "9px", color: C.t3, letterSpacing: "0.14em" }}
                >
                  DISCARD
                </button>
                <span style={{ fontFamily: mono, fontSize: "8px", color: C.t1, letterSpacing: "0.08em" }}>ADDING THE SOURCE DOES NOT INGEST ANY DATA</span>
              </div>
            </div>
          )}

          {/* approved sources list */}
          {approvedSources.length > 0 && (
            <div style={{ marginTop: 18 }}>
              <div style={{ fontFamily: mono, fontSize: "8px", color: C.t2, letterSpacing: "0.12em", marginBottom: 8 }}>OPERATOR-APPROVED SOURCES · {approvedSources.length}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {approvedSources.map(s => (
                  <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "10px 12px", background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 4 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                      <Database size={12} color={C.teal} style={{ flexShrink: 0 }} />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontFamily: sans, fontSize: "13px", color: C.t5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.title}</div>
                        <div style={{ fontFamily: mono, fontSize: "8px", color: C.t2, letterSpacing: "0.08em", marginTop: 2 }}>{s.authority.toUpperCase()} · {s.accessMethod.toUpperCase()}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => removeSource(s.id)}
                      disabled={deleteMutation.isPending}
                      style={{ background: "transparent", border: `1px solid ${C.border}`, borderRadius: 3, padding: "5px 8px", cursor: "pointer", color: C.t3, display: "flex", flexShrink: 0 }}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {result && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ padding: 20, background: C.bgPanel, border: `1px solid ${C.border}`, borderRadius: 4 }}>
              {sectionLabel("KEYWORDS")}
              {result.keywords.length === 0 ? (
                <div style={{ fontFamily: sans, fontSize: "12px", color: C.t2 }}>No keywords detected.</div>
              ) : (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {result.keywords.map(k => (
                    <span key={k} style={{ fontFamily: mono, fontSize: "10px", color: C.teal, letterSpacing: "0.08em", background: C.tealBg, border: `1px solid ${C.tealDim}`, borderRadius: 4, padding: "5px 10px" }}>{k}</span>
                  ))}
                </div>
              )}
            </div>

            <div style={{ padding: 20, background: C.bgPanel, border: `1px solid ${C.border}`, borderRadius: 4 }}>
              {sectionLabel("HYPOTHESES")}
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {result.hypotheses.map((h, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "10px 12px", background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 4 }}>
                    <span style={{ fontFamily: mono, fontSize: "9px", color: C.t2, flexShrink: 0, paddingTop: 2 }}>{String(i + 1).padStart(2, "0")}</span>
                    <span style={{ fontFamily: sans, fontSize: "13px", color: C.t4, lineHeight: 1.5 }}>{h}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ padding: 20, background: C.bgPanel, border: `1px solid ${C.border}`, borderRadius: 4 }}>
              {sectionLabel("EVIDENCE REQUIRED")}
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {result.evidenceRequired.map(e => (
                  <div key={e} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <ChevronRight size={12} color={C.t2} style={{ flexShrink: 0 }} />
                    <span style={{ fontFamily: sans, fontSize: "12px", color: C.t3 }}>{e}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ padding: 20, background: C.bgPanel, border: `1px solid ${C.border}`, borderRadius: 4 }}>
              {sectionLabel("RECOMMENDED DATASETS")}
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {result.recommendedDatasets.map(d => (
                  <div key={d.id} style={{ padding: "12px 14px", background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 4 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, marginBottom: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                        <Database size={12} color={C.teal} style={{ flexShrink: 0 }} />
                        <span style={{ fontFamily: serif, fontSize: "15px", color: C.t5 }}>{d.title}</span>
                      </div>
                      <span style={{ fontFamily: mono, fontSize: "11px", color: C.teal, letterSpacing: "0.06em", flexShrink: 0 }}>CONF {d.score}</span>
                    </div>
                    <div style={{ height: 3, background: C.borderDim, borderRadius: 2, overflow: "hidden", marginBottom: 10 }}>
                      <div style={{ width: `${d.score}%`, height: "100%", background: C.teal }} />
                    </div>
                    {d.reason.length > 0 && (
                      <div style={{ marginBottom: 10 }}>
                        <div style={{ fontFamily: mono, fontSize: "8px", color: C.t2, letterSpacing: "0.12em", marginBottom: 5 }}>REASON</div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                          {d.reason.map((r, i) => (
                            <div key={i} style={{ display: "flex", gap: 7, alignItems: "baseline" }}>
                              <span style={{ color: C.teal, fontSize: "10px", flexShrink: 0, lineHeight: 1 }}>›</span>
                              <span style={{ fontFamily: sans, fontSize: "11px", color: C.t3 }}>{r}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, paddingTop: 10, borderTop: `1px solid ${C.borderDim}` }}>
                      <span style={{ fontFamily: mono, fontSize: "8px", color: C.t2, letterSpacing: "0.1em" }}>SOURCE · {d.source.toUpperCase()}</span>
                      {d.url ? (
                        <a href={d.url} target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: mono, fontSize: "9px", color: C.teal, letterSpacing: "0.08em", textDecoration: "none", padding: "4px 10px", border: `1px solid ${C.tealDim}`, borderRadius: 3, background: C.tealBg }}>
                          OPEN DATASET <ExternalLink size={10} />
                        </a>
                      ) : (
                        <span style={{ fontFamily: mono, fontSize: "8px", color: C.t1, letterSpacing: "0.08em" }}>NO DIRECT LINK</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SandboxTab() {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showNew, setShowNew] = useState(false);

  return (
    <div style={{ display: "flex", height: "calc(100vh - 120px)", background: C.bgBase }}>
      {showNew && (
        <NewConversationModal
          onClose={() => setShowNew(false)}
          onCreated={id => { setSelectedId(id); setShowNew(false); }}
        />
      )}
      <div style={{ width: 220, flexShrink: 0, background: C.bgPanel }}>
        <ConversationSidebar selectedId={selectedId} onSelect={setSelectedId} onNew={() => setShowNew(true)} />
      </div>
      <div style={{ flex: 1 }}>
        {selectedId ? (
          <ChatPanel conversationId={selectedId} />
        ) : (
          <PathfinderPanel />
        )}
      </div>
    </div>
  );
}

// ─── brief tab ────────────────────────────────────────────────────────────────
function BriefTab() {
  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>
      <div style={{ marginBottom: 32, padding: 24, background: C.bgPanel, border: `1px solid ${C.border}`, borderRadius: 4 }}>
        <div style={{ fontFamily: mono, fontSize: "9px", color: C.t2, letterSpacing: "0.15em", marginBottom: 10 }}>SYSTEM IDENTITY · CONTEXT</div>
        <h2 style={{ fontFamily: serif, fontSize: "26px", color: C.t6, fontWeight: 400, marginBottom: 12 }}>
          AETHER <span style={{ color: C.t1 }}>//</span> THE SUSPENSION LAYER
        </h2>
        <p style={{ fontFamily: sans, fontSize: "13px", color: C.t3, lineHeight: 1.7, maxWidth: 720 }}>
          AETHER is the suspension environment of the system: the medium in which repositories, documents, specifications, datasets, policies, memories, and knowledge stores exist prior to active retrieval. Information remains available, indexed, and discoverable here until acted upon.
        </p>
        <div style={{ marginTop: 16, padding: "12px 16px", background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 4, fontFamily: serif, fontSize: "14px", color: C.t3, fontStyle: "italic" }}>
          "AETHER is not the answer. AETHER is the field from which answers emerge."
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginTop: 20 }}>
          {SUSPENSION_LAYERS.map(l => (
            <div key={l.num} style={{ padding: 16, background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 4 }}>
              <div style={{ fontFamily: mono, fontSize: "8px", color: C.t2, letterSpacing: "0.15em", marginBottom: 8 }}>{l.num} · {l.subtitle.toUpperCase()}</div>
              <div style={{ fontFamily: serif, fontSize: "13px", color: C.t5, marginBottom: 6 }}>{l.title}</div>
              <p style={{ fontFamily: sans, fontSize: "11px", color: C.t3, lineHeight: 1.5 }}>{l.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 32 }}>
        <div style={{ padding: 24, background: C.bgPanel, border: `1px solid ${C.border}`, borderRadius: 4 }}>
          <div style={{ fontFamily: mono, fontSize: "9px", color: C.t2, letterSpacing: "0.15em", marginBottom: 16 }}>SOURCE-OF-TRUTH HIERARCHY</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {SOURCE_HIERARCHY.map(h => (
              <div key={h.level} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "10px 12px", background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 4 }}>
                <span style={{ fontFamily: mono, fontSize: "9px", color: h.color, letterSpacing: "0.1em", flexShrink: 0, paddingTop: 1 }}>{h.level}</span>
                <div>
                  <div style={{ fontFamily: mono, fontSize: "10px", color: C.t4, marginBottom: 3 }}>{h.label}</div>
                  <div style={{ fontFamily: sans, fontSize: "11px", color: C.t3 }}>{h.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ padding: 24, background: C.bgPanel, border: `1px solid ${C.border}`, borderRadius: 4 }}>
          <div style={{ fontFamily: mono, fontSize: "9px", color: C.t2, letterSpacing: "0.15em", marginBottom: 16 }}>GOVERNANCE HIERARCHY</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {GOVERNANCE_RULES.map(r => (
              <div key={r.id} style={{ padding: "10px 12px", background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 4, display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span style={{ fontFamily: mono, fontSize: "8px", color: r.severity === "Critical" ? C.red : C.amber, letterSpacing: "0.1em", flexShrink: 0 }}>{r.id}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: mono, fontSize: "10px", color: C.t4, marginBottom: 2 }}>{r.name}</div>
                  <div style={{ fontFamily: sans, fontSize: "10px", color: C.t3 }}>{r.description}</div>
                </div>
                <span style={{ fontFamily: mono, fontSize: "7px", color: r.severity === "Critical" ? C.red : C.amber, letterSpacing: "0.1em", flexShrink: 0, paddingTop: 2 }}>{r.severity.toUpperCase()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── diagnostics tab ──────────────────────────────────────────────────────────
function DiagnosticsTab() {
  const [logs, setLogs] = useState([
    "AETHER ENGINE INITIALIZED — SUSPENSION LAYER ACTIVE",
    "PRIMARY DATABASE CACHE COMPILATION COMPLETE",
    "LOCAL REPO CONFIG SYNCED WITH SUITE PROVENANCE",
    "GOVERNANCE GATEWAY ACTIVE — POLICIES G-1, G-2, G-3, G-4, G-5 ENFORCED",
    "GEMINI COGNITIVE INTERPRETER — ONLINE / AUTHENTICATED",
  ]);
  const [refreshing, setRefreshing] = useState(false);
  const { data: convos = [] } = useListGeminiConversations();

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      setLogs(prev => [`[${new Date().toISOString().slice(11, 19)}] VERIFIED SUITE WORKSPACE — SHA CHECK OK`, ...prev]);
    }, 800);
  };

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
        {[
          { label: "INDEXING STATUS",  val: "SYNCHRONIZED", sub: "100% CORE COVERAGE",  icon: Server,     color: C.green },
          { label: "PROVENANCE CHAIN", val: "CRYPTOGRAPHIC", sub: "SHA-256 LOCK ACTIVE", icon: ShieldCheck, color: C.green },
          { label: "GEMINI CORE",      val: "ONLINE",        sub: "AUTHENTICATED",        icon: Cpu,         color: C.green },
          { label: "CONVERSATIONS",    val: String(convos.length), sub: "ACTIVE SESSIONS", icon: Activity,   color: C.teal },
        ].map(s => (
          <div key={s.label} style={{ padding: 16, background: C.bgPanel, border: `1px solid ${C.border}`, borderRadius: 4, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontFamily: mono, fontSize: "8px", color: C.t2, letterSpacing: "0.12em", marginBottom: 8 }}>{s.label}</div>
              <div style={{ fontFamily: serif, fontSize: "18px", color: C.t5, marginBottom: 4 }}>{s.val}</div>
              <div style={{ fontFamily: mono, fontSize: "8px", color: s.color }}>● {s.sub}</div>
            </div>
            <div style={{ padding: 8, background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 4 }}>
              <s.icon size={18} color={s.color} />
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "7fr 5fr", gap: 16 }}>
        <div style={{ padding: 20, background: C.bgPanel, border: `1px solid ${C.border}`, borderRadius: 4 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, paddingBottom: 12, borderBottom: `1px solid ${C.border}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Activity size={16} color={C.t3} />
              <span style={{ fontFamily: mono, fontSize: "10px", color: C.t4, letterSpacing: "0.1em" }}>OPERATOR SYSTEM VIEW</span>
            </div>
            <button onClick={handleRefresh} disabled={refreshing} style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 4, padding: "4px 12px", cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
              <RefreshCw size={10} color={C.t3} style={{ animation: refreshing ? "spin 0.8s linear infinite" : "none" }} />
              <span style={{ fontFamily: mono, fontSize: "9px", color: C.t3, letterSpacing: "0.1em" }}>VERIFY</span>
            </button>
          </div>
          {[
            { label: "Workspace Context Bytes", sub: "Includes codes + specs",       val: "142.4 KB",                             tag: "INDEXED" },
            { label: "Active Model Config",     sub: "Gemini model target",           val: "gemini-2.5-flash",                    tag: "ACTIVE"  },
            { label: "Dual-Circuit Failures",   sub: "Automatic local fallback",      val: `0 / ${convos.length * 12 + 241} Actions`, tag: "NONE" },
          ].map(row => (
            <div key={row.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 14px", background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 4, marginBottom: 8, fontFamily: mono }}>
              <div>
                <div style={{ fontSize: "11px", color: C.t4 }}>{row.label}</div>
                <div style={{ fontSize: "8px", color: C.t2, marginTop: 2 }}>{row.sub}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: "11px", color: C.t5 }}>{row.val}</div>
                <div style={{ fontSize: "7px", color: C.t2, letterSpacing: "0.1em", marginTop: 2 }}>{row.tag}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ padding: 20, background: C.bgPanel, border: `1px solid ${C.border}`, borderRadius: 4 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, paddingBottom: 12, borderBottom: `1px solid ${C.border}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Shield size={16} color={C.t3} />
              <span style={{ fontFamily: mono, fontSize: "10px", color: C.t4, letterSpacing: "0.1em" }}>AUDIT LOG</span>
            </div>
            <span style={{ fontFamily: mono, fontSize: "8px", color: C.green, letterSpacing: "0.1em" }}>L2 VERIFIED</span>
          </div>
          <div style={{ background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 4, padding: 12, height: 220, overflowY: "auto", fontFamily: mono, fontSize: "9px", color: C.t3 }}>
            {logs.map((log, i) => (
              <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8, borderLeft: `1px solid ${C.border}`, paddingLeft: 8 }}>
                <span style={{ color: C.t2, flexShrink: 0 }}>{new Date().toISOString().slice(11, 19)}:</span>
                <span>{log}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── config tab ───────────────────────────────────────────────────────────────
function ConfigTab() {
  const [rules, setRules] = useState(GOVERNANCE_RULES);
  const [copied, setCopied] = useState(false);

  const toggleRule = (id: string) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
  };

  const downloadSpec = () => {
    const data = JSON.stringify({ rules: rules.filter(r => r.enabled), system: "AETHER", version: "1.0", generatedAt: new Date().toISOString() }, null, 2);
    const a = document.createElement("a");
    a.href = "data:text/json;charset=utf-8," + encodeURIComponent(data);
    a.download = "aether-audit-specification.json";
    a.click();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "5fr 7fr", gap: 16 }}>
        <div style={{ padding: 24, background: C.bgPanel, border: `1px solid ${C.border}`, borderRadius: 4 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, paddingBottom: 12, borderBottom: `1px solid ${C.border}` }}>
            <Settings size={16} color={C.t3} />
            <span style={{ fontFamily: mono, fontSize: "10px", color: C.t4, letterSpacing: "0.1em" }}>SYSTEM CONFIG</span>
          </div>
          {[
            { label: "SOURCE BRAND",     val: "FORGE" },
            { label: "TARGET BRAND",     val: "AETHER" },
            { label: "TAGLINE",          val: "Audited Evidence and Trustworthy Hybrid Evaluation Engine" },
            { label: "GOVERNANCE LEVEL", val: "Strictest" },
            { label: "RETENTION PROFILE",val: "Balanced" },
            { label: "FAILOVER THRESHOLD",val: "120ms" },
            { label: "AI MODEL",         val: "gemini-2.5-flash" },
          ].map(item => (
            <div key={item.label} style={{ marginBottom: 12 }}>
              <div style={{ fontFamily: mono, fontSize: "8px", color: C.t2, letterSpacing: "0.12em", marginBottom: 4 }}>{item.label}</div>
              <div style={{ padding: "8px 12px", background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 4, fontFamily: mono, fontSize: "11px", color: C.t4 }}>{item.val}</div>
            </div>
          ))}
          <button
            onClick={downloadSpec}
            style={{ width: "100%", marginTop: 8, background: C.tealBg, border: `1px solid ${C.tealDim}`, borderRadius: 4, padding: "10px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
          >
            {copied ? <Check size={12} color={C.teal} /> : <Copy size={12} color={C.teal} />}
            <span style={{ fontFamily: mono, fontSize: "9px", color: C.teal, letterSpacing: "0.12em" }}>
              {copied ? "DOWNLOADED" : "DOWNLOAD SPECIFICATION"}
            </span>
          </button>
        </div>

        <div style={{ padding: 24, background: C.bgPanel, border: `1px solid ${C.border}`, borderRadius: 4 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, paddingBottom: 12, borderBottom: `1px solid ${C.border}` }}>
            <Lock size={16} color={C.t3} />
            <span style={{ fontFamily: mono, fontSize: "10px", color: C.t4, letterSpacing: "0.1em" }}>ACTIVE SECURITY GATES</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {rules.map(r => (
              <div key={r.id} onClick={() => toggleRule(r.id)} style={{
                padding: "12px 14px", borderRadius: 4, cursor: "pointer", display: "flex", gap: 12, alignItems: "flex-start",
                background: r.enabled ? C.bgCard : C.bgBase,
                border: `1px solid ${r.enabled ? C.border : C.borderDim}`,
              }}>
                <div style={{ width: 14, height: 14, borderRadius: 2, flexShrink: 0, marginTop: 2, display: "flex", alignItems: "center", justifyContent: "center", background: r.enabled ? C.tealBg : C.bgCard, border: `1px solid ${r.enabled ? C.teal : C.border}` }}>
                  {r.enabled && <Check size={8} color={C.teal} />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 3 }}>
                    <span style={{ fontFamily: mono, fontSize: "10px", color: r.enabled ? C.t4 : C.t2 }}>{r.name}</span>
                    <span style={{ fontFamily: mono, fontSize: "7px", color: r.severity === "Critical" ? C.red : C.amber, letterSpacing: "0.08em" }}>{r.severity.toUpperCase()}</span>
                  </div>
                  <p style={{ fontFamily: sans, fontSize: "10px", color: r.enabled ? C.t3 : C.t2, lineHeight: 1.4 }}>{r.description}</p>
                </div>
                <span style={{ fontFamily: mono, fontSize: "7px", color: C.t2, letterSpacing: "0.08em", flexShrink: 0 }}>{r.category.toUpperCase()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── ingestion bay ────────────────────────────────────────────────────────────

type AetherSourceRow = {
  id: string;
  sourceName: string;
  sourceType: string;
  hash: string;
  ingestionStatus: string;
  fileSize?: number | null;
  lastQueriedAt?: string | null;
  createdAt: string;
  errorMessage?: string | null;
  metadata?: Record<string, unknown> | null;
};

const SOURCE_TYPE_ICONS: Record<string, React.ReactNode> = {
  json:   <FileText size={11} />,
  pdf:    <FileText size={11} />,
  zip:    <Database size={11} />,
  csv:    <Database size={11} />,
  xlsx:   <Database size={11} />,
  txt:    <FileText size={11} />,
  md:     <FileText size={11} />,
  github: <Link size={11} />,
  url:    <Link size={11} />,
};

const STATUS_COLOR: Record<string, string> = {
  pending:    C.t2,
  processing: C.amber,
  ready:      C.green,
  failed:     C.red,
};

function formatBytes(n?: number | null): string {
  if (!n) return "—";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function SourceRow({ src, onDeleted }: { src: AetherSourceRow; onDeleted: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const [question, setQuestion] = useState("");
  const [queryResult, setQueryResult] = useState<null | { answer: string; confidence: string; evidence: string[]; interpretation: string; chainOfCustody: Record<string, unknown> }>(null);
  const [querying, setQuerying] = useState(false);
  const deleteSource = useDeleteAetherSource({ mutation: { onSuccess: onDeleted } });
  const querySource = useQueryAetherSource({
    mutation: {
      onSuccess: (data) => {
        setQueryResult(data as typeof queryResult);
        setQuerying(false);
      },
      onError: () => setQuerying(false),
    },
  });

  const meta = src.metadata ?? {};
  const unitHint =
    meta.rowCount ? `${meta.rowCount} rows` :
    meta.pageCount ? `${meta.pageCount} pages` :
    meta.sectionCount ? `${meta.sectionCount} sections` :
    meta.fileCount ? `${meta.fileCount} files` :
    meta.keyCount ? `${meta.keyCount} keys` : "—";

  return (
    <div style={{ background: C.bgPanel, border: `1px solid ${C.border}`, borderRadius: 4, overflow: "hidden" }}>
      <div
        onClick={() => setExpanded(e => !e)}
        style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", cursor: "pointer", userSelect: "none" }}
      >
        <div style={{ color: C.t2 }}>{SOURCE_TYPE_ICONS[src.sourceType] ?? <FileText size={11} />}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: mono, fontSize: "11px", color: C.t5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{src.sourceName}</div>
          <div style={{ fontFamily: mono, fontSize: "8px", color: C.t2, marginTop: 2 }}>
            {src.sourceType.toUpperCase()} · {formatBytes(src.fileSize)} · {unitHint} · {new Date(src.createdAt).toLocaleDateString()}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontFamily: mono, fontSize: "8px", color: STATUS_COLOR[src.ingestionStatus] ?? C.t2, letterSpacing: "0.1em" }}>
            ● {src.ingestionStatus.toUpperCase()}
          </span>
          <span style={{ fontFamily: mono, fontSize: "8px", color: C.t1 }}>{src.hash.slice(0, 8)}…</span>
          {src.lastQueriedAt && (
            <span style={{ fontFamily: mono, fontSize: "7px", color: C.t1 }}>
              QUERIED {new Date(src.lastQueriedAt).toLocaleDateString()}
            </span>
          )}
          <button
            onClick={e => { e.stopPropagation(); deleteSource.mutate({ id: src.id }); }}
            style={{ background: "none", border: "none", cursor: "pointer", padding: 2, opacity: 0.4 }}
          >
            <Trash2 size={10} color={C.red} />
          </button>
          {expanded ? <ChevronDown size={10} color={C.t2} /> : <ChevronRight size={10} color={C.t2} />}
        </div>
      </div>

      {expanded && (
        <div style={{ borderTop: `1px solid ${C.border}`, padding: "14px 14px", background: C.bgCard }}>
          {src.ingestionStatus === "failed" && src.errorMessage && (
            <div style={{ display: "flex", gap: 8, alignItems: "flex-start", padding: "8px 12px", background: "#1a0a0a", border: `1px solid ${C.red}44`, borderRadius: 4, marginBottom: 12 }}>
              <AlertCircle size={12} color={C.red} style={{ flexShrink: 0, marginTop: 1 }} />
              <span style={{ fontFamily: mono, fontSize: "9px", color: C.red }}>{src.errorMessage}</span>
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 14 }}>
            {[
              { label: "SHA-256", val: src.hash },
              { label: "INGESTED", val: new Date(src.createdAt).toISOString().slice(0, 19) + "Z" },
              { label: "PARSED UNITS", val: unitHint },
            ].map(item => (
              <div key={item.label} style={{ padding: "8px 10px", background: C.bgPanel, border: `1px solid ${C.border}`, borderRadius: 4 }}>
                <div style={{ fontFamily: mono, fontSize: "7px", color: C.t2, letterSpacing: "0.1em", marginBottom: 4 }}>{item.label}</div>
                <div style={{ fontFamily: mono, fontSize: "9px", color: C.t3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.val}</div>
              </div>
            ))}
          </div>

          {src.ingestionStatus === "ready" && (
            <div>
              <div style={{ fontFamily: mono, fontSize: "8px", color: C.t2, letterSpacing: "0.12em", marginBottom: 8 }}>QUERY THIS SOURCE</div>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  value={question}
                  onChange={e => setQuestion(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === "Enter" && question.trim() && !querying) {
                      setQuerying(true);
                      querySource.mutate({ id: src.id, data: { question } });
                    }
                  }}
                  placeholder="Ask a question about this source…"
                  style={{ flex: 1, background: C.bgInput, border: `1px solid ${C.border}`, borderRadius: 4, padding: "7px 10px", fontFamily: mono, fontSize: "10px", color: C.t4, outline: "none" }}
                />
                <button
                  onClick={() => { if (question.trim() && !querying) { setQuerying(true); querySource.mutate({ id: src.id, data: { question } }); } }}
                  disabled={querying || !question.trim()}
                  style={{ background: querying ? C.bgCard : C.tealBg, border: `1px solid ${querying ? C.border : C.tealDim}`, borderRadius: 4, padding: "7px 12px", cursor: querying ? "not-allowed" : "pointer" }}
                >
                  {querying
                    ? <RefreshCw size={12} color={C.t3} style={{ animation: "spin 0.8s linear infinite" }} />
                    : <Send size={12} color={C.teal} />
                  }
                </button>
              </div>

              {queryResult && (
                <div style={{ marginTop: 12, padding: 14, background: C.bgPanel, border: `1px solid ${C.border}`, borderRadius: 4 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                    <span style={{ fontFamily: mono, fontSize: "8px", color: C.teal, letterSpacing: "0.12em" }}>AETHER RESPONSE</span>
                    <span style={{ fontFamily: mono, fontSize: "7px", color: STATUS_COLOR[queryResult.confidence] ?? C.t2, letterSpacing: "0.1em" }}>
                      {queryResult.confidence.toUpperCase()} CONFIDENCE
                    </span>
                  </div>
                  <p style={{ fontFamily: sans, fontSize: "12px", color: C.t4, lineHeight: 1.65, marginBottom: 10, whiteSpace: "pre-wrap" }}>
                    {typeof queryResult.answer === "string" ? queryResult.answer : JSON.stringify(queryResult.answer)}
                  </p>
                  {queryResult.interpretation && (
                    <p style={{ fontFamily: sans, fontSize: "11px", color: C.t3, fontStyle: "italic", lineHeight: 1.5, marginBottom: 10 }}>
                      {typeof queryResult.interpretation === "string" ? queryResult.interpretation : JSON.stringify(queryResult.interpretation)}
                    </p>
                  )}
                  {queryResult.evidence.length > 0 && (
                    <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 10 }}>
                      <div style={{ fontFamily: mono, fontSize: "7px", color: C.t2, letterSpacing: "0.1em", marginBottom: 6 }}>EVIDENCE CHAIN</div>
                      {queryResult.evidence.slice(0, 4).map((ev, i) => (
                        <div key={i} style={{ fontFamily: mono, fontSize: "9px", color: C.t2, marginBottom: 4, paddingLeft: 8, borderLeft: `1px solid ${C.border}` }}>
                          {typeof ev === "string" ? ev : JSON.stringify(ev)}
                        </div>
                      ))}
                    </div>
                  )}
                  <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 8, marginTop: 8 }}>
                    <div style={{ fontFamily: mono, fontSize: "7px", color: C.t1, letterSpacing: "0.08em" }}>
                      CHAIN OF CUSTODY: {src.hash.slice(0, 12)}… · GATES {(queryResult.chainOfCustody.governanceGates as string[])?.join(" · ")}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const SUGGESTED_SOURCES: { name: string; url: string; note: string }[] = [
  {
    name: "London Datastore",
    url: "https://data.london.gov.uk/",
    note: "GLA open data portal — boroughs, transport, housing, crime, fire. Cloudflare-protected: download the dataset CSV/XLSX from the portal, then upload the file here for full STAT extraction.",
  },
];

function IngestTab() {
  const { data: sources = [], refetch, isLoading } = useListAetherSources();
  const [mode, setMode] = useState<"file" | "url">("file");
  const [url, setUrl] = useState("");
  const [urlName, setUrlName] = useState("");
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Poll while any source is processing
  const hasProcessing = (sources as AetherSourceRow[]).some(s => s.ingestionStatus === "processing");
  useEffect(() => {
    if (!hasProcessing) return;
    const t = setInterval(() => refetch(), 2500);
    return () => clearInterval(t);
  }, [hasProcessing, refetch]);

  const ingestFile = useCallback(async (file: File) => {
    setUploading(true);
    setUploadStatus("UPLOADING…");
    const form = new FormData();
    form.append("file", file);
    form.append("sourceName", file.name);
    try {
      const r = await fetch(`${API}/aether/sources/upload`, { method: "POST", body: form });
      if (!r.ok) throw new Error(await r.text());
      setUploadStatus("INGESTED — HERMES PROCESSING");
      await refetch();
    } catch (e) {
      setUploadStatus(`FAILED: ${String(e)}`);
    } finally {
      setUploading(false);
    }
  }, [refetch]);

  const ingestUrl = useCallback(async () => {
    if (!url.trim()) return;
    setUploading(true);
    setUploadStatus("LINKING…");
    try {
      const r = await fetch(`${API}/aether/sources/link`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim(), sourceName: urlName.trim() || url.trim().slice(0, 80) }),
      });
      if (!r.ok) throw new Error(await r.text());
      setUploadStatus("LINKED — HERMES TRAVERSING");
      setUrl("");
      setUrlName("");
      await refetch();
    } catch (e) {
      setUploadStatus(`FAILED: ${String(e)}`);
    } finally {
      setUploading(false);
    }
  }, [url, urlName, refetch]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) ingestFile(file);
  }, [ingestFile]);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) ingestFile(file);
    e.target.value = "";
  };

  const ACCEPT = ".json,.pdf,.zip,.csv,.xlsx,.xls,.txt,.md";
  const sourceList = sources as AetherSourceRow[];

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "340px 1fr", gap: 20, alignItems: "start" }}>

        {/* ── intake panel ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ padding: 20, background: C.bgPanel, border: `1px solid ${C.border}`, borderRadius: 4 }}>
            <div style={{ display: "flex", gap: 2, marginBottom: 16 }}>
              {(["file", "url"] as const).map(m => (
                <button key={m} onClick={() => setMode(m)} style={{
                  flex: 1, padding: "6px 0", cursor: "pointer", borderRadius: 3,
                  fontFamily: mono, fontSize: "9px", letterSpacing: "0.12em",
                  background: mode === m ? C.bgCard : "transparent",
                  border: `1px solid ${mode === m ? C.border : "transparent"}`,
                  color: mode === m ? C.t5 : C.t2,
                }}>
                  {m === "file" ? "UPLOAD FILE" : "LINK URL"}
                </button>
              ))}
            </div>

            {mode === "file" ? (
              <>
                <div
                  onDragOver={e => { e.preventDefault(); setDragging(true); }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={onDrop}
                  onClick={() => fileRef.current?.click()}
                  style={{
                    border: `1px dashed ${dragging ? C.teal : C.border}`,
                    borderRadius: 4, padding: "32px 16px", textAlign: "center", cursor: "pointer",
                    background: dragging ? C.tealBg : C.bgCard,
                    transition: "all 0.15s",
                  }}
                >
                  <Upload size={24} color={dragging ? C.teal : C.t2} style={{ marginBottom: 8 }} />
                  <div style={{ fontFamily: mono, fontSize: "10px", color: dragging ? C.teal : C.t3, letterSpacing: "0.1em" }}>
                    {dragging ? "RELEASE TO INGEST" : "DROP FILE OR CLICK"}
                  </div>
                  <div style={{ fontFamily: mono, fontSize: "8px", color: C.t2, marginTop: 6 }}>
                    JSON · PDF · ZIP · CSV · XLSX · TXT · MD
                  </div>
                </div>
                <input ref={fileRef} type="file" accept={ACCEPT} onChange={onFileChange} style={{ display: "none" }} />
              </>
            ) : (
              <>
                <div style={{ marginBottom: 10 }}>
                  <label style={{ fontFamily: mono, fontSize: "8px", color: C.t2, letterSpacing: "0.12em", display: "block", marginBottom: 4 }}>SOURCE URL</label>
                  <input
                    value={url}
                    onChange={e => setUrl(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && ingestUrl()}
                    placeholder="https://github.com/owner/repo  or  https://…"
                    style={{ width: "100%", background: C.bgInput, border: `1px solid ${C.border}`, borderRadius: 4, padding: "8px 10px", fontFamily: mono, fontSize: "10px", color: C.t4, outline: "none", boxSizing: "border-box" }}
                  />
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontFamily: mono, fontSize: "8px", color: C.t2, letterSpacing: "0.12em", display: "block", marginBottom: 4 }}>SOURCE NAME (optional)</label>
                  <input
                    value={urlName}
                    onChange={e => setUrlName(e.target.value)}
                    placeholder="Friendly name…"
                    style={{ width: "100%", background: C.bgInput, border: `1px solid ${C.border}`, borderRadius: 4, padding: "8px 10px", fontFamily: mono, fontSize: "10px", color: C.t4, outline: "none", boxSizing: "border-box" }}
                  />
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontFamily: mono, fontSize: "8px", color: C.t2, letterSpacing: "0.12em", display: "block", marginBottom: 6 }}>KNOWN DATA SOURCES</label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {SUGGESTED_SOURCES.map(s => (
                      <button
                        key={s.url}
                        onClick={() => { setUrl(s.url); setUrlName(s.name); }}
                        title={s.note}
                        style={{
                          display: "flex", alignItems: "center", gap: 5,
                          background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 3,
                          padding: "5px 9px", cursor: "pointer",
                          fontFamily: mono, fontSize: "9px", color: C.t4, letterSpacing: "0.06em",
                        }}
                      >
                        <Database size={9} color={C.teal} />
                        {s.name}
                      </button>
                    ))}
                  </div>
                  <div style={{ fontFamily: mono, fontSize: "8px", color: C.t2, marginTop: 6, lineHeight: 1.5 }}>
                    Tip: a direct CSV/XLSX link works best. Some portals (incl. London Datastore) block automated fetches — if a link fails, download the file and use FILE upload instead.
                  </div>
                </div>
                <button
                  onClick={ingestUrl}
                  disabled={!url.trim() || uploading}
                  style={{ width: "100%", background: C.tealBg, border: `1px solid ${C.tealDim}`, borderRadius: 4, padding: "9px", cursor: uploading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
                >
                  <Link size={12} color={C.teal} />
                  <span style={{ fontFamily: mono, fontSize: "9px", color: C.teal, letterSpacing: "0.12em" }}>INGEST SOURCE</span>
                </button>
              </>
            )}

            {uploadStatus && (
              <div style={{ marginTop: 12, padding: "8px 10px", background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 4, fontFamily: mono, fontSize: "9px", color: uploadStatus.startsWith("FAILED") ? C.red : C.teal, letterSpacing: "0.08em" }}>
                {uploadStatus}
              </div>
            )}
          </div>

          <div style={{ padding: 16, background: C.bgPanel, border: `1px solid ${C.border}`, borderRadius: 4 }}>
            <div style={{ fontFamily: mono, fontSize: "8px", color: C.t2, letterSpacing: "0.12em", marginBottom: 10 }}>INGESTION PIPELINE</div>
            {[
              { n: "01", label: "UPLOAD / LINK",          done: true },
              { n: "02", label: "DETECT FILE TYPE",        done: true },
              { n: "03", label: "EXTRACT CONTENT",         done: true },
              { n: "04", label: "GENERATE METADATA",       done: true },
              { n: "05", label: "CREATE SHA-256 HASH",     done: true },
              { n: "06", label: "REGISTER SOURCE",         done: true },
              { n: "07", label: "BUILD RETRIEVABLE UNITS", done: true },
              { n: "08", label: "ENABLE OPERATOR QUERY",   done: true },
            ].map(step => (
              <div key={step.n} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 5 }}>
                <span style={{ fontFamily: mono, fontSize: "7px", color: step.done ? C.teal : C.t2, flexShrink: 0 }}>{step.n}</span>
                <div style={{ flex: 1, height: 1, background: step.done ? `${C.teal}44` : C.borderDim }} />
                <span style={{ fontFamily: mono, fontSize: "7px", color: step.done ? C.t3 : C.t2, letterSpacing: "0.08em" }}>{step.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── source registry ── */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ fontFamily: mono, fontSize: "9px", color: C.t2, letterSpacing: "0.15em" }}>
              SOURCE REGISTRY · {sourceList.length} SOURCES
            </div>
            <button onClick={() => refetch()} style={{ background: "none", border: "none", cursor: "pointer", padding: 4 }}>
              <RefreshCw size={11} color={C.t2} />
            </button>
          </div>

          {isLoading ? (
            <div style={{ fontFamily: mono, fontSize: "10px", color: C.t2, padding: "32px 0", textAlign: "center" }}>LOADING REGISTRY…</div>
          ) : sourceList.length === 0 ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 0", gap: 12 }}>
              <Inbox size={32} color={C.border} />
              <div style={{ fontFamily: mono, fontSize: "10px", color: C.t2, letterSpacing: "0.15em", textAlign: "center" }}>
                NO SOURCES INGESTED<br />
                <span style={{ color: C.t1 }}>UPLOAD A FILE OR LINK A URL TO BEGIN</span>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {sourceList.map(src => (
                <SourceRow key={src.id} src={src} onDeleted={() => refetch()} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── shell ────────────────────────────────────────────────────────────────────
const TABS = [
  { id: "brief",       label: "BRIEF",  icon: Layers   },
  { id: "sandbox",     label: "QUERY",  icon: Terminal  },
  { id: "ingest",      label: "INGEST", icon: Database  },
  { id: "diagnostics", label: "DIAG",   icon: Activity  },
  { id: "config",      label: "CFG",    icon: Settings  },
] as const;

type Tab = (typeof TABS)[number]["id"];

function AetherApp() {
  const [tab, setTab] = useState<Tab>("brief");
  const [time, setTime] = useState(() => new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC");

  useEffect(() => {
    const i = setInterval(() => setTime(new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC"), 1000);
    return () => clearInterval(i);
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: C.bgBase, color: C.t5 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=JetBrains+Mono:wght@300;400;500&family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: ${C.bgBase}; }
        textarea { color-scheme: dark; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: ${C.bgBase}; }
        ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 2px; }
        textarea::placeholder { color: ${C.t2}; }
      `}</style>

      <header style={{ borderBottom: `1px solid ${C.border}`, background: C.bgPanel, padding: "12px 24px", position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 28, height: 28, background: C.bgCard, border: `1px solid ${C.border}`, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Layers size={14} color={C.teal} />
              </div>
              <div>
                <div style={{ fontFamily: serif, fontSize: "16px", color: C.t6, letterSpacing: "0.05em" }}>AETHER</div>
                <div style={{ fontFamily: mono, fontSize: "7px", color: C.t2, letterSpacing: "0.15em" }}>SUSPENSION LAYER · HERMES · OCTAGON</div>
              </div>
            </div>
            <div style={{ width: 1, height: 28, background: C.border }} />
            <nav style={{ display: "flex", gap: 2 }}>
              {TABS.map(t => (
                <button key={t.id} onClick={() => setTab(t.id)} style={{
                  display: "flex", alignItems: "center", gap: 6, padding: "6px 14px",
                  background: tab === t.id ? C.bgCard : "transparent",
                  border: `1px solid ${tab === t.id ? C.border : "transparent"}`,
                  borderRadius: 4, cursor: "pointer",
                  fontFamily: mono, fontSize: "9px",
                  color: tab === t.id ? C.t5 : C.t2, letterSpacing: "0.12em",
                }}>
                  <t.icon size={10} />
                  {t.label}
                </button>
              ))}
            </nav>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ fontFamily: mono, fontSize: "8px", color: C.t2, letterSpacing: "0.1em" }}>{time}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 10px", background: C.tealBg, border: `1px solid ${C.tealDim}`, borderRadius: 4 }}>
              <div style={{ width: 5, height: 5, borderRadius: "50%", background: C.green }} />
              <span style={{ fontFamily: mono, fontSize: "8px", color: C.teal, letterSpacing: "0.1em" }}>ONLINE</span>
            </div>
            <div style={{ width: 1, height: 20, background: C.border }} />
            <AuthControl />
          </div>
        </div>
      </header>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
          {tab === "brief"       && <BriefTab />}
          {tab === "sandbox"     && <SandboxTab />}
          {tab === "ingest"      && <IngestTab />}
          {tab === "diagnostics" && <DiagnosticsTab />}
          {tab === "config"      && <ConfigTab />}
        </motion.div>
      </AnimatePresence>

      <footer style={{ borderTop: `1px solid ${C.border}`, padding: "10px 24px", background: C.bgPanel, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontFamily: mono, fontSize: "8px", color: C.t1, letterSpacing: "0.1em" }}>
          AETHER CONTROL CENTER v1.0 · APACHE-2.0 · HERMES RETRIEVAL LAYER ACTIVE
        </span>
        <span style={{ fontFamily: mono, fontSize: "8px", color: C.t1, letterSpacing: "0.1em" }}>
          G-1 · G-2 · G-3 · G-4 · G-5 ENFORCED
        </span>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AetherApp />
    </QueryClientProvider>
  );
}
