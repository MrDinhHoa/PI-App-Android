# Hướng Dẫn Kỹ Thuật - PI App Android (Bé Học Vui)

## 1. Mục Đích & Trạng Thái
* **Mục đích:** Ứng dụng giáo dục tương tác mầm non dành cho bé 5 tuổi (chuẩn bị vào lớp 1), tối ưu cho máy tính bảng Android màn hình 10.9 inch (tỉ lệ 16:10 xoay ngang).
* **Bản thiết kế sản phẩm:** `tientieuhoc.md` (ý tưởng "Vương Quốc Chữ & Số": 4 cấp độ Tiếng Việt, 4 nhóm Toán, 4 mini-game, tính năng phụ huynh, lộ trình MVP 3 giai đoạn).
* **Mô hình kiến trúc:** Web App / PWA (Progressive Web App) chạy bằng HTML5, CSS3 và Vanilla JavaScript.
* **Đặc điểm nổi bật:** 
  * Hoạt động 100% không yêu cầu quyền Administrator trên máy tính Windows phát triển.
  * Không phụ thuộc vào Android Studio hay máy ảo nặng.
  * Tích hợp sẵn bộ khung giả lập Tablet 10.9 inch để kiểm thử trực tiếp trên máy tính.
* **Trạng thái:** Đã hoàn thành toàn bộ các giai đoạn trong `tientieuhoc.md`. Đã tích hợp các bài Tiếng Việt 1-11, Toán 1-10, 7 mini-game, Ôn tập ngắt quãng, "Hôm nay học gì", Tập tô nét, Sổ sticker, Hồ sơ & sao lưu. **ĐẶC BIỆT: Hệ thống âm thanh giọng cô giáo mầm non (Gemini 3.8 Flash TTS `Aoede`) đã hoàn tất 100% (819/819 file MP3 trên đĩa), đảm bảo app chạy offline hoàn chỉnh không cần giọng đọc trình duyệt.** Service Worker `behocvui-v14`.

---

## 2. Cấu Trúc Dự Án
```text
PI App Android/
├── index.html          # Giao diện chính: 6 tab (Bài Học, Trò Chơi, Chữ Cái, Ghép Vần, Đánh Vần, Làm Toán)
├── simulator.html      # Khung giả lập Tablet 10.9 inch (zoom 60-100%, fullscreen)
├── start-server.bat    # Script khởi chạy máy chủ nội bộ Python và tự mở trình duyệt
├── manifest.json       # Cấu hình PWA (orientation: landscape, display: standalone)
├── tientieuhoc.md      # Bản thiết kế ý tưởng sản phẩm
├── audio/
│   └── phonemes/       # Chỗ đặt file thu âm âm vị thật (.mp3) + index.json + README.md (quy tắc đặt tên)
├── css/
│   └── style.css       # Định kiểu giao diện mầm non, nút bấm to, layout tablet
└── js/                 # Thứ tự nạp trong index.html: profiles → audio → wallet → parent → app → stickers → phonics-data → book → strokes-data → phonics → lessons-data → lessons → minigame → minigame-more → minigame-extra → daily → math-lab → spell-lab → blend-lab → abc-lab
    ├── profiles.js     # Nhiều hồ sơ bé + sao lưu / khôi phục file JSON (window.profiles); nạp đầu tiên
    ├── audio.js        # Âm thanh Web Audio + giọng đọc SpeechSynthesis; speakSequence() đọc chậm từng phần; ưu tiên file thu âm nếu có
    ├── wallet.js       # Ví sao ⭐ (stars đang có + earned tổng đã kiếm) + chìa khóa 🔑, lưu localStorage (window.wallet)
    ├── parent.js       # Khu phụ huynh: cổng phép nhân, giới hạn giờ/ngày, quy tắc chìa khóa, cách đọc theo sách, phần thưởng, hồ sơ & sao lưu, báo cáo (window.parentLog)
    ├── app.js          # Điều hướng tab, các module cũ, confetti; xuất window.addStar / awardKey / spawnConfetti / goToTab
    ├── stickers.js     # Sổ sticker (chạm ⭐ trên header) + mục tiêu phần thưởng do bố mẹ đặt (window.stickerBook)
    ├── phonics-data.js # Dữ liệu âm vị: bảng chữ cái (sound/blend/word/emoji), luật c/k-g/gh-ng/ngh, 6 thanh, ~50 tiếng có nghĩa
    ├── book.js         # Áp cách đọc k, q, gh, ngh, gi, y theo sách của bé lên PHONICS_DATA (window.bookReading)
    ├── strokes-data.js # Thứ tự nét 29 chữ thường cho Tập tô (window.STROKES, SVG path, đơn vị ô li)
    ├── phonics.js      # Bảng chữ cái + Cỗ máy ghép vần; window.phonicsUtil (analyzeSyllable, spellParts, applyTone...)
    ├── lessons-data.js # Nội dung 21 bài học: từ 2 tiếng (36), câu đơn (20), ghép từ (20), vần (18), truyện (8), nhóm chữ tập viết, đồ vật đếm, danh sách bài
    ├── lessons.js      # Bản đồ bài học + trình chạy bài (~20 dạng bài tập), chấm sao, lưu tiến độ
    ├── minigame.js     # Khu trò chơi + Bắn Bóng Chữ & Số + Lật Thẻ Trí Nhớ; màn kết quả chung; window.minigame.register() cho game khác
    ├── minigame-more.js # Giải Cứu Thú Cưng, Siêu Thị Của Bé, Tô Màu Kỳ Diệu (đăng ký qua window.minigame.register); xuất helpers { makeTimer, setupGame }
    ├── minigame-extra.js # Câu Cá Vần, Tàu Hỏa Số (dùng window.minigameMore.helpers)
    ├── daily.js        # "Hôm nay học gì": buổi học 3 bước mỗi ngày ở đầu tab Bài Học (window.dailyPlan)
    ├── math-lab.js     # Tab Làm Toán: Phòng Luyện Toán 6 dạng (window.mathLab)
    ├── spell-lab.js    # Tab Đánh Vần: Xưởng Đánh Vần 4 dạng (window.spellLab), dùng chung CSS .mt-* với math-lab
    ├── blend-lab.js    # Tab Ghép Vần: 4 chế độ quanh Cỗ máy (Thử thách, Bảng ghép, Sổ sưu tập) (window.blendLab)
    └── abc-lab.js      # Tab Chữ Cái: Tập tô, Hoa – thường, Thứ tự chữ, Tìm chữ (window.abcLab)
```

---

