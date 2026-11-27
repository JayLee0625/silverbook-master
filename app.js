/* 실버북 마스터 — 화면과 흐름 */
(function () {
  'use strict';
  var CFG = window.APP_CONFIG || {};
  var APP = '실버북 마스터';
  var app = document.getElementById('app');
  var S = { coach: '', pin: '', boot: null, home: null, part: null, sess: null, screen: 'entry', tab: 'sen', mode: 'l', mp3: null, edit: null };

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
    call('attempt', saveQ[0]).then(function () { saveQ.shift(); saving = false; pump(); })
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
    if ((st === 'part' && !S.part) || (st === 'home' && !S.coach)) st = S.coach ? 'home' : 'entry';
    if ((st === 'admin' || st === 'mp3' || st === 'edit' || st === 'bulk') && !AD) st = 'entry';
    if (st === 'mp3' && !S.mp3) st = 'admin';
    if (st === 'bulk' && !S.bulk) st = 'admin';
    if (st === 'edit' && !S.edit) st = 'admin';
    S.screen = st; stopAll(); render();
  });
  function render() {
    var f = { entry: vEntry, home: vHome, part: vPart, practice: vPractice, done: vDone, admin: vAdmin, mp3: vMp3, edit: vEdit, bulk: vBulk }[S.screen] || vEntry;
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
        S.coach = r.name; S.home = r;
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
  function refreshHome() { call('home', { coach: S.coach }).then(function (r) { S.home = r; if (S.screen === 'home') render(); }).catch(function () { }); }
  function vHome() {
    var H = S.home || { parts: [], today: 0, goal: 20 }, done = H.today >= H.goal;
    var h = '<div class="top">' + logo(36) + '<h1>' + esc(S.coach) + ' 코치님</h1><button class="ib" id="out" aria-label="나가기">' + IC.out + '</button></div>';
    h += '<div class="card today"><div style="flex:1"><div class="small muted">오늘 연습한 문장</div><div class="num">' + H.today + ' <small>/ ' + H.goal + '</small></div>' +
      '<div class="bar"><i style="width:' + Math.min(100, Math.round(H.today / Math.max(1, H.goal) * 100)) + '%;background:var(--amber)"></i></div></div>' + (done ? stamp() : '') + '</div>';
    if (done) h += '<button class="btn sec" id="cert" style="margin:-4px 0 14px">인증 문구 복사</button>';
    if (!H.parts.length) h += '<div class="card empty">아직 올라온 Lesson이 없어요.</div>';
    H.parts.forEach(function (p) {
      h += '<button class="card part" data-p="' + esc(p.key) + '"><h3>' + esc(partName(p.key)) + '</h3>' +
        '<div class="small muted">' + p.count + '문장' + (p.groups && p.groups.length ? ' · ' + p.groups.length + '묶음' : '') + (p.wrong ? ' · 다시 볼 문장 ' + p.wrong : '') + '</div>' +
        '<div class="mbar"><span>듣고 따라</span><div class="bar"><i style="width:' + Math.round(p.okL / Math.max(1, p.count) * 100) + '%"></i></div><b>' + p.okL + '</b></div>' +
        '<div class="mbar"><span>한글 보고</span><div class="bar"><i style="width:' + Math.round(p.okK / Math.max(1, p.count) * 100) + '%;background:var(--amber)"></i></div><b>' + p.okK + '</b></div></button>';
    });
    app.innerHTML = h;
    document.getElementById('out').onclick = function () { S.coach = ''; S.home = null; S.part = null; S.sess = null; go('entry'); };
    if (done) document.getElementById('cert').onclick = copyCert;
    each('[data-p]', function (b) { b.onclick = function () { openPart(b.getAttribute('data-p')); }; });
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
  function start(items, title) {
    if (!items.length) return toast('연습할 문장이 없어요.');
    S.sess = { items: items, i: 0, res: [], title: title, mode: S.mode, st: null };
    newItem(); go('practice');
  }
  function newItem() { S.sess.st = { mode: 'ask', hint: 0, tries: 0, j: null, show: false, played: false }; }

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
  function stopAll() { stopPlay(); stopListen(true); }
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
  function sttOn() { return HAS_MIC && S.part && S.part.stt && S.part.stt.on; }
  function sttOffNote() {
    var r = S.part && S.part.stt && S.part.stt.reason;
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
    var Q = S.sess, s = curS(), st = Q.st, n = Q.items.length, L = Q.mode === 'l';
    var h = '<div class="top"><button class="ib" id="bk" aria-label="그만하기">' + IC.close + '</button><div class="pbar"><i style="width:' + Math.round(Q.i / n * 100) + '%"></i></div><span class="small muted" style="flex:none;font-weight:700">' + (Q.i + 1) + ' / ' + n + '</span></div>';
    h += kakaoBar();
    h += '<div class="card"><div class="tags" style="margin-top:0"><span class="tag">' + esc(groupName(s.g)) + '</span><span class="tag soft">' + (L ? '듣고 따라 말하기' : '한글 보고 말하기') + '</span>' + (isWrong(s, Q.mode) ? '<span class="pill bad" style="height:22px">다시 볼 문장</span>' : '') + '</div>';
    if (L) {
      h += '<div class="listen"><button class="big" id="lp" aria-label="원어민 듣기">' + IC.ear + '</button><div style="flex:1;min-width:0"><div class="lt">잘 듣고 따라 말해 보세요</div><div class="small muted">큰 버튼을 누르면 다시 들어요</div></div><button class="chip" id="lslow">' + IC.slow + '천천히</button></div>';
      if (st.show && st.mode !== 'result' && st.mode !== 'peek') h += '<div class="en" style="margin-top:12px">' + esc(s.en) + '</div><div class="said">' + esc(s.ko) + '</div>';
    } else {
      h += '<div class="ko">' + esc(s.ko || '(한글 뜻이 아직 없어요)') + '</div><div class="hintline" id="hl">' + hintHtml(s, st.hint) + '</div>';
    }
    if (st.mode === 'ask' || st.mode === 'listen' || st.mode === 'busy') {
      if (sttOn()) {
        h += '<div class="micwrap"><button class="mic' + (st.mode === 'listen' ? ' rec' : '') + '" id="mic" aria-label="말하기"' + (st.mode === 'busy' ? ' disabled' : '') + '><span class="lvl" id="lvl"></span>' + (st.mode === 'listen' ? IC.stop : (st.mode === 'busy' ? '<span class="spin"></span>' : IC.mic)) + '</button>' +
          '<div class="live" id="live">' + (st.mode === 'listen' ? '듣고 있어요… 다 말하면 저절로 멈춰요' : st.mode === 'busy' ? '내가 말한 문장을 글자로 바꾸는 중…' : (st.msg ? esc(st.msg) : (L ? '듣고 나서 버튼을 누르고 따라 말해 보세요' : '버튼을 누르고 영어로 말해 보세요'))) + '</div></div>';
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
        (st.practiceOnly ? '<button class="btn sec" id="again" style="margin-top:14px">' + IC.mic + '다시 말하기</button><div class="small muted" style="margin:14px 2px 8px">정답을 먼저 봤어요. 처음 말했을 때 맞혔나요?</div><div class="nav"><button class="btn bad" id="selfX">틀렸어요</button><button class="btn" id="selfO">맞혔어요</button></div>'
          : '<div class="nav"><button class="btn sec" id="again">' + IC.mic + '다시 말하기</button><button class="btn" id="nx">' + (Q.i + 1 < n ? '다음' : '결과 보기') + '</button></div>') + '</div>';
    } else { // peek: 정답 보고 스스로 채점
      h += '</div><div class="card"><div class="small muted" style="margin-bottom:4px">정답</div><div class="en">' + esc(s.en) + '</div>' + (L && s.ko ? '<div class="alt">' + esc(s.ko) + '</div>' : '') + altLine(s, s.en) +
        '<div class="subbtns"><button id="pl">' + IC.play + '원어민 듣기</button><button id="sl">' + IC.slow + '천천히</button></div>' +
        '<div class="small muted" style="margin:14px 2px 8px">말한 문장이 정답과 같았나요?</div>' +
        '<div class="nav"><button class="btn bad" id="selfX">틀렸어요</button><button class="btn" id="selfO">맞혔어요</button></div>' +
        (sttOn() ? '<button class="btn sec" id="again" style="margin-top:8px">' + IC.mic + '정답 보고 따라 말해 보기</button>' : '') + '</div>';
    }
    app.innerHTML = h;
    document.getElementById('bk').onclick = function () { if (Q.res.length) finish(); else history.back(); };
    var mic = document.getElementById('mic');
    if (mic) mic.onclick = function () { if (st.mode === 'listen') stopListen(false); else if (st.mode !== 'busy') doListen(); };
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
    if (ag) ag.onclick = function () { if (st.mode === 'peek') st.practiceOnly = true; st.mode = 'ask'; st.msg = ''; doListen(); };
    var nx = document.getElementById('nx');
    if (nx) nx.onclick = next;
    var so = document.getElementById('selfO'), sx = document.getElementById('selfX');
    if (so) so.onclick = function () { record(s, 'O', '', null, 'self'); next(); };
    if (sx) sx.onclick = function () { record(s, 'X', '', null, 'self'); next(); };
    // 듣고 따라 말하기는 문장이 나오면 원어민 소리를 한 번 들려줘요
    if (L && lp && st.mode === 'ask' && !st.played) { st.played = true; playSentence(s, 1, lp, true); }
    else getAudio(s.file).catch(function () { }); // 미리 받아 두기
    var nxt = Q.items[Q.i + 1]; if (nxt) setTimeout(function () { getAudio(nxt.file).catch(function () { }); }, 800);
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
      return processRec(R);
    }).then(function (pcm) {
      if (!pcm || S.screen !== 'practice' || curS() !== s) return;
      return call('recognize', { coach: S.coach, id: s.id, audio: pcm.b64, hint: hintsOf(s) }).then(function (r) {
        if (S.screen !== 'practice' || curS() !== s) return;
        if (r.stt) S.part.stt = r.stt;
        if (r.off) { st.mode = 'ask'; st.msg = ''; render(); toast(r.off === 'limit' ? '이번 달 음성 인식 사용 한도를 다 써서 스스로 채점으로 바뀌었어요.' : '음성 인식이 꺼져 있어서 스스로 채점으로 바뀌었어요.', 4000); return; }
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
    if (S.part && S.part.todayKeys && S.part.todayKeys.indexOf(k) < 0) { S.part.todayKeys.push(k); S.part.today++; if (S.home) S.home.today = Math.max(S.home.today, S.part.today); }
    queueSave({ coach: S.coach, id: s.id, mode: mode, result: v, said: said, score: score, how: how });
  }
  function next() {
    var Q = S.sess;
    if (Q.i + 1 >= Q.items.length) return finish();
    Q.i++; newItem(); stopAll(); render(); window.scrollTo(0, 0);
  }
  function finish() { stopAll(); go('done'); }

  // ---------- 결과 ----------
  function vDone() {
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
  function toPart() { S.sess = null; if (S.part) go('part'); else go('home'); refreshHome(); }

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
    h += '<div class="tabs">' + [['sen', '문장'], ['tts', '음성·설정'], ['use', '사용량'], ['coach', '코치']].map(function (t) { return '<button data-t="' + t[0] + '" class="' + (S.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>';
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
    } else {
      h += '<div class="card"><b>코치 추가</b><div class="row" style="margin-top:10px"><input id="cn" placeholder="이름"><button class="btn sm" id="addC" style="flex:none">추가</button></div></div>';
      h += '<div class="card" style="padding:6px 16px">' + (AD.coaches.length ? AD.coaches.map(function (c) { return '<div class="sl"><span class="tx">' + esc(c) + '</span><button class="btn sm sec" style="flex:none" data-rc="' + esc(c) + '">삭제</button></div>'; }).join('') : '<div class="empty">등록된 코치가 없어요.</div>') + '</div>';
    }
    app.innerHTML = h;
    document.getElementById('out').onclick = function () { S.pin = ''; ss('pin', null); AD = null; S.use = null; go('entry'); };
    each('[data-t]', function (b) { b.onclick = function () { S.tab = b.getAttribute('data-t'); if (S.tab === 'use') S.use = null; render(); }; });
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
    } else {
      document.getElementById('addC').onclick = function () { var v = document.getElementById('cn').value.trim(); if (v) done(call('adminCoach', { pin: S.pin, add: v }), '추가했어요'); };
      document.getElementById('cn').onkeydown = function (e) { if (e.key === 'Enter') document.getElementById('addC').click(); };
      each('[data-rc]', function (b) { b.onclick = function () { confirmBox(b.getAttribute('data-rc') + ' 코치를 삭제할까요? (연습 기록은 남아요)', '삭제', function () { done(call('adminCoach', { pin: S.pin, remove: b.getAttribute('data-rc') })); }); }; });
    }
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
  window.__app = { S: S, go: go, render: render, judge: judge, tok: tok, splitSegs: splitSegs, mp3Frames: mp3Frames, mp3Slice: mp3Slice, buildXlsx: buildXlsx, readXlsx: readXlsx, toRecords: toRecords, decodeBlob: decodeBlob, costCalc: costCalc };
})();
