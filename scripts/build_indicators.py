#!/usr/bin/env python3
"""各國民主／自由指標 → src/data/indicators.json

來源（每一項都記在輸出的 sources 裡，網頁上照著註明）：
  V-Dem 政體分類（Regimes of the World）與自由民主指數：Our World in Data 轉載的 V-Dem v16 年度資料（1945 起每年）
  EIU 民主指數 2025：英文維基 The Economist Democracy Index 的國家表
  自由之家 Freedom in the World 2026、傳統基金會經濟自由度指數 2026：英文維基 List of freedom indices
  無國界記者 世界新聞自由指數 2026：英文維基 World Press Freedom Index

用法：python3 scripts/build_indicators.py（要能連網；抓下來的原始檔放在 data/raw/indicators/）
"""
import csv, io, json, os, re, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'data', 'raw', 'indicators')
OUT = os.path.join(ROOT, 'src', 'data', 'indicators.json')
UA = 'world-regime-build/1.0 (open data research)'


def fetch(url, name):
    os.makedirs(RAW, exist_ok=True)
    p = os.path.join(RAW, name)
    for i in range(6):
        r = subprocess.run(['curl', '-s', '-L', '-A', UA, '-o', p, '-w', '%{http_code}', url], capture_output=True, text=True)
        if r.stdout == '200':
            return open(p, encoding='utf-8').read()
        time.sleep(5 * 2 ** i)
    sys.exit(f'抓不到 {url}（HTTP {r.stdout}）')


def wiki(title):
    return fetch(f'https://en.wikipedia.org/w/index.php?title={title}&action=raw', title + '.txt')


def owid(slug):
    return list(csv.DictReader(io.StringIO(fetch(f'https://ourworldindata.org/grapher/{slug}.csv?v=1&csvType=full&useColumnShortNames=true', slug + '.csv'))))


world = json.load(open(os.path.join(ROOT, 'src', 'data', 'world.json'), encoding='utf-8'))
BY_ISO3 = {c['iso3']: c['key'] for c in world['countries']}

# ---- V-Dem（OWID）：名字 → iso3 的對照也從這裡來
regime = owid('political-regime')
libdem = owid('liberal-democracy-index')
NAME = {}
for r in regime + libdem:
    if r['code'] in BY_ISO3:
        NAME[r['entity']] = BY_ISO3[r['code']]
# 維基用的名字和 OWID 不一樣的
ALIAS = {
    'Czech Republic': 'cz', 'Czechia': 'cz', 'Ivory Coast': 'ci', "Côte d'Ivoire": 'ci', 'Republic of the Congo': 'cg', 'Congo': 'cg',
    'Democratic Republic of the Congo': 'cd', 'DR Congo': 'cd', 'Eswatini': 'sz', 'Swaziland': 'sz', 'East Timor': 'tl', 'Timor-Leste': 'tl',
    'North Korea': 'kp', 'South Korea': 'kr', 'Taiwan': 'tw', 'Gambia': 'gm', 'The Gambia': 'gm', 'Bahamas': 'bs', 'The Bahamas': 'bs',
    'Cape Verde': 'cv', 'Cabo Verde': 'cv', 'North Macedonia': 'mk', 'Macedonia': 'mk', 'Myanmar': 'mm', 'Burma': 'mm', 'Kosovo': 'xk',
    'Vatican City': 'va', 'Holy See': 'va', 'Micronesia': 'fm', 'Federated States of Micronesia': 'fm', 'São Tomé and Príncipe': 'st',
    'Sao Tome and Principe': 'st', 'Russia': 'ru', 'Turkey': 'tr', 'Türkiye': 'tr', 'United States': 'us', 'United Kingdom': 'gb',
    'Brunei': 'bn', 'Laos': 'la', 'Vietnam': 'vn', 'Syria': 'sy', 'Iran': 'ir', 'Moldova': 'md', 'Republic of Moldova': 'md', 'St. Kitts and Nevis': 'kn', 'St. Lucia': 'lc', 'St. Vincent and the Grenadines': 'vc', 'Tanzania': 'tz', 'Bolivia': 'bo',
    'Venezuela': 've', 'Andorra': 'ad', 'Antigua and Barbuda': 'ag', 'Belize': 'bz', 'Dominica': 'dm', 'Grenada': 'gd', 'Kiribati': 'ki',
    'Liechtenstein': 'li', 'Monaco': 'mc', 'Marshall Islands': 'mh', 'Nauru': 'nr', 'Palau': 'pw', 'San Marino': 'sm', 'Tonga': 'to',
    'Tuvalu': 'tv', 'Samoa': 'ws', 'Barbados': 'bb', 'Maldives': 'mv', 'Solomon Islands': 'sb', 'Seychelles': 'sc', 'Somalia': 'so',
    'South Sudan': 'ss', 'Vanuatu': 'vu', 'Moldova': 'md', 'Republic of Moldova': 'md', 'St. Kitts and Nevis': 'kn', 'St. Lucia': 'lc', 'St. Vincent and the Grenadines': 'vc', 'Saint Kitts and Nevis': 'kn', 'Saint Lucia': 'lc', 'Saint Vincent and the Grenadines': 'vc',
}
NAME.update(ALIAS)
for c in world['countries']:
    NAME.setdefault(c['key'], c['key'])


