"""Combine parsed syllabus JSON into www/syllabus.js for Noma.

Usage: python3 -I build_syl.py <folder with maths.json il.json pe.json ss.json> [out.js]
Create each JSON with parse_syl.py from the MoPSE syllabus PDF.
"""
import json, re, sys, collections

SRC = (sys.argv[1] if len(sys.argv) > 1 else 'sylj').rstrip('/') + '/'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'app/src/main/assets/www/syllabus.js'
FILES = [
    ('maths.json', 'Mathematics', 'Revised Junior Mathematics Syllabus (MoPSE 2024-2030)', 6),
    ('il.json', 'Indigenous Language', 'Revised Junior Indigenous Languages Syllabus (MoPSE 2024-2030)', 8),
    ('pe.json', 'Physical Education and Arts', 'Revised Junior PE and Arts Syllabus (MoPSE 2024-2030)', 8),
    ('ss.json', 'Social Science', 'Revised Junior Social Science Syllabus (MoPSE 2024-2030)', 10),
]
CONNECT = {'and', 'or', 'of', 'the', 'to', 'using', 'with', 'in', 'on', 'for', 'by', 'that', 'show', 'commonly',
           'dealing', 'a', 'an', 'from', 'between', 'their', 'as', 'at', 'into', 'its', 'such'}
JUNK = re.compile(r'^(pupils should be able( to)?:?|to:?|learners should be able to:?)$', re.I)

data = [(json.load(open(SRC + f)), s, t, per) for f, s, t, per in FILES]
first = collections.Counter()
for d, *_ in data:
    for u in d['units']:
        for o in u['obj']:
            w = o.split()[0].lower().strip(',.:;') if o.split() else ''
            first[w] += 1
VERBS = {w for w, c in first.items() if c >= 2 and w.isalpha()}


def fix_list(xs, verbs=True):
    out = []
    for x in xs:
        x = x.strip()
        if not x or JUNK.match(x):
            continue
        fw = x.split()[0].lower().strip(',.:;')
        if out:
            last_word = out[-1].split()[-1].lower().strip(',.:;')
            cont = last_word in CONNECT or x[0] in '(-' or (verbs and x[0].islower() and fw not in VERBS)
            if cont:
                out[-1] = out[-1] + ' ' + x
                continue
        out.append(x)
    return out


def is_heading(o):
    w = o.split()
    return len(w) <= 3 and o[:1].isupper() and w[0].lower() not in VERBS and not o.endswith('.')


STRANDS = {'music', 'visual arts', 'visual art', 'theatre', 'dance', 'film', 'arts'}
syl = {}
for d, subj, title, per in data:
    grades = collections.defaultdict(list)
    for u in d['units']:
        sub = re.sub(r'\s+', ' ', u['sub']).strip()
        topic = re.sub(r'\bHiv\b', 'HIV', re.sub(r'\bAnd\b', 'and', u['topic'])).replace(' /', '/')
        sub = re.sub(r'\bAnd\b', 'and', sub)
        groups, cur = [], [None, []]
        for o in fix_list(u['obj']):
            if o.strip().rstrip(':').lower() in STRANDS:
                if cur[1]:
                    groups.append(cur)
                cur = [o.strip().rstrip(':').title().replace('Arts', 'Arts'), []]
                continue
            if is_heading(o):
                continue
            o = o.rstrip('.')
            if o[:2].istitle() and o.split()[0].lower() in VERBS:
                o = o[0].lower() + o[1:]
            cur[1].append(o)
        if cur[1]:
            groups.append(cur)
        p = u['p']
        for strand, obj in groups:
          grades[str(u['grade'])].append({
            't': topic, 's': sub + (' - ' + strand if strand else ''), 'p': p[0] if p[0] == p[1] else [p[0], p[1]],
            'o': obj,
              'a': [a.rstrip('.') for a in fix_list(u['act'], False)][:14],
              'r': [r.rstrip('.') for r in fix_list(u['res'], False)][:8],
              'c': [c.rstrip('.') for c in fix_list(u['content'], False)][:8],
          })
    syl[subj] = {'title': title, 'periods': per, 'grades': grades}
    print(subj, {g: (len(v), sum(len(x['o']) for x in v)) for g, v in sorted(grades.items())})

js = ('/* Noma syllabus data, extracted from the MoPSE Heritage-Based Curriculum 2024-2030 junior syllabi\n'
      '   (competency matrices). Page numbers are the printed page numbers of each syllabus. */\n'
      'window.NOMA_SYLLABUS = ' + json.dumps(syl, ensure_ascii=False, separators=(',', ':')) + ';\n')
open(OUT, 'w').write(js)
print('bytes', len(js.encode()))