## 3. Các Module Tính Năng Hiện Có
### Lộ trình 16 Bài Học Tiền Tiểu Học (theo `tientieuhoc.md`)
1. **📚 Bài Học (tab mặc định):** Bản đồ Tiếng Việt 11 bài + Toán 10 bài (tổng 21 bài), mở khóa lần lượt trong từng track; tiến độ lưu localStorage (`beHocVui.lessons.v1`). Bản đồ tự cuộn tới bài tiếp theo. Nhãn track hiện tổng sao (⭐ x/max); học xong ≥ 2 bài hoặc có mục đến hạn ôn thì hiện nút **🔁 Ôn tập** (chấm đỏ = số mục đến hạn), được chấm sao + 🔑 như bài thường nhưng không lưu tiến độ riêng.
   * **Ôn tập ngắt quãng** (`lessons.js`, lưu `beHocVui.review.v1`): chỉ theo dõi mục bé từng sai, key `"<id bài>|<chi tiết>"` (chi tiết = `exDetail()`: chữ / vần / số / giờ; rỗng = cả bài, ví dụ Cộng trừ, Nhiều hơn – ít hơn). Sai lần đầu ở một câu → hẹn ôn ngày mai (mốc 0). Mục đến hạn mà làm đúng ngay lần đầu → lên mốc tiếp (`SRS_DAYS = [1, 3, 7, 14]` ngày); đúng ở mốc 14 ngày → đã thuộc, xóa khỏi hàng đợi; làm đúng khi chưa đến hạn thì không tính. `reviewLesson(track | null)` lấy 5 câu: trước hết các mục đến hạn (`exerciseFor()` sinh lại bài tối đa 25 lần để tìm câu cùng chi tiết, gắn `ex._src` = id bài gốc), còn chỗ thì lấy câu ngẫu nhiên từ bài đã học, bài ít sao được chọn nhiều hơn. `null` = trộn cả hai track (dùng cho buổi học hôm nay).
   * **🌟 Hôm nay học gì** (`daily.js`, lưu `beHocVui.daily.v1`): dải 3 bước ở đầu bản đồ, làm lần lượt (chạm bước chưa tới thì cô nhắc): 📖 **Bài mới** (bài mở khóa tiếp theo của track có tỉ lệ hoàn thành thấp hơn, bằng nhau thì xen kẽ theo ngày; học hết thì "Học lại" bài ít sao nhất; chốt 1 bài/ngày) → 🔁 **Ôn tập 5 câu** (`reviewLesson(null)`) → 🎮 **Chơi game** (chơi hết 1 lượt bất kỳ, nhận qua sự kiện `behocvui:game-finished` mà `minigame.showResult()` phát ra; chơi trước khi xong 2 bước đầu thì không tính). Màn hoàn thành bài có nút "🌟 Tiếp: …" dẫn sang bước kế. Xong cả 3 bước: +2 ⭐ (1 lần/ngày), ghi vào `history`, chuỗi ngày 🔥 hiện ở cuối dải; lời khen phát khi bé quay về tab Bài Học (`dailyPlan.celebrate()`, tránh đè lời đọc kết quả game). Chạm "Hôm nay học gì?" thì cô đọc kế hoạch trong ngày.
   * **Tiếng Việt (11 bài):**
     * (1) Nguyên âm – nghe âm chọn chữ, có trộn chữ dễ nhầm;
     * (2) Phụ âm – nghe âm chọn chữ / chọn hình theo âm đầu;
     * (3) Ghép vần & dấu – nghe tiếng chọn đúng dấu, nhìn hình chọn chữ;
     * (4) Đọc từ – chạm từng tiếng để nghe đánh vần ("Mờ – eo – meo – huyền – mèo"), chọn hình;
     * (5) Đọc câu – karaoke highlight, bé chạm từng chữ trái → phải, chọn hình;
     * (6) Phụ âm ghép – nghe và nhận biết 11 phụ âm ghép (ch, th, ph, nh, kh, tr, ng, ngh, gi, qu);
     * (7) Luật chính tả – quy tắc cốt lõi: k, gh, ngh đi với e, ê, i; c, g, ng đi với các âm còn lại;
     * (8) Ghép từ – nhìn hình điền tiếng còn thiếu để tạo thành từ có nghĩa;
     * (9) Vần cơ bản – 18 vần (ai, ay, oi, ao, eo, am, âm, ăn, em, en, ên, im, in, oa, ong, ông, ua, ưa), mỗi vần có file thu âm `van-*.mp3`: nghe vần chọn vần, nghe vần chọn hình, nhìn hình chọn vần ghép với âm đầu. Phương án nhiễu lấy từ nhóm vần dễ nhầm (`rhymeConfusable`). Đặt ở cuối track để không làm khóa lại bài đã học của bé;
     * (10) Tập viết – 3 chữ trong 1 nhóm hay viết nhầm (`traceGroups`: b/d/đ, o/ô/ơ, m/n/u…), tô bằng ngón tay (dùng `abcLab.createTracer`);
     * (11) Đọc hiểu – 2 truyện / bài trong 8 truyện 3 câu (`stories`), cô đọc tô sáng từng câu, xong mới hiện câu hỏi + 3 hình (đáp án đúng là phần tử đầu của `options`).
   * **Toán tư duy (10 bài):**
     * (1) Đếm 1–5 và (2) Đếm 6–10 – chạm đếm từng hình, đếm xong mới hiện thẻ số;
     * (3) Nhận biết số / chọn nhóm đúng số lượng;
     * (4) Nhiều hơn – ít hơn – bằng nhau;
     * (5) Dấu > < = với cá sấu (vẽ SVG, há miệng về phía nhiều hơn);
     * (6) Tách - Gộp số – trực quan hóa bản chất phép tính;
     * (7) Phép cộng & trừ trong phạm vi 10 – công thức trực quan kết hợp hình vẽ;
     * (8) Hình học & Quy luật – nhận biết 5 hình khối cơ bản và giải chuỗi logic ABAB / AAB;
     * (9) Số đến 20 – 2 khung 10 ô (1 khung đầy = 1 chục) + nhận biết số 11–20 (`numWord()` đọc được 11–20);
     * (10) Xem đồng hồ – giờ đúng, nhìn đồng hồ chọn giờ / nghe giờ chọn đồng hồ (dùng `mathLab.clockSvg`).
   * Chấm sao cuối bài: sai ≤1 lần → 3⭐, ≤3 lần → 2⭐, còn lại 1⭐. Mỗi lần học xong bài (kể cả học lại) → +1 🔑.
