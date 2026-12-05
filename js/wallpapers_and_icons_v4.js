/* ==========================================================================
   Procedural Wallpapers & Era-Authentic Icon Systems for all 7 Apple Eras
   (1977 Apple II -> 1984 System 1 -> 1997 Platinum -> 2009 Snow Leopard ->
    2014 Yosemite -> 2024 Sequoia -> 2026 Tahoe Liquid Glass)
   ========================================================================== */

(function (global) {
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* 1-bit Susan Kare-style Icons for Macintosh System 1 (1984) — STRICTLY #000/#FFF */
  const SYS1_ICONS = {
    disk: `<svg viewBox="0 0 32 32" width="38" height="38" shape-rendering="crispEdges" aria-hidden="true">
      <rect x="3" y="3" width="26" height="26" fill="#FFFFFF" stroke="#000000" stroke-width="2"/>
      <rect x="8" y="3" width="16" height="10" fill="#000000"/>
      <rect x="18" y="5" width="4" height="6" fill="#FFFFFF"/>
      <rect x="7" y="17" width="18" height="12" fill="#FFFFFF" stroke="#000000" stroke-width="1.5"/>
      <line x1="10" y1="21" x2="22" y2="21" stroke="#000000" stroke-width="1.5"/>
      <line x1="10" y1="25" x2="19" y2="25" stroke="#000000" stroke-width="1.5"/>
    </svg>`,
    trash: `<svg viewBox="0 0 32 32" width="38" height="38" shape-rendering="crispEdges" aria-hidden="true">
      <rect x="11" y="2" width="10" height="3" fill="#FFFFFF" stroke="#000000" stroke-width="1.5"/>
      <rect x="5" y="5" width="22" height="3" fill="#FFFFFF" stroke="#000000" stroke-width="1.5"/>
      <rect x="7" y="8" width="18" height="21" fill="#FFFFFF" stroke="#000000" stroke-width="2"/>
      <line x1="11" y1="11" x2="11" y2="26" stroke="#000000" stroke-width="1.5"/>
      <line x1="16" y1="11" x2="16" y2="26" stroke="#000000" stroke-width="1.5"/>
      <line x1="21" y1="11" x2="21" y2="26" stroke="#000000" stroke-width="1.5"/>
    </svg>`
  };

  /* Mac OS 8/9 Platinum (1997) Desktop Icons (lavender/blue-grey folders + classic trash) */
  const PLATINUM_ICONS = {
    hd: `<svg viewBox="0 0 40 40" width="42" height="42" aria-hidden="true">
      <polygon points="8,10 32,10 36,27 4,27" fill="#E6E6EE" stroke="#222" stroke-width="1.3"/>
      <rect x="4" y="27" width="32" height="7" fill="#B8B8C8" stroke="#222" stroke-width="1.3"/>
      <rect x="8" y="30" width="14" height="2" fill="#333"/>
      <circle cx="30" cy="30.5" r="1.5" fill="#46B846"/>
    </svg>`,
    folder: `<svg viewBox="0 0 40 40" width="42" height="42" aria-hidden="true">
      <path d="M4 11 H15 L18 14 H36 V32 H4 Z" fill="#9999CC" stroke="#222244" stroke-width="1.3"/>
      <rect x="4" y="15" width="32" height="17" fill="#BBBBEE" stroke="#222244" stroke-width="1.3"/>
      <line x1="5" y1="16" x2="35" y2="16" stroke="#FFFFFF" stroke-width="1"/>
    </svg>`,
    trash: `<svg viewBox="0 0 40 40" width="42" height="42" aria-hidden="true">
      <rect x="14" y="5" width="12" height="3" fill="#DDDDDD" stroke="#222" stroke-width="1.2"/>
      <rect x="8" y="8" width="24" height="4" fill="#CCCCCC" stroke="#222" stroke-width="1.2"/>
      <polygon points="10,12 30,12 28,35 12,35" fill="#E6E6EC" stroke="#222" stroke-width="1.3"/>
      <line x1="15" y1="15" x2="16" y2="32" stroke="#777" stroke-width="1.4"/>
      <line x1="20" y1="15" x2="20" y2="32" stroke="#777" stroke-width="1.4"/>
      <line x1="25" y1="15" x2="24" y2="32" stroke="#777" stroke-width="1.4"/>
    </svg>`
  };

  function drawAurora(canvas) {
    if (!canvas) return;
    const w = canvas.width = canvas.offsetWidth || window.innerWidth || 1440;
    const h = canvas.height = canvas.offsetHeight || window.innerHeight || 900;
    const ctx = canvas.getContext('2d');
    const base = ctx.createLinearGradient(0, 0, w, h);
    base.addColorStop(0.0, '#070817'); base.addColorStop(0.45, '#120C2B'); base.addColorStop(1.0, '#060714');
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    const teal = ctx.createRadialGradient(w * 0.16, h * 0.80, 10, w * 0.22, h * 0.78, w * 0.42);
    teal.addColorStop(0, 'rgba(26,134,168,0.42)'); teal.addColorStop(1, 'rgba(10,14,38,0)');
    ctx.fillStyle = teal; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.translate(w * 0.54, h * 0.48); ctx.rotate(-0.42);
    const neb = ctx.createRadialGradient(0, 0, 20, 0, 0, w * 0.56);
    neb.addColorStop(0.0, 'rgba(252,205,245,0.88)'); neb.addColorStop(0.22, 'rgba(222,92,198,0.78)');
    neb.addColorStop(0.50, 'rgba(134,38,152,0.52)'); neb.addColorStop(1.0, 'rgba(12,8,30,0)');
    ctx.scale(1.25, 0.62); ctx.fillStyle = neb; ctx.beginPath(); ctx.arc(0, 0, w * 0.56, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    const rand = mulberry32(1062009);
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = `rgba(255,255,255,${0.25 + rand() * 0.72})`;
      ctx.beginPath(); ctx.arc(rand() * w, rand() * h, rand() < 0.08 ? 1.8 : 0.85, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawYosemite(canvas) {
    if (!canvas) return;
    const w = canvas.width = canvas.offsetWidth || window.innerWidth || 1440;
    const h = canvas.height = canvas.offsetHeight || window.innerHeight || 900;
    const ctx = canvas.getContext('2d');
    const sky = ctx.createLinearGradient(0, 0, w, h * 0.72);
    sky.addColorStop(0.0, '#FCE3C0'); sky.addColorStop(0.26, '#F4AE86'); sky.addColorStop(0.56, '#D98E9A');
    sky.addColorStop(0.82, '#9A709E'); sky.addColorStop(1.0, '#725686');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath(); ctx.moveTo(w * 0.24, h); ctx.lineTo(w * 0.34, h * 0.44); ctx.lineTo(w * 0.42, h * 0.36);
    ctx.lineTo(w * 0.46, h * 0.19); ctx.bezierCurveTo(w * 0.56, h * 0.10, w * 0.72, h * 0.11, w * 0.88, h * 0.22);
    ctx.lineTo(w * 1.02, h * 0.32); ctx.lineTo(w * 1.02, h); ctx.closePath();
    const rock = ctx.createLinearGradient(w * 0.36, h * 0.16, w * 0.88, h * 0.92);
    rock.addColorStop(0.0, '#6E5860'); rock.addColorStop(0.32, '#8F6A5E'); rock.addColorStop(0.58, '#555A6B'); rock.addColorStop(1.0, '#2B303C');
    ctx.fillStyle = rock; ctx.fill(); ctx.clip();
    const sunlit = ctx.createRadialGradient(w * 0.62, h * 0.38, 20, w * 0.60, h * 0.42, w * 0.24);
    sunlit.addColorStop(0, 'rgba(255,208,138,0.86)'); sunlit.addColorStop(0.5, 'rgba(222,146,98,0.48)'); sunlit.addColorStop(1, 'rgba(70,62,74,0)');
    ctx.fillStyle = sunlit; ctx.fillRect(0, 0, w, h); ctx.restore();
    ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, h * 0.80); ctx.lineTo(w * 0.16, h * 0.74); ctx.lineTo(w * 0.28, h * 0.66);
    ctx.lineTo(w * 0.52, h * 0.88); ctx.lineTo(w * 0.64, h); ctx.closePath();
    ctx.fillStyle = '#242830'; ctx.fill();
  }

  function drawSequoia(canvas) {
    if (!canvas) return;
    const w = canvas.width = canvas.offsetWidth || window.innerWidth || 1440;
    const h = canvas.height = canvas.offsetHeight || window.innerHeight || 900;
    const ctx = canvas.getContext('2d');
    const base = ctx.createLinearGradient(0, 0, w, h);
    base.addColorStop(0.0, '#1B4CB8'); base.addColorStop(0.5, '#5A6AC0'); base.addColorStop(1.0, '#F0A45A');
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    const vx = w * 0.50, vy = -h * 0.16, R = Math.hypot(w, h) * 1.4;
    const rays = [
      { a0: 1.98, a1: 2.38, c0: '#F29A52', c1: '#D86C3B' }, { a0: 1.72, a1: 2.02, c0: '#7B74B8', c1: '#4D5CAE' },
      { a0: 1.48, a1: 1.76, c0: '#2E6AD0', c1: '#1246B0' }, { a0: 1.24, a1: 1.52, c0: '#1044AE', c1: '#0A328E' },
      { a0: 1.02, a1: 1.28, c0: '#1D52BA', c1: '#2A5CB8' }, { a0: 0.84, a1: 1.06, c0: '#C87E62', c1: '#9872A8' },
      { a0: 0.62, a1: 0.88, c0: '#F6BA76', c1: '#EE9B54' }, { a0: 0.36, a1: 0.66, c0: '#FCE0A8', c1: '#F5B56E' },
      { a0: 0.14, a1: 0.40, c0: '#F09858', c1: '#D67848' }, { a0: -0.10, a1: 0.18, c0: '#7074BA', c1: '#3D62BC' }
    ];
    rays.forEach((ray) => {
      ctx.save(); ctx.filter = 'blur(8px)';
      const x1 = vx + Math.cos(ray.a0 + Math.PI * 0.5) * R, y1 = vy + Math.sin(ray.a0 + Math.PI * 0.5) * R;
      const x2 = vx + Math.cos(ray.a1 + Math.PI * 0.5) * R, y2 = vy + Math.sin(ray.a1 + Math.PI * 0.5) * R;
      const g = ctx.createLinearGradient(vx, 0, (x1 + x2) * 0.5, h);
      g.addColorStop(0, ray.c0); g.addColorStop(1, ray.c1); ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.closePath(); ctx.fill(); ctx.restore();
    });
  }

  function drawTahoe(canvas) {
    if (!canvas) return;
    const w = canvas.width = canvas.offsetWidth || window.innerWidth || 1440;
    const h = canvas.height = canvas.offsetHeight || window.innerHeight || 900;
    const ctx = canvas.getContext('2d');
    const sky = ctx.createLinearGradient(0, 0, w * 0.9, h);
    sky.addColorStop(0.0, '#6AB2E8'); sky.addColorStop(0.24, '#8ECBF0'); sky.addColorStop(0.46, '#CBE6F0');
    sky.addColorStop(0.66, '#288CE4'); sky.addColorStop(1.0, '#0B3DA8');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    const mist = ctx.createRadialGradient(w * 0.22, h * 0.34, 20, w * 0.24, h * 0.36, w * 0.44);
    mist.addColorStop(0, 'rgba(244,232,204,0.92)'); mist.addColorStop(0.42, 'rgba(222,228,224,0.62)'); mist.addColorStop(1, 'rgba(120,186,232,0)');
    ctx.fillStyle = mist; ctx.fillRect(0, 0, w, h);
    function drawRibbon(pts, cStops, blurPx) {
      ctx.save(); if (blurPx) ctx.filter = `blur(${blurPx}px)`;
      const g = ctx.createLinearGradient(pts[0], pts[1], pts[6], pts[7]);
      cStops.forEach(([p, c]) => g.addColorStop(p, c)); ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); ctx.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]);
      ctx.lineTo(w + 80, h + 80); ctx.lineTo(-80, h + 80); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    drawRibbon([-60, h * 0.64, w * 0.28, h * 0.42, w * 0.56, h * 0.14, w + 80, h * 0.04], [[0,'#36A8E8'],[0.45,'#1A76DE'],[1,'#0C3BA0']], 2);
    drawRibbon([-60, h * 0.78, w * 0.30, h * 0.54, w * 0.68, h * 0.36, w + 80, h * 0.22], [[0,'#46C0F0'],[0.4,'#1B82E6'],[1,'#0A2E8C']], 14);
    drawRibbon([-60, h * 0.90, w * 0.36, h * 0.74, w * 0.68, h * 0.52, w + 80, h * 0.46], [[0,'#166CE0'],[0.5,'#0B42B8'],[1,'#1462C8']], 22);
  }

  function makeSq(id, t, b, inner, glass) {
    const rim = glass ? `<ellipse cx="32" cy="14" rx="22" ry="9" fill="rgba(255,255,255,0.22)"/><rect x="4.75" y="4.75" width="54.5" height="54.5" rx="13.8" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="1.4"/>` : '';
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="i_${id}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0%" stop-color="${t}"/><stop offset="100%" stop-color="${b}"/></linearGradient></defs><rect x="5" y="5" width="54" height="54" rx="13.5" fill="url(#i_${id})"/>${inner}${rim}</svg>`;
  }

  const OSX_ICONS = {
    finder: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="7" y="8" width="50" height="48" rx="4" fill="#EAF4FF" stroke="#1F4D96" stroke-width="1.4"/><path d="M11 8 H35 C30 22 29 32 34 36 H27 C27 45 29 52 33 56 H11 Q7 56 7 52 V12 Q7 8 11 8 Z" fill="#4690E8"/><rect x="19" y="21" width="3.5" height="7" rx="1.6" fill="#182D54"/><rect x="42" y="21" width="3.5" height="7" rx="1.6" fill="#182D54"/><path d="M18 41 Q32 50 46 41" fill="none" stroke="#182D54" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    compass: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" fill="#C4CCD8" stroke="#4C5460" stroke-width="1.2"/><circle cx="32" cy="32" r="22.5" fill="#2286E3"/><polygon points="45,17 35,35 29,29" fill="#E6392E"/><polygon points="19,47 29,29 35,35" fill="#F4F7FA"/></svg>`,
    cases: `<svg viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-7 32 32)"><rect x="8" y="13" width="38" height="34" rx="2" fill="#FFF" stroke="#7A8290"/><rect x="11" y="16" width="32" height="24" fill="#3B82C4"/></g><g transform="rotate(6 38 36)"><rect x="20" y="21" width="34" height="30" rx="2" fill="#FFF" stroke="#7A8290"/><rect x="23" y="24" width="28" height="20" fill="#E87A3E"/><polygon points="34,29 43,34 34,39" fill="#FFF"/></g></svg>`,
    agent: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 9 C16 9 6 18.5 6 30.5 C6 37 9.5 43 15 46.8 L11 56 L22.5 51.2 C25.5 52 28.7 52.4 32 52.4 C48 52.4 58 42.5 58 30.5 C58 18.5 48 9 32 9 Z" fill="#3696F2" stroke="#124088" stroke-width="1.3"/><circle cx="23" cy="31" r="3.4" fill="#FFF"/><circle cx="32" cy="31" r="3.4" fill="#FFF"/><circle cx="41" cy="31" r="3.4" fill="#FFF"/></svg>`,
    practice: `<svg viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-6 32 32)"><rect x="10" y="11" width="44" height="44" rx="4" fill="#FFF" stroke="#7A8290"/><path d="M10 15 Q10 11 14 11 H50 Q54 11 54 15 V24 H10 Z" fill="#D93B32"/><text x="32" y="20.5" text-anchor="middle" font-size="8" font-weight="700" fill="#FFF">ДЕК</text><text x="32" y="45" text-anchor="middle" font-size="22" font-weight="700" fill="#222">16</text></g></svg>`,
    folder: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 16 Q6 12 10 12 H24 L31 18 H54 Q58 18 58 22 V48 Q58 52 54 52 H10 Q6 52 6 48 Z" fill="#7AB4EA" stroke="#467BB2"/><rect x="6" y="21" width="52" height="31" rx="3" fill="#98CCF8" stroke="#467BB2"/></svg>`,
    memes: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="7" y="10" width="50" height="44" rx="5" fill="#FFF" stroke="#5A6472" stroke-width="1.4"/><rect x="11" y="14" width="42" height="30" rx="2" fill="#FFD166"/><circle cx="24" cy="26" r="3" fill="#1D222B"/><circle cx="40" cy="26" r="3" fill="#1D222B"/><path d="M22 34 Q32 42 42 34" fill="none" stroke="#1D222B" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    trash: `<svg viewBox="0 0 64 64" aria-hidden="true"><polygon points="14,16 50,16 45,56 19,56" fill="#CBD2DC" stroke="#4A515C" stroke-width="1.3"/><ellipse cx="32" cy="16" rx="18" ry="4.5" fill="#E4E9F0" stroke="#5A626E"/></svg>`
  };

  const YOSEMITE_ICONS = {
    finder: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="7" y="8" width="50" height="48" rx="6" fill="#E6F2FF"/><path d="M13 8 H35 C31 22 30 31 35 35 H28 C28 43 30 50 34 56 H13 Q7 56 7 50 V14 Q7 8 13 8 Z" fill="#3B99FC"/><rect x="19" y="21" width="3.5" height="7" rx="1.5" fill="#1D3557"/><rect x="42" y="21" width="3.5" height="7" rx="1.5" fill="#1D3557"/><path d="M18 41 Q32 49 46 41" fill="none" stroke="#1D3557" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    safari: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="#FFF"/><circle cx="32" cy="32" r="23" fill="#2396F3"/><polygon points="44,20 35,35 29,29" fill="#FF4B3E"/><polygon points="20,44 29,29 35,35" fill="#F2F4F8"/></svg>`,
    agent: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="25" fill="#34C759"/><path d="M32 18 C22 18 16 23.5 16 30.8 C16 35 18.5 38.6 22.5 41 L20.5 47 L27.5 43.5 C29 43.8 30.5 44 32 44 C42 44 48 38.2 48 30.8 C48 23.5 42 18 32 18 Z" fill="#FFF"/></svg>`,
    notes: `<svg viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-7 32 32)"><rect x="12" y="10" width="40" height="44" rx="4" fill="#FFF" stroke="#D2D6DC"/><path d="M12 14 Q12 10 16 10 H48 Q52 10 52 14 V21 H12 Z" fill="#F6C343"/></g></svg>`,
    terminal: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="12" width="48" height="40" rx="5" fill="#23272F" stroke="#B6BCC6" stroke-width="2"/><path d="M18 26 L25 32 L18 38" fill="none" stroke="#FFF" stroke-width="2.6" stroke-linecap="round"/><line x1="28" y1="38" x2="39" y2="38" stroke="#FFF" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    folder: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 18 Q8 14 12 14 H26 L30 18 H52 Q56 18 56 22 V48 Q56 52 52 52 H12 Q8 52 8 48 Z" fill="#70B8F7"/><rect x="8" y="23" width="48" height="29" rx="3" fill="#89C8FA"/></svg>`,
    memes: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="10" width="48" height="44" rx="7" fill="#FFCC00"/><circle cx="24" cy="27" r="3.4" fill="#1D1D1F"/><circle cx="40" cy="27" r="3.4" fill="#1D1D1F"/><path d="M21 37 Q32 45 43 37" fill="none" stroke="#1D1D1F" stroke-width="2.8" stroke-linecap="round"/></svg>`,
    trash: `<svg viewBox="0 0 64 64" aria-hidden="true"><polygon points="16,16 48,16 44,54 20,54" fill="#E6EAEF" stroke="#A0A7B2" stroke-width="1.3"/><line x1="14" y1="16" x2="50" y2="16" stroke="#8C94A0" stroke-width="2.5"/></svg>`
  };

  const SQUIRCLE_ICONS = {
    finder: makeSq('sf', '#5AC0FF', '#1C7EF2', `<rect x="5" y="5" width="27" height="54" rx="13.5" fill="rgba(255,255,255,0.18)"/><rect x="20" y="21" width="3.5" height="7.5" rx="1.6" fill="#FFF"/><rect x="41" y="21" width="3.5" height="7.5" rx="1.6" fill="#FFF"/><path d="M19 41 Q32 49 45 41" fill="none" stroke="#FFF" stroke-width="2.8" stroke-linecap="round"/>`, false),
    agent: makeSq('sa', '#4CD964', '#24A842', `<path d="M32 16 C21 16 14 22.4 14 30.5 C14 35.2 16.8 39.2 21 41.8 L19 49 L27 45.2 C28.6 45.6 30.3 45.8 32 45.8 C43 45.8 50 39.2 50 30.5 C50 22.4 43 16 32 16 Z" fill="#FFF"/>`, false),
    cases: makeSq('sc', '#9B5CF6', '#5F2EE0', `<rect x="15" y="17" width="34" height="30" rx="6.5" fill="rgba(255,255,255,0.24)"/><polygon points="27,23 42,32 27,41" fill="#FFF"/>`, false),
    practice: makeSq('sp', '#3DA9FC', '#006AE6', `<circle cx="32" cy="32" r="17" fill="rgba(255,255,255,0.22)"/><path d="M23 32.5 L29.5 39 L41.5 26" fill="none" stroke="#FFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`, false),
    prompts: makeSq('sm', '#FF5E7E', '#D1244E', `<rect x="16" y="16" width="32" height="32" rx="7" fill="#FFF"/><path d="M23 25 L29 31 L23 37" fill="none" stroke="#D1244E" stroke-width="3" stroke-linecap="round"/><line x1="32" y1="37" x2="41" y2="37" stroke="#D1244E" stroke-width="3" stroke-linecap="round"/>`, false),
    terminal: makeSq('st', '#3B4250', '#1E222A', `<path d="M19 25 L26 32 L19 39" fill="none" stroke="#FFF" stroke-width="3" stroke-linecap="round"/><line x1="29" y1="39" x2="42" y2="39" stroke="#FFF" stroke-width="3" stroke-linecap="round"/>`, false),
    folder: makeSq('sl', '#76C9FA', '#308CE2', `<path d="M14 21 Q14 17 18 17 H28 L31 21 H46 Q50 21 50 25 V43 Q50 47 46 47 H18 Q14 47 14 43 Z" fill="#FFF"/>`, false),
    memes: makeSq('s_memes', '#FFCC33', '#F59E0B', `<circle cx="24" cy="27" r="3.4" fill="#1D1D1F"/><circle cx="40" cy="27" r="3.4" fill="#1D1D1F"/><path d="M21 37 Q32 45 43 37" fill="none" stroke="#1D1D1F" stroke-width="3" stroke-linecap="round"/>`, false),
    trash: makeSq('sr', '#E4EAF0', '#B0BCC9', `<path d="M22 21 H42 L39.5 47 H24.5 Z" fill="#FFF" stroke="#6E7C8D" stroke-width="1.4"/>`, false)
  };

  const TAHOE_ICONS = {
    finder: makeSq('tf', '#6BC5FF', '#1470E6', `<rect x="5" y="5" width="27" height="54" rx="13.5" fill="rgba(255,255,255,0.18)"/><rect x="20" y="21" width="3.5" height="7.5" rx="1.6" fill="#FFF"/><rect x="41" y="21" width="3.5" height="7.5" rx="1.6" fill="#FFF"/><path d="M19 41 Q32 49 45 41" fill="none" stroke="#FFF" stroke-width="2.8" stroke-linecap="round"/>`, true),
    agent: makeSq('ta', '#3AD978', '#14A34A', `<path d="M32 16 C21 16 14 22.4 14 30.5 C14 35.2 16.8 39.2 21 41.8 L19 49 L27 45.2 C28.6 45.6 30.3 45.8 32 45.8 C43 45.8 50 39.2 50 30.5 C50 22.4 43 16 32 16 Z" fill="#FFF"/>`, true),
    cases: makeSq('tc', '#A56EFF', '#6330E6', `<rect x="15" y="17" width="34" height="30" rx="6.5" fill="rgba(255,255,255,0.24)"/><polygon points="27,23 42,32 27,41" fill="#FFF"/>`, true),
    practice: makeSq('tp', '#46B4FF', '#006AE6', `<circle cx="32" cy="32" r="17" fill="rgba(255,255,255,0.22)"/><path d="M23 32.5 L29.5 39 L41.5 26" fill="none" stroke="#FFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`, true),
    prompts: makeSq('tm', '#FF6680', '#D92652', `<rect x="16" y="16" width="32" height="32" rx="7" fill="#FFF"/><path d="M23 25 L29 31 L23 37" fill="none" stroke="#D92652" stroke-width="3" stroke-linecap="round"/><line x1="32" y1="37" x2="41" y2="37" stroke="#D92652" stroke-width="3" stroke-linecap="round"/>`, true),
    calc: makeSq('tk', '#434A59', '#1D2028', `<rect x="16" y="15" width="32" height="9" rx="3" fill="rgba(255,255,255,0.2)"/><circle cx="22" cy="33" r="4" fill="rgba(255,255,255,0.75)"/><circle cx="32" cy="33" r="4" fill="rgba(255,255,255,0.75)"/><circle cx="42" cy="33" r="4" fill="#FF9F0A"/><circle cx="22" cy="43" r="4" fill="rgba(255,255,255,0.75)"/><circle cx="32" cy="43" r="4" fill="rgba(255,255,255,0.75)"/><circle cx="42" cy="43" r="4" fill="#FF9F0A"/>`, true),
    folder: makeSq('tl', '#78CEFF', '#288CE6', `<path d="M14 21 Q14 17 18 17 H28 L31 21 H46 Q50 21 50 25 V43 Q50 47 46 47 H18 Q14 47 14 43 Z" fill="#FFF"/>`, true),
    memes: makeSq('t_memes', '#FFD43B', '#F59E0B', `<circle cx="24" cy="27" r="3.4" fill="#1D1D1F"/><circle cx="40" cy="27" r="3.4" fill="#1D1D1F"/><path d="M21 37 Q32 45 43 37" fill="none" stroke="#1D1D1F" stroke-width="3" stroke-linecap="round"/>`, true),
    trash: makeSq('tr', '#D8E2EC', '#9BA8B8', `<path d="M22 21 H42 L39.5 47 H24.5 Z" fill="#FFF" stroke="#697788" stroke-width="1.4"/>`, true)
  };

  const MENU_EMBLEM_SVG = `<svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M8 1.5 L14 8 L8 14.5 L2 8 Z M8 4.4 L4.9 8 L8 11.6 L11.1 8 Z"/></svg>`;
  const SPOTLIGHT_SVG = `<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="6.8" cy="6.8" r="4.6"/><line x1="10.4" y1="10.4" x2="14.2" y2="14.2"/></svg>`;
  const WIFI_SVG = `<svg viewBox="0 0 18 14" width="15" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M1.5 4.6 C5.8 0.8 12.2 0.8 16.5 4.6"/><path d="M4.4 7.6 C7 5.2 11 5.2 13.6 7.6"/><circle cx="9" cy="11.2" r="1.4" fill="currentColor" stroke="none"/></svg>`;
  const CONTROL_CENTER_SVG = `<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="1.5" y="2.2" width="13" height="4.8" rx="2.4"/><circle cx="11.4" cy="4.6" r="1.5" fill="currentColor" stroke="none"/><rect x="1.5" y="9" width="13" height="4.8" rx="2.4"/><circle cx="4.6" cy="11.4" r="1.5" fill="currentColor" stroke="none"/></svg>`;

  const ERA_TO_SCREEN = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 8 };
  const YEARS = ['1977', '1984', '1997', '2009', '2014', '2024', '2026'];

  function renderJourney7HTML(eraIdx, blockNum, activeSeg) {
    let h = '<div class="j7-years" role="navigation" aria-label="Шкала 7 эпох Apple">';
    YEARS.forEach((yr, i) => {
      const n = i + 1;
      const c = n < eraIdx ? 'j7-pill is-done' : (n === eraIdx ? 'j7-pill is-now' : 'j7-pill');
      const targetScreen = ERA_TO_SCREEN[n];
      h += `<button type="button" class="${c}" data-go="${targetScreen}" aria-current="${n === eraIdx ? 'step' : 'false'}">${yr}</button>`;
      if (i < YEARS.length - 1) h += '<span class="j7-arr" aria-hidden="true">›</span>';
    });
    h += `</div><div class="j7-meta"><div class="j7-abc" role="group" aria-label="Переключатель уровня C B A">`;
    ['C', 'B', 'A'].forEach((s) => {
      h += `<button type="button" class="${s === activeSeg ? 'is-on' : ''}" data-level="${s}" aria-pressed="${s === activeSeg}">${s}</button>`;
    });
    h += `</div><span class="j7-step">Эпоха ${eraIdx}/7 · Блок ${blockNum}/11</span></div>`;
    return h;
  }

  global.HIGV4 = {
    SYS1_ICONS, PLATINUM_ICONS, OSX_ICONS, YOSEMITE_ICONS, SQUIRCLE_ICONS, TAHOE_ICONS,
    drawAurora, drawYosemite, drawSequoia, drawTahoe,
    MENU_EMBLEM_SVG, SPOTLIGHT_SVG, WIFI_SVG, CONTROL_CENTER_SVG,
    renderJourney7HTML, YEARS, ERA_TO_SCREEN
  };
})(window);
