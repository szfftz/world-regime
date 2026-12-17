#!/usr/bin/env python3
"""各黨的 LOGO → src/data/parties.json（編年表的「政黨」欄、地圖寫政黨時，「照片」顯示黨徽而不是人）

做法：資料裡的黨名是中文，沒有對到哪個條目。用維基數據找：
1. 每一任領導人在維基數據的「所屬政黨」（P102，有起訖日的照就任日挑當時的黨）
2. 同一國、同一個黨名的那幾任，候選黨裡中文／英文名字對得上黨名的優先，再來是出現最多次的
3. 黨的 LOGO：維基數據的「標誌圖」（P154，維基共享資源）；沒有的用英文維基黨條目的主圖（含非自由授權的黨徽）
人工指定：data/party_overrides.json（"國家代碼|黨名": "維基數據 Q 號" 或 null＝不要 LOGO）
結果另外列一份對不上的清單在 data/verify/parties.md
"""
import json, sys, time, urllib.parse
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from build_data import RAW, SRC, enrich, get, wiki_api  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
OUT, OVR, LOG = ROOT / 'src/data/parties.json', ROOT / 'data/party_overrides.json', ROOT / 'data/verify/parties.md'
SKIP = ('無黨籍', '軍方', '軍政府', '盟軍')


def entities(ids, props):
    out = {}
    ids = list(ids)
    for i in range(0, len(ids), 50):
        w = get('https://www.wikidata.org/w/api.php?' + urllib.parse.urlencode({'action': 'wbgetentities', 'ids': '|'.join(ids[i:i + 50]), 'props': props, 'languages': 'zh-tw|zh-hant|zh|en', 'format': 'json'})) or {}
        out.update(w.get('entities', {}))
        time.sleep(0.5)
    return out


def tval(q):
    v = q.get('datavalue', {}).get('value')
    return v['time'][1:11].replace('-00', '-01') if v else None