2. **🎮 Trò Chơi:** Sảnh trò chơi; game **Lật Thẻ Trí Nhớ** (tốn 1 🔑, 120 giây, lượt lẻ ghép chữ ↔ hình có âm đầu đó, lượt chẵn ghép số ↔ nhóm đồ vật; lượt đầu 4 cặp, sau đó 6 cặp; không cho 2 chữ lồng nhau như c/ch cùng lượt; lưu kỷ lục `beHocVui.memoryBest.v1`); game **Bắn Bóng Chữ & Số** (tốn 1 🔑, 120 giây, đếm ngược 3-2-1, bóng mang chữ/số bay lên, loa đọc "Tìm chữ…/Tìm số…", trúng 3 bóng thì đổi mục tiêu xen kẽ chữ/số, tạm dừng khi rời tab, lưu kỷ lục `beHocVui.balloonBest.v1`); game **Giải Cứu Thú Cưng** (nhảy qua 4 cột đá, mỗi cột 3 phiến mang chữ/số, chọn đúng theo lời cô thì bé nhảy lên, sai thì đá chìm; qua sông thì cứu được 1 bạn thú; lượt xen kẽ chữ/số; kỷ lục `beHocVui.rescueBest.v1`); game **Siêu Thị Của Bé** (đơn "Mẹ nhờ mua", chạm hàng trên kệ để bỏ vào giỏ, chạm hàng trong giỏ để bỏ ra, bấm Thanh toán; cô nhắc thiếu/thừa/sai món; độ khó: 1 loại 1–5 → 1 loại 3–8 → 2 loại; kỷ lục `beHocVui.marketBest.v1`); game **Tô Màu Kỳ Diệu** (tô màu theo số, 5 bút màu đỏ/vàng/xanh lá/xanh dương/nâu, 5 tranh SVG: ngôi nhà, chú cá, bông hoa, ô tô, cây táo; tô sai số thì cô nhắc bút đúng; kỷ lục `beHocVui.paintBest.v1`). game **Câu Cá Vần** (`minigame-extra.js`: cá bơi ngang hồ 4 làn mang 18 vần, cô đọc "Con câu cá có vần …", câu đúng 3 con thì đổi vần; cá nhiễu hay mang vần dễ nhầm; kỷ lục `beHocVui.fishBest.v1`); game **Tàu Hỏa Số** (chạm số theo thứ tự để xếp lên toa, đủ toa thì tàu chạy; khó dần: 3 số 1–5 → 4 số 1–10 → 5 số 1–10 → xếp từ lớn đến bé → số đến 20; kỷ lục `beHocVui.trainBest.v1`). Cả 7 game đều 2 phút/lượt, tốn 1 🔑, tạm dừng khi rời tab. Sảnh là lưới 4 cột × 2 hàng, mỗi thẻ hiện 🏅 kỷ lục (thuộc tính `data-best-key`, cập nhật khi về sảnh). Chơi game không cộng sao.
3. **🅰️ Chữ Cái:** 5 chế độ (thanh trên cùng, `abc-lab.js`; 4 dạng mới luyện tự do, đúng ngay lần đầu +1⭐, lưu `beHocVui.abcLab.v1`):
   * 🔤 **Bảng chữ cái** (`phonics.js`) – 3 nhóm màu (nguyên âm đỏ 12, phụ âm xanh dương 17, phụ âm ghép xanh lá 11); chạm là phát âm theo cách đánh vần mới ("bờ", "cờ") rồi đọc từ minh họa; O/Ô/Ơ có hiệu ứng lăn; chữ nghe lần đầu +1⭐;
   * ✍️ **Tập tô đúng thứ tự nét** (`createTracer()` trong `abc-lab.js`, dữ liệu `js/strokes-data.js`) – chữ mẫu là các nét SVG trên khung 440×330 kẻ ô li (đơn vị = 1 ô li, chữ thấp được phóng to hơn); mỗi nét có số thứ tự ở chỗ đặt bút + mũi tên chiều viết; nét tới lượt sáng cam, nét xong chuyển xanh. Chấm theo từng lần nhấc tay: phủ ≥ 80% điểm của nét và chạm tới cuối nét (`NEED_COVER`, độ lệch `TOL_PX = 30`) là xong nét; mỗi lần nhấc tay xong tối đa 1 nét (vòng tròn và nét thẳng của a, d, g, q chồng nhau). Tô nét sau trước (`wrongOrder()`), đặt bút ở cuối nét (ngược chiều) hoặc tô ra ngoài nhiều → cô nhắc, xóa nét vừa tô, không trừ sao. Kiểu chữ in như trong app (vòng tròn ngược chiều kim đồng hồ, nét thẳng từ trên xuống, dấu phụ viết sau cùng). Nút ✅ Xong (chưa xong thì nhắc nét tiếp theo, tính là sai) / 👀 Cô viết mẫu (vẽ lần lượt từng nét, tự chạy 1 lần khi mở chữ) / 🧽 Xóa / ⏭️ Chữ khác; đi lần lượt 29 chữ, nhớ chữ đang tập (`traceIdx`). Bài học Tập viết dùng chung khối này;
   * 🔠 **Hoa – thường** – nhìn chữ hoa chọn chữ thường hoặc ngược lại, có chữ dễ nhầm;
   * 🚂 **Thứ tự chữ** – đoàn tàu 5 toa theo thứ tự 29 chữ cái, thiếu 1 toa;
   * 🔍 **Tìm chữ** – hình + tiếng (từ `spellLab.BANK`), chạm vào chữ cô đọc (bỏ dấu thanh khi so, ví dụ "è" là chữ e).
4. **⚙️ Ghép Vần:** 4 chế độ (thanh trên cùng, `blend-lab.js`):
   * ⚙️ **Cỗ máy** (`phonics.js`) – kéo thả (pointer events, hỗ trợ cả chạm) 24 phụ âm + khay bên phải chuyển **Âm** (9 nguyên âm) / **Vần** (18 vần của bài Vần, file `van-*.mp3`) → "Mờ… eo… meo!"; chọn 1 trong 6 thanh → "Mờ – eo – meo – huyền – mèo"; dấu đặt đúng chỗ bằng `phonicsUtil.placeTone()` (kiểu cũ: hòa, mèo, bóng, dừa); tiếng có nghĩa hiện hình + thưởng sao; luật chính tả c/k, g/gh, ng/ngh xét theo chữ đầu của vần;
   * 🎯 **Thử thách** – cô đưa hình + đọc tiếng, bé tự ghép trong cỗ máy (tự chuyển khay Âm/Vần); ghép sai cô nhắc âm đầu; 💡 Gợi ý nhấp nháy 2 thẻ đúng + đánh vần; đúng +1⭐;
   * 📋 **Bảng ghép** – 3 trang phụ âm × 9 nguyên âm như bảng ôn SGK; chạm ô là đánh vần; ô sai luật chính tả gạch ✗ và giải thích; ô là tiếng có nghĩa có hình nhỏ;
   * 📒 **Sổ sưu tập** – 66 tiếng có hình ghép được bằng cỗ máy (lấy từ kho `spellLab.BANK`); tiếng đã ghép được lưu `beHocVui.blendFound.v1`; hình chưa tìm ra hiện bóng mờ, chạm vào thì mở Thử thách tiếng đó.
5. **Sao & chìa khóa:** Header hiển thị ⭐ và 🔑, lưu localStorage (`beHocVui.wallet.v1`: `stars` đang có, `earned` tổng đã kiếm – không giảm khi tiêu, ví cũ thì `earned = stars`); chìa khóa nhận được có hiệu ứng bay lên header. Học xong bài → +1 🔑 nếu `parentLog.canAwardKey(replay)` cho phép (replay = học lại bài đã xong hoặc Ôn tập). Sao không đổi được chìa khóa (cố ý, để bé không học vì game).
   * **📒 Sổ sticker** (`stickers.js`, chạm ⭐ trên header; lưu `beHocVui.stickers.v1`): 6 chủ đề × 12 sticker emoji (Con vật, Biển cả, Xe cộ, Đồ ăn, Thiên nhiên, Đồ chơi); mỗi gói `PACK_PRICE = 10` ⭐ ra 1 sticker chưa có (ngẫu nhiên mọi chủ đề), hiện to rồi "dán" vào trang; ô chưa có là hình bóng mờ; đủ một trang thì cô khen. Mở sổ thì tạm dừng game đang chơi.
   * **🎁 Phần thưởng của bố mẹ** (Cài đặt; lưu `beHocVui.goal.v1`): bố mẹ ghi phần thưởng ngoài đời + chọn 30/50/100/200 ⭐; tính theo sao kiếm thêm từ lúc đặt (`earned - start`). Bé thấy thanh tiến độ ở đầu Sổ sticker (chạm vào thì cô đọc còn bao nhiêu sao). Đạt → ⭐ trên header có 🎁 nhấp nháy; mở sổ thì cô chúc mừng và nhắc nhờ bố mẹ trao thưởng; bố mẹ bấm "Đã trao thưởng" để đặt mục tiêu mới.
