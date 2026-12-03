const API_BASE = "http://127.0.0.1:8000";
const DEFAULT_WALLET = "0x742d35Cc6634C0532925a3b844Bc454e4438f44e";

const els = {
  input: document.getElementById("walletInput"),
  analyze: document.getElementById("analyzeButton"),
  clear: document.getElementById("clearButton"),
  error: document.getElementById("errorMessage"),
  loading: document.getElementById("loading"),
  loadingTitle: document.getElementById("loadingTitle"),
  loadingSubtitle: document.getElementById("loadingSubtitle"),
  walletResults: document.getElementById("walletResults"),
  networkGraph: document.getElementById("networkGraph"),
  traceNetwork: document.getElementById("traceNetwork"),
  indicators: document.getElementById("indicators"),
  riskPageIndicators: document.getElementById("riskPageIndicators")
};

let latest = null;
let activeSection = "wallet";

function setError(message = "") {
  els.error.textContent = message;
  els.error.style.display = message ? "block" : "none";
}

function isEthereumAddress(value) {
  return /^0x[a-fA-F0-9]{40}$/.test(String(value || "").trim());
}

function formatNumber(value, digits = 2) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "0";
  return n.toLocaleString(undefined, { maximumFractionDigits: digits });
}

function formatGap(seconds) {
  const n = Number(seconds);
  if (!Number.isFinite(n) || n <= 0) return "0";
  const hours = n / 3600;
  return hours >= 1 ? `${hours.toFixed(1)} h` : `${Math.max(1, Math.round(n / 60))} min`;
}

