/* Shared renderer for the interactive CVs. Each CV folder loads its own
   config.js first, which sets window.CV_CONFIG:
     file          the YAML to load (default "cv.yaml")
     hiddenFields  header fields not shown on the page, e.g. ["phone"]
     tagGroups     keyword groups for the skill filter
     banner        the figures under the header                      */
const {
  file: CV_FILE = "cv.yaml",
  hiddenFields: HIDDEN_FIELDS = [],
  tagGroups: TAG_GROUPS = {},
  banner: BANNER = [],
} = window.CV_CONFIG || {};

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/* Minimal inline markdown: **bold**, *italic*, [text](url). */
const md = s => esc(s)
  .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
  .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
  .replace(/\*([^*]+)\*/g, "<em>$1</em>");
const plain = s => String(s).replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, "");
const titleize = k => k.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()).replace(/\b(And|Of|The)\b/g, w => w.toLowerCase());
const slug = k => k.replace(/[^a-z0-9]+/gi, "-").toLowerCase();

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function parseDate(d) {
  if (d == null || /present/i.test(d)) return new Date();
  const [y, m] = String(d).split("-").map(Number);
  return new Date(y, (m || 1) - 1, 1);
}
function fmtDate(d) {
  if (d == null) return "";
  if (/present/i.test(d)) return "Present";
  const [y, m] = String(d).split("-");
  return m ? `${MONTHS[+m - 1]} ${y}` : y;
}
function duration(a, b) {
  const s = parseDate(a), e = parseDate(b);
  let months = (e.getFullYear() - s.getFullYear()) * 12 + e.getMonth() - s.getMonth() + 1;
  const y = Math.floor(months / 12), m = months % 12;
  return [y && `${y} yr${y > 1 ? "s" : ""}`, m && `${m} mo`].filter(Boolean).join(" ");
}

/* Whole years from a YAML date until today (for banner figures). */
function yearsSince(d) { return Math.floor((new Date() - parseDate(d)) / (365.25 * 864e5)); }

const ICON = {
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.4V9h3.4v1.6c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2zM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zM7.1 20.5H3.6V9h3.5v11.5zM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0z"/></svg>',
  github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3"/></svg>',
};
const SOCIAL_URL = {
  linkedin: u => `https://www.linkedin.com/in/${u}`,
  github: u => `https://github.com/${u}`,
  xing: u => `https://www.xing.com/profile/${u}`,
};

function tagsFor(text) {
  const t = plain(text), out = [];
  for (const group of Object.values(TAG_GROUPS))
    for (const [tag, pats] of Object.entries(group))
      if (pats.some(p => p.test(t))) out.push(tag);
  return out;
}

/* Split a leading "**2020–2022:**" period off a highlight. */
function splitYear(h) {
  const m = String(h).match(/^\*\*([^*]+?):?\*\*:?\s*(.*)$/s);
  return m ? [m[1].replace(/:$/, ""), m[2]] : [null, h];
}