5b. **👪 Phụ huynh** (`parent.js`, nút 👪 góc phải header; lưu `beHocVui.parent.v1`):
   * **Cổng phụ huynh** – phép nhân ngẫu nhiên 3–9 × 3–9, bàn phím số;
   * **Báo cáo** – thời gian dùng 7 ngày (biểu đồ cột), tiến độ 2 track + bài chỉ được 1⭐, thẻ "Buổi học mỗi ngày & Ôn tập" (bước hôm nay, chuỗi ngày, số mục đang theo dõi / đến hạn ôn), "Dạng bài bé hay sai" (tỉ lệ sai, cần ≥ 3 lần trả lời), "Chữ, vần, số hay nhầm". Ghi qua `parentLog.answer(category, ok, detail)` trong `correct()/wrong()` của `lessons.js` (category = "Bài học: <tên bài>", detail = chữ/vần/số của câu), `math-lab.js`, `spell-lab.js` (detail = tiếng), `abc-lab.js`;
   * **👧 Hồ sơ & Sao lưu** (`profiles.js`, lưu `bhvProfiles.v1` – không có tiền tố `beHocVui.`): nhiều bé, mỗi bé có toàn bộ dữ liệu riêng (tiến độ, sao, sticker, báo cáo, cài đặt). Dữ liệu bé đang học vẫn ở các key `beHocVui.*` như cũ (module khác không cần biết có hồ sơ); bé khác được cất nguyên khối trong `snapshots`. Đổi hồ sơ = cất key hiện tại → nạp key bé kia → tải lại trang (`profiles.switching` chặn `parent.js` ghi đè trong lúc đổi). Nút 👪 có hình đại diện bé khi nhà có ≥ 2 bé. **Tải file sao lưu** = JSON gồm mọi bé (`{app: 'beHocVui', format: 1, active, list, data}`); **Khôi phục từ file** thay toàn bộ dữ liệu trên máy (file sai thì báo lỗi, không xóa gì).
   * **Cài đặt** – 🎁 phần thưởng của bố mẹ; 📖 **cách đọc theo sách của bé** (`book.js`: k "ca"/"cờ", q "cu"/"quy"/"cờ", gh "gờ kép"/"gờ", ngh "ngờ kép"/"ngờ", gi "di"/"gi", y "i"/"i dài"; lưu `settings.reading` chỉ các chữ khác mặc định; đổi xong tải lại trang. File thu âm chỉ dùng khi cách đọc khớp nội dung đã thu – `phonemePart()` so với `item._rec`, khác thì dùng giọng máy / `audio/voice`); giới hạn thời gian/ngày (Không/15/20/30/45/60 phút; tính 5 giây một lần khi trang đang hiện; còn 2 phút cô nhắc; hết giờ hiện màn hình 🌙 phủ toàn app, tạm dừng game, chỉ mở lại qua cổng phụ huynh; nút "Cho thêm 15 phút hôm nay"); chìa khóa khi học lại/Ôn tập (bật/tắt); tối đa chìa khóa/ngày (Không/3/5/10); xóa báo cáo; xóa toàn bộ tiến độ (có hỏi lại).

### Module tự do có từ bản prototype đầu
6. **🔤 Đánh Vần – Xưởng Đánh Vần** (`spell-lab.js`, luyện tự do, không tốn 🔑; đúng ngay lần đầu +1⭐; số câu đúng lưu `beHocVui.spellLab.v1`). Dạy theo cách lớp 1: **âm đầu + vần + dấu thanh**. Kho ~70 tiếng có hình (gộp `PD.words`, `L.rhymes`, `EXTRA_WORDS`; chỉ giữ tiếng có âm đầu, không có vần kết thúc p/t/c/ch, mỗi hình ứng với đúng 1 tiếng). 4 dạng:
   * 🧱 Ghép tiếng – nhìn hình, chọn lần lượt âm đầu → vần → dấu (6 thanh); cô đọc "kh – ăn – khăn – ngang"; phương án nhiễu là âm/vần dễ nhầm;
   * 🔤 Ghép chữ cái – xếp chữ thường theo thứ tự (phụ âm ghép là 1 thẻ), chạm sai được nhắc chữ tiếp theo ngay; xong thì chọn dấu; thẻ tô màu theo loại chữ (nguyên âm đỏ, phụ âm xanh) để không lộ âm đầu;
   * 👂 Nghe đánh vần – cô đánh vần, bé chọn 1 trong 3 hình;
   * 🔍 Phân tích tiếng – "Tiếng lá có âm đầu / vần / dấu gì?", đúng thì tô sáng phần đó trên chữ.
7. **➕ Làm Toán – Phòng Luyện Toán** (`math-lab.js`, luyện tự do, không tốn 🔑; đúng ngay lần đầu +1⭐; số câu đúng mỗi dạng lưu `beHocVui.mathLab.v1`, đúng 8 câu thì lên **Cấp 2**). 6 dạng chọn ở thanh trên cùng:
   * ➕ Cộng trừ – chạm đếm từng hình (hiện số thứ tự), phép trừ gạch ✕ các hình bị bớt, công thức `a ± b = ?`; cấp 1 phạm vi 5, cấp 2 phạm vi 10;
   * 🔢 Trước – sau – dãy 7 số có 1 ô trống, hỏi số liền trước / liền sau; cấp 1 đến 10, cấp 2 đến 20 (`vnNum()` đọc 11–20);
   * 📖 Lời văn – cô kể bài toán 3 câu (chim, cá, gà con, bướm, ếch, vịt), hình động con vật tới / đi theo câu chuyện, hiện công thức; cấp 1 ≤5, cấp 2 ≤10;
   * 📏 Dài – cao – 3 bút chì (dài nhất / ngắn nhất) hoặc 3 tháp khối (cao nhất / thấp nhất);
   * 🕐 Đồng hồ – giờ đúng (đồng hồ SVG): nhìn đồng hồ chọn giờ, hoặc nghe giờ chọn đồng hồ;
   * 🧭 Vị trí – 4 con vật quanh một đồ vật, hỏi bạn ở phía trên / phía dưới / bên trái / bên phải.

> Đã bỏ (19/11/2026, theo yêu cầu người dùng): Vườn Thú, Đếm Số & Nổ Bóng Bay, Sắc Màu, Nối Hình – xóa cả HTML, JS và CSS.

### Hằng số / quy ước quan trọng
* **Cách đọc âm** nằm trong `phonics-data.js`: `sound` (đọc khi chạm chữ) và `blend` (đọc khi ghép vần). Một số chữ đặt theo SGK hiện hành: k = "ca", q = "cu", gi = "di", gh/ngh = "gờ kép"/"ngờ kép" (ghép vần đọc "gờ"/"ngờ"). Cần đối chiếu với bộ sách bé học.
* **File thu âm:** `audio/phonemes/<key>.mp3` + liệt kê key trong `index.json`. Key: `am-<chữ Telex>` (đ→dd, ă→aw, â→aa, ê→ee, ô→oo, ơ→ow, ư→uw), `am-<chữ>-ghep`, `thanh-<huyen|sac|hoi|nga|nang>`, `van-<vần>`. Key chưa có file thì dùng giọng máy.
* **Game Giải Cứu / Siêu Thị / Tô Màu:** `RS_STEPS = 4`, `RS_STONES = 3`, `MK_PRODUCTS`, `MK_BASKET_MAX = 10`, `PT_COLORS`, `PT_PICTURES` (tranh viewBox 400×300, mỗi vùng `{tag, a, n, l}`; vùng không có `n` là trang trí) ở `minigame-more.js`.
* **Game Câu Cá / Tàu Hỏa:** `FISH_LANES = 4`, `FISH_MAX = 6`, `FISH_SPAWN = 1.3`s, `FISH_CROSS = [7, 9.5]`s, `FISH_PER_TARGET = 3`, `trLevel()` (đầu `minigame-extra.js`).
* **Game Lật Thẻ:** `MM_SECONDS = 120`, `MM_PAIRS = [4, 6]`, `MM_LETTERS` (đầu `minigame.js`).
* **Game Bắn Bóng:** `GAME_SECONDS = 120`, `HITS_PER_TARGET = 3`, `MAX_BALLOONS = 7`, `SPAWN_EVERY = 0.85`s, `RISE_SECONDS = [5.5, 7.5]` (đầu `minigame.js`).
* **Bài Đọc từ** chỉ dùng từ không có vần kết thúc p/t/c/ch (cách đánh vần các vần này khác nhau giữa các bộ sách).

