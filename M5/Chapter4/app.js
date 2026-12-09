/**
 * Interactive Physics Educational Platform: Mechanical Waves (ปรากฏการณ์ของคลื่นกล)
 * Grade 11 Physical Science (ม.5 เล่ม 2 บทที่ 4)
 * Author: ครูสุวรรณษา เดชรักษา
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initKaTeX();
  initWaveAnatomySimulator();
  initWaveReflectionSimulator();
  initWaveRefractionSimulator();
  initWaveDiffractionSimulator();
  initSuperpositionSimulator();
  initResonanceSimulator();
  initQuizEngine();
  initBackToTop();
});

/* ==========================================================================
   1. NAVIGATION & UI HELPERS
   ========================================================================== */
function initNavigation() {
  const toggleBtn = document.querySelector('.mobile-nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  const links = document.querySelectorAll('.nav-links a');

  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  links.forEach(link => {
    link.addEventListener('click', () => {
      if (navLinks) navLinks.classList.remove('open');
    });
  });

  // Scrollspy for active nav link
  window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY + 120;
    const sections = document.querySelectorAll('section[id], div[id].module-section');
    
    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      if (scrollPos >= top && scrollPos < top + height) {
        links.forEach(l => {
          l.classList.remove('active');
          if (l.getAttribute('href') === `#${id}`) {
            l.classList.add('active');
          }
        });
      }
    });
  });
}

function initKaTeX() {
  if (window.renderMathInElement) {
    window.renderMathInElement(document.body, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
        { left: '\\(', right: '\\)', display: false },
        { left: '\\[', right: '\\]', display: true }
      ],
      throwOnError: false
    });
  }
}

function initBackToTop() {
  const backBtn = document.getElementById('backToTopBtn');
  if (!backBtn) return;
  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      backBtn.classList.add('show');
    } else {
      backBtn.classList.remove('show');
    }
  });
  backBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ==========================================================================
   2. SIMULATOR 1: WAVE ANATOMY & TYPES SIMULATOR (คลื่นตามขวาง & คลื่นตามยาว)
   ========================================================================== */
