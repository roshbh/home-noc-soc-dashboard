"use strict";
const $ = (id) => document.getElementById(id);
const alerts = [];
const escapeHtml = (s) => String(s ?? "").replace(/[&<>"']/g,
  c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let deviceEditing = false;      // don't wipe a name while the user is typing it
let lastDeviceSignature = "";

function addAlert(message, level = "warn") {
  if (alerts.some(a => a.message === message)) return;
  alerts.unshift({ message, level, time: new Date().toLocaleTimeString() });
  renderAlerts();
}
function renderAlerts() {
  $("alerts").innerHTML = alerts.length
    ? alerts.slice(0, 8).map(a => `<li class="${a.level}">${a.time} — ${a.message}</li>`).join("")
    : `<li class="muted">No alerts yet. New devices and outages will appear here.</li>`;
}

/* Demo mode: on GitHub Pages (or ?demo=1) there is no Python backend, so
   monitoring panels show clearly-labelled sample data. Practice Lab and
   Timed Exam are fully functional. Real network data never leaves the
   computer running the local version. */
const DEMO = location.hostname.endsWith(".github.io") ||
  new URLSearchParams(location.search).has("demo");
const DEMO_CITIES = [
  { city: "N. Virginia", x: 27, y: 38, base: 18 },
  { city: "London", x: 49, y: 29, base: 82 },
  { city: "Frankfurt", x: 52, y: 31, base: 91 },
  { city: "Mumbai", x: 68, y: 48, base: 196 },
  { city: "Singapore", x: 76, y: 61, base: 228 },
  { city: "Sydney", x: 88, y: 78, base: 204 }
];
const jitter = base => Math.max(4, Math.round(base + (Math.random() - 0.5) * base * 0.18));
const demoDevices = [
  { ip: "192.168.1.1", mac: "aa:bb:cc:00:00:01", name: "Router (sample)", trusted: true, is_new: false },
  { ip: "192.168.1.24", mac: "aa:bb:cc:00:00:02", name: "Living room TV (sample)", trusted: true, is_new: false },
  { ip: "192.168.1.37", mac: "aa:bb:cc:00:00:03", name: "Work laptop (sample)", trusted: true, is_new: false },
  { ip: "192.168.1.58", mac: "aa:bb:cc:00:00:04", name: "", trusted: false, is_new: true }
];
function demoData(url) {
  if (url.startsWith("/api/status")) return {
    hostname: "demo-computer", os: "Demo mode (sample data)", local_ip: "192.168.1.50",
    gateway: "192.168.1.1", gateway_reachable: true, dns: ["1.1.1.1", "8.8.8.8"],
    internet_up: true, internet_ms: jitter(14),
    security: { firewall: "On", antivirus: "On" },
    connections: { established: 23, sample: [
      { local_port: 52341, remote: "142.250.80.46:443" },
      { local_port: 52355, remote: "140.82.114.4:443" } ] },
    checked_at: new Date().toLocaleTimeString()
  };
  if (url.startsWith("/api/latency/history")) {
    const minutes = parseInt(new URLSearchParams(url.split("?")[1] || "").get("minutes") || "60", 10);
    const now = Date.now() / 1000, points = [], summary = {};
    for (let i = 40; i >= 0; i--) {
      const probes = {};
      DEMO_CITIES.forEach(c => probes[c.city] = jitter(c.base));
      points.push({ ts: now - i * (minutes * 60 / 40), probes });
    }
    DEMO_CITIES.forEach(c => {
      const v = points.map(p => p.probes[c.city]);
      summary[c.city] = { min: Math.min(...v), avg: Math.round(v.reduce((a, b) => a + b) / v.length),
                          max: Math.max(...v), latest: v[v.length - 1], samples: v.length };
    });
    return { minutes, cities: DEMO_CITIES.map(c => c.city), points, summary };
  }
  if (url.startsWith("/api/latency"))
    return { probes: DEMO_CITIES.map(c => ({ city: c.city, x: c.x, y: c.y, ms: jitter(c.base) })) };
  if (url.startsWith("/api/devices")) return { devices: demoDevices };
  if (url.startsWith("/api/speedtest"))
    return { ok: true, download_mbps: 248.6, megabytes: 10, seconds: 0.32 };
  if (url.startsWith("/api/traceroute")) return {
    target: "google.com",
    hops: [ { ip: "192.168.1.1", ms: 2 }, { ip: "10.20.0.1", ms: 9 },
            { ip: "72.14.215.85", ms: 14 }, { ip: "142.250.80.46", ms: 16 } ],
    note: "" };
  throw new Error("Unknown demo endpoint " + url);
}
if (DEMO) document.addEventListener("DOMContentLoaded", () =>
  $("demo-banner")?.classList.remove("hidden"));

async function getJSON(url) {
  if (DEMO) return demoData(url);
  const r = await fetch(url, { cache: "no-store" });
  if (!r.ok) throw new Error(`${url} returned ${r.status}`);
  return r.json();
}
function setStatus(id, text) {
  const el = $(id); el.textContent = text;
  el.classList.toggle("good", /^on$/i.test(text));
  el.classList.toggle("bad", /^off$/i.test(text));
  el.classList.toggle("warn", /unknown/i.test(text));
}

async function refresh() {
  try {
    const [status, latency, devices] = await Promise.all([
      getJSON("/api/status"), getJSON("/api/latency"), getJSON("/api/devices")
    ]);

    $("internet").textContent = status.internet_up ? "● Online" : "● Offline";
    $("internet").className = "big " + (status.internet_up ? "good" : "bad");
    $("internet-ms").textContent = status.internet_up
      ? `${status.internet_ms} ms to 1.1.1.1 (Cloudflare)` : "Cannot reach 1.1.1.1";
    document.body.classList.toggle("outage-mode", !status.internet_up);
    $("outage").classList.toggle("hidden", status.internet_up);
    if (!status.internet_up) addAlert("Internet appears down.", "bad");

    $("local-ip").textContent = status.local_ip;
    $("hostname").textContent = `${status.hostname} · ${status.os}`;
    $("gateway").textContent = status.gateway;
    $("gateway-state").textContent = status.gateway_reachable
      ? "Reachable — your router answered" : "No answer on port 80 (some routers hide this)";
    $("dns").innerHTML = status.dns.length ? status.dns.join("<br>") : "Unknown";
    setStatus("firewall", status.security.firewall);
    setStatus("antivirus", status.security.antivirus);
    $("conn-count").textContent = status.connections.established;
    $("conn-sample").innerHTML = status.connections.sample.length
      ? status.connections.sample.map(c => `<li>local :${c.local_port} → ${c.remote}</li>`).join("")
      : `<li class="muted">No sample available on this OS</li>`;
    $("checked").textContent = status.checked_at;

    // Map probes
    document.querySelectorAll(".probe").forEach(el => el.remove());
    for (const p of latency.probes) {
      const dot = document.createElement("div");
      dot.className = "probe" + (p.ms === null ? " down" : p.ms > 180 ? " slow" : "");
      dot.style.left = p.x + "%"; dot.style.top = p.y + "%";
      dot.innerHTML = `<i></i>${p.city}<br>${p.ms === null ? "no reply" : p.ms + " ms"}`;
      $("map").appendChild(dot);
    }
    $("latency-list").innerHTML = latency.probes.map(p =>
      `<li><strong>${p.city}</strong><br><span class="${p.ms === null ? "bad" : p.ms > 180 ? "warn" : "good"}">${p.ms === null ? "No reply" : p.ms + " ms"}</span></li>`
    ).join("");

    // Devices (with editable friendly names)
    const list = devices.devices;
    list.filter(d => d.is_new).forEach(d =>
      addAlert(`New device seen: ${d.name || d.ip} (${d.mac})`, "bad"));
    const signature = JSON.stringify(list.map(d => [d.ip, d.mac, d.name, d.trusted, d.is_new]));
    if (!deviceEditing && signature !== lastDeviceSignature) {
      lastDeviceSignature = signature;
      $("devices").innerHTML = list.length ? `
        <table><thead><tr><th>Device name</th><th>IP address</th><th>MAC address</th><th></th></tr></thead>
        <tbody>${list.map(d => `<tr>
          <td><div class="device-name">
            <input type="text" maxlength="40" placeholder="Name this device"
              value="${escapeHtml(d.name)}" data-mac="${escapeHtml(d.mac)}"
              aria-label="Name for device ${escapeHtml(d.mac)}">
            <label class="trusted-toggle"><input type="checkbox" data-trusted="${escapeHtml(d.mac)}"
              ${d.trusted ? "checked" : ""}> Trusted</label>
            <button data-save="${escapeHtml(d.mac)}">Save</button>
            <span class="save-note" data-note="${escapeHtml(d.mac)}"></span>
          </div></td>
          <td class="mono">${escapeHtml(d.ip)}</td><td class="mono">${escapeHtml(d.mac)}</td>
          <td>${d.is_new ? '<span class="badge">NEW</span>'
               : d.trusted ? '<span class="trusted-badge">TRUSTED</span>' : ""}</td></tr>`).join("")}</tbody></table>
        <p class="muted">${list.length} device(s) in ARP cache. Names are saved on this computer only. Tip: your router is usually the gateway IP above.</p>`
        : `<p class="muted">No devices in the ARP cache yet. Browse a website or ping your router, then refresh.</p>`;
    }
    refreshHistory();
  } catch (err) {
    addAlert("Dashboard could not refresh: " + err.message, "bad");
  }
}

/* Device naming: save name + trusted flag to the local Python backend */
$("devices").addEventListener("focusin", e => {
  if (e.target.matches("input[type='text']")) deviceEditing = true;
});
$("devices").addEventListener("focusout", e => {
  if (e.target.matches("input[type='text']")) deviceEditing = false;
});
$("devices").addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.matches("input[data-mac]")) {
    document.querySelector(`[data-save="${CSS.escape(e.target.dataset.mac)}"]`)?.click();
  }
});
$("devices").addEventListener("click", async e => {
  const btn = e.target.closest("[data-save]");
  if (!btn) return;
  const mac = btn.dataset.save;
  const name = document.querySelector(`input[data-mac="${CSS.escape(mac)}"]`)?.value ?? "";
  const trusted = document.querySelector(`input[data-trusted="${CSS.escape(mac)}"]`)?.checked ?? false;
  const note = document.querySelector(`[data-note="${CSS.escape(mac)}"]`);
  btn.disabled = true;
  try {
    if (DEMO) {
      const d = demoDevices.find(x => x.mac === mac);
      if (d) { d.name = name; d.trusted = trusted; d.is_new = false; }
      if (note) note.textContent = "✓ Saved (demo)";
      deviceEditing = false; lastDeviceSignature = "";
      setTimeout(refresh, 400);
      btn.disabled = false;
      return;
    }
    const r = await fetch("/api/devices/name", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mac, name, trusted })
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || `save failed (${r.status})`);
    if (note) note.textContent = "✓ Saved";
    deviceEditing = false;
    lastDeviceSignature = "";  // force a clean re-render with the saved name
    setTimeout(refresh, 600);
  } catch (err) {
    if (note) { note.textContent = err.message; note.style.color = "var(--bad)"; }
    addAlert("Could not save device name: " + err.message, "bad");
  }
  btn.disabled = false;
});

