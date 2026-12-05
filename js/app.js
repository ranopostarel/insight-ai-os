/* Insight // AI OS v7 — живой сайт в стиле iOS 5/6.
   Один HTML, hash-роутер. Экраны 01/03/04 — 1:1 по стильфреймам ios_pivot,
   02 (Заметки) — черновой слот до финала после АД. 0 внешних зависимостей. */
(function () {
  'use strict';

  var C = window.INSIGHT_CONTENT || {};
  var ICONS = window.IOS_ICONS || {};
  var MQ = window.matchMedia('(max-width: 768px)');
  var app = document.getElementById('app');
  var cleanup = null;
  var current = { name: 'home', arg: null, talk: 0 };
  var keyHandler = null; // экранный обработчик стрелок/пробела

  /* ---------- утилиты ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function isMobile() { return MQ.matches; }
  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem('insight_ios:v1:' + key) || 'null');
      localStorage.setItem('insight_ios:v1:' + key, JSON.stringify(val));
    } catch (e) { return null; }
  }
  var toastTimer = null;
  function toast(text) {
    var t = document.getElementById('toast');
    t.textContent = text;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 1800);
  }
  function copyText(text) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      toast(ok ? 'Скопировано' : 'Не удалось скопировать — выдели текст вручную');
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { toast('Скопировано'); }, fallback);
    } else {
      fallback();
    }
  }
  function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    var s = Math.floor(sec);
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  function statusBarHTML() { return '<header class="ios-statusbar" data-sb></header>'; }
  function mountStatusBars(root) {
    var bars = root.querySelectorAll('[data-sb]');
    for (var i = 0; i < bars.length; i++) {
      bars[i].id = 'sb-' + i;
      window.renderStatusBar(bars[i].id, isMobile()
        ? { carrier: 'Insight', center: '12:00 МСК' }
        : { carrier: 'Insight OS', center: 'Ср, 16.12 · 12:00 МСК' });
    }
  }
  function mountDroplets(root) {
    var svg = root.querySelector('.droplets-layer');
    if (!svg) return;
    svg.id = 'droplets';
    svg.innerHTML = '';
    if (isMobile()) {
      window.renderWaterDroplets('droplets', 390, 844, 34);
      svg.style.opacity = '0.58';
    } else {
      window.renderWaterDroplets('droplets', 1440, 900, 96);
      svg.style.opacity = '1';
    }
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  }

  /* ---------- маршруты и доклад ---------- */
  var TALK = ['notes', 'agent', 'cases', 'limits', 'memes', 'practice', 'prompts', 'calc', 'cheat'];
  var NEXT = {
    notes: ['Кейсы →', '#/cases'],
    agent: ['Кейсы →', '#/cases'],
    cases: ['Практика →', '#/practice'],
    limits: ['Практика →', '#/practice'],
    memes: ['Практика →', '#/practice'],
    practice: ['Промпты →', '#/prompts'],
    prompts: ['Шпаргалка →', '#/cheat'],
    calc: ['Шпаргалка →', '#/cheat'],
    cheat: ['На главную', '#/home'],
    calendar: ['Программа →', '#/notes'],
    prep: ['Практика →', '#/practice']
  };
  function nextBtn(name) {
    if (current.talk) {
      var last = current.talk >= TALK.length;
      return last
        ? '<a class="metal-btn metal-btn--blue" href="#/home">Завершить</a>'
        : '<a class="metal-btn metal-btn--blue" href="#/talk/' + (current.talk + 1) + '">Дальше →</a>';
    }
    var n = NEXT[name];
    return '<a class="metal-btn metal-btn--blue" href="' + n[1] + '">' + esc(n[0]) + '</a>';
  }
  function talkStep(dir) {
    if (!current.talk) return;
    var n = current.talk + dir;
    if (n < 1) return;
    if (n > TALK.length) { location.hash = '#/home'; return; }
    location.hash = '#/talk/' + n;
  }

  /* ---------- 01 / 04: Домашний экран ---------- */
  var HOME_APPS = [
    { key: 'notes', label: 'Воркшоп', badge: '16', href: '#/notes' },
    { key: 'messages', label: 'Агент', href: '#/agent' },
    { key: 'videos', label: 'Кейсы', href: '#/cases' },
    { key: 'settings', label: 'Границы', href: '#/limits' },
    { key: 'voice', label: 'Промпты', href: '#/prompts' },
    { key: 'calculator', label: 'Калькулятор', href: '#/calc' },
    { key: 'photos', label: 'Мемы', href: '#/memes' },
    { key: 'calendar', label: '16 декабря', mLabel: '16 дек', href: '#/calendar' }
  ];
  function dockApps() {
    var m = isMobile();
    return [
      { key: 'safari', label: m ? 'Доклад' : 'Доклад →', href: '#/talk/1' },
      { key: 'checklist', label: m ? 'Старт' : 'Подготовка', href: '#/prep' },
      { key: 'terminal', label: 'Практика', href: '#/practice' },
      { key: 'books', label: 'Шпаргалка', href: '#/cheat' }
    ];
  }
  function appIconHTML(a, mobile) {
    return '<a class="ios-app" href="' + a.href + '" aria-label="' + esc(a.label) + '">' +
      '<div style="position: relative; display: inline-block;">' +
      '<div class="ios-icon">' + ICONS[a.key] + '</div>' +
      (a.badge ? '<span class="ios-badge">' + a.badge + '</span>' : '') +
      '</div><div class="ios-app-label">' + esc(mobile && a.mLabel ? a.mLabel : a.label) + '</div></a>';
  }
  function dockHTML(cls) {
    return '<nav class="ios-dock-shelf ' + cls + '" aria-label="Док">' +
      '<div class="ios-dock-glass"></div><div class="ios-dock-edge"></div>' +
      '<div class="ios-dock-icons">' + dockApps().map(function (d) {
        return '<div class="ios-dock-item"><a class="ios-app" href="' + d.href + '" aria-label="' + esc(d.label) + '">' +
          '<div class="ios-icon">' + ICONS[d.key] + '</div>' +
          '<div class="ios-app-label">' + esc(d.label) + '</div></a>' +
          '<div class="ios-reflection" aria-hidden="true">' + ICONS[d.key] + '</div></div>';
      }).join('') + '</div></nav>';
  }
  function pageDots(mb) {
    return '<div class="ios-page-dots" style="margin-bottom: ' + mb + 'px;" aria-hidden="true">' +
      '<span class="ios-page-dot is-active"></span><span class="ios-page-dot"></span><span class="ios-page-dot"></span></div>';
  }

  function renderHome() {
    var m = isMobile();
    var stage;
    if (!m) {
      stage =
        '<main class="home-stage" data-fit="1440x872">' +
          '<a class="ios-banner" href="#/notes">' +
            '<div class="ios-banner__mini-icon">' + ICONS.notes + '</div>' +
            '<div class="ios-banner__text">' +
              '<div class="ios-banner__kicker">Среда, 16.12 · 12:00 МСК · Онлайн-воркшоп</div>' +
              '<div class="ios-banner__title">Свой ИИ-агент для работы</div>' +
              '<div class="ios-banner__sub">45 мин реальные кейсы · 90 мин практика без кода · macOS / Windows</div>' +
            '</div>' +
            '<div class="ios-banner__cta">Открыть →</div>' +
          '</a>' +
          '<section class="ipad-grid" aria-label="Приложения воркшопа">' + HOME_APPS.map(function (a) { return appIconHTML(a, false); }).join('') + '</section>' +
          '<div class="ios-dock-wrap">' + pageDots(14) + dockHTML('dock-desktop') + '</div>' +
        '</main>';
    } else {
      stage =
        '<main class="mobile-stage" data-fit="390x816">' +
          '<section class="iphone-grid" aria-label="Приложения воркшопа">' + HOME_APPS.map(function (a) { return appIconHTML(a, true); }).join('') + '</section>' +
          '<section class="mobile-card" aria-label="Анонс воркшопа">' +
            '<div class="mobile-card__top">' +
              '<div class="mobile-card__icon">' + ICONS.notes + '</div>' +
              '<div><div class="mobile-card__date">Среда, 16.12 · 12:00 МСК</div>' +
              '<div class="mobile-card__title">Свой ИИ-агент для работы</div></div>' +
            '</div>' +
            '<div class="mobile-card__sub">45 мин кейсы · 90 мин практика без кода · macOS и Windows</div>' +
            '<a class="mobile-card__btn" href="#/notes">Открыть воркшоп →</a>' +
          '</section>' +
          '<div class="ios-dock-wrap">' + pageDots(12) + dockHTML('dock-mobile') + '</div>' +
        '</main>';
    }
    app.innerHTML =
      '<div class="ios-wallpaper home-wall' + (m ? ' is-mobile' : '') + '">' +
        '<svg class="droplets-layer" aria-hidden="true"></svg>' +
        statusBarHTML() +
        '<div class="home-fit">' + stage + '</div>' +
      '</div>';
    mountStatusBars(app);
    mountDroplets(app);
    var fit = app.querySelector('[data-fit]');
    var box = app.querySelector('.home-fit');
    var dims = fit.getAttribute('data-fit').split('x').map(Number);
    function scaleStage() {
      var s = Math.min(box.clientWidth / dims[0], box.clientHeight / dims[1]);
      s = Math.max(0.5, Math.min(s, m ? 2 : 1.3));
      fit.style.transform = 'translateX(-50%) scale(' + s.toFixed(4) + ')';
    }
    scaleStage();
    window.addEventListener('resize', scaleStage);
    return function () { window.removeEventListener('resize', scaleStage); };
  }

  /* ---------- оболочка приложения: лён + металлическая панель ---------- */
  function shell(name, title, bodyHTML, extraCls) {
    app.innerHTML =
      '<div class="cases-app ios-linen app-shell app-' + name + (isMobile() ? ' is-mobile' : '') + (extraCls ? ' ' + extraCls : '') + '">' +
        statusBarHTML() +
        '<div class="metal-bar">' +
          '<a class="metal-btn" href="#/home">← Домой</a>' +
          '<div class="metal-title">' + esc(title) + '</div>' +
          nextBtn(name) +
        '</div>' +
        bodyHTML +
      '</div>';
    mountStatusBars(app);
  }
  function group(header, rowsHTML, footer) {
    return '<section class="ios-group-wrap">' +
      (header ? '<h2 class="ios-group-header">' + esc(header) + '</h2>' : '') +
      '<div class="ios-group">' + rowsHTML + '</div>' +
      (footer ? '<p class="ios-group-footer">' + esc(footer) + '</p>' : '') +
      '</section>';
  }
  function cell(title, desc, extra) {
    return '<div class="ios-cell"><div class="ios-cell__main"><div class="ios-cell__title">' + esc(title) + '</div>' +
      (desc ? '<div class="ios-cell__desc">' + esc(desc) + '</div>' : '') + '</div>' + (extra || '') + '</div>';
  }
  function segmented(id, options, active) {
    return '<div class="ios-segmented" role="tablist" data-seg="' + id + '">' + options.map(function (o) {
      return '<button type="button" role="tab" class="ios-seg' + (o[0] === active ? ' is-active' : '') +
        '" aria-selected="' + (o[0] === active) + '" data-val="' + o[0] + '">' + esc(o[1]) + '</button>';
    }).join('') + '</div>';
  }
  function getOS() {
    var v = store('os');
    if (v === 'mac' || v === 'win') return v;
    return /Win/i.test(navigator.platform || navigator.userAgent) ? 'win' : 'mac';
  }
  function codeBlock(cmd) {
    return '<div class="ios-code"><pre>' + esc(cmd) + '</pre>' +
      '<button type="button" class="metal-btn metal-btn--small" data-copy="' + esc(cmd) + '">Скопировать</button></div>';
  }
  function bindCopy(root) {
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-copy]');
      if (b) copyText(b.getAttribute('data-copy'));
    });
  }

  /* ---------- 03: Кейсы с ретро-плеером ---------- */
  var CASES = [
    { n: '01', title: '3D-погоня в Blender', sub: 'Сцена, свет и звук через агента', dur: '00:12', poster: 'assets/witness_poster.jpg', src: 'assets/witness_3d_chase.mp4' },
    { n: '02', title: '2D-анимация кодом', sub: 'Рисованный шот на Python, 24 fps', dur: '00:05', poster: 'assets/sb_neon_1.jpg', src: 'assets/neon_anime.mp4' },
    { n: '03', title: 'Повтор 2D-моушена 1:1', sub: 'Разбор рефа и ритм кодом', dur: '00:02', poster: 'assets/case03_motion_clean.png', src: 'assets/k9_split.mp4', white: true },
    { n: '04', title: 'Кинетика типографики', sub: 'Волновой текст в любом формате', dur: '00:05', poster: 'assets/case04_kinetic_clean.png', src: 'assets/k10_split.mp4', white: true }
  ];
  var SVG_PREV = '<svg width="14" height="14" viewBox="0 0 14 14" fill="#FFFFFF"><rect x="1" y="2" width="2.2" height="10"/><polygon points="12,2 4,7 12,12"/></svg>';
  var SVG_NEXT = '<svg width="14" height="14" viewBox="0 0 14 14" fill="#FFFFFF"><polygon points="2,2 10,7 2,12"/><rect x="10.8" y="2" width="2.2" height="10"/></svg>';
  var SVG_PAUSE = '<svg width="16" height="16" viewBox="0 0 16 16" fill="#232832"><rect x="3" y="2" width="3.8" height="12" rx="1"/><rect x="9.2" y="2" width="3.8" height="12" rx="1"/></svg>';
  var SVG_PLAY = '<svg width="16" height="16" viewBox="0 0 16 16" fill="#232832"><polygon points="4,2 14,8 4,14"/></svg>';
  var SVG_VOL = '<svg width="16" height="16" viewBox="0 0 16 16" fill="#E6ECF5"><polygon points="1,6 5,6 9,2.5 9,13.5 5,10 1,10"/><path d="M11.5 5.2 C13 6.6 13 9.4 11.5 10.8" fill="none" stroke="#E6ECF5" stroke-width="1.6" stroke-linecap="round"/></svg>';
  var SVG_MUTE = '<svg width="16" height="16" viewBox="0 0 16 16" fill="#E6ECF5"><polygon points="1,6 5,6 9,2.5 9,13.5 5,10 1,10"/><path d="M11 5.5 L15 10.5 M15 5.5 L11 10.5" stroke="#E6ECF5" stroke-width="1.6" stroke-linecap="round"/></svg>';

  function renderCases(arg) {
    var idx = Math.max(0, Math.min(CASES.length - 1, (parseInt(arg, 10) || 1) - 1));
    var vol = store('vol');
    vol = typeof vol === 'number' ? vol : 0.72;
    var shelf = CASES.map(function (c, i) {
      return '<button type="button" class="case-card' + (i === idx ? ' is-active' : '') + '" data-case="' + i + '" aria-label="Кейс ' + c.n + ': ' + esc(c.title) + '">' +
        '<div class="case-thumb' + (c.white ? ' case-thumb--white' : '') + '">' +
          '<img src="' + c.poster + '" alt="" loading="lazy">' +
          '<span class="case-dur">' + c.dur + '</span>' +
        '</div>' +
        '<div class="case-meta"><div class="case-title">' + c.n + '. ' + esc(c.title) + '</div>' +
        '<div class="case-sub">' + esc(c.sub) + '</div></div></button>';
    }).join('');
    shell('cases', isMobile() ? 'Кейсы' : 'Кейсы · 45 мин из продакшена',
      '<main class="cases-stage">' +
        '<section class="retro-player" aria-label="Видеоплеер кейсов">' +
          '<div class="player-viewport">' +
            '<video class="player-video" playsinline preload="metadata"></video>' +
            '<div class="player-badge"><span class="rec-dot"></span><span class="player-badge__text"></span></div>' +
            '<div class="player-overlay" hidden>' +
              '<div class="player-overlay__card"><p class="player-overlay__text"></p>' +
              '<button type="button" class="metal-btn metal-btn--blue player-overlay__btn">Запустить</button></div>' +
            '</div>' +
            '<div class="qt-hud">' +
              '<div class="qt-controls">' +
                '<button type="button" class="qt-btn" data-act="prev" aria-label="Предыдущий кейс">' + SVG_PREV + '</button>' +
                '<button type="button" class="qt-btn qt-btn--play" data-act="play" aria-label="Воспроизвести">' + SVG_PLAY + '</button>' +
                '<button type="button" class="qt-btn" data-act="next" aria-label="Следующий кейс">' + SVG_NEXT + '</button>' +
              '</div>' +
              '<div class="qt-timeline">' +
                '<span class="qt-cur">00:00</span>' +
                '<div class="qt-track" role="slider" tabindex="0" aria-label="Перемотка"><div class="qt-fill"></div><div class="qt-knob"></div></div>' +
                '<span class="qt-dur">00:00</span>' +
              '</div>' +
              '<div class="qt-vol">' +
                '<button type="button" class="qt-mute" data-act="mute" aria-label="Звук">' + SVG_VOL + '</button>' +
                '<div class="qt-vol-track" role="slider" aria-label="Громкость"><div class="qt-vol-fill"></div></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</section>' +
        '<section class="cases-shelf" aria-label="Список кейсов">' + shelf + '</section>' +
      '</main>');

    var root = app.querySelector('.app-cases');
    var video = root.querySelector('.player-video');
    var vp = root.querySelector('.player-viewport');
    var badge = root.querySelector('.player-badge__text');
    var overlay = root.querySelector('.player-overlay');
    var ovText = root.querySelector('.player-overlay__text');
    var ovBtn = root.querySelector('.player-overlay__btn');
    var playBtn = root.querySelector('[data-act="play"]');
    var muteBtn = root.querySelector('[data-act="mute"]');
    var fill = root.querySelector('.qt-fill');
    var knob = root.querySelector('.qt-knob');
    var track = root.querySelector('.qt-track');
    var cur = root.querySelector('.qt-cur');
    var durEl = root.querySelector('.qt-dur');
    var volTrack = root.querySelector('.qt-vol-track');
    var volFill = root.querySelector('.qt-vol-fill');
    var dragging = false;
    var alive = true;

    function showOverlay(text, btn) {
      ovText.textContent = text;
      ovBtn.textContent = btn;
      overlay.hidden = false;
    }
    function setProgress(ratio) {
      var p = Math.max(0, Math.min(1, ratio || 0)) * 100;
      fill.style.width = p + '%';
      knob.style.left = p + '%';
    }
    function syncPlay() {
      var playing = !video.paused && !video.ended;
      playBtn.innerHTML = playing ? SVG_PAUSE : SVG_PLAY;
      playBtn.setAttribute('aria-label', playing ? 'Пауза' : 'Воспроизвести');
    }
    function syncVol() {
      volFill.style.width = (video.muted ? 0 : video.volume * 100) + '%';
      muteBtn.innerHTML = video.muted || video.volume === 0 ? SVG_MUTE : SVG_VOL;
    }
    function tryPlay() {
      overlay.hidden = true;
      var p = video.play();
      if (p && p.catch) {
        p.catch(function (err) {
          if (!alive) return;
          if (err && err.name === 'NotAllowedError') {
            showOverlay('Браузер не дал включить видео автоматически.', 'Запустить');
          } else if (err && err.name !== 'AbortError') {
            showOverlay('Видео не запустилось. Проверь соединение и попробуй ещё раз.', 'Повторить');
          }
          syncPlay();
        });
      }
    }
    function load(i, autoplay) {
      idx = i;
      var c = CASES[i];
      overlay.hidden = true;
      vp.classList.toggle('is-white', !!c.white);
      video.poster = c.poster;
      video.src = c.src;
      video.load();
      badge.textContent = isMobile()
        ? (c.n + ' / 04 · ' + c.title)
        : (c.n + ' / 04 · ' + c.title + ' · собрано с ИИ-агентом');
      cur.textContent = '00:00';
      durEl.textContent = c.dur;
      setProgress(0);
      var cards = root.querySelectorAll('.case-card');
      for (var k = 0; k < cards.length; k++) {
        cards[k].classList.toggle('is-active', k === i);
        cards[k].setAttribute('aria-current', k === i ? 'true' : 'false');
      }
      if (!current.talk) history.replaceState(null, '', '#/cases/' + (i + 1));
      syncPlay();
      if (autoplay) tryPlay();
    }

    video.volume = Math.max(0, Math.min(1, vol));
    video.muted = !!store('muted');
    syncVol();

    video.addEventListener('loadedmetadata', function () { durEl.textContent = fmtTime(Math.round(video.duration)); });
    video.addEventListener('timeupdate', function () {
      if (dragging || !video.duration) return;
      cur.textContent = fmtTime(video.currentTime);
      setProgress(video.currentTime / video.duration);
    });
    video.addEventListener('play', syncPlay);
    video.addEventListener('pause', syncPlay);
    video.addEventListener('ended', function () { syncPlay(); setProgress(1); });
    video.addEventListener('error', function () {
      if (!alive || !video.getAttribute('src')) return;
      showOverlay('Видео не загрузилось. Проверь соединение и попробуй ещё раз.', 'Повторить');
      syncPlay();
    });
    video.addEventListener('click', function () { togglePlay(); });
    ovBtn.addEventListener('click', function () {
      if (video.error) { video.load(); }
      tryPlay();
    });

    function togglePlay() {
      if (video.paused || video.ended) {
        if (video.ended) video.currentTime = 0;
        tryPlay();
      } else {
        video.pause();
      }
    }
    root.querySelector('.qt-hud').addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (!b) return;
      var act = b.getAttribute('data-act');
      if (act === 'play') togglePlay();
      if (act === 'prev') load((idx + CASES.length - 1) % CASES.length, true);
      if (act === 'next') load((idx + 1) % CASES.length, true);
      if (act === 'mute') {
        video.muted = !video.muted;
        if (!video.muted && video.volume === 0) video.volume = 0.72;
        store('muted', video.muted);
        syncVol();
      }
    });
    root.querySelector('.cases-shelf').addEventListener('click', function (e) {
      var card = e.target.closest('[data-case]');
      if (card) load(parseInt(card.getAttribute('data-case'), 10), true);
    });

    function seekFromEvent(e) {
      var r = track.getBoundingClientRect();
      var ratio = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      setProgress(ratio);
      if (video.duration) {
        video.currentTime = ratio * video.duration;
        cur.textContent = fmtTime(video.currentTime);
      }
    }
    track.addEventListener('pointerdown', function (e) {
      dragging = true;
      try { track.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
      seekFromEvent(e);
    });
    track.addEventListener('pointermove', function (e) { if (dragging) seekFromEvent(e); });
    function endDrag() { dragging = false; }
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);
    track.addEventListener('keydown', function (e) {
      if (!video.duration) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + (e.key === 'ArrowLeft' ? -1 : 1)));
      }
    });
    volTrack.addEventListener('pointerdown', function (e) {
      var r = volTrack.getBoundingClientRect();
      var v = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      video.volume = v;
      video.muted = v === 0;
      store('vol', v);
      store('muted', video.muted);
      syncVol();
    });

    function onVis() { if (document.hidden) video.pause(); }
    document.addEventListener('visibilitychange', onVis);

    keyHandler = function (key) {
      if (key === ' ') { togglePlay(); return true; }
      if (key === 'ArrowRight') {
        if (idx < CASES.length - 1) { load(idx + 1, true); return true; }
        return !current.talk;
      }
      if (key === 'ArrowLeft') {
        if (idx > 0) { load(idx - 1, true); return true; }
        return !current.talk;
      }
      return false;
    };

    load(idx, true);
    return function () {
      alive = false;
      video.pause();
      video.removeAttribute('src');
      video.load();
      document.removeEventListener('visibilitychange', onVis);
    };
  }

  /* ---------- 02: Заметки (черновой слот до финала после АД) ---------- */
  function notesPages() {
    var a = C.agent || {};
    var arch = a.archNodes || {};
    var lim = (C.limits || {}).humanCards || [];
    var steps = (C.practice || {}).steps || [];
    var cheat = (C.launch || {}).cheatsheet || {};
    var screens = ((C.cases || {}).screens || []).filter(function (s) { return !/avito/i.test(s.src || ''); });
    return [
      { title: '01. Воркшоп · 16.12', meta: 'Свой ИИ-агент для работы', first: true },
      {
        title: '02. Как работает агент', meta: 'Telegram прямо на ноутбуке', href: '#/agent', cta: 'Открыть «Агент»',
        h1: 'Как работает агент', sub: 'Пишешь задачу в Telegram — агент делает её на твоих файлах.',
        rows: [['lead', 'Путь одной задачи:']].concat(['telegram', 'bot', 'model', 'tools'].filter(function (k) { return arch[k]; }).map(function (k, i) {
          return ['item', arch[k].title.replace(/^\d+\s*·\s*/, ''), '0' + (i + 1)];
        })).concat([['lead', 'Чем отличается от веб-чата:']]).concat(((a.compare || {}).agent || {}).points ? a.compare.agent.points.slice(0, 3).map(function (p) { return ['muted', p, '—']; }) : [])
      },
      {
        title: '03. Кейсы продакшена', meta: '45 мин · 3D, 2D и код', href: '#/cases', cta: 'Открыть «Кейсы»',
        h1: 'Кейсы продакшена', sub: 'Четыре ролика, собранных с агентом, и рабочие экраны.',
        rows: [['lead', 'Видео:']].concat(CASES.map(function (c) { return ['item', c.title + ' — ' + c.sub, c.n]; }))
          .concat([['lead', 'Ещё из практики:']]).concat(screens.map(function (s) { return ['muted', s.title, '—']; }))
      },
      {
        title: '04. Границы и риски', meta: 'Что нельзя отдавать ИИ', href: '#/limits', cta: 'Открыть «Границы»',
        h1: 'Границы и риски', sub: 'Что отдаём агенту, а что держим под своим контролем.',
        rows: [['lead', 'Остаётся за человеком:']].concat(lim.map(function (h, i) { return ['item', h.title + ' — ' + h.desc, '0' + (i + 1)]; }))
      },
      {
        title: '05. Практика · 90 мин', meta: 'Сборка без кода шаг за шагом', href: '#/practice', cta: 'Открыть «Практику»',
        h1: 'Практика · 90 минут', sub: 'Восемь шагов: от установщика до первой рабочей рутины.',
        rows: [['lead', 'Шаги:']].concat(steps.map(function (s) { return ['item', s.title, s.num]; }))
      },
      {
        title: '06. Шпаргалка команд', meta: 'Чек-лист после эфира', href: '#/cheat', cta: 'Открыть «Шпаргалку»',
        h1: 'Шпаргалка команд', sub: 'Что держать под рукой после эфира.',
        rows: [['lead', 'Команды в боте:']].concat((cheat.commands || []).map(function (c) { return ['item', c.cmd + ' — ' + c.desc, '›']; }))
          .concat([['lead', 'План на две недели:']]).concat((cheat.twoWeeks || []).map(function (t, i) { return ['muted', t.replace(/^\d+\.\s*/, ''), '0' + (i + 1)]; }))
      }
    ];
  }
  function tornPath() {
    var seed = 42;
    var rand = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    var d = 'M 0 0 L 1440 0 L 1440 4 ';
    for (var x = 1440; x >= 0; x -= 8) d += 'L ' + x + ' ' + (3.2 + rand() * 3.8).toFixed(1) + ' ';
    return d + 'Z';
  }
  function renderNotes(arg) {
    var pages = notesPages();
    var p = Math.max(1, Math.min(pages.length, parseInt(arg, 10) || 1));
    var pg = pages[p - 1];
    var paper;
    if (pg.first) {
      paper =
        '<section class="paper-head">' +
          '<div class="paper-meta"><span class="paper-meta__date">Среда, 16 декабря · 12:00 МСК</span><span class="paper-meta__author">Ведёт Костя · Insight</span></div>' +
          '<h1 class="paper-h1">Свой ИИ-агент для работы</h1>' +
          '<p class="paper-sub">Личный ассистент в Telegram прямо на твоём ноутбуке — файлы, задачи, календарь и рутины.</p>' +
        '</section>' +
        '<section class="paper-hero-row">' +
          '<div class="ios-photo-frame"><img src="assets/03_v8a_1920.jpg" alt="Костя за ноутбуком на воркшопе"></div>' +
          '<aside class="ios-spec-card" aria-label="Параметры воркшопа">' +
            '<div class="spec-item"><div class="spec-kicker">Формат</div><div class="spec-value">Онлайн-воркшоп · 2 ч 15 мин</div><div class="spec-note">45 мин кейсы + 90 мин практика</div></div>' +
            '<div class="spec-item"><div class="spec-kicker">Платформа</div><div class="spec-value">macOS и Windows</div><div class="spec-note">Без кода — сборка шаг за шагом</div></div>' +
            '<div class="spec-item"><div class="spec-kicker">Итог эфира</div><div class="spec-value">Рабочий агент в Telegram</div><div class="spec-note">Запускаем прямо на твоём ноутбуке</div></div>' +
          '</aside>' +
        '</section>' +
        '<section class="paper-ruled" aria-label="Что разберём на эфире">' +
          '<div class="ruled-margin-red" aria-hidden="true"></div>' +
          '<div class="ruled-row ruled-row--lead">Что разберём на эфире:</div>' +
          '<div class="ruled-row ruled-row--item"><span class="ruled-num">01</span><span>45 мин — разбор живых кейсов из продакшена (3D, 2D и код)</span></div>' +
          '<div class="ruled-row ruled-row--item"><span class="ruled-num">02</span><span>90 мин — собираем и запускаем личного агента без кода</span></div>' +
          '<div class="ruled-row ruled-row--item"><span class="ruled-num">03</span><span>Границы и риски — что отдаём ИИ, а что держим под контролем</span></div>' +
          '<div class="ruled-row ruled-row--item"><span class="ruled-num">04</span><span>Шпаргалка команд и чек-лист настройки остаются с тобой после эфира</span></div>' +
        '</section>';
    } else {
      paper =
        '<section class="paper-head">' +
          '<div class="paper-meta"><span class="paper-meta__date">Среда, 16 декабря · 12:00 МСК</span><span class="paper-meta__author">' + esc(pg.meta) + '</span></div>' +
          '<h1 class="paper-h1">' + esc(pg.h1) + '</h1>' +
          '<p class="paper-sub">' + esc(pg.sub) + '</p>' +
        '</section>' +
        '<section class="paper-ruled paper-ruled--wrap">' +
          '<div class="ruled-margin-red" aria-hidden="true"></div>' +
          pg.rows.map(function (r) {
            if (r[0] === 'lead') return '<div class="ruled-row ruled-row--lead">' + esc(r[1]) + '</div>';
            return '<div class="ruled-row ruled-row--' + r[0] + '"><span class="ruled-num">' + esc(r[2]) + '</span><span>' + esc(r[1]) + '</span></div>';
          }).join('') +
          '<div class="ruled-row ruled-row--cta"><a class="ios-nav-btn ios-nav-btn--primary" href="' + pg.href + '">' + esc(pg.cta) + ' →</a></div>' +
        '</section>';
    }
    var next = current.talk ? nextBtn('notes').replace('metal-btn metal-btn--blue', 'ios-nav-btn ios-nav-btn--primary')
      : '<a class="ios-nav-btn ios-nav-btn--primary" href="#/cases">Кейсы →</a>';
    app.innerHTML =
      '<div class="notes-app app-shell app-notes' + (isMobile() ? ' is-mobile' : '') + '">' +
        statusBarHTML() +
        '<div class="leather-bar">' +
          '<a class="ios-nav-btn" href="#/home">← Домой</a>' +
          '<div class="leather-title">' + (isMobile() ? 'Заметки' : 'Воркшоп · Заметки') + '</div>' +
          next +
        '</div>' +
        '<div class="notes-split">' +
          '<svg class="torn-edge" viewBox="0 0 1440 10" preserveAspectRatio="none" aria-hidden="true"><path fill="#F8F0D2" stroke="#D2BE8A" stroke-width="0.7" d="' + tornPath() + '"></path></svg>' +
          '<aside class="notes-sidebar" aria-label="Разделы воркшопа">' +
            '<div class="sidebar-header">Программа · 16.12</div>' +
            pages.map(function (x, i) {
              return '<a class="note-row' + (i === p - 1 ? ' is-active' : '') + '" href="#/notes/' + (i + 1) + '"' + (i === p - 1 ? ' aria-current="page"' : '') + '>' +
                '<div class="note-row__title">' + esc(x.title) + '</div><div class="note-row__meta">' + esc(x.meta) + '</div></a>';
            }).join('') +
          '</aside>' +
          '<main class="notes-paper">' +
            '<svg class="paper-grain" aria-hidden="true"><filter id="warmPaperNoise"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0.2"/></filter><rect width="100%" height="100%" filter="url(#warmPaperNoise)"/></svg>' +
            '<div class="notes-scroll">' + paper + '</div>' +
            '<footer class="notes-footer">' +
              '<span>' + (isMobile() ? 'macOS / Windows' : 'macOS / Windows · Онлайн-воркшоп') + '</span>' +
              '<div class="notes-pager">' +
                (p > 1 ? '<a class="pager-btn" href="#/notes/' + (p - 1) + '" aria-label="Предыдущая заметка">‹</a>' : '<span class="pager-btn is-disabled" aria-hidden="true">‹</span>') +
                '<span class="pager-label">' + p + ' из ' + pages.length + '</span>' +
                (p < pages.length ? '<a class="pager-btn" href="#/notes/' + (p + 1) + '" aria-label="Следующая заметка">›</a>' : '<span class="pager-btn is-disabled" aria-hidden="true">›</span>') +
              '</div>' +
            '</footer>' +
          '</main>' +
        '</div>' +
      '</div>';
    mountStatusBars(app);
    keyHandler = function (key) {
      if (current.talk) return false;
      if (key === 'ArrowRight' && p < pages.length) { location.hash = '#/notes/' + (p + 1); return true; }
      if (key === 'ArrowLeft' && p > 1) { location.hash = '#/notes/' + (p - 1); return true; }
      return key === 'ArrowRight' || key === 'ArrowLeft';
    };
    return null;
  }

  /* ---------- Агент: сообщения + симулятор ---------- */
  function renderAgent() {
    var a = C.agent || {};
    var sims = C.simulator || [];
    var arch = a.archNodes || {};
    var archRows = ['telegram', 'bot', 'model', 'tools'].filter(function (k) { return arch[k]; }).map(function (k) {
      return cell(arch[k].title, arch[k].text);
    }).join('');
    var memRows = (a.memoryFiles || []).map(function (f) {
      return cell(f.name, f.desc).replace('ios-cell__title', 'ios-cell__title ios-cell__title--mono');
    }).join('');
    var mcpRows = (a.mcpServices || []).map(function (f) { return cell(f.name, f.desc); }).join('');
    var cmp = a.compare || {};
    function cmpCol(o, cls) {
      return '<div class="cmp-col ' + cls + '"><div class="cmp-title">' + esc(o.title) + '</div><ul>' +
        (o.points || []).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></div>';
    }
    shell('agent', isMobile() ? 'Агент' : 'Агент · как это работает',
      '<main class="app-body app-body--split">' +
        '<section class="sms-panel" aria-label="Симулятор агента">' +
          '<div class="sms-head">' + segmented('sim', sims.map(function (s, i) { return [String(i), s.label]; }), '0') + '</div>' +
          '<div class="sms-thread" aria-live="polite"></div>' +
          '<div class="sms-compose"><div class="sms-field">' + (isMobile() ? 'Задача в Telegram' : 'Задача уходит агенту в Telegram') + '</div>' +
          '<button type="button" class="sms-send" data-run>Отправить</button></div>' +
        '</section>' +
        '<section class="app-col">' +
          group('Путь одной задачи', archRows) +
          group('Память на диске', memRows, 'Агент читает эти файлы в начале каждой сессии.') +
          group('Подключённые сервисы', mcpRows) +
          (cmp.agent && cmp.webchat ? group('Агент или веб-чат', '<div class="cmp">' + cmpCol(cmp.agent, 'cmp-col--good') + cmpCol(cmp.webchat, 'cmp-col--bad') + '</div>') : '') +
        '</section>' +
      '</main>');
    var root = app.querySelector('.app-agent');
    var thread = root.querySelector('.sms-thread');
    var runBtn = root.querySelector('[data-run]');
    var timers = [];
    var simIdx = 0;
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }
    function bubble(text, who, cls) {
      var b = document.createElement('div');
      b.className = 'sms sms--' + who + (cls ? ' ' + cls : '');
      b.textContent = text;
      thread.appendChild(b);
      thread.scrollTop = thread.scrollHeight;
      return b;
    }
    function run(initialCount) {
      clearTimers();
      thread.innerHTML = '';
      var s = sims[simIdx];
      if (!s) return;
      runBtn.textContent = 'Повторить';
      bubble(s.prompt, 'out');
      var pre = Math.min(typeof initialCount === 'number' ? initialCount : 2, s.steps.length);
      var typing = null;
      for (var i = 0; i < pre; i++) {
        bubble(s.steps[i], 'in', 'sms--step');
      }
      typing = bubble('…', 'in', 'sms--typing');
      var t = 850;
      s.steps.slice(pre).forEach(function (st) {
        timers.push(setTimeout(function () {
          if (typing) typing.remove();
          bubble(st, 'in', 'sms--step');
          typing = bubble('…', 'in', 'sms--typing');
        }, t));
        t += 900;
      });
      timers.push(setTimeout(function () {
        if (typing) typing.remove();
        bubble(s.result, 'in', 'sms--result');
      }, t));
    }
    runBtn.addEventListener('click', function () { run(1); });
    root.querySelector('[data-seg="sim"]').addEventListener('click', function (e) {
      var b = e.target.closest('.ios-seg');
      if (!b) return;
      simIdx = parseInt(b.getAttribute('data-val'), 10);
      root.querySelectorAll('[data-seg="sim"] .ios-seg').forEach(function (x) {
        x.classList.toggle('is-active', x === b);
        x.setAttribute('aria-selected', x === b);
      });
      run(isMobile() ? 1 : 2);
    });
    run(isMobile() ? 1 : 2);
    return clearTimers;
  }

  /* ---------- Границы ---------- */
  function renderLimits() {
    var L = C.limits || {};
    var sec = L.security || {};
    var os = getOS();
    var human = (L.humanCards || []).map(function (h) { return cell(h.title, h.desc); }).join('');
    function list(o) { return (o && o.items || []).map(function (t, i) { return cell('0' + (i + 1), t).replace('ios-cell__title', 'ios-cell__title ios-cell__num'); }).join(''); }
    var un = sec.uninstall || {};
    var blocks = un.blocks || [];
    shell('limits', isMobile() ? 'Границы' : 'Границы и безопасность',
      '<main class="app-body app-body--grid">' +
        '<section class="app-col">' +
          group('Что остаётся за человеком', human) +
          group((sec.safeStart || {}).title, list(sec.safeStart)) +
        '</section>' +
        '<section class="app-col">' +
          group((sec.revoke || {}).title, list(sec.revoke)) +
          '<section class="ios-group-wrap"><h2 class="ios-group-header">' + esc(un.summary || 'Полное удаление') + '</h2>' +
            '<div class="ios-group ios-group--pad">' + segmented('os', [['mac', 'macOS'], ['win', 'Windows']], os) +
            '<div class="os-block">' + codeBlock((blocks[os === 'mac' ? 0 : 1] || {}).cmd || '') + '</div></div>' +
            (un.note ? '<p class="ios-group-footer">' + esc(un.note) + '</p>' : '') +
          '</section>' +
        '</section>' +
      '</main>');
    var root = app.querySelector('.app-limits');
    bindCopy(root);
    root.querySelector('[data-seg="os"]').addEventListener('click', function (e) {
      var b = e.target.closest('.ios-seg');
      if (!b) return;
      os = b.getAttribute('data-val');
      store('os', os);
      root.querySelectorAll('[data-seg="os"] .ios-seg').forEach(function (x) { x.classList.toggle('is-active', x === b); x.setAttribute('aria-selected', x === b); });
      root.querySelector('.os-block').innerHTML = codeBlock((blocks[os === 'mac' ? 0 : 1] || {}).cmd || '');
    });
    return null;
  }

  /* ---------- Промпты ---------- */
  function renderPrompts() {
    var ps = (C.launch || {}).prompts || [];
    shell('prompts', isMobile() ? 'Промпты' : 'Стартовые промпты',
      '<main class="app-body app-body--narrow">' +
        group('Скопируй и отправь своему боту', ps.map(function (p, i) {
          return '<div class="ios-cell ios-cell--prompt"><div class="ios-cell__main">' +
            '<div class="ios-cell__title"><span class="cell-num">0' + (i + 1) + '</span>' + esc(p.title) + '</div>' +
            '<div class="ios-cell__desc ios-cell__desc--quote">' + esc(p.text) + '</div></div>' +
            '<button type="button" class="metal-btn metal-btn--small" data-copy="' + esc(p.text) + '">Скопировать</button></div>';
        }).join(''), 'Промпты работают в любом боте, который собран на практике.') +
      '</main>');
    bindCopy(app.querySelector('.app-prompts'));
    return null;
  }

  /* ---------- Калькулятор часов ---------- */
  var CALC_FIELDS = [
    ['before', 'Сколько минут занимает задача сейчас', 1, 480, 35, 5],
    ['after', 'Сколько минут — с агентом', 0, 480, 7, 1],
    ['freq', 'Сколько раз в неделю', 1, 50, 4, 1],
    ['weeks', 'Горизонт расчёта, недель', 1, 52, 8, 1],
    ['setup', 'Настройка рутины, минут', 0, 600, 90, 15]
  ];
  function pluralWeeks(n) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return 'неделю';
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'недели';
    return 'недель';
  }
  function fmtHours(h) { return (Math.round(h * 10) / 10).toFixed(1).replace('.', ','); }
  function renderCalc() {
    var saved = store('calc') || {};
    var vals = {};
    CALC_FIELDS.forEach(function (f) { vals[f[0]] = typeof saved[f[0]] === 'number' ? saved[f[0]] : f[4]; });
    shell('calc', isMobile() ? 'Калькулятор' : 'Калькулятор часов',
      '<main class="app-body app-body--narrow">' +
        '<section class="calc-body">' +
          '<div class="calc-lcd" aria-live="polite"><div class="calc-lcd__label">Экономия за период</div>' +
          '<div class="calc-lcd__value" data-out="hours">0,0 ч</div>' +
          '<div class="calc-lcd__verdict" data-out="verdict"></div><div class="calc-lcd__payback" data-out="payback"></div></div>' +
          '<div class="calc-rows">' + CALC_FIELDS.map(function (f) {
            return '<div class="calc-row"><label class="calc-row__label" for="calc-' + f[0] + '">' + esc(f[1]) + '</label>' +
              '<div class="calc-stepper">' +
                '<button type="button" class="calc-key" data-step="' + f[0] + '" data-dir="-1" aria-label="Меньше">−</button>' +
                '<input class="calc-input" id="calc-' + f[0] + '" inputmode="numeric" value="' + vals[f[0]] + '" data-field="' + f[0] + '">' +
                '<button type="button" class="calc-key calc-key--plus" data-step="' + f[0] + '" data-dir="1" aria-label="Больше">+</button>' +
              '</div></div>';
          }).join('') + '</div>' +
        '</section>' +
      '</main>');
    var root = app.querySelector('.app-calc');
    function field(k) { return CALC_FIELDS.filter(function (f) { return f[0] === k; })[0]; }
    function read(k, write) {
      var f = field(k);
      var el = root.querySelector('[data-field="' + k + '"]');
      var n = parseFloat(String(el.value).replace(',', '.'));
      var v = isFinite(n) ? Math.max(f[2], Math.min(f[3], n)) : f[4];
      if (write) el.value = String(v);
      return v;
    }
    function update(write) {
      var b = read('before', write), a = read('after', write), fr = read('freq', write), w = read('weeks', write), s = read('setup', write);
      store('calc', { before: b, after: a, freq: fr, weeks: w, setup: s });
      var H = root.querySelector('[data-out="hours"]'), V = root.querySelector('[data-out="verdict"]'), P = root.querySelector('[data-out="payback"]');
      if (a >= b) {
        H.textContent = s > 0 ? '−' + fmtHours(s / 60) + ' ч' : '0,0 ч';
        V.textContent = 'Эта рутина пока не экономит время — выбери более частую задачу или упрости сценарий.';
        P.textContent = 'При таких цифрах настройка не окупается.';
        return;
      }
      var weekly = (b - a) * fr;
      var delta = (weekly * w - s) / 60;
      var pb = s === 0 ? 0 : Math.ceil(s / weekly);
      if (delta < 0) {
        H.textContent = '−' + fmtHours(-delta) + ' ч';
        V.textContent = 'За выбранный срок настройка ещё не окупится — увеличь горизонт или выбери более частую рутину.';
        P.textContent = 'Расчётный срок окупаемости: ' + pb + ' ' + pluralWeeks(pb) + '.';
      } else {
        H.textContent = (delta === 0 ? '' : '+') + fmtHours(delta) + ' ч';
        V.textContent = delta === 0 ? 'За выбранный период настройка выходит ровно в ноль.' : 'Чистая экономия за период после вычета настройки.';
        P.textContent = pb === 0 ? 'Экономия начинается с первой недели.' : 'Окупаемость настройки: примерно за ' + pb + ' ' + pluralWeeks(pb) + '.';
      }
    }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-step]');
      if (!b) return;
      var k = b.getAttribute('data-step');
      var f = field(k);
      var el = root.querySelector('[data-field="' + k + '"]');
      el.value = String(Math.max(f[2], Math.min(f[3], read(k) + f[5] * parseInt(b.getAttribute('data-dir'), 10))));
      update(false);
    });
    root.addEventListener('input', function () { update(false); });
    root.addEventListener('change', function () { update(true); });
    update(false);
    return null;
  }

  /* ---------- Мемы (Фото) ---------- */
  function renderMemes() {
    var memes = C.memes || [];
    shell('memes', isMobile() ? 'Мемы' : 'Мемы · перебивка',
      '<main class="app-body photos-body">' +
        '<div class="photos-grid">' + memes.map(function (m, i) {
          return '<button type="button" class="photo-tile" data-meme="' + i + '" aria-label="' + esc(m.headline || m.alt || 'Мем') + '">' +
            '<img src="' + esc(m.src) + '" alt="' + esc(m.alt || '') + '" loading="lazy"></button>';
        }).join('') + '</div>' +
      '</main>' +
      '<div class="lightbox" hidden role="dialog" aria-modal="true" aria-label="Просмотр мема">' +
        '<div class="lightbox__bar"><button type="button" class="lightbox__btn" data-lb="close">Готово</button>' +
        '<span class="lightbox__count"></span>' +
        '<span class="lightbox__nav"><button type="button" class="lightbox__btn" data-lb="prev" aria-label="Предыдущий">‹</button>' +
        '<button type="button" class="lightbox__btn" data-lb="next" aria-label="Следующий">›</button></span></div>' +
        '<figure class="lightbox__fig"><img alt=""><figcaption><b class="lightbox__head"></b><span class="lightbox__cap"></span></figcaption></figure>' +
      '</div>');
    var root = app.querySelector('.app-memes');
    var lb = root.querySelector('.lightbox');
    var img = lb.querySelector('img');
    var visible = [];
    var pos = -1;
    root.querySelectorAll('.photo-tile img').forEach(function (im) {
      im.addEventListener('error', function () { im.closest('.photo-tile').remove(); });
    });
    function tiles() { return Array.prototype.slice.call(root.querySelectorAll('.photo-tile')); }
    function open(i) {
      visible = tiles();
      pos = Math.max(0, Math.min(visible.length - 1, i));
      var m = memes[parseInt(visible[pos].getAttribute('data-meme'), 10)];
      img.src = m.src;
      img.alt = m.alt || '';
      lb.querySelector('.lightbox__head').textContent = m.headline || '';
      lb.querySelector('.lightbox__cap').textContent = m.caption || '';
      lb.querySelector('.lightbox__count').textContent = (pos + 1) + ' из ' + visible.length;
      lb.hidden = false;
    }
    function close() { lb.hidden = true; pos = -1; }
    root.querySelector('.photos-grid').addEventListener('click', function (e) {
      var t = e.target.closest('.photo-tile');
      if (t) open(tiles().indexOf(t));
    });
    lb.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lb]');
      if (!b) { if (e.target === lb) close(); return; }
      var a = b.getAttribute('data-lb');
      if (a === 'close') close();
      if (a === 'prev') open((pos + visible.length - 1) % visible.length);
      if (a === 'next') open((pos + 1) % visible.length);
    });
    keyHandler = function (key) {
      if (lb.hidden) {
        if (current.talk) return false;
        if (key === 'ArrowRight' || key === 'ArrowLeft') { open(0); return true; }
        return false;
      }
      if (key === 'Escape') { close(); return true; }
      if (key === 'ArrowRight') { open((pos + 1) % visible.length); return true; }
      if (key === 'ArrowLeft') { open((pos + visible.length - 1) % visible.length); return true; }
      return false;
    };
    return null;
  }

  /* ---------- Календарь ---------- */
  function renderCalendar() {
    shell('calendar', 'Календарь',
      '<main class="app-body app-body--narrow">' +
        '<section class="cal-page" aria-label="16 декабря">' +
          '<div class="cal-page__top">Среда</div>' +
          '<div class="cal-page__day">16</div>' +
          '<div class="cal-page__month">декабря 2026</div>' +
          '<div class="cal-event"><div class="cal-event__time">12:00 – 14:15 МСК</div>' +
          '<div class="cal-event__title">Свой ИИ-агент для работы</div>' +
          '<div class="cal-event__sub">Онлайн-воркшоп Insight · 45 мин кейсы + 90 мин практика</div></div>' +
          '<div class="cal-actions"><button type="button" class="metal-btn metal-btn--blue" data-ics>Добавить в календарь</button>' +
          '<a class="metal-btn" href="#/prep">Что подготовить</a></div>' +
        '</section>' +
      '</main>');
    app.querySelector('[data-ics]').addEventListener('click', function () {
      var ics = [
        'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Insight//AI Workshop//RU', 'BEGIN:VEVENT',
        'UID:insight-ai-workshop-20261216@insight', 'DTSTAMP:20261205T090000Z',
        'DTSTART:20261216T090000Z', 'DTEND:20261216T111500Z',
        'SUMMARY:Свой ИИ-агент для работы · воркшоп Insight',
        'DESCRIPTION:Онлайн-воркшоп: 45 мин кейсы + 90 мин практика без кода.',
        'END:VEVENT', 'END:VCALENDAR'
      ].join('\r\n');
      var url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
      var a = document.createElement('a');
      a.href = url;
      a.download = 'insight_16-12.ics';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    });
    return null;
  }

  /* ---------- Подготовка ---------- */
  function renderPrep() {
    var items = C.prep || [];
    var done = store('prep') || {};
    shell('prep', isMobile() ? 'Старт' : 'Подготовка за 5 минут',
      '<main class="app-body app-body--narrow">' +
        group('До начала воркшопа', items.map(function (it) {
          return '<button type="button" class="ios-cell ios-cell--check' + (done[it.key] ? ' is-done' : '') + '" data-prep="' + esc(it.key) + '" aria-pressed="' + !!done[it.key] + '">' +
            '<span class="ios-check" aria-hidden="true"></span>' +
            '<span class="ios-cell__main"><span class="ios-cell__title">' + esc(it.num + '. ' + it.title) + '</span>' +
            '<span class="ios-cell__desc">' + esc(it.desc) + '</span></span></button>';
        }).join(''), '') +
        '<p class="prep-progress" aria-live="polite"></p>' +
      '</main>');
    var root = app.querySelector('.app-prep');
    function sync() {
      var n = items.filter(function (it) { return done[it.key]; }).length;
      root.querySelector('.prep-progress').textContent = n === items.length ? 'Всё готово — увидимся 16.12 в 12:00 МСК.' : 'Готово ' + n + ' из ' + items.length;
    }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-prep]');
      if (!b) return;
      var k = b.getAttribute('data-prep');
      done[k] = !done[k];
      store('prep', done);
      b.classList.toggle('is-done', done[k]);
      b.setAttribute('aria-pressed', done[k]);
      sync();
    });
    sync();
    return null;
  }

  /* ---------- Практика (Терминал) ---------- */
  function renderPractice() {
    var P = C.practice || {};
    var steps = P.steps || [];
    var obs = P.observer || {};
    var os = getOS();
    var done = store('practice') || {};
    var mode = 'steps';
    function stepsHTML() {
      return steps.map(function (s) {
        var cmd = s.cmd ? (typeof s.cmd === 'string' ? s.cmd : s.cmd[os]) : '';
        return '<article class="step-card' + (done[s.num] ? ' is-done' : '') + '">' +
          '<header class="step-card__head"><span class="step-card__num">' + esc(s.num) + '</span><h3>' + esc(s.title) + '</h3>' +
          '<button type="button" class="ios-switch' + (done[s.num] ? ' is-on' : '') + '" data-done="' + esc(s.num) + '" role="switch" aria-checked="' + !!done[s.num] + '" aria-label="Шаг выполнен"><span></span></button></header>' +
          '<p class="step-card__desc">' + esc(s.desc) + '</p>' +
          (cmd ? codeBlock(cmd) : '') +
          (s.check ? '<p class="step-card__check"><b>Проверка.</b> ' + esc(s.check) + '</p>' : '') +
          (s.troubleshoot ? '<details class="step-card__help"><summary>Если не получилось</summary><p>' + esc(s.troubleshoot) + '</p></details>' : '') +
          '</article>';
      }).join('');
    }
    function obsHTML() {
      return '<article class="step-card"><p class="step-card__desc">' + esc(obs.intro || '') + '</p><ol class="obs-list">' +
        (obs.steps || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></article>';
    }
    shell('practice', isMobile() ? 'Практика' : 'Практика · 90 минут',
      '<main class="app-body app-body--narrow">' +
        '<div class="practice-controls">' + segmented('mode', [['steps', '8 шагов'], ['obs', 'Режим наблюдателя']], mode) +
        segmented('os', [['mac', 'macOS'], ['win', 'Windows']], os) + '</div>' +
        '<p class="practice-progress"></p>' +
        '<div class="practice-list"></div>' +
      '</main>');
    var root = app.querySelector('.app-practice');
    var list = root.querySelector('.practice-list');
    function sync() {
      list.innerHTML = mode === 'steps' ? stepsHTML() : obsHTML();
      root.querySelector('[data-seg="os"]').style.visibility = mode === 'steps' ? '' : 'hidden';
      var n = steps.filter(function (s) { return done[s.num]; }).length;
      root.querySelector('.practice-progress').textContent = mode === 'steps' ? 'Выполнено ' + n + ' из ' + steps.length : 'Можно пройти шаги дома в своём темпе';
    }
    bindCopy(root);
    root.addEventListener('click', function (e) {
      var seg = e.target.closest('.ios-seg');
      if (seg) {
        var which = seg.parentNode.getAttribute('data-seg');
        var v = seg.getAttribute('data-val');
        seg.parentNode.querySelectorAll('.ios-seg').forEach(function (x) { x.classList.toggle('is-active', x === seg); x.setAttribute('aria-selected', x === seg); });
        if (which === 'os') { os = v; store('os', os); }
        if (which === 'mode') mode = v;
        sync();
        return;
      }
      var sw = e.target.closest('[data-done]');
      if (sw) {
        var k = sw.getAttribute('data-done');
        done[k] = !done[k];
        store('practice', done);
        sync();
      }
    });
    sync();
    return null;
  }

  /* ---------- Шпаргалка (Книги) ---------- */
  function renderCheat() {
    var ch = (C.launch || {}).cheatsheet || {};
    shell('cheat', 'Шпаргалка',
      '<main class="app-body app-body--narrow">' +
        '<article class="book-page">' +
          '<h2 class="book-page__h">Команды в боте</h2>' +
          '<dl class="book-cmds">' + (ch.commands || []).map(function (c) {
            return '<div><dt>' + esc(c.cmd) + '</dt><dd>' + esc(c.desc) + '</dd></div>';
          }).join('') + '</dl>' +
          '<h2 class="book-page__h">План на две недели</h2>' +
          '<ol class="book-list">' + (ch.twoWeeks || []).map(function (t) { return '<li>' + esc(t.replace(/^\d+\.\s*/, '')) + '</li>'; }).join('') + '</ol>' +
          (ch.support ? '<p class="book-page__note">' + esc(ch.support) + '</p>' : '') +
        '</article>' +
      '</main>');
    return null;
  }

  /* ---------- роутер ---------- */
  var SCREENS = {
    home: renderHome, notes: renderNotes, cases: renderCases, agent: renderAgent, limits: renderLimits,
    prompts: renderPrompts, calc: renderCalc, memes: renderMemes, calendar: renderCalendar,
    prep: renderPrep, practice: renderPractice, cheat: renderCheat
  };
  function parse() {
    var parts = (location.hash || '').replace(/^#\/?/, '').split('/');
    var name = parts[0] || 'home';
    if (name === 'talk') {
      var n = Math.max(1, Math.min(TALK.length, parseInt(parts[1], 10) || 1));
      return { name: TALK[n - 1], arg: null, talk: n };
    }
    if (!SCREENS[name]) name = 'home';
    return { name: name, arg: parts[1] || null, talk: 0 };
  }
  function route() {
    if (typeof cleanup === 'function') { try { cleanup(); } catch (e) { /* noop */ } }
    cleanup = null;
    keyHandler = null;
    current = parse();
    cleanup = SCREENS[current.name](current.arg);
    document.body.classList.toggle('is-mobile', isMobile());
    document.body.classList.toggle('is-talk', !!current.talk);
    document.body.setAttribute('data-screen', current.name);
    var pill = document.getElementById('talk-pill');
    if (current.talk) {
      pill.hidden = false;
      document.getElementById('talk-label').textContent = current.talk + ' / ' + TALK.length;
    } else {
      pill.hidden = true;
    }
    window.scrollTo(0, 0);
  }

  document.getElementById('talk-pill').addEventListener('click', function (e) {
    var b = e.target.closest('[data-talk]');
    if (!b) return;
    var a = b.getAttribute('data-talk');
    if (a === 'prev') talkStep(-1);
    if (a === 'next') talkStep(1);
    if (a === 'exit') location.hash = '#/home';
  });

  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var key = e.key === 'Spacebar' ? ' ' : e.key;
    if (['ArrowLeft', 'ArrowRight', ' ', 'Escape'].indexOf(key) === -1) return;
    if (key === ' ' && t && (t.tagName === 'BUTTON' || t.tagName === 'A' || t.tagName === 'SUMMARY') && current.name !== 'cases') return;
    if (keyHandler && keyHandler(key)) { e.preventDefault(); return; }
    if (key === 'Escape') {
      if (current.name !== 'home') { e.preventDefault(); location.hash = '#/home'; }
      return;
    }
    if (current.talk && (key === 'ArrowRight' || key === 'ArrowLeft')) {
      e.preventDefault();
      talkStep(key === 'ArrowRight' ? 1 : -1);
    }
  });

  var mqHandler = function () { route(); };
  if (MQ.addEventListener) MQ.addEventListener('change', mqHandler); else MQ.addListener(mqHandler);
  window.addEventListener('hashchange', route);
  route();
})();