function initWaveAnatomySimulator() {
  const canvas = document.getElementById('canvas-wave-anatomy');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Controls
  const freqSlider = document.getElementById('anatomy-freq');
  const ampSlider = document.getElementById('anatomy-amp');
  const speedSlider = document.getElementById('anatomy-speed');
  const rateSlider = document.getElementById('anatomy-rate');
  const modeTransverseBtn = document.getElementById('mode-transverse-btn');
  const modeLongitudinalBtn = document.getElementById('mode-longitudinal-btn');
  const playPauseBtn = document.getElementById('anatomy-play-btn');
  const resetBtn = document.getElementById('anatomy-reset-btn');
  const showLabelsCheck = document.getElementById('anatomy-show-labels');

  // Preset Buttons
  const rateUltraSlowBtn = document.getElementById('rate-ultra-slow-btn');
  const rateSlowBtn = document.getElementById('rate-slow-btn');
  const rateNormalBtn = document.getElementById('rate-normal-btn');

  // Value Badges
  const freqVal = document.getElementById('anatomy-freq-val');
  const ampVal = document.getElementById('anatomy-amp-val');
  const speedVal = document.getElementById('anatomy-speed-val');
  const rateVal = document.getElementById('anatomy-rate-val');
  const lambdaVal = document.getElementById('anatomy-lambda-val');
  const periodVal = document.getElementById('anatomy-period-val');

  // State
  let isPlaying = true;
  let mode = 'transverse'; // 'transverse' or 'longitudinal'
  let time = 0;
  let animId = null;

  function resize() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = 320;
  }
  window.addEventListener('resize', resize);
  resize();

  function updateParams() {
    const f = parseFloat(freqSlider.value);
    const A = parseFloat(ampSlider.value);
    const v = parseFloat(speedSlider.value);
    const rate = rateSlider ? parseFloat(rateSlider.value) : 0.35;
    const lambda = v / f;
    const T = 1 / f;

    if (freqVal) freqVal.textContent = `${f.toFixed(2)} Hz`;
    if (ampVal) ampVal.textContent = `${A.toFixed(0)} cm`;
    if (speedVal) speedVal.textContent = `${v.toFixed(0)} cm/s`;
    if (lambdaVal) lambdaVal.textContent = `${lambda.toFixed(1)} cm`;
    if (periodVal) periodVal.textContent = `${T.toFixed(2)} s`;
    if (rateVal) {
      if (rate <= 0.20) rateVal.textContent = `${rate.toFixed(2)}x (ช้ามาก 🐢)`;
      else if (rate <= 0.40) rateVal.textContent = `${rate.toFixed(2)}x (ช้าชัดเจน 🚶)`;
      else if (rate <= 0.70) rateVal.textContent = `${rate.toFixed(2)}x (ปานกลาง)`;
      else rateVal.textContent = `${rate.toFixed(2)}x (เร็วปกติ ⚡)`;
    }

    return { f, A, v, lambda, T, rate };
  }

  function draw() {
    const { f, A, v, lambda } = updateParams();
    const w = canvas.width;
    const h = canvas.height;
    const centerY = h / 2;

    ctx.clearRect(0, 0, w, h);

    // Draw background grid lines
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Equilibrium line
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(w, centerY);
    ctx.stroke();
    ctx.setLineDash([]);

    const k = (2 * Math.PI) / (lambda * 3.5); // scale factor for visual canvas
    const omega = 2 * Math.PI * f;

    if (mode === 'transverse') {
      // 1. Draw continuous wave curve
      ctx.beginPath();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3.5;
      for (let x = 0; x <= w; x += 2) {
        const y = centerY - A * Math.sin(k * x - omega * time);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // 2. Draw medium particles vibrating vertically
      const numParticles = Math.floor(w / 35);
      let markedX = null;
      let markedY = null;

      for (let i = 1; i <= numParticles; i++) {
        const px = i * 35;
        const py = centerY - A * Math.sin(k * px - omega * time);

        // Standard particles
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fill();

        // Highlight one central reference particle (ผูกโบว์สีแดงเหมือนในแบบเรียน)
        if (i === Math.floor(numParticles / 2)) {
          markedX = px;
          markedY = py;
        }
      }

      if (markedX !== null) {
        // Oscillation guide line
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)';
        ctx.lineWidth = 2;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(markedX, centerY - A);
        ctx.lineTo(markedX, centerY + A);
        ctx.stroke();
        ctx.setLineDash([]);

        // Reference Red Particle
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(markedX, markedY, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#fca5a5';
        ctx.font = '12px Sarabun, sans-serif';
        ctx.fillText('อนุภาคสั่นขึ้น-ลง (ผูกโบว์แดง)', markedX + 12, markedY + 4);
      }

      // 3. Annotations (Labels, Crest, Trough, Amplitude, Wavelength)
      if (showLabelsCheck && showLabelsCheck.checked) {
        const visualLambda = (2 * Math.PI) / k;
        // Find crest near x = 120
        const tOffset = (omega * time) % (2 * Math.PI);
        let crestX = (Math.PI / 2 + tOffset) / k;
        while (crestX < 60) crestX += visualLambda;
        while (crestX > w - 100) crestX -= visualLambda;

        const crestY = centerY - A;
        const troughX = crestX + visualLambda / 2;
        const troughY = centerY + A;

        // Crest badge
        if (crestX >= 0 && crestX <= w) {
          ctx.fillStyle = '#f87171';
          ctx.beginPath();
          ctx.arc(crestX, crestY, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fecaca';
          ctx.font = 'bold 12px Prompt, sans-serif';
          ctx.fillText('สันคลื่น (Crest)', crestX - 35, crestY - 12);
        }

        // Trough badge
        if (troughX >= 0 && troughX <= w) {
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(troughX, troughY, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#bae6fd';
          ctx.font = 'bold 12px Prompt, sans-serif';
          ctx.fillText('ท้องคลื่น (Trough)', troughX - 40, troughY + 22);
        }

        // Amplitude dimension line
        const ampDimX = Math.min(w - 60, Math.max(80, crestX + 50));
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(ampDimX, centerY);
        ctx.lineTo(ampDimX, centerY - A);
        ctx.stroke();
        ctx.fillStyle = '#fef3c7';
        ctx.font = '11px Sarabun, sans-serif';
        ctx.fillText(`แอมพลิจูด A = ${A} cm`, ampDimX + 8, centerY - A / 2);

        // Wavelength dimension line (crest to crest if available)
        const nextCrestX = crestX + visualLambda;
        if (nextCrestX <= w) {
          ctx.strokeStyle = '#c084fc';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(crestX, crestY - 20);
          ctx.lineTo(nextCrestX, crestY - 20);
          ctx.stroke();
          ctx.fillStyle = '#f3e8ff';
          ctx.font = 'bold 12px Sarabun, sans-serif';
          ctx.fillText(`ความยาวคลื่น λ = ${(v / f).toFixed(1)} cm`, (crestX + nextCrestX) / 2 - 60, crestY - 26);
        }
      }

    } else {
      // MODE: Longitudinal Wave (คลื่นตามยาว)
      // Visualizing particles in horizontal vibration and compression/rarefaction
      const rows = 9;
      const cols = 55;
      const xSpacing = w / (cols + 2);
      const rowSpacing = 24;
      const startY = centerY - ((rows - 1) * rowSpacing) / 2;

      for (let r = 0; r < rows; r++) {
        const py = startY + r * rowSpacing;
        for (let c = 0; c <= cols; c++) {
          const eqX = (c + 1) * xSpacing;
          const disp = (A * 0.75) * Math.sin(k * eqX - omega * time);
          const px = eqX + disp;

          const isCenterRow = r === Math.floor(rows / 2);
          const isMarkedCol = c === Math.floor(cols / 2);

          if (isCenterRow && isMarkedCol) {
            // Marked particle
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.arc(px, py, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Vibration axis line
            ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)';
            ctx.lineWidth = 2;
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.moveTo(eqX - A * 0.75, py);
            ctx.lineTo(eqX + A * 0.75, py);
            ctx.stroke();
            ctx.setLineDash([]);
          } else {
            ctx.fillStyle = '#94a3b8';
            ctx.beginPath();
            ctx.arc(px, py, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Longitudinal Labels (ส่วนอัด & ส่วนขยาย)
      if (showLabelsCheck && showLabelsCheck.checked) {
        const visualLambda = (2 * Math.PI) / k;
        const tOffset = (omega * time) % (2 * Math.PI);
        // Compression occurs where spatial derivative of displacement is maximally negative:
        // dx/dx_0 = 1 + k*A*cos(...) minimum => cos(...) = -1 => k*x - omega*t = PI
        let compX = (Math.PI + tOffset) / k;
        while (compX < 80) compX += visualLambda;
        while (compX > w - 100) compX -= visualLambda;
        const rareX = compX + visualLambda / 2;

        if (compX >= 0 && compX <= w) {
          ctx.fillStyle = '#ef4444';
          ctx.font = 'bold 13px Prompt, sans-serif';
          ctx.fillText('▼ บริเวณอัด (Compression)', compX - 60, startY - 20);
        }
        if (rareX >= 0 && rareX <= w) {
          ctx.fillStyle = '#38bdf8';
          ctx.font = 'bold 13px Prompt, sans-serif';
          ctx.fillText('▼ บริเวณขยาย (Rarefaction)', rareX - 65, startY - 20);
        }
      }

      // Explanatory note
      ctx.fillStyle = '#fca5a5';
      ctx.font = '12px Sarabun, sans-serif';
      ctx.fillText('อนุภาคสั่นกลับไปกลับมาในแนวเดียวกับทิศการเคลื่อนที่ของคลื่น', 30, h - 20);
    }

    if (isPlaying) {
      const { rate } = updateParams();
      time += 0.016 * rate;
      animId = requestAnimationFrame(draw);
    }
  }

  // Event Listeners
  [freqSlider, ampSlider, speedSlider, rateSlider].forEach(slider => {
    if (slider) {
      slider.addEventListener('input', () => {
        updateParams();
        if (!isPlaying) draw();
      });
    }
  });

  function setSimRate(val, activeBtn) {
    if (rateSlider) {
      rateSlider.value = val;
      updateParams();
      if (!isPlaying) draw();
    }
    [rateUltraSlowBtn, rateSlowBtn, rateNormalBtn].forEach(b => {
      if (b) {
        b.classList.remove('btn-primary');
        b.classList.add('btn-outline');
      }
    });
    if (activeBtn) {
      activeBtn.classList.add('btn-primary');
      activeBtn.classList.remove('btn-outline');
    }
  }

  if (rateUltraSlowBtn) rateUltraSlowBtn.addEventListener('click', () => setSimRate(0.20, rateUltraSlowBtn));
  if (rateSlowBtn) rateSlowBtn.addEventListener('click', () => setSimRate(0.35, rateSlowBtn));
  if (rateNormalBtn) rateNormalBtn.addEventListener('click', () => setSimRate(1.00, rateNormalBtn));

  if (modeTransverseBtn && modeLongitudinalBtn) {
    modeTransverseBtn.addEventListener('click', () => {
      mode = 'transverse';
      modeTransverseBtn.classList.add('btn-primary');
      modeTransverseBtn.classList.remove('btn-outline');
      modeLongitudinalBtn.classList.remove('btn-primary');
      modeLongitudinalBtn.classList.add('btn-outline');
      if (!isPlaying) draw();
    });

    modeLongitudinalBtn.addEventListener('click', () => {
      mode = 'longitudinal';
      modeLongitudinalBtn.classList.add('btn-primary');
      modeLongitudinalBtn.classList.remove('btn-outline');
      modeTransverseBtn.classList.remove('btn-primary');
      modeTransverseBtn.classList.add('btn-outline');
      if (!isPlaying) draw();
    });
  }

  if (playPauseBtn) {
    playPauseBtn.addEventListener('click', () => {
      isPlaying = !isPlaying;
      playPauseBtn.textContent = isPlaying ? '⏸ หยุดชั่วคราว' : '▶ เล่นต่อ';
      if (isPlaying) draw();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      time = 0;
      if (!isPlaying) draw();
    });
  }

  if (showLabelsCheck) {
    showLabelsCheck.addEventListener('change', () => {
      if (!isPlaying) draw();
    });
  }

  // Initial call
  updateParams();
  draw();
}

/* ==========================================================================
   2.1 SIMULATOR: WAVE REFLECTION (การสะท้อนของคลื่น: ปลายตรึงแน่น, ปลายอิสระ, ผิวน้ำ 2D)
   ========================================================================== */
function initWaveReflectionSimulator() {
  const canvas = document.getElementById('canvas-wave-reflection');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Mode buttons
  const modeFixedBtn = document.getElementById('refl-mode-rope-fixed');
  const modeFreeBtn = document.getElementById('refl-mode-rope-free');
  const modeSurfaceBtn = document.getElementById('refl-mode-surface');

  // Control Panels
  const ropeControls = document.getElementById('refl-rope-controls');
  const surfaceControls = document.getElementById('refl-surface-controls');

  // Sub-controls
  const typePulseBtn = document.getElementById('refl-type-pulse');
  const typeContinuousBtn = document.getElementById('refl-type-continuous');
  const waveTypeVal = document.getElementById('refl-wave-type-val');
  const ampSlider = document.getElementById('refl-amp');
  const ampVal = document.getElementById('refl-amp-val');
  const speedSlider = document.getElementById('refl-speed');
  const speedVal = document.getElementById('refl-speed-val');
  const angleSlider = document.getElementById('refl-angle');
  const angleVal = document.getElementById('refl-angle-val');
  const lambdaSlider = document.getElementById('refl-lambda');
  const lambdaVal = document.getElementById('refl-lambda-val');
  const playBtn = document.getElementById('refl-play-btn');
  const resetBtn = document.getElementById('refl-reset-btn');
  const statusText = document.getElementById('refl-status-text');

  let mode = 'rope-fixed'; // 'rope-fixed', 'rope-free', 'surface'
  let waveType = 'pulse'; // 'pulse' or 'continuous'
  let isPlaying = true;
  let t = 0;
  let animId = null;

  function resize() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = 320;
  }
  window.addEventListener('resize', resize);
  resize();

  function pulse(x, x0, w, amp) {
    const dist = Math.abs(x - x0);
    if (dist > w) return 0;
    return amp * 0.5 * (1 + Math.cos((Math.PI * dist) / w));
  }

  function draw() {
    const w = canvas.width;
    const h = canvas.height;
    const centerY = h / 2;
    ctx.clearRect(0, 0, w, h);

    // Grid lines
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const simSpeed = parseFloat(speedSlider ? speedSlider.value : 0.4);
    if (speedVal) speedVal.textContent = `${simSpeed.toFixed(2)}x`;

    if (mode === 'rope-fixed' || mode === 'rope-free') {
      const A = parseFloat(ampSlider.value);
      if (ampVal) ampVal.textContent = `${A.toFixed(0)} px`;

      const wallX = w - 60;

      // Draw horizontal equilibrium
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(30, centerY);
      ctx.lineTo(wallX, centerY);
      ctx.stroke();
      ctx.setLineDash([]);

      const pulseW = 90;
      const waveVel = 140; // px/s
      const loopTime = ((wallX - 40) / waveVel) * 2.2;
      const curT = t % loopTime;

      // Incident pulse traveling to the right
      const incPos = 40 + waveVel * curT;
      // Reflected pulse traveling to the left after hitting wallX
      const refPos = 2 * wallX - incPos;

      // Fixed: -1 (phase inversion 180 deg)
      // Free: +1 (same phase 0 deg)
      const invFactor = (mode === 'rope-fixed') ? -1 : 1;

      // Continuous wave parameters
      const omega = 3.5;
      const k = 0.035;

      // Draw Rope
      ctx.beginPath();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';

      let endY = centerY;

      for (let x = 30; x <= wallX; x += 2) {
        let yDisp = 0;
        if (waveType === 'pulse') {
          const yInc = pulse(x, incPos, pulseW, A);
          let yRef = 0;
          if (incPos > wallX - pulseW) {
            yRef = pulse(x, refPos, pulseW, A * invFactor);
          }
          yDisp = yInc + yRef;
        } else {
          const dx = x - wallX;
          const yInc = A * 0.7 * Math.sin(k * dx - omega * t);
          const yRef = invFactor * A * 0.7 * Math.sin(-k * dx - omega * t);
          yDisp = yInc + yRef;
        }

        const py = centerY - yDisp;
        if (x === 30) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);

        if (x >= wallX - 2) endY = py;
      }
      ctx.stroke();

      // Draw Wall / Rod at wallX
      if (mode === 'rope-fixed') {
        // Rigid wall
        ctx.fillStyle = '#64748b';
        ctx.fillRect(wallX, 40, 24, h - 80);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.5;
        for (let i = 50; i < h - 80; i += 20) {
          ctx.beginPath();
          ctx.moveTo(wallX + 24, i);
          ctx.lineTo(wallX + 36, i + 12);
          ctx.stroke();
        }
        // Fixed knot
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(wallX, centerY, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f87171';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.font = 'bold 12px Sarabun, sans-serif';
        ctx.fillStyle = '#f87171';
        ctx.fillText('จุดตรึงแน่น (Node)', wallX - 110, 40);

        if (statusText) {
          if (incPos > wallX - pulseW && incPos < wallX + pulseW) {
            statusText.innerHTML = `⚡ <span style="color:#ef4444; font-weight:700;">คลื่นกำลังสะท้อนที่ปลายตรึง:</span> จุดตรึงถูกดึงไว้ ผนังออกแรงปฏิกิริยาดึงกลับ คลื่นสะท้อนกลับเฟส 180°`;
          } else if (incPos >= wallX + pulseW) {
            statusText.innerHTML = `↩️ <span style="color:#ef4444; font-weight:700;">คลื่นสะท้อนกลับเฟส 180°:</span> สันคลื่นกลายเป็นท้องคลื่น วิ่งกลับไปทางซ้าย`;
          } else {
            statusText.innerHTML = `➔ คลื่นตกกระทบ (สันคลื่น) กำลังวิ่งเข้าหาปลายตรึงแน่น...`;
          }
        }
      } else {
        // Free sliding rod
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(wallX, 35);
        ctx.lineTo(wallX, h - 35);
        ctx.stroke();

        // Sliding ring
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(wallX, endY, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.font = 'bold 12px Sarabun, sans-serif';
        ctx.fillStyle = '#34d399';
        ctx.fillText('ห่วงเลื่อนอิสระ (Antinode)', wallX - 140, 40);

        if (statusText) {
          if (incPos > wallX - pulseW && incPos < wallX + pulseW) {
            statusText.innerHTML = `✨ <span style="color:#10b981; font-weight:700;">คลื่นกำลังสะท้อนที่ปลายอิสระ:</span> ห่วงเลื่อนขึ้นได้อิสระ แอมพลิจูดพุ่งขึ้นเป็น 2A`;
          } else if (incPos >= wallX + pulseW) {
            statusText.innerHTML = `↩️ <span style="color:#10b981; font-weight:700;">คลื่นสะท้อนเฟสเดิม 0°:</span> สันคลื่นสะท้อนเป็นสันคลื่น วิ่งกลับไปทางซ้าย`;
          } else {
            statusText.innerHTML = `➔ คลื่นตกกระทบ (สันคลื่น) กำลังวิ่งเข้าหาปลายอิสระ...`;
          }
        }
      }
    } else {
      // 2D Surface Wave Reflection
      const angleDeg = parseFloat(angleSlider.value);
      if (angleVal) angleVal.textContent = `${angleDeg}°`;
      const lambda = parseFloat(lambdaSlider.value);
      if (lambdaVal) lambdaVal.textContent = `${lambda} px`;

      const thetaRad = (angleDeg * Math.PI) / 180;
      const barrierY = h - 60;
      const pX = w / 2;
      const pY = barrierY;

      // Reflective Barrier
      ctx.fillStyle = '#475569';
      ctx.fillRect(40, barrierY, w - 80, 16);
      ctx.strokeStyle = '#64748b';
      for (let x = 50; x < w - 80; x += 25) {
        ctx.beginPath();
        ctx.moveTo(x, barrierY + 16);
        ctx.lineTo(x + 12, barrierY + 28);
        ctx.stroke();
      }
      ctx.fillStyle = '#94a3b8';
      ctx.font = '12px Sarabun, sans-serif';
      ctx.fillText('ผิวสะท้อน / แผ่นกั้น (Reflective Barrier)', w / 2 - 100, barrierY + 36);

      // Normal Line
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(pX, 30);
      ctx.lineTo(pX, barrierY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillText('เส้นแนวฉาก (Normal)', pX + 8, 45);

      const rayLen = 220;
      const startX = pX - rayLen * Math.sin(thetaRad);
      const startY = pY - rayLen * Math.cos(thetaRad);

      // Incident ray
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(pX, pY);
      ctx.stroke();

      // Incident ray label & arrow
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 12px Sarabun, sans-serif';
      ctx.fillText('รังสีตกกระทบ (v) ➔', (startX + pX) / 2 - 50, (startY + pY) / 2 - 10);

      // Reflected ray
      const endX = pX + rayLen * Math.sin(thetaRad);
      const endY = pY - rayLen * Math.cos(thetaRad);

      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pX, pY);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      // Reflected ray label
      ctx.fillStyle = '#f87171';
      ctx.fillText('➔ รังสีสะท้อน (v)', (pX + endX) / 2 + 10, (pY + endY) / 2 - 10);

      // Draw wavefronts moving forward
      const numWaves = 6;
      const waveSpeed = 45;

      // Incident wavefronts (moving towards barrier at pX, pY)
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
      ctx.lineWidth = 2;
      for (let i = 0; i < numWaves; i++) {
        const sInc = (waveSpeed * t + i * lambda) % rayLen;
        const cx = startX + sInc * Math.sin(thetaRad);
        const cy = startY + sInc * Math.cos(thetaRad);
        const wfLen = 50;
        ctx.beginPath();
        ctx.moveTo(cx - wfLen * Math.cos(thetaRad), cy + wfLen * Math.sin(thetaRad));
        ctx.lineTo(cx + wfLen * Math.cos(thetaRad), cy - wfLen * Math.sin(thetaRad));
        ctx.stroke();
      }

      // Reflected wavefronts (moving away from barrier into upper right)
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.6)';
      ctx.lineWidth = 2;
      for (let i = 0; i < numWaves; i++) {
        const sRef = (waveSpeed * t + i * lambda) % rayLen;
        const cx = pX + sRef * Math.sin(thetaRad);
        const cy = pY - sRef * Math.cos(thetaRad);
        const wfLen = 50;
        ctx.beginPath();
        ctx.moveTo(cx - wfLen * Math.cos(thetaRad), cy - wfLen * Math.sin(thetaRad));
        ctx.lineTo(cx + wfLen * Math.cos(thetaRad), cy + wfLen * Math.sin(thetaRad));
        ctx.stroke();
      }

      // Angle Arcs
      const arcR = 55;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pX, pY, arcR, -Math.PI / 2 - thetaRad, -Math.PI / 2);
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.fillText(`θ_i = ${angleDeg}°`, pX - arcR - 25, pY - 30);

      ctx.strokeStyle = '#f87171';
      ctx.beginPath();
      ctx.arc(pX, pY, arcR, -Math.PI / 2, -Math.PI / 2 + thetaRad);
      ctx.stroke();
      ctx.fillStyle = '#f87171';
      ctx.fillText(`θ_r = ${angleDeg}°`, pX + 25, pY - 30);

      if (statusText) {
        statusText.innerHTML = `🎯 <strong>กฎการสะท้อน:</strong> มุมตกกระทบ (θ_i = ${angleDeg}°) เท่ากับ มุมสะท้อน (θ_r = ${angleDeg}°) เสมอ`;
      }
    }

    if (isPlaying) {
      t += 0.016 * simSpeed;
      animId = requestAnimationFrame(draw);
    }
  }

  function setMode(newMode) {
    mode = newMode;
    [modeFixedBtn, modeFreeBtn, modeSurfaceBtn].forEach(b => {
      b.classList.remove('btn-primary');
      b.classList.add('btn-outline');
    });

    if (mode === 'rope-fixed') {
      modeFixedBtn.classList.add('btn-primary');
      modeFixedBtn.classList.remove('btn-outline');
      ropeControls.style.display = 'flex';
      surfaceControls.style.display = 'none';
    } else if (mode === 'rope-free') {
      modeFreeBtn.classList.add('btn-primary');
      modeFreeBtn.classList.remove('btn-outline');
      ropeControls.style.display = 'flex';
      surfaceControls.style.display = 'none';
    } else {
      modeSurfaceBtn.classList.add('btn-primary');
      modeSurfaceBtn.classList.remove('btn-outline');
      ropeControls.style.display = 'none';
      surfaceControls.style.display = 'flex';
    }
    t = 0;
    if (!isPlaying) draw();
  }

  if (modeFixedBtn) modeFixedBtn.addEventListener('click', () => setMode('rope-fixed'));
  if (modeFreeBtn) modeFreeBtn.addEventListener('click', () => setMode('rope-free'));
  if (modeSurfaceBtn) modeSurfaceBtn.addEventListener('click', () => setMode('surface'));

  if (typePulseBtn) {
    typePulseBtn.addEventListener('click', () => {
      waveType = 'pulse';
      typePulseBtn.classList.add('btn-primary');
      typePulseBtn.classList.remove('btn-outline');
      typeContinuousBtn.classList.remove('btn-primary');
      typeContinuousBtn.classList.add('btn-outline');
      if (waveTypeVal) waveTypeVal.textContent = 'คลื่นดล 1 ลูก (Pulse)';
      t = 0;
      if (!isPlaying) draw();
    });
  }

  if (typeContinuousBtn) {
    typeContinuousBtn.addEventListener('click', () => {
      waveType = 'continuous';
      typeContinuousBtn.classList.add('btn-primary');
      typeContinuousBtn.classList.remove('btn-outline');
      typePulseBtn.classList.remove('btn-primary');
      typePulseBtn.classList.add('btn-outline');
      if (waveTypeVal) waveTypeVal.textContent = 'คลื่นต่อเนื่อง (Continuous)';
      t = 0;
      if (!isPlaying) draw();
    });
  }

  [ampSlider, speedSlider, angleSlider, lambdaSlider].forEach(s => {
    if (s) {
      s.addEventListener('input', () => {
        if (!isPlaying) draw();
      });
    }
  });

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      isPlaying = !isPlaying;
      playBtn.textContent = isPlaying ? '⏸ หยุดชั่วคราว' : '▶ เล่นต่อ';
      if (isPlaying) draw();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      t = 0;
      if (!isPlaying) draw();
    });
  }

  draw();
}

/* ==========================================================================
   2.2 SIMULATOR: WAVE REFRACTION (การหักเหของคลื่น และ กฎของสเนลล์)
   ========================================================================== */
function initWaveRefractionSimulator() {
  const canvas = document.getElementById('canvas-wave-refraction');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Preset buttons
  const presetDeepShallow = document.getElementById('refr-preset-deep-shallow');
  const presetShallowDeep = document.getElementById('refr-preset-shallow-deep');
  const presetNormal = document.getElementById('refr-preset-normal');

  // Sliders
  const theta1Slider = document.getElementById('refr-theta1');
  const theta1Val = document.getElementById('refr-theta1-val');
  const v1Slider = document.getElementById('refr-v1');
  const v1Val = document.getElementById('refr-v1-val');
  const v2Slider = document.getElementById('refr-v2');
  const v2Val = document.getElementById('refr-v2-val');
  const rateSlider = document.getElementById('refr-rate');
  const rateVal = document.getElementById('refr-rate-val');
  const playBtn = document.getElementById('refr-play-btn');
  const resetBtn = document.getElementById('refr-reset-btn');
  const statusText = document.getElementById('refr-status-text');

  let isPlaying = true;
  let t = 0;
  let animId = null;

  function resize() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = 340;
  }
  window.addEventListener('resize', resize);
  resize();

  function draw() {
    const w = canvas.width;
    const h = canvas.height;
    const boundaryY = h / 2;
    const pX = w / 2;
    const pY = boundaryY;

    ctx.clearRect(0, 0, w, h);

    const theta1Deg = parseFloat(theta1Slider.value);
    const v1 = parseFloat(v1Slider.value);
    const v2 = parseFloat(v2Slider.value);
    const simRate = parseFloat(rateSlider ? rateSlider.value : 0.4);

    if (theta1Val) theta1Val.textContent = `${theta1Deg.toFixed(1)}°`;
    if (v1Val) v1Val.textContent = `${v1.toFixed(0)} cm/s`;
    if (v2Val) v2Val.textContent = `${v2.toFixed(0)} cm/s`;
    if (rateVal) rateVal.textContent = `${simRate.toFixed(2)}x`;

    // Medium 1 (Upper) Background
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, boundaryY);
    ctx.fillStyle = 'rgba(2, 132, 199, 0.15)';
    ctx.fillRect(0, 0, w, boundaryY);

    // Medium 2 (Lower) Background
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, boundaryY, w, boundaryY);
    ctx.fillStyle = 'rgba(13, 148, 136, 0.2)';
    ctx.fillRect(0, boundaryY, w, boundaryY);

    // Labels for Media
    ctx.font = 'bold 13px Prompt, sans-serif';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(`ตัวกลางที่ 1 (${v1 > v2 ? 'บริเวณน้ำลึก' : 'บริเวณน้ำตื้น'}): v₁ = ${v1.toFixed(0)} cm/s`, 25, 30);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillText(`ตัวกลางที่ 2 (${v2 < v1 ? 'บริเวณน้ำตื้น' : 'บริเวณน้ำลึก'}): v₂ = ${v2.toFixed(0)} cm/s`, 25, boundaryY + 30);

    // Boundary Line
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, boundaryY);
    ctx.lineTo(w, boundaryY);
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px Sarabun, sans-serif';
    ctx.fillText('รอยต่อตัวกลาง (Boundary)', w - 160, boundaryY - 8);

    // Normal Line
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(pX, 15);
    ctx.lineTo(pX, h - 15);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillText('เส้นแนวฉาก', pX + 8, 30);

    // Snell's Law Calculation: sin(theta2) = (v2 / v1) * sin(theta1)
    const theta1Rad = (theta1Deg * Math.PI) / 180;
    const sinTheta1 = Math.sin(theta1Rad);
    const sinTheta2 = (v2 / v1) * sinTheta1;

    let isTotalInternalReflect = false;
    let theta2Rad = 0;
    let theta2Deg = 0;

    if (sinTheta2 > 1.0) {
      isTotalInternalReflect = true;
    } else {
      theta2Rad = Math.asin(sinTheta2);
      theta2Deg = (theta2Rad * 180) / Math.PI;
    }

    const rayLen = 150;

    // Incident Ray (Medium 1: coming from top-left)
    const incStartX = pX - rayLen * Math.sin(theta1Rad);
    const incStartY = pY - rayLen * Math.cos(theta1Rad);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(incStartX, incStartY);
    ctx.lineTo(pX, pY);
    ctx.stroke();

    // Incident arrow & label
    const midIncX = (incStartX + pX) / 2;
    const midIncY = (incStartY + pY) / 2;
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 12px Sarabun, sans-serif';
    ctx.fillText('รังสีตกกระทบ (v₁) ➔', midIncX - 60, midIncY - 12);

    // Refracted or Reflected Ray
    if (!isTotalInternalReflect) {
      const refEndX = pX + rayLen * Math.sin(theta2Rad);
      const refEndY = pY + rayLen * Math.cos(theta2Rad);

      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(pX, pY);
      ctx.lineTo(refEndX, refEndY);
      ctx.stroke();

      const midRefX = (pX + refEndX) / 2;
      const midRefY = (pY + refEndY) / 2;
      ctx.fillStyle = '#2dd4bf';
      ctx.fillText('➔ รังสีหักเห (v₂)', midRefX + 15, midRefY + 15);

      // Angle theta2 Arc
      const arcR = 50;
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pX, pY, arcR, Math.PI / 2 - theta2Rad, Math.PI / 2);
      ctx.stroke();
      ctx.fillStyle = '#2dd4bf';
      ctx.fillText(`θ₂ = ${theta2Deg.toFixed(1)}°`, pX + arcR * 0.4 + 10, pY + arcR * 0.7);

      // Wavefronts in Medium 1 & 2 (Moving forward correctly!)
      const f0 = 1.4;
      const lambda1 = (v1 / f0) * 0.35;
      const lambda2 = (v2 / f0) * 0.35;
      const travelSpeed1 = v1 * 0.45;
      const travelSpeed2 = v2 * 0.45;

      // Draw wavefronts in Medium 1 (moving towards boundary at pX, pY)
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 7; i++) {
        const s1 = (travelSpeed1 * t + i * lambda1) % rayLen;
        const cx = incStartX + s1 * Math.sin(theta1Rad);
        const cy = incStartY + s1 * Math.cos(theta1Rad);
        const wfLen = 55;
        ctx.beginPath();
        ctx.moveTo(cx - wfLen * Math.cos(theta1Rad), cy + wfLen * Math.sin(theta1Rad));
        ctx.lineTo(cx + wfLen * Math.cos(theta1Rad), cy - wfLen * Math.sin(theta1Rad));
        ctx.stroke();
      }

      // Draw wavefronts in Medium 2 (moving away from boundary at pX, pY)
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.55)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 7; i++) {
        const s2 = (travelSpeed2 * t + i * lambda2) % rayLen;
        const cx = pX + s2 * Math.sin(theta2Rad);
        const cy = pY + s2 * Math.cos(theta2Rad);
        const wfLen = 55;
        ctx.beginPath();
        ctx.moveTo(cx - wfLen * Math.cos(theta2Rad), cy + wfLen * Math.sin(theta2Rad));
        ctx.lineTo(cx + wfLen * Math.cos(theta2Rad), cy - wfLen * Math.sin(theta2Rad));
        ctx.stroke();
      }

      // Update status
      if (statusText) {
        const rel = v1 > v2 ? 'เบนเข้าหาเส้นแนวฉาก (θ₂ < θ₁)' : (v1 < v2 ? 'เบนออกจากเส้นแนวฉาก (θ₂ > θ₁)' : 'ทิศทางคงเดิม');
        statusText.innerHTML = `มุมหักเห <strong>θ₂ = ${theta2Deg.toFixed(1)}°</strong> | ${rel} | กฎของสเนลล์: sin(${theta1Deg}°)/sin(${theta2Deg.toFixed(1)}°) = ${(v1/v2).toFixed(2)}`;
      }
    } else {
      // Total internal reflection ray
      const tirEndX = pX + rayLen * Math.sin(theta1Rad);
      const tirEndY = pY - rayLen * Math.cos(theta1Rad);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(pX, pY);
      ctx.lineTo(tirEndX, tirEndY);
      ctx.stroke();

      if (statusText) {
        statusText.innerHTML = `⚠️ <span style="color:#ef4444; font-weight:700;">เกิดการสะท้อนกลับหมด (Total Internal Reflection):</span> มุมตกกระทบโตกว่ามุมวิกฤต ไม่เกิดคลื่นหักเหในตัวกลางที่ 2`;
      }
    }

    // Angle theta1 Arc
    const arcR = 50;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pX, pY, arcR, -Math.PI / 2 - theta1Rad, -Math.PI / 2);
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(`θ₁ = ${theta1Deg.toFixed(1)}°`, pX - arcR - 25, pY - 20);

    if (isPlaying) {
      t += 0.016 * simRate;
      animId = requestAnimationFrame(draw);
    }
  }

  // Presets
  if (presetDeepShallow) {
    presetDeepShallow.addEventListener('click', () => {
      theta1Slider.value = 45;
      v1Slider.value = 120;
      v2Slider.value = 65;
      [presetDeepShallow, presetShallowDeep, presetNormal].forEach(b => {
        b.classList.remove('btn-primary');
        b.classList.add('btn-outline');
      });
      presetDeepShallow.classList.add('btn-primary');
      presetDeepShallow.classList.remove('btn-outline');
      if (!isPlaying) draw();
    });
  }

  if (presetShallowDeep) {
    presetShallowDeep.addEventListener('click', () => {
      theta1Slider.value = 30;
      v1Slider.value = 65;
      v2Slider.value = 120;
      [presetDeepShallow, presetShallowDeep, presetNormal].forEach(b => {
        b.classList.remove('btn-primary');
        b.classList.add('btn-outline');
      });
      presetShallowDeep.classList.add('btn-primary');
      presetShallowDeep.classList.remove('btn-outline');
      if (!isPlaying) draw();
    });
  }

  if (presetNormal) {
    presetNormal.addEventListener('click', () => {
      theta1Slider.value = 0;
      v1Slider.value = 120;
      v2Slider.value = 65;
      [presetDeepShallow, presetShallowDeep, presetNormal].forEach(b => {
        b.classList.remove('btn-primary');
        b.classList.add('btn-outline');
      });
      presetNormal.classList.add('btn-primary');
      presetNormal.classList.remove('btn-outline');
      if (!isPlaying) draw();
    });
  }

  [theta1Slider, v1Slider, v2Slider, rateSlider].forEach(s => {
    if (s) {
      s.addEventListener('input', () => {
        if (!isPlaying) draw();
      });
    }
  });

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      isPlaying = !isPlaying;
      playBtn.textContent = isPlaying ? '⏸ หยุดชั่วคราว' : '▶ เล่นต่อ';
      if (isPlaying) draw();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      t = 0;
      if (!isPlaying) draw();
    });
  }

  draw();
}