---

## 4. Cách Chạy & Kiểm Thử
* **Chạy bằng script:** Nhấp đúp vào `start-server.bat` hoặc gõ trong terminal:
  ```powershell
  cd "PI App Android"
  .\start-server.bat
  ```
* **Xem trực tiếp:**
  * Giả lập Tablet 10.9 inch: `http://localhost:8000/simulator.html`
  * Ứng dụng trực tiếp: `http://localhost:8000/index.html`
  * Trong Antigravity IDE: Mở `Simple Browser: Show` > nhập địa chỉ trên.
* **Kiểm thử tự động (cách đã dùng, không lưu file test trong repo):** tạo trang `_test.html` tạm nhúng `index.html` trong iframe, giả lập `speechSynthesis.speak` và `requestAnimationFrame` (Chrome headless không chạy rAF / animation CSS khi dùng virtual time), chạy `chrome.exe --headless=new --virtual-time-budget=... --dump-dom` hoặc `--screenshot`, xong thì xóa file test. Máy không có Node.js; dùng Python 3.14 (`python -m http.server`).
* **Xóa tiến độ để test lại từ đầu:** xóa localStorage của trang (các key `beHocVui.*`).

---

## 5. Vấn Đề Đã Biết & Lưu Ý
* **Giọng đọc tiếng Việt (100% Studio Voice):** Toàn bộ 819 file âm thanh (751 câu/từ trong `audio/voice/` và 68 âm vị trong `audio/phonemes/`) đã được tạo đồng bộ bằng Gemini 3.8 Flash TTS model `Aoede` (chuẩn hóa âm lượng, cắt khoảng lặng, chuẩn MP3 64kbps). Ứng dụng chạy offline hoàn toàn không cần phụ thuộc giọng đọc của hệ điều hành. Chỉ khi phụ huynh đổi cách đọc k/q/gi/gh sang cách đọc phi chuẩn (khác file thu âm mẫu) thì mới fallback sang giọng máy.
* **Dữ liệu chỉ ở localStorage:** mất khi xóa dữ liệu trình duyệt / gỡ app → nhắc phụ huynh tải file sao lưu (tab Hồ sơ & Sao lưu). Hồ sơ bé khác được cất trong `bhvProfiles.v1`, nên tổng dung lượng tăng theo số bé (giới hạn localStorage ~5MB, hiện mỗi bé vài chục KB).
* **Emoji khác nhau theo hệ điều hành:** không dùng hướng của emoji để truyền tải ý nghĩa (đã thay 🐊 trong bài dấu > < bằng SVG). Một số emoji mới (🪑 🪨 🪵 🪣 🫖) cần Android đời mới.
* **Cảm ứng trên Tablet:** Đã thiết lập `-webkit-tap-highlight-color: transparent`, `user-select: none`; ô kéo thả và sân bóng dùng `touch-action: none`.
* **Chìa khóa:** bấm 🏠 giữa lượt chơi thì kết thúc lượt, không hoàn lại chìa khóa. Mặc định học lại bài cũ / Ôn tập vẫn được +1 🔑; phụ huynh tắt được trong Cài đặt.
* **Giới hạn giờ** chỉ chặn trong app (dữ liệu ở localStorage của trình duyệt), không phải khóa thiết bị; xóa dữ liệu trình duyệt sẽ mất cài đặt.

---

## 6. Việc Cần Làm Tiếp Theo
- [ ] Kiểm thử trên tablet thật: giọng đọc âm vị trên loa tablet, kéo thả bằng ngón tay, tô chữ theo nét, tải / mở file sao lưu trong app đã cài (TWA), tốc độ bóng bay, kích thước chạm.
- [ ] Theo dõi "Hôm nay học gì" + Ôn tập ngắt quãng qua vài ngày dùng thật (mới test bằng dữ liệu dựng sẵn).
- [ ] Đối chiếu cách đọc k, q, gi, gh, ngh với bộ sách bé học (đã có tùy chọn từng chữ trong Cài đặt, chưa có bộ chọn sẵn theo tên sách vì chưa xác minh được khác biệt giữa các bộ). Cách đánh vần chưa có tùy chọn.
- [ ] Tập tô hiện theo chữ in; cân nhắc thêm kiểu chữ viết thường của vở lớp 1 (nét móc, nét khuyết).
- [ ] Đưa ứng dụng lên GitHub Pages / Vercel để cài thử nghiệm qua *Add to Home Screen*.

---

