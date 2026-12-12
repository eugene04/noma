/* Noma – professional PDF documents (built on the phone with jsPDF + AutoTable, no internet). */
window.NomaPDF = (function () {
  "use strict";
  const GREEN = [11, 107, 58], GREEN_D = [7, 80, 43], GOLD = [242, 183, 5], INK = [29, 35, 32], MUTED = [96, 108, 101];
  const LINE = [196, 208, 200], STRIPE = [246, 249, 247], TINT = [233, 243, 237];

  // Standard PDF fonts only cover Latin-1 (+ a few typographic marks): replace anything else.
  function clean(s) {
    return String(s == null ? "" : s)
      .replace(/[≥]/g, ">=").replace(/[≤]/g, "<=").replace(/[×]/g, "x").replace(/[→]/g, "->")
      .replace(/[✓✔]/g, "").replace(/[‐‑−]/g, "-")
      .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF–—‘’“”•…€]/g, "")
      .replace(/[ \t]+\n/g, "\n").trim();
  }

  function make(orientation) {
    const doc = new window.jspdf.jsPDF({ orientation: orientation || "portrait", unit: "mm", format: "a4", compress: true });
    doc.setFont("helvetica", "normal");
    doc.setLineHeightFactor(1.25);
    return doc;
  }
  const W = (doc) => doc.internal.pageSize.getWidth();
  const H = (doc) => doc.internal.pageSize.getHeight();

  /** Branded letterhead. info = [[label, value], ...] laid out in a grid. Returns the y position below it. */
  function letterhead(doc, o) {
    const w = W(doc), m = 12;
    doc.setFillColor(...GREEN); doc.rect(0, 0, w, 4, "F");
    doc.setFillColor(...GOLD); doc.rect(0, 4, w, 1.2, "F");
    let y = 13;
    doc.setTextColor(...GREEN_D); doc.setFont("helvetica", "bold"); doc.setFontSize(15);
    doc.text(clean(o.school || "School"), w / 2, y, { align: "center" });
    y += 6;
    doc.setTextColor(...INK); doc.setFontSize(11.5);
    doc.text(clean(o.title).toUpperCase(), w / 2, y, { align: "center", charSpace: 0.4 });
    if (o.subtitle) { y += 5; doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); doc.setTextColor(...MUTED); doc.text(clean(o.subtitle), w / 2, y, { align: "center" }); }
    y += 4;
    if (o.info && o.info.length) {
      const cols = o.cols || 3;
      const rows = [];
      for (let i = 0; i < o.info.length; i += cols) rows.push(o.info.slice(i, i + cols));
      const body = rows.map((r) => { const out = []; for (let c = 0; c < cols; c++) { const p = r[c] || ["", ""]; out.push(clean(p[0]) + (p[0] ? ":" : ""), clean(p[1])); } return out; });
      const colStyles = {}; for (let c = 0; c < cols; c++) { colStyles[c * 2] = { fontStyle: "bold", textColor: MUTED, cellWidth: "wrap" }; colStyles[c * 2 + 1] = { textColor: INK }; }
      doc.autoTable({
        startY: y, body, theme: "plain", margin: { left: m, right: m },
        styles: { fontSize: 8.8, cellPadding: { top: 1.1, bottom: 1.1, left: 2, right: 2 }, overflow: "linebreak" },
        columnStyles: colStyles,
        tableLineColor: LINE, tableLineWidth: 0.2,
        alternateRowStyles: { fillColor: STRIPE }
      });
      y = doc.lastAutoTable.finalY + 4;
    }
    return y;
  }

  function sectionTitle(doc, text, y, m) {
    m = m || 12;
    if (y > H(doc) - 25) { doc.addPage(); y = 16; }
    doc.setFillColor(...GREEN); doc.rect(m, y - 3.6, 1.4, 5, "F");
    doc.setFont("helvetica", "bold"); doc.setFontSize(10.2); doc.setTextColor(...GREEN_D);
    doc.text(clean(text), m + 3.5, y);
    return y + 3.5;
  }

  function paragraph(doc, text, y, opts) {
    opts = opts || {};
    const m = opts.margin || 12, w = W(doc) - m * 2;
    doc.setFont("helvetica", opts.bold ? "bold" : "normal"); doc.setFontSize(opts.size || 9.2); doc.setTextColor(...(opts.color || INK));
    const lines = doc.splitTextToSize(clean(text), w);
    lines.forEach((ln) => { if (y > H(doc) - 16) { doc.addPage(); y = 16; } doc.text(ln, m, y); y += (opts.size || 9.2) * 0.45; });
    return y + 1.5;
  }

  function signatures(doc, y, labels) {
    const m = 12, w = W(doc) - m * 2, gap = 8, n = labels.length, cw = (w - gap * (n - 1)) / n;
    if (y > H(doc) - 24) { doc.addPage(); y = 24; }
    y += 10;
    doc.setDrawColor(...INK); doc.setLineWidth(0.25); doc.setFontSize(8.2); doc.setFont("helvetica", "normal"); doc.setTextColor(...MUTED);
    labels.forEach((l, i) => { const x = m + i * (cw + gap); doc.line(x, y, x + cw, y); doc.text(clean(l), x + cw / 2, y + 4, { align: "center" }); });
    return y + 8;
  }

  function footers(doc, left) {
    const n = doc.internal.getNumberOfPages();
    for (let i = 1; i <= n; i++) {
      doc.setPage(i);
      const w = W(doc), h = H(doc);
      doc.setDrawColor(...LINE); doc.setLineWidth(0.2); doc.line(12, h - 9, w - 12, h - 9);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.4); doc.setTextColor(...MUTED);
      doc.text(clean(left || ""), 12, h - 5.2);
      doc.text("Page " + i + " of " + n, w - 12, h - 5.2, { align: "right" });
      doc.setTextColor(...GREEN); doc.text("Made with Noma", w / 2, h - 5.2, { align: "center" });
    }
  }

  function runningHeader(doc, text) {
    return function (data) {
      if (data.pageNumber > 1 || doc.internal.getCurrentPageInfo().pageNumber > 1) {
        const w = W(doc);
        doc.setFillColor(...GREEN); doc.rect(0, 0, w, 2.2, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(...MUTED);
        doc.text(clean(text), 12, 8);
      }
    };
  }

  const tableBase = (doc) => ({
    theme: "grid", margin: { left: 12, right: 12, top: 13, bottom: 14 },
    styles: { font: "helvetica", fontSize: 8, cellPadding: 1.8, valign: "top", lineColor: LINE, lineWidth: 0.2, textColor: INK, overflow: "linebreak" },
    headStyles: { fillColor: GREEN, textColor: 255, fontStyle: "bold", fontSize: 8.2, valign: "middle", lineColor: GREEN_D },
    alternateRowStyles: { fillColor: STRIPE }
  });

  // -------------------- documents --------------------
  function scheme(o) {
    // o: {school, teacher, district, className, term, year, subject, grade, aims[], rows[]}
    const doc = make("landscape");
    let y = letterhead(doc, {
      school: o.school, title: "Scheme of Work", subtitle: o.subject + "  •  " + o.grade + "  •  Term " + o.term + " " + o.year,
      cols: 4,
      info: [["Teacher", o.teacher], ["Class", o.className], ["Learning area", o.subject], ["Term / Year", "Term " + o.term + ", " + o.year],
        ["District", o.district], ["Weeks", String(o.weeks || o.rows.length)], ["Lessons per week", o.periods || ""], ["Syllabus", o.syllabus || "MoPSE"]]
    });
    y = sectionTitle(doc, "General aims", y + 1);
    y = paragraph(doc, "By the end of the term, learners should be able to:", y + 1, { size: 8.8, color: MUTED });
    const aims = (o.aims || []).map((a) => clean(a)).filter(Boolean);
    doc.setFontSize(8.8); doc.setTextColor(...INK); doc.setFont("helvetica", "normal");
    const half = Math.ceil(aims.length / 2), colW = (W(doc) - 24) / 2 - 4;
    let yL = y, yR = y;
    aims.forEach((a, i) => {
      const lines = doc.splitTextToSize(a, colW - 4); const x = i < half ? 12 : 12 + colW + 8;
      let yy = i < half ? yL : yR;
      doc.setTextColor(...GOLD); doc.text("•", x, yy); doc.setTextColor(...INK); doc.text(lines, x + 3.5, yy);
      yy += lines.length * 3.9 + 0.6; if (i < half) yL = yy; else yR = yy;
    });
    y = Math.max(yL, yR) + 2;
    const lessons = o.rows.some((r) => r.lesson);
    const topicCell = (r) => ({ content: r.topic + "\n" + r.content, _t: clean(r.topic), _c: clean(r.content) });
    const tc = lessons ? 2 : 1, mc = 7;
    const body = o.rows.map((r) => (lessons
      ? [r.week, r.lesson || "", topicCell(r), r.objectives, r.competencies, r.som, r.media, String(r.methods || "").replace(/^(Introduction|Group work|Individual work|Conclusion):\s*/gm, "$1:\n"), r.evaluation]
      : [r.week, topicCell(r), r.objectives, r.competencies, r.som, r.media, r.methods, r.evaluation]).map((c) => (typeof c === "string" ? clean(c) : c)));
    const head = lessons
      ? ["Week ending", "Lesson", "Content / Topic", "Objectives", "Competencies / Skills", "S.O.M", "Media", "Methods / activities", "Evaluation"]
      : ["Week ending", "Content / Topic", "Objectives", "Competencies / Skills / Knowledge", "S.O.M", "Media", "Suggested methods / activities", "Evaluation"];
    const widths = lessons ? [19, 15, 36, 52, 24, 28, 24, 47, 28] : [20, 40, 53, 30, 30, 29, 35, 36];
    const colStyles = {}; widths.forEach((w, i) => (colStyles[i] = { cellWidth: w }));
    colStyles[0] = Object.assign(colStyles[0], { fontStyle: "bold", textColor: GREEN_D });
    if (lessons) colStyles[1] = Object.assign(colStyles[1], { fontStyle: "bold", textColor: GREEN_D, halign: "center" });
    doc.autoTable(Object.assign(tableBase(doc), {
      startY: y,
      head: [head],
      body, rowPageBreak: "avoid",
      columnStyles: colStyles,
      alternateRowStyles: lessons ? {} : tableBase(doc).alternateRowStyles,
      didParseCell: (d) => {
        if (!lessons || d.section !== "body") return;
        const r = o.rows[d.row.index];
        d.cell.styles.fillColor = r.band % 2 ? [241, 248, 243] : [255, 255, 255];
        if (r.weekStart && d.row.index > 0) { d.cell.styles.lineWidth = { top: 0.6, right: 0.1, bottom: 0.1, left: 0.1 }; }
      },
      willDrawCell: (d) => { if (d.section === "body" && (d.column.index === tc || (lessons && d.column.index === mc))) d.cell.text = []; },
      didDrawCell: (d) => {
        if (d.section === "body" && lessons && d.column.index === mc) {
          const pad = 1.8, x = d.cell.x + pad, wcell = d.cell.width - pad * 2, lh = (8 * doc.getLineHeightFactor()) / doc.internal.scaleFactor;
          let yy = d.cell.y + pad + 2.6;
          doc.setFontSize(8);
          String(d.cell.raw || "").split("\n").forEach((para) => {
            const head = /^[A-Z][A-Za-z ]{2,20}:$/.test(para.trim());
            doc.setFont("helvetica", head ? "bold" : "normal"); doc.setTextColor(...(head ? GREEN_D : INK));
            doc.splitTextToSize(para, wcell).forEach((ln) => { doc.text(ln, x, yy); yy += lh; });
          });
          return;
        }
        if (d.section !== "body" || d.column.index !== tc) return;
        const raw = d.cell.raw, pad = 1.8, x = d.cell.x + pad, wcell = d.cell.width - pad * 2;
        const lh = (8 * doc.getLineHeightFactor()) / doc.internal.scaleFactor;
        let yy = d.cell.y + pad + 2.6;
        doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(...GREEN_D);
        doc.splitTextToSize(raw._t, wcell).forEach((ln) => { doc.text(ln, x, yy); yy += lh; });
        doc.setFont("helvetica", "normal"); doc.setTextColor(...INK);
        doc.splitTextToSize(raw._c, wcell).forEach((ln) => { doc.text(ln, x, yy); yy += lh; });
      },
      didDrawPage: runningHeader(doc, o.school + "  •  Scheme of Work  •  " + o.subject + "  •  " + o.grade + "  •  Term " + o.term + " " + o.year)
    }));
    y = doc.lastAutoTable.finalY + 2;
    signatures(doc, y, ["Teacher's signature & date", "TIC / Deputy Head", "Head" + (o.head ? " (" + o.head + ")" : ""), "School stamp"]);
    footers(doc, o.school + "  •  " + o.subject + " " + o.grade + " T" + o.term + " " + o.year);
    return doc;
  }

  function lesson(o) {
    const doc = make("portrait");
    let y = letterhead(doc, {
      school: o.school, title: "Detailed Lesson Plan", subtitle: o.subject + "  •  " + o.grade, cols: 3,
      info: [["Date", o.date], ["Time", o.time], ["Grade / Class", o.className], ["Learning area", o.subject], ["No. of learners", o.learners], ["Teacher", o.teacher]]
    });
    doc.autoTable(Object.assign(tableBase(doc), {
      startY: y, theme: "grid",
      body: [["Topic / Content", o.topic], ["Sub-topic", o.sub], ["S.O.M", o.som], ["Equipment / Media", o.media], ["Assumed knowledge", o.assumed], ["Competencies", o.competencies], ["Lesson objectives", o.objectives]].map((r) => r.map(clean)),
      columnStyles: { 0: { cellWidth: 38, fontStyle: "bold", fillColor: TINT, textColor: GREEN_D } },
      styles: Object.assign(tableBase(doc).styles, { fontSize: 9 })
    }));
    y = doc.lastAutoTable.finalY + 6;
    y = sectionTitle(doc, "Lesson steps", y);
    doc.autoTable(Object.assign(tableBase(doc), {
      startY: y + 1,
      head: [["Stage", "Content", "Organisation / Activities", "Coaching points"]],
      body: (o.steps || []).map((s) => [{ content: clean(s.stage) + (s.time ? "\n" + clean(s.time) : "") }, clean(s.content), clean(s.organisation), clean(s.coaching)]),
      columnStyles: { 0: { cellWidth: 28, fontStyle: "bold", textColor: GREEN_D }, 1: { cellWidth: 44 }, 2: { cellWidth: 62 } },
      styles: Object.assign(tableBase(doc).styles, { fontSize: 8.8, cellPadding: 2.2 }),
      didDrawPage: runningHeader(doc, o.school + "  •  Lesson plan  •  " + o.subject + "  •  " + o.date)
    }));
    y = doc.lastAutoTable.finalY + 6;
    if (o.written) { y = sectionTitle(doc, "Written work", y); y = paragraph(doc, o.written, y + 2); y += 2; }
    y = sectionTitle(doc, "Lesson evaluation", y);
    const ev = [["Strengths", o.strengths], ["Weaknesses", o.weaknesses], ["Way forward", o.wayForward]];
    doc.autoTable(Object.assign(tableBase(doc), {
      startY: y + 1,
      body: ev.map(([k, v]) => [k, clean(v) || ""]),
      columnStyles: { 0: { cellWidth: 30, fontStyle: "bold", fillColor: TINT, textColor: GREEN_D } },
      styles: Object.assign(tableBase(doc).styles, { fontSize: 9, minCellHeight: Math.min(14, Math.max(8, (H(doc) - 28 - y) / 3)) })
    }));
    y = doc.lastAutoTable.finalY;
    signatures(doc, y, ["Teacher's signature", "Supervisor's comment & signature"]);
    footers(doc, o.school + "  •  Lesson plan  •  " + o.date);
    return doc;
  }

  function reports(o) {
    // o: {school, term, year, className, teacher, head, list:[{name, position, total, average, attendance, subjects:[[name, pct, rating]], comment}]}
    const doc = make("portrait");
    o.list.forEach((r, idx) => {
      if (idx > 0) doc.addPage();
      let y = letterhead(doc, {
        school: o.school, title: "Learner's Progress Report", subtitle: "Term " + o.term + "  •  " + o.year, cols: 3,
        info: [["Learner", r.name], ["Class", o.className], ["Class teacher", o.teacher]]
      });
      // summary tiles
      const tiles = [["Average", r.average != null ? Math.round(r.average) + "%" : "–"], ["Position", r.position ? r.position + " / " + r.total : "–"], ["Attendance", r.attendance || "–"]];
      const tw = (W(doc) - 24 - 8) / 3;
      tiles.forEach(([l, v], i) => {
        const x = 12 + i * (tw + 4);
        doc.setFillColor(...TINT); doc.roundedRect(x, y, tw, 17, 2, 2, "F");
        doc.setFillColor(...GOLD); doc.rect(x, y + 3, 1.2, 11, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(15); doc.setTextColor(...GREEN_D); doc.text(clean(v), x + tw / 2, y + 9, { align: "center" });
        doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...MUTED); doc.text(l.toUpperCase(), x + tw / 2, y + 14, { align: "center" });
      });
      y += 23;
      y = sectionTitle(doc, "Performance by learning area", y);
      doc.autoTable(Object.assign(tableBase(doc), {
        startY: y + 1,
        head: [["Learning area", "Mark", "Progress", "Rating"]],
        body: r.subjects.length ? r.subjects.map(([s, p, rt]) => [clean(s), p == null ? "–" : Math.round(p) + "%", { content: "", _p: p }, clean(rt)]) : [["No marks recorded this term", "", "", ""]],
        columnStyles: { 0: { cellWidth: 62, fontStyle: "bold" }, 1: { cellWidth: 20, halign: "center" }, 2: { cellWidth: 60 } },
        styles: Object.assign(tableBase(doc).styles, { fontSize: 9.5, cellPadding: 2.6, valign: "middle" }),
        didDrawCell: (d) => {
          if (d.section !== "body" || d.column.index !== 2 || d.cell.raw == null || d.cell.raw._p == null) return;
          const p = Math.max(0, Math.min(100, d.cell.raw._p)), x = d.cell.x + 3, bw = d.cell.width - 6, yy = d.cell.y + d.cell.height / 2 - 1.6;
          doc.setFillColor(226, 232, 228); doc.roundedRect(x, yy, bw, 3.2, 1.6, 1.6, "F");
          doc.setFillColor(...(p >= 50 ? GREEN : p >= 40 ? GOLD : [200, 16, 46])); if (p > 0) doc.roundedRect(x, yy, Math.max(3.2, (bw * p) / 100), 3.2, 1.6, 1.6, "F");
        }
      }));
      y = doc.lastAutoTable.finalY + 4;
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.6); doc.setTextColor(...MUTED);
      doc.text("Rating key:   80%+ Excellent   |   65-79% Very good   |   50-64% Good   |   40-49% Fair   |   below 40% Needs support", 12, y);
      y += 8;
      y = sectionTitle(doc, "Class teacher's comment", y);
      y = paragraph(doc, r.comment || "", y + 2, { size: 9.8 });
      y += 3;
      y = sectionTitle(doc, "Head's comment", y);
      doc.setDrawColor(...LINE); doc.setLineWidth(0.3); doc.line(12, y + 7, W(doc) - 12, y + 7); doc.line(12, y + 14, W(doc) - 12, y + 14);
      y += 16;
      signatures(doc, y, ["Class teacher", "Head" + (o.head ? " (" + o.head + ")" : ""), "Parent / Guardian"]);
    });
    footers(doc, o.school + "  •  Progress reports  •  Term " + o.term + " " + o.year);
    return doc;
  }

  function table(o) {
    // generic: {school, title, subtitle, info, orientation, head:[[...]], body:[[...]], columnStyles, foot, signatures}
    const doc = make(o.orientation || "portrait");
    let y = letterhead(doc, { school: o.school, title: o.title, subtitle: o.subtitle, info: o.info, cols: o.cols || 3 });
    doc.autoTable(Object.assign(tableBase(doc), {
      startY: y, head: o.head, body: o.body.map((r) => r.map((c) => (typeof c === "string" ? clean(c) : c))),
      columnStyles: o.columnStyles || {}, styles: Object.assign(tableBase(doc).styles, o.styles || {}), rowPageBreak: "avoid",
      didParseCell: o.didParseCell, didDrawPage: runningHeader(doc, o.school + "  •  " + o.title)
    }));
    if (o.signatures) signatures(doc, doc.lastAutoTable.finalY, o.signatures);
    footers(doc, o.school + "  •  " + o.title);
    return doc;
  }

  return { scheme, lesson, reports, table, clean };
})();