/* ==========================================================================
   2.3 SIMULATOR: WAVE DIFFRACTION (การเลี้ยวเบนของคลื่น และ หลักของฮอยเกนส์)
   ========================================================================== */
function initWaveDiffractionSimulator() {
  const canvas = document.getElementById('canvas-wave-diffraction');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Mode & Presets
  const modeSlitBtn = document.getElementById('diff-mode-slit');
  const modeEdgeBtn = document.getElementById('diff-mode-edge');
  const presetNarrowBtn = document.getElementById('diff-preset-narrow');
  const presetWideBtn = document.getElementById('diff-preset-wide');

  // Sliders
  const widthSlider = document.getElementById('diff-width');
  const widthVal = document.getElementById('diff-width-val');
  const lambdaSlider = document.getElementById('diff-lambda');
  const lambdaVal = document.getElementById('diff-lambda-val');
  const speedSlider = document.getElementById('diff-speed');
  const speedVal = document.getElementById('diff-speed-val');
  const playBtn = document.getElementById('diff-play-btn');
  const resetBtn = document.getElementById('diff-reset-btn');
  const statusBadge = document.getElementById('diff-status-badge');

  let mode = 'slit'; // 'slit' or 'edge'
  let isPlaying = true;
  let t = 0;
  let animId = null;

  function resize() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = 320;
  }
  window.addEventListener('resize', resize);
  resize();

  function draw() {
    const w = canvas.width;
    const h = canvas.height;
    const centerY = h / 2;
    const barrierX = Math.floor(w * 0.35);

    ctx.clearRect(0, 0, w, h);

    const d = parseFloat(widthSlider.value);
    const lambda = parseFloat(lambdaSlider.value);
    const simSpeed = parseFloat(speedSlider ? speedSlider.value : 0.4);

    if (widthVal) widthVal.textContent = `${d} px`;
    if (lambdaVal) lambdaVal.textContent = `${lambda} px`;
    if (speedVal) speedVal.textContent = `${simSpeed.toFixed(2)}x`;

    // Background grid
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const waveSpeed = 45;
    const phaseOffset = (waveSpeed * t) % lambda;

    // 1. Left side: Incoming plane waves
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    for (let x = phaseOffset; x < barrierX; x += lambda) {
      ctx.beginPath();
      ctx.moveTo(x, 20);
      ctx.lineTo(x, h - 20);
      ctx.stroke();
    }

    // Direction arrow on left
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 12px Sarabun, sans-serif';
    ctx.fillText('คลื่นตกกระทบหน้าตรง (v ➔)', 25, 40);

    // 2. Draw Barriers
    ctx.fillStyle = '#475569';
    if (mode === 'slit') {
      const topBarrierH = centerY - d / 2;
      const botBarrierY = centerY + d / 2;
      const botBarrierH = h - botBarrierY;

      // Top barrier
      ctx.fillRect(barrierX - 8, 0, 16, topBarrierH);
      // Bottom barrier
      ctx.fillRect(barrierX - 8, botBarrierY, 16, botBarrierH);

      // Dimension indicator for slit width d
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(barrierX - 20, topBarrierH);
      ctx.lineTo(barrierX - 20, botBarrierY);
      ctx.stroke();
      ctx.fillStyle = '#f87171';
      ctx.fillText(`d = ${d}`, barrierX - 65, centerY + 4);

      // 3. Right side: Diffracted wave pattern
      const maxR = w - barrierX;
      const isNarrow = (d <= lambda * 1.15);

      if (isNarrow) {
        // Nearly ideal point source circular wavelets
        ctx.strokeStyle = '#2dd4bf';
        ctx.lineWidth = 2.5;
        for (let r = phaseOffset; r < maxR; r += lambda) {
          ctx.beginPath();
          ctx.arc(barrierX, centerY, r, -Math.PI / 2, Math.PI / 2);
          ctx.stroke();
        }

        // Center Huygens source dot
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(barrierX, centerY, 5, 0, Math.PI * 2);
        ctx.fill();

        if (statusBadge) {
          statusBadge.innerHTML = `✨ <strong>d ≤ λ (${(d/lambda).toFixed(2)}):</strong> ช่องแคบทำหน้าที่เสมือนแหล่งกำเนิดคลื่นจุด เกิดการเลี้ยวเบนเป็นวงกลมสมบูรณ์รอบทิศทาง`;
          statusBadge.style.color = '#10b981';
        }
      } else {
        // Wide slit: central straight wavefronts with curved edges
        const halfD = d / 2;
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2.5;

        for (let r = phaseOffset; r < maxR; r += lambda) {
          const straightX = barrierX + r;
          // Central straight line
          ctx.beginPath();
          ctx.moveTo(straightX, centerY - halfD);
          ctx.lineTo(straightX, centerY + halfD);
          ctx.stroke();

          // Top edge curved arc
          ctx.beginPath();
          ctx.arc(barrierX, centerY - halfD, r, -Math.PI / 2, 0);
          ctx.stroke();

          // Bottom edge curved arc
          ctx.beginPath();
          ctx.arc(barrierX, centerY + halfD, r, 0, Math.PI / 2);
          ctx.stroke();
        }

        if (statusBadge) {
          statusBadge.innerHTML = `⚠️ <strong>d > λ (${(d/lambda).toFixed(2)}):</strong> ช่องเปิดกว้าง คลื่นส่วนใหญ่ผ่านเป็นหน้าตรง เลี้ยวเบนเฉพาะบริเวณริมขอบ`;
          statusBadge.style.color = '#d97706';
        }
      }
    } else {
      // Single Edge Obstacle Mode
      // Barrier covers top half down to centerY
      ctx.fillRect(barrierX - 8, 0, 16, centerY);

      // Edge indicator
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(barrierX, centerY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillText('ขอบสิ่งกีดขวาง', barrierX - 95, centerY - 10);

      // Behind the obstacle: waves continue in lower half, and curve upward into the shadow region
      const maxR = w - barrierX;
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 2.5;

      for (let r = phaseOffset; r < maxR; r += lambda) {
        const straightX = barrierX + r;
        // Straight portion in illuminated lower zone
        ctx.beginPath();
        ctx.moveTo(straightX, centerY);
        ctx.lineTo(straightX, h - 20);
        ctx.stroke();

        // Curved arc bending into top shadow region
        ctx.beginPath();
        ctx.arc(barrierX, centerY, r, -Math.PI / 2, 0);
        ctx.stroke();
      }

      // Shadow zone label
      ctx.fillStyle = '#94a3b8';
      ctx.font = '12px Sarabun, sans-serif';
      ctx.fillText('เขตเงาหลังสิ่งกีดขวาง (คลื่นแผ่อ้อมเข้ามา)', barrierX + 30, centerY - 40);

      if (statusBadge) {
        statusBadge.innerHTML = `🌊 <strong>การเลี้ยวเบนผ่านขอบสิ่งกีดขวาง:</strong> คลื่นแผ่อ้อมขอบเข้าไปยังบริเวณด้านหลังของสิ่งกีดขวางตามหลักฮอยเกนส์`;
        statusBadge.style.color = '#8b5cf6';
      }
    }

    if (isPlaying) {
      t += 0.016 * simSpeed;
      animId = requestAnimationFrame(draw);
    }
  }

  // Event Listeners
  if (modeSlitBtn) {
    modeSlitBtn.addEventListener('click', () => {
      mode = 'slit';
      modeSlitBtn.classList.add('btn-primary');
      modeSlitBtn.classList.remove('btn-outline');
      modeEdgeBtn.classList.remove('btn-primary');
      modeEdgeBtn.classList.add('btn-outline');
      if (!isPlaying) draw();
    });
  }

  if (modeEdgeBtn) {
    modeEdgeBtn.addEventListener('click', () => {
      mode = 'edge';
      modeEdgeBtn.classList.add('btn-primary');
      modeEdgeBtn.classList.remove('btn-outline');
      modeSlitBtn.classList.remove('btn-primary');
      modeSlitBtn.classList.add('btn-outline');
      if (!isPlaying) draw();
    });
  }

  if (presetNarrowBtn) {
    presetNarrowBtn.addEventListener('click', () => {
      mode = 'slit';
      modeSlitBtn.classList.add('btn-primary');
      modeSlitBtn.classList.remove('btn-outline');
      modeEdgeBtn.classList.remove('btn-primary');
      modeEdgeBtn.classList.add('btn-outline');
      widthSlider.value = 25;
      lambdaSlider.value = 35;
      if (!isPlaying) draw();
    });
  }

  if (presetWideBtn) {
    presetWideBtn.addEventListener('click', () => {
      mode = 'slit';
      modeSlitBtn.classList.add('btn-primary');
      modeSlitBtn.classList.remove('btn-outline');
      modeEdgeBtn.classList.remove('btn-primary');
      modeEdgeBtn.classList.add('btn-outline');
      widthSlider.value = 110;
      lambdaSlider.value = 30;
      if (!isPlaying) draw();
    });
  }

  [widthSlider, lambdaSlider, speedSlider].forEach(s => {
    if (s) {
      s.addEventListener('input', () => {
        if (!isPlaying) draw();
      });
    }
  });

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      isPlaying = !isPlaying;
      playBtn.textContent = isPlaying ? '⏸ หยุดชั่วคราว' : '▶ เล่นต่อ';
      if (isPlaying) draw();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      t = 0;
      if (!isPlaying) draw();
    });
  }

  draw();
}