function render(data) {
  const cv = data.cv, S = cv.sections || {};
  document.title = `${cv.name} — CV`;
  const app = document.getElementById("app");
  const initials = cv.name.split(/\s+/).map(w => w[0]).join("").slice(0, 2);
  let html = "";

  // ---- Hero
  const contacts = [];
  if (cv.location) contacts.push(`<span>${ICON.pin}${esc(cv.location)}</span>`);
  if (cv.email) contacts.push(`<span>${ICON.mail}<a href="mailto:${esc(cv.email)}">${esc(cv.email)}</a> <button class="copy no-print" data-copy="${esc(cv.email)}" title="Copy email">copy</button></span>`);
  if (cv.phone && !HIDDEN_FIELDS.includes("phone")) {
    const p = String(cv.phone);
    const pretty = p.replace(/^\+49(\d{3})(\d+)$/, "+49 $1 $2");
    contacts.push(`<span>${ICON.phone}<a href="tel:${esc(p)}">${esc(pretty)}</a></span>`);
  }
  for (const s of cv.social_networks || []) {
    const k = s.network.toLowerCase(), url = (SOCIAL_URL[k] || (u => u))(s.username);
    contacts.push(`<a href="${esc(url)}" target="_blank" rel="noopener">${ICON[k] || ""}${esc(s.network)}</a>`);
  }
  html += `<header class="hero">
    <div class="avatar" aria-hidden="true">${esc(initials)}</div>
    <div><h1>${esc(cv.name)}</h1>
      ${cv.headline ? `<div class="headline">${esc(cv.headline)}</div>` : ""}
      <div class="contacts">${contacts.join("")}</div></div>
  </header>`;

  // ---- Stats banner (the "banner" setting in config.js)
  const jobsKey = Object.keys(S).find(k => /experience/i.test(k));
  const jobs = jobsKey ? S[jobsKey] : [];
  if (jobs.length) {
    const stats = BANNER.map(b => [typeof b.value === "function" ? b.value(jobs) : b.value, b.label]);
    html += `<div class="stats">${stats.map(([v, l]) => `<div class="stat"><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join("")}</div>`;
  }

  const nav = [];
  const sectionCard = (key, inner) => { nav.push(key); return `<section class="card" id="${slug(key)}"><h2>${esc(titleize(key))}</h2>${inner}</section>`; };

  // ---- Summary
  if (S.summary) html += sectionCard("summary", S.summary.map(p => `<p style="margin:0 0 .5rem">${md(p)}</p>`).join(""));

  // ---- Skill filter (experience items and open source entries)
  const ossKey = Object.keys(S).find(k => /open_source/i.test(k));
  const ossText = o => `${o.name || ""} ${o.summary || ""} ${(o.highlights || []).join(" ")}`;
  if (jobs.length) {
    const counts = {};
    const taggable = [...jobs.flatMap(j => j.highlights || []), ...(ossKey ? S[ossKey].map(ossText) : [])];
    taggable.forEach(h => tagsFor(h).forEach(t => counts[t] = (counts[t] || 0) + 1));
    let chips = "";
    for (const [g, tags] of Object.entries(TAG_GROUPS)) {
      const present = Object.keys(tags).filter(t => counts[t]);
      if (!present.length) continue;
      chips += `<div class="group-label">${esc(g)}</div>` +
        present.map(t => `<button class="chip" data-tag="${esc(t)}">${esc(t)}<small>${counts[t]}</small></button>`).join("");
    }
    nav.push("skills");
    html += `<section class="card no-print" id="skills"><h2>Explore by skill</h2>
      <div class="filter-bar">${chips}</div>
      <div class="filter-hint" id="hint">Select one or more skills to highlight matching experience and projects.</div></section>`;
  }

  // ---- Experience timeline
  if (jobs.length) {
    const inner = jobs.map((j, i) => {
      const items = (j.highlights || []).map(h => {
        const [yr, rest] = splitYear(h), tags = tagsFor(h);
        return `<li data-tags="${esc(tags.join("|"))}">${yr ? `<span class="yr">${esc(yr)}</span> ` : ""}${md(rest)}
          ${tags.length ? `<div class="tags">${tags.map(t => `<span class="tag" data-tag="${esc(t)}">${esc(t)}</span>`).join("")}</div>` : ""}</li>`;
      }).join("");
      return `<div class="job${i > 0 ? " collapsed" : ""}">
        <div class="job-head" role="button" tabindex="0" aria-expanded="${i === 0}">
          <div><h3>${esc(j.position)}</h3><div class="company">${esc(j.company)}</div>
            <div class="toggle">${i > 0 ? "▸ Show details" : "▾ Hide details"} · ${(j.highlights || []).length} item${(j.highlights || []).length > 1 ? "s" : ""}</div></div>
          <div class="job-meta">${fmtDate(j.start_date)} – ${fmtDate(j.end_date)}<span class="dur">${duration(j.start_date, j.end_date)}</span><br>${esc(j.location || "")}</div>
        </div><ul>${items}</ul></div>`;
    }).join("");
    html += sectionCard(jobsKey, inner);
  }

  // ---- Open source (name + summary entries)
  if (ossKey) {
    html += sectionCard(ossKey, S[ossKey].map(o => { const tags = tagsFor(ossText(o)); return `<div class="oss" data-tags="${esc(tags.join("|"))}">
      <div class="oss-name">${ICON.github}${md(o.name)}</div>
      ${o.summary ? `<div class="oss-sum">${md(o.summary)}</div>` : ""}
      ${tags.length ? `<div class="tags oss-tags">${tags.map(t => `<span class="tag" data-tag="${esc(t)}">${esc(t)}</span>`).join("")}</div>` : ""}
      ${(o.highlights || []).length ? `<ul class="list">${o.highlights.map(h => `<li>${md(h)}</li>`).join("")}</ul>` : ""}
    </div>`; }).join(""));
  }

  // ---- Education
  if (S.education) {
    html += sectionCard("education", S.education.map(e => `<div class="edu">
      <div class="years">${esc(e.start_date ?? "")}${e.end_date ? "–" + esc(e.end_date) : ""}</div>
      <div><div class="deg"><span class="field">${esc(e.area || "")}</span>${e.area && e.degree ? " · " : ""}<span class="degree">${esc(e.degree || "")}</span></div><div class="inst">${md(e.institution)}</div>${(e.highlights || []).map(h => `<div class="inst">${md(h)}</div>`).join("")}</div>
    </div>`).join(""));
  }

  // ---- Remaining simple list sections, in YAML order
  const done = new Set(["summary", "education", jobsKey, ossKey]);
  const rest = Object.keys(S).filter(k => !done.has(k));
  const listCard = k => sectionCard(k, Array.isArray(S[k])
    ? `<ul class="list">${S[k].map(x => `<li>${typeof x === "string" ? md(x) : x.label ? `<strong>${md(x.label)}:</strong> ${md(x.details || "")}` : md(x.name || JSON.stringify(x))}</li>`).join("")}</ul>`
    : `<p>${md(S[k])}</p>`);
  for (let i = 0; i < rest.length; i += 2) {
    html += rest[i + 1] ? `<div class="two-col" style="margin-bottom:1.25rem">${listCard(rest[i])}${listCard(rest[i + 1])}</div>` : listCard(rest[i]);
  }

  app.innerHTML = html;
  document.getElementById("nav").innerHTML = nav.map(k => `<a href="#${slug(k)}">${esc(titleize(k).replace(/Technical Work /, "").replace(/ Contributions/, ""))}</a>`).join("");
  wire();
}

function wire() {
  // Expand / collapse jobs
  document.querySelectorAll(".job-head").forEach(h => {
    const toggle = () => {
      const job = h.parentElement, c = job.classList.toggle("collapsed");
      h.setAttribute("aria-expanded", !c);
      const t = h.querySelector(".toggle");
      t.textContent = t.textContent.replace(/^[▸▾] (Show|Hide)/, c ? "▸ Show" : "▾ Hide");
    };
    h.addEventListener("click", toggle);
    h.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
  });

  // Skill filtering (OR across selected tags)
  const selected = new Set();
  const apply = () => {
    document.querySelectorAll(".chip").forEach(c => c.classList.toggle("on", selected.has(c.dataset.tag)));
    document.body.classList.toggle("filtering", selected.size > 0);
    let n = 0;
    document.querySelectorAll(".job").forEach(job => {
      let any = false;
      job.querySelectorAll("li").forEach(li => {
        const m = li.dataset.tags.split("|").some(t => selected.has(t));
        li.classList.toggle("match", m); if (m) { any = true; n++; }
      });
      job.classList.toggle("nomatch", selected.size > 0 && !any);
      if (selected.size && any) job.classList.remove("collapsed");
    });
    document.querySelectorAll("section.card").forEach(sec => {
      const js = sec.querySelectorAll(".job");
      sec.classList.toggle("nomatch", js.length > 0 && [...js].every(j => j.classList.contains("nomatch")));
    });
    document.querySelectorAll(".oss").forEach(o => {
      const m = o.dataset.tags.split("|").some(t => selected.has(t));
      o.classList.toggle("match", m); if (m) n++;
    });
    document.getElementById("hint").innerHTML = selected.size
      ? `${n} matching item${n !== 1 ? "s" : ""} · <a href="#" id="clear">clear filter</a>`
      : "Select one or more skills to highlight matching experience and projects.";
    const clr = document.getElementById("clear");
    if (clr) clr.onclick = e => { e.preventDefault(); selected.clear(); apply(); };
    history.replaceState(null, "", selected.size ? "#skills=" + [...selected].map(encodeURIComponent).join(",") : location.pathname);
  };
  document.addEventListener("click", e => {
    const el = e.target.closest("[data-tag]");
    if (!el) return;
    const t = el.dataset.tag;
    selected.has(t) ? selected.delete(t) : selected.add(t);
    apply();
    if (el.classList.contains("tag")) document.getElementById("skills").scrollIntoView();
  });
  // Shareable filter link: #skills=BMW,Bootloader%20%2F%20FBL
  const m = location.hash.match(/^#skills=(.+)$/);
  if (m) { m[1].split(",").map(decodeURIComponent).forEach(t => selected.add(t)); apply(); }

  // Copy buttons
  document.querySelectorAll("[data-copy]").forEach(b => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "copied ✓"; setTimeout(() => b.textContent = "copy", 1500); } catch {}
  }));

  // Active nav link on scroll
  const links = [...document.querySelectorAll("#nav a")];
  const obs = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) links.forEach(l => l.classList.toggle("active", l.getAttribute("href") === "#" + en.target.id));
  }), { rootMargin: "-30% 0px -60% 0px" });
  document.querySelectorAll("section.card").forEach(s => obs.observe(s));
}

// Theme
const root = document.documentElement;
const saved = localStorage.getItem("theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
root.dataset.theme = saved;
const setLabel = () => document.getElementById("theme-label").textContent = root.dataset.theme === "dark" ? "Light" : "Dark";
setLabel();
document.getElementById("theme").onclick = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("theme", root.dataset.theme);
  setLabel();
};

document.getElementById("src-link").href = CV_FILE;
fetch(CV_FILE, { cache: "no-cache" })
  .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); document.getElementById("updated").textContent = r.headers.get("last-modified") ? new Date(r.headers.get("last-modified")).toLocaleDateString() : new Date().toLocaleDateString(); return r.text(); })
  .then(t => {
    render(jsyaml.load(t));
    // Content arrives after load, so jump to a #section link ourselves.
    const target = location.hash.length > 1 && !location.hash.startsWith("#skills=") && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) target.scrollIntoView();
  })
  .catch(err => {
    const e = document.getElementById("error");
    e.style.display = "block";
    e.innerHTML = `Could not load <code>${CV_FILE}</code>: ${esc(err.message)}.<br>
      If you opened this file directly from disk, serve it instead: <code>python3 -m http.server</code> and open <code>http://localhost:8000</code>.`;
  });