/* Latency history chart */
const CITY_COLORS = {
  "N. Virginia": "#22d3ee", "London": "#4ade80", "Frankfurt": "#fbbf24",
  "Mumbai": "#fb7185", "Singapore": "#a78bfa", "Sydney": "#f472b6"
};
let historyData = null;
let historyCities = new Set(JSON.parse(localStorage.getItem("noc-history-cities") || "null")
  || Object.keys(CITY_COLORS));
$("history-range").value = localStorage.getItem("noc-history-range") || "60";
$("history-range").addEventListener("change", e => {
  localStorage.setItem("noc-history-range", e.target.value);
  refreshHistory();
});

async function refreshHistory() {
  try {
    historyData = await getJSON("/api/latency/history?minutes=" + $("history-range").value);
    renderHistory();
  } catch (err) { /* history is best-effort; live cards already reported errors */ }
}

function renderHistory() {
  if (!historyData) return;
  const { cities, points, summary } = historyData;
  $("history-legend").innerHTML = cities.map(city => `
    <label><input type="checkbox" data-city="${escapeHtml(city)}"
      ${historyCities.has(city) ? "checked" : ""}>
      <span class="swatch" style="background:${CITY_COLORS[city] || "#fff"}"></span>${escapeHtml(city)}</label>`).join("");
  $("history-legend").querySelectorAll("input[data-city]").forEach(box =>
    box.addEventListener("change", () => {
      box.checked ? historyCities.add(box.dataset.city) : historyCities.delete(box.dataset.city);
      localStorage.setItem("noc-history-cities", JSON.stringify([...historyCities]));
      drawHistoryChart();
    }));
  $("history-empty").classList.toggle("hidden", points.length > 1);
  const rows = cities.filter(c => summary[c]).map(c => {
    const s = summary[c];
    return `<tr><td><span class="swatch" style="background:${CITY_COLORS[c]};display:inline-block;width:12px;height:4px;border-radius:2px"></span> ${escapeHtml(c)}</td>
      <td>${s.latest} ms</td><td>${s.min} ms</td><td>${s.avg} ms</td><td>${s.max} ms</td><td>${s.samples}</td></tr>`;
  }).join("");
  $("history-stats").innerHTML = rows ? `
    <table><thead><tr><th>City</th><th>Latest</th><th>Min</th><th>Average</th><th>Max</th><th>Samples</th></tr></thead>
    <tbody>${rows}</tbody></table>` : "";
  drawHistoryChart();
}