/* ==========================================================================
   3. SIMULATOR 2: WAVE SUPERPOSITION & INTERFERENCE SIMULATOR
   ========================================================================== */
function initSuperpositionSimulator() {
  const canvas = document.getElementById('canvas-wave-superposition');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Controls
  const constructiveBtn = document.getElementById('super-constructive-btn');
  const destructiveBtn = document.getElementById('super-destructive-btn');
  const continuousBtn = document.getElementById('super-continuous-btn');
  const playPauseBtn = document.getElementById('super-play-btn');
  const resetBtn = document.getElementById('super-reset-btn');
  const statusBadge = document.getElementById('super-status-badge');

  let mode = 'constructive'; // 'constructive', 'destructive', 'continuous'
  let isPlaying = true;
  let t = 0;
  let animId = null;

  function resize() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = 320;
  }
  window.addEventListener('resize', resize);
  resize();

  function pulse(x, x0, width, amp) {
    const dist = Math.abs(x - x0);
    if (dist > width) return 0;
    // Raised cosine pulse
    return amp * 0.5 * (1 + Math.cos((Math.PI * dist) / width));
  }

  function draw() {
    const w = canvas.width;
    const h = canvas.height;
    const centerY = h / 2;
    const speed = 120; // px per second

    ctx.clearRect(0, 0, w, h);

    // Background grid
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Equilibrium line
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(w, centerY);
    ctx.stroke();
    ctx.setLineDash([]);

    const pulseWidth = 100;
    const amp1 = 60;
    const amp2 = (mode === 'destructive') ? -60 : 60;

    // Pulse positions
    // Start pulse 1 at x = 80, pulse 2 at x = w - 80
    // Center point is w / 2
    const center = w / 2;
    const travelDist = (center - 80);
    const loopDuration = (travelDist * 2.2) / speed;
    const curTime = t % loopDuration;

    const pos1 = 80 + speed * curTime;
    const pos2 = (w - 80) - speed * curTime;

    // Draw component wave 1 (Blue)
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    for (let x = 0; x <= w; x += 2) {
      let y1 = 0;
      if (mode === 'continuous') {
        const k = 0.035;
        const omega = 3.5;
        y1 = 35 * Math.sin(k * x - omega * t);
      } else {
        y1 = pulse(x, pos1, pulseWidth, amp1);
      }
      const py = centerY - y1;
      if (x === 0) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw component wave 2 (Green)
    ctx.beginPath();
    ctx.strokeStyle = (mode === 'destructive') ? 'rgba(239, 68, 68, 0.7)' : 'rgba(34, 197, 94, 0.7)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    for (let x = 0; x <= w; x += 2) {
      let y2 = 0;
      if (mode === 'continuous') {
        const k = 0.035;
        const omega = 3.5;
        y2 = 35 * Math.sin(k * x + omega * t);
      } else {
        y2 = pulse(x, pos2, pulseWidth, amp2);
      }
      const py = centerY - y2;
      if (x === 0) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw Resultant Wave (Bold Glowing Purple)
    ctx.beginPath();
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 4;
    let maxSuperDisp = 0;

    for (let x = 0; x <= w; x += 2) {
      let yTot = 0;
      if (mode === 'continuous') {
        const k = 0.035;
        const omega = 3.5;
        yTot = 35 * Math.sin(k * x - omega * t) + 35 * Math.sin(k * x + omega * t);
      } else {
        const y1 = pulse(x, pos1, pulseWidth, amp1);
        const y2 = pulse(x, pos2, pulseWidth, amp2);
        yTot = y1 + y2;
      }
      if (Math.abs(yTot) > maxSuperDisp) maxSuperDisp = Math.abs(yTot);

      const py = centerY - yTot;
      if (x === 0) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    }
    ctx.stroke();

    // Center Reference Point
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(center, centerY, 4, 0, Math.PI * 2);
    ctx.fill();

    // Update status text
    if (statusBadge) {
      if (mode === 'constructive') {
        const isOverlap = Math.abs(pos1 - center) < 20;
        statusBadge.innerHTML = isOverlap
          ? '🔥 รวมแบบเสริมเต็มที่: แอมพลิจูดรวม = A₁ + A₂ = 120'
          : `คลื่น 1 (น้ำเงิน) และ คลื่น 2 (เขียว) กำลังวิ่งเข้าหากัน`;
      } else if (mode === 'destructive') {
        const isOverlap = Math.abs(pos1 - center) < 20;
        statusBadge.innerHTML = isOverlap
          ? '⚡ รวมแบบหักล้างสมบูรณ์: การกระจัดสุทธิ = 0 (ราบเรียบชั่วขณะ)'
          : `คลื่น 1 (+A) และ คลื่น 2 (-A) กำลังวิ่งเข้าหากัน`;
      } else {
        statusBadge.innerHTML = 'คลื่นต่อเนื่อง 2 ขบวนสวนทางกัน เกิดคลื่นนิ่ง (Standing Wave) มีบัพ (Node) และปฏิบัพ (Antinode)';
      }
    }

    // Legend
    ctx.font = '12px Sarabun, sans-serif';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('--- คลื่น 1 (เคลื่อนที่ไปทางขวา ➔)', 20, 30);
    ctx.fillStyle = (mode === 'destructive') ? '#f87171' : '#4ade80';
    ctx.fillText('--- คลื่น 2 (เคลื่อนที่ไปทางซ้าย 🠔)', 20, 50);
    ctx.fillStyle = '#c084fc';
    ctx.fillText('— คลื่นรวมลัพธ์ (Resultant Wave: y₁ + y₂)', 20, 70);

    if (isPlaying) {
      t += 0.016;
      animId = requestAnimationFrame(draw);
    }
  }

  // Switch modes
  function setMode(newMode) {
    mode = newMode;
    [constructiveBtn, destructiveBtn, continuousBtn].forEach(b => {
      if (b) {
        b.classList.remove('btn-primary');
        b.classList.add('btn-outline');
      }
    });
    if (mode === 'constructive' && constructiveBtn) {
      constructiveBtn.classList.add('btn-primary');
      constructiveBtn.classList.remove('btn-outline');
    } else if (mode === 'destructive' && destructiveBtn) {
      destructiveBtn.classList.add('btn-primary');
      destructiveBtn.classList.remove('btn-outline');
    } else if (mode === 'continuous' && continuousBtn) {
      continuousBtn.classList.add('btn-primary');
      continuousBtn.classList.remove('btn-outline');
    }
    t = 0;
    if (!isPlaying) draw();
  }

  if (constructiveBtn) constructiveBtn.addEventListener('click', () => setMode('constructive'));
  if (destructiveBtn) destructiveBtn.addEventListener('click', () => setMode('destructive'));
  if (continuousBtn) continuousBtn.addEventListener('click', () => setMode('continuous'));

  if (playPauseBtn) {
    playPauseBtn.addEventListener('click', () => {
      isPlaying = !isPlaying;
      playPauseBtn.textContent = isPlaying ? '⏸ หยุดชั่วคราว' : '▶ เล่นต่อ';
      if (isPlaying) draw();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      t = 0;
      if (!isPlaying) draw();
    });
  }

  draw();
}

