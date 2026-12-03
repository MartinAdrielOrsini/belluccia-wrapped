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

  // Orden de aparición: el mismo que en data.js
  const works = [...D.trabajos];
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
  $("#pack-com").textContent = D.sobre.comision || "";
  buildOutroTitle(D.cierre.titulo);
  $("#outro-text").innerHTML = D.cierre.texto;
  document.title = `${cap(D.brand)} Wrapped ${D.year}`;

  function cap(s) { return s.charAt(0) + s.slice(1).toLowerCase(); }
  function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

  /* ---------------- Cartas ---------------- */
  const ARROW = `<svg viewBox="0 0 24 24"><path d="M7 17L17 7M9 7h8v8" /></svg>`;
  function stat(s) {
    return `<div class="stat"><div class="stat-label">${esc(s.label)}</div><div class="stat-value">${esc(s.valor)}${s.sufijo ? `<small>${esc(s.sufijo)}</small>` : ""}</div></div>`;
  }
  function spine(w) {
    return `<div class="spine">
      <span class="mark"></span>
      <span class="words"><span class="w1">${esc(D.brand)}</span><span class="w2">WRAPPED${esc(D.year)}</span></span>
      <span class="small">TOP TRABAJO N.º${w.numero}</span>
      <span class="tick"></span>
      <span class="code">${esc(D.comi || w.poder)}</span>
    </div>`;
  }
  const layers = (side) => `<div class="rim"></div><div class="bg"><div class="dust"></div><div class="sheen"></div><div class="spine-edge"></div><div class="spine-panel"></div></div>`;
  function cardHTML(w) {
    const link = w.link
      ? `<a class="card-link" href="${esc(w.link.url)}" target="_blank" rel="noopener">${esc(w.link.texto)} ${ARROW}</a>`
      : "";
    return `
      <div class="card-inner">
        <div class="face front">
          ${layers()}
          ${spine(w)}
          <div class="photo"><img src="${esc(w.imagen)}" alt="${esc(w.titulo)}" draggable="false"></div>
          <div class="bottom">
            <div class="card-title">${esc(w.titulo)}</div>
            <div class="author">${authorHTML(w.autor)}</div>
            <div class="rule"></div>
            <div class="stats">${w.frente.map(stat).join("")}</div>
          </div>
        </div>
        <div class="face back${w.link ? " has-link" : ""}">
          ${layers()}
          ${spine(w)}
          <div class="content">
            <div class="title-box"><div class="card-title">${esc(w.titulo)}</div></div>
            <div class="rule"></div>
            <div class="stats">${w.dorso.map(stat).join("")}</div>
            <div class="bottom-row">
              <img src="${esc(w.imagen)}" alt="" draggable="false">
              <div>
                <div class="stat-label">${esc(w.destacado.label)}</div>
                <div class="hv">${esc(w.destacado.valor)}</div>
                ${link}
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }
  // Varios nombres separados por "—": cada nombre no se corta, y el guion
  // que queda al principio o al final de un renglón se oculta.
  function authorHTML(a) {
    return a.split(/\s*—\s*/).map((n) => `<span class="nm" style="white-space:nowrap">${esc(n)}</span>`)
      .join('<span class="sep">&nbsp;—</span> ');
  }
  function hideEdgeSeparators(a) {
    a.querySelectorAll(".sep").forEach((sp) => {
      sp.style.visibility = "";
      const prev = sp.previousElementSibling, next = sp.nextElementSibling;
      if (next && prev && next.offsetTop > prev.offsetTop + 2) sp.style.visibility = "hidden";
    });
  }
  let ghosts = [];
  function buildDeck() {
    deck.innerHTML = "";
    ghosts = [3, 2, 1].map((k) => {
      const g = document.createElement("div");
      g.className = `ghost k${k}`;
      g.style.setProperty("--k", k);
      deck.appendChild(g);
      return g;
    });
    cards = works.map((w) => {
      const el = document.createElement("div");
      el.className = "card";
      el.innerHTML = cardHTML(w);
      deck.appendChild(el);
      return el;
    });
  }
  // Todas las cartas quedan en el mismo lugar (nada se corre al pasar);
  // las capas fijas de atrás dan la sensación de mazo.
  function layoutDeck() {
    cards.forEach((el, j) => {
      const k = j - idx;
      if (k < 0) return;
      el.style.zIndex = 100 - k;
      el.style.transform = "";
      el.classList.toggle("gone", k > 1);
    });
    // las capas de atrás muestran solo las cartas que realmente quedan
    const left = cards.length - 1 - idx;
    ghosts.forEach((g) => g.classList.toggle("off", Number(g.style.getPropertyValue("--k")) > left));
  }

  // Ajusta títulos y nombres para que entren: títulos sin cortar palabras,
  // nombres en 2 renglones como máximo.
  function fitText() {
    const cw = deck.offsetWidth;
    if (!cw) return;
    cards.forEach((el) => {
      el.querySelectorAll(".card-title").forEach((t) => {
        const back = !!t.closest(".back");
        let fs = cw * (back ? 0.19 : 0.165);
        const min = cw * 0.1;
        t.style.fontSize = fs + "px";
        while (t.scrollWidth > t.clientWidth + 1 && fs > min) { fs -= 1; t.style.fontSize = fs + "px"; }
        if (back) { // en el dorso, máximo 2 renglones
          while (t.offsetHeight > fs * 0.88 * 2 + 4 && fs > min) { fs -= 1; t.style.fontSize = fs + "px"; }
        }
      });
      el.querySelectorAll(".author").forEach((a) => {
        let fs = cw * 0.042;
        a.style.fontSize = fs + "px";
        while (a.offsetHeight > fs * 1.22 * 2 + 2 && fs > cw * 0.026) { fs -= 0.5; a.style.fontSize = fs + "px"; }
        hideEdgeSeparators(a);
      });
    });
  }
  window.addEventListener("resize", fitText);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitText);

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
    confetti.stop();
    $("#outro-sparkles").innerHTML = "";
    strip.style.transform = "";
    pack.style.transform = "";
    rankLabel.textContent = "";
    hint.innerHTML = "";
    buildDeck();
    layoutDeck();
    fitText();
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
    later(() => sfx.whoosh(), 1450); // las cartas salen del sobre
    later(() => { busy = false; setState("cards"); showCard(); }, 2300);
  }

  function showCard() {
    layoutDeck();
    setLabel(`N.º${works[idx].numero}`);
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
    el.style.transform = `translate(${dir * 160}%, -6%) rotate(${dir * 22}deg)`;
    el.style.opacity = "0";
    setTimeout(() => {
      el.classList.add("gone");
      el.style.visibility = "hidden";
      busy = false;
      if (idx >= works.length - 1) return playOutro();
      idx++;
      showCard();
    }, 380);
  }

  function flip() {
    cards[idx].classList.toggle("flipped");
    sfx.flip();
    buzz(6);
  }


  /* ---------------- Cierre animado ---------------- */
  function buildOutroTitle(text) {
    const h = $("#outro-title");
    h.innerHTML = "";
    let i = 0;
    text.split(" ").forEach((word, wi) => {
      if (wi) h.appendChild(document.createTextNode(" "));
      const w = document.createElement("span");
      w.className = "w";
      [...word].forEach((c) => {
        const ch = document.createElement("span");
        ch.className = "ch";
        ch.textContent = c;
        ch.style.setProperty("--i", i++);
        w.appendChild(ch);
      });
      h.appendChild(w);
    });
  }
  // cada letra lleva el degradé holográfico alineado al título completo
  function alignTitleGradient() {
    const h = $("#outro-title");
    // offsetLeft/Top ignoran las transformaciones de la animación
    h.style.setProperty("--tw", `${h.offsetWidth}px`);
    h.style.setProperty("--th", `${h.offsetHeight}px`);
    h.querySelectorAll(".ch").forEach((ch) => {
      ch.style.setProperty("--x", `${ch.offsetLeft}px`);
      ch.style.setProperty("--y", `${ch.offsetTop}px`);
    });
  }
  window.addEventListener("resize", () => { if (app.dataset.state === "outro") alignTitleGradient(); });

  function playOutro() {
    setState("outro");
    alignTitleGradient();
    requestAnimationFrame(() => {
      app.classList.add("outro-play");
      sfx.chime();
      buzz([20, 40, 60]);
    });
    later(() => {
      const t = $("#outro-title").getBoundingClientRect();
      const a = app.getBoundingClientRect();
      confetti.burst(t.left - a.left + t.width / 2, t.top - a.top + t.height / 2);
      sfx.pop();
    }, 750);
    later(() => {
      const box = $("#outro-sparkles");
      const t = $("#outro-title").getBoundingClientRect();
      const a = app.getBoundingClientRect();
      const pts = [[-.08, .1], [1.06, .2], [.9, -.15], [-.05, .85], [1.04, .95], [.45, -.22], [.2, 1.15]];
      box.innerHTML = "";
      pts.forEach(([x, y], i) => {
        const sp = document.createElement("span");
        sp.className = "sparkle";
        sp.style.left = `${t.left - a.left + t.width * x}px`;
        sp.style.top = `${t.top - a.top + t.height * y}px`;
        sp.style.animationDelay = `${i * 0.27}s`;
        const sc = 0.7 + Math.random() * 0.8;
        sp.style.width = sp.style.height = `${26 * sc}px`;
        box.appendChild(sp);
      });
    }, 1300);
  }

  const confetti = (() => {
    const cv = $("#confetti");
    const g = cv.getContext("2d");
    const colors = ["#f7d98f", "#c8f5e0", "#9fdcff", "#c9b5ff", "#ffc4ea", "#8f7dff", "#ffffff", "#b9ffd8"];
    let parts = [], raf = 0, w = 0, h = 0, dpr = 1, drizzleUntil = 0;
    function size() {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width; h = r.height;
      cv.width = w * dpr; cv.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function make(x, y, vx, vy) {
      const strip = Math.random() < 0.35;
      return { x, y, vx, vy, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .35,
        tilt: Math.random() * 6.28, vt: .08 + Math.random() * .12,
        w: strip ? 3 + Math.random() * 2 : 6 + Math.random() * 6,
        h: strip ? 12 + Math.random() * 8 : 4 + Math.random() * 5,
        c: colors[(Math.random() * colors.length) | 0], life: 0 };
    }
    function tick(now) {
      g.clearRect(0, 0, w, h);
      if (now < drizzleUntil && Math.random() < 0.5) parts.push(make(Math.random() * w, -10, (Math.random() - .5) * 1.5, 1 + Math.random() * 2));
      parts.forEach((p) => {
        p.vy += 0.22; p.vx *= 0.985; p.vy *= 0.985;
        p.vx += Math.sin(p.tilt) * 0.06;
        p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.tilt += p.vt; p.life++;
        g.save();
        g.translate(p.x, p.y); g.rotate(p.rot); g.scale(1, Math.cos(p.tilt));
        g.fillStyle = p.c;
        g.globalAlpha = Math.min(1, 2 - p.life / 160);
        g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        g.restore();
      });
      parts = parts.filter((p) => p.y < h + 30 && p.life < 320);
      if (parts.length || now < drizzleUntil) raf = requestAnimationFrame(tick);
      else { g.clearRect(0, 0, w, h); raf = 0; }
    }
    return {
      burst(x, y) {
        size();
        for (let i = 0; i < 140; i++) {
          const ang = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.5;
          const sp = 6 + Math.random() * 11;
          parts.push(make(x, y, Math.cos(ang) * sp, Math.sin(ang) * sp));
        }
        drizzleUntil = performance.now() + 3500;
        if (!raf) raf = requestAnimationFrame(tick);
      },
      stop() { parts = []; drizzleUntil = 0; if (raf) cancelAnimationFrame(raf); raf = 0; g.clearRect(0, 0, cv.width, cv.height); },
    };
  })();

  /* ---------------- Gestos ---------------- */
  let drag = null;

  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a")) return; // los botones de link de las cartas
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
  // Sensor del celu: toma como "centro" la posición en que lo tenés y la va
  // reacomodando despacio; con ~18° de inclinación ya llega al máximo.
  let g0 = null, b0 = null, sensor = false;
  window.addEventListener("deviceorientation", (e) => {
    if (e.gamma == null) return;
    const g = e.gamma, b = e.beta == null ? 45 : e.beta;
    if (g0 === null) { g0 = g; b0 = b; }
    g0 += (g - g0) * 0.004; b0 += (b - b0) * 0.004;
    sensor = true;
    tx = 50 + Math.max(-18, Math.min(18, g - g0)) * (50 / 18);
    ty = 50 + Math.max(-18, Math.min(18, b - b0)) * (50 / 18);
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
    const k = sensor ? 0.16 : 0.06; // con sensor responde más rápido
    cx += (tx + (sensor ? idle * 0.3 : idle) - cx) * k;
    cy += (ty - (sensor ? idle * 0.18 : idle * 0.6) - cy) * k;
    app.style.setProperty("--mx", cx.toFixed(1) + "%");
    app.style.setProperty("--my", cy.toFixed(1) + "%");
    const clamp01 = (v) => Math.max(0, Math.min(1, v));
    app.style.setProperty("--mxn", clamp01(cx / 100).toFixed(3));
    app.style.setProperty("--myn", clamp01(cy / 100).toFixed(3));
    // inclinación del sobre según el celu
    const dx = clamp01(cx / 100) - 0.5, dy = clamp01(cy / 100) - 0.5;
    const mag = Math.hypot(dx, dy);
    app.style.setProperty("--tilt", mag < 0.002 ? "0 0 1 0deg" : `${(-dy / mag).toFixed(3)} ${(dx / mag).toFixed(3)} 0 ${(mag * 44).toFixed(2)}deg`);
    // reflejo del stamping: pasa cada ~3,6 s (más rápido al principio del ciclo) y las bandas derivan solas
    const ph = (t % 3600) / 3600;
    app.style.setProperty("--sw", (ph < 0.55 ? (1 - Math.cos((ph / 0.55) * Math.PI)) / 2 : 1).toFixed(3));
    app.style.setProperty("--sw2", ((Math.sin(t / 2300) + 1) / 2).toFixed(3));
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
    chime() {
      if (!ok()) return;
      const t = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((fr, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine"; o.frequency.value = fr;
        const s = t + 0.2 + i * 0.08;
        g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.16, s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s + 1.6);
        o.connect(g).connect(master); o.start(s); o.stop(s + 1.7);
      });
    },
    pop() {
      if (!ok()) return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(140, t + 0.12);
      g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      o.connect(g).connect(master); o.start(t); o.stop(t + 0.16);
      const n = noise(0.5), f = ctx.createBiquadFilter(), ng = ctx.createGain();
      f.type = "highpass"; f.frequency.value = 3000;
      ng.gain.setValueAtTime(0.12, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      n.connect(f).connect(ng).connect(master); n.start(t);
    },
  };
  function buzz(p) { if (!muted && navigator.vibrate) try { navigator.vibrate(p); } catch (_) {} }

  /* ---------------- Sin zoom en el celu ----------------
     Safari en iPhone ignora "user-scalable=no": bloqueamos el doble toque
     y el zoom con dos dedos a mano. Los toques simples siguen igual. */
  let lastTouchEnd = 0;
  document.addEventListener("touchend", (e) => {
    const now = Date.now();
    if (now - lastTouchEnd < 350 && !e.target.closest("a")) e.preventDefault();
    lastTouchEnd = now;
  }, { passive: false });
  document.addEventListener("dblclick", (e) => e.preventDefault(), { passive: false });
  ["gesturestart", "gesturechange", "gestureend"].forEach((ev) =>
    document.addEventListener(ev, (e) => e.preventDefault(), { passive: false })
  );
  document.addEventListener("touchmove", (e) => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });

  works.forEach((w) => { const i = new Image(); i.src = w.imagen; });

  reset();
})();
