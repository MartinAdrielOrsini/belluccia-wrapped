(() => {
  const D = window.WRAPPED;
  const $ = (s) => document.querySelector(s);
  const app = $("#app");
  const deck = $("#deck");
  const pack = $("#pack");
  const strip = $("#pack-strip");
  const table = $("#table");
  const hint = $("#hint");
  const rankLabel = $("#rank-label");
  const revealText = $("#reveal-text");
  const sparklesEl = $("#sparkles");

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
          <div class="mystery"></div>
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
      el.className = "card" + (w.revelacion ? " is-mystery" : "");
      el.innerHTML = cardHTML(w);
      el.dataset.i = i;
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
      el.classList.toggle("current", k === 0);
      el.style.transform = k === 0 ? "" : `translate(${k * 7}px, ${k * 8}px)`;
    });
  }

  /* ---------------- Estados ---------------- */
  function setState(s) { app.dataset.state = s; }

  function reset() {
    timers.forEach(clearTimeout); timers = [];
    idx = 0; busy = false;
    app.className = "app" + (muted ? " muted" : "");
    strip.style.transform = "";
    revealText.innerHTML = "";
    sparklesEl.innerHTML = "";
    rankLabel.textContent = "";
    buildDeck();
    layoutDeck();
    setState("intro");
    hint.innerHTML = "";
    requestAnimationFrame(() => requestAnimationFrame(() => app.classList.add("ready")));
    later(toPack, 3000);
  }

  function toPack() {
    if (app.dataset.state !== "intro") return;
    setState("pack");
    hint.innerHTML = `Desliza para abrir<span class="asmr">*momento ASMR*</span>`;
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
    const w = works[idx];
    const el = cards[idx];
    const last = idx === works.length - 1;
    layoutDeck();
    if (last && el.classList.contains("is-mystery")) {
      setLabel("");
      hint.innerHTML = "Toca para revelar tu N.º1";
    } else {
      setLabel(`N.º${w.puesto}`);
      hint.innerHTML = "Toca para dar vuelta<br>Desliza a la derecha para ir a la siguiente";
    }
  }

  function setLabel(t) {
    rankLabel.classList.add("swap");
    setTimeout(() => { rankLabel.textContent = t; rankLabel.classList.remove("swap"); }, 180);
  }

  function reveal() {
    const el = cards[idx];
    const w = works[idx];
    el.classList.remove("is-mystery");
    el.style.transform = "";
    el.classList.add("revealing");
    el.querySelector(".card-inner").addEventListener("animationend", () => el.classList.remove("revealing"), { once: true });
    sfx.chime();
    buzz([20, 40, 60]);
    setLabel(w.revelacion.titulo);
    revealText.innerHTML = w.revelacion.texto;
    app.classList.add("revealed");
    spawnSparkles();
  }

  function next(dir = 1) {
    if (busy) return;
    const el = cards[idx];
    if (el.classList.contains("is-mystery")) return reveal();
    busy = true;
    sfx.whoosh();
    buzz(8);
    el.classList.remove("dragging");
    el.style.transform = `translate(${dir * 140}%, -6%) rotate(${dir * 22}deg)`;
    el.style.opacity = "0";
    setTimeout(() => {
      el.classList.add("gone");
      busy = false;
      if (idx >= works.length - 1) return toOutro();
      idx++;
      showCard();
    }, 380);
  }

  function toOutro() {
    sparklesEl.innerHTML = "";
    setState("outro");
  }

  function flip() {
    const el = cards[idx];
    if (el.classList.contains("is-mystery")) return reveal();
    el.classList.toggle("flipped");
    sfx.flip();
    buzz(6);
  }

  function spawnSparkles() {
    sparklesEl.innerHTML = "";
    const r = deck.getBoundingClientRect();
    const a = app.getBoundingClientRect();
    const pts = [[-.06, .08], [1.04, .18], [.9, -.04], [-.08, .62], [1.06, .78], [.15, 1.03], [.82, 1.05], [.5, -.06], [-.04, .95]];
    pts.forEach(([x, y], i) => {
      const s = document.createElement("span");
      s.className = "sparkle";
      s.style.left = `${r.left - a.left + r.width * x}px`;
      s.style.top = `${r.top - a.top + r.height * y}px`;
      s.style.animationDelay = `${i * 0.23}s`;
      const sc = 0.7 + Math.random() * 0.9;
      s.style.width = s.style.height = `${26 * sc}px`;
      sparklesEl.appendChild(s);
    });
  }

  /* ---------------- Gestos ---------------- */
  let drag = null;

  table.addEventListener("pointerdown", (e) => {
    unlockAudio();
    askMotion();
    const st = app.dataset.state;
    if (busy || (st !== "pack" && st !== "cards")) return;
    drag = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, id: e.pointerId, st };
    table.setPointerCapture(e.pointerId);
    if (st === "cards") cards[idx].classList.add("dragging");
  });

  table.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag.dx = e.clientX - drag.x;
    drag.dy = e.clientY - drag.y;
    if (drag.st === "pack") {
      const p = Math.min(Math.abs(drag.dx) / 120, 1);
      strip.style.transform = `translate(${drag.dx * 0.35}px, ${-p * 10}px) rotate(${Math.sign(drag.dx) * p * -6}deg)`;
      if (Math.abs(drag.dx) > 110) { endDrag(); openPack(); }
    } else if (drag.st === "cards") {
      const el = cards[idx];
      if (el.classList.contains("is-mystery")) return;
      el.style.transform = `translate(${drag.dx}px, ${drag.dy * 0.25}px) rotate(${drag.dx * 0.05}deg)`;
    }
  });

  const endDrag = () => {
    if (drag && drag.st === "cards") cards[idx]?.classList.remove("dragging");
    drag = null;
  };

  table.addEventListener("pointerup", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { dx, dy, st } = drag;
    const moved = Math.hypot(dx, dy);
    endDrag();
    if (st === "pack") {
      if (moved < 8 || Math.abs(dx) > 60) openPack();
      else strip.style.transform = "";
      return;
    }
    if (Math.abs(dx) > 70) next(Math.sign(dx));
    else {
      const el = cards[idx];
      if (!el.classList.contains("is-mystery")) el.style.transform = "";
      if (moved < 10) flip();
    }
  });
  table.addEventListener("pointercancel", () => {
    if (drag && drag.st === "cards") cards[idx].style.transform = "";
    if (drag && drag.st === "pack") strip.style.transform = "";
    endDrag();
  });

  $("#intro").addEventListener("click", () => { unlockAudio(); askMotion(); toPack(); });
  $("#btn-restart").addEventListener("click", reset);
  $("#btn-replay").addEventListener("click", reset);
  $("#btn-next").addEventListener("click", () => next(1));
  $("#btn-share").addEventListener("click", async () => {
    const data = { title: document.title, text: "Mirá los mejores trabajos del año 💿", url: location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(location.href); $("#btn-share").textContent = "¡Link copiado!"; }
    } catch (_) {}
  });

  document.addEventListener("keydown", (e) => {
    const st = app.dataset.state;
    if (st === "intro") return toPack();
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
    // sin sensor: deriva suave para que el holo siempre se mueva
    const idle = Math.sin(t / 1800) * 12;
    cx += (tx + idle - cx) * 0.06;
    cy += (ty - idle * 0.6 - cy) * 0.06;
    app.style.setProperty("--mx", cx.toFixed(1) + "%");
    app.style.setProperty("--my", cy.toFixed(1) + "%");
    requestAnimationFrame(loop);
  })(0);

  /* ---------------- Sonido (sintetizado, sin archivos) ---------------- */
  let ctx = null;
  let muted = false;
  try { muted = localStorage.getItem("bw-muted") === "1"; } catch (_) {}
  app.classList.toggle("muted", muted);
  $("#btn-sound").addEventListener("click", () => {
    muted = !muted;
    app.classList.toggle("muted", muted);
    try { localStorage.setItem("bw-muted", muted ? "1" : "0"); } catch (_) {}
  });
  function unlockAudio() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) {} }
    if (ctx && ctx.state === "suspended") ctx.resume();
  }
  function noise(dur) {
    const b = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.3 ? 1 : 0.35);
    const s = ctx.createBufferSource(); s.buffer = b; return s;
  }
  const sfx = {
    tear() {
      if (muted || !ctx) return;
      const t = ctx.currentTime, src = noise(0.7);
      const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 0.8;
      f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(4500, t + 0.55);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.5, t + 0.04);
      for (let i = 1; i < 14; i++) g.gain.setValueAtTime(0.15 + Math.random() * 0.4, t + i * 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.68);
      src.connect(f).connect(g).connect(ctx.destination); src.start(t);
    },
    whoosh() {
      if (muted || !ctx) return;
      const t = ctx.currentTime, src = noise(0.3);
      const f = ctx.createBiquadFilter(); f.type = "lowpass";
      f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(2800, t + 0.25);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      src.connect(f).connect(g).connect(ctx.destination); src.start(t);
    },
    flip() {
      if (muted || !ctx) return;
      const t = ctx.currentTime, src = noise(0.08);
      const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 2000;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
      src.connect(f).connect(g).connect(ctx.destination); src.start(t);
    },
    chime() {
      if (muted || !ctx) return;
      const t = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((fr, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine"; o.frequency.value = fr;
        const s = t + i * 0.09;
        g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.14, s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s + 1.4);
        o.connect(g).connect(ctx.destination); o.start(s); o.stop(s + 1.5);
      });
    },
  };
  function buzz(p) { if (!muted && navigator.vibrate) try { navigator.vibrate(p); } catch (_) {} }

  // precarga de imágenes
  works.forEach((w) => { const i = new Image(); i.src = w.imagen; });

  reset();
})();
