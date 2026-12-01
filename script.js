(() => {
  'use strict';

  /* ========================================================================
     1. Ambient Floating Hearts & Sparkles + Click Heart Micro-Animation
     ======================================================================== */
  const floatingDecor = document.getElementById('floatingDecor');
  const FLOAT_SYMBOLS = ['♥', '♡', '✦', '❀'];

  if (floatingDecor) {
    for (let i = 0; i < 16; i++) {
      const el = document.createElement('span');
      el.className = 'float-item';
      el.textContent = FLOAT_SYMBOLS[i % FLOAT_SYMBOLS.length];
      el.style.left = `${Math.random() * 96 + 2}%`;
      el.style.fontSize = `${12 + Math.random() * 14}px`;
      el.style.animationDuration = `${12 + Math.random() * 14}s`;
      el.style.animationDelay = `${-Math.random() * 20}s`;
      floatingDecor.appendChild(el);
    }
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('button, a, input, textarea, .candle, .flower-node')) return;
    const heart = document.createElement('span');
    heart.className = 'click-heart';
    heart.textContent = Math.random() > 0.3 ? '♥' : '✦';
    heart.style.left = `${e.clientX}px`;
    heart.style.top = `${e.clientY}px`;
    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 880);
  });

  /* ========================================================================
     2. Confetti & Rose Petals Canvas Engine (Pastel Pink & Lavender Palette)
     ======================================================================== */
  const canvas = document.getElementById('confettiCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animFrameId = null;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const CONFETTI_COLORS = ['#E25F8B', '#F497B6', '#C89BE8', '#F6B8A8', '#FFCEE0', '#D94C7A'];
  const PETAL_COLORS = ['#F497B6', '#FFBDD3', '#E25F8B', '#F9D1E1', '#DFB8F5'];

  function spawnParticles({ count = 75, type = 'confetti', originX = window.innerWidth / 2, originY = window.innerHeight * 0.35 } = {}) {
    const palette = type === 'petal' ? PETAL_COLORS : CONFETTI_COLORS;
    for (let i = 0; i < count; i++) {
      const isPetal = type === 'petal';
      const angle = isPetal ? Math.PI * 0.5 + (Math.random() - 0.5) * 1.1 : Math.random() * Math.PI * 2;
      const speed = isPetal ? 1.2 + Math.random() * 2.2 : 3.2 + Math.random() * 6.5;

      particles.push({
        type,
        x: isPetal ? Math.random() * window.innerWidth : originX + (Math.random() - 0.5) * 80,
        y: isPetal ? -20 - Math.random() * 140 : originY + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed + (isPetal ? (Math.random() - 0.5) * 1.4 : 0),
        vy: isPetal ? speed : Math.sin(angle) * speed - 3.2,
        gravity: isPetal ? 0.025 : 0.14,
        drag: isPetal ? 0.992 : 0.985,
        size: isPetal ? 8 + Math.random() * 7 : 6 + Math.random() * 5,
        color: palette[Math.floor(Math.random() * palette.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.14,
        sway: Math.random() * Math.PI * 2,
        opacity: 1,
        life: isPetal ? 220 + Math.random() * 120 : 120 + Math.random() * 70,
      });
    }

    if (!animFrameId) {
      loopParticles();
    }
  }

  function loopParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= 1;
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.sway += 0.05;
      p.x += p.vx + (p.type === 'petal' ? Math.sin(p.sway) * 0.85 : 0);
      p.y += p.vy;
      p.rotation += p.vRot;
      p.opacity = Math.max(0, Math.min(1, p.life / 45));

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = p.color;

      if (p.type === 'petal') {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.75, p.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
      }
      ctx.restore();

      if (p.life <= 0 || p.y > canvas.height + 40) {
        particles.splice(i, 1);
      }
    }

    if (particles.length > 0) {
      animFrameId = requestAnimationFrame(loopParticles);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      animFrameId = null;
    }
  }

  /* ========================================================================
     3. Background MP3 Song + Soft Interactive Sound Effects
     ======================================================================== */
  const bgMusic = document.getElementById('bgMusic');
  const musicToggle = document.getElementById('musicToggle');
  let isMusicPlaying = false;
  let audioCtx = null;

  function ensureAudioCtx() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) audioCtx = new AudioContextClass();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  function playTone(freq, durationSec = 0.5, volume = 0.05) {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.04);
  }

  function playChime() {
    ensureAudioCtx();
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      setTimeout(() => playTone(f, 0.7, 0.045), idx * 80);
    });
  }

  function playSoftPop() {
    ensureAudioCtx();
    playTone(460 + Math.random() * 140, 0.28, 0.035);
  }

  function updateMusicUI(playing) {
    isMusicPlaying = playing;
    musicToggle.classList.toggle('is-playing', playing);
    musicToggle.setAttribute('aria-pressed', String(playing));
    musicToggle.querySelector('.music-label').textContent = playing ? 'Lagu Nyala' : 'Putar Lagu';
  }

  function playBackgroundSong() {
    if (!bgMusic) return;
    bgMusic.volume = 0.72;
    const promise = bgMusic.play();
    if (promise !== undefined) {
      promise
        .then(() => updateMusicUI(true))
        .catch(() => updateMusicUI(false));
    } else {
      updateMusicUI(true);
    }
  }

  function pauseBackgroundSong() {
    if (!bgMusic) return;
    bgMusic.pause();
    updateMusicUI(false);
  }

  musicToggle.addEventListener('click', () => {
    if (isMusicPlaying) {
      pauseBackgroundSong();
    } else {
      playBackgroundSong();
    }
  });

  if (bgMusic) {
    bgMusic.addEventListener('pause', () => updateMusicUI(false));
    bgMusic.addEventListener('play', () => updateMusicUI(true));
  }

  /* ========================================================================
     4. Opening Invitation Cover
     ======================================================================== */
  const introCover = document.getElementById('introCover');
  const openGiftBtn = document.getElementById('openGiftBtn');
  document.body.classList.add('locked');

  openGiftBtn.addEventListener('click', () => {
    introCover.classList.add('is-hidden');
    document.body.classList.remove('locked');
    playBackgroundSong();
    spawnParticles({ count: 85, type: 'confetti', originX: window.innerWidth / 2, originY: window.innerHeight * 0.4 });
  });

  /* ========================================================================
     5. Birthday Countdown (04 Desember)
     ======================================================================== */
  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMins = document.getElementById('cdMins');
  const cdSecs = document.getElementById('cdSecs');
  const countdownLabel = document.getElementById('countdownLabel');

  function updateCountdown() {
    const now = new Date();
    const year = now.getFullYear();
    const isBirthdayToday = now.getMonth() === 11 && now.getDate() === 4;

    if (isBirthdayToday) {
      countdownLabel.textContent = 'Hari Ini 4 Desember — Selamat Ulang Tahun ke-15!';
      cdDays.textContent = '00';
      cdHours.textContent = '00';
      cdMins.textContent = '00';
      cdSecs.textContent = '00';
      return;
    }

    let target = new Date(year, 11, 4, 0, 0, 0);
    if (now > target) {
      target = new Date(year + 1, 11, 4, 0, 0, 0);
    }

    const diff = target - now;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    countdownLabel.textContent = `Menuju 4 Desember ${target.getFullYear()}`;
    cdDays.textContent = String(days).padStart(2, '0');
    cdHours.textContent = String(hours).padStart(2, '0');
    cdMins.textContent = String(mins).padStart(2, '0');
    cdSecs.textContent = String(secs).padStart(2, '0');
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ========================================================================
     6. Polaroid Photo Lightbox (4 Photos)
     ======================================================================== */
  const PHOTOS = [
    {
      src: 'assets/photos/photo-1.jpg',
      num: 'Potret 01 / 04',
      caption: 'Kemeja kembar, kumis kembar — selera humor kita emang juara.',
    },
    {
      src: 'assets/photos/photo-2.jpg',
      num: 'Potret 02 / 04',
      caption: 'Mirror selfie favorit di kafe, selalu suka liat senyum kamu.',
    },
    {
      src: 'assets/photos/photo-3.jpg',
      num: 'Potret 03 / 04',
      caption: 'Mode sangar bareng, padahal aslinya paling sering ketawa.',
    },
    {
      src: 'assets/photos/photo-4.jpg',
      num: 'Potret 04 / 04',
      caption: 'Pose peace paling gemes — semoga selalu ceria kayak gini ya.',
    },
  ];

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxNum = document.getElementById('lightboxNum');
  const lightboxCaption = document.getElementById('lightboxCaption');
  let currentPhotoIdx = 0;

  function openLightbox(idx) {
    currentPhotoIdx = (idx + PHOTOS.length) % PHOTOS.length;
    const item = PHOTOS[currentPhotoIdx];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.caption;
    lightboxNum.textContent = item.num;
    lightboxCaption.textContent = item.caption;
    lightbox.hidden = false;
  }

  function closeLightbox() {
    lightbox.hidden = true;
  }

  document.querySelectorAll('.polaroid-card').forEach((card) => {
    const idx = Number(card.dataset.photoIndex);
    card.addEventListener('click', () => openLightbox(idx));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(idx);
      }
    });
  });

  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  document.getElementById('lightboxPrev').addEventListener('click', () => openLightbox(currentPhotoIdx - 1));
  document.getElementById('lightboxNext').addEventListener('click', () => openLightbox(currentPhotoIdx + 1));
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  window.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') openLightbox(currentPhotoIdx - 1);
    if (e.key === 'ArrowRight') openLightbox(currentPhotoIdx + 1);
  });

  /* ========================================================================
     7. Interactive Birthday Cake (Blow Candles -> Slice Cake)
     ======================================================================== */
  const candles = Array.from(document.querySelectorAll('.candle'));
  const blowAllBtn = document.getElementById('blowAllBtn');
  const cutCakeBtn = document.getElementById('cutCakeBtn');
  const resetCakeBtn = document.getElementById('resetCakeBtn');
  const cakeSvg = document.getElementById('cakeSvg');
  const cakeKnife = document.getElementById('cakeKnife');
  const cutGuide = document.getElementById('cutGuide');
  const cakeArea = document.getElementById('cakeInteractiveArea');
  const cakeMessageBox = document.getElementById('cakeMessageBox');
  const cakeInstruction = document.getElementById('cakeInstruction');
  const stepPill1 = document.getElementById('stepPill1');
  const stepPill2 = document.getElementById('stepPill2');
  const stepPill3 = document.getElementById('stepPill3');

  let extinguishedCount = 0;
  let isReadyToCut = false;
  let isCakeCut = false;

  function blowCandle(candleEl) {
    if (candleEl.classList.contains('is-out')) return;
    candleEl.classList.add('is-out');
    extinguishedCount += 1;
    playSoftPop();

    const remaining = candles.length - extinguishedCount;
    if (remaining > 0) {
      cakeMessageBox.textContent = `Bagus! Tinggal ${remaining} lilin lagi yang masih menyala.`;
    } else {
      enterCutMode();
    }
  }

  function enterCutMode() {
    isReadyToCut = true;
    stepPill1.classList.remove('active');
    stepPill1.classList.add('done');
    stepPill2.classList.add('active');

    blowAllBtn.disabled = true;
    cutCakeBtn.disabled = false;
    cakeKnife.classList.add('visible');
    cutGuide.hidden = false;
    cakeArea.classList.add('ready-to-cut');

    cakeInstruction.textContent = 'Langkah 2: Semua lilin sudah padam! Sekarang geser ke bawah di atas kue atau tekan "Potong Kue Sekarang".';
    cakeMessageBox.textContent = 'Semua lilin padam! Semoga semua harapanmu dikabulkan. Sekarang waktunya potong kue!';
  }

  function performCakeCut() {
    if (!isReadyToCut || isCakeCut) return;
    isCakeCut = true;

    cutGuide.hidden = true;
    cakeArea.classList.remove('ready-to-cut');
    cutCakeBtn.disabled = true;
    cakeKnife.classList.add('slicing');

    setTimeout(() => {
      cakeSvg.classList.add('is-cut');
      playChime();
      const rect = cakeArea.getBoundingClientRect();
      spawnParticles({
        count: 95,
        type: 'confetti',
        originX: rect.left + rect.width * 0.65,
        originY: rect.top + rect.height * 0.5,
      });

      stepPill2.classList.remove('active');
      stepPill2.classList.add('done');
      stepPill3.classList.add('active', 'done');

      cakeInstruction.textContent = 'Potongan pertama sudah siap di piring kecil — selamat ulang tahun ke-15, Nur Laila Alvia!';
      cakeMessageBox.textContent = 'Potongan pertama spesial dari Elka buat Nur Laila Alvia! Semoga manisnya hari ini nular ke sepanjang tahunmu.';
      resetCakeBtn.hidden = false;
    }, 340);

    setTimeout(() => {
      cakeKnife.classList.remove('visible', 'slicing');
    }, 1050);
  }

  function resetCake() {
    extinguishedCount = 0;
    isReadyToCut = false;
    isCakeCut = false;

    candles.forEach((c) => c.classList.remove('is-out'));
    cakeSvg.classList.remove('is-cut');
    cakeKnife.classList.remove('visible', 'slicing');
    cutGuide.hidden = true;
    cakeArea.classList.remove('ready-to-cut');

    blowAllBtn.disabled = false;
    cutCakeBtn.disabled = true;
    resetCakeBtn.hidden = true;

    stepPill1.className = 'step-pill active';
    stepPill2.className = 'step-pill';
    stepPill3.className = 'step-pill';

    cakeInstruction.textContent = 'Langkah 1: Pejamkan mata sebentar, buat harapan terbaikmu, lalu klik lilin-lilinnya (atau tekan tombol) untuk meniupnya.';
    cakeMessageBox.textContent = 'Klik setiap lilin di atas kue untuk meniupnya satu per satu, atau tekan tombol di bawah.';
  }

  candles.forEach((candle) => {
    candle.addEventListener('click', () => blowCandle(candle));
    candle.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        blowCandle(candle);
      }
    });
  });

  blowAllBtn.addEventListener('click', () => {
    candles.forEach((candle, idx) => {
      setTimeout(() => blowCandle(candle), idx * 140);
    });
  });

  cutCakeBtn.addEventListener('click', performCakeCut);
  resetCakeBtn.addEventListener('click', resetCake);

  let pointerStartY = null;
  cakeArea.addEventListener('pointerdown', (e) => {
    if (!isReadyToCut || isCakeCut) return;
    pointerStartY = e.clientY;
  });
  cakeArea.addEventListener('pointermove', (e) => {
    if (pointerStartY === null || !isReadyToCut || isCakeCut) return;
    if (e.clientY - pointerStartY > 45) {
      pointerStartY = null;
      performCakeCut();
    }
  });
  window.addEventListener('pointerup', () => {
    pointerStartY = null;
  });

  /* ========================================================================
     8. Interactive Flower Bouquet
     ======================================================================== */
  const FLOWERS = [
    {
      tag: 'Mawar Blush — Simbol Kasih Sayang',
      title: 'Untuk Senyummu yang Selalu Hangat',
      text: 'Semoga setiap pagi kamu bangun dengan hati yang tenang, dan selalu ada alasan kecil yang bikin kamu tersenyum lebar setiap harinya.',
    },
    {
      tag: 'Tulip Pink — Simbol Ketulusan',
      title: 'Tetap Jadi Alvi yang Apa Adanya',
      text: 'Kamu nggak perlu berubah jadi siapa-siapa. Versi kamu yang sekarang — yang kadang lucu, kadang manja, kadang receh — itu sudah paling pas di hati Elka.',
    },
    {
      tag: 'Peony — Simbol Kebahagiaan & Keberuntungan',
      title: 'Semoga Usia 15 Penuh Kejutan Baik',
      text: 'Di babak baru umur 15 ini, semoga sekolahmu lancar, impianmu makin dekat, dan langkahmu selalu dimudahkan ke arah yang terbaik.',
    },
    {
      tag: 'Daisy Putih — Simbol Keceriaan',
      title: 'Jangan Pernah Hilang Tawamu',
      text: 'Semoga kita masih punya ratusan momen buat foto pakai filter aneh, jalan bareng, dan ketawa sampai lupa waktu.',
    },
    {
      tag: 'Mawar Berry — Simbol Rasa Syukur',
      title: 'Terima Kasih Sudah Lahir 4 Desember',
      text: 'Kalau ditanya hal paling indah yang pernah Elka syukuri, salah satunya adalah bisa kenal dan nemenin hari-hari kamu sampai sekarang.',
    },
    {
      tag: 'Ranunculus Peach — Simbol Pesona',
      title: 'Kamu Berharga Banget, Jangan Lupa Ya',
      text: 'Kapan pun dunia lagi terasa ribut atau capek, ingat kalau di sini ada Elka yang selalu bangga dan sayang sama kamu.',
    },
  ];

  const openedFlowers = new Set();
  const flowerNodes = document.querySelectorAll('.flower-node');
  const flowerChips = document.querySelectorAll('.flower-chip');
  const flowerCard = document.getElementById('flowerCard');
  const flowerTag = document.getElementById('flowerTag');
  const flowerTitle = document.getElementById('flowerTitle');
  const flowerText = document.getElementById('flowerText');
  const flowerProgressText = document.getElementById('flowerProgressText');
  const flowerProgressFill = document.getElementById('flowerProgressFill');

  function selectFlower(index) {
    const data = FLOWERS[index];
    if (!data) return;

    openedFlowers.add(index);
    playSoftPop();

    flowerNodes.forEach((n) => n.classList.toggle('is-active', Number(n.dataset.flower) === index));
    flowerChips.forEach((c) => {
      const idx = Number(c.dataset.flower);
      c.classList.toggle('is-active', idx === index);
      c.classList.toggle('is-opened', openedFlowers.has(idx));
    });

    flowerCard.classList.remove('pop');
    void flowerCard.offsetWidth;
    flowerCard.classList.add('pop');

    flowerTag.textContent = data.tag;
    flowerTitle.textContent = data.title;
    flowerText.textContent = data.text;

    const count = openedFlowers.size;
    flowerProgressText.textContent =
      count === FLOWERS.length
        ? '6 / 6 bunga dibuka — Semua doa dari Elka sudah kamu baca!'
        : `${count} / ${FLOWERS.length} bunga dibuka`;
    flowerProgressFill.style.width = `${(count / FLOWERS.length) * 100}%`;
  }

  flowerNodes.forEach((node) => {
    const idx = Number(node.dataset.flower);
    node.addEventListener('click', () => selectFlower(idx));
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectFlower(idx);
      }
    });
  });

  flowerChips.forEach((chip) => {
    chip.addEventListener('click', () => selectFlower(Number(chip.dataset.flower)));
  });

  document.getElementById('showerPetalsBtn').addEventListener('click', () => {
    playChime();
    spawnParticles({ count: 70, type: 'petal' });
  });

  /* ========================================================================
     9. Wax-Sealed Love Letter
     ======================================================================== */
  const envelopeBox = document.getElementById('envelopeBox');
  const envelopeWrapper = document.getElementById('envelopeWrapper');
  const letterPaper = document.getElementById('letterPaper');
  const closeLetterBtn = document.getElementById('closeLetterBtn');

  function openLetter() {
    envelopeBox.classList.add('is-opening');
    envelopeBox.setAttribute('aria-expanded', 'true');
    playChime();

    setTimeout(() => {
      envelopeWrapper.hidden = true;
      letterPaper.hidden = false;
      letterPaper.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 420);
  }

  function closeLetter() {
    letterPaper.hidden = true;
    envelopeWrapper.hidden = false;
    envelopeBox.classList.remove('is-opening');
    envelopeBox.setAttribute('aria-expanded', 'false');
  }

  envelopeBox.addEventListener('click', openLetter);
  envelopeBox.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openLetter();
    }
  });
  closeLetterBtn.addEventListener('click', closeLetter);

  /* ========================================================================
     10. Wish Jar (localStorage persistence)
     ======================================================================== */
  const STORAGE_KEY = 'alvi_birthday_wishes_v3';
  const STAR_COLORS = ['#E25F8B', '#C89BE8', '#F497B6', '#F4A896', '#D94C7A'];
  const DEFAULT_WISHES = [
    'Semoga Alvi selalu sehat, bahagia, dan dikelilingi orang-orang baik.',
    'Semoga di usia 15 semua cita-cita Alvi tercapai dan makin sering bikin kenangan bareng Elka.',
  ];

  const wishForm = document.getElementById('wishForm');
  const wishInput = document.getElementById('wishInput');
  const charCount = document.getElementById('charCount');
  const wishList = document.getElementById('wishList');
  const jarStars = document.getElementById('jarStars');

  let wishes = [];
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    wishes = Array.isArray(saved) && saved.length ? saved : [...DEFAULT_WISHES];
  } catch {
    wishes = [...DEFAULT_WISHES];
  }

  function saveWishes() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
    } catch {
      // Ignore storage quota errors
    }
  }

  function renderWishes() {
    wishList.innerHTML = '';
    jarStars.innerHTML = '';

    wishes.forEach((text, idx) => {
      const li = document.createElement('li');
      li.className = 'wish-item';

      const span = document.createElement('span');
      span.textContent = text;

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'wish-delete';
      delBtn.setAttribute('aria-label', 'Hapus harapan');
      delBtn.innerHTML = '&times;';
      delBtn.addEventListener('click', () => {
        wishes.splice(idx, 1);
        saveWishes();
        renderWishes();
      });

      li.appendChild(span);
      li.appendChild(delBtn);
      wishList.appendChild(li);

      const star = document.createElement('span');
      star.className = 'jar-star';
      star.style.backgroundColor = STAR_COLORS[idx % STAR_COLORS.length];
      star.textContent = '♥';
      jarStars.appendChild(star);
    });
  }

  wishInput.addEventListener('input', () => {
    charCount.textContent = `${wishInput.value.length} / 180`;
  });

  wishForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = wishInput.value.trim();
    if (!val) return;
    wishes.unshift(val);
    saveWishes();
    renderWishes();
    wishInput.value = '';
    charCount.textContent = '0 / 180';
    playChime();
    spawnParticles({ count: 38, type: 'confetti', originX: window.innerWidth * 0.65, originY: window.innerHeight * 0.6 });
  });

  renderWishes();

  /* ========================================================================
     11. Scroll Reveal Observer (with subtle stagger)
     ======================================================================== */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el, idx) => {
      if (el.classList.contains('polaroid-card')) {
        el.style.transitionDelay = `${(idx % 4) * 90}ms`;
      }
      observer.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }
})();
