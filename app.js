/* 실버북 마스터 — 화면과 흐름 */
(function () {
  'use strict';
  var CFG = window.APP_CONFIG || {};
  var APP = '실버북 마스터';
  var app = document.getElementById('app');
  var S = { coach: '', pin: '', boot: null, home: null, part: null, sess: null, screen: 'entry', tab: 'sen', mode: 'l', mp3: null, edit: null, day: null, calM: '' };

  // ---------- 작은 도구 ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // 소리블록 마스터와 같은 주소(jaylee0625.github.io)라서 저장 이름 앞에 sbk_를 붙여 따로 써요
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem('sbk_' + k); localStorage.setItem('sbk_' + k, v); } catch (e) { return null; } }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem('sbk_' + k); if (v === null) sessionStorage.removeItem('sbk_' + k); else sessionStorage.setItem('sbk_' + k, v); } catch (e) { return null; } }
  function toast(msg, ms) {
    var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, ms || 2600);
  }
  function b64ToBytes(b64) { if (typeof b64 !== 'string') throw new Error('음성 데이터를 받지 못했어요. 잠시 뒤 다시 해 주세요.'); var bin; try { bin = atob(b64); } catch (e) { var c = b64.replace(/[^A-Za-z0-9+\/]/g, ''); while (c.length % 4) c += '='; bin = atob(c); } var u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
  function bytesToB64(u8) { var bin = ''; for (var i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(bin); }
  function each(sel, fn) { Array.prototype.forEach.call(app.querySelectorAll(sel), fn); }
  function partName(key) { return 'Lesson ' + key; }
  function groupName(g) { g = String(g == null ? '' : g); return /^\d+$/.test(g) ? '묶음 ' + g : (g || '기타'); }
  function todayStr() { var d = new Date(Date.now() - 4 * 3600e3); return (d.getMonth() + 1) + '/' + d.getDate(); }
  function modeName(m) { return m === 'k' ? '한글 보고 말하기' : '듣고 따라 말하기'; }
  function mmss(x) { x = Math.round(x || 0); return Math.floor(x / 60) + '분 ' + (x % 60) + '초'; }
  S.mode = ls('mode') === 'k' ? 'k' : 'l';

  var IC = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',
    slow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="7"/><path d="M12 9v4l2.5 2.5M9 2h6"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="7" width="10" height="10" rx="2"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="5" width="2.4" height="14" rx="1"/><path d="M19 6.2v11.6a1 1 0 0 1-1.5.86L9.2 13.3a1.5 1.5 0 0 1 0-2.6l8.3-5.36A1 1 0 0 1 19 6.2z"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="16.6" y="5" width="2.4" height="14" rx="1"/><path d="M5 6.2v11.6a1 1 0 0 0 1.5.86l8.3-5.36a1.5 1.5 0 0 0 0-2.6L6.5 5.34A1 1 0 0 0 5 6.2z"/></svg>',
    bulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10"/></svg>',
    ear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    ko: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4V5z"/><path d="M8.5 9.5h7M8.5 12.5h4.5"/></svg>'
  };
  // 펼친 책 로고 (실버 톤)
  function logo(sz, anim) {
    return '<svg class="logo' + (anim ? ' anim' : '') + '" width="' + sz + '" height="' + sz + '" viewBox="0 0 64 64" aria-hidden="true">' +
      '<rect width="64" height="64" rx="16" fill="var(--main)"/>' +
      '<path class="b b1" d="M32 20c-5-3.2-11-4-18-3.2v27c7-.8 13 0 18 3.2z" fill="#fff"/>' +
      '<path class="b b2" d="M32 20c5-3.2 11-4 18-3.2v27c-7-.8-13 0-18 3.2z" fill="#C7CFDA"/>' +
      '<path class="b b3" d="M40 15.5h6v13l-3-2.2-3 2.2z" fill="var(--amber)"/>' +
      '</svg>';
  }
  function stamp() {
    return '<svg class="stamp" viewBox="0 0 64 64" aria-label="오늘 목표 달성"><circle cx="32" cy="32" r="29" fill="none" stroke="var(--bad)" stroke-width="3"/><circle cx="32" cy="32" r="24" fill="none" stroke="var(--bad)" stroke-width="1.5" stroke-dasharray="3 3"/>' +
      '<text x="32" y="29" text-anchor="middle" font-size="11" font-weight="800" fill="var(--bad)">오늘</text><text x="32" y="43" text-anchor="middle" font-size="11" font-weight="800" fill="var(--bad)">완료</text></svg>';
  }

  // ---------- 은색 부엉이 도장 (부엉이 챌린지 도장 모양 · 은박 + 헤어라인 결) ----------
  (function () {
    var d = document.createElement('div');
    d.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="sbkBase" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4F5F7"/><stop offset=".22" stop-color="#C4C9CF"/><stop offset=".42" stop-color="#E9EBEE"/><stop offset=".6" stop-color="#B2B8C0"/><stop offset=".8" stop-color="#DDE0E4"/><stop offset="1" stop-color="#A9AFB7"/></linearGradient>' +
      '<linearGradient id="sbkFace" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F5F6F8"/><stop offset=".28" stop-color="#D2D6DB"/><stop offset=".5" stop-color="#EDEFF1"/><stop offset=".72" stop-color="#C6CBD1"/><stop offset="1" stop-color="#EEF0F2"/></linearGradient>' +
      '<filter id="sbkBrH" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.003 1.1" numOctaves="3" seed="7"/><feColorMatrix type="saturate" values="0"/></filter>' +
      '<filter id="sbkBrF" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.006 2.4" numOctaves="2" seed="3"/><feColorMatrix type="saturate" values="0"/></filter>' +
      '<filter id="sbkBrV" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.75 0.004" numOctaves="2" seed="11"/><feColorMatrix type="saturate" values="0"/></filter>' +
      '<filter id="sbkSoft"><feGaussianBlur stdDeviation="9"/></filter>' +
      '<clipPath id="sbkDisc"><circle cx="100" cy="100" r="95"/></clipPath><clipPath id="sbkFc"><circle cx="100" cy="100" r="77"/></clipPath></defs></svg>';
    document.body.appendChild(d.firstChild);
  })();
  var OWL_BODY = '<g transform="translate(100 98) scale(.54) translate(-100 -100)"><path d="M60 74 L66 42 L88 62 Q100 57 112 62 L134 42 L140 74 Q154 104 140 132 Q100 164 60 132 Q46 104 60 74 Z" fill="#2453CC"/>' +
    '<circle cx="82" cy="93" r="17" fill="#fff"/><circle cx="118" cy="93" r="17" fill="#fff"/><circle cx="85" cy="95" r="7.5" fill="#2453CC"/><circle cx="115" cy="95" r="7.5" fill="#2453CC"/>' +
    '<circle cx="88" cy="91" r="2.5" fill="#fff"/><circle cx="118" cy="91" r="2.5" fill="#fff"/><path d="M92 110 L100 124 L108 110 Z" fill="#F2A93B"/></g>';
  var STAMP_FONT = 'font-family="-apple-system,BlinkMacSystemFont,\'Apple SD Gothic Neo\',Pretendard,\'Noto Sans KR\',sans-serif"';
  function owlStamp(day, px, rot) {
    var lite = px < 70;
    function star(x, y, k) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + k + ')" d="M0 -10 L2.2 -2.2 L10 0 L2.2 2.2 L0 10 L-2.2 2.2 L-10 0 L-2.2 -2.2 Z" fill="#fff"/>'; }
    return '<svg class="owlst" viewBox="0 0 200 200" width="' + px + '" height="' + px + '" role="img" aria-label="Day ' + day + ' 부엉이 도장"><g transform="rotate(' + (rot || 0) + ' 100 100)">' +
      '<g clip-path="url(#sbkDisc)"><rect width="200" height="200" fill="url(#sbkBase)"/>' + (lite ? '' : '<rect width="200" height="200" filter="url(#sbkBrV)" opacity=".5" style="mix-blend-mode:overlay"/>') + '</g>' +
      '<circle cx="100" cy="100" r="95" fill="none" stroke="#8F97A2" stroke-width="1.5"/>' +
      '<circle cx="100" cy="100" r="87.5" fill="none" stroke="#2453CC" stroke-width="4.5" stroke-dasharray="1.5 8.5" stroke-linecap="round"/>' +
      '<g clip-path="url(#sbkFc)"><rect width="200" height="200" fill="url(#sbkFace)"/>' + (lite ? '' :
        '<rect width="200" height="200" filter="url(#sbkBrH)" opacity=".6" style="mix-blend-mode:overlay"/><rect width="200" height="200" filter="url(#sbkBrF)" opacity=".14" style="mix-blend-mode:multiply"/>' +
        '<ellipse cx="72" cy="66" rx="62" ry="34" transform="rotate(-30 72 66)" fill="#fff" opacity=".55" filter="url(#sbkSoft)"/><ellipse cx="140" cy="140" rx="40" ry="20" transform="rotate(-30 140 140)" fill="#fff" opacity=".3" filter="url(#sbkSoft)"/>') + '</g>' +
      '<circle cx="100" cy="100" r="77" fill="none" stroke="#2453CC" stroke-width="4"/>' +
      star(50, 48, .9) + star(158, 72, .6) + star(148, 150, .5) + star(38, 126, .45) + OWL_BODY +
      '<text x="100" y="54" text-anchor="middle" font-size="19" font-weight="900" fill="#2453CC" ' + STAMP_FONT + '>Day ' + day + '</text>' +
      '<rect x="47" y="137" width="106" height="29" rx="14.5" fill="#2453CC"/><rect x="47" y="137" width="106" height="13" rx="6.5" fill="#fff" opacity=".14"/>' +
      '<text x="100" y="157.5" text-anchor="middle" font-size="16" font-weight="900" fill="#fff" ' + STAMP_FONT + '>참 잘했어요</text></g></svg>';
  }
  // ---------- Lesson 완주 큰 도장 (금박 · 4조각 원이 다 채워진 고리 · 월계수) ----------
  (function () {
    var d = document.createElement('div');
    d.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="sbkGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF4D2"/><stop offset=".22" stop-color="#E2BE6A"/><stop offset=".42" stop-color="#FBE7AE"/><stop offset=".6" stop-color="#C99A3E"/><stop offset=".8" stop-color="#F1D58C"/><stop offset="1" stop-color="#B98A33"/></linearGradient>' +
      '<linearGradient id="sbkGoldF" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF7DE"/><stop offset=".28" stop-color="#EBCB7E"/><stop offset=".5" stop-color="#FCEDC0"/><stop offset=".72" stop-color="#D6AE57"/><stop offset="1" stop-color="#F4DC9A"/></linearGradient>' +
      '<clipPath id="sbkLDisc"><circle cx="120" cy="120" r="100"/></clipPath><clipPath id="sbkLFc"><circle cx="120" cy="120" r="80"/></clipPath></defs></svg>';
    document.body.appendChild(d.firstChild);
  })();
  function lessonStamp(les, px, rot) {
    var lite = px < 90, ink = '#2453CC', arcs = '', laurel = '', i;
    for (i = 0; i < 4; i++) {
      var a0 = (-86 + i * 90) * Math.PI / 180, a1 = (-4 + i * 90) * Math.PI / 180;
      arcs += '<path d="M' + (120 + 110 * Math.cos(a0)).toFixed(1) + ' ' + (120 + 110 * Math.sin(a0)).toFixed(1) + ' A110 110 0 0 1 ' + (120 + 110 * Math.cos(a1)).toFixed(1) + ' ' + (120 + 110 * Math.sin(a1)).toFixed(1) + '" fill="none" stroke="' + ink + '" stroke-width="11" stroke-linecap="round"/>';
    }
    for (i = 0; i < 5; i++) {
      var t = (163 + i * 14) * Math.PI / 180, x = 120 + 64 * Math.cos(t), y = 118 + 64 * Math.sin(t), r = 163 + i * 14 + 90;
      laurel += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="7" ry="3.2" transform="rotate(' + r + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')" fill="' + ink + '"/>' +
        '<ellipse cx="' + (240 - x).toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="7" ry="3.2" transform="rotate(' + (-r) + ' ' + (240 - x).toFixed(1) + ' ' + y.toFixed(1) + ')" fill="' + ink + '"/>';
    }
    return '<svg class="owlst lst" viewBox="0 0 240 240" width="' + px + '" height="' + px + '" role="img" aria-label="Lesson ' + esc(les) + ' 완주 도장"><g transform="rotate(' + (rot || 0) + ' 120 120)">' + arcs +
      '<g clip-path="url(#sbkLDisc)"><rect width="240" height="240" fill="url(#sbkGold)"/>' + (lite ? '' : '<rect width="240" height="240" filter="url(#sbkBrV)" opacity=".5" style="mix-blend-mode:overlay"/>') + '</g>' +
      '<circle cx="120" cy="120" r="100" fill="none" stroke="#A67C2E" stroke-width="1.5"/>' +
      '<circle cx="120" cy="120" r="91" fill="none" stroke="' + ink + '" stroke-width="4.5" stroke-dasharray="1.5 8.5" stroke-linecap="round"/>' +
      '<g clip-path="url(#sbkLFc)"><rect width="240" height="240" fill="url(#sbkGoldF)"/>' + (lite ? '' :
        '<rect width="240" height="240" filter="url(#sbkBrH)" opacity=".6" style="mix-blend-mode:overlay"/><ellipse cx="88" cy="82" rx="70" ry="36" transform="rotate(-30 88 82)" fill="#fff" opacity=".5" filter="url(#sbkSoft)"/>') + '</g>' +
      '<circle cx="120" cy="120" r="80" fill="none" stroke="' + ink + '" stroke-width="4"/>' + laurel +
      '<g transform="translate(20 22)">' + OWL_BODY + '</g>' +
      '<text x="120" y="68" text-anchor="middle" font-size="19" font-weight="900" fill="' + ink + '" ' + STAMP_FONT + '>Lesson ' + esc(les) + '</text>' +
      '<rect x="62" y="160" width="116" height="31" rx="15.5" fill="' + ink + '"/><rect x="62" y="160" width="116" height="14" rx="7" fill="#fff" opacity=".14"/>' +
      '<text x="120" y="182" text-anchor="middle" font-size="17" font-weight="900" fill="#fff" ' + STAMP_FONT + '>완주했어요!</text></g></svg>';
  }
  // Lesson을 다 끝낸 날 카드에 넣는 큰 도장
  function lessonBig(les, px) {
    return '<div class="lesbig">' + lessonStamp(les, px || 150, -6) + '<div><b>🏅 Lesson ' + esc(les) + ' 완주!</b><div class="small muted">4조각을 모두 끝내서 큰 도장을 받았어요.</div></div></div>';
  }
  // 이 코치가 4조각을 다 끝낸 Lesson들 (완주 도장 모음)
  function doneLessons(T) {
    var by = {}, out = [];
    (T.days || []).forEach(function (x) {
      if (!x.les || (x.parts || 2) < 2) return;
      var k = x.les + '|' + (x.parts || 2), b = by[k] || (by[k] = { les: x.les, parts: x.parts || 2, got: {}, date: '' });
      if (x.st === 'done' || x.st === 'late') { b.got[x.part || 0] = 1; if (x.done > b.date) b.date = x.done; }
    });
    Object.keys(by).forEach(function (k) { var b = by[k]; if (Object.keys(b.got).length >= b.parts) out.push(b); });
    return out.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  }
  // "쾅!" 도장 찍기 (Lesson을 다 끝낸 날은 Day 도장 다음에 금박 큰 도장을 한 번 더)
  function stampAnim(day, late, lesDone) {
    var ov = document.createElement('div'); ov.className = 'owlfx'; ov.setAttribute('role', 'status');
    ov.innerHTML = '<div class="owlfx-in"><div class="owlfx-st">' + owlStamp(day, 240, -8) + (late ? '<span class="latepill big">늦은 도장</span>' : '') + '</div>' +
      '<b class="owlfx-t">쾅! Day ' + day + ' 도장</b><span class="owlfx-s">' + (lesDone ? '오늘 학습 완료! 이어서 Lesson 완주 도장 🏅' : late ? '밀린 Day를 보충했어요' : '오늘 학습 완료!') + '</span></div>';
    document.body.appendChild(ov);
    try { if (navigator.vibrate) navigator.vibrate([30, 40, 60]); } catch (e) { }
    var t = setTimeout(close, 2800), shut = false;
    function close() { if (shut) return; shut = true; clearTimeout(t); ov.classList.add('out'); setTimeout(function () { ov.remove(); if (lesDone) lessonAnim(lesDone); }, 220); }
    ov.onclick = close;
  }
  function lessonAnim(les) {
    var ov = document.createElement('div'); ov.className = 'owlfx gold'; ov.setAttribute('role', 'status');
    ov.innerHTML = '<div class="owlfx-in"><div class="owlfx-st">' + lessonStamp(les, 300, -6) + '</div>' +
      '<b class="owlfx-t">쾅! Lesson ' + esc(les) + ' 완주 도장</b><span class="owlfx-s">4조각을 모두 끝냈어요. 정말 잘했어요! 🎉</span></div>';
    document.body.appendChild(ov);
    try { if (navigator.vibrate) navigator.vibrate([40, 50, 40, 50, 90]); } catch (e) { }
    var t = setTimeout(close, 3600);
    function close() { clearTimeout(t); ov.classList.add('out'); setTimeout(function () { ov.remove(); }, 220); }
    ov.onclick = close;
  }
  var DOWK = ['일', '월', '화', '수', '목', '금', '토'];
  function ymdD(x) { var p = String(x).split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function md(x) { if (!x) return ''; var d = ymdD(x); return (d.getUTCMonth() + 1) + '/' + d.getUTCDate() + '(' + DOWK[d.getUTCDay()] + ')'; }
  function halfName(h) { return h ? '뒷부분 (2/2)' : '앞부분 (1/2)'; }
  // Lesson 조각 표시: 12시 방향부터 시계 방향으로 1/4 → 4/4. 오늘 조각은 진한 파랑, 끝낸 조각은 연한 파랑, 남은 조각은 은색
  function partPie(x, px, dayDone) {
    var parts = x.parts || 2, cur = x.part || 0, dp = x.dp || [], i;
    var full = !!dayDone && parts > 1 && dp.filter(function (q) { return q !== cur; }).length >= parts - 1;
    var segs = '', lines = '';
    if (parts <= 1) segs = '<circle cx="16" cy="16" r="14" fill="#2453CC"/>';
    else for (i = 0; i < parts; i++) {
      var a0 = (-90 + i * 360 / parts) * Math.PI / 180, a1 = (-90 + (i + 1) * 360 / parts) * Math.PI / 180;
      var col = full || i === cur ? '#2453CC' : dp.indexOf(i) >= 0 ? '#9DBEF0' : '#D3D8DF';
      segs += '<path d="M16 16 L' + (16 + 14 * Math.cos(a0)).toFixed(2) + ' ' + (16 + 14 * Math.sin(a0)).toFixed(2) + ' A14 14 0 0 1 ' + (16 + 14 * Math.cos(a1)).toFixed(2) + ' ' + (16 + 14 * Math.sin(a1)).toFixed(2) + ' Z" fill="' + col + '"/>';
      lines += '<line x1="16" y1="16" x2="' + (16 + 14 * Math.cos(a0)).toFixed(2) + '" y2="' + (16 + 14 * Math.sin(a0)).toFixed(2) + '" stroke="#fff" stroke-width="1.4"/>';
    }
    var lab = parts <= 1 ? 'Lesson 전체' : 'Lesson ' + parts + '조각 중 ' + (cur + 1) + '번째' + (dp.length ? ', 끝낸 조각 ' + dp.length + '개' : '') + (full ? ', Lesson 완료' : '');
    return '<svg class="ppie" viewBox="0 0 32 32" width="' + px + '" height="' + px + '" role="img" aria-label="' + lab + '">' + segs + (full ? '' : lines) +
      '<circle cx="16" cy="16" r="14.4" fill="none" stroke="#AEB6C1" stroke-width=".8"/>' +
      (full ? '<path d="M10.2 16.4 l3.8 3.8 l7.8 -8" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>' : '') + '</svg>';
  }
  function partText(x) { var p = x.parts || 2; return p <= 1 ? '전체' : ((x.part || 0) + 1) + '/' + p + ' 조각'; }
  function partLong(x) { var p = x.parts || 2; return p <= 1 ? 'Lesson 전체' : p + '조각 중 ' + ((x.part || 0) + 1) + '번째'; }
  function lessonEnds(x, dayDone) { var p = x.parts || 2, cur = x.part || 0; return !!dayDone && p > 1 && (x.dp || []).filter(function (q) { return q !== cur; }).length >= p - 1; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // ---------- 서버 ----------
  function call(action, data) {
    if (window.__MOCK_API) return window.__MOCK_API(action, data || {});
    if (!CFG.api) return Promise.reject(new Error('서버 주소가 아직 설정되지 않았어요.'));
    return fetch(CFG.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: action, data: data || {} }) })
      .then(function (r) { return r.json(); }, function () { throw new Error('서버에 연결하지 못했어요. 인터넷 연결을 확인해 주세요.'); })
      .then(function (j) { if (!j.ok) throw new Error(j.error || '서버 오류'); return j.data; });
  }
  var saveQ = [], saving = false;
  function queueSave(rec) { saveQ.push(rec); pump(); }
  function pump() {
    if (saving || !saveQ.length) return;
    saving = true;
    call('attempt', saveQ[0]).then(function () { saveQ.shift(); saving = false; if (!saveQ.length && S.refreshAfterSave) { S.refreshAfterSave = false; refreshHome(); } pump(); })
      .catch(function () { saving = false; setTimeout(pump, 4000); });
  }

  // ---------- 화면 이동 ----------
  function go(screen, push) {
    S.screen = screen;
    if (push !== false) { try { history.pushState({ s: screen }, ''); } catch (e) { } }
    stopAll();
    render();
    window.scrollTo(0, 0);
  }
  window.addEventListener('popstate', function (e) {
    var st = (e.state && e.state.s) || (S.coach ? 'home' : 'entry');
    if (S.screen === 'mp3' && S.mp3 && S.mp3.stage === 'run') { try { history.pushState({ s: 'mp3' }, ''); } catch (x) { } toast('만드는 중이에요. 끝날 때까지 기다려 주세요.'); return; }
    if (S.screen === 'bulk' && S.bulk && S.bulk.stage === 'run') { try { history.pushState({ s: 'bulk' }, ''); } catch (x) { } toast('만드는 중이에요. 멈추려면 ‘이번 Lesson까지만 하고 멈추기’를 눌러 주세요.', 4000); return; }
    if (st === 'practice' && !S.sess) st = S.part ? 'part' : 'home';
    if (st === 'done' && !S.sess) st = S.part ? 'part' : 'home';
    if (st === 'day' && (!S.day || !S.coach)) st = S.coach ? 'home' : 'entry';
    if (st === 'listen' && (!S.lsn || !S.coach)) st = S.coach ? 'home' : 'entry';
    if (S.screen === 'practice' && S.sess && S.sess.from === 'day' && st === 'day') S.sess = null;
    if (st === 'home' && S.coach && (S.screen === 'day' || S.screen === 'practice' || S.screen === 'done')) refreshHome();
    if ((st === 'part' && !S.part) || (st === 'home' && !S.coach)) st = S.coach ? 'home' : 'entry';
    if ((st === 'admin' || st === 'mp3' || st === 'edit' || st === 'bulk') && !AD) st = 'entry';
    if (st === 'mp3' && !S.mp3) st = 'admin';
    if (st === 'bulk' && !S.bulk) st = 'admin';
    if (st === 'edit' && !S.edit) st = 'admin';
    S.screen = st; stopAll(); render();
  });
  function render() {
    var f = { entry: vEntry, home: vHome, part: vPart, practice: vPractice, done: vDone, admin: vAdmin, mp3: vMp3, edit: vEdit, bulk: vBulk, day: vDay, listen: vListen }[S.screen] || vEntry;
    f();
  }

  // ---------- 입장 ----------
  function recentNames() { var a = []; try { a = JSON.parse(ls('names') || '[]'); } catch (e) { } return a.filter(function (x) { return typeof x === 'string' && x; }); }
  function saveRecent(a) { ls('names', JSON.stringify(a.slice(0, 6))); }
  function bootThen(fn, er) {
    if (S.boot) return fn();
    call('boot').then(function (b) { S.boot = b; fn(); }).catch(function (e) { if (er) er.textContent = e.message; });
  }
  function vEntry() {
    var recent = recentNames();
    app.innerHTML = '<div class="entry">' + kakaoBar() + '<img class="cover" src="cover.webp" alt="Silver Book 표지" width="150" height="150">' +
      '<h2>' + APP + '</h2><p class="muted">Silver Book 원어민 소리를 듣고 따라 말하고, 한글을 보고 영어로 말해요.</p>' +
      (recent.length ? '<div class="small muted" style="margin-bottom:-6px">최근 들어간 이름 · 누르면 바로 들어가요</div><div class="recent">' + recent.map(function (n, i) { return '<span class="rn"><button class="rnb" data-rn="' + i + '">' + esc(n) + '</button><button class="rnx" data-rx="' + i + '" aria-label="' + esc(n) + ' 지우기">×</button></span>'; }).join('') + '</div>' : '') +
      '<input id="nm" placeholder="' + (recent.length ? '다른 이름으로 들어가기' : '코치 이름') + '" autocomplete="off">' +
      '<button class="btn" id="enter">들어가기</button><div class="err" id="er"></div>' +
      '<p class="small muted center">관리자는 이름 칸에 <b>admin</b>을 입력해요.</p></div>';
    var nm = document.getElementById('nm'), er = document.getElementById('er');
    bootThen(function () { }, er);
    function enter(given) {
      var v = (typeof given === 'string' ? given : nm.value).trim(); if (!v) { er.textContent = '이름을 입력해 주세요.'; return; }
      er.textContent = '';
      if (v.toLowerCase() === 'admin') { bootThen(function () { adminGate(); }, er); return; }
      call('enter', { name: v }).then(function (r) {
        S.coach = r.name; S.home = r; applyLocal(r);
        saveRecent([r.name].concat(recentNames().filter(function (x) { return x !== r.name; })));
        go('home');
      }).catch(function (e) {
        er.textContent = e.message;
        if (/등록된 코치 이름이 아니에요/.test(e.message) && recentNames().indexOf(v) >= 0) saveRecent(recentNames().filter(function (x) { return x !== v; }));
      });
    }
    document.getElementById('enter').onclick = function () { enter(); };
    nm.onkeydown = function (e) { if (e.key === 'Enter') enter(); };
    each('[data-rn]', function (b) { b.onclick = function () { enter(recent[+b.getAttribute('data-rn')]); }; });
    each('[data-rx]', function (b) { b.onclick = function () { var n = recent[+b.getAttribute('data-rx')]; saveRecent(recent.filter(function (x) { return x !== n; })); render(); }; });
  }

  // ---------- 홈 ----------
  function refreshHome() { call('home', { coach: S.coach }).then(function (r) { S.home = r; applyLocal(r); if (S.screen === 'home') render(); }).catch(function () { }); }
  // 이 휴대폰에서 방금 받은 도장: 서버 저장이 늦어도 홈·달력에 바로 보이게 덧입혀요 (서버에 저장되면 저절로 빠져요)
  function applyLocal(H) {
    var L = S.localDone, T = H && H.track;
    if (!L || !T || !T.days) return;
    Object.keys(L).forEach(function (n) {
      var x = T.days[n - 1], m = L[n];
      if (!x) return;
      if (x.st === 'done' || x.st === 'late') { delete L[n]; return; }
      x.st = m.st; x.done = m.done; x.late = m.late; x.l = Math.max(x.l || 0, m.l); x.k = Math.max(x.k || 0, m.k); delete x.left;
      if (T.stats) { T.stats.stamps = (T.stats.stamps || 0) + 1; if (m.late) T.stats.late = (T.stats.late || 0) + 1; }
    });
  }
  function vHome() {
    var H = S.home || { parts: [], today: 0, goal: 20 }, T = H.track || { on: false }, done = H.today >= H.goal, rv = H.review || { l: 0, k: 0 };
    if (S.homeStale) { S.homeStale = false; refreshHome(); }
    var h = '<div class="top">' + logo(36) + '<h1>' + esc(S.coach) + ' 코치님</h1><button class="ib" id="out" aria-label="나가기">' + IC.out + '</button></div>';
    if (T.on) h += trackHtml(T);
    else {
      h += '<div class="card today"><div style="flex:1"><div class="small muted">오늘 연습한 문장</div><div class="num">' + H.today + ' <small>/ ' + H.goal + '</small></div>' +
        '<div class="bar"><i style="width:' + Math.min(100, Math.round(H.today / Math.max(1, H.goal) * 100)) + '%;background:var(--amber)"></i></div></div>' + (done ? stamp() : '') + '</div>';
      if (done) h += '<button class="btn sec" id="cert" style="margin:-4px 0 14px">인증 문구 복사</button>';
    }
    if (rv.l || rv.k || T.on) {
      h += '<div class="card"><div class="trk-h"><span class="trk-k">⭐ 복습함</span></div><div class="small muted" style="margin:2px 0 12px">O를 못 받은 문장이 모여요. 복습해서 O를 받으면 빠져요.</div>' +
        '<div class="row"><button class="btn sec sm" data-rv="l"' + (rv.l ? '' : ' disabled') + '>🎧 따라 말하기 · ' + rv.l + '</button><button class="btn sec sm" data-rv="k"' + (rv.k ? '' : ' disabled') + '>📖 한글 보고 · ' + rv.k + '</button></div></div>';
    }
    if (T.on) h += '<div class="sect">자유 연습 · Lesson 고르기</div>';
    if (!H.parts.length) h += '<div class="card empty">아직 올라온 Lesson이 없어요.</div>';
    H.parts.forEach(function (p) {
      h += '<button class="card part" data-p="' + esc(p.key) + '"><h3>' + esc(partName(p.key)) + '</h3>' +
        '<div class="small muted">' + p.count + '문장' + (p.groups && p.groups.length ? ' · ' + p.groups.length + '묶음' : '') + (p.wrong ? ' · 다시 볼 문장 ' + p.wrong : '') + '</div>' +
        '<div class="mbar"><span>듣고 따라</span><div class="bar"><i style="width:' + Math.round(p.okL / Math.max(1, p.count) * 100) + '%"></i></div><b>' + p.okL + '</b></div>' +
        '<div class="mbar"><span>한글 보고</span><div class="bar"><i style="width:' + Math.round(p.okK / Math.max(1, p.count) * 100) + '%;background:var(--amber)"></i></div><b>' + p.okK + '</b></div></button>';
    });
    app.innerHTML = h;
    document.getElementById('out').onclick = function () { S.coach = ''; S.home = null; S.part = null; S.sess = null; S.day = null; go('entry'); };
    var ce = document.getElementById('cert'); if (ce) ce.onclick = copyCert;
    each('[data-p]', function (b) { b.onclick = function () { openPart(b.getAttribute('data-p')); }; });
    each('[data-day]', function (b) { b.onclick = function () { openDay(+b.getAttribute('data-day')); }; });
    each('[data-lsn]', function (b) { b.onclick = function () { openListen(+b.getAttribute('data-lsn')); }; });
    each('[data-cert]', function (b) { b.onclick = function () { var n = +b.getAttribute('data-cert'); shareDayCert(T.days[n - 1]); }; });
    each('[data-rv]', function (b) { b.onclick = function () { openReview(b.getAttribute('data-rv')); }; });
    var cp = document.getElementById('cpr'), cn = document.getElementById('cnx');
    function mv(k) { var y = +S.calM.slice(0, 4), m = +S.calM.slice(5, 7) - 1 + k; y += Math.floor(m / 12); m = ((m % 12) + 12) % 12; S.calM = y + '-' + ('0' + (m + 1)).slice(-2); render(); }
    if (cp) cp.onclick = function () { mv(-1); };
    if (cn) cn.onclick = function () { mv(1); };
  }
  // ---------- 매일 트래커 (홈) ----------
  function stepRow(label, c, n, amber) {
    return '<div class="tstep"><span>' + label + '</span><div class="bar"><i style="width:' + Math.round(c / Math.max(1, n) * 100) + '%' + (amber ? ';background:var(--amber)' : '') + '"></i></div><b>' + c + '/' + n + '</b></div>';
  }
  function trackHtml(T) {
    var st = T.stats || { streak: 0, week: { done: 0, total: 0 }, stamps: 0 }, x = T.todayN ? T.days[T.todayN - 1] : null, h = '<div class="card trk">';
    if (T.wait) h += '<div class="trk-h"><span class="trk-k">🦉 매일 스피킹</span></div><div class="trk-big">Day 1은 ' + md(T.next || T.start) + '에 시작해요</div><div class="small muted" style="margin-top:4px">시작하면 학습일마다 Lesson의 ' + (T.parts === 2 ? '1/2(약 50문장)' : '1/4(약 25문장)') + '씩 듣고 따라 말하고, 한글 보고 말해요.</div>';
    else if (!x) h += '<div class="trk-h"><span class="trk-k">🦉 매일 스피킹</span><span class="small muted">' + md(T.today) + '</span></div><div class="trk-big">' + (T.paused ? '진도가 잠시 멈춰 있어요' : '오늘은 쉬는 날이에요') + '</div>' +
      '<div class="small muted" style="margin-top:4px">' + (T.next ? '다음 Day ' + T.nextN + '은 ' + md(T.next) + '에 열려요. ' : '') + '밀린 Day 보충과 복습은 언제든 할 수 있어요.</div>';
    else if (x.st === 'empty') h += '<div class="trk-h"><span class="trk-k">🦉 Day ' + x.n + '</span><span class="small muted">' + md(x.date) + '</span></div><div class="trk-big" style="font-size:19px">오늘 연습할 Lesson이 아직 없어요</div><div class="small muted" style="margin-top:4px">관리자에게 Lesson을 올려 달라고 부탁해 주세요.</div>';
    else if (x.st === 'before') h += '<div class="trk-h"><span class="trk-k">🦉 Day ' + x.n + '</span><span class="small muted">' + md(x.date) + '</span></div><div class="trk-big" style="font-size:19px">' + md(T.join) + '부터 함께해요</div>';
    else {
      var done = x.st === 'done' || x.st === 'late';
      h += '<div class="trk-h"><span class="trk-k">🦉 오늘의 Day</span><span class="small muted">' + md(x.date) + '</span></div>' +
        '<div class="trk-row">' + partPie(x, 48, done) + '<div style="flex:1;min-width:0"><div class="trk-big">Day ' + x.n + '</div><div class="small muted">Lesson ' + esc(x.les) + ' · ' + partText(x) + ' · ' + x.total + '문장</div></div>' + (done ? owlStamp(x.n, 84, -8) : '') + '</div>' +
        (lessonEnds(x, done) ? lessonBig(x.les, 132) : '') +
        stepRow('🎧 듣고 따라 말하기', x.l, x.total) + stepRow('📖 한글 보고 말하기' + (T.needK ? '' : '<small>선택</small>'), x.k, x.total, 1) +
        '<button class="btn' + (done ? ' sec' : '') + '" data-day="' + x.n + '" style="margin-top:14px">' + (done ? '다시 연습하기' : (x.l || x.k ? '이어서 하기' : '오늘의 Day 시작')) + '</button>' +
        (done ? '<button class="btn sec" data-cert="' + x.n + '" style="margin-top:8px">💬 카톡 인증 문구 복사</button>' : '');
    }
    if (!T.wait) h += '<div class="trk-stats"><span>🔥 연속 <b>' + st.streak + '</b>일</span><span>이번 주 <b>' + st.week.done + '/' + st.week.total + '</b></span><span>도장 <b>' + st.stamps + '</b>개</span></div>';
    h += '</div>';
    var lateNew = (T.days || []).filter(function (d) { return d.st === 'late' && d.done && d.done >= ymdAdd(T.today, -1); }).reverse();
    if (lateNew.length) {
      h += '<div class="card"><div class="trk-h"><span class="trk-k">💬 늦은 도장 인증</span><span class="small muted">오늘·어제 받은 늦은 도장</span></div>' +
        lateNew.map(function (d) {
          return '<div class="oday"><div style="flex:none">' + owlStamp(d.n, 40, -6) + '</div><div style="flex:1;min-width:0"><b>Day ' + d.n + '</b> <span class="small muted">' + md(d.date) + ' · L' + esc(d.les) + ' ' + ((d.part || 0) + 1) + '/' + (d.parts || 2) + '</span>' +
            '<div class="small" style="color:var(--warn)">' + md(d.done) + '에 늦은 도장</div></div>' +
            '<button class="btn sm sec" style="flex:none" data-cert="' + d.n + '">💬 인증 복사</button></div>';
        }).join('') + '<div class="small muted" style="margin-top:6px">지난 도장도 달력에서 날짜를 누르면 인증 문구를 복사할 수 있어요.</div></div>';
    }
    var open = (T.days || []).filter(function (d) { return d.st === 'open'; });
    if (open.length) {
      h += '<div class="card"><div class="trk-h"><span class="trk-k">⏰ 밀린 Day 보충</span></div><div class="small muted" style="margin:2px 0 4px">' + T.lateDays + '일 안에 하면 늦은 도장을 받아요.</div>' +
        open.map(function (d) {
          return '<div class="oday">' + partPie(d, 28) + '<div style="flex:1;min-width:0"><b>Day ' + d.n + '</b> <span class="small muted">' + md(d.date) + ' · L' + esc(d.les) + ' ' + ((d.part || 0) + 1) + '/' + (d.parts || 2) + '</span><div class="small" style="color:var(--warn);font-weight:700">D-' + d.left + ' · 🎧 ' + d.l + '/' + d.total + ' · 📖 ' + d.k + '/' + d.total + '</div></div>' +
            '<button class="btn sm" style="flex:none" data-day="' + d.n + '">보충하기</button></div>';
        }).join('') + '</div>';
    }
    h += lsnHomeHtml(T);
    var dl = doneLessons(T);
    if (dl.length) h += '<div class="card"><div class="trk-h"><span class="trk-k">🏅 완주한 Lesson</span><span class="small muted">' + dl.length + '개</span></div><div class="lesall">' +
      dl.map(function (b) { return '<div class="lesone">' + lessonStamp(b.les, 76, -6) + '<span class="small muted">' + md(b.date) + '</span></div>'; }).join('') + '</div></div>';
    if (T.days && T.days.length) h += calHtml(T);
    if (T.todayN && T.team && T.team.length > 1) {
      var tx = T.days[T.todayN - 1];
      h += '<div class="card"><div class="trk-h"><span class="trk-k">👥 오늘 우리 팀</span><span class="small muted">Day ' + T.todayN + '</span></div>' + T.team.map(function (t) {
        return '<div class="tm"><b>' + esc(t.name) + (t.name === S.coach ? ' <span class="small muted">(나)</span>' : '') + '</b>' +
          (t.before ? '<span class="small muted">참여 전</span>' : t.done ? (t.late ? '<span class="pill">늦은 도장</span>' : '') + owlStamp(tx.n, 34, -6) :
            '<span class="small muted">🎧 ' + t.l + '/' + t.total + ' · 📖 ' + t.k + '/' + t.total + '</span>') + '</div>';
      }).join('') + '</div>';
    }
    return h;
  }
  function calHtml(T) {
    var by = {}; T.days.forEach(function (x) { by[x.date] = x; });
    if (!S.calM) S.calM = T.today.slice(0, 7);
    var cm = S.calM, y = +cm.slice(0, 4), m = +cm.slice(5, 7), first = new Date(Date.UTC(y, m - 1, 1)), lead = (first.getUTCDay() + 6) % 7, nd = new Date(Date.UTC(y, m, 0)).getUTCDate();
    var h = '<div class="card"><div class="cal-h"><button class="ib sm" id="cpr" aria-label="이전 달">' + IC.back + '</button><b>🗓 ' + y + '년 ' + m + '월</b><button class="ib sm flip" id="cnx" aria-label="다음 달">' + IC.back + '</button></div><div class="cal">';
    ['월', '화', '수', '목', '금', '토', '일'].forEach(function (w, i) { h += '<div class="cal-w' + (i > 4 ? ' we' : '') + '">' + w + '</div>'; });
    for (var i = 0; i < lead; i++) h += '<div></div>';
    for (var dd = 1; dd <= nd; dd++) {
      var ds = cm + '-' + ('0' + dd).slice(-2), x = by[ds], c = 'cal-d', inner = '<span class="cal-n">' + dd + '</span>', act = false;
      if (x) {
        if (x.st === 'done' || x.st === 'late') { c += ' ok' + (x.st === 'late' ? ' late' : ''); inner += owlStamp(x.n, 34, ((x.n * 37) % 17) - 8); act = true; }
        else if (x.st === 'today') { c += ' today'; inner += '<span class="cal-t">오늘</span>'; act = true; }
        else if (x.st === 'open') { c += ' open'; inner += '<span class="cal-t">D-' + x.left + '</span>'; act = true; }
        else if (x.st === 'miss') { c += ' miss'; inner += '<span class="cal-t">놓침</span>'; }
        else c += ' off';
      } else c += ds > T.today ? ' fut' : ' off';
      h += '<button class="' + c + '"' + (act ? ' data-day="' + x.n + '" aria-label="Day ' + x.n + '"' : ' disabled') + '>' + inner + '</button>';
    }
    h += '</div><div class="cal-leg"><span><i style="background:var(--main-soft)"></i>도장</span><span><i style="background:var(--warn-soft)"></i>늦은 도장</span><span><i style="border:1.5px dashed var(--warn)"></i>보충 가능</span><span><i style="background:var(--bad-soft)"></i>놓침</span></div></div>';
    return h;
  }
  function dayCertText(x) {
    var T = (S.home && S.home.track) || {}, st = T.stats || { streak: 0, week: { done: 0, total: 0 } };
    return ['✅ [실버북 마스터] ' + md(x.date) + ' Day ' + x.n + ' 인증' + (x.late ? ' (늦은 인증)' : ''),
      '👤 ' + S.coach + ' · 🦉 Lesson ' + x.les + ' (' + ((x.part || 0) + 1) + '/' + (x.parts || 2) + ') ' + x.total + '문장' + (lessonEnds(x, true) ? ' · Lesson 완주 🎉' : ''),
      '🎧 따라 말하기 ' + x.l + ' · 📖 한글 보고 ' + x.k + (x.okK != null ? ' (O ' + x.okK + ')' : ''),
      '🔥 ' + st.streak + '일 연속 · 이번 주 ' + st.week.done + '/' + st.week.total, '#실버북마스터'].join('\n');
  }
  function shareDayCert(x) {
    var T = (S.home && S.home.track) || {};
    copyText(dayCertText(x), '복사했어요. 단톡방에 붙여 넣어 주세요.');
    if (T.kakao && /^https?:\/\//.test(T.kakao)) { try { window.open(T.kakao, '_blank'); } catch (e) { } }
  }
  // ---------- 🎧 듣기 (최근 일주일 조각) ----------
  // 문장 mp3를 모두 받아 휴대폰 안에서 하나의 소리(WAV)로 이어 붙여요. 화면이 꺼져도 끊기지 않고, 잠금화면에서도 멈추고 다시 틀 수 있어요.
  var LSN_SR = 24000, LAUD = null, lsnRaf = 0, LCACHE = 'sbkaud-v1';
  var lsnPcm = {}, lsnPcmKeys = [];
  function lsnOpt() {
    var o = {}; try { o = JSON.parse(ls('lsn') || '{}') || {}; } catch (e) { o = {}; }
    return { mode: o.mode === 's' ? 's' : 'a', rep: Math.max(1, Math.min(100, Math.round(Number(o.rep) || 1))), gap: ['n', '1', '2', 'x'].indexOf(o.gap) >= 0 ? o.gap : '1',
      rate: [0.75, 1, 1.25].indexOf(Number(o.rate)) >= 0 ? Number(o.rate) : 1, ko: !!o.ko };
  }
  function lsnSaveOpt(o) { ls('lsn', JSON.stringify(o)); }
  function ymdAdd(d, k) { var t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + k); return t.toISOString().slice(0, 10); }
  function lsnFrom(T) { return T && T.today ? ymdAdd(T.today, -6) : ''; }
  function lsnDays(T) { // 오늘 포함 7일 동안의 조각, 최근 것부터
    if (!T || !T.days || !T.today) return [];
    var from = lsnFrom(T);
    return T.days.filter(function (x) { return x.les && x.total && x.date >= from && x.date <= T.today; }).slice().reverse();
  }
  function lsnCan(D) { var T = S.home && S.home.track; return !!(T && T.today && D.date >= lsnFrom(T) && D.date <= T.today); }
  function lsnHomeHtml(T) {
    var L = lsnDays(T);
    if (!L.length) return '';
    return '<div class="card"><div class="trk-h"><span class="trk-k">🎧 듣기</span><span class="small muted">최근 일주일 조각</span></div>' +
      L.map(function (x) {
        var tag = x.date === T.today ? '오늘' : md(x.date);
        return '<button class="lsrow" data-lsn="' + x.n + '">' + partPie(x, 30, x.st === 'done' || x.st === 'late') +
          '<span style="flex:1;min-width:0;text-align:left"><b>Day ' + x.n + '</b> <span class="small muted">' + tag + ' · L' + esc(x.les) + ' ' + ((x.part || 0) + 1) + '/' + (x.parts || 2) + ' · ' + x.total + '문장</span></span>' +
          '<span class="lsgo">' + IC.play + '</span></button>';
      }).join('') + '</div>';
  }
  function openListen(n) {
    call('trackDay', { coach: S.coach, n: n }).then(function (d) {
      if (S.lsn && S.lsn.url) try { URL.revokeObjectURL(S.lsn.url); } catch (e) { }
      S.lsn = { D: d, stage: 'load', got: 0, need: 0, o: lsnOpt(), cur: 0, rep: 1, loops: 1 };
      go('listen');
    }).catch(function (e) { toast(e.message, 4000); });
  }
  // 받은 mp3는 휴대폰에 저장해 두고 다음에는 바로 써요 (최근 600개까지)
  function lsnKey(id) { return new URL('__aud/' + encodeURIComponent(id), location.href).href; }
  function lsnCacheGet(id) {
    if (!window.caches) return Promise.resolve(null);
    return caches.open(LCACHE).then(function (c) { return c.match(lsnKey(id)); }).then(function (r) { return r ? r.arrayBuffer() : null; }).catch(function () { return null; });
  }
  function lsnCachePut(list) {
    if (!window.caches || !list.length) return;
    caches.open(LCACHE).then(function (c) {
      return Promise.all(list.map(function (x) { return c.put(lsnKey(x.id), new Response(x.bytes, { headers: { 'Content-Type': 'audio/mpeg' } })); }))
        .then(function () { return c.keys(); }).then(function (ks) { for (var i = 0; i < ks.length - 600; i++) c.delete(ks[i]); });
    }).catch(function () { });
  }
  function lsnFetch(files, tick) {
    var out = {}, need = [];
    return Promise.all(files.map(function (id) { return lsnCacheGet(id).then(function (b) { if (b) { out[id] = b; tick(); } else need.push(id); }); })).then(function () {
      var batches = [], k = 0, err = null, i;
      for (i = 0; i < need.length; i += 5) batches.push(need.slice(i, i + 5));
      function one(b, tries) {
        return call('audios', { files: b }).then(function (rs) {
          var put = [];
          (rs || []).forEach(function (r) {
            if (r && r.b64) { try { var by = b64ToBytes(r.b64); out[r.file] = by.buffer.slice(by.byteOffset, by.byteOffset + by.byteLength); put.push({ id: r.file, bytes: by }); } catch (e) { } }
            tick();
          });
          lsnCachePut(put);
        }, function (e) { if (tries < 2) return one(b, tries + 1); err = e; b.forEach(function () { tick(); }); });
      }
      function worker() { if (k >= batches.length) return Promise.resolve(); return one(batches[k++], 0).then(worker); }
      return Promise.all([worker(), worker(), worker()]).then(function () { if (err && !Object.keys(out).length) throw err; return out; });
    });
  }
  function lsnResample(x, from, to) {
    if (from === to) return x;
    var r = from / to, m = Math.floor(x.length / r), out = new Float32Array(m), i;
    for (i = 0; i < m; i++) { var p = i * r, a = Math.floor(p), f = p - a; out[i] = (x[a] || 0) * (1 - f) + (x[a + 1] || 0) * f; }
    return out;
  }
  function lsnTrim(x, sr) { // 앞뒤 무음은 0.08초만 남겨요 (문장 사이 쉬는 시간을 고르게)
    var th = 0.012, a = 0, b = x.length - 1, pad = Math.round(0.08 * sr);
    while (a < b && Math.abs(x[a]) < th) a++;
    while (b > a && Math.abs(x[b]) < th) b--;
    if (b - a < sr * 0.1) return x;
    return x.subarray(Math.max(0, a - pad), Math.min(x.length, b + pad + 1));
  }
  function lsnDecode(buf) {
    function mono(ab) {
      var n = ab.length, ch = ab.numberOfChannels, out = new Float32Array(n), k, i;
      for (k = 0; k < ch; k++) { var d = ab.getChannelData(k); for (i = 0; i < n; i++) out[i] += d[i] / ch; }
      return lsnTrim(lsnResample(out, ab.sampleRate, LSN_SR), LSN_SR);
    }
    function dec(ctx) {
      return new Promise(function (res, rej) {
        var p; try { p = ctx.decodeAudioData(buf.slice(0), res, rej); } catch (e) { rej(e); return; }
        if (p && p.then) p.then(res, rej);
      });
    }
    var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext, off = null;
    try { off = new OAC(1, LSN_SR, LSN_SR); } catch (e) { off = null; }
    return (off ? dec(off) : Promise.reject(new Error('x'))).then(mono, function () {
      var AC = window.AudioContext || window.webkitAudioContext, ctx = new AC();
      return dec(ctx).then(function (ab) { try { ctx.close(); } catch (e) { } return mono(ab); });
    });
  }
  function lsnLoad() {
    var L = S.lsn, list = L.D.sentences, files = [];
    L.skip = list.filter(function (s) { return !s.file; }).length;
    list.forEach(function (s) { if (s.file && !lsnPcm[s.file] && files.indexOf(s.file) < 0) files.push(s.file); });
    L.need = files.length; L.got = 0;
    var mine = L;
    function tick() { mine.got++; if (S.lsn === mine && S.screen === 'listen') { var e = document.getElementById('lsLoad'); if (e) e.textContent = '소리를 불러오는 중 ' + Math.min(mine.got, mine.need) + '/' + mine.need; var b = document.getElementById('lsLoadBar'); if (b) b.style.width = Math.round(mine.got / Math.max(1, mine.need) * 100) + '%'; } }
    lsnFetch(files, tick).then(function (bufs) {
      return Object.keys(bufs).reduce(function (p, id) {
        return p.then(function () { return lsnDecode(bufs[id]).then(function (pcm) { lsnPcm[id] = pcm; lsnPcmKeys.push(id); }, function () { }); });
      }, Promise.resolve());
    }).then(function () {
      while (lsnPcmKeys.length > 160) delete lsnPcm[lsnPcmKeys.shift()];
      if (S.lsn !== mine) return;
      mine.items = list.filter(function (s) { return s.file && lsnPcm[s.file]; }).map(function (s) { return { s: s, pcm: lsnPcm[s.file] }; });
      mine.skip = list.length - mine.items.length;
      if (!mine.items.length) { mine.stage = 'err'; mine.err = '소리를 불러오지 못했어요. 잠시 뒤 다시 해 주세요.'; }
      else { lsnBuild(mine); mine.stage = 'ready'; }
      if (S.screen === 'listen') render();
    }).catch(function (e) { if (S.lsn !== mine) return; mine.stage = 'err'; mine.err = e.message || '소리를 불러오지 못했어요.'; if (S.screen === 'listen') render(); });
  }
  function lsnBuild(L) {
    var sr = LSN_SR, o = L.o, lead = Math.round(0.25 * sr), segs = [], total = lead;
    L.items.forEach(function (it) {
      var len = it.pcm.length, gap = o.gap === 'x' ? len + Math.round(0.5 * sr) : Math.round((o.gap === 'n' ? 0.4 : Number(o.gap)) * sr);
      segs.push({ s: total / sr, e: (total + len) / sr, g: (total + len + gap) / sr, a: total, n: len });
      total += len + gap;
    });
    var buf = new ArrayBuffer(44 + total * 2), v = new DataView(buf), i;
    function w(off, t) { for (var k = 0; k < t.length; k++) v.setUint8(off + k, t.charCodeAt(k)); }
    w(0, 'RIFF'); v.setUint32(4, 36 + total * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, total * 2, true);
    var pcm = new Int16Array(buf, 44, total);
    L.items.forEach(function (it, k) {
      var x = it.pcm, a = segs[k].a;
      for (i = 0; i < x.length; i++) { var q = x[i] > 1 ? 1 : x[i] < -1 ? -1 : x[i]; pcm[a + i] = q < 0 ? q * 0x8000 : q * 0x7FFF; }
    });
    if (L.url) try { URL.revokeObjectURL(L.url); } catch (e) { }
    L.url = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
    L.segs = segs; L.dur = total / sr;
  }
  function lsnEl() { if (!LAUD) { LAUD = document.createElement('audio'); LAUD.setAttribute('playsinline', ''); LAUD.preload = 'auto'; document.body.appendChild(LAUD); } return LAUD; }
  function lsnStop() {
    if (LAUD) try { LAUD.pause(); } catch (e) { }
    if (lsnRaf) cancelAnimationFrame(lsnRaf); lsnRaf = 0;
    try { if (navigator.mediaSession) navigator.mediaSession.playbackState = 'paused'; } catch (e) { }
  }
  function lsnIdx(t) { var g = S.lsn.segs, i; for (i = g.length - 1; i > 0; i--) if (t >= g[i].s - 0.02) return i; return 0; }
  function lsnSeek(t, keepRep) {
    var L = S.lsn, a = lsnEl();
    try { a.currentTime = Math.max(0, Math.min(L.dur - 0.05, t)); } catch (e) { }
    L.cur = lsnIdx(t); if (!keepRep) L.rep = 1; L.lastT = t; lsnPaint(true);
  }
  function lsnGo(i) { var L = S.lsn; i = Math.max(0, Math.min(L.segs.length - 1, i)); lsnSeek(L.segs[i].s); if (!L.playing) lsnPlay(true); }
  function lsnPrev() { var L = S.lsn, a = lsnEl(), sg = L.segs[L.cur]; if (sg && a.currentTime - sg.s > 1.2) lsnSeek(sg.s); else lsnGo(L.cur - 1); }
  function lsnNext() { lsnGo(S.lsn.cur + 1); }
  function lsnPlay(on) {
    var L = S.lsn, a = lsnEl();
    if (!L || !L.url) return;
    if (a.getAttribute('data-src') !== L.url) { a.src = L.url; a.setAttribute('data-src', L.url); }
    a.preservesPitch = true; a.webkitPreservesPitch = true; a.playbackRate = L.o.rate; a.defaultPlaybackRate = L.o.rate;
    a.loop = L.o.mode === 'a' && L.loops < L.o.rep;
    if (!on) { a.pause(); L.playing = false; lsnPaint(true); return; }
    if (L.finished) { L.finished = false; L.loops = 1; L.rep = 1; L.cur = 0; a.loop = L.o.mode === 'a' && L.o.rep > 1; try { a.currentTime = 0; } catch (e) { } L.lastT = 0; }
    var p = a.play(); if (p && p.catch) p.catch(function () { L.playing = false; lsnPaint(true); });
    L.playing = true; lsnMedia(L); lsnPaint(true); lsnLoop();
  }
  function lsnLoop() {
    if (lsnRaf) cancelAnimationFrame(lsnRaf);
    (function f() { lsnTick(); var L = S.lsn; lsnRaf = L && L.playing && S.screen === 'listen' ? requestAnimationFrame(f) : 0; })();
  }
  function lsnTick() {
    var L = S.lsn, a = LAUD;
    if (!L || !L.segs || !a || S.screen !== 'listen') return;
    var o = L.o, t = a.currentTime;
    if (o.mode === 's') {
      var sg = L.segs[L.cur];
      if (sg && t >= sg.g - 0.04 && L.rep < o.rep) { L.rep++; try { a.currentTime = sg.s; } catch (e) { } t = sg.s; L.lastT = t; lsnPaint(); return; }
    } else if (L.lastT != null && t + 1 < L.lastT && L.playing) { // 처음으로 돌아왔어요
      L.loops++; L.rep = 1;
      if (L.loops >= o.rep) a.loop = false;
    }
    var k = lsnIdx(t);
    if (k !== L.cur) { L.cur = k; if (o.mode === 's') L.rep = 1; }
    L.lastT = t; lsnPaint();
  }
  function tm(s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function lsnPaint(force) {
    var L = S.lsn, a = LAUD;
    if (!L || S.screen !== 'listen' || L.stage !== 'ready') return;
    var t = a ? a.currentTime : 0, o = L.o, n = L.segs.length;
    var st = document.getElementById('lsSt');
    if (st) st.innerHTML = '문장 <b>' + (L.cur + 1) + '/' + n + '</b> · ' + (o.mode === 's' ? '문장 반복' : '전체 반복') + ' <b>' + (o.mode === 's' ? L.rep : Math.min(L.loops, o.rep)) + '/' + o.rep + '</b>' + (L.finished ? ' · 다 들었어요' : '');
    var bar = document.getElementById('lsBar'); if (bar && !L.drag) bar.value = Math.round(t / Math.max(0.1, L.dur) * 1000);
    var tt = document.getElementById('lsTime'); if (tt) tt.textContent = tm(t) + ' / ' + tm(L.dur);
    var pb = document.getElementById('lsPlay'); if (pb && (force || pb.getAttribute('data-on') !== String(!!L.playing))) { pb.setAttribute('data-on', String(!!L.playing)); pb.innerHTML = L.playing ? IC.pause : IC.play; pb.setAttribute('aria-label', L.playing ? '멈추기' : '듣기'); }
    if (force || L.painted !== L.cur) {
      each('.lsen', function (r) { r.classList.toggle('on', +r.getAttribute('data-i') === L.cur); });
      var on = app.querySelector('.lsen.on');
      if (on && L.painted != null && L.painted !== L.cur && L.playing) try { on.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { }
      L.painted = L.cur;
    }
  }
  function lsnMedia(L) {
    if (!('mediaSession' in navigator)) return;
    try {
      var D = L.D;
      navigator.mediaSession.metadata = new MediaMetadata({ title: 'Day ' + D.n + ' · Lesson ' + D.les + ' (' + ((D.part || 0) + 1) + '/' + (D.parts || 2) + ')', artist: '실버북 마스터', album: '🎧 듣기' });
      navigator.mediaSession.playbackState = L.playing ? 'playing' : 'paused';
      navigator.mediaSession.setActionHandler('play', function () { lsnPlay(true); });
      navigator.mediaSession.setActionHandler('pause', function () { lsnPlay(false); });
      navigator.mediaSession.setActionHandler('previoustrack', function () { lsnPrev(); });
      navigator.mediaSession.setActionHandler('nexttrack', function () { lsnNext(); });
    } catch (e) { }
  }
  function vListen() {
    var L = S.lsn, D = L.D, o = L.o;
    var h = '<div class="top"><button class="ib" id="bk" aria-label="뒤로">' + IC.back + '</button><h1>🎧 듣기</h1></div>';
    h += '<div class="card"><div class="trk-row">' + partPie(D, 52, !!D.done) + '<div style="flex:1;min-width:0"><div class="small muted">Day ' + D.n + ' · ' + md(D.date) + '</div>' +
      '<div class="trk-big">Lesson ' + esc(D.les) + '</div><div class="small muted">' + partLong(D) + ' · ' + D.sentences.length + '문장</div></div></div>';
    if (L.stage === 'load') {
      h += '<div class="small muted" id="lsLoad" style="margin-top:14px">소리를 불러오는 중…</div><div class="bar" style="margin-top:8px"><i id="lsLoadBar" style="width:0%"></i></div>' +
        '<div class="small muted" style="margin-top:8px">한 번 불러온 조각은 다음부터 바로 들을 수 있어요.</div>';
    } else if (L.stage === 'err') {
      h += '<div class="small" style="margin-top:14px;color:var(--warn)">' + esc(L.err) + '</div><button class="btn sec" id="lsRetry" style="margin-top:10px">다시 불러오기</button>';
    } else {
      h += '<div class="lsctl"><button class="ib lsbig2" id="lsPrev" aria-label="이전 문장">' + IC.prev + '</button><button class="lsbig" id="lsPlay" data-on="" aria-label="듣기">' + IC.play + '</button><button class="ib lsbig2" id="lsNext" aria-label="다음 문장">' + IC.next + '</button></div>' +
        '<input type="range" id="lsBar" min="0" max="1000" value="0" aria-label="재생 위치"><div class="lsinfo"><span id="lsSt"></span><span id="lsTime" class="small muted"></span></div>' +
        (L.skip ? '<div class="small muted" style="margin-top:6px">음성이 없는 문장 ' + L.skip + '개는 빼고 들어요.</div>' : '');
    }
    h += '</div>';
    if (L.stage === 'ready') {
      h += '<div class="card"><label class="f" style="margin-top:0">반복</label><div class="seg" style="margin-bottom:10px">' +
        [['a', '조각 전체'], ['s', '문장마다']].map(function (m) { return '<button data-lm="' + m[0] + '" class="' + (o.mode === m[0] ? 'on' : '') + '">' + m[1] + '</button>'; }).join('') + '</div>' +
        '<div class="lsrep"><button class="ib chip" id="lsM" aria-label="반복 줄이기">−</button><input type="number" id="lsN" min="1" max="100" inputmode="numeric" value="' + o.rep + '" aria-label="반복 횟수"><span>번</span><button class="ib chip" id="lsP" aria-label="반복 늘리기">+</button></div>' +
        '<div class="lschips">' + [1, 3, 5, 10, 20, 50, 100].map(function (k) { return '<button class="chip' + (o.rep === k ? ' on' : '') + '" data-lr="' + k + '">' + k + '</button>'; }).join('') + '</div>' +
        '<div class="small muted" style="margin-top:6px">' + (o.mode === 's' ? '한 문장을 ' + o.rep + '번 듣고 다음 문장으로 넘어가요.' : '조각을 끝까지 듣고 처음부터 다시, 모두 ' + o.rep + '번 들어요.') + '</div>' +
        '<label class="f">문장 사이 쉬는 시간</label><div class="seg" style="margin-bottom:10px">' +
        [['n', '짧게'], ['1', '1초'], ['2', '2초'], ['x', '따라 말할 틈']].map(function (m) { return '<button data-lg="' + m[0] + '" class="' + (o.gap === m[0] ? 'on' : '') + '">' + m[1] + '</button>'; }).join('') + '</div>' +
        (o.gap === 'x' ? '<div class="small muted" style="margin:-4px 0 8px">문장마다 그 문장 길이만큼 쉬어요. 듣고 바로 따라 말해 보세요.</div>' : '') +
        '<label class="f">속도</label><div class="seg" style="margin-bottom:10px">' +
        [0.75, 1, 1.25].map(function (r) { return '<button data-lrate="' + r + '" class="' + (o.rate === r ? 'on' : '') + '">' + r + '배</button>'; }).join('') + '</div>' +
        '<label class="swrow"><input type="checkbox" id="lsKo"' + (o.ko ? ' checked' : '') + '><span>한글 뜻도 보기</span></label></div>';
      h += '<div class="card" style="padding:8px">' + L.items.map(function (it, i) {
        return '<button class="lsen" data-i="' + i + '"><span class="lsno">' + (i + 1) + '</span><span class="lstx"><span class="lsenw">' + esc(it.s.en) + '</span>' + (o.ko && it.s.ko ? '<span class="small muted">' + esc(it.s.ko) + '</span>' : '') + '</span></button>';
      }).join('') + '</div>';
    }
    app.innerHTML = h;
    document.getElementById('bk').onclick = function () { history.back(); };
    if (L.stage === 'load') { if (!L.loading) { L.loading = true; lsnLoad(); } return; }
    if (L.stage === 'err') { document.getElementById('lsRetry').onclick = function () { L.stage = 'load'; L.loading = false; render(); }; return; }
    var a = lsnEl();
    if (a.getAttribute('data-src') !== L.url) { a.src = L.url; a.setAttribute('data-src', L.url); try { a.currentTime = L.segs[L.cur] ? L.segs[L.cur].s : 0; } catch (e) { } }
    a.onended = function () {
      if (S.lsn !== L) return;
      var last = L.segs[L.segs.length - 1];
      if (L.o.mode === 's' && L.rep < L.o.rep && last) { L.rep++; L.cur = L.segs.length - 1; try { a.currentTime = last.s; } catch (e) { } L.lastT = last.s; var p = a.play(); if (p && p.catch) p.catch(function () { }); lsnPaint(); return; }
      if (L.o.mode === 'a' && L.loops < L.o.rep) { L.loops++; try { a.currentTime = 0; } catch (e) { } L.lastT = 0; var q = a.play(); if (q && q.catch) q.catch(function () { }); lsnPaint(); return; }
      L.playing = false; L.finished = true; lsnPaint(true); try { navigator.mediaSession.playbackState = 'paused'; } catch (e) { }
    };
    a.ontimeupdate = function () { if (S.lsn === L && L.playing && document.hidden) lsnTick(); };
    a.onpause = function () { if (S.lsn === L && L.playing && !a.ended) { L.playing = false; lsnPaint(true); } };
    a.onplay = function () { if (S.lsn === L && !L.playing) { L.playing = true; lsnPaint(true); lsnLoop(); } };
    document.getElementById('lsPlay').onclick = function () { lsnPlay(!L.playing); };
    document.getElementById('lsPrev').onclick = lsnPrev;
    document.getElementById('lsNext').onclick = lsnNext;
    var bar = document.getElementById('lsBar');
    bar.oninput = function () { L.drag = true; var t = bar.value / 1000 * L.dur; document.getElementById('lsTime').textContent = tm(t) + ' / ' + tm(L.dur); };
    bar.onchange = function () { L.drag = false; lsnSeek(bar.value / 1000 * L.dur); };
    each('.lsen', function (r) { r.onclick = function () { lsnGo(+r.getAttribute('data-i')); }; });
    function setOpt(k, v, rebuild) {
      var was = L.playing, t0 = L.segs[L.cur] ? L.segs[L.cur].s : 0;
      L.o[k] = v; lsnSaveOpt(L.o);
      if (k === 'mode' || k === 'rep') { L.rep = 1; L.loops = 1; L.finished = false; }
      if (rebuild) { if (was) a.pause(); L.playing = false; lsnBuild(L); a.src = L.url; a.setAttribute('data-src', L.url); }
      a.playbackRate = L.o.rate; a.defaultPlaybackRate = L.o.rate;
      var y = window.scrollY; render(); window.scrollTo(0, y);
      if (rebuild) { lsnSeek(L.segs[L.cur] ? L.segs[L.cur].s : t0); if (was) lsnPlay(true); }
      else { a.loop = L.o.mode === 'a' && L.loops < L.o.rep; lsnPaint(true); }
    }
    each('[data-lm]', function (b) { b.onclick = function () { setOpt('mode', b.getAttribute('data-lm')); }; });
    each('[data-lr]', function (b) { b.onclick = function () { setOpt('rep', +b.getAttribute('data-lr')); }; });
    each('[data-lg]', function (b) { b.onclick = function () { if (b.getAttribute('data-lg') !== L.o.gap) setOpt('gap', b.getAttribute('data-lg'), true); }; });
    each('[data-lrate]', function (b) { b.onclick = function () { setOpt('rate', +b.getAttribute('data-lrate')); }; });
    function repN(v) { v = Math.max(1, Math.min(100, Math.round(Number(v) || 1))); setOpt('rep', v); }
    document.getElementById('lsM').onclick = function () { repN(L.o.rep - 1); };
    document.getElementById('lsP').onclick = function () { repN(L.o.rep + 1); };
    document.getElementById('lsN').onchange = function () { repN(this.value); };
    document.getElementById('lsKo').onchange = function () { setOpt('ko', this.checked); };
    lsnPaint(true);
    if (L.playing) lsnLoop();
  }
  // ---------- Day 화면 ----------
  function openDay(n) {
    call('trackDay', { coach: S.coach, n: n }).then(function (d) { S.day = d; go('day'); }).catch(function (e) { toast(e.message, 4000); });
  }
  function dayCount(D, mode) { var m = {}; (D.rec[mode] || []).forEach(function (id) { m[id] = 1; }); return D.sentences.filter(function (s) { return m[s.id]; }).length; }
  function dayX(D) {
    var x = { n: D.n, date: D.date, les: D.les, half: D.half, part: D.part, parts: D.parts, dp: D.dp, total: D.sentences.length, l: dayCount(D, 'l'), k: dayCount(D, 'k'), late: D.late };
    x.okK = D.sentences.filter(function (s) { return M(s, 'k').last === 'O'; }).length;
    return x;
  }
  function vDay() {
    var D = S.day, n = D.sentences.length, l = dayCount(D, 'l'), k = dayCount(D, 'k'), done = !!D.done;
    var pill = { today: '오늘', open: '보충 D-' + D.left, miss: '놓침 · 연습은 되지만 도장은 안 찍혀요', late: '늦은 도장', done: '완료', before: '참여 전' }[D.st] || '';
    var h = '<div class="top"><button class="ib" id="bk" aria-label="뒤로">' + IC.back + '</button><h1>Day ' + D.n + '</h1></div>';
    var dn = (D.dp || []).filter(function (q) { return q !== D.part; }).length + (done ? 1 : 0);
    h += '<div class="card"><div class="trk-row">' + partPie(D, 64, done) + '<div style="flex:1;min-width:0"><div class="small muted">' + md(D.date) + (pill ? ' · <b class="dpill ' + D.st + '">' + pill + '</b>' : '') + '</div>' +
      '<div class="trk-big">Lesson ' + esc(D.les) + '</div><div class="small muted">' + partLong(D) + ' · ' + n + '문장</div>' +
      ((D.parts || 2) > 1 ? '<div class="small muted">이 Lesson에서 끝낸 조각 <b>' + dn + '/' + (D.parts || 2) + '</b></div>' : '') + '</div>' +
      (done ? '<div style="position:relative;flex:none">' + owlStamp(D.n, 96, -8) + (D.late ? '<span class="latepill">늦은 도장</span>' : '') + '</div>' : '') + '</div>' +
      (lessonEnds(D, done) ? lessonBig(D.les, 150) : '') +
      (done ? '<button class="btn sec" id="dcert" style="margin-top:12px">💬 카톡 인증 문구 복사</button>' : '<div class="small muted" style="margin-top:10px">' + (D.needK ? '① ②를 모두 한 번씩 다 말하면 부엉이 도장을 받아요.' : '① 듣고 따라 말하기를 다 하면 부엉이 도장을 받아요. ②는 더 연습하고 싶을 때 해요.') + ' 결과(O·△·X)는 상관없어요.</div>') + '</div>';
    h += stepCard(1, 'l', l, n) + stepCard(2, 'k', k, n);
    if (lsnCan(D)) h += '<button class="btn sec" id="dlsn" style="margin-bottom:12px">🎧 이 조각 듣기</button>';
    app.innerHTML = h;
    document.getElementById('bk').onclick = function () { history.back(); };
    var dc = document.getElementById('dcert'); if (dc) dc.onclick = function () { shareDayCert(dayX(D)); };
    var dls = document.getElementById('dlsn'); if (dls) dls.onclick = function () { openListen(D.n); };
    each('[data-sm]', function (b) { b.onclick = function () { startDay(b.getAttribute('data-sm')); }; });
  }
  function stepCard(i, mode, c, n) {
    var g = S.day.grade || {}, auto = mode === 'l' ? g.l : g.k;
    var note = mode === 'l' ? '원어민 소리를 듣고 따라 말해요. ' + (auto ? '말하면 자동으로 채점해요.' : '내 소리를 원어민과 비교해 보고 스스로 채점해요.') : '한글 뜻을 보고 영어로 말해요. ' + (auto ? '말하면 자동으로 채점해요.' : '정답을 보고 스스로 채점해요.');
    return '<div class="card step"><div class="trk-row"><span class="stepno">' + i + '</span><div style="flex:1;min-width:0"><b>' + (mode === 'l' ? '🎧 듣고 따라 말하기' : '📖 한글 보고 말하기') + '</b>' + (mode === 'k' && !S.day.needK ? ' <span class="pill">선택</span>' : '') + '<div class="small muted">' + note + '</div></div><b class="stepc">' + c + '/' + n + '</b></div>' +
      '<div class="bar" style="margin:12px 0 12px"><i style="width:' + Math.round(c / Math.max(1, n) * 100) + '%' + (mode === 'k' ? ';background:var(--amber)' : '') + '"></i></div>' +
      '<button class="btn' + (c >= n ? ' sec' : '') + '" data-sm="' + mode + '">' + (c >= n ? '다시 연습하기' : c ? '이어서 하기 · ' + (n - c) + '문장 남음' : '시작하기') + '</button></div>';
  }
  function startDay(mode) {
    var D = S.day, m = {}; (D.rec[mode] || []).forEach(function (id) { m[id] = 1; });
    var items = D.sentences.filter(function (s) { return !m[s.id]; });
    if (!items.length) items = D.sentences.slice();
    if (mode === 'k') items = shuffle(items.slice()); // 한글 보고 말하기는 순서를 섞어 외운 순서에 기대지 않게 해요
    start(items, 'Day ' + D.n + ' · ' + modeName(mode), { mode: mode, day: D.n, ctx: D, from: 'day' });
  }
  // 그 Day 문장을 말하면 바로 표시하고, 다 말하면 도장을 찍어요 (서버에도 같이 저장돼요)
  function dayMark(id, mode) {
    var D = S.day; D.rec[mode] = D.rec[mode] || [];
    if (D.rec[mode].indexOf(id) < 0) D.rec[mode].push(id);
    if (!D.done && D.open && dayCount(D, 'l') >= D.sentences.length && (!D.needK || dayCount(D, 'k') >= D.sentences.length)) {
      D.done = (S.home && S.home.track && S.home.track.today) || '1'; D.late = D.st === 'open'; D.st = D.late ? 'late' : 'done';
      S.homeStale = true; S.refreshAfterSave = true;
      S.localDone = S.localDone || {};
      S.localDone[D.n] = { st: D.st, done: D.done, late: D.late, l: dayCount(D, 'l'), k: dayCount(D, 'k') };
      applyLocal(S.home);
      var ends = lessonEnds(D, true);
      setTimeout(function () { stampAnim(D.n, D.late, ends ? D.les : ''); }, 250);
    }
  }
  function openReview(mode) {
    call('review', { coach: S.coach }).then(function (d) {
      var items = d.sentences.filter(function (s) { return isWrong(s, mode); });
      if (!items.length) return toast('복습할 문장이 없어요.');
      start(shuffle(items).slice(0, 20), '⭐ 복습 · ' + modeName(mode), { mode: mode, ctx: d, from: 'review' });
    }).catch(function (e) { toast(e.message, 4000); });
  }
  function certText() { var H = S.home || {}; return '[실버북 마스터] ' + S.coach + ' · ' + todayStr() + ' 오늘 ' + H.today + '문장 연습 완료 ✅ (목표 ' + H.goal + '문장)'; }
  function copyText(t, okMsg) {
    function fallback() { var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast(okMsg); } catch (e) { toast(t, 6000); } ta.remove(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toast(okMsg); }, fallback); else fallback();
  }
  function copyCert() { copyText(certText(), '복사했어요. 단톡방에 붙여 넣어 주세요.'); }
  function openPart(key) {
    call('part', { coach: S.coach, key: key }).then(function (d) {
      d.name = partName(key); S.part = d; go('part');
    }).catch(function (e) { toast(e.message, 4000); });
  }

  // ---------- Lesson 화면 ----------
  function M(s, mode) { s.st = s.st || {}; return s.st[mode || S.mode] || (s.st[mode || S.mode] = {}); }
  function isWrong(s, mode) { var m = M(s, mode); return m.last === 'X' || m.last === '△'; }
  function pick(list, n, mode) {
    function at(s) { return Number(M(s, mode).at) || 0; }
    var wrong = list.filter(function (s) { return isWrong(s, mode); }).sort(function (a, b) { return at(a) - at(b); });
    var fresh = list.filter(function (s) { return !M(s, mode).n; });
    var seen = list.filter(function (s) { return M(s, mode).n && !isWrong(s, mode); }).sort(function (a, b) { return at(a) - at(b); });
    var w = wrong.slice(0, Math.ceil(n / 2)), rest = fresh.concat(wrong.slice(w.length), seen);
    return w.concat(rest).slice(0, n);
  }
  function vPart() {
    var P = S.part, list = P.sentences, mode = S.mode, wrong = list.filter(function (s) { return isWrong(s, mode); }), goal = P.goal || 20;
    var gs = [], by = {};
    list.forEach(function (s) { var k = s.g || ''; if (!by[k]) { by[k] = []; gs.push(k); } by[k].push(s); });
    var h = '<div class="top"><button class="ib" id="bk" aria-label="뒤로">' + IC.back + '</button><h1>' + esc(P.name) + '</h1></div>';
    h += '<div class="seg">' + [['l', IC.ear + '듣고 따라 말하기'], ['k', IC.ko + '한글 보고 말하기']].map(function (m) { return '<button data-m="' + m[0] + '" class="' + (mode === m[0] ? 'on' : '') + '">' + m[1] + '</button>'; }).join('') + '</div>';
    h += '<div class="small muted" style="margin:-4px 4px 12px">' + (mode === 'l' ? '교재 원어민 소리를 듣고 그대로 따라 말해요. 영어 글자는 숨겨 두었다가 볼 수 있어요.' : '한글 뜻을 보고 영어로 바로 말해요.') + '</div>';
    h += '<div class="card"><button class="btn" id="go">오늘의 연습 시작 · ' + Math.min(goal, list.length) + '문장</button>' +
      '<div class="small muted" style="margin:8px 2px 12px">다시 볼 문장 먼저, 그다음 처음 보는 문장 순서로 골라요.</div>' +
      '<button class="btn sec" id="rv"' + (wrong.length ? '' : ' disabled') + '>다시 볼 문장 복습 · ' + wrong.length + '문장</button></div>';
    h += '<div class="card" style="padding:6px 16px"><div class="small muted" style="padding:10px 4px 0">묶음별로 연습하기</div>' + gs.map(function (k, i) {
      var a = by[k], ok = a.filter(function (s) { return M(s, mode).last === 'O'; }).length, bad = a.filter(function (s) { return isWrong(s, mode); }).length;
      return '<button class="expr" data-x="' + i + '"><b>' + esc(groupName(k)) + '<span class="small muted" style="font-weight:500;display:block">' + esc(a[0].en.length > 34 ? a[0].en.slice(0, 32) + '…' : a[0].en) + '</span></b><span class="small muted">' + a.length + '문장</span>' +
        (bad ? '<span class="pill bad">다시 ' + bad + '</span>' : '') + '<span class="pill' + (ok ? ' ok' : '') + '">' + ok + '/' + a.length + '</span></button>';
    }).join('') + '</div>';
    app.innerHTML = h;
    document.getElementById('bk').onclick = function () { history.back(); };
    each('[data-m]', function (b) { b.onclick = function () { S.mode = b.getAttribute('data-m'); ls('mode', S.mode); render(); }; });
    document.getElementById('go').onclick = function () { start(pick(list, goal, mode), '오늘의 연습'); };
    document.getElementById('rv').onclick = function () { start(wrong.slice(0, 50), '다시 볼 문장'); };
    each('[data-x]', function (b) { b.onclick = function () { var k = gs[+b.getAttribute('data-x')]; start(by[k].slice(), groupName(k)); }; });
  }
  function start(items, title, o) {
    o = o || {};
    if (!items.length) return toast('연습할 문장이 없어요.');
    S.sess = { items: items, i: 0, res: [], title: title, mode: o.mode || S.mode, st: null, day: o.day || 0, ctx: o.ctx || S.part, from: o.from || 'part' };
    newItem(); go('practice');
  }
  function newItem() {
    var old = S.sess.st; if (old && old.mine && old.mine.url) { try { URL.revokeObjectURL(old.mine.url); } catch (e) { } }
    S.sess.st = { mode: 'ask', hint: 0, tries: 0, j: null, show: false, played: false };
  }

  // ---------- 음성 듣기 ----------
  var audioCache = {}, urlOf = {}, AUD = null, playing = null;
  function audioEl() { if (!AUD) { AUD = document.createElement('audio'); AUD.setAttribute('playsinline', ''); AUD.preload = 'auto'; document.body.appendChild(AUD); } return AUD; }
  function getAudio(file) {
    if (!file) return Promise.resolve(null);
    if (audioCache[file]) return audioCache[file];
    var p = call('audio', { file: file }).then(function (d) { return (urlOf[file] = URL.createObjectURL(new Blob([b64ToBytes(d.b64)], { type: d.mime || 'audio/mpeg' }))); });
    p.catch(function () { delete audioCache[file]; });
    audioCache[file] = p; return p;
  }
  function stopPlay() {
    if (AUD) try { AUD.pause(); } catch (e) { }
    if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) { }
    if (playing) { playing.classList.remove('playing'); playing = null; }
  }
  function stopAll() { stopPlay(); stopListen(true); lsnStop(); }
  function playUrl(url, rate, btn, quiet) {
    var a = audioEl();
    if (a.getAttribute('data-src') !== url) { a.src = url; a.setAttribute('data-src', url); }
    a.preservesPitch = true; a.webkitPreservesPitch = true; a.playbackRate = rate || 1; a.defaultPlaybackRate = rate || 1;
    try { a.currentTime = 0; } catch (e) { }
    a.onended = function () { if (btn) btn.classList.remove('playing'); if (playing === btn) playing = null; };
    var p = a.play(); if (p && p.catch) p.catch(function () { if (btn) btn.classList.remove('playing'); playing = null; if (!quiet) toast('소리를 재생하지 못했어요. 한 번 더 눌러 주세요.'); });
  }
  function playSentence(s, rate, btn, quiet) {
    stopListen(true);
    if (btn && btn.classList.contains('playing')) { stopPlay(); return; }
    stopPlay();
    if (btn) { btn.classList.add('playing'); playing = btn; }
    function go2(url) {
      if (playing !== btn) return;
      if (!url) return speak(s.en, rate, btn);
      playUrl(url, rate, btn, quiet);
    }
    // 아이폰은 누른 그 순간에 재생해야 해서, 미리 받아 둔 음성은 바로 틀어요
    if (!s.file) return go2(null);
    if (urlOf[s.file]) return go2(urlOf[s.file]);
    getAudio(s.file).then(go2).catch(function () { speak(s.en, rate, btn); });
  }
  function speak(text, rate, btn) {
    if (!window.speechSynthesis) { if (btn) btn.classList.remove('playing'); return toast('이 기기에서는 음성을 재생할 수 없어요.'); }
    var u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = (rate || 1) * 0.95;
    u.onend = function () { if (btn) btn.classList.remove('playing'); };
    speechSynthesis.speak(u);
  }

  // ---------- 녹음 (앱이 직접 녹음 → 서버에서 구글 음성 인식) ----------
  var KAKAO = /KAKAOTALK/i.test(navigator.userAgent);
  var IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var HAS_MIC = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && !!(window.AudioContext || window.webkitAudioContext);
  function kakaoBar() {
    if (!KAKAO) return '';
    return '<div class="kbar">카카오톡 안에서는 녹음이 안 될 수 있어요.<a href="kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href) + '">다른 브라우저로 열기</a></div>';
  }
  function ctxOf() { return (S.sess && S.sess.ctx) || S.part || {}; }
  // 자동 채점: 음성 인식이 켜져 있고, 그 학습 방식에 자동 채점이 켜져 있을 때
  function sttOn(mode) {
    var c = ctxOf(), g = c.grade || { l: true, k: true };
    mode = mode || (S.sess && S.sess.mode) || 'l';
    return HAS_MIC && !!c.stt && !!c.stt.on && g[mode] !== false;
  }
  function sttWhy() {
    var c = ctxOf(), r = c.stt && c.stt.reason, g = c.grade || { l: true, k: true }, mode = (S.sess && S.sess.mode) || 'l';
    if (g[mode] === false) return '';
    return r === 'limit' ? '이번 달 음성 인식 한도를 다 써서 스스로 채점으로 바뀌었어요.' : r === 'admin' ? '지금은 관리자가 음성 인식을 꺼 두어서 스스로 채점해요.' : r === 'nokey' ? '음성 인식 설정이 아직 안 돼서 스스로 채점해요.' : '';
  }
  function sttOffNote() {
    var r = ctxOf().stt && ctxOf().stt.reason;
    var why = r === 'limit' ? '이번 달 음성 인식 무료 사용 시간을 다 써서 다음 달 1일에 다시 켜져요.' : r === 'admin' ? '지금은 관리자가 음성 인식을 꺼 두었어요.' : r === 'nokey' ? '음성 인식 설정이 아직 안 됐어요.' : !HAS_MIC ? '이 브라우저에서는 녹음이 안 돼요.' + (IOS ? ' (아이폰은 사파리에서 열어 주세요)' : '') : '';
    return '<div class="note">' + why + ' 소리 내어 영어로 말한 뒤 <b>정답 보기</b>로 확인하고 스스로 채점해 주세요.</div>';
  }
  var WORKLET = 'class R extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(2048);this.n=0}process(i){var c=i[0]&&i[0][0];if(c){for(var k=0;k<c.length;k++){this.b[this.n++]=c[k];if(this.n===2048){this.port.postMessage(this.b.slice(0));this.n=0}}}return true}}registerProcessor("rec-proc",R);';
  var actx = null, workletReady = null, rec = null, lastDiag = '';
  var IOSV = (navigator.userAgent.match(/OS (\d+)_(\d+)/) || []).slice(1, 3).join('.');
  function ensureCtx() {
    if (!actx) { var AC = window.AudioContext || window.webkitAudioContext; actx = new AC(); workletReady = null; }
    if (actx.state !== 'running') actx.resume().catch(function () { });
    return actx;
  }
  // 녹음기(MediaRecorder) 형식: 아이폰은 mp4, 나머지는 webm
  function mrType() {
    if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return '';
    var list = IOS ? ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'] : ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
    for (var i = 0; i < list.length; i++) { try { if (MediaRecorder.isTypeSupported(list[i])) return list[i]; } catch (e) { } }
    return '';
  }
  // 소리 크기 재기(자동 멈춤용) + 예비 녹음. 아이폰에서 이쪽이 무음이 돼도 녹음기는 따로 녹음해요
  function attachMeter(c, stream, onChunk) {
    var src = c.createMediaStreamSource(stream), node = null;
    function viaWorklet() {
      if (!workletReady) workletReady = c.audioWorklet.addModule(URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' })));
      return workletReady.then(function () { node = new AudioWorkletNode(c, 'rec-proc'); node.port.onmessage = function (e) { onChunk(e.data); }; src.connect(node); node.connect(c.destination); });
    }
    function viaScript() {
      node = c.createScriptProcessor(4096, 1, 1);
      node.onaudioprocess = function (e) { onChunk(new Float32Array(e.inputBuffer.getChannelData(0))); };
      src.connect(node); node.connect(c.destination);
      return Promise.resolve();
    }
    var p = (c.audioWorklet && window.AudioWorkletNode) ? viaWorklet().catch(viaScript) : viaScript();
    return p.then(function () {
      return function () {
        try { src.disconnect(); } catch (e) { }
        try { node.disconnect(); } catch (e) { }
        if (node) { if (node.port) node.port.onmessage = null; else node.onaudioprocess = null; }
      };
    });
  }
  // 한 문장 녹음. 말이 끝나면(1.1초 조용) 저절로 멈추고, 버튼을 다시 눌러도 멈춰요.
  // 소리 크기를 못 재면(아이폰 무음 문제) 버튼으로 멈추는 방식으로 바뀌고, 최대 10초 뒤 저절로 멈춰요
  function recordOnce(onLevel, onManual) {
    return new Promise(function (resolve, reject) {
      var R = { chunks: [], sr: 48000, done: false, blob: null, type: mrType(), rec: '', meter: 'wait', t0: Date.now(), dur: 0, why: '' };
      var stream = null, mr = null, parts = [], detach = null, timer = null, c = null, fin = false;
      var speechAt = -1, lastLoud = -1, noise = null, manual = false;
      rec = R;
      function cleanup() {
        clearInterval(timer);
        if (detach) { try { detach(); } catch (e) { } detach = null; }
        if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
        if (IOS && c) { try { var cp = c.close(); if (cp && cp.catch) cp.catch(function () { }); } catch (e) { } if (actx === c) { actx = null; workletReady = null; } c = null; }
      }
      function done(err) {
        if (fin) return; fin = true;
        cleanup(); if (rec === R) rec = null;
        R.dur = (Date.now() - R.t0) / 1000;
        if (err) reject(err); else resolve(R);
      }
      function finish(why) {
        if (R.done) return; R.done = true; R.why = why;
        if (why === 'abort') { if (mr && mr.state !== 'inactive') { mr.onstop = null; try { mr.stop(); } catch (e) { } } return done('aborted'); }
        if (mr && mr.state !== 'inactive') {
          var guard = setTimeout(function () { R.blob = parts.length ? new Blob(parts, { type: R.type }) : null; done(); }, 3000);
          mr.onstop = function () { clearTimeout(guard); R.blob = parts.length ? new Blob(parts, { type: R.type }) : null; done(); };
          try { mr.stop(); } catch (e) { clearTimeout(guard); done(); }
        } else done();
      }
      R.stop = function () { finish('user'); };
      R.abort = function () { finish('abort'); };
      function onChunk(x) {
        if (R.done) return;
        R.chunks.push(x);
        var e = 0; for (var i = 0; i < x.length; i++) e += x[i] * x[i];
        var db = 10 * Math.log10(e / x.length + 1e-12), k = R.chunks.length - 1, t = (Date.now() - R.t0) / 1000;
        if (db > -95) R.meter = 'ok';
        if (k < 6) { noise = noise === null ? db : Math.min(noise, db); }
        var thr = Math.max((noise === null ? -60 : noise) + 12, -50);
        if (db > thr) { if (speechAt < 0 && k >= 2) speechAt = k; lastLoud = t; }
        if (onLevel) onLevel(Math.max(0, Math.min(1, (db + 60) / 45)));
      }
      function tick() {
        if (R.done) return;
        var t = (Date.now() - R.t0) / 1000;
        if (!manual && R.meter !== 'ok' && t > 1.5) { R.meter = 'dead'; manual = true; if (onManual) onManual(); }
        if (manual) { if (t > 10) finish('max'); return; }
        if (speechAt >= 0 && t - lastLoud > 1.1) finish('silence');
        else if (speechAt < 0 && t > 7) finish('quiet');
        else if (t > 15) finish('max');
      }
      try { c = ensureCtx(); } catch (e) { c = null; }
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }).then(function (s) {
        stream = s;
        if (fin) { cleanup(); return; }
        if (R.type) {
          try { mr = new MediaRecorder(s, { mimeType: R.type }); } catch (e) { try { mr = new MediaRecorder(s); } catch (e2) { mr = null; } }
          if (mr) {
            if (mr.mimeType) R.type = mr.mimeType;
            mr.ondataavailable = function (e) { if (e.data && e.data.size) parts.push(e.data); };
            try { mr.start(); } catch (e) { mr = null; }
          }
        }
        R.rec = mr ? 'mr' : 'pcm';
        if (c) {
          R.sr = c.sampleRate;
          if (c.state !== 'running') c.resume().catch(function () { });
          try {
            attachMeter(c, s, onChunk).then(function (d) { if (fin) d(); else detach = d; }, function () { R.meterErr = 1; });
          } catch (e) { R.meterErr = 1; }
        }
        if (!mr && !c) return done('start');
        R.t0 = Date.now(); timer = setInterval(tick, 100);
      }, function (e) {
        if (fin) return;
        R.done = true;
        done(e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? 'not-allowed' : (e && e.name === 'NotFoundError' ? 'audio-capture' : 'start'));
      });
    });
  }
  function stopListen(abort) { if (rec) { if (abort) rec.abort(); else rec.stop(); } }
  // 녹음 파일 → 소리 데이터(16kHz로 바로 풀고, 안 되면 원래 속도로 풀기)
  function decodeBlob(blob) {
    var read = blob.arrayBuffer ? blob.arrayBuffer() : new Promise(function (res, rej) { var fr = new FileReader(); fr.onload = function () { res(fr.result); }; fr.onerror = rej; fr.readAsArrayBuffer(blob); });
    function dec(ctx, buf) {
      return new Promise(function (res, rej) {
        var p; try { p = ctx.decodeAudioData(buf, res, rej); } catch (e) { rej(e); return; }
        if (p && p.then) p.then(res, rej);
      });
    }
    function mono(ab) {
      var n = ab.length, out = new Float32Array(n), ch = ab.numberOfChannels, k, i;
      for (k = 0; k < ch; k++) { var d = ab.getChannelData(k); for (i = 0; i < n; i++) out[i] += d[i] / ch; }
      return { data: out, sr: ab.sampleRate };
    }
    return read.then(function (buf) {
      var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext, off = null;
      try { off = new OAC(1, 16000, 16000); } catch (e) { off = null; }
      var first = off ? dec(off, buf.slice(0)) : Promise.reject(new Error('no offline'));
      return first.then(mono, function () {
        var AC = window.AudioContext || window.webkitAudioContext, ctx = new AC();
        return dec(ctx, buf.slice(0)).then(function (ab) { var m = mono(ab); try { ctx.close(); } catch (e) { } return m; }, function (e) { try { ctx.close(); } catch (x) { } throw e; });
      });
    });
  }
  // 소리 데이터 → 말한 부분만 잘라서 16kHz LINEAR16 base64 (사용 시간 절약)
  function encode16(all, sr) {
    var n = all.length, fl = Math.max(1, Math.round(sr * 0.02)), nf = Math.floor(n / fl), db = [], i, j, peak = -120;
    if (!nf) return { ok: false, peak: -120 };
    for (i = 0; i < nf; i++) { var e = 0; for (j = i * fl; j < (i + 1) * fl; j++) e += all[j] * all[j]; var d = 10 * Math.log10(e / fl + 1e-12); db.push(d); if (d > peak) peak = d; }
    var sorted = db.slice().sort(function (x, y) { return x - y; }), noise = sorted[Math.floor(nf * 0.1)], thr = Math.max(noise + 12, -55), first = -1, last = -1;
    for (i = 0; i < nf; i++) if (db[i] > thr) { if (first < 0) first = i; last = i; }
    var res = { peak: Math.round(peak), ok: first >= 0 && peak > -60 };
    if (!res.ok) return res;
    var a = Math.max(0, (first - 15) * fl), b = Math.min(n, (last + 25) * fl);
    if ((b - a) / sr > 14) b = a + Math.floor(14 * sr);
    var ratio = sr / 16000, m = Math.floor((b - a) / ratio), out = new Int16Array(m), half = Math.max(0, Math.floor(ratio / 2));
    for (i = 0; i < m; i++) {
      var c0 = a + Math.floor(i * ratio), sum = 0, cnt = 0;
      for (j = c0 - half; j <= c0 + half; j++) if (j >= a && j < b) { sum += all[j]; cnt++; }
      var v = Math.max(-1, Math.min(1, sum / Math.max(1, cnt)));
      out[i] = v < 0 ? v * 0x8000 : v * 0x7FFF;
    }
    var u8 = new Uint8Array(out.buffer), bin = '';
    for (i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
    res.b64 = btoa(bin); res.sec = m / 16000;
    return res;
  }
  // 녹음기 파일을 먼저 쓰고, 안 되면 예비 녹음을 써요. 둘 다 비면 점검 정보와 함께 알려 줘요
  function processRec(R) {
    var D = { rec: R.rec + (R.type ? '/' + R.type.split(';')[0].replace('audio/', '') : ''), meter: R.meter, dur: R.dur.toFixed(1), live: '', file: '' };
    function diag() { lastDiag = '점검: ' + [D.rec, D.dur + '초', '측정 ' + D.meter, '실시간 ' + D.live, '파일 ' + D.file, IOS ? 'iOS ' + IOSV : 'PC'].join(' · '); }
    var live = null;
    if (R.chunks.length) {
      var n = 0; R.chunks.forEach(function (x) { n += x.length; });
      var all = new Float32Array(n), o = 0; R.chunks.forEach(function (x) { all.set(x, o); o += x.length; });
      live = encode16(all, R.sr); D.live = live.peak + 'dB';
    } else D.live = '없음';
    function fallback(code) {
      diag();
      if (live && live.ok) return live;
      throw (live && live.peak > -70) || code === 'no-speech' ? 'no-speech' : 'silent';
    }
    if (!R.blob) { D.file = R.rec === 'mr' ? '빔' : '-'; return Promise.resolve().then(function () { return fallback(); }); }
    return decodeBlob(R.blob).then(function (d) {
      var e = encode16(d.data, d.sr); D.file = e.peak + 'dB';
      if (e.ok) { diag(); return e; }
      return fallback(e.peak > -70 ? 'no-speech' : '');
    }, function () { D.file = '풀기 실패'; return fallback(); });
  }
  // 고유명사(도시·사람 이름)만 인식 힌트로 줘요. 정답 문장 전체를 주면 틀리게 말해도 맞게 들려서요
  function hintsOf(s) {
    var out = [];
    answersOf(s).forEach(function (a) { a.split(/\s+/).forEach(function (w, i) { var x = w.replace(/[^A-Za-z'-]/g, ''); if (i > 0 && /^[A-Z][a-z]/.test(x) && out.indexOf(x) < 0) out.push(x); }); });
    return out.slice(0, 10);
  }
  function srMessage(code) {
    if (code === 'not-allowed') return '마이크 사용이 허용되지 않았어요. 주소창의 ‘가가’ 버튼(아이폰) 또는 자물쇠 버튼에서 마이크를 허용해 주세요.';
    if (code === 'no-speech') return '말소리가 들리지 않았어요. 버튼을 누르고 바로 또박또박 말해 주세요.';
    if (code === 'silent') return '녹음된 소리가 없어요. 통화·음성메모·보이스톡 같은 다른 앱이 마이크를 쓰고 있지 않은지 확인하고, 블루투스 이어폰을 쓰고 있다면 빼고 다시 해 보세요. 그래도 안 되면 앱을 완전히 껐다가 다시 열어 주세요.';
    if (code === 'audio-capture') return '마이크를 찾지 못했어요.';
    if (code === 'aborted') return '';
    if (code === 'start') return '녹음을 시작하지 못했어요. 다시 눌러 주세요.';
    return String(code || '음성 인식이 잘 안 됐어요.') + ' ‘정답 보기’로 스스로 채점할 수 있어요.';
  }

  // ---------- 내 소리 비교 (휴대폰 안에서만 처리 · 서버로 보내지 않고 비용도 없어요) ----------
  // 말소리 부분만 남기고 앞뒤 조용한 부분을 잘라요
  function trimVoice(x, sr) {
    var fl = Math.round(sr * 0.02), nf = Math.floor(x.length / fl), db = [], i, j;
    if (nf < 3) return null;
    for (i = 0; i < nf; i++) { var e = 0; for (j = i * fl; j < (i + 1) * fl; j++) e += x[j] * x[j]; db.push(10 * Math.log10(e / fl + 1e-12)); }
    var so = db.slice().sort(function (a, b) { return a - b; }), noise = so[Math.floor(nf * 0.1)], peak = so[nf - 1];
    if (peak < -62) return null;
    var thr = Math.max(noise + 12, -55, peak - 38), first = -1, last = -1;
    for (i = 0; i < nf; i++) if (db[i] > thr) { if (first < 0) first = i; last = i; }
    if (first < 0) return null;
    var a = Math.max(0, (first - 6) * fl), b = Math.min(x.length, (last + 10) * fl);
    return { x: x.subarray(a, b), sr: sr, dur: (last - first + 1) * 0.02 };
  }
  function wavUrl(x, sr) {
    var n = x.length, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf), i, pk = 0;
    function w(o, t) { for (var k = 0; k < t.length; k++) v.setUint8(o + k, t.charCodeAt(k)); }
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    for (i = 0; i < n; i++) pk = Math.max(pk, Math.abs(x[i]));
    var g = pk > 0 ? Math.min(8, 0.9 / pk) : 1; // 작게 녹음돼도 잘 들리게 키워요
    for (i = 0; i < n; i++) { var q = Math.max(-1, Math.min(1, x[i] * g)); v.setInt16(44 + i * 2, q < 0 ? q * 0x8000 : q * 0x7FFF, true); }
    return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  }
  // 녹음기 파일을 먼저 쓰고, 안 되면 예비 녹음(실시간 소리)을 써요
  function mineOf(R) {
    function live() {
      if (!R.chunks || !R.chunks.length) return null;
      var n = 0; R.chunks.forEach(function (c) { n += c.length; });
      var all = new Float32Array(n), o = 0; R.chunks.forEach(function (c) { all.set(c, o); o += c.length; });
      return trimVoice(R.sr === 16000 ? all : resample16(all, R.sr), 16000);
    }
    var p = R.blob ? decodeBlob(R.blob).then(function (d) { return trimVoice(d.sr === 16000 ? d.data : resample16(d.data, d.sr), 16000); }, function () { return null; }) : Promise.resolve(null);
    return p.then(function (t) {
      t = t || live();
      if (!t) throw ((R.chunks && R.chunks.length) || R.blob ? 'no-speech' : 'silent');
      t.url = wavUrl(t.x, t.sr);
      return t;
    });
  }
  var natCache = {};
  function nativeOf(s) {
    if (!s.file) return Promise.resolve(null);
    if (natCache[s.file]) return natCache[s.file];
    var p = getAudio(s.file).then(function (url) { return fetch(url).then(function (r) { return r.blob(); }); }).then(decodeBlob).then(function (d) {
      return trimVoice(d.sr === 16000 ? d.data : resample16(d.data, d.sr), 16000);
    });
    p.catch(function () { delete natCache[s.file]; });
    natCache[s.file] = p; return p;
  }
  // 소리 높낮이(억양) 읽기: 8kHz로 줄여서 10ms마다 YIN 방식으로 높이를 찾아요
  function pitchOf(t) {
    if (t.pitch) return t.pitch;
    var x = t.x, n2 = Math.floor(x.length / 2), y = new Float32Array(n2), i, j, tau;
    for (i = 0; i < n2; i++) y[i] = (x[2 * i] + x[2 * i + 1]) / 2;
    var W = 320, H = 80, minL = 20, maxL = 115, out = [], es = [], d = new Float32Array(maxL + 1);
    for (i = 0; i + W + maxL <= n2; i += H) { var e = 0; for (j = 0; j < W; j++) e += y[i + j] * y[i + j]; es.push(10 * Math.log10(e / W + 1e-12)); }
    var so = es.slice().sort(function (a, b) { return a - b; }), thr = so.length ? so[Math.floor(so.length * 0.9)] - 25 : 0;
    for (var f = 0, i0 = 0; f < es.length; f++, i0 += H) {
      if (es[f] < thr) { out.push(0); continue; }
      var sum = 0, best = -1;
      for (tau = 1; tau <= maxL; tau++) {
        var s2 = 0; for (j = 0; j < W; j++) { var v = y[i0 + j] - y[i0 + j + tau]; s2 += v * v; }
        sum += s2; d[tau] = sum > 0 ? s2 * tau / sum : 1;
      }
      for (tau = minL; tau <= maxL; tau++) if (d[tau] < 0.18) { while (tau < maxL && d[tau + 1] < d[tau]) tau++; best = tau; break; }
      if (best < 0) { var mn = 1, mt = -1; for (tau = minL; tau <= maxL; tau++) if (d[tau] < mn) { mn = d[tau]; mt = tau; } if (mn < 0.35) best = mt; }
      if (best < 0) { out.push(0); continue; }
      var t0 = best;
      if (best > minL && best < maxL) { var a1 = d[best - 1], b1 = d[best], c1 = d[best + 1], den = a1 - 2 * b1 + c1; if (Math.abs(den) > 1e-9) t0 = best + 0.5 * (a1 - c1) / den; }
      out.push(8000 / t0);
    }
    var vs = out.filter(Boolean).sort(function (a, b) { return a - b; }), med = vs.length ? vs[Math.floor(vs.length / 2)] : 0;
    var fx = out.map(function (q) { if (!q || !med) return 0; if (q > med * 1.8) q /= 2; else if (q < med * 0.55) q *= 2; return q; });
    var sm = fx.map(function (q, k) { if (!q) return 0; var w2 = []; for (var z = k - 2; z <= k + 2; z++) if (fx[z]) w2.push(fx[z]); w2.sort(function (a, b) { return a - b; }); return w2[Math.floor(w2.length / 2)]; });
    // 아주 짧게 튄 소리(3칸 미만)는 빼요
    for (i = 0; i < sm.length; i++) if (sm[i]) { j = i; while (j < sm.length && sm[j]) j++; if (j - i < 3) for (var q2 = i; q2 < j; q2++) sm[q2] = 0; i = j; }
    t.pitch = sm;
    return sm;
  }
  // 목소리 높이는 사람마다 달라서, 각자의 가운데 높이를 0으로 맞추고 오르내림(반음)만 비교해요
  function contourPts(f) {
    var first = -1, last = -1, i;
    for (i = 0; i < f.length; i++) if (f[i]) { if (first < 0) first = i; last = i; }
    if (first < 0 || last - first < 5) return null;
    var vs = f.filter(Boolean).sort(function (a, b) { return a - b; }), med = vs[Math.floor(vs.length / 2)], pts = [];
    for (i = first; i <= last; i++) pts.push(f[i] ? { u: (i - first) / (last - first), y: Math.max(-9, Math.min(9, 12 * Math.log(f[i] / med) / Math.LN2)) } : null);
    return pts;
  }
  function pathOf(pts, W, H) {
    var dd = '', pen = false;
    pts.forEach(function (p) { if (!p) { pen = false; return; } dd += (pen ? 'L' : 'M') + (8 + p.u * (W - 16)).toFixed(1) + ' ' + (H / 2 - p.y / 9 * (H / 2 - 8)).toFixed(1); pen = true; });
    return dd;
  }
  function speedHtml(nat, mine) {
    if (!nat || !mine) return '';
    var a = nat.dur, b = mine.dur, mx = Math.max(a, b), r = b / Math.max(0.1, a);
    var msg = r > 1.25 ? '원어민보다 조금 느려요 (' + r.toFixed(1) + '배)' : r < 0.8 ? '원어민보다 조금 빨라요' : '속도가 원어민과 비슷해요 👍';
    return '<div class="spd"><div class="small" style="font-weight:800;margin-bottom:2px">⏱ 속도</div>' +
      '<div class="sp"><span>원어민</span><div class="spb"><i style="width:' + Math.round(a / mx * 100) + '%"></i></div><b>' + a.toFixed(1) + '초</b></div>' +
      '<div class="sp me"><span>나</span><div class="spb"><i style="width:' + Math.round(b / mx * 100) + '%"></i></div><b>' + b.toFixed(1) + '초</b></div>' +
      '<div class="small" style="margin-top:6px;font-weight:700">' + msg + '</div></div>';
  }
  function pitchHtml(nat, mine) {
    var W = 320, H = 120, a = nat ? contourPts(pitchOf(nat)) : null, b = mine ? contourPts(pitchOf(mine)) : null;
    var h = '<div class="small" style="font-weight:800;margin-top:14px">〰 억양 (소리 높낮이)</div>';
    if (!a && !b) return h + '<div class="small muted" style="margin-top:4px">억양을 읽지 못했어요. 조용한 곳에서 또박또박 말해 보세요.</div>';
    return h + '<svg class="pg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="원어민과 내 억양 그래프"><line x1="8" x2="' + (W - 8) + '" y1="' + H / 2 + '" y2="' + H / 2 + '" class="pg0"/>' +
      (a ? '<path d="' + pathOf(a, W, H) + '" class="pgn"/>' : '') + (b ? '<path d="' + pathOf(b, W, H) + '" class="pgm"/>' : '') + '</svg>' +
      '<div class="pgl"><span><i class="dn"></i>원어민</span><span><i class="dm"></i>나</span><span class="muted">' + (b ? '오르내리는 모양이 비슷할수록 좋아요 · 참고용이에요' : '내 억양은 읽지 못했어요') + '</span></div>';
  }
  function cmpHtml(st) {
    if (!st.mine) return '';
    return '<div class="cmp"><div class="cmp-t">🎙️ 내 소리 비교</div><div class="subbtns" style="margin-top:8px"><button id="pNat">' + IC.play + '원어민</button><button id="pMine">' + IC.play + '내 소리</button><button id="pAlt">' + IC.ear + '번갈아</button></div>' +
      '<div id="cmpA" class="cmpa"><div class="small muted">비교하는 중…</div></div></div>';
  }
  function bindCmp(s, st) {
    if (!st.mine || !document.getElementById('cmpA')) return;
    var bn = document.getElementById('pNat'), bm = document.getElementById('pMine'), ba = document.getElementById('pAlt');
    if (bn) bn.onclick = function () { playSentence(s, 1, bn); };
    if (bm) bm.onclick = function () { playSeq([st.mine.url], bm); };
    if (ba) ba.onclick = function () {
      var u = s.file && urlOf[s.file];
      if (u) return playSeq([u, st.mine.url], ba);
      getAudio(s.file).then(function (u2) { playSeq(u2 ? [u2, st.mine.url] : [st.mine.url], ba); }).catch(function () { playSeq([st.mine.url], ba); });
    };
    var mine = st.mine;
    nativeOf(s).catch(function () { return null; }).then(function (nat) {
      var box = document.getElementById('cmpA');
      if (!box || curS() !== s || st.mine !== mine) return;
      try { box.innerHTML = speedHtml(nat, mine) + pitchHtml(nat, mine); } catch (e) { box.innerHTML = '<div class="small muted">비교하지 못했어요.</div>'; }
    });
  }
  // 소리를 차례로 들려줘요 (원어민 → 내 소리)
  function playSeq(urls, btn) {
    stopListen(true);
    if (btn && btn.classList.contains('playing')) { stopPlay(); return; }
    stopPlay();
    if (btn) { btn.classList.add('playing'); playing = btn; }
    var i = 0, a = audioEl();
    (function nx() {
      if (playing !== btn) return;
      if (i >= urls.length) { if (btn) btn.classList.remove('playing'); playing = null; return; }
      var u = urls[i++];
      a.src = u; a.setAttribute('data-src', u); a.playbackRate = 1; a.defaultPlaybackRate = 1;
      try { a.currentTime = 0; } catch (e) { }
      a.onended = function () { setTimeout(nx, 300); };
      var p = a.play(); if (p && p.catch) p.catch(function () { if (btn) btn.classList.remove('playing'); playing = null; toast('소리를 재생하지 못했어요. 한 번 더 눌러 주세요.'); });
    })();
  }

  // ---------- 채점 ----------
  var NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  var CONTR = { "can't": 'can not', cannot: 'can not', "won't": 'will not', "shan't": 'shall not', "let's": 'let us', gonna: 'going to', wanna: 'want to', gotta: 'got to', "ain't": 'is not', "y'all": 'you all' };
  var ALIAS = { okay: 'ok', mum: 'mom', mommy: 'mom', till: 'until', gray: 'grey', color: 'colour', favorite: 'favourite', theater: 'theatre', center: 'centre', mr: 'mister', mrs: 'missus' };
  var SUF = { re: 'are', ve: 'have', ll: 'will', d: 'would', m: 'am', s: 'is' };
  function normWord(w) {
    w = w.toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z0-9']/g, '').replace(/^'+|'+$/g, '');
    if (!w) return [];
    if (/^\d+$/.test(w)) return [NUMW[+w] || w];
    if (CONTR[w]) return CONTR[w].split(' ');
    var m;
    if ((m = /^(.+)n't$/.exec(w))) return [m[1] === 'wo' ? 'will' : m[1] === 'ca' ? 'can' : m[1], 'not'];
    if ((m = /^(.+)'(re|ve|ll|d|m|s)$/.exec(w))) return [ALIAS[m[1]] || m[1], SUF[m[2]]];
    return [ALIAS[w] || w];
  }
  // 문장 → 원래 단어 목록 + 정리한 단어 목록(단어마다 어느 원래 단어에서 왔는지)
  function tok(s) {
    var words = String(s || '').replace(/[–—-]/g, ' ').split(/\s+/).filter(Boolean), t = [], from = [];
    words.forEach(function (w, i) { normWord(w).forEach(function (x) { t.push(x); from.push(i); }); });
    return { words: words, t: t, from: from };
  }
  function lcs(a, b) {
    var n = a.length, m = b.length, D = [], i, j;
    for (i = 0; i <= n; i++) { D.push(new Array(m + 1).fill(0)); }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) D[i][j] = a[i] === b[j] ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
    var ha = {}, hb = {}; i = 0; j = 0;
    while (i < n && j < m) { if (a[i] === b[j]) { ha[i] = hb[j] = 1; i++; j++; } else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++; }
    return { n: D[0][0], a: ha, b: hb };
  }
  function answersOf(s) { return [s.en].concat(String(s.alt || '').split(/\s*[\/|;]\s*|\n/).map(function (x) { return x.trim(); }).filter(Boolean)); }
  function judge(s, cands) {
    var best = null;
    answersOf(s).forEach(function (ans) {
      var A = tok(ans);
      cands.forEach(function (c) {
        var B = tok(c); if (!B.t.length) return;
        var L = lcs(A.t, B.t), sim = 2 * L.n / (A.t.length + B.t.length);
        if (!best || sim > best.sim + 1e-9) best = { sim: sim, A: A, B: B, L: L, ans: ans, said: c };
      });
    });
    if (!best) return null;
    best.v = best.sim >= 0.999 ? 'O' : (best.sim >= 0.75 ? 'T' : 'X');
    best.score = Math.round(best.sim * 100);
    return best;
  }
  function markWords(T, hit, cls) {
    var ok = T.words.map(function () { return true; }), any = T.words.map(function () { return false; });
    T.t.forEach(function (x, k) { any[T.from[k]] = true; if (!hit[k]) ok[T.from[k]] = false; });
    return T.words.map(function (w, i) { return any[i] && !ok[i] ? '<span class="' + cls + '">' + esc(w) + '</span>' : (cls === 'miss' ? '<span class="hit">' + esc(w) + '</span>' : esc(w)); }).join(' ');
  }

  // ---------- 연습 화면 ----------
  function curS() { return S.sess.items[S.sess.i]; }
  function hintHtml(s, lv) {
    if (!lv) return '';
    var w = s.en.split(/\s+/);
    return w.map(function (x, i) { return i < lv - 1 ? esc(x) : '<span class="bl" style="min-width:' + Math.max(18, x.replace(/[^A-Za-z']/g, '').length * 9) + 'px"></span>'; }).join(' ');
  }
  function vPractice() {
    var Q = S.sess, s = curS(), st = Q.st, n = Q.items.length, L = Q.mode === 'l', auto = sttOn(Q.mode);
    var h = '<div class="top"><button class="ib" id="bk" aria-label="그만하기">' + IC.close + '</button><div class="pbar"><i style="width:' + Math.round(Q.i / n * 100) + '%"></i></div><span class="small muted" style="flex:none;font-weight:700">' + (Q.i + 1) + ' / ' + n + '</span></div>';
    h += kakaoBar();
    h += '<div class="card"><div class="tags" style="margin-top:0"><span class="tag">' + esc(groupName(s.g)) + '</span><span class="tag soft">' + (L ? '듣고 따라 말하기' : '한글 보고 말하기') + '</span>' + (Q.day ? '<span class="tag soft">Day ' + Q.day + '</span>' : '') + (isWrong(s, Q.mode) ? '<span class="pill bad" style="height:22px">다시 볼 문장</span>' : '') + '</div>';
    if (L) {
      h += '<div class="listen"><button class="big" id="lp" aria-label="원어민 듣기">' + IC.ear + '</button><div style="flex:1;min-width:0"><div class="lt">잘 듣고 따라 말해 보세요</div><div class="small muted">큰 버튼을 누르면 다시 들어요</div></div><button class="chip" id="lslow">' + IC.slow + '천천히</button></div>';
      if (st.show && st.mode !== 'result' && st.mode !== 'peek') h += '<div class="en" style="margin-top:12px">' + esc(s.en) + '</div><div class="said">' + esc(s.ko) + '</div>';
    } else {
      h += '<div class="ko">' + esc(s.ko || '(한글 뜻이 아직 없어요)') + '</div><div class="hintline" id="hl">' + hintHtml(s, st.hint) + '</div>';
    }
    if (st.mode === 'ask' || st.mode === 'listen' || st.mode === 'busy') {
      if (HAS_MIC) {
        var idle = auto ? (L ? '듣고 나서 버튼을 누르고 따라 말해 보세요' : '버튼을 누르고 영어로 말해 보세요') : (L ? '듣고 나서 🎤를 누르고 따라 말해 보세요. 내 소리를 원어민과 비교해 볼 수 있어요' : '🎤를 누르고 영어로 말한 뒤 정답과 비교해 보세요');
        h += '<div class="micwrap"><button class="mic' + (st.mode === 'listen' ? ' rec' : '') + '" id="mic" aria-label="말하기"' + (st.mode === 'busy' ? ' disabled' : '') + '><span class="lvl" id="lvl"></span>' + (st.mode === 'listen' ? IC.stop : (st.mode === 'busy' ? '<span class="spin"></span>' : IC.mic)) + '</button>' +
          '<div class="live" id="live">' + (st.mode === 'listen' ? '듣고 있어요… 다 말하면 저절로 멈춰요' : st.mode === 'busy' ? (auto ? '내가 말한 문장을 글자로 바꾸는 중…' : '내 소리를 준비하는 중…') : (st.msg ? esc(st.msg) : idle)) + '</div></div>';
        if (!auto && sttWhy() && st.mode === 'ask') h += '<div class="small muted center" style="margin-top:6px">' + sttWhy() + '</div>';
      } else {
        h += sttOffNote();
      }
      h += '<div class="subbtns">' + (L ? '<button id="show">' + IC.eye + (st.show ? '영어 숨기기' : '영어 보기') + '</button>' : '<button id="hint">' + IC.bulb + '힌트</button>') + '<button id="peek">' + IC.eye + '정답 보기</button></div></div>';
    } else if (st.mode === 'result') {
      var j = st.j, V = { O: ['○', '정답이에요!'], T: ['△', '거의 맞았어요'], X: ['✕', '다시 해 봐요'] }[j.v];
      h += '</div><div class="card"><div class="verdict ' + j.v + '"><span class="ic">' + V[0] + '</span>' + V[1] + '</div>' +
        '<div class="en">' + markWords(j.A, j.L.a, 'miss') + '</div>' + (L && s.ko ? '<div class="alt">' + esc(s.ko) + '</div>' : '') +
        '<div class="said">내가 말한 문장: ' + markWords(j.B, j.L.b, 'ex') + '</div>' + altLine(s, j.ans) +
        '<div class="subbtns"><button id="pl">' + IC.play + '원어민 듣기</button><button id="sl">' + IC.slow + '천천히</button></div>' +
        (st.mine ? '<button class="btn sec" id="cmpT" style="margin-top:10px">🎙️ 내 소리 비교 ' + (st.cmpOpen ? '접기' : '보기') + '</button>' + (st.cmpOpen ? cmpHtml(st) : '') : '') +
        (st.practiceOnly ? '<button class="btn sec" id="again" style="margin-top:14px">' + IC.mic + '다시 말하기</button><div class="small muted" style="margin:14px 2px 8px">정답을 먼저 봤어요. 처음 말했을 때 맞혔나요?</div>' + selfBtns()
          : '<div class="nav"><button class="btn sec" id="again">' + IC.mic + '다시 말하기</button><button class="btn" id="nx">' + (Q.i + 1 < n ? '다음' : '결과 보기') + '</button></div>') + '</div>';
    } else { // 스스로 채점: 정답 보기, 또는 녹음한 내 소리와 비교한 뒤
      h += '</div><div class="card"><div class="small muted" style="margin-bottom:4px">정답</div><div class="en">' + esc(s.en) + '</div>' + (s.ko ? '<div class="alt">' + esc(s.ko) + '</div>' : '') + altLine(s, s.en);
      h += st.mine ? cmpHtml(st) : '<div class="subbtns"><button id="pl">' + IC.play + '원어민 듣기</button><button id="sl">' + IC.slow + '천천히</button></div>';
      h += '<div class="small muted" style="margin:14px 2px 8px">' + (L ? '원어민처럼 따라 말했나요?' : '말한 문장이 정답과 같았나요?') + '</div>' + selfBtns() +
        (HAS_MIC ? '<button class="btn sec" id="again" style="margin-top:8px">' + IC.mic + (st.mine ? '다시 말하기' : (auto ? '정답 보고 따라 말해 보기' : '말해 보고 비교하기')) + '</button>' : '') + '</div>';
    }
    app.innerHTML = h;
    document.getElementById('bk').onclick = function () { if (Q.res.length) finish(); else history.back(); };
    var mic = document.getElementById('mic');
    if (mic) mic.onclick = function () { if (st.mode === 'listen') stopListen(false); else if (st.mode !== 'busy') { if (sttOn(Q.mode)) doListen(); else doRecSelf(); } };
    var hb = document.getElementById('hint');
    if (hb) hb.onclick = function () { st.hint = Math.min(st.hint + 1, s.en.split(/\s+/).length); document.getElementById('hl').innerHTML = hintHtml(s, st.hint); };
    var sw = document.getElementById('show');
    if (sw) sw.onclick = function () { st.show = !st.show; render(); };
    var pk = document.getElementById('peek');
    if (pk) pk.onclick = function () { stopListen(true); st.mode = 'peek'; render(); };
    var lp = document.getElementById('lp'), lsl = document.getElementById('lslow');
    if (lp) lp.onclick = function () { playSentence(s, 1, lp); };
    if (lsl) lsl.onclick = function () { playSentence(s, 0.75, lsl); };
    var pl = document.getElementById('pl'), sl = document.getElementById('sl');
    if (pl) pl.onclick = function () { playSentence(s, 1, pl); };
    if (sl) sl.onclick = function () { playSentence(s, 0.75, sl); };
    var ag = document.getElementById('again');
    if (ag) ag.onclick = function () {
      if (sttOn(Q.mode)) { if (st.mode === 'peek') st.practiceOnly = true; st.mode = 'ask'; st.msg = ''; doListen(); }
      else { st.mode = 'ask'; st.msg = ''; doRecSelf(); }
    };
    var nx = document.getElementById('nx');
    if (nx) nx.onclick = next;
    each('[data-sv]', function (b) { b.onclick = function () { record(s, b.getAttribute('data-sv'), '', null, 'self'); next(); }; });
    var ct = document.getElementById('cmpT');
    if (ct) ct.onclick = function () { st.cmpOpen = !st.cmpOpen; render(); };
    bindCmp(s, st);
    // 듣고 따라 말하기는 문장이 나오면 원어민 소리를 한 번 들려줘요
    if (L && lp && st.mode === 'ask' && !st.played) { st.played = true; playSentence(s, 1, lp, true); }
    else getAudio(s.file).catch(function () { }); // 미리 받아 두기
    var nxt = Q.items[Q.i + 1]; if (nxt) setTimeout(function () { getAudio(nxt.file).catch(function () { }); }, 800);
  }
  function selfBtns() {
    return '<div class="nav three"><button class="btn bad" data-sv="X">✕ 아쉬워요</button><button class="btn amber" data-sv="T">△ 비슷해요</button><button class="btn" data-sv="O">○ 잘했어요</button></div>';
  }
  // 자동 채점을 쓰지 않을 때: 녹음 → 내 소리 준비 → 비교하고 스스로 채점
  function doRecSelf() {
    var Q = S.sess, st = Q.st, s = curS();
    stopPlay();
    st.mode = 'listen'; st.msg = ''; render();
    var lvl = document.getElementById('lvl');
    lastDiag = '';
    recordOnce(function (v) { if (lvl) lvl.style.transform = 'scale(' + (1 + v * 0.45).toFixed(3) + ')'; }, function () {
      var lv = document.getElementById('live'); if (lv && st.mode === 'listen') lv.textContent = '다 말한 뒤 버튼을 한 번 더 눌러 주세요 (10초 뒤 저절로 멈춰요)';
    }).then(function (R) {
      if (S.screen !== 'practice' || curS() !== s) return;
      st.mode = 'busy'; render();
      return mineOf(R);
    }).then(function (mine) {
      if (!mine || S.screen !== 'practice' || curS() !== s) return;
      if (st.mine && st.mine.url) { try { URL.revokeObjectURL(st.mine.url); } catch (e) { } }
      st.mine = mine; st.mode = 'peek'; render();
    }).catch(function (code) {
      if (S.screen !== 'practice' || curS() !== s) return;
      st.mode = 'ask'; st.msg = typeof code === 'string' ? srMessage(code) : srMessage((code && code.message) || 'start');
      if (code === 'no-speech' || code === 'silent') st.msg += ' ‘정답 보기’로 녹음 없이 스스로 채점할 수도 있어요.';
      render();
    });
  }
  function altLine(s, used) {
    var others = answersOf(s).filter(function (a) { return a !== used; });
    return others.length ? '<div class="alt">다른 정답: ' + others.map(esc).join(' / ') + '</div>' : '';
  }
  function doListen() {
    var Q = S.sess, st = Q.st, s = curS();
    stopPlay();
    st.mode = 'listen'; st.msg = ''; render();
    var lvl = document.getElementById('lvl');
    lastDiag = '';
    recordOnce(function (v) { if (lvl) lvl.style.transform = 'scale(' + (1 + v * 0.45).toFixed(3) + ')'; }, function () {
      var lv = document.getElementById('live'); if (lv && st.mode === 'listen') lv.textContent = '다 말한 뒤 버튼을 한 번 더 눌러 주세요 (10초 뒤 저절로 멈춰요)';
    }).then(function (R) {
      if (S.screen !== 'practice' || curS() !== s) return;
      st.mode = 'busy'; render();
      mineOf(R).then(function (m) {
        if (curS() !== s) { try { URL.revokeObjectURL(m.url); } catch (e) { } return; }
        if (st.mine && st.mine.url) { try { URL.revokeObjectURL(st.mine.url); } catch (e) { } }
        st.mine = m;
        if (S.screen === 'practice' && (st.mode === 'result' || st.mode === 'peek')) render();
      }).catch(function () { });
      return processRec(R);
    }).then(function (pcm) {
      if (!pcm || S.screen !== 'practice' || curS() !== s) return;
      var cx = ctxOf();
      return call('recognize', { coach: S.coach, id: s.id, audio: pcm.b64, hint: hintsOf(s), mode: S.sess.mode }).then(function (r) {
        if (S.screen !== 'practice' || curS() !== s) return;
        if (r.stt) cx.stt = r.stt;
        if (r.off) {
          if (r.off === 'mode') { cx.grade = cx.grade || {}; cx.grade[S.sess.mode] = false; }
          st.mode = 'peek'; st.msg = ''; render();
          toast(r.off === 'limit' ? '이번 달 음성 인식 사용 한도를 다 써서 스스로 채점으로 바뀌었어요.' : '스스로 채점으로 바뀌었어요. 정답을 보고 채점해 주세요.', 4000); return;
        }
        var cands = [r.text].concat(r.alts || []).filter(function (x) { return x && x.trim(); });
        var j = cands.length ? judge(s, cands) : null;
        if (!j) { st.mode = 'ask'; st.msg = srMessage('no-speech') + (lastDiag ? ' (' + lastDiag + ' · 인식 결과 없음)' : ''); render(); return; }
        st.tries++; st.j = j; st.mode = 'result';
        if (!st.practiceOnly) record(s, j.v, j.said, j.score, 'sr');
        render();
        if (j.v === 'O') { var pl = document.getElementById('pl'); if (pl) playSentence(s, 1, pl, true); }
      });
    }).catch(function (code) {
      if (S.screen !== 'practice' || curS() !== s) return;
      var msg = typeof code === 'string' ? srMessage(code) : srMessage((code && code.message) || '');
      if (lastDiag && (code === 'silent' || code === 'no-speech')) msg += ' (' + lastDiag + ')';
      st.mode = 'ask'; st.msg = msg; st.fails = (st.fails || 0) + 1;
      if (st.fails >= 2 && code !== 'aborted' && msg.indexOf('정답 보기') < 0) st.msg += ' ‘정답 보기’로 스스로 채점할 수도 있어요.';
      render();
    });
  }
  // 기록: 문장마다 마지막 결과를 화면에도 바로 반영 (학습 방식마다 따로)
  function record(s, v, said, score, how) {
    var Q = S.sess, mode = Q.mode, r = v === 'O' ? 'O' : (v === 'T' ? '△' : 'X');
    var prev = Q.res.filter(function (x) { return x.s === s; })[0];
    if (prev) { prev.v = v; prev.said = said; } else Q.res.push({ s: s, v: v, said: said });
    var m = M(s, mode);
    m.last = r; m.n = (m.n || 0) + 1; m.at = Math.round(Date.now() / 1000); if (v === 'O') m.ok = (m.ok || 0) + 1;
    var k = s.id + '|' + mode;
    if (Q.from === 'part' && S.part && S.part.todayKeys && S.part.todayKeys.indexOf(k) < 0) { S.part.todayKeys.push(k); S.part.today++; if (S.home) S.home.today = Math.max(S.home.today, S.part.today); }
    if (Q.day && S.day && S.day.n === Q.day) dayMark(s.id, mode);
    S.homeStale = true;
    var rec0 = { coach: S.coach, id: s.id, mode: mode, result: v, said: said, score: score, how: how };
    if (Q.day) rec0.day = Q.day;
    queueSave(rec0);
  }
  function next() {
    var Q = S.sess;
    if (Q.i + 1 >= Q.items.length) return finish();
    Q.i++; newItem(); stopAll(); render(); window.scrollTo(0, 0);
  }
  function finish() { stopAll(); go('done'); }

  // ---------- 결과 ----------
  function vDone() {
    if (S.sess && S.sess.from !== 'part') return vDone2();
    var Q = S.sess, H = S.home || { today: 0, goal: 20 };
    var c = { O: 0, T: 0, X: 0 }; Q.res.forEach(function (r) { c[r.v]++; });
    var miss = Q.res.filter(function (r) { return r.v !== 'O'; }), done = H.today >= H.goal;
    var h = '<div class="top"><button class="ib" id="bk" aria-label="뒤로">' + IC.back + '</button><h1>' + esc(Q.title) + ' 결과</h1></div>';
    h += '<div class="card"><div class="small muted">' + modeName(Q.mode) + '</div><div class="today"><div style="flex:1"><div class="small muted">오늘 연습한 문장</div><div class="num">' + H.today + ' <small>/ ' + H.goal + '</small></div></div>' + (done ? stamp() : '') + '</div>' +
      '<div class="sum"><div><b style="color:var(--good)">' + c.O + '</b><span class="small muted">정답</span></div><div><b style="color:var(--warn)">' + c.T + '</b><span class="small muted">거의</span></div><div><b style="color:var(--bad)">' + c.X + '</b><span class="small muted">다시</span></div></div>' +
      (done ? '<button class="btn sec" id="cert">인증 문구 복사</button>' : '<div class="small muted center">오늘 목표까지 ' + Math.max(0, H.goal - H.today) + '문장 남았어요.</div>') + '</div>';
    if (miss.length) {
      h += '<div class="card" style="padding:6px 16px"><div class="small muted" style="padding:10px 0 0">다시 볼 문장</div>' + miss.map(function (r, i) {
        return '<div class="wl"><div class="row" style="align-items:flex-start"><div style="flex:1;min-width:0"><div class="k">' + esc(r.s.en) + '</div><div class="e">' + esc(r.s.ko) + '</div></div><button class="chip" style="flex:none" data-pl="' + i + '">' + IC.play + '듣기</button></div></div>';
      }).join('') + '</div>';
      h += '<button class="btn" id="redo" style="margin-bottom:10px">틀린 문장 다시 연습 · ' + miss.length + '문장</button>';
    }
    h += '<button class="btn ' + (miss.length ? 'sec' : '') + '" id="more">계속 연습하기</button>';
    app.innerHTML = h;
    document.getElementById('bk').onclick = toPart;
    if (done) document.getElementById('cert').onclick = copyCert;
    each('[data-pl]', function (b) { b.onclick = function () { playSentence(miss[+b.getAttribute('data-pl')].s, 1, b); }; });
    var rd = document.getElementById('redo');
    if (rd) rd.onclick = function () { S.mode = Q.mode; start(miss.map(function (r) { return r.s; }), '다시 볼 문장'); };
    document.getElementById('more').onclick = toPart;
  }
  function toPart() {
    var Q = S.sess; S.sess = null;
    if (Q && Q.from === 'day' && S.day) { go('day'); refreshHome(); return; }
    if (Q && Q.from === 'review') { go('home'); refreshHome(); return; }
    if (S.part) go('part'); else go('home'); refreshHome();
  }
  // Day 연습·복습을 마쳤을 때
  function vDone2() {
    var Q = S.sess, D = Q.from === 'day' ? S.day : null, c = { O: 0, T: 0, X: 0 };
    Q.res.forEach(function (r) { c[r.v]++; });
    var miss = Q.res.filter(function (r) { return r.v !== 'O'; });
    var h = '<div class="top"><button class="ib" id="bk" aria-label="뒤로">' + IC.back + '</button><h1>' + esc(Q.title) + '</h1></div><div class="card">';
    if (D) {
      var n = D.sentences.length, l = dayCount(D, 'l'), k = dayCount(D, 'k');
      h += '<div class="trk-row">' + partPie(D, 48, !!D.done) + '<div style="flex:1;min-width:0"><div class="trk-big">Day ' + D.n + '</div><div class="small muted">Lesson ' + esc(D.les) + ' · ' + partText(D) + '</div></div>' +
        (D.done ? '<div style="position:relative;flex:none">' + owlStamp(D.n, 84, -8) + (D.late ? '<span class="latepill">늦은 도장</span>' : '') + '</div>' : '') + '</div>' +
        (D.done && lessonEnds(D, true) ? lessonBig(D.les, 132) : '') +
        stepRow('🎧 듣고 따라 말하기', l, n) + stepRow('📖 한글 보고 말하기', k, n, 1);
    }
    h += '<div class="sum"><div><b style="color:var(--good)">' + c.O + '</b><span class="small muted">○ 정답</span></div><div><b style="color:var(--warn)">' + c.T + '</b><span class="small muted">△ 거의</span></div><div><b style="color:var(--bad)">' + c.X + '</b><span class="small muted">✕ 다시</span></div></div>';
    if (miss.length) h += '<div class="small muted center">O를 못 받은 문장은 ⭐ 복습함에 모여요.</div>';
    h += '</div>';
    if (D && D.done) h += '<button class="btn sec" id="dcert" style="margin-bottom:10px">💬 카톡 인증 문구 복사</button>';
    var nextMode = D ? (Q.mode === 'l' && dayCount(D, 'k') < D.sentences.length ? 'k' : (Q.mode === 'k' && dayCount(D, 'l') < D.sentences.length ? 'l' : '')) : '';
    if (nextMode) h += '<button class="btn" id="nm" style="margin-bottom:10px">' + (nextMode === 'k' ? '② 📖 한글 보고 말하기 시작' : '① 🎧 듣고 따라 말하기 하기') + '</button>';
    if (miss.length) h += '<button class="btn sec" id="redo" style="margin-bottom:10px">틀린 문장 다시 연습 · ' + miss.length + '문장</button>';
    h += '<button class="btn ' + (nextMode || miss.length ? 'sec' : '') + '" id="more">' + (D ? 'Day 화면으로' : '홈으로') + '</button>';
    app.innerHTML = h;
    document.getElementById('bk').onclick = toPart;
    document.getElementById('more').onclick = toPart;
    var dc = document.getElementById('dcert'); if (dc) dc.onclick = function () { shareDayCert(dayX(D)); };
    var nm = document.getElementById('nm'); if (nm) nm.onclick = function () { S.sess = null; startDay(nextMode); };
    var rd = document.getElementById('redo');
    if (rd) rd.onclick = function () { start(miss.map(function (r) { return r.s; }), '다시 볼 문장', { mode: Q.mode, day: Q.day, ctx: Q.ctx, from: Q.from }); };
  }

  // ---------- 관리자 ----------
  function adminGate() {
    var has = S.boot && S.boot.hasPin, saved = ss('pin');
    if (has && saved) { S.pin = saved; return adminLoad(function () { go('admin'); }, function () { ss('pin', null); S.pin = ''; adminGate(); }); }
    var m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = '<div class="sheet"><h3 style="margin:0 0 6px">' + (has ? '관리자 비밀번호' : '관리자 비밀번호 만들기') + '</h3>' +
      '<p class="small muted" style="margin:0 0 10px">' + (has ? '비밀번호를 입력해 주세요.' : 'API 키와 문장을 지키기 위해 처음 한 번 비밀번호를 정해요. (4자 이상)') + '</p>' +
      '<input id="p1" type="password" placeholder="비밀번호" autocomplete="off">' + (has ? '' : '<input id="p2" type="password" placeholder="한 번 더" autocomplete="off" style="margin-top:8px">') +
      '<div class="err" id="pe"></div><div class="row" style="margin-top:6px"><button class="btn sec" id="pc">취소</button><button class="btn" id="po">확인</button></div></div>';
    document.body.appendChild(m);
    var p1 = m.querySelector('#p1'), pe = m.querySelector('#pe'); p1.focus();
    m.querySelector('#pc').onclick = function () { m.remove(); };
    function ok() {
      var v = p1.value;
      if (v.length < 4) { pe.textContent = '4자 이상으로 해 주세요.'; return; }
      function tryLogin(onFail) { S.pin = v; adminLoad(function () { ss('pin', v); m.remove(); go('admin'); }, onFail); }
      if (!has) {
        if (m.querySelector('#p2').value !== v) { pe.textContent = '두 번 입력한 비밀번호가 달라요.'; return; }
        call('adminSetPin', { pin: v }).then(function () { S.boot.hasPin = true; tryLogin(function (e) { pe.textContent = e.message; }); }).catch(function (e) {
          if (!/이미 비밀번호/.test(e.message)) { pe.textContent = e.message; return; }
          S.boot.hasPin = true;
          tryLogin(function () { m.remove(); S.pin = ''; adminGate(); var pe2 = document.getElementById('pe'); if (pe2) pe2.textContent = '이미 정해 둔 비밀번호가 있어요. 그 비밀번호를 넣어 주세요.'; });
        });
      } else tryLogin(function (e) { pe.textContent = e.message; });
    }
    m.querySelector('#po').onclick = ok;
    p1.onkeydown = function (e) { if (e.key === 'Enter' && has) ok(); };
  }
  var AD = null;
  function adminLoad(ok, fail) {
    call('adminState', { pin: S.pin }).then(function (d) { AD = d; if (ok) ok(); else if (S.screen === 'admin') render(); }).catch(function (e) { if (fail) fail(e); else toast(e.message); });
  }
  // [이름, 성별, 짧은 이름, 느낌] — 구글 Chirp 3 HD (자연스러운 목소리)
  var VOICES = [
    ['en-US-Chirp3-HD-Charon', '남성', 'Charon', '차분한 중저음 · 추천'],
    ['en-US-Chirp3-HD-Orus', '남성', 'Orus', '단단하고 묵직함'],
    ['en-US-Chirp3-HD-Algenib', '남성', 'Algenib', '허스키한 저음'],
    ['en-US-Chirp3-HD-Umbriel', '남성', 'Umbriel', '편안함'],
    ['en-US-Chirp3-HD-Puck', '남성', 'Puck', '경쾌함'],
    ['en-US-Chirp3-HD-Kore', '여성', 'Kore', '또렷하고 단단함'],
    ['en-US-Chirp3-HD-Aoede', '여성', 'Aoede', '산뜻함'],
    ['en-US-Chirp3-HD-Leda', '여성', 'Leda', '젊은 톤']
  ];
  function money(usd, krw) { return '$' + usd.toFixed(2) + ' (약 ' + Math.round(usd * krw).toLocaleString('ko-KR') + '원)'; }
  // 하루마다 비용: 이번 달 무료 분량을 넘긴 만큼만 계산해요
  function costCalc(days, set) {
    var free = (Number(set.freeMin) || 0) * 60, ps = (Number(set.sttPrice) || 0) / 60, tf = Number(set.ttsFree) || 0, tp = (Number(set.ttsPrice) || 0) / 1e6;
    var cum = 0, tcum = 0, sum = { sp: 0, spn: 0, st: 0, stn: 0, tc: 0, trc: 0, cost: 0 };
    var list = days.slice().sort(function (a, b) { return a.d < b.d ? -1 : 1; }).map(function (x) {
      var b = cum, tb = tcum; cum += x.sp + x.st; tcum += x.tc;
      var c = (Math.max(0, cum - free) - Math.max(0, b - free)) * ps + (Math.max(0, tcum - tf) - Math.max(0, tb - tf)) * tp;
      for (var k in sum) if (k !== 'cost') sum[k] += x[k];
      sum.cost += c;
      return { d: x.d, sp: x.sp, spn: x.spn, st: x.st, stn: x.stn, tc: x.tc, cost: c };
    });
    return { days: list.reverse(), sum: sum, freeSec: free, tf: tf };
  }
  function vAdmin() {
    if (!AD) return adminLoad(render);
    if (S.adStale) { S.adStale = false; adminLoad(); }
    var h = '<div class="top">' + logo(36) + '<h1>관리자</h1><button class="ib" id="out" aria-label="나가기">' + IC.out + '</button></div>';
    h += '<div class="tabs">' + [['sen', '문장'], ['track', '트래커'], ['tts', '음성·설정'], ['use', '사용량'], ['coach', '코치']].map(function (t) { return '<button data-t="' + t[0] + '" class="' + (S.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>';
    var st = AD.settings || {};
    if (S.tab === 'sen') {
      h += '<div class="card"><b>mp3로 Lesson 만들기</b><div class="small muted" style="margin:4px 0 10px">교재 mp3를 올리면 문장별로 자르고, 영어를 받아쓰고, 한글 뜻 초안을 채워요. 원어민 음성은 mp3 소리를 그대로 써요. PC에서 하는 걸 추천해요.</div>' +
        (AD.hasKey ? '' : '<div class="note" style="margin:0 0 10px">받아쓰기에 구글 음성 인식을 써요. 먼저 ‘음성·설정’ 탭에서 API 키를 등록해 주세요.</div>') +
        '<label for="mf" class="btn">mp3 파일 고르기 (여러 개 가능)</label><input id="mf" type="file" multiple accept=".mp3,audio/mpeg,audio/mp3" class="hidefile">' +
        '<div class="small muted" style="margin-top:8px">여러 개를 고르면 Lesson 번호 순서로 차례차례 만들어요. 만들 개수도 정할 수 있어요.</div></div>';
      h += '<div class="card"><b>엑셀로 올리기</b><div class="small muted" style="margin:4px 0 10px">고친 문장 파일(.xlsx·.csv)을 다시 올려요. 파일에 들어 있는 Lesson은 통째로 새 내용으로 바뀌고, 다른 Lesson은 그대로예요. ID가 같은 문장은 mp3 음성을 그대로 써요.</div>' +
        '<label for="ff" class="btn sec">엑셀 파일 고르기</label><input id="ff" type="file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" class="hidefile">' +
        '<div class="small muted" style="margin-top:10px">열 이름: ID · Lesson · 묶음 · 한글 · 영어 · 다른정답 · 공개<br>다른정답이 여러 개면 / 로 나눠 주세요. 공개에 N을 쓰면 코치에게 안 보여요.</div></div>';
      if (!AD.parts.length) h += '<div class="card empty">아직 만든 Lesson이 없어요.</div>';
      AD.parts.forEach(function (p) {
        var need = p.count - p.voiced - p.noText;
        h += '<div class="card"><b>' + esc(partName(p.key)) + '</b><div class="small muted">' + p.count + '문장' + (p.groups.length ? ' · ' + p.groups.length + '묶음' : '') + (p.hidden ? ' · 숨김 ' + p.hidden : '') +
          ' · 음성: mp3 ' + p.mp3 + (p.tts ? ' · AI ' + p.tts : '') + (need > 0 ? ' · 없음 ' + need : '') + '</div>' +
          (p.noText ? '<div class="small" style="color:var(--bad);margin-top:4px">영어가 비어 있는 문장 ' + p.noText + '개 — ‘문장 보기·고치기’에서 채워 주세요.</div>' : '') +
          '<div class="row" style="margin-top:12px;flex-wrap:wrap;justify-content:flex-start;gap:8px">' +
          '<button class="btn sm" style="flex:none" data-ed="' + esc(p.key) + '">문장 보기·고치기</button>' +
          '<button class="btn sm sec" style="flex:none" data-xl="' + esc(p.key) + '">엑셀 내려받기</button>' +
          (need > 0 ? '<button class="btn sm sec" style="flex:none" data-gen="' + esc(p.key) + '"' + (AD.hasKey ? '' : ' disabled') + '>AI 음성 만들기 · ' + need + '</button>' : '') +
          '<button class="btn sm sec" style="flex:none" data-del="' + esc(p.key) + '">삭제</button></div></div>';
      });
    } else if (S.tab === 'tts') {
      h += '<div class="card"><b>구글 클라우드 API 키</b><div class="small muted" style="margin:4px 0 10px">' + (AD.hasKey ? '등록됨 (끝자리 ' + esc(AD.keyHint) + ')' : '아직 없어요') + '</div>' +
        '<input id="key" type="password" placeholder="API 키 붙여넣기" autocomplete="off"><button class="btn sm" id="saveKey" style="margin-top:8px">키 저장</button>' +
        (AD.keyCheck && AD.keyCheck !== 'ok' ? '<div class="note">' + esc(AD.keyCheck) + '</div>' : '') +
        '<p class="small muted" style="margin:10px 0 0">키는 서버에만 저장되고 화면에 다시 보이지 않아요. 구글 클라우드에서 ‘Cloud Speech-to-Text API’와 ‘Cloud Text-to-Speech API’가 켜져 있어야 해요.</p></div>';
      h += '<div class="card"><b>AI 원어민 목소리</b><div class="small muted" style="margin:4px 0 6px">mp3 음성이 없는 문장(엑셀로 새로 넣은 문장)에만 써요. <b>듣기</b>로 먼저 들어 보세요.</div>' +
        VOICES.map(function (v) {
          return '<div class="vrow"><button class="radio' + (st.voice === v[0] ? ' on' : '') + '" data-vs="' + v[0] + '" aria-label="' + esc(v[2]) + ' 고르기"></button><div class="vtx"><b>' + v[1] + ' · ' + esc(v[2]) + '</b><span class="small muted">' + esc(v[3]) + '</span></div>' +
            '<button class="chip" data-pv="' + v[0] + '"' + (AD.hasKey ? '' : ' disabled') + '>' + IC.play + '듣기</button></div>';
        }).join('') +
        '<label class="f">읽는 속도</label><select id="rt">' + [0.85, 0.9, 0.95, 1, 1.05].map(function (r) { return '<option value="' + r + '"' + (+st.rate === r ? ' selected' : '') + '>' + (r === 1 ? '보통 (1.0)' : r) + '</option>'; }).join('') + '</select>' +
        '<label class="f">하루 목표 문장 수</label><input id="goal" type="number" inputmode="numeric" min="1" max="300" value="' + (st.goal || 20) + '">' +
        '<button class="btn" id="saveSet" style="margin-top:14px">설정 저장</button></div>';
      var su = AD.stt || { usedSec: 0, limitSec: 3600, count: 0, reason: '' };
      h += '<div class="card"><b>연습 채점 (음성 인식)</b><div class="small muted" style="margin:4px 0 10px">코치가 말하면 구글 음성 인식으로 글자로 바꿔 채점해요. 한 달 한도를 넘으면 그달에는 자동으로 꺼지고 스스로 채점으로 바뀌어요. 다음 달 1일에 다시 켜져요.</div>' +
        '<label class="swrow"><input type="checkbox" id="sttOn"' + (st.sttOn === false ? '' : ' checked') + '><span>음성 인식 켜기</span></label>' +
        '<label class="f">연습 채점 한 달 한도 (분)</label><input id="sttLim" type="number" inputmode="numeric" min="1" value="' + (st.sttLimit || 60) + '">' +
        '<div class="small" style="margin-top:12px"><b>이번 달 연습 채점</b> ' + mmss(su.usedSec) + ' / ' + Math.round(su.limitSec / 60) + '분 · ' + su.count + '번</div>' +
        '<div class="prog"><i style="width:' + Math.min(100, Math.round(su.usedSec / Math.max(1, su.limitSec) * 100)) + '%' + (su.usedSec >= su.limitSec ? ';background:var(--bad)' : '') + '"></i></div>' +
        '<div class="small ' + (su.reason ? '' : 'muted') + '" style="color:' + (su.reason ? 'var(--bad)' : '') + '">' + (su.reason === 'limit' ? '한도에 닿아서 지금은 꺼져 있어요. 다음 달 1일에 다시 켜져요.' : su.reason === 'admin' ? '지금 꺼져 있어요.' : su.reason === 'nokey' ? 'API 키를 먼저 등록해 주세요.' : '지금 켜져 있어요.') + '</div>' +
        '<button class="btn" id="saveStt" style="margin-top:12px">음성 인식 설정 저장</button>' +
        '<p class="small muted" style="margin:10px 0 0">이 한도는 연습 채점에만 적용돼요. mp3 받아쓰기는 한도와 상관없이 쓸 수 있고, 비용은 ‘사용량’ 탭에서 날마다 확인할 수 있어요.</p></div>';
    } else if (S.tab === 'use') {
      if (!S.use) { h += '<div class="card empty">사용량을 불러오는 중…</div>'; loadUse(); }
      else {
        var U = S.use, set = U.settings, cc = costCalc(U.days, set), sm = cc.sum, used = sm.sp + sm.st;
        h += '<div class="card"><div class="row" style="align-items:center"><b style="flex:1">' + esc(U.ym.replace('-', '년 ')) + '월 사용량</b><select id="ym" style="width:auto;flex:none;padding:8px 10px">' + U.months.map(function (m) { return '<option' + (m === U.ym ? ' selected' : '') + '>' + m + '</option>'; }).join('') + '</select></div>' +
          '<div class="small" style="margin-top:12px"><b>음성 인식</b> ' + mmss(used) + ' / 무료 ' + set.freeMin + '분</div>' +
          '<div class="prog"><i style="width:' + Math.min(100, Math.round(used / Math.max(1, cc.freeSec) * 100)) + '%' + (used > cc.freeSec ? ';background:var(--bad)' : '') + '"></i></div>' +
          '<div class="small muted">연습 채점 ' + mmss(sm.sp) + ' (' + sm.spn + '번) · 받아쓰기 ' + mmss(sm.st) + ' (' + sm.stn + '문장)</div>' +
          '<div class="small" style="margin-top:10px"><b>AI 음성</b> ' + sm.tc.toLocaleString('ko-KR') + '자 / 무료 ' + Number(set.ttsFree).toLocaleString('ko-KR') + '자</div>' +
          '<div class="costbig">예상 비용 <b>' + money(sm.cost, Number(set.krw) || 1400) + '</b></div></div>';
        h += '<div class="card" style="padding:10px 12px"><div class="small muted" style="padding:4px 4px 8px">날마다 쓴 양 (새벽에 바뀌는 날짜가 아니라 실제 날짜 기준)</div>' +
          (cc.days.length ? '<table class="ut"><thead><tr><th>날짜</th><th>연습 채점</th><th>받아쓰기</th><th>AI 음성</th><th>비용</th></tr></thead><tbody>' + cc.days.map(function (x) {
            var p = x.d.split('-');
            return '<tr><td>' + (+p[1]) + '/' + (+p[2]) + '</td><td>' + mmss(x.sp) + '<br><span class="muted">' + x.spn + '번</span></td><td>' + mmss(x.st) + '<br><span class="muted">' + x.stn + '문장</span></td><td>' + x.tc.toLocaleString('ko-KR') + '자</td><td><b>$' + x.cost.toFixed(2) + '</b></td></tr>';
          }).join('') + '</tbody></table>' : '<div class="empty">이달에는 아직 쓴 기록이 없어요.</div>') + '</div>';
        h += '<div class="card"><b>요금 계산 기준</b><div class="small muted" style="margin:4px 0 4px">구글 요금표 기본값이에요. 실제 청구 금액은 Google Cloud 결제 화면에서 확인해 주세요.</div>' +
          '<label class="f">음성 인식 무료 (분/월)</label><input id="cfree" type="number" min="0" value="' + set.freeMin + '">' +
          '<label class="f">음성 인식 무료를 넘긴 뒤 1분 가격 ($)</label><input id="cprice" type="number" step="0.001" min="0" value="' + set.sttPrice + '">' +
          '<label class="f">AI 음성 무료 (글자/월)</label><input id="tfree" type="number" min="0" value="' + set.ttsFree + '">' +
          '<label class="f">AI 음성 무료를 넘긴 뒤 100만 자 가격 ($)</label><input id="tprice" type="number" step="0.1" min="0" value="' + set.ttsPrice + '">' +
          '<label class="f">환율 (1달러 = 원)</label><input id="krw" type="number" min="1" value="' + set.krw + '">' +
          '<button class="btn" id="saveCost" style="margin-top:14px">기준 저장</button>' +
          '<p class="small muted" style="margin:10px 0 0">구글 무료 분량은 결제 계정 전체 기준이에요. 소리블록 마스터도 같은 결제 계정을 쓰면 무료 60분을 두 앱이 나눠 쓰니, 그만큼 ‘무료’ 값을 줄여 두면 비용이 더 정확해요.</p></div>';
      }
    } else if (S.tab === 'track') {
      if (!S.trk) { h += '<div class="card empty">트래커를 불러오는 중…</div>'; loadTrk(); }
      else h += trackAdminHtml(S.trk);
    } else {
      var cj = AD.coachJoin || {};
      h += '<div class="card"><b>코치 추가</b><div class="row" style="margin-top:10px"><input id="cn" placeholder="이름"><button class="btn sm" id="addC" style="flex:none">추가</button></div>' +
        '<div class="small muted" style="margin-top:8px">참여일은 추가한 날로 정해져요. 트래커에서 참여일 전 Day는 ‘참여 전’으로 보여요.</div></div>';
      h += '<div class="card" style="padding:6px 16px">' + (AD.coaches.length ? AD.coaches.map(function (c) {
        return '<div class="sl"><span class="tx">' + esc(c) + '</span><label class="small muted" style="flex:none;display:flex;align-items:center;gap:6px">참여일<input type="date" data-jd="' + esc(c) + '" value="' + esc(cj[c] || '') + '" style="width:150px;padding:8px 10px;font-size:14px"></label>' +
          '<button class="btn sm sec" style="flex:none" data-rc="' + esc(c) + '">삭제</button></div>';
      }).join('') : '<div class="empty">등록된 코치가 없어요.</div>') + '</div>';
    }
    app.innerHTML = h;
    document.getElementById('out').onclick = function () { S.pin = ''; ss('pin', null); AD = null; S.use = null; go('entry'); };
    each('[data-t]', function (b) { b.onclick = function () { S.tab = b.getAttribute('data-t'); if (S.tab === 'use') S.use = null; if (S.tab === 'track') S.trk = null; render(); }; });
    function done(p, msg) { return p.then(function (d) { if (d && d.parts) AD = d; if (msg) toast(msg); render(); }).catch(function (e) { toast(e.message, 4000); }); }
    if (S.tab === 'sen') {
      document.getElementById('mf').onchange = function (e) { var fs = Array.prototype.slice.call(e.target.files || []); e.target.value = ''; if (fs.length > 1) openBulk(fs); else if (fs[0]) openMp3(fs[0]); };
      document.getElementById('ff').onchange = function (e) { var f = e.target.files[0]; e.target.value = ''; if (f) importFile(f); };
      each('[data-ed]', function (b) { b.onclick = function () { openEdit(b.getAttribute('data-ed')); }; });
      each('[data-xl]', function (b) { b.onclick = function () { var k = b.getAttribute('data-xl'); call('adminSentences', { pin: S.pin, key: k }).then(function (d) { exportXlsx(k, d.sentences); }).catch(function (e) { toast(e.message, 4000); }); }; });
      each('[data-del]', function (b) { b.onclick = function () { var k = b.getAttribute('data-del'); confirmBox(partName(k) + ' 문장을 모두 삭제할까요? mp3에서 자른 음성도 같이 지워져요. (연습 기록은 남아요)', '삭제', function () { done(call('adminDeletePart', { pin: S.pin, key: k }), '삭제했어요'); }); }; });
      each('[data-gen]', function (b) { b.onclick = function () { generate(b.getAttribute('data-gen')); }; });
    } else if (S.tab === 'tts') {
      document.getElementById('saveKey').onclick = function () { var k = document.getElementById('key').value.trim(); if (k) done(call('adminSetKey', { pin: S.pin, key: k }).then(function (d) { if (d.keyCheck && d.keyCheck !== 'ok') toast('키는 저장했지만 확인이 필요해요.', 4000); return d; }), '키를 저장했어요'); };
      each('[data-vs]', function (b) { b.onclick = function () { each('[data-vs]', function (x) { x.classList.remove('on'); }); b.classList.add('on'); }; });
      document.getElementById('saveSet').onclick = function () {
        var on = app.querySelector('[data-vs].on'), voice = on ? on.getAttribute('data-vs') : st.voice, rate = +document.getElementById('rt').value;
        var changed = voice !== st.voice || rate !== +st.rate;
        done(call('adminSettings', { pin: S.pin, voice: voice, rate: rate, goal: +document.getElementById('goal').value }), changed ? '저장했어요. 이미 만든 AI 음성은 그대로예요.' : '설정을 저장했어요');
      };
      document.getElementById('saveStt').onclick = function () {
        done(call('adminSettings', { pin: S.pin, sttOn: document.getElementById('sttOn').checked, sttLimit: +document.getElementById('sttLim').value }), '음성 인식 설정을 저장했어요');
      };
      var pv = {};
      each('[data-pv]', function (b) {
        var label = b.innerHTML;
        b.onclick = function () {
          var name = b.getAttribute('data-pv'), rate = +document.getElementById('rt').value, k = name + '|' + rate, a = audioEl();
          function play(u) { a.src = u; a.setAttribute('data-src', u); a.play().catch(function () { toast('소리를 재생하지 못했어요.'); }); }
          if (pv[k]) return play(pv[k]);
          b.disabled = true; b.textContent = '만드는 중…';
          call('adminTestVoice', { pin: S.pin, voice: name, rate: rate }).then(function (d) {
            b.disabled = false; b.innerHTML = label; pv[k] = URL.createObjectURL(new Blob([b64ToBytes(d.b64)], { type: 'audio/mpeg' })); play(pv[k]);
          }).catch(function (e) { b.disabled = false; b.innerHTML = label; toast(e.message, 5000); });
        };
      });
    } else if (S.tab === 'use') {
      var ym = document.getElementById('ym');
      if (ym) ym.onchange = function () { loadUse(ym.value); };
      var sc = document.getElementById('saveCost');
      if (sc) sc.onclick = function () {
        call('adminSettings', { pin: S.pin, freeMin: document.getElementById('cfree').value, sttPrice: document.getElementById('cprice').value, ttsFree: document.getElementById('tfree').value, ttsPrice: document.getElementById('tprice').value, krw: document.getElementById('krw').value })
          .then(function (d) { AD = d; S.use.settings = d.settings; toast('계산 기준을 저장했어요'); render(); }).catch(function (e) { toast(e.message, 4000); });
      };
    } else if (S.tab === 'track') {
      if (S.trk) bindTrackAdmin();
    } else {
      document.getElementById('addC').onclick = function () { var v = document.getElementById('cn').value.trim(); if (v) done(call('adminCoach', { pin: S.pin, add: v }), '추가했어요'); };
      each('[data-jd]', function (inp) { inp.onchange = function () { if (inp.value) done(call('adminCoach', { pin: S.pin, join: { name: inp.getAttribute('data-jd'), date: inp.value } }), '참여일을 바꿨어요'); }; });
      document.getElementById('cn').onkeydown = function (e) { if (e.key === 'Enter') document.getElementById('addC').click(); };
      each('[data-rc]', function (b) { b.onclick = function () { confirmBox(b.getAttribute('data-rc') + ' 코치를 삭제할까요? (연습 기록은 남아요)', '삭제', function () { done(call('adminCoach', { pin: S.pin, remove: b.getAttribute('data-rc') })); }); }; });
    }
  }
  // ---------- 관리자: 트래커 ----------
  function loadTrk() {
    call('adminTrackState', { pin: S.pin }).then(function (d) { S.trk = d; if (S.screen === 'admin' && S.tab === 'track') render(); }).catch(function (e) { toast(e.message, 4000); });
  }
  function trkCell(code, n) {
    var p = String(code || '').split(':');
    if (p[0] === 'done') return owlStamp(n, 26, -6);
    if (p[0] === 'late') return '<span class="tc late">' + owlStamp(n, 26, 6) + '</span>';
    if (p[0] === 'miss') return '<span class="tc miss">놓침</span>';
    if (p[0] === 'before') return '<span class="muted">참여 전</span>';
    if (p[0] === 'empty') return '<span class="muted">·</span>';
    if (p[0] === 'today' || p[0] === 'open') return '<span class="tc ' + p[0] + '">' + (p[0] === 'open' ? '보충 ' : '') + p[1] + '·' + p[2] + '/' + p[3] + '</span>';
    return '';
  }
  function trackAdminHtml(K) {
    var s = K.settings || {}, rest = s.tRest || [], h = '', tdays = (s.tDays || []).map(Number);
    var stat = !K.on ? '시작일을 정하면 트래커가 시작돼요.' : K.today < s.tStart ? 'Day 1은 ' + md(K.next || s.tStart) + '에 시작해요.' :
      K.todayN ? '오늘 ' + md(K.today) + ' · <b>Day ' + K.todayN + '</b>' + (K.days[K.todayN - 1] && K.days[K.todayN - 1].les ? ' · Lesson ' + esc(K.days[K.todayN - 1].les) + ' ' + partText(K.days[K.todayN - 1]) : ' · 남은 Lesson이 없어요 (Lesson을 더 올려 주세요)') :
        (s.tPause ? '진도를 멈춰 두었어요.' : '오늘은 쉬는 날이에요.') + (K.next ? ' 다음 Day는 ' + md(K.next) : '');
    h += '<div class="card"><b>🦉 매일 스피킹 트래커</b><div class="small" style="margin-top:6px">' + stat + '</div>' +
      (K.on && K.plan && K.plan.length ? '<div class="small muted" style="margin-top:6px">정해진 Lesson 순서: ' + K.plan.map(esc).join(' → ') + ' …</div>' : '') + '</div>';
    h += '<div class="card"><b>기본 설정</b>' +
      '<label class="f">시작일 (Day 1)</label><input id="tS" type="date" value="' + esc(s.tStart || '') + '">' +
      '<label class="f">학습 요일</label><div class="dows">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) { return '<button class="chip' + (tdays.indexOf(d) >= 0 ? ' on' : '') + '" data-dw="' + d + '">' + DOWK[d] + '</button>'; }).join('') + '</div>' +
      '<label class="f">하루 분량 (Lesson 나누기)</label><select id="tP"><option value="4"' + (Number(s.tParts) !== 2 ? ' selected' : '') + '>Lesson을 4조각으로 · 하루 약 25문장</option><option value="2"' + (Number(s.tParts) === 2 ? ' selected' : '') + '>Lesson을 2조각으로 · 하루 약 50문장</option></select>' +
      '<div class="small muted" style="margin-top:6px">조각 순서는 무작위예요. 바꾸면 다음에 새로 정해지는 Day부터 적용돼요.</div>' +
      '<label class="f">도장 받는 조건</label><label class="swrow"><input type="checkbox" id="tNk"' + (s.tNeedK ? ' checked' : '') + '><span>② 한글 보고 말하기까지 다 해야 도장</span></label>' +
      '<div class="small muted">끄면 ① 듣고 따라 말하기만 다 해도 도장을 받아요.</div>' +
      '<label class="f">먼저 할 Lesson (번호를 쉼표로)</label><textarea id="tPr" rows="3" placeholder="예: 1, 4, 21, 25">' + esc((s.tPri || []).join(', ')) + '</textarea>' +
      '<div class="small muted" style="margin-top:6px">새 Lesson은 이 목록에서 먼저 무작위로 골라요. 다 끝나면 나머지 Lesson에서 골라요.' +
      (K.pri ? ' 지금 ' + K.pri.total + '개 중 ' + K.pri.started + '개 시작' + (K.pri.missing.length ? ' · <b style="color:var(--warn)">아직 안 올라온 Lesson: ' + esc(K.pri.missing.join(', ')) + '</b>' : ' · 모두 올라와 있어요') : '') + '</div>' +
      '<label class="f">밀린 Day 보충 기한 (일)</label><input id="tL" type="number" inputmode="numeric" min="0" max="60" value="' + esc(s.tLate) + '">' +
      '<label class="f">단톡방 링크 (인증 문구를 복사한 뒤 바로 열려요 · 비워 둬도 돼요)</label><input id="tK" placeholder="https://open.kakao.com/..." value="' + esc(s.tKakao || '') + '">' +
      '<label class="f">채점 방식</label>' +
      '<label class="swrow"><input type="checkbox" id="gL"' + (s.sttL ? ' checked' : '') + '><span>듣고 따라 말하기도 자동 채점 <span class="small muted">(끄면 내 소리를 비교하고 스스로 채점 · 음성 인식 비용 없음)</span></span></label>' +
      '<label class="swrow"><input type="checkbox" id="gK"' + (s.sttK !== false ? ' checked' : '') + '><span>한글 보고 말하기 자동 채점</span></label>' +
      '<button class="btn" id="tSave" style="margin-top:14px">설정 저장</button>' +
      '<p class="small muted" style="margin:10px 0 0">시작일·요일·쉬는 날을 바꿔도 Day별 기록(도장)은 그대로예요. 날짜만 다시 계산돼요.</p></div>';
    h += '<div class="card"><b>쉬는 날 · 진도 멈추기</b><div class="small muted" style="margin:4px 0 10px">공휴일·연휴·방학을 넣으면 그날은 진도가 안 나가고 연속 기록도 안 끊겨요.</div>' +
      '<div class="row"><input id="rF" type="date" aria-label="쉬는 날 시작"><span class="small muted" style="flex:none">~</span><input id="rT" type="date" aria-label="쉬는 날 끝 (하루면 비워 두세요)"></div>' +
      '<button class="btn sm sec" id="rAdd" style="margin-top:8px">쉬는 날 추가</button>' +
      (rest.length ? '<div class="rlist">' + rest.map(function (d) { return '<span class="chip">' + md(d) + ' ' + d.slice(0, 4) + '<button data-rd="' + d + '" aria-label="' + d + ' 지우기">×</button></span>'; }).join('') + '</div>' : '<div class="small muted" style="margin-top:10px">아직 없어요.</div>') +
      '<div style="margin-top:14px">' + (s.tPause ? '<div class="note" style="margin:0 0 8px">' + md(s.tPause) + '부터 진도를 멈춰 두었어요. 다시 시작하면 멈춰 있던 날은 쉬는 날로 남아요.</div><button class="btn" id="pRes">진도 다시 시작</button>' :
        '<button class="btn sec" id="pSet"' + (K.on ? '' : ' disabled') + '>내일부터 진도 멈추기</button>') + '</div></div>';
    if (K.on && K.coaches.length && K.days.length) {
      h += '<div class="card" style="padding:12px"><b style="display:block;padding:4px 4px 8px">📊 코치별 진도</b><div class="tw"><table class="ut"><thead><tr><th>코치</th><th>참여일</th><th>도장</th><th>늦은</th><th>놓침</th><th>연속</th><th>달성률</th></tr></thead><tbody>' +
        K.coaches.map(function (c) { var t = c.stats; return '<tr><td><b>' + esc(c.name) + '</b></td><td>' + (c.join ? md(c.join) : '-') + '</td><td>' + t.stamps + '</td><td>' + t.late + '</td><td>' + t.miss + '</td><td>' + t.streak + '</td><td><b>' + t.rate + '%</b></td></tr>'; }).join('') + '</tbody></table></div></div>';
      var byDate = {}; K.days.forEach(function (x) { byDate[x.date] = x; });
      if (K.week.length) {
        h += '<div class="card" style="padding:12px"><b style="display:block;padding:4px 4px 8px">🦉 이번 주 부엉이 도장</b><div class="tw"><table class="ut wk"><thead><tr><th>코치</th>' + K.week.map(function (d) { return '<th>' + DOWK[ymdD(d).getUTCDay()] + '<br><span class="muted">' + md(d).replace(/\(.\)/, '') + '</span></th>'; }).join('') + '<th>합계</th></tr></thead><tbody>' +
          K.coaches.map(function (c) {
            var sum = 0;
            return '<tr><td><b>' + esc(c.name) + '</b></td>' + K.week.map(function (d) { var x = byDate[d]; if (!x) return '<td class="muted">·</td>'; var code = c.st[x.n - 1]; if (/^(done|late)/.test(code)) sum++; return '<td>' + trkCell(code, x.n) + '</td>'; }).join('') + '<td><b>' + sum + '</b></td></tr>';
          }).join('') + '</tbody></table></div></div>';
      }
      var recent = K.days.slice(-20).reverse();
      h += '<div class="card" style="padding:12px"><b style="display:block;padding:4px 4px 8px">🗓 날짜별 현황 <span class="small muted">(최근 20일)</span></b><div class="tw"><table class="ut wk"><thead><tr><th>Day</th>' + K.coaches.map(function (c) { return '<th>' + esc(c.name) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        recent.map(function (x) {
          return '<tr><td style="white-space:nowrap"><b>Day ' + x.n + '</b><br><span class="muted">' + md(x.date) + (x.les ? ' · L' + esc(x.les) + ' ' + ((x.part || 0) + 1) + '/' + (x.parts || 2) : '') + '</span></td>' + K.coaches.map(function (c) { return '<td>' + trkCell(c.st[x.n - 1], x.n) + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table></div><div class="small muted" style="margin-top:8px">숫자는 ‘따라 말하기·한글 보고 / 문장 수’예요.</div></div>';
    }
    h += '<div class="card"><b>트래커 처음부터 다시</b><div class="small muted" style="margin:4px 0 10px">Day 기록(도장)과 Lesson 순서를 지워요. 문장별 연습 기록과 복습함은 그대로예요. 미리 시험해 본 뒤 정식으로 시작할 때 써요.</div><button class="btn sm bad" id="tReset">처음부터 다시</button></div>';
    return h;
  }
  function bindTrackAdmin() {
    function save(data, msg) {
      data.pin = S.pin;
      return call('adminTrack', data).then(function (d) { S.trk = d; S.adStale = true; toast(msg); render(); }).catch(function (e) { toast(e.message, 4000); });
    }
    each('[data-dw]', function (b) { b.onclick = function () { b.classList.toggle('on'); }; });
    document.getElementById('tSave').onclick = function () {
      var days = []; each('[data-dw].on', function (b) { days.push(+b.getAttribute('data-dw')); });
      if (!days.length) return toast('학습 요일을 하루 이상 골라 주세요.');
      save({ tStart: document.getElementById('tS').value, tDays: days, tParts: document.getElementById('tP').value, tPri: document.getElementById('tPr').value, tNeedK: document.getElementById('tNk').checked, tLate: document.getElementById('tL').value, tKakao: document.getElementById('tK').value.trim(), sttL: document.getElementById('gL').checked, sttK: document.getElementById('gK').checked }, '트래커 설정을 저장했어요');
    };
    document.getElementById('rAdd').onclick = function () {
      var f = document.getElementById('rF').value, t = document.getElementById('rT').value;
      if (!f) return toast('쉬는 날을 골라 주세요.');
      save({ restAdd: { from: f, to: t || f } }, '쉬는 날을 넣었어요');
    };
    each('[data-rd]', function (b) { b.onclick = function () { save({ restDel: b.getAttribute('data-rd') }, '쉬는 날을 지웠어요'); }; });
    var ps = document.getElementById('pSet'); if (ps) ps.onclick = function () { confirmBox('내일부터 진도를 멈출까요?\n멈춘 동안에는 새 Day가 열리지 않고, 다시 시작하면 이어서 진행돼요.', '멈추기', function () { save({ pause: true }, '내일부터 진도를 멈춰요'); }, { safe: true }); };
    var pr = document.getElementById('pRes'); if (pr) pr.onclick = function () { save({ pause: false }, '진도를 다시 시작했어요'); };
    document.getElementById('tReset').onclick = function () {
      confirmBox('트래커를 처음부터 다시 시작할까요?\n모든 코치의 Day 기록(도장)과 Lesson 순서가 지워져요. 되돌릴 수 없어요.\n(문장별 연습 기록과 복습함은 그대로예요)', '처음부터 다시', function () { save({ reset: true }, '트래커를 처음부터 다시 시작해요'); });
    };
  }
  function loadUse(ym) {
    call('adminUsage', { pin: S.pin, ym: ym || '' }).then(function (d) { S.use = d; if (S.screen === 'admin' && S.tab === 'use') render(); }).catch(function (e) { toast(e.message, 4000); });
  }
  function confirmBox(msg, okLabel, fn, opts) {
    var m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = '<div class="sheet"><p style="margin:0 0 14px;font-weight:600;white-space:pre-line">' + esc(msg) + '</p>' + (opts && opts.alt ? '<button class="btn sec" id="c2" style="margin-bottom:8px">' + esc(opts.alt) + '</button>' : '') + '<div class="row"><button class="btn sec" id="c0">취소</button><button class="btn ' + (opts && opts.safe ? '' : 'bad') + '" id="c1">' + esc(okLabel) + '</button></div></div>';
    document.body.appendChild(m);
    m.querySelector('#c0').onclick = function () { m.remove(); };
    m.querySelector('#c1').onclick = function () { m.remove(); fn(); };
    var c2 = m.querySelector('#c2'); if (c2) c2.onclick = function () { m.remove(); opts.altFn(); };
  }
  function generate(key) {
    var m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = '<div class="sheet"><b>AI 음성 만드는 중</b><div class="prog"><i id="pg" style="width:0"></i></div><div class="small muted" id="pt">준비 중… (문장이 많으면 몇 분 걸려요. 화면을 켜 두세요)</div><div class="err" id="pe"></div><button class="btn sec" id="pclose" style="margin-top:10px;display:none">닫기</button></div>';
    document.body.appendChild(m);
    var pg = m.querySelector('#pg'), pt = m.querySelector('#pt'), pe = m.querySelector('#pe'), errs = [];
    function step() {
      call('adminGenerate', { pin: S.pin, key: key }).then(function (d) {
        var dn = d.total - d.remaining;
        pg.style.width = Math.round(dn / Math.max(1, d.total) * 100) + '%';
        pt.textContent = dn + ' / ' + d.total + ' 문장';
        (d.errors || []).forEach(function (e) { errs.push(e); });
        if (d.remaining > 0 && !d.stop && d.done > 0) step();
        else {
          pt.textContent = d.remaining ? '일부 음성을 만들지 못했어요. 다시 누르면 남은 것만 이어서 만들어요.' : '다 만들었어요!';
          if (errs.length) pe.textContent = errs.slice(0, 3).join(' / ');
          m.querySelector('#pclose').style.display = ''; adminLoad();
        }
      }).catch(function (e) { pe.textContent = e.message + ' — 다시 누르면 남은 것만 이어서 만들어요.'; m.querySelector('#pclose').style.display = ''; });
    }
    m.querySelector('#pclose').onclick = function () { m.remove(); render(); };
    step();
  }

  // ---------- mp3 읽기·자르기 ----------
  var MP3BR1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], MP3BR2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
  var MP3SR = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };
  // mp3를 프레임(약 0.024초 조각)으로 나눠 두면, 다시 압축하지 않고 그대로 잘라 쓸 수 있어요
  function mp3Frames(u8) {
    var n = u8.length, p = 0, out = [], t = 0;
    if (u8[0] === 0x49 && u8[1] === 0x44 && u8[2] === 0x33) p = 10 + (((u8[6] & 127) << 21) | ((u8[7] & 127) << 14) | ((u8[8] & 127) << 7) | (u8[9] & 127)) + ((u8[5] & 0x10) ? 10 : 0);
    function hdr(i) {
      if (i + 4 > n || u8[i] !== 0xFF || (u8[i + 1] & 0xE0) !== 0xE0) return null;
      var ver = (u8[i + 1] >> 3) & 3, layer = (u8[i + 1] >> 1) & 3, bri = (u8[i + 2] >> 4) & 15, sri = (u8[i + 2] >> 2) & 3, pad = (u8[i + 2] >> 1) & 1;
      if (ver === 1 || layer !== 1 || bri === 0 || bri === 15 || sri === 3) return null;
      var br = (ver === 3 ? MP3BR1 : MP3BR2)[bri] * 1000, sr = MP3SR[ver][sri];
      return { len: Math.floor((ver === 3 ? 144 : 72) * br / sr) + pad, sr: sr, spf: ver === 3 ? 1152 : 576 };
    }
    function good(i) { var h = hdr(i); return h && (i + h.len >= n || hdr(i + h.len)) ? h : null; }
    while (p < n && !good(p)) p++;
    while (p < n) {
      var h = hdr(p);
      if (!h) { var q = p + 1; while (q < n && !good(q)) q++; if (q >= n) break; p = q; continue; }
      if (p + h.len > n) break;
      out.push({ off: p, len: h.len, t: t });
      t += h.spf / h.sr; p += h.len;
    }
    if (out.length > 1) {
      var f = out[0], tag = String.fromCharCode.apply(null, u8.subarray(f.off + 4, Math.min(f.off + 64, n)));
      if (/Xing|Info/.test(tag)) { var d0 = out[1].t; out.shift(); out.forEach(function (x) { x.t -= d0; }); t -= d0; }
    }
    return { u8: u8, frames: out, dur: t };
  }
  function mp3Slice(Mp, t0, t1, tmin) {
    var fr = Mp.frames, lo = 0, hi = fr.length;
    while (lo < hi) { var mid = (lo + hi) >> 1; if (fr[mid].t < t0) lo = mid + 1; else hi = mid; }
    var a = lo; // 앞 프레임을 2개 더 넣어 첫 소리가 깨지지 않게 해요
    while (a > 0 && lo - a < 2 && fr[a - 1].t >= (tmin || 0)) a--;
    var b = lo; while (b < fr.length && fr[b].t < t1) b++;
    var size = 0, i; for (i = a; i < b; i++) size += fr[i].len;
    var out = new Uint8Array(size), o = 0;
    for (i = a; i < b; i++) { out.set(Mp.u8.subarray(fr[i].off, fr[i].off + fr[i].len), o); o += fr[i].len; }
    return out;
  }
  function resample16(x, sr) {
    var ratio = sr / 16000, m = Math.floor(x.length / ratio), out = new Float32Array(m), half = Math.max(0, Math.floor(ratio / 2));
    for (var i = 0; i < m; i++) { var c = Math.floor(i * ratio), s = 0, k = 0; for (var j = c - half; j <= c + half; j++) if (j >= 0 && j < x.length) { s += x[j]; k++; } out[i] = s / Math.max(1, k); }
    return out;
  }
  function fft(re, im) {
    var n = re.length, i, j, k, len;
    for (i = 1, j = 0; i < n; i++) { var bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { var t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (len = 2; len <= n; len <<= 1) {
      var ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (i = 0; i < n; i += len) {
        var cr = 1, ci = 0;
        for (k = 0; k < len / 2; k++) {
          var ar = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, ai = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
          re[i + k + len / 2] = re[i + k] - ar; im[i + k + len / 2] = im[i + k] - ai; re[i + k] += ar; im[i + k] += ai;
          var nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
        }
      }
    }
  }
  // 한 가지 높이의 소리(“삐”)인지: 한 주파수에 소리가 몰려 있으면 삐 소리예요
  function toneRatio(x, a, b, sr) {
    var N = 4096; while (N > 512 && N > b - a) N >>= 1;
    if (b - a < N) return 0;
    var c = (a + b) >> 1, s0 = Math.max(0, c - N / 2), re = new Float32Array(N), im = new Float32Array(N), i;
    for (i = 0; i < N; i++) re[i] = (x[s0 + i] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1)));
    fft(re, im);
    var P = new Float32Array(N / 2), tot = 0, pk = 3;
    for (i = 3; i < N / 2; i++) { P[i] = re[i] * re[i] + im[i] * im[i]; tot += P[i]; if (P[i] > P[pk]) pk = i; }
    var bw = Math.max(2, Math.round(25 / (sr / N))), e = 0;
    for (i = Math.max(3, pk - bw); i <= Math.min(N / 2 - 1, pk + bw); i++) e += P[i];
    return tot ? e / tot : 0;
  }
  function splitSegs(x, sr, joinGap) {
    var fl = Math.round(sr * 0.02), n = Math.floor(x.length / fl), db = new Float32Array(n), i, j, total = x.length / sr;
    for (i = 0; i < n; i++) { var e = 0; for (j = i * fl; j < (i + 1) * fl; j++) e += x[j] * x[j]; db[i] = 10 * Math.log10(e / fl + 1e-12); }
    var sorted = Float32Array.from(db).sort(), noise = sorted[Math.floor(n * 0.1)], thr = Math.min(Math.max(noise + 18, -62), -40);
    var units = [], k = 0;
    while (k < n) {
      if (db[k] > thr) {
        var s0 = k; while (k < n && db[k] > thr) k++;
        var last = units[units.length - 1];
        if (last && (s0 - last.b) * 0.02 < 0.25) last.b = k; else units.push({ a: s0, b: k });
      } else k++;
    }
    units.forEach(function (u) { u.ta = u.a * 0.02; u.tb = u.b * 0.02; var d = u.tb - u.ta; u.tone = d >= 0.1 && d < 1.2 && toneRatio(x, u.a * fl, u.b * fl, sr) > 0.85; });
    var segs = [], cur = null, prevTone = false;
    units.forEach(function (u) {
      if (u.tone) { if (cur) { segs.push(cur); cur = null; } prevTone = true; return; }
      if (cur && u.ta - cur.tb < joinGap) cur.tb = u.tb;
      else { if (cur) segs.push(cur); cur = { ta: u.ta, tb: u.tb, beep: prevTone }; }
      prevTone = false;
    });
    if (cur) segs.push(cur);
    segs = segs.filter(function (s) { return s.beep || s.tb - s.ta >= 0.15; });
    var nb = segs.filter(function (s) { return s.beep; }).length, beepMode = nb >= 5 && nb >= segs.length * 0.5;
    if (beepMode) { // 문장 바로 뒤(2초 안)에 이어지는 소리는 같은 문장으로 봐요
      var mg = [];
      segs.forEach(function (s) { var p = mg[mg.length - 1]; if (p && p.beep && !s.beep && s.ta - p.tb < 2) p.tb = s.tb; else mg.push(s); });
      segs = mg;
    }
    segs.forEach(function (s) {
      var pe = 0, ns = total;
      units.forEach(function (u) { if (u.tb <= s.ta + 1e-6 && u.tb > pe) pe = u.tb; if (u.ta >= s.tb - 1e-6 && u.ta < ns) ns = u.ta; });
      s.min = pe ? pe + 0.04 : 0;
      s.lo = Math.max(s.min, s.ta - 0.15); if (s.lo > s.ta) s.lo = s.ta;
      s.hi = Math.min(ns - 0.04, s.tb + 0.35, total); if (s.hi < s.tb) s.hi = s.tb;
      s.head = beepMode && !s.beep;
    });
    var g = 0, pend = true;
    if (beepMode) segs.forEach(function (s) { if (s.head) { pend = true; s.g = g + 1; } else { if (pend) { g++; pend = false; } s.g = g; } });
    else segs.forEach(function (s, i2) { s.g = Math.floor(i2 / 10) + 1; });
    segs.forEach(function (s, i2) { s.i = i2; s.on = !s.head; s.dur = s.tb - s.ta; });
    return { segs: segs, beepMode: beepMode };
  }
  function pcm16b64(x, a, b) {
    a = Math.max(0, a); b = Math.min(x.length, b, a + 55 * 16000);
    var m = Math.max(0, b - a), out = new Int16Array(m);
    for (var i = 0; i < m; i++) { var v = Math.max(-1, Math.min(1, x[a + i])); out[i] = v < 0 ? v * 0x8000 : v * 0x7FFF; }
    return bytesToB64(new Uint8Array(out.buffer));
  }
  function guessLesson(n) { var m = /lesson[\s_\-]*(\d+)/i.exec(n) || /(\d+)/.exec(n); return m ? String(+m[1]) : ''; }

  // ---------- mp3로 Lesson 만들기 화면 ----------
  function openMp3(file) {
    if (!/\.mp3$/i.test(file.name) && !/mpeg|mp3/.test(file.type)) return toast('mp3 파일을 골라 주세요.');
    S.mp3 = { file: file, name: file.name, stage: 'read', msg: '소리 파일을 읽는 중…', gap: 0.7, translate: true, lesson: guessLesson(file.name), res: {} };
    go('mp3'); readMp3();
  }
  function readMp3() {
    var X = S.mp3;
    X.file.arrayBuffer().then(function (buf) {
      X.u8 = new Uint8Array(buf);
      X.M = mp3Frames(X.u8);
      if (!X.M.frames.length) throw new Error('mp3 파일이 아니거나 읽을 수 없는 형식이에요.');
      X.msg = '소리를 분석하는 중… (1분쯤 걸릴 수 있어요)'; if (S.screen === 'mp3') render();
      return decodeBlob(new Blob([buf]));
    }).then(function (d) {
      X.x = d.sr === 16000 ? d.data : resample16(d.data, d.sr); X.dur = X.x.length / 16000;
      resplit(); X.stage = 'ready'; if (S.screen === 'mp3') render();
    }).catch(function (e) { X.stage = 'error'; X.msg = (e && e.message) || '소리 파일을 풀지 못했어요.'; if (S.screen === 'mp3') render(); });
  }
  function resplit() { var X = S.mp3, r = splitSegs(X.x, 16000, X.gap); X.segs = r.segs; X.beepMode = r.beepMode; X.res = {}; }
  function mp3Est(X) { var sec = 0; X.segs.forEach(function (s) { if (s.on) sec += Math.ceil(Math.min(s.hi, s.tb + 0.2) - Math.max(s.lo, s.ta - 0.1)); }); return sec; }
  var pvUrl = {};
  function playSeg(i, btn) {
    var X = S.mp3, s = X.segs[i];
    if (btn && btn.classList.contains('playing')) { stopPlay(); return; }
    stopPlay();
    if (!pvUrl[X.name + i]) pvUrl[X.name + i] = URL.createObjectURL(new Blob([mp3Slice(X.M, s.lo, s.hi, s.min)], { type: 'audio/mpeg' }));
    if (btn) { btn.classList.add('playing'); playing = btn; }
    playUrl(pvUrl[X.name + i], 1, btn);
  }
  function vMp3() {
    var X = S.mp3, run = X.stage === 'run';
    var h = '<div class="top"><button class="ib" id="bk" aria-label="뒤로"' + (run ? ' disabled' : '') + '>' + IC.back + '</button><h1>mp3로 Lesson 만들기</h1></div>';
    if (X.stage === 'read' || X.stage === 'error') {
      h += '<div class="card center" style="padding:28px 18px"><div class="small muted" style="margin-bottom:6px">' + esc(X.name) + '</div>' +
        (X.stage === 'read' ? '<span class="spin dark"></span><div style="margin-top:12px">' + esc(X.msg) + '</div>' : '<div class="err">' + esc(X.msg) + '</div><button class="btn sec" id="bk2" style="margin-top:12px">돌아가기</button>') + '</div>';
      app.innerHTML = h;
      document.getElementById('bk').onclick = function () { history.back(); };
      var b2 = document.getElementById('bk2'); if (b2) b2.onclick = function () { history.back(); };
      return;
    }
    var on = X.segs.filter(function (s) { return s.on; }), heads = X.segs.filter(function (s) { return s.head; }).length, groups = {};
    on.forEach(function (s) { groups[s.g] = 1; });
    var est = mp3Est(X), su = AD.stt || {};
    h += '<div class="card"><div class="small muted">' + esc(X.name) + ' · ' + mmss(X.dur) + '</div>' +
      '<div style="font-size:18px;font-weight:800;margin:6px 0 2px">문장 ' + on.length + '개 · 묶음 ' + Object.keys(groups).length + '개</div>' +
      '<div class="small muted">' + (X.beepMode ? '문장 앞 “삐” 소리로 문장을 찾았어요. 삐 소리 없이 나오는 안내 음성 ' + heads + '개는 뺐어요. (아래에서 들어 보고 넣을 수 있어요)' : '조용한 구간으로 문장을 나눴어요. 안내 음성이 섞였으면 체크를 풀어 주세요.') + '</div>' +
      '<label class="f">Lesson 번호</label><input id="les" inputmode="numeric" value="' + esc(X.lesson) + '"' + (run || X.stage === 'done' ? ' disabled' : '') + ' placeholder="예: 1">' +
      '<label class="swrow" style="margin-top:8px"><input type="checkbox" id="tr"' + (X.translate ? ' checked' : '') + (run ? ' disabled' : '') + '><span>한글 뜻 초안 자동으로 채우기 (구글 번역 · 무료)</span></label>' +
      (X.beepMode ? '' : '<label class="f">문장 안에서 쉬는 시간이 이보다 길면 나눠요</label><select id="gap"' + (run ? ' disabled' : '') + '>' + [0.5, 0.7, 1, 1.5, 2].map(function (g) { return '<option value="' + g + '"' + (X.gap === g ? ' selected' : '') + '>' + g + '초</option>'; }).join('') + '</select>') +
      '<div class="note">받아쓰기에 음성 인식을 약 <b>' + mmss(est) + '</b> 써요. 이번 달 지금까지: 연습 채점 ' + mmss(su.usedSec) + ' · 받아쓰기 ' + mmss(su.trSec) + ' (무료 ' + (AD.settings.freeMin) + '분은 두 가지 합계예요)</div>';
    if (!AD.hasKey) h += '<div class="err">먼저 ‘음성·설정’ 탭에서 API 키를 등록해 주세요.</div>';
    if (X.err) h += '<div class="err">' + esc(X.err) + '</div>';
    if (run) h += '<div class="prog"><i style="width:' + Math.round(X.done / Math.max(1, X.total) * 100) + '%"></i></div><div class="small muted center">' + X.done + ' / ' + X.total + ' 문장 만드는 중… 화면을 켜 두세요</div>';
    else if (X.stage === 'done') {
      var bad = 0; Object.keys(X.res).forEach(function (k) { var r = X.res[k]; if (!r.skipped && !r.en) bad++; });
      h += '<div class="okbox">' + partName(X.lesson) + '에 ' + X.total + '문장을 만들었어요.' + (bad ? ' 받아쓰기가 안 된 ' + bad + '문장은 숨겨 두었어요.' : '') + '</div>' +
        '<div class="row" style="margin-top:12px"><button class="btn sec" id="toAdmin">관리자 화면</button><button class="btn" id="toEdit">문장 보기·고치기</button></div>';
    } else h += '<button class="btn" id="run" style="margin-top:14px"' + (AD.hasKey && on.length ? '' : ' disabled') + '>' + (X.resume ? '이어서 만들기' : '만들기 시작') + ' · ' + on.length + '문장</button>';
    h += '</div>';
    var lastG = null, num = 0;
    h += '<div class="card" style="padding:6px 14px">' + X.segs.map(function (s) {
      var r = X.res[s.i], out = '';
      if (s.on) num++;
      if (s.g !== lastG) { lastG = s.g; out += '<div class="gh">묶음 ' + s.g + '</div>'; }
      out += '<div class="sgr' + (s.on ? '' : ' off') + '"><input type="checkbox" data-on="' + s.i + '"' + (s.on ? ' checked' : '') + (run || X.stage === 'done' ? ' disabled' : '') + ' aria-label="넣기">' +
        '<button class="chip" data-pv="' + s.i + '">' + IC.play + '</button><div class="tx"><div class="small"><b>' + (s.head ? '안내 음성' : '문장 ' + num) + '</b> <span class="muted">' + s.dur.toFixed(1) + '초</span></div>' +
        (r ? (r.skipped ? '<div class="small muted">이미 있어서 건너뛰었어요</div>' : (r.en ? '<div class="sen">' + esc(r.en) + '</div><div class="small muted">' + esc(r.ko) + '</div>' : '<div class="small" style="color:var(--bad)">받아쓰기 결과가 없어요' + (r.err ? ' (' + esc(r.err) + ')' : '') + '</div>')) : '') + '</div></div>';
      return out;
    }).join('') + '</div>';
    app.innerHTML = h;
    document.getElementById('bk').onclick = function () { if (!run) history.back(); };
    var les = document.getElementById('les'); if (les) les.oninput = function () { X.lesson = les.value.trim(); };
    var tr = document.getElementById('tr'); if (tr) tr.onchange = function () { X.translate = tr.checked; };
    var gp = document.getElementById('gap'); if (gp) gp.onchange = function () { X.gap = +gp.value; resplit(); render(); };
    each('[data-on]', function (c) { c.onchange = function () { X.segs[+c.getAttribute('data-on')].on = c.checked; render(); }; });
    each('[data-pv]', function (b) { b.onclick = function () { playSeg(+b.getAttribute('data-pv'), b); }; });
    var rb = document.getElementById('run'); if (rb) rb.onclick = startMp3;
    var ta = document.getElementById('toAdmin'); if (ta) ta.onclick = function () { S.mp3 = null; S.tab = 'sen'; go('admin'); };
    var te = document.getElementById('toEdit'); if (te) te.onclick = function () { var k = X.lesson; S.mp3 = null; openEdit(k); };
  }
  function startMp3() {
    var X = S.mp3;
    X.lesson = String(X.lesson || '').replace(/^lesson\s*/i, '').trim();
    if (!X.lesson) return toast('Lesson 번호를 입력해 주세요.');
    if (X.resume) return runMp3(false);
    call('adminMp3Begin', { pin: S.pin, lesson: X.lesson }).then(function (b) {
      if (b.stt) AD.stt = b.stt;
      if (!b.count) return runMp3(false);
      confirmBox(partName(X.lesson) + '에 이미 문장 ' + b.count + '개가 있어요.\n지우고 새로 만들까요?\n(같은 파일을 같은 기준으로 자를 때는 ‘이어서 만들기’로 없는 문장만 채울 수 있어요)', '지우고 새로 만들기', function () { runMp3(true); }, { alt: '이어서 만들기 (없는 문장만)', altFn: function () { runMp3(false); } });
    }).catch(function (e) { toast(e.message, 4000); });
  }
  function runMp3(replace) {
    var X = S.mp3, list = X.segs.filter(function (s) { return s.on; }), i = 0;
    X.stage = 'run'; X.total = list.length; X.done = 0; X.err = ''; render();
    function step(first) {
      if (S.mp3 !== X) return;
      if (i >= list.length) { X.stage = 'done'; X.resume = false; adminLoad(function () { if (S.screen === 'mp3') render(); }); render(); return; }
      var chunk = list.slice(i, i + 5), items;
      try {
        items = chunk.map(function (s) {
          var a = Math.max(s.lo, s.ta - 0.1), b = Math.min(s.hi, s.tb + 0.2);
          return { src: s.i, g: s.g, dur: s.hi - s.lo, pcm: pcm16b64(X.x, Math.floor(a * 16000), Math.ceil(b * 16000)), mp3: bytesToB64(mp3Slice(X.M, s.lo, s.hi, s.min)) };
        });
      } catch (e) { X.stage = 'ready'; X.err = '소리를 자르지 못했어요: ' + e.message; render(); return; }
      call('adminMp3Batch', { pin: S.pin, lesson: X.lesson, items: items, translate: X.translate, replace: !!(first && replace) }).then(function (r) {
        (r.results || []).forEach(function (x) { X.res[x.src] = x; });
        if (r.stt) AD.stt = r.stt;
        i += chunk.length; X.done = i;
        if (S.screen === 'mp3') render();
        step(false);
      }).catch(function (e) {
        X.stage = 'ready'; X.resume = true; X.err = e.message + ' — 다시 누르면 남은 문장만 이어서 만들어요.';
        if (S.screen === 'mp3') render();
      });
    }
    step(true);
  }

  // ---------- mp3 여러 개로 Lesson 만들기 ----------
  var STT_PER_SEC = 235 / 725;   // Lesson 1 실제 기록: 12분 5초 mp3 → 받아쓰기 235초
  var MAKE_PER_SEC = 150 / 725;  // 만드는 시간 어림: 12분짜리 mp3 하나에 2분 30초쯤
  function pad3(n) { n = String(n); while (n.length < 3) n = '0' + n; return n; }
  function lessonCmp(a, b) {
    var x = parseFloat(a), y = parseFloat(b);
    if (isNaN(x) && isNaN(y)) return a < b ? -1 : (a > b ? 1 : 0);
    if (isNaN(x)) return 1; if (isNaN(y)) return -1;
    return x - y;
  }
  // 중간에 멈춘 Lesson을 기억해 두었다가 다음에 이어서 만들어요 (이 브라우저 기준)
  function doingSet() { var o = {}; try { o = JSON.parse(ls('bulk_doing') || '{}'); } catch (e) { o = {}; } return o; }
  function markDoing(les, on) { var o = doingSet(); if (on) o[les] = 1; else delete o[les]; ls('bulk_doing', JSON.stringify(o)); }
  var wakeLock = null;
  function keepAwake(on) {
    try {
      if (on && !wakeLock && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { wakeLock = w; w.addEventListener && w.addEventListener('release', function () { wakeLock = null; }); }).catch(function () { });
      if (!on && wakeLock) { wakeLock.release(); wakeLock = null; }
    } catch (e) { }
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && S.bulk && S.bulk.stage === 'run') keepAwake(true); });
  window.addEventListener('beforeunload', function (e) { if ((S.bulk && S.bulk.stage === 'run') || (S.mp3 && S.mp3.stage === 'run')) { e.preventDefault(); e.returnValue = ''; } });
  // 파일 앞부분만 읽어 길이를 어림해요 (파일 전체를 읽지 않아서 빨라요)
  function mp3Dur(file) {
    return file.slice(0, 131072).arrayBuffer().then(function (buf) {
      var M = mp3Frames(new Uint8Array(buf)), f = M.frames, bytes = 0;
      if (f.length < 3 || !M.dur) return 0;
      for (var i = 0; i < f.length; i++) bytes += f[i].len;
      return Math.max(0, (file.size - f[0].off) * (M.dur / bytes));
    }).catch(function () { return 0; });
  }
  function openBulk(files) {
    var list = files.filter(function (f) { return /\.mp3$/i.test(f.name) || /mpeg|mp3/.test(f.type); });
    if (!list.length) return toast('mp3 파일을 골라 주세요.');
    if (list.length === 1) return openMp3(list[0]);
    if (list.length < files.length) toast('mp3가 아닌 파일 ' + (files.length - list.length) + '개는 뺐어요.');
    var doing = doingSet();
    var items = list.map(function (f) { return { file: f, name: f.name, lesson: guessLesson(f.name), on: true, status: '', done: 0, total: 0, made: 0, empty: 0, err: '', dur: 0 }; });
    items.forEach(function (it) { it.partial = !!doing[it.lesson]; });
    items.sort(function (a, b) { return lessonCmp(a.lesson, b.lesson) || (a.name < b.name ? -1 : 1); });
    S.bulk = { items: items, count: 'all', policy: 'skip', translate: true, stage: 'ready', msg: '', durDone: 0 };
    bulkHave(S.bulk);
    go('bulk');
    var B = S.bulk, k = 0;
    (function nextDur() {
      if (S.bulk !== B || k >= items.length) return;
      var it = items[k++];
      mp3Dur(it.file).then(function (d) {
        it.dur = d; B.durDone = k;
        var el = document.querySelector('[data-bd="' + B.items.indexOf(it) + '"]'); if (el && d) el.textContent = mmss(d);
        if (k % 10 === 0 || k === items.length) bulkUpdateEst();
        nextDur();
      });
    })();
  }
  function bulkHave(B) {
    var have = {}; ((AD && AD.parts) || []).forEach(function (p) { have[p.key] = p.count; });
    B.items.forEach(function (it) { it.have = have[it.lesson] || 0; if (!it.have) it.partial = false; });
  }
  function bulkDups(B) {
    var n = {}, d = {};
    B.items.forEach(function (it) { if (it.on && it.lesson) n[it.lesson] = (n[it.lesson] || 0) + 1; });
    Object.keys(n).forEach(function (k) { if (n[k] > 1) d[k] = 1; });
    return d;
  }
  function bulkCan(B, it, dup) {
    if (!it.on || !it.lesson || dup[it.lesson] || it.status === 'done') return false;
    return !it.have || it.partial || B.policy === 'replace';
  }
  function bulkQueue(B) {
    var dup = bulkDups(B), list = B.items.filter(function (it) { return bulkCan(B, it, dup); });
    var n = B.count === 'all' ? list.length : Math.max(0, parseInt(B.count, 10) || 0);
    return list.slice(0, n);
  }
  function bulkEstHtml(B) {
    var q = B.stage === 'run' ? B.q.filter(function (it) { return it.status !== 'done'; }) : bulkQueue(B), dur = 0, known = 0;
    q.forEach(function (it) { if (it.dur) { dur += it.dur; known++; } });
    if (known && known < q.length) dur = dur / known * q.length;
    if (!q.length) return '<div class="small muted">만들 Lesson이 없어요. 체크와 번호를 확인해 주세요.</div>';
    if (!known) return '<div class="small muted">파일 길이를 재는 중이에요…</div>';
    var stt = Math.round(dur * STT_PER_SEC), mk = dur * MAKE_PER_SEC, su = AD.stt || {}, set = AD.settings || {};
    var used = (su.usedSec || 0) + (su.trSec || 0), free = (Number(set.freeMin) || 60) * 60, over = Math.max(0, used + stt - free) - Math.max(0, used - free);
    var usd = over / 60 * (Number(set.sttPrice) || 0.024);
    return '<div class="small"><b>이번에 만들 Lesson ' + q.length + '개</b> · 받아쓰기 약 ' + Math.round(stt / 60) + '분 · 걸리는 시간 약 ' + Math.max(1, Math.round(mk * 0.8 / 60)) + '~' + Math.max(2, Math.round(mk * 1.3 / 60)) + '분</div>' +
      '<div class="small muted" style="margin-top:4px">이번 달 음성 인식: 지금까지 ' + Math.round(used / 60) + '분 + 이번 약 ' + Math.round(stt / 60) + '분 (무료 ' + Math.round(free / 60) + '분은 연습 채점과 합계) → ' +
      (usd > 0 ? '무료를 넘는 부분 예상 비용 <b>' + money(usd, Number(set.krw) || 1400) + '</b>' : '<b>무료 안이에요</b>') + '</div>' +
      (B.translate && q.length > 40 ? '<div class="small" style="margin-top:6px;color:var(--warn);font-weight:600">구글 번역은 하루 약 5,000문장(Lesson 50개쯤)까지예요. 넘으면 한글 뜻이 빈 채로 만들어져요. 하루 40개 이하로 나눠 만드는 걸 추천해요.</div>' : '');
  }
  function bulkUpdateEst() { var el = document.getElementById('best'); if (el && S.bulk) el.innerHTML = bulkEstHtml(S.bulk); }
  function bulkStatus(B, it, dup, inQ) {
    if (it.status === 'read') return ['run', '소리 분석 중…'];
    if (it.status === 'run') return ['run', it.done + ' / ' + it.total + ' 문장'];
    if (it.status === 'queued') return ['', '차례 기다리는 중'];
    if (it.status === 'done') return [it.noKo ? 'warn' : 'ok', '완료 · ' + it.made + '문장' + (it.empty ? ' (받아쓰기 안 된 ' + it.empty + '개 숨김)' : '') + (it.noKo ? ' · 한글 뜻 빈 문장 ' + it.noKo + '개' : '')];
    if (it.status === 'error') return ['bad', '오류: ' + it.err];
    if (!it.on) return ['', '빼기'];
    if (!it.lesson) return ['bad', '번호를 넣어 주세요'];
    if (dup[it.lesson]) return ['bad', '번호가 겹쳐요 · 하나만 체크해 주세요'];
    if (it.have && it.partial) return [inQ ? 'warn' : '', '중간에 멈춤 (' + it.have + '문장) · 이어서 만들어요'];
    if (it.have && B.policy !== 'replace') return ['', '이미 있음 (' + it.have + '문장) · 건너뛰어요'];
    if (it.have) return ['warn', '이미 있음 (' + it.have + '문장) · 지우고 새로 만들어요'];
    return [inQ ? 'ok' : '', inQ ? '이번에 만들어요' : '다음에 만들어요'];
  }
  function vBulk() {
    var B = S.bulk, run = B.stage === 'run', dup = bulkDups(B), q = run ? B.q : bulkQueue(B);
    var can = B.items.filter(function (it) { return bulkCan(B, it, dup); }).length;
    var nHave = B.items.filter(function (it) { return it.have && !it.partial; }).length, nBad = B.items.filter(function (it) { return it.on && (!it.lesson || dup[it.lesson]); }).length;
    var h = '<div class="top"><button class="ib" id="bk" aria-label="뒤로"' + (run ? ' disabled' : '') + '>' + IC.back + '</button><h1>mp3 여러 개로 Lesson 만들기</h1></div>';
    h += '<div class="card"><div style="font-size:18px;font-weight:800">파일 ' + B.items.length + '개</div>' +
      '<div class="small muted" style="margin-top:2px">만들 수 있는 Lesson ' + can + '개' + (nHave ? ' · 이미 있는 Lesson ' + nHave + '개' : '') + (nBad ? ' · <span style="color:var(--bad)">번호 확인 필요 ' + nBad + '개</span>' : '') + '</div>';
    if (!run && B.stage !== 'done') {
      var counts = [1, 2, 3, 5, 10, 20, 30, 50].filter(function (n) { return n < can; });
      var isCustom = B.custom || (B.count !== 'all' && counts.indexOf(+B.count) < 0);
      h += '<label class="f">이번에 만들 개수</label><div class="row" style="gap:8px"><select id="bcount" style="flex:1">' +
        '<option value="all"' + (B.count === 'all' ? ' selected' : '') + '>전체 (' + can + '개)</option>' +
        counts.map(function (n) { return '<option value="' + n + '"' + (String(B.count) === String(n) ? ' selected' : '') + '>' + n + '개</option>'; }).join('') +
        '<option value="custom"' + (isCustom ? ' selected' : '') + '>직접 입력</option></select>' +
        (isCustom ? '<input id="bnum" type="number" inputmode="numeric" min="1" max="' + can + '" value="' + esc(B.count) + '" style="width:90px;flex:none">' : '') + '</div>' +
        '<div class="small muted" style="margin-top:6px">체크한 파일 중 아직 안 만든 Lesson부터 번호 순서로 만들어요.</div>' +
        (nHave ? '<label class="f">이미 있는 Lesson은</label><select id="bpol"><option value="skip"' + (B.policy === 'skip' ? ' selected' : '') + '>건너뛰기 (추천)</option><option value="replace"' + (B.policy === 'replace' ? ' selected' : '') + '>지우고 새로 만들기</option></select>' : '') +
        '<label class="swrow" style="margin-top:10px"><input type="checkbox" id="btr"' + (B.translate ? ' checked' : '') + '><span>한글 뜻 초안 자동으로 채우기 (구글 번역 · 무료)</span></label>';
    }
    if (B.stage !== 'done') h += '<div class="note" id="best">' + bulkEstHtml(B) + '</div>';
    if (!AD.hasKey) h += '<div class="err">먼저 ‘음성·설정’ 탭에서 API 키를 등록해 주세요.</div>';
    if (B.msg) h += '<div class="err">' + esc(B.msg) + '</div>';
    if (run) {
      var dn = B.q.filter(function (it) { return it.status === 'done'; }).length, cur = B.q[B.qi];
      var frac = cur && cur.total ? cur.done / cur.total : 0;
      h += '<div class="prog"><i style="width:' + Math.round((dn + frac) / Math.max(1, B.q.length) * 100) + '%"></i></div>' +
        '<div class="small center"><b>' + dn + ' / ' + B.q.length + ' Lesson</b>' + (cur ? ' · ' + esc(partName(cur.lesson)) + (cur.status === 'read' ? ' 소리 분석 중' : ' 만드는 중 ' + cur.done + '/' + cur.total) : '') + '</div>' +
        '<div class="small muted center" style="margin-top:4px">창을 켜 둔 채로 두세요. 만드는 동안 화면이 꺼지지 않게 해 두었어요.</div>' +
        '<button class="btn sec" id="bstop" style="margin-top:12px"' + (B.stopReq ? ' disabled' : '') + '>' + (B.stopReq ? '이번 Lesson이 끝나면 멈춰요…' : '이번 Lesson까지만 하고 멈추기') + '</button>';
    } else if (B.stage === 'done') {
      var made = B.q.filter(function (it) { return it.status === 'done'; }), left = B.items.filter(function (it) { return bulkCan(B, it, dup); }).length;
      var noKo = made.reduce(function (a, it) { return a + (it.noKo || 0); }, 0);
      if (noKo) h += '<div class="note">한글 뜻이 비어 있는 문장이 ' + noKo + '개 있어요. 구글 번역 하루 한도를 넘었을 수 있어요. ‘문장 보기·고치기’에서 채울 수 있어요.</div>';
      h += '<div class="okbox">Lesson ' + made.length + '개를 만들었어요.' + (B.stopped ? ' (중간에 멈췄어요)' : '') + (left ? ' 남은 Lesson ' + left + '개는 다음에 같은 파일들을 다시 고르면 이어서 만들 수 있어요.' : '') + '</div>' +
        '<div class="row" style="margin-top:12px"><button class="btn sec" id="bagain"' + (left ? '' : ' disabled') + '>이어서 만들기</button><button class="btn" id="badmin">관리자 화면</button></div>';
    } else {
      h += '<div class="small muted" style="margin-top:10px">PC에서 창을 켜 둔 채로 해 주세요. 중간에 멈춰도 같은 파일들을 다시 고르면 이어서 만들어요.</div>' +
        '<button class="btn" id="brun" style="margin-top:12px"' + (AD.hasKey && q.length ? '' : ' disabled') + '>만들기 시작 · Lesson ' + q.length + '개</button>';
    }
    h += '</div>';
    var inQ = {}; q.forEach(function (it) { inQ[B.items.indexOf(it)] = 1; });
    h += '<div class="card" style="padding:6px 14px">' + (run ? '' : '<div class="row" style="justify-content:flex-start;gap:8px;padding:8px 0 4px"><button class="chip" id="ball">전체 선택</button><button class="chip" id="bnone">전체 해제</button></div>') +
      B.items.map(function (it, i) {
        var st = bulkStatus(B, it, dup, inQ[i]), col = { ok: 'var(--good)', bad: 'var(--bad)', warn: 'var(--warn)', run: 'var(--main)' }[st[0]] || 'var(--sub)';
        var pr = it.status === 'run' && it.total ? '<div class="prog" style="margin:6px 0 0"><i style="width:' + Math.round(it.done / it.total * 100) + '%"></i></div>' : '';
        return '<div class="sgr' + (it.on ? '' : ' off') + '"><input type="checkbox" data-bo="' + i + '"' + (it.on ? ' checked' : '') + (run ? ' disabled' : '') + ' aria-label="넣기">' +
          '<div class="tx"><div class="small" style="word-break:break-all">' + esc(it.name) + ' <span class="muted" style="white-space:nowrap" data-bd="' + i + '">' + (it.dur ? mmss(it.dur) : '') + '</span></div>' +
          '<div class="small" style="color:' + col + ';margin-top:2px;font-weight:600">' + esc(st[1]) + '</div>' + pr + '</div>' +
          '<label class="small muted" style="flex:none;display:flex;align-items:center;gap:4px">Lesson<input data-bl="' + i + '" value="' + esc(it.lesson) + '" inputmode="numeric"' + (run ? ' disabled' : '') + ' style="width:58px;padding:6px 8px;font-size:14px"></label></div>';
      }).join('') + '</div>';
    app.innerHTML = h;
    document.getElementById('bk').onclick = function () { if (!run) history.back(); };
    var bc = document.getElementById('bcount');
    if (bc) bc.onchange = function () {
      B.custom = bc.value === 'custom';
      B.count = B.custom ? String(Math.max(1, Math.min(can, parseInt(B.count, 10) || 3))) : bc.value;
      render(); var bn = document.getElementById('bnum'); if (bn) { bn.focus(); bn.select(); }
    };
    var bn = document.getElementById('bnum');
    if (bn) bn.onchange = function () { var v = parseInt(bn.value, 10); B.count = v > 0 ? String(Math.min(v, can)) : '1'; render(); };
    var bp = document.getElementById('bpol'); if (bp) bp.onchange = function () { B.policy = bp.value; render(); };
    var bt = document.getElementById('btr'); if (bt) bt.onchange = function () { B.translate = bt.checked; };
    each('[data-bo]', function (c) { c.onchange = function () { B.items[+c.getAttribute('data-bo')].on = c.checked; render(); }; });
    each('[data-bl]', function (inp) { inp.onchange = function () { var it = B.items[+inp.getAttribute('data-bl')]; it.lesson = inp.value.replace(/^lesson\s*/i, '').trim(); it.partial = !!doingSet()[it.lesson]; bulkHave(B); render(); }; });
    var ba = document.getElementById('ball'); if (ba) ba.onclick = function () { B.items.forEach(function (it) { it.on = true; }); render(); };
    var bnn = document.getElementById('bnone'); if (bnn) bnn.onclick = function () { B.items.forEach(function (it) { it.on = false; }); render(); };
    var br = document.getElementById('brun'); if (br) br.onclick = startBulk;
    var bs = document.getElementById('bstop'); if (bs) bs.onclick = function () { B.stopReq = true; render(); };
    var bg = document.getElementById('bagain'); if (bg) bg.onclick = function () { B.stage = 'ready'; B.msg = ''; B.stopped = false; render(); };
    var bd = document.getElementById('badmin'); if (bd) bd.onclick = function () { S.bulk = null; S.tab = 'sen'; go('admin'); };
  }
  function startBulk() {
    var B = S.bulk, q = bulkQueue(B);
    if (!q.length) return toast('만들 Lesson이 없어요.');
    var rep = q.filter(function (it) { return it.have && !it.partial; });
    if (rep.length) return confirmBox('이미 있는 Lesson ' + rep.length + '개(' + rep.slice(0, 5).map(function (it) { return partName(it.lesson); }).join(', ') + (rep.length > 5 ? ' …' : '') + ')는 문장·음성·고친 내용이 모두 지워지고 새로 만들어져요.\n계속할까요?', '지우고 새로 만들기', function () { runBulk(q); });
    runBulk(q);
  }
  function runBulk(q) {
    var B = S.bulk;
    B.stage = 'run'; B.q = q; B.qi = 0; B.msg = ''; B.stopReq = false; B.stopped = false;
    q.forEach(function (it) { if (it.status !== 'done') { it.status = 'queued'; it.err = ''; } });
    keepAwake(true); render();
    (function nextItem() {
      if (S.bulk !== B) return keepAwake(false);
      if (B.qi >= q.length || B.stopReq) {
        B.stopped = B.stopReq && B.qi < q.length; B.stage = 'done'; keepAwake(false);
        q.forEach(function (it) { if (it.status === 'queued') it.status = ''; });
        adminLoad(function () { bulkHave(B); if (S.screen === 'bulk') render(); }, function () { });
        return render();
      }
      var it = q[B.qi];
      bulkOne(B, it).then(function () { B.qi++; nextItem(); }, function (e) {
        if (S.bulk !== B) return keepAwake(false);
        it.status = 'error'; it.err = (e && e.message) || '알 수 없는 오류';
        q.forEach(function (x) { if (x.status === 'queued') x.status = ''; });
        B.stage = 'ready'; B.msg = partName(it.lesson) + '에서 멈췄어요: ' + it.err + ' — 다시 ‘만들기 시작’을 누르면 만든 문장은 건너뛰고 이어서 만들어요.';
        keepAwake(false); adminLoad(function () { bulkHave(B); if (S.screen === 'bulk') render(); }, function () { }); render();
      });
    })();
  }
  // 파일 하나: 읽기 → 자르기 → 이미 있는 문장 빼기 → 5문장씩 서버로
  function bulkOne(B, it) {
    var X = {}, replace = false;
    it.status = 'read'; it.done = 0; it.total = 0; it.made = 0; it.empty = 0; it.noKo = 0; render();
    return it.file.arrayBuffer().then(function (buf) {
      X.M = mp3Frames(new Uint8Array(buf));
      if (!X.M.frames.length) throw new Error('mp3 파일을 읽지 못했어요');
      return decodeBlob(new Blob([buf]));
    }).then(function (d) {
      X.x = d.sr === 16000 ? d.data : resample16(d.data, d.sr);
      if (!it.dur) it.dur = X.x.length / 16000;
      X.segs = splitSegs(X.x, 16000, 0.7).segs.filter(function (s) { return s.on; });
      if (!X.segs.length) throw new Error('문장을 찾지 못했어요');
      return call('adminMp3Begin', { pin: S.pin, lesson: it.lesson });
    }).then(function (b) {
      if (b.stt) AD.stt = b.stt;
      replace = B.policy === 'replace' && b.count > 0 && !it.partial;
      var exist = {};
      if (!replace) (b.mp3Ids || []).forEach(function (id) { exist[id] = 1; });
      var list = X.segs.filter(function (s) { return !exist['L' + it.lesson + '-' + pad3(s.i + 1)]; });
      it.total = X.segs.length; it.done = it.total - list.length; it.status = 'run';
      markDoing(it.lesson, true); it.partial = true; render(); // 중간에 멈추면 다음에 지우지 않고 이어서 만들어요
      return new Promise(function (resolve, reject) {
        var i = 0, first = true, tries = 0;
        (function step() {
          if (S.bulk !== B) return reject(new Error('멈췄어요'));
          if (i >= list.length) return resolve();
          var chunk = list.slice(i, i + 5), items;
          try { items = segItems(X, chunk); } catch (e) { return reject(new Error('소리를 자르지 못했어요: ' + e.message)); }
          call('adminMp3Batch', { pin: S.pin, lesson: it.lesson, items: items, translate: B.translate, replace: !!(first && replace) }).then(function (r) {
            first = false; tries = 0;
            if (r.stt) AD.stt = r.stt;
            (r.results || []).forEach(function (x) { if (!x.skipped) { it.made++; if (!x.en) it.empty++; else if (B.translate && !x.ko) it.noKo++; } });
            i += chunk.length; it.done += chunk.length;
            if (S.screen === 'bulk') render();
            step();
          }).catch(function (e) {
            var fatal = /API 키|API를 켜|웹사이트 제한|비밀번호|Lesson 번호/.test(e.message || '');
            if (!fatal && ++tries <= 2) return setTimeout(step, 4000 * tries); // 잠깐 끊긴 거면 두 번까지 다시 해 봐요
            reject(e);
          });
        })();
      });
    }).then(function () {
      it.status = 'done'; it.partial = false; markDoing(it.lesson, false);
      X.x = null; X.M = null; X.segs = null; // 다 쓴 소리는 바로 비워요
    });
  }
  function segItems(X, chunk) {
    return chunk.map(function (s) {
      var a = Math.max(s.lo, s.ta - 0.1), b = Math.min(s.hi, s.tb + 0.2);
      return { src: s.i, g: s.g, dur: s.hi - s.lo, pcm: pcm16b64(X.x, Math.floor(a * 16000), Math.ceil(b * 16000)), mp3: bytesToB64(mp3Slice(X.M, s.lo, s.hi, s.min)) };
    });
  }

  // ---------- 문장 보기·고치기 ----------
  function openEdit(key) {
    call('adminSentences', { pin: S.pin, key: key }).then(function (d) { S.edit = d; S.editOnly = false; go('edit'); }).catch(function (e) { toast(e.message, 4000); });
  }
  function vEdit() {
    var E = S.edit, list = E.sentences, hidden = list.filter(function (s) { return !s.pub; }).length, empty = list.filter(function (s) { return !s.en || !s.ko; }).length;
    var shown = S.editOnly ? list.filter(function (s) { return !s.pub || !s.en || !s.ko; }) : list;
    var h = '<div class="top"><button class="ib" id="bk" aria-label="뒤로">' + IC.back + '</button><h1>' + esc(partName(E.key)) + ' 문장 고치기</h1></div>';
    h += '<div class="card"><div class="small muted">받아쓰기와 번역은 기계가 한 거라 틀릴 수 있어요. 들어 보고 고쳐 주세요. 칸에서 나가면 저절로 저장돼요.</div>' +
      '<div class="small" style="margin-top:8px">' + list.length + '문장' + (hidden ? ' · 숨김 ' + hidden : '') + (empty ? ' · 빈칸 있는 문장 ' + empty : '') + '</div>' +
      '<div class="row" style="margin-top:12px;flex-wrap:wrap;justify-content:flex-start;gap:8px"><button class="btn sm" style="flex:none" id="xl">엑셀 내려받기</button>' +
      '<button class="chip' + (S.editOnly ? ' on' : '') + '" id="only">숨김·빈칸만 보기</button></div></div>';
    h += '<div class="card" style="padding:4px 14px">' + (shown.length ? shown.map(function (s) {
      var no = list.indexOf(s) + 1;
      return '<div class="er' + (s.pub ? '' : ' off') + '" data-id="' + esc(s.id) + '"><div class="erh"><b>' + no + '</b><span class="tag">' + esc(groupName(s.g)) + '</span>' +
        (s.file ? '<button class="chip" data-pa="' + esc(s.id) + '">' + IC.play + (s.kind === 'tts' ? 'AI' : 'mp3') + '</button>' : '<span class="small muted">음성 없음</span>') +
        '<span style="flex:1"></span><label class="swrow small" style="padding:0"><input type="checkbox" data-pub="' + esc(s.id) + '"' + (s.pub ? ' checked' : '') + '><span>공개</span></label></div>' +
        '<input data-f="en" data-for="' + esc(s.id) + '" value="' + esc(s.en) + '" placeholder="영어 문장">' +
        '<input data-f="ko" data-for="' + esc(s.id) + '" value="' + esc(s.ko) + '" placeholder="한글 뜻">' +
        '<input data-f="alt" data-for="' + esc(s.id) + '" value="' + esc(s.alt) + '" placeholder="다른 정답 (여러 개면 / 로 나눠요)" class="altin"></div>';
    }).join('') : '<div class="empty">고칠 문장이 없어요.</div>') + '</div>';
    app.innerHTML = h;
    function find(id) { return list.filter(function (s) { return s.id === id; })[0]; }
    function save(id, patch, el) {
      var d = { pin: S.pin, id: id }; for (var k in patch) d[k] = patch[k];
      if (el) el.classList.add('saving');
      call('adminUpdate', d).then(function (r) {
        var s = find(id); if (s) { for (var k2 in r) s[k2] = r[k2]; }
        if (el) { el.classList.remove('saving'); el.classList.add('saved'); setTimeout(function () { el.classList.remove('saved'); }, 1200); }
        S.adStale = true;
      }).catch(function (e) { if (el) el.classList.remove('saving'); toast(e.message, 4000); });
    }
    document.getElementById('bk').onclick = function () { history.back(); };
    document.getElementById('xl').onclick = function () { exportXlsx(E.key, list); };
    document.getElementById('only').onclick = function () { S.editOnly = !S.editOnly; render(); };
    each('input[data-f]', function (inp) {
      inp.onchange = function () { var id = inp.getAttribute('data-for'), f = inp.getAttribute('data-f'), s = find(id), v = inp.value.trim(); if (s && s[f] !== v) { var p = {}; p[f] = v; save(id, p, inp); } };
      inp.onkeydown = function (e) { if (e.key === 'Enter') inp.blur(); };
    });
    each('[data-pub]', function (c) { c.onchange = function () { var id = c.getAttribute('data-pub'); save(id, { pub: c.checked }); var row = c.closest('.er'); if (row) row.classList.toggle('off', !c.checked); }; });
    each('[data-pa]', function (b) { b.onclick = function () { var s = find(b.getAttribute('data-pa')); if (s) playSentence(s, 1, b); }; });
  }

  // ---------- 엑셀 내려받기 (.xlsx 만들기) ----------
  var CRCT = null;
  function crc32(u8) {
    if (!CRCT) { CRCT = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRCT[n] = c >>> 0; } }
    var x = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) x = CRCT[(x ^ u8[i]) & 255] ^ (x >>> 8);
    return (x ^ 0xFFFFFFFF) >>> 0;
  }
  function zipStore(files) {
    var enc = new TextEncoder(), parts = [], central = [], off = 0;
    files.forEach(function (f) {
      var nm = enc.encode(f.name), data = typeof f.data === 'string' ? enc.encode(f.data) : f.data, crc = crc32(data), sz = data.length;
      var lh = new Uint8Array(30 + nm.length), v = new DataView(lh.buffer);
      v.setUint32(0, 0x04034b50, true); v.setUint16(4, 20, true); v.setUint16(6, 0x0800, true); v.setUint16(8, 0, true); v.setUint16(10, 0, true); v.setUint16(12, 0x21, true);
      v.setUint32(14, crc, true); v.setUint32(18, sz, true); v.setUint32(22, sz, true); v.setUint16(26, nm.length, true); v.setUint16(28, 0, true); lh.set(nm, 30);
      var ch = new Uint8Array(46 + nm.length), w = new DataView(ch.buffer);
      w.setUint32(0, 0x02014b50, true); w.setUint16(4, 20, true); w.setUint16(6, 20, true); w.setUint16(8, 0x0800, true); w.setUint16(10, 0, true); w.setUint16(12, 0, true); w.setUint16(14, 0x21, true);
      w.setUint32(16, crc, true); w.setUint32(20, sz, true); w.setUint32(24, sz, true); w.setUint16(28, nm.length, true); w.setUint32(42, off, true); ch.set(nm, 46);
      parts.push(lh, data); central.push(ch); off += lh.length + sz;
    });
    var cs = 0; central.forEach(function (c) { cs += c.length; });
    var end = new Uint8Array(22), e = new DataView(end.buffer);
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
    return new Blob(parts.concat(central, [end]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  function xmlEsc(s) { return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function buildXlsx(rows, widths) {
    var cols = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    var sheet = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
      '<cols>' + widths.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols><sheetData>' +
      rows.map(function (r, ri) { return '<row r="' + (ri + 1) + '">' + r.map(function (v, ci) { return '<c r="' + cols[ci] + (ri + 1) + '" t="inlineStr"' + (ri === 0 ? ' s="1"' : '') + '><is><t xml:space="preserve">' + xmlEsc(v) + '</t></is></c>'; }).join('') + '</row>'; }).join('') +
      '</sheetData></worksheet>';
    return zipStore([
      { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>' },
      { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { name: 'xl/workbook.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="문장" sheetId="1" r:id="rId1"/></sheets></workbook>' },
      { name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
      { name: 'xl/styles.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="맑은 고딕"/></font><font><b/><sz val="11"/><name val="맑은 고딕"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>' },
      { name: 'xl/worksheets/sheet1.xml', data: sheet }
    ]);
  }
  function exportXlsx(key, list) {
    var rows = [['ID', 'Lesson', '묶음', '한글', '영어', '다른정답', '공개', '음성']].concat(list.map(function (s) {
      return [s.id, key, s.g, s.ko, s.en, s.alt, s.pub ? 'Y' : 'N', s.kind === 'mp3' ? 'mp3' : (s.kind === 'tts' ? 'AI' : '없음')];
    }));
    var blob = buildXlsx(rows, [12, 8, 8, 40, 44, 30, 6, 7]), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'SilverBook_Lesson_' + key + '.xlsx';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    toast('엑셀 파일을 내려받았어요. 고친 뒤 ‘엑셀로 올리기’로 올려 주세요.', 4000);
  }

  // ---------- 문장 파일 읽기 (엑셀·CSV) ----------
  var HEAD = ['ID', 'Lesson', '묶음', '한글', '영어', '다른정답', '공개'];
  function parseCsv(text) {
    text = text.replace(/^﻿/, '');
    var rows = [], row = [], f = '', q = false, i, c;
    for (i = 0; i < text.length; i++) {
      c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
      else f += c;
    }
    if (f || row.length) { row.push(f); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (x) { return String(x).trim(); }); });
  }
  function u16(b, o) { return b[o] | (b[o + 1] << 8); }
  function u32(b, o) { return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0; }
  function unzip(buf) {
    var b = new Uint8Array(buf), e = -1, i;
    for (i = b.length - 22; i >= Math.max(0, b.length - 66000); i--) if (u32(b, i) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('엑셀 파일을 읽지 못했어요.');
    var n = u16(b, e + 10), p = u32(b, e + 16), out = {};
    for (i = 0; i < n; i++) {
      if (u32(b, p) !== 0x02014b50) break;
      var method = u16(b, p + 10), size = u32(b, p + 20), nl = u16(b, p + 28), xl = u16(b, p + 30), cl = u16(b, p + 32), lo = u32(b, p + 42);
      var name = new TextDecoder().decode(b.subarray(p + 46, p + 46 + nl));
      var d0 = lo + 30 + u16(b, lo + 26) + u16(b, lo + 28);
      out[name] = { method: method, data: b.subarray(d0, d0 + size) };
      p += 46 + nl + xl + cl;
    }
    return out;
  }
  function inflate(ent) {
    if (!ent) return Promise.resolve('');
    if (ent.method === 0) return Promise.resolve(new TextDecoder().decode(ent.data));
    if (typeof DecompressionStream === 'undefined') return Promise.reject(new Error('이 브라우저에서는 엑셀 파일을 읽을 수 없어요. CSV로 저장해서 올려 주세요.'));
    return new Response(new Blob([ent.data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  }
  function readXlsx(buf) {
    var z = unzip(buf), sheet = z['xl/worksheets/sheet1.xml'] ? 'xl/worksheets/sheet1.xml' : Object.keys(z).filter(function (k) { return /^xl\/worksheets\/[^\/]+\.xml$/.test(k); }).sort()[0];
    if (!sheet) throw new Error('엑셀 시트를 찾지 못했어요.');
    return Promise.all([inflate(z['xl/sharedStrings.xml']), inflate(z[sheet])]).then(function (t) {
      var P = new DOMParser(), sst = [];
      if (t[0]) Array.prototype.forEach.call(P.parseFromString(t[0], 'application/xml').getElementsByTagName('si'), function (si) {
        sst.push(Array.prototype.filter.call(si.getElementsByTagName('t'), function (x) { return x.parentNode.nodeName !== 'rPh'; }).map(function (x) { return x.textContent; }).join(''));
      });
      var rows = [];
      Array.prototype.forEach.call(P.parseFromString(t[1], 'application/xml').getElementsByTagName('row'), function (r) {
        var row = [];
        Array.prototype.forEach.call(r.getElementsByTagName('c'), function (c) {
          var ref = c.getAttribute('r') || '', col = 0, m = /^([A-Z]+)/.exec(ref);
          if (m) for (var k = 0; k < m[1].length; k++) col = col * 26 + m[1].charCodeAt(k) - 64; else col = row.length + 1;
          var tp = c.getAttribute('t'), v = c.getElementsByTagName('v')[0], val = '';
          if (tp === 's') val = sst[+(v && v.textContent)] || '';
          else if (tp === 'inlineStr') val = Array.prototype.map.call(c.getElementsByTagName('t'), function (x) { return x.textContent; }).join('');
          else val = v ? v.textContent : '';
          while (row.length < col - 1) row.push('');
          row[col - 1] = val;
        });
        if (row.some(function (x) { return String(x).trim(); })) rows.push(row);
      });
      return rows;
    });
  }
  function toRecords(rows) {
    var hi = -1, idx = null;
    for (var i = 0; i < Math.min(rows.length, 10); i++) {
      var hd = rows[i].map(function (x) { return String(x).replace(/\s+/g, '').toLowerCase(); });
      if (hd.indexOf('영어') >= 0 && hd.indexOf('한글') >= 0) { hi = i; idx = HEAD.map(function (c) { return hd.indexOf(c.toLowerCase()); }); break; }
    }
    if (hi < 0) throw new Error('첫 줄에 열 이름(ID, Lesson, 묶음, 한글, 영어 …)이 있어야 해요.');
    if (idx[1] < 0) throw new Error('‘Lesson’ 열이 있어야 해요.');
    return rows.slice(hi + 1).map(function (r) { return idx.map(function (j) { return j < 0 ? '' : String(r[j] == null ? '' : r[j]).trim(); }); })
      .filter(function (r) { return r[3] || r[4]; });
  }
  function importFile(f) {
    var isX = /\.xlsx$/i.test(f.name);
    (isX ? f.arrayBuffer().then(readXlsx) : f.text().then(parseCsv)).then(toRecords).then(function (recs) {
      if (!recs.length) throw new Error('문장이 없어요.');
      var parts = {}; recs.forEach(function (r) { var k = partName(String(r[1]).replace(/^lesson\s*/i, '')); parts[k] = (parts[k] || 0) + 1; });
      var m = document.createElement('div'); m.className = 'modal';
      m.innerHTML = '<div class="sheet"><b>' + esc(f.name) + '</b><div class="small muted" style="margin:6px 0 10px">' + recs.length + '문장 · ' + Object.keys(parts).map(function (k) { return esc(k) + ' (' + parts[k] + ')'; }).join(', ') + '</div>' +
        '<div class="small" style="background:var(--bg);border-radius:12px;padding:10px">예: ' + esc(recs[0][3]) + '<br><b>' + esc(recs[0][4]) + '</b></div>' +
        '<p class="small muted">같은 Lesson에 있던 문장은 이 파일 내용으로 바뀌어요. ID가 같은 문장은 mp3 음성을 그대로 써요. 파일에서 지운 문장은 음성도 같이 지워져요.</p><div class="err" id="ie"></div>' +
        '<div class="row"><button class="btn sec" id="i0">취소</button><button class="btn" id="i1">올리기</button></div></div>';
      document.body.appendChild(m);
      var ie = m.querySelector('#ie'), b1 = m.querySelector('#i1'), force = false;
      m.querySelector('#i0').onclick = function () { m.remove(); };
      b1.onclick = function () {
        b1.disabled = true; b1.textContent = '올리는 중…';
        call('adminImport', { pin: S.pin, rows: recs, ignoreProblems: force }).then(function (d) {
          if (d.problems) { force = true; b1.disabled = false; b1.textContent = '문제 있는 줄은 빼고 올리기'; ie.innerHTML = esc(d.problemCount + '줄에 문제가 있어요: ') + d.problems.slice(0, 5).map(esc).join('<br>'); return; }
          AD = d.state; m.remove(); toast(d.imported + '문장을 올렸어요'); render();
        }).catch(function (e) { b1.disabled = false; b1.textContent = '올리기'; ie.textContent = e.message; });
      };
    }).catch(function (e) { toast(e.message, 5000); });
  }

  // ---------- 시작 ----------
  try { history.replaceState({ s: 'entry' }, ''); } catch (e) { }
  render();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () { });
  window.__app = { S: S, stampAnim: stampAnim, go: go, render: render, judge: judge, tok: tok, splitSegs: splitSegs, mp3Frames: mp3Frames, mp3Slice: mp3Slice, buildXlsx: buildXlsx, readXlsx: readXlsx, toRecords: toRecords, decodeBlob: decodeBlob, costCalc: costCalc };
})();