def key_of(name):
    name = re.sub(r'\s+', ' ', name).strip()
    return NAME.get(name)


out = {c['key']: {} for c in world['countries']}

ROW = {'Closed autocracy': 0, 'Electoral autocracy': 1, 'Electoral democracy': 2, 'Liberal democracy': 3}
for r in regime:
    k = BY_ISO3.get(r['code'])
    if k and r['regime_row_owid'] in ROW and int(r['year']) >= 1945:
        out[k].setdefault('row', {})[r['year']] = ROW[r['regime_row_owid']]
for r in libdem:
    k = BY_ISO3.get(r['code'])
    if k and r['libdem_vdem__estimate_best'] and int(r['year']) >= 1945:
        out[k].setdefault('ldi', {})[r['year']] = round(float(r['libdem_vdem__estimate_best']), 3)

# ---- EIU 民主指數（國家表：國名、名次、體制、2025 分數…）
t = wiki('The_Economist_Democracy_Index')
tbl = t[t.index('!2025 rank'):]
tbl = tbl[:tbl.index('\n|}')]
EIU_T = {'Full democracy': 'full', 'Flawed democracy': 'flawed', 'Hybrid regime': 'hybrid', 'Authoritarian': 'auth'}
for row in tbl.split('\n|-')[1:]:
    m = re.search(r'\{\{flaglist\|([^|}]+)', row)
    if not m:
        continue
    cells = [x.strip() for x in row.split('\n|') if x.strip()]
    cells = [x for x in cells if not x.startswith('rowspan') and 'flaglist' not in x]
    try:
        rank, typ = int(re.sub(r'\D', '', cells[0])), cells[1]
        score = float(re.search(r'Democracy color cell\|([\d.]+)', cells[2]).group(1))
    except (ValueError, IndexError, AttributeError):
        continue
    k = key_of(m.group(1))
    if k and typ in EIU_T:
        out[k]['eiu'] = {'score': score, 'rank': rank, 'type': EIU_T[typ]}

