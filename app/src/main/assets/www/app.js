/* Noma – free offline assistant for Zimbabwean primary school teachers. */
(function () {
  "use strict";
  const D = window.NOMA_DATA;
  const KEY = "noma.v1";
  const NATIVE = window.NomaAndroid || null;

  // ---------- helpers ----------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const parse = (s) => { const [y, m, d] = String(s).split("-").map(Number); return new Date(y, (m || 1) - 1, d || 1); };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const fmt = (d) => { if (typeof d === "string") d = parse(d); return d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear(); };
  const today = () => iso(new Date());
  const gradeLabel = (g) => (/ECD/.test(g) ? g : "Grade " + g);
  const subjectLabel = (s) => (s.subject === "Indigenous Language" && s.language ? s.language : s.subject);

  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let a = hash(seed); return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function pick(arr, n, r) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); }

  // ---------- state ----------
  function defaultYear() { const d = new Date(); return d.getMonth() >= 10 ? d.getFullYear() + 1 : d.getFullYear(); }
  function defaultTerms(y) {
    return [
      { start: y + "-01-13", end: y + "-04-09" },
      { start: y + "-05-11", end: y + "-08-06" },
      { start: y + "-09-08", end: y + "-12-03" }
    ];
  }
  function defaultTimetable() {
    return {
      periods: ["07:30–08:00", "08:00–08:35", "08:35–09:10", "09:10–09:45", "09:45–10:15 Break", "10:15–10:50", "10:50–11:25", "11:25–12:00", "12:00–12:35"],
      cells: {}
    };
  }
  function defaults() {
    const y = defaultYear();
    return {
      profile: { title: "", name: "", school: "", district: "", province: "", grade: "4", className: "", head: "" },
      year: y, terms: defaultTerms(y), schemes: [], lessons: [], learners: [], attendance: {}, assessments: [],
      timetable: defaultTimetable(), customTopics: {}, comments: {}, onboarded: false
    };
  }
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === "object") return Object.assign(defaults(), s); } catch (e) { /* ignore */ }
    return defaults();
  }
  let S = load();
  let saveTimer = null;
  function save(now) {
    clearTimeout(saveTimer);
    const run = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast("Could not save: storage full?"); } };
    if (now) run(); else saveTimer = setTimeout(run, 300);
  }
  window.addEventListener("pagehide", () => save(true));
  document.addEventListener("visibilitychange", () => { if (document.hidden) save(true); });

  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200); }

  // ---------- term logic ----------
  function termWeeks(t) {
    const term = S.terms[t - 1]; if (!term || !term.start || !term.end) return [];
    const start = parse(term.start), end = parse(term.end);
    let fri = addDays(start, (5 - start.getDay() + 7) % 7);
    const out = [];
    while (addDays(fri, -4) <= end && out.length < 20) { out.push(iso(fri > end ? end : fri)); fri = addDays(fri, 7); }
    return out;
  }
  function termOf(dateStr) {
    for (let i = 0; i < 3; i++) {
      const t = S.terms[i]; if (!t) continue;
      if (dateStr >= t.start && dateStr <= t.end) {
        const week = Math.floor((parse(dateStr) - parse(t.start)) / 864e5 / 7) + 1;
        return { term: i + 1, week, total: termWeeks(i + 1).length, inTerm: true };
      }
    }
    for (let i = 0; i < 3; i++) { const t = S.terms[i]; if (t && dateStr < t.start) return { term: i + 1, inTerm: false, startsIn: Math.ceil((parse(t.start) - parse(dateStr)) / 864e5) }; }
    return { term: 3, inTerm: false };
  }

  // ---------- scheme generation ----------
  function topicsFor(subject, grade) {
    const custom = S.customTopics[subject + "|" + grade];
    if (custom && custom.length) return custom;
    return D.topicsFor(subject, grade);
  }
  function aimsFor(subject) {
    return "Learners should be helped to:\n1. develop knowledge, skills and values in " + subject + ".\n2. apply what they learn to everyday life in their homes and communities.\n3. appreciate their heritage and develop Unhu/Ubuntu/Vumunhu.\n4. develop critical thinking, problem solving, communication and collaboration skills.";
  }
  function objectivesFor(subject, sub, r) {
    const pool = D.OBJECTIVES[subject] || D.OBJECTIVES["Heritage-Social Studies"];
    const s = sub.charAt(0).toLowerCase() + sub.slice(1);
    return "By the end of the week learners should be able to:\n" + pick(pool, 3, r).map((o, i) => (i + 1) + ". " + o.replace("{s}", s)).join("\n");
  }
  function makeRow(subject, grade, topic, subs, weekEnding, r) {
    const media = D.MEDIA[subject] || D.MEDIA["English"];
    const methods = D.METHODS[subject] || D.METHODS["English"];
    return {
      id: uid(), weekEnding, topic, content: subs.join("; "),
      objectives: objectivesFor(subject, subs[0] || topic, r),
      competencies: pick(D.COMPETENCIES, 3, r).join(", "),
      methods: pick(methods, 3, r).join(", "),
      media: pick(media, 3, r).join(", "),
      refs: subject + " Syllabus (" + gradeLabel(grade) + "), MoPSE\n" + gradeLabel(grade) + " Learner's Book, pp. ___\nTeacher's Guide",
      evaluation: ""
    };
  }
  function generateScheme(opts) {
    const { grade, subject, term, language } = opts;
    const weeks = termWeeks(term);
    const all = topicsFor(subject, grade);
    const per = Math.ceil(all.length / 3) || 1;
    let mine = all.slice((term - 1) * per, term * per);
    if (!mine.length) mine = all.slice(-per);
    const units = [];
    mine.forEach(([t, subs]) => (subs && subs.length ? subs : [t]).forEach((s) => units.push({ topic: t, sub: s })));
    const r = rng(subject + grade + term + S.year + (opts.seed || ""));
    const rows = [];
    const revision = weeks.length >= 4 ? 1 : 0;
    const teach = weeks.length - revision;
    const buckets = Array.from({ length: Math.max(teach, 0) }, () => []);
    units.forEach((u, k) => buckets[Math.min(teach - 1, Math.floor((k * teach) / units.length))].push(u));
    let lastTaught = units.length ? [units[0]] : [];
    for (let i = 0; i < teach; i++) {
      const consolidate = !buckets[i].length;
      const slice = consolidate ? lastTaught : buckets[i];
      if (!consolidate) lastTaught = slice;
      const topics = Array.from(new Set(slice.map((u) => u.topic)));
      const subs = slice.map((u) => u.sub);
      const row = makeRow(subject, grade, topics.join(" / ") || "Topic", subs.length ? subs : ["Topic work"], weeks[i], r);
      if (consolidate) { row.content = "Consolidation, practice and remediation: " + row.content; row.methods = "Remedial work, Enrichment activities, " + row.methods; }
      rows.push(row);
    }
    if (revision) {
      rows.push({
        id: uid(), weekEnding: weeks[weeks.length - 1], topic: "Revision and end of term assessment",
        content: "Revision of the term's work; end of term tests; marking and feedback; remedial work.",
        objectives: "By the end of the week learners should be able to:\n1. answer questions on the term's work confidently.\n2. identify and correct their own errors.\n3. demonstrate mastery of the term's concepts.",
        competencies: "Critical thinking, Problem solving, Self-management", methods: "Revision exercises, Testing, Group discussion, Remediation",
        media: "Past test papers, Worksheets, Charts", refs: subject + " Syllabus (" + gradeLabel(grade) + "), MoPSE", evaluation: ""
      });
    }
    return {
      id: uid(), grade, subject, language: subject === "Indigenous Language" ? language : "", term, year: S.year,
      aims: aimsFor(subject === "Indigenous Language" && language ? language : subject), rows, created: Date.now(), updated: Date.now()
    };
  }

  function lessonFromRow(scheme, row) {
    const r = rng(row.id + "lp");
    const subs = (row.content || row.topic).split(/;\s*/);
    const sub = subs[0].replace(/^Consolidation, practice and remediation:\s*/, "");
    const media = (row.media || "").split(/,\s*/);
    const intros = [
      "Teacher reviews the previous lesson through oral questions, then introduces " + sub + " using " + (media[0] || "a chart") + ".",
      "Teacher sings a song / tells a short story related to " + sub + " and asks learners what they already know.",
      "Teacher shows learners " + (media[0] || "a picture") + " and asks them to talk about it, leading to " + sub + "."
    ];
    const g = scheme.grade;
    return {
      id: uid(), schemeId: scheme.id, date: today(), time: /ECD|^1$|^2$/.test(g) ? "30 minutes" : "35 minutes",
      grade: g, subject: subjectLabel(scheme), topic: row.topic, sub,
      objectives: (row.objectives || "").replace("By the end of the week", "By the end of the lesson"),
      competencies: row.competencies || "", media: row.media || "", refs: row.refs || "",
      intro: intros[Math.floor(r() * intros.length)],
      steps: [
        { teacher: "Explains and demonstrates " + sub + " using " + (media.slice(0, 2).join(" and ") || "teaching aids") + ". Asks probing questions.", learner: "Observe, listen and answer questions. Give their own examples." },
        { teacher: "Groups learners and gives each group a task on " + sub + ". Moves around assisting groups.", learner: "Work in groups, discuss and complete the task. Report back to the class." },
        { teacher: "Gives a written exercise. Marks as learners work and assists those with difficulties.", learner: "Do the written exercise individually and make corrections." }
      ],
      conclusion: "Teacher summarises the main points of the lesson through questions and answers. Learners ask questions on any unclear areas.",
      written: "Exercise on " + sub + " (e.g. Learner's Book page ___ ).",
      evaluation: "Strengths:\nWeaknesses:\nWay forward / remedial action:",
      created: Date.now()
    };
  }

  // ---------- native bridge ----------
  function doPrint(html, title, landscape) {
    $("#print-area").innerHTML = html;
    let st = $("#page-style"); if (!st) { st = document.createElement("style"); st.id = "page-style"; document.head.appendChild(st); }
    st.textContent = "@page { size: A4 " + (landscape ? "landscape" : "portrait") + "; margin: 10mm; }";
    if (NATIVE && NATIVE.print) NATIVE.print(title || "Noma document");
    else window.print();
  }
  function saveFile(name, mime, content) {
    if (NATIVE && NATIVE.saveFile) { NATIVE.saveFile(name, mime, content); return; }
    const blob = new Blob([content], { type: mime });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function shareText(text) {
    if (NATIVE && NATIVE.shareText) NATIVE.shareText(text);
    else if (navigator.share) navigator.share({ text }).catch(() => {});
    else { navigator.clipboard && navigator.clipboard.writeText(text); toast("Copied to clipboard"); }
  }
  window.nomaToast = toast;

  // ---------- printable docs ----------
  function schoolHeader(extra) {
    const p = S.profile;
    return '<div class="hdr">' +
      "<div><b>School:</b> " + esc(p.school || "______________") + "</div>" +
      "<div><b>Teacher:</b> " + esc(((p.title ? p.title + " " : "") + (p.name || "")) || "______________") + "</div>" +
      "<div><b>District:</b> " + esc(p.district || "__________") + "</div>" + (extra || "") + "</div>";
  }
  function schemeDoc(s) {
    const head = schoolHeader(
      "<div><b>Class:</b> " + esc(gradeLabel(s.grade) + (S.profile.className ? " " + S.profile.className : "")) + "</div>" +
      "<div><b>Term:</b> " + s.term + " &nbsp; <b>Year:</b> " + s.year + "</div>" +
      "<div><b>Learning area:</b> " + esc(subjectLabel(s)) + "</div>");
    const rows = s.rows.map((r) =>
      "<tr><td>" + esc(r.weekEnding ? fmt(r.weekEnding) : "") + "</td><td><b>" + esc(r.topic) + "</b>\n" + esc(r.content) + "</td><td>" + esc(r.objectives) +
      "</td><td>" + esc(r.competencies) + "</td><td>" + esc(r.methods) + "</td><td>" + esc(r.media) + "</td><td>" + esc(r.refs) + "</td><td>" + esc(r.evaluation) + "</td></tr>").join("");
    return '<div class="doc"><h1>Scheme of Work</h1><h2>' + esc(subjectLabel(s)) + " &middot; " + esc(gradeLabel(s.grade)) + " &middot; Term " + s.term + " " + s.year + "</h2>" + head +
      '<div class="aims"><b>Aims:</b>\n' + esc(s.aims) + "</div>" +
      '<table><thead><tr><th style="width:8%">Week ending</th><th style="width:16%">Topic &amp; Content</th><th style="width:20%">Objectives</th><th style="width:10%">Competencies / Skills</th><th style="width:11%">Methods &amp; Activities</th><th style="width:11%">Media / Resources</th><th style="width:11%">References</th><th style="width:13%">Evaluation</th></tr></thead><tbody>' +
      rows + "</tbody></table>" +
      '<div class="sig"><div>Teacher\'s signature</div><div>TIC / Deputy head\'s signature</div><div>Head\'s signature' + (S.profile.head ? " (" + esc(S.profile.head) + ")" : "") + "</div><div>Date / School stamp</div></div></div>";
  }
  function lessonDoc(l) {
    const steps = (l.steps || []).map((st, i) => "<tr><td>Step " + (i + 1) + "</td><td>" + esc(st.teacher) + "</td><td>" + esc(st.learner) + "</td></tr>").join("");
    return '<div class="doc"><h1>Lesson Plan</h1>' + schoolHeader(
      "<div><b>Class:</b> " + esc(gradeLabel(l.grade)) + "</div><div><b>Date:</b> " + esc(l.date ? fmt(l.date) : "") + "</div><div><b>Duration:</b> " + esc(l.time) + "</div>") +
      '<table><tr><td style="width:22%"><b>Learning area</b></td><td>' + esc(l.subject) + "</td></tr><tr><td><b>Topic</b></td><td>" + esc(l.topic) + "</td></tr><tr><td><b>Sub-topic</b></td><td>" + esc(l.sub) +
      "</td></tr><tr><td><b>Number of learners</b></td><td>" + (S.learners.length || "____") + "</td></tr><tr><td><b>Objectives</b></td><td>" + esc(l.objectives) + "</td></tr><tr><td><b>Competencies</b></td><td>" + esc(l.competencies) +
      "</td></tr><tr><td><b>Media</b></td><td>" + esc(l.media) + "</td></tr><tr><td><b>References</b></td><td>" + esc(l.refs) + "</td></tr><tr><td><b>Introduction</b></td><td>" + esc(l.intro) + "</td></tr></table>" +
      '<div class="section"><b>Lesson development</b></div><table><thead><tr><th style="width:12%">Stage</th><th>Teacher\'s activities</th><th>Learners\' activities</th></tr></thead><tbody>' + steps + "</tbody></table>" +
      '<table style="margin-top:8px"><tr><td style="width:22%"><b>Conclusion</b></td><td>' + esc(l.conclusion) + "</td></tr><tr><td><b>Written work</b></td><td>" + esc(l.written) + "</td></tr><tr><td><b>Evaluation</b></td><td>" + esc(l.evaluation) + "</td></tr></table>" +
      '<div class="sig"><div>Teacher\'s signature</div><div>Supervisor\'s comment / signature</div></div></div>';
  }

  // ---------- marks & reports ----------
  function pct(a, l) { const m = a.marks && a.marks[l.id]; if (m === "" || m == null || isNaN(m)) return null; return (Number(m) / (Number(a.outOf) || 100)) * 100; }
  function termAssessments(t) { const term = S.terms[t - 1]; return S.assessments.filter((a) => !term || (a.date >= term.start && a.date <= term.end)); }
  function reportData(t) {
    const as = termAssessments(t);
    const subjects = Array.from(new Set(as.map((a) => a.subject))).sort();
    const rows = S.learners.map((l) => {
      const subj = {}; let sum = 0, cnt = 0;
      subjects.forEach((s) => {
        const vals = as.filter((a) => a.subject === s).map((a) => pct(a, l)).filter((v) => v != null);
        if (vals.length) { const v = vals.reduce((x, y) => x + y, 0) / vals.length; subj[s] = v; sum += v; cnt++; }
      });
      return { l, subj, avg: cnt ? sum / cnt : null };
    });
    const ranked = rows.filter((r) => r.avg != null).sort((a, b) => b.avg - a.avg);
    ranked.forEach((r, i) => { r.pos = i > 0 && Math.abs(ranked[i - 1].avg - r.avg) < 0.05 ? ranked[i - 1].pos : i + 1; });
    return { subjects, rows, total: ranked.length };
  }
  function attendanceFor(learnerId, t) {
    const term = S.terms[t - 1]; let p = 0, a = 0, l = 0;
    Object.keys(S.attendance).forEach((d) => {
      if (term && (d < term.start || d > term.end)) return;
      const v = S.attendance[d][learnerId]; if (v === "P") p++; else if (v === "A") a++; else if (v === "L") l++;
    });
    return { p, a, l, days: p + a + l };
  }
  function autoComment(avg, name) {
    const first = (name || "").split(" ")[0] || "The learner";
    if (avg == null) return "";
    if (avg >= 80) return first + " has done excellent work this term. Keep it up!";
    if (avg >= 65) return first + " has performed very well. Aim even higher next term.";
    if (avg >= 50) return first + " has made good progress but can do better with more effort.";
    if (avg >= 40) return first + " has made fair progress and needs to work harder, especially in weaker areas.";
    return first + " needs extra support and regular practice. Parents are encouraged to assist with homework.";
  }
  function rating(v) { if (v == null) return "–"; if (v >= 80) return "Excellent"; if (v >= 65) return "Very good"; if (v >= 50) return "Good"; if (v >= 40) return "Fair"; return "Needs support"; }

  function reportDoc(rd, row, t) {
    const att = attendanceFor(row.l.id, t);
    const key = t + "|" + row.l.id;
    const comment = S.comments[key] != null ? S.comments[key] : autoComment(row.avg, row.l.name);
    const lines = rd.subjects.map((s) => "<tr><td>" + esc(s) + "</td><td class='center'>" + (row.subj[s] != null ? Math.round(row.subj[s]) + "%" : "–") + "</td><td>" + rating(row.subj[s]) + "</td></tr>").join("");
    return '<div class="doc pb"><h1>' + esc(S.profile.school || "School") + "</h1><h2>Learner's Progress Report &middot; Term " + t + " " + S.year + "</h2>" +
      '<div class="hdr"><div><b>Name:</b> ' + esc(row.l.name) + "</div><div><b>Class:</b> " + esc(gradeLabel(S.profile.grade) + (S.profile.className ? " " + S.profile.className : "")) +
      "</div><div><b>Position:</b> " + (row.pos ? row.pos + " out of " + rd.total : "–") + "</div><div><b>Attendance:</b> " + (att.days ? att.p + att.l + " of " + att.days + " days" : "–") +
      "</div><div><b>Average:</b> " + (row.avg != null ? Math.round(row.avg) + "%" : "–") + "</div><div><b>Teacher:</b> " + esc(((S.profile.title ? S.profile.title + " " : "") + S.profile.name) || "") + "</div></div>" +
      '<table><thead><tr><th>Learning area</th><th style="width:16%">Mark</th><th style="width:28%">Rating</th></tr></thead><tbody>' + (lines || "<tr><td colspan=3>No marks recorded this term.</td></tr>") + "</tbody></table>" +
      '<div class="section"><b>Class teacher\'s comment:</b> ' + esc(comment) + '</div><div class="section"><b>Head\'s comment:</b> ____________________________________________</div>' +
      '<div class="sig"><div>Class teacher</div><div>Head' + (S.profile.head ? " (" + esc(S.profile.head) + ")" : "") + '</div><div>Parent / Guardian</div></div></div>';
  }

  // ---------- router / chrome ----------
  const routes = [];
  function route(pattern, fn) { routes.push({ pattern, re: new RegExp("^" + pattern.replace(/:\w+/g, "([^/]+)") + "$"), fn }); }
  const handler = (pattern) => routes.find((r) => r.pattern === pattern).fn;
  function chrome(title, opts) {
    opts = opts || {};
    $("#pageTitle").textContent = title;
    const back = $("#backBtn");
    back.hidden = !opts.back;
    back.onclick = () => { if (opts.back) location.hash = opts.back; };
    const ta = $("#topActions"); ta.innerHTML = "";
    (opts.actions || []).forEach((a) => { const b = document.createElement("button"); b.textContent = a.label; b.onclick = a.fn; ta.appendChild(b); });
    $$("#tabbar a").forEach((a) => a.classList.toggle("active", a.dataset.tab === opts.tab));
    document.title = title + " · Noma";
  }
  function render() {
    const path = (location.hash || "#/").slice(1) || "/";
    const old = $("#view"); const view = old.cloneNode(false); old.replaceWith(view);
    for (const r of routes) {
      const m = path.match(r.re);
      if (m) { window.scrollTo(0, 0); r.fn(view, ...m.slice(1).map(decodeURIComponent)); return; }
    }
    location.hash = "#/";
  }
  window.addEventListener("hashchange", render);
  // Called by Android back button. Returns "1" if handled.
  window.nomaBack = function () {
    const b = $("#backBtn");
    if (!b.hidden) { b.click(); return "1"; }
    const path = (location.hash || "#/").slice(1);
    if (path && path !== "/") { location.hash = "#/"; return "1"; }
    return "0";
  };

  function opt(v, label, sel) { return '<option value="' + esc(v) + '"' + (String(v) === String(sel) ? " selected" : "") + ">" + esc(label) + "</option>"; }
  function gradeOptions(sel) { return D.GRADES.map((g) => opt(g, gradeLabel(g), sel)).join(""); }
  function subjectOptions(sel) { return D.SUBJECTS.map((s) => opt(s, s, sel)).join(""); }

  // ---------- views ----------
  route("/", (v) => {
    chrome("Noma", { tab: "home" });
    const h = new Date().getHours();
    const set = h < 12 ? D.GREETINGS.morning : h < 17 ? D.GREETINGS.afternoon : D.GREETINGS.evening;
    const greet = set[Math.floor(Date.now() / 864e5) % set.length];
    const p = S.profile;
    const tinfo = termOf(today());
    const pill = tinfo.inTerm ? "Term " + tinfo.term + " · Week " + tinfo.week + " of " + tinfo.total : tinfo.startsIn ? "Term " + tinfo.term + " starts in " + tinfo.startsIn + " days" : "School holiday";
    const todayAtt = S.attendance[today()] || {};
    const marked = Object.keys(todayAtt).length;
    const present = Object.values(todayAtt).filter((x) => x !== "A").length;
    const dow = new Date().getDay();
    const ttToday = dow >= 1 && dow <= 5 ? S.timetable.periods.map((pp, i) => ({ pp, s: S.timetable.cells[(dow - 1) + "-" + i] })).filter((x) => x.s) : [];
    v.innerHTML =
      '<div class="hero"><div class="greet">' + esc(greet) + (p.name ? ", " + esc((p.title ? p.title + " " : "") + p.name.split(" ").slice(-1)[0]) : "") + '!</div>' +
      '<div class="sub">' + esc(DAYS[new Date().getDay()] + ", " + fmt(new Date())) + (p.school ? " · " + esc(p.school) : "") + '</div><span class="pill">' + esc(pill) + "</span></div>" +
      (!S.onboarded ? '<div class="card" style="border-left:4px solid var(--gold)"><h2>Welcome to Noma 👋</h2><p class="muted small">Set up your name, school, class and term dates once — Noma uses them on every scheme, plan and report.</p><a class="btn block" href="#/settings">Set up my profile</a></div>' : "") +
      '<div class="grid2 g4">' +
      '<div class="card stat"><div class="n">' + S.schemes.length + '</div><div class="l">Schemes</div></div>' +
      '<div class="card stat"><div class="n">' + S.lessons.length + '</div><div class="l">Lesson plans</div></div>' +
      '<div class="card stat"><div class="n">' + S.learners.length + '</div><div class="l">Learners</div></div>' +
      '<div class="card stat"><div class="n">' + (marked ? Math.round((present / marked) * 100) + "%" : "–") + '</div><div class="l">Present today</div></div></div>' +
      '<div class="grid2">' +
      tile("#/schemes/new", "📘", "New scheme", "Generate a full term in seconds") +
      tile("#/lessons", "📝", "Lesson plans", "Daily plans from your scheme") +
      tile("#/register/" + today(), "✅", "Mark register", "Today's attendance") +
      tile("#/marks", "📊", "Mark book", "Record test marks") +
      tile("#/reports", "🧾", "Reports", "Term reports & positions") +
      tile("#/timetable", "🗓️", "Timetable", "Your weekly lessons") + "</div>" +
      (ttToday.length ? '<div class="card"><h2>Today\'s lessons</h2><ul class="list">' + ttToday.map((x) => '<li><span class="badge">' + esc(x.pp) + '</span><span class="grow">' + esc(x.s) + "</span></li>").join("") + "</ul></div>" : "") +
      (S.schemes.length ? '<div class="card"><div class="spread"><h2>Recent schemes</h2><a href="#/schemes" class="small">See all</a></div><div class="list">' + S.schemes.slice().sort((a, b) => b.updated - a.updated).slice(0, 3).map(schemeItem).join("") + "</div></div>" : "");
  });
  function tile(href, ic, t, d) { return '<a class="tile" href="' + href + '"><div class="ic">' + ic + '</div><div class="t">' + esc(t) + '</div><div class="d">' + esc(d) + "</div></a>"; }
  function schemeItem(s) {
    return '<a class="item" href="#/scheme/' + s.id + '"><div class="grow"><div><b>' + esc(subjectLabel(s)) + '</b></div><div class="meta">' + esc(gradeLabel(s.grade)) + " · " + s.rows.length + ' weeks</div></div><span class="badge gold">T' + s.term + " " + s.year + '</span><span class="chev">›</span></a>';
  }

  // Schemes list
  route("/schemes", (v) => {
    chrome("Schemes of Work", { tab: "schemes" });
    const list = S.schemes.slice().sort((a, b) => b.updated - a.updated);
    v.innerHTML = (list.length
      ? '<input class="search" id="q" placeholder="Search schemes…"><div class="card"><div class="list" id="slist">' + list.map(schemeItem).join("") + "</div></div>"
      : '<div class="empty"><div class="big">📘</div><p><b>No schemes yet</b></p><p class="small">Tap + to generate a complete term scheme of work for any grade and learning area.</p></div>') +
      '<a class="fab" href="#/schemes/new" aria-label="New scheme">+</a>';
    const q = $("#q");
    if (q) q.oninput = () => { const t = q.value.toLowerCase(); $("#slist").innerHTML = list.filter((s) => (subjectLabel(s) + " " + gradeLabel(s.grade) + " term " + s.term).toLowerCase().includes(t)).map(schemeItem).join(""); };
  });

  route("/schemes/new", (v) => {
    chrome("New Scheme", { back: "#/schemes", tab: "schemes" });
    const tinfo = termOf(today());
    v.innerHTML = '<div class="card"><h2>Generate a scheme of work</h2><p class="muted small">Noma builds the whole term — weeks, topics, objectives, methods, media and references. You can edit everything afterwards.</p>' +
      '<label>Grade</label><select id="g">' + gradeOptions(S.profile.grade) + "</select>" +
      '<label>Learning area</label><select id="s">' + subjectOptions("Mathematics") + "</select>" +
      '<div id="langWrap" hidden><label>Language</label><select id="lang">' + D.LANGUAGES.map((l) => opt(l, l, "ChiShona")).join("") + "</select></div>" +
      '<div class="fields2"><div><label>Term</label><select id="t">' + [1, 2, 3].map((t) => opt(t, "Term " + t, tinfo.term)).join("") + '</select></div><div><label>Year</label><input id="y" value="' + S.year + '" disabled></div></div>' +
      '<p class="small muted" id="winfo"></p>' +
      '<button class="btn block" id="gen">⚡ Generate scheme</button>' +
      '<p class="small muted">Tip: add your own syllabus topics in <a href="#/topics">My Topic Bank</a> and Noma will use them instead of the built-in starter topics.</p></div>';
    const upd = () => {
      $("#langWrap").hidden = $("#s").value !== "Indigenous Language";
      const w = termWeeks(Number($("#t").value)); const ts = S.terms[Number($("#t").value) - 1];
      const n = topicsFor($("#s").value, $("#g").value).length;
      $("#winfo").innerHTML = w.length ? w.length + " weeks (" + fmt(ts.start) + " – " + fmt(ts.end) + "). " + (n ? n + " topics available for the year." : "<b>No built-in topics for this combination — add yours in My Topic Bank.</b>") + ' <a href="#/settings">Change term dates</a>' : '<b>Set term dates first</b> in <a href="#/settings">Settings</a>.';
    };
    ["#g", "#s", "#t"].forEach((id) => ($(id).onchange = upd)); upd();
    $("#gen").onclick = () => {
      const t = Number($("#t").value);
      if (!termWeeks(t).length) { toast("Please set term dates in Settings first"); return; }
      const sc = generateScheme({ grade: $("#g").value, subject: $("#s").value, term: t, language: $("#lang").value });
      S.schemes.push(sc); save(true); toast("Scheme generated ✓"); location.hash = "#/scheme/" + sc.id;
    };
  });

  function findScheme(id) { return S.schemes.find((s) => s.id === id); }
  route("/scheme/:id", (v, id) => {
    const s = findScheme(id); if (!s) { location.hash = "#/schemes"; return; }
    chrome(subjectLabel(s) + " · " + gradeLabel(s.grade), { back: "#/schemes", tab: "schemes", actions: [{ label: "Print / PDF", fn: () => (location.hash = "#/scheme/" + id + "/preview") }] });
    const fields = [["topic", "Topic"], ["content", "Content / sub-topics"], ["objectives", "Objectives"], ["competencies", "Competencies / skills"], ["methods", "Methods & activities"], ["media", "Media / resources"], ["refs", "References"], ["evaluation", "Evaluation / remarks"]];
    const weekCard = (r, i) => '<div class="card week-card" data-row="' + r.id + '"><div class="spread"><div><span class="wk">Week ' + (i + 1) + '</span> <span class="muted small">· ending</span></div><input type="date" data-f="weekEnding" value="' + esc(r.weekEnding) + '" style="width:auto;padding:6px 8px"></div>' +
      '<label>Topic</label><textarea data-f="topic" rows="1">' + esc(r.topic) + '</textarea><label>Content / sub-topics</label><textarea data-f="content">' + esc(r.content) + "</textarea>" +
      "<details><summary>Objectives, methods, media &amp; more</summary>" + fields.slice(2).map(([f, l]) => "<label>" + l + '</label><textarea data-f="' + f + '"' + (f === "objectives" ? ' rows="4"' : "") + ">" + esc(r[f]) + "</textarea>").join("") + "</details>" +
      '<div class="btns"><button class="btn sm ghost" data-act="lesson">📝 Lesson plan</button><button class="btn sm ghost" data-act="up">↑</button><button class="btn sm ghost" data-act="down">↓</button><button class="btn sm danger" data-act="del">Delete</button></div></div>';
    v.innerHTML = '<div class="card"><div class="spread"><div><b>Term ' + s.term + " " + s.year + '</b><div class="muted small">' + s.rows.length + " weeks · last edited " + fmt(new Date(s.updated)) + '</div></div><span class="badge">Auto-saved</span></div>' +
      '<details><summary>Aims</summary><textarea id="aims" rows="5">' + esc(s.aims) + "</textarea></details></div>" +
      '<div id="weeks">' + s.rows.map(weekCard).join("") + "</div>" +
      '<div class="btns"><button class="btn ghost" id="addw">+ Add week</button><button class="btn ghost" id="regen">↻ Regenerate</button></div>' +
      '<div class="btns"><button class="btn ghost" id="dup">Duplicate</button><button class="btn ghost" id="share">Share as text</button><button class="btn danger" id="delS">Delete scheme</button></div>';
    const touch = () => { s.updated = Date.now(); save(); };
    $("#aims").oninput = (e) => { s.aims = e.target.value; touch(); };
    $("#weeks").addEventListener("input", (e) => {
      const card = e.target.closest("[data-row]"); const f = e.target.dataset.f; if (!card || !f) return;
      const row = s.rows.find((r) => r.id === card.dataset.row); if (row) { row[f] = e.target.value; touch(); }
    });
    $("#weeks").addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]"); if (!b) return;
      const card = b.closest("[data-row]"); const idx = s.rows.findIndex((r) => r.id === card.dataset.row); const row = s.rows[idx];
      if (b.dataset.act === "lesson") { const l = lessonFromRow(s, row); S.lessons.push(l); save(true); location.hash = "#/lesson/" + l.id; return; }
      if (b.dataset.act === "del") { if (!confirm("Delete this week?")) return; s.rows.splice(idx, 1); }
      if (b.dataset.act === "up" && idx > 0) [s.rows[idx - 1], s.rows[idx]] = [s.rows[idx], s.rows[idx - 1]];
      if (b.dataset.act === "down" && idx < s.rows.length - 1) [s.rows[idx + 1], s.rows[idx]] = [s.rows[idx], s.rows[idx + 1]];
      touch(); save(true); render();
    });
    $("#addw").onclick = () => {
      const last = s.rows[s.rows.length - 1];
      const we = last && last.weekEnding ? iso(addDays(parse(last.weekEnding), 7)) : "";
      s.rows.push(makeRow(s.subject, s.grade, "New topic", ["Content"], we, rng(uid()))); touch(); save(true); render();
      setTimeout(() => window.scrollTo(0, document.body.scrollHeight), 50);
    };
    $("#regen").onclick = () => {
      if (!confirm("Regenerate all weeks? Your edits to this scheme will be replaced.")) return;
      const fresh = generateScheme({ grade: s.grade, subject: s.subject, term: s.term, language: s.language, seed: uid() });
      s.rows = fresh.rows; touch(); save(true); render(); toast("Regenerated");
    };
    $("#dup").onclick = () => { const c = JSON.parse(JSON.stringify(s)); c.id = uid(); c.updated = c.created = Date.now(); c.rows.forEach((r) => (r.id = uid())); S.schemes.push(c); save(true); toast("Duplicated"); location.hash = "#/scheme/" + c.id; };
    $("#share").onclick = () => shareText(subjectLabel(s) + " – " + gradeLabel(s.grade) + " – Term " + s.term + " " + s.year + "\n\n" + s.rows.map((r, i) => "Week " + (i + 1) + " (" + (r.weekEnding ? fmt(r.weekEnding) : "") + "): " + r.topic + "\n" + r.content + "\n" + r.objectives).join("\n\n") + "\n\n— made with Noma");
    $("#delS").onclick = () => { if (!confirm("Delete this whole scheme?")) return; S.schemes = S.schemes.filter((x) => x.id !== s.id); save(true); location.hash = "#/schemes"; };
  });

  route("/scheme/:id/preview", (v, id) => {
    const s = findScheme(id); if (!s) { location.hash = "#/schemes"; return; }
    const html = schemeDoc(s);
    chrome("Preview", { back: "#/scheme/" + id, tab: "schemes", actions: [{ label: "🖨 Print / Save PDF", fn: () => doPrint(html, "Scheme " + subjectLabel(s) + " " + gradeLabel(s.grade) + " T" + s.term, true) }] });
    v.innerHTML = '<p class="small muted">Tap <b>Print / Save PDF</b>, then choose "Save as PDF" or a printer. Landscape A4 works best.</p><div class="preview wide">' + html + "</div>";
  });

  // Lesson plans
  route("/lessons", (v) => {
    chrome("Lesson Plans", { back: "#/more", tab: "more" });
    const list = S.lessons.slice().sort((a, b) => (b.date || "").localeCompare(a.date || "") || b.created - a.created);
    v.innerHTML = '<div class="card small muted">Create a plan from any week in a scheme (tap <b>📝 Lesson plan</b> on the week), or start a blank plan.</div>' +
      (list.length ? '<div class="card"><div class="list">' + list.map((l) => '<a class="item" href="#/lesson/' + l.id + '"><div class="grow"><b>' + esc(l.sub || l.topic || "Untitled") + '</b><div class="meta">' + esc(l.subject) + " · " + esc(gradeLabel(l.grade)) + " · " + esc(l.date ? fmt(l.date) : "") + '</div></div><span class="chev">›</span></a>').join("") + "</div></div>"
        : '<div class="empty"><div class="big">📝</div><p>No lesson plans yet.</p></div>') +
      '<button class="fab" id="newL" aria-label="New lesson plan">+</button>';
    $("#newL").onclick = () => {
      const l = { id: uid(), date: today(), time: "35 minutes", grade: S.profile.grade, subject: "Mathematics", topic: "", sub: "", objectives: "By the end of the lesson learners should be able to:\n1. \n2. \n3. ", competencies: "", media: "", refs: "", intro: "", steps: [{ teacher: "", learner: "" }, { teacher: "", learner: "" }, { teacher: "", learner: "" }], conclusion: "", written: "", evaluation: "Strengths:\nWeaknesses:\nWay forward / remedial action:", created: Date.now() };
      S.lessons.push(l); save(true); location.hash = "#/lesson/" + l.id;
    };
  });
  route("/lesson/:id", (v, id) => {
    const l = S.lessons.find((x) => x.id === id); if (!l) { location.hash = "#/lessons"; return; }
    chrome("Lesson Plan", { back: "#/lessons", tab: "more", actions: [{ label: "🖨 PDF", fn: () => doPrint(lessonDoc(l), "Lesson plan " + (l.sub || ""), false) }] });
    const ta = (f, label, rows) => "<label>" + label + '</label><textarea data-f="' + f + '" rows="' + (rows || 2) + '">' + esc(l[f]) + "</textarea>";
    v.innerHTML = '<div class="card"><div class="fields2"><div><label>Date</label><input type="date" data-f="date" value="' + esc(l.date) + '"></div><div><label>Duration</label><input data-f="time" value="' + esc(l.time) + '"></div></div>' +
      '<div class="fields2"><div><label>Grade</label><select data-f="grade">' + gradeOptions(l.grade) + '</select></div><div><label>Learning area</label><input data-f="subject" value="' + esc(l.subject) + '"></div></div>' +
      ta("topic", "Topic", 1) + ta("sub", "Sub-topic", 1) + ta("objectives", "Objectives", 4) + ta("competencies", "Competencies") + ta("media", "Media") + ta("refs", "References") + ta("intro", "Introduction", 3) + "</div>" +
      '<div class="card"><h2>Lesson development</h2><div id="steps">' + (l.steps || []).map((st, i) => '<div data-step="' + i + '"><b class="small">Step ' + (i + 1) + '</b><label>Teacher\'s activities</label><textarea data-s="teacher">' + esc(st.teacher) + '</textarea><label>Learners\' activities</label><textarea data-s="learner">' + esc(st.learner) + "</textarea></div>").join("<hr style='border:0;border-top:1px solid var(--line);margin:12px 0'>") + "</div>" +
      '<div class="btns"><button class="btn sm ghost" id="addStep">+ Add step</button></div></div>' +
      '<div class="card">' + ta("conclusion", "Conclusion", 2) + ta("written", "Written work", 2) + ta("evaluation", "Evaluation (after the lesson)", 4) + "</div>" +
      '<div class="btns"><button class="btn" id="pv">Preview</button><button class="btn danger" id="delL">Delete</button></div><div id="pvArea" style="margin-top:12px"></div>';
    v.addEventListener("input", (e) => {
      const f = e.target.dataset.f, sKey = e.target.dataset.s;
      if (f) l[f] = e.target.value;
      else if (sKey) { const i = Number(e.target.closest("[data-step]").dataset.step); l.steps[i][sKey] = e.target.value; }
      else return;
      save();
    });
    v.addEventListener("change", (e) => { if (e.target.tagName === "SELECT" && e.target.dataset.f) { l[e.target.dataset.f] = e.target.value; save(); } });
    $("#addStep").onclick = () => { l.steps.push({ teacher: "", learner: "" }); save(true); render(); };
    $("#pv").onclick = () => { $("#pvArea").innerHTML = '<div class="preview">' + lessonDoc(l) + "</div>"; $("#pvArea").scrollIntoView({ behavior: "smooth" }); };
    $("#delL").onclick = () => { if (!confirm("Delete this lesson plan?")) return; S.lessons = S.lessons.filter((x) => x.id !== l.id); save(true); location.hash = "#/lessons"; };
  });

  // My class
  route("/class", (v) => {
    chrome("My Class", { tab: "class" });
    const p = S.profile;
    const boys = S.learners.filter((l) => l.gender === "M").length, girls = S.learners.filter((l) => l.gender === "F").length;
    v.innerHTML = '<div class="grid2">' + tile("#/register/" + today(), "✅", "Register", "Mark attendance") + tile("#/marks", "📊", "Mark book", S.assessments.length + " assessments") +
      tile("#/reports", "🧾", "Reports", "Positions & comments") + tile("#/attendance-summary", "📅", "Attendance summary", "Monthly totals") + "</div>" +
      '<div class="card"><div class="spread"><h2>' + esc(gradeLabel(p.grade) + (p.className ? " " + p.className : "")) + ' learners</h2><span class="badge">' + S.learners.length + " · " + boys + " B / " + girls + ' G</span></div>' +
      '<div class="row" style="margin-top:6px"><input class="grow" id="nm" placeholder="Learner\'s full name"><select id="gd" style="width:76px"><option value="F">Girl</option><option value="M">Boy</option></select><button class="btn" id="add">Add</button></div>' +
      '<details style="margin-top:8px"><summary>Add many at once</summary><p class="small muted">One learner per line. Add ", M" or ", F" after a name for gender.</p><textarea id="bulk" rows="5" placeholder="Tendai Moyo, F&#10;Sipho Ndlovu, M"></textarea><button class="btn sm" id="addBulk" style="margin-top:6px">Add all</button></details>' +
      '<ul class="list" id="ll" style="margin-top:8px">' + learnersList() + "</ul></div>";
    const add = (name, g) => { name = name.trim(); if (!name) return false; S.learners.push({ id: uid(), name, gender: g === "M" ? "M" : "F" }); return true; };
    $("#add").onclick = () => { if (add($("#nm").value, $("#gd").value)) { sortLearners(); save(true); render(); setTimeout(() => $("#nm").focus(), 30); } };
    $("#nm").onkeydown = (e) => { if (e.key === "Enter") $("#add").click(); };
    $("#addBulk").onclick = () => {
      let n = 0; $("#bulk").value.split(/\n/).forEach((line) => { const [name, g] = line.split(","); if (add(name || "", (g || "").trim().toUpperCase().charAt(0))) n++; });
      sortLearners(); save(true); toast(n + " learners added"); render();
    };
    $("#ll").onclick = (e) => {
      const b = e.target.closest("[data-del]"); if (b) { if (confirm("Remove this learner?")) { S.learners = S.learners.filter((l) => l.id !== b.dataset.del); save(true); render(); } return; }
      const ed = e.target.closest("[data-edit]");
      if (ed) { const l = S.learners.find((x) => x.id === ed.dataset.edit); const n = prompt("Edit name", l.name); if (n && n.trim()) { l.name = n.trim(); sortLearners(); save(true); render(); } }
    };
  });
  function sortLearners() { S.learners.sort((a, b) => a.name.localeCompare(b.name)); }
  function learnersList() {
    if (!S.learners.length) return '<li class="muted small">No learners yet. Add your class list above.</li>';
    return S.learners.map((l, i) => '<li><span class="muted small" style="width:22px">' + (i + 1) + '.</span><span class="grow" data-edit="' + l.id + '">' + esc(l.name) + '</span><span class="badge ' + (l.gender === "M" ? "" : "gold") + '">' + (l.gender === "M" ? "B" : "G") + '</span><button class="icon-btn" style="color:var(--red);font-size:16px" data-del="' + l.id + '">✕</button></li>').join("");
  }

  route("/register/:date", (v, date) => {
    chrome("Register", { back: "#/class", tab: "class" });
    if (!S.learners.length) { v.innerHTML = '<div class="empty"><div class="big">👥</div><p>Add learners in <a href="#/class">My Class</a> first.</p></div>'; return; }
    const day = S.attendance[date] || {};
    const d = parse(date);
    v.innerHTML = '<div class="card"><div class="row"><input type="date" id="dt" value="' + esc(date) + '" class="grow"><button class="btn sm gold" id="allP">All present</button></div><p class="small muted" style="margin:8px 0 0">' + DAYS[d.getDay()] + (d.getDay() === 0 || d.getDay() === 6 ? " — weekend" : "") + ' · <span id="sum"></span></p></div>' +
      '<div class="card">' + S.learners.map((l) => '<div class="att-row" data-l="' + l.id + '"><span class="nm">' + esc(l.name) + '</span><div class="seg">' + ["P", "A", "L"].map((k) => '<button class="' + k + (day[l.id] === k ? " on" : "") + '" data-k="' + k + '">' + k + "</button>").join("") + "</div></div>").join("") + "</div>" +
      '<p class="small muted">P = present · A = absent · L = late. Saved automatically.</p>';
    const summary = () => { const vals = Object.values(S.attendance[date] || {}); $("#sum").textContent = vals.filter((x) => x === "P").length + " present, " + vals.filter((x) => x === "A").length + " absent, " + vals.filter((x) => x === "L").length + " late, " + (S.learners.length - vals.length) + " not marked"; };
    summary();
    $("#dt").onchange = (e) => (location.hash = "#/register/" + e.target.value);
    v.addEventListener("click", (e) => {
      const b = e.target.closest("[data-k]"); if (!b) return;
      const row = b.closest("[data-l]"); S.attendance[date] = S.attendance[date] || {}; S.attendance[date][row.dataset.l] = b.dataset.k;
      $$("button", row).forEach((x) => x.classList.toggle("on", x === b)); save(); summary();
    });
    $("#allP").onclick = () => { S.attendance[date] = {}; S.learners.forEach((l) => (S.attendance[date][l.id] = "P")); save(true); render(); toast("Everyone marked present"); };
  });

  route("/attendance-summary", (v) => {
    chrome("Attendance Summary", { back: "#/class", tab: "class" });
    const now = new Date(); const m = (location.hash.split("?m=")[1]) || (now.getFullYear() + "-" + pad(now.getMonth() + 1));
    const dates = Object.keys(S.attendance).filter((d) => d.startsWith(m)).sort();
    const rows = S.learners.map((l) => { let p = 0, a = 0, lt = 0; dates.forEach((d) => { const x = S.attendance[d][l.id]; if (x === "P") p++; else if (x === "A") a++; else if (x === "L") lt++; }); const tot = p + a + lt; return { l, p, a, lt, rate: tot ? ((p + lt) / tot) * 100 : null }; });
    const html = '<div class="doc"><h1>Attendance Summary</h1><h2>' + esc(gradeLabel(S.profile.grade)) + " · " + esc(MONTHS[Number(m.slice(5)) - 1] + " " + m.slice(0, 4)) + " · " + dates.length + " school days recorded</h2>" + schoolHeader("") +
      '<table><thead><tr><th>#</th><th>Name</th><th>Present</th><th>Late</th><th>Absent</th><th>Attendance %</th></tr></thead><tbody>' +
      rows.map((r, i) => "<tr><td>" + (i + 1) + "</td><td>" + esc(r.l.name) + "</td><td>" + r.p + "</td><td>" + r.lt + "</td><td>" + r.a + "</td><td>" + (r.rate == null ? "–" : Math.round(r.rate) + "%") + "</td></tr>").join("") + "</tbody></table></div>";
    chrome("Attendance Summary", { back: "#/class", tab: "class", actions: [{ label: "🖨 PDF", fn: () => doPrint(html, "Attendance " + m, false) }] });
    v.innerHTML = '<div class="card"><label>Month</label><input type="month" id="mon" value="' + m + '"></div><div class="preview">' + html + "</div>";
    $("#mon").onchange = (e) => { location.hash = "#/attendance-summary?m=" + e.target.value; };
  });
  route("/attendance-summary\\?m=([0-9-]+)", (v) => handler("/attendance-summary")(v));

  // Mark book
  route("/marks", (v) => {
    chrome("Mark Book", { back: "#/class", tab: "class", actions: [{ label: "Export CSV", fn: exportCSV }] });
    const list = S.assessments.slice().sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    v.innerHTML = '<div class="card"><h2>New assessment</h2><label>Title</label><input id="ti" placeholder="e.g. Week 4 test, Mid-term exam">' +
      '<div class="fields2"><div><label>Learning area</label><select id="su">' + subjectOptions("Mathematics") + '</select></div><div><label>Out of</label><input id="oo" type="number" value="20" min="1"></div></div>' +
      '<label>Date</label><input type="date" id="da" value="' + today() + '"><div class="btns"><button class="btn" id="cr">Create &amp; enter marks</button></div></div>' +
      (list.length ? '<div class="card"><h2>Assessments</h2><div class="list">' + list.map((a) => {
        const vals = S.learners.map((l) => pct(a, l)).filter((x) => x != null); const avg = vals.length ? Math.round(vals.reduce((x, y) => x + y, 0) / vals.length) : null;
        return '<a class="item" href="#/assessment/' + a.id + '"><div class="grow"><b>' + esc(a.title) + '</b><div class="meta">' + esc(a.subject) + " · " + fmt(a.date) + " · out of " + a.outOf + '</div></div><span class="badge">' + (avg == null ? "no marks" : "avg " + avg + "%") + '</span><span class="chev">›</span></a>';
      }).join("") + "</div></div>" : "");
    $("#cr").onclick = () => {
      const a = { id: uid(), title: $("#ti").value.trim() || "Test", subject: $("#su").value, outOf: Number($("#oo").value) || 100, date: $("#da").value || today(), marks: {} };
      S.assessments.push(a); save(true); location.hash = "#/assessment/" + a.id;
    };
  });
  route("/assessment/:id", (v, id) => {
    const a = S.assessments.find((x) => x.id === id); if (!a) { location.hash = "#/marks"; return; }
    chrome(a.title, { back: "#/marks", tab: "class" });
    if (!S.learners.length) { v.innerHTML = '<div class="empty"><p>Add learners in <a href="#/class">My Class</a> first.</p></div>'; return; }
    v.innerHTML = '<div class="card"><div class="spread"><div><b>' + esc(a.subject) + '</b><div class="muted small">' + fmt(a.date) + " · out of " + a.outOf + '</div></div><div id="stats" class="small muted" style="text-align:right"></div></div></div>' +
      '<div class="card">' + S.learners.map((l) => '<div class="att-row"><span class="nm">' + esc(l.name) + '</span><span class="small muted" data-p="' + l.id + '" style="width:44px;text-align:right"></span><input class="mark-input" inputmode="decimal" data-m="' + l.id + '" value="' + esc(a.marks[l.id] != null ? a.marks[l.id] : "") + '" placeholder="–"></div>').join("") + "</div>" +
      '<div class="btns"><button class="btn danger" id="delA">Delete assessment</button></div>';
    const stats = () => {
      const scored = S.learners.map((l) => ({ l, p: pct(a, l) })).filter((x) => x.p != null).sort((x, y) => y.p - x.p);
      S.learners.forEach((l) => { const p = pct(a, l); $('[data-p="' + l.id + '"]').textContent = p == null ? "" : Math.round(p) + "%"; });
      if (!scored.length) { $("#stats").textContent = "No marks yet"; return; }
      const avg = scored.reduce((x, y) => x + y.p, 0) / scored.length;
      $("#stats").innerHTML = "Average <b>" + Math.round(avg) + "%</b><br>Highest " + Math.round(scored[0].p) + "% · Pass (≥50%) " + scored.filter((x) => x.p >= 50).length + "/" + scored.length;
    };
    stats();
    v.addEventListener("input", (e) => {
      const lid = e.target.dataset.m; if (!lid) return;
      const val = e.target.value.trim();
      if (val === "") delete a.marks[lid]; else if (!isNaN(val)) { if (Number(val) > a.outOf) { e.target.style.borderColor = "var(--red)"; toast("Mark is more than " + a.outOf); return; } a.marks[lid] = Number(val); }
      e.target.style.borderColor = ""; save(); stats();
    });
    v.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.dataset.m) { const ins = $$("[data-m]"); const i = ins.indexOf(e.target); if (ins[i + 1]) ins[i + 1].focus(); } });
    $("#delA").onclick = () => { if (!confirm("Delete this assessment and its marks?")) return; S.assessments = S.assessments.filter((x) => x.id !== id); save(true); location.hash = "#/marks"; };
  });
  function csvCell(x) { x = String(x == null ? "" : x); return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }
  function exportCSV() {
    if (!S.assessments.length) { toast("No assessments yet"); return; }
    const as = S.assessments.slice().sort((a, b) => a.date.localeCompare(b.date));
    const head = ["Name", "Gender"].concat(as.map((a) => a.subject + " – " + a.title + " (/" + a.outOf + ")"));
    const lines = [head].concat(S.learners.map((l) => [l.name, l.gender === "M" ? "Boy" : "Girl"].concat(as.map((a) => (a.marks[l.id] != null ? a.marks[l.id] : "")))));
    saveFile("noma-markbook-" + today() + ".csv", "text/csv", lines.map((r) => r.map(csvCell).join(",")).join("\n"));
  }

  // Reports
  route("/reports", (v) => {
    const t = Number((location.hash.split("?t=")[1]) || termOf(today()).term || 1);
    const rd = reportData(t);
    const allDocs = () => rd.rows.slice().sort((a, b) => (a.pos || 999) - (b.pos || 999)).map((r) => reportDoc(rd, r, t)).join("");
    chrome("Term Reports", { back: "#/class", tab: "class", actions: rd.rows.length ? [{ label: "🖨 Print all", fn: () => doPrint(allDocs(), "Reports Term " + t, false) }] : [] });
    const sorted = rd.rows.slice().sort((a, b) => (a.pos || 999) - (b.pos || 999));
    v.innerHTML = '<div class="card"><div class="chips">' + [1, 2, 3].map((x) => '<button class="chip' + (x === t ? " on" : "") + '" data-t="' + x + '">Term ' + x + "</button>").join("") + "</div>" +
      '<p class="small muted" style="margin-bottom:0">Averages come from the Mark Book assessments dated within the term. Tap a learner to edit their comment.</p></div>' +
      (!S.learners.length ? '<div class="empty"><p>Add learners in <a href="#/class">My Class</a> first.</p></div>' :
        '<div class="card"><div class="list">' + sorted.map((r) => '<a class="item" href="#/report/' + t + "/" + r.l.id + '"><span class="badge' + (r.pos && r.pos <= 3 ? " gold" : "") + '" style="min-width:38px;text-align:center">' + (r.pos || "–") + '</span><div class="grow"><b>' + esc(r.l.name) + '</b><div class="bar" style="margin-top:5px"><i style="width:' + (r.avg || 0) + '%"></i></div></div><b>' + (r.avg != null ? Math.round(r.avg) + "%" : "–") + '</b><span class="chev">›</span></a>').join("") + "</div></div>");
    $$("[data-t]").forEach((b) => (b.onclick = () => (location.hash = "#/reports?t=" + b.dataset.t)));
  });
  route("/reports\\?t=([123])", (v) => handler("/reports")(v));
  route("/report/:t/:lid", (v, t, lid) => {
    t = Number(t);
    const rd = reportData(t); const row = rd.rows.find((r) => r.l.id === lid); if (!row) { location.hash = "#/reports"; return; }
    const key = t + "|" + lid;
    chrome(row.l.name, { back: "#/reports?t=" + t, tab: "class", actions: [{ label: "🖨 PDF", fn: () => doPrint(reportDoc(rd, row, t), "Report " + row.l.name, false) }] });
    const cur = S.comments[key] != null ? S.comments[key] : autoComment(row.avg, row.l.name);
    v.innerHTML = '<div class="card"><label>Class teacher\'s comment</label><textarea id="cm" rows="3">' + esc(cur) + '</textarea><div class="btns"><button class="btn sm ghost" id="auto">Use suggested comment</button></div></div><div class="preview" id="pv">' + reportDoc(rd, row, t) + "</div>";
    $("#cm").oninput = (e) => { S.comments[key] = e.target.value; save(); $("#pv").innerHTML = reportDoc(rd, row, t); };
    $("#auto").onclick = () => { delete S.comments[key]; save(true); render(); };
  });

  // More
  route("/more", (v) => {
    chrome("More", { tab: "more" });
    const item = (href, ic, t, d) => '<a class="item" href="' + href + '"><span style="font-size:22px">' + ic + '</span><div class="grow"><b>' + t + '</b><div class="meta">' + d + '</div></div><span class="chev">›</span></a>';
    v.innerHTML = '<div class="card"><div class="list">' +
      item("#/lessons", "📝", "Lesson plans", "Daily lesson plans, printable") +
      item("#/timetable", "🗓️", "Timetable", "Your weekly class timetable") +
      item("#/topics", "📚", "My Topic Bank", "Add your own syllabus topics") +
      item("#/attendance-summary", "📅", "Attendance summary", "Monthly totals, printable") +
      "</div></div><div class=\"card\"><div class=\"list\">" +
      item("#/settings", "⚙️", "Profile &amp; term dates", "School, class, term calendar") +
      item("#/backup", "💾", "Backup &amp; restore", "Keep your work safe") +
      item("#/about", "ℹ️", "About Noma", "Free for every teacher") + "</div></div>";
  });

  route("/timetable", (v) => {
    const tt = S.timetable; const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
    const doc = () => '<div class="doc"><h1>Class Timetable</h1><h2>' + esc(gradeLabel(S.profile.grade) + (S.profile.className ? " " + S.profile.className : "")) + " · " + S.year + "</h2>" + schoolHeader("") +
      "<table><thead><tr><th>Time</th>" + days.map((d) => "<th>" + d + "</th>").join("") + "</tr></thead><tbody>" + tt.periods.map((p, i) => "<tr><td><b>" + esc(p) + "</b></td>" + days.map((d, j) => "<td>" + esc(tt.cells[j + "-" + i] || "") + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
    chrome("Timetable", { back: "#/more", tab: "more", actions: [{ label: "🖨 PDF", fn: () => doPrint(doc(), "Timetable", true) }] });
    v.innerHTML = '<p class="small muted">Tap a cell to type a learning area. Edit the times in the first column.</p><div class="card tt-wrap"><table class="tt"><thead><tr><th style="min-width:92px">Time</th>' + days.map((d) => "<th>" + d + "</th>").join("") + "</tr></thead><tbody>" +
      tt.periods.map((p, i) => '<tr><td><input data-p="' + i + '" value="' + esc(p) + '"></td>' + days.map((d, j) => '<td><input data-c="' + j + "-" + i + '" value="' + esc(tt.cells[j + "-" + i] || "") + '" list="subjList"></td>').join("") + "</tr>").join("") +
      '</tbody></table><datalist id="subjList">' + D.SUBJECTS.concat(["Break", "Lunch", "Assembly", "Sports", "Clubs"]).map((s) => '<option value="' + esc(s) + '">').join("") + "</datalist></div>" +
      '<div class="btns"><button class="btn ghost" id="addP">+ Add period</button><button class="btn ghost" id="rmP">− Remove last</button></div>';
    v.addEventListener("input", (e) => { if (e.target.dataset.p != null) tt.periods[Number(e.target.dataset.p)] = e.target.value; else if (e.target.dataset.c) tt.cells[e.target.dataset.c] = e.target.value; else return; save(); });
    $("#addP").onclick = () => { tt.periods.push(""); save(true); render(); };
    $("#rmP").onclick = () => { if (tt.periods.length > 1 && confirm("Remove the last period?")) { tt.periods.pop(); save(true); render(); } };
  });

  route("/topics", (v) => {
    chrome("My Topic Bank", { back: "#/more", tab: "more" });
    v.innerHTML = '<div class="card"><p class="small muted" style="margin-top:0">Type topics from your official syllabus. When topics exist here for a grade and learning area, Noma uses them (in order, split across the 3 terms) instead of the built-in starter topics.</p>' +
      '<div class="fields2"><div><label>Grade</label><select id="g">' + gradeOptions(S.profile.grade) + '</select></div><div><label>Learning area</label><select id="s">' + subjectOptions("Mathematics") + "</select></div></div>" +
      '<label>My topics — one per line, "Topic: sub-topic; sub-topic"</label><textarea id="tx" rows="10" placeholder="Fractions: Halves; Quarters; Equivalent fractions&#10;Measures: Length; Mass"></textarea>' +
      '<div class="btns"><button class="btn" id="sv">Save topics</button><button class="btn ghost" id="cp">Start from built-in</button></div></div>' +
      '<div class="card"><h2>Built-in starter topics</h2><div id="bi" class="small"></div></div>';
    const k = () => $("#s").value + "|" + $("#g").value;
    const toText = (arr) => arr.map(([t, subs]) => t + (subs && subs.length ? ": " + subs.join("; ") : "")).join("\n");
    const load = () => {
      $("#tx").value = toText(S.customTopics[k()] || []);
      const b = D.topicsFor($("#s").value, $("#g").value);
      $("#bi").innerHTML = b.length ? "<ol style='padding-left:18px;margin:0'>" + b.map(([t, subs]) => "<li><b>" + esc(t) + "</b> – <span class='muted'>" + esc(subs.join("; ")) + "</span></li>").join("") + "</ol>" : "<span class='muted'>None for this combination.</span>";
    };
    $("#g").onchange = load; $("#s").onchange = load; load();
    $("#sv").onclick = () => {
      const arr = $("#tx").value.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => { const i = l.indexOf(":"); return i < 0 ? [l, [l]] : [l.slice(0, i).trim(), l.slice(i + 1).split(";").map((x) => x.trim()).filter(Boolean)]; });
      if (arr.length) S.customTopics[k()] = arr; else delete S.customTopics[k()];
      save(true); toast(arr.length ? arr.length + " topics saved" : "Custom topics cleared — built-in topics will be used");
    };
    $("#cp").onclick = () => { $("#tx").value = toText(D.topicsFor($("#s").value, $("#g").value)); };
  });

  route("/settings", (v) => {
    chrome("Profile & Term Dates", { back: "#/more", tab: "more" });
    const p = S.profile;
    const inp = (f, label, ph) => "<label>" + label + '</label><input data-p="' + f + '" value="' + esc(p[f]) + '" placeholder="' + esc(ph || "") + '">';
    v.innerHTML = '<div class="card"><h2>About you</h2><div class="fields2"><div><label>Title</label><select data-p="title">' + ["", "Mr", "Mrs", "Ms", "Miss", "Dr"].map((x) => opt(x, x || "—", p.title)).join("") + "</select></div><div>" + inp("name", "Full name", "e.g. Rudo Chikore") + "</div></div>" +
      inp("school", "School", "e.g. Mufakose 3 Primary School") + '<div class="fields2"><div>' + inp("district", "District", "e.g. Harare Central") + '</div><div><label>Province</label><select data-p="province">' + opt("", "—", p.province) + D.PROVINCES.map((x) => opt(x, x, p.province)).join("") + "</select></div></div>" +
      '<div class="fields2"><div><label>Grade I teach</label><select data-p="grade">' + gradeOptions(p.grade) + "</select></div><div>" + inp("className", "Class name", "e.g. 4 Blue") + "</div></div>" + inp("head", "School head's name (optional)", "") + "</div>" +
      '<div class="card"><h2>School calendar</h2><p class="small muted" style="margin-top:0">Check the official Ministry of Primary and Secondary Education calendar and adjust these dates. They control the week-ending dates in your schemes.</p>' +
      '<label>Year</label><input type="number" id="yr" value="' + S.year + '">' +
      [0, 1, 2].map((i) => '<div class="fields2"><div><label>Term ' + (i + 1) + ' opens</label><input type="date" data-t="' + i + '" data-k="start" value="' + esc(S.terms[i].start) + '"></div><div><label>Term ' + (i + 1) + ' closes</label><input type="date" data-t="' + i + '" data-k="end" value="' + esc(S.terms[i].end) + '"></div></div>').join("") +
      '<p class="small muted" id="wk"></p></div><button class="btn block" id="done">Save</button>';
    const wk = () => { $("#wk").textContent = [1, 2, 3].map((t) => "Term " + t + ": " + termWeeks(t).length + " weeks").join(" · "); };
    wk();
    v.addEventListener("input", (e) => {
      if (e.target.dataset.p) p[e.target.dataset.p] = e.target.value;
      else if (e.target.dataset.t) { S.terms[Number(e.target.dataset.t)][e.target.dataset.k] = e.target.value; wk(); }
      else if (e.target.id === "yr") {
        const y = Number(e.target.value); if (y > 2000 && y < 2100 && y !== S.year) { S.year = y; S.terms = defaultTerms(y); render(); return; }
      } else return;
      save();
    });
    v.addEventListener("change", (e) => { if (e.target.tagName === "SELECT" && e.target.dataset.p) { p[e.target.dataset.p] = e.target.value; save(); } });
    $("#done").onclick = () => { S.onboarded = true; save(true); toast("Saved ✓"); location.hash = "#/"; };
  });

  route("/backup", (v) => {
    chrome("Backup & Restore", { back: "#/more", tab: "more" });
    const size = Math.round(JSON.stringify(S).length / 1024);
    v.innerHTML = '<div class="card"><h2>Your data stays on your phone</h2><p class="small muted">Noma works fully offline and never uploads your data. Make a backup file regularly and keep a copy (e.g. send it to yourself on WhatsApp or email, or save it to Google Drive) so you never lose your work if your phone is lost or reset.</p><p class="small">Current data: ~' + size + " KB · " + S.schemes.length + " schemes · " + S.lessons.length + " lesson plans · " + S.learners.length + " learners</p>" +
      '<button class="btn block" id="bk">💾 Save backup file</button></div>' +
      '<div class="card"><h2>Restore</h2><p class="small muted">Choose a Noma backup file (.json). This replaces the data on this phone.</p><input type="file" id="rf" accept=".json,application/json,text/plain"></div>' +
      '<div class="card"><h2>Start afresh</h2><button class="btn danger block" id="rs">Erase everything</button></div>';
    $("#bk").onclick = () => saveFile("noma-backup-" + today() + ".json", "application/json", JSON.stringify(S, null, 1));
    $("#rf").onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        try { const d = JSON.parse(rd.result); if (!d || !Array.isArray(d.schemes)) throw new Error("bad"); if (!confirm("Replace all data on this phone with this backup?")) return; S = Object.assign(defaults(), d); save(true); toast("Backup restored ✓"); location.hash = "#/"; }
        catch (err) { toast("That is not a valid Noma backup file"); }
      };
      rd.readAsText(f);
    };
    $("#rs").onclick = () => { if (confirm("Erase ALL schemes, plans, learners and marks on this phone?") && confirm("Are you sure? This cannot be undone.")) { S = defaults(); save(true); location.hash = "#/"; toast("All data erased"); } };
  });

  route("/about", (v) => {
    chrome("About Noma", { back: "#/more", tab: "more" });
    v.innerHTML = '<div class="hero"><div class="greet">Noma</div><div class="sub">"Noma" — helping teachers work smart. Free forever, no adverts, no account, no internet needed.</div></div>' +
      '<div class="card stack small"><p><b>What Noma does</b><br>Generates schemes of work, lesson plans, class registers, mark books, term reports with positions, and timetables — all printable or saveable as PDF.</p>' +
      '<p><b>About the curriculum content</b><br>Built-in topics are starter suggestions organised by the Heritage-Based Curriculum learning areas for ECD A to Grade 7. Always check your scheme against the official MoPSE syllabus for your grade, and use My Topic Bank to add exact syllabus topics.</p>' +
      '<p><b>Privacy</b><br>Everything is stored only on this phone. Use Backup &amp; Restore to keep a copy.</p><p class="muted">Version 1.0.0 · Open source · Made for Zimbabwean teachers 🇿🇼</p></div>';
  });

  render();
})();