/* ==========================================================================
   4. SIMULATOR 3: RESONANCE SIMULATOR (ชุดลูกตุ้มของบาร์ตัน & การสั่นพ้อง)
   ========================================================================== */
function initResonanceSimulator() {
  const canvas = document.getElementById('canvas-resonance');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Controls
  const driveFreqSlider = document.getElementById('res-drive-freq');
  const driveFreqVal = document.getElementById('res-drive-freq-val');
  const autoMatchBtn = document.getElementById('res-auto-match-btn');
  const playPauseBtn = document.getElementById('res-play-btn');
  const resetBtn = document.getElementById('res-reset-btn');
  const statusText = document.getElementById('res-status-text');

  let isPlaying = true;
  let t = 0;
  let animId = null;

  function resize() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = 360;
  }
  window.addEventListener('resize', resize);
  resize();

  // Pendulum data (5 pendulums connected by string)
  // Lengths in meters, natural freq f0 = (1 / 2pi) * sqrt(g / L), with g = 9.8 m/s^2
  const g = 9.8;
  const pendulums = [
    { id: 'A', name: 'ลูกตุ้ม A', L: 0.35, color: '#38bdf8' },
    { id: 'B', name: 'ลูกตุ้ม B (ต้นกำเนิด)', L: 0.60, color: '#ef4444' }, // Target natural frequency
    { id: 'C', name: 'ลูกตุ้ม C', L: 0.45, color: '#38bdf8' },
    { id: 'D', name: 'ลูกตุ้ม D (ยาวเท่า B)', L: 0.60, color: '#f43f5e' }, // Resonant match!
    { id: 'E', name: 'ลูกตุ้ม E', L: 0.85, color: '#38bdf8' }
  ];

  pendulums.forEach(p => {
    p.f0 = (1 / (2 * Math.PI)) * Math.sqrt(g / p.L);
  });

  // Target resonance frequency (Pendulum B & D) is ~0.643 Hz
  const fTarget = pendulums[1].f0;

  function draw() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const fDrive = parseFloat(driveFreqSlider.value);
    if (driveFreqVal) driveFreqVal.textContent = `${fDrive.toFixed(2)} Hz`;

    // Supporting bar at top
    ctx.fillStyle = '#334155';
    ctx.fillRect(40, 45, w - 80, 8);

    // Coupling string between two posts
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(40, 50);
    ctx.quadraticCurveTo(w / 2, 60, w - 40, 50);
    ctx.stroke();

    const spacing = (w - 120) / (pendulums.length + 1);
    const gamma = 0.08; // Damping constant

    let isResonating = false;

    pendulums.forEach((p, idx) => {
      const anchorX = 60 + (idx + 1) * spacing;
      const anchorY = 52 + 5 * Math.sin(((idx + 1) / (pendulums.length + 1)) * Math.PI);

      // Amplitude response function (Driven damped harmonic oscillator)
      // A(omega) = F0 / sqrt((omega0^2 - omega^2)^2 + (gamma * omega)^2)
      const omega0 = 2 * Math.PI * p.f0;
      const omegaDrive = 2 * Math.PI * fDrive;

      const denom = Math.sqrt(Math.pow(omega0 * omega0 - omegaDrive * omegaDrive, 2) + Math.pow(gamma * omegaDrive, 2));
      const responseAmp = Math.min(1.0, 1.8 / denom);

      // Phase lag
      const phase = Math.atan2(gamma * omegaDrive, omega0 * omega0 - omegaDrive * omegaDrive);
      const angle = (responseAmp * 0.42) * Math.sin(omegaDrive * t - phase);

      // Pixel length on screen
      const visualLen = 70 + p.L * 180;
      const bobX = anchorX + visualLen * Math.sin(angle);
      const bobY = anchorY + visualLen * Math.cos(angle);

      // Draw string
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(anchorX, anchorY);
      ctx.lineTo(bobX, bobY);
      ctx.stroke();

      // Draw bob
      ctx.beginPath();
      ctx.fillStyle = p.color;
      ctx.arc(bobX, bobY, (p.id === 'B' || p.id === 'D') ? 11 : 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Label below bob
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 12px Sarabun, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.id, anchorX, h - 55);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px Sarabun, sans-serif';
      ctx.fillText(`L = ${(p.L * 100).toFixed(0)} cm`, anchorX, h - 38);
      ctx.fillText(`f₀ = ${p.f0.toFixed(2)} Hz`, anchorX, h - 22);

      // Check if D is resonating heavily
      if (p.id === 'D' && responseAmp > 0.45) {
        isResonating = true;
        // Draw resonance glow rings around Bob D
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.6)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(bobX, bobY, 18, 0, Math.PI * 2);
        ctx.stroke();
      }
    });

    ctx.textAlign = 'left';

    // Status report text
    if (statusText) {
      if (Math.abs(fDrive - fTarget) < 0.04) {
        statusText.innerHTML = `<span style="color:#ef4444; font-weight:700;">🔥 เกิดการสั่นพ้องอย่างเต็มที่ (Resonance)!</span> ความถี่กระตุ้น ${fDrive.toFixed(2)} Hz ตรงกับความถี่ธรรมชาติของลูกตุ้ม D (${fTarget.toFixed(2)} Hz) ทำให้ลูกตุ้ม D แกว่งด้วยแอมพลิจูดสูงสุด`;
      } else {
        statusText.innerHTML = `ความถี่แรงกระตุ้นขณะนี้: <strong>${fDrive.toFixed(2)} Hz</strong> (ลองเลื่อนให้ตรงกับ f₀ = <strong>${fTarget.toFixed(2)} Hz</strong> เพื่อดูการสั่นพ้อง)`;
      }
    }

    if (isPlaying) {
      t += 0.016;
      animId = requestAnimationFrame(draw);
    }
  }

  driveFreqSlider.addEventListener('input', () => {
    if (!isPlaying) draw();
  });

  if (autoMatchBtn) {
    autoMatchBtn.addEventListener('click', () => {
      driveFreqSlider.value = fTarget.toFixed(2);
      if (!isPlaying) draw();
    });
  }

  if (playPauseBtn) {
    playPauseBtn.addEventListener('click', () => {
      isPlaying = !isPlaying;
      playPauseBtn.textContent = isPlaying ? '⏸ หยุดชั่วคราว' : '▶ เล่นต่อ';
      if (isPlaying) draw();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      t = 0;
      if (!isPlaying) draw();
    });
  }

  draw();
}