## 7. Nhật Ký Thay Đổi
- **22/11/2026 (Chiều):** Hoàn tất toàn bộ 819 file âm thanh giọng cô giáo mầm non chuẩn Studio (Gemini 3.8 Flash TTS `Aoede`), gồm 751 file câu/từ vựng/minigame/sticker và 68 file âm vị/thanh điệu. Tự động hóa bộ sinh giọng đa API Key `gen_voice_gemini.py` với cơ chế xoay vòng và tự động phục hồi hạn mức.
- **22/11/2026:** Tập tô đúng thứ tự nét (số nét, mũi tên chiều viết, cô viết mẫu, nhắc khi sai thứ tự / ngược chiều; `js/strokes-data.js` cho 29 chữ), Sổ sticker dùng sao + mục tiêu phần thưởng của bố mẹ (`js/stickers.js`, ví có thêm `earned`), cách đọc k/q/gh/ngh/gi/y theo sách (`js/book.js`), nhiều hồ sơ bé + sao lưu / khôi phục file JSON (`js/profiles.js`, tab "👧 Hồ sơ & Sao lưu"). Kiểm thử Chrome headless 44 kịch bản. Service Worker lên `behocvui-v14`.
- **22/11/2026:** Ôn tập ngắt quãng (chỉ ôn mục bé từng sai, lịch 1 → 3 → 7 → 14 ngày, nút Ôn tập có chấm đỏ số mục đến hạn) và dải "🌟 Hôm nay học gì" (`js/daily.js`: Bài mới → Ôn tập 5 câu → Chơi game, +2 ⭐ khi xong, chuỗi ngày 🔥) thay cho tiêu đề tab Bài Học; báo cáo phụ huynh thêm thẻ tương ứng. Các câu đọc mới chưa có file giọng nên dùng giọng máy. Service Worker lên `behocvui-v13`.
- **21/11/2026:** Tab Trò Chơi thêm 2 game Câu Cá Vần và Tàu Hỏa Số (`js/minigame-extra.js`); sảnh đổi sang lưới 4×2 có kỷ lục trên từng thẻ. Service Worker lên `behocvui-v12`.
- **21/11/2026:** Thêm khu Phụ huynh (`js/parent.js`): cổng phép nhân, báo cáo (thời gian 7 ngày, tiến độ, dạng bài / chữ hay sai), giới hạn giờ mỗi ngày với màn hình hết giờ, quy tắc chìa khóa (học lại / tối đa mỗi ngày), xóa dữ liệu. Ôn tập không còn ghi tiến độ vào bản đồ. Service Worker lên `behocvui-v11`.
- **21/11/2026:** Tab Bài Học thêm 4 bài (Tập viết, Đọc hiểu, Số đến 20, Xem đồng hồ), nút Ôn tập mỗi track, tổng sao trên nhãn track, bản đồ tự cuộn tới bài tiếp theo. Tách khối tô chữ thành `abcLab.createTracer()` dùng chung. Service Worker lên `behocvui-v10`.
- **21/11/2026:** Tab Chữ Cái thêm 4 chế độ (`js/abc-lab.js`): Tập tô chữ bằng ngón tay (tự chấm), Hoa – thường, Thứ tự chữ, Tìm chữ trong từ. Service Worker lên `behocvui-v9`.
- **21/11/2026:** Tab Ghép Vần thêm 4 chế độ (`js/blend-lab.js`): cỗ máy có khay Vần + đặt dấu đúng chỗ (`placeTone`), Thử thách, Bảng ghép, Sổ sưu tập (lưu tiến độ). Service Worker lên `behocvui-v8`.
- **21/11/2026:** Tab Đánh Vần thay bằng Xưởng Đánh Vần 4 dạng (`js/spell-lab.js`), xóa module đánh vần cũ (8 từ viết hoa) trong `app.js` và CSS `.spelling-*`. Service Worker lên `behocvui-v7`.
- **21/11/2026:** Tab Làm Toán thay bằng Phòng Luyện Toán 6 dạng (`js/math-lab.js`), xóa module toán cũ trong `app.js` và CSS `.math-*`. Service Worker lên `behocvui-v6`.
- **21/11/2026:** Thêm 3 game Giải Cứu Thú Cưng, Siêu Thị Của Bé, Tô Màu Kỳ Diệu (`js/minigame-more.js`); sảnh trò chơi đủ 5 game. `minigame.js` thêm `register()` + màn kết quả chung `showResult()`; các màn hình trong tab Trò Chơi chuyển bằng `data-view`. Service Worker lên `behocvui-v5`.
- **21/11/2026:** Thêm bài Tiếng Việt 9 "Vần cơ bản" và game Lật Thẻ Trí Nhớ; bổ sung dữ liệu (Đọc từ 10→36, Đọc câu 6→20, Ghép từ 10→20, thêm 4 đồ vật đếm); sửa lời nhắc "gấu" (ớ → â) và thay câu ghép từ "bình nước" 🍶 (nhiều đáp án đúng) bằng "quả bóng". Service Worker lên `behocvui-v4`. Các câu đọc mới chưa có file giọng HoaiMy trong `audio/voice/` nên dùng giọng máy của thiết bị.
- **19/11/2026:** Bỏ 4 tab Động Vật, Đếm Số, Màu Sắc, Nối Hình (HTML/JS/CSS); header còn 6 tab nên phóng to lại tab và hiện lại tên "Bé Học Vui".
- **19/11/2026:** Hoàn thành 3 giai đoạn MVP theo `tientieuhoc.md`: (1) tab Chữ Cái + Cỗ máy ghép vần & 6 thanh, hỗ trợ file thu âm; (2) tab Bài Học với 10 bài mẫu (5 Tiếng Việt, 5 Toán), chấm sao, lưu tiến độ; (3) ví sao/chìa khóa lưu localStorage, Khu trò chơi + game Bắn Bóng Chữ & Số 2 phút/lượt. Sửa lỗi layout `body` không đủ chiều cao (các tab bị dồn lên nửa trên).
- **18/11/2026:** Khởi tạo dự án Bé Học Vui (PWA), tích hợp khung giả lập Tablet 10.9", hoàn thiện 6 module (Động vật, Đánh vần, Làm toán, Đếm số, Màu sắc, Nối hình) kèm hệ thống âm thanh Web Audio và lồng tiếng tiếng Việt.


### 25/12/2026 — Rà soát âm thanh P1
- Đã sửa 35/69 bản ghi bằng cách dùng lại, cắt hoặc ghép MP3 hiện có, gồm 14 số. Đồng bộ voice và voice_gemini, cache behocvui-v19. Chưa chạy thử ứng dụng.
- Còn 34 mục trong docs/P1-cho-Aoede.csv cần tạo mới và nghe lại. Chưa có khóa Gemini trên máy này. Giữ nguyên các bản đã sửa khi chạy công cụ tạo giọng.

Cập nhật P1 tiếp theo: đã áp dụng thêm 32 MP3, tổng 67/69, cache behocvui-v20. Hai tiếng ghễ và rồ chưa đạt, giữ bản cũ để sửa tiếp. Tệp CSV ghi lý do ban đầu. Không đưa khóa Gemini vào ứng dụng.

### Đồng bộ giọng Aoede theo mẫu đã duyệt · v21
Đã thay 486 MP3 (482 bản tạo theo nhóm, 2 câu duyệt, 2 bản cũ 521 và 709), giữ 5 mẫu 305, 48, 67, 62, 195. ID 883 lấy ngữ điệu mẫu cũ, dùng bản mới đọc rõ mua. Hướng dẫn rõ lời, động viên nhẹ, khen có nhấn giọng. Đã kiểm tra giải mã, đối chiếu thư mục Gemini và kiểm tra cú pháp sw.js, chưa chạy app. Google báo hết hạn mức ngày sau nhóm 91. Danh sách cục bộ ../Pi-dong-bo/can-tiep-tuc.csv gồm 310 mục chưa tạo và 101 mục giữ bản trước. Giữ riêng 68 âm vị. Không chạy lại toàn bộ hay thay tự động sau khi tạo. Ghi nhận ngân sách dự phòng 8.673/20.000 đồng theo ../Pi-dong-bo/usage.json, chưa xác minh hóa đơn.

### Aoede v22 · 28/12/2026
Đã tạo đủ các nhóm, thay thêm 401 file, tổng 887 bản khác bản sao lưu trước v21, giữ 5 mẫu và 78 bản cần đối chiếu. Danh sách nằm tại docs/aoede-v22-review.csv. Giọng hướng dẫn rõ ràng, lời khen và cổ vũ có ngữ điệu. Kiểm tra giải mã MP3, hai thư mục và cache v22, chưa thử app. Không tạo lại toàn bộ. Chi phí dự phòng 16.291/20.000 đồng, chưa xác nhận hóa đơn.

## Math practice · behocvui-v23
Load js/pi-ink.js and js/pi-practice.js before js/math-lab.js. piInk compares normalized stroke samples with local digit templates using bidirectional nearest-point distances. Run node docs/ink.test.cjs for synthetic checks. No raw strokes are persisted. piPractice shares the existing math progress store, speech, parent log and reward hooks. Keep new scripts in sw.js CORE_ASSETS. New phrases may use device speech synthesis.

## Practice voice · behocvui-v24
teacher() in js/pi-practice.js maps displayed numbers and operators to recorded Aoede clips. Keep sw.js shared phrases and audio/voice/index.json in sync. Run node docs/voice24.test.cjs with Playwright and Chrome from the project root to check offline playback and replay coverage. Generation ledger outside repo in ../Pi-voice24/usage.json supplements ../Pi-dong-bo/usage.json.

## v25
js/pi-practice.js stores book:<topic> by chapter (step, round, seed, gotKey) in existing profile storage. The chapter replaces per-question stars in practice only. js/minigame-more.js exports piMarket for practice and timed market, registers three adventures. Run node docs/voice24.test.cjs and node docs/chapter25.test.cjs with Chrome and Playwright. v25 shared voice list in sw.js.

