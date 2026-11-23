"""
Sinh lại toàn bộ giọng đọc của app bằng Gemini TTS, giọng Aoede
(theo 3 mẫu đã chọn trong audio/test_gemini: 1_aoede_khen_ngoi, 3_aoede_hoc_chu, 5_aoede_dong_vien).

TỰ ĐỘNG XOAY VÒNG NHIỀU API KEY:
- Tự động nạp toàn bộ các API Key trong .env (GEMINI_API_KEY, GEMINI_API_KEY_1, _2, _3...)
- Khi 1 key hết hạn mức ngày, tự động chuyển ngay sang key tiếp theo mà không dừng!
- Chỉ khi TẤT CẢ các key đều hết hạn mức, script mới tự ngủ chờ reset và chạy tiếp.
"""

import argparse
import base64
import json
import os
import re
import shutil
import sys
import time
import array
import io
import wave
import lameenc

ROOT = os.path.dirname(os.path.abspath(__file__))
VOICE_DIR = os.path.join(ROOT, "audio", "voice")
PHON_DIR = os.path.join(ROOT, "audio", "phonemes")
OUT_VOICE = os.path.join(ROOT, "audio", "voice_gemini")
OUT_PHON = os.path.join(ROOT, "audio", "phonemes_gemini")
PHONICS_JS = os.path.join(ROOT, "js", "phonics-data.js")

MODEL = "gemini-3.8-flash-tts"
VOICE = "Aoede"

STYLES = {
    "khen": "cheerful, loving, smiling warmly, Vietnamese kindergarten teacher praising a 5-year-old child",
    "day_chu": "warm, expressive, cheerful, engaging Vietnamese kindergarten teacher speaking affectionately to a 5-year-old child, clear pronunciation with lively intonation",
    "dong_vien": "gentle, patient, comforting and reassuring motherly kindergarten teacher",
    "am_vi": ("clear, warm, engaging, teaching Vietnamese alphabet phonics to children; "
              "pronounce exactly this one Vietnamese sound or syllable once, slowly and distinctly, "
              "with the exact tone mark, say nothing else"),
}

PRAISE = re.compile(r"giỏi|tuyệt|hoan hô|đúng rồi|chính xác|hoàn thành|chúc mừng|xuất sắc|"
                    r"cô tặng|kỷ lục|cứu được|thắng|siêu quá|làm được rồi", re.I)
COMFORT = re.compile(r"chưa đúng|chưa phải|thử lại|không sao|sai rồi|nghỉ|cố lên|"
                     r"chưa có chìa|còn thiếu|thừa|nhầm", re.I)

UNSLUG = [("dd", "đ"), ("aw", "ă"), ("aa", "â"), ("ee", "ê"), ("oo", "ô"), ("ow", "ơ"), ("uw", "ư")]
TONE_NAMES = {"huyen": "huyền", "sac": "sắc", "hoi": "hỏi", "nga": "ngã", "nang": "nặng"}


