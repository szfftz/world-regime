#!/usr/bin/env python3
"""合併 data/src/*.json（各國歷任領導人，格式見 data/SPEC.md）→ src/data/world.json

另外到英文維基百科查每個人：條目主圖（照片）、中文維基的條目名（點了開中文維基）、維基數據的生卒日。
查過的存在 data/raw/people.json，下次只查新的人（要全部重查就刪掉那個檔）。
用 curl：這台的 Python 沒有根憑證，urllib 連 https 會驗證失敗。
"""
import json, re, subprocess, sys, time, urllib.parse
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC, RAW, OUT = ROOT / 'data/src', ROOT / 'data/raw', ROOT / 'src/data/world.json'
UA = 'world-regime-builder/1.0 (personal non-commercial project)'
AS_OF = date.today().isoformat()
START = '1945-09-02'  # 二戰結束
UNTIL = f'{int(AS_OF[:4]) + 1}-12-31'  # 時間軸畫到明年底（現任的格子畫到這裡）

# 欄的順序（一組一個地區）
REGIONS = [
    ('東亞', 'tw cn jp kr kp mn'),  # 台灣一律排在東亞第一個（前端 shared.js 也會照這個規則排）
    ('東南亞', 'ph vn la kh th mm my sg bn id tl'),
    ('南亞', 'in pk bd lk np bt mv af'),
    ('中亞・高加索', 'kz uz kg tj tm ge am az'),
    ('俄羅斯・東歐', 'ru ua by md'),
    ('中東', 'tr il ir iq sy jo lb sa ye om ae kw qa bh eg'),
    ('北非', 'ma dz tn ly sd ss mr'),
    ('東非', 'et er so dj ke ug tz rw bi'),
    ('中非', 'cd cg ga gq cm cf td st'),
    ('西非', 'ng ne bj tg bf ml sn gm gw gn sl lr ci cv gh'),
    ('南部非洲', 'za ao zm zw mw mz mg ls sz bw na km sc mu'),
    ('西歐', 'gb ie fr de nl be lu ch at li mc ad'),
    ('南歐', 'it va sm es pt gr mt cy'),
    ('北歐', 'se no dk fi is'),
    ('波羅的海', 'ee lv lt'),
    ('中東歐', 'pl cz sk hu si hr ro bg'),
    ('巴爾幹', 'rs ba me mk al xk'),
    ('北美', 'us ca mx'),
    ('中美', 'gt bz hn sv ni cr pa'),
    ('加勒比', 'cu ht do jm bs tt bb lc gd vc kn ag dm'),
    ('南美', 'co ve gy sr ec pe bo br cl ar py uy'),
    ('大洋洲', 'au nz pg fj sb vu ws to ki tv nr pw mh fm'),
]
LEANS = ['fl', 'l', 'cl', 'c', 'cr', 'r', 'fr']


def get(url, tries=8):
    """GET JSON；被限速（429）或連不上就等久一點再試（5、10、20…秒，最多 2 分鐘），試完還是不行就回 None"""
    for i in range(tries):
        out = subprocess.run(['curl', '-sS', '--max-time', '120', '-A', UA, '-w', '\n%{http_code}', url], capture_output=True, text=True).stdout
        body, _, code = out.rpartition('\n')
        if code == '200':
            try:
                return json.loads(body)
            except json.JSONDecodeError:
                pass
        if i < tries - 1:  # 最後一次失敗就不用再等
            time.sleep(min(120, 5 * 2 ** i))
    print(f'  抓不到（先跳過，下次再抓）：{url[:100]}', file=sys.stderr)
    return None


def wiki_api(host, **params):
    return get(f'https://{host}/w/api.php?' + urllib.parse.urlencode({'format': 'json', 'formatversion': 2, **params}))


