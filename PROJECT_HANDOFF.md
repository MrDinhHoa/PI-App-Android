# PROJECT HANDOFF - BÀN GIAO DỰ ÁN

* **Dự án:** PI App Android - Bé Học Vui (Ứng dụng giáo dục tương tác cho bé 5 tuổi trên tablet 10.9")
* **Thời gian cập nhật:** 22/11/2026 (Chiều - Hoàn tất Audio 100%)
* **Trạng thái dự án:** 21 bài học (11 Tiếng Việt + 10 Toán), 7 mini-game, khu Phụ huynh, Sổ sticker, Ôn tập ngắt quãng, Tập tô nét. **ĐẶC BIỆT: Đã hoàn tất 100% toàn bộ hệ thống âm thanh với 819 file giọng đọc chuẩn Studio cô giáo mầm non (Google Gemini 3.8 Flash TTS `Aoede`), phủ sóng 100% bài học, trò chơi, âm vị, sticker và lời nhắc.** Service Worker `behocvui-v14`. Đã kiểm thử Chrome headless và Node.js VM.

---

## 1. Tóm Tắt Trạng Thái Kỹ Thuật
* **Nền tảng:** Web / PWA (Progressive Web App) tối ưu cho Tablet Android 10.9 inch (tỉ lệ 16:10).
* **Môi trường phát triển:** Antigravity IDE / VS Code trên Windows (người dùng không có quyền Admin).
* **Hệ thống giọng đọc (100% Offline Studio Voice):** 
  * `audio/voice/`: 751 file MP3 (64kbps, chuẩn hóa âm lượng, cắt khoảng lặng) cho tất cả bài học, câu đố, lời khen, hướng dẫn minigame, sổ sticker và thông báo phụ huynh.
  * `audio/phonemes/`: 68 file MP3 chuẩn cho bảng âm vị (29 chữ cái, 11 phụ âm ghép, 6 thanh điệu, các vần ghép).
  * Giọng đọc: Gemini 3.8 Flash TTS model `Aoede` (phong cách cô giáo mầm non ấm áp, tươi vui, khích lệ trẻ 5 tuổi).
* **Trạng thái chạy thử:** Hoạt động tốt qua script `start-server.bat` (Python nội bộ `py.exe`), kiểm thử trực quan qua `simulator.html`.
* **Khả năng đóng gói APK:** Sẵn sàng qua GitHub Actions Bubblewrap (`.github/workflows/build-apk.yml`).

---

## 2. Nhật Ký Bàn Giao Theo Phiên

### Phiên ngày 22/11/2026 (Chiều - Agent: Antigravity - Hoàn tất toàn bộ Audio Studio)
* **Bối cảnh:** Người dùng yêu cầu bổ sung bài học nâng cao và tạo lại toàn bộ giọng đọc trong app theo giọng cô giáo mầm non mẫu (`audio/test_gemini` model `Aoede`).
* **Đã làm:**
  1. **Nâng cấp bài học nâng cao & UI:** Đã tích hợp các bài TV6-8, Toán 6-8 (tách gộp, cộng trừ 10, quy luật logic, chính tả c/k-g/gh-ng/ngh, ghép từ).
  2. **Tự động hóa sinh giọng đọc đa API Key (`gen_voice_gemini.py`):**
     * Cơ chế luân chuyển xoay vòng thông minh qua danh sách API Key trong `.env` khi chạm hạn mức ngày (100 req/key/ngày của Tier 1).
     * Tự động cắt khoảng lặng đầu/đuôi (silence trim) và encode MP3 64kbps chuẩn cho di động bằng `lameenc`.
     * Tự động đồng bộ file sang `audio/voice/` và `audio/phonemes/`.
     * Cơ chế tự động ngủ và đánh thức: Chờ reset hạn mức lúc 15:02 hàng ngày HOẶC tự động thức dậy ngay lập tức khi phát hiện API key mới trong `.env` (quét mỗi 5s).
  3. **Rà soát & Hoàn tất 100% Audio trong toàn bộ App:**
     * Mở rộng `audio/voice/index.json` từ 536 lên 751 mục (thêm toàn bộ lời thoại 7 minigame, 43 tên sticker, lời nhắc bảo vệ mắt/giờ học, âm thanh Cỗ máy & Bảng ghép vần).
     * Hoàn tất tạo thành công và đồng bộ **819/819 file âm thanh** (751 voice + 68 phonemes).
     * **Xác thực:** 100% file đều tồn tại trên ổ đĩa, 0 lỗi thiếu file, không còn phụ thuộc vào Web Speech API của thiết bị!
* **Kiểm thử:** Node.js syntax & VM execution validation pass 100%; verify toàn bộ 819 audio clips trên đĩa.

### Phiên ngày 22/11/2026 (Sáng - Agent: Claude Code)
* **Bối cảnh:** Thêm các tính năng sư phạm nâng cao cho app.
* **Đã làm:**
  1. **Ôn tập ngắt quãng** (`lessons.js`): chỉ ôn mục bé từng sai, lịch 1 → 3 → 7 → 14 ngày.
  2. **🌟 Hôm nay học gì** (`js/daily.js`): Bài mới → Ôn tập 5 câu → Chơi game.
  3. **Tập tô đúng thứ tự nét** (`js/strokes-data.js` + `createTracer()` viết lại).
  4. **Sổ sticker + phần thưởng của bố mẹ** (`js/stickers.js`).
  5. **Cách đọc theo sách** (`js/book.js`): k, q, gh, ngh, gi, y chọn trong Cài đặt.
  6. **Nhiều hồ sơ bé + sao lưu / khôi phục JSON** (`js/profiles.js`).
  7. Báo cáo phụ huynh thêm thẻ Buổi học & Ôn tập, Sao & phần thưởng. Service Worker lên `behocvui-v14`.
* **Kiểm thử:** Chrome headless qua trang `_test.html` tạm (đã xóa): 24 kịch bản (ôn tập + hôm nay học gì) và 44 kịch bản (tô 29 chữ đúng thứ tự, sai thứ tự / ngược chiều, sticker, mục tiêu, cách đọc, đổi hồ sơ, mất dữ liệu → khôi phục) đều đạt, không lỗi JS; ảnh chụp 1024×640 vừa khung. Chưa thử trên tablet thật.
* **Lưu ý git:** trong lúc làm có agent khác tạo audio (`audio/voice/*`, `audio/voice_gemini/`, `gen_voice_gemini.py`, `update_voice_index.py`) và đã `git add` lẫn cả code của phiên này; `js/abc-lab.js` có bản staged cũ hơn bản đang sửa. Cần xem lại trước khi commit. Chưa commit.

### Phiên ngày 20/11/2026 (Agent: Antigravity)
* **Bối cảnh:** Người dùng yêu cầu bổ sung các bài học Tiếng Việt và Toán nâng cao cho giai đoạn tiền tiểu học chuẩn bị vào lớp 1.
* **Đã làm:**
  1. **Bổ sung 3 bài Tiếng Việt nâng cao:**
     * `tv6` (Phụ âm ghép): Luyện nghe và nhận biết 11 phụ âm ghép phức tạp (`ch, gh, gi, kh, ng, ngh, nh, ph, qu, th, tr`) và tìm hình ảnh/từ ngữ tương ứng.
     * `tv7` (Quy tắc chính tả vàng): Ôn luyện quy tắc cốt lõi trước lớp 1: `k, gh, ngh` chỉ đi với `e, ê, i`; còn `c, g, ng` đi với các nguyên âm khác. Tương tác điền khuyết âm đầu kèm giọng nhắc bài sư phạm ấm áp.
     * `tv8` (Ghép từ có nghĩa): Nhìn hình minh họa và chọn tiếng còn thiếu để tạo từ ghép hoàn chỉnh (`con mèo`, `hoa sen`, `máy bay`, `quả táo`...).
  2. **Bổ sung 3 bài Toán nâng cao:**
     * `toan6` (Tách - Gộp số): Nền tảng tư duy phép tính; gộp 2 nhóm đồ vật thành tổng hoặc tách nhóm theo tình huống trực quan (ví dụ: có 5 chú vịt, 2 chú bơi đi, còn mấy chú?).
     * `toan7` (Phép cộng & trừ trong phạm vi 10): Phép tính cộng/trừ trực quan, hiển thị công thức lớn và các icon hình ảnh để bé vừa nhìn số vừa đếm kiểm tra.
     * `toan8` (Hình học & Quy luật tư duy): Nhận biết 5 hình khối cơ bản (hình tròn, vuông, tam giác, chữ nhật, ngôi sao) và giải các chuỗi quy luật logic mầm non (ABAB / AAB).
  3. **Tối ưu UI bản đồ bài học:**
     * Thanh lộ trình bài học hỗ trợ cuộn ngang mượt mà (`overflow-x: auto`), hiển thị đẹp mắt toàn bộ 8 bài học mỗi phân hệ mà không bị co méo.
     * Bổ sung styling cho các dạng bài mới: ô khuyết chính tả, ô ghép từ, thẻ phép tính trực quan, khung tách gộp số, thẻ hình học và ô chuỗi quy luật.
  4. **Nâng cấp Service Worker:** Cập nhật cache lên `behocvui-v3` để lập tức kích hoạt các bài học mới.
* **Kiểm thử:** Node.js syntax & execution validation pass 100% cho toàn bộ 16 bài học; các bài tập tạo đúng dữ liệu và renderer tương ứng.

### Phiên ngày 19/11/2026 (Agent: Claude Code)
* **Bối cảnh:** Người dùng đưa bản thiết kế `tientieuhoc.md` ("Vương Quốc Chữ & Số") và yêu cầu làm lần lượt 3 giai đoạn MVP.
* **Đã làm:**
  1. **Giai đoạn 1 – Âm vị & ghép vần:** tab 🅰️ Chữ Cái (3 nhóm màu, phát âm theo cách đánh vần mới, từ minh họa) và tab ⚙️ Ghép Vần (kéo thả, đọc chậm "Bờ… a… ba", 6 thanh, luật c/k-g/gh-ng/ngh). `audio.js` thêm `speakSequence()` và cơ chế dùng file thu âm `audio/phonemes/` nếu có.
  2. **Giai đoạn 2 – 10 bài học mẫu:** tab 📚 Bài Học (tab mặc định) gồm bản đồ bài, 5 bài Tiếng Việt (nguyên âm → đọc câu karaoke) và 5 bài Toán (đếm 1–10, nhận biết số, so sánh, dấu > < = với cá sấu SVG), chấm 1–3 sao, lưu tiến độ.
  3. **Giai đoạn 3 – Gamification:** ví ⭐/🔑 lưu localStorage, học xong bài +1 🔑; tab 🎮 Trò Chơi với game Bắn Bóng Chữ & Số (tốn 1 🔑, 2 phút/lượt, tạm dừng khi rời tab, lưu kỷ lục).
  4. Sửa lỗi layout có sẵn: `body` chỉ có `min-height` nên các tab bị dồn lên nửa trên màn hình.
  5. Theo yêu cầu người dùng, bỏ 4 tab tự do cũ: Động Vật, Đếm Số, Màu Sắc, Nối Hình (xóa HTML, JS, CSS). Header còn 6 tab: Bài Học, Trò Chơi, Chữ Cái, Ghép Vần, Đánh Vần, Làm Toán.

### Phiên ngày 18/11/2026 (Agent: Antigravity)
* **Bối cảnh & Thách thức:** Khởi tạo dự án Bé Học Vui (PWA), tích hợp khung giả lập Tablet 10.9", hoàn thiện 6 module ban đầu kèm hệ thống âm thanh Web Audio và lồng tiếng tiếng Việt.

---

## 3. Việc Cần Làm Tiếp Theo Cho Phiên Tới
1. **Gộp & commit:** xem lại các file đã staged và các file audio mới sinh, tạo commit hoàn thiện hệ thống giọng đọc Aoede Studio và các bài học nâng cao.
2. **Kiểm thử trên Tablet thật:** tô chữ theo nét bằng ngón tay, kéo thả, Sổ sticker, kiểm tra độ mượt mà của âm thanh trên loa máy tính bảng thật (TWA).
3. **Đối chiếu cách đọc theo sách** của bé và chỉnh mặc định nếu cần; cân nhắc Tập tô kiểu chữ viết thường lớp 1.
4. (Toàn bộ 819 file giọng đọc Gemini Aoede Studio đã hoàn thành 100% không còn câu nào thiếu.)


### 25/12/2026 — Rà soát âm thanh P1
- Đã sửa 35/69 bản ghi bằng cách dùng lại, cắt hoặc ghép MP3 hiện có, gồm 14 số. Đồng bộ voice và voice_gemini, cache behocvui-v19. Chưa chạy thử ứng dụng.
- Còn 34 mục trong docs/P1-cho-Aoede.csv cần tạo mới và nghe lại. Chưa có khóa Gemini trên máy này. Giữ nguyên các bản đã sửa khi chạy công cụ tạo giọng.

Cập nhật P1 tiếp theo: đã áp dụng thêm 32 MP3, tổng 67/69, cache behocvui-v20. Hai tiếng ghễ và rồ chưa đạt, giữ bản cũ để sửa tiếp. Tệp CSV ghi lý do ban đầu. Không đưa khóa Gemini vào ứng dụng.

### Đồng bộ giọng Aoede theo mẫu đã duyệt · v21
Đã thay 486 MP3 (482 bản tạo theo nhóm, 2 câu duyệt, 2 bản cũ 521 và 709), giữ 5 mẫu 305, 48, 67, 62, 195. ID 883 lấy ngữ điệu mẫu cũ, dùng bản mới đọc rõ mua. Hướng dẫn rõ lời, động viên nhẹ, khen có nhấn giọng. Đã kiểm tra giải mã, đối chiếu thư mục Gemini và kiểm tra cú pháp sw.js, chưa chạy app. Google báo hết hạn mức ngày sau nhóm 91. Danh sách cục bộ ../Pi-dong-bo/can-tiep-tuc.csv gồm 310 mục chưa tạo và 101 mục giữ bản trước. Giữ riêng 68 âm vị. Không chạy lại toàn bộ hay thay tự động sau khi tạo. Ghi nhận ngân sách dự phòng 8.673/20.000 đồng theo ../Pi-dong-bo/usage.json, chưa xác minh hóa đơn.

### Aoede v22 · 28/12/2026
Đã tạo đủ các nhóm, thay thêm 401 file, tổng 887 bản khác bản sao lưu trước v21, giữ 5 mẫu và 78 bản cần đối chiếu. Danh sách nằm tại docs/aoede-v22-review.csv. Giọng hướng dẫn rõ ràng, lời khen và cổ vũ có ngữ điệu. Kiểm tra giải mã MP3, hai thư mục và cache v22, chưa thử app. Không tạo lại toàn bộ. Chi phí dự phòng 16.291/20.000 đồng, chưa xác nhận hóa đơn.

## Viết & khám phá · SW v23

Trong Làm toán, chọn Viết & khám phá. Có 40 dạng bài theo 6 nhóm, chuyển cấp bằng nút Cấp hoặc tự tăng sau 5 lần đúng liên tiếp ngay lần đầu. Khi giải xong sau ít nhất 2 lần sai, cấp giảm một. Phạm vi số và độ khó thay đổi tùy bài. Chạm Kiểm tra rồi xác nhận số. Lỗi đọc không trừ sao. Báo cáo phụ huynh hiển thị các cặp đáp án sai đã xác nhận.

Đã thử trên Chrome 1180 × 760 với hồ sơ tạm, mở 40 bài, vẽ một và hai chữ số, cộng sao, kéo kẹo và đổi sang chọn đáp án. Cần thử thêm nét viết thật trên tablet và giọng tiếng Việt của thiết bị. Chưa phát hành.

## Giọng cô giáo · v24
40 dạng Viết & khám phá dùng giọng Aoede như các bài cũ. Thêm 119 MP3 gồm số 41–100 và 59 cụm lời, dùng lại 63 bản có sẵn. SW tải trước 182 tệp theo đợt. Đã kiểm tra Chrome ngoại tuyến 240 lượt bài, nghe lại, giải mã 182 tệp và phát hướng dẫn tập tô. Nghe mẫu một số câu ghép, chưa thử trên tablet. Ước tính thêm 1.505 đồng theo cách tính cũ, tổng dự phòng 17.796/20.000 đồng, chưa đối soát hóa đơn.

## v25 · Chương toán, siêu thị, ba trò chơi
Viết & khám phá có 41 dạng gồm mua hàng và tính tiền thừa tách riêng. Chạm nút Chương để chọn một trong sáu chương. Mỗi chương 5 bài, nhận 3 sao khi xong và 1 chìa nếu cài đặt phụ huynh cho phép. Giỏ hàng dùng chung ở hai khu, kéo hoặc chạm để mua, chạm để trả, không đọc số đang có. Nhện Tím, Sóc Sấm, Mèo Máy ở sảnh Trò chơi. Chrome ngoại tuyến đã mở và nghe lại 1.230 lượt, thử hoàn thành một chương, kéo hàng và thắng vòng đầu ba trò. Chưa thử tablet thật.

## v26 · Âm thanh và hình ba trò mới cùng siêu thị
Thêm 28 MP3 Aoede, gồm lời cô hướng dẫn, gợi ý và phản hồi. Siêu thị chỉ đọc yêu cầu và phản hồi, không đếm giỏ. Ba trò có nút nghe lại. Chrome ngoại tuyến chạy thử trò chơi, kiểm tra 59 clip và 24 PNG. Nghe bộ MP3 mới. Tổng dự toán cộng dồn theo công thức cũ 18.210 đồng, chưa đối soát hóa đơn. Ảnh 3D Microsoft Fluent Emoji, MIT, https://github.com/microsoft/fluentui-emoji. Giữ icons/pi26/LICENSE.txt khi phân phối.

## v27 · Hình 3D cho bài học và trò chơi cũ
Thêm 185 ảnh Microsoft Fluent Emoji 3D (MIT), nâng bộ ảnh lên 209 PNG, khoảng 7,1 MB. Giữ nhãn gốc khi chưa tải được ảnh. Giữ nguyên hình học, chữ số, vùng tô tương tác và nét viết. Chrome 1180 × 760 ngoại tuyến mở đầu 21 bài học, các tab, sáu trò cũ và kiểm tra 209 PNG cùng các thử nghiệm v25. Chưa thử trên tablet thật.
## v28 · Nhện Tím — Các số vây quanh gà con. Chọn đúng để gỡ từng phần tơ, gà con bay đi khi hoàn thành. Đã thử Chrome ngoại tuyến, chọn sai, đúng và kết thúc hoạt ảnh.

## v29 · Mở tự do loại bài, mở chương tuần tự
20 loại bài, 6 chương × 5 câu. Bài đã xong từ phiên bản cũ tính là hoàn thành chương đầu. Loại hai bài đếm 1–10 và Đếm hình. Khối số có thể vào từ cả hai tab. Gỡ Tơ Cứu Gà dùng ảnh Người Nhện do người dùng cung cấp và chọn phát hành. Đã thử Chrome ngoại tuyến, chưa thử trên tablet.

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

## v38 — Chuẩn bị bản dùng thử cho Pi

- Chọn Đăng nhập rồi chọn hồ sơ đang dùng và đặt PIN để tiếp tục tiến độ cũ. Thêm tài khoản tạo một hồ sơ trống. Đã kiểm tra ngoại tuyến việc đổi bé, PIN sai, khôi phục hai hồ sơ v37 khi đặt PIN, hai thẻ đăng nhập khác nhau và sao lưu riêng.
- Bổ sung 38 tệp âm thanh cho phần đọc. Kiểm tra tải từ bộ nhớ đệm và giải mã 319 nguồn trong bài thử, gồm 36 cụm từ, 20 câu, 8 truyện và lời khen. Giữ một bản đọc xuyên suốt khi tô sáng từng tiếng. Chi phí tạo giọng mới ước tính khoảng 167 đồng, sát tổng hạn mức 20.000 đồng của dự án.
- Kiểm tra tự về bản đồ sau năm câu cho cả hai hệ bài tập, cộng thưởng một lần, bấm bỏ qua, màn cuối và học lại. Đã chơi thử Gỡ tơ đủ 2 phút, về sảnh và vào lượt mới. Sửa tràn đáp án ở câu 10 ngôi sao trừ 2 ngôi sao và các dạng có nhiều hình. Kiểm tra tám phép tính ở sáu kích cỡ ngang từ 740 × 360 đến 1180 × 760.
- Các bài thử account38, math38, reading38, game38, chapter25, chapters29, clock34, tabs35, audio30, speech35, phonics37 và voice24 đã đạt trên Chrome. Chưa thử trên máy Android thật. Cần mở app có mạng để tải phiên bản và âm thanh mới trước khi dùng ngoại tuyến.

## v39 — Đua xe tính nhanh, Siêu sao sút bóng, Tiệm kem cầu vồng

- Ba thẻ ở đầu Khu trò chơi, mỗi lượt một chìa khóa và 120 giây. js/math-games.js và css/math-games.css dùng lại minigame.register, makeTimer, showResult và giọng đọc có sẵn. Không phát sinh chi phí thu âm. Kỷ lục lưu riêng theo hồ sơ. Mỗi đáp án đúng tính một điểm trong lượt chơi.
- Sau mỗi bốn điểm, tăng độ khó đến mức 3. Đua xe bắt đầu bằng cộng qua 10, sau đó cộng đến 30. Xe đỏ chỉ tiến khi đúng. Bốn câu đúng đi hết một vòng. Xe thỏ bắt đầu sau đáp án đúng đầu tiên, đi hết vòng trong 30 giây theo đồng hồ của trò chơi. Sút bóng bắt đầu bằng phép trừ, tăng lên trừ qua chục. Cả hai trò luân phiên tìm số thiếu và tính hai bước ở mức 3. Kết quả cần chọn đều lớn hơn 10.
- Tiệm kem cho chọn hai hoặc ba viên trong năm viên khác nhau, có thể bỏ viên vừa chọn. Mọi tổ hợp có đủ số viên và đúng tổng đều hợp lệ. Sau khi chạm sai vẫn giữ đề để bé thử lại.
- Bộ nhớ đệm v39 bổ sung hai tệp giao diện và lưu trước lời chào cùng lời nhắc. docs/games39.test.cjs chơi ngoại tuyến 11 lượt đúng mỗi trò, thử sai, bấm lặp, tạm dừng, hoàn tác, đổi kích thước, nghe đề và tăng tốc đồng hồ kiểm tra hết giờ, trả về sảnh, điểm cao. Đã thử thêm tabs35, math38, phonics37, chapter25 và kiểm tra số học 100 vòng tạo đề. Chưa kiểm tra trực tiếp trên máy Android của Pi.

## v40 — Sân chơi tương tác

- Thay Sóc Sấm bằng Robot tìm kho báu. Đặt Robot cạnh Đua xe ở đầu danh sách. Giữ kỷ lục cũ trên máy, trò mới có kỷ lục riêng. Nút loa gợi ý bước đầu nếu chưa vẽ, đọc chuỗi hướng nếu đã có đường đi.
- Đua xe có ba đối thủ, sáu khung cảnh và sáu đường vòng. Thay ba lựa chọn bằng cần số, nút Ga và tùy chọn viết tay. Sút bóng nhận thao tác vuốt và Tiệm kem nhận kéo thả.
- Đã thử ngoại tuyến trên Chrome qua năm màn Robot, hai chìa khóa, ba vòng đua đầu, mất và lấy lại tiêu điểm, viết hai chữ số, kéo cần, kéo kem, sút bóng, kết thúc và lưu kỷ lục. Xem thử cả sáu cảnh đua. Các bài kiểm tra tabs35, chapter25, phonics37 cũng đạt. Chưa thử trên thiết bị Android thật của Pi. Dùng giọng có sẵn và hiệu ứng của app, không phát sinh chi phí tạo giọng.

## v41 — Cô chỉ cách chơi

- Bổ sung lời hướng dẫn tự động, nút Cách chơi và chỉ dẫn trực quan cho Robot tìm kho báu, Đua xe tính nhanh, Siêu sao sút bóng và Tiệm kem cầu vồng. Giữ nguyên âm thanh bài học cũ. Mở app có mạng để cập nhật gói ngoại tuyến trước lần chơi đầu tiên.
- Đã thử trên Chrome khi tắt mạng và tắt giọng đọc hệ thống, kiểm tra tải và giải mã 22 bản thu, nghe lại, thời gian chơi, thao tác sớm, chuyển tab và hoàn thành năm màn Robot. Đã thử các trò toán, chương học, phát âm và điều hướng. Chưa thử trực tiếp trên máy Android của bé.