function drawHistoryChart() {
  const canvas = $("history-chart");
  if (!canvas || !historyData) return;
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth, height = canvas.clientHeight;
  canvas.width = width * dpr; canvas.height = height * dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);
  const points = historyData.points;
  const pad = { l: 48, r: 12, t: 12, b: 28 };
  const plotW = width - pad.l - pad.r, plotH = height - pad.t - pad.b;
  const cities = historyData.cities.filter(c => historyCities.has(c));
  const values = points.flatMap(p => cities.map(c => p.probes[c]).filter(v => v != null));
  if (points.length < 2 || !values.length) {
    ctx.fillStyle = "#9db8cf"; ctx.font = "14px system-ui";
    ctx.fillText("Collecting latency history…", pad.l, pad.t + 24);
    return;
  }
  const maxY = Math.max(50, Math.ceil(Math.max(...values) * 1.15 / 50) * 50);
  const t0 = points[0].ts, t1 = Math.max(points[points.length - 1].ts, t0 + 60);
  const x = ts => pad.l + (ts - t0) / (t1 - t0) * plotW;
  const y = ms => pad.t + plotH - (ms / maxY) * plotH;
  // Grid + y-axis labels
  ctx.font = "11px system-ui";
  for (let i = 0; i <= 4; i++) {
    const ms = Math.round(maxY * i / 4), yy = y(ms);
    ctx.strokeStyle = "rgba(255,255,255,.09)";
    ctx.beginPath(); ctx.moveTo(pad.l, yy); ctx.lineTo(width - pad.r, yy); ctx.stroke();
    ctx.fillStyle = "#9db8cf"; ctx.textAlign = "right";
    ctx.fillText(ms + " ms", pad.l - 6, yy + 4);
  }
  // X-axis time labels (start / middle / end)
  ctx.textAlign = "center";
  [t0, (t0 + t1) / 2, t1].forEach(ts => {
    const label = new Date(ts * 1000).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    ctx.fillText(label, Math.min(Math.max(x(ts), pad.l + 24), width - pad.r - 24), height - 8);
  });
  // One line per selected city; gaps where a probe got no reply
  for (const city of cities) {
    ctx.strokeStyle = CITY_COLORS[city] || "#fff";
    ctx.lineWidth = 2; ctx.beginPath();
    let pen = false;
    for (const p of points) {
      const v = p.probes[city];
      if (v == null) { pen = false; continue; }
      pen ? ctx.lineTo(x(p.ts), y(v)) : ctx.moveTo(x(p.ts), y(v));
      pen = true;
    }
    ctx.stroke();
  }
}
window.addEventListener("resize", drawHistoryChart);