def enrich(titles, cache):
    """英文條目名 → {zh, photo, born, died}"""
    todo = [t for t in titles if t not in cache]
    print(f'人物 {len(titles)}，要查 {len(todo)}', file=sys.stderr)
    for i in range(0, len(todo), 50):
        batch = todo[i:i + 50]
        r = wiki_api('en.wikipedia.org', action='query', titles='|'.join(batch), prop='pageimages|langlinks|pageprops', piprop='thumbnail', pithumbsize=240, lllang='zh', lllimit='max', ppprop='wikibase_item', redirects=1)
        if r is None:
            continue  # 這一批沒抓到：不寫進快取，下次再抓
        q = r.get('query', {})
        back = {}  # 轉址、正規化後的名字 → 原本的名字
        for m in q.get('normalized', []) + q.get('redirects', []):
            back[m['to']] = back.get(m['from'], m['from'])
        qids = {}
        for p in q.get('pages', []):
            orig = back.get(p['title'], p['title'])
            back2 = orig if orig in batch else next((b for b in batch if back.get(b) == p['title']), orig)
            e = cache.setdefault(back2, {})
            if p.get('missing'):
                e['missing'] = True
                continue
            if p.get('thumbnail'):
                e['photo'] = p['thumbnail']['source']
            ll = p.get('langlinks') or []
            if ll:
                e['zh'] = ll[0]['title']
            if p.get('pageprops', {}).get('wikibase_item'):
                qids[p['pageprops']['wikibase_item']] = back2
        if qids:
            w = get('https://www.wikidata.org/w/api.php?' + urllib.parse.urlencode({'action': 'wbgetentities', 'ids': '|'.join(qids), 'props': 'claims', 'format': 'json'})) or {}
            for qid, ent in w.get('entities', {}).items():
                e = cache[qids[qid]]
                e['qid'] = qid
                for prop, key in (('P569', 'born'), ('P570', 'died')):
                    for c in ent.get('claims', {}).get(prop, []):
                        v = c['mainsnak'].get('datavalue', {}).get('value')
                        if not v:
                            continue
                        t, prec = v['time'], v['precision']
                        if prec < 9:  # 只知道哪個年代、世紀（維基數據寫成 1900、2000）：不是真的年份，不用
                            continue
                        e[key] = t[1:11] if prec >= 11 else t[1:5]
                        break
        for t in batch:
            cache.setdefault(t, {'missing': True})
        RAW.mkdir(parents=True, exist_ok=True)
        (RAW / 'people.json').write_text(json.dumps(cache, ensure_ascii=False, indent=1))
        time.sleep(1)


def main():
    countries = {}
    for f in sorted(SRC.glob('*.json')):
        for c in json.loads(f.read_text())['countries']:
            countries[c['key']] = c
    order = [(reg, k) for reg, ks in REGIONS for k in ks.split()]
    missing = [k for _, k in order if k not in countries]
    if missing:
        print('還沒有資料：', missing, file=sys.stderr)
    out, problems = [], []
    for reg, k in order:
        c = countries.get(k)
        if not c:
            continue
        terms = []
        for t in sorted(c['terms'], key=lambda t: t['start']):
            if t.get('end') and t['end'] <= START:
                continue  # 二戰結束前就卸任
            if t.get('pcolor') and not re.fullmatch(r'#[0-9a-fA-F]{6}', t['pcolor']):
                problems.append(f"{k} {t['name']}：pcolor={t['pcolor']}")
                t.pop('pcolor')
            if t.get('lean') not in LEANS + [None]:
                problems.append(f"{k} {t['name']}：lean={t.get('lean')}")
            for d in t.get('renew') or []:  # 連任（新一屆）就任日：要在這一筆的任期裡面
                if not (re.fullmatch(r'\d{4}-\d{2}-\d{2}', d) and t['start'] < d and (t.get('end') is None or d < t['end'])):
                    problems.append(f"{k} {t['name']}：renew {d} 不在任期內")
            terms.append({x: t[x] for x in ('start', 'end', 'name', 'en', 'party', 'pcolor', 'lean', 'auth', 'mil', 'acting', 'office', 'note', 'renew') if t.get(x) not in (None, '', False, [])} | {'end': t.get('end')})
        for a, b in zip(terms, terms[1:]):
            if a['end'] is None:
                problems.append(f"{k} {a['name']}：中間的人沒有卸任日")
            elif a['end'] > b['start']:
                problems.append(f"{k} {a['name']} {a['end']} > {b['name']} {b['start']}：任期重疊")
            elif a['end'] < b['start']:
                problems.append(f"{k} {a['name']} {a['end']} → {b['name']} {b['start']}：中間空白")
        out.append({'key': k, 'region': reg, **{x: c.get(x) for x in ('iso3', 'zh', 'office', 'zhwiki')}, 'terms': terms})

    cache = json.loads((RAW / 'people.json').read_text()) if (RAW / 'people.json').exists() else {}
    titles = sorted({t['en'] for c in out for t in c['terms'] if t.get('en') and not t['en'].startswith('Allied')})
    enrich(titles, cache)
    people = {t: {x: v for x, v in cache[t].items() if x in ('zh', 'photo', 'born', 'died')} for t in titles if t in cache and not cache[t].get('missing')}
    for t in titles:
        if cache.get(t, {}).get('missing'):
            problems.append(f'英文維基找不到條目：{t}')

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps({'asOf': AS_OF, 'start': START, 'until': UNTIL, 'countries': out, 'people': people}, ensure_ascii=False, separators=(',', ':')))
    print(f'{OUT.relative_to(ROOT)}：{len(out)} 國、{sum(len(c["terms"]) for c in out)} 筆任期、{len(people)} 人（{sum(1 for p in people.values() if p.get("photo"))} 有照片）', file=sys.stderr)
    for p in problems:
        print('  !', p, file=sys.stderr)


if __name__ == '__main__':
    main()
