# update_voice_index.py
import json
import os
import re
import hashlib
import unicodedata

ROOT = os.path.dirname(os.path.abspath(__file__))

def normalize_text(text):
    t = str(text or '').strip().lower()
    t = unicodedata.normalize('NFC', t)
    t = re.sub(r'[!?.,…:;]+$', '', t)
    t = re.sub(r'\s+', ' ', t)
    return t

def make_key(text):
    norm = normalize_text(text)
    return 'v_' + hashlib.sha1(norm.encode('utf-8')).hexdigest()[:10]

def main():
    voice_path = os.path.join(ROOT, 'audio', 'voice', 'index.json')
    with open(voice_path, 'r', encoding='utf-8') as f:
        voice_map = json.load(f)

    print(f"Số câu hiện có trong index.json: {len(voice_map)}")

    # Trích xuất chính xác các cụm từ trong dữ liệu bài học
    phrases = set()

    # 1. lessons-data.js
    with open(os.path.join(ROOT, 'js', 'lessons-data.js'), 'r', encoding='utf-8') as f:
        ld = f.read()
    
    # Tìm intro
    for m in re.finditer(r"intro:\s*'([^']+)'", ld):
        phrases.add(m.group(1))
    
    # Tìm praises
    for m in re.finditer(r"praises:\s*\[(.*?)\]", ld, re.DOTALL):
        for s in re.findall(r"'([^']+)'", m.group(1)):
            phrases.add(s)
            
    # Tìm hints trong spellingQuiz
    for m in re.finditer(r"hint:\s*'([^']+)'", ld):
        phrases.add(m.group(1))

    # Tìm full trong spellingQuiz
    for m in re.finditer(r"full:\s*'([^']+)'", ld):
        phrases.add(m.group(1))

    # Tìm words
    for m in re.finditer(r"text:\s*'([^']+)'", ld):
        phrases.add(m.group(1))
    for m in re.finditer(r"sound:\s*'([^']+)'", ld):
        phrases.add(m.group(1))

    # Tìm counters
    for m in re.finditer(r"name:\s*'([^']+)'", ld):
        phrases.add(m.group(1))

    # Tìm shapes
    for m in re.finditer(r"id:\s*'[^']+',\s*name:\s*'([^']+)'", ld):
        phrases.add(m.group(1))

    # 2. phonics-data.js
    with open(os.path.join(ROOT, 'js', 'phonics-data.js'), 'r', encoding='utf-8') as f:
        pd = f.read()

    for m in re.finditer(r"say:\s*'([^']+)'", pd):
        phrases.add(m.group(1))

    # 3. lessons.js
    with open(os.path.join(ROOT, 'js', 'lessons.js'), 'r', encoding='utf-8') as f:
        ls = f.read()

    for m in re.finditer(r"speakSequence\(\[([^\]]+)\]", ls):
        for s in re.findall(r"'([^']+)'", m.group(1)):
            if len(s.split()) >= 1 and not s.startswith(('am-', 'thanh-', 'van-')):
                phrases.add(s)

    # Thêm các câu thoại cố định của bài nâng cao
    extra_phrases = [
        "con chọn chữ đúng để điền vào từ",
        "con nhìn hình và chọn tiếng đúng để ghép thành từ",
        "gộp",
        "và",
        "được mấy? con chọn số nhé",
        "gộp lại có tất cả",
        "chưa đúng rồi, con đếm hai bên gộp lại cùng cô nhé",
        "có tất cả",
        "bớt đi",
        "thì còn lại mấy? con chọn số nhé",
        "còn lại",
        "chưa đúng rồi, con đếm lại số còn lại cùng cô nhé",
        "cộng",
        "trừ",
        "bằng",
        "bằng mấy? con chọn số nhé",
        "chưa đúng rồi, con tính lại cùng cô nhé",
        "con hãy tìm",
        "bé nhìn quy luật và tìm hình tiếp theo vào dấu hỏi chấm nhé",
        "tiếp theo là",
        "chưa đúng rồi, con quan sát quy luật thật kỹ nhé",
        "hình tiếp theo là hình nào? con chọn nhé",
        "đúng rồi",
        "chưa đúng rồi, con thử lại nhé",
        "chưa đúng rồi, con chọn lại cùng cô nhé",
        "chữ k chỉ đi với e, ê, i thôi con nhé",
        "chữ c đi với các chữ a, o, ô, ơ, u, ư nhé",
        "trước chữ e, bé chọn chữ k nhé",
        "trước chữ a, bé chọn chữ c nhé",
        "trước chữ ê, bé chọn gờ kép gh nhé",
        "trước chữ a, bé chọn chữ g đơn nhé",
        "trước chữ e, bé chọn gờ kép gh nhé",
        "trước chữ ớ, bé chọn chữ g đơn nhé",
        "trước chữ e, bé chọn ngờ kép ngh nhé",
        "trước chữ ô, bé chọn chữ ng đơn nhé",
        "trước chữ i, bé chọn ngờ kép ngh nhé",
        "trước chữ ư, bé chọn chữ ng đơn nhé"
    ]
    for ep in extra_phrases:
        phrases.add(ep)

    added = 0
    for p in phrases:
        norm = normalize_text(p)
        if norm and norm not in voice_map:
            key = make_key(norm)
            voice_map[norm] = key
            added += 1

    print(f"Đã thêm {added} câu mới vào danh sách voice index.")
    print(f"Tổng số câu sau khi cập nhật: {len(voice_map)}")

    with open(voice_path, 'w', encoding='utf-8') as f:
        json.dump(voice_map, f, ensure_ascii=False, indent=2)

if __name__ == '__main__':
    main()
