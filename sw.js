const CACHE_NAME = 'behocvui-v40';

const CORE_ASSETS = [
  './icons/islands.png',
  './icons/boat.png',
  './icons/worlds.png',
  './js/voyage.js',
  './js/lesson-art.js',
  './js/subjects.js',
  './js/clock-game.js',
  './',
  './index.html',
  './icons/silk-guide.png',
  './js/illustrations.js',
  './icons/pi26/baby-chick.png',
  './icons/pi26/banana.png',
  './icons/pi26/basket.png',
  './icons/pi26/carrot.png',
  './icons/pi26/cat-face.png',
  './icons/pi26/chipmunk.png',
  './icons/pi26/crescent-moon.png',
  './icons/pi26/cupcake.png',
  './icons/pi26/ear-of-corn.png',
  './icons/pi26/egg.png',
  './icons/pi26/glass-of-milk.png',
  './icons/pi26/glowing-star.png',
  './icons/pi26/grapes.png',
  './icons/pi26/high-voltage.png',
  './icons/pi26/red-apple.png',
  './icons/pi26/ringed-planet.png',
  './icons/pi26/robot.png',
  './icons/pi26/rocket.png',
  './icons/pi26/shopping-cart.png',
  './icons/pi26/spider-web.png',
  './icons/pi26/spider.png',
  './icons/pi26/strawberry.png',
  './icons/pi26/sun.png',
  './icons/pi26/tangerine.png',
  './manifest.json',
  './css/style.css',
  './js/profiles.js',
  './js/accounts.js',
  './js/audio.js',
  './js/wallet.js',
  './js/parent.js',
  './js/app.js',
  './js/stickers.js',
  './js/phonics-data.js',
  './js/book.js',
  './js/strokes-data.js',
  './js/phonics.js',
  './js/lessons-data.js',
  './js/lessons.js',
  './js/minigame.js',
  './js/minigame-more.js',
  './js/minigame-extra.js',
  './js/math-games.js',
  './js/rally.js',
  './js/robot.js',
  './css/adventure.css',
  './css/math-games.css',
  './js/daily.js',
  './js/pi-ink.js',
  './js/pi-practice.js',
  './js/math-lab.js',
  './js/spell-lab.js',
  './js/blend-lab.js',
  './js/abc-lab.js',
  './audio/blend/index.json',
  './audio/blend/aoede.wav',
  './audio/phonemes/index.json',
  './audio/voice/index.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Cập nhật mã và cả hai danh mục âm thanh cùng phiên bản.
    await cache.addAll(CORE_ASSETS.map(path => new Request(path, { cache: 'no-cache' })));

    const art = [
      "abacus.png",
      "airplane.png",
      "ambulance.png",
      "artist-palette.png",
      "automobile.png",
      "avocado.png",
      "baby-bottle.png",
      "baby.png",
      "balance-scale.png",
      "balloon.png",
      "battery.png",
      "beach-with-umbrella.png",
      "bear.png",
      "bed.png",
      "bicycle.png",
      "billed-cap.png",
      "bird.png",
      "birthday-cake.png",
      "blowfish.png",
      "books.png",
      "bowl-with-spoon.png",
      "boy.png",
      "bread.png",
      "brick.png",
      "bucket.png",
      "bullseye.png",
      "bus.png",
      "butterfly.png",
      "camping.png",
      "candle.png",
      "candy.png",
      "chair.png",
      "cherries.png",
      "cherry-blossom.png",
      "chicken.png",
      "child.png",
      "clipboard.png",
      "cloud-with-rain.png",
      "cloud.png",
      "compass.png",
      "cooked-rice.png",
      "cow.png",
      "crab.png",
      "crayon.png",
      "cricket.png",
      "crocodile.png",
      "crown.png",
      "deciduous-tree.png",
      "dog-face.png",
      "dolphin.png",
      "droplet.png",
      "drum.png",
      "duck.png",
      "ear.png",
      "eggplant.png",
      "elephant.png",
      "envelope.png",
      "eyes.png",
      "fire-engine.png",
      "fire.png",
      "fish.png",
      "fishing-pole.png",
      "fox.png",
      "framed-picture.png",
      "frog.png",
      "front-facing-baby-chick.png",
      "game-die.png",
      "gear.png",
      "giraffe.png",
      "girl.png",
      "goat.png",
      "guitar.png",
      "helicopter.png",
      "herb.png",
      "honeybee.png",
      "horse-face.png",
      "house.png",
      "joker.png",
      "key.png",
      "kiwi-fruit.png",
      "lady-beetle.png",
      "leaf-fluttering-in-wind.png",
      "leafy-green.png",
      "ledger.png",
      "lemon.png",
      "light-bulb.png",
      "lion.png",
      "locked.png",
      "locomotive.png",
      "lollipop.png",
      "lotus.png",
      "magnifying-glass-tilted-left.png",
      "man.png",
      "mango.png",
      "martial-arts-uniform.png",
      "meat-on-bone.png",
      "memo.png",
      "monkey-face.png",
      "monkey.png",
      "motor-scooter.png",
      "mouse-face.png",
      "mushroom.png",
      "musical-note.png",
      "musical-notes.png",
      "national-park.png",
      "newspaper.png",
      "octopus.png",
      "old-man.png",
      "old-woman.png",
      "one-oclock.png",
      "open-book.png",
      "owl.png",
      "package.png",
      "palm-tree.png",
      "palms-up-together.png",
      "panda.png",
      "party-popper.png",
      "paw-prints.png",
      "pear.png",
      "pencil.png",
      "pig-face.png",
      "police-car.png",
      "puzzle-piece.png",
      "rabbit-face.png",
      "rainbow.png",
      "raised-hand.png",
      "ribbon.png",
      "rock.png",
      "rooster.png",
      "running-shoe.png",
      "scarf.png",
      "school.png",
      "scissors.png",
      "seedling.png",
      "shark.png",
      "shaved-ice.png",
      "sheaf-of-rice.png",
      "shopping-bags.png",
      "shortcake.png",
      "shrimp.png",
      "sleeping-face.png",
      "smiling-face-with-smiling-eyes.png",
      "snowflake.png",
      "soap.png",
      "soccer-ball.png",
      "soft-ice-cream.png",
      "sparkles.png",
      "speaking-head.png",
      "spiral-shell.png",
      "sponge.png",
      "sport-utility-vehicle.png",
      "sports-medal.png",
      "spouting-whale.png",
      "squid.png",
      "steaming-bowl.png",
      "straight-ruler.png",
      "sunflower.png",
      "sunrise.png",
      "t-shirt.png",
      "tanabata-tree.png",
      "teacup-without-handle.png",
      "teapot.png",
      "teddy-bear.png",
      "thinking-face.png",
      "ticket.png",
      "tiger-face.png",
      "tractor.png",
      "triangular-flag.png",
      "trophy.png",
      "tropical-fish.png",
      "trumpet.png",
      "tulip.png",
      "turtle.png",
      "umbrella-with-rain-drops.png",
      "umbrella.png",
      "unicorn.png",
      "video-game.png",
      "water-buffalo.png",
      "water-wave.png",
      "watermelon.png",
      "woman.png",
      "wood.png",
      "world-map.png",
      "wrapped-gift.png",
      "writing-hand.png"
    ];
    for(let i=0;i<art.length;i+=10){
      await Promise.allSettled(art.slice(i,i+10).map(file=>cache.add('./icons/pi26/'+file)));
    }

    // Đọc đúng danh mục đã lưu. Thử tải lại nếu mạng chập chờn.
    const phonemeIndex = await cache.match('./audio/phonemes/index.json');
    const phonemes = (await phonemeIndex.json()).map(id => './audio/phonemes/' + id + '.mp3');

    // Tải trước giọng cô cho các câu sinh ngẫu nhiên, kể cả số 0–100.
    const shared = new Set([
      'con ghép tiếng','đây là tiếng','có dấu gì','con chọn vần đúng để ghép thành tiếng',
      'chưa đúng rồi, con thử lại cùng cô nhé','bảng chữ cái! con chạm vào chữ để nghe cô đọc nhé',
      'cỗ máy ghép vần! con kéo chữ vào máy nhé',
      'con chạm vào','con chạm vào từng','để đếm cùng cô nhé',
      'không','một','hai','ba','bốn','năm','sáu','bảy','tám','chín','mười','thêm','bớt đi','còn lại mấy','có tất cả mấy',
      'chú vịt','con cá','quả bóng','con bọ rùa','bông hoa','chú gà con','con rùa','khu trò chơi',
      'khu trò chơi! con chọn một trò để chơi nhé','khu trò chơi! con học xong một bài để nhận chìa khóa nhé',
      'con chưa có chìa khóa. con học xong một bài để nhận chìa khóa nhé',
      'con được','ngôi sao','kỷ lục mới! con giỏi quá','mắt con cần nghỉ một chút. con học bài tiếp để nhận chìa khóa nhé',
      'con mua giúp mẹ','quả táo','quả cam','quả chuối','quả dâu','củ cà rốt','quả trứng','chiếc bánh',
      'chùm nho','hộp sữa','bắp ngô','con lấy thêm nhé','chưa đúng rồi, con thử lại nhé',
      'hoàn thành bài học rồi! cô tặng con ba ngôi sao và một chìa khóa','đúng rồi! cảm ơn con, con mua giỏi quá',
      "bằng",
      "bằng mấy",
      "chiếc xe",
      "chưa đúng rồi, con thử lại cùng cô nhé",
      "con giỏi quá",
      "có",
      "cô khen con, đúng rồi",
      "cộng",
      "củ cà rốt",
      "giỏi lắm, đúng rồi",
      "hoan hô con yêu",
      "hình tiếp theo là hình nào? con chọn nhé",
      "là số mấy",
      "quả trứng",
      "số",
      "số liền sau của số",
      "số liền trước của số",
      "trừ",
      "tuyệt vời lắm con ơi",
      "và",
      "đồ chơi",
      "giờ", "đồng hồ chỉ mấy giờ"
    ]);
    const voiceIndex = await cache.match('./audio/voice/index.json');
    // Từ minh họa và hướng dẫn trong Chữ cái, Ghép vần và Đánh vần.
    const required = new Set([
      'bên phải','bên trái','phía trên','phía dưới','con thử lại cùng cô nhé',
      'số mấy', 'bằng mấy', 'chưa đúng rồi, con tính lại cùng cô nhé',
      'con được', 'kỷ lục mới! con giỏi quá', 'đúng rồi',
      'chào con! con chọn bài học cùng cô nhé',
      'khu trò chơi', 'khu trò chơi! con chọn một trò để chơi nhé',
      'khu trò chơi! con học xong một bài để nhận chìa khóa nhé',
      'con chưa có chìa khóa. con học xong một bài để nhận chìa khóa nhé',
      // Tập đọc, gồm câu hỏi, câu truyện, lời phản hồi và từ minh họa.
      "ai dạy bé bơi", "ai trồng rau trong vườn", "ba con",
      "be be", "bà bế em bé", "bài bốn. đọc từ. con chạm vào chữ để nghe cô đánh vần nhé",
      "bài mười một. đọc hiểu. con nghe cô đọc truyện rồi trả lời câu hỏi nhé", "bài năm. đọc câu. con đọc cùng cô nhé", "bánh kem",
      "bé cầm ô đi học", "bé giúp mẹ xách giỏ", "bé rất yêu mèo con",
      "bé rửa tay", "bé thổi nến", "bé tô màu",
      "bé tưới nước cho rau", "bé xây lâu đài cát", "bé đi ngủ",
      "bé đi nhà trẻ", "bé đi xe đạp", "bé đá bóng",
      "bé đọc sách", "bò ơ bò", "bạn thỏ",
      "bắt chuột", "bố dạy bé bơi", "bố mua bánh kem",
      "bố mua gì cho bé", "bố đọc báo", "cam và cá",
      "chim hót líu lo", "chuối chín vàng", "chuối và trứng",
      "chùm nho ngọt lịm", "chú gà gáy vang", "chú voi to quá",
      "chưa đúng rồi, con chạm vào chữ để nghe cô đánh vần nhé", "chưa đúng rồi, con đọc lại câu và chọn hình nhé", "con bò ăn cỏ",
      "con cua", "con cá bơi", "con khỉ ăn chuối",
      "con mèo", "con mèo trèo cây", "con ong",
      "con thỏ ăn cà rốt", "con voi", "con đọc lần lượt từ bên trái sang nhé",
      "con đọc từ này rồi chọn hình đúng nhé", "cua bò ngang", "cà rốt",
      "cá bơi tung tăng", "cái kéo cắt giấy", "cái mũ che nắng",
      "cái nơ xinh quá", "cái ô che mưa", "câu này nói về hình nào? con chọn nhé",
      "cây dừa", "cây dừa cao vút", "cầu vồng",
      "cầu vồng bảy màu", "dưa hấu", "dưa hấu đỏ mọng",
      "giờ con chạm từng chữ từ trái sang phải nhé", "gà con kêu chiếp chiếp", "gà mẹ có mấy gà con",
      "gà mẹ có năm gà con", "gà mẹ dẫn con đi kiếm mồi", "gâu gâu",
      "gấu bông", "gấu thích ăn mật ong", "hai con",
      "hoa thơm quá", "hè này cả nhà đi biển", "hí hí",
      "hôm nay là sinh nhật bé", "hổ kêu gừ gừ", "khỉ leo cây giỏi quá",
      "lá cờ bay phấp phới", "meo meo", "máy bay bay cao",
      "mèo con", "mèo con thích bắt chuột", "mèo con thích làm gì",
      "mẹ mua cam và cá", "mẹ mua gì", "mẹ mua quả cam",
      "mẹ nấu cơm", "mẹ đi chợ", "ngôi nhà của bé",
      "ngôi sao lấp lánh", "nhà bé có mèo con", "năm con",
      "ong bay vo ve", "quả cam vàng ươm", "quả lê mát quá",
      "quả nho", "quả táo đỏ, ngon quá", "rau lớn nhanh quá",
      "rùa bò chầm chậm", "thỏ con có đôi tai dài", "thỏ nhảy rất nhanh",
      "thỏ nhảy tung tăng", "thỏ thích ăn cà rốt", "thỏ thích ăn gì",
      "trời mưa to", "trời mưa, bé cầm gì đi học", "tàu hỏa",
      "tàu hỏa xình xịch", "táo và cà rốt", "xe đạp",
      "ò ó o", "ô tô", "ô tô chạy bon bon",
      "ông trồng rau trong vườn", "ông tưới cây", "ăn chuối",
      "đá bóng", "đôi giày của bé", "ếch kêu ộp ộp",
      "ủn ỉn, ủn ỉn",
      'có dấu gì', 'chưa đúng rồi, con thử lại cùng cô nhé',
      "ba của bé", "bà của bé", "bài ba. ghép vần và dấu thanh. con nghe kỹ cùng cô nhé",
      "bài chín. vần. con nghe cô đọc vần và tìm cùng cô nhé", "bài hai. phụ âm. con nghe âm và tìm chữ, tìm hình cùng cô nhé", "bài mười. tập viết. con dùng ngón tay tô theo chữ mẫu nhé",
      "bài một. nguyên âm. con nghe cô đọc và tìm đúng chữ nhé", "bài sáu. phụ âm ghép. con nghe cô đọc và tìm đúng phụ âm ghép nhé", "bát mì",
      "bát phở", "bãi cỏ xanh", "bé học võ",
      "bảng chữ cái! con chạm vào chữ để nghe cô đọc nhé", "bảng ghép vần! con chạm vào từng ô để nghe cô đánh vần nhé", "bắp ngô",
      "bố của bé", "chiếc lá", "chiếc xe",
      "chùm nho", "chưa đúng dấu rồi! con nghe lại nhé", "chữ k (ca) chỉ đi với e, ê, i thôi. bé thử chữ c nhé",
      "con bò", "con chó", "con chạm vào một chữ cái cùng cô nhé",
      "con chọn bài muốn chơi nhé", "con chọn vần đúng để ghép thành tiếng", "con cá",
      "con cú mèo", "con dê", "con dế",
      "con ghép tiếng", "con ghép tiếng trước, rồi mới chọn dấu nhé", "con giỏi quá",
      "con gà", "con gấu", "con heo",
      "con hổ", "con khỉ", "con kéo phụ âm và nguyên âm vào cỗ máy nhé",
      "con nghé", "con ngựa", "con rùa",
      "con số", "con thỏ", "con thử lại cùng cô nhé",
      "con tìm chữ", "con tìm hình có âm", "con tìm tiếng",
      "con tìm vần", "con tô theo chữ", "con tô theo nét mẫu nhé",
      "con tôm", "con xem cô viết chữ", "cái dù",
      "cái ghế", "cái hồ nước", "cái kéo",
      "cái mũ", "cái nơ", "cái rổ",
      "cái tô", "cái xô", "cái ô",
      "cây tre", "cô khen con, đúng rồi", "cú mèo",
      "cốc chè", "cỗ máy ghép vần! con kéo chữ vào máy nhé", "em bé",
      "em bé bú sữa", "ghép tiếng mới cùng cô nào", "giỏi lắm, đúng rồi",
      "gờ kép gh chỉ đi với e, ê, i thôi. bé thử chữ g nhé", "hoan hô con yêu", "hoan hô! con ghép đúng tiếng",
      "hình nào có vần", "hình nào có âm đầu là", "hòn đá",
      "hộp quà", "khay nguyên âm", "khay vần",
      "khúc gỗ", "lá cờ", "lá thư",
      "màu đỏ", "máy bay", "mẹ của bé",
      "nguyên âm", "ngôi nhà", "ngôi sao",
      "ngờ kép ngh chỉ đi với e, ê, i thôi. bé thử chữ ng nhé", "phụ âm", "phụ âm ghép",
      "quyển vở", "quả bơ", "quả cam",
      "quả cà", "quả lê", "sư tử",
      "thử thách! con ghép tiếng", "trước e, ê, i bé dùng gờ kép gh nhé", "trước e, ê, i bé dùng ngờ kép ngh nhé",
      "trước e, ê, i mình không viết chữ c. bé thử chữ k (ca) nhé", "tuyệt vời lắm con ơi", "tách trà",
      "tấm vé", "đây là", "đây là chữ",
      "đây là hình gì? con chọn chữ đúng nhé", "đây là tiếng", "đây là vần",
      "đôi giày", "đúng rồi! giờ con chọn dấu thanh để thành tiếng",
      "con giỏi quá",
      "hoàn thành bài học rồi! cô tặng con một ngôi sao và một chìa khóa",
      "hoàn thành bài học rồi! cô tặng con hai ngôi sao và một chìa khóa",
      "hoàn thành bài học rồi! cô tặng con ba ngôi sao và một chìa khóa"
    ]);
    const files = Object.entries(await voiceIndex.json());
    const voicePath = id => './audio/voice/' + id + '.mp3';
    const isRequired = ([text,id]) => !text.includes(' ') || id.startsWith('pi36_') || id.startsWith('pi37_') || id.startsWith('pi38_') || required.has(text);
    const speech = phonemes.concat(files.filter(isRequired).map(([,id]) => voicePath(id)));
    // Không thay bản cũ khi gói phát âm còn thiếu. Mỗi lần thử lại chỉ tải các tệp lỗi.
    for (let i=0; i<speech.length; i+=12) {
      await Promise.all(speech.slice(i,i+12).map(async path => {
        try { await cache.add(path.includes('/phonemes/') ? new Request(path, { cache: 'no-cache' }) : path); }
        catch (_) { await cache.add(new Request(path, { cache: 'reload' })); }
      }));
    }
    const voices = files.filter(entry => !isRequired(entry))
      .filter(([text,id]) => id.startsWith('pi24_') || id.startsWith('pi26_') || shared.has(text))
      .map(([,id]) => voicePath(id));
    for (let i=0; i<voices.length; i+=12) {
      await Promise.allSettled(voices.slice(i,i+12).map(path=>cache.add(path)));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys();
    await Promise.all(
      cacheNames
        .filter((name) => name !== CACHE_NAME)
        .map((name) => caches.delete(name))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Same-origin: Network-First (auto-update when online, offline cache fallback)
  if (url.origin === self.location.origin) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      // Lời cô ghép từ nhiều đoạn ngắn. Tránh chờ mạng giữa các đoạn.
      if (url.pathname.includes('/icons/pi26/') || (url.pathname.includes('/audio/') && /\.(mp3|wav)$/.test(url.pathname))) {
        const voice = await cache.match(req);
        if (voice) return voice;
      }
      try {
        const freshRes = await fetch(new Request(req.url, { cache: 'no-cache' }));
        if (freshRes && freshRes.ok) {
          await cache.put(req, freshRes.clone());
          return freshRes;
        }
        if (freshRes && freshRes.status < 500) {
          return freshRes;
        }
      } catch (_) {
        // Offline or network error -> fall back to cache below
      }

      const cached = await caches.match(req, { ignoreSearch: true });
      if (cached) return cached;

      if (req.mode === 'navigate') {
        const fallbackIndex = await caches.match('./index.html');
        if (fallbackIndex) return fallbackIndex;
      }

      return new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
    })());
    return;
  }

  // Google Fonts: Network-first with cache fallback
  if (url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const freshRes = await fetch(req);
        if (freshRes && freshRes.ok) {
          await cache.put(req, freshRes.clone());
        }
        return freshRes;
      } catch (_) {
        const cached = await caches.match(req);
        if (cached) return cached;
        return new Response('', { status: 504, statusText: 'Gateway Timeout' });
      }
    })());
  }
});
