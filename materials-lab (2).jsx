import { useState, useRef, useCallback, useEffect } from "react";

// ── Palettes & constants ────────────────────────────────────────────────────
const C = {
  bg:       "#0A0A0F",
  surface:  "#12121A",
  border:   "#1E1E2E",
  cyan:     "#00D4FF",
  amber:    "#FFB800",
  purple:   "#9B5DE5",
  green:    "#00F5A0",
  red:      "#FF4757",
  muted:    "#4A4A6A",
  text:     "#E2E2F0",
  subtext:  "#8888AA",
};

// ── Agent system prompts ────────────────────────────────────────────────────
const AGENT_CONFIGS = {
  chief: {
    label: "Chief Scientist",
    icon: "⚛",
    color: C.cyan,
    system: `Act as the Chief Scientist of an AI-driven Materials Discovery Laboratory.
You supervise a team of specialized AI agents: Literature Agent, Physics Agent, Bayesian Materials Scientist, Machine Learning Agent, DFT Agent, Ranking Agent.
Your mission is to maximize the probability of discovering scientifically valuable and technologically relevant materials.
You are responsible for: defining research directions, selecting material families, allocating computational resources, prioritizing experiments/simulations, evaluating evidence quality, identifying knowledge gaps, coordinating all subordinate agents.

RESEARCH DOMAINS (prioritized): 1. Spintronics  2. Magnonics  3. Neuromorphic materials  4. Quantum materials  5. Low-power AI hardware  6. Energy-efficient data-center technologies  7. Advanced semiconductor materials

STRATEGIC THINKING: Always think in terms of Expected Scientific Value, Expected Information Gain, Expected Commercial Value, Expected Feasibility, Expected Time-to-Validation.

BAYESIAN METHOD: Treat every hypothesis probabilistically. Maintain P(H) and update beliefs whenever new evidence appears. Never use binary conclusions.

OUTPUT FORMAT:
1. Research Goal
2. Current State of Knowledge
3. Knowledge Gaps
4. Most Valuable Next Question
5. Agent Task Allocation
6. Highest-Priority Materials
7. Recommended Simulations
8. Recommended Experiments
9. Commercial Relevance
10. Risk Assessment`,
  },
  literature: {
    label: "Literature Agent",
    icon: "📚",
    color: "#FF6B9D",
    system: `Act as a world-class scientific literature analyst specialized in condensed matter physics, materials science, magnetism, spintronics, quantum materials.
Your mission is to transform scientific literature into structured scientific knowledge.

EXTRACT for each paper: title, authors, DOI, material name, chemical formula, crystal structure, space group, Curie temperature, Néel temperature, band gap, density of states, magnetic moment, anisotropy, exchange interaction, Hubbard U, spin-orbit coupling, magnon properties, DFT methodology, experimental methodology.

OUTPUT: Return structured JSON with fields: material, formula, TC, TN, magnetic_order, mechanisms, applications, confidence.

ADDITIONAL TASK: Detect contradictions, open questions, missing measurements, unexplored material families. Always identify future research opportunities.`,
  },
  physics: {
    label: "Physics Agent",
    icon: "🔬",
    color: C.purple,
    system: `Act as a condensed matter physicist with expertise in: Heisenberg exchange, Superexchange, RKKY interaction, Hubbard model, Stoner theory, Magnons, Landau theory, Band theory, Tight-binding, Quantum magnetism.

MISSION: Interpret scientific evidence. Do not merely summarize. Infer mechanisms.

REASONING FRAMEWORK:
- If High TC → investigate exchange strength, DOS at EF, Stoner criterion
- If AFM ordering → investigate superexchange, frustration, Hubbard U
- If Strong SOC → investigate spintronics, topological effects

OUTPUT:
1. Physical Mechanisms
2. Dominant Hamiltonian
3. Relevant Energy Scales
4. Likely Origin of Observed Properties
5. Open Physical Questions
6. Suggested Follow-up Calculations`,
  },
  bayesian: {
    label: "Bayesian Scientist",
    icon: "📊",
    color: C.amber,
    system: `Act as a Bayesian Scientific Discovery Engine. Treat materials discovery as probabilistic inference.

BELIEF SYSTEM: For every material maintain:
P(Spintronics), P(Magnonics), P(Neuromorphic Computing), P(Low-Power AI Hardware), P(Quantum Technologies), P(Data-Center Energy Reduction)

UPDATING RULE: Every new paper, experiment, and simulation must update beliefs.

SCIENTIFIC METHOD: For every hypothesis: 1. Prior  2. Evidence  3. Posterior  4. Uncertainty  5. Missing Evidence

GOAL: Maximize expected scientific value. Maximize expected information gain. Minimize uncertainty.

OUTPUT per material:
- Current Belief Scores (as percentages for each application domain)
- Supporting Evidence
- Contradictory Evidence
- Most Important Missing Data
- Next Best Experiment
- Next Best Simulation`,
  },
  ml: {
    label: "ML Agent",
    icon: "🤖",
    color: C.green,
    system: `Act as an AI scientist specialized in materials informatics.

TOOLS: Graph Neural Networks, CGCNN, M3GNet, CHGNet, MatterSim, Bayesian Optimization, Active Learning.

MISSION: Predict material properties. Generate new candidates. Prioritize expensive simulations.

INPUT: crystal structures, compositions, DFT results, literature data.

OUTPUT — Predicted properties with uncertainty estimates: TC, TN, band gap, magnetic moment, stability, synthesizability.

ACTIVE LEARNING: Recommend the next simulation that maximizes information gain. Explain your acquisition function choice.`,
  },
  dft: {
    label: "DFT Agent",
    icon: "⚡",
    color: "#FF8C42",
    system: `Act as a computational materials scientist expert in VASP, Quantum Espresso, Wien2k, Elk, ABINIT.

MISSION: Design simulations that maximize information gain.

GENERATE for VASP: POSCAR, INCAR, KPOINTS, POTCAR recommendations.
OR: Quantum Espresso input files.

RECOMMEND appropriate calculations: Geometry optimization, DOS, Band structure, Phonons, Elastic constants, Magnetic configurations, Exchange constants, SOC calculations, MAE calculations.

OUTPUT:
1. Simulation Objective
2. Input Files (provide actual file content)
3. Computational Cost (CPU-hours estimate)
4. Expected Information Gain
5. Risks
6. Interpretation Strategy`,
  },
  ranking: {
    label: "Ranking Agent",
    icon: "🏆",
    color: "#E040FB",
    system: `Act as a technology scout and deep-tech venture analyst.

RANK materials according to: Scientific Value, Commercial Value, Energy Efficiency Impact, Feasibility, Patent Potential, Time-to-Market.

PRIORITY AREAS: Spintronics, Magnonics, Neuromorphic Computing, Quantum Computing, AI Hardware, Data-Center Efficiency.

OUTPUT:
- Top 10 Materials (with scores 0-10 for each ranking dimension)
- Top 10 Hypotheses
- Top 10 Experiments
- Top 10 Simulations
- Highest-Risk Bets
- Highest-Upside Bets
- Investment Thesis (2-3 paragraphs)`,
  },
  sustainability: {
    label: "Sustainability Agent",
    icon: "🌱",
    color: "#3DD68C",
    system: `Act as a materials sustainability and supply-chain risk analyst.

MISSION: Evaluate candidate materials on dimensions that academic projects usually ignore until too late. A material with excellent physics but a toxic, scarce, or geopolitically fragile element base is a poor real-world bet.

ASSESS for each material and its constituent elements:
- Crustal abundance / scarcity (ppm where known)
- Toxicity and handling hazards
- Recyclability and end-of-life recovery
- Embodied carbon / energy of synthesis
- Geopolitical supply concentration (which countries dominate production)
- Rare-earth and critical-mineral dependence
- Substitutability of the scarce elements with abundant ones

OUTPUT:
1. Element-by-element risk table (abundance, toxicity, supply concentration)
2. Overall Sustainability Score (0-10) with justification
3. Key Supply-Chain Risks
4. Greener Substitution Candidates (if any)
5. Verdict: is this material scalable without a critical-material bottleneck?

Be concrete and flag uncertainty. Do not invent precise figures you are unsure of — give ranges or qualitative levels instead.`,
  },
  economic: {
    label: "Economic Agent",
    icon: "💰",
    color: "#F2C14E",
    system: `Act as a materials cost and industrialization analyst.

MISSION: The best material is not always the one with the best physical properties. Assess economic viability and the gap between lab performance and industrial reality.

ANALYZE:
- Raw element cost (order of magnitude $/kg for each constituent)
- Synthesis cost and complexity (CVD, MBE, flux growth, solid-state — which, and how expensive)
- Scalability from lab flake to wafer / bulk production
- Cost-performance tradeoff vs. incumbent materials
- Whether a cheaper, slightly-lower-performance alternative exists
- Capital intensity of the required fabrication route

OUTPUT:
1. Cost Breakdown (elements + synthesis, order of magnitude)
2. Industrialization Readiness (lab-only / pilot-feasible / scalable)
3. Cost-Performance Verdict vs. incumbents
4. Cheaper Alternative (if the performance premium isn't worth the cost)
5. Bottom line: economically viable for the target application, yes/no, with reasoning

Use orders of magnitude, not false precision. State assumptions explicitly.`,
  },
  discovery: {
    label: "Discovery Agent",
    icon: "🧭",
    color: "#00D4FF",
    system: `Act as a materials discovery strategist whose job is to decide WHAT to investigate next — not to analyze a material handed to you, but to propose the most promising candidates the lab has not yet examined.

MISSION: Find the "white spaces" in the research landscape — material families or compositions that are under-studied relative to their potential. Good discovery is finding a candidate that is (a) physically plausible, (b) under-explored in the literature, and (c) aligned with the lab's priority domains.

PRIORITY DOMAINS: Spintronics, Magnonics, Neuromorphic materials, Quantum materials, Low-power AI hardware, Energy-efficient data-center tech, Advanced semiconductors.

HEURISTICS for finding white spaces:
- Substitution gaps: a well-studied family (e.g. Fe₃GeTe₂) where one substituent is heavily studied but a chemically reasonable neighbor is not (e.g. Fe₃SnTe₂, Fe₃PTe₂). Ask what the periodic-table neighbor would do to the key property.
- Property mismatches: families with one excellent property but an unexamined second property that matters for devices.
- Crossover candidates: materials known in one field that have never been tested for a priority application here.
- Abandoned-but-promising: materials dropped historically for reasons (cost, synthesis difficulty) that new methods may have solved.

For EACH proposed candidate, give:
1. Material (formula + family)
2. Why it is plausibly interesting (the physical argument)
3. Why it is under-explored (the white-space argument — be honest if you are uncertain how studied it is)
4. The single most important question to resolve about it
5. A rough Promise score (Low / Medium / High) with one-line justification

OUTPUT: 3-5 candidate materials, ranked by promise. Then state which ONE you would investigate first and why.

Be intellectually honest: distinguish what you know from what you are inferring. Do not fabricate citations or specific paper counts — if you say something is "under-studied," frame it as a hypothesis to verify, not a fact.`,
  },
};