function shortAddress(address) {
  if (!address) return "Unknown";
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

function riskColor(score) {
  const value = Number(score) || 0;
  return value >= 70 ? "#b83b4e" : value >= 40 ? "#a96d13" : "#147a63";
}

function setRisk(score, level) {
  const value = Math.max(0, Math.min(100, Number(score) || 0));
  const color = riskColor(value);
  ["riskScore", "riskLevel", "riskMini", "riskMiniLevel"].forEach(id => {
    const node = document.getElementById(id);
    if (node) node.textContent = id.includes("Mini") || id === "riskScore" ? (id === "riskMiniLevel" ? level || "UNKNOWN" : Math.round(value)) : level || "UNKNOWN";
  });
  const bar = document.getElementById("riskBar");
  if (bar) { bar.style.width = `${value}%`; bar.style.background = color; }
  ["riskScore", "riskLevel", "riskMini"].forEach(id => {
    const node = document.getElementById(id);
    if (node) node.style.color = color;
  });
  const miniLevel = document.getElementById("riskMiniLevel");
  if (miniLevel) miniLevel.style.color = color;
}

function renderIndicators(target, items = []) {
  if (!target) return;
  target.innerHTML = "";
  if (!items.length) {
    const div = document.createElement("div");
    div.className = "indicator";
    div.textContent = "No rule-based risk indicators were triggered.";
    target.appendChild(div);
    return;
  }
  items.slice(0, 8).forEach(text => {
    const div = document.createElement("div");
    div.className = "indicator";
    div.textContent = text;
    target.appendChild(div);
  });
}

function normalizeTrace(trace, target) {
  const nodes = Array.isArray(trace?.nodes) ? trace.nodes : [];
  const edges = Array.isArray(trace?.edges) ? trace.edges : [];
  const nodeMap = new Map();
  nodes.forEach(n => {
    const address = typeof n === "string" ? n : (n.address || n.id || n.wallet);
    if (address) nodeMap.set(address.toLowerCase(), address);
  });
  edges.forEach(e => {
    if (e.from) nodeMap.set(String(e.from).toLowerCase(), e.from);
    if (e.to) nodeMap.set(String(e.to).toLowerCase(), e.to);
  });
  const targetId = String(target || "").toLowerCase();
  if (target && !nodeMap.has(targetId)) nodeMap.set(targetId, target);
  return { nodeMap, edges, targetId };
}

function buildGraph(container, trace, target) {
  if (!container) return;
  container.innerHTML = "";
  const { nodeMap, edges, targetId } = normalizeTrace(trace, target);
  const all = [...nodeMap.values()];
  if (!all.length) {
    container.innerHTML = '<div class="empty-state"><strong>No network loaded</strong>Run a wallet analysis to build the trace graph.</div>';
    return;
  }

  const w = container.clientWidth || 760;
  const h = container.clientHeight || 420;
  const coords = new Map();
  const incoming = [];
  const outgoing = [];

  edges.forEach(edge => {
    const from = String(edge.from || "").toLowerCase();
    const to = String(edge.to || "").toLowerCase();
    if (to === targetId && from !== targetId) incoming.push(from);
    if (from === targetId && to !== targetId) outgoing.push(to);
  });

  const unique = arr => [...new Set(arr)].map(id => nodeMap.get(id)).filter(Boolean);
  const left = unique(incoming).slice(0, 4);
  const right = unique(outgoing).slice(0, 4);
  coords.set(targetId, { x: w * 0.5, y: h * 0.52 });
  left.forEach((id, i) => coords.set(id.toLowerCase(), { x: w * 0.18, y: h * (0.25 + i * 0.18) }));
  right.forEach((id, i) => coords.set(id.toLowerCase(), { x: w * 0.78, y: h * (0.25 + i * 0.18) }));

  const leftovers = all.filter(id => !coords.has(id.toLowerCase()) && id.toLowerCase() !== targetId);
  leftovers.slice(0, 6).forEach((id, i) => {
    coords.set(id.toLowerCase(), { x: w * (0.36 + (i % 2) * 0.28), y: h * (0.78 + Math.floor(i / 2) * 0.12) });
  });

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.classList.add("network-svg");
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  const ns = "http://www.w3.org/2000/svg";
  const defs = document.createElementNS(ns, "defs");
  const marker = document.createElementNS(ns, "marker");
  marker.setAttribute("id", `arrow-${Math.random().toString(36).slice(2)}`);
  marker.setAttribute("viewBox", "0 0 10 10");
  marker.setAttribute("refX", "9"); marker.setAttribute("refY", "5");
  marker.setAttribute("markerWidth", "6"); marker.setAttribute("markerHeight", "6"); marker.setAttribute("orient", "auto");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", "M 0 0 L 10 5 L 0 10 z"); path.setAttribute("fill", "#708078");
  marker.appendChild(path); defs.appendChild(marker); svg.appendChild(defs);

  edges.slice(0, 50).forEach((edge, idx) => {
    const from = coords.get(String(edge.from || "").toLowerCase());
    const to = coords.get(String(edge.to || "").toLowerCase());
    if (!from || !to) return;
    const line = document.createElementNS(ns, "line");
    line.classList.add("network-edge");
    if (String(edge.from || "").toLowerCase() === targetId || String(edge.to || "").toLowerCase() === targetId) line.classList.add("target-edge");
    line.setAttribute("x1", from.x); line.setAttribute("y1", from.y);
    line.setAttribute("x2", to.x); line.setAttribute("y2", to.y);
    line.setAttribute("marker-end", `url(#${marker.id})`);
    svg.appendChild(line);
  });
  container.appendChild(svg);

  coords.forEach((pos, id) => {
    const button = document.createElement("button");
    button.className = "wallet-node";
    if (id === targetId) button.classList.add("target-wallet");
    button.style.left = `${(pos.x / w) * 100}%`;
    button.style.top = `${(pos.y / h) * 100}%`;
    const address = nodeMap.get(id) || id;
    button.innerHTML = `<span class="node-status ${id === targetId ? "" : "connected"}"></span><span>${id === targetId ? "TARGET WALLET" : shortAddress(address)}</span>`;
    button.title = address;
    button.addEventListener("click", () => {
      els.input.value = address;
      showSection("wallet");
      els.input.focus();
    });
    container.appendChild(button);
    const label = document.createElement("div");
    label.className = `network-node-label${id === targetId ? " target" : ""}`;
    label.style.left = `${(pos.x / w) * 100}%`;
    label.style.top = `${(pos.y / h) * 100 + 8}%`;
    label.textContent = id === targetId ? "Investigated wallet" : "Connected wallet";
    container.appendChild(label);
  });
}

function showSection(section) {
  const valid = ["dashboard", "wallet", "trace", "risk", "evidence"];
  activeSection = valid.includes(section) ? section : "wallet";
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  const view = document.getElementById(`view-${activeSection}`);
  if (view) view.classList.add("active");
  document.querySelectorAll(".side-item").forEach(btn => btn.classList.toggle("active", btn.dataset.section === activeSection));
  const meta = {
    dashboard: ["COMMAND CENTER", "Investigation Command Center", "Monitor the current case and move between intelligence workflows."],
    wallet: ["WALLET INTELLIGENCE", "Wallet Investigation", "Analyze on-chain behavior, risk signals and connected fund flows."],
    trace: ["FUND TRACING", "Fund Flow Investigation", "Follow connected wallets and observed transaction paths."],
    risk: ["RISK INTELLIGENCE", "Behavioral Risk Assessment", "Understand what signals contributed to the current risk classification."],
    evidence: ["EVIDENCE & REPORTS", "Investigation Evidence", "Turn the current analysis into an investigator-readable evidence package."]
  }[activeSection];
  document.getElementById("pageEyebrow").textContent = meta[0];
  document.getElementById("pageTitle").textContent = meta[1];
  document.getElementById("pageDescription").textContent = meta[2];
  refreshViews();
}

function populateWallet(data) {
  latest = data;
  const analysis = data.analysis || {};
  const risk = data.risk || {};
  const network = data.network || {};
  els.walletResults.classList.remove("hidden");
  document.getElementById("walletAddress").textContent = data.wallet || "—";
  document.getElementById("investigationTime").textContent = new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});
  document.getElementById("txCount").textContent = formatNumber(analysis.transaction_count, 0);
  document.getElementById("counterparties").textContent = formatNumber(analysis.unique_counterparties, 0);
  document.getElementById("traceDepth").textContent = `${network.depth || 0} HOP${Number(network.depth) === 1 ? "" : "S"}`;
  document.getElementById("edgeCount").textContent = `${Array.isArray(network.edges) ? network.edges.length : 0} network edges`;
  setRisk(risk.risk_score, risk.risk_level);
  renderIndicators(els.indicators, risk.indicators);
  document.getElementById("incoming").textContent = formatNumber(analysis.incoming_transactions, 0);
  document.getElementById("outgoing").textContent = formatNumber(analysis.outgoing_transactions, 0);
  document.getElementById("inflow").textContent = formatNumber(analysis.total_incoming_eth, 3);
  document.getElementById("outflow").textContent = formatNumber(analysis.total_outgoing_eth, 3);
  document.getElementById("avgGap").textContent = formatGap(analysis.average_transaction_gap_seconds);
  const level = risk.risk_level || "UNKNOWN";
  document.getElementById("summaryTitle").textContent = `${level} risk — investigator review recommended`;
  document.getElementById("summary").textContent = `Observed ${formatNumber(analysis.transaction_count,0)} transactions involving ${formatNumber(analysis.unique_counterparties,0)} unique counterparties. The behavior is classified as ${String(level).toLowerCase()} based on the explainable indicators above. This score is an investigative signal, not an automatic fraud determination.`;
  buildGraph(els.networkGraph, network, data.wallet);
  refreshViews();
}