## v26
Use node docs/chapter25.test.cjs with Playwright and Chrome for offline image and voice checks. New pi26_ files are precached with sw.js, including all 24 local PNGs from Microsoft Fluent Emoji (MIT, icons/pi26/LICENSE.txt). Local voice ledger ../Pi-voice26/usage.json. The orbit replay button repeats the same route.

## v27
js/illustrations.js enhances pictographs inside main and sticker views, preserving textContent, controls and existing pi-art. Source https://github.com/microsoft/fluentui-emoji (MIT, icons/pi26/LICENSE.txt). Keep sw.js precache in sync. Run node docs/legacy27.test.cjs and node docs/chapter25.test.cjs with Chrome and Playwright.
## v28 · Silk rescue — js/minigame-more.js uses one SVG path per number. docs/chapter25.test.cjs checks wrong picks, progressive removal and flight.

## v29
lessons.js owns chapterSet and the block lesson. Chapters store stars arrays, resume:<id>:<chapter> stores seed and position. pi-practice.js wraps math-lab modes and hides chapters beyond the first unfinished one. Run docs/chapters29.test.cjs, docs/voice24.test.cjs and docs/chapter25.test.cjs with Chrome and Playwright. icons/silk-guide.png is a user-provided image separate from Fluent Emoji.

## v30 — Lộ trình và giọng đọc
Bài học và Làm toán hiện đủ 6 mốc nối nhau, giữ tiến độ và khóa chương sau. Audio ưu tiên một giọng vi-VN cố định đọc nguyên câu, giữ âm mẫu đánh vần và dự phòng MP3 đã cân âm khi thiếu giọng. Cần nghe thử trên Android thực tế. Kiểm tra bằng docs/audio30.test.cjs và docs/chapters29.test.cjs.

## v31 — Bản đồ hành trình
Sáu đảo trên biển cho Bài học và Làm toán. Ảnh icons/islands.png gồm 3 cột × 2 hàng, lưu ngoại tuyến. Đã chạy chapters29 và chapter25.

## v32 — Thuyền qua đảo
js/voyage.js dùng đường SVG chung cho bản đồ và hoạt cảnh. Ví vẫn do từng bài quản lý. Đã kiểm tra ngoại tuyến, mở khóa, học lại và đảo cuối với chapters29, chapter25.

## v33 — Trang chủ phiêu lưu
20 thẻ bài tự chọn không đánh số. js/voyage.js dùng icons/worlds.png cho 5 chủ đề tính cả biển với islands.png. 40 bài luyện có các thứ tự chặng riêng. Kiểm thử docs/home33.test.cjs, chapters29, chapter25.
Xem đồng hồ, Đồng hồ và Xem giờ dùng chung clockQuestion, clockWords, clockSvg với mốc 5 phút. Đã thử home33, chapters29, voice24.

## v34 — Nghe và chỉnh giờ, minh họa nội dung
Thẻ bài dùng js/lesson-art.js và tài nguyên pi26. Thế giới trong js/voyage.js chỉ dùng ở bản đồ chương và khi nhận thưởng. Bài clockSet có sáu chương, năm câu mỗi chương, dùng chung clockTarget và clockGame với câu 2, 4 trong Làm toán > Đồng hồ. Kim chỉnh theo nấc 5 phút và góc kim giờ phụ thuộc cả phút. Giọng Việt đọc trọn câu, khi thiếu có bản thu số và "giờ" lưu ngoại tuyến. Đã kiểm tra Chrome bằng docs/clock34.test.cjs, home33, chapters29, chapter25 và audio30, chưa nghe trực tiếp trên máy Pi.

## v35 — Danh mục theo môn và âm đánh vần
Thanh chính gồm Trang chủ, Tiếng Việt, Toán và Trò chơi. js/subjects.js gom các hoạt động theo chủ đề. Trang chủ dùng chung dữ liệu bài học với danh mục. Giữ tên gốc của topic để tra cứu tiến độ cũ. Toán có 56 mục, bốn bài Viết số dùng piInk, các bài chọn số không mở canvas. Đánh vần đọc riêng từng âm và làm nổi từng phần sau khi trả lời đúng. Khi thiếu giọng Việt, bản mặc định thử được 49 tiếng có đủ bản thu, 122 tệp kiểm tra ngoại tuyến. Đã chạy các bài kiểm tra tabs35, speech35, voice24, chapters29, chapter25, clock34, home33 và audio30 trên Chrome. Chưa nghe trực tiếp trên thiết bị Android của Pi.

## v36 — Đủ giọng cô cho Đánh vần ngoại tuyến
Bốn dạng trong Tiếng Việt → Đánh vần dùng chung 71 tiếng, xáo trộn hết lượt trước khi lặp. Bổ sung 28 bản thu Aoede cho 22 tiếng, gồm các tiếng chưa thêm dấu và hai vần âu, ôm. Thêm 5 đoạn hướng dẫn và 5 cách đọc theo sách. Nút nghe lại đọc trực tiếp từng âm, cách nhau 430 ms. Giữ giọng cô cho lời hỏi với tùy chọn preferRecorded trong js/audio.js.

sw.js dùng danh mục âm thanh cùng phiên bản, lưu sẵn các âm và câu hỏi, thử lại một lần trước khi chuyển sang bộ nhớ đệm mới. Khi thêm tiếng, chạy docs/speech35.test.cjs để soát cả tiếng gốc, tiếng có dấu, chữ cái và câu hỏi. Chrome ngoại tuyến phát được 71/71 chuỗi và kiểm tra 191 tệp, đã thử mất mạng khi tải một tệp, đổi cách đọc theo sách và bấm nghe lại. Các bài kiểm tra audio30, chapter25 và tabs35 cũng đạt. Chưa thử trên máy Android của Pi.

## v37 — Chữ cái và Ghép vần ngoại tuyến
Bảng chữ cái và các dạng luyện chữ, Máy ghép vần, Thử thách, Bảng ghép, Sổ sưu tập cùng các dạng bài theo chương tv1, tv2, tv3, tv6, tv9, tv10 dùng kidsAudio.readPhonics. Mỗi nhịp cách nhau 430 ms. Bảng ghép tô sáng từng phần, đầu cột cho phép nghe nguyên âm. Có 35 bản Aoede bổ sung cho lời nhắc, từ minh họa và hướng dẫn. Đã thu lại bốn vần en, im, in, oi. Service worker v37 lưu sẵn lời hướng dẫn và ví dụ.

Bản thu nguyên tiếng luôn được ưu tiên. Riêng các tiếng ghép chưa có bản thu, audio/blend/aoede.wav chứa 24 âm đầu và 27 nguyên âm hoặc vần ở sáu thanh theo thứ tự PHONICS_DATA.tones. Đây là các đoạn âm lấy từ giọng Aoede cũ và xử lý cao độ bằng PSOLA. audio/blend/index.json dùng vị trí và độ dài theo số mẫu ở 24 kHz, phần nối dài 552 mẫu. Chuyển mốc sang tần số của AudioContext trước khi ghép. Không đổi chỉ mục và WAV riêng lẻ. Nguồn chuẩn bị cục bộ ở ../pack37.py, ../install37.py. Tiếng ghép tự do đôi khi kém tự nhiên hơn bản thu nguyên tiếng.

