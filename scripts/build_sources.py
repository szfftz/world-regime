#!/usr/bin/env python3
"""各國歷任領導人的資料來源 → src/data/sources.json

每一國的 zhwiki（職位條目）用中文維基的跨語言連結找到對應的英文維基條目；
資料是照英文維基的歷任列表整理、查核的（data/verify/*.md），網頁上每一國標這兩個條目。
用法：python3 scripts/build_sources.py（要能連網）
"""
import json, os, subprocess, time, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
world = json.load(open(os.path.join(ROOT, 'src', 'data', 'world.json'), encoding='utf-8'))
UA = 'world-regime-build/1.0 (open data research)'


def get(url):
    for i in range(8):
        r = subprocess.run(['curl', '-s', '-A', UA, url], capture_output=True, text=True)
        try:
            d = json.loads(r.stdout)
            if 'query' in d:
                return d
        except ValueError:
            pass
        time.sleep(10 * 2 ** i)  # 被限速：等一下再試
    raise SystemExit('抓不到 ' + url)


titles = {c['key']: c['zhwiki'] for c in world['countries']}
en, zh = {}, {}
items = list(titles.items())
for i in range(0, len(items), 25):
    batch = items[i:i + 25]
    q = '|'.join(t for _, t in batch)
    d = get('https://zh.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects&converttitles&prop=langlinks&lllang=en&lllimit=max&titles=' + urllib.parse.quote(q))
    norm = {}
    for n in d['query'].get('normalized', []) + d['query'].get('converted', []) + d['query'].get('redirects', []):
        norm[n['from']] = n['to']
    pages = {p['title']: p for p in d['query']['pages']}
    for k, t in batch:
        t2 = t
        for _ in range(4):  # 正規化 → 繁簡轉換 → 重新導向，一層一層找到最後的條目
            t2 = norm.get(t2, t2)
        p = pages.get(t2, {})
        zh[k] = t2 if not p.get('missing') else None
        en[k] = (p.get('langlinks') or [{}])[0].get('title')
    time.sleep(3)
# 每一國在哪一個整理檔（查核紀錄 data/verify/<檔名>.md）
import glob
FILE = {}
for f in sorted(glob.glob(os.path.join(ROOT, 'data', 'src', '*.json'))):
    for c in json.load(open(f, encoding='utf-8'))['countries']:
        FILE[c['key']] = os.path.basename(f)[:-5]
out = {k: {'zh': zh[k], 'en': en[k], 'file': FILE.get(k)} for k in titles}
json.dump(out, open(os.path.join(ROOT, 'src', 'data', 'sources.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('沒有英文條目：', [k for k in out if not out[k]['en']])
print('沒有中文條目：', [k for k in out if not out[k]['zh']])