def main():
    countries = [c for f in sorted(SRC.glob('*.json')) for c in json.loads(f.read_text())['countries']]
    ovr = json.loads(OVR.read_text()) if OVR.exists() else {}
    cache = json.loads((RAW / 'people.json').read_text()) if (RAW / 'people.json').exists() else {}
    titles = sorted({t['en'] for c in countries for t in c['terms'] if t.get('en')})
    enrich(titles, cache)
    people = entities({cache[t]['qid'] for t in titles if cache.get(t, {}).get('qid')}, 'claims')
    # 每一任 → 當時所屬的黨（候選）
    pairs = {}
    for c in countries:
        for t in c['terms']:
            p = t.get('party')
            if not p or p.startswith(SKIP):
                continue
            key = f"{c['key']}|{p}"
            cand = pairs.setdefault(key, {})
            ent = people.get(cache.get(t.get('en'), {}).get('qid'), {})
            for cl in ent.get('claims', {}).get('P102', []):
                pq = cl['mainsnak'].get('datavalue', {}).get('value', {}).get('id')
                if not pq:
                    continue
                q = cl.get('qualifiers', {})
                a = min([tval(x) for x in q.get('P580', []) if tval(x)] or ['0000'])
                b = max([tval(x) for x in q.get('P582', []) if tval(x)] or ['9999'])
                w = 2 if a <= t['start'] <= b else 1  # 就任時是這個黨的：分數高
                cand[pq] = cand.get(pq, 0) + w
    allq = {q for cand in pairs.values() for q in cand} | {v for v in ovr.values() if v}
    parties = entities(allq, 'labels|claims|sitelinks')

    def names(q):
        e = parties.get(q, {})
        return [v['value'] for v in e.get('labels', {}).values()] + [s.get('title', '') for k, s in e.get('sitelinks', {}).items() if k in ('enwiki', 'zhwiki')]

    try:
        from opencc import OpenCC
        s2t = OpenCC('s2t').convert
    except ImportError:
        s2t = lambda x: x  # noqa: E731
    STOP = set('黨的與和民主國家人聯盟運動會')  # 太常見的字不算數

    def match(party, q):
        # 黨名裡的每一段（A／B、括號裡的縮寫）跟那個黨的中英文名字比：
        # 英文／縮寫：互相包含；中文：轉成繁體後，去掉常見字，相同的字佔一半以上
        parts = [x for x in party.replace('（', '／').replace('）', '／').replace('→', '／').split('／') if x]
        for n in names(q):
            n2 = s2t(n)
            for part in parts:
                if part.isascii():
                    if len(part) > 1 and (part.lower() in n.lower() or n.lower() in part.lower()):
                        return True
                    continue
                if part in n2 or n2 in part:
                    return True
                a_, b_ = set(part) - STOP, set(n2) - STOP
                if a_ and b_ and len(a_ & b_) / min(len(a_), len(b_)) >= 0.5:
                    return True
        return False

    out, bad = {}, []
    for key, cand in sorted(pairs.items()):
        party = key.split('|', 1)[1]
        if key in ovr:
            q = ovr[key]
        else:
            ranked = sorted(cand, key=lambda q: (match(party, q), cand[q]), reverse=True)
            q = ranked[0] if ranked else None
            if q and not match(party, q):
                bad.append(f'- {key} → {q}（{"／".join(names(q)[:3])}）：名字對不上，不放 LOGO（對的話寫進 data/party_overrides.json）')
                q = None
        if not q:
            if not cand:
                bad.append(f'- {key}：找不到候選黨')
            continue
        e = parties.get(q, {})
        logo = next((cl['mainsnak'].get('datavalue', {}).get('value') for cl in e.get('claims', {}).get('P154', [])), None)
        en = e.get('sitelinks', {}).get('enwiki', {}).get('title')
        out[key] = {'qid': q, 'en': en, 'logo': f"https://commons.wikimedia.org/wiki/Special:FilePath/{urllib.parse.quote(logo.replace(' ', '_'))}?width=160" if logo else None}
    # 沒有 P154 的：英文維基黨條目的主圖（pilicense=any：黨徽大多是非自由授權）
    need = sorted({v['en'] for v in out.values() if not v['logo'] and v['en']})
    img = {}
    for i in range(0, len(need), 50):
        r = wiki_api('en.wikipedia.org', action='query', titles='|'.join(need[i:i + 50]), prop='pageimages', piprop='thumbnail', pithumbsize=160, pilicense='any', redirects=1) or {}
        q = r.get('query', {})
        back = {m['to']: m['from'] for m in q.get('normalized', []) + q.get('redirects', [])}
        for p in q.get('pages', []):
            if p.get('thumbnail'):
                img[back.get(p['title'], p['title'])] = p['thumbnail']['source']
        time.sleep(0.5)
    for v in out.values():
        if not v['logo'] and v['en'] in img:
            v['logo'] = img[v['en']]
    for key, v in out.items():
        if not v['logo']:
            bad.append(f"- {key} → {v['qid']}（{v['en']}）：沒有 LOGO")
    OUT.write_text(json.dumps({k: {x: y for x, y in v.items() if y} for k, v in out.items()}, ensure_ascii=False, indent=0))
    LOG.parent.mkdir(parents=True, exist_ok=True)
    LOG.write_text(f'# 黨徽對照（{len(out)} 黨，{sum(1 for v in out.values() if v["logo"])} 有 LOGO）\n\n要人工看的：\n' + '\n'.join(bad) + '\n\n人工指定寫在 data/party_overrides.json（"國家|黨名": "Q號" 或 null）\n')
    print(f'{len(out)} 黨、{sum(1 for v in out.values() if v["logo"])} 有 LOGO、{len(bad)} 要人工看 → {LOG.relative_to(ROOT)}', file=sys.stderr)


if __name__ == '__main__':
    main()