/* ==========================================================================
   5. QUIZ ENGINE (ชุดข้อสอบ 2 ชุด รวม 20 ข้อ ละเอียด สมบูรณ์ 100%)
   ========================================================================== */
function initQuizEngine() {
  const quizData = {
    set1: [
      {
        question: "1. คลื่นกล (Mechanical wave) แตกต่างจากคลื่นแม่เหล็กไฟฟ้า (Electromagnetic wave) ในข้อใดอย่างชัดเจนที่สุด?",
        options: [
          "ก. คลื่นกลต้องอาศัยตัวกลางในการถ่ายโอนพลังงาน ส่วนคลื่นแม่เหล็กไฟฟ้าไม่อาศัยตัวกลาง",
          "ข. คลื่นกลมีอัตราเร็วสูงกว่าคลื่นแม่เหล็กไฟฟ้าเสมอ",
          "ค. อนุภาคของตัวกลางในคลื่นกลจะเคลื่อนที่ลอยไปข้างหน้าพร้อมกับคลื่นอย่างถาวร",
          "ง. คลื่นกลไม่แสดงพฤติกรรมการสะท้อนและการหักเหเหมือนคลื่นแม่เหล็กไฟฟ้า"
        ],
        answer: 0,
        explanation: "คำตอบที่ถูกต้องคือ ก. เนื่องจากนิยามหลักของคลื่นกลคือคลื่นที่ต้องอาศัยตัวกลาง (สสาร) ในการส่งผ่านพลังงาน เช่น คลื่นน้ำ คลื่นบนเส้นเชือก คลื่นเสียง หากอยู่ในสุญญากาศคลื่นกลจะไม่สามารถเคลื่อนที่ผ่านไปได้ ในขณะที่คลื่นแม่เหล็กไฟฟ้าสามารถแผ่ผ่านสุญญากาศได้"
      },
      {
        question: "2. เมื่อคลื่นต่อเนื่องขบวนหนึ่งเคลื่อนที่ผ่านตัวกลาง อนุภาคของตัวกลางจะมีลักษณะการเคลื่อนที่อย่างไร?",
        options: [
          "ก. เคลื่อนที่ไปข้างหน้าตามทิศการแผ่ของคลื่นอย่างต่อเนื่องและไม่กลับมาที่เดิม",
          "ข. สั่นกลับไปกลับมารอบตำแหน่งสมดุล โดยไม่ได้เคลื่อนที่ไปข้างหน้าพร้อมกับคลื่น",
          "ค. หยุดนิ่งอยู่กับที่ตลอดเวลาโดยไม่ได้รับพลังงานใด ๆ จากคลื่น",
          "ง. หมุนเป็นวงกลมโดยมีขนาดรัศมีเท่ากับความยาวคลื่นเสมอ"
        ],
        answer: 1,
        explanation: "คำตอบที่ถูกต้องคือ ข. คลื่นเป็นการถ่ายโอนพลังงานผ่านตัวกลาง อนุภาคของตัวกลางจะสั่น (แกว่งกวัด) รอบตำแหน่งสมดุลเท่านั้น เช่น ผูกโบว์สีแดงไว้ที่เชือกหรือขดลวดสปริง จะพบว่าโบว์สั่นขึ้นลงหรือสั่นเข้าออกรอบจุดเดิม ไม่ได้ลอยไปข้างหน้าตามคลื่น"
      },
      {
        question: "3. ข้อใดระบุคู่ของ 'คลื่นตามยาว' ได้ถูกต้องทั้งหมด?",
        options: [
          "ก. คลื่นผิวน้ำ และ คลื่นในเส้นเชือก",
          "ข. คลื่นเสียงในอากาศ และ คลื่นการอัด-ขยายของขดลวดสปริง",
          "ค. คลื่นแสง และ คลื่นในเส้นเชือก",
          "ง. คลื่นผิวน้ำ และ คลื่นเสียง"
        ],
        answer: 1,
        explanation: "คำตอบที่ถูกต้องคือ ข. คลื่นตามยาวคือคลื่นที่อนุภาคตัวกลางสั่นในแนวเดียวกับทิศการเคลื่อนที่ของคลื่น เกิดบริเวณอัด (Compression) และขยาย (Rarefaction) เช่น คลื่นเสียง และ คลื่นสปริงแบบอัดเข้า-ออก ส่วนคลื่นผิวน้ำ คลื่นในเส้นเชือก และคลื่นแสงเป็นคลื่นตามขวาง"
      },
      {
        question: "4. แหล่งกำเนิดคลื่นสั่นด้วยความถี่ 20 Hz ทำให้เกิดคลื่นในเส้นเชือกเคลื่อนที่ด้วยอัตราเร็ว 10 m/s ความยาวคลื่นจะมีค่าเท่าใด?",
        options: [
          "ก. 0.5 เมตร",
          "ข. 2.0 เมตร",
          "ค. 200 เมตร",
          "ง. 0.05 เมตร"
        ],
        answer: 0,
        explanation: "คำตอบที่ถูกต้องคือ ก. จากความสัมพันธ์ของอัตราเร็วคลื่น $v = f\\lambda$ ดังนั้น $\\lambda = \\frac{v}{f} = \\frac{10}{20} = 0.5\\text{ m}$"
      },
      {
        question: "5. เมื่อคลื่นดลในเส้นเชือกเคลื่อนที่ไปกระทบกับ 'ปลายตรึงแน่น' (Fixed End) คลื่นสะท้อนจะมีลักษณะอย่างไรเมื่อเทียบกับคลื่นตกกระทบ?",
        options: [
          "ก. สะท้อนกลับออกมาโดยมีเฟสเดิม ไม่กลับทิศการกระจัด (สันคลื่นสะท้อนเป็นสันคลื่น)",
          "ข. สะท้อนกลับออกมาโดยมีเฟสตรงข้าม 180° (สันคลื่นสะท้อนเป็นท้องคลื่น)",
          "ค. คลื่นจะหายไปทั้งหมดโดยไม่มีคลื่นสะท้อนออกมาเลย",
          "ง. คลื่นสะท้อนจะมีอัตราเร็วและความถี่เพิ่มขึ้นเป็น 2 เท่าเสมอ"
        ],
        answer: 1,
        explanation: "คำตอบที่ถูกต้องคือ ข. ที่ปลายตรึงแน่น เชือกจะดึงจุดตรึงขึ้น ผนังจึงออกแรงปฏิกิริยาดึงเชือกลงตามกฎข้อที่ 3 ของนิวตัน ทำให้คลื่นสะท้อนกลับเฟส 180° หรือ $\\pi\\text{ rad}$ (สันคลื่นสะท้อนกลับเป็นท้องคลื่น) ต่างจากปลายอิสระที่เฟสจะคงเดิม"
      },
      {
        question: "6. เมื่อคลื่นน้ำเคลื่อนที่จาก 'บริเวณน้ำลึก' เข้าสู่ 'บริเวณน้ำตื้น' ปริมาณใดต่อไปนี้ที่มีค่า 'คงที่ ไม่เปลี่ยนแปลง'?",
        options: [
          "ก. อัตราเร็วคลื่น ($v$)",
          "ข. ความยาวคลื่น ($\\lambda$)",
          "ค. ความถี่คลื่น ($f$)",
          "ง. มุมการเคลื่อนที่ของหน้าคลื่น ($\\theta$)"
        ],
        answer: 2,
        explanation: "คำตอบที่ถูกต้องคือ ค. การหักเหของคลื่นเกิดขึ้นเมื่อคลื่นผ่านรอยต่อของตัวกลาง ความถี่ $f$ ขึ้นอยู่กับแหล่งกำเนิดคลื่นเท่านั้น จึงมีค่าคงที่เสมอ ($f_1 = f_2$) ในขณะที่อัตราเร็ว $v$ และความยาวคลื่น $\\lambda$ ในน้ำตื้นจะมีค่าน้อยกว่าน้ำลึก ($v_2 < v_1$ และ $\\lambda_2 < \\lambda_1$)"
      },
      {
        question: "7. เหตุใดคลื่นทะเลเมื่อเคลื่อนที่เข้าใกล้ชายหาด สันคลื่นจึงมีแนวเบนขนานกับแนวชายฝั่งเสมอ?",
        options: [
          "ก. เกิดจากการสะท้อนของคลื่นกับเม็ดทรายบริเวณชายฝั่ง",
          "ข. เกิดจากการหักเหของคลื่นเนื่องจากความลึกของน้ำลดลง ทำให้บริเวณน้ำตื้นเคลื่อนที่ช้ากว่าบริเวณน้ำลึก",
          "ค. เกิดจากการเลี้ยวเบนผ่านโขดหินที่ขอบชายหาด",
          "ง. เกิดจากการรวมคลื่นแบบหักล้างจนสันคลื่นเรียงเป็นเส้นตรง"
        ],
        answer: 1,
        explanation: "คำตอบที่ถูกต้องคือ ข. บริเวณชายฝั่งระดับน้ำจะตื้นขึ้นเรื่อย ๆ คลื่นส่วนที่เข้าถึงน้ำตื้นก่อนจะเคลื่อนที่ช้าลง ขณะที่คลื่นส่วนที่ยังอยู่ในน้ำลึกกว่ายังเคลื่อนที่เร็วกว่า เกิดการหักเหเบนทิศทางจนหน้าคลื่นค่อย ๆ ขนานกับแนวชายฝั่งในที่สุด"
      },
      {
        question: "8. การเลี้ยวเบนของคลื่นผิวน้ำผ่านช่องเปิด (Slit) จะสังเกตเห็นหน้าคลื่นแผ่ออกเป็น 'วงกลมอย่างสมบูรณ์และชัดเจนที่สุด' เมื่อใด?",
        options: [
          "ก. เมื่อความกว้างของช่องเปิด ($d$) มีขนาดน้อยกว่าหรือใกล้เคียงกับความยาวคลื่น ($\\lambda$)",
          "ข. เมื่อความกว้างของช่องเปิด ($d$) มีขนาดกว้างกว่าความยาวคลื่น ($\\lambda$) มาก ๆ",
          "ค. เมื่อความถี่ของคลื่นมีค่าน้อยกว่าศูนย์",
          "ง. เมื่อคลื่นเคลื่อนที่ตกกระทบทำมุมเอียง 60° กับแผ่นกั้น"
        ],
        answer: 0,
        explanation: "คำตอบที่ถูกต้องคือ ก. ตามหลักของฮอยเกนส์ เมื่อช่องเปิดมีความกว้าง $d \\le \\lambda$ ช่องแคบจะทำหน้าที่เสมือนแหล่งกำเนิดคลื่นจุดตัวใหม่ คลื่นจะเลี้ยวเบนแผ่โค้งออกเป็นวงกลมได้อย่างสมบูรณ์ หาก $d > \\lambda$ มาก ๆ คลื่นตรงกลางจะยังคงเป็นคลื่นหน้าตรงและโค้งเฉพาะตรงขอบเท่านั้น"
      },
      {
        question: "9. เมื่อคลื่นดล 2 ขบวนที่มีแอมพลิจูดเท่ากันและมี 'การกระจัดในทิศตรงข้ามกัน' (สันคลื่นพบท้องคลื่น) เคลื่อนที่มาซ้อนทับกันเต็มที่ จะเกิดสิ่งใดขึ้น?",
        options: [
          "ก. เกิดการรวมแบบเสริม แอมพลิจูดรวมเพิ่มขึ้นเป็น 2 เท่า",
          "ข. เกิดการรวมแบบหักล้าง ตัวกลางราบเรียบเป็นเส้นตรงชั่วขณะ (แอมพลิจูดรวมเป็นศูนย์)",
          "ค. คลื่นทั้งสองจะสะท้อนกลับทางเดิมทันทีโดยไม่ผ่านกัน",
          "ง. คลื่นทั้งสองจะสูญสลายพลังงานไปอย่างถาวรและไม่ปรากฏคลื่นอีก"
        ],
        answer: 1,
        explanation: "คำตอบที่ถูกต้องคือ ข. ตามหลักการซ้อนทับ (Superposition Principle) การกระจัดรวมเท่ากับผลบวกทางพีชคณิต สันคลื่น (+A) รวมกับท้องคลื่น (-A) จะหักล้างกันชั่วขณะจนตัวกลางอยู่ในแนวสมดุล (แอมพลิจูดรวม = 0) และหลังจากผ่านกันไปแล้ว คลื่นแต่ละขบวนจะคืนรูปเดิมและเคลื่อนที่ต่อไปตามทิศเดิม"
      },
      {
        question: "10. หลังจากคลื่น 2 ขบวนเคลื่อนที่ผ่านและซ้อนทับกันไปแล้ว รูปร่างและทิศทางของคลื่นแต่ละขบวนจะเป็นอย่างไร?",
        options: [
          "ก. คลื่นจะสลายตัวไปหมดเนื่องจากสูญเสียพลังงานขณะชนกัน",
          "ข. คลื่นจะรวมตัวกันเป็นคลื่นขบวนเดียวขนาดใหญ่ตลอดไป",
          "ค. คลื่นแต่ละขบวนจะกลับมามีรูปร่างและขนาดเท่าเดิม และเคลื่อนที่ไปในทิศทางเดิมก่อนรวมคลื่น",
          "ง. คลื่นทั้งสองจะสะท้อนกลับทิศทาง 180°"
        ],
        answer: 2,
        explanation: "คำตอบที่ถูกต้องคือ ค. เป็นสมบัติสำคัญของคลื่น (Wave Independence) ขณะพบกันเกิดการซ้อนทับ แต่หลังจากเคลื่อนที่ผ่านพ้นกันไปแล้ว คลื่นแต่ละขบวนจะกลับมามีรูปร่าง แอมพลิจูด ความยาวคลื่น และทิศทางการเคลื่อนที่ตามเดิมทุกประการ"
      }
    ],
    set2: [
      {
        question: "1. การทดลองแกว่งลูกตุ้มอย่างง่าย (Simple Pendulum) เพื่อหา 'ความถี่ธรรมชาติ' ปัจจัยใดต่อไปนี้ที่มีผลต่อความถี่ธรรมชาติของลูกตุ้ม?",
        options: [
          "ก. มวลของลูกตุ้ม ($m$)",
          "ข. ความยาวของเชือกที่แขวน ($L$)",
          "ค. สีและชนิดของวัสดุที่ใช้ทำลูกตุ้ม",
          "ง. แอมพลิจูดเริ่มต้นในการดึงมุมกว้างมาก ๆ"
        ],
        answer: 1,
        explanation: "คำตอบที่ถูกต้องคือ ข. จากสูตรความถี่ธรรมชาติของลูกตุ้มอย่างง่าย $f = \\frac{1}{2\\pi}\\sqrt{\\frac{g}{L}}$ จะพบว่าความถี่ธรรมชาติขึ้นอยู่กับความยาวของเชือก $L$ และความเร่งโน้มถ่วง $g$ เท่านั้น การเปลี่ยนมวลลูกตุ้มไม่มีผลต่อความถี่ธรรมชาติ"
      },
      {
        question: "2. หากเพิ่มความยาวของเชือกที่แขวนลูกตุ้มให้ยาวขึ้น ความถี่ธรรมชาติในการแกว่งของลูกตุ้มจะเปลี่ยนแปลงอย่างไร?",
        options: [
          "ก. ความถี่ธรรมชาติจะลดลง (แกว่งช้าลง ใช้เวลาต่อรอบนานขึ้น)",
          "ข. ความถี่ธรรมชาติจะเพิ่มขึ้น (แกว่งเร็วขึ้น)",
          "ค. ความถี่ธรรมชาติจะคงที่เท่าเดิมเสมอ",
          "ง. ลูกตุ้มจะไม่สามารถแกว่งได้อย่างอิสระอีกต่อไป"
        ],
        answer: 0,
        explanation: "คำตอบที่ถูกต้องคือ ก. เนื่องจาก $f \\propto \\frac{1}{\\sqrt{L}}$ เมื่อความยาวเชือก $L$ เพิ่มขึ้น ตัวหารมากขึ้น ส่งผลให้ความถี่ธรรมชาติ $f$ มีค่าลดลง (ลูกตุ้มจะแกว่งด้วยคาบ $T$ ที่ยาวนานขึ้น)"
      },
      {
        question: "3. ปรากฏการณ์ 'การสั่นพ้อง' (Resonance) จะเกิดขึ้นภายใต้เงื่อนไขใด?",
        options: [
          "ก. เมื่อวัตถุถูกแรงภายนอกกระทำด้วยความถี่ที่ต่ำกว่า 0 Hz",
          "ข. เมื่อความถี่ของแรงภายนอกที่มากระตุ้น มีค่าตรงกับหรือใกล้เคียงกับความถี่ธรรมชาติของวัตถุ",
          "ค. เมื่อวัตถุถูกเคลือบด้วยสารดูดซับแรงสั่นสะเทือน",
          "ง. เมื่อวัตถุเคลื่อนที่ด้วยความเร็วเหนือเสียง"
        ],
        answer: 1,
        explanation: "คำตอบที่ถูกต้องคือ ข. การสั่นพ้องเกิดขึ้นเมื่อความถี่ของแรงกระตุ้นจากภายนอกเท่ากับความถี่ธรรมชาติของระบบ ทำให้ระบบสามารถรับและสะสมพลังงานได้มากที่สุด ส่งผลให้วัตถุสั่นหรือแกว่งด้วยแอมพลิจูดที่เพิ่มขึ้นอย่างมาก"
      },
      {
        question: "4. ในการทดลองชุดลูกตุ้มของบาร์ตัน (แขวนลูกตุ้ม A, B, C, D, E บนเชือกเดียวกัน โดยลูกตุ้ม B และ D มีความยาวเชือกเท่ากัน) เมื่อดึงลูกตุ้ม B ให้แกว่ง ผลลัพธ์จะเป็นอย่างไร?",
        options: [
          "ก. ลูกตุ้มทุกตัวจะหยุดนิ่งโดยไม่มีการแกว่งเลย",
          "ข. ลูกตุ้ม A ที่สั้นที่สุดจะแกว่งด้วยแอมพลิจูดสูงสุด",
          "ค. ลูกตุ้ม D ซึ่งมีความยาวเชือกเท่ากับลูกตุ้ม B จะเกิดการสั่นพ้องและแกว่งด้วยแอมพลิจูดมากที่สุด",
          "ง. ลูกตุ้ม E ที่ยาวที่สุดจะแกว่งด้วยแอมพลิจูดมากที่สุด"
        ],
        answer: 2,
        explanation: "คำตอบที่ถูกต้องคือ ค. ลูกตุ้ม D มีความยาวเชือกเท่ากับลูกตุ้ม B จึงมีความถี่ธรรมชาติเท่ากัน เมื่อพลังงานถูกถ่ายโอนผ่านเชือกแนวนอน ลูกตุ้ม D จะรับพลังงานได้ดีที่สุดจนเกิดการสั่นพ้อง (Resonance) และแกว่งด้วยแอมพลิจูดสูงกว่าลูกตุ้มลูกอื่นอย่างเห็นได้ชัด"
      },
      {
        question: "5. ถ้าต้องการช่วยผลักเพื่อนที่กำลังเล่นชิงช้าให้แกว่งได้ 'สูงขึ้นเรื่อย ๆ' (แอมพลิจูดมากขึ้น) ควรออกแรงผลักอย่างไร?",
        options: [
          "ก. ออกแรงผลักด้วยความถี่ที่สูงกว่าเดิมมาก ๆ สวนจังหวะการแกว่ง",
          "ข. ออกแรงผลักเป็นจังหวะที่มีความถี่เท่ากับความถี่ธรรมชาติของการแกว่งของชิงช้า",
          "ค. ออกแรงผลักเพียงครั้งเดียวแล้วห้ามผลักอีก",
          "ง. ออกแรงดึงชิงช้าให้หยุดนิ่งที่จุดสมดุล"
        ],
        answer: 1,
        explanation: "คำตอบที่ถูกต้องคือ ข. เพื่อให้เกิดการสั่นพ้องและถ่ายโอนพลังงานอย่างมีประสิทธิภาพที่สุด ผู้ผลักต้องออกแรงเป็นจังหวะที่ตรงกับความถี่ธรรมชาติของชิงช้า (ผลักในทิศเดียวกับการเคลื่อนที่ขณะชิงช้าอยู่ที่จุดสูงสุดและกำลังเคลื่อนที่ไปข้างหน้า)"
      },
      {
        question: "6. เหตุการณ์สะพานทาโคมาแนโรวส์ (Tacoma Narrows Bridge) พังทลายในปี ค.ศ. 1940 มีสาเหตุหลักทางฟิสิกส์มาจากปรากฏการณ์ใด?",
        options: [
          "ก. การรวมคลื่นแบบหักล้างของคลื่นเสียง",
          "ข. การเลี้ยวเบนของคลื่นผิวน้ำที่ซัดเสาสะพาน",
          "ค. การสั่นพ้อง (Resonance) เนื่องจากกระแสลมที่พัดปะทะก่อให้เกิดแรงที่มีความถี่ตรงกับความถี่ธรรมชาติของการบิดตัวของสะพาน",
          "ง. แผ่นดินไหวขนาดรุนแรงเกินกว่าโครงสร้างจะรับได้"
        ],
        answer: 2,
        explanation: "คำตอบที่ถูกต้องคือ ค. ลมที่พัดข้ามตัวสะพานก่อให้เกิดการวนของกระแสลม (Vortex shedding) เป็นคาบที่มีความถี่ตรงกับความถี่ธรรมชาติในการบิดตัว (Torsional mode) ของสะพานพอดี สะพานจึงแกว่งบิดตัวรุนแรงขึ้นเรื่อย ๆ จนกระทั่งโครงสร้างเหล็กฉีกขาดและพังถล่มลงมา"
      },
      {
        question: "7. เหตุใดกองทหารเมื่อเดินแถวอย่างพร้อมเพรียงข้ามสะพาน จึงต้องได้รับคำสั่งให้ 'เดินก้าวอิสระ' (Break step)?",
        options: [
          "ก. เพื่อความสวยงามในการเดินขบวน",
          "ข. เพื่อป้องกันไม่ให้จังหวะการย่ำเท้าพร้อมกันไปตรงกับความถี่ธรรมชาติของสะพานจนเกิดการสั่นพ้อง",
          "ค. เพื่อให้ทหารสามารถเดินข้ามสะพานได้เร็วขึ้น",
          "ง. เพื่อลดแรงเสียดทานระหว่างรองเท้ากับพื้นสะพาน"
        ],
        answer: 1,
        explanation: "คำตอบที่ถูกต้องคือ ข. การเดินก้าวพร้อมเพรียงกันของทหารหลายร้อยนายจะสร้างแรงกระทำเป็นคาบที่มีแอมพลิจูดสูง หากความถี่ของการย่ำเท้าตรงกับความถี่ธรรมชาติของสะพาน จะทำให้สะพานเกิดการสั่นพ้องและแกว่งอย่างรุนแรงจนพังถล่มได้ จึงต้องเดินก้าวอิสระเพื่อกระจายความถี่"
      },
      {
        question: "8. ในบริเวณที่เกิดแผ่นดินไหว เหตุใดอาคารที่มี 'ความสูงระดับหนึ่ง' จึงพังเสียหายรุนแรงกว่าอาคารที่สูงกว่าหรือเตี้ยกว่า?",
        options: [
          "ก. อาคารที่มีความสูงดังกล่าวมีความถี่ธรรมชาติที่ตรงกับความถี่ของคลื่นไหวสะเทือนของแผ่นดินไหวในย่านนั้นพอดี",
          "ข. อาคารสูงระดับนั้นสร้างด้วยคอนกรีตคุณภาพแย่กว่าอาคารอื่นเสมอ",
          "ค. คลื่นไหวสะเทือนเดินทางผ่านเฉพาะอาคารที่ตั้งอยู่ตรงกลางเท่านั้น",
          "ง. แผ่นดินไหวเลือกทำลายอาคารตามจำนวนชั้น"
        ],
        answer: 0,
        explanation: "คำตอบที่ถูกต้องคือ ก. อาคารแต่ละหลังมีความถี่ธรรมชาติในการสั่นไกวขึ้นอยู่กับความสูงและโครงสร้าง เมื่อคลื่นไหวสะเทือน (Seismic wave) แผ่มาด้วยความถี่ค่าหนึ่ง อาคารที่มีความถี่ธรรมชาติตรงกับความถี่คลื่นจะเกิดการสั่นพ้องและโยกไกวรุนแรงที่สุดจนพังเสียหาย"
      },
      {
        question: "9. เมื่อเคาะแท่งแก้ว 1 ครั้ง เสียงกังวานที่ได้ยินมีความถี่เท่าใด?",
        options: [
          "ก. มีความถี่เป็นศูนย์เสมอ",
          "ข. มีความถี่เท่ากับความถี่ของแรงที่ใช้เคาะ",
          "ค. มีความถี่เท่ากับความถี่ธรรมชาติของแท่งแก้วนั้น",
          "ง. มีความถี่แปรผันตามอุณหภูมิห้องเท่านั้น"
        ],
        answer: 2,
        explanation: "คำตอบที่ถูกต้องคือ ค. เมื่อวัตถุถูกกระตุ้นหรือเคาะเพียง 1 ครั้งแล้วปล่อยให้สั่นอย่างอิสระ วัตถุจะสั่นด้วยความถี่เฉพาะตัวของมันเสมอ ซึ่งเรียกว่า 'ความถี่ธรรมชาติ' (Natural Frequency) เช่น ระฆัง ส้อมเสียง หรือแท่งแก้ว"
      },
      {
        question: "10. วิธีการใดในทางวิศวกรรมที่ช่วย 'ลดความเสียหายจากการสั่นพ้อง' ของตึกสูงระฟ้าได้ดีที่สุด?",
        options: [
          "ก. การทาสีภายนอกอาคารด้วยสีสะท้อนแสง",
          "ข. การติดตั้งลูกตุ้มถ่วงน้ำหนักลดแรงสั่นสะเทือน (Tuned Mass Damper) เพื่อดูดซับและต้านพลังงานการสั่น",
          "ค. การสร้างอาคารให้มีรูปทรงลูกบาศก์ทึบตันโดยไม่มีช่องระบายลม",
          "ง. การใช้กระจกบางเป็นผนังทั้งหมดของอาคาร"
        ],
        answer: 1,
        explanation: "คำตอบที่ถูกต้องคือ ข. Tuned Mass Damper (TMD) เช่น ลูกตุ้มเหล็กขนาดยักษ์บนตึกไทเป 101 ได้รับการออกแบบให้สั่นต้านการไกวของตึก ช่วยดูดซับพลังงานและสลายแรงสั่นสะเทือนจากลมพายุหรือแผ่นดินไหว ทำให้ตึกไม่เกิดการสั่นพ้องที่รุนแรง"
      }
    ]
  };

  let currentSetKey = 'set1';
  let currentQuestionIndex = 0;
  let userAnswers = {};
  let score = 0;

  // DOM Elements
  const tabSet1Btn = document.getElementById('quiz-tab-set1');
  const tabSet2Btn = document.getElementById('quiz-tab-set2');
  const questionCard = document.getElementById('quiz-question-card');
  const summaryCard = document.getElementById('quiz-summary-card');
  const questionCounter = document.getElementById('quiz-question-counter');
  const scoreCounter = document.getElementById('quiz-score-counter');
  const progressFill = document.getElementById('quiz-progress-fill');
  const questionText = document.getElementById('quiz-question-text');
  const optionsList = document.getElementById('quiz-options-list');
  const feedbackBox = document.getElementById('quiz-feedback-box');
  const feedbackBadge = document.getElementById('quiz-feedback-badge');
  const explanationText = document.getElementById('quiz-explanation-text');
  const nextBtn = document.getElementById('quiz-next-btn');
  const retakeBtn = document.getElementById('quiz-retake-btn');

  function renderQuestion() {
    const questions = quizData[currentSetKey];
    const q = questions[currentQuestionIndex];

    // Header updates
    if (questionCounter) {
      questionCounter.textContent = `ข้อที่ ${currentQuestionIndex + 1} จาก ${questions.length}`;
    }
    if (scoreCounter) {
      scoreCounter.textContent = `คะแนนสะสม: ${score} / ${questions.length}`;
    }
    if (progressFill) {
      const pct = ((currentQuestionIndex + 1) / questions.length) * 100;
      progressFill.style.width = `${pct}%`;
    }

    if (questionText) questionText.textContent = q.question;

    // Reset feedback
    if (feedbackBox) {
      feedbackBox.className = 'quiz-feedback-box';
    }
    if (nextBtn) {
      nextBtn.disabled = true;
      nextBtn.textContent = (currentQuestionIndex === questions.length - 1) ? 'ดูผลการทดสอบ 🎉' : 'ข้อถัดไป ➔';
    }

    // Render Options
    if (optionsList) {
      optionsList.innerHTML = '';
      const letters = ['ก', 'ข', 'ค', 'ง'];

      q.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerHTML = `
          <span class="option-key">${letters[idx]}</span>
          <span class="option-label">${opt}</span>
        `;

        btn.addEventListener('click', () => {
          handleSelectOption(idx, q);
        });

        optionsList.appendChild(btn);
      });
    }

    // Retrigger KaTeX math in question text
    if (window.renderMathInElement && questionCard) {
      window.renderMathInElement(questionCard, {
        delimiters: [
          { left: '$', right: '$', display: false },
          { left: '$$', right: '$$', display: true }
        ],
        throwOnError: false
      });
    }
  }

  function handleSelectOption(selectedIdx, q) {
    const isAnswered = userAnswers[currentQuestionIndex] !== undefined;
    if (isAnswered) return;

    userAnswers[currentQuestionIndex] = selectedIdx;
    const isCorrect = (selectedIdx === q.answer);
    if (isCorrect) score++;

    // Style option buttons
    const buttons = optionsList.querySelectorAll('.option-btn');
    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === q.answer) {
        btn.classList.add('correct');
      } else if (idx === selectedIdx && !isCorrect) {
        btn.classList.add('incorrect');
      }
    });

    // Show feedback
    if (feedbackBox && feedbackBadge && explanationText) {
      feedbackBox.classList.add('show');
      if (isCorrect) {
        feedbackBox.classList.add('correct');
        feedbackBadge.textContent = '✓ ตอบถูกต้อง!';
      } else {
        feedbackBox.classList.add('incorrect');
        feedbackBadge.textContent = '✕ ยังไม่ถูกต้อง';
      }
      explanationText.innerHTML = `<strong>คำอธิบาย:</strong> ${q.explanation}`;

      if (window.renderMathInElement) {
        window.renderMathInElement(feedbackBox, {
          delimiters: [{ left: '$', right: '$', display: false }],
          throwOnError: false
        });
      }
    }

    if (nextBtn) nextBtn.disabled = false;
  }

  function showSummary() {
    if (questionCard) questionCard.style.display = 'none';
    if (summaryCard) summaryCard.classList.add('show');

    const questions = quizData[currentSetKey];
    const scoreNum = document.getElementById('summary-score-num');
    const scoreDesc = document.getElementById('summary-score-desc');
    const breakdownList = document.getElementById('summary-breakdown-list');

    if (scoreNum) scoreNum.textContent = score;

    let remark = '';
    if (score === 10) {
      remark = 'ยอดเยี่ยมที่สุด! คุณมีความเข้าใจในฟิสิกส์คลื่นกลอย่างลึกซึ้งและแม่นยำระดับยอดเยี่ยม 🏆';
    } else if (score >= 8) {
      remark = 'เก่งมาก! คุณเข้าใจแนวคิดหลักของคลื่นกลและพฤติกรรมของคลื่นได้เป็นอย่างดี 🌟';
    } else if (score >= 5) {
      remark = 'ผ่านเกณฑ์! คุณมีความรู้พื้นฐานที่ดี ทบทวนจุดที่ผิดพลาดเพิ่มเติมจะเก่งยิ่งขึ้น 👍';
    } else {
      remark = 'ควรทบทวนบทเรียนเพิ่มเติม ลองอ่านเนื้อหาและเล่นแบบจำลอง interactive อีกครั้งนะ สู้ๆ! 📚';
    }
    if (scoreDesc) scoreDesc.textContent = remark;

    if (breakdownList) {
      breakdownList.innerHTML = '';
      questions.forEach((q, idx) => {
        const userAns = userAnswers[idx];
        const isCorrect = (userAns === q.answer);
        const item = document.createElement('div');
        item.className = `summary-item ${isCorrect ? 'correct' : 'incorrect'}`;
        item.innerHTML = `
          <div>
            <strong>ข้อ ${idx + 1}:</strong> ${q.question.substring(3, 45)}...
          </div>
          <div>
            <span style="font-weight:700; color:${isCorrect ? '#16a34a' : '#dc2626'}">
              ${isCorrect ? '✓ ถูกต้อง (+1)' : '✕ ไม่ถูกต้อง (0)'}
            </span>
          </div>
        `;
        breakdownList.appendChild(item);
      });
    }
  }

  function resetQuiz(setKey) {
    currentSetKey = setKey;
    currentQuestionIndex = 0;
    userAnswers = {};
    score = 0;

    if (tabSet1Btn && tabSet2Btn) {
      if (setKey === 'set1') {
        tabSet1Btn.classList.add('active');
        tabSet2Btn.classList.remove('active');
      } else {
        tabSet2Btn.classList.add('active');
        tabSet1Btn.classList.remove('active');
      }
    }

    if (summaryCard) summaryCard.classList.remove('show');
    if (questionCard) questionCard.style.display = 'block';

    renderQuestion();
  }

  // Next Question Button
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const questions = quizData[currentSetKey];
      if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        renderQuestion();
      } else {
        showSummary();
      }
    });
  }

  // Tab buttons
  if (tabSet1Btn) {
    tabSet1Btn.addEventListener('click', () => resetQuiz('set1'));
  }
  if (tabSet2Btn) {
    tabSet2Btn.addEventListener('click', () => resetQuiz('set2'));
  }
  if (retakeBtn) {
    retakeBtn.addEventListener('click', () => resetQuiz(currentSetKey));
  }

  // Initial render
  resetQuiz('set1');
}