/* One-click tools */
$("speed-btn").addEventListener("click", async (e) => {
  e.target.disabled = true; $("speed-result").textContent = "Testing download speed…";
  try {
    const r = await getJSON("/api/speedtest");
    $("speed-result").innerHTML = r.ok
      ? `<strong class="good">${r.download_mbps} Mbps</strong> download (${r.megabytes} MB in ${r.seconds}s). Wi-Fi, distance from router, and other users all affect this.`
      : `<span class="bad">Speed test failed:</span> ${r.error}`;
  } catch (err) { $("speed-result").textContent = "Speed test failed: " + err.message; }
  e.target.disabled = false;
});
$("trace-btn").addEventListener("click", async (e) => {
  e.target.disabled = true; $("trace-result").textContent = "Tracing route… this can take a while.";
  try {
    const r = await getJSON("/api/traceroute?target=" + encodeURIComponent($("trace-target").value));
    $("trace-result").innerHTML = r.hops.length
      ? `<p>Route to <strong>${r.target}</strong>:</p><ol>` +
        r.hops.map(h => `<li class="mono">${h.ip} ${h.ms === null ? "(no reply)" : "— " + h.ms + " ms"}</li>`).join("") + "</ol>" +
        `<p class="muted">Hop 1 is normally your router. Later hops are your ISP, then the wider internet.</p>`
      : r.note;
  } catch (err) { $("trace-result").textContent = "Traceroute failed: " + err.message; }
  e.target.disabled = false;
});