# ---- List of freedom indices：自由之家 2026（0–100）、經濟自由度 2026
t = wiki('List_of_freedom_indices')
tbl = t[t.index('Freedom in the World 2026'):]
tbl = tbl[:tbl.index('\n|}')]
FH_C = {'#99f': 'F', '#ff9': 'PF', '#f99': 'NF'}
HF_C = {'1': 'free', '2': 'mostly', '3': 'moderately', '4': 'unfree', '5': 'repressed'}
for row in tbl.split('\n|-')[1:]:
    m = re.search(r'\{\{flag\|([^|}]+)', row)
    if not m:
        continue
    k = key_of(m.group(1))
    if not k:
        continue
    cells = [x.strip() for x in row.split('\n|')[1:]]
    fh = re.search(r'background:(#\w+)[^|]*\|\s*\'\'\'(\d+)', cells[1] if len(cells) > 1 else '')
    if fh and fh.group(1) in FH_C:
        out[k]['fh'] = {'score': int(fh.group(2)), 'status': FH_C[fh.group(1)]}
    if len(cells) > 4:
        hc = re.search(r'display:none">(\d)', cells[3])
        hs = re.search(r"'''([\d.]+)", cells[4])
        if hc and hs:
            out[k]['hf'] = {'score': float(hs.group(1)), 'cat': HF_C[hc.group(1)]}

# ---- 世界新聞自由指數 2026（名次、分數）
t = wiki('World_Press_Freedom_Index')
tbl = t[t.index('! 2026'):]
tbl = tbl[:tbl.index('\n|}')]
for row in tbl.split('\n|-')[1:]:
    m = re.search(r'\{\{flagcountry\|([^|}]+)', row)
    s = re.search(r'\((\d+)\)<br>([\d.]+)', row)
    if m and s:
        k = key_of(m.group(1))
        if k:
            out[k]['rsf'] = {'score': float(s.group(2)), 'rank': int(s.group(1))}

# 目前民主或威權：以 V-Dem 最新一年為準；V-Dem 沒評的國家（多半是小國）用 EIU，再沒有用自由之家
for k, v in out.items():
    row = v.get('row')
    if row:
        y = max(row, key=int)
        v['now'] = {'demo': row[y] >= 2, 'by': 'vdem', 'year': int(y)}
    elif 'eiu' in v:
        v['now'] = {'demo': v['eiu']['type'] in ('full', 'flawed'), 'by': 'eiu', 'year': 2025}
    elif 'fh' in v:
        v['now'] = {'demo': v['fh']['status'] == 'F', 'by': 'fh', 'year': 2026}

# 教廷：各指標都沒有評比；絕對君主制（教宗握有立法、行政、司法全權）
out['va']['now'] = {'demo': False, 'by': 'note', 'year': 2026, 'note': '絕對君主制（各指標未評比）'}

miss = {s: [k for k in out if s not in out[k]] for s in ('row', 'eiu', 'fh', 'hf', 'rsf', 'now')}
SOURCES = {
    'vdem': {'short': 'V-Dem', 'name': 'V-Dem 政體分類（Regimes of the World）、自由民主指數', 'by': 'V-Dem Institute v16，Our World in Data 整理', 'year': '1945–2025', 'url': 'https://ourworldindata.org/grapher/political-regime'},
    'eiu': {'short': 'EIU', 'name': 'EIU 民主指數', 'by': '經濟學人智庫（Economist Intelligence Unit）', 'year': '2025', 'url': 'https://www.eiu.com/n/campaigns/democracy-index-2025/'},
    'fh': {'short': '自由之家', 'name': '世界自由度（Freedom in the World）', 'by': '自由之家（Freedom House）', 'year': '2026', 'url': 'https://freedomhouse.org/countries/freedom-world/scores'},
    'rsf': {'short': '無國界記者', 'name': '世界新聞自由指數', 'by': '無國界記者（RSF）', 'year': '2026', 'url': 'https://rsf.org/en/index?year=2026'},
    'hf': {'short': '傳統基金會', 'name': '經濟自由度指數', 'by': '美國傳統基金會（Heritage Foundation）', 'year': '2026', 'url': 'https://www.heritage.org/index'},
}
json.dump({'sources': SOURCES, 'countries': out}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'{OUT}：{len(out)} 國')
for s, ks in miss.items():
    print(f'  缺 {s}：{len(ks)}', ' '.join(sorted(ks)) if len(ks) < 40 else '')
