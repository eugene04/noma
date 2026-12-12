"""Parse MoPSE 2024-2030 junior syllabus competency matrices into JSON units.

Usage: python3 -I parse_syl.py <pdf> <subject-key> <out.json>
"""
import json, re, sys
import pdfplumber

pdf_path, subject, out_path = sys.argv[1], sys.argv[2], sys.argv[3]

HEAD_RE = re.compile(r'^\s*8\.\d+\s*\(?\s*GRADE\s*(\d)\s*\)?\s*:?\s*(?:TOPIC\s*\d*\s*:?)?\s*(.*)$', re.I)
STOP_RE = re.compile(r'^\s*9\.?\s+ASSESSMENT\b', re.I)
BULLET_RE = re.compile(r'[•➢▪●◦]|||')


def lines_of(words):
    rows = []
    for w in sorted(words, key=lambda w: (round(w['top']), w['x0'])):
        if rows and abs(rows[-1]['top'] - w['top']) < 3:
            rows[-1]['words'].append(w)
        else:
            rows.append({'top': w['top'], 'words': [w]})
    for r in rows:
        r['text'] = ' '.join(x['text'] for x in sorted(r['words'], key=lambda x: x['x0']))
    return rows


def printed_page(page):
    h = page.height
    nums = [w for w in page.extract_words() if w['top'] > h - 90 and re.fullmatch(r'\d{1,3}', w['text'])]
    if not nums:
        return None
    return int(max(nums, key=lambda w: w['top'])['text'])


def clean(t):
    t = t.replace('’', "'").replace('‘', "'").replace('“', '"').replace('”', '"')
    t = re.sub(r'\s+', ' ', t).strip(' -–;,')
    return t


def items(text):
    if not text:
        return []
    parts = BULLET_RE.split(text)
    out = []
    for p in parts:
        p = clean(p)
        if not p or re.fullmatch(r'pupils should be able to:?', p, re.I):
            continue
        out.append(p)
    return out


def role_of(text):
    t = text.upper()
    if 'RESOURCE' in t:
        return 'res'
    if 'OBJECTIVE' in t:
        return 'obj'
    if 'CONTENT' in t:
        return 'content'
    if 'SUB' in t or 'KEY CONCEPT' in t or t.startswith('KEY'):
        return 'sub'
    if 'SUGGESTED' in t or 'ACTIVIT' in t or 'NOTES' in t:
        return 'act'
    return None


units = []
cols = None  # list of (x0, role) sorted
grade = topic = None
started = False
stopped = False

with pdfplumber.open(pdf_path) as pdf:
    for page in pdf.pages:
        if stopped:
            break
        pno = printed_page(page)
        tables = page.find_tables()
        tboxes = [t.bbox for t in tables]
        words = [w for w in page.extract_words(keep_blank_chars=False)
                 if not any(b[0] - 2 <= w['x0'] <= b[2] + 2 and b[1] - 2 <= w['top'] <= b[3] + 2 for b in tboxes)]
        events = []
        for ln in lines_of(words):
            if '....' in ln['text']:
                continue
            if STOP_RE.match(ln['text']) and started:
                events.append((ln['top'], 'stop', None))
                continue
            m = HEAD_RE.match(ln['text'])
            if m:
                events.append((ln['top'], 'head', (int(m.group(1)), clean(m.group(2)))))
        for t in tables:
            events.append((t.bbox[1], 'table', t))
        events.sort(key=lambda e: e[0])
        for _, kind, val in events:
            if kind == 'stop':
                stopped = True
                break
            if kind == 'head':
                started = True
                grade, topic = val
                topic = re.sub(r'\s*\(.*?\)\s*$', '', topic).strip() or topic
                topic = topic.title()
                continue
            if not started or grade is None:
                continue
            t = val
            data = t.extract()
            for ri, row in enumerate(t.rows):
                cells = row.cells
                texts = data[ri]
                nonempty = [(c, x) for c, x in zip(cells, texts) if c is not None and x and x.strip()]
                if not nonempty:
                    continue
                joined = ' '.join(x for _, x in nonempty).upper()
                if 'OBJECTIVE' in joined and ('CONTENT' in joined or 'RESOURCE' in joined):
                    new = []
                    for c, x in nonempty:
                        r = role_of(x)
                        if r and r not in [q[1] for q in new]:
                            new.append((c[0], r))
                    if len(new) >= 4:
                        cols = sorted(new)
                    continue
                if 'LEARNING' == joined.strip() or joined.strip() in ('ACTIVITIES AND', 'NOTES', 'ACTIVITIES'):
                    continue
                if cols is None or len(nonempty) == 1 and len(t.rows[0].cells) == 1:
                    continue
                rec = {'sub': '', 'obj': '', 'content': '', 'act': '', 'res': ''}
                for c, x in nonempty:
                    cx = (c[0] + c[2]) / 2
                    role = cols[0][1]
                    for x0, r in cols:
                        if cx >= x0 - 4:
                            role = r
                    rec[role] += '\n' + x
                sub = clean(BULLET_RE.sub(' ', rec['sub']))
                if sub and (not units or units[-1]['sub'] != sub or units[-1]['grade'] != grade):
                    units.append({'grade': grade, 'topic': topic, 'sub': sub, 'p': [pno, pno],
                                  'obj': [], 'content': [], 'act': [], 'res': []})
                elif not units or units[-1]['grade'] != grade or units[-1]['topic'] != topic:
                    units.append({'grade': grade, 'topic': topic, 'sub': topic, 'p': [pno, pno],
                                  'obj': [], 'content': [], 'act': [], 'res': []})
                u = units[-1]
                if pno:
                    u['p'][1] = pno
                for k in ('obj', 'content', 'act', 'res'):
                    u[k].extend(items(rec[k]))

# merge sub-topic names split over a page break, and drop empty placeholder rows
merged = []
for u in units:
    prev = merged[-1] if merged else None
    if prev and prev['grade'] == u['grade'] and prev['topic'] == u['topic'] and (
            prev['sub'].count('(') > prev['sub'].count(')') or not prev['obj']) and prev['sub'] != prev['topic']:
        prev['sub'] = clean(prev['sub'] + ' ' + u['sub']) if prev['sub'].count('(') > prev['sub'].count(')') else prev['sub']
        prev['p'][1] = u['p'][1] or prev['p'][1]
        for k in ('obj', 'content', 'act', 'res'):
            prev[k].extend(u[k])
        continue
    merged.append(u)
units = [u for u in merged if u['obj'] or u['act']]
# join objective fragments that were split mid-sentence (start lowercase continuation without verb)
for u in units:
    for k in ('obj', 'content', 'act', 'res'):
        seen, out = set(), []
        for x in u[k]:
            if x.lower() not in seen:
                seen.add(x.lower())
                out.append(x)
        u[k] = out

json.dump({'subject': subject, 'units': units}, open(out_path, 'w'), ensure_ascii=False, indent=1)
from collections import Counter
print(subject, len(units), 'units', Counter(u['grade'] for u in units))
