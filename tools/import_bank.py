"""Builds src/learn/bank.json from the 40 lesson quizzes of quiz-games. Run: python tools/import_bank.py"""
import glob, json, re, sys
sys.stdout.reconfigure(encoding='utf-8')
SRC = 'E:/quiz-games/quizzes'
out, skipped, books = [], [], 0
BAD = re.compile(r'בתמונה|באיור|בציור|במפה|בספר(?![א-ת])|לפניכם')
clean = lambda t: re.sub(r'\s+', ' ', re.sub(r',? ?\(?לפי הספר\)?', '', t).replace('\n', ' ')).strip()
for n in range(1, 41):
    d = json.load(open(glob.glob(f'{SRC}/{n:02d}-חידון*.json')[0], encoding='utf8'))
    for k, x in enumerate(d['questions']):
        q, e, t = clean(x['text']), clean(x.get('explain', '')), x['type']
        if BAD.search(q): skipped.append((n, q)); continue
        e = re.sub(r'\s*\((?:עמ\'|עמוד)[^)]*\)', '', e)
        if BAD.search(e): books += 1; e = '. '.join(s for s in e.split('. ') if not BAD.search(s))
        r = {'id': f'{n}.{k}', 'l': n, 'q': q, 'e': e}
        if t in ('quiz', 'tf'):
            good = [clean(a['text']) for a in x['answers'] if a['correct']]
            if len(good) != 1: skipped.append((n, 'multi: ' + q)); continue
            r['o'] = good + [clean(a['text']) for a in x['answers'] if not a['correct']]
            if t == 'tf': r['tf'] = 1
        elif t == 'type': r['a'] = [clean(a) for a in x['accept']]
        elif t == 'slider':
            s = x['slider']
            if s.get('tol'): skipped.append((n, 'tol: ' + q)); continue
            r['a'] = [str(s['answer'])]; r['num'] = 1
        elif t == 'match': r['m'] = [[clean(p['a']), clean(p['b'])] for p in x['pairs']]
        elif t == 'order': r['s'] = [clean(i) for i in x['items']]
        else: continue
        out.append(r)
json.dump(out, open('src/learn/bank.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
quick = [r for r in out if 'o' in r]
print(len(out), 'kept,', len(quick), 'choice,', len(skipped), 'skipped, books', books)
print('longest q', max(len(r['q']) for r in quick), 'longest option', max(len(o) for r in quick for o in r['o']))
print('per lesson', [sum(r['l'] == n for r in quick) for n in range(1, 41)])
for s in skipped[:12]: print(s)
