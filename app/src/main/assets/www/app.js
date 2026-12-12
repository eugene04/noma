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
  const fmtShort = (d) => { if (typeof d === "string") d = parse(d); return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + String(d.getFullYear()).slice(2); };
  const today = () => iso(new Date());
  const gradeLabel = (g) => (/ECD/.test(g) ? g : "Grade " + g);
  const canon = (s) => D.LEGACY[s] || s;
  const subjectLabel = (s) => (s.subject === "Indigenous Language" && s.language ? s.language : s.subject);
  const teacherName = () => ((S.profile.title ? S.profile.title + " " : "") + (S.profile.name || "")).trim();
  const classLabel = (g) => gradeLabel(g || S.profile.grade) + (S.profile.className && (g || S.profile.grade) === S.profile.grade ? " (" + S.profile.className + ")" : "");
  const levelLabel = (g) => (D.band(g) === "infant" ? "Infant ECD A – Grade 2" : "Junior Grade 3 – 7");
  const slug = (s) => String(s).replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "");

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
      periods: ["07:30–08:00", "08:00–08:30", "08:30–09:00", "09:00–09:30", "09:30–10:00", "10:00–10:30 Break", "10:30–11:00", "11:00–11:30", "11:30–12:00", "12:00–12:30"],
      cells: {}
    };
  }
  function defaults() {
    const y = defaultYear();
    return {
      profile: { title: "", name: "", school: "", district: "", province: "", grade: "4", className: "", head: "" },
      year: y, terms: defaultTerms(y), schemes: [], lessons: [], learners: [], attendance: {}, assessments: [],
      timetable: defaultTimetable(), customTopics: {}, comments: {}, onboarded: false, version: 2
    };
  }
  function migrate(s) {
    (s.schemes || []).forEach((sc) => { sc.subject = canon(sc.subject); });
    (s.assessments || []).forEach((a) => { a.subject = canon(a.subject); });
    (s.lessons || []).forEach((l) => {
      if (l.steps && l.steps.length && l.steps[0].teacher !== undefined) {
        l.steps = [{ stage: "Introduction", time: "5 min", content: l.sub || "", organisation: l.intro || "", coaching: "" }]
          .concat(l.steps.map((st, i) => ({ stage: "Step " + (i + 1), time: "", content: "", organisation: "Teacher: " + (st.teacher || "") + "\nLearners: " + (st.learner || ""), coaching: "" })))
          .concat([{ stage: "Conclusion", time: "5 min", content: "", organisation: l.conclusion || "", coaching: "" }]);
      }
      if (l.refs && !l.som) l.som = l.refs;
      if (l.evaluation && l.strengths == null) { l.strengths = ""; l.weaknesses = ""; l.wayForward = ""; }
    });
    s.version = 2;
    return s;
  }
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === "object") return migrate(Object.assign(defaults(), s)); } catch (e) { /* ignore */ }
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

  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2400); }
  window.nomaToast = toast;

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
  function thisFriday() { const d = new Date(); const day = d.getDay(); return iso(addDays(d, day === 6 ? -1 : day === 0 ? -2 : 5 - day)); }

  // ---------- syllabus + timetable ----------
  const SYL = window.NOMA_SYLLABUS || {};
  const SYL_SHORT = { "Mathematics": "Junior Mathematics Syllabus 2024-2030", "Indigenous Language": "Junior Indigenous Languages Syllabus 2024-2030", "Physical Education and Arts": "Junior PE and Arts Syllabus 2024-2030", "Social Science": "Junior Social Science Syllabus 2024-2030" };
  function sylUnits(subject, grade) { const s = SYL[canon(subject)]; const u = s && s.grades && s.grades[String(grade)]; return u && u.length ? u : null; }
  const pageText = (p) => (p == null ? "p. __" : Array.isArray(p) ? "pp. " + p[0] + "-" + p[1] : "p. " + p);
  // Split a grade's syllabus units into three terms, in syllabus order, balanced by number of objectives.
  // Mathematics and Indigenous Language strands are taught every term, so each strand is split in three;
  // other learning areas follow the syllabus order through the year.
  function splitThirds(units, term) {
    const total = units.reduce((a, u) => a + u.o.length, 0) || 1; let cum = 0;
    return units.filter((u) => { const t = Math.min(3, Math.floor(((cum + u.o.length / 2) / total) * 3) + 1); cum += u.o.length; return t === term; });
  }
  function unitsForTerm(units, term, subject) {
    if (!["Mathematics", "Indigenous Language"].includes(canon(subject || ""))) return splitThirds(units, term);
    const topics = Array.from(new Set(units.map((u) => u.t)));
    return topics.flatMap((t) => splitThirds(units.filter((u) => u.t === t), term));
  }
  // Map whatever a teacher typed in a timetable cell (Maths, Eng, Nde, S.S, S.T, P.E …) to a learning area.
  function ttSubject(txt) {
    const t = String(txt || "").toLowerCase().replace(/[^a-z]/g, "");
    if (!t) return null;
    if (/^(break|lunch|assembly|cocurricular|clubs|sport|library|guidance|devotion|tea)/.test(t)) return null;
    if (/^math/.test(t)) return "Mathematics";
    if (/^eng/.test(t)) return "English Language";
    if (/^(ss|soc|heritage|frme|family)/.test(t)) return "Social Science";
    if (/^(st|sci|agric|ict)/.test(t)) return "Science and Technology";
    if (/^(pe|physical|art|vpa|music|dance|drama)/.test(t)) return "Physical Education and Arts";
    if (/^(il|indig|nde|isinde|sho|chisho|tonga|venda|tshiv|shang|xits|kalanga|ikalanga|nambya|sotho|sesotho|tswana|setswana|chewa|chichewa|barwe|chibarwe|koisan|tjwao|sign|zsl|language)/.test(t)) return "Indigenous Language";
    return null;
  }
  function ttSlots(subject) {
    const tt = S.timetable, out = [];
    for (let d = 0; d < 5; d++) tt.periods.forEach((p, i) => { if (ttSubject(tt.cells[d + "-" + i]) === canon(subject)) out.push({ day: d, time: String(p).replace(/\s*(break|lunch).*$/i, "") }); });
    return out;
  }
  function defaultPerWeek(subject) {
    const s = SYL[canon(subject)]; if (s && s.periods) return s.periods;
    return parseInt(((D.SUBJECT_INFO[canon(subject)] || {}).periods) || "6", 10) || 6;
  }
  function lessonsPerWeek(subject) { return ttSlots(subject).length || defaultPerWeek(subject); }

  // ---------- scheme generation ----------
  function topicsFor(subject, grade) {
    const custom = S.customTopics[subject + "|" + grade];
    if (custom && custom.length) return custom;
    return D.topicsFor(subject, grade);
  }
  function aimsFor(subject) { return ((D.SUBJECT_INFO[canon(subject)] || {}).aims || []).join("\n"); }
  const lc = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
  // The units (sub-topics) a scheme covers this term: from the official syllabus where Noma has it,
  // otherwise from My Topic Bank or the built-in topic list.
  function schemeUnits(subject, grade, term, r) {
    const custom = S.customTopics[subject + "|" + grade];
    const syl = !(custom && custom.length) && sylUnits(subject, grade);
    if (syl) return { source: "syllabus", units: unitsForTerm(syl, term, subject).map((u) => ({ topic: u.t, sub: u.s, obj: u.o.slice(), act: u.a || [], res: u.r || [], content: u.c || [], page: u.p })) };
    const all = topicsFor(subject, grade);
    const per = Math.ceil(all.length / 3) || 1;
    let mine = all.slice((term - 1) * per, term * per); if (!mine.length) mine = all.slice(-per);
    const pool = D.OBJECTIVES[canon(subject)] || D.OBJECTIVES["Social Science"];
    const units = [];
    mine.forEach(([t, subs]) => (subs && subs.length ? subs : [t]).forEach((s) => units.push({
      topic: t, sub: s, obj: pick(pool, 6, r).map((o) => o.replace("{s}", lc(s))), act: [], res: [], content: [], page: null
    })));
    return { source: custom && custom.length ? "custom" : "builtin", units };
  }
  const PAD = ["apply knowledge of {s} in everyday situations", "complete written exercises on {s} correctly", "explain {s} in their own words", "work cooperatively in groups on tasks about {s}"];
  const EXTRA_KINDS = ["Practice and application", "Group activity", "Written exercise and correction", "Problem solving and discussion", "Remediation and enrichment"];
  function threeObjectives(list, start, sub) {
    const out = [];
    for (let i = 0; i < list.length && out.length < 3; i++) { const o = list[(start + i) % list.length]; if (!out.includes(o)) out.push(o); }
    for (let i = 0; out.length < 3 && i < PAD.length; i++) { const o = PAD[i].replace("{s}", lc(sub)); if (!out.includes(o)) out.push(o); }
    return out;
  }
  // Turn units into exactly `slots` lessons: each unit's objectives are introduced three per lesson,
  // then spare lessons become practice/activity lessons spread over the units in proportion to their size.
  function planLessons(units, slots) {
    if (!units.length) return [];
    let size = 3, base;
    const chunkUnits = () => units.map((u) => { const c = []; for (let i = 0; i < u.obj.length; i += size) c.push(i); return c.length ? c : [0]; });
    base = chunkUnits();
    while (base.reduce((a, c) => a + c.length, 0) > slots && size < 15) { size++; base = chunkUnits(); }
    const nBase = base.reduce((a, c) => a + c.length, 0);
    const extra = Math.max(0, slots - nBase);
    const share = base.map((c) => (c.length / nBase) * extra);
    const ext = share.map(Math.floor); let left = extra - ext.reduce((a, b) => a + b, 0);
    share.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { ext[i]++; left--; } });
    const lessons = [];
    units.forEach((u, ui) => {
      base[ui].forEach((start, k) => {
        const objs = size === 3 ? threeObjectives(u.obj.slice(start, start + 3).concat(u.obj), 0, u.sub) : u.obj.slice(start, start + size);
        lessons.push({ u, kind: base[ui].length > 1 ? "Part " + (k + 1) + " of " + base[ui].length : "", focus: u.act[k] || "", objs, isNew: true });
      });
      for (let k = 0; k < ext[ui]; k++) {
        const focus = u.act.length ? u.act[(base[ui].length + k) % u.act.length] : "";
        lessons.push({ u, kind: EXTRA_KINDS[k % EXTRA_KINDS.length], focus, objs: threeObjectives(u.obj, (k * 3 + 1) % Math.max(1, u.obj.length), u.sub), isNew: false });
      }
    });
    return lessons.slice(0, slots);
  }
  function somFor(subject, grade, language, page) {
    const name = subject === "Indigenous Language" && language ? language : subject;
    const syl = SYL_SHORT[canon(subject)] && sylUnits(subject, grade) ? SYL_SHORT[canon(subject)] : name + " Syllabus (MoPSE)";
    return syl + ", " + pageText(page) + "\n" + gradeLabel(grade) + " Learner's Book p. __";
  }
  // Methods / activities column: an introduction, group work and a conclusion for every lesson.
  const INTROS = ["Oral questions on the previous lesson; teacher introduces {s} using {m}",
    "Learners share what they already know about {s}; teacher introduces the lesson using {m}",
    "Song, game or short story linked to {s}; teacher explains what learners will learn today",
    "Recap of the previous lesson; teacher demonstrates {s} using {m}"];
  const PRACTICE_INTROS = ["Recap of the previous lesson on {s}; checking and correcting homework",
    "Quick oral quiz on {s}; teacher explains today's task using {m}",
    "Learners recall key points on {s}; teacher sets the task for the day"];
  const CONCLUSIONS = ["Learners summarise the key points; individual written exercise",
    "Groups present their work; teacher summarises the lesson; written exercise",
    "Question and answer on the key points; homework given",
    "Learners say what they have learnt; teacher corrects misconceptions; written exercise"];
  function methodsText(sub, media, group, r, practice) {
    const m = media[0] ? (/^(chart|map|copy|phone|video)/i.test(media[0]) ? "a " : "") + lc(media[0]) : "a chart";
    const intro = pick(practice ? PRACTICE_INTROS : INTROS, 1, r)[0].replace("{s}", lc(sub)).replace("{m}", m);
    return "Introduction: " + intro + "\nGroup work: " + group + "\nConclusion: " + pick(CONCLUSIONS, 1, r)[0];
  }
  function groupText(acts) { return "Learners work in groups: " + acts.map(lc).join("; ") + ". Groups report back to the class"; }
  function methodParts(text) {
    const t = String(text || ""), get = (k) => ((t.match(new RegExp("^" + k + ":\\s*(.*)$", "mi")) || [])[1] || "").trim();
    return { intro: get("Introduction"), group: get("Group work"), conclusion: get("Conclusion") };
  }
  // Media: concrete teaching and learning aids for the lesson, not the syllabus's general resource list.
  const VAGUE_MEDIA = /^(ict tools?|technological tools?|related literature|relevant literature|reference books?|relevant text ?books?|text ?books?|suggested resource materials?|specialised learning materials?|print media|resource cent(re|er)s?|classroom learning centres?|local environment|locally available materials?|library books?|learner'?s books?|teacher'?s guides?|internet|e-?learning materials?|digital materials?|media|resource books?|ict gadgets?|cultural institutions?|institutions?|relevant materials?|teaching materials?|learning materials?|apparatus|n\/?a)$/i;
  const INCLUSIVE_MEDIA = /braille|slate|stylus|large print|audio ?books?|audio transcripts|specialised/i;
  // Media to use when Noma has no syllabus resource list for the learning area: matched to the sub-topic.
  // [area, sub-topic pattern, media]: S = Science and Technology, E = languages, M = Mathematics, A = any
  const TOPIC_MEDIA = [
    ["S", /body|organ|skelet|teeth|tooth|digest|respirat|circulat|heart|lung|sense/i, ["Model of the human body", "Pictures showing the body parts"]],
    ["S", /diet|food|nutri|meal/i, ["Real food samples (e.g. sadza, vegetables, beans, fruit)", "Food packets and labels"]],
    ["S", /first aid|injur|wound/i, ["First aid kit", "Bandages and clean cloths"]],
    ["S", /mixture|separat|filter|evapor/i, ["Sieves, funnels and filter paper", "Sand, salt and water", "Containers"]],
    ["S", /plant|seed|germinat|crop|garden|soil|leaf|flower|tree/i, ["Real plants and seeds", "Soil samples", "Garden tools"]],
    ["S", /animal|insect|livestock|poultry|bird|fish|habitat/i, ["Live or preserved specimens", "Pictures of animals"]],
    ["S", /water|rain|river|dam/i, ["Containers and water", "Pictures of water sources"]],
    ["S", /electric|circuit|batter|bulb|energy|solar|power/i, ["Batteries, wires and bulbs", "Switches"]],
    ["S", /magnet/i, ["Magnets", "Iron filings and pins"]],
    ["S", /weather|climate|temperature|season|wind|cloud/i, ["Thermometer", "Rain gauge", "Wind vane"]],
    ["S", /light|shadow|mirror|reflect/i, ["Torch", "Mirrors"]],
    ["S", /sound|vibrat|music/i, ["Drums and tins", "Strings and elastic bands"]],
    ["S", /force|machine|lever|pulley|motion|friction/i, ["Simple machines (lever, pulley, wheel and axle)", "Spring balance"]],
    ["S", /material|matter|solid|liquid|gas|metal|wood|plastic/i, ["Samples of different materials", "Containers"]],
    ["S", /ict|computer|internet|digital|keyboard|mouse|software|cyber|data/i, ["Computer or tablet", "Keyboard and mouse"]],
    ["S", /health|disease|hygiene|malaria|hiv|germ|cholera/i, ["Health posters", "Soap, water and basin"]],
    ["E", /sound|phonic|pronunc|stress|intonation|diphthong|vowel|consonant|syllable/i, ["Phonics sound chart", "Audio recording of the sounds"]],
    ["E", /comprehension|reading|story|poem|poetry|literature|novel|passage|summary/i, ["Reading passages on work cards", "Story books"]],
    ["E", /letter|composition|writing|essay|report|notice|invitation|diary/i, ["Model letter or composition", "Exercise books"]],
    ["E", /grammar|noun|verb|tense|adjective|adverb|punctuation|sentence|pronoun|preposition|conjunction|article|plural/i, ["Sentence strips", "Word cards"]],
    ["E", /vocabulary|spelling|dictionary|word|idiom|proverb|figurative|synonym|antonym/i, ["Dictionary", "Word cards"]],
    ["E", /listen|oral|speak|conversation|dialogue|debate|discussion|news|interview|role/i, ["Audio recordings", "Pictures for discussion"]],
    ["M", /number|count|add|subtract|multipl|divi|fraction|decimal|percent/i, ["Counters", "Number cards", "Abacus"]],
    ["M", /money|shop|price|profit/i, ["Real or play money", "Price lists"]],
    ["M", /time|clock|calendar/i, ["Clock face", "Calendar"]],
    ["M", /length|mass|capacity|volume|measure|area|perimeter/i, ["Rulers and metre rule", "Scale", "Measuring containers"]],
    ["M", /shape|angle|symmetr|line/i, ["Shape cut-outs", "Rulers and protractors"]],
    ["M", /graph|data|statistic|table/i, ["Graph paper", "Tally charts"]],
    ["A", /map|direction|compass|province|zimbabwe/i, ["Map of Zimbabwe", "Compass"]]
  ];
  function topicMedia(subject, sub, topic) {
    const ar = { "Science and Technology": "S", "English Language": "E", "Indigenous Language": "E", "Mathematics": "M" }[canon(subject)] || "A";
    const rules = TOPIC_MEDIA.filter(([x]) => x === ar || x === "A");
    const find = (text) => rules.filter(([, re]) => re.test(text)).flatMap(([, , m]) => m);
    let hits = find(sub); if (!hits.length) hits = find(topic || "");
    const base = (D.MEDIA[canon(subject)] || D.MEDIA["English Language"]).filter((m) => !/realia|real objects/i.test(m));
    return (hits.length ? hits : base.slice(0, 4)).concat(["Pictures", "Work cards"]);
  }
  function mediaFor(subject, sub, resources, r) {
    const area = canon(subject);
    const topicName = lc(String(sub).split(" - ").pop().trim());
    const chart = "Chart on " + topicName;
    const lang = area === "English Language" || area === "Indigenous Language";
    const concrete = [], made = [], extra = [];
    const add = (arr, x) => { const k = x.toLowerCase(); if (![chart].concat(concrete, made, extra).some((y) => y.toLowerCase() === k)) arr.push(x); };
    resources.forEach((raw) => {
      const x = String(raw).replace(/\b(ICT tools?|ICT gadgets?|related literature|relevant literature|resource persons?)\b/gi, "").replace(/\s+/g, " ").trim(), k = x.toLowerCase();
      if (/\bresource persons?\b/i.test(raw)) add(extra, area === "Social Science" || area === "Indigenous Language" ? "Resource person (e.g. a local elder)" : "Resource person");
      if (x.length < 3 || VAGUE_MEDIA.test(k) || INCLUSIVE_MEDIA.test(k)) return;
      if (/^(wall )?charts?$|^posters?$|^diagrams?$/.test(k)) return; // replaced by the lesson chart
      if (/^(pictures?|photographs?|picture charts?|illustrations?)$/.test(k)) return add(made, lang ? "Pictures for discussion" : "Pictures showing " + topicName);
      if (/^(work ?cards?|worksheets?|task cards?)$/.test(k)) return add(made, "Work cards on " + topicName);
      if (/^(word cards?|flash ?cards?)$/.test(k)) return add(made, area === "Mathematics" ? "Flash cards" : "Word cards with key words on " + topicName);
      if (/^(sentence strips?)$/.test(k)) return add(made, "Sentence strips");
      if (/videos?|audios?|recordings?|radio/.test(k)) return add(extra, "Video or audio clip on " + topicName);
      if (/smart ?phones?|tablets?|computers?|laptops?/.test(k)) return add(extra, "Phone or tablet with pictures or video on " + topicName);
      if (/^resource persons?/.test(k)) return add(extra, area === "Social Science" || area === "Indigenous Language" ? "Resource person (e.g. a local elder)" : "Resource person");
      if (/^maps?$/.test(k)) return add(concrete, area === "Social Science" ? "Map of Zimbabwe" : "Maps");
      if (/^(newspapers?|newspaper cuttings?|magazines?|pamphlets?|flyers and pamphlets|flyers)$/.test(k)) return add(made, "Newspaper cuttings on " + topicName);
      if (/^models?$/.test(k)) return add(made, area === "Science and Technology" || area === "Physical Education and Arts" ? "Models of " + topicName : "Models");
      if (/^constitution of zimbabwe$/.test(k)) return add(concrete, "Copy of the Constitution of Zimbabwe");
      if (/^real objects?$|^realia$/.test(k)) return add(concrete, "Real objects related to " + topicName);
      add(concrete, x.charAt(0).toUpperCase() + x.slice(1));
    });
    const out = [chart].concat(pick(concrete, 3, r));
    pick(made, 2, r).forEach((x) => out.length < 4 && out.push(x));
    if (out.length < 4) { const p = lang ? "Pictures for discussion" : "Pictures showing " + topicName; if (!out.includes(p)) out.push(p); }
    pick(extra, 1, r).forEach((x) => out.length < 4 && out.push(x));
    if (area === "Physical Education and Arts" && concrete.length) { out.shift(); out.push(chart); }
    return out.slice(0, 4);
  }
  function objText(objs) { return "By the end of the lesson learners should be able to:\n" + objs.map((o, i) => (i + 1) + ". " + o).join("\n"); }
  function makeRow(subject, grade, topic, subs, weekEnding, r, language) {
    const media = D.MEDIA[canon(subject)] || D.MEDIA["English Language"];
    const methods = D.METHODS[canon(subject)] || D.METHODS["English Language"];
    const sub = subs[0] || topic;
    return {
      id: uid(), weekEnding, topic, sub, content: subs.join("; "),
      objectives: objText(threeObjectives([], 0, sub)),
      competencies: pick(D.COMPETENCIES, 3, r).join(", "),
      methods: methodsText(sub, [], groupText(pick(methods, 2, r)), r, false), media: mediaFor(subject, sub, topicMedia(subject, sub, topic), r).join(", "),
      refs: somFor(subject, grade, language, null), evaluation: ""
    };
  }
  function lessonRow(subject, grade, language, ls, weekEnding, week, n, slot, r) {
    const u = ls.u;
    const media = mediaFor(subject, u.sub, u.res.length ? u.res : topicMedia(subject, u.sub, u.topic), r);
    const gm = D.METHODS[canon(subject)] || D.METHODS["English Language"];
    const acts = ls.focus ? [ls.focus] : [];
    u.act.filter((a) => a !== ls.focus).slice(0, 1).forEach((a) => acts.push(a));
    if (acts.length < 2) pick(gm, 2 - acts.length, r).forEach((a) => acts.push(a));
    let date = "", time = "";
    if (slot && weekEnding) { date = iso(addDays(parse(weekEnding), slot.day - 4)); time = slot.time; }
    const lines = [u.sub];
    if (ls.kind) lines.push(ls.kind + (ls.focus && !ls.isNew ? ": " + ls.focus : ""));
    else if (u.content.length) lines.push(u.content.slice(0, 3).join("; "));
    return {
      id: uid(), weekEnding, week, lesson: n, date, time, topic: u.topic, sub: u.sub, content: lines.join("\n"),
      objectives: objText(ls.objs), page: u.page,
      competencies: pick(D.COMPETENCIES, 3, r).join(", "),
      methods: methodsText(u.sub, media, groupText(acts), r, !ls.isNew), media: media.join(", "),
      refs: somFor(subject, grade, language, u.page), evaluation: ""
    };
  }
  function generateScheme(opts) {
    const { grade, subject, term, language } = opts;
    const L = Math.max(1, Math.min(15, Number(opts.perWeek) || lessonsPerWeek(subject)));
    const weeks = termWeeks(term);
    const r = rng(subject + grade + term + S.year + (opts.seed || ""));
    const { source, units } = schemeUnits(subject, grade, term, r);
    const revision = weeks.length >= 4 ? 1 : 0;
    const teach = weeks.length - revision;
    const plan = planLessons(units, teach * L);
    const slots = ttSlots(subject);
    const rows = plan.map((ls, i) => { const w = Math.floor(i / L), n = i % L; return lessonRow(subject, grade, language, ls, weeks[w], w + 1, n + 1, slots[n], r); });
    if (revision) {
      const we = weeks[weeks.length - 1];
      const topics = Array.from(new Set(units.map((u) => u.topic)));
      for (let n = 0; n < L; n++) {
        const test = L >= 3 && n === L - 2, fb = L >= 3 && n === L - 1;
        const tp = topics.length ? topics[n % topics.length] : "Term's work";
        const slot = slots[n];
        rows.push({
          id: uid(), weekEnding: we, week: weeks.length, lesson: n + 1,
          date: slot ? iso(addDays(parse(we), slot.day - 4)) : "", time: slot ? slot.time : "",
          topic: test ? "End of term test" : fb ? "Test feedback and remediation" : "Revision", sub: test || fb ? "Term " + term + " work" : tp,
          content: test ? "Written end of term test on the term's work" : fb ? "Marking, corrections and remediation" : "Revision: " + tp,
          objectives: objText(test ? ["answer test questions on the term's work independently", "manage time well during the test", "show working and present answers neatly"]
            : fb ? ["correct mistakes made in the test", "explain the correct answers to the test questions", "identify areas where they need more practice"]
              : ["recall the main ideas learnt on " + lc(tp), "answer revision questions on " + lc(tp) + " correctly", "apply what they learnt on " + lc(tp) + " to new problems"]),
          competencies: "Critical thinking, Problem solving, Self-management",
          methods: test ? "Introduction: Test instructions and rules explained\nIndividual work: Learners write the end of term test\nConclusion: Scripts collected; learners say which questions were hard"
            : fb ? "Introduction: Teacher goes through common mistakes in the test\nGroup work: in groups learners correct the test questions they got wrong; groups explain answers\nConclusion: individual corrections marked; remedial work for learners who need it"
              : "Introduction: Quick oral quiz on " + lc(tp) + "\nGroup work: Learners work in groups on revision questions on " + lc(tp) + " and share answers\nConclusion: teacher summarises key points; individual revision exercise",
          media: test ? "Test papers" : "Worksheets, Charts, Learner's Book", refs: somFor(subject, grade, language, null).replace(/, p\. __/, ""), evaluation: ""
        });
      }
    }
    return {
      id: uid(), grade, subject, language: subject === "Indigenous Language" ? language : "", term, year: S.year, perWeek: L, source,
      aims: aimsFor(subject), rows, created: Date.now(), updated: Date.now()
    };
  }
  const weekCount = (s) => new Set(s.rows.map((r) => r.weekEnding || r.id)).size;

  function lessonFromRow(scheme, row) {
    const sub = row.sub || (row.content || row.topic).replace(/^Consolidation, practice and remediation:\s*/, "").split(/;\s*|\n/)[0];
    const media = (row.media || "").split(/,\s*/).filter(Boolean);
    const mp = methodParts(row.methods);
    const acts = mp.group ? [] : (row.methods || "").split(/,\s*/).filter(Boolean);
    const g = scheme.grade;
    const focus = String(row.content || "").split("\n")[1] || "";
    return {
      id: uid(), schemeId: scheme.id, date: row.date || (row.weekEnding ? iso(addDays(parse(row.weekEnding), -4)) : today()), time: row.time ? row.time + " (30 minutes)" : "30 minutes",
      grade: g, subject: subjectLabel(scheme), topic: row.topic, sub: sub + (focus && !/;/.test(focus) ? " (" + focus + ")" : ""),
      som: (row.refs || "").split("\n").slice(0, 2).join("; "), media: row.media || "",
      assumed: "Learners have some knowledge of " + lc(sub) + " from everyday life and previous lessons.",
      objectives: (row.objectives || "").replace("By the end of the week", "By the end of the lesson"),
      competencies: row.competencies || "",
      steps: [
        { stage: "Introduction", time: "5 min", content: "Link to previous lesson / learners' experiences", organisation: mp.intro ? "Whole class. " + mp.intro.charAt(0).toUpperCase() + mp.intro.slice(1) + "." : "Whole class. Teacher asks oral questions on the previous lesson and introduces " + sub + " using " + (media[0] || "a chart") + ".", coaching: "Encourage all learners to respond. Use local examples." },
        { stage: "Development: Step 1", time: "10 min", content: sub, organisation: (acts[0] ? acts[0] + ". " : "") + "Teacher explains and demonstrates using " + (media.slice(0, 2).join(" and ") || "teaching aids") + ". Learners observe, ask and answer questions.", coaching: "Check understanding with probing questions." },
        { stage: "Development: Step 2 (group work)", time: "10 min", content: "Group work on " + sub, organisation: mp.group ? mp.group.charAt(0).toUpperCase() + mp.group.slice(1) + "." : "Learners work in groups: " + lc(acts[1] || "complete a task on " + sub) + ", then report back to the class.", coaching: "Move around guiding groups. Assist learners who are struggling." },
        { stage: "Conclusion", time: "5 min", content: "Summary of key points", organisation: mp.conclusion ? mp.conclusion.charAt(0).toUpperCase() + mp.conclusion.slice(1) + "." : "Teacher and learners summarise the lesson through questions and answers. Learners do individual written work.", coaching: "Follow-up questions. Mark work as learners write." }
      ],
      written: "Individual exercise on " + sub + " (Learner's Book page __).",
      strengths: "", weaknesses: "", wayForward: "",
      created: Date.now()
    };
  }

  // ---------- native bridge: files, sharing, printing ----------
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

  /** Bottom sheet offering Share / Save / Open for a PDF built on demand by makeDoc(). */
  function pdfSheet(title, fileName, makeDoc) {
    closeSheet();
    const wrap = document.createElement("div");
    wrap.className = "sheet-wrap"; wrap.id = "sheet";
    wrap.innerHTML = '<div class="sheet" role="dialog" aria-label="PDF options"><div class="grab"></div>' +
      '<div class="row"><div class="pdf-ic">PDF</div><div class="grow"><b>' + esc(title) + '</b><div class="small muted">' + esc(fileName) + "</div></div></div>" +
      '<div class="sheet-actions">' +
      '<button class="btn block" data-a="share">📤 Share PDF <span class="small" style="opacity:.8">(WhatsApp, Email, Drive…)</span></button>' +
      '<button class="btn ghost block" data-a="save">💾 Save to phone</button>' +
      '<button class="btn ghost block" data-a="open">👁 Open / view</button>' +
      '<button class="btn ghost block" data-a="cancel">Cancel</button></div></div>';
    document.body.appendChild(wrap);
    requestAnimationFrame(() => wrap.classList.add("open"));
    wrap.addEventListener("click", (e) => {
      if (e.target === wrap) { closeSheet(); return; }
      const b = e.target.closest("[data-a]"); if (!b) return;
      const a = b.dataset.a; if (a === "cancel") { closeSheet(); return; }
      b.disabled = true; const old = b.innerHTML; b.innerHTML = "⏳ Preparing PDF…";
      setTimeout(() => {
        try {
          const doc = makeDoc();
          if (NATIVE && NATIVE.sharePdf) {
            const b64 = doc.output("datauristring").split(",")[1];
            if (a === "share") NATIVE.sharePdf(fileName, b64);
            else if (a === "save") NATIVE.savePdf(fileName, b64);
            else NATIVE.openPdf(fileName, b64);
          } else {
            const blob = doc.output("blob");
            if (a === "share" && navigator.canShare && navigator.canShare({ files: [new File([blob], fileName, { type: "application/pdf" })] })) {
              navigator.share({ files: [new File([blob], fileName, { type: "application/pdf" })], title }).catch(() => {});
            } else if (a === "open") { window.open(URL.createObjectURL(blob), "_blank"); }
            else { doc.save(fileName); }
          }
          closeSheet();
        } catch (err) { console.error(err); toast("Sorry, the PDF could not be made"); b.disabled = false; b.innerHTML = old; }
      }, 30);
    });
  }
  function closeSheet() { const s = $("#sheet"); if (s) s.remove(); }

  // ---------- PDF builders ----------
  const P = window.NomaPDF;
  const dayShort = (d) => (d ? DAYS[parse(d).getDay()].slice(0, 3) : "");
  function lessonLabel(r) { return r.lesson ? "L" + r.lesson + (r.date ? "\n" + dayShort(r.date) + " " + fmtShort(r.date).slice(0, 5) : "") + (r.time ? "\n" + String(r.time).split(/[–-]/)[0] : "") : ""; }
  function schemePdf(s) {
    let band = -1, prevWe = null;
    const rows = s.rows.map((r) => {
      const start = r.weekEnding !== prevWe; if (start) { band++; prevWe = r.weekEnding; }
      return {
        week: start ? (r.weekEnding ? fmtShort(r.weekEnding) : "") + (r.week ? "\nWeek " + r.week : "") : "", weekStart: start, band,
        lesson: lessonLabel(r), topic: r.topic, content: r.content, objectives: r.objectives, competencies: r.competencies, som: r.refs, media: r.media, methods: r.methods, evaluation: r.evaluation
      };
    });
    const syl = SYL[canon(s.subject)];
    return P.scheme({
      school: S.profile.school || "School", teacher: teacherName(), district: S.profile.district, head: S.profile.head,
      className: classLabel(s.grade), term: s.term, year: s.year, subject: subjectLabel(s), grade: gradeLabel(s.grade), weeks: weekCount(s),
      periods: s.perWeek ? s.perWeek + " x 30 min" : ((D.SUBJECT_INFO[canon(s.subject)] || {}).periods || ""),
      syllabus: s.source === "syllabus" && syl ? syl.title.replace(/^Revised /, "") : "MoPSE " + levelLabel(s.grade),
      aims: String(s.aims || "").split("\n").map((a) => a.replace(/^\s*\d+[.)]\s*/, "").trim()).filter((a) => a && !/^learners should/i.test(a)),
      rows
    });
  }
  function lessonPdf(l) {
    return P.lesson({
      school: S.profile.school || "School", teacher: teacherName(), date: l.date ? fmt(l.date) : "", time: l.time, className: classLabel(l.grade),
      subject: l.subject, grade: gradeLabel(l.grade), learners: String(S.learners.length || "____"), topic: l.topic, sub: l.sub, som: l.som, media: l.media,
      assumed: l.assumed, competencies: l.competencies, objectives: l.objectives, steps: l.steps, written: l.written,
      strengths: l.strengths, weaknesses: l.weaknesses, wayForward: l.wayForward
    });
  }
  function reportsPdf(t, rows) {
    const rd = reportData(t);
    return P.reports({
      school: S.profile.school || "School", term: t, year: S.year, className: classLabel(), teacher: teacherName(), head: S.profile.head,
      list: rows.map((r) => {
        const att = attendanceFor(r.l.id, t);
        return {
          name: r.l.name, position: r.pos, total: rd.total, average: r.avg,
          attendance: att.days ? Math.round(((att.p + att.l) / att.days) * 100) + "% (" + (att.p + att.l) + "/" + att.days + ")" : "",
          subjects: rd.subjects.map((s) => [s, r.subj[s] != null ? r.subj[s] : null, rating(r.subj[s])]),
          comment: S.comments[t + "|" + r.l.id] != null ? S.comments[t + "|" + r.l.id] : autoComment(r.avg, r.l.name)
        };
      })
    });
  }

  // ---------- on-screen scheme preview (HTML) ----------
  function schemeDoc(s) {
    const lessons = s.rows.some((r) => r.lesson);
    let prevWe = null;
    const rows = s.rows.map((r) => {
      const start = r.weekEnding !== prevWe; prevWe = r.weekEnding;
      return "<tr" + (start ? ' class="wk-start"' : "") + "><td><b>" + (start ? esc(r.weekEnding ? fmtShort(r.weekEnding) : "") + (r.week ? "<br><span class='muted'>Wk " + r.week + "</span>" : "") : "") + "</b></td>" +
        (lessons ? "<td><b>" + esc(lessonLabel(r)).replace(/\n/g, "<br>") + "</b></td>" : "") +
        "<td><b>" + esc(r.topic) + "</b>\n" + esc(r.content) + "</td><td>" + esc(r.objectives) +
        "</td><td>" + esc(r.competencies) + "</td><td>" + esc(r.refs) + "</td><td>" + esc(r.media) + "</td><td>" + esc(r.methods) + "</td><td>" + esc(r.evaluation) + "</td></tr>";
    }).join("");
    return '<div class="doc"><h1>' + esc(S.profile.school || "School") + '</h1><h2>SCHEME OF WORK · ' + esc(subjectLabel(s)) + " · " + esc(gradeLabel(s.grade)) + " · Term " + s.term + " " + s.year + "</h2>" +
      '<div class="aims"><b>General aims — by the end of the term, learners should be able to:</b>\n' + esc(String(s.aims || "").split("\n").map((a) => "• " + a.replace(/^\s*\d+[.)]\s*/, "")).join("\n")) + "</div>" +
      "<table><thead><tr><th>Week ending</th>" + (lessons ? "<th>Lesson</th>" : "") + "<th>Content / Topic</th><th>Objectives</th><th>Competencies / Skills</th><th>S.O.M</th><th>Media</th><th>Methods / Activities</th><th>Evaluation</th></tr></thead><tbody>" +
      rows + "</tbody></table></div>";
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
    closeSheet();
    const path = (location.hash || "#/").slice(1) || "/";
    const old = $("#view"); const view = old.cloneNode(false); old.replaceWith(view);
    for (const r of routes) {
      const m = path.match(r.re);
      if (m) { window.scrollTo(0, 0); r.fn(view, ...m.slice(1).map(decodeURIComponent)); return; }
    }
    location.hash = "#/";
  }
  window.addEventListener("hashchange", render);
  // Called by the Android back button. Returns "1" if handled.
  window.nomaBack = function () {
    if ($("#sheet")) { closeSheet(); return "1"; }
    const b = $("#backBtn");
    if (!b.hidden) { b.click(); return "1"; }
    const path = (location.hash || "#/").slice(1);
    if (path && path !== "/") { location.hash = "#/"; return "1"; }
    return "0";
  };

  function opt(v, label, sel) { return '<option value="' + esc(v) + '"' + (String(v) === String(sel) ? " selected" : "") + ">" + esc(label) + "</option>"; }
  function gradeOptions(sel) { return D.GRADES.map((g) => opt(g, gradeLabel(g), sel)).join(""); }
  function subjectOptions(sel) { return D.SUBJECTS.map((s) => opt(s, s, sel)).join(""); }
  function tile(href, ic, t, d) { return '<a class="tile" href="' + href + '"><div class="ic">' + ic + '</div><div class="t">' + esc(t) + '</div><div class="d">' + esc(d) + "</div></a>"; }
  function subjIcon(s) { return (D.SUBJECT_INFO[canon(s)] || {}).icon || "📘"; }
  function schemeItem(s) {
    return '<a class="item" href="#/scheme/' + s.id + '"><span class="sic">' + subjIcon(s.subject) + '</span><div class="grow"><div><b>' + esc(subjectLabel(s)) + '</b></div><div class="meta">' + esc(gradeLabel(s.grade)) + " · " + weekCount(s) + " weeks" + (s.perWeek ? " · " + s.rows.length + " lessons" : "") + '</div></div><span class="badge gold">T' + s.term + " " + s.year + '</span><span class="chev">›</span></a>';
  }

  // ======================= VIEWS =======================
  route("/", (v) => {
    chrome("Noma", { tab: "home" });
    const h = new Date().getHours();
    const set = h < 12 ? D.GREETINGS.morning : h < 17 ? D.GREETINGS.afternoon : D.GREETINGS.evening;
    const greet = set[Math.floor(Date.now() / 864e5) % set.length];
    const p = S.profile;
    const tinfo = termOf(today());
    const pill = tinfo.inTerm ? "Term " + tinfo.term + " · Week " + tinfo.week + " of " + tinfo.total : tinfo.startsIn ? "Term " + tinfo.term + " opens in " + tinfo.startsIn + " days" : "School holiday";
    const todayAtt = S.attendance[today()] || {};
    const marked = Object.keys(todayAtt).length;
    const present = Object.values(todayAtt).filter((x) => x !== "A").length;
    const dow = new Date().getDay();
    const ttToday = dow >= 1 && dow <= 5 ? S.timetable.periods.map((pp, i) => ({ pp, s: S.timetable.cells[(dow - 1) + "-" + i] })).filter((x) => x.s) : [];
    // This week's (or next teaching week's) scheme rows
    const fri = thisFriday();
    const week = [];
    const td = today();
    S.schemes.forEach((s) => { const r = s.rows.find((x) => (x.date ? x.date >= td : x.weekEnding && x.weekEnding >= fri)); if (r && r.weekEnding && r.weekEnding <= iso(addDays(parse(fri), 7 * 6))) week.push({ s, r }); });
    week.sort((a, b) => (a.r.date || a.r.weekEnding).localeCompare(b.r.date || b.r.weekEnding));
    const setupSteps = [!!p.name && !!p.school, S.schemes.length > 0, S.learners.length > 0];
    v.innerHTML =
      '<div class="hero"><div class="greet">' + esc(greet) + (p.name ? ", " + esc((p.title ? p.title + " " : "") + p.name.split(" ").slice(-1)[0]) : "") + '!</div>' +
      '<div class="sub">' + esc(DAYS[new Date().getDay()] + ", " + fmt(new Date())) + (p.school ? " · " + esc(p.school) : "") + '</div><span class="pill">' + esc(pill) + "</span></div>" +
      (setupSteps.some((x) => !x) ? '<div class="card getting-started"><h2>Get started in 3 steps</h2>' +
        '<a class="gs ' + (setupSteps[0] ? "done" : "") + '" href="#/settings"><span class="n">1</span><span class="grow">Add your name, school and class</span><span class="chev">›</span></a>' +
        '<a class="gs ' + (setupSteps[1] ? "done" : "") + '" href="#/schemes/new"><span class="n">2</span><span class="grow">Generate your first scheme of work</span><span class="chev">›</span></a>' +
        '<a class="gs ' + (setupSteps[2] ? "done" : "") + '" href="#/class"><span class="n">3</span><span class="grow">Add your learners</span><span class="chev">›</span></a></div>' : "") +
      (week.length ? '<div class="card"><div class="spread"><h2>📅 Next lessons</h2><span class="small muted">w/e ' + esc(fmt(week[0].r.weekEnding)) + '</span></div><div class="list">' +
        week.map(({ s, r }) => '<div class="item"><span class="sic">' + subjIcon(s.subject) + '</span><div class="grow"><b>' + esc(subjectLabel(s)) + '</b>' + (r.lesson ? ' <span class="small muted">· Lesson ' + r.lesson + (r.date ? " · " + esc(dayShort(r.date) + " " + fmtShort(r.date).slice(0, 5)) : "") + (r.time ? " " + esc(String(r.time).split(/[–-]/)[0]) : "") + "</span>" : "") + '<div class="meta">' + esc(r.topic) + " — " + esc(String(r.content || "").split("\n")[0].slice(0, 80)) + '</div></div><button class="btn sm ghost" data-lp="' + s.id + "|" + r.id + '">📝 Plan</button></div>').join("") + "</div></div>" : "") +
      '<div class="grid2 g4">' +
      '<div class="card stat"><div class="n">' + S.schemes.length + '</div><div class="l">Schemes</div></div>' +
      '<div class="card stat"><div class="n">' + S.lessons.length + '</div><div class="l">Lesson plans</div></div>' +
      '<div class="card stat"><div class="n">' + S.learners.length + '</div><div class="l">Learners</div></div>' +
      '<div class="card stat"><div class="n">' + (marked ? Math.round((present / marked) * 100) + "%" : "–") + '</div><div class="l">Present today</div></div></div>' +
      '<div class="grid2">' +
      tile("#/schemes/new", "📘", "New scheme", "Whole term in seconds, syllabus-based") +
      tile("#/lessons", "📝", "Lesson plans", "Official MoPSE format") +
      tile("#/register/" + today(), "✅", "Mark register", "Today's attendance") +
      tile("#/marks", "📊", "Mark book", "Tests, averages, PDF") +
      tile("#/reports", "🧾", "Reports", "Positions & comments") +
      tile("#/timetable", "🗓️", "Timetable", "Your weekly lessons") + "</div>" +
      (ttToday.length ? '<div class="card"><h2>Today\'s timetable</h2><ul class="list">' + ttToday.map((x) => '<li><span class="badge">' + esc(x.pp) + '</span><span class="grow">' + esc(x.s) + "</span></li>").join("") + "</ul></div>" : "") +
      (S.schemes.length ? '<div class="card"><div class="spread"><h2>Recent schemes</h2><a href="#/schemes" class="small">See all</a></div><div class="list">' + S.schemes.slice().sort((a, b) => b.updated - a.updated).slice(0, 3).map(schemeItem).join("") + "</div></div>" : "");
    v.addEventListener("click", (e) => {
      const b = e.target.closest("[data-lp]"); if (!b) return;
      const [sid, rid] = b.dataset.lp.split("|"); const s = findScheme(sid); const r = s && s.rows.find((x) => x.id === rid); if (!r) return;
      const l = lessonFromRow(s, r); S.lessons.push(l); save(true); location.hash = "#/lesson/" + l.id;
    });
  });

  // ---------- Schemes ----------
  route("/schemes", (v) => {
    chrome("Schemes of Work", { tab: "schemes" });
    const list = S.schemes.slice().sort((a, b) => b.updated - a.updated);
    v.innerHTML = (list.length
      ? '<input class="search" id="q" placeholder="🔍 Search by learning area, grade or term…"><div class="card"><div class="list" id="slist">' + list.map(schemeItem).join("") + "</div></div>"
      : '<div class="empty"><div class="big">📘</div><p><b>No schemes yet</b></p><p class="small">Tap + to generate complete term schemes of work for any grade — one learning area or all six at once.</p><a class="btn" href="#/schemes/new">Generate a scheme</a></div>') +
      '<a class="fab" href="#/schemes/new" aria-label="New scheme">+</a>';
    const q = $("#q");
    if (q) q.oninput = () => { const t = q.value.toLowerCase(); $("#slist").innerHTML = list.filter((s) => (subjectLabel(s) + " " + gradeLabel(s.grade) + " term " + s.term + " " + s.year).toLowerCase().includes(t)).map(schemeItem).join("") || '<p class="muted small">No match.</p>'; };
  });

  route("/schemes/new", (v) => {
    chrome("New Scheme", { back: "#/schemes", tab: "schemes" });
    const tinfo = termOf(today());
    const ttCount = D.SUBJECTS.reduce((a, s) => a + ttSlots(s).length, 0);
    v.innerHTML = '<div class="card"><h2>Generate schemes of work</h2><p class="muted small" style="margin-top:0">Noma plans every lesson of the term from the official MoPSE 2024–2030 syllabus for the grade you choose: three objectives per lesson, the syllabus page number, media and activities, in the official scheme format. Everything stays editable.</p>' +
      '<label>1. Grade <span class="req">*</span></label><select id="g"><option value="">Choose the grade you teach…</option>' + gradeOptions("") + "</select>" +
      '<label>2. Term</label><select id="t">' + [1, 2, 3].map((t) => opt(t, "Term " + t + " " + S.year, tinfo.term)).join("") + "</select>" +
      "<label>3. Learning areas and lessons per week</label><div class='checks' id='subs'>" + D.SUBJECTS.map((s, i) =>
        '<div class="check lpw"><label class="grow"><input type="checkbox" value="' + esc(s) + '"' + (i === 0 ? " checked" : "") + "><span>" + subjIcon(s) + " " + esc(s) + '</span><small class="muted" data-n="' + esc(s) + '"></small></label>' +
        '<div class="lpw-in"><input type="number" min="1" max="15" inputmode="numeric" data-l="' + esc(s) + '" value="' + lessonsPerWeek(s) + '" aria-label="Lessons per week for ' + esc(s) + '"><small class="muted">per week</small></div></div>').join("") + "</div>" +
      '<div class="row" style="margin-top:6px"><button class="btn sm ghost" id="all">Select all six</button><button class="btn sm ghost" id="none">Clear</button></div>' +
      '<p class="small muted">' + (ttCount ? "🗓️ Lessons per week come from your timetable (" + ttCount + " lessons). " : "🗓️ Lessons per week are the syllabus time allocations. <b>Import or fill in your timetable</b> to use your own and give every lesson its day and time. ") + '<a href="#/timetable">Timetable</a></p>' +
      '<div id="langWrap" hidden><label>Indigenous language</label><select id="lang">' + D.LANGUAGES.map((l) => opt(l, l, S.profile.language || "ChiShona")).join("") + "</select></div>" +
      '<p class="small muted" id="winfo"></p>' +
      '<button class="btn block gold" id="gen" disabled>⚡ Generate</button>' +
      '<p class="small muted">Tip: to use your own topics instead, type them in <a href="#/topics">Syllabus Topics</a> → My Topic Bank.</p></div>';
    const chosen = () => $$("#subs input[type=checkbox]:checked").map((i) => i.value);
    const upd = () => {
      const g = $("#g").value;
      $("#langWrap").hidden = !chosen().includes("Indigenous Language");
      const t = Number($("#t").value); const w = termWeeks(t); const ts = S.terms[t - 1];
      $$("[data-n]").forEach((el) => {
        if (!g) { el.textContent = ""; return; }
        const custom = S.customTopics[el.dataset.n + "|" + g];
        const su = !(custom && custom.length) && sylUnits(el.dataset.n, g);
        if (su) { const tu = unitsForTerm(su, t, el.dataset.n); const ps = tu.map((u) => [].concat(u.p)).flat(); el.textContent = "✓ Syllabus: " + tu.length + " sub-topics this term, pp. " + Math.min(...ps) + "–" + Math.max(...ps); el.className = "ok"; }
        else { const n = topicsFor(el.dataset.n, g).length; el.textContent = custom && custom.length ? n + " topics from My Topic Bank" : n ? n + " suggested topics/yr (page numbers to fill in)" : "no topics"; el.className = "muted"; }
      });
      $("#winfo").innerHTML = w.length ? "📆 " + w.length + " weeks: " + fmt(ts.start) + " – " + fmt(ts.end) + ' (last week: revision and test). <a href="#/settings">Change term dates</a>' : '<b>Set term dates first</b> in <a href="#/settings">Settings</a>.';
      const n = chosen().length;
      $("#gen").disabled = !g || !n;
      $("#gen").textContent = !g ? "Choose a grade first" : "⚡ Generate " + (n > 1 ? n + " schemes" : "scheme") + " for " + gradeLabel(g);
    };
    $("#g").onchange = upd; $("#t").onchange = upd; $("#subs").onchange = upd;
    $("#all").onclick = () => { $$("#subs input[type=checkbox]").forEach((i) => (i.checked = true)); upd(); };
    $("#none").onclick = () => { $$("#subs input[type=checkbox]").forEach((i) => (i.checked = false)); upd(); };
    upd();
    $("#gen").onclick = () => {
      const t = Number($("#t").value), subs = chosen(), g = $("#g").value;
      if (!g) { toast("Choose a grade first"); $("#g").focus(); return; }
      if (!subs.length) { toast("Choose at least one learning area"); return; }
      if (!termWeeks(t).length) { toast("Please set term dates in Settings first"); return; }
      S.profile.language = $("#lang").value;
      const made = subs.map((s) => generateScheme({ grade: g, subject: s, term: t, language: $("#lang").value, perWeek: Number(($$('[data-l]').find((i) => i.dataset.l === s) || {}).value) }));
      S.schemes.push(...made); save(true);
      toast(made.length > 1 ? made.length + " schemes generated ✓" : "Scheme generated ✓ (" + made[0].rows.length + " lessons)");
      location.hash = made.length > 1 ? "#/schemes" : "#/scheme/" + made[0].id;
    };
  });

  function findScheme(id) { return S.schemes.find((s) => s.id === id); }
  function schemeFile(s) { return slug("Scheme " + subjectLabel(s) + " " + gradeLabel(s.grade) + " Term " + s.term + " " + s.year) + ".pdf"; }

  route("/scheme/:id", (v, id) => {
    const s = findScheme(id); if (!s) { location.hash = "#/schemes"; return; }
    chrome(subjectLabel(s) + " · " + gradeLabel(s.grade), { back: "#/schemes", tab: "schemes", actions: [{ label: "📄 PDF", fn: () => pdfSheet("Scheme of work", schemeFile(s), () => schemePdf(s)) }] });
    const fields = [["topic", "Topic"], ["content", "Sub-topic / content"], ["objectives", "Objectives (3 per lesson)"], ["competencies", "Competencies / skills / knowledge"], ["refs", "S.O.M (source of matter)"], ["media", "Media"], ["methods", "Methods / activities (introduction, group work, conclusion)"], ["evaluation", "Evaluation"]];
    const lessonCard = (r) => {
      const objs = String(r.objectives || "").split("\n").filter((x) => /^\d+[.)]/.test(x.trim())).join("\n") || r.objectives;
      const pg = (String(r.refs || "").match(/pp?\. \d+(-\d+)?/) || [])[0];
      return '<div class="card lesson-card" data-row="' + r.id + '"><div class="lh"><div class="ln">' + (r.lesson ? "L" + r.lesson : "•") + (r.date ? "<small>" + esc(dayShort(r.date)) + "</small>" : "") + (r.time ? "<small>" + esc(String(r.time).split(/[–-]/)[0]) + "</small>" : "") + '</div>' +
        '<div class="grow"><b>' + esc(r.topic) + '</b><div class="small">' + esc(String(r.content || "").split("\n").join(" · ")) + '</div><div class="obj">' + esc(objs) + "</div>" + (pg ? '<span class="pg">📖 Syllabus ' + esc(pg) + "</span>" : "") + "</div></div>" +
        "<details><summary>Edit this lesson</summary>" + fields.map(([f, l]) => "<label>" + l + '</label><textarea data-f="' + f + '"' + (f === "objectives" || f === "refs" || f === "content" ? ' rows="4"' : f === "topic" ? ' rows="1"' : "") + ">" + esc(r[f]) + "</textarea>").join("") + "</details>" +
        '<div class="btns"><button class="btn sm" data-act="lesson">📝 Lesson plan</button><button class="btn sm ghost" data-act="up" aria-label="Move up">↑</button><button class="btn sm ghost" data-act="down" aria-label="Move down">↓</button><button class="btn sm danger" data-act="del">Delete</button></div></div>';
    };
    const groups = []; s.rows.forEach((r) => { const g = groups[groups.length - 1]; if (g && g.we === r.weekEnding) g.rows.push(r); else groups.push({ we: r.weekEnding, rows: [r] }); });
    const weeksHtml = groups.map((g, i) => '<div class="wk-head"><div><span class="wk">Week ' + (g.rows[0].week || i + 1) + '</span> <span class="muted small">· ' + g.rows.length + " lesson" + (g.rows.length > 1 ? "s" : "") + ' · ending</span></div><input type="date" data-wk="' + i + '" value="' + esc(g.we || "") + '"></div>' + g.rows.map(lessonCard).join("")).join("");
    const pages = s.rows.map((r) => String(r.refs || "").match(/pp?\. (\d+)(?:-(\d+))?/)).filter(Boolean).flatMap((m) => [Number(m[1]), Number(m[2] || m[1])]);
    v.innerHTML = '<div class="card"><div class="spread"><div><b>Term ' + s.term + " " + s.year + '</b><div class="muted small">' + groups.length + " weeks · " + s.rows.length + " lessons" + (s.perWeek ? " (" + s.perWeek + " a week)" : "") + " · edited " + fmt(new Date(s.updated)) + '</div></div><span class="badge">✓ Auto-saved</span></div>' +
      (s.source === "syllabus" ? '<p class="small" style="margin:8px 0 0">📖 From the ' + esc(SYL[canon(s.subject)].title) + (pages.length ? ", pages " + Math.min(...pages) + "–" + Math.max(...pages) : "") + ".</p>" : s.perWeek ? '<p class="small muted" style="margin:8px 0 0">Noma doesn\'t have this syllabus yet, so fill in the page numbers in S.O.M.</p>' : "") +
      '<div class="btns"><button class="btn gold" id="pdfBtn">📄 Share / save PDF</button><a class="btn ghost" href="#/scheme/' + id + '/preview">👁 Preview</a></div>' +
      '<details><summary>General aims</summary><textarea id="aims" rows="6">' + esc(s.aims) + "</textarea></details></div>" +
      '<div id="weeks">' + weeksHtml + "</div>" +
      '<div class="btns"><button class="btn ghost" id="addw">+ Add lesson</button><button class="btn ghost" id="regen">↻ Regenerate</button></div>' +
      '<div class="btns"><button class="btn ghost" id="dup">Duplicate</button><button class="btn ghost" id="share">Share as text</button><button class="btn danger" id="delS">Delete</button></div>';
    const touch = () => { s.updated = Date.now(); save(); };
    $("#pdfBtn").onclick = () => pdfSheet("Scheme of work", schemeFile(s), () => schemePdf(s));
    $("#aims").oninput = (e) => { s.aims = e.target.value; touch(); };
    $("#weeks").addEventListener("input", (e) => {
      const card = e.target.closest("[data-row]"); const f = e.target.dataset.f; if (!card || !f) return;
      const row = s.rows.find((r) => r.id === card.dataset.row); if (row) { row[f] = e.target.value; touch(); }
    });
    $("#weeks").addEventListener("change", (e) => {
      const wi = e.target.dataset.wk; if (wi == null) return;
      const g = groups[Number(wi)], nv = e.target.value; if (!g || !nv) return;
      g.rows.forEach((r) => { if (r.date && g.we) r.date = iso(addDays(parse(nv), Math.round((parse(r.date) - parse(g.we)) / 864e5))); r.weekEnding = nv; });
      touch(); save(true); render();
    });
    $("#weeks").addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]"); if (!b) return;
      const card = b.closest("[data-row]"); const idx = s.rows.findIndex((r) => r.id === card.dataset.row); const row = s.rows[idx];
      if (b.dataset.act === "lesson") { const l = lessonFromRow(s, row); S.lessons.push(l); save(true); location.hash = "#/lesson/" + l.id; return; }
      if (b.dataset.act === "del") { if (!confirm("Delete this lesson?")) return; s.rows.splice(idx, 1); }
      const swap = (j) => { const a = s.rows[idx], o = s.rows[j]; ["weekEnding", "week", "lesson", "date", "time"].forEach((k) => { const t = a[k]; a[k] = o[k]; o[k] = t; }); s.rows[idx] = o; s.rows[j] = a; };
      if (b.dataset.act === "up" && idx > 0) swap(idx - 1);
      if (b.dataset.act === "down" && idx < s.rows.length - 1) swap(idx + 1);
      touch(); save(true); render();
    });
    $("#addw").onclick = () => {
      const last = s.rows[s.rows.length - 1];
      const r = makeRow(s.subject, s.grade, "New topic", ["Content"], last ? last.weekEnding : "", rng(uid()), s.language);
      if (last && last.lesson) { r.week = last.week; r.lesson = last.lesson + 1; }
      s.rows.push(r); touch(); save(true); render();
      setTimeout(() => window.scrollTo(0, document.body.scrollHeight), 50);
    };
    $("#regen").onclick = () => {
      if (!confirm("Regenerate all lessons? Your edits to this scheme will be replaced.")) return;
      const fresh = generateScheme({ grade: s.grade, subject: s.subject, term: s.term, language: s.language, perWeek: s.perWeek, seed: uid() });
      s.rows = fresh.rows; s.perWeek = fresh.perWeek; s.source = fresh.source; touch(); save(true); render(); toast("Regenerated");
    };
    $("#dup").onclick = () => { const c = JSON.parse(JSON.stringify(s)); c.id = uid(); c.updated = c.created = Date.now(); c.rows.forEach((r) => (r.id = uid())); S.schemes.push(c); save(true); toast("Duplicated"); location.hash = "#/scheme/" + c.id; };
    $("#share").onclick = () => shareText(subjectLabel(s) + " – " + gradeLabel(s.grade) + " – Term " + s.term + " " + s.year + "\n\n" + s.rows.map((r, i) => (r.lesson ? "Week " + r.week + ", Lesson " + r.lesson + (r.date ? " (" + dayShort(r.date) + " " + fmt(r.date) + ")" : "") : "Week " + (i + 1) + " (" + (r.weekEnding ? fmt(r.weekEnding) : "") + ")") + ": " + r.topic + "\n" + r.content + "\n" + r.objectives + "\nS.O.M: " + String(r.refs || "").split("\n")[0]).join("\n\n") + "\n\n— made with Noma");
    $("#delS").onclick = () => { if (!confirm("Delete this whole scheme?")) return; S.schemes = S.schemes.filter((x) => x.id !== s.id); save(true); location.hash = "#/schemes"; };
  });

  route("/scheme/:id/preview", (v, id) => {
    const s = findScheme(id); if (!s) { location.hash = "#/schemes"; return; }
    chrome("Preview", { back: "#/scheme/" + id, tab: "schemes", actions: [{ label: "📄 PDF", fn: () => pdfSheet("Scheme of work", schemeFile(s), () => schemePdf(s)) }] });
    v.innerHTML = '<p class="small muted">A quick look at your scheme. Tap <b>PDF</b> for the full, professional A4 landscape document to share or print.</p><div class="preview wide">' + schemeDoc(s) + "</div>";
  });

  // ---------- Lesson plans ----------
  function lessonFile(l) { return slug("Lesson plan " + l.subject + " " + gradeLabel(l.grade) + " " + (l.date || "")) + ".pdf"; }
  route("/lessons", (v) => {
    chrome("Lesson Plans", { back: "#/more", tab: "more" });
    const list = S.lessons.slice().sort((a, b) => (b.date || "").localeCompare(a.date || "") || b.created - a.created);
    v.innerHTML = '<div class="card small muted">Tip: open a scheme and tap <b>📝 Lesson plan</b> on any week — Noma fills in the official MoPSE lesson plan for you.</div>' +
      (list.length ? '<div class="card"><div class="list">' + list.map((l) => '<a class="item" href="#/lesson/' + l.id + '"><span class="sic">' + subjIcon(l.subject) + '</span><div class="grow"><b>' + esc(l.sub || l.topic || "Untitled") + '</b><div class="meta">' + esc(l.subject) + " · " + esc(gradeLabel(l.grade)) + " · " + esc(l.date ? fmt(l.date) : "") + '</div></div><span class="chev">›</span></a>').join("") + "</div></div>"
        : '<div class="empty"><div class="big">📝</div><p>No lesson plans yet.</p></div>') +
      '<button class="fab" id="newL" aria-label="New lesson plan">+</button>';
    $("#newL").onclick = () => {
      const l = { id: uid(), date: today(), time: "30 minutes", grade: S.profile.grade, subject: "Mathematics", topic: "", sub: "", som: "", media: "", assumed: "", competencies: "",
        objectives: "By the end of the lesson learners should be able to:\n1. \n2. \n3. ",
        steps: [{ stage: "Introduction", time: "5 min", content: "", organisation: "", coaching: "" }, { stage: "Development", time: "20 min", content: "", organisation: "", coaching: "" }, { stage: "Conclusion", time: "5 min", content: "", organisation: "", coaching: "" }],
        written: "", strengths: "", weaknesses: "", wayForward: "", created: Date.now() };
      S.lessons.push(l); save(true); location.hash = "#/lesson/" + l.id;
    };
  });
  route("/lesson/:id", (v, id) => {
    const l = S.lessons.find((x) => x.id === id); if (!l) { location.hash = "#/lessons"; return; }
    const sheet = () => pdfSheet("Lesson plan", lessonFile(l), () => lessonPdf(l));
    chrome("Lesson Plan", { back: "#/lessons", tab: "more", actions: [{ label: "📄 PDF", fn: sheet }] });
    const ta = (f, label, rows) => "<label>" + label + '</label><textarea data-f="' + f + '" rows="' + (rows || 2) + '">' + esc(l[f]) + "</textarea>";
    v.innerHTML = '<div class="card"><div class="fields2"><div><label>Date</label><input type="date" data-f="date" value="' + esc(l.date) + '"></div><div><label>Time</label><input data-f="time" value="' + esc(l.time) + '"></div></div>' +
      '<div class="fields2"><div><label>Grade</label><select data-f="grade">' + gradeOptions(l.grade) + '</select></div><div><label>Learning area</label><input data-f="subject" value="' + esc(l.subject) + '" list="subjList2"></div></div>' +
      '<datalist id="subjList2">' + D.SUBJECTS.map((s) => '<option value="' + esc(s) + '">').join("") + "</datalist>" +
      ta("topic", "Topic / content", 1) + ta("sub", "Sub-topic", 1) + ta("som", "S.O.M (source of matter)", 2) + ta("media", "Equipment / media") + ta("assumed", "Assumed knowledge") + ta("competencies", "Competencies") + ta("objectives", "Lesson objectives", 4) + "</div>" +
      '<div class="card"><h2>Lesson steps</h2><div id="steps">' + (l.steps || []).map((st, i) => '<div class="step" data-step="' + i + '"><div class="fields2"><div><label>Stage</label><input data-s="stage" value="' + esc(st.stage) + '"></div><div><label>Time</label><input data-s="time" value="' + esc(st.time) + '"></div></div>' +
        '<label>Content</label><textarea data-s="content">' + esc(st.content) + '</textarea><label>Organisation / activities</label><textarea data-s="organisation" rows="3">' + esc(st.organisation) + '</textarea><label>Coaching points</label><textarea data-s="coaching">' + esc(st.coaching) + '</textarea>' +
        '<div class="btns"><button class="btn sm danger" data-rm="' + i + '">Remove step</button></div></div>').join("") + "</div>" +
      '<div class="btns"><button class="btn sm ghost" id="addStep">+ Add step</button></div></div>' +
      '<div class="card">' + ta("written", "Written work", 2) + '<h2 style="margin-top:12px">Lesson evaluation <span class="small muted">(after the lesson)</span></h2>' + ta("strengths", "Strengths", 2) + ta("weaknesses", "Weaknesses", 2) + ta("wayForward", "Way forward", 2) + "</div>" +
      '<div class="btns"><button class="btn gold" id="pdfL">📄 Share / save PDF</button><button class="btn danger" id="delL">Delete</button></div>';
    v.addEventListener("input", (e) => {
      const f = e.target.dataset.f, sKey = e.target.dataset.s;
      if (f) l[f] = e.target.value;
      else if (sKey) { const i = Number(e.target.closest("[data-step]").dataset.step); l.steps[i][sKey] = e.target.value; }
      else return;
      save();
    });
    v.addEventListener("change", (e) => { if (e.target.tagName === "SELECT" && e.target.dataset.f) { l[e.target.dataset.f] = e.target.value; save(); } });
    v.addEventListener("click", (e) => { const b = e.target.closest("[data-rm]"); if (b && confirm("Remove this step?")) { l.steps.splice(Number(b.dataset.rm), 1); save(true); render(); } });
    $("#addStep").onclick = () => { l.steps.push({ stage: "Step " + (l.steps.length + 1), time: "", content: "", organisation: "", coaching: "" }); save(true); render(); };
    $("#pdfL").onclick = sheet;
    $("#delL").onclick = () => { if (!confirm("Delete this lesson plan?")) return; S.lessons = S.lessons.filter((x) => x.id !== l.id); save(true); location.hash = "#/lessons"; };
  });

  // ---------- My class ----------
  route("/class", (v) => {
    chrome("My Class", { tab: "class" });
    const p = S.profile;
    const boys = S.learners.filter((l) => l.gender === "M").length, girls = S.learners.filter((l) => l.gender === "F").length;
    v.innerHTML = '<div class="grid2">' + tile("#/register/" + today(), "✅", "Register", "Mark attendance") + tile("#/marks", "📊", "Mark book", S.assessments.length + " assessments") +
      tile("#/reports", "🧾", "Reports", "Positions & comments") + tile("#/attendance-summary", "📅", "Attendance", "Monthly summary PDF") + "</div>" +
      '<div class="card"><div class="spread"><h2>' + esc(classLabel()) + ' learners</h2><span class="badge">' + S.learners.length + " · " + boys + " B / " + girls + ' G</span></div>' +
      '<div class="row" style="margin-top:6px"><input class="grow" id="nm" placeholder="Learner\'s full name"><select id="gd" style="width:80px"><option value="F">Girl</option><option value="M">Boy</option></select><button class="btn" id="add">Add</button></div>' +
      '<details style="margin-top:8px"><summary>Add many at once (paste class list)</summary><p class="small muted">One learner per line. Add ", M" or ", F" after a name for gender.</p><textarea id="bulk" rows="5" placeholder="Tendai Moyo, F&#10;Sipho Ndlovu, M"></textarea><button class="btn sm" id="addBulk" style="margin-top:6px">Add all</button></details>' +
      '<ul class="list" id="ll" style="margin-top:8px">' + learnersList() + "</ul>" +
      (S.learners.length ? '<div class="btns"><button class="btn sm ghost" id="listPdf">📄 Class list PDF</button></div>' : "") + "</div>";
    const add = (name, g) => { name = name.trim(); if (!name) return false; S.learners.push({ id: uid(), name, gender: g === "M" ? "M" : "F" }); return true; };
    $("#add").onclick = () => { if (add($("#nm").value, $("#gd").value)) { sortLearners(); save(true); render(); setTimeout(() => $("#nm").focus(), 30); } };
    $("#nm").onkeydown = (e) => { if (e.key === "Enter") $("#add").click(); };
    $("#addBulk").onclick = () => {
      let n = 0; $("#bulk").value.split(/\n/).forEach((line) => { const [name, g] = line.split(","); if (add(name || "", (g || "").trim().toUpperCase().charAt(0))) n++; });
      sortLearners(); save(true); toast(n + " learners added"); render();
    };
    if ($("#listPdf")) $("#listPdf").onclick = () => pdfSheet("Class list", slug("Class list " + classLabel()) + ".pdf", () => P.table({
      school: S.profile.school || "School", title: "Class List", subtitle: classLabel() + " · " + S.year, info: [["Teacher", teacherName()], ["Boys", String(boys)], ["Girls", String(girls)]],
      head: [["#", "Name", "Gender", "Notes"]], body: S.learners.map((l, i) => [String(i + 1), l.name, l.gender === "M" ? "Boy" : "Girl", ""]),
      columnStyles: { 0: { cellWidth: 10, halign: "center" }, 2: { cellWidth: 22 }, 3: { cellWidth: 70 } }, styles: { fontSize: 9.5, cellPadding: 2.2 }
    }));
    $("#ll").onclick = (e) => {
      const b = e.target.closest("[data-del]"); if (b) { if (confirm("Remove this learner?")) { S.learners = S.learners.filter((l) => l.id !== b.dataset.del); save(true); render(); } return; }
      const ed = e.target.closest("[data-edit]");
      if (ed) { const l = S.learners.find((x) => x.id === ed.dataset.edit); const n = prompt("Edit name", l.name); if (n && n.trim()) { l.name = n.trim(); sortLearners(); save(true); render(); } }
    };
  });
  function sortLearners() { S.learners.sort((a, b) => a.name.localeCompare(b.name)); }
  function learnersList() {
    if (!S.learners.length) return '<li class="muted small">No learners yet. Add your class list above.</li>';
    return S.learners.map((l, i) => '<li><span class="muted small" style="width:22px">' + (i + 1) + '.</span><span class="grow" data-edit="' + l.id + '">' + esc(l.name) + '</span><span class="badge ' + (l.gender === "M" ? "" : "gold") + '">' + (l.gender === "M" ? "B" : "G") + '</span><button class="icon-btn" style="color:var(--red);font-size:16px" data-del="' + l.id + '" aria-label="Remove">✕</button></li>').join("");
  }

  route("/register/:date", (v, date) => {
    chrome("Register", { back: "#/class", tab: "class" });
    if (!S.learners.length) { v.innerHTML = '<div class="empty"><div class="big">👥</div><p>Add learners in <a href="#/class">My Class</a> first.</p></div>'; return; }
    const day = S.attendance[date] || {};
    const d = parse(date);
    v.innerHTML = '<div class="card"><div class="row"><button class="btn sm ghost" id="prev" aria-label="Previous day">‹</button><input type="date" id="dt" value="' + esc(date) + '" class="grow"><button class="btn sm ghost" id="next" aria-label="Next day">›</button></div>' +
      '<div class="spread" style="margin-top:8px"><span class="small muted">' + DAYS[d.getDay()] + (d.getDay() === 0 || d.getDay() === 6 ? " — weekend" : "") + ' · <span id="sum"></span></span><button class="btn sm gold" id="allP">All present</button></div></div>' +
      '<div class="card">' + S.learners.map((l) => '<div class="att-row" data-l="' + l.id + '"><span class="nm">' + esc(l.name) + '</span><div class="seg">' + ["P", "A", "L"].map((k) => '<button class="' + k + (day[l.id] === k ? " on" : "") + '" data-k="' + k + '">' + k + "</button>").join("") + "</div></div>").join("") + "</div>" +
      '<p class="small muted">P = present · A = absent · L = late. Saved automatically.</p>';
    const summary = () => { const vals = Object.values(S.attendance[date] || {}); $("#sum").textContent = vals.filter((x) => x === "P").length + " present, " + vals.filter((x) => x === "A").length + " absent, " + vals.filter((x) => x === "L").length + " late" + (S.learners.length - vals.length ? ", " + (S.learners.length - vals.length) + " not marked" : ""); };
    summary();
    $("#dt").onchange = (e) => (location.hash = "#/register/" + e.target.value);
    $("#prev").onclick = () => { let x = addDays(d, -1); while (x.getDay() === 0 || x.getDay() === 6) x = addDays(x, -1); location.hash = "#/register/" + iso(x); };
    $("#next").onclick = () => { let x = addDays(d, 1); while (x.getDay() === 0 || x.getDay() === 6) x = addDays(x, 1); location.hash = "#/register/" + iso(x); };
    v.addEventListener("click", (e) => {
      const b = e.target.closest("[data-k]"); if (!b) return;
      const row = b.closest("[data-l]"); S.attendance[date] = S.attendance[date] || {}; S.attendance[date][row.dataset.l] = b.dataset.k;
      $$("button", row).forEach((x) => x.classList.toggle("on", x === b)); save(); summary();
    });
    $("#allP").onclick = () => { S.attendance[date] = {}; S.learners.forEach((l) => (S.attendance[date][l.id] = "P")); save(true); render(); toast("Everyone marked present"); };
  });

  route("/attendance-summary", (v) => {
    const now = new Date(); const m = (location.hash.split("?m=")[1]) || (now.getFullYear() + "-" + pad(now.getMonth() + 1));
    const dates = Object.keys(S.attendance).filter((d) => d.startsWith(m)).sort();
    const monthName = MONTHS[Number(m.slice(5)) - 1] + " " + m.slice(0, 4);
    const rows = S.learners.map((l) => { let p = 0, a = 0, lt = 0; dates.forEach((d) => { const x = S.attendance[d][l.id]; if (x === "P") p++; else if (x === "A") a++; else if (x === "L") lt++; }); const tot = p + a + lt; return { l, p, a, lt, rate: tot ? ((p + lt) / tot) * 100 : null }; });
    const sheet = () => pdfSheet("Attendance summary", slug("Attendance " + monthName) + ".pdf", () => P.table({
      school: S.profile.school || "School", title: "Attendance Summary", subtitle: classLabel() + " · " + monthName, info: [["Teacher", teacherName()], ["School days recorded", String(dates.length)], ["Learners", String(S.learners.length)]],
      head: [["#", "Name", "Present", "Late", "Absent", "Attendance %"]],
      body: rows.map((r, i) => [String(i + 1), r.l.name, String(r.p), String(r.lt), String(r.a), r.rate == null ? "–" : Math.round(r.rate) + "%"]),
      columnStyles: { 0: { cellWidth: 10, halign: "center" }, 2: { halign: "center", cellWidth: 20 }, 3: { halign: "center", cellWidth: 20 }, 4: { halign: "center", cellWidth: 20 }, 5: { halign: "center", cellWidth: 28, fontStyle: "bold" } },
      styles: { fontSize: 9.5, cellPadding: 2.2 }, signatures: ["Class teacher", "Head"]
    }));
    chrome("Attendance Summary", { back: "#/class", tab: "class", actions: [{ label: "📄 PDF", fn: sheet }] });
    v.innerHTML = '<div class="card"><label>Month</label><input type="month" id="mon" value="' + m + '"><p class="small muted">' + dates.length + ' school days recorded.</p></div>' +
      '<div class="card"><table class="tt"><thead><tr><th style="text-align:left">Name</th><th>P</th><th>L</th><th>A</th><th>%</th></tr></thead><tbody>' +
      rows.map((r) => '<tr><td style="text-align:left">' + esc(r.l.name) + "</td><td>" + r.p + "</td><td>" + r.lt + "</td><td>" + r.a + "</td><td><b>" + (r.rate == null ? "–" : Math.round(r.rate) + "%") + "</b></td></tr>").join("") + "</tbody></table></div>" +
      '<button class="btn block gold" id="pdfA">📄 Share / save PDF</button>';
    $("#mon").onchange = (e) => { location.hash = "#/attendance-summary?m=" + e.target.value; };
    $("#pdfA").onclick = sheet;
  });
  route("/attendance-summary\\?m=([0-9-]+)", (v) => handler("/attendance-summary")(v));

  // ---------- Mark book ----------
  function markbookPdf() {
    const as = S.assessments.slice().sort((a, b) => a.date.localeCompare(b.date));
    return P.table({
      school: S.profile.school || "School", title: "Mark Book", subtitle: classLabel() + " · " + S.year, orientation: as.length > 6 ? "landscape" : "portrait",
      info: [["Teacher", teacherName()], ["Assessments", String(as.length)], ["Learners", String(S.learners.length)]],
      head: [["Name"].concat(as.map((a) => a.subject.split(" ")[0] + "\n" + a.title + "\n(/" + a.outOf + ")"))],
      body: S.learners.map((l) => [l.name].concat(as.map((a) => (a.marks[l.id] != null ? String(a.marks[l.id]) : "–")))),
      columnStyles: { 0: { cellWidth: 44, fontStyle: "bold" } }, styles: { fontSize: 8.5, halign: "center" },
      didParseCell: (d) => { if (d.column.index === 0) d.cell.styles.halign = "left"; }
    });
  }
  route("/marks", (v) => {
    chrome("Mark Book", { back: "#/class", tab: "class", actions: [{ label: "📄 PDF", fn: () => S.assessments.length ? pdfSheet("Mark book", "Mark-book-" + today() + ".pdf", markbookPdf) : toast("No assessments yet") }] });
    const list = S.assessments.slice().sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    v.innerHTML = '<div class="card"><h2>New assessment</h2><label>Title</label><input id="ti" placeholder="e.g. Week 4 test, Mid-term exam">' +
      '<div class="fields2"><div><label>Learning area</label><select id="su">' + subjectOptions("Mathematics") + '</select></div><div><label>Out of</label><input id="oo" type="number" value="20" min="1" inputmode="numeric"></div></div>' +
      '<label>Date</label><input type="date" id="da" value="' + today() + '"><div class="btns"><button class="btn" id="cr">Create &amp; enter marks</button></div></div>' +
      (list.length ? '<div class="card"><div class="spread"><h2>Assessments</h2><button class="btn sm ghost" id="csv">Export CSV</button></div><div class="list">' + list.map((a) => {
        const vals = S.learners.map((l) => pct(a, l)).filter((x) => x != null); const avg = vals.length ? Math.round(vals.reduce((x, y) => x + y, 0) / vals.length) : null;
        return '<a class="item" href="#/assessment/' + a.id + '"><span class="sic">' + subjIcon(a.subject) + '</span><div class="grow"><b>' + esc(a.title) + '</b><div class="meta">' + esc(a.subject) + " · " + fmt(a.date) + " · out of " + a.outOf + '</div></div><span class="badge">' + (avg == null ? "no marks" : "avg " + avg + "%") + '</span><span class="chev">›</span></a>';
      }).join("") + "</div></div>" : "");
    $("#cr").onclick = () => {
      const a = { id: uid(), title: $("#ti").value.trim() || "Test", subject: $("#su").value, outOf: Number($("#oo").value) || 100, date: $("#da").value || today(), marks: {} };
      S.assessments.push(a); save(true); location.hash = "#/assessment/" + a.id;
    };
    if ($("#csv")) $("#csv").onclick = exportCSV;
  });
  route("/assessment/:id", (v, id) => {
    const a = S.assessments.find((x) => x.id === id); if (!a) { location.hash = "#/marks"; return; }
    const sheet = () => pdfSheet("Mark list", slug(a.subject + " " + a.title) + ".pdf", () => {
      const scored = S.learners.map((l) => ({ l, p: pct(a, l) }));
      const ranked = scored.filter((x) => x.p != null).sort((x, y) => y.p - x.p); ranked.forEach((x, i) => (x.pos = i > 0 && Math.abs(ranked[i - 1].p - x.p) < 0.05 ? ranked[i - 1].pos : i + 1));
      const avg = ranked.length ? Math.round(ranked.reduce((s, x) => s + x.p, 0) / ranked.length) : null;
      return P.table({
        school: S.profile.school || "School", title: "Mark List", subtitle: a.subject + " · " + a.title + " · " + fmt(a.date),
        info: [["Class", classLabel()], ["Out of", String(a.outOf)], ["Class average", avg == null ? "–" : avg + "%"]],
        head: [["#", "Name", "Mark", "%", "Position", "Rating"]],
        body: scored.map((x, i) => [String(i + 1), x.l.name, a.marks[x.l.id] != null ? String(a.marks[x.l.id]) : "–", x.p == null ? "–" : Math.round(x.p) + "%", x.pos ? String(x.pos) : "–", rating(x.p)]),
        columnStyles: { 0: { cellWidth: 10, halign: "center" }, 2: { cellWidth: 18, halign: "center" }, 3: { cellWidth: 18, halign: "center" }, 4: { cellWidth: 20, halign: "center" }, 5: { cellWidth: 30 } },
        styles: { fontSize: 9.5, cellPadding: 2.2 }, signatures: ["Class teacher", "Head"]
      });
    });
    chrome(a.title, { back: "#/marks", tab: "class", actions: [{ label: "📄 PDF", fn: sheet }] });
    if (!S.learners.length) { v.innerHTML = '<div class="empty"><p>Add learners in <a href="#/class">My Class</a> first.</p></div>'; return; }
    v.innerHTML = '<div class="card"><div class="spread"><div><b>' + esc(a.subject) + '</b><div class="muted small">' + fmt(a.date) + " · out of " + a.outOf + '</div></div><div id="stats" class="small muted" style="text-align:right"></div></div></div>' +
      '<div class="card">' + S.learners.map((l) => '<div class="att-row"><span class="nm">' + esc(l.name) + '</span><span class="small muted" data-p="' + l.id + '" style="width:44px;text-align:right"></span><input class="mark-input" inputmode="decimal" data-m="' + l.id + '" value="' + esc(a.marks[l.id] != null ? a.marks[l.id] : "") + '" placeholder="–"></div>').join("") + "</div>" +
      '<div class="btns"><button class="btn gold" id="pdfM">📄 Mark list PDF</button><button class="btn danger" id="delA">Delete</button></div>';
    const stats = () => {
      const scored = S.learners.map((l) => ({ l, p: pct(a, l) })).filter((x) => x.p != null).sort((x, y) => y.p - x.p);
      S.learners.forEach((l) => { const p = pct(a, l); $('[data-p="' + l.id + '"]').textContent = p == null ? "" : Math.round(p) + "%"; });
      if (!scored.length) { $("#stats").textContent = "No marks yet"; return; }
      const avg = scored.reduce((x, y) => x + y.p, 0) / scored.length;
      $("#stats").innerHTML = "Average <b>" + Math.round(avg) + "%</b><br>Highest " + Math.round(scored[0].p) + "% · Pass (50%+) " + scored.filter((x) => x.p >= 50).length + "/" + scored.length;
    };
    stats();
    v.addEventListener("input", (e) => {
      const lid = e.target.dataset.m; if (!lid) return;
      const val = e.target.value.trim();
      if (val === "") delete a.marks[lid]; else if (!isNaN(val)) { if (Number(val) > a.outOf) { e.target.style.borderColor = "var(--red)"; toast("Mark is more than " + a.outOf); return; } a.marks[lid] = Number(val); }
      e.target.style.borderColor = ""; save(); stats();
    });
    v.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.dataset.m) { const ins = $$("[data-m]"); const i = ins.indexOf(e.target); if (ins[i + 1]) ins[i + 1].focus(); } });
    $("#pdfM").onclick = sheet;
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

  // ---------- Reports ----------
  route("/reports", (v) => {
    const t = Number((location.hash.split("?t=")[1]) || termOf(today()).term || 1);
    const rd = reportData(t);
    const sorted = rd.rows.slice().sort((a, b) => (a.pos || 999) - (b.pos || 999));
    const all = () => pdfSheet("Term " + t + " reports (" + sorted.length + ")", slug("Reports Term " + t + " " + S.year + " " + classLabel()) + ".pdf", () => reportsPdf(t, sorted));
    const merit = () => pdfSheet("Class results / merit list", slug("Merit list Term " + t + " " + S.year) + ".pdf", () => P.table({
      school: S.profile.school || "School", title: "Class Results – Merit List", subtitle: classLabel() + " · Term " + t + " " + S.year, orientation: rd.subjects.length > 5 ? "landscape" : "portrait",
      info: [["Teacher", teacherName()], ["Learners ranked", String(rd.total)], ["Learning areas", String(rd.subjects.length)]],
      head: [["Pos", "Name"].concat(rd.subjects.map((s) => s.replace("Physical Education and Arts", "PE & Arts").replace("Science and Technology", "Sci & Tech"))).concat(["Average"])],
      body: sorted.map((r) => [r.pos ? String(r.pos) : "–", r.l.name].concat(rd.subjects.map((s) => (r.subj[s] != null ? Math.round(r.subj[s]) + "%" : "–"))).concat([r.avg != null ? Math.round(r.avg) + "%" : "–"])),
      columnStyles: { 0: { cellWidth: 12, halign: "center", fontStyle: "bold" }, 1: { cellWidth: 48, fontStyle: "bold" } }, styles: { fontSize: 8.6, halign: "center" },
      didParseCell: (d) => { if (d.column.index === 1) d.cell.styles.halign = "left"; }, signatures: ["Class teacher", "Head"]
    }));
    chrome("Term Reports", { back: "#/class", tab: "class", actions: rd.rows.length ? [{ label: "📄 All", fn: all }] : [] });
    v.innerHTML = '<div class="card"><div class="chips">' + [1, 2, 3].map((x) => '<button class="chip' + (x === t ? " on" : "") + '" data-t="' + x + '">Term ' + x + "</button>").join("") + "</div>" +
      '<p class="small muted" style="margin-bottom:0">Averages come from Mark Book assessments dated within the term. Tap a learner to edit their comment.</p>' +
      (S.learners.length ? '<div class="btns"><button class="btn gold" id="allR">📄 All reports PDF</button><button class="btn ghost" id="meritB">🏆 Merit list PDF</button></div>' : "") + "</div>" +
      (!S.learners.length ? '<div class="empty"><p>Add learners in <a href="#/class">My Class</a> first.</p></div>' :
        '<div class="card"><div class="list">' + sorted.map((r) => '<a class="item" href="#/report/' + t + "/" + r.l.id + '"><span class="badge' + (r.pos && r.pos <= 3 ? " gold" : "") + '" style="min-width:38px;text-align:center">' + (r.pos || "–") + '</span><div class="grow"><b>' + esc(r.l.name) + '</b><div class="bar" style="margin-top:5px"><i style="width:' + (r.avg || 0) + '%"></i></div></div><b>' + (r.avg != null ? Math.round(r.avg) + "%" : "–") + '</b><span class="chev">›</span></a>').join("") + "</div></div>");
    $$("[data-t]").forEach((b) => (b.onclick = () => (location.hash = "#/reports?t=" + b.dataset.t)));
    if ($("#allR")) { $("#allR").onclick = all; $("#meritB").onclick = merit; }
  });
  route("/reports\\?t=([123])", (v) => handler("/reports")(v));
  route("/report/:t/:lid", (v, t, lid) => {
    t = Number(t);
    const rd = reportData(t); const row = rd.rows.find((r) => r.l.id === lid); if (!row) { location.hash = "#/reports"; return; }
    const key = t + "|" + lid;
    const sheet = () => pdfSheet("Report – " + row.l.name, slug("Report " + row.l.name + " Term " + t) + ".pdf", () => reportsPdf(t, [row]));
    chrome(row.l.name, { back: "#/reports?t=" + t, tab: "class", actions: [{ label: "📄 PDF", fn: sheet }] });
    const cur = S.comments[key] != null ? S.comments[key] : autoComment(row.avg, row.l.name);
    const att = attendanceFor(lid, t);
    v.innerHTML = '<div class="grid2 g3"><div class="card stat"><div class="n">' + (row.avg != null ? Math.round(row.avg) + "%" : "–") + '</div><div class="l">Average</div></div><div class="card stat"><div class="n">' + (row.pos ? row.pos + "/" + rd.total : "–") + '</div><div class="l">Position</div></div><div class="card stat"><div class="n">' + (att.days ? Math.round(((att.p + att.l) / att.days) * 100) + "%" : "–") + '</div><div class="l">Attendance</div></div></div>' +
      '<div class="card"><h2>Learning areas</h2><ul class="list">' + (rd.subjects.length ? rd.subjects.map((s) => '<li><span class="sic">' + subjIcon(s) + '</span><span class="grow">' + esc(s) + '<div class="bar" style="margin-top:4px"><i style="width:' + (row.subj[s] || 0) + '%"></i></div></span><b>' + (row.subj[s] != null ? Math.round(row.subj[s]) + "%" : "–") + "</b></li>").join("") : '<li class="muted small">No marks recorded this term.</li>') + "</ul></div>" +
      '<div class="card"><label style="margin-top:0">Class teacher\'s comment</label><textarea id="cm" rows="3">' + esc(cur) + '</textarea><div class="btns"><button class="btn sm ghost" id="auto">Use suggested comment</button></div></div>' +
      '<button class="btn block gold" id="pdfR">📄 Share / save report PDF</button>';
    $("#cm").oninput = (e) => { S.comments[key] = e.target.value; save(); };
    $("#auto").onclick = () => { delete S.comments[key]; save(true); render(); };
    $("#pdfR").onclick = sheet;
  });

  // ---------- More ----------
  route("/more", (v) => {
    chrome("More", { tab: "more" });
    const item = (href, ic, t, d) => '<a class="item" href="' + href + '"><span style="font-size:22px">' + ic + '</span><div class="grow"><b>' + t + '</b><div class="meta">' + d + '</div></div><span class="chev">›</span></a>';
    v.innerHTML = '<div class="card"><div class="list">' +
      item("#/lessons", "📝", "Lesson plans", "Official MoPSE format, PDF") +
      item("#/timetable", "🗓️", "Timetable", "Your weekly class timetable") +
      item("#/topics", "📚", "Syllabus topics &amp; My Topic Bank", "See the syllabus topics or add your own") +
      item("#/attendance-summary", "📅", "Attendance summary", "Monthly totals, PDF") +
      "</div></div><div class=\"card\"><div class=\"list\">" +
      item("#/settings", "⚙️", "Profile &amp; term dates", "School, class, term calendar") +
      item("#/backup", "💾", "Backup &amp; restore", "Keep your work safe") +
      item("#/about", "ℹ️", "About Noma", "Free for every teacher") + "</div></div>";
  });

  // Import a timetable file (.json) such as {periods:[{start,end,break?}], subjects:{abbr:name}, timetable:{Monday:[...]}}
  function importTimetable(o) {
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    if (!o || typeof o !== "object" || !o.timetable || typeof o.timetable !== "object") throw new Error("This file has no timetable in it.");
    const names = o.subjects && typeof o.subjects === "object" ? o.subjects : {};
    let periods = Array.isArray(o.periods) ? o.periods.filter((p) => p && p.start) : [];
    if (!periods.length && Array.isArray(o.teaching_periods)) periods = o.teaching_periods.map((x) => { const [a, b] = String(x).split("-"); return { start: a, end: b }; });
    if (!periods.length) { const n = Math.max(...days.map((d) => (o.timetable[d] || []).length)); periods = Array.from({ length: n }, (_, i) => ({ start: "Period " + (i + 1), end: "" })); }
    const label = (p) => String(p.start) + (p.end ? "–" + p.end : "") + (p.break ? " " + p.break : "");
    const cells = {};
    days.forEach((d, j) => {
      const list = Array.isArray(o.timetable[d]) ? o.timetable[d] : []; let k = 0;
      periods.forEach((p, i) => {
        if (p.break) { cells[j + "-" + i] = String(p.break).slice(0, 40); return; }
        const ab = list[k++]; if (ab) cells[j + "-" + i] = String(names[ab] || ab).slice(0, 40);
      });
    });
    S.timetable = { periods: periods.map(label), cells };
    const pr = S.profile, notes = [];
    if (o.school && !pr.school) { pr.school = String(o.school).slice(0, 80); notes.push("school"); }
    if (o.teacher && !pr.name) { const m = String(o.teacher).match(/^(Mr|Mrs|Ms|Miss|Dr|Sr)\.?\s+(.*)$/i); if (m) { pr.title = m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase(); pr.name = m[2]; } else pr.name = String(o.teacher); notes.push("teacher"); }
    const cm = String(o.class || "").match(/(\d)\s*([A-Za-z]*)/);
    if (cm) { pr.grade = cm[1]; pr.className = (cm[1] + cm[2]).trim(); notes.push("class"); }
    const lang = Object.values(names).concat(Object.keys(names)).map((n) => String(n).toLowerCase()).map((n) => D.LANGUAGES.find((l) => l.toLowerCase().replace(/^(isi|chi|tshi|xi|i|se)/, "").startsWith(n.replace(/^(isi|chi|tshi|xi|i|se)/, "").slice(0, 4)) && n.length >= 4)).find(Boolean);
    if (lang && ttSubject(lang) === "Indigenous Language") pr.language = lang;
    return notes;
  }

  route("/timetable", (v) => {
    const tt = S.timetable; const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    const sheet = () => pdfSheet("Class timetable", slug("Timetable " + classLabel()) + ".pdf", () => P.table({
      school: S.profile.school || "School", title: "Class Timetable", subtitle: classLabel() + " · " + S.year, orientation: "landscape",
      info: [["Teacher", teacherName()], ["Class", classLabel()], ["Year", String(S.year)]],
      head: [["Time"].concat(days)], body: tt.periods.map((p, i) => [p].concat(days.map((d, j) => tt.cells[j + "-" + i] || ""))),
      columnStyles: { 0: { cellWidth: 34, fontStyle: "bold" } }, styles: { fontSize: 9.5, cellPadding: 2.6, halign: "center", valign: "middle" },
      didParseCell: (d) => { if (d.section === "body" && /break|lunch/i.test(String(d.row.raw[0]) + " " + String(d.cell.raw))) { d.cell.styles.fillColor = [255, 244, 207]; d.cell.styles.fontStyle = "bold"; } }
    }));
    chrome("Timetable", { back: "#/more", tab: "more", actions: [{ label: "📄 PDF", fn: sheet }] });
    const sums = D.SUBJECTS.map((x) => [x, ttSlots(x).length]).filter((x) => x[1]);
    v.innerHTML = '<div class="card"><h2>Lessons per week</h2><p class="small muted" style="margin-top:0">Noma plans this many lessons a week in each scheme and gives every lesson its day and time. Short names such as Maths, Eng, Nde, S.S, S.T and P.E are understood.</p>' +
      '<div class="tt-sum">' + (sums.length ? sums.map(([x, n]) => '<span class="badge">' + subjIcon(x) + " " + esc(x) + ": " + n + "</span>").join("") : '<span class="small muted">No learning areas in the timetable yet.</span>') + "</div>" +
      '<div class="btns"><label class="btn ghost" style="margin:0">📥 Import timetable file<input type="file" id="ttf" accept=".json,application/json,text/plain" hidden></label></div></div>' +
      '<p class="small muted">Tap a cell to type a learning area. Edit the times in the first column.</p><div class="card tt-wrap"><table class="tt"><thead><tr><th style="min-width:92px">Time</th>' + days.map((d) => "<th>" + d.slice(0, 3) + "</th>").join("") + "</tr></thead><tbody>" +
      tt.periods.map((p, i) => '<tr><td><input data-p="' + i + '" value="' + esc(p) + '"></td>' + days.map((d, j) => '<td><input data-c="' + j + "-" + i + '" value="' + esc(tt.cells[j + "-" + i] || "") + '" list="subjList"></td>').join("") + "</tr>").join("") +
      '</tbody></table><datalist id="subjList">' + D.SUBJECTS.concat(["Break", "Lunch", "Assembly", "Sports", "Clubs", "Library", "Guidance & Counselling"]).map((s) => '<option value="' + esc(s) + '">').join("") + "</datalist></div>" +
      '<div class="btns"><button class="btn ghost" id="addP">+ Add period</button><button class="btn ghost" id="rmP">− Remove last</button></div><button class="btn block gold" id="pdfT" style="margin-top:8px">📄 Share / save PDF</button>';
    v.addEventListener("input", (e) => { if (e.target.dataset.p != null) tt.periods[Number(e.target.dataset.p)] = e.target.value; else if (e.target.dataset.c) tt.cells[e.target.dataset.c] = e.target.value; else return; save(); });
    $("#addP").onclick = () => { tt.periods.push(""); save(true); render(); };
    $("#rmP").onclick = () => { if (tt.periods.length > 1 && confirm("Remove the last period?")) { tt.periods.pop(); save(true); render(); } };
    $("#pdfT").onclick = sheet;
    $("#ttf").onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        try {
          const had = Object.keys(S.timetable.cells || {}).length;
          if (had && !confirm("Replace your current timetable with the one in this file?")) return;
          const notes = importTimetable(JSON.parse(rd.result)); save(true); render();
          toast("Timetable imported ✓" + (notes.length ? " (also set " + notes.join(", ") + ")" : ""));
        } catch (err) { toast("Could not read that file: " + (err.message || "not a timetable")); }
      };
      rd.readAsText(f);
    };
  });

  route("/topics", (v) => {
    chrome("Syllabus Topics", { back: "#/more", tab: "more" });
    v.innerHTML = '<div class="card"><div class="fields2"><div><label>Grade</label><select id="g">' + gradeOptions(S.profile.grade) + '</select></div><div><label>Learning area</label><select id="s">' + subjectOptions("Mathematics") + "</select></div></div></div>" +
      '<div class="card"><div class="spread"><h2>Syllabus topics</h2><span class="badge" id="src"></span></div><p class="small muted" style="margin-top:0">Noma spreads these across the year in syllabus order, about a third in each term.</p><div id="bi" class="small"></div></div>' +
      '<div class="card"><h2>My Topic Bank</h2><p class="small muted" style="margin-top:0">To use your own topics, type one per line as <i>Topic: sub-topic; sub-topic</i>. When this box has topics, Noma uses them instead of the built-in ones for this grade and learning area.</p>' +
      '<textarea id="tx" rows="9" placeholder="Fractions: Halves; Quarters; Equivalent fractions&#10;Measures: Length; Mass"></textarea>' +
      '<div class="btns"><button class="btn" id="sv">Save my topics</button><button class="btn ghost" id="cp">Copy built-in to edit</button></div></div>';
    const k = () => $("#s").value + "|" + $("#g").value;
    const toText = (arr) => arr.map(([t, subs]) => t + (subs && subs.length ? ": " + subs.join("; ") : "")).join("\n");
    const load = () => {
      $("#tx").value = toText(S.customTopics[k()] || []);
      const su = sylUnits($("#s").value, $("#g").value);
      $("#src").textContent = S.customTopics[k()] ? "Using My Topic Bank" : su ? "Official syllabus 2024–2030" : "Suggested topics";
      if (su) {
        $("#bi").innerHTML = '<p class="muted" style="margin-top:0">From the ' + esc(SYL[canon($("#s").value)].title) + ". Each sub-topic shows its syllabus page and objectives.</p>" + [1, 2, 3].map((t) => {
          let lastT = "";
          return '<div class="term-h">Term ' + t + "</div>" + unitsForTerm(su, t, $("#s").value).map((u) => { const h = u.t !== lastT ? "<div class='topic-t'>" + esc(u.t) + "</div>" : ""; lastT = u.t; return h + "<details class='topic'><summary><b>" + esc(u.s) + "</b> <span class='pg'>" + esc(pageText(u.p)) + "</span> <span class='muted'>· " + u.o.length + " objective" + (u.o.length > 1 ? "s" : "") + "</span></summary><ol class='small'>" + u.o.map((o) => "<li>" + esc(o) + "</li>").join("") + "</ol></details>"; }).join("");
        }).join("");
        return;
      }
      const b = D.topicsFor($("#s").value, $("#g").value);
      const per = Math.ceil(b.length / 3);
      $("#bi").innerHTML = b.length ? b.map(([t, subs], i) => (i % per === 0 ? '<div class="term-h">Term ' + (Math.floor(i / per) + 1) + "</div>" : "") + "<div class='topic'><b>" + esc(t) + "</b><div class='muted'>" + esc(subs.join(" · ")) + "</div></div>").join("") : "<span class='muted'>None for this combination.</span>";
    };
    $("#g").onchange = load; $("#s").onchange = load; load();
    $("#sv").onclick = () => {
      const arr = $("#tx").value.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => { const i = l.indexOf(":"); return i < 0 ? [l, [l]] : [l.slice(0, i).trim(), l.slice(i + 1).split(";").map((x) => x.trim()).filter(Boolean)]; });
      if (arr.length) S.customTopics[k()] = arr; else delete S.customTopics[k()];
      save(true); load(); toast(arr.length ? arr.length + " topics saved" : "Cleared — syllabus topics will be used");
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
      '<div class="card"><h2>School calendar</h2><p class="small muted" style="margin-top:0">Check the official Ministry of Primary and Secondary Education school calendar and adjust these dates. They set the week-ending dates in your schemes.</p>' +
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
    v.innerHTML = '<div class="card"><h2>Your data stays on your phone</h2><p class="small muted">Noma works fully offline and never uploads your data. Make a backup file regularly and keep a copy (for example send it to yourself on WhatsApp or email, or save it to Google Drive) so you never lose your work.</p><p class="small">Current data: ~' + size + " KB · " + S.schemes.length + " schemes · " + S.lessons.length + " lesson plans · " + S.learners.length + " learners</p>" +
      '<button class="btn block" id="bk">💾 Save backup file</button></div>' +
      '<div class="card"><h2>Restore</h2><p class="small muted">Choose a Noma backup file (.json). This replaces the data on this phone.</p><input type="file" id="rf" accept=".json,application/json,text/plain"></div>' +
      '<div class="card"><h2>Start afresh</h2><button class="btn danger block" id="rs">Erase everything</button></div>';
    $("#bk").onclick = () => saveFile("noma-backup-" + today() + ".json", "application/json", JSON.stringify(S, null, 1));
    $("#rf").onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        try { const d = JSON.parse(rd.result); if (!d || !Array.isArray(d.schemes)) throw new Error("bad"); if (!confirm("Replace all data on this phone with this backup?")) return; S = migrate(Object.assign(defaults(), d)); save(true); toast("Backup restored ✓"); location.hash = "#/"; }
        catch (err) { toast("That is not a valid Noma backup file"); }
      };
      rd.readAsText(f);
    };
    $("#rs").onclick = () => { if (confirm("Erase ALL schemes, plans, learners and marks on this phone?") && confirm("Are you sure? This cannot be undone.")) { S = defaults(); save(true); location.hash = "#/"; toast("All data erased"); } };
  });

  route("/about", (v) => {
    chrome("About Noma", { back: "#/more", tab: "more" });
    v.innerHTML = '<div class="hero"><div class="greet">Noma</div><div class="sub">Helping Zimbabwean teachers work smart. Free forever — no adverts, no account, no data bundles needed.</div></div>' +
      '<div class="card stack small"><p><b>What Noma does</b><br>Generates schemes of work and lesson plans in the official MoPSE formats, and keeps your class register, mark book, term reports with positions and timetable — all shareable as professional PDFs.</p>' +
      '<p><b>Curriculum</b><br>Learning areas follow the Heritage-Based Curriculum 2024–2030: Indigenous Language, English Language, Mathematics, Science and Technology, Social Science, and Physical Education and Arts. For Grades 3–7, Mathematics, Indigenous Language, Social Science and PE and Arts lessons come straight from the competency matrices of the revised MoPSE junior syllabi (2024–2030), with each lesson\'s three objectives and the syllabus page number. Other learning areas and grades use suggested topics; fill in their page numbers or use My Topic Bank. Always check against the syllabus copy at your school.</p>' +
      '<p><b>Privacy</b><br>Everything is stored only on this phone. Use Backup &amp; Restore to keep a copy.</p><p class="muted">Version 3 · Open source (MIT) · PDFs made with jsPDF · Made for Zimbabwean teachers 🇿🇼</p></div>';
  });

  render();
})();
