import os
import re
import json
import glob
import unicodedata

ROOT = os.path.dirname(os.path.abspath(__file__))

def normalize_text(text):
    t = str(text or '').strip().lower()
    t = unicodedata.normalize('NFC', t)
    t = re.sub(r'[!?.,…:;]+$', '', t)
    t = re.sub(r'\s+', ' ', t)
    return t

def main():
    voice_path = os.path.join(ROOT, 'audio', 'voice', 'index.json')
    with open(voice_path, 'r', encoding='utf-8') as f:
        voice_map = json.load(f)

    phonemes_path = os.path.join(ROOT, 'audio', 'phonemes', 'index.json')
    with open(phonemes_path, 'r', encoding='utf-8') as f:
        phonemes_set = set(json.load(f))

    js_files = glob.glob(os.path.join(ROOT, 'js', '*.js'))
    
    # Audit 1: Check dynamic and static speak() calls
    speaks = []

    for jf in js_files:
        fname = os.path.basename(jf)
        with open(jf, 'r', encoding='utf-8') as f:
            lines = f.readlines()
        
        for idx, line in enumerate(lines, 1):
            # check speak
            for m in re.finditer(r'speak\(\s*(["\'])(.*?)\1', line):
                speaks.append((fname, idx, m.group(2)))
            # check speakSequence
            for m in re.finditer(r'speakSequence\(\s*\[(.*?)\]', line):
                for item in re.findall(r'(["\'])(.*?)\1', m.group(1)):
                    speaks.append((fname, idx, item[1]))

    missing_speaks = {}
    for source, line, text in speaks:
        t = text.strip()
        if not t or t.startswith('$') or t.startswith('am-') or t.startswith('van-') or t.startswith('thanh-'):
            continue
        # ignore generic template placeholders or single variables
        if t in ['base', 'say', 'say(l)', 'w.text', 'target', 'l']:
            continue
        norm = normalize_text(t)
        if norm and norm not in voice_map and norm not in phonemes_set and t not in phonemes_set:
            if norm not in missing_speaks:
                missing_speaks[norm] = []
            missing_speaks[norm].append(f"{source}:{line} ('{t}')")

    print(f"\nDanh sách các câu thoại còn thiếu ({len(missing_speaks)} câu):")
    for norm, locs in sorted(missing_speaks.items()):
        print(f"  - '{norm}' (nguồn: {locs[0]})")

if __name__ == '__main__':
    main()