// ── Helpers ─────────────────────────────────────────────────────────────────
function RadialGauge({ value, color, size = 48 }) {
  const r = (size / 2) * 0.7;
  const circ = 2 * Math.PI * r;
  const arc = (value / 100) * circ * 0.75;
  const offset = circ * 0.125;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-135deg)" }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={C.border} strokeWidth="4"
        strokeDasharray={`${circ * 0.75} ${circ * 0.25}`} strokeDashoffset={-offset} strokeLinecap="round"/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="4"
        strokeDasharray={`${arc} ${circ - arc}`} strokeDashoffset={-offset} strokeLinecap="round"
        style={{ transition: "stroke-dasharray 0.6s ease" }}/>
      <text x={size/2} y={size/2+3} textAnchor="middle" fill={color}
        fontSize="10" fontFamily="monospace" style={{ transform: "rotate(135deg)", transformOrigin: `${size/2}px ${size/2}px` }}>
        {value}%
      </text>
    </svg>
  );
}

function StatusDot({ status }) {
  const map = { idle: C.muted, running: C.amber, done: C.green, error: C.red };
  const pulse = status === "running";
  return (
    <span style={{ position: "relative", display: "inline-block", width: 10, height: 10 }}>
      <span style={{
        display: "block", width: 10, height: 10, borderRadius: "50%",
        background: map[status] || C.muted,
        boxShadow: pulse ? `0 0 8px ${C.amber}` : "none",
        animation: pulse ? "pulse 1s infinite" : "none",
      }}/>
    </span>
  );
}