/* Theme + refresh */
$("theme").addEventListener("change", e => {
  document.body.dataset.theme = e.target.value;
  localStorage.setItem("noc-theme", e.target.value);
});
document.body.dataset.theme = localStorage.getItem("noc-theme") || "cyan";
$("theme").value = document.body.dataset.theme;
$("refresh").addEventListener("click", refresh);
setInterval(() => $("clock").textContent = new Date().toLocaleTimeString(), 1000);
setInterval(refresh, 15000);

/* Learn mode — written for A+ Domain 2 / CCNA study */
const LESSONS = {
  "Ping & latency": `<strong>Ping</strong> sends ICMP echo requests to test reachability. <strong>Latency</strong> is the round-trip time in milliseconds (ms). Under ~30 ms feels instant; 150+ ms is noticeable on calls and games. Distance matters: light in fiber still takes time, so Sydney will always be slower from North Carolina than Virginia.`,
  "DNS (port 53)": `<strong>DNS</strong> translates names like <span class="mono">google.com</span> into IP addresses, using <strong>UDP/TCP port 53</strong>. Classic symptom: websites fail by name but <span class="mono">ping 8.8.8.8</span> works — that points to DNS, not the internet connection.`,
  "Ports to memorize": `<strong>20/21</strong> FTP · <strong>22</strong> SSH · <strong>23</strong> Telnet (insecure) · <strong>25</strong> SMTP · <strong>53</strong> DNS · <strong>67/68</strong> DHCP · <strong>80</strong> HTTP · <strong>110</strong> POP3 · <strong>143</strong> IMAP · <strong>443</strong> HTTPS · <strong>3389</strong> RDP. A port is like an apartment number: the IP finds the building, the port finds the service.`,
  "IP, gateway & subnet": `Your <strong>private IP</strong> (often 192.168.x.x) works only inside your home. The <strong>default gateway</strong> is your router — the exit door to other networks. A <strong>/24</strong> subnet (255.255.255.0) gives 254 usable host addresses. If your PC shows <strong>169.254.x.x</strong>, DHCP failed and it gave itself an APIPA address.`,
  "DHCP & ARP": `<strong>DHCP</strong> (ports 67/68) automatically gives your device an IP, gateway, and DNS. <strong>ARP</strong> maps an IP address to a MAC address on your local network — the device list above comes from your ARP cache. New MAC = new device = worth investigating in a SOC.`,
  "Traceroute": `<strong>Traceroute</strong> (tracert on Windows) reveals each router hop toward a destination by increasing the packet TTL one step at a time. It answers: "Where does the path break — my router, my ISP, or farther away?" That is core NOC troubleshooting.`
};
const learnButtons = $("learn-buttons");
Object.keys(LESSONS).forEach((name, i) => {
  const b = document.createElement("button");
  b.textContent = name;
  b.addEventListener("click", () => {
    learnButtons.querySelectorAll("button").forEach(x => x.classList.remove("active"));
    b.classList.add("active");
    $("learn-body").innerHTML = LESSONS[name];
  });
  learnButtons.appendChild(b);
  if (i === 0) b.click();
});

