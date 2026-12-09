/* ==========================================================================
   วิทยาศาสตร์กายภาพ ม.5 เล่ม 2 — บทที่ 5 พฤติกรรมของเสียง
   Interactive Engine: KaTeX, Calculators, 3 Canvas Simulators + Web Audio, 20-Item Quiz
   ========================================================================== */

(function () {
  "use strict";

  const SOUND_SPEED = 340; // m/s มาตรฐานในห้องเรียนสำหรับ Simulator

  /* ------------------------------------------------------------------------
     1. KaTeX Rendering Helper
     ------------------------------------------------------------------------ */
  function renderMath(targetElement) {
    if (typeof window.renderMathInElement !== "function") return;
    window.renderMathInElement(targetElement || document.body, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\[", right: "\\]", display: true },
        { left: "$", right: "$", display: false },
        { left: "\\(", right: "\\)", display: false }
      ],
      throwOnError: false,
      strict: false
    });
  }

  /* ------------------------------------------------------------------------
     2. Navigation, Progress Bar, ScrollSpy & Mobile Drawer
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const progressEl = document.getElementById("reading-progress");
    const backToTopBtn = document.getElementById("back-to-top");
    const layoutShell = document.getElementById("layout-shell");
    const sidebar = document.getElementById("sidebar");
    const menuBtn = document.getElementById("mobile-menu-btn");
    const sidebarCloseBtn = document.getElementById("sidebar-close-btn");
    const navLinks = Array.from(document.querySelectorAll(".sidebar .nav-link"));
    const allSidebarAnchors = Array.from(document.querySelectorAll(".sidebar a[href^='#']"));
    const toggleBtns = Array.from(document.querySelectorAll(".nav-toggle-btn"));

    function setDesktopCollapsed(collapsed) {
      if (!layoutShell || !menuBtn) return;
      layoutShell.classList.toggle("sidebar-collapsed", collapsed);
      menuBtn.setAttribute("aria-expanded", String(!collapsed));
      menuBtn.textContent = collapsed ? "☰ แสดงสารบัญ" : "☰ ซ่อนสารบัญ";
    }

    function setMobileOpen(open) {
      if (!sidebar || !menuBtn) return;
      sidebar.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
    }

    if (menuBtn && sidebar && layoutShell) {
      // Sync initial button label for screen size
      if (window.innerWidth <= 1024) {
        menuBtn.textContent = "☰ สารบัญ";
        menuBtn.setAttribute("aria-expanded", "false");
      } else {
        menuBtn.textContent = "☰ ซ่อนสารบัญ";
        menuBtn.setAttribute("aria-expanded", "true");
      }

      menuBtn.addEventListener("click", () => {
        if (window.innerWidth <= 1024) {
          setMobileOpen(!sidebar.classList.contains("open"));
        } else {
          setDesktopCollapsed(!layoutShell.classList.contains("sidebar-collapsed"));
        }
      });

      if (sidebarCloseBtn) {
        sidebarCloseBtn.addEventListener("click", () => {
          if (window.innerWidth <= 1024) {
            setMobileOpen(false);
          } else {
            setDesktopCollapsed(true);
          }
        });
      }

      allSidebarAnchors.forEach((link) => {
        link.addEventListener("click", () => {
          if (window.innerWidth <= 1024) {
            setMobileOpen(false);
          }
        });
      });

      document.addEventListener("click", (ev) => {
        if (
          window.innerWidth <= 1024 &&
          sidebar.classList.contains("open") &&
          !sidebar.contains(ev.target) &&
          !menuBtn.contains(ev.target)
        ) {
          setMobileOpen(false);
        }
      });

      window.addEventListener("resize", () => {
        if (window.innerWidth <= 1024) {
          menuBtn.textContent = "☰ สารบัญ";
          menuBtn.setAttribute("aria-expanded", String(sidebar.classList.contains("open")));
        } else {
          const collapsed = layoutShell.classList.contains("sidebar-collapsed");
          menuBtn.textContent = collapsed ? "☰ แสดงสารบัญ" : "☰ ซ่อนสารบัญ";
          menuBtn.setAttribute("aria-expanded", String(!collapsed));
        }
      });
    }

    toggleBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-target");
        const sublist = targetId ? document.getElementById(targetId) : null;
        if (!sublist) return;
        const collapsed = sublist.classList.toggle("collapsed");
        btn.setAttribute("aria-expanded", String(!collapsed));
        btn.textContent = collapsed ? "▸" : "▾";
      });
    });

    if (backToTopBtn) {
      backToTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    const sectionIds = ["overview", "module-1", "module-2", "module-3", "module-4", "module-5", "module-quiz"];
    const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

    function onScroll() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

      if (progressEl) progressEl.style.width = pct.toFixed(1) + "%";
      if (backToTopBtn) backToTopBtn.classList.toggle("visible", scrollTop > 420);

      let currentId = sectionIds[0];
      const offset = 140;
      for (const sec of sections) {
        if (sec.offsetTop - offset <= scrollTop) {
          currentId = sec.id;
        }
      }
      navLinks.forEach((lnk) => {
        const href = lnk.getAttribute("href");
        lnk.classList.toggle("active", href === "#" + currentId);
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ------------------------------------------------------------------------
     3. Interactive Mini-Calculators
     ------------------------------------------------------------------------ */
  function initCalculators() {
    // Calculator 1: Sound speed & Echo
    const tempSlider = document.getElementById("calc-temp");
    const freqSlider = document.getElementById("calc-freq-wave");
    const tempVal = document.getElementById("calc-temp-val");
    const freqVal = document.getElementById("calc-freq-wave-val");
    const outApprox = document.getElementById("out-speed-approx");
    const outExact = document.getElementById("out-speed-exact");
    const outLambda = document.getElementById("out-wavelength");
    const outEcho = document.getElementById("out-echo-dist");

    function updateWaveCalc() {
      if (!tempSlider || !freqSlider) return;
      const t = Number(tempSlider.value);
      const f = Number(freqSlider.value);
      const vApprox = 331 + 0.6 * t;
      const vExact = 331 * Math.sqrt(1 + t / 273);
      const lambda = vApprox / f;
      const dMin = 0.05 * vApprox;

      tempVal.textContent = t + " °C";
      freqVal.textContent = f.toLocaleString("th-TH") + " Hz";
      outApprox.textContent = vApprox.toFixed(1) + " m/s";
      outExact.textContent = vExact.toFixed(1) + " m/s";
      outLambda.textContent = lambda.toFixed(3) + " m";
      outEcho.textContent = dMin.toFixed(2) + " m";
    }

    if (tempSlider && freqSlider) {
      tempSlider.addEventListener("input", updateWaveCalc);
      freqSlider.addEventListener("input", updateWaveCalc);
      updateWaveCalc();
    }

    // Calculator 2: Sound Intensity & dB
    const powSlider = document.getElementById("calc-power");
    const distSlider = document.getElementById("calc-dist");
    const powVal = document.getElementById("calc-power-val");
    const distVal = document.getElementById("calc-dist-val");
    const outArea = document.getElementById("out-area");
    const outI = document.getElementById("out-intensity");
    const outDb = document.getElementById("out-db");
    const outSafety = document.getElementById("out-safety");

    function formatScientificHtml(num) {
      if (num === 0) return "0";
      const exp = Math.floor(Math.log10(Math.abs(num)));
      const mant = num / Math.pow(10, exp);
      return mant.toFixed(2) + " × 10<sup>" + exp + "</sup> W/m²";
    }

    function updateIntensityCalc() {
      if (!powSlider || !distSlider) return;
      const exp = Number(powSlider.value);
      const P = Math.pow(10, exp);
      const R = Number(distSlider.value);
      const area = 4 * Math.PI * R * R;
      const I = P / area;
      const beta = 10 * Math.log10(I / 1e-12);

      powVal.textContent = P >= 1 ? P.toFixed(2) + " W" : P.toExponential(2) + " W";
      distVal.textContent = R.toFixed(1) + " m";
      outArea.textContent = area.toLocaleString("th-TH", { maximumFractionDigits: 1 }) + " m²";
      outI.innerHTML = formatScientificHtml(I);
      outDb.textContent = beta.toFixed(1) + " dB";

      if (beta < 0) {
        outSafety.textContent = "เบากว่าขีดเริ่มการได้ยิน";
      } else if (beta <= 80) {
        outSafety.textContent = "ปลอดภัยต่อการได้ยิน";
      } else if (beta < 120) {
        outSafety.textContent = "ควรจำกัดเวลา / ใส่ที่ครอบหู";
      } else {
        outSafety.textContent = "อันตราย! เกินขีดเริ่มความเจ็บปวด";
      }
    }

    if (powSlider && distSlider) {
      powSlider.addEventListener("input", updateIntensityCalc);
      distSlider.addEventListener("input", updateIntensityCalc);
      updateIntensityCalc();
    }
  }

  /* ------------------------------------------------------------------------
     4. Shared Web Audio Context Helper
     ------------------------------------------------------------------------ */
  let sharedAudioCtx = null;
  function getAudioContext() {
    if (!sharedAudioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) sharedAudioCtx = new Ctx();
    }
    if (sharedAudioCtx && sharedAudioCtx.state === "suspended") {
      sharedAudioCtx.resume();
    }
    return sharedAudioCtx;
  }

  /* ------------------------------------------------------------------------
     5. Simulator 1: Air Column Resonance Simulator
     ------------------------------------------------------------------------ */
  function initResonanceSimulator() {
    const canvas = document.getElementById("resonance-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const lenSlider = document.getElementById("res-length");
    const freqSlider = document.getElementById("res-freq");
    const typeSelect = document.getElementById("res-type");
    const audioBtn = document.getElementById("res-audio-btn");
    const snapBtn = document.getElementById("res-snap-btn");

    const lenVal = document.getElementById("res-length-val");
    const freqVal = document.getElementById("res-freq-val");
    const lambdaOut = document.getElementById("res-lambda-out");
    const ratioOut = document.getElementById("res-ratio-out");
    const strengthOut = document.getElementById("res-strength-out");
    const targetOut = document.getElementById("res-target-out");

    let phase = 0;
    let isAudioOn = false;
    let osc = null;
    let gainNode = null;

    function computeResonanceMetrics() {
      const L = Number(lenSlider.value);
      const f = Number(freqSlider.value);
      const pipeType = typeSelect.value;
      const lambda = SOUND_SPEED / f;

      let nExact, nearestN, targetL, diffRatio;
      if (pipeType === "closed") {
        // L = (2n - 1) * lambda / 4 => 4L/lambda = 2n - 1 (odd integer)
        const quarters = (4 * L) / lambda;
        nearestN = Math.max(1, Math.round((quarters + 1) / 2));
        nExact = 2 * nearestN - 1;
        targetL = (nExact * lambda) / 4;
        diffRatio = Math.abs(quarters - nExact);
      } else {
        // L = n * lambda / 2 => 2L/lambda = n (integer)
        const halves = (2 * L) / lambda;
        nearestN = Math.max(1, Math.round(halves));
        targetL = (nearestN * lambda) / 2;
        diffRatio = Math.abs(halves - nearestN);
      }

      // Resonance quality peak (sharpness)
      const strength = Math.exp(-Math.pow(diffRatio / 0.13, 2));
      return { L, f, pipeType, lambda, nearestN, targetL, strength };
    }

    function updateReadout(m) {
      lenVal.textContent = m.L.toFixed(3) + " m (" + (m.L * 100).toFixed(1) + " cm)";
      freqVal.textContent = m.f + " Hz";
      lambdaOut.textContent = m.lambda.toFixed(3) + " m";
      ratioOut.textContent = (m.L / m.lambda).toFixed(2) + " λ";

      const pct = Math.round(m.strength * 100);
      if (pct >= 88) {
        strengthOut.textContent = pct + "% — เกิดการสั่นพ้อง! (เสียงดังมาก)";
      } else if (pct >= 50) {
        strengthOut.textContent = pct + "% — ใกล้ตำแหน่งสั่นพ้อง";
      } else {
        strengthOut.textContent = pct + "% — ไม่เกิดการสั่นพ้อง";
      }

      targetOut.textContent = "L" + m.nearestN + " = " + m.targetL.toFixed(3) + " m (" + (m.targetL * 100).toFixed(1) + " cm)";

      if (isAudioOn && osc && gainNode && sharedAudioCtx) {
        osc.frequency.setTargetAtTime(m.f, sharedAudioCtx.currentTime, 0.02);
        const vol = 0.015 + 0.18 * m.strength;
        gainNode.gain.setTargetAtTime(vol, sharedAudioCtx.currentTime, 0.03);
      }
    }

    snapBtn.addEventListener("click", () => {
      const m = computeResonanceMetrics();
      const clamped = Math.min(1.0, Math.max(0.05, m.targetL));
      lenSlider.value = clamped.toFixed(3);
      updateReadout(computeResonanceMetrics());
    });

    audioBtn.addEventListener("click", () => {
      const ctxAudio = getAudioContext();
      if (!ctxAudio) return;
      if (!isAudioOn) {
        osc = ctxAudio.createOscillator();
        gainNode = ctxAudio.createGain();
        const m = computeResonanceMetrics();
        osc.type = "sine";
        osc.frequency.value = m.f;
        gainNode.gain.value = 0.015 + 0.18 * m.strength;
        osc.connect(gainNode).connect(ctxAudio.destination);
        osc.start();
        isAudioOn = true;
        audioBtn.textContent = "🔇 ปิดเสียงจำลอง";
        audioBtn.classList.remove("btn-secondary");
        audioBtn.classList.add("btn-primary");
      } else {
        if (osc) {
          osc.stop();
          osc.disconnect();
        }
        osc = null;
        gainNode = null;
        isAudioOn = false;
        audioBtn.textContent = "🔊 เปิดเสียงจำลอง";
        audioBtn.classList.remove("btn-primary");
        audioBtn.classList.add("btn-secondary");
      }
    });

    [lenSlider, freqSlider, typeSelect].forEach((el) => {
      el.addEventListener("input", () => updateReadout(computeResonanceMetrics()));
    });

    function draw() {
      const m = computeResonanceMetrics();
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Background
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, W, H);

      // Speaker on left
      const tubeLeft = 110;
      const maxTubePx = 650; // corresponds to 1.00 m
      const tubeTop = 85;
      const tubeH = 110;
      const tubeMidY = tubeTop + tubeH / 2;
      const colPx = m.L * maxTubePx;
      const tubeRight = tubeLeft + colPx;

      // Draw full outer tube reference (1.00 m tube)
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(tubeLeft, tubeTop, maxTubePx, tubeH);

      // Air column inside tube
      ctx.fillStyle = m.strength > 0.85 ? "#e0f2fe" : "#ffffff";
      ctx.fillRect(tubeLeft, tubeTop, colPx, tubeH);

      // If closed-one-end, draw water/piston from tubeRight to tubeLeft+maxTubePx
      if (m.pipeType === "closed") {
        ctx.fillStyle = "rgba(14, 165, 233, 0.35)";
        ctx.fillRect(tubeRight, tubeTop, maxTubePx - colPx, tubeH);
        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(tubeRight, tubeTop);
        ctx.lineTo(tubeRight, tubeTop + tubeH);
        ctx.stroke();

        ctx.fillStyle = "#0369a1";
        ctx.font = "600 13px Sarabun, sans-serif";
        ctx.textAlign = "center";
        if (maxTubePx - colPx > 60) {
          ctx.fillText("ระดับน้ำ (ปลายปิด)", tubeRight + (maxTubePx - colPx) / 2, tubeMidY + 5);
        }
      } else {
        // Open-open tube ends at tubeRight
        ctx.fillStyle = "#f1f5f9";
        ctx.fillRect(tubeRight, tubeTop, maxTubePx - colPx, tubeH);
      }

      // Tube outer walls along active length
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(tubeLeft, tubeTop);
      ctx.lineTo(tubeRight, tubeTop);
      ctx.moveTo(tubeLeft, tubeTop + tubeH);
      ctx.lineTo(tubeRight, tubeTop + tubeH);
      ctx.stroke();

      // Speaker cone vibrating at left
      const spkShift = Math.sin(phase) * (2 + 4 * m.strength);
      ctx.fillStyle = "#334155";
      ctx.fillRect(28, tubeMidY - 22, 24, 44);
      ctx.fillStyle = "#0284c7";
      ctx.beginPath();
      ctx.moveTo(52, tubeMidY - 20);
      ctx.lineTo(78 + spkShift, tubeMidY - 38);
      ctx.lineTo(78 + spkShift, tubeMidY + 38);
      ctx.lineTo(52, tubeMidY + 20);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.font = "700 12px Sarabun, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(m.f + " Hz", 55, tubeMidY + 58);

      // Standing wave visualization inside air column
      const k = (2 * Math.PI) / m.lambda;
      const amp = 14 + 32 * m.strength;
      const timeCos = Math.cos(phase);

      // Wave spatial factor:
      // Closed-1-end (water at x = L): node MUST be at x = L => sin(k * (L - x))
      // Open-2-ends: antinode at mouth x = 0 => cos(k * x)
      function waveShape(xMeters) {
        if (m.pipeType === "closed") {
          return Math.sin(k * (m.L - xMeters));
        }
        return Math.cos(k * xMeters);
      }

      // Envelope dashed
      ctx.strokeStyle = "rgba(220, 38, 38, 0.4)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      for (const sign of [1, -1]) {
        ctx.beginPath();
        for (let px = 0; px <= colPx; px += 3) {
          const xMeters = px / maxTubePx;
          const env = Math.abs(waveShape(xMeters)) * amp;
          const y = tubeMidY + sign * env;
          if (px === 0) ctx.moveTo(tubeLeft + px, y);
          else ctx.lineTo(tubeLeft + px, y);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Instantaneous wave
      ctx.strokeStyle = m.strength > 0.85 ? "#dc2626" : "#0284c7";
      ctx.lineWidth = 2.8;
      for (const sign of [1, -1]) {
        ctx.beginPath();
        for (let px = 0; px <= colPx; px += 2) {
          const xMeters = px / maxTubePx;
          const y = tubeMidY + sign * waveShape(xMeters) * amp * timeCos;
          if (px === 0) ctx.moveTo(tubeLeft + px, y);
          else ctx.lineTo(tubeLeft + px, y);
        }
        ctx.stroke();
      }

      // Draw longitudinal air particles oscillating along x
      const numParticles = Math.max(6, Math.floor(colPx / 18));
      ctx.fillStyle = "#0f766e";
      for (let i = 0; i <= numParticles; i++) {
        const pxBase = (i / numParticles) * colPx;
        const xMeters = pxBase / maxTubePx;
        const dx = waveShape(xMeters) * (4 + 8 * m.strength) * timeCos;
        ctx.beginPath();
        ctx.arc(tubeLeft + pxBase + dx, tubeMidY, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Mark Nodes (N) and Antinodes (A) accurately per boundary condition
      ctx.font = "700 13px Sarabun, sans-serif";
      ctx.textAlign = "center";

      if (m.pipeType === "closed") {
        // Nodes at x = L - n * lambda/2
        for (let distFromWater = 0; distFromWater <= m.L + 0.002; distFromWater += m.lambda / 2) {
          const xN = m.L - distFromWater;
          const px = tubeLeft + xN * maxTubePx;
          ctx.fillStyle = "#0f172a";
          ctx.beginPath();
          ctx.arc(px, tubeMidY, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillText("N", px, tubeTop - 10);
        }
        // Antinodes at x = L - (n + 0.5) * lambda/2
        for (let distFromWater = m.lambda / 4; distFromWater <= m.L + 0.002; distFromWater += m.lambda / 2) {
          const xA = m.L - distFromWater;
          const px = tubeLeft + xA * maxTubePx;
          ctx.fillStyle = "#dc2626";
          ctx.fillText("A", px, tubeTop - 10);
        }
      } else {
        for (let xA = 0; xA <= m.L + 0.005; xA += m.lambda / 2) {
          const px = tubeLeft + Math.min(xA, m.L) * maxTubePx;
          if (px <= tubeRight + 4) {
            ctx.fillStyle = "#dc2626";
            ctx.fillText("A", px, tubeTop - 10);
          }
        }
        for (let xN = m.lambda / 4; xN <= m.L + 0.005; xN += m.lambda / 2) {
          if (xN <= m.L + 0.01) {
            const px = tubeLeft + Math.min(xN, m.L) * maxTubePx;
            ctx.fillStyle = "#0f172a";
            ctx.beginPath();
            ctx.arc(px, tubeMidY, 4.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillText("N", px, tubeTop - 10);
          }
        }
      }

      // Length ruler below tube
      const rulerY = tubeTop + tubeH + 28;
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(tubeLeft, rulerY);
      ctx.lineTo(tubeRight, rulerY);
      ctx.moveTo(tubeLeft, rulerY - 6);
      ctx.lineTo(tubeLeft, rulerY + 6);
      ctx.moveTo(tubeRight, rulerY - 6);
      ctx.lineTo(tubeRight, rulerY + 6);
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.font = "700 13px Sarabun, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("ความยาวลำอากาศ L = " + m.L.toFixed(3) + " m", (tubeLeft + tubeRight) / 2, rulerY + 22);

      // Status banner at top
      ctx.fillStyle = m.strength >= 0.88 ? "#15803d" : "#475569";
      ctx.font = "700 15px Sarabun, sans-serif";
      ctx.textAlign = "left";
      const statusMsg =
        m.strength >= 0.88
          ? "🔊 สั่นพ้อง! (Resonance) ความถี่ธรรมชาติตรงกับ " + m.f + " Hz — เกิดเสียงดังสูงสุด"
          : "เลื่อนความยาวลำอากาศ L จนถึง " + m.targetL.toFixed(3) + " m เพื่อเกิดการสั่นพ้อง";
      ctx.fillText(statusMsg, 28, 32);

      // Resonance Meter Bar top right
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(620, 18, 190, 16);
      ctx.fillStyle = m.strength >= 0.88 ? "#16a34a" : "#0284c7";
      ctx.fillRect(620, 18, 190 * m.strength, 16);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1;
      ctx.strokeRect(620, 18, 190, 16);
      ctx.fillStyle = "#0f172a";
      ctx.font = "700 12px Sarabun, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText("ความดัง:", 612, 31);

      phase += 0.18;
      requestAnimationFrame(draw);
    }

    updateReadout(computeResonanceMetrics());
    requestAnimationFrame(draw);
  }

  /* ------------------------------------------------------------------------
     6. Simulator 2: Beat Frequency Simulator
     ------------------------------------------------------------------------ */
  function initBeatSimulator() {
    const canvas = document.getElementById("beat-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const f1Slider = document.getElementById("beat-f1");
    const f2Slider = document.getElementById("beat-f2");
    const speedSlider = document.getElementById("beat-speed");
    const f1Val = document.getElementById("beat-f1-val");
    const f2Val = document.getElementById("beat-f2-val");
    const speedVal = document.getElementById("beat-speed-val");
    const fbOut = document.getElementById("beat-fb-out");
    const tbOut = document.getElementById("beat-tb-out");
    const favgOut = document.getElementById("beat-favg-out");
    const statusOut = document.getElementById("beat-status-out");
    const pauseBtn = document.getElementById("beat-pause-btn");
    const audioBtn = document.getElementById("beat-audio-btn");
    const matchBtn = document.getElementById("beat-match-btn");

    let tShift = 0;
    let isPaused = false;
    let isAudioOn = false;
    let osc1 = null;
    let osc2 = null;
    let gainNode = null;

    function updateBeatReadout() {
      const f1 = Number(f1Slider.value);
      const f2 = Number(f2Slider.value);
      const fb = Math.abs(f1 - f2);
      const favg = (f1 + f2) / 2;

      f1Val.textContent = f1 + " Hz";
      f2Val.textContent = f2 + " Hz";
      if (speedSlider && speedVal) {
        speedVal.textContent = Number(speedSlider.value).toFixed(1) + "x";
      }
      fbOut.textContent = fb + " Hz (" + fb + " ครั้ง/วินาที)";
      tbOut.textContent = fb === 0 ? "∞ (ไม่มีบีต)" : (1 / fb).toFixed(3) + " s";
      favgOut.textContent = favg.toFixed(1) + " Hz";

      if (fb === 0) {
        statusOut.textContent = "ความถี่ตรงกัน (เสียงดังสม่ำเสมอ)";
      } else if (fb <= 10) {
        statusOut.textContent = "ได้ยินจังหวะดัง-ค่อยชัดเจน";
      } else {
        statusOut.textContent = "ความถี่ต่างมาก (แยกจังหวะไม่ทัน)";
      }

      if (isAudioOn && osc1 && osc2 && gainNode && sharedAudioCtx) {
        osc1.frequency.setTargetAtTime(f1, sharedAudioCtx.currentTime, 0.02);
        osc2.frequency.setTargetAtTime(f2, sharedAudioCtx.currentTime, 0.02);
        gainNode.gain.setTargetAtTime(isPaused ? 0 : 0.11, sharedAudioCtx.currentTime, 0.02);
      }
    }

    if (pauseBtn) {
      pauseBtn.addEventListener("click", () => {
        isPaused = !isPaused;
        pauseBtn.textContent = isPaused ? "▶ เล่นกราฟต่อ" : "⏸ หยุดกราฟ";
        pauseBtn.classList.toggle("btn-primary", !isPaused);
        pauseBtn.classList.toggle("btn-secondary", isPaused);
        updateBeatReadout();
      });
    }

    matchBtn.addEventListener("click", () => {
      f1Slider.value = "440";
      f2Slider.value = "440";
      updateBeatReadout();
    });

    audioBtn.addEventListener("click", () => {
      const ctxAudio = getAudioContext();
      if (!ctxAudio) return;
      if (!isAudioOn) {
        const f1 = Number(f1Slider.value);
        const f2 = Number(f2Slider.value);
        osc1 = ctxAudio.createOscillator();
        osc2 = ctxAudio.createOscillator();
        gainNode = ctxAudio.createGain();
        osc1.type = "sine";
        osc2.type = "sine";
        osc1.frequency.value = f1;
        osc2.frequency.value = f2;
        gainNode.gain.value = isPaused ? 0 : 0.11;
        osc1.connect(gainNode);
        osc2.connect(gainNode);
        gainNode.connect(ctxAudio.destination);
        osc1.start();
        osc2.start();
        isAudioOn = true;
        audioBtn.textContent = "🔇 ปิดเสียงสังเคราะห์";
        audioBtn.classList.remove("btn-secondary");
        audioBtn.classList.add("btn-primary");
      } else {
        if (osc1) { osc1.stop(); osc1.disconnect(); }
        if (osc2) { osc2.stop(); osc2.disconnect(); }
        osc1 = null;
        osc2 = null;
        gainNode = null;
        isAudioOn = false;
        audioBtn.textContent = "🔊 เปิดเสียงสังเคราะห์ 2 ความถี่";
        audioBtn.classList.remove("btn-primary");
        audioBtn.classList.add("btn-secondary");
      }
    });

    [f1Slider, f2Slider, speedSlider].filter(Boolean).forEach((el) => el.addEventListener("input", updateBeatReadout));

    function draw() {
      const f1 = Number(f1Slider.value);
      const f2 = Number(f2Slider.value);
      const speedScale = speedSlider ? Number(speedSlider.value) : 0.6;
      const fb = Math.abs(f1 - f2);
      const W = canvas.width;
      const H = canvas.height;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, W, H);

      const left = 152;
      const right = W - 25;
      const width = right - left;

      // Visual scaled carrier preserving exact beat count per 1.0 s window:
      // fVis1 around 26..46 Hz, and fVis2 - fVis1 === f2 - f1 exactly!
      const fVis1 = 26 + (f1 - 400) * 0.25;
      const fVis2 = fVis1 + (f2 - f1);

      const lanes = [
        { y: 54, amp: 23, color: "#0284c7", label: "คลื่นที่ 1 (" + f1 + " Hz)" },
        { y: 124, amp: 23, color: "#059669", label: "คลื่นที่ 2 (" + f2 + " Hz)" },
        { y: 226, amp: 27, color: "#dc2626", label: "คลื่นรวม (บีต " + fb + " Hz)" }
      ];

      // Grid lines every 0.2 s across 1.0 s
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 5; i++) {
        const gx = left + (i / 5) * width;
        ctx.beginPath();
        ctx.moveTo(gx, 22);
        ctx.lineTo(gx, H - 30);
        ctx.stroke();
        ctx.fillStyle = "#475569";
        ctx.font = "600 11px Sarabun, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText((i * 0.2).toFixed(1) + " s", gx, H - 12);
      }

      // Draw lane labels and centerlines
      lanes.forEach((ln) => {
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(left, ln.y);
        ctx.lineTo(right, ln.y);
        ctx.stroke();

        ctx.fillStyle = ln.color;
        ctx.font = "700 13px Sarabun, sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(ln.label, left - 12, ln.y + 4);
      });

      // Wave 1
      ctx.strokeStyle = lanes[0].color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 2) {
        const t = (x / width) * 1.0 + tShift;
        const y = lanes[0].y - lanes[0].amp * Math.sin(2 * Math.PI * fVis1 * t);
        if (x === 0) ctx.moveTo(left + x, y);
        else ctx.lineTo(left + x, y);
      }
      ctx.stroke();

      // Wave 2
      ctx.strokeStyle = lanes[1].color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 2) {
        const t = (x / width) * 1.0 + tShift;
        const y = lanes[1].y - lanes[1].amp * Math.sin(2 * Math.PI * fVis2 * t);
        if (x === 0) ctx.moveTo(left + x, y);
        else ctx.lineTo(left + x, y);
      }
      ctx.stroke();

      // Beat Envelope dashed lines on lane 3
      ctx.strokeStyle = "rgba(220, 38, 38, 0.38)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 4]);
      for (const sign of [1, -1]) {
        ctx.beginPath();
        for (let x = 0; x <= width; x += 2) {
          const t = (x / width) * 1.0 + tShift;
          const env = 2 * lanes[2].amp * Math.abs(Math.cos(Math.PI * (fVis1 - fVis2) * t));
          const y = lanes[2].y + sign * env;
          if (x === 0) ctx.moveTo(left + x, y);
          else ctx.lineTo(left + x, y);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Resultant Superposition Wave
      ctx.strokeStyle = lanes[2].color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 1.5) {
        const t = (x / width) * 1.0 + tShift;
        const sum = Math.sin(2 * Math.PI * fVis1 * t) + Math.sin(2 * Math.PI * fVis2 * t);
        const y = lanes[2].y - lanes[2].amp * sum;
        if (x === 0) ctx.moveTo(left + x, y);
        else ctx.lineTo(left + x, y);
      }
      ctx.stroke();

      // Status pill top right
      if (isPaused) {
        ctx.fillStyle = "#fef3c7";
        ctx.fillRect(right - 220, 6, 218, 22);
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 1;
        ctx.strokeRect(right - 220, 6, 218, 22);
        ctx.fillStyle = "#92400e";
        ctx.font = "700 12px Sarabun, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("⏸ หยุดกราฟเพื่อวิเคราะห์คลื่นรวม", right - 111, 21);
      }

      if (!isPaused) {
        tShift += 0.0022 * speedScale;
      }
      requestAnimationFrame(draw);
    }

    updateBeatReadout();
    requestAnimationFrame(draw);
  }

  /* ------------------------------------------------------------------------
     7. Simulator 3: Doppler Effect Visualizer
     ------------------------------------------------------------------------ */
  function initDopplerSimulator() {
    const canvas = document.getElementById("doppler-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const vsSlider = document.getElementById("dopp-vs");
    const fSlider = document.getElementById("dopp-f");
    const simSpeedSlider = document.getElementById("dopp-sim-speed");
    const vsVal = document.getElementById("dopp-vs-val");
    const fVal = document.getElementById("dopp-f-val");
    const simSpeedVal = document.getElementById("dopp-sim-speed-val");
    const frontOut = document.getElementById("dopp-front-out");
    const backOut = document.getElementById("dopp-back-out");
    const machOut = document.getElementById("dopp-mach-out");
    const ratioOut = document.getElementById("dopp-ratio-out");
    const pauseBtn = document.getElementById("dopp-pause-btn");
    const audioBtn = document.getElementById("dopp-audio-btn");
    const resetBtn = document.getElementById("dopp-reset-btn");

    const vPxPerFrame = 2.3; // pixel speed of sound in canvas at 1.0x
    const observerX = 430;
    const roadY = 170;

    let ambX = 70;
    let emitAccum = 0;
    let wavefronts = [];
    let isPaused = false;

    let isAudioOn = false;
    let osc = null;
    let gainNode = null;

    function resetSimulation() {
      ambX = 60;
      wavefronts = [];
      emitAccum = 0;
    }

    function getDopplerStats() {
      const vs = Number(vsSlider.value);
      const f = Number(fSlider.value);
      const simSpeed = simSpeedSlider ? Number(simSpeedSlider.value) : 1.0;
      const mach = vs / SOUND_SPEED;

      let fFrontText;
      if (vs < SOUND_SPEED) {
        const fFront = (f * SOUND_SPEED) / (SOUND_SPEED - vs);
        fFrontText = Math.round(fFront) + " Hz (เสียงแหลม)";
      } else {
        fFrontText = "คลื่นกระแทก (Sonic Boom)";
      }

      const fBack = (f * SOUND_SPEED) / (SOUND_SPEED + vs);
      const fBackText = Math.round(fBack) + " Hz (เสียงทุ้ม)";
      return { vs, f, simSpeed, mach, fFrontText, fBackText };
    }

    function updateDopplerReadout() {
      const s = getDopplerStats();
      vsVal.textContent = s.vs + " m/s (" + s.mach.toFixed(2) + " Mach)";
      fVal.textContent = s.f + " Hz";
      if (simSpeedVal) simSpeedVal.textContent = s.simSpeed.toFixed(1) + "x";
      frontOut.textContent = s.fFrontText;
      backOut.textContent = s.fBackText;

      if (s.mach < 1) {
        machOut.textContent = s.mach.toFixed(2) + " (ต่ำกว่าอัตราเร็วเสียง)";
      } else if (Math.abs(s.mach - 1) < 0.02) {
        machOut.textContent = "1.00 (กำแพงเสียง)";
      } else {
        machOut.textContent = s.mach.toFixed(2) + " (เหนือเสียง / คลื่นกระแทก)";
      }

      const lFront = Math.max(0, 1 - s.mach).toFixed(2);
      const lBack = (1 + s.mach).toFixed(2);
      ratioOut.textContent = lFront + " λ / " + lBack + " λ";

      if (isAudioOn && gainNode && sharedAudioCtx && isPaused) {
        gainNode.gain.setTargetAtTime(0, sharedAudioCtx.currentTime, 0.03);
      }
    }

    if (pauseBtn) {
      pauseBtn.addEventListener("click", () => {
        isPaused = !isPaused;
        pauseBtn.textContent = isPaused ? "▶ เล่นต่อ" : "⏸ หยุดภาพ";
        pauseBtn.classList.toggle("btn-primary", !isPaused);
        pauseBtn.classList.toggle("btn-secondary", isPaused);
        updateDopplerReadout();
      });
    }

    resetBtn.addEventListener("click", resetSimulation);

    audioBtn.addEventListener("click", () => {
      const ctxAudio = getAudioContext();
      if (!ctxAudio) return;
      if (!isAudioOn) {
        osc = ctxAudio.createOscillator();
        gainNode = ctxAudio.createGain();
        osc.type = "triangle";
        osc.frequency.value = Number(fSlider.value);
        gainNode.gain.value = isPaused ? 0 : 0.09;
        osc.connect(gainNode).connect(ctxAudio.destination);
        osc.start();
        isAudioOn = true;
        audioBtn.textContent = "🔇 ปิดเสียงไซเรนจำลอง";
        audioBtn.classList.remove("btn-secondary");
        audioBtn.classList.add("btn-primary");
      } else {
        if (osc) { osc.stop(); osc.disconnect(); }
        osc = null;
        gainNode = null;
        isAudioOn = false;
        audioBtn.textContent = "🔊 เปิดเสียงไซเรนจำลอง";
        audioBtn.classList.remove("btn-primary");
        audioBtn.classList.add("btn-secondary");
      }
    });

    [vsSlider, fSlider, simSpeedSlider].filter(Boolean).forEach((el) => el.addEventListener("input", updateDopplerReadout));

    function draw() {
      const s = getDopplerStats();
      const W = canvas.width;
      const H = canvas.height;

      // Advance ambulance and wavefronts only when not paused
      // Scale both source and sound expansion equally by simSpeed to preserve Mach geometry
      if (!isPaused) {
        const stepSound = vPxPerFrame * s.simSpeed;
        const stepAmb = s.mach * stepSound;
        ambX += stepAmb;
        if (ambX > W + 45) {
          ambX = -45;
          wavefronts = [];
          emitAccum = 0;
        }

        const emitEvery = Math.max(7, Math.round(7200 / s.f));
        emitAccum += s.simSpeed;
        if (emitAccum >= emitEvery) {
          wavefronts.push({ x: ambX, y: roadY, r: 2 });
          emitAccum -= emitEvery;
        }

        for (let i = wavefronts.length - 1; i >= 0; i--) {
          wavefronts[i].r += stepSound;
          if (wavefronts[i].r > 760) {
            wavefronts.splice(i, 1);
          }
        }
      }

      // Update Doppler shifted siren audio based on ambulance position vs observer
      if (isAudioOn && osc && gainNode && sharedAudioCtx) {
        if (isPaused) {
          gainNode.gain.setTargetAtTime(0, sharedAudioCtx.currentTime, 0.03);
        } else {
          let targetFreq = s.f;
          const dist = Math.abs(ambX - observerX);
          if (ambX < observerX - 8) {
            targetFreq = s.vs < SOUND_SPEED ? (s.f * SOUND_SPEED) / (SOUND_SPEED - s.vs) : s.f * 2.2;
          } else if (ambX > observerX + 8) {
            targetFreq = (s.f * SOUND_SPEED) / (SOUND_SPEED + s.vs);
          }
          const safeFreq = Math.min(2500, Math.max(120, targetFreq));
          osc.frequency.setTargetAtTime(safeFreq, sharedAudioCtx.currentTime, 0.04);
          const atten = Math.max(0.02, 0.14 * Math.exp(-dist / 420));
          gainNode.gain.setTargetAtTime(atten, sharedAudioCtx.currentTime, 0.05);
        }
      }

      // Render Background
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, W, H);

      // Road stripe
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(0, roadY + 14, W, 34);
      ctx.strokeStyle = "#94a3b8";
      ctx.setLineDash([16, 12]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, roadY + 31);
      ctx.lineTo(W, roadY + 31);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw Wavefronts
      wavefronts.forEach((wf) => {
        const alpha = Math.max(0.14, 1 - wf.r / 700);
        ctx.strokeStyle = "rgba(2, 132, 199, " + alpha.toFixed(2) + ")";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(wf.x, wf.y, wf.r, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Draw Mach Cone if supersonic (Ma > 1)
      if (s.mach > 1.02) {
        const sinTheta = 1 / s.mach;
        const tanTheta = sinTheta / Math.sqrt(1 - sinTheta * sinTheta);
        const backLen = 360;
        const dy = backLen * tanTheta;
        ctx.strokeStyle = "#dc2626";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(ambX, roadY);
        ctx.lineTo(ambX - backLen, roadY - dy);
        ctx.moveTo(ambX, roadY);
        ctx.lineTo(ambX - backLen, roadY + dy);
        ctx.stroke();

        ctx.fillStyle = "#dc2626";
        ctx.font = "700 13px Sarabun, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("แนวคลื่นกระแทก (Mach Cone)", Math.max(15, ambX - 240), 34);
      }

      // Draw Stationary Observer on road side
      ctx.fillStyle = "#0f766e";
      ctx.beginPath();
      ctx.arc(observerX, roadY + 56, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(observerX - 6, roadY + 67, 12, 24);
      ctx.fillStyle = "#0f172a";
      ctx.font = "700 13px Sarabun, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("ผู้สังเกต (อยู่นิ่ง)", observerX, roadY + 108);

      // Draw Ambulance
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 2.2;
      ctx.fillRect(ambX - 24, roadY - 12, 48, 24);
      ctx.strokeRect(ambX - 24, roadY - 12, 48, 24);
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(ambX - 6, roadY - 17, 12, 5);
      ctx.fillRect(ambX - 11, roadY - 3, 10, 4);
      ctx.fillRect(ambX - 8, roadY - 6, 4, 10);
      ctx.fillStyle = "#bae6fd";
      ctx.fillRect(ambX + 10, roadY - 8, 11, 9);
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(ambX - 12, roadY + 13, 5, 0, Math.PI * 2);
      ctx.arc(ambX + 12, roadY + 13, 5, 0, Math.PI * 2);
      ctx.fill();

      // State indicator relative to observer
      ctx.fillStyle = "#0f172a";
      ctx.font = "700 14px Sarabun, sans-serif";
      ctx.textAlign = "right";
      const relMsg = isPaused
        ? "⏸ หยุดภาพ — สังเกตระยะห่างหน้าคลื่นด้านหน้าและด้านหลัง"
        : s.vs === 0
        ? "แหล่งกำเนิดอยู่นิ่ง: ผู้ฟังได้ยินความถี่คงเดิม " + s.f + " Hz"
        : ambX < observerX
        ? "รถกำลังวิ่งเข้าหาผู้สังเกต → หน้าคลื่นอัดชิด (ความถี่สูงขึ้น)"
        : "รถวิ่งออกห่างผู้สังเกต → หน้าคลื่นห่างออก (ความถี่ต่ำลง)";
      ctx.fillText(relMsg, W - 20, 32);

      requestAnimationFrame(draw);
    }

    updateDopplerReadout();
    requestAnimationFrame(draw);
  }

  /* ------------------------------------------------------------------------
     8. Quiz Engine (2 Sets × 10 Questions = 20 Full Questions)
     ------------------------------------------------------------------------ */
  const QUIZ_SETS = {
    set1: {
      title: "ชุดที่ 1: มโนทัศน์และพฤติกรรมของเสียง",
      questions: [
        {
          q: "ในวันที่มีเมฆฝนฟ้าคะนอง บางครั้งผู้สังเกตบนพื้นดินมองเห็นแสงฟ้าแลบอย่างชัดเจน แต่กลับไม่ได้ยินเสียงฟ้าร้อง ปรากฏการณ์นี้เกิดจากพฤติกรรมใดของเสียงและด้วยสาเหตุใด",
          options: [
            "การสะท้อนของเสียง เนื่องจากเมฆฝนดูดกลืนพลังงานเสียงฟ้าร้องไว้ทั้งหมด",
            "การหักเหของเสียง เนื่องจากอากาศด้านบนมีอุณหภูมิต่ำกว่าด้านล่าง เสียงจึงเคลื่อนที่เร็วขึ้นและหักเหโค้งกลับขึ้นด้านบน",
            "การเลี้ยวเบนของเสียง เนื่องจากเสียงฟ้าร้องมีความยาวคลื่นสั้นกว่าแสงจึงอ้อมก้อนเมฆไม่ได้",
            "การแทรกสอดแบบหักล้างของคลื่นเสียงจากฟ้าแลบสองสายพร้อมกัน"
          ],
          answer: 1,
          explanation:
            "อ้างอิงหัวข้อ 5.1.2 (รูป 5.2): อากาศชั้นบนมีอุณหภูมิต่ำกว่าอากาศใกล้พื้นดิน ทำให้อัตราเร็วของคลื่นเสียง ($v \\approx 331 + 0.6t$) เพิ่มขึ้นเมื่อเดินทางจากด้านบนลงสู่ด้านล่าง เสียงฟ้าร้องจึงเกิด <strong>การหักเห</strong> เบนออกจากเส้นแนวฉาก (โค้งขึ้นด้านบน) จนข้ามศีรษะผู้สังเกตไป"
        },
        {
          q: "นักเรียนยืนอยู่นอกห้องเรียนที่ตำแหน่งด้านข้างประตูซึ่งมองไม่เห็นลำโพงที่วางอยู่กลางห้อง แต่ยังได้ยินเสียงจากลำโพงชัดเจน ข้อใดอธิบายเหตุการณ์นี้ได้ถูกต้องที่สุด",
          options: [
            "เสียงเคลื่อนที่เป็นเส้นตรงทะลุกำแพงคอนกรีตโดยไม่สูญเสียพลังงาน",
            "เสียงเกิดการหักเหเพราะความชื้นในห้องเรียนสูงกว่านอกห้องเรียน",
            "เสียงเกิดการเลี้ยวเบนอ้อมขอบช่องประตูและช่องหน้าต่างมายังผู้ฟัง",
            "เสียงเกิดการสั่นพ้องกับกรอบประตูไม้ทำให้ขยายความดังมากขึ้น"
          ],
          answer: 2,
          explanation:
            "อ้างอิงกิจกรรม 5.2 การเลี้ยวเบนของเสียง: เมื่อคลื่นเสียงเดินทางมาถึงขอบช่องประตูหรือช่องหน้าต่าง คลื่นเสียงจะ <strong>เลี้ยวเบน (Diffraction)</strong> อ้อมขอบช่องเปิดไปยังบริเวณด้านหลังสิ่งกีดขวาง ทำให้ผู้ฟังได้ยินเสียงแม้จะมองไม่เห็นแหล่งกำเนิดเสียง"
        },
        {
          q: "ในการจัดกิจกรรม 5.3 ต่อลำโพง 2 ตัวเข้ากับเครื่องกำเนิดสัญญาณเสียงเดียวกันที่ความถี่ $2\\text{ kHz}$ แล้วเดินฟังในแนวขนานหน้าลำโพง พบว่ามีบางตำแหน่งเสียงดังมากและบางตำแหน่งเสียงค่อยมาก ตำแหน่งที่เสียงดังเกิดจากสาเหตุใด",
          options: [
            "ความดันอากาศเปลี่ยนแปลงมากกว่าปกติจากการรวมคลื่นแบบเสริมของลำโพงทั้งสอง",
            "ความถี่เสียงของลำโพงทั้งสองเพิ่มขึ้นเป็นสองเท่าเมื่อมารวมกัน",
            "อากาศตรงตำแหน่งนั้นดูดกลืนเสียงได้น้อยกว่าตำแหน่งอื่น",
            "เกิดปรากฏการณ์ดอปเพลอร์ขณะผู้ฟังเดินขนานกับลำโพง"
          ],
          answer: 0,
          explanation:
            "อ้างอิงกิจกรรม 5.3 การรวมกันของเสียง: ลำโพงทั้งสองเป็นแหล่งกำเนิดอาพันธ์ ตำแหน่งที่ได้ยินเสียงดังมากกว่าปกติเกิดจากส่วนอัดพบส่วนอัดหรือส่วนขยายพบส่วนขยาย ทำให้ <strong>ความดันอากาศเปลี่ยนแปลงมากกว่าปกติ</strong> เรียกว่าการรวมคลื่นแบบเสริม (แนวปฏิบัพ $A$)"
        },
        {
          q: "ถ้าต้องการออกแบบผนังของห้องบันทึกเสียงและโรงภาพยนตร์เพื่อลดปัญหาเสียงก้องและเสียงสะท้อนกลับ ควรเลือกใช้วัสดุและโครงสร้างแบบใด",
          options: [
            "ใช้ผนังกระจกเรียบทั้งหมดเพื่อให้เสียงสะท้อนไปในทิศทางเดียวกัน",
            "บุผนังด้วยวัสดุอ่อนนุ่มที่มีรูพรุน เช่น แผ่นโฟม ฟองน้ำ ผ้าม่านหนา และปูพรมที่พื้น",
            "ก่ออิฐฉาบปูนขัดมันให้เรียบแข็งที่สุดและยกเพดานให้สูงมาก ๆ",
            "ติดตั้งแผ่นโลหะสะท้อนเสียงรอบห้องเพื่อให้เกิดคลื่นนิ่ง"
          ],
          answer: 1,
          explanation:
            "อ้างอิงหัวข้อ 5.1.1 และ 5.3.1: ผิวเรียบและแข็งจะสะท้อนเสียงได้ดีและก่อให้เกิดเสียงกังวานหรือเสียงสะท้อนกลับ ส่วนวัสดุที่ <strong>อ่อนนุ่ม ขรุขระ หรือมีรูพรุน</strong> เช่น แผ่นโฟม ฟองน้ำ พรม ผ้าม่านหนา รวมถึงการทำฝ้าเพดานเป็นหลืบ จะช่วยดูดกลืนพลังงานเสียงและลดการสะท้อนได้ดี"
        },
        {
          q: "ข้อใดอธิบายความแตกต่างระหว่าง 'เสียงสะท้อนกลับ (Echo)' กับ 'การกังวาน (Reverberation)' ได้ถูกต้อง",
          options: [
            "Echo เกิดในน้ำเท่านั้น ส่วนการกังวานเกิดในอากาศเท่านั้น",
            "Echo มีความถี่สูงกว่า $20,000\\text{ Hz}$ ส่วนการกังวานมีความถี่ต่ำกว่า $20\\text{ Hz}$",
            "Echo เกิดเมื่อเสียงสะท้อนกลับมาถึงหูใช้เวลามากกว่า $0.1\\text{ s}$ จึงได้ยินซ้ำอีกครั้ง ส่วนการกังวานใช้เวลาน้อยกว่า $0.1\\text{ s}$ ทำให้เสียงต่อเนื่องยาวขึ้น",
            "Echo เกิดจากการหักเห ส่วนการกังวานเกิดจากการเลี้ยวเบน"
          ],
          answer: 2,
          explanation:
            "เสียงเดิมจะค้างอยู่ในระบบประสาทการได้ยินนานประมาณ $\\frac{1}{10}\\text{ s}$ ($0.1\\text{ s}$) หากเสียงสะท้อนใช้เวลามากกว่า $0.1\\text{ s}$ จะแยกเป็นเสียงซ้ำเรียกว่า <strong>เสียงสะท้อนกลับ (Echo)</strong> แต่หากใช้เวลาน้อยกว่า $0.1\\text{ s}$ จะซ้อนทับกับเสียงเดิมทำให้ได้ยินต่อเนื่องนานกว่าปกติเรียกว่า <strong>การกังวาน (Reverberation)</strong>"
        },
        {
          q: "จากตาราง 5.2 มาตรฐานกฎหมายแรงงาน ระดับเสียงที่อนุญาตให้คนงานทำงานได้วันละ $8\\text{ ชั่วโมง}$ คือ $85\\text{ dBA}$ และทุก ๆ การเพิ่มขึ้น $3\\text{ dBA}$ เวลาที่รับเสียงได้จะลดลงครึ่งหนึ่ง หากสถานที่ทำงานมีระดับเสียง $94\\text{ dBA}$ คนงานสามารถทำงานโดยไม่ใช้อุปกรณ์ป้องกันได้ไม่เกินกี่ชั่วโมงต่อวัน",
          options: [
            "$4\\text{ ชั่วโมง}$",
            "$2\\text{ ชั่วโมง}$",
            "$1\\text{ ชั่วโมง}$",
            "$0.5\\text{ ชั่วโมง}$"
          ],
          answer: 2,
          explanation:
            "จากตาราง 5.2: $85\\text{ dBA} \\rightarrow 8\\text{ ชั่วโมง}$, เพิ่ม $3\\text{ dBA}$ เป็น $88\\text{ dBA} \\rightarrow 4\\text{ ชั่วโมง}$, เป็น $91\\text{ dBA} \\rightarrow 2\\text{ ชั่วโมง}$, และที่ $94\\text{ dBA} \\rightarrow \\mathbf{1\\text{ ชั่วโมง}}$ หากต้องทำงานนานกว่านี้ต้องสวมเครื่องป้องกันหู"
        },
        {
          q: "จากแผนภาพช่วงความถี่ของสิ่งมีชีวิต (รูป 5.8) สิ่งมีชีวิตชนิดใดที่อาจไม่ได้ยินเสียงบางช่วงความถี่ที่ตนเองผลิตขึ้นได้ และเหตุใดนกหวีดฝึกสุนัขจึงทำให้สุนัขได้ยินแต่คนไม่ได้ยิน",
          options: [
            "โลมาไม่ได้ยินเสียงตัวเอง และนกหวีดฝึกสุนัขเป็นคลื่นใต้เสียง ($< 20\\text{ Hz}$)",
            "หนูไม่ได้ยินเสียงตัวเองในช่วง $> 15,000\\text{ Hz}$ และนกหวีดฝึกสุนัขเป็นคลื่นเหนือเสียง ($> 20,000\\text{ Hz}$)",
            "ค้างคาวไม่ได้ยินเสียงตัวเอง และนกหวีดฝึกสุนัขมีความเข้มเสียง $0\\text{ dB}$",
            "สุนัขไม่ได้ยินเสียงตัวเอง และนกหวีดฝึกสุนัขมีความถี่ $1,000\\text{ Hz}$"
          ],
          answer: 1,
          explanation:
            "จากรูป 5.8 ในหนังสือเรียน: <strong>หนู</strong> ผลิตเสียงได้ในช่วง $7,000 - 100,000\\text{ Hz}$ แต่ช่วงความถี่ที่หูหนูรับรู้ได้คือ $100 - 15,000\\text{ Hz}$ จึงไม่ได้ยินเสียงตัวเองในช่วง $15,000 - 100,000\\text{ Hz}$ ส่วนนกหวีดฝึกสุนัขมีความถี่สูงกว่า $20,000\\text{ Hz}$ ซึ่งเกินขีดจำกัดบนของคน ($20,000\\text{ Hz}$) แต่สุนัขรับรู้ได้ถึง $50,000\\text{ Hz}$"
        },
        {
          q: "จากกราฟความสัมพันธ์ระหว่างระดับเสียงและความถี่ต่อการได้ยินของมนุษย์ (รูป 5.9) ข้อใดกล่าวถูกต้อง",
          options: [
            "มนุษย์เริ่มได้ยินเสียงความถี่ $50\\text{ Hz}$ ที่ระดับเสียง $0\\text{ dB}$",
            "หูมนุษย์มีความไวในการรับฟังสูงสุดในช่วงความถี่ $2,000 - 5,000\\text{ Hz}$ โดยอาจได้ยินเสียงที่ต่ำกว่า $0\\text{ dB}$",
            "ขีดเริ่มของความเจ็บปวดของหูมนุษย์อยู่ที่ระดับเสียง $85\\text{ dB}$ ทุกความถี่",
            "เสียงความถี่ $10,000\\text{ Hz}$ ต้องมีระดับเสียงอย่างน้อย $50\\text{ dB}$ จึงจะเริ่มได้ยิน"
          ],
          answer: 1,
          explanation:
            "จากกราฟรูป 5.9: ที่ $50\\text{ Hz}$ มนุษย์เริ่มได้ยินที่ประมาณ $50\\text{ dB}$ และเริ่มเจ็บปวดที่ $130\\text{ dB}$ ที่ $10,000\\text{ Hz}$ เริ่มได้ยินที่ประมาณ $10\\text{ dB}$ ส่วนช่วงความถี่ที่หูไวที่สุดและเส้นขีดเริ่มการได้ยินลดต่ำกว่า $0\\text{ dB}$ คือ <strong>$2,000 - 5,000\\text{ Hz}$</strong>"
        },
        {
          q: "การรับฟังเสียงดังมากเป็นระยะเวลานานก่อให้เกิดการสูญเสียการได้ยินแบบถาวรได้ เนื่องจากอวัยวะใดในหูชั้นในถูกทำลาย",
          options: [
            "ใบหูและช่องหูชั้นนอก",
            "เยื่อแก้วหู (Eardrum) เพียงอย่างเดียว",
            "เซลล์รับเสียงจำนวนมากในคอเคลีย (Cochlea) ในหูชั้นใน",
            "สายเสียงในกล่องเสียง"
          ],
          answer: 2,
          explanation:
            "อ้างอิงความรู้เพิ่มเติม หน้า 162: การสูญเสียการได้ยินแบบถาวรเกิดจากการรับฟังเสียงดังเป็นระยะเวลานาน ทำให้ <strong>เซลล์ขนในคอเคลีย (Cochlea) ในหูชั้นในถูกทำลาย</strong> ไม่สามารถฟื้นฟูได้ ส่งผลให้เกิดอาการหูตึงหรือหูพิการถาวร"
        },
        {
          q: "เหตุใดในทางการแพทย์จึงไม่นิยมใช้คลื่นอัลตราซาวนด์ตรวจดูภาพภายในกระดูกและปอดของมนุษย์",
          options: [
            "เพราะกระดูกและปอดมีความถี่ธรรมชาติเท่ากับคลื่นอัลตราซาวนด์อาจเกิดการสั่นพ้องจนแตกได้",
            "เพราะเนื้อเยื่อที่แข็ง (กระดูก) และอากาศในปอดจะดูดกลืนคลื่นอัลตราซาวนด์ ทำให้ไม่สะท้อนคลื่นออกมาสร้างภาพ",
            "เพราะคลื่นอัลตราซาวนด์เคลื่อนที่ในกระดูกไม่ได้เลยจึงผ่านไปไม่ได้",
            "เพราะคลื่นอัลตราซาวนด์เป็นคลื่นแม่เหล็กไฟฟ้าที่เป็นอันตรายต่อปอด"
          ],
          answer: 1,
          explanation:
            "อ้างอิงหนังสือเรียน หน้า 178: คลื่นอัลตราซาวนด์ไม่เหมาะกับการตรวจกระดูกและปอด เนื่องจาก <strong>เนื้อเยื่อที่แข็งและอากาศในปอดจะดูดกลืนคลื่นอัลตราซาวนด์</strong> ทำให้คลื่นไม่สะท้อนกลับมาสร้างภาพที่ชัดเจนได้"
        }
      ]
    },
    set2: {
      title: "ชุดที่ 2: การวิเคราะห์และการคำนวณเชิงฟิสิกส์",
      questions: [
        {
          q: "คลื่นเสียงความถี่ $690\\text{ Hz}$ เคลื่อนที่ในอากาศที่มีอุณหภูมิ $25^\\circ\\text{C}$ จะมีอัตราเร็วเสียงและความยาวคลื่นเท่าใด (ใช้สูตรประมาณ $v = 331 + 0.6t$)",
          options: [
            "$v = 340\\text{ m/s}$, $\\lambda = 0.49\\text{ m}$",
            "$v = 346\\text{ m/s}$, $\\lambda = 0.50\\text{ m}$",
            "$v = 356\\text{ m/s}$, $\\lambda = 0.52\\text{ m}$",
            "$v = 331\\text{ m/s}$, $\\lambda = 0.48\\text{ m}$"
          ],
          answer: 1,
          explanation:
            "<strong>ขั้นที่ 1 หาอัตราเร็วเสียง:</strong><br />$|\\overset{\\rightharpoonup}{v}| = 331 + 0.6t = 331 + 0.6(25) = 331 + 15 = \\mathbf{346\\text{ m/s}}$<br /><strong>ขั้นที่ 2 หาความยาวคลื่น:</strong><br />$\\lambda = \\frac{v}{f} = \\frac{346}{690} \\approx \\mathbf{0.50\\text{ m}}$"
        },
        {
          q: "ในเวลากลางวันผิวโลกมีอุณหภูมิ $35^\\circ\\text{C}$ เสียงเดินทางจากอากาศชั้นล่างขึ้นสู่อากาศชั้นบนที่มีอุณหภูมิ $15^\\circ\\text{C}$ ด้วยมุมตกกระทบเทียบเส้นแนวฉากเท่ากับ $30^\\circ$ ทิศทางรังสีเสียงจะหักเหอย่างไร",
          options: [
            "เบนเข้าหาเส้นแนวฉาก เพราะอัตราเร็วเสียงในอากาศชั้นบนลดลง",
            "เบนออกจากเส้นแนวฉาก เพราะอัตราเร็วเสียงในอากาศชั้นบนเพิ่มขึ้น",
            "ไม่เกิดการหักเห เพราะเสียงเคลื่อนที่ในตัวกลางอากาศเหมือนกัน",
            "สะท้อนกลับหมดทันทีที่มุม $30^\\circ$"
          ],
          answer: 0,
          explanation:
            "อัตราเร็วเสียงชั้นล่าง ($35^\\circ\\text{C}$): $v_1 = 331 + 0.6(35) = 352\\text{ m/s}$<br />อัตราเร็วเสียงชั้นบน ($15^\\circ\\text{C}$): $v_2 = 331 + 0.6(15) = 340\\text{ m/s}$<br />จากกฎของสเนลล์ $\\frac{\\sin\\theta_1}{\\sin\\theta_2} = \\frac{v_1}{v_2}$ เมื่อ $v_2 < v_1$ จะได้ $\\sin\\theta_2 < \\sin\\theta_1$ นั่นคือ $\\theta_2 < \\theta_1$ ดังนั้นรังสีเสียงจึง <strong>เบนเข้าหาเส้นแนวฉาก</strong> (โค้งขึ้นสู่ชั้นบน)"
        },
        {
          q: "แหล่งกำเนิดเสียงอาพันธ์ $S_1$ และ $S_2$ ส่งคลื่นเสียงเฟสตรงกันความยาวคลื่น $0.8\\text{ m}$ จุด $P$ อยู่ห่างจาก $S_1$ เป็นระยะ $6.0\\text{ m}$ และห่างจาก $S_2$ เป็นระยะ $7.6\\text{ m}$ ณ จุด $P$ จะเกิดการรวมกันของคลื่นเสียงแบบใด",
          options: [
            "การแทรกสอดแบบหักล้าง ลำดับที่ $n = 2$ (เสียงค่อย)",
            "การแทรกสอดแบบเสริม แนวปฏิบัพที่ $n = 2$ (เสียงดังมาก)",
            "การแทรกสอดแบบเสริม แนวปฏิบัพกลาง $n = 0$ (เสียงดังมาก)",
            "การแทรกสอดแบบหักล้าง ลำดับที่ $n = 1$ (เสียงค่อย)"
          ],
          answer: 1,
          explanation:
            "หาผลต่างระยะทาง $\\Delta x = |S_1P - S_2P| = |6.0 - 7.6| = 1.6\\text{ m}$<br />นำมาเทียบกับความยาวคลื่น $\\lambda = 0.8\\text{ m}$:<br />$\\frac{\\Delta x}{\\lambda} = \\frac{1.6}{0.8} = 2$ (เป็นจำนวนเต็ม $n = 2$)<br />เข้าเงื่อนไข $|S_1P - S_2P| = n\\lambda$ จึงเกิด <strong>การแทรกสอดแบบเสริม แนวปฏิบัพที่ $n = 2$ (ได้ยินเสียงดังมาก)</strong>"
        },
        {
          q: "แหล่งกำเนิดเสียงแบบจุดมีกำลังเสียงคงตัว เมื่อผู้ฟังยืนห่างจากแหล่งกำเนิดเสียง $5\\text{ m}$ วัดความเข้มเสียงได้ $I_1$ หากผู้ฟังเดินถอยห่างออกไปจนอยู่ที่ระยะ $20\\text{ m}$ ความเข้มเสียงที่ได้รับจะเหลือเป็นกี่เท่าของ $I_1$",
          options: [
            "$\\frac{1}{2}$ เท่า",
            "$\\frac{1}{4}$ เท่า",
            "$\\frac{1}{8}$ เท่า",
            "$\\frac{1}{16}$ เท่า"
          ],
          answer: 3,
          explanation:
            "จากความเข้มเสียงของแหล่งกำเนิดแบบจุด $I = \\frac{P}{4\\pi R^2}$ เมื่อกำลังเสียง $P$ คงตัว:<br />$\\frac{I_2}{I_1} = \\left(\\frac{R_1}{R_2}\\right)^2 = \\left(\\frac{5}{20}\\right)^2 = \\left(\\frac{1}{4}\\right)^2 = \\mathbf{\\frac{1}{16}}$ <strong>เท่า</strong>"
        },
        {
          q: "เสียงเครื่องจักรในโรงงานแห่งหนึ่งมีความเข้มเสียง $1.0 \\times 10^{-3}\\text{ W/m}^2$ ถ้านำเครื่องจักรชนิดเดียวกันที่เหมือนกันทุกประการมาเปิดทำงานพร้อมกัน $10$ เครื่อง ณ ตำแหน่งเดิม ระดับเสียงรวมจะเท่ากับกี่เดซิเบล (กำหนด $I_0 = 1.0 \\times 10^{-12}\\text{ W/m}^2$)",
          options: [
            "$90\\text{ dB}$",
            "$100\\text{ dB}$",
            "$110\\text{ dB}$",
            "$900\\text{ dB}$"
          ],
          answer: 1,
          explanation:
            "<strong>ขั้นที่ 1 หาความเข้มเสียงรวม:</strong> เปิด $10$ เครื่องพร้อมกัน $I_{\\text{รวม}} = 10 \\times (1.0 \\times 10^{-3}) = 1.0 \\times 10^{-2}\\text{ W/m}^2$<br /><strong>ขั้นที่ 2 คำนวณระดับเสียง:</strong><br />$\\beta = 10\\log_{10}\\left(\\frac{I_{\\text{รวม}}}{I_0}\\right) = 10\\log_{10}\\left(\\frac{10^{-2}}{10^{-12}}\\right) = 10\\log_{10}(10^{10}) = 10 \\times 10 = \\mathbf{100\\text{ dB}}$"
        },
        {
          q: "นักเรียนตะโกนเข้าหาหน้าผาแห่งหนึ่งขณะอากาศมีอัตราเร็วเสียง $340\\text{ m/s}$ แล้วได้ยินเสียงสะท้อนกลับ (Echo) ของตนเองหลังจากตะโกนไป $1.6\\text{ s}$ หน้าผาอยู่ห่างจากนักเรียนกี่เมตร และถ้านักเรียนเดินเข้าไปใกล้หน้าผาจนห่างเพียง $12\\text{ m}$ จะได้ยินเสียง Echo หรือไม่",
          options: [
            "ห่าง $544\\text{ m}$ และที่ระยะ $12\\text{ m}$ ยังได้ยินเสียง Echo",
            "ห่าง $272\\text{ m}$ และที่ระยะ $12\\text{ m}$ ไม่ได้ยินเสียง Echo (ได้ยินเป็นเสียงกังวาน)",
            "ห่าง $272\\text{ m}$ และที่ระยะ $12\\text{ m}$ ยังได้ยินเสียง Echo",
            "ห่าง $136\\text{ m}$ และที่ระยะ $12\\text{ m}$ ไม่ได้ยินเสียง Echo"
          ],
          answer: 1,
          explanation:
            "<strong>หาระยะหน้าผา:</strong> เสียงเดินทางไป-กลับรวม $2d = |\\overset{\\rightharpoonup}{v}|\\Delta t \\implies d = \\frac{340 \\times 1.6}{2} = \\mathbf{272\\text{ m}}$<br /><strong>ตรวจระยะ $12\\text{ m}$:</strong> เวลาไป-กลับ $\\Delta t = \\frac{2(12)}{340} \\approx 0.071\\text{ s}$ ซึ่งน้อยกว่า $0.1\\text{ s}$ (หรือระยะ $12\\text{ m} < d_{\\min} = 17\\text{ m}$) จึง <strong>ไม่ได้ยินเสียง Echo</strong> แต่จะเกิดการกังวานแทน"
        },
        {
          q: "ในการทดลองหลอดเรโซแนนซ์ (ท่อปลายปิด 1 ด้าน) ใช้ส้อมเสียงความถี่คงตัว เมื่อค่อย ๆ เลื่อนระดับน้ำลง พบการสั่นพ้องเสียงดังครั้งแรกเมื่อลำอากาศยาว $16\\text{ cm}$ และพบเสียงดังครั้งถัดไปเมื่อลำอากาศยาว $50\\text{ cm}$ ความยาวคลื่นเสียงที่ใช้ทดลองมีค่าเท่าใด",
          options: [
            "$34\\text{ cm}$",
            "$64\\text{ cm}$",
            "$68\\text{ cm}$",
            "$100\\text{ cm}$"
          ],
          answer: 2,
          explanation:
            "ระยะห่างระหว่างตำแหน่งการสั่นพ้องติดกัน 2 ครั้งในหลอดเรโซแนนซ์มีค่าเท่ากับครึ่งหนึ่งของความยาวคลื่น:<br />$\\Delta L = L_2 - L_1 = \\frac{\\lambda}{2}$<br />$50 - 16 = \\frac{\\lambda}{2} \\implies 34 = \\frac{\\lambda}{2} \\implies \\lambda = \\mathbf{68\\text{ cm}}$ ($0.68\\text{ m}$)"
        },
        {
          q: "ท่อออร์แกนปลายเปิดทั้ง 2 ด้านยาว $0.85\\text{ m}$ เมื่ออากาศภายในท่อมีอัตราเร็วเสียง $340\\text{ m/s}$ ความถี่หลักมูล ($n = 1$) ที่เกิดการสั่นพ้องในท่อนี้มีค่าเท่าใด",
          options: [
            "$100\\text{ Hz}$",
            "$200\\text{ Hz}$",
            "$300\\text{ Hz}$",
            "$400\\text{ Hz}$"
          ],
          answer: 1,
          explanation:
            "สำหรับท่อปลายเปิดทั้ง 2 ด้าน ความถี่สั่นพ้องคือ $f_n = \\frac{n|\\overset{\\rightharpoonup}{v}|}{2L}$<br />แทนค่า $n = 1$, $|\\overset{\\rightharpoonup}{v}| = 340\\text{ m/s}$, $L = 0.85\\text{ m}$:<br />$f_1 = \\frac{1 \\times 340}{2 \\times 0.85} = \\frac{340}{1.70} = \\mathbf{200\\text{ Hz}}$"
        },
        {
          q: "นักดนตรีกำลังเทียบเสียงสายกีตาร์กับหลอดเทียบเสียงมาตรฐานความถี่ $440\\text{ Hz}$ เมื่อดีดพร้อมกันได้ยินเสียงดังสลับค่อย $12$ ครั้งในเวลา $3\\text{ วินาที}$ แต่เมื่อปรับความตึงสายให้ตึงขึ้นเล็กน้อยปรากฏว่าจำนวนครั้งของบีตลดลงเป็น $2\\text{ ครั้ง/วินาที}$ ความถี่เดิมของสายกีตาร์ก่อนปรับมีค่าเท่าใด",
          options: [
            "$436\\text{ Hz}$",
            "$444\\text{ Hz}$",
            "$428\\text{ Hz}$",
            "$452\\text{ Hz}$"
          ],
          answer: 0,
          explanation:
            "<strong>ขั้นที่ 1 หาความถี่บีตเดิม:</strong> $f_B = \\frac{12\\text{ ครั้ง}}{3\\text{ s}} = 4\\text{ Hz}$<br />จาก $f_B = |f_{\\text{สาย}} - 440| = 4$ จะได้ $f_{\\text{สาย}}$ เดิมที่เป็นไปได้คือ $436\\text{ Hz}$ หรือ $444\\text{ Hz}$<br /><strong>ขั้นที่ 2 วิเคราะห์การปรับสาย:</strong> การปรับสายให้ <em>ตึงขึ้น</em> ทำให้ความถี่ของสาย <em>สูงขึ้น</em> แล้วปรากฏว่า $f_B$ ลดลงเหลือ $2\\text{ Hz}$ (เข้าใกล้ $440\\text{ Hz}$ มากขึ้น) แสดงว่าความถี่เดิมต้องต่ำกว่า $440\\text{ Hz}$ จึงเท่ากับ $\\mathbf{436\\text{ Hz}}$ (เพิ่มเป็น $438\\text{ Hz}$)"
        },
        {
          q: "รถพยาบาลเปิดไซเรนความถี่ $680\\text{ Hz}$ กำลังแล่นด้วยความเร็ว $\\overset{\\rightharpoonup}{v}_s$ ขนาด $34\\text{ m/s}$ ตรงเข้าหาผู้สังเกตที่ยืนอยู่นิ่งริมถนน ($\\overset{\\rightharpoonup}{v}_o = \\overset{\\rightharpoonup}{0}$) กำหนดให้อัตราเร็วเสียงในอากาศเท่ากับ $340\\text{ m/s}$ ผู้สังเกตจะได้ยินเสียงไซเรนความถี่กี่เฮิรตซ์",
          options: [
            "$618\\text{ Hz}$",
            "$748\\text{ Hz}$",
            "$756\\text{ Hz}$",
            "$850\\text{ Hz}$"
          ],
          answer: 2,
          explanation:
            "ใช้สมการปรากฏการณ์ดอปเพลอร์กรณีแหล่งกำเนิดเคลื่อนที่เข้าหาผู้ฟังที่อยู่นิ่ง (ตัวส่วนใช้เครื่องหมายลบ):<br />$f' = f \\left(\\frac{|\\overset{\\rightharpoonup}{v}|}{|\\overset{\\rightharpoonup}{v}| - |\\overset{\\rightharpoonup}{v}_s|}\\right)$<br />แทนค่า $f = 680\\text{ Hz}$, $|\\overset{\\rightharpoonup}{v}| = 340\\text{ m/s}$, $|\\overset{\\rightharpoonup}{v}_s| = 34\\text{ m/s}$:<br />$f' = 680 \\left(\\frac{340}{340 - 34}\\right) = 680 \\left(\\frac{340}{306}\\right) = 680 \\times \\frac{10}{9} \\approx \\mathbf{755.6 \\approx 756\\text{ Hz}}$"
        }
      ]
    }
  };

  function initQuizEngine() {
    const stage = document.getElementById("quiz-stage");
    const tab1 = document.getElementById("tab-quiz-1");
    const tab2 = document.getElementById("tab-quiz-2");
    if (!stage || !tab1 || !tab2) return;

    const THAI_KEYS = ["ก", "ข", "ค", "ง"];

    let state = {
      setKey: "set1",
      currentIndex: 0,
      selectedOption: null,
      submitted: false,
      answers: [] // { selected, correct, isCorrect }
    };

    function resetSet(setKey) {
      state = {
        setKey,
        currentIndex: 0,
        selectedOption: null,
        submitted: false,
        answers: []
      };
      tab1.classList.toggle("active", setKey === "set1");
      tab2.classList.toggle("active", setKey === "set2");
      tab1.setAttribute("aria-selected", String(setKey === "set1"));
      tab2.setAttribute("aria-selected", String(setKey === "set2"));
      renderQuiz();
    }

    tab1.addEventListener("click", () => resetSet("set1"));
    tab2.addEventListener("click", () => resetSet("set2"));

    function renderQuiz() {
      const currentSet = QUIZ_SETS[state.setKey];
      const total = currentSet.questions.length;

      // Summary Screen
      if (state.currentIndex >= total) {
        const score = state.answers.filter((a) => a.isCorrect).length;
        const pct = Math.round((score / total) * 100);
        let badgeMsg = "ยอดเยี่ยมมาก! มีความเข้าใจเรื่องพฤติกรรมของเสียงอย่างถ่องแท้";
        if (pct < 50) {
          badgeMsg = "ควรทบทวนเนื้อหาและทดลองใช้แบบจำลองเพิ่มเติมแล้วลองทำใหม่อีกครั้ง";
        } else if (pct < 80) {
          badgeMsg = "ทำได้ดี! ทบทวนข้อที่ผิดด้านล่างเพื่อความแม่นยำยิ่งขึ้น";
        }

        const otherKey = state.setKey === "set1" ? "set2" : "set1";
        const otherLabel = state.setKey === "set1" ? "ทำแบบทดสอบชุดที่ 2 (การคำนวณ) →" : "ทำแบบทดสอบชุดที่ 1 (มโนทัศน์) →";

        const reviewHtml = currentSet.questions
          .map((item, idx) => {
            const ans = state.answers[idx];
            const cls = ans && ans.isCorrect ? "ok" : "bad";
            const statusText = ans && ans.isCorrect ? "✅ ตอบถูก" : "❌ ตอบผิด (คำตอบที่ถูก: ข้อ " + THAI_KEYS[item.answer] + ")";
            return (
              '<div class="review-item ' + cls + '">' +
              '<div style="font-weight:700; margin-bottom:0.35rem;">ข้อ ' + (idx + 1) + ". " + item.q + "</div>" +
              '<div style="font-size:0.9rem; font-weight:700; margin-bottom:0.35rem;">' + statusText + "</div>" +
              '<div style="font-size:0.9rem; color:var(--text-secondary);">' + item.explanation + "</div>" +
              "</div>"
            );
          })
          .join("");

        stage.innerHTML =
          '<div class="quiz-summary">' +
          '<div class="score-circle"><strong>' + score + "/" + total + "</strong><span>" + pct + "%</span></div>" +
          "<h3>สรุปผลคะแนน: " + currentSet.title + "</h3>" +
          "<p>" + badgeMsg + "</p>" +
          '<div class="sim-actions" style="justify-content:center; margin-top:1rem;">' +
          '<button type="button" class="btn btn-outline" id="quiz-retry-btn">🔄 ทำชุดนี้อีกครั้ง</button>' +
          '<button type="button" class="btn btn-primary" id="quiz-switch-btn">' + otherLabel + "</button>" +
          "</div>" +
          '<div class="review-list">' + reviewHtml + "</div>" +
          "</div>";

        document.getElementById("quiz-retry-btn").addEventListener("click", () => resetSet(state.setKey));
        document.getElementById("quiz-switch-btn").addEventListener("click", () => resetSet(otherKey));
        renderMath(stage);
        return;
      }

      // Single Question Screen (Strictly 1 question per screen)
      const qObj = currentSet.questions[state.currentIndex];
      const progressPct = ((state.currentIndex + (state.submitted ? 1 : 0)) / total) * 100;
      const currentScore = state.answers.filter((a) => a.isCorrect).length;

      const optionsHtml = qObj.options
        .map((optText, idx) => {
          let cls = "quiz-option";
          if (state.submitted) {
            if (idx === qObj.answer) cls += " correct";
            else if (idx === state.selectedOption) cls += " incorrect";
          } else if (idx === state.selectedOption) {
            cls += " selected";
          }
          return (
            '<button type="button" class="' + cls + '" data-opt-idx="' + idx + '"' + (state.submitted ? " disabled" : "") + ">" +
            '<span class="quiz-option-key">' + THAI_KEYS[idx] + "</span>" +
            "<span>" + optText + "</span>" +
            "</button>"
          );
        })
        .join("");

      let feedbackHtml = "";
      if (state.submitted) {
        const isPass = state.selectedOption === qObj.answer;
        feedbackHtml =
          '<div class="quiz-feedback ' + (isPass ? "pass" : "fail") + '">' +
          '<div class="quiz-feedback-title">' +
          (isPass
            ? "✅ ถูกต้อง! เก่งมาก"
            : "❌ ยังไม่ถูกต้อง — คำตอบที่ถูกต้องคือ ข้อ " + THAI_KEYS[qObj.answer]) +
          "</div>" +
          "<div>" + qObj.explanation + "</div>" +
          "</div>";
      }

      const actionBtnHtml = !state.submitted
        ? '<button type="button" class="btn btn-primary" id="quiz-submit-btn"' + (state.selectedOption === null ? " disabled" : "") + ">ส่งคำตอบ</button>"
        : '<button type="button" class="btn btn-secondary" id="quiz-next-btn">' +
          (state.currentIndex === total - 1 ? "ดูสรุปผลคะแนน →" : "ข้อถัดไป →") +
          "</button>";

      stage.innerHTML =
        '<div class="quiz-meta-bar">' +
        "<strong>" + currentSet.title + "</strong>" +
        '<span style="color:var(--primary); font-weight:700;">ข้อที่ ' + (state.currentIndex + 1) + " / " + total + " • คะแนนสะสม: " + currentScore + "</span>" +
        "</div>" +
        '<div class="quiz-progress-bar"><div class="quiz-progress-fill" style="width:' + progressPct + '%"></div></div>' +
        '<div class="quiz-question-box">ข้อ ' + (state.currentIndex + 1) + ". " + qObj.q + "</div>" +
        '<div class="quiz-options">' + optionsHtml + "</div>" +
        feedbackHtml +
        '<div class="quiz-actions">' +
        '<button type="button" class="btn btn-outline btn-sm" id="quiz-restart-btn">เริ่มชุดนี้ใหม่</button>' +
        actionBtnHtml +
        "</div>";

      stage.querySelectorAll(".quiz-option").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (state.submitted) return;
          state.selectedOption = Number(btn.getAttribute("data-opt-idx"));
          renderQuiz();
        });
      });

      document.getElementById("quiz-restart-btn").addEventListener("click", () => resetSet(state.setKey));

      const submitBtn = document.getElementById("quiz-submit-btn");
      if (submitBtn) {
        submitBtn.addEventListener("click", () => {
          if (state.selectedOption === null || state.submitted) return;
          const isCorrect = state.selectedOption === qObj.answer;
          state.submitted = true;
          state.answers.push({
            selected: state.selectedOption,
            correct: qObj.answer,
            isCorrect
          });
          renderQuiz();
        });
      }

      const nextBtn = document.getElementById("quiz-next-btn");
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          state.currentIndex++;
          state.selectedOption = null;
          state.submitted = false;
          renderQuiz();
        });
      }

      renderMath(stage);
    }

    renderQuiz();
  }

  /* ------------------------------------------------------------------------
     9. Boot Application
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initCalculators();
    initResonanceSimulator();
    initBeatSimulator();
    initDopplerSimulator();
    initQuizEngine();
    renderMath(document.body);
  });
})();