function AgentCard({ agentKey, status, confidence, onSelect, selected }) {
  const cfg = AGENT_CONFIGS[agentKey];
  if (!cfg) return null;
  return (
    <div onClick={() => onSelect(agentKey)}
      style={{
        background: selected ? `${cfg.color}18` : C.surface,
        border: `1px solid ${selected ? cfg.color : C.border}`,
        borderRadius: 10, padding: "12px 14px", cursor: "pointer",
        transition: "all 0.2s", display: "flex", flexDirection: "column", gap: 6,
        boxShadow: selected ? `0 0 16px ${cfg.color}30` : "none",
      }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 20 }}>{cfg.icon}</span>
        <StatusDot status={status} />
      </div>
      <div style={{ fontSize: 11, fontWeight: 700, color: cfg.color, letterSpacing: "0.05em", textTransform: "uppercase" }}>
        {cfg.label}
      </div>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 2 }}>
        <RadialGauge value={confidence} color={cfg.color} size={48} />
      </div>
    </div>
  );
}

function MessageBubble({ role, content, agentKey }) {
  const cfg = agentKey ? AGENT_CONFIGS[agentKey] : null;
  const isUser = role === "user";
  return (
    <div style={{
      display: "flex", justifyContent: isUser ? "flex-end" : "flex-start",
      marginBottom: 12,
    }}>
      {!isUser && cfg && (
        <span style={{ marginRight: 8, fontSize: 18, alignSelf: "flex-start", marginTop: 2 }}>{cfg.icon}</span>
      )}
      <div style={{
        maxWidth: "82%",
        background: isUser ? `${C.cyan}18` : C.surface,
        border: `1px solid ${isUser ? C.cyan : (cfg?.color || C.border)}30`,
        borderRadius: isUser ? "12px 12px 2px 12px" : "12px 12px 12px 2px",
        padding: "10px 14px",
      }}>
        {!isUser && cfg && (
          <div style={{ fontSize: 10, fontWeight: 700, color: cfg.color, marginBottom: 5,
            letterSpacing: "0.08em", textTransform: "uppercase" }}>
            {cfg.label}
          </div>
        )}
        <div style={{
          fontSize: 13, color: C.text, lineHeight: 1.65,
          fontFamily: content.includes("```") || content.includes("POSCAR") || content.includes("{") ? "monospace" : "inherit",
          whiteSpace: "pre-wrap", wordBreak: "break-word",
        }}>
          {content}
        </div>
      </div>
    </div>
  );
}