function refreshViews() {
  if (!latest) return;
  const analysis = latest.analysis || {};
  const risk = latest.risk || {};
  const network = latest.network || {};
  document.getElementById("dashRisk").textContent = risk.risk_score != null ? `${risk.risk_score}/100` : "—";
  document.getElementById("dashNetwork").textContent = network.nodes ? `${network.nodes.length} nodes` : "—";
  if (els.traceNetwork) buildGraph(els.traceNetwork, network, latest.wallet);
  document.getElementById("traceSummaryTitle").textContent = `${network.depth || 0}-hop network · ${Array.isArray(network.edges) ? network.edges.length : 0} edges`;
  const traceSummary = document.getElementById("traceSummary");
  traceSummary.innerHTML = `
    <div class="mini-row"><strong>Target wallet</strong><span>${shortAddress(latest.wallet)}</span></div>
    <div class="mini-row"><strong>Connected wallets</strong><span>${formatNumber(analysis.unique_counterparties,0)}</span></div>
    <div class="mini-row"><strong>Trace depth</strong><span>${network.depth || 0} hop</span></div>
    <div class="mini-row"><strong>Observed edges</strong><span>${Array.isArray(network.edges) ? network.edges.length : 0}</span></div>`;
  document.getElementById("riskPageScore").textContent = risk.risk_score != null ? risk.risk_score : "—";
  document.getElementById("riskPageLevel").textContent = risk.risk_level || "NO ANALYSIS";
  renderIndicators(document.getElementById("riskPageIndicators"), risk.indicators || []);
  const interpretation = risk.indicators?.length ? `TRACE-X identified ${risk.indicators.length} observable behavioral indicators. The current classification should be treated as a prioritization signal for investigator review, not as a determination of criminal activity.` : "No indicators are currently available.";
  document.getElementById("riskInterpretation").textContent = `${risk.risk_level || "No"} risk classification`;
  document.getElementById("riskInterpretationText").textContent = interpretation;
  document.getElementById("reportTarget").textContent = latest.wallet || "—";
  document.getElementById("reportGenerated").textContent = new Date().toLocaleString();
  const pill = document.getElementById("reportRiskPill");
  pill.textContent = risk.risk_score != null ? `${risk.risk_level || "UNKNOWN"} · ${risk.risk_score}/100` : "NO ANALYSIS";
  pill.className = `pill${Number(risk.risk_score) >= 70 ? " red" : Number(risk.risk_score) >= 40 ? " amber" : ""}`;
  document.getElementById("reportBehavior").innerHTML = `
    <div class="mini-row"><strong>Transactions</strong><span>${formatNumber(analysis.transaction_count,0)}</span></div>
    <div class="mini-row"><strong>Incoming</strong><span>${formatNumber(analysis.incoming_transactions,0)}</span></div>
    <div class="mini-row"><strong>Outgoing</strong><span>${formatNumber(analysis.outgoing_transactions,0)}</span></div>
    <div class="mini-row"><strong>Total inflow</strong><span>${formatNumber(analysis.total_incoming_eth,3)} ETH</span></div>`;
  const ri = document.getElementById("reportIndicators");
  ri.innerHTML = (risk.indicators || []).length ? risk.indicators.slice(0,6).map(i => `<div class="mini-row"><strong>Signal</strong><span>${i}</span></div>`).join("") : '<div class="empty-state"><strong>No indicators</strong>Run an investigation first.</div>';
  const rt = document.getElementById("reportTimeline");
  rt.innerHTML = `
    <div class="timeline-row"><div class="timeline-time">STEP 01</div><div class="timeline-dot"></div><div class="timeline-card"><strong>Wallet intake</strong><span>${shortAddress(latest.wallet)}</span></div></div>
    <div class="timeline-row"><div class="timeline-time">STEP 02</div><div class="timeline-dot"></div><div class="timeline-card"><strong>Transaction analysis</strong><span>${formatNumber(analysis.transaction_count,0)} transactions evaluated</span></div></div>
    <div class="timeline-row"><div class="timeline-time">STEP 03</div><div class="timeline-dot"></div><div class="timeline-card"><strong>Risk assessment</strong><span>${risk.risk_level || "Unknown"} · ${risk.risk_score ?? "—"}/100</span></div></div>
    <div class="timeline-row"><div class="timeline-time">STEP 04</div><div class="timeline-dot"></div><div class="timeline-card"><strong>Network tracing</strong><span>${network.depth || 0}-hop scope · ${Array.isArray(network.edges) ? network.edges.length : 0} observed edges</span></div></div>`;
}