Chrome ngoại tuyến đã kiểm tra 40 chữ và phụ âm ghép, 18 vần, 189 ô hợp lệ và khả năng tạo âm cho cả 3.402 tổ hợp tính cả dấu. Đã nghe thử một số tổ hợp, chưa nghe thủ công toàn bộ hoặc kiểm tra trên máy thật của Pi. Đã chạy docs/phonics37.test.cjs, speech35, audio30, chapter25, tabs35, voice24.

## v38 — Tập đọc, hồ sơ theo bé và hoàn thành chương

- Đọc từ, Đọc câu và Đọc hiểu dùng readPhonics. Giữ bản thu liền câu và đặt cueMs theo từng tiếng trong 20 câu. Bổ sung 34 đoạn đọc và bốn vần uôi, au, ôi, ây. sw.js lưu trước các tệp cần dùng. Khi thay bản thu cần kiểm tra lại cueMs.
- js/profiles.js giữ dữ liệu beHocVui.* cho chủ hồ sơ cũ. Mỗi tài khoản khác dùng vùng bhvData riêng qua profiles.storage. Hồ sơ cũ chưa hoạt động lấy lại snapshot khi đặt PIN. js/accounts.js quản lý avatar, đăng nhập, đăng xuất, đổi PIN. Phiên đăng nhập nằm trong sessionStorage của mỗi thẻ. PIN 4 số dùng Web Crypto với PBKDF2 và salt riêng. Đây là cách tách hồ sơ trên thiết bị dùng chung. Dữ liệu học lưu cục bộ, không đồng bộ, không có dịch vụ khôi phục PIN. Bản sao sau khi đặt PIN chỉ xuất tiến độ và cài đặt của tài khoản hiện tại.
- Chốt tiến độ, sao và chìa khóa trước khi vẽ bản đồ và chạy voyage.finish. Hoạt cảnh tự đóng, có thể bỏ qua. Khi trò chơi hết thời gian, makeTimer gọi hàm kết thúc để chốt điểm và dừng đồng hồ. Ba trò phiêu lưu tự về sảnh sau 4,8 giây hiển thị điểm.
- Tính nhẩm nhanh và Đọc đề và tính dành chung một hàng cho phép tính và ba đáp án. Tách và gộp số xếp hai nhóm theo chiều ngang. Có kiểu gọn khi màn hình cao tối đa 460 px. Kiểm thử Chrome ngoại tuyến bằng các tệp docs/*38.test.cjs. Chạy trong thư mục dự án có Playwright và Chrome. Bài kiểm tra Gỡ tơ chạy đủ 120 giây.

## v39 — Đua xe tính nhanh, Siêu sao sút bóng, Tiệm kem cầu vồng

- Ba thẻ ở đầu Khu trò chơi, mỗi lượt một chìa khóa và 120 giây. js/math-games.js và css/math-games.css dùng lại minigame.register, makeTimer, showResult và giọng đọc có sẵn. Không phát sinh chi phí thu âm. Kỷ lục lưu riêng theo hồ sơ. Mỗi đáp án đúng tính một điểm trong lượt chơi.
- Sau mỗi bốn điểm, tăng độ khó đến mức 3. Đua xe bắt đầu bằng cộng qua 10, sau đó cộng đến 30. Xe đỏ chỉ tiến khi đúng. Bốn câu đúng đi hết một vòng. Xe thỏ bắt đầu sau đáp án đúng đầu tiên, đi hết vòng trong 30 giây theo đồng hồ của trò chơi. Sút bóng bắt đầu bằng phép trừ, tăng lên trừ qua chục. Cả hai trò luân phiên tìm số thiếu và tính hai bước ở mức 3. Kết quả cần chọn đều lớn hơn 10.
- Tiệm kem cho chọn hai hoặc ba viên trong năm viên khác nhau, có thể bỏ viên vừa chọn. Mọi tổ hợp có đủ số viên và đúng tổng đều hợp lệ. Sau khi chạm sai vẫn giữ đề để bé thử lại.
- Bộ nhớ đệm v39 bổ sung hai tệp giao diện và lưu trước lời chào cùng lời nhắc. docs/games39.test.cjs chơi ngoại tuyến 11 lượt đúng mỗi trò, thử sai, bấm lặp, tạm dừng, hoàn tác, đổi kích thước, nghe đề và tăng tốc đồng hồ kiểm tra hết giờ, trả về sảnh, điểm cao. Đã thử thêm tabs35, math38, phonics37, chapter25 và kiểm tra số học 100 vòng tạo đề. Chưa kiểm tra trực tiếp trên máy Android của Pi.

## v40 — Đường đua, Robot tìm kho báu và thao tác kéo

- js/rally.js dùng đường cong Bézier khép kín và độ dài đường để định vị bốn xe, góc xe theo tiếp tuyến. Nền Canvas vẽ lại khi đổi vòng hoặc kích thước. Ba xe đối thủ chạy sau khi bé trả lời đúng lần đầu. Qua bốn phép tính, đổi đường và cảnh. Sáu cảnh lần lượt là thung lũng, biển, tuyết, vườn anh đào, vũ trụ và rừng nhiệt đới. Từ vòng 7 đảo chiều bố cục theo trục dọc. Kết quả được nhập bằng cần số 10–30 hoặc viết hai chữ số với piInk. Nhấn Ga để kiểm tra.
- js/robot.js thay Sóc Sấm bằng Robot tìm kho báu. Bộ sinh thử các bản đồ và dùng tìm kiếm theo chiều rộng trên cặp vị trí, tập chìa khóa để tính giới hạn bước và gợi ý. Bé vẽ đường trên lưới hoặc chạm, kéo lệnh. Có hoàn tác, xóa, chạy thử và nghe hướng. Dùng makeTimer, ví và kỷ lục riêng beHocVui.treasureBest.v1. Chìa nhặt trong mê cung chỉ dùng để mở rương của màn đó.
- js/math-games.js hỗ trợ vuốt sút bóng, kéo kem lên ốc quế, giữ cách chạm cũ. Bộ nhớ đệm v40 thêm hai tệp JS, css/adventure.css, các đoạn giọng đọc chỉ hướng. Các bài thử docs/adventure40.test.cjs và games39 chạy trên Chrome tắt mạng, gồm thao tác vẽ, kéo, nhập số viết tay, chuyển tab, kiểm tra hết giờ và lưu điểm.

## v41 — Giọng cô hướng dẫn trò chơi khi ngoại tuyến

- `js/game-coach.js` phát các câu Aoede đã thu, đồng bộ vùng sáng theo mốc bắt đầu phát của Web Audio. Chạm nút có hình cô để nghe lại. Khi chuyển tab, thoát hoặc chơi ngay, bộ điều khiển dừng hướng dẫn và gỡ vùng sáng. Thuộc tính `guiding` tạm giữ thời gian mà vẫn nhận thao tác. Đua xe tạm dừng đối thủ khi nghe cách chơi.
- Robot dùng hướng đầu tiên của đường tìm được trên bản đồ hiện tại để minh họa thao tác kéo. Cô nhắc khi thiếu chìa khóa, cần đến rương, chạm vật cản hoặc hết bước. Nút loa vẫn gợi ý bước đầu và đọc lại các bước đã chọn. Các trò toán đọc đề sau hướng dẫn. Cô hướng dẫn cả chế độ viết số và đơn hàng ba viên kem.
- Service worker v41 yêu cầu 22 tệp `audio/voice/pi41_*.mp3`, ảnh cô và mã hướng dẫn trong gói ngoại tuyến. Thử bằng `node docs/coach41.test.cjs` và `node docs/adventure40.test.cjs` khi môi trường có Playwright và Chrome.
