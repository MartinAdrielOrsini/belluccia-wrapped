(() => {
  const D = window.WRAPPED;
  const $ = (s) => document.querySelector(s);
  const app = $("#app");
  const stage = $("#stage");
  const deck = $("#deck");
  const pack = $("#pack");
  const strip = $("#pack-strip");
  const table = $("#table");
  const hint = $("#hint");
  const rankLabel = $("#rank-label");

  const INTRO_MS = 4500; // tiempo que la intro queda quieta antes de que asome el sobre
  const PEEK_PX = 130;   // cuánto asoma el sobre por abajo

  // Orden de aparición: del puesto más bajo al 1
  const works = [...D.trabajos].sort((a, b) => b.puesto - a.puesto);
  let cards = [];
  let idx = 0;
  let busy = false;
  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  /* ---------------- Textos ---------------- */
  $("#intro-l1").textContent = D.intro.linea1;
  $("#intro-num").textContent = D.intro.destacado;
  $("#intro-sub").textContent = D.intro.sub;
  $("#pack-title").innerHTML = D.sobre.titulo.join("<br>");
  $("#pack-spine").textContent = `${D.brand} WRAPPED${D.year}`;
  $("#pack-foot").textContent = D.sobre.pie;
  $("#pack-num").textContent = D.sobre.numeracion;
  $("#outro-title").textContent = D.cierre.titulo;
  $("#outro-text").innerHTML = D.cierre.texto;
  document.title = `${cap(D.brand)} Wrapped ${D.year}`;

  function cap(s) { return s.charAt(0) + s.slice(1).toLowerCase(); }
  function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

  /* ---------------- Cartas ---------------- */
  function stat(s) {
    return `<div class="stat"><div class="stat-label">${esc(s.label)}</div><div class="stat-value">${esc(s.valor)}${s.sufijo ? `<small>${esc(s.sufijo)}</small>` : ""}</div></div>`;
  }
  function spine(w) {
    return `<div class="spine">
      <span class="mark">B</span>
      <span class="spine-word">${esc(D.brand)} WRAPPED${esc(D.year)}</span>
      <span class="spine-small">TOP TRABAJO N.º${w.puesto}</span>
      <span class="spine-code">${esc(w.codigo || "")}</span>
    </div>`;
  }
  function cardHTML(w) {
    const long = w.titulo.length > 16 ? " long" : "";
    return `
      <div class="card-inner">
        <div class="face front">
          <div class="holo"></div><div class="body"></div>
          ${spine(w)}
          <div class="content">
            <div class="photo"><img src="${esc(w.imagen)}" alt="${esc(w.titulo)}" draggable="false"></div>
            <div class="bottom">
              <div class="author">${esc(w.autor)}</div>
              <div class="card-title${long}">${esc(w.titulo)}</div>
              <div class="rule"></div>
              <div class="stats">${w.frente.map(stat).join("")}</div>
            </div>
          </div>
        </div>
        <div class="face back">
          <div class="holo"></div><div class="body"></div>
          ${spine(w)}
          <div class="content">
            <div class="card-title">${esc(w.titulo)}</div>
            <div class="rule"></div>
            <div class="stats">${w.dorso.map(stat).join("")}</div>
            <div class="highlight">
              <img src="${esc(w.imagen)}" alt="" draggable="false">
              <div><div class="stat-label">${esc(w.destacado.label)}</div><div class="hv">${esc(w.destacado.valor)}</div></div>
            </div>
          </div>
        </div>
      </div>`;
  }
  function buildDeck() {
    deck.innerHTML = "";
    cards = works.map((w, i) => {
      const el = document.createElement("div");
      el.className = "card";
      el.innerHTML = cardHTML(w);
      deck.appendChild(el);
      return el;
    });
  }
  function layoutDeck() {
    cards.forEach((el, j) => {
      const k = j - idx;
      if (k < 0) return;
      el.style.zIndex = 100 - k;
      el.classList.toggle("gone", k > 3);
      el.style.transform = k === 0 ? "" : `translate(${k * 7}px, ${k * 8}px)`;
    });
  }

  /* ---------------- Posición del sobre asomando ---------------- */
  function measurePeek() {
    const a = app.getBoundingClientRect();
    const t = table.getBoundingClientRect();
    const ph = pack.offsetHeight;
    const restTop = t.top + t.height / 2 - ph / 2; // arriba del sobre cuando está centrado
    const peekY = a.bottom - PEEK_PX - restTop;
    app.style.setProperty("--peek-y", `${Math.round(peekY)}px`);
    return peekY;
  }
  window.addEventListener("resize", measurePeek);

  /* ---------------- Estados ---------------- */
  function setState(s) { app.dataset.state = s; }

  function reset() {
    timers.forEach(clearTimeout); timers = [];
    idx = 0; busy = false;
    app.className = "app" + (muted ? " muted" : "");
    strip.style.transform = "";
    pack.style.transform = "";
    rankLabel.textContent = "";
    hint.innerHTML = "";
    buildDeck();
    layoutDeck();
    setState("intro");
    measurePeek();
    requestAnimationFrame(() => requestAnimationFrame(() => app.classList.add("ready")));
    later(toPeek, INTRO_MS);
  }

  function toPeek() {
    if (app.dataset.state !== "intro") return;
    measurePeek();
    setState("peek");
  }

  function toPack() {
    if (app.dataset.state !== "peek") return;
    pack.style.transform = "";
    setState("pack");
    sfx.whoosh();
    later(() => {
      if (app.dataset.state === "pack") hint.innerHTML = `Deslizá para abrir<span class="asmr">*momento ASMR*</span>`;
    }, 700);
  }

  function openPack() {
    if (busy || app.dataset.state !== "pack") return;
    busy = true;
    strip.style.transform = "";
    app.classList.add("opening");
    hint.innerHTML = "";
    sfx.tear();
    buzz([12, 30, 12, 30, 20]);
    later(() => app.classList.add("opened"), 650);
    later(() => { busy = false; setState("cards"); showCard(); }, 1700);
  }

  function showCard() {
    layoutDeck();
    setLabel(`N.º${works[idx].puesto}`);
    hint.innerHTML = "Tocá para dar vuelta<br>Deslizá a la derecha para ir a la siguiente";
  }

  function setLabel(t) {
    rankLabel.classList.add("swap");
    setTimeout(() => { rankLabel.textContent = t; rankLabel.classList.remove("swap"); }, 180);
  }

  function next(dir = 1) {
    if (busy) return;
    const el = cards[idx];
    busy = true;
    sfx.whoosh();
    buzz(8);
    el.classList.remove("dragging");
    el.style.transform = `translate(${dir * 140}%, -6%) rotate(${dir * 22}deg)`;
    el.style.opacity = "0";
    setTimeout(() => {
      el.classList.add("gone");
      busy = false;
      if (idx >= works.length - 1) return setState("outro");
      idx++;
      showCard();
    }, 380);
  }

  function flip() {
    cards[idx].classList.toggle("flipped");
    sfx.flip();
    buzz(6);
  }

  /* ---------------- Gestos ---------------- */
  let drag = null;

  stage.addEventListener("pointerdown", (e) => {
    const st = app.dataset.state;
    if (busy || !["peek", "pack", "cards"].includes(st)) return;
    drag = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, id: e.pointerId, st };
    stage.setPointerCapture(e.pointerId);
    if (st === "cards") cards[idx].classList.add("dragging");
    if (st === "peek") { pack.classList.add("dragging"); app.classList.add("dragging-pack"); }
  });

  stage.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag.dx = e.clientX - drag.x;
    drag.dy = e.clientY - drag.y;
    if (drag.st === "peek") {
      const peekY = parseFloat(getComputedStyle(app).getPropertyValue("--peek-y")) || 0;
      const dy = Math.min(0, drag.dy);
      pack.style.transform = `translateY(${peekY + dy}px)`;
      if (dy < -120) { finishDrag(); toPack(); }
    } else if (drag.st === "pack") {
      const p = Math.min(Math.abs(drag.dx) / 120, 1);
      strip.style.transform = `translate(${drag.dx * 0.35}px, ${-p * 10}px) rotate(${Math.sign(drag.dx) * p * -6}deg)`;
      if (Math.abs(drag.dx) > 110) { finishDrag(); openPack(); }
    } else if (drag.st === "cards") {
      cards[idx].style.transform = `translate(${drag.dx}px, ${drag.dy * 0.25}px) rotate(${drag.dx * 0.05}deg)`;
    }
  });

  function finishDrag() {
    if (!drag) return;
    if (drag.st === "cards") cards[idx]?.classList.remove("dragging");
    if (drag.st === "peek") { pack.classList.remove("dragging"); app.classList.remove("dragging-pack"); }
    drag = null;
  }

  stage.addEventListener("pointerup", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { dx, dy, st } = drag;
    const moved = Math.hypot(dx, dy);
    finishDrag();
    if (st === "peek") {
      if (dy < -50 || moved < 8) toPack();
      else pack.style.transform = "";
      return;
    }
    if (st === "pack") {
      if (moved < 8 || Math.abs(dx) > 60) openPack();
      else strip.style.transform = "";
      return;
    }
    if (Math.abs(dx) > 70) next(Math.sign(dx));
    else {
      cards[idx].style.transform = "";
      if (moved < 10) flip();
    }
  });
  stage.addEventListener("pointercancel", () => {
    if (!drag) return;
    if (drag.st === "cards") cards[idx].style.transform = "";
    if (drag.st === "pack") strip.style.transform = "";
    if (drag.st === "peek") pack.style.transform = "";
    finishDrag();
  });

  $("#btn-restart").addEventListener("click", reset);
  $("#btn-replay").addEventListener("click", reset);

  document.addEventListener("keydown", (e) => {
    unlockAudio();
    const st = app.dataset.state;
    if (st === "intro") return;
    if (st === "peek") return toPack();
    if (st === "pack" && (e.key === "Enter" || e.key === " " || e.key.startsWith("Arrow"))) return openPack();
    if (st === "cards") {
      if (e.key === "ArrowRight") next(1);
      else if (e.key === "ArrowLeft") next(-1);
      else if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); }
    }
  });

  /* ---------------- Brillo holográfico ---------------- */
  let tx = 50, ty = 50, cx = 50, cy = 50;
  app.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" && !drag) return;
    const r = app.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width) * 100;
    ty = ((e.clientY - r.top) / r.height) * 100;
  });
  window.addEventListener("deviceorientation", (e) => {
    if (e.gamma == null) return;
    tx = 50 + Math.max(-45, Math.min(45, e.gamma)) * 1.1;
    ty = 50 + Math.max(-45, Math.min(45, (e.beta || 45) - 45)) * 1.1;
  });
  let motionAsked = false;
  function askMotion() {
    if (motionAsked) return;
    motionAsked = true;
    const DOE = window.DeviceOrientationEvent;
    if (DOE && typeof DOE.requestPermission === "function") DOE.requestPermission().catch(() => {});
  }
  (function loop(t) {
    const idle = Math.sin(t / 1800) * 12;
    cx += (tx + idle - cx) * 0.06;
    cy += (ty - idle * 0.6 - cy) * 0.06;
    app.style.setProperty("--mx", cx.toFixed(1) + "%");
    app.style.setProperty("--my", cy.toFixed(1) + "%");
    requestAnimationFrame(loop);
  })(0);

  /* ================================================================
     AUDIO
     En iPhone el audio web queda mudo si el celular está en silencio
     o si el contexto no se "desbloquea" dentro de un toque real.
     Por eso: se desbloquea en touchend/click, se reproduce un buffer
     vacío, se pide la sesión de audio "playback" y se arranca un
     <audio> silencioso que saca al teléfono del modo "ambient".
     ================================================================ */
  const MUSIC_URL = "audio/fiesta.mp3";
  const MUSIC_LOOP_SEC = (16 * 4 * 60) / 124; // 16 compases a 124 BPM
  const MUSIC_VOL = 0.32;

  let ctx = null, master = null, musicGain = null, musicSrc = null, musicBuf = null;
  let musicBytes = fetch(MUSIC_URL).then((r) => r.arrayBuffer()).catch(() => null);
  let unlocked = false;
  let muted = false;
  try { muted = localStorage.getItem("bw-muted") === "1"; } catch (_) {}
  app.classList.toggle("muted", muted);

  // WAV silencioso de 0.1s para el truco del <audio>
  const silentAudio = (() => {
    const sr = 8000, n = 800, b = new ArrayBuffer(44 + n * 2), v = new DataView(b);
    const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVE"); w(12, "fmt ");
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    w(36, "data"); v.setUint32(40, n * 2, true);
    const a = new Audio(URL.createObjectURL(new Blob([b], { type: "audio/wav" })));
    a.loop = true; a.setAttribute("playsinline", ""); a.preload = "auto";
    return a;
  })();

  function unlockAudio() {
    askMotion();
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (_) {}
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
        master = ctx.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ctx.destination);
        musicGain = ctx.createGain(); musicGain.gain.value = 0; musicGain.connect(master);
      } catch (_) { return; }
    }
    if (ctx.state !== "running") ctx.resume().catch(() => {});
    if (!unlocked) {
      unlocked = true;
      const b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource();
      s.buffer = b; s.connect(ctx.destination); s.start(0);
      silentAudio.play().catch(() => {});
      startMusic();
    }
  }
  ["touchend", "click", "pointerup", "keydown"].forEach((ev) =>
    document.addEventListener(ev, unlockAudio, { capture: true, passive: true })
  );

  async function startMusic() {
    if (musicSrc) return;
    try {
      if (!musicBuf) {
        const bytes = await musicBytes;
        if (!bytes) return;
        musicBuf = await new Promise((ok, ko) => ctx.decodeAudioData(bytes.slice(0), ok, ko));
      }
      // el mp3 trae unos milisegundos de silencio al principio: buscamos el primer golpe
      const ch = musicBuf.getChannelData(0);
      let off = 0;
      for (let i = 0; i < Math.min(ch.length, musicBuf.sampleRate * 0.2); i++) if (Math.abs(ch[i]) > 0.02) { off = i; break; }
      const start = off / musicBuf.sampleRate;
      const src = ctx.createBufferSource();
      src.buffer = musicBuf;
      src.loop = true;
      src.loopStart = start;
      src.loopEnd = Math.min(musicBuf.duration, start + MUSIC_LOOP_SEC);
      src.connect(musicGain);
      src.start(0, start);
      musicSrc = src;
      const t = ctx.currentTime;
      musicGain.gain.cancelScheduledValues(t);
      musicGain.gain.setValueAtTime(0, t);
      musicGain.gain.linearRampToValueAtTime(MUSIC_VOL, t + 2.5);
    } catch (_) {}
  }

  $("#btn-sound").addEventListener("click", () => {
    muted = !muted;
    app.classList.toggle("muted", muted);
    try { localStorage.setItem("bw-muted", muted ? "1" : "0"); } catch (_) {}
    if (master) master.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.08);
  });

  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {});
    else ctx.resume().catch(() => {});
  });

  function noise(dur) {
    const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.3 ? 1 : 0.35);
    const s = ctx.createBufferSource(); s.buffer = b; return s;
  }
  const ok = () => ctx && ctx.state === "running";
  const sfx = {
    tear() {
      if (!ok()) return;
      const t = ctx.currentTime, src = noise(0.7);
      const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 0.8;
      f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(4500, t + 0.55);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.6, t + 0.04);
      for (let i = 1; i < 14; i++) g.gain.setValueAtTime(0.2 + Math.random() * 0.45, t + i * 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.68);
      src.connect(f).connect(g).connect(master); src.start(t);
    },
    whoosh() {
      if (!ok()) return;
      const t = ctx.currentTime, src = noise(0.3);
      const f = ctx.createBiquadFilter(); f.type = "lowpass";
      f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(2800, t + 0.25);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      src.connect(f).connect(g).connect(master); src.start(t);
    },
    flip() {
      if (!ok()) return;
      const t = ctx.currentTime, src = noise(0.08);
      const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 2000;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.3, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
      src.connect(f).connect(g).connect(master); src.start(t);
    },
  };
  function buzz(p) { if (!muted && navigator.vibrate) try { navigator.vibrate(p); } catch (_) {} }

  works.forEach((w) => { const i = new Image(); i.src = w.imagen; });

  reset();
})();