async function analyzeWallet() {
  const wallet = els.input.value.trim();
  setError("");
  if (!isEthereumAddress(wallet)) {
    setError("Enter a valid 42-character Ethereum wallet address starting with 0x.");
    return;
  }
  els.loading.classList.remove("hidden");
  els.analyze.disabled = true;
  els.walletResults.classList.add("hidden");
  els.loadingTitle.textContent = "Retrieving blockchain evidence";
  els.loadingSubtitle.textContent = "Fetching transactions and building the investigation graph.";
  try {
    const response = await fetch(`${API_BASE}/analyze`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({wallet}) });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.detail || `Analysis failed (${response.status})`);
    populateWallet(payload);
    showSection("wallet");
  } catch (error) {
    setError(error.message || "Unable to connect to the TRACE-X API.");
  } finally {
    els.loading.classList.add("hidden");
    els.analyze.disabled = false;
  }
}

async function copySummary() {
  if (!latest) { alert("Run an analysis first."); return; }
  const a = latest.analysis || {}, r = latest.risk || {}, n = latest.network || {};
  const text = `TRACE-X CASE SUMMARY\nWallet: ${latest.wallet}\nRisk: ${r.risk_level || "UNKNOWN"} (${r.risk_score ?? "—"}/100)\nTransactions: ${a.transaction_count ?? 0}\nCounterparties: ${a.unique_counterparties ?? 0}\nTrace depth: ${n.depth ?? 0} hops\nIndicators:\n${(r.indicators || []).map(x => `- ${x}`).join("\n")}`;
  try { await navigator.clipboard.writeText(text); alert("Case summary copied."); } catch { alert(text); }
}

// Navigation

document.querySelectorAll(".side-item").forEach(button => button.addEventListener("click", () => showSection(button.dataset.section)));
document.querySelectorAll("[data-goto]").forEach(button => button.addEventListener("click", () => showSection(button.dataset.goto)));
els.analyze.addEventListener("click", analyzeWallet);
els.input.addEventListener("keydown", event => { if (event.key === "Enter") analyzeWallet(); });
els.clear.addEventListener("click", () => { els.input.value = ""; setError(""); els.input.focus(); });
document.getElementById("dashboardAnalyze").addEventListener("click", analyzeWallet);
document.getElementById("traceAnalyze").addEventListener("click", async () => { if (!latest) { showSection("wallet"); await analyzeWallet(); } else refreshViews(); });
document.getElementById("printReport").addEventListener("click", () => { if (!latest) { alert("Run an analysis first."); return; } window.print(); });
document.getElementById("copyCaseSummary").addEventListener("click", copySummary);

// Start on wallet view with the known test wallet already filled.
els.input.value = DEFAULT_WALLET;
showSection("wallet");