/* Incident drill */
const SCENARIOS = [
  { text: "The whole dashboard screen turns red. Nobody at home can browse.",
    evidence: ["Gateway 192.168.1.1 replies to ping", "Ping 1.1.1.1 times out", "Router internet light is red"],
    answer: "isp", why: "Your LAN and router work, but traffic cannot leave the house — that is the ISP/WAN side. Check the modem/ONT, then call the ISP." },
  { text: "One laptop cannot open any website. Phones on the same Wi-Fi work fine.",
    evidence: ["Laptop IP address: 169.254.44.10", "Gateway field is blank", "Other devices browse normally"],
    answer: "pc", why: "169.254.x.x is an APIPA self-assigned address: this PC failed to get DHCP. Renew the lease (ipconfig /release, /renew) or check its Wi-Fi connection." },
  { text: "Users say 'the internet is down', but your monitoring says otherwise.",
    evidence: ["Ping 8.8.8.8 succeeds", "Ping google.com fails: 'could not find host'", "Gateway replies normally"],
    answer: "dns", why: "IP connectivity works; name resolution fails. That is DNS (port 53). Check the DNS server settings or try 1.1.1.1 / 8.8.8.8." },
  { text: "Every device lost connection at the same moment, including wired ones.",
    evidence: ["Ping to gateway 192.168.1.1 times out", "Wi-Fi network name disappeared", "Router power light is off"],
    answer: "router", why: "Even the local gateway is unreachable and the SSID vanished — the router itself is down. Check power, then reboot it." },
  { text: "A NEW device alert appears at 2:00 AM. Nobody in the house added a device.",
    evidence: ["New MAC address in ARP cache", "Device IP: 192.168.1.87", "Wi-Fi password has not changed in 3 years"],
    answer: "router", why: "Treat it as a possible intruder on your LAN: check the router's client list, change the Wi-Fi password (WPA2/WPA3), and review connected devices. The fix lives at the router/gateway." }
];
let drillIndex = Math.floor(Math.random() * SCENARIOS.length), drillScore = 0, drillTotal = 0, drillLocked = false;
function showDrill() {
  const s = SCENARIOS[drillIndex];
  drillLocked = false;
  $("drill-scenario").textContent = s.text;
  $("drill-evidence").innerHTML = s.evidence.map(e => `<li>${e}</li>`).join("");
  $("drill-feedback").textContent = "Check the evidence, then decide: where is the problem?";
}
document.querySelectorAll("[data-answer]").forEach(btn => btn.addEventListener("click", () => {
  if (drillLocked) return;
  drillLocked = true; drillTotal++;
  const s = SCENARIOS[drillIndex], correct = btn.dataset.answer === s.answer;
  if (correct) drillScore++;
  $("drill-feedback").innerHTML = `<strong class="${correct ? "good" : "bad"}">${correct ? "✅ Correct." : "❌ Not quite."}</strong> ${s.why}`;
  $("drill-score").textContent = `${drillScore} / ${drillTotal}`;
}));
$("drill-next").addEventListener("click", () => {
  drillIndex = (drillIndex + 1 + Math.floor(Math.random() * (SCENARIOS.length - 1))) % SCENARIOS.length;
  showDrill();
});
showDrill();
refresh();
