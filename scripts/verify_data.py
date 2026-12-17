#!/usr/bin/env python3
"""自動檢查 data/src/*.json：
1. 格式：日期、任期首尾相接、最後一任 end 為 null、lean、pcolor
2. 簡體字：中文名、黨名、備註裡有沒有簡體字（用 OpenCC 簡→繁轉換，轉了會變的字就是簡體）
3. 維基數據：每一任的人在維基數據有沒有「擔任職務（P39）」的開始日期跟我們的就任日接近（±20 天）；
   沒有的列出來給人工看（維基數據本身也不完整，列出來的不一定是錯的）
結果寫在 data/verify/auto.md。用法：python3 scripts/verify_data.py（要先 pip install opencc-python-reimplemented）
"""
import json, re, sys, time
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from build_data import RAW, SRC, enrich, get  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'data/verify/auto.md'
DAY = r'\d{4}-\d{2}-\d{2}'


def big5(ch):
    try:
        ch.encode('big5')
        return True
    except UnicodeEncodeError:
        return False


def days(a, b):
    try:
        return abs((date.fromisoformat(a) - date.fromisoformat(b)).days)
    except ValueError:
        return 99999  # 維基數據偶爾有不存在的日期（2 月 30 日之類）：當作對不上


def main():
    try:
        from opencc import OpenCC
        s2t = OpenCC('s2t')
    except ImportError:
        s2t = None
        print('沒有 opencc：跳過簡體字檢查', file=sys.stderr)

    files = {f.stem: json.loads(f.read_text())['countries'] for f in sorted(SRC.glob('*.json'))}
    fmt, simp = [], []
    for fn, cs in files.items():
        for c in cs:
            ts = c['terms']
            for i, t in enumerate(ts):
                tag = f"{fn}/{c['key']} {t.get('name')} {t.get('start')}"
                if not re.fullmatch(DAY, t.get('start', '')):
                    fmt.append(f'{tag}：start 格式')
                if t.get('end') is not None and not re.fullmatch(DAY, t['end']):
                    fmt.append(f'{tag}：end 格式')
                if t.get('end') and t['end'] <= t['start']:
                    fmt.append(f'{tag}：end 不晚於 start')
                if i + 1 < len(ts) and t.get('end') != ts[i + 1]['start']:
                    fmt.append(f"{tag}：end {t.get('end')} ≠ 下一任 start {ts[i + 1]['start']}")
                if i + 1 == len(ts) and t.get('end') is not None:
                    fmt.append(f'{tag}：最後一任 end 不是 null')
                if 'lean' not in t:
                    fmt.append(f'{tag}：沒有 lean')
                if t.get('pcolor') and not re.fullmatch(r'#[0-9a-fA-F]{6}', t['pcolor']):
                    fmt.append(f"{tag}：pcolor {t['pcolor']}")
                if not t.get('en'):
                    fmt.append(f'{tag}：沒有 en')
                if s2t:
                    for field in ('name', 'party', 'note', 'office'):
                        v = t.get(field) or ''
                        conv = s2t.convert(v)
                        # OpenCC 會把繁體也通用的字（里、台、托、秘）轉成異體：只算 Big5（繁體字集）裡沒有的字
                        bad = sorted({a for a, b in zip(v, conv) if a != b and not big5(a)})
                        if bad:
                            simp.append(f"{tag}：{field}「{v}」有簡體字 {''.join(bad)}（→ {conv}）")

    # 維基數據 P39
    cache = json.loads((RAW / 'people.json').read_text()) if (RAW / 'people.json').exists() else {}
    titles = sorted({t['en'] for cs in files.values() for c in cs for t in c['terms'] if t.get('en')})
    enrich(titles, cache)
    qids = {cache[t]['qid']: t for t in titles if cache.get(t, {}).get('qid')}
    starts = {}  # 條目名 → 所有 P39 的開始日期
    ids = list(qids)
    for i in range(0, len(ids), 20):
        w = get('https://www.wikidata.org/w/api.php?action=wbgetentities&props=claims&format=json&ids=' + '|'.join(ids[i:i + 20])) or {}
        for qid, ent in w.get('entities', {}).items():
            out = []
            for cl in ent.get('claims', {}).get('P39', []):
                for q in cl.get('qualifiers', {}).get('P580', []):
                    v = q.get('datavalue', {}).get('value')
                    if v and v['precision'] >= 11:
                        out.append(v['time'][1:11])
            starts[qids[qid]] = out
        time.sleep(1)
    wd, n = [], 0
    for fn, cs in files.items():
        for c in cs:
            for t in c['terms']:
                if t['start'] <= '1945-09-02' or not t.get('en'):
                    continue  # 二戰前就任的（日期本來就早）不比
                n += 1
                s = starts.get(t['en'])
                if s is None:
                    wd.append(f"{fn}/{c['key']} {t['name']}（{t['en']}）{t['start']}：維基數據查不到這個人")
                elif not any(days(t['start'], x) <= 20 for x in s if x[5:7] != '00' and x[8:] != '00'):
                    near = min(s, key=lambda x: days(t['start'], x) if x[5:7] != '00' and x[8:] != '00' else 99999) if s else '—'
                    wd.append(f"{fn}/{c['key']} {t['name']}（{t['en']}）{t['start']}：維基數據沒有接近的就任日（最接近 {near}）")

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text('\n'.join([
        f'# 自動檢查（{date.today()}）', '',
        f'## 格式（{len(fmt)}）', *[f'- {x}' for x in fmt], '',
        f'## 簡體字（{len(simp)}）', *[f'- {x}' for x in simp], '',
        f'## 維基數據就任日比對：{n} 筆裡 {len(wd)} 筆對不上（要人工看，維基數據本身不完整）', *[f'- {x}' for x in wd], '',
    ]))
    print(f'格式 {len(fmt)}、簡體字 {len(simp)}、維基數據對不上 {len(wd)}/{n} → {OUT.relative_to(ROOT)}', file=sys.stderr)


if __name__ == '__main__':
    main()
