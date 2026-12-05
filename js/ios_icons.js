// Deterministic iOS 5/6 skeuomorphic SVG icons & water droplets wallpaper
window.IOS_ICONS = {
  // 1. Воркшоп — Classic iOS Notes (leather header + yellow lined pad)
  notes: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="n_leather" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#6B442A"/><stop offset="55%" stop-color="#4A2D19"/><stop offset="100%" stop-color="#311C0E"/>
      </linearGradient>
      <linearGradient id="n_paper" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFF9C4"/><stop offset="100%" stop-color="#F6E58D"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" fill="url(#n_paper)"/>
    <rect width="120" height="32" fill="url(#n_leather)"/>
    <rect y="30" width="120" height="3" fill="#8C2626"/>
    <line x1="0" y1="26" x2="120" y2="26" stroke="#9B6E4C" stroke-width="1.4" stroke-dasharray="4 3" opacity="0.7"/>
    <line x1="0" y1="52" x2="120" y2="52" stroke="#D2BE75" stroke-width="1.6"/>
    <line x1="0" y1="70" x2="120" y2="70" stroke="#D2BE75" stroke-width="1.6"/>
    <line x1="0" y1="88" x2="120" y2="88" stroke="#D2BE75" stroke-width="1.6"/>
    <line x1="0" y1="106" x2="120" y2="106" stroke="#D2BE75" stroke-width="1.6"/>
    <line x1="22" y1="33" x2="22" y2="120" stroke="#DF7B7B" stroke-width="1.6" opacity="0.75"/>
    <rect x="30" y="42" width="66" height="5" rx="2.5" fill="#5A4528" opacity="0.72"/>
    <rect x="30" y="60" width="52" height="5" rx="2.5" fill="#5A4528" opacity="0.58"/>
    <rect x="30" y="78" width="60" height="5" rx="2.5" fill="#5A4528" opacity="0.58"/>
    <rect x="30" y="96" width="38" height="5" rx="2.5" fill="#5A4528" opacity="0.48"/>
  </svg>`,

  // 2. Агент — Classic iOS Messages (glossy green speech bubble)
  messages: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="m_bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#87EC58"/><stop offset="52%" stop-color="#45C826"/><stop offset="100%" stop-color="#229612"/>
      </linearGradient>
      <linearGradient id="m_bub" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#E7F2E4"/>
      </linearGradient>
      <filter id="m_sh" x="-15%" y="-15%" width="130%" height="135%">
        <feDropShadow dx="0" dy="4" stdDeviation="3.5" flood-color="#0E4A06" flood-opacity="0.45"/>
      </filter>
    </defs>
    <rect width="120" height="120" fill="url(#m_bg)"/>
    <path d="M60 26 C35 26 18 41 18 59 C18 69 24 78 33 84 C31 91 25 96 20 98 C30 98 39 94 46 89 C50 90 55 91 60 91 C85 91 102 76 102 59 C102 41 85 26 60 26 Z" fill="url(#m_bub)" filter="url(#m_sh)"/>
  </svg>`,

  // 3. Кейсы — Classic iOS Videos (clapperboard + sky blue)
  videos: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="v_bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#69C4FF"/><stop offset="55%" stop-color="#2B86DF"/><stop offset="100%" stop-color="#1557A8"/>
      </linearGradient>
      <linearGradient id="v_bar" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3E434D"/><stop offset="100%" stop-color="#191C22"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" fill="url(#v_bg)"/>
    <rect width="120" height="36" fill="url(#v_bar)"/>
    <polygon points="10,0 26,0 14,36 -2,36" fill="#F4F6F9"/>
    <polygon points="40,0 56,0 44,36 28,36" fill="#F4F6F9"/>
    <polygon points="70,0 86,0 74,36 58,36" fill="#F4F6F9"/>
    <polygon points="100,0 116,0 104,36 88,36" fill="#F4F6F9"/>
    <rect y="35" width="120" height="3" fill="#0B1320" opacity="0.55"/>
    <circle cx="60" cy="77" r="24" fill="rgba(255,255,255,0.22)" stroke="rgba(255,255,255,0.85)" stroke-width="3"/>
    <polygon points="53,66 74,77 53,88" fill="#FFFFFF"/>
  </svg>`,

  // 4. Границы — Classic iOS Settings (brushed aluminum + gears)
  settings: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="s_bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#DFE3E9"/><stop offset="50%" stop-color="#B5BCC6"/><stop offset="100%" stop-color="#858D99"/>
      </linearGradient>
      <linearGradient id="s_gear" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#585F6B"/><stop offset="100%" stop-color="#2D3139"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" fill="url(#s_bg)"/>
    <circle cx="60" cy="60" r="46" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="2"/>
    <g transform="translate(60,60)" fill="url(#s_gear)">
      <circle r="29"/>
      <rect x="-5" y="-40" width="10" height="80" rx="2"/>
      <rect x="-5" y="-40" width="10" height="80" rx="2" transform="rotate(30)"/>
      <rect x="-5" y="-40" width="10" height="80" rx="2" transform="rotate(60)"/>
      <rect x="-5" y="-40" width="10" height="80" rx="2" transform="rotate(90)"/>
      <rect x="-5" y="-40" width="10" height="80" rx="2" transform="rotate(120)"/>
      <rect x="-5" y="-40" width="10" height="80" rx="2" transform="rotate(150)"/>
      <circle r="19" fill="url(#s_bg)"/>
      <circle r="12" fill="url(#s_gear)"/>
      <circle r="6" fill="#DFE3E9"/>
    </g>
  </svg>`,

  // 5. Практика — Classic Retro Terminal (>_)
  terminal: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="t_frame" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#606673"/><stop offset="100%" stop-color="#252930"/>
      </linearGradient>
      <linearGradient id="t_scr" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1E232A"/><stop offset="100%" stop-color="#0C0E12"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" fill="url(#t_frame)"/>
    <rect x="10" y="10" width="100" height="100" rx="14" fill="url(#t_scr)" stroke="#121418" stroke-width="2"/>
    <polyline points="28,44 50,60 28,76" fill="none" stroke="#78F08A" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="58" y="68" width="32" height="9" rx="2" fill="#E6F4EA"/>
  </svg>`,

  // 5b. Промпты — Classic iOS 5/6 Voice Memos (studio chrome microphone on cobalt steel)
  voice: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="vm_bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3E6EA8"/><stop offset="52%" stop-color="#224A7A"/><stop offset="100%" stop-color="#132D4E"/>
      </linearGradient>
      <linearGradient id="vm_metal" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#B8C2CE"/><stop offset="35%" stop-color="#FFFFFF"/><stop offset="68%" stop-color="#9CA6B4"/><stop offset="100%" stop-color="#5E6775"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" fill="url(#vm_bg)"/>
    <rect x="44" y="20" width="32" height="50" rx="16" fill="url(#vm_metal)" stroke="#2E3642" stroke-width="2"/>
    <line x1="47" y1="32" x2="73" y2="32" stroke="#485260" stroke-width="2.2" opacity="0.65"/>
    <line x1="46" y1="40" x2="74" y2="40" stroke="#485260" stroke-width="2.2" opacity="0.65"/>
    <line x1="46" y1="48" x2="74" y2="48" stroke="#485260" stroke-width="2.2" opacity="0.65"/>
    <line x1="47" y1="56" x2="73" y2="56" stroke="#485260" stroke-width="2.2" opacity="0.65"/>
    <path d="M33 52 C33 69 45 81 60 81 C75 81 87 69 87 52" fill="none" stroke="url(#vm_metal)" stroke-width="6.5" stroke-linecap="round"/>
    <line x1="60" y1="81" x2="60" y2="96" stroke="url(#vm_metal)" stroke-width="6.5" stroke-linecap="round"/>
    <rect x="42" y="94" width="36" height="7" rx="3.5" fill="url(#vm_metal)" stroke="#2E3642" stroke-width="1.2"/>
  </svg>`,

  // 6. Калькулятор — Classic iOS Calculator (+ - x =)
  calculator: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="c_bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#53575E"/><stop offset="100%" stop-color="#232529"/>
      </linearGradient>
      <linearGradient id="c_btn" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#767B84"/><stop offset="100%" stop-color="#484C54"/>
      </linearGradient>
      <linearGradient id="c_org" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFB143"/><stop offset="50%" stop-color="#F28A15"/><stop offset="100%" stop-color="#C96408"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" fill="url(#c_bg)"/>
    <rect x="14" y="14" width="42" height="42" rx="8" fill="url(#c_btn)" stroke="rgba(255,255,255,0.22)"/>
    <rect x="64" y="14" width="42" height="42" rx="8" fill="url(#c_btn)" stroke="rgba(255,255,255,0.22)"/>
    <rect x="14" y="64" width="42" height="42" rx="8" fill="url(#c_btn)" stroke="rgba(255,255,255,0.22)"/>
    <rect x="64" y="64" width="42" height="42" rx="8" fill="url(#c_org)" stroke="rgba(255,255,255,0.35)"/>
    <path d="M35 25v20M25 35h20" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M75 35h20" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M27 77l16 16M43 77L27 93" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
    <path d="M75 80h20M75 91h20" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
  </svg>`,

  // 7. Мемы — Classic iOS Photos (sky + golden sunflower)
  photos: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="p_sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#4A9BF0"/><stop offset="65%" stop-color="#8BC9FA"/><stop offset="100%" stop-color="#CFEAFF"/>
      </linearGradient>
      <radialGradient id="p_core" cx="45%" cy="40%" r="55%">
        <stop offset="0%" stop-color="#6B431E"/><stop offset="100%" stop-color="#2D1808"/>
      </radialGradient>
    </defs>
    <rect width="120" height="120" fill="url(#p_sky)"/>
    <g transform="translate(60,64)">
      <ellipse rx="9" ry="34" fill="#FFD32A" stroke="#E09B00" stroke-width="1"/>
      <ellipse rx="9" ry="34" fill="#FFD32A" stroke="#E09B00" stroke-width="1" transform="rotate(30)"/>
      <ellipse rx="9" ry="34" fill="#FFDD4B" stroke="#E09B00" stroke-width="1" transform="rotate(60)"/>
      <ellipse rx="9" ry="34" fill="#FFD32A" stroke="#E09B00" stroke-width="1" transform="rotate(90)"/>
      <ellipse rx="9" ry="34" fill="#FFDD4B" stroke="#E09B00" stroke-width="1" transform="rotate(120)"/>
      <ellipse rx="9" ry="34" fill="#FFD32A" stroke="#E09B00" stroke-width="1" transform="rotate(150)"/>
      <circle r="16" fill="url(#p_core)" stroke="#B56E0C" stroke-width="2"/>
    </g>
  </svg>`,

  // 8. Календарь 16 дек (classic iOS Calendar icon)
  calendar: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="cal_top" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#E84C3D"/><stop offset="100%" stop-color="#A81812"/>
      </linearGradient>
      <linearGradient id="cal_bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#E5E8EE"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" fill="url(#cal_bg)"/>
    <rect width="120" height="34" fill="url(#cal_top)"/>
    <text x="60" y="24" text-anchor="middle" fill="#FFFFFF" font-family="Helvetica Neue, Golos Text, sans-serif" font-size="16" font-weight="800" letter-spacing="1">СРЕДА</text>
    <text x="60" y="96" text-anchor="middle" fill="#1C1E22" font-family="Helvetica Neue, Golos Text, sans-serif" font-size="64" font-weight="800" letter-spacing="-3">16</text>
  </svg>`,

  // Dock 1: Доклад -> Classic iOS Safari Compass
  safari: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sf_bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#6AC9FF"/><stop offset="50%" stop-color="#2B8AE2"/><stop offset="100%" stop-color="#1450A3"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" fill="url(#sf_bg)"/>
    <circle cx="60" cy="60" r="46" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="4"/>
    <circle cx="60" cy="60" r="39" fill="rgba(16,65,130,0.35)" stroke="rgba(255,255,255,0.45)" stroke-width="1.5"/>
    <polygon points="60,20 71,60 60,66 49,60" fill="#E8322A" transform="rotate(38 60 60)"/>
    <polygon points="60,100 71,60 60,54 49,60" fill="#F5F7FA" transform="rotate(38 60 60)"/>
    <circle cx="60" cy="60" r="5" fill="#D8DEE6" stroke="#425060" stroke-width="1.5"/>
  </svg>`,

  // Dock 2: Подготовка -> Classic iOS Reminders Checklist
  checklist: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="cl_bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FCFCFD"/><stop offset="100%" stop-color="#DFE3EA"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" fill="url(#cl_bg)"/>
    <line x1="0" y1="40" x2="120" y2="40" stroke="#CBD2DC" stroke-width="1.5"/>
    <line x1="0" y1="78" x2="120" y2="78" stroke="#CBD2DC" stroke-width="1.5"/>
    <circle cx="28" cy="22" r="9" fill="#35B82A"/><polyline points="23,22 27,26 34,18" fill="none" stroke="#FFF" stroke-width="3" stroke-linecap="round"/>
    <rect x="46" y="18" width="56" height="8" rx="4" fill="#4A5260"/>
    <circle cx="28" cy="59" r="9" fill="#2A84E6"/><polyline points="23,59 27,63 34,55" fill="none" stroke="#FFF" stroke-width="3" stroke-linecap="round"/>
    <rect x="46" y="55" width="48" height="8" rx="4" fill="#4A5260"/>
    <circle cx="28" cy="97" r="9" fill="#F08B1D"/><polyline points="23,97 27,101 34,93" fill="none" stroke="#FFF" stroke-width="3" stroke-linecap="round"/>
    <rect x="46" y="93" width="52" height="8" rx="4" fill="#4A5260"/>
  </svg>`,

  // Dock 4: Шпаргалка -> Classic iOS iBooks (warm oak wood + open book)
  books: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bk_bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#DF9A57"/><stop offset="50%" stop-color="#B96F31"/><stop offset="100%" stop-color="#8A4B1B"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" fill="url(#bk_bg)"/>
    <path d="M18 32 Q39 24 58 34 L58 92 Q39 82 18 90 Z" fill="#FFFDF7" stroke="#6E3A12" stroke-width="2"/>
    <path d="M102 32 Q81 24 62 34 L62 92 Q81 82 102 90 Z" fill="#F4EDE0" stroke="#6E3A12" stroke-width="2"/>
    <line x1="26" y1="46" x2="50" y2="48" stroke="#9A7E5E" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="26" y1="58" x2="50" y2="60" stroke="#9A7E5E" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="26" y1="70" x2="46" y2="72" stroke="#9A7E5E" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="70" y1="48" x2="94" y2="46" stroke="#9A7E5E" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="70" y1="60" x2="94" y2="58" stroke="#9A7E5E" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="70" y1="72" x2="88" y2="70" stroke="#9A7E5E" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`
};

// Render classic iOS 4/5/6 water droplets wallpaper into an SVG element
window.renderWaterDroplets = function (svgId, width, height, count) {
  const svg = document.getElementById(svgId);
  if (!svg) return;
  const ns = 'http://www.w3.org/2000/svg';
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);

  const defs = document.createElementNS(ns, 'defs');
  defs.innerHTML = `
    <radialGradient id="dropGrad" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="rgba(255,255,255,0.42)"/>
      <stop offset="45%" stop-color="rgba(180,220,248,0.16)"/>
      <stop offset="82%" stop-color="rgba(20,48,74,0.34)"/>
      <stop offset="100%" stop-color="rgba(185,225,255,0.45)"/>
    </radialGradient>
  `;
  svg.appendChild(defs);

  // Deterministic pseudo-random generator
  let seed = 4219;
  function rand() {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  }

  for (let i = 0; i < count; i++) {
    const cx = rand() * width;
    const cy = rand() * height;
    const r = 3.5 + Math.pow(rand(), 2.2) * 20;
    const ry = r * (0.94 + rand() * 0.14);

    // Drop shadow underneath
    const sh = document.createElementNS(ns, 'ellipse');
    sh.setAttribute('cx', (cx + r * 0.14).toFixed(1));
    sh.setAttribute('cy', (cy + r * 0.24).toFixed(1));
    sh.setAttribute('rx', (r * 1.02).toFixed(1));
    sh.setAttribute('ry', (ry * 1.02).toFixed(1));
    sh.setAttribute('fill', 'rgba(8, 22, 38, 0.32)');
    svg.appendChild(sh);

    // Translucent water droplet body
    const body = document.createElementNS(ns, 'ellipse');
    body.setAttribute('cx', cx.toFixed(1));
    body.setAttribute('cy', cy.toFixed(1));
    body.setAttribute('rx', r.toFixed(1));
    body.setAttribute('ry', ry.toFixed(1));
    body.setAttribute('fill', 'url(#dropGrad)');
    body.setAttribute('stroke', 'rgba(215, 238, 255, 0.28)');
    body.setAttribute('stroke-width', '0.8');
    svg.appendChild(body);

    // Crisp top-left specular highlight
    const hl = document.createElementNS(ns, 'ellipse');
    hl.setAttribute('cx', (cx - r * 0.32).toFixed(1));
    hl.setAttribute('cy', (cy - ry * 0.34).toFixed(1));
    hl.setAttribute('rx', (r * 0.26).toFixed(1));
    hl.setAttribute('ry', (ry * 0.18).toFixed(1));
    hl.setAttribute('fill', 'rgba(255, 255, 255, 0.72)');
    svg.appendChild(hl);

    // Bottom internal caustic glow
    const ca = document.createElementNS(ns, 'ellipse');
    ca.setAttribute('cx', (cx + r * 0.12).toFixed(1));
    ca.setAttribute('cy', (cy + ry * 0.48).toFixed(1));
    ca.setAttribute('rx', (r * 0.42).toFixed(1));
    ca.setAttribute('ry', (ry * 0.16).toFixed(1));
    ca.setAttribute('fill', 'rgba(180, 230, 255, 0.36)');
    svg.appendChild(ca);
  }
};

// Render classic iOS status bar icons
window.renderStatusBar = function (elId, opts) {
  const el = document.getElementById(elId);
  if (!el) return;
  const carrier = opts.carrier || 'Insight OS';
  const center = opts.center || 'Ср, 16.12 · 12:00 МСК';
  el.innerHTML = `
    <div class="sb-left">
      <svg width="22" height="12" viewBox="0 0 22 12" fill="#FFFFFF">
        <rect x="0" y="8" width="3" height="4" rx="0.6"/>
        <rect x="4.5" y="6" width="3" height="6" rx="0.6"/>
        <rect x="9" y="4" width="3" height="8" rx="0.6"/>
        <rect x="13.5" y="2" width="3" height="10" rx="0.6"/>
        <rect x="18" y="0" width="3" height="12" rx="0.6"/>
      </svg>
      <span>${carrier}</span>
      <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round">
        <path d="M1.5 4.2 C5.2 0.8 10.8 0.8 14.5 4.2"/>
        <path d="M4.2 7 C6.4 5 9.6 5 11.8 7"/>
        <circle cx="8" cy="10" r="1.2" fill="#FFFFFF" stroke="none"/>
      </svg>
    </div>
    <div class="sb-center">${center}</div>
    <div class="sb-right">
      <span>100%</span>
      <svg width="26" height="13" viewBox="0 0 26 13">
        <rect x="0.8" y="1.2" width="21.5" height="10.6" rx="2.2" fill="none" stroke="rgba(255,255,255,0.88)" stroke-width="1.3"/>
        <rect x="2.6" y="3" width="18" height="7" rx="1" fill="#63E63A"/>
        <rect x="23" y="4.2" width="2.2" height="4.6" rx="0.8" fill="rgba(255,255,255,0.88)"/>
      </svg>
    </div>
  `;
};