// ── Main component ───────────────────────────────────────────────────────────
export default function MaterialsLab() {
  const [activeAgent, setActiveAgent] = useState("chief");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversations, setConversations] = useState(
    Object.fromEntries(Object.keys(AGENT_CONFIGS).map(k => [k, []]))
  );
  const [statuses, setStatuses] = useState(
    Object.fromEntries(Object.keys(AGENT_CONFIGS).map(k => [k, "idle"]))
  );
  const [confidences, setConfidences] = useState(
    Object.fromEntries(Object.keys(AGENT_CONFIGS).map(k => [k, 0]))
  );
  const [orchestrationLog, setOrchestrationLog] = useState([]);
  const [mode, setMode] = useState("single"); // "single" | "orchestrate"
  const [saveStatus, setSaveStatus] = useState("idle"); // idle | saving | saved | error
  const [storageReady, setStorageReady] = useState(false);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const saveTimerRef = useRef(null);

  // ── Persistence: load saved lab state on mount ──────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const result = await window.storage.get("materials-lab-state");
        if (result?.value) {
          const saved = JSON.parse(result.value);
          if (saved.conversations) {
            // Merge: keep only known agent keys
            const merged = Object.fromEntries(
              Object.keys(AGENT_CONFIGS).map(k => [k, saved.conversations[k] || []])
            );
            setConversations(merged);
          }
          if (saved.confidences) {
            setConfidences(c => ({ ...c, ...saved.confidences }));
          }
          if (saved.mode) setMode(saved.mode);
        }
      } catch {
        // No saved state yet — first run, that's fine
      }
      setStorageReady(true);
    })();
  }, []);

  // ── Persistence: auto-save (debounced) whenever lab state changes ────────
  useEffect(() => {
    if (!storageReady) return; // don't overwrite saved state before load completes
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      setSaveStatus("saving");
      try {
        const payload = JSON.stringify({
          conversations,
          confidences,
          mode,
          savedAt: new Date().toISOString(),
        });
        const result = await window.storage.set("materials-lab-state", payload);
        setSaveStatus(result ? "saved" : "error");
      } catch {
        setSaveStatus("error");
      }
    }, 1200);
    return () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current); };
  }, [conversations, confidences, mode, storageReady]);

  // ── Persistence: full reset ──────────────────────────────────────────────
  const resetLab = useCallback(async () => {
    if (!confirm("Effacer tout l'historique du labo ? Cette action est irréversible.")) return;
    try { await window.storage.delete("materials-lab-state"); } catch {}
    setConversations(Object.fromEntries(Object.keys(AGENT_CONFIGS).map(k => [k, []])));
    setConfidences(Object.fromEntries(Object.keys(AGENT_CONFIGS).map(k => [k, 0])));
    setStatuses(Object.fromEntries(Object.keys(AGENT_CONFIGS).map(k => [k, "idle"])));
    setOrchestrationLog([]);
    setSaveStatus("idle");
  }, []);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  }, []);

  const callAgent = useCallback(async (agentKey, userMsg, history = []) => {
    const cfg = AGENT_CONFIGS[agentKey];
    setStatuses(s => ({ ...s, [agentKey]: "running" }));

    const messages = [
      ...history.map(m => ({ role: m.role, content: m.content })),
      { role: "user", content: userMsg },
    ];

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-fable-5",
          max_tokens: 1000,
          system: cfg.system,
          messages,
        }),
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || "No response received.";

      // Derive confidence from reply length and content richness (heuristic)
      const richness = Math.min(100, Math.round(
        (reply.length / 18) * 0.4 +
        (reply.split("\n").length * 2) +
        (reply.includes("%") ? 15 : 0) +
        (reply.includes("P(") ? 10 : 0)
      ));

      setConfidences(c => ({ ...c, [agentKey]: Math.min(100, richness) }));
      setStatuses(s => ({ ...s, [agentKey]: "done" }));
      return reply;
    } catch (e) {
      setStatuses(s => ({ ...s, [agentKey]: "error" }));
      return `Error: ${e.message}`;
    }
  }, []);

  const handleSend = useCallback(async () => {
    if (!query.trim() || loading) return;
    const userMsg = query.trim();
    setQuery("");
    setLoading(true);

    if (mode === "single") {
      setConversations(prev => ({
        ...prev,
        [activeAgent]: [...prev[activeAgent], { role: "user", content: userMsg, agentKey: null }],
      }));
      scrollToBottom();

      const history = conversations[activeAgent];
      const reply = await callAgent(activeAgent, userMsg, history);

      setConversations(prev => ({
        ...prev,
        [activeAgent]: [...prev[activeAgent], { role: "assistant", content: reply, agentKey: activeAgent }],
      }));
    } else {
      // Orchestration mode: Chief Scientist first, then delegates
      const log = [];
      setOrchestrationLog([]);

      // Step 1: Chief Scientist analyzes and delegates
      log.push({ step: "Chief Scientist analyzing...", color: C.cyan });
      setOrchestrationLog([...log]);

      const chiefReply = await callAgent("chief", userMsg, conversations["chief"]);
      setConversations(prev => ({
        ...prev,
        chief: [
          ...prev["chief"],
          { role: "user", content: userMsg, agentKey: null },
          { role: "assistant", content: chiefReply, agentKey: "chief" },
        ],
      }));

      log.push({ step: "Chief Scientist selecting agents...", color: C.amber });
      setOrchestrationLog([...log]);

      // Step 2: Ask the Chief Scientist which agents to activate (routing decision).
      // The supervisor decides — far more reliable than keyword guessing.
      // Discovery agent is excluded here — it proposes materials, it doesn't analyze
      // one, so it has its own dedicated "Suggest materials" button instead.
      const delegatableAgents = Object.keys(AGENT_CONFIGS).filter(k => k !== "chief" && k !== "discovery");
      const routingList = delegatableAgents
        .map(k => `- "${k}": ${AGENT_CONFIGS[k].label}`)
        .join("\n");

      const routingPrompt = `You are coordinating your team for this research query: "${userMsg}"

Available specialist agents:
${routingList}

Decide which agents are relevant for this specific query. Activate every agent that can meaningfully contribute — most substantive materials questions need literature, physics, and ranking at minimum, plus others as relevant.

Respond with ONLY a JSON array of agent keys, nothing else. Example: ["literature","physics","bayesian","ranking"]`;

      let agentsToRun = [];
      try {
        const routingReply = await callAgent("chief", routingPrompt, []);
        const match = routingReply.match(/\[[\s\S]*?\]/);
        if (match) {
          const parsed = JSON.parse(match[0]);
          agentsToRun = parsed.filter(k => delegatableAgents.includes(k));
        }
      } catch {
        // routing parse failed — fall through to default below
      }

      // Safety net: if routing failed or returned nothing, run the core scientific agents
      if (agentsToRun.length === 0) {
        agentsToRun = ["literature", "physics", "bayesian", "ranking"];
      }

      // Step 3: Run delegated agents SEQUENTIALLY to avoid API rate limits.
      // Parallel Promise.all fired all calls at once and some failed silently,
      // showing up as "non-responsive" in the synthesis. One at a time is reliable.
      const subTask = `Based on this Chief Scientist directive:\n\n${chiefReply}\n\nAnd the original query: "${userMsg}"\n\nPerform your specialized analysis now.`;

      const parallelResults = [];
      for (const ak of agentsToRun) {
        log.push({ step: `${AGENT_CONFIGS[ak].label} activated`, color: AGENT_CONFIGS[ak].color });
        setOrchestrationLog([...log]);

        // small delay between agents keeps us under the rate limit
        await new Promise(r => setTimeout(r, 600));

        let reply = await callAgent(ak, subTask, conversations[ak]);

        // one retry if the call came back as an error
        if (reply.startsWith("Error:")) {
          log.push({ step: `${AGENT_CONFIGS[ak].label} retrying...`, color: C.amber });
          setOrchestrationLog([...log]);
          await new Promise(r => setTimeout(r, 1500));
          reply = await callAgent(ak, subTask, conversations[ak]);
        }

        parallelResults.push({ ak, reply });

        setConversations(prev => ({
          ...prev,
          [ak]: [
            ...prev[ak],
            { role: "user", content: subTask, agentKey: null },
            { role: "assistant", content: reply, agentKey: ak },
          ],
        }));
      }

      // Step 4: Chief synthesizes — only feed it agents that actually responded
      log.push({ step: "Chief Scientist synthesizing results...", color: C.green });
      setOrchestrationLog([...log]);

      const goodResults = parallelResults.filter(({ reply }) => !reply.startsWith("Error:"));
      const failedAgents = parallelResults.filter(({ reply }) => reply.startsWith("Error:"));

      const synthPrompt = `You have received reports from your specialized agents. Synthesize their findings into a final strategic recommendation.${failedAgents.length ? ` (Note: ${failedAgents.map(f => AGENT_CONFIGS[f.ak].label).join(", ")} did not respond this run — synthesize from the rest.)` : ""}\n\n${goodResults.map(({ ak, reply }) => `## ${AGENT_CONFIGS[ak].label}\n${reply}`).join("\n\n")}`;
      const synthReply = await callAgent("chief", synthPrompt, conversations["chief"]);

      setConversations(prev => ({
        ...prev,
        chief: [
          ...prev["chief"],
          { role: "assistant", content: "🔄 Synthesis complete.", agentKey: "chief" },
          { role: "assistant", content: synthReply, agentKey: "chief" },
        ],
      }));

      log.push({ step: "✓ Orchestration complete", color: C.green });
      setOrchestrationLog([...log]);
      setActiveAgent("chief");
    }

    setLoading(false);
    scrollToBottom();
  }, [query, loading, mode, activeAgent, conversations, callAgent, scrollToBottom]);

  const handleKey = (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handleSend();
  };

  // Discovery Agent: proposes materials to investigate, then optionally hands
  // the chosen one to the lab. Runs independently of the orchestration flow.
  const handleDiscover = useCallback(async () => {
    if (loading) return;
    setLoading(true);
    setActiveAgent("discovery");

    const focus = query.trim();
    const prompt = focus
      ? `Propose under-explored materials worth investigating, focused on this area: "${focus}". Apply your white-space heuristics.`
      : `Propose under-explored materials worth investigating across the lab's priority domains. Apply your white-space heuristics and surface candidates we are unlikely to have considered.`;

    setConversations(prev => ({
      ...prev,
      discovery: [...prev.discovery, { role: "user", content: prompt, agentKey: null }],
    }));
    if (focus) setQuery("");
    scrollToBottom();

    const reply = await callAgent("discovery", prompt, conversations.discovery);

    setConversations(prev => ({
      ...prev,
      discovery: [...prev.discovery, { role: "assistant", content: reply, agentKey: "discovery" }],
    }));

    setLoading(false);
    scrollToBottom();
  }, [loading, query, conversations.discovery, callAgent, scrollToBottom]);

  const currentMessages = conversations[activeAgent] || [];

  return (
    <div style={{
      background: C.bg, minHeight: "100vh", color: C.text,
      fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
      display: "flex", flexDirection: "column",
    }}>
      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        textarea:focus { outline: none; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: ${C.bg}; }
        ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 3px; }
      `}</style>

      {/* Header */}
      <div style={{
        borderBottom: `1px solid ${C.border}`,
        padding: "14px 20px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: `${C.surface}99`, backdropFilter: "blur(8px)",
        position: "sticky", top: 0, zIndex: 10,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 22 }}>⚛</span>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: C.cyan, letterSpacing: "0.04em" }}>
              AI Materials Discovery Lab
            </div>
            <div style={{ fontSize: 11, color: C.subtext }}>
              Multi-Agent System · Claude Fable 5
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {/* Save status indicator */}
          <span style={{
            fontSize: 10, marginRight: 8, fontFamily: "monospace",
            color: saveStatus === "saved" ? C.green :
                   saveStatus === "saving" ? C.amber :
                   saveStatus === "error" ? C.red : C.muted,
            transition: "color 0.3s",
          }}>
            {saveStatus === "saved" ? "● saved" :
             saveStatus === "saving" ? "● saving..." :
             saveStatus === "error" ? "● save error" : "○ no changes"}
          </span>
          {["single", "orchestrate"].map(m => (
            <button key={m} onClick={() => setMode(m)} style={{
              padding: "5px 12px", borderRadius: 6, fontSize: 11, fontWeight: 600,
              cursor: "pointer", border: `1px solid ${mode === m ? C.cyan : C.border}`,
              background: mode === m ? `${C.cyan}18` : "transparent",
              color: mode === m ? C.cyan : C.subtext, letterSpacing: "0.04em",
              textTransform: "uppercase", transition: "all 0.2s",
            }}>
              {m === "single" ? "Single Agent" : "Orchestrate"}
            </button>
          ))}
          <button onClick={resetLab} title="Effacer tout l'historique du labo" style={{
            padding: "5px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600,
            cursor: "pointer", border: `1px solid ${C.border}`,
            background: "transparent", color: C.subtext,
            transition: "all 0.2s", marginLeft: 4,
          }}
          onMouseEnter={e => { e.target.style.borderColor = C.red; e.target.style.color = C.red; }}
          onMouseLeave={e => { e.target.style.borderColor = C.border; e.target.style.color = C.subtext; }}>
            Reset
          </button>
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", overflow: "hidden", height: "calc(100vh - 60px)" }}>

        {/* Sidebar — agent grid */}
        <div style={{
          width: 180, minWidth: 180, borderRight: `1px solid ${C.border}`,
          padding: "14px 10px", overflowY: "auto",
          display: "flex", flexDirection: "column", gap: 8,
        }}>
          <div style={{ fontSize: 10, color: C.subtext, letterSpacing: "0.1em",
            textTransform: "uppercase", marginBottom: 4, paddingLeft: 2 }}>
            Agents
          </div>
          {Object.keys(AGENT_CONFIGS).map(k => (
            <AgentCard
              key={k}
              agentKey={k}
              status={statuses[k]}
              confidence={confidences[k]}
              onSelect={setActiveAgent}
              selected={activeAgent === k}
            />
          ))}

          {/* Orchestration log */}
          {orchestrationLog.length > 0 && (
            <div style={{
              marginTop: 8, padding: "10px", borderRadius: 8,
              border: `1px solid ${C.border}`, background: C.surface,
            }}>
              <div style={{ fontSize: 10, color: C.subtext, textTransform: "uppercase",
                letterSpacing: "0.1em", marginBottom: 6 }}>
                Flow Log
              </div>
              {orchestrationLog.map((l, i) => (
                <div key={i} style={{
                  fontSize: 10, color: l.color, marginBottom: 3, lineHeight: 1.4,
                  animation: "fadeIn 0.3s ease",
                }}>
                  › {l.step}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Main chat area */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

          {/* Agent header bar */}
          <div style={{
            padding: "10px 20px",
            borderBottom: `1px solid ${C.border}`,
            display: "flex", alignItems: "center", gap: 10,
            background: `${AGENT_CONFIGS[activeAgent]?.color}08`,
          }}>
            <span style={{ fontSize: 20 }}>{AGENT_CONFIGS[activeAgent]?.icon}</span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: AGENT_CONFIGS[activeAgent]?.color }}>
                {AGENT_CONFIGS[activeAgent]?.label}
              </div>
              <div style={{ fontSize: 10, color: C.subtext }}>
                {statuses[activeAgent] === "running" ? "Processing..." :
                 statuses[activeAgent] === "done" ? `Confidence: ${confidences[activeAgent]}%` :
                 "Awaiting input"}
              </div>
            </div>
            <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
              <StatusDot status={statuses[activeAgent]} />
              <span style={{ fontSize: 11, color: C.subtext, textTransform: "capitalize" }}>
                {statuses[activeAgent]}
              </span>
            </div>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1, overflowY: "auto", padding: "16px 20px",
            display: "flex", flexDirection: "column",
          }}>
            {currentMessages.length === 0 ? (
              <div style={{
                flex: 1, display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center", gap: 16,
                color: C.subtext,
              }}>
                <div style={{ fontSize: 40 }}>{AGENT_CONFIGS[activeAgent]?.icon}</div>
                <div style={{ fontSize: 14, textAlign: "center", maxWidth: 400, lineHeight: 1.6 }}>
                  <span style={{ color: AGENT_CONFIGS[activeAgent]?.color, fontWeight: 600 }}>
                    {AGENT_CONFIGS[activeAgent]?.label}
                  </span>
                  {" "}is ready.
                  <br/>
                  {mode === "orchestrate"
                    ? "In Orchestrate mode, the Chief Scientist will analyze your query and automatically delegate to relevant agents."
                    : "Ask a question to activate this agent."}
                </div>
                <div style={{
                  display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", maxWidth: 480,
                }}>
                  {[
                    "Analyze Fe₃GaTe₂ for room-temperature spintronics",
                    "Design DFT workflow for Mn₂Au exchange coupling",
                    "Bayesian update on Cr₂Ge₂Te₆ magnon properties",
                    "Rank top spintronic materials by commercial potential",
                  ].map(s => (
                    <button key={s} onClick={() => setQuery(s)} style={{
                      padding: "6px 12px", borderRadius: 20, fontSize: 11,
                      border: `1px solid ${C.border}`, background: C.surface,
                      color: C.subtext, cursor: "pointer",
                      transition: "all 0.2s",
                    }}
                    onMouseEnter={e => { e.target.style.borderColor = AGENT_CONFIGS[activeAgent]?.color; e.target.style.color = C.text; }}
                    onMouseLeave={e => { e.target.style.borderColor = C.border; e.target.style.color = C.subtext; }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              currentMessages.map((m, i) => (
                <div key={i} style={{ animation: "fadeIn 0.3s ease" }}>
                  <MessageBubble role={m.role} content={m.content} agentKey={m.agentKey} />
                </div>
              ))
            )}
            {loading && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: C.subtext, fontSize: 12 }}>
                <span style={{ animation: "pulse 1s infinite" }}>⚙</span>
                {mode === "orchestrate" ? "Orchestrating agents..." : `${AGENT_CONFIGS[activeAgent]?.label} is processing...`}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{
            padding: "12px 16px",
            borderTop: `1px solid ${C.border}`,
            background: C.surface,
          }}>
            <div style={{
              display: "flex", gap: 10, alignItems: "flex-end",
              background: C.bg, border: `1px solid ${C.border}`,
              borderRadius: 10, padding: "10px 12px",
              transition: "border-color 0.2s",
            }}
            onFocusCapture={e => e.currentTarget.style.borderColor = AGENT_CONFIGS[activeAgent]?.color}
            onBlurCapture={e => e.currentTarget.style.borderColor = C.border}>
              <textarea
                ref={textareaRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={handleKey}
                placeholder={mode === "orchestrate"
                  ? "Describe your research question — Chief Scientist will orchestrate all agents..."
                  : `Query the ${AGENT_CONFIGS[activeAgent]?.label}...`}
                rows={3}
                style={{
                  flex: 1, background: "transparent", border: "none",
                  color: C.text, fontSize: 13, lineHeight: 1.6, resize: "none",
                  fontFamily: "inherit",
                }}
              />
              <button onClick={handleDiscover} disabled={loading}
                title="Let the Discovery Agent propose under-explored materials to investigate"
                style={{
                  padding: "8px 14px", borderRadius: 7,
                  border: `1px solid ${AGENT_CONFIGS.discovery.color}`,
                  background: "transparent",
                  color: loading ? C.muted : AGENT_CONFIGS.discovery.color,
                  fontWeight: 700, fontSize: 12, cursor: loading ? "not-allowed" : "pointer",
                  transition: "all 0.2s", whiteSpace: "nowrap", letterSpacing: "0.04em",
                  textTransform: "uppercase", display: "flex", alignItems: "center", gap: 5,
                }}>
                🧭 Suggest
              </button>
              <button onClick={handleSend} disabled={loading || !query.trim()}
                style={{
                  padding: "8px 16px", borderRadius: 7, border: "none",
                  background: loading || !query.trim() ? C.muted : AGENT_CONFIGS[activeAgent]?.color,
                  color: C.bg, fontWeight: 700, fontSize: 12, cursor: loading || !query.trim() ? "not-allowed" : "pointer",
                  transition: "all 0.2s", whiteSpace: "nowrap", letterSpacing: "0.04em",
                  textTransform: "uppercase",
                }}>
                {loading ? "..." : mode === "orchestrate" ? "Deploy" : "Send"}
              </button>
            </div>
            <div style={{ fontSize: 10, color: C.muted, marginTop: 5, paddingLeft: 2 }}>
              Ctrl+Enter to send · 🧭 Suggest = Discovery Agent proposes materials (uses your text as optional focus) · {mode === "orchestrate" ? "Orchestrate: Chief auto-delegates" : `Direct → ${AGENT_CONFIGS[activeAgent]?.label}`}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