def load_all_keys():
    path = os.path.join(ROOT, ".env")
    keys = []
    if os.path.exists(path):
        with open(path, encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    val = v.strip().strip('"').strip("'")
                    if k.strip().startswith("GEMINI_API_KEY") and val and val not in keys:
                        keys.append(val)
    return keys


def unslug(s):
    for a, b in UNSLUG:
        s = s.replace(a, b)
    return s


def phoneme_letters():
    """letter -> (sound, blend) đọc từ js/phonics-data.js"""
    src = open(PHONICS_JS, encoding="utf-8").read()
    out = {}
    for m in re.finditer(r"\{\s*letter:\s*'([^']+)'\s*,\s*sound:\s*'([^']+)'(?:\s*,\s*blend:\s*'([^']+)')?", src):
        out[m.group(1)] = (m.group(2), m.group(3) or m.group(2))
    return out


def classify(text):
    t = text.strip()
    words = t.split()
    if len(words) <= 1 and len(t) <= 2 and not re.search(r"[.,!?]", t):
        return "am_vi"
    if COMFORT.search(t):
        return "dong_vien"
    if PRAISE.search(t):
        return "khen"
    return "day_chu"


QUESTION_END = re.compile(r"\b(mấy|gì|nào|đâu|bao nhiêu)\b", re.I)
EXCITE_END = re.compile(r"(nhé|nào|quá|rồi|ơi|lắm)$", re.I)


def format_for_tts(text, style, group):
    t = text.strip()
    if group == "phonemes" or not t:
        return t
    t = t[0].upper() + t[1:]
    if not t.endswith((".", "!", "?", "…")):
        low = t.lower()
        if low.startswith("ai ") or (QUESTION_END.search(t) and ("hỏi" in low or low.startswith(("bên nào", "hình ", "bút ", "tháp ", "bạn nào", "đồng hồ", "mẹ ", "thỏ ", "gà ", "trời ", "bố ", "mèo ", "là số")))):
            t += "?"
        elif style in ("khen", "dong_vien") or EXCITE_END.search(t):
            t += "!"
        elif len(t.split()) >= 4:
            t += "."
    t = re.sub(r"([.!?]\s+)([^\W\d_])", lambda m: m.group(1) + m.group(2).upper(), t)
    return t


def needs_regen_sentence(j, log):
    if j["group"] != "voice":
        return False
    if log.get(j["key"], {}).get("fmt") is True:
        return False
    fmt = format_for_tts(j["text"], j["style"], "voice")
    return len(j["text"].split()) >= 3 or j["style"] in ("khen", "dong_vien") or fmt.endswith(("!", "?", "."))


def build_jobs():
    jobs = []
    voice_map = json.load(open(os.path.join(VOICE_DIR, "index.json"), encoding="utf-8"))
    for text, key in voice_map.items():
        jobs.append({
            "group": "voice", "key": key, "text": text, "style": classify(text),
            "out": os.path.join(OUT_VOICE, key + ".mp3")
        })

    letters = phoneme_letters()
    for key in json.load(open(os.path.join(PHON_DIR, "index.json"), encoding="utf-8")):
        if key.startswith("am-"):
            body = key[3:]
            ghep = body.endswith("-ghep")
            letter = unslug(body[:-5] if ghep else body)
            if letter not in letters:
                continue
            sound, blend = letters[letter]
            text = blend if ghep else sound
        elif key.startswith("thanh-"):
            text = TONE_NAMES.get(key[6:], key[6:])
        elif key.startswith("van-"):
            text = unslug(key[4:])
        else:
            continue
        jobs.append({
            "group": "phonemes", "key": key, "text": text, "style": "am_vi",
            "out": os.path.join(OUT_PHON, key + ".mp3")
        })
    return jobs


def parse_retry_seconds(msg):
    m = re.search(r'retry in (?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?', msg)
    if m:
        h = int(m.group(1) or 0)
        mins = int(m.group(2) or 0)
        s = int(m.group(3) or 0)
        total = h * 3600 + mins * 60 + s
        if total > 0:
            return total + 120
    from datetime import datetime, timedelta
    now = datetime.now()
    target = now.replace(hour=15, minute=2, second=0, microsecond=0)
    if target <= now:
        target += timedelta(days=1)
    return max(60, int((target - now).total_seconds()))


def tts(client, text, style):
    interaction = client.interactions.create(
        model=MODEL,
        input=[{
            "type": "user_input",
            "content": [{
                "type": "text",
                "text": text,
                "annotations": [{"type": "speech_metadata", "style": STYLES[style]}],
            }],
        }],
        response_format={"type": "audio"},
        generation_config={"speech_config": [{"voice": VOICE}]},
    )
    if not (interaction.output_audio and interaction.output_audio.data):
        raise RuntimeError("Gemini không trả về audio")
    data = base64.b64decode(interaction.output_audio.data)
    if data[:4] != b"RIFF":
        buf = io.BytesIO()
        with wave.open(buf, "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(24000)
            w.writeframes(data)
        data = buf.getvalue()
    return data


def wav_to_mp3(wav_bytes, out_path):
    """Cắt khoảng lặng đầu/cuối, xuất mp3 mono 64 kbps bằng lameenc."""
    with wave.open(io.BytesIO(wav_bytes)) as w:
        ch, rate, width = w.getnchannels(), w.getframerate(), w.getsampwidth()
        frames = w.readframes(w.getnframes())
    if width != 2:
        raise RuntimeError(f"WAV {width * 8}-bit chưa hỗ trợ")
    s = array.array("h", frames)
    if ch == 2:
        s = array.array("h", ((s[i] + s[i + 1]) // 2 for i in range(0, len(s), 2)))
    thr = 180
    first = next((i for i, v in enumerate(s) if abs(v) > thr), 0)
    last = next((i for i in range(len(s) - 1, -1, -1) if abs(s[i]) > thr), len(s) - 1)
    s = s[max(0, first - int(0.12 * rate)): min(len(s), last + int(0.15 * rate))]
    enc = lameenc.Encoder()
    enc.set_bit_rate(64)
    enc.set_in_sample_rate(rate)
    enc.set_channels(1)
    enc.set_quality(2)
    with open(out_path, "wb") as f:
        f.write(enc.encode(s.tobytes()) + enc.flush())


def apply():
    total_copied = 0
    for src, dst in ((OUT_VOICE, VOICE_DIR), (OUT_PHON, PHON_DIR)):
        if not os.path.isdir(src):
            continue
        n = 0
        for name in os.listdir(src):
            if name.endswith(".mp3"):
                shutil.copy2(os.path.join(src, name), os.path.join(dst, name))
                n += 1
        print(f"Đã cập nhật {n} file: {os.path.relpath(src, ROOT)} -> {os.path.relpath(dst, ROOT)}")
        total_copied += n
    return total_copied


def main():
    ap = argparse.ArgumentParser(description="Sinh giọng Aoede (Gemini TTS) cho app Bé Học Vui")
    ap.add_argument("--only", choices=["voice", "phonemes"])
    ap.add_argument("--text", action="append", help="chỉ sinh câu này")
    ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--force", action="store_true", help="sinh lại cả file đã có")
    ap.add_argument("--regen-sentences", action="store_true", help="sinh lại các câu dài/khen/động viên chưa gắn cờ fmt")
    ap.add_argument("--delay", type=float, default=0.5, help="giây nghỉ giữa 2 lần gọi")
    ap.add_argument("--apply", action="store_true", help="chép bản Gemini đè vào audio/voice và audio/phonemes")
    ap.add_argument("--list", action="store_true", help="chỉ in danh sách câu, không gọi API")
    ap.add_argument("--no-wait", action="store_true", help="không tự động chờ khi hết hạn mức ngày")
    args = ap.parse_args()

    if args.apply:
        return apply()

    jobs = build_jobs()
    if args.only:
        jobs = [j for j in jobs if j["group"] == args.only]
    if args.text:
        jobs = [j for j in jobs if j["text"] in args.text]
    if args.limit:
        jobs = jobs[:args.limit]

    if args.list:
        counts = {}
        for j in jobs:
            counts[j["style"]] = counts.get(j["style"], 0) + 1
        print(f"Tổng {len(jobs)} câu: {counts}")
        return

    keys = load_all_keys()
    if not keys:
        sys.exit("[Lỗi] Không tìm thấy API Key nào trong file .env!")

    print(f"Đã nạp {len(keys)} API Key vào danh sách luân chuyển:")
    for idx, k in enumerate(keys, 1):
        print(f"  Key #{idx}: {k[:12]}...{k[-4:]}")

    from google import genai
    clients = [
        genai.Client(api_key=k, http_options={"api_version": "v1beta", "timeout": 45000, "retry_options": {"attempts": 1}})
        for k in keys
    ]

    os.makedirs(OUT_VOICE, exist_ok=True)
    os.makedirs(OUT_PHON, exist_ok=True)
    log_path = os.path.join(OUT_VOICE, "_log.json")
    log = json.load(open(log_path, encoding="utf-8")) if os.path.exists(log_path) else {}

    exhausted_keys = set()
    current_key_idx = 0

    def next_key(cur):
        available = [k_idx for k_idx in range(len(clients)) if k_idx not in exhausted_keys]
        if not available:
            return cur
        nxt = [k_idx for k_idx in available if k_idx > cur]
        return nxt[0] if nxt else available[0]

    while True:
        # Tự động nạp lại danh sách công việc mới nhất từ index.json
        jobs = build_jobs()
        if args.only:
            jobs = [j for j in jobs if j["group"] == args.only]
        if args.text:
            jobs = [j for j in jobs if j["text"] in args.text]
        if args.limit:
            jobs = jobs[:args.limit]

        if args.regen_sentences:
            todo = [j for j in jobs if needs_regen_sentence(j, log)]
        else:
            todo = [j for j in jobs if args.force or not os.path.exists(j["out"])]

        if not todo:
            print(f"\n🎉 HOÀN TẤT 100%! Toàn bộ {len(jobs)} file âm thanh giọng Aoede đã được tạo xong!")
            apply()
            break

        print(f"\n" + "="*60)
        print(f"TIẾN ĐỘ: Đã xong {len(jobs) - len(todo)}/{len(jobs)} câu. Còn {len(todo)} câu cần tạo.")
        print(f"Xoay vòng đều qua {len(clients) - len(exhausted_keys)} Key khả dụng (bắt đầu Key #{current_key_idx + 1}).")
        print(f"="*60)

        all_keys_exhausted = False
        wait_seconds = 0
        batch_success = 0

        for i, j in enumerate(todo, 1):
            preview = j['text'][:40] + ('...' if len(j['text']) > 40 else '')
            print(f"[{i}/{len(todo)}] [Key #{current_key_idx + 1}] {j['style']:9} {preview}", flush=True)

            job_done = False
            rpm_retries = 0
            while not job_done and len(exhausted_keys) < len(clients):
                client = clients[current_key_idx]
                try:
                    wav = tts(client, format_for_tts(j["text"], j["style"], j["group"]), j["style"])
                    wav_to_mp3(wav, j["out"])
                    log[j["key"]] = {
                        "text": j["text"],
                        "style": j["style"],
                        "fmt": True,
                        "time": time.strftime("%Y-%m-%d %H:%M"),
                    }
                    batch_success += 1
                    job_done = True
                    current_key_idx = next_key(current_key_idx)
                except Exception as e:
                    msg = str(e)
                    is_quota = "per day" in msg.lower() or "perday" in msg.lower()
                    is_invalid = "401" in msg or "not valid" in msg.lower() or "api_key_invalid" in msg.lower()
                    if is_quota or is_invalid:
                        if is_quota:
                            wait_seconds = max(wait_seconds, parse_retry_seconds(msg))
                            print(f"\n[!] Key #{current_key_idx + 1} hết hạn mức ngày.")
                        else:
                            print(f"\n[!] Key #{current_key_idx + 1} không hợp lệ (401). Bỏ qua.")
                        exhausted_keys.add(current_key_idx)
                        if len(exhausted_keys) < len(clients):
                            current_key_idx = next_key(current_key_idx)
                            print(f"👉 Tự động chuyển sang Key #{current_key_idx + 1} ({keys[current_key_idx][:12]}...)!")
                    else:
                        rpm_retries += 1
                        print(f"   [Key #{current_key_idx + 1}] tạm lỗi/RPM (lần {rpm_retries}), nghỉ 2s đổi key: {msg[:90]}", flush=True)
                        time.sleep(2)
                        current_key_idx = next_key(current_key_idx)
                        if rpm_retries >= len(clients) * 3:
                            print(f"   [!] Bỏ qua tạm câu này sau {rpm_retries} lần thử.")
                            break

            if len(exhausted_keys) >= len(clients):
                all_keys_exhausted = True
                print(f"\n[!] Tất cả {len(clients)} API Key đều đã hết hạn mức ngày hôm nay!")
                break

            if i % 10 == 0:
                json.dump(log, open(log_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

            if i < len(todo):
                time.sleep(args.delay)

        json.dump(log, open(log_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

        print(f"\nĐợt này hoàn thành: {batch_success} câu.")
        print("Tự động đồng bộ các file vừa tạo vào ứng dụng...")
        apply()

        if all_keys_exhausted:
            if args.no_wait:
                print("\nĐã tạm dừng. Chạy lại script vào đợt sau để tiếp tục.")
                break
            resume_time = time.strftime('%H:%M:%S %d/%m/%Y', time.localtime(time.time() + wait_seconds))
            hours = wait_seconds // 3600
            mins = (wait_seconds % 3600) // 60
            print(f"\n⏳ TỰ ĐỘNG CHỜ RESET HẠN MỨC: khoảng {hours} giờ {mins} phút (dự kiến chạy tiếp lúc {resume_time})")
            print("Máy tính sẽ tự động đánh thức khi hết giờ, hoặc ngay khi phát hiện key mới trong .env!")
            end_time = time.time() + wait_seconds
            woke_early = False
            while time.time() < end_time:
                fresh_keys = load_all_keys()
                if len(fresh_keys) > len(keys):
                    print(f"\n✨ Phát hiện có API Key mới được thêm vào .env (tổng {len(fresh_keys)} keys)! Đánh thức ngay...")
                    keys = fresh_keys
                    clients = [
                        genai.Client(api_key=k, http_options={"api_version": "v1beta", "timeout": 45000, "retry_options": {"attempts": 1}})
                        for k in keys
                    ]
                    available = [k_idx for k_idx in range(len(clients)) if k_idx not in exhausted_keys]
                    if available:
                        current_key_idx = available[0]
                    woke_early = True
                    break
                time.sleep(5)
            if not woke_early:
                exhausted_keys.clear()
                print("\n⏰ Đã đến giờ mở hạn mức! Tự động tiếp tục sinh giọng đọc...")
        else:
            print("\n🎉 Tất cả các câu yêu cầu đã hoàn tất!")
            break


if __name__ == "__main__":
    main()
