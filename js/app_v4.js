/* ==========================================================================
   INSIGHT AI OS v7 (v5b) — 7 Apple Eras (1977->2026) + 8-Slide Mobile Deck
   Per-Slide Memes with Single-Image Zoom (ZERO Meme Gallery), Airy Visual Layer
   ========================================================================== */

(function () {
  const {
    SCREENS, UPGRADE_JOKES, MEMES_17, LEVEL_META, VIDEO_CASES,
    VIBE_IDEAS, FIVE_PROMPTS, SPHERES, BLOCKERS_TOP15,
    SARYCHEVA_EXAMPLES, OFFICIAL_LINKS
  } = window.CONTENT_V4;

  const H = window.HIGV4;

  const state = {
    screen: 1,
    level: 'C',
    // Era-specific interactive states
    calcUrgent: false,
    calcNoCall: true,
    calcAgent: true,
    ptTab: 'live',          // 'live' | 'morning' | 'evening' | 'personal'
    ptSummaryRun: false,
    ptNervesSaved: 0,
    videoIdx: 0,
    videoPlaying: false,
    showBackstage: true,
    yosTab: 'battle',       // 'battle' | 'hood'
    yosSimMode: 'agent',    // 'chat' | 'agent'
    seq6Tab: 'start',       // 'start' | 'find' | 'github'
    seqPanicChecked: false,
    vibeIdeaIdx: -1,
    tahoeTab: 'gift',       // 'gift' | 'stuck' | 'links'
    tahoeMemePick: 0,       // 0 -> m15 (mob) / m37 (desk), 1 -> m37/m39, 2 -> m39/m10
    sarychevaExIdx: 0,
    isMobile: window.innerWidth <= 768,
    modalOpen: false,
    lightboxOpen: false,
    lightboxItems: [],
    lightboxIdx: 0
  };

  try {
    const saved = localStorage.getItem('insight_v7_level');
    if (saved && ['C', 'B', 'A'].includes(saved)) state.level = saved;
  } catch (_) {}

  const stageEl = document.getElementById('stage');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const upgradeOverlay = document.getElementById('upgrade-overlay');
  const upgradeTitle = document.getElementById('upgrade-title');
  const upgradeSub = document.getElementById('upgrade-sub');
  const lightboxEl = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbCap = document.getElementById('lb-cap');
  const lbCounter = document.getElementById('lb-counter');
  const toastEl = document.getElementById('toast');

  let toastTimer = null;
  let transitionTimer = null;
  let upgradeTimer = null;

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2400);
  }

  function copyText(text, customMsg) {
    const okMsg = customMsg || 'Скопировано в буфер';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(okMsg)).catch(() => fallbackCopy(text, okMsg));
    } else {
      fallbackCopy(text, okMsg);
    }
  }

  function fallbackCopy(text, okMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast(okMsg); } catch (_) { showToast('Скопируйте вручную'); }
    document.body.removeChild(ta);
  }

  function getTransitionClass(fromScreen, toScreen) {
    if (!fromScreen || fromScreen === toScreen) return null;
    const fromEra = SCREENS[fromScreen - 1].era;
    const toEra = SCREENS[toScreen - 1].era;
    if (toEra === fromEra + 1) return `tr-${fromEra}-${toEra}`;
    if (fromEra === 6 && toEra === 7) return 'tr-6-7';
    return 'tr-quick';
  }

  function getTransitionDurationMs(trClass) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 210;
    if (trClass === 'tr-6-7') return 1420;
    if (trClass === 'tr-3-4') return 820;
    if (trClass && trClass.startsWith('tr-') && trClass !== 'tr-quick') return 720;
    return 340;
  }

  function maybeShowUpgradeOverlay(fromScreen, toScreen) {
    if (state.isMobile) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const fromEra = SCREENS[fromScreen - 1].era;
    const toEra = SCREENS[toScreen - 1].era;
    const joke = UPGRADE_JOKES[`${fromEra}-${toEra}`];
    if (!joke) return;
    upgradeTitle.textContent = joke.title;
    upgradeSub.textContent = joke.sub;
    upgradeOverlay.hidden = false;
    clearTimeout(upgradeTimer);
    upgradeTimer = setTimeout(() => { upgradeOverlay.hidden = true; }, toEra === 7 ? 700 : 520);
  }

  /* ========================================================================
     FULLSCREEN LIGHTBOX (Single Image / Meme Zoom on Click — No Gallery)
     ======================================================================== */

  function openLightbox(items, startIdx) {
    state.lightboxItems = items;
    state.lightboxIdx = Math.max(0, Math.min(items.length - 1, startIdx || 0));
    state.lightboxOpen = true;
    renderLightbox();
    lightboxEl.hidden = false;
  }

  function renderLightbox() {
    const it = state.lightboxItems[state.lightboxIdx];
    if (!it) return;
    lbImg.src = it.src;
    lbImg.alt = it.title || it.caption || 'Изображение';
    lbCap.textContent = it.caption || it.title || '';
    const multi = state.lightboxItems.length > 1;
    lbCounter.textContent = multi ? `${state.lightboxIdx + 1} / ${state.lightboxItems.length}` : (it.title || 'Просмотр');
    lightboxEl.querySelectorAll('[data-lb-step]').forEach((btn) => { btn.hidden = !multi; });
  }

  function stepLightbox(dir) {
    if (!state.lightboxOpen || state.lightboxItems.length < 2) return;
    state.lightboxIdx = (state.lightboxIdx + dir + state.lightboxItems.length) % state.lightboxItems.length;
    renderLightbox();
  }

  function closeLightbox() {
    lightboxEl.hidden = true;
    state.lightboxOpen = false;
  }

  /* ========================================================================
     SCREEN 01 — ERA 1 · APPLE II (1977)
     Airy CRT + Live Fisheye Photo + Talking-to-Computer Meme + Fun A/B/C
     ======================================================================== */

  function renderDesktopScreen1() {
    const lvl = state.level;
    const yearsHtml = H.YEARS.map((yr, idx) => {
      const target = H.ERA_TO_SCREEN[idx + 1];
      return `<button type="button" class="a2-yr-btn${idx === 0 ? ' is-now' : ''}" data-go="${target}">${idx === 0 ? '[' + yr + ']' : yr}</button>`;
    }).join(' ');

    const opts = ['C', 'B', 'A'].map((k) => {
      const sel = lvl === k;
      return `<button type="button" class="a2-opt${sel ? ' is-sel' : ''}" data-level="${k}" aria-pressed="${sel}">${sel ? '[*]' : '[ ]'} ${LEVEL_META[k].a2}</button>`;
    }).join('');

    return `
      <div class="era-apple2" data-era="1">
        <div class="era-apple2-inner">
          <div class="a2-bar">
            <span>] INSIGHT // 1977 APPLE II CRT</span>
            <nav class="a2-years" aria-label="Шкала 7 эпох">${yearsHtml}</nav>
            <span>ЭПОХА 1/7 · БЛОКИ 1–2</span>
          </div>

          <div class="a2-v5-grid">
            <div class="a2-left">
              <div style="display:flex;flex-direction:column;gap:8px;">
                <div><span class="a2-inv">СРЕДА, 16.12 · 12:00 МСК · 150 МИН · БЕЗ КОДА</span></div>
                <h1 class="a2-h1">] СВОЙ ИИ-АГЕНТ ДЛЯ РАБОТЫ<span class="a2-cursor" aria-hidden="true"></span></h1>
                <p class="a2-sub">Личный ассистент прямо на твоём ноутбуке: 40 мин живых кейсов, 90 мин практики за руку и 15 мин запуска.</p>
              </div>

              <div style="display:flex;flex-direction:column;gap:8px;">
                <div style="font-size:14px;font-weight:800;"><span class="a2-inv">ГДЕ ТЫ СЕЙЧАС?</span> (выбирай без стыда)</div>
                <div class="a2-abc-row">${opts}</div>
                <div class="a2-reply" id="a2-reply">${LEVEL_META[lvl].a2Reply}</div>
              </div>

              <div class="a2-actions">
                <button type="button" class="a2-sec-btn" data-modal="prep-5min">[+] ПОДГОТОВКА ЗА 5 МИНУТ</button>
                <button type="button" class="a2-sec-btn" data-modal="route-150">[+] МАРШРУТ 150 МИН + УСТАНОВКА</button>
              </div>
            </div>

            <div class="a2-right">
              <button type="button" class="a2-crt-card meme-trigger" data-lb-src="assets/03_v8a_1920.jpg" data-lb-cap="Живой кадр: личный ИИ-агент на ноутбуке — без магии и без кода">
                <div class="a2-crt-cap"><span>CAM_01 // ЖИВОЙ ВОРКШОП 16.12</span><span>[УВЕЛИЧИТЬ]</span></div>
                <div class="a2-crt-media">
                  <img class="meme-img-cover" src="assets/03_v8a_1920.jpg" alt="Живой кадр за ноутбуком">
                </div>
              </button>

              <button type="button" class="a2-crt-card meme-trigger" data-open-meme-idx="0">
                <div class="a2-crt-cap"><span>РЕАЛЬНОСТЬ 2026 // СЛАЙД 1</span><span>[УВЕЛИЧИТЬ]</span></div>
                <div class="a2-crt-media" style="background:#FFFFFF;">
                  <img class="meme-img-contain" src="assets/memes/06_talking_to_computer_before_now.jpg" alt="Мем: Я раньше / Я сейчас разговариваю с компьютером">
                </div>
              </button>
            </div>
          </div>

          <footer class="a2-foot">
            <span>] СЛЕДУЮЩИЙ ШАГ: 1984 MACINTOSH SYSTEM 1 — КЕЙСЫ И КАЛЬКУЛЯТОР СМЕТ</span>
            <button type="button" class="a2-cta" data-go="2">НАЧАТЬ ПУТЬ: 1984 SYSTEM 1 →</button>
          </footer>
        </div>
      </div>`;
  }

  /* ========================================================================
     SCREEN 02 — ERA 2 · MACINTOSH SYSTEM 1 (1984)
     1-bit ONLY + Fixed Newspaper Top-Crop + MacPaint Meme + 1984 Calculator
     ======================================================================== */

  function renderDesktopScreen2() {
    const lvl = state.level;
    const yrBtns = H.YEARS.map((yr, i) => {
      const target = H.ERA_TO_SCREEN[i + 1];
      return `<button type="button" class="s1-yr${i === 1 ? ' is-now' : ''}" data-go="${target}">${i < 1 ? '✓ ' : ''}${yr}</button>`;
    }).join('');
    const abcBtns = ['C', 'B', 'A'].map((k) =>
      `<button type="button" class="s1-abc-b${lvl === k ? ' is-on' : ''}" data-level="${k}">${lvl === k ? '[' + k + ']' : k}</button>`
    ).join('');

    // Fun 1984 calculator computation
    let price = 80000;
    let hours = 6;
    if (state.calcUrgent) price = Math.round(price * 3);
    if (state.calcNoCall) hours = Math.max(1, hours - 3);
    if (state.calcAgent) hours = Math.max(1, hours - 2);
    const calcNote = state.calcUrgent
      ? 'Срочность +200% учтена — агент уже собирает смету'
      : (state.calcNoCall ? 'Без лишних созвонов — чистая экономия дня' : 'Классический расчёт за один вечер');

    return `
      <div class="era-sys1" data-era="2">
        <header class="s1-menubar">
          <span style="display:inline-flex;">${H.MENU_EMBLEM_SVG}</span>
          <span>Файл</span><span>Правка</span><span>Вид</span><span>Спец.</span>
        </header>

        <aside class="s1-desk-icons" aria-hidden="true">
          <div class="s1-desk-item"><div>${H.SYS1_ICONS.disk}</div><span class="s1-desk-lbl">Воркшоп 16.12</span></div>
          <div class="s1-desk-item"><div>${H.SYS1_ICONS.trash}</div><span class="s1-desk-lbl">Корзина</span></div>
        </aside>

        <section class="s1-window s1-main-win" aria-label="Веб-кейсы и вёрстка 1984">
          <div class="s1-titlebar">
            <span class="s1-stripes"></span>
            <button type="button" class="s1-close" data-go="1" aria-label="Назад к 1977"></button>
            <span class="s1-title-txt">Блок 3 · Веб-кейсы без кода · System 1 (1984)</span>
          </div>

          <main class="s1-body">
            <div class="s1-jbar">
              <div class="s1-yr-list">${yrBtns}</div>
              <div style="display:flex;align-items:center;gap:8px;white-space:nowrap;">
                <span>Уровень:</span><span class="s1-abc-inline">${abcBtns}</span><span>· Эпоха 2/7</span>
              </div>
            </div>

            <div class="s1-head-row">
              <div>
                <h1 class="s1-h1">Сайты, сметы и газеты — обычным диалогом</h1>
                <p class="s1-sub">Три реальных кейса без программистов + ч/б классика 1984 года.</p>
              </div>
              <button type="button" class="s1-btn" data-modal="sys1-cases">Открыть детали кейсов (01–03)</button>
            </div>

            <div class="s1-visual-grid">
              <article class="s1-card">
                <div class="s1-card-k"><span>КЕЙС 02 · <a href="https://3up.works" target="_blank" rel="noopener noreferrer">3UP.WORKS</a></span><span>RU/EN</span></div>
                <button type="button" class="s1-media-wrap meme-trigger" data-lb-src="assets/3up_site_0.jpeg" data-lb-cap="Кейс 02: двуязычный сайт студии 3up.works и веб-презентации по промпту">
                  <img class="meme-img-contain s1-card-img" src="assets/3up_site_0.jpeg" alt="Сайт студии 3up.works">
                  <span class="zoom-pill">На весь экран</span>
                </button>
                <div class="s1-card-t">Сайт студии и презы по промпту</div>
              </article>

              <article class="s1-card">
                <div class="s1-card-k"><span>КЕЙС 03 · ГАЗЕТА HTML/PDF</span><span>1 ЗАПРОС</span></div>
                <button type="button" class="s1-media-wrap meme-trigger" data-lb-src="assets/danya_p27_newspaper.jpg" data-lb-cap="Кейс 03: многоколонная газета из одного текстового сообщения">
                  <img class="meme-img-contain s1-card-img" src="assets/danya_p27_newspaper.jpg" alt="Газета из одного сообщения — вся полоса без обрезки">
                  <span class="zoom-pill">На весь экран</span>
                </button>
                <div class="s1-card-t">Газета из одного сообщения</div>
              </article>

              <article class="s1-card">
                <div class="s1-card-k"><span>MACPAINT 1984 · МЕМ</span><span>1-BIT</span></div>
                <button type="button" class="s1-media-wrap meme-trigger" data-open-meme-idx="1">
                  <img class="meme-img-contain" src="assets/memes/31_replace_crypto_with_ai_decks.jpg" alt="Мем: заменить крипто на ИИ в презентациях">
                  <span class="zoom-pill">На весь экран</span>
                </button>
                <div class="s1-card-t">«Замени крипто на ИИ»</div>
              </article>
            </div>

            <!-- Interactive 1984 Estimate Calculator Gag -->
            <div class="s1-calc" aria-label="Мини-калькулятор смет 1984">
              <div>
                <div style="font-size:12px;font-weight:800;margin-bottom:5px;">КЕЙС 01 · КАЛЬКУЛЯТОР СМЕТ ЗА ВЕЧЕР (покликай тумблеры!):</div>
                <div class="s1-calc-checks">
                  <button type="button" class="s1-chk${state.calcUrgent ? ' is-on' : ''}" data-action="calc-urgent">${state.calcUrgent ? '[x]' : '[ ]'} Нужно вчера (+200%)</button>
                  <button type="button" class="s1-chk${state.calcNoCall ? ' is-on' : ''}" data-action="calc-nocall">${state.calcNoCall ? '[x]' : '[ ]'} Без созвона со всеми (−3 ч)</button>
                  <button type="button" class="s1-chk${state.calcAgent ? ' is-on' : ''}" data-action="calc-agent">${state.calcAgent ? '[x]' : '[ ]'} Собрал агент за вечер</button>
                </div>
              </div>
              <div style="text-align:right;">
                <div class="s1-calc-lcd" id="s1-calc-lcd">${price.toLocaleString('ru-RU')} ₽ · ${hours} ч</div>
                <div style="font-size:11.5px;margin-top:3px;">${calcNote}</div>
              </div>
            </div>

            <div class="s1-foot">
              <span>Дальше (1997): цвет, папки и автоматические сводки в фоне</span>
              <button type="button" class="s1-btn s1-btn--primary" data-go="3">Дальше: 1997 Platinum и сводки →</button>
            </div>
          </main>
        </section>
      </div>`;
  }

  /* ========================================================================
     SCREEN 03 — ERA 3 · MAC OS 8/9 PLATINUM (1997)
     2 Memes + Interactive SimpleText Summary + Tabs (10:00 / 19:30 / Personal)
     ======================================================================== */

  function renderDesktopScreen3() {
    const lvl = state.level;
    const yrBtns = H.YEARS.map((yr, i) => {
      const target = H.ERA_TO_SCREEN[i + 1];
      const cls = i < 2 ? 'pt-yr is-done' : (i === 2 ? 'pt-yr is-now' : 'pt-yr');
      return `<button type="button" class="${cls}" data-go="${target}">${i < 2 ? '✓ ' : ''}${yr}</button>`;
    }).join('');
    const abcBtns = ['C', 'B', 'A'].map((k) =>
      `<button type="button" class="pt-abc-b${lvl === k ? ' is-on' : ''}" data-level="${k}">${lvl === k ? '[' + k + ']' : k}</button>`
    ).join('');

    let bodyMain = '';
    if (state.ptTab === 'live') {
      bodyMain = `
        <div class="pt-v5-grid">
          <section class="pt-simpletext">
            <div>
              <span class="pt-tag">SIMPLETEXT · УТРО 10:00 И ВЕЧЕР 19:30</span>
              <h1 style="font-size:23px;font-weight:700;margin:8px 0 4px;">Агент обходит сайты и чаты сам</h1>
              <p style="font-size:13.5px;color:#333344;line-height:1.42;">Не дёргает по пустякам: приносит короткую сводку утром и вечером, а черновики ждут вашего «ок».</p>
            </div>

            <div class="pt-out-box" id="pt-summary-box">
              ${state.ptSummaryRun ? `
                <div><strong>10:01 · Готовая сводка дня (собрано за 0.4 с):</strong></div>
                <div>✓ Обновились 2 прайса — строки уже в таблице <code>vendors_2026</code>.</div>
                <div>✓ Проект «Альфа» — бриф, логотипы и правки разложены по папкам.</div>
                <div>✓ Вечер 19:30 — найдено 3 диалога без ответа, черновики ждут вашего «ок».</div>
                <div class="pt-nerves">Сэкономлено 47 минут и ${state.ptNervesSaved} нервн. кл.</div>
              ` : `
                <div style="color:#555568;">Нажмите кнопку ниже — агент за секунду разберёт прайсы, папки проекта «Альфа» и пропущенные чаты.</div>
                <div style="font-size:12.5px;color:#333344;">• Утро 10:00: прайсы подрядчиков + вводные клиентов<br>• Вечер 19:30: кто ждёт моего ответа сегодня?<br>• Личное: тренажёр Notion, билеты, английский ПН/ЧТ 18:00</div>
              `}
            </div>

            <div style="display:flex;gap:10px;align-items:center;">
              <button type="button" class="pt-btn pt-btn--default" data-action="pt-run-summary">Собрать сводку вместо меня</button>
              <button type="button" class="pt-btn" data-pt-tab="personal">Личные сценарии →</button>
            </div>
          </section>

          <div class="pt-memes-col">
            <button type="button" class="pt-pic-win meme-trigger" data-open-meme-idx="2">
              <div class="pt-pic-bar"><span>Messages 1997 — «Нет, Олег. Макет»</span><span>Увеличить</span></div>
              <div class="pt-pic-body">
                <img class="meme-img-contain" src="assets/memes/22_rule_the_world_no_oleg_layout.jpg" alt="Мем: Миром? Нет, Олег. Макет">
              </div>
            </button>

            <button type="button" class="pt-pic-win meme-trigger" data-open-meme-idx="3">
              <div class="pt-pic-bar"><span>PictureViewer — «Предки смотрят»</span><span>Увеличить</span></div>
              <div class="pt-pic-body">
                <img class="meme-img-contain" src="assets/memes/17_ancestors_lazy_to_write_prompt_clean.jpg" alt="Мем: предки смотрят как мне лень написать промпт">
              </div>
            </button>
          </div>
        </div>`;
    } else if (state.ptTab === 'morning') {
      bodyMain = `
        <div class="pt-simpletext" style="flex:1;">
          <span class="pt-tag">КЕЙС 08 · УТРЕННЯЯ СВОДКА 09:40 → 10:01 (P29)</span>
          <h2 style="font-size:21px;">Запрос: «Каждое утро в 10:00 обходи сайты подрядчиков, проверяй цены и вводные клиентов»</h2>
          <div class="pt-out-box">
            <div><strong>10:01 · Ответ агента:</strong></div>
            <div>1) Обновились 2 прайса — строки уже добавлены в таблицу <code>vendors_2026</code>.</div>
            <div>2) Проект «Альфа» — бриф, логотипы и свежие правки разложены по рабочим папкам.</div>
            <div>3) По «Бете» новых вводных нет — «напомнить в 14:00?».</div>
          </div>
          <div><button type="button" class="pt-btn" data-pt-tab="live">← Вернуться на живой стол с мемами</button></div>
        </div>`;
    } else if (state.ptTab === 'evening') {
      bodyMain = `
        <div class="pt-simpletext" style="flex:1;">
          <span class="pt-tag">ВЕЧЕРНИЙ РАЗБОР ЧАТОВ · 19:30 → 19:31 (P30)</span>
          <h2 style="font-size:21px;">Запрос: «Кто сегодня в рабочих чатах ждёт моего ответа?»</h2>
          <div class="pt-out-box">
            <div><strong>19:31 · Найдено 3 диалога без ответа:</strong></div>
            <div>1) Клиент по презентации — ждёт финальный PDF до 10:00 завтра.</div>
            <div>2) Дизайнер — уточняет, какой логотип ставим на обложку.</div>
            <div>3) Подрядчик — прислал обновлённую смету на согласование.</div>
            <div><em>Черновики ответов подготовлены, но ничего не отправлено без вашего «ок».</em></div>
          </div>
          <div><button type="button" class="pt-btn" data-pt-tab="live">← Вернуться на живой стол с мемами</button></div>
        </div>`;
    } else {
      bodyMain = `
        <div class="pt-simpletext" style="flex:1;">
          <span class="pt-tag">НЕ ТОЛЬКО РАБОТА · ЛИЧНЫЕ СЦЕНАРИИ (P31)</span>
          <h2 style="font-size:21px;">Учёба, билеты и личные привычки</h2>
          <div class="pt-out-box">
            <div><strong>1) Тренажёр из Notion:</strong> берёт конспект урока и присылает короткий тест на 5 минут.</div>
            <div><strong>2) Утренний мониторинг:</strong> билеты и рейсы, записи к врачам и регулярные оплаты.</div>
            <div><strong>3) Личные цели (английский):</strong> по полчаса в ПН и ЧТ в 18:00; если проигнорил час — агент сам возвращается с вопросом «почему?».</div>
          </div>
          <div><button type="button" class="pt-btn" data-pt-tab="live">← Вернуться на живой стол с мемами</button></div>
        </div>`;
    }

    return `
      <div class="era-platinum" data-era="3">
        <header class="pt-menubar">
          <div class="pt-mb-left">
            <span style="display:inline-flex;">${H.MENU_EMBLEM_SVG}</span>
            <span>Файл</span><span>Правка</span><span>Вид</span><span>Спец.</span><span>Справка</span>
          </div>
          <div class="pt-mb-right">
            <span>Ср, 16.12 · 12:00 МСК</span>
            <span class="pt-switcher">Finder</span>
          </div>
        </header>

        <aside class="pt-desk-icons" aria-hidden="true">
          <div class="pt-desk-top">
            <div class="pt-desk-item"><div>${H.PLATINUM_ICONS.hd}</div><span class="pt-desk-lbl">Macintosh HD</span></div>
            <div class="pt-desk-item"><div>${H.PLATINUM_ICONS.folder}</div><span class="pt-desk-lbl">Сводки 16.12</span></div>
          </div>
          <div class="pt-desk-item"><div>${H.PLATINUM_ICONS.trash}</div><span class="pt-desk-lbl">Корзина</span></div>
        </aside>

        <section class="pt-window pt-main-win" aria-label="Сводки и рутина 1997">
          <div class="pt-titlebar">
            <button type="button" class="pt-box-btn" style="position:absolute;left:4px;" data-go="2" aria-label="Назад"></button>
            <span class="pt-pinstripes"></span>
            <span class="pt-title-txt">Блок 3 · Сводки и личное · Mac OS 8.1 Platinum (1997)</span>
            <span class="pt-box-btn" style="position:absolute;right:22px;"></span>
            <span class="pt-box-btn" style="position:absolute;right:4px;"></span>
          </div>

          <div class="pt-inner">
            <main class="pt-body">
              <div class="pt-jbar">
                <div>${yrBtns}</div>
                <div style="display:flex;align-items:center;gap:6px;white-space:nowrap;">
                  <span>Уровень:</span>${abcBtns}<span>· Эпоха 3/7</span>
                </div>
              </div>

              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
                <div class="pt-tabs" role="tablist">
                  <button type="button" class="pt-tab${state.ptTab === 'live' ? ' is-active' : ''}" data-pt-tab="live">Живой стол</button>
                  <button type="button" class="pt-tab${state.ptTab === 'morning' ? ' is-active' : ''}" data-pt-tab="morning">Утро 10:00</button>
                  <button type="button" class="pt-tab${state.ptTab === 'evening' ? ' is-active' : ''}" data-pt-tab="evening">Вечер 19:30</button>
                  <button type="button" class="pt-tab${state.ptTab === 'personal' ? ' is-active' : ''}" data-pt-tab="personal">Личное</button>
                </div>
              </div>

              ${bodyMain}

              <div class="pt-foot">
                <span>Дальше (2009 Snow Leopard): <strong>4 живых видеокейса продакшена в QuickTime X</strong></span>
                <button type="button" class="pt-btn pt-btn--default" data-go="4">Дальше: 2009 Snow Leopard →</button>
              </div>
            </main>
          </div>
        </section>

        <div class="pt-control-strip" aria-label="Control Strip">
          <span>Control Strip</span><span>|</span>
          <span>Сводки 10:00 / 19:30</span>
          <span>|</span><span>Ср 16.12 · 12:00</span>
        </div>
      </div>`;
  }

  /* ========================================================================
     SCREEN 04 — ERA 4 · MAC OS X 10.6 SNOW LEOPARD (2009)
     Giant QuickTime X Player (4 real MP4s) + Backstage Memes (34 & 07)
     ======================================================================== */

  function renderDesktopScreen4() {
    const active = VIDEO_CASES[state.videoIdx];

    const tiles = VIDEO_CASES.map((vc, idx) => `
      <button type="button" class="vc-mini${idx === state.videoIdx ? ' is-active' : ''}" data-video-idx="${idx}">
        <img class="vc-thumb" src="${vc.poster}" alt="${esc(vc.title)}">
        <div>
          <div class="vc-mt">${vc.nav}</div>
          <div class="vc-ms">${vc.short}</div>
        </div>
      </button>`).join('');

    const dockItems = [
      { k: 'finder', r: true, go: 1 }, { k: 'compass', r: false, go: 2 },
      { k: 'cases', r: true, go: 4 }, { k: 'agent', r: true, go: 5 },
      { k: 'practice', r: false, go: 6 },
      { sep: true }, { k: 'folder', r: false, go: 7 }, { k: 'trash', r: false, go: 8 }
    ].map((i) => {
      if (i.sep) return '<div class="osx-dock-zebra"></div>';
      const s = H.OSX_ICONS[i.k];
      return `<button type="button" class="osx-dock-item" data-go="${i.go}" aria-label="Экран ${i.go}">${s}<div class="osx-dock-refl">${s}</div>${i.r ? '<span class="osx-dock-led"></span>' : ''}</button>`;
    }).join('');

    return `
      <div class="era-osx" data-era="4">
        <canvas class="wallpaper-canvas" data-wallpaper="aurora"></canvas>

        <header class="osx-menubar">
          <div class="osx-mb-left">
            <span style="display:inline-flex;">${H.MENU_EMBLEM_SVG}</span>
            <span class="osx-mb-app">QuickTime Player</span>
            <span>Файл</span><span>Правка</span><span>Вид</span>
          </div>
          <div class="osx-mb-right">
            <span style="display:inline-flex;">${H.WIFI_SVG}</span>
            <span>Ср, 16.12 · 12:00 МСК</span>
            <span style="display:inline-flex;">${H.SPOTLIGHT_SVG}</span>
          </div>
        </header>

        <section class="osx-window finder-cases" aria-label="4 видеокейса продакшена">
          <div class="osx-toolbar">
            <div class="osx-title-row">
              <div class="osx-traffic-lights">
                <button type="button" class="osx-tl osx-tl--close" data-go="3" aria-label="Назад"></button>
                <span class="osx-tl osx-tl--min"></span>
                <span class="osx-tl osx-tl--zoom"></span>
              </div>
              <div class="osx-win-title">Блок 3 · QuickTime X · 4 видеокейса продакшена · Snow Leopard (2009)</div>
              <div style="width:64px;"></div>
            </div>
          </div>

          <main class="fc-main">
            <div class="journey7">${H.renderJourney7HTML(4, 3, state.level)}</div>

            <div class="vc-v5-grid">
              <article class="vc-hero">
                <div class="vc-poster">
                  ${state.videoPlaying ? `
                    <video controls playsinline autoplay preload="metadata" poster="${active.poster}" src="${active.video}"></video>
                  ` : `
                    <img src="${active.poster}" alt="${esc(active.title)}">
                    <button type="button" class="vc-play" data-action="play-video" aria-label="Запустить видео ${esc(active.title)}">
                      <svg viewBox="0 0 24 24" width="26" height="26" fill="#FFF" aria-hidden="true"><polygon points="8,5 20,12 8,19"/></svg>
                    </button>
                  `}
                  <span class="vc-badge">${active.badge}</span>
                </div>
                <div class="vc-hero-bar">
                  <div>
                    <div class="vc-t">${active.title}</div>
                    <div class="vc-sub-joke">0 секунд ручного рендера в три часа ночи · ${active.desc}</div>
                  </div>
                  <button type="button" class="btn-copy-sm" style="background:#3F71A8;white-space:nowrap;" data-modal="video-a">Техдетали (A)</button>
                </div>
              </article>

              <div class="vc-side">
                ${tiles}
                <div class="vc-backstage-box">
                  <div style="display:flex;align-items:center;justify-content:space-between;font-size:11.5px;font-weight:700;color:#223142;">
                    <span>За кулисами (клик → полный экран)</span>
                    <button type="button" style="color:#005AC2;text-decoration:underline;font-weight:700;" data-action="toggle-backstage">${state.showBackstage ? 'Свернуть' : 'Показать'}</button>
                  </div>
                  ${state.showBackstage ? `
                    <div class="vc-bs-imgs">
                      <button type="button" class="vc-bs-tile meme-trigger" data-open-meme-idx="4">
                        <img class="meme-img-contain" src="assets/memes/34_works_but_makes_sad_noises.jpg" alt="Works, but makes Sad Noises">
                      </button>
                      <button type="button" class="vc-bs-tile meme-trigger" data-open-meme-idx="5">
                        <img class="meme-img-contain" src="assets/memes/07_claude_reviews_own_code.jpg" alt="Агент проверяет сам себя">
                      </button>
                    </div>` : ''}
                </div>
              </div>
            </div>

            <div class="fc-foot">
              <span>Дальше (2014 Yosemite): <strong>Баттл «Веб-чат vs Свой агент» и 2 мема про память</strong></span>
              <button type="button" class="aqua-btn--default" data-go="5">Дальше: 2014 Yosemite — баттл →</button>
            </div>
          </main>

          <footer class="osx-statusbar">Эпоха 4/7 · Mac OS X 10.6 Snow Leopard · 4 реальных видео MP4 · Среда, 16.12 · 12:00 МСК</footer>
        </section>

        <nav class="osx-dock-wrap" aria-label="3D Glass Dock">
          <div class="osx-dock-shelf"><div class="osx-dock-plane"></div><div class="osx-dock-edge"></div></div>
          <div class="osx-dock-items">${dockItems}</div>
        </nav>
      </div>`;
  }

  /* ========================================================================
     SCREEN 05 — ERA 5 · OS X 10.10 YOSEMITE (2014)
     Visual Split-Battle Simulator + 2 Big Memes (01 & 02) + "Под капотом" Tab
     ======================================================================== */

  function renderDesktopScreen5() {
    const dockItems = [
      { k: 'finder', r: true, go: 1 }, { k: 'safari', r: false, go: 2 },
      { k: 'agent', r: true, go: 5 }, { k: 'notes', r: false, go: 6 },
      { k: 'terminal', r: true, go: 7 },
      { sep: true }, { k: 'folder', r: false, go: 8 }, { k: 'trash', r: false, go: 8 }
    ].map((i) => {
      if (i.sep) return '<div class="yos-dock-sep"></div>';
      return `<button type="button" class="yos-dock-item" data-go="${i.go}" aria-label="Экран ${i.go}">${H.YOSEMITE_ICONS[i.k]}${i.r ? '<span class="yos-dock-dot"></span>' : ''}</button>`;
    }).join('');

    let mainContent = '';
    if (state.yosTab === 'battle') {
      const isChat = state.yosSimMode === 'chat';
      mainContent = `
        <div class="yos-v5-grid">
          <section class="yos-sim-card">
            <div>
              <div style="font-size:11.5px;font-weight:700;color:#0B58B8;margin-bottom:4px;">ИНТЕРАКТИВНЫЙ БАТТЛ · ПОПРОСИ СДЕЛАТЬ ОДНУ ЗАДАЧУ</div>
              <h1 style="font-size:22px;font-weight:700;color:#181C22;margin-bottom:8px;">Веб-чат vs Свой агент</h1>
              <div class="yos-seg" role="group" aria-label="Выбор участника баттла">
                <button type="button" class="yos-seg-btn${isChat ? ' is-on' : ''}" data-yos-sim="chat">Обычный веб-чат</button>
                <button type="button" class="yos-seg-btn${!isChat ? ' is-on' : ''}" data-yos-sim="agent">Свой агент</button>
              </div>
            </div>

            <div class="yos-chat-feed" id="yos-sim-feed">
              <div class="yos-bub is-user">«Разбери 5 PDF от клиента, обнови смету и подготовь черновик письма»</div>
              ${isChat ? `
                <div class="yos-bub is-bad"><strong>Веб-чат:</strong> «Напомните контекст проекта, я всё забыл с прошлого диалога».</div>
                <div class="yos-bub is-bad"><strong>Веб-чат:</strong> «Прикрепите все 5 PDF руками и скопируйте старую смету сюда текстом».</div>
                <div class="yos-bub is-bad"><strong>Веб-чат:</strong> «Готово! Теперь скопируйте ответ обратно в таблицу и в почту».</div>
              ` : `
                <div class="yos-bub is-good">✓ Прочитал правила в <code>~/my-agent/AGENTS.md</code> и 5 PDF прямо с диска.</div>
                <div class="yos-bub is-good">✓ Собрал обновлённую смету и разложил файлы по папкам за 20 секунд.</div>
                <div class="yos-bub is-good">✓ Показал черновик письма и ждёт вашего «ок» — без спроса ничего не шлёт.</div>
              `}
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;color:#48515E;border-top:1px solid #E2E7F0;padding-top:9px;">
              <span><strong>5 границ человека:</strong> идея, вкус, правила, «ок», NDA.</span>
              <button type="button" style="color:#0B58B8;font-weight:700;text-decoration:underline;" data-yos-tab="hood">Под капотом →</button>
            </div>
          </section>

          <div class="yos-memes-col">
            <button type="button" class="yos-prev-card meme-trigger" data-open-meme-idx="6">
              <div class="yos-prev-head"><span>Preview — Агент реально нажимает кнопки</span><span style="color:#0B58B8;">Увеличить</span></div>
              <div class="yos-prev-body">
                <img class="meme-img-contain" src="assets/memes/01_ai_agent_quit_chrome_clean.jpg" alt="Мем: агент искал хату и отрубил себе Chrome">
              </div>
            </button>

            <button type="button" class="yos-prev-card meme-trigger" data-open-meme-idx="7">
              <div class="yos-prev-head"><span>Preview — Зачем внешняя память на диске</span><span style="color:#0B58B8;">Увеличить</span></div>
              <div class="yos-prev-body">
                <img class="meme-img-contain" src="assets/memes/02_context_management_book_clean.jpg" alt="Мем: Как управлять контекстом, не привлекая внимания санитаров">
              </div>
            </button>
          </div>
        </div>`;
    } else {
      mainContent = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;flex:1;min-height:0;overflow-y:auto;">
          <div class="modal-row">
            <strong>4 категории задач (P09–P13)</strong>
            <span>1) Презентации, отчёты, PDF нужного веса. 2) Вводные клиентов и раскладка по папкам. 3) Сайты, прайсы и свод в таблицу. 4) Шаблонная рутина и сводки по расписанию.</span>
          </div>
          <div class="modal-row">
            <strong>5 честных границ (P32)</strong>
            <span>1) Идея и стратегия. 2) Вкус и финальный взгляд. 3) Понятные правила на входе. 4) Внешние действия только после «ок». 5) NDA и локальные файлы.</span>
          </div>
          <div class="modal-row">
            <strong>4 звена и чистая «голова» (P14–P19)</strong>
            <span>Папка <code>~/my-agent</code> → <code>CLAUDE.md</code> + <code>AGENTS.md</code> → модель (Claude Code / Codex / Gemini CLI) → файлы и MCP (Браузер, Figma, Notion, Диск). Концепция памяти: <code>state.md</code>, <code>history.db</code>, <code>facts/</code> — выдаём строго чистую голову без Telegram-моста на старте.</span>
          </div>
          <div class="modal-row">
            <strong>Что ставит установщик и куда расти (P20, P05–P06)</strong>
            <span>ZIP <code>insight-agent-starter</code> без git + диагностика <code>check.sh/ps1</code> (повторный запуск не трёт правки). Опционально потом: Python, FFmpeg, локальный Whisper, планировщик, собственный бот и чтение рабочих чатов с «ок».</span>
          </div>
        </div>`;
    }

    return `
      <div class="era-yosemite" data-era="5">
        <canvas class="wallpaper-canvas" data-wallpaper="yosemite"></canvas>

        <header class="yos-menubar">
          <div class="osx-mb-left">
            <span style="display:inline-flex;">${H.MENU_EMBLEM_SVG}</span>
            <span class="osx-mb-app">Агент</span>
            <span>Баттл</span><span>Под капотом</span>
          </div>
          <div class="osx-mb-right">
            <span style="display:inline-flex;">${H.WIFI_SVG}</span>
            <span>Ср, 16.12 · 12:00 МСК</span>
            <span style="display:inline-flex;">${H.SPOTLIGHT_SVG}</span>
          </div>
        </header>

        <section class="yos-window yos-win" aria-label="Веб-чат vs Свой агент">
          <div class="yos-toolbar">
            <div class="yos-tl-row">
              <button type="button" class="yos-tl yos-tl--close" data-go="4" aria-label="Назад"></button>
              <span class="yos-tl yos-tl--min"></span>
              <span class="yos-tl yos-tl--zoom"></span>
            </div>
            <div style="font-size:13px;font-weight:600;color:#262626;">Блоки 4–5 · Баттл «Веб-чат vs Агент» · OS X Yosemite (2014)</div>
            <div class="era-tabs" style="padding:2px;">
              <button type="button" class="era-tab${state.yosTab === 'battle' ? ' is-active' : ''}" style="height:26px;" data-yos-tab="battle">Баттл</button>
              <button type="button" class="era-tab${state.yosTab === 'hood' ? ' is-active' : ''}" style="height:26px;" data-yos-tab="hood">Под капотом</button>
            </div>
          </div>

          <main class="yos-main">
            <div class="journey7">${H.renderJourney7HTML(5, 4, state.level)}</div>
            ${mainContent}
            <div class="y-foot">
              <span>Дальше (2024 Sequoia): <strong>Снимаем страх терминала и ставим свой первый навык</strong></span>
              <button type="button" class="yos-primary-btn" data-go="6">Дальше: 2024 Sequoia — практика →</button>
            </div>
          </main>
        </section>

        <nav class="yos-dock" aria-label="2D Flat Dock">${dockItems}</nav>
      </div>`;
  }

  /* ========================================================================
     SCREEN 06 — ERA 6 · MACOS 15 SEQUOIA (2024) — PRACTICE & FIND SKILL
     Chicken Console Meme (12) + Mini Terminal Meme (13) + 3 Clean Tabs + Gag
     ======================================================================== */

  function renderDesktopScreen6() {
    const lvl = state.level;
    const startCmd = 'mkdir -p ~/my-agent && cd ~/my-agent && ./setup/check.sh';
    const dockItems = [
      { k: 'finder', r: true, go: 1 }, { k: 'agent', r: true, go: 5 },
      { k: 'cases', r: false, go: 4 }, { k: 'practice', r: true, go: 6 },
      { k: 'prompts', r: false, go: 7 },
      { sep: true }, { k: 'folder', r: false, go: 8 }, { k: 'trash', r: false, go: 8 }
    ].map((i) => {
      if (i.sep) return '<div class="bs-dock-sep"></div>';
      return `<button type="button" class="bs-dock-item" data-go="${i.go}" aria-label="Экран ${i.go}">${H.SQUIRCLE_ICONS[i.k]}${i.r ? '<span class="bs-dock-dot"></span>' : ''}</button>`;
    }).join('');

    let tabBody = '';
    if (state.seq6Tab === 'start') {
      tabBody = `
        <div class="seq-memes-2">
          <button type="button" class="seq-ql-card meme-trigger" data-open-meme-idx="8">
            <div class="seq-ql-media">
              <img class="meme-img-contain" src="assets/memes/12_chicken_console_run_claude.jpg" alt="Петух за пультом: а пофиг, всё равно запущу клод">
              <span class="zoom-pill">На весь экран</span>
            </div>
            <div class="seq-ql-cap">1. Снимаем страх терминала за 5 секунд</div>
          </button>

          <button type="button" class="seq-ql-card meme-trigger" data-open-meme-idx="9">
            <div class="seq-ql-media">
              <img class="meme-img-contain" src="assets/memes/13_claude_code_mini_terminal.jpg" alt="Welcome to Claude Code: Заработай миллион и не делай никаких ошибок">
              <span class="zoom-pill">На весь экран</span>
            </div>
            <div class="seq-ql-cap">2. Ожидание vs рабочие правила в AGENTS.md</div>
          </button>
        </div>

        <div class="seq-cmd-row">
          <span><strong>Терминал (Mac / PowerShell):</strong> ${esc(startCmd)}</span>
          <button type="button" class="copy-pill" data-copy-fun="${esc(startCmd)}">Скопировать команду</button>
        </div>

        <div class="seq-panic-row">
          <label class="seq-panic-label">
            <input type="checkbox" ${state.seqPanicChecked ? 'checked' : ''} data-action="toggle-panic">
            <span>Я не программист, мне страшно</span>
          </label>
          <span>${state.seqPanicChecked
            ? 'Спокойно! Нажми Cmd+Пробел → набери «Терминал» → вставь 1 строку выше → Enter. Ничего сломать нельзя!'
            : 'Ставится ZIP без git в ~/my-agent · вход: claude login / codex login · профиль в AGENTS.md'}</span>
        </div>`;
    } else if (state.seq6Tab === 'find') {
      const searchPrompt = 'Найди 3 открытых навыка на GitHub под задачу [моя задача], проверь по чек-листу безопасности и объясни плюсы каждого';
      tabBody = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;flex:1;min-height:0;overflow-y:auto;">
          <div class="modal-row">
            <strong>Проверенные каталоги навыков (2026)</strong>
            <span><a href="https://github.com/anthropics/skills" target="_blank" rel="noopener noreferrer">anthropics/skills</a> · <a href="https://agentskills.io/home" target="_blank" rel="noopener noreferrer">agentskills.io</a> · <a href="https://www.skills.sh/" target="_blank" rel="noopener noreferrer">skills.sh</a> (тройной аудит Gen + Socket + Snyk) · <a href="https://github.com/openai/plugins" target="_blank" rel="noopener noreferrer">openai/plugins</a> (не openai/skills!).</span>
          </div>
          <div class="modal-row">
            <strong>60-секундный светофор безопасности</strong>
            <span>Пустая папка <code>scripts/</code> не гарантирует безопасность — угрозы живут и в тексте <code>SKILL.md</code>; звёзды на GitHub ≠ доверие; первый прогон — на черновой папке.</span>
          </div>
          <div class="modal-row">
            <strong>Установка на 3 уровнях (C / B / A)</strong>
            <span><strong>C (веб):</strong> включить Code execution and file creation, загрузить <code>.zip</code> с папкой <code>my-skill/SKILL.md</code>.<br><strong>B (чат):</strong> перенести лучший промпт в навык.<br><strong>A (CLI):</strong> <code>npx skills add ... --copy</code> + тест-кейс.</span>
          </div>
          <div class="modal-row">
            <strong>Свой навык («запомни как скилл») + 5 промптов</strong>
            <span>Примеры: сборка PDF до 15 МБ · сбор вводных клиента · чек-лист правок · раскладка файлов по папкам.</span>
            <div class="modal-actions">
              <button type="button" class="btn-copy-sm" data-copy-fun="${esc(searchPrompt)}">Скопировать промпт поиска</button>
              <button type="button" class="btn-copy-sm" style="background:#181C24;" data-modal="five-prompts">Все 5 промптов →</button>
            </div>
          </div>
        </div>`;
    } else {
      tabBody = `
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;flex:1;min-height:0;">
          <div class="modal-row">
            <strong>Уровень C · GitHub без git (браузер)</strong>
            <span>Нажмите <strong>Use this template → Private</strong> (без галочки <code>Include all branches</code>). Загружайте файлы через <strong>Add file → Upload files</strong> (до 100 файлов / 25 МБ). В браузере <code>.gitignore</code> не работает — включите скрытые файлы (<code>Cmd+Shift+.</code>) и проверьте папку глазами!</span>
          </div>
          <div class="modal-row">
            <strong>Уровень B · GitHub Desktop</strong>
            <span>Откройте <code>~/my-agent</code> в GitHub Desktop и нажимайте две кнопки: <strong>Commit</strong> и <strong>Push</strong>. Перенос на новый компьютер: <strong>Code → Download ZIP</strong>.</span>
          </div>
          <div class="modal-row">
            <strong>Уровень A · Безопасность и 2FA</strong>
            <span>Включите 2FA. Бесплатный GitHub Push Protection работает только в публичных (Public) репо. Если ключ утёк в приватный репо — сначала перевыпустите ключ у сервиса, потом удалите репо целиком и создайте заново.</span>
            <a href="https://docs.github.com/en/repositories" target="_blank" rel="noopener noreferrer">Справка GitHub →</a>
          </div>
        </div>`;
    }

    return `
      <div class="era-sequoia" data-era="6">
        <canvas class="wallpaper-canvas" data-wallpaper="sequoia"></canvas>

        <header class="seq-menubar">
          <div class="osx-mb-left">
            <span style="display:inline-flex;">${H.MENU_EMBLEM_SVG}</span>
            <span style="font-weight:700;">Практика</span>
            <span>Терминал</span><span>Навыки</span><span>GitHub</span>
          </div>
          <div class="osx-mb-right">
            <span style="display:inline-flex;">${H.WIFI_SVG}</span>
            <span style="display:inline-flex;">${H.SPOTLIGHT_SVG}</span>
            <span style="display:inline-flex;">${H.CONTROL_CENTER_SVG}</span>
            <span>Ср, 16.12 · 12:00 МСК</span>
          </div>
        </header>

        <section class="seq-window seq-win" aria-label="Практика: терминал, свой навык и GitHub">
          <main class="seq-main">
            <div style="display:flex;align-items:center;gap:12px;">
              <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                <button type="button" style="width:12px;height:12px;border-radius:50%;background:#FF5F57;" data-go="5" aria-label="Назад"></button>
                <span style="width:12px;height:12px;border-radius:50%;background:#FEBC2E;"></span>
                <span style="width:12px;height:12px;border-radius:50%;background:#28C840;"></span>
              </div>
              <div class="journey7" style="flex:1;">${H.renderJourney7HTML(6, 6, lvl)}</div>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <div>
                <h1 style="font-size:24px;font-weight:600;color:#1D1D1F;">Практика за руку — без страха терминала</h1>
              </div>
              <div class="era-tabs" role="tablist">
                <button type="button" class="era-tab${state.seq6Tab === 'start' ? ' is-active' : ''}" data-seq6-tab="start">1. Старт в терминале</button>
                <button type="button" class="era-tab${state.seq6Tab === 'find' ? ' is-active' : ''}" data-seq6-tab="find">2. Найти свой навык</button>
                <button type="button" class="era-tab${state.seq6Tab === 'github' ? ' is-active' : ''}" data-seq6-tab="github">3. Сохранить на GitHub (без git)</button>
              </div>
            </div>

            ${tabBody}

            <div class="seq-foot">
              <span>Дальше в Sequoia: <strong>7 сфер задач (плитками) и кнопка «Не нажимай эту кнопку»</strong></span>
              <button type="button" class="seq-primary-btn" data-go="7">Дальше: 7 сфер и челлендж →</button>
            </div>
          </main>
        </section>

        <nav class="seq-dock" aria-label="Sequoia Dock">${dockItems}</nav>
      </div>`;
  }

  /* ========================================================================
     SCREEN 07 — ERA 6 · MACOS 15 SEQUOIA (2024) — 7 SPHERES + RED BUTTON GAG!
     Director Photo (01_cover_calm_director.png) + Beckham (32) + RED BUTTON
     ======================================================================== */

  function renderDesktopScreen7() {
    const lvl = state.level;
    const dockItems = [
      { k: 'finder', r: true, go: 1 }, { k: 'agent', r: true, go: 5 },
      { k: 'cases', r: false, go: 4 }, { k: 'practice', r: true, go: 6 },
      { k: 'prompts', r: true, go: 7 },
      { sep: true }, { k: 'folder', r: false, go: 8 }, { k: 'trash', r: false, go: 8 }
    ].map((i) => {
      if (i.sep) return '<div class="bs-dock-sep"></div>';
      return `<button type="button" class="bs-dock-item" data-go="${i.go}" aria-label="Экран ${i.go}">${H.SQUIRCLE_ICONS[i.k]}${i.r ? '<span class="bs-dock-dot"></span>' : ''}</button>`;
    }).join('');

    const tiles = SPHERES.map((sp) => `
      <button type="button" class="s7-tile" data-modal="sphere:${sp.id}">
        <span>${sp.time}</span>
        <strong>${sp.num.split(' · ')[1]}</strong>
      </button>`).join('');

    const currentIdea = state.vibeIdeaIdx >= 0 ? VIBE_IDEAS[state.vibeIdeaIdx] : null;

    return `
      <div class="era-sequoia" data-era="6">
        <canvas class="wallpaper-canvas" data-wallpaper="sequoia"></canvas>

        <header class="seq-menubar">
          <div class="osx-mb-left">
            <span style="display:inline-flex;">${H.MENU_EMBLEM_SVG}</span>
            <span style="font-weight:700;">7 сфер и челлендж</span>
            <span>Задачи 10–20 мин</span><span>Вайбкодинг</span>
          </div>
          <div class="osx-mb-right">
            <span style="display:inline-flex;">${H.WIFI_SVG}</span>
            <span style="display:inline-flex;">${H.SPOTLIGHT_SVG}</span>
            <span style="display:inline-flex;">${H.CONTROL_CENTER_SVG}</span>
            <span>Ср, 16.12 · 12:00 МСК</span>
          </div>
        </header>

        <section class="seq-window seq-win" aria-label="7 сфер задач и вайбкодинг-челлендж">
          <main class="seq-main">
            <div style="display:flex;align-items:center;gap:12px;">
              <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                <button type="button" style="width:12px;height:12px;border-radius:50%;background:#FF5F57;" data-go="6" aria-label="Назад"></button>
                <span style="width:12px;height:12px;border-radius:50%;background:#FEBC2E;"></span>
                <span style="width:12px;height:12px;border-radius:50%;background:#28C840;"></span>
              </div>
              <div class="journey7" style="flex:1;">${H.renderJourney7HTML(6, 8, lvl)}</div>
            </div>

            <div class="s7-v5-grid">
              <div class="s7-left">
                <div>
                  <h1 style="font-size:23px;font-weight:600;color:#1D1D1F;margin-bottom:2px;">Ты управляешь мини-агентами — выбери сферу</h1>
                  <p style="font-size:13px;color:#464F5C;">Кликни любую из 7 сфер: внутри готовый промпт на 10–20 мин под твой уровень (C / B / A) и правило обезличивания ПДн.</p>
                </div>

                <button type="button" class="s7-dir-box meme-trigger" data-lb-src="assets/01_cover_calm_director.png" data-lb-cap="Режиссёр и мини-агенты за столом: 7 сфер рабочих и личных задач">
                  <img class="meme-img-cover" src="assets/01_cover_calm_director.png" alt="Режиссёр управляет мини-агентами за столом">
                  <span class="zoom-pill">На весь экран</span>
                </button>

                <div class="s7-tiles">
                  ${tiles}
                  <button type="button" class="s7-tile" style="background:#EEF6FF;border-color:#93C5FD;" data-modal="five-prompts">
                    <span>Шпаргалка</span>
                    <strong>5 промптов →</strong>
                  </button>
                </div>
              </div>

              <div class="s7-right">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span style="font-size:12px;font-weight:700;color:#005AC2;">БЛОК 9 · ВАЙБКОДИНГ-ЧЕЛЛЕНДЖ (15–20 МИН В ЭФИРЕ)</span>
                </div>

                <button type="button" class="s7-beckham-wrap meme-trigger" data-open-meme-idx="10">
                  <img class="meme-img-contain" src="assets/memes/32_ai_app_2_hours_dont_click_button.jpg" alt="Бекхэм: Я собрала приложение за 2 часа — Не нажимай эту кнопку!">
                  <span class="zoom-pill">На весь экран</span>
                </button>

                ${currentIdea ? `
                  <div class="s7-idea-box" id="vibe-idea-box">
                    <div><strong>Ну вот, нажал(а) — и ничего не сломалось!</strong> Держи идею на 15 минут: <strong>${currentIdea.name}</strong></div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                      <button type="button" class="btn-copy-sm" data-copy-fun="${esc(currentIdea.prompt)}">Скопировать промпт</button>
                      <button type="button" class="btn-copy-sm" style="background:#181C24;" data-action="red-button">Ещё идею ↻</button>
                    </div>
                  </div>
                ` : `
                  <button type="button" class="red-gag-btn" id="red-gag-btn" data-action="red-button">Не нажимай эту кнопку</button>
                `}
              </div>
            </div>

            <div class="seq-foot">
              <span>Кульминационный апгрейд (<strong>1.4 с</strong>): <strong>macOS 26 Tahoe Liquid Glass</strong> — подарок Сарычевой и 3 шага</span>
              <button type="button" class="seq-primary-btn" data-go="8">Челлендж готов · Перейти в Liquid Glass 2026 →</button>
            </div>
          </main>
        </section>

        <nav class="seq-dock" aria-label="Sequoia Dock">${dockItems}</nav>
      </div>`;
  }

  /* ========================================================================
     SCREEN 08 — ERA 7 · MACOS 26 TAHOE LIQUID GLASS (2026)
     Inspiring Memes (15 + switcher 37/39/10 — NO 03_v8a_1920 repeat!) + 3 Steps + Gift
     STRICTLY OPAQUE CONTENT LAYER (backdrop-filter: none !important)
     ======================================================================== */

  function renderDesktopScreen8() {
    const lvl = state.level;
    const finalMemes = [
      { idx: 12, label: 'Ответственность', src: 'assets/memes/37_hire_human_criminal_liability.jpg' },
      { idx: 13, label: 'Война с машинами', src: 'assets/memes/39_war_against_machines_air_fryer.jpg' },
      { idx: 15, label: 'Made with Claude', src: 'assets/memes/10_remove_made_with_claude.jpg' }
    ];
    const pickedMeme = finalMemes[state.tahoeMemePick] || finalMemes[0];

    let calCells = ['П','В','С','Ч','П','С','В'].map((d) => `<span style="color:#555">${d}</span>`).join('') + '<span></span>';
    for (let d = 1; d <= 27; d++) calCells += `<span class="${d === 16 ? 'w-cal-today' : ''}">${d}</span>`;

    const dockItems = [
      { k: 'finder', r: true, go: 1 }, { k: 'agent', r: true, go: 5 },
      { k: 'cases', r: false, go: 4 }, { k: 'practice', r: true, go: 6 },
      { k: 'prompts', r: true, go: 7 },
      { k: 'calc', r: false, modal: 'calc-links' }, { sep: true },
      { k: 'folder', r: false, modal: 'gift' }, { k: 'trash', r: false, go: 8 }
    ].map((i) => {
      if (i.sep) return '<div class="tahoe-dock-sep"></div>';
      const attr = i.modal ? `data-modal="${i.modal}" aria-label="Открыть"` : `data-go="${i.go}" aria-label="Экран ${i.go}"`;
      return `<button type="button" class="tahoe-dock-item" ${attr}>${H.TAHOE_ICONS[i.k]}${i.r ? '<span class="tahoe-dock-dot"></span>' : ''}</button>`;
    }).join('');

    let tabBody = '';
    if (state.tahoeTab === 'gift') {
      tabBody = `
        <div class="t-v5-media">
          <button type="button" class="tahoe-content-card t-photo-card meme-trigger" data-open-meme-idx="11">
            <div class="t-photo-wrap" style="background:#00579E;">
              <img class="meme-img-contain" src="assets/memes/15_if_scared_do_it_scared_clean.jpg" alt="Если страшно делать — делай испуганно">
              <span class="zoom-pill">На весь экран</span>
            </div>
            <div style="font-size:13px;font-weight:700;color:#1D1D1F;">Если страшно — делай испуганно · Материалы остаются у команды</div>
          </button>

          <div class="tahoe-content-card t-photo-card">
            <button type="button" class="t-photo-wrap meme-trigger" style="background:#FFFFFF;" data-open-meme-idx="${pickedMeme.idx}">
              <img class="meme-img-contain" src="${pickedMeme.src}" alt="${esc(pickedMeme.label)}">
              <span class="zoom-pill">На весь экран</span>
            </button>
            <div class="t-mini-pills">
              ${finalMemes.map((fm, idx) => `<button type="button" class="t-mini-pill${idx === state.tahoeMemePick ? ' is-on' : ''}" data-tahoe-meme="${idx}">${fm.label}</button>`).join('')}
            </div>
          </div>
        </div>

        <div>
          <div style="font-size:12px;font-weight:700;color:#1D1D1F;margin-bottom:6px;">Твой конкретный следующий шаг прямо сегодня (под твой уровень):</div>
          <div class="steps-3">
            <div class="s3-card${lvl === 'C' ? ' is-sel-lvl' : ''}"><strong>Для C (новичок · 5 мин)</strong>Поставить insight-agent-starter одной командой, заполнить 3 строки в AGENTS.md и пройти 1 сферу.</div>
            <div class="s3-card${lvl === 'B' ? ' is-sel-lvl' : ''}"><strong>Для B (веб-чат · 15 мин)</strong>Перевести 1 ручной цикл (разбор PDF / писем) на папку ~/my-agent и сохранить первое правило.</div>
            <div class="s3-card${lvl === 'A' ? ' is-sel-lvl' : ''}"><strong>Для A (свой агент · 20 мин)</strong>Подключить открытый MCP-коннектор и поставить задачу по расписанию с контролем «ок».</div>
          </div>
        </div>`;
    } else if (state.tahoeTab === 'stuck') {
      tabBody = `
        <div style="display:flex;flex-direction:column;gap:8px;flex:1;min-height:0;overflow-y:auto;">
          <div class="tahoe-content-card" style="padding:12px 14px;">
            <strong>4 команды на каждый день (P43):</strong> <code>/compact</code> · <code>/clear</code> · <code>/new</code> · <code>/stop</code> · «Запомни, что…» · «Мы это обсуждали?».<br>
            <strong>Обходы сбоев:</strong> запасной ZIP + ручной путь · PowerShell (<code>Set-ExecutionPolicy -Scope Process RemoteSigned</code>) · диагностика <code>setup/check.sh</code> / <code>check.ps1</code>.
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            ${BLOCKERS_TOP15.slice(0, 8).map((b) => `<div class="modal-row"><strong>${b.n}. ${b.title}</strong><span style="font-size:12px;">${b.fix}</span></div>`).join('')}
          </div>
          <div><button type="button" class="btn-copy-sm" data-modal="blockers">Открыть все 15 сбоев + шпаргалку ведущего →</button></div>
        </div>`;
    } else {
      tabBody = `
        <div style="display:flex;flex-direction:column;gap:10px;flex:1;min-height:0;overflow-y:auto;">
          <div class="tahoe-content-card" style="padding:12px 14px;">
            <strong>Подарок (CC BY 4.0):</strong> Навык редактуры — <a href="https://github.com/N1arko/redaktura-skills" target="_blank" rel="noopener noreferrer">github.com/N1arko/redaktura-skills</a> (v0.4.0, 6 навыков, 0 скриптов). Авторы: Людмила Сарычева, Никита Архипов — <a href="https://gladlax.ru" target="_blank" rel="noopener noreferrer">gladlax.ru</a>.<br>
            <strong>2 недели пилота:</strong> 1 рутина → замер «до» → 2 недели → калькулятор часов.
            <div style="margin-top:8px;"><button type="button" class="btn-copy-sm" data-modal="calc-links">Открыть калькулятор часов →</button></div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            ${OFFICIAL_LINKS.map((g) => `<div class="modal-row"><strong>${g.group}</strong>${g.items.map((it) => `<a style="font-size:12px;" href="${it.url}" target="_blank" rel="noopener noreferrer">${it.label}</a>`).join('')}</div>`).join('')}
          </div>
        </div>`;
    }

    return `
      <div class="era-tahoe is-desktop" data-era="7">
        <canvas class="wallpaper-canvas" data-wallpaper="tahoe"></canvas>
        <div class="tahoe-menubar-scrim"></div>

        <header class="tahoe-menubar">
          <div class="osx-mb-left">
            <span style="display:inline-flex;">${H.MENU_EMBLEM_SVG}</span>
            <span style="font-weight:700;">Insight&nbsp;OS&nbsp;26</span>
            <button type="button" data-tahoe-tab="gift">Подарок</button>
            <button type="button" data-tahoe-tab="stuck">Если застрял</button>
            <button type="button" data-tahoe-tab="links">Ссылки</button>
          </div>
          <div class="osx-mb-right">
            <span style="display:inline-flex;">${H.WIFI_SVG}</span>
            <span style="display:inline-flex;">${H.SPOTLIGHT_SVG}</span>
            <span class="tahoe-mb-pill">${H.CONTROL_CENTER_SVG}</span>
            <span class="tahoe-mb-pill">Эпоха 7/7 · OS&nbsp;26</span>
            <span>Ср, 16.12 · 12:00 МСК</span>
          </div>
        </header>

        <aside class="tahoe-widgets" aria-label="Виджеты рабочего стола">
          <div class="lg-surface tahoe-widget">
            <div class="w-cal-month">Декабрь · 12:00 МСК</div>
            <div class="w-cal-grid">${calCells}</div>
          </div>
          <div class="lg-surface tahoe-widget">
            <div style="font-size:13.5px;font-weight:600;margin-bottom:5px;display:flex;align-items:center;"><span class="w-dot"></span>Агент запущен</div>
            <div style="font-size:11.5px;line-height:1.4;color:#36363C;">1977 → 2026 пройдено<br>Чистая голова · OS&nbsp;26</div>
          </div>
        </aside>

        <section class="tahoe-window tahoe-win" aria-label="Финал, подарок и поддержка">
          <aside class="lg-surface tahoe-sidebar">
            <div>
              <div style="display:flex;gap:8px;padding:2px 4px 12px;">
                <button type="button" style="width:12px;height:12px;border-radius:50%;background:#FF5F57;" data-go="7" aria-label="Назад"></button>
                <span style="width:12px;height:12px;border-radius:50%;background:#FEBC2E;"></span>
                <span style="width:12px;height:12px;border-radius:50%;background:#28C840;"></span>
              </div>
              <div style="font-size:10.5px;font-weight:700;color:#5A6270;padding:4px 9px;">Блоки 10–11 · Финал</div>
              <button type="button" class="sb-item${state.tahoeTab === 'gift' ? ' is-active' : ''}" data-tahoe-tab="gift">Твой шаг и подарок</button>
              <button type="button" class="sb-item${state.tahoeTab === 'stuck' ? ' is-active' : ''}" data-tahoe-tab="stuck">Если застрял (Топ-15)</button>
              <button type="button" class="sb-item${state.tahoeTab === 'links' ? ' is-active' : ''}" data-tahoe-tab="links">Команды и ссылки</button>
              <div style="font-size:10.5px;font-weight:700;color:#5A6270;padding:10px 9px 4px;">Инструменты эфира</div>
              <button type="button" class="sb-item" data-modal="calc-links">Калькулятор часов</button>
              <button type="button" class="sb-item" data-modal="host-cheat">Шпаргалка ведущего</button>
              <button type="button" class="sb-item" data-modal="five-prompts">5 промптов навыков</button>
            </div>
            <div style="padding:9px 8px 2px;border-top:1px solid rgba(15,23,42,0.08);font-size:11px;color:#4B4F58;line-height:1.38;">
              Среда, 16.12 · 12:00 МСК<br>Только официальные ссылки
            </div>
          </aside>

          <!-- Strictly Opaque Content Layer (backdrop-filter: none!) -->
          <main class="tahoe-content">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
              <button type="button" class="lg-surface tahoe-glass-capsule" data-modal="compare-eras">← Сравнить все 7 эпох</button>
              <div class="era-tabs" role="tablist">
                <button type="button" class="era-tab${state.tahoeTab === 'gift' ? ' is-active' : ''}" data-tahoe-tab="gift">Твой шаг и подарок</button>
                <button type="button" class="era-tab${state.tahoeTab === 'stuck' ? ' is-active' : ''}" data-tahoe-tab="stuck">Если застрял</button>
                <button type="button" class="era-tab${state.tahoeTab === 'links' ? ' is-active' : ''}" data-tahoe-tab="links">Команды и ссылки</button>
              </div>
            </div>

            <div class="journey7">${H.renderJourney7HTML(7, 11, lvl)}</div>
            ${tabBody}

            <div class="t-foot">
              <span><strong>Подарок CC BY 4.0:</strong> Людмила Сарычева, Никита Архипов — gladlax.ru</span>
              <button type="button" class="t-cta" data-modal="gift">Забрать подарок: навык Сарычевой →</button>
            </div>
          </main>
        </section>

        <nav class="lg-surface tahoe-dock" aria-label="Tahoe Liquid Glass Dock">${dockItems}</nav>
      </div>`;
  }

  /* ========================================================================
     SCREEN 09 — MOBILE 8-SLIDE LINEAR PRESENTATION (<= 768px)
     Every slide 1..8 has its own Apple Era style, unique media/meme & gag
     ZERO meme gallery, ZERO smiley FAB, ZERO fake status bar, tap >= 48px
     ======================================================================== */

  function renderMobileBody(sc, lm) {
    const lvl = state.level;

    // SLIDE 1 — 1977 Apple II (CRT green + 03_v8a_1920.jpg ONLY HERE + meme 06 + C/B/A)
    if (state.screen === 1) {
      const abcBtns = ['C', 'B', 'A'].map((k) =>
        `<button type="button" class="mob-abc-btn${lvl === k ? ' is-on' : ''}" data-level="${k}" aria-pressed="${lvl === k}">${LEVEL_META[k].short}</button>`
      ).join('');
      return `
        <article class="tahoe-content-card ios-card">
          <span class="ios-card-tag">1977 · APPLE II CRT · СЛАЙД 1/8</span>
          <h1 class="ios-card-t" style="font-size:21px;">] СВОЙ ИИ-АГЕНТ ДЛЯ РАБОТЫ</h1>
          <p class="ios-card-p">16.12 · 12:00 МСК · 150 мин без кода. Личный ассистент на твоём ноутбуке.</p>
          <button type="button" class="mob-hero-img-btn" data-lb-src="assets/03_v8a_1920.jpg" data-lb-cap="Живой кадр воркшопа: личный ИИ-агент на ноутбуке">
            <img class="meme-img-cover" src="assets/03_v8a_1920.jpg" alt="Живой кадр за ноутбуком">
            <span class="zoom-pill">Увеличить</span>
          </button>
          <div class="mob-abc" role="group" aria-label="Выбор уровня">${abcBtns}</div>
          <div class="a2-reply" style="font-size:12px;">${lm.a2Reply}</div>
        </article>

        <article class="tahoe-content-card ios-card">
          <span class="ios-card-tag">РЕАЛЬНОСТЬ 2026</span>
          <button type="button" class="mob-hero-img-btn mob-compact-frame" style="background:#FFFFFF;" data-open-meme-idx="0">
            <img class="meme-img-contain" src="assets/memes/06_talking_to_computer_before_now.jpg" alt="Мем: Я раньше / Я сейчас разговариваю с компьютером">
          </button>
          <button type="button" class="ios-secondary-btn" data-modal="prep-5min">[+] Подготовка за 5 минут</button>
        </article>`;
    }

    // SLIDE 2 — 1984 Macintosh System 1 (1-bit B&W + 3UP contain + Newspaper full + meme 31 + Calc)
    if (state.screen === 2) {
      let price = 80000;
      let hours = 6;
      if (state.calcUrgent) price = Math.round(price * 3);
      if (state.calcNoCall) hours = Math.max(1, hours - 3);
      if (state.calcAgent) hours = Math.max(1, hours - 2);
      return `
        <article class="tahoe-content-card ios-card">
          <span class="ios-card-tag">1984 · SYSTEM 1 · СЛАЙД 2/8</span>
          <h1 class="ios-card-t" style="font-size:20px;">Сайты, сметы и газеты — диалогом</h1>
          <div class="mob-2col-imgs">
            <button type="button" class="mob-hero-img-btn" style="background:#FFFFFF;" data-lb-src="assets/3up_site_0.jpeg" data-lb-cap="Кейс 02: сайт студии 3up.works">
              <img class="meme-img-contain s1-card-img" src="assets/3up_site_0.jpeg" alt="Сайт студии 3up.works — логотип и текст целиком">
            </button>
            <button type="button" class="mob-hero-img-btn" style="background:#FFFFFF;" data-lb-src="assets/danya_p27_newspaper.jpg" data-lb-cap="Кейс 03: газета HTML/PDF из одного сообщения">
              <img class="meme-img-contain s1-card-img" src="assets/danya_p27_newspaper.jpg" alt="Газета из одного сообщения полностью">
            </button>
          </div>
          <p class="ios-card-p"><strong>Кейсы 02–03:</strong> <a href="https://3up.works" target="_blank" rel="noopener noreferrer">3up.works</a> и многоколонная газета HTML/PDF из одного запроса.</p>
          <button type="button" class="mob-hero-img-btn mob-compact-frame" style="background:#FFFFFF;" data-open-meme-idx="1">
            <img class="meme-img-contain" src="assets/memes/31_replace_crypto_with_ai_decks.jpg" alt="Мем: замени крипто на ИИ">
          </button>
        </article>

        <article class="tahoe-content-card ios-card">
          <span class="ios-card-tag">КЕЙС 01 · КАЛЬКУЛЯТОР СМЕТ 1984</span>
          <div class="s1-calc-lcd" id="mob-calc-lcd">${price.toLocaleString('ru-RU')} ₽ · ${hours} ч</div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            <button type="button" class="s1-chk${state.calcUrgent ? ' is-on' : ''}" data-action="calc-urgent">${state.calcUrgent ? '[x]' : '[ ]'} Нужно вчера (+200%)</button>
            <button type="button" class="s1-chk${state.calcNoCall ? ' is-on' : ''}" data-action="calc-nocall">${state.calcNoCall ? '[x]' : '[ ]'} Без созвона со всеми (−3 ч)</button>
            <button type="button" class="s1-chk${state.calcAgent ? ' is-on' : ''}" data-action="calc-agent">${state.calcAgent ? '[x]' : '[ ]'} Собрал агент за вечер</button>
          </div>
        </article>`;
    }

    // SLIDE 3 — 1997 Mac OS 8/9 Platinum (Grey beveled + memes 22 & 17 + Summary button)
    if (state.screen === 3) {
      return `
        <article class="tahoe-content-card ios-card">
          <span class="ios-card-tag">1997 · MAC OS PLATINUM · СЛАЙД 3/8</span>
          <h1 class="ios-card-t" style="font-size:20px;">Сводки 10:00 / 19:30 и личное</h1>
          <div class="pt-out-box" id="mob-pt-summary" style="font-size:13px;">
            ${state.ptSummaryRun ? `
              <div><strong>10:01 · Готовая сводка (0.4 с):</strong></div>
              <div>✓ 2 прайса обновлены в <code>vendors_2026</code>.</div>
              <div>✓ Проект «Альфа» разложен по папкам.</div>
              <div>✓ 19:30: 3 диалога без ответа, черновики ждут «ок».</div>
              <div class="pt-nerves">Сэкономлено 47 минут и ${state.ptNervesSaved} нервн. кл.</div>
            ` : `
              <div>Агент обходит прайсы и чаты сам: приносит короткую сводку утром и вечером, а черновики ждут вашего «ок».</div>
              <div>• Утро 10:00 · Вечер 19:30 · Notion и английский ПН/ЧТ 18:00</div>
            `}
          </div>
          <button type="button" class="ios-primary-btn" data-action="pt-run-summary">Собрать сводку вместо меня</button>
        </article>

        <article class="tahoe-content-card ios-card">
          <span class="ios-card-tag">РАБОЧИЕ РЕАЛИИ 1997</span>
          <div class="mob-2col-imgs">
            <button type="button" class="mob-hero-img-btn" style="background:#FFFFFF;" data-open-meme-idx="2">
              <img class="meme-img-contain" src="assets/memes/22_rule_the_world_no_oleg_layout.jpg" alt="Мем: Миром? Нет, Олег. Макет">
            </button>
            <button type="button" class="mob-hero-img-btn" style="background:#FFFFFF;" data-open-meme-idx="3">
              <img class="meme-img-contain" src="assets/memes/17_ancestors_lazy_to_write_prompt_clean.jpg" alt="Мем: предки смотрят как мне лень писать промпт">
            </button>
          </div>
        </article>`;
    }

    // SLIDE 4 — 2009 Mac OS X Snow Leopard (4 real MP4 video player + meme 34)
    if (state.screen === 4) {
      const vc = VIDEO_CASES[state.videoIdx];
      return `
        <article class="tahoe-content-card ios-card">
          <span class="ios-card-tag">2009 · SNOW LEOPARD · СЛАЙД 4/8</span>
          <h1 class="ios-card-t" style="font-size:20px;">4 живых видеокейса продакшена</h1>
          <div class="mob-video-box"><video controls playsinline preload="metadata" poster="${vc.poster}" src="${vc.video}"></video></div>
          <div style="font-size:14.5px;font-weight:700;color:#16181C;">${vc.title}</div>
          <p class="ios-card-p">${vc.desc}</p>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">
            ${VIDEO_CASES.map((v, i) => {
              const shortLbl = ['07 · 3D + SFX', '04 · 2D Python', '05 · Повтор 2D', '06 · Кинетика'][i] || v.nav;
              return `<button type="button" class="ios-secondary-btn" style="${i === state.videoIdx ? 'background:#245392;color:#FFFFFF;' : ''}" data-video-idx="${i}">${shortLbl}</button>`;
            }).join('')}
          </div>
        </article>

        <article class="tahoe-content-card ios-card">
          <span class="ios-card-tag">ЗА КУЛИСАМИ ПЕРВОГО РЕНДЕРА</span>
          <button type="button" class="mob-hero-img-btn mob-compact-frame" style="background:#FFFFFF;" data-open-meme-idx="4">
            <img class="meme-img-contain" src="assets/memes/34_works_but_makes_sad_noises.jpg" alt="Works, but makes Sad Noises">
          </button>
        </article>`;
    }

    // SLIDE 5 — 2014 OS X Yosemite (Battle Chat vs Agent + memes 01 & 02)
    if (state.screen === 5) {
      const isChat = state.yosSimMode === 'chat';
      return `
        <article class="tahoe-content-card ios-card">
          <span class="ios-card-tag">2014 · OS X YOSEMITE · СЛАЙД 5/8</span>
          <h1 class="ios-card-t" style="font-size:20px;">Баттл: Веб-чат vs Свой агент</h1>
          <div class="yos-seg" role="group" aria-label="Выбор участника баттла">
            <button type="button" class="yos-seg-btn${isChat ? ' is-on' : ''}" data-yos-sim="chat">Веб-чат</button>
            <button type="button" class="yos-seg-btn${!isChat ? ' is-on' : ''}" data-yos-sim="agent">Свой агент</button>
          </div>
          <div class="yos-chat-feed" id="mob-yos-feed">
            <div class="yos-bub is-user">«Разбери 5 PDF от клиента, обнови смету и подготовь черновик письма»</div>
            ${isChat ? `
              <div class="yos-bub is-bad"><strong>Веб-чат:</strong> «Напомните контекст, прикрепите 5 PDF руками и потом скопируйте ответ обратно в таблицу».</div>
            ` : `
              <div class="yos-bub is-good">✓ Прочитал <code>AGENTS.md</code> и 5 PDF с диска, обновил смету за 20 с и ждёт вашего «ок» перед отправкой.</div>
            `}
          </div>
          <p class="ios-card-p"><strong>5 границ человека:</strong> идея, вкус, правила, «ок», NDA.</p>
        </article>

        <article class="tahoe-content-card ios-card">
          <span class="ios-card-tag">ПОЧЕМУ НУЖНА ПАМЯТЬ НА ДИСКЕ</span>
          <div class="mob-2col-imgs">
            <button type="button" class="mob-hero-img-btn" style="background:#FFFFFF;" data-open-meme-idx="6">
              <img class="meme-img-contain" src="assets/memes/01_ai_agent_quit_chrome_clean.jpg" alt="Агент отрубил себе Chrome">
            </button>
            <button type="button" class="mob-hero-img-btn" style="background:#FFFFFF;" data-open-meme-idx="7">
              <img class="meme-img-contain" src="assets/memes/02_context_management_book_clean.jpg" alt="Как управлять контекстом">
            </button>
          </div>
        </article>`;
    }

    // SLIDE 6 — 2024 macOS Sequoia · Practice (Chicken #111 dark bg + Mini Terminal + Copy Cmd + Tabs)
    if (state.screen === 6) {
      const cmd = 'mkdir -p ~/my-agent && cd ~/my-agent && ./setup/check.sh';
      let tabContent = '';
      if (state.seq6Tab === 'start') {
        tabContent = `
          <button type="button" class="mob-hero-img-btn mob-dark-frame mob-tall-frame" data-open-meme-idx="8">
            <img class="meme-img-contain" src="assets/memes/12_chicken_console_run_claude.jpg" alt="Петух за пультом: а пофиг, всё равно запущу клод">
          </button>
          <button type="button" class="mob-hero-img-btn mob-dark-frame mob-compact-frame" data-open-meme-idx="9">
            <img class="meme-img-contain" src="assets/memes/13_claude_code_mini_terminal.jpg" alt="Welcome to Claude Code">
          </button>
          <div class="mob-cmd-box">${esc(cmd)}</div>
          <button type="button" class="ios-primary-btn" data-copy-fun="${esc(cmd)}">Скопировать команду старта</button>`;
      } else if (state.seq6Tab === 'find') {
        tabContent = `
          <p class="ios-card-p"><strong>Проверенные каталоги (2026):</strong> <a href="https://github.com/anthropics/skills" target="_blank" rel="noopener noreferrer">anthropics/skills</a>, <a href="https://agentskills.io/home" target="_blank" rel="noopener noreferrer">agentskills.io</a>, <a href="https://www.skills.sh/" target="_blank" rel="noopener noreferrer">skills.sh</a> (Gen + Socket + Snyk), <a href="https://github.com/openai/plugins" target="_blank" rel="noopener noreferrer">openai/plugins</a>.</p>
          <p class="ios-card-p"><strong>60-сек светофор:</strong> угрозы бывают и в тексте <code>SKILL.md</code>; первый прогон — на черновой папке.</p>
          <button type="button" class="ios-primary-btn" data-modal="five-prompts">Открыть 5 промптов навыков →</button>`;
      } else {
        tabContent = `
          <p class="ios-card-p"><strong>GitHub без git:</strong> нажмите <em>Use this template → Private</em>, загружайте через <em>Upload files</em> (до 100 файлов / 25 МБ). Включите скрытые файлы (<code>Cmd+Shift+.</code>) и 2FA.</p>
          <p class="ios-card-p">Если ключ утёк в приватный репо — перевыпустите ключ и пересоздайте репо целиком.</p>
          <button type="button" class="ios-secondary-btn" data-copy-fun="${esc(cmd)}">Скопировать команду проверки</button>`;
      }

      return `
        <article class="tahoe-content-card ios-card">
          <span class="ios-card-tag">2024 · SEQUOIA · ПРАКТИКА · СЛАЙД 6/8</span>
          <h1 class="ios-card-t" style="font-size:20px;">Практика без страха терминала</h1>
          <div class="mob-era-tabs" role="tablist">
            <button type="button" class="mob-era-tab${state.seq6Tab === 'start' ? ' is-active' : ''}" data-seq6-tab="start">1. Старт</button>
            <button type="button" class="mob-era-tab${state.seq6Tab === 'find' ? ' is-active' : ''}" data-seq6-tab="find">2. Навыки</button>
            <button type="button" class="mob-era-tab${state.seq6Tab === 'github' ? ' is-active' : ''}" data-seq6-tab="github">3. GitHub</button>
          </div>
          ${tabContent}
        </article>`;
    }

    // SLIDE 7 — 2024 macOS Sequoia · 7 Spheres & Challenge (01_cover_calm_director + 7 tiles + Beckham + Red Button)
    if (state.screen === 7) {
      const currentIdea = state.vibeIdeaIdx >= 0 ? VIBE_IDEAS[state.vibeIdeaIdx] : null;
      return `
        <article class="tahoe-content-card ios-card">
          <span class="ios-card-tag">2024 · SEQUOIA · 7 СФЕР · СЛАЙД 7/8</span>
          <h1 class="ios-card-t" style="font-size:20px;">7 сфер задач и челлендж 15 мин</h1>
          <button type="button" class="mob-hero-img-btn mob-compact-frame" data-lb-src="assets/01_cover_calm_director.png" data-lb-cap="Режиссёр и мини-агенты: 7 сфер задач на 10–20 минут">
            <img class="meme-img-cover" src="assets/01_cover_calm_director.png" alt="Режиссёр управляет мини-агентами за столом">
          </button>
          <div class="mob-spheres-grid">
            ${SPHERES.map((sp) => `
              <button type="button" class="mob-sphere-tile" data-modal="sphere:${sp.id}">
                <span>${sp.time}</span>
                <strong>${sp.num.split(' · ')[1]}</strong>
              </button>`).join('')}
            <button type="button" class="mob-sphere-tile" style="background:#EAF3FF;border-color:#93C5FD;" data-modal="five-prompts">
              <span>Шпаргалка</span>
              <strong>5 промптов →</strong>
            </button>
          </div>
        </article>

        <article class="tahoe-content-card ios-card">
          <span class="ios-card-tag">БЛОК 9 · ВАЙБКОДИНГ-ЧЕЛЛЕНДЖ</span>
          <button type="button" class="mob-hero-img-btn mob-compact-frame" style="background:#FFFFFF;" data-open-meme-idx="10">
            <img class="meme-img-contain" src="assets/memes/32_ai_app_2_hours_dont_click_button.jpg" alt="Бекхэм: Не нажимай эту кнопку">
          </button>
          ${currentIdea ? `
            <div class="s7-idea-box" id="vibe-idea-box">
              <div><strong>Ну вот, нажал(а) — и ничего не сломалось!</strong> Идея на 15 мин: <strong>${currentIdea.name}</strong></div>
              <button type="button" class="ios-primary-btn" data-copy-fun="${esc(currentIdea.prompt)}">Скопировать промпт идеи</button>
              <button type="button" class="ios-secondary-btn" data-action="red-button">Ещё идею ↻</button>
            </div>
          ` : `
            <button type="button" class="red-gag-btn" id="red-gag-btn" style="min-height:50px;" data-action="red-button">Не нажимай эту кнопку</button>
          `}
        </article>`;
    }

    // SLIDE 8 — 2026 Tahoe Liquid Glass · Final & Gift (NO 03_v8a_1920! Meme 15 + 37/39 switcher + 3 steps + Gift)
    const mobFinalMemes = [
      { idx: 11, label: 'Делай испуганно', src: 'assets/memes/15_if_scared_do_it_scared_clean.jpg', bg: '#00579E' },
      { idx: 12, label: 'Ответственность', src: 'assets/memes/37_hire_human_criminal_liability.jpg', bg: '#FFFFFF' },
      { idx: 13, label: 'Война с машинами', src: 'assets/memes/39_war_against_machines_air_fryer.jpg', bg: '#FFFFFF' }
    ];
    const picked = mobFinalMemes[state.tahoeMemePick] || mobFinalMemes[0];
    return `
      <article class="tahoe-content-card ios-card">
        <span class="ios-card-tag">2026 · TAHOE LIQUID GLASS · ФИНАЛ 8/8</span>
        <h1 class="ios-card-t" style="font-size:21px;">Твой шаг сегодня и подарок</h1>
        <button type="button" class="mob-hero-img-btn" style="background:${picked.bg};" data-open-meme-idx="${picked.idx}">
          <img class="meme-img-contain" src="${picked.src}" alt="${esc(picked.label)}">
        </button>
        <div class="mob-meme-pills">
          ${mobFinalMemes.map((fm, idx) => `<button type="button" class="mob-meme-pill${idx === state.tahoeMemePick ? ' is-on' : ''}" data-tahoe-meme="${idx}">${fm.label}</button>`).join('')}
        </div>
      </article>

      <article class="tahoe-content-card ios-card">
        <span class="ios-card-tag">3 ШАГА НА СЕГОДНЯ (ПОД ТВОЙ УРОВЕНЬ)</span>
        <div class="mob-steps-list">
          <div class="mob-step-item${lvl === 'C' ? ' is-sel-lvl' : ''}"><strong>C · Новичок (5 мин)</strong>Поставь insight-agent-starter, заполни 3 строки в AGENTS.md и пройди 1 сферу.</div>
          <div class="mob-step-item${lvl === 'B' ? ' is-sel-lvl' : ''}"><strong>B · Веб-чат (15 мин)</strong>Переведи 1 ручной цикл (PDF / письма) в ~/my-agent и сохрани правило.</div>
          <div class="mob-step-item${lvl === 'A' ? ' is-sel-lvl' : ''}"><strong>A · Агент (20 мин)</strong>Подключи открытый MCP и поставь задачу по расписанию с контролем «ок».</div>
        </div>
        <button type="button" class="ios-primary-btn" data-modal="gift">Забрать подарок: навык Сарычевой →</button>
        <button type="button" class="ios-secondary-btn" data-modal="blockers">Если застрял · Топ-15 сбоев</button>
      </article>`;
  }

  function renderMobile() {
    const sc = SCREENS[state.screen - 1];
    const lm = LEVEL_META[state.level];

    let segs = '';
    for (let i = 1; i <= 8; i++) {
      segs += `<span class="mob-j7-seg${i < state.screen ? ' is-done' : (i === state.screen ? ' is-now' : '')}"></span>`;
    }

    const prevDisabled = state.screen <= 1;
    const isLast = state.screen >= 8;

    return `
      <div class="era-tahoe is-mobile" data-era="${sc.era}">
        <div class="ios-shell mob-s${state.screen}">
          <header class="ios-top-nav">
            <button type="button" class="lg-surface ios-glass-btn" data-modal="compare-eras">${sc.year} · Слайд ${state.screen}/8</button>
            <button type="button" class="lg-surface ios-glass-btn" data-modal="calc-links">Ссылки</button>
          </header>

          <main class="ios-scroll-content">
            <div class="mob-top-meta">
              <div class="mob-j7-top"><span>${sc.eraName}</span><span>Слайд ${state.screen} из 8</span></div>
              <div class="mob-j7-segs" aria-hidden="true">${segs}</div>
            </div>
            ${renderMobileBody(sc, lm)}
          </main>

          <nav class="ios-bottom-dock" aria-label="Навигация по слайдам">
            <div class="lg-surface ios-tab-capsule">
              <button type="button" class="mob-nav-btn is-prev" ${prevDisabled ? 'disabled' : `data-go="${state.screen - 1}"`}>← Назад</button>
              <button type="button" class="mob-nav-btn is-mid" data-modal="compare-eras">${state.screen} / 8</button>
              ${isLast
                ? '<button type="button" class="mob-nav-btn is-next" data-modal="gift">Подарок →</button>'
                : `<button type="button" class="mob-nav-btn is-next" data-go="${state.screen + 1}">Дальше →</button>`}
            </div>
          </nav>
        </div>
      </div>`;
  }

  function renderCurrentHTML() {
    if (state.isMobile) return renderMobile();
    switch (state.screen) {
      case 1: return renderDesktopScreen1();
      case 2: return renderDesktopScreen2();
      case 3: return renderDesktopScreen3();
      case 4: return renderDesktopScreen4();
      case 5: return renderDesktopScreen5();
      case 6: return renderDesktopScreen6();
      case 7: return renderDesktopScreen7();
      case 8: return renderDesktopScreen8();
      default: return renderDesktopScreen1();
    }
  }

  function paintWallpapers(root) {
    root.querySelectorAll('canvas[data-wallpaper]').forEach((c) => {
      const kind = c.getAttribute('data-wallpaper');
      if (kind === 'aurora') H.drawAurora(c);
      else if (kind === 'yosemite') H.drawYosemite(c);
      else if (kind === 'sequoia') H.drawSequoia(c);
      else if (kind === 'tahoe') H.drawTahoe(c);
    });
  }

  function mountView(animateFromScreen) {
    const html = renderCurrentHTML();
    const trClass = (!state.isMobile && animateFromScreen) ? getTransitionClass(animateFromScreen, state.screen) : null;
    clearTimeout(transitionTimer);

    if (!trClass || stageEl.children.length === 0) {
      stageEl.innerHTML = `<div class="era-layer">${html}</div>`;
      paintWallpapers(stageEl);
    } else {
      maybeShowUpgradeOverlay(animateFromScreen, state.screen);
      const prevLayer = stageEl.querySelector('.era-layer:last-child');
      stageEl.querySelectorAll('.era-layer').forEach((el) => { if (el !== prevLayer) el.remove(); });
      const nextLayer = document.createElement('div');
      nextLayer.className = `era-layer ${trClass} tr-in`;
      nextLayer.innerHTML = html;
      stageEl.appendChild(nextLayer);
      paintWallpapers(nextLayer);
      if (prevLayer) prevLayer.className = `era-layer ${trClass} tr-out`;
      const dur = getTransitionDurationMs(trClass);
      transitionTimer = setTimeout(() => {
        if (prevLayer && prevLayer.parentNode) prevLayer.remove();
        nextLayer.className = 'era-layer';
      }, dur);
    }

    const sc = SCREENS[state.screen - 1];
    document.title = `Insight · ${sc.eraName} · ${sc.blocks}`;
  }

  function goToScreen(num, opts = {}) {
    const target = Math.max(1, Math.min(8, Number(num) || 1));
    const prev = state.screen;
    state.screen = target;
    state.videoPlaying = false;
    if (!opts.skipHash) {
      const nextHash = `#/s/${target}`;
      if (location.hash !== nextHash) history.replaceState(null, '', nextHash);
    }
    mountView(opts.instant ? null : prev);
  }

  function setLevel(lvl) {
    if (!['C', 'B', 'A'].includes(lvl)) return;
    state.level = lvl;
    try { localStorage.setItem('insight_v7_level', lvl); } catch (_) {}
    mountView(null);
    showToast(`Уровень: ${LEVEL_META[lvl].short}`);
  }

  /* ========================================================================
     MODALS (100% of 11 Blocks Accessible in 1 Click, backdrop-filter: none)
     ======================================================================== */

  function openModal(title, bodyHtml) {
    modalTitle.textContent = title;
    modalBody.innerHTML = bodyHtml;
    modalBackdrop.hidden = false;
    state.modalOpen = true;
    if (modalBody.querySelectorAll('[data-calc-input]').length) wireCalculator();
  }

  function closeModal() {
    modalBackdrop.hidden = true;
    state.modalOpen = false;
  }

  function wireCalculator() {
    const minsEl = modalBody.querySelector('#calc-mins');
    const daysEl = modalBody.querySelector('#calc-days');
    const tasksEl = modalBody.querySelector('#calc-tasks');
    const outW = modalBody.querySelector('#calc-week');
    const outM = modalBody.querySelector('#calc-month');
    const outY = modalBody.querySelector('#calc-year');
    const lblMins = modalBody.querySelector('#lbl-mins');
    const lblDays = modalBody.querySelector('#lbl-days');
    const lblTasks = modalBody.querySelector('#lbl-tasks');
    function recalc() {
      const m = Number(minsEl.value), d = Number(daysEl.value), t = Number(tasksEl.value);
      lblMins.textContent = `${m} мин`; lblDays.textContent = `${d} дн/нед`; lblTasks.textContent = `${t} зад.`;
      const w = (m * d * t * 0.7) / 60;
      outW.textContent = `${w.toFixed(1)} ч`; outM.textContent = `${(w * 4.3).toFixed(0)} ч`; outY.textContent = `${(w * 48).toFixed(0)} ч`;
    }
    [minsEl, daysEl, tasksEl].forEach((el) => el && el.addEventListener('input', recalc));
    recalc();
  }

  function renderGiftModalBody() {
    const ex = SARYCHEVA_EXAMPLES[state.sarychevaExIdx];
    const cmdA1 = 'claude plugin marketplace add N1arko/redaktura-skills && claude plugin install redaktura-skills@redaktura-skills --scope user';
    const cmdA2 = 'npx skills add N1arko/redaktura-skills --copy';
    return `
      <p><strong>Официальный репозиторий:</strong> <a href="https://github.com/N1arko/redaktura-skills" target="_blank" rel="noopener noreferrer">https://github.com/N1arko/redaktura-skills</a> (релиз <code>v0.4.0</code> · 6 навыков · <strong>0 исполняемых скриптов</strong>).</p>
      <div style="display:flex;align-items:center;justify-content:space-between;">
        <strong>Живой пример «До / После» (${ex.label}):</strong>
        <button type="button" class="btn-copy-sm" data-action="cycle-gift-ba">Другой пример (${state.sarychevaExIdx + 1}/3) ↻</button>
      </div>
      <div class="ba-grid">
        <div class="ba-box"><strong>До (сырой черновик):</strong> ${ex.before}</div>
        <div class="ba-box is-after"><strong>После (навык редактуры):</strong> ${ex.after}</div>
      </div>
      <p><strong>Атрибуция (CC BY 4.0):</strong> Авторы: Людмила Сарычева, Никита Архипов — <a href="https://gladlax.ru" target="_blank" rel="noopener noreferrer">https://gladlax.ru</a> · Лицензия: <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>.</p>
      <div class="modal-row"><strong>C (claude.ai без терминала):</strong><span>Включите <em>Settings → Capabilities → Code execution and file creation</em>, упакуйте папку <code>redaktura/SKILL.md</code> в <code>.zip</code> и загрузите в <em>Customize → Skills</em>.</span></div>
      <div class="modal-row"><strong>B (веб-чат Claude / ChatGPT / Gemini):</strong><span>Откройте <code>SKILL.md</code> на GitHub и вставьте текст в <em>Instructions</em> проекта.</span></div>
      <div class="modal-row">
        <strong>A (Claude Code / кросс-агентно):</strong>
        <div class="modal-code">${esc(cmdA1)}</div>
        <div class="modal-actions">
          <button type="button" class="btn-copy-sm" data-copy="${esc(cmdA1)}">Копировать для Claude Code</button>
          <button type="button" class="btn-copy-sm" style="background:#181C24;" data-copy="${esc(cmdA2)}">Копировать npx skills --copy</button>
        </div>
      </div>`;
  }

  function handleModalTrigger(key) {
    if (key === 'prep-5min') {
      openModal('Блок 2 · Подготовка за 5 минут до практики (P04, P07)', `
        <div class="modal-row"><strong>1. Модель для старта:</strong><span><a href="https://code.claude.com/docs/en/setup" target="_blank" rel="noopener noreferrer">Claude</a> (поддерживаемая локация, Free или Pro), ChatGPT или Gemini CLI (работают с общим <code>AGENTS.md</code>).</span></div>
        <div class="modal-row"><strong>2. Ноутбук:</strong><span>macOS (Терминал) или Windows (PowerShell) с правами установки программ · 2–3 часа свободного времени.</span></div>
        <div class="modal-row"><strong>3. Бесплатный аккаунт GitHub:</strong><span>Чтобы сохранить свою оболочку без git кнопкой <em>Use this template</em> (<a href="https://docs.github.com/en/repositories" target="_blank" rel="noopener noreferrer">справка GitHub</a>).</span></div>
        <div class="modal-row"><strong>4. Куда расти после базы:</strong><span>Управление с телефона, голос и напоминания по расписанию — опциональный второй этап после освоения чистой оболочки в терминале.</span></div>`);
      return;
    }
    if (key === 'route-150') {
      const cmdMac = 'mkdir -p ~/my-agent && cd ~/my-agent && ./setup/check.sh';
      openModal('Блок 1 · Маршрут 150 минут и быстрая установка (P01–P03, P08)', `
        <div class="modal-row"><strong>Тайминг встречи (Среда, 16.12 · 12:00 МСК · 2,5 часа):</strong><span>30–50 мин презентация и живые кейсы → 90 мин практика за руку (чистая оболочка <code>insight-agent-starter</code>) → 15 мин запуск и шпаргалка.</span></div>
        <div class="modal-row"><strong>Быстрая установка во время теории (ZIP без git):</strong>
          <div class="modal-code">${esc(cmdMac)}</div>
          <div class="modal-actions"><button type="button" class="btn-copy-sm" data-copy-fun="${esc(cmdMac)}">Скопировать команду</button></div>
        </div>`);
      return;
    }
    if (key === 'sys1-cases') {
      openModal('Блок 3a · Детали кейсов 01–03 и слой A (P21–P24)', `
        <div class="modal-row"><strong>Кейс 01 · Калькулятор смет за вечер (P22)</strong><span>Продюсер без опыта разработки (после воркшопа Дани в Авито) собрала живой калькулятор по прайсу подрядчиков: 3D, сложность, сроки, персонажи, итерации и буфер на правки.</span></div>
        <div class="modal-row"><strong>Кейс 02 · Сайт <a href="https://3up.works" target="_blank" rel="noopener noreferrer">3up.works</a> (P23)</strong><span>Сделал Рома под студию 3UP: двуязычный сайт (RU/EN), портфолио и веб-презентации по одному промпту.</span></div>
        <div class="modal-row"><strong>Кейс 03 · Газета из одного сообщения (P24)</strong><span>Один текстовый запрос → многоколонная полоса HTML/PDF со схемами и таблицами. Обновляешь вводные — PDF пересобирается за минуту.</span></div>
        <div class="modal-row"><strong>Для уровня A:</strong><span>Генерация HTML → Playwright PDF с автопроверкой отступов и переполнений.</span></div>`);
      return;
    }
    if (key === 'video-a') {
      openModal('Блок 3c · Техдетали видеокейсов для уровня A (P25–P28)', `
        <div class="modal-row"><strong>Цикл «сам себе ревьюер»</strong><span>Скрипт рендерит кадр → агент сам смотрит картинку и проверяет композицию, контраст и тайминги → чинит код и пересобирает ресайзы 16:9 / 9:16 / 1:1.</span></div>`);
      return;
    }
    if (key === 'five-prompts') {
      openModal('5 готовых промптов: поиск → аудит → установка → создание → откат', FIVE_PROMPTS.map((p) => `
        <div class="modal-row">
          <strong>${p.title}</strong>
          <div class="modal-code">${esc(p.text)}</div>
          <div class="modal-actions"><button type="button" class="btn-copy-sm" data-copy-fun="${esc(p.text)}">Скопировать</button></div>
        </div>`).join(''));
      return;
    }
    if (key.startsWith('sphere:')) {
      const sp = SPHERES.find((s) => s.id === key.split(':')[1]);
      if (!sp) return;
      openModal(`${sp.num} · ${sp.title} (${sp.time})`, `
        <p><strong>Критерий «получилось»:</strong> ${sp.done}</p>
        <div class="modal-row"><strong>Уровень C:</strong><span>${sp.levels.C}</span></div>
        <div class="modal-row"><strong>Уровень B:</strong><span>${sp.levels.B}</span></div>
        <div class="modal-row"><strong>Уровень A:</strong><span>${sp.levels.A}</span></div>
        <h3>Готовый промпт (обезличьте ПДн до вставки!)</h3>
        <div class="modal-code">${esc(sp.prompt)}</div>
        <div class="modal-actions"><button type="button" class="btn-copy-sm" data-copy-fun="${esc(sp.prompt)}">Скопировать промпт</button></div>`);
      return;
    }
    if (key === 'mob-spheres') {
      openModal('7 сфер задач на 10–20 минут (C / B / A)', SPHERES.map((sp) => `
        <div class="modal-row">
          <strong>${sp.num} (${sp.time}) — ${sp.title}</strong>
          <span>${sp.desc}</span>
          <div class="modal-actions"><button type="button" class="btn-copy-sm" data-modal="sphere:${sp.id}">Открыть промпт →</button></div>
        </div>`).join(''));
      return;
    }
    if (key === 'blockers') {
      openModal('Блок 10 · Если застрял: Топ-15 сбоев и обходов', BLOCKERS_TOP15.map((b) => `
        <div class="modal-row">
          <strong>${b.n}. ${b.title}</strong>
          <span>${b.fix}</span>
          <a href="${b.url}" target="_blank" rel="noopener noreferrer">${b.label} →</a>
        </div>`).join(''));
      return;
    }
    if (key === 'host-cheat') {
      openModal('Шпаргалка ведущего для быстрых ответов в эфире', `
        <div class="modal-row"><strong>1. Windows ругается на PowerShell:</strong><span><code>Set-ExecutionPolicy -Scope Process RemoteSigned</code> (на одно окно, без прав админа).</span></div>
        <div class="modal-row"><strong>2. Списывает API вместо подписки:</strong><span>Убрать <code>ANTHROPIC_API_KEY</code> и проверить <code>claude auth status --text</code>.</span></div>
        <div class="modal-row"><strong>3. Скилл не грузится в claude.ai:</strong><span>В ZIP должна лежать папка <code>my-skill/SKILL.md</code> и включена опция <em>Code execution and file creation</em>.</span></div>
        <div class="modal-row"><strong>4. Нет доступа к Claude в регионе:</strong><span>Переводим на ту же оболочку <code>insight-agent-starter</code> с <code>AGENTS.md</code> в Codex или Gemini CLI.</span></div>`);
      return;
    }
    if (key === 'gift') {
      openModal('Подарок: навыки редактуры Людмилы Сарычевой (v0.4.0)', renderGiftModalBody());
      return;
    }
    if (key === 'calc-links') {
      const linksHtml = OFFICIAL_LINKS.map((g) => `
        <h3>${g.group}</h3>
        <div class="modal-row">${g.items.map((it) => `<a href="${it.url}" target="_blank" rel="noopener noreferrer">${it.label}</a>`).join('')}</div>`).join('');
      openModal('2 недели пилота · Калькулятор экономии часов и ссылки', `
        <p><strong>4 шага пилота (P45):</strong> 1) выберите одну регулярную рутину → 2) замерьте «до» → 3) прогоняйте 2 недели → 4) посчитайте экономию часов.</p>
        <div class="calc-grid">
          <div class="calc-field"><label for="calc-mins"><span>Минут на 1 рутину</span><strong id="lbl-mins">35 мин</strong></label><input id="calc-mins" data-calc-input type="range" min="10" max="120" step="5" value="35"></div>
          <div class="calc-field"><label for="calc-days"><span>Дней в неделю</span><strong id="lbl-days">5 дн/нед</strong></label><input id="calc-days" data-calc-input type="range" min="1" max="7" step="1" value="5"></div>
          <div class="calc-field" style="grid-column:1/-1;"><label for="calc-tasks"><span>Задач в день</span><strong id="lbl-tasks">2 зад.</strong></label><input id="calc-tasks" data-calc-input type="range" min="1" max="6" step="1" value="2"></div>
        </div>
        <div class="calc-result">
          <div><div class="calc-num" id="calc-week">4.1 ч</div><div class="calc-lbl">в неделю</div></div>
          <div><div class="calc-num" id="calc-month">18 ч</div><div class="calc-lbl">в месяц</div></div>
          <div><div class="calc-num" id="calc-year">196 ч</div><div class="calc-lbl">за год</div></div>
        </div>
        ${linksHtml}`);
      return;
    }
    if (key === 'compare-eras') {
      const rows = SCREENS.map((s) => `
        <button type="button" class="modal-row" style="width:100%;text-align:left;cursor:pointer;${s.id === state.screen ? 'border-color:#005AC2;background:#EEF6FF;' : ''}" data-jump-close="${s.id}">
          <strong>${s.year} · ${s.eraName} (${s.blocks})</strong>
          <span>${s.title}</span>
        </button>`).join('');
      openModal('Сравнить все 7 эпох Apple (1977 → 2026)', rows);
    }
  }

  /* ========================================================================
     GLOBAL EVENT DELEGATION & KEYBOARD PRESENTER MODE
     ======================================================================== */

  document.addEventListener('click', (e) => {
    const t = e.target.closest(
      '[data-go], [data-level], [data-video-idx], [data-action], [data-modal], [data-copy], [data-copy-fun], [data-jump-close], [data-pt-tab], [data-yos-tab], [data-yos-sim], [data-seq6-tab], [data-tahoe-tab], [data-tahoe-meme], [data-open-meme-idx], [data-lb-src], [data-lb-step], [data-lb-close]'
    );
    if (!t) return;

    if (t.hasAttribute('data-lb-close')) { closeLightbox(); return; }
    if (t.hasAttribute('data-lb-step')) { stepLightbox(Number(t.getAttribute('data-lb-step'))); return; }
    if (t.hasAttribute('data-open-meme-idx')) {
      const m = MEMES_17[Number(t.getAttribute('data-open-meme-idx'))];
      if (m) openLightbox([m], 0);
      return;
    }
    if (t.hasAttribute('data-lb-src')) {
      openLightbox([{ src: t.getAttribute('data-lb-src'), title: '', caption: t.getAttribute('data-lb-cap') || '' }], 0);
      return;
    }
    if (t.hasAttribute('data-jump-close')) { closeModal(); goToScreen(Number(t.getAttribute('data-jump-close'))); return; }
    if (t.hasAttribute('data-go')) { goToScreen(Number(t.getAttribute('data-go'))); return; }
    if (t.hasAttribute('data-level')) { setLevel(t.getAttribute('data-level')); return; }
    if (t.hasAttribute('data-video-idx')) { state.videoIdx = Number(t.getAttribute('data-video-idx')); state.videoPlaying = false; mountView(null); return; }
    if (t.hasAttribute('data-pt-tab')) { state.ptTab = t.getAttribute('data-pt-tab'); mountView(null); return; }
    if (t.hasAttribute('data-yos-tab')) { state.yosTab = t.getAttribute('data-yos-tab'); mountView(null); return; }
    if (t.hasAttribute('data-yos-sim')) { state.yosSimMode = t.getAttribute('data-yos-sim'); mountView(null); return; }
    if (t.hasAttribute('data-seq6-tab')) { state.seq6Tab = t.getAttribute('data-seq6-tab'); mountView(null); return; }
    if (t.hasAttribute('data-tahoe-tab')) { state.tahoeTab = t.getAttribute('data-tahoe-tab'); mountView(null); return; }
    if (t.hasAttribute('data-tahoe-meme')) { state.tahoeMemePick = Number(t.getAttribute('data-tahoe-meme')); mountView(null); return; }
    if (t.hasAttribute('data-copy-fun')) { copyText(t.getAttribute('data-copy-fun'), 'Скопировано! Терминал не кусается'); return; }
    if (t.hasAttribute('data-copy')) { copyText(t.getAttribute('data-copy')); return; }
    if (t.hasAttribute('data-modal')) { handleModalTrigger(t.getAttribute('data-modal')); return; }

    const act = t.getAttribute('data-action');
    if (act === 'play-video') { state.videoPlaying = true; mountView(null); }
    else if (act === 'toggle-backstage') { state.showBackstage = !state.showBackstage; mountView(null); }
    else if (act === 'calc-urgent') { state.calcUrgent = !state.calcUrgent; mountView(null); }
    else if (act === 'calc-nocall') { state.calcNoCall = !state.calcNoCall; mountView(null); }
    else if (act === 'calc-agent') { state.calcAgent = !state.calcAgent; mountView(null); }
    else if (act === 'pt-run-summary') { state.ptSummaryRun = true; state.ptNervesSaved += 1; mountView(null); showToast('Сводка готова за 0.4 с!'); }
    else if (act === 'toggle-panic') { state.seqPanicChecked = !state.seqPanicChecked; mountView(null); }
    else if (act === 'red-button') {
      state.vibeIdeaIdx = (state.vibeIdeaIdx + 1) % VIBE_IDEAS.length;
      mountView(null);
      showToast('Ничего не сломалось! Держи идею на 15 мин');
    } else if (act === 'cycle-gift-ba') {
      state.sarychevaExIdx = (state.sarychevaExIdx + 1) % SARYCHEVA_EXAMPLES.length;
      modalBody.innerHTML = renderGiftModalBody();
    }
  });

  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop || e.target.closest('[data-close-modal]')) closeModal();
  });

  lightboxEl.addEventListener('click', (e) => {
    if (e.target === lightboxEl) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (state.lightboxOpen) {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowRight') stepLightbox(1);
      else if (e.key === 'ArrowLeft') stepLightbox(-1);
      return;
    }
    if (state.modalOpen) {
      if (e.key === 'Escape') closeModal();
      return;
    }
    const tag = (e.target && e.target.tagName) || '';
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
    if (e.key === 'ArrowRight' || (e.key === ' ' && tag !== 'BUTTON' && tag !== 'A')) {
      e.preventDefault();
      if (state.screen < 8) goToScreen(state.screen + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (state.screen > 1) goToScreen(state.screen - 1);
    } else if (e.key >= '1' && e.key <= '8') {
      goToScreen(Number(e.key));
    }
  });

  function parseHash() {
    const m = location.hash.match(/^#\/s\/([1-8])$/);
    if (m) return Number(m[1]);
    if (location.hash === '#/mobile' || location.hash === '#/gift') return 8;
    return null;
  }

  window.addEventListener('hashchange', () => {
    const h = parseHash();
    if (h && h !== state.screen) goToScreen(h, { skipHash: true });
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const nowMobile = window.innerWidth <= 768;
      if (nowMobile !== state.isMobile) {
        state.isMobile = nowMobile;
        mountView(null);
      } else {
        paintWallpapers(stageEl);
      }
    }, 100);
  });

  const initialHash = parseHash();
  if (initialHash) {
    state.screen = initialHash;
  }
  mountView(null);
})();
