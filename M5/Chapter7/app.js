/* ==========================================================================
   บทที่ 7: คลื่นแม่เหล็กไฟฟ้า (วิทยาศาสตร์กายภาพ ม.5 เล่ม 2)
   Interactive Simulations, KaTeX Math Rendering, and 20-Question Quiz Engine
   ========================================================================== */

(function () {
  'use strict';

  // Helper to typeset KaTeX safely on any container
  function renderMath(targetEl) {
    if (typeof window.renderMathInElement === 'function' && targetEl) {
      window.renderMathInElement(targetEl, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    }
  }

  // Wait for KaTeX deferred scripts if needed
  function initMathOnLoad() {
    if (typeof window.renderMathInElement === 'function') {
      renderMath(document.body);
    } else {
      setTimeout(initMathOnLoad, 120);
    }
  }

  /* ------------------------------------------------------------------------
     1. Navigation, Reading Progress Bar, and QA Answer Toggles
     ------------------------------------------------------------------------ */
  function initUIControls() {
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');
    const progressBar = document.getElementById('readingProgressBar');

    if (navToggle && navLinks) {
      navToggle.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('open');
        navToggle.setAttribute('aria-expanded', String(isOpen));
      });

      navLinks.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          navLinks.classList.remove('open');
          navToggle.setAttribute('aria-expanded', 'false');
        });
      });
    }

    window.addEventListener('scroll', () => {
      if (!progressBar) return;
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      progressBar.style.width = `${pct.toFixed(1)}%`;
    }, { passive: true });

    document.querySelectorAll('.toggle-answer-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const answerBox = btn.nextElementSibling;
        if (!answerBox) return;
        const opened = answerBox.classList.toggle('open');
        btn.textContent = opened ? 'ซ่อนคำตอบ' : 'ดูแนวคำตอบ';
        if (opened) renderMath(answerBox);
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Simulation 1: 3D/2.5D EM Wave Propagation Visualizer
     ------------------------------------------------------------------------ */
  function initEmWaveSim() {
    const canvas = document.getElementById('emWaveCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const freqSlider = document.getElementById('emFreqSlider');
    const ampSlider = document.getElementById('emAmpSlider');
    const mediumSelect = document.getElementById('emMediumSelect');
    const angleSlider = document.getElementById('emAngleSlider');
    const showVectorsChk = document.getElementById('emShowVectors');
    const showPlanesChk = document.getElementById('emShowPlanes');
    const togglePlayBtn = document.getElementById('emTogglePlay');
    const resetBtn = document.getElementById('emResetBtn');

    const freqValEl = document.getElementById('emFreqVal');
    const ampValEl = document.getElementById('emAmpVal');
    const angleValEl = document.getElementById('emAngleVal');
    const speedReadout = document.getElementById('emSpeedReadout');
    const indexReadout = document.getElementById('emIndexReadout');
    const wavelengthReadout = document.getElementById('emWavelengthReadout');

    const MEDIA = {
      vacuum: { name: 'สุญญากาศ', speedKm: 300000, n: 1.0, bgTint: '#f8fafc' },
      air: { name: 'อากาศ', speedKm: 299700, n: 1.0003, bgTint: '#f8fafc' },
      water: { name: 'น้ำ', speedKm: 226000, n: 1.33, bgTint: '#f0f9ff' },
      glass: { name: 'แก้ว', speedKm: 200000, n: 1.5, bgTint: '#ecfeff' },
      diamond: { name: 'เพชร', speedKm: 124000, n: 2.42, bgTint: '#eef2ff' }
    };

    let playing = true;
    let phase = 0;
    let lastTime = performance.now();

    function drawArrowHead(x1, y1, x2, y2, color, size) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      if (len < 2) return;
      const angle = Math.atan2(dy, dx);
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - size * Math.cos(angle - Math.PI / 6), y2 - size * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(x2 - size * Math.cos(angle + Math.PI / 6), y2 - size * Math.sin(angle + Math.PI / 6));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function drawCanvasVec(letter, x, y, color, fontSize) {
      ctx.save();
      ctx.font = `italic bold ${fontSize}px Prompt, sans-serif`;
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.fillText(letter, x, y);
      const hw = fontSize * 0.42;
      const hy = y - fontSize * 0.88;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(x - hw, hy);
      ctx.lineTo(x + hw, hy);
      ctx.lineTo(x + hw - 3.5, hy - 3.5);
      ctx.stroke();
      ctx.restore();
    }

    function drawMixedLabel(parts, x, y, fontStr, baseColor) {
      let curX = x;
      ctx.save();
      ctx.textAlign = 'left';
      for (const p of parts) {
        if (p.vec) {
          const sz = p.size || 14;
          const w = sz * 0.78;
          drawCanvasVec(p.vec, curX + w / 2, y, p.color || baseColor, sz);
          curX += w;
        } else {
          ctx.font = p.font || fontStr;
          ctx.fillStyle = p.color || baseColor;
          ctx.fillText(p.text, curX, y);
          curX += ctx.measureText(p.text).width;
        }
      }
      ctx.restore();
    }

    function updateReadouts() {
      const freq = parseFloat(freqSlider.value);
      const amp = parseInt(ampSlider.value, 10);
      const ang = parseInt(angleSlider.value, 10);
      const med = MEDIA[mediumSelect.value] || MEDIA.vacuum;

      freqValEl.textContent = `${freq.toFixed(1)} Hz (จำลอง)`;
      ampValEl.textContent = `${Math.round((amp / 90) * 100)}%`;
      angleValEl.textContent = `${ang}°`;

      speedReadout.textContent = med.speedKm === 299700
        ? 'ต่ำกว่า 300,000 km/s เล็กน้อย'
        : `${med.speedKm.toLocaleString('en-US')} km/s`;
      indexReadout.textContent = med.n.toFixed(2);
      const relLambda = (med.speedKm / 300000) / (freq / 2.0);
      wavelengthReadout.textContent = `${relLambda.toFixed(2)}x`;
    }

    function drawFrame(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const freq = parseFloat(freqSlider.value);
      const amp = parseFloat(ampSlider.value);
      const angleRad = (parseFloat(angleSlider.value) * Math.PI) / 180;
      const med = MEDIA[mediumSelect.value] || MEDIA.vacuum;
      const showVec = showVectorsChk.checked;
      const showPlanes = showPlanesChk.checked;

      if (playing) {
        phase += dt * freq * 3.2;
      }

      const W = canvas.width;
      const H = canvas.height;
      const ox = 155;
      const oy = 220;
      const xLen = 670;

      // Speed ratio v/c determines wavelength compression in medium (since v = f*lambda)
      const speedRatio = med.speedKm / 300000;
      const k = (freq * 0.0175) / speedRatio;

      // Clear background with subtle medium tint
      ctx.fillStyle = med.bgTint;
      ctx.fillRect(0, 0, W, H);

      // Subtle grid
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < W; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 40; gy < H; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      // Projection basis:
      // +x -> (+1, 0)
      // +y -> (0, -1)
      // +z -> (-cos(angle), +sin(angle)) coming OUT of screen down-left
      const zx = -Math.cos(angleRad);
      const zy = Math.sin(angleRad);

      // Draw -z dashed axis
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox - zx * 115, oy - zy * 115);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw +z axis
      const zEndX = ox + zx * 135;
      const zEndY = oy + zy * 135;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(zEndX, zEndY);
      ctx.stroke();
      drawArrowHead(ox, oy, zEndX, zEndY, '#334155', 9);
      drawMixedLabel([
        { text: '+z (' },
        { vec: 'B', color: '#2563eb', size: 15 },
        { text: ')' }
      ], zEndX - 46, zEndY + 18, 'bold 15px Prompt, sans-serif', '#0f172a');

      // Draw y axis
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ox, oy + 140);
      ctx.lineTo(ox, oy - 155);
      ctx.stroke();
      drawArrowHead(ox, oy + 140, ox, oy - 155, '#334155', 9);
      drawMixedLabel([
        { text: '+y (' },
        { vec: 'E', color: '#dc2626', size: 15 },
        { text: ')' }
      ], ox - 24, oy - 165, 'bold 15px Prompt, sans-serif', '#0f172a');

      // Draw x axis (propagation)
      const xEnd = ox + xLen;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(ox - 30, oy);
      ctx.lineTo(xEnd, oy);
      ctx.stroke();
      drawArrowHead(ox - 30, oy, xEnd, oy, '#334155', 10);
      drawMixedLabel([
        { text: '+x (' },
        { vec: 'c', color: '#059669', size: 15 },
        { text: ')' }
      ], xEnd + 8, oy + 5, 'bold 15px Prompt, sans-serif', '#0f172a');

      // Sample points along x
      const steps = 160;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const dx = (i / steps) * (xLen - 25);
        const val = Math.sin(k * dx - phase); // in phase E and B
        const px = ox + dx;
        const ey = oy - val * amp; // +val goes UP (+y)
        const bzOffset = val * (amp * 0.72); // +val goes along +z (down-left)
        const bx = px + zx * bzOffset;
        const by = oy + zy * bzOffset;
        pts.push({ dx, px, val, ey, bx, by });
      }

      // Draw translucent shaded wave planes if enabled
      if (showPlanes) {
        // Magnetic field plane (xz)
        ctx.fillStyle = 'rgba(37, 99, 235, 0.14)';
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        for (const p of pts) ctx.lineTo(p.bx, p.by);
        ctx.lineTo(pts[pts.length - 1].px, oy);
        ctx.closePath();
        ctx.fill();

        // Electric field plane (xy)
        ctx.fillStyle = 'rgba(220, 38, 38, 0.15)';
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        for (const p of pts) ctx.lineTo(p.px, p.ey);
        ctx.lineTo(pts[pts.length - 1].px, oy);
        ctx.closePath();
        ctx.fill();
      }

      // Draw Vector Arrows along x every 5 steps
      if (showVec) {
        for (let i = 4; i < pts.length; i += 6) {
          const p = pts[i];
          if (Math.abs(p.val) < 0.08) continue;

          // B vector (Blue)
          ctx.strokeStyle = 'rgba(37, 99, 235, 0.85)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(p.px, oy);
          ctx.lineTo(p.bx, p.by);
          ctx.stroke();
          drawArrowHead(p.px, oy, p.bx, p.by, '#2563eb', 6);

          // E vector (Red)
          ctx.strokeStyle = 'rgba(220, 38, 38, 0.88)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(p.px, oy);
          ctx.lineTo(p.px, p.ey);
          ctx.stroke();
          drawArrowHead(p.px, oy, p.px, p.ey, '#dc2626', 6);
        }
      }

      // Draw Magnetic Field B Curve
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      pts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.bx, p.by);
        else ctx.lineTo(p.bx, p.by);
      });
      ctx.stroke();

      // Draw Electric Field E Curve
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      pts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.px, p.ey);
        else ctx.lineTo(p.px, p.ey);
      });
      ctx.stroke();

      // Oscillating Electron Source at x=ox (y moves with -sin(phase))
      const eOscY = oy - Math.sin(-phase) * (amp * 0.55);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(ox - 34, oy - amp * 0.55);
      ctx.lineTo(ox - 34, oy + amp * 0.55);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(ox - 34, eOscY, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#92400e';
      ctx.font = 'bold 12px Prompt, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('e', ox - 36, eOscY + 4);
      ctx.font = 'bold 10px Prompt, sans-serif';
      ctx.fillText('-', ox - 29, eOscY - 1);
      ctx.font = 'bold 12px Prompt, sans-serif';
      ctx.fillText('ประจุสั่น', ox - 34, oy + amp * 0.55 + 22);
      ctx.textAlign = 'left';

      // Propagation Direction Banner (Top Right)
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(W - 285, 16, 265, 76, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#059669';
      ctx.font = 'bold 14px Prompt, sans-serif';
      ctx.fillText(`ตัวกลาง: ${med.name}`, W - 270, 38);
      drawMixedLabel([
        { text: `v = ${med.speedKm.toLocaleString('en-US')} km/s  |  ` },
        { vec: 'E', color: '#dc2626', size: 13 },
        { text: ' ⊥ ' },
        { vec: 'B', color: '#2563eb', size: 13 },
        { text: ' ⊥ ' },
        { vec: 'c', color: '#059669', size: 13 }
      ], W - 270, 60, '13px Sarabun, sans-serif', '#334155');

      ctx.beginPath();
      ctx.moveTo(W - 270, 76);
      ctx.lineTo(W - 160, 76);
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      drawArrowHead(W - 270, 76, W - 160, 76, '#059669', 7);
      drawMixedLabel([
        { text: 'ทิศคลื่น (' },
        { vec: 'c', color: '#059669', size: 13 },
        { text: ')' }
      ], W - 148, 80, 'bold 13px Sarabun, sans-serif', '#059669');

      // Legend Bottom Left
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(22, H - 36, 14, 14);
      drawMixedLabel([
        { text: 'สนามไฟฟ้า ' },
        { vec: 'E', color: '#dc2626', size: 13 },
        { text: ' (แกน y)' }
      ], 42, H - 24, '13px Sarabun, sans-serif', '#0f172a');

      ctx.fillStyle = '#2563eb';
      ctx.fillRect(205, H - 36, 14, 14);
      drawMixedLabel([
        { text: 'สนามแม่เหล็ก ' },
        { vec: 'B', color: '#2563eb', size: 13 },
        { text: ' (แกน z)' }
      ], 225, H - 24, '13px Sarabun, sans-serif', '#0f172a');

      requestAnimationFrame(drawFrame);
    }

    [freqSlider, ampSlider, mediumSelect, angleSlider].forEach((el) => {
      el.addEventListener('input', updateReadouts);
      el.addEventListener('change', updateReadouts);
    });

    togglePlayBtn.addEventListener('click', () => {
      playing = !playing;
      togglePlayBtn.textContent = playing ? 'หยุดชั่วคราว' : 'เล่นต่อ';
    });

    resetBtn.addEventListener('click', () => {
      freqSlider.value = '2.0';
      ampSlider.value = '90';
      mediumSelect.value = 'vacuum';
      angleSlider.value = '35';
      showVectorsChk.checked = true;
      showPlanesChk.checked = true;
      playing = true;
      togglePlayBtn.textContent = 'หยุดชั่วคราว';
      updateReadouts();
    });

    updateReadouts();
    requestAnimationFrame(drawFrame);
  }

  /* ------------------------------------------------------------------------
     3. Simulation 2: Interactive EM Spectrum Explorer
     ------------------------------------------------------------------------ */
  function initSpectrumSim() {
    const canvas = document.getElementById('spectrumCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const slider = document.getElementById('specFreqSlider');
    const freqLabel = document.getElementById('specFreqLabel');
    const bandNameEl = document.getElementById('specBandName');
    const freqReadout = document.getElementById('specFreqReadout');
    const waveReadout = document.getElementById('specWaveReadout');
    const scaleReadout = document.getElementById('specScaleReadout');
    const detailBox = document.getElementById('specDetailBox');
    const pillButtons = document.querySelectorAll('#spectrumBandButtons .band-pill');

    const BANDS = [
      {
        id: 'radio',
        minLogF: 5.0,
        maxLogF: 9.5,
        name: 'คลื่นวิทยุ (Radio Waves)',
        color: '#0284c7',
        scaleText: 'ตึก อาคาร / คน (1 – 1,000 m)',
        uses: 'การกระจายเสียงวิทยุระบบ AM และ FM, โทรศัพท์เคลื่อนที่, Wi-Fi, เครื่องตรวจ MRI (ร่วมกับสนามแม่เหล็ก), รีโมทโดรนและเมาส์ไร้สาย',
        note: 'คลื่นความถี่ต่ำ (AM) สามารถสะท้อนจากชั้นบรรยากาศไอโอโนสเฟียร์และเลี้ยวเบนอ้อมตึกสูง/ภูเขาได้ดี'
      },
      {
        id: 'microwave',
        minLogF: 9.5,
        maxLogF: 11.5,
        name: 'ไมโครเวฟ (Microwaves)',
        color: '#0d9488',
        scaleText: 'ผีเสื้อ / ผึ้ง (~10<sup>-3</sup> – 10<sup>-1</sup> m)',
        uses: 'การสื่อสารผ่านดาวเทียม, สถานีทวนสัญญาณภาคพื้นดิน, ระบบ Wi-Fi (2.4 GHz / 5 GHz), เรดาร์ และเตาไมโครเวฟ',
        note: 'ผ่านสิ่งกีดขวางขนาดใหญ่ได้ไม่ดีเท่าคลื่นวิทยุ จึงต้องรับ-ส่งในแนวสายตา (Line-of-Sight) ที่ไม่มีสิ่งกีดขวาง'
      },
      {
        id: 'ir',
        minLogF: 11.5,
        maxLogF: 14.6,
        name: 'รังสีอินฟราเรด (Infrared)',
        color: '#ea580c',
        scaleText: 'ปลายเข็ม / เส้นผม (~10<sup>-6</sup> – 10<sup>-3</sup> m)',
        uses: 'เครื่องควบคุมระยะไกล (รีโมทโทรทัศน์/แอร์), เส้นใยนำแสงสำหรับการสื่อสารระยะไกล, กล้องถ่ายภาพความร้อน',
        note: 'ตาเปล่ามองไม่เห็น แต่กล้องโทรศัพท์มือถือตรวจจับได้ และสูญเสียพลังงานน้อยในเส้นใยนำแสง'
      },
      {
        id: 'visible',
        minLogF: 14.6,
        maxLogF: 14.9,
        name: 'แสงที่ตามองเห็น (Visible Light)',
        color: '#ca8a04',
        scaleText: 'แบคทีเรีย / ไวรัส (400 – 700 nm)',
        uses: 'ช่วยในการมองเห็นของมนุษย์, การสื่อสารระยะใกล้ผ่านเส้นใยนำแสง (อาศัยหลักการสะท้อนกลับหมด), การสังเคราะห์ด้วยแสง',
        note: 'ประกอบด้วยสเปกตรัมสี ม่วง คราม น้ำเงิน เขียว เหลือง แสด แดง โดยแสงสีแดงมีความยาวคลื่นมากที่สุด (~700 nm)'
      },
      {
        id: 'uv',
        minLogF: 14.9,
        maxLogF: 17.5,
        name: 'รังสีอัลตราไวโอเลต (Ultraviolet / UV)',
        color: '#7c3aed',
        scaleText: 'โมเลกุล (~10<sup>-8</sup> – 10<sup>-7</sup> m)',
        uses: 'ฆ่าเชื้อโรคในน้ำดื่มและอุปกรณ์, ตรวจสอบธนบัตรปลอม, กระตุ้นการสร้างวิตามินดีที่ผิวหนัง',
        note: 'พลังงานสูง สามารถทำลายเซลล์ผิวหนังและดวงตาของสิ่งมีชีวิตและอาจนำไปสู่การเจ็บป่วยหรือมะเร็งผิวหนังได้'
      },
      {
        id: 'xray',
        minLogF: 17.5,
        maxLogF: 19.5,
        name: 'รังสีเอกซ์ (X-rays)',
        color: '#4f46e5',
        scaleText: 'อะตอม (~10<sup>-11</sup> – 10<sup>-8</sup> m)',
        uses: 'เครื่องเอกซเรย์ทั่วไปและเครื่องถ่ายภาพเอกซเรย์คอมพิวเตอร์ (CT Scan) เพื่อสร้างภาพ 3 มิติของอวัยวะภายใน, ตรวจสัมภาระสนามบิน',
        note: 'เป็นรังสีไอออไนซ์พลังงานสูง การตรวจ CT Scan ได้รับรังสีมากกว่าเอกซเรย์ทั่วไป 20–100 เท่า จึงต้องอยู่ภายใต้การดูแลของแพทย์'
      },
      {
        id: 'gamma',
        minLogF: 19.5,
        maxLogF: 23.6,
        name: 'รังสีแกมมา (Gamma Rays)',
        color: '#be123c',
        scaleText: 'นิวเคลียสของอะตอม (&lt; 10<sup>-11</sup> m)',
        uses: 'เครื่องเพท (PET Scan) และ PET/CT วินิจฉัยเซลล์มะเร็ง, รังสีรักษาทำลายเซลล์มะเร็ง, ฆ่าเชื้อเครื่องมือผ่าตัด',
        note: 'มีความถี่และพลังงานโฟตอนสูงที่สุดในสเปกตรัม มีอำนาจทะลุทะลวงสูงมากและสามารถทำลายเซลล์สิ่งมีชีวิตได้รุนแรง'
      }
    ];

    let animOffset = 0;

    function formatScientificHtml(val, unit) {
      const exp = Math.floor(Math.log10(val));
      const mant = val / Math.pow(10, exp);
      return `${mant.toFixed(2)} &times; 10<sup>${exp}</sup> ${unit}`;
    }

    function formatWavelength(lambda) {
      if (lambda >= 1) return `${lambda.toPrecision(3)} m`;
      if (lambda >= 1e-3) return `${(lambda * 1e3).toPrecision(3)} mm`;
      if (lambda >= 1e-6) return `${(lambda * 1e6).toPrecision(3)} μm`;
      if (lambda >= 1e-9) return `${(lambda * 1e9).toPrecision(3)} nm`;
      const exp = Math.floor(Math.log10(lambda));
      const mant = lambda / Math.pow(10, exp);
      return `${mant.toFixed(2)} &times; 10<sup>${exp}</sup> m`;
    }

    function getBand(logF) {
      return BANDS.find((b) => logF >= b.minLogF && logF < b.maxLogF) || BANDS[BANDS.length - 1];
    }

    function updateSpectrumInfo() {
      const logF = parseFloat(slider.value);
      const f = Math.pow(10, logF);
      const c = 3.0e8;
      const lambda = c / f;
      const h = 6.626e-34;
      const energyJ = h * f;
      const band = getBand(logF);

      freqLabel.innerHTML = `10<sup>${logF.toFixed(1)}</sup> Hz (${formatScientificHtml(f, 'Hz')})`;
      bandNameEl.textContent = band.name;
      bandNameEl.style.color = band.color;
      freqReadout.innerHTML = formatScientificHtml(f, 'Hz');
      waveReadout.innerHTML = formatWavelength(lambda);
      scaleReadout.innerHTML = band.scaleText;

      pillButtons.forEach((btn) => {
        const btnLog = parseFloat(btn.dataset.logf);
        const btnBand = getBand(btnLog);
        btn.classList.toggle('active', btnBand.id === band.id);
      });

      detailBox.innerHTML = `
        <h5 style="margin: 0 0 0.45rem; font-size: 1.05rem; color: ${band.color};">${band.name}</h5>
        <p style="margin-bottom: 0.35rem;"><strong>พลังงานต่อโฟตอน ($E = hf$):</strong> $${energyJ.toExponential(2)}\\ \\text{J}$ &nbsp;|&nbsp; <strong>ความสัมพันธ์:</strong> $c = f\\lambda \\approx 3.0 \\times 10^8\\ \\text{m/s}$</p>
        <p style="margin-bottom: 0.35rem;"><strong>การนำไปใช้ประโยชน์:</strong> ${band.uses}</p>
        <p style="margin-bottom: 0;"><strong>ข้อสังเกตสำคัญ:</strong> ${band.note}</p>
      `;
      renderMath(detailBox);
    }

    function drawSpectrumCanvas() {
      animOffset += 0.08;
      const W = canvas.width;
      const H = canvas.height;
      const logF = parseFloat(slider.value);
      const band = getBand(logF);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);

      const padX = 36;
      const barW = W - padX * 2;
      const barY = 36;
      const barH = 44;

      // Draw each band proportionally on logF axis [5.0 .. 23.5]
      const minLog = 5.0;
      const maxLog = 23.5;
      const toX = (lf) => padX + ((lf - minLog) / (maxLog - minLog)) * barW;

      BANDS.forEach((b) => {
        const x1 = toX(Math.max(minLog, b.minLogF));
        const x2 = toX(Math.min(maxLog, b.maxLogF));
        ctx.fillStyle = b.color;
        ctx.globalAlpha = b.id === band.id ? 0.95 : 0.38;
        ctx.fillRect(x1, barY, Math.max(4, x2 - x1 - 2), barH);
        ctx.globalAlpha = 1.0;

        if (x2 - x1 > 48) {
          ctx.fillStyle = b.id === band.id ? '#ffffff' : '#0f172a';
          ctx.font = 'bold 12px Prompt, sans-serif';
          ctx.textAlign = 'center';
          const shortName = b.name.split(' (')[0];
          ctx.fillText(shortName, (x1 + x2) / 2, barY + 27);
        }
      });

      // Draw Visible Spectrum mini highlight strip
      const visX = toX(14.6);
      const visGrad = ctx.createLinearGradient(visX - 24, 0, visX + 24, 0);
      visGrad.addColorStop(0, '#ef4444');
      visGrad.addColorStop(0.25, '#eab308');
      visGrad.addColorStop(0.5, '#22c55e');
      visGrad.addColorStop(0.75, '#3b82f6');
      visGrad.addColorStop(1, '#7c3aed');
      ctx.fillStyle = visGrad;
      ctx.fillRect(visX - 18, barY + barH + 6, 36, 10);

      // Draw Slider Cursor
      const curX = toX(logF);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(curX, barY - 10);
      ctx.lineTo(curX, barY + barH + 16);
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(curX, barY - 4);
      ctx.lineTo(curX - 7, barY - 14);
      ctx.lineTo(curX + 7, barY - 14);
      ctx.closePath();
      ctx.fill();

      // Axis captions with clean Canvas superscripts
      ctx.fillStyle = '#475569';
      ctx.font = '12px Sarabun, sans-serif';
      ctx.textAlign = 'left';
      const leftCaption = 'ความถี่ต่ำ • ความยาวคลื่นมาก (10';
      ctx.fillText(leftCaption, padX, barY + barH + 34);
      const lx1 = padX + ctx.measureText(leftCaption).width;
      ctx.font = '9.5px Sarabun, sans-serif';
      ctx.fillText('5', lx1, barY + barH + 29);
      const lx2 = lx1 + ctx.measureText('5').width;
      ctx.font = '12px Sarabun, sans-serif';
      ctx.fillText(' Hz)', lx2, barY + barH + 34);

      const rightPart1 = 'ความถี่สูง • ความยาวคลื่นสั้น • พลังงานสูง (10';
      const rightPart2 = '23';
      const rightPart3 = ' Hz)';
      ctx.font = '12px Sarabun, sans-serif';
      const w1 = ctx.measureText(rightPart1).width;
      const w3 = ctx.measureText(rightPart3).width;
      ctx.font = '9.5px Sarabun, sans-serif';
      const w2 = ctx.measureText(rightPart2).width;
      let rx = W - padX - (w1 + w2 + w3);
      ctx.font = '12px Sarabun, sans-serif';
      ctx.fillText(rightPart1, rx, barY + barH + 34);
      rx += w1;
      ctx.font = '9.5px Sarabun, sans-serif';
      ctx.fillText(rightPart2, rx, barY + barH + 29);
      rx += w2;
      ctx.font = '12px Sarabun, sans-serif';
      ctx.fillText(rightPart3, rx, barY + barH + 34);

      // Live Animated Wave Box below
      const waveTop = 135;
      const waveH = 140;
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(padX, waveTop, barW, waveH, 10);
      ctx.fill();
      ctx.stroke();

      // Center equilibrium line
      const midY = waveTop + waveH / 2;
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padX + 12, midY);
      ctx.lineTo(W - padX - 12, midY);
      ctx.stroke();

      // Spatial wave density scales smoothly with logF
      const norm = (logF - minLog) / (maxLog - minLog);
      const cycles = 1.5 + Math.pow(norm, 1.45) * 26;
      const k = (cycles * Math.PI * 2) / (barW - 40);

      ctx.strokeStyle = band.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let dx = 0; dx <= barW - 40; dx += 2) {
        const y = midY - Math.sin(k * dx - animOffset * (1 + norm * 2.5)) * 46;
        if (dx === 0) ctx.moveTo(padX + 20 + dx, y);
        else ctx.lineTo(padX + 20 + dx, y);
      }
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 13px Prompt, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`ลักษณะคลื่นจำลอง: ${band.name}`, padX + 14, waveTop + 22);

      requestAnimationFrame(drawSpectrumCanvas);
    }

    slider.addEventListener('input', updateSpectrumInfo);
    pillButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        slider.value = btn.dataset.logf;
        updateSpectrumInfo();
      });
    });

    updateSpectrumInfo();
    requestAnimationFrame(drawSpectrumCanvas);
  }

  /* ------------------------------------------------------------------------
     4. Simulation 3: Analog vs Digital Signal Noise Simulator
     ------------------------------------------------------------------------ */
  function initSignalNoiseSim() {
    const canvas = document.getElementById('signalNoiseCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const noiseSlider = document.getElementById('sigNoiseSlider');
    const freqSlider = document.getElementById('sigFreqSlider');
    const threshSlider = document.getElementById('sigThresholdSlider');
    const resetBtn = document.getElementById('sigResetBtn');

    const noiseValEl = document.getElementById('sigNoiseVal');
    const freqValEl = document.getElementById('sigFreqVal');
    const threshValEl = document.getElementById('sigThresholdVal');
    const analogFidelityEl = document.getElementById('analogFidelityReadout');
    const digitalFidelityEl = document.getElementById('digitalFidelityReadout');
    const conclusionEl = document.getElementById('sigConclusionReadout');

    // Bit pattern for digital stream
    const BITS = [1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1];
    let tPhase = 0;

    // Deterministic high-frequency pseudo-noise generator
    function getNoiseSample(xNorm, timeShift, amplitude) {
      const n1 = Math.sin(xNorm * 83 + timeShift * 4.7);
      const n2 = Math.cos(xNorm * 147 - timeShift * 6.3);
      const n3 = Math.sin(xNorm * 239 + timeShift * 9.1);
      return ((n1 * 0.5 + n2 * 0.35 + n3 * 0.25) / 1.1) * amplitude;
    }

    function updateSignalReadouts(digitalAccuracyPct, noisePct) {
      noiseValEl.textContent = `${noisePct}%`;
      freqValEl.textContent = `${parseFloat(freqSlider.value).toFixed(1)} Hz`;
      threshValEl.textContent = `${threshSlider.value}%`;

      const analogQuality = Math.max(5, 100 - noisePct * 0.95);
      analogFidelityEl.textContent = noisePct === 0
        ? '100.0% (ไม่มีสิ่งรบกวน)'
        : `${analogQuality.toFixed(1)}% (รูปคลื่นผิดเพี้ยนจาก Noise)`;

      digitalFidelityEl.textContent = digitalAccuracyPct >= 99.9
        ? '100.0% (แยกสถานะ 0/1 ได้ถูกต้อง)'
        : `${digitalAccuracyPct.toFixed(1)}% (มีบิตผิดพลาดบางส่วน)`;

      if (digitalAccuracyPct > analogQuality + 8) {
        conclusionEl.textContent = 'ดิจิทัลแยกแยะ Noise ออกได้ดีกว่ามาก ข้อมูลคมชัด';
      } else if (noisePct === 0) {
        conclusionEl.textContent = 'ไม่มีสัญญาณรบกวน ทั้งสองระบบส่งข้อมูลได้ชัดเจน';
      } else {
        conclusionEl.textContent = 'Noise สูงมากจนใกล้ระดับเกณฑ์ตัดสิน แต่ดิจิทัลยังแม่นยำกว่า';
      }
    }

    function drawLoop() {
      tPhase += 0.025;
      const W = canvas.width;
      const H = canvas.height;
      const noisePct = parseInt(noiseSlider.value, 10);
      const freq = parseFloat(freqSlider.value);
      const threshPct = parseInt(threshSlider.value, 10);
      const noiseAmp = (noisePct / 100) * 0.95; // normalized to signal amplitude 1.0

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);

      const colW = (W - 60) / 2;
      const leftX = 20;
      const rightX = 40 + colW;
      const rowH = 114;
      const rows = [
        { y: 42, titleA: '1. สัญญาณแอนะล็อกต้นทาง (ต่อเนื่อง)', titleD: '1. สัญญาณดิจิทัลต้นทาง (2 สถานะ: 0 และ 1)' },
        { y: 174, titleA: '2. แอนะล็อก + สัญญาณรบกวนในอากาศ', titleD: '2. ดิจิทัล + สัญญาณรบกวน (เทียบเส้นเกณฑ์สีส้ม)' },
        { y: 306, titleA: '3. ผลลัพธ์ปลายทาง (ยังคงมีเสียงซ่า/ภาพมัว)', titleD: '3. ผลลัพธ์หลังกรองสัญญาณ (คืนรูป 0/1 คมชัด)' }
      ];

      // Headers
      ctx.font = 'bold 15px Prompt, sans-serif';
      ctx.fillStyle = '#0369a1';
      ctx.fillText('ฝั่งสัญญาณแอนะล็อก (Analog)', leftX, 26);
      ctx.fillStyle = '#059669';
      ctx.fillText('ฝั่งสัญญาณดิจิทัล (Digital)', rightX, 26);

      const samples = 240;
      let totalDigitalSamples = 0;
      let matchedDigitalSamples = 0;
      const threshVal = (threshPct / 100) * 2 - 1; // maps 0..100% to [-1, +1] (signal is -0.75 or +0.75)

      rows.forEach((r, rowIdx) => {
        // Draw panel boxes
        ctx.fillStyle = rowIdx === 2 ? '#fff1f2' : '#f8fafc';
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(leftX, r.y, colW, rowH, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = rowIdx === 2 ? '#ecfdf5' : '#f8fafc';
        ctx.beginPath();
        ctx.roundRect(rightX, r.y, colW, rowH, 8);
        ctx.fill();
        ctx.stroke();

        // Titles inside boxes
        ctx.font = 'bold 12px Prompt, sans-serif';
        ctx.fillStyle = '#334155';
        ctx.fillText(r.titleA, leftX + 10, r.y + 18);
        ctx.fillText(r.titleD, rightX + 10, r.y + 18);

        const midY = r.y + 66;
        const ampPx = 32;
        const plotLeftA = leftX + 14;
        const plotLeftD = rightX + 14;
        const plotW = colW - 28;

        // Zero axis lines
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(plotLeftA, midY);
        ctx.lineTo(plotLeftA + plotW, midY);
        ctx.moveTo(plotLeftD, midY);
        ctx.lineTo(plotLeftD + plotW, midY);
        ctx.stroke();

        // Analog Wave Plotting
        ctx.strokeStyle = rowIdx === 0 ? '#0284c7' : (rowIdx === 1 ? '#be123c' : '#9f1239');
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i <= samples; i++) {
          const u = i / samples;
          const clean = Math.sin(u * Math.PI * 2 * freq - tPhase * 1.2) * 0.78;
          const nVal = getNoiseSample(u, tPhase, noiseAmp);
          const val = rowIdx === 0 ? clean : (rowIdx === 1 ? clean + nVal : clean + nVal * 0.85);
          const x = plotLeftA + u * plotW;
          const y = midY - Math.max(-1.25, Math.min(1.25, val)) * ampPx;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Threshold dashed line on Digital Row 2
        if (rowIdx === 1) {
          const thY = midY - threshVal * ampPx;
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(plotLeftD, thY);
          ctx.lineTo(plotLeftD + plotW, thY);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Digital Wave Plotting
        ctx.strokeStyle = rowIdx === 0 ? '#059669' : (rowIdx === 1 ? '#0f766e' : '#059669');
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        const numBits = Math.max(4, Math.round(freq * 3));
        for (let i = 0; i <= samples; i++) {
          const u = i / samples;
          const bitIndex = Math.min(BITS.length - 1, Math.floor((u * numBits + tPhase * 0.25) % BITS.length));
          const bit = BITS[bitIndex];
          const clean = bit === 1 ? 0.78 : -0.78;
          const nVal = getNoiseSample(u + 0.37, tPhase, noiseAmp);
          const noisy = clean + nVal;
          const filtered = noisy >= threshVal ? 0.78 : -0.78;

          if (rowIdx === 2) {
            totalDigitalSamples++;
            if ((filtered > 0 && clean > 0) || (filtered < 0 && clean < 0)) {
              matchedDigitalSamples++;
            }
          }

          const val = rowIdx === 0 ? clean : (rowIdx === 1 ? noisy : filtered);
          const x = plotLeftD + u * plotW;
          const y = midY - Math.max(-1.25, Math.min(1.25, val)) * ampPx;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      const digitalAcc = totalDigitalSamples > 0 ? (matchedDigitalSamples / totalDigitalSamples) * 100 : 100;
      updateSignalReadouts(digitalAcc, noisePct);
      requestAnimationFrame(drawLoop);
    }

    resetBtn.addEventListener('click', () => {
      noiseSlider.value = '25';
      freqSlider.value = '2.0';
      threshSlider.value = '50';
    });

    requestAnimationFrame(drawLoop);
  }

  /* ------------------------------------------------------------------------
     5. Quiz Engine (2 Sets, 10 Questions Each = 20 Questions Total)
     ------------------------------------------------------------------------ */
  const QUIZ_SETS = {
    1: {
      title: 'แบบทดสอบชุดที่ 1: ส่วนประกอบ สเปกตรัม และอุปกรณ์ประยุกต์',
      questions: [
        {
          q: 'คลื่นแม่เหล็กไฟฟ้ามีต้นกำเนิดมาจากปรากฏการณ์ใด',
          options: [
            'การสั่นสะเทือนของโมเลกุลอากาศในแนวเดียวกับทิศทางคลื่น',
            'การรบกวนอนุภาคที่มีประจุไฟฟ้า เช่น การทำให้อิเล็กตรอนเคลื่อนที่กลับไปกลับมา',
            'การเคลื่อนที่ของประจุไฟฟ้าด้วยความเร็วคงตัวเป็นเส้นตรงโดยไม่มีความเร่ง',
            'การชนกันของอนุภาคน้ำและอากาศในบริเวณที่มีความดันสูง'
          ],
          correct: 1,
          explanation: 'ตามเนื้อหาบทที่ 7.1 คลื่นแม่เหล็กไฟฟ้าเกิดจากการรบกวนอนุภาคที่มีประจุไฟฟ้า (เช่น ทำให้อิเล็กตรอนเคลื่อนที่กลับไปกลับมาหรือมีความเร่ง) ส่งผลให้เกิดสนามไฟฟ้า ($\\overset{\\rightharpoonup}{E}$) และสนามแม่เหล็ก ($\\overset{\\rightharpoonup}{B}$) เหนี่ยวนำต่อเนื่องและส่งผ่านพลังงานออกไป'
        },
        {
          q: 'เหตุใดคลื่นแม่เหล็กไฟฟ้าจึงสามารถเคลื่อนที่ผ่านบริเวณสุญญากาศได้โดยไม่ต้องอาศัยตัวกลาง',
          options: [
            'เพราะคลื่นแม่เหล็กไฟฟ้ามีมวลน้อยมากจนสามารถลอยผ่านอวกาศได้',
            'เพราะสนามไฟฟ้า ($\\overset{\\rightharpoonup}{E}$) และสนามแม่เหล็ก ($\\overset{\\rightharpoonup}{B}$) สามารถเกิดขึ้นและเหนี่ยวนำกันได้แม้ไม่มีสสาร',
            'เพราะในสุญญากาศมีอนุภาคตัวกลางที่มองไม่เห็นคอยส่งต่อพลังงานกล',
            'เพราะคลื่นแม่เหล็กไฟฟ้าเป็นคลื่นตามยาวที่ไม่ต้องการแรงตึงผิว'
          ],
          correct: 1,
          explanation: 'สนามไฟฟ้า ($\\overset{\\rightharpoonup}{E}$) และสนามแม่เหล็ก ($\\overset{\\rightharpoonup}{B}$) ที่ประกอบกันเป็นคลื่นแม่เหล็กไฟฟ้าสามารถเกิดขึ้นและถ่ายโอนพลังงานได้แม้ในบริเวณที่ไม่มีสสารหรืออนุภาคตัวกลาง คลื่นแม่เหล็กไฟฟ้าจึงเคลื่อนที่ผ่านสุญญากาศด้วยอัตราเร็ว $c \\approx 3.0 \\times 10^8\\ \\text{m/s}$'
        },
        {
          q: 'หากคลื่นแม่เหล็กไฟฟ้ากำลังเคลื่อนที่ไปตามแนวแกน $+x$ และณ ขณะหนึ่งสนามไฟฟ้า $\\overset{\\rightharpoonup}{E}$ มีทิศชี้ไปตามแนวแกน $+y$ สนามแม่เหล็ก $\\overset{\\rightharpoonup}{B}$ ณ ขณะนั้นต้องมีทิศทางใดตามกฎมือขวา',
          options: [
            'ทิศทางตามแนวแกน $+y$',
            'ทิศทางตามแนวแกน $-x$',
            'ทิศทางตามแนวแกน $+z$',
            'ทิศทางตามแนวแกน $-y$'
          ],
          correct: 2,
          explanation: 'ตามกฎมือขวา เวกเตอร์ผลคูณเชิงเวกเตอร์ $\\overset{\\rightharpoonup}{E} \\times \\overset{\\rightharpoonup}{B}$ ต้องชี้ในทิศทางการเคลื่อนที่ของคลื่น $\\overset{\\rightharpoonup}{c}$ เมื่อ $\\overset{\\rightharpoonup}{E}$ ชี้ตามแกน $+y$ ($\\hat{j}$) และ $\\overset{\\rightharpoonup}{c}$ ชี้ตามแกน $+x$ ($\\hat{i}$) เนื่องจาก $\\hat{j} \\times \\hat{k} = +\\hat{i}$ ดังนั้นสนามแม่เหล็ก $\\overset{\\rightharpoonup}{B}$ จึงชี้ตามแนวแกน $+z$'
        },
        {
          q: 'จากตารางความเร็วของคลื่นแม่เหล็กไฟฟ้าในตัวกลางต่าง ๆ ตัวกลางใดที่แสงเคลื่อนที่ได้ช้าที่สุด',
          options: [
            'น้ำ ($226{,}000\\ \\text{km/s}$)',
            'แก้ว ($200{,}000\\ \\text{km/s}$)',
            'อากาศ (ต่ำกว่า $300{,}000\\ \\text{km/s}$ เล็กน้อย)',
            'เพชร ($124{,}000\\ \\text{km/s}$)'
          ],
          correct: 3,
          explanation: 'จากตารางที่ 7.1 อัตราเร็วของแสงในสุญญากาศคือ $300{,}000\\ \\text{km/s}$ อากาศต่ำกว่า $300{,}000\\ \\text{km/s}$ เล็กน้อย น้ำ $226{,}000\\ \\text{km/s}$ แก้ว $200{,}000\\ \\text{km/s}$ และ <strong>เพชร $124{,}000\\ \\text{km/s}$</strong> ซึ่งช้าที่สุดเนื่องจากมีดัชนีหักเหสูงที่สุด'
        },
        {
          q: 'ข้อใดเรียงลำดับสเปกตรัมคลื่นแม่เหล็กไฟฟ้าจาก <strong>ความถี่ต่ำไปความถี่สูง</strong> ได้ถูกต้อง',
          options: [
            'รังสีแกมมา $\\rightarrow$ รังสีเอกซ์ $\\rightarrow$ อัลตราไวโอเลต $\\rightarrow$ แสง $\\rightarrow$ อินฟราเรด',
            'คลื่นวิทยุ $\\rightarrow$ ไมโครเวฟ $\\rightarrow$ อินฟราเรด $\\rightarrow$ แสงที่ตามองเห็น $\\rightarrow$ อัลตราไวโอเลต',
            'ไมโครเวฟ $\\rightarrow$ คลื่นวิทยุ $\\rightarrow$ แสง $\\rightarrow$ อินฟราเรด $\\rightarrow$ รังสีเอกซ์',
            'คลื่นวิทยุ $\\rightarrow$ อินฟราเรด $\\rightarrow$ ไมโครเวฟ $\\rightarrow$ อัลตราไวโอเลต $\\rightarrow$ รังสีแกมมา'
          ],
          correct: 1,
          explanation: 'สเปกตรัมคลื่นแม่เหล็กไฟฟ้าเรียงจากความถี่ต่ำ (ความยาวคลื่นมาก) ไปความถี่สูง (ความยาวคลื่นน้อย) คือ: คลื่นวิทยุ $\\rightarrow$ ไมโครเวฟ $\\rightarrow$ รังสีอินฟราเรด $\\rightarrow$ แสงที่ตามองเห็น $\\rightarrow$ รังสีอัลตราไวโอเลต $\\rightarrow$ รังสีเอกซ์ $\\rightarrow$ รังสีแกมมา'
        },
        {
          q: 'เมื่อกดปุ่มบนรีโมทโทรทัศน์ ขั้นตอนใดเกิดขึ้นทันทีหลังการกดปุ่มก่อนที่ส่วนส่งสัญญาณจะปล่อยรังสีอินฟราเรดออกไป',
          options: [
            'ส่วนรับสัญญาณของโทรทัศน์แปลงรังสีอินฟราเรดเป็นสัญญาณไฟฟ้า',
            'แผงวงจรอิเล็กทรอนิกส์ภายในรีโมทประมวลผลเป็นรหัสคำสั่งและแปลงเป็นสัญญาณไฟฟ้า',
            'รังสีอินฟราเรดสะท้อนชั้นบรรยากาศไปยังโทรทัศน์',
            'ไดโอดเปล่งแสงส่งคลื่นเสียงความถี่สูงออกไปยังลำโพง'
          ],
          correct: 1,
          explanation: 'การทำงานของรีโมทมี 3 ส่วนหลัก เริ่มจาก 1) กดปุ่มคำสั่ง $\\rightarrow$ 2) <strong>แผงวงจรอิเล็กทรอนิกส์สร้างรหัสคำสั่งและแปลงเป็นสัญญาณไฟฟ้า</strong> $\\rightarrow$ 3) ส่งไปยังส่วนส่งสัญญาณเพื่อเปล่งรังสีอินฟราเรดตามรหัสคำสั่งนั้น'
        },
        {
          q: 'อุปกรณ์ควบคุมระยะไกลในข้อใดที่ใช้ <strong>คลื่นวิทยุ</strong> แทนการใช้รังสีอินฟราเรดในการส่งสัญญาณควบคุม',
          options: [
            'รีโมทโทรทัศน์มาตรฐาน',
            'รีโมทเครื่องปรับอากาศติดผนัง',
            'เมาส์ไร้สาย คีย์บอร์ดไร้สาย และรีโมทควบคุมโดรน',
            'รีโมทเครื่องเล่นดีวีดีรุ่นทั่วไป'
          ],
          correct: 2,
          explanation: 'รีโมทโทรทัศน์และเครื่องปรับอากาศส่วนใหญ่ใช้รังสีอินฟราเรด (ต้องหันหน้าเข้าหาตัวรับ) ส่วนเมาส์ไร้สาย คีย์บอร์ดไร้สาย และเครื่องควบคุมรถ/โดรนของเล่นใช้<strong>คลื่นวิทยุ</strong> ซึ่งส่งผ่านสิ่งกีดขวางและครอบคลุมรอบทิศทางได้ดีกว่า'
        },
        {
          q: 'เหตุใดภาพที่ได้จากเครื่องถ่ายภาพเอกซเรย์คอมพิวเตอร์ (CT Scan) จึงช่วยให้แพทย์วินิจฉัยได้แม่นยำกว่าเครื่องฉายรังสีเอกซ์ทั่วไป',
          options: [
            'เพราะเครื่อง CT Scan ใช้คลื่นวิทยุที่ไม่ก่อให้เกิดอันตรายต่อเซลล์',
            'เพราะแหล่งกำเนิดรังสีเอกซ์หมุนรอบตัวผู้ป่วย ฉายรังสีหลายสิบมุมแล้วให้คอมพิวเตอร์ประมวลผลสร้างภาพ 3 มิติที่มีมิติความลึก',
            'เพราะเครื่อง CT Scan ใช้รังสีอินฟราเรดตรวจจับอุณหภูมิของอวัยวะภายใน',
            'เพราะเครื่อง CT Scan ใช้ปริมาณรังสีน้อยกว่าเครื่องเอกซเรย์ทั่วไปถึง 100 เท่า'
          ],
          correct: 1,
          explanation: 'เครื่อง CT Scan หมุนแหล่งกำเนิดรังสีเอกซ์และตัวตรวจวัดที่อยู่ด้านตรงข้ามไปรอบตัวผู้ป่วยเพื่อเก็บภาพย่อยหลายสิบมุม แล้วใช้คอมพิวเตอร์สร้างภาพตัดขวาง 3 มิติที่มีมิติความลึก อย่างไรก็ตาม ผู้ป่วยจะได้รับปริมาณรังสีมากกว่าการเอกซเรย์ทั่วไป 20–100 เท่า'
        },
        {
          q: 'เครื่องถ่ายภาพการสั่นพ้องแม่เหล็ก (MRI) อาศัยคลื่นแม่เหล็กไฟฟ้าชนิดใดร่วมกับสนามแม่เหล็กความเข้มสูงในการกระตุ้นนิวเคลียสไฮโดรเจนในร่างกาย',
          options: [
            'คลื่นวิทยุ',
            'รังสีเอกซ์',
            'รังสีแกมมา',
            'รังสีอัลตราไวโอเลต'
          ],
          correct: 0,
          explanation: 'เครื่อง MRI ใช้แม่เหล็กความเข้มสูงจัดเรียงนิวเคลียสของไฮโดรเจนในน้ำและไขมัน แล้วใช้เครื่องกำเนิด<strong>คลื่นวิทยุ</strong>ส่งคลื่นที่มีความถี่สั่นพ้อง (resonance) เข้ากระตุ้น จากนั้นตรวจวัดคลื่นวิทยุที่นิวเคลียสปล่อยออกมาเพื่อสร้างภาพ 3 มิติ'
        },
        {
          q: 'ในการตรวจวินิจฉัยทางการแพทย์ เครื่องมือใดต่อไปนี้ใช้ <strong>รังสีแกมมา</strong> ในการตรวจจับความผิดปกติของเซลล์มะเร็ง',
          options: [
            'เครื่อง MRI (Magnetic Resonance Imaging)',
            'เครื่อง CT Scan (Computed Tomography)',
            'เครื่องเพท (PET: Positron Emission Tomography)',
            'เครื่องวัดความดันโลหิตแบบดิจิทัล'
          ],
          correct: 2,
          explanation: 'ตามความรู้เพิ่มเติมในบทที่ 7.2 เครื่องเพท (PET) ใช้ตรวจจับ<strong>รังสีแกมมา</strong>เพื่อวินิจฉัยเซลล์มะเร็ง และเครื่อง PET/CT ใช้รังสีแกมมาร่วมกับรังสีเอกซ์เพื่อวินิจฉัยความผิดปกติของเซลล์ก่อนที่มะเร็งจะลุกลาม'
        }
      ]
    },
    2: {
      title: 'แบบทดสอบชุดที่ 2: การคำนวณคลื่น การสื่อสาร และสัญญาณดิจิทัล',
      questions: [
        {
          q: 'สถานีวิทยุกระจายเสียงระบบ FM แห่งหนึ่งออกอากาศด้วยความถี่ $100\\ \\text{MHz}$ ($1.0 \\times 10^8\\ \\text{Hz}$) หากอัตราเร็วแสงในอากาศประมาณ $3.0 \\times 10^8\\ \\text{m/s}$ คลื่นวิทยุนี้มีความยาวคลื่นเท่าใด',
          options: [
            '$0.33\\ \\text{m}$',
            '$3.0\\ \\text{m}$',
            '$30\\ \\text{m}$',
            '$3.0 \\times 10^{16}\\ \\text{m}$'
          ],
          correct: 1,
          explanation: 'จากสมการ $c = f\\lambda$ จะได้:<br>$$\\lambda = \\frac{c}{f} = \\frac{3.0 \\times 10^8\\ \\text{m/s}}{1.0 \\times 10^8\\ \\text{Hz}} = 3.0\\ \\text{m}$$<br>ดังนั้นคลื่นวิทยุความถี่ $100\\ \\text{MHz}$ มีความยาวคลื่นเท่ากับ $3.0$ เมตร'
        },
        {
          q: 'สัญญาณอินเทอร์เน็ตไร้สาย Wi-Fi ย่านความถี่ $5.0\\ \\text{GHz}$ ($5.0 \\times 10^9\\ \\text{Hz}$) ในอากาศ ($c = 3.0 \\times 10^8\\ \\text{m/s}$) มีความยาวคลื่นเท่าใด',
          options: [
            '$6.0\\ \\text{cm}$ ($0.06\\ \\text{m}$)',
            '$12.5\\ \\text{cm}$ ($0.125\\ \\text{m}$)',
            '$60\\ \\text{cm}$ ($0.60\\ \\text{m}$)',
            '$1.5\\ \\text{m}$'
          ],
          correct: 0,
          explanation: 'จากสมการ $c = f\\lambda$ แทนค่า $c = 3.0 \\times 10^8\\ \\text{m/s}$ และ $f = 5.0 \\times 10^9\\ \\text{Hz}$:<br>$$\\lambda = \\frac{3.0 \\times 10^8}{5.0 \\times 10^9} = 0.06\\ \\text{m} = 6.0\\ \\text{cm}$$'
        },
        {
          q: 'เมื่อแสงสีเขียวความถี่ $f$ เคลื่อนที่จากสุญญากาศ ($c = 300{,}000\\ \\text{km/s}$) เข้าสู่แก้ว ($v = 200{,}000\\ \\text{km/s}$) สมบัติของคลื่นแสงจะเปลี่ยนแปลงอย่างไร',
          options: [
            'ความถี่ลดลง ความยาวคลื่นเท่าเดิม',
            'ความถี่เท่าเดิม แต่ความยาวคลื่นในแก้วลดลงเหลือ $\\frac{2}{3}$ ของในสุญญากาศ',
            'ความถี่เพิ่มขึ้น และความยาวคลื่นเพิ่มขึ้น $1.5$ เท่า',
            'ความเร็ว ความถี่ และความยาวคลื่นลดลงเท่ากันทั้งหมด'
          ],
          correct: 1,
          explanation: 'เมื่อคลื่นเคลื่อนที่เปลี่ยนตัวกลาง <strong>ความถี่ $f$ จะคงเดิม</strong> จาก $v = f\\lambda$ เมื่ออัตราเร็วลดลงจาก $300{,}000$ เป็น $200{,}000\\ \\text{km/s}$ ($v = \\frac{2}{3}c$) ความยาวคลื่นในแก้วจึงลดลงเหลือ $\\frac{2}{3}$ ของความยาวคลื่นในสุญญากาศ'
        },
        {
          q: 'การผสมคลื่นวิทยุแบบเอเอ็ม (AM) แตกต่างจากการผสมคลื่นแบบเอฟเอ็ม (FM) อย่างไร',
          options: [
            'AM ปรับเปลี่ยนความถี่ของคลื่นวิทยุ ส่วน FM ปรับเปลี่ยนแอมพลิจูด',
            'AM ปรับเปลี่ยนแอมพลิจูดของคลื่นวิทยุตามสัญญาณไฟฟ้า ส่วน FM ปรับเปลี่ยนความถี่ของคลื่นวิทยุ',
            'AM ใช้เฉพาะการสื่อสารผ่านดาวเทียม ส่วน FM ใช้ในเส้นใยนำแสง',
            'AM เป็นสัญญาณดิจิทัลทั้งหมด ส่วน FM เป็นสัญญาณแอนะล็อกทั้งหมด'
          ],
          correct: 1,
          explanation: '<strong>AM (Amplitude Modulation)</strong> เป็นการปรับแต่ง<strong>แอมพลิจูด</strong>ของคลื่นวิทยุตามลักษณะของสัญญาณไฟฟ้าโดยความถี่คลื่นพาหะคงที่ ส่วน <strong>FM (Frequency Modulation)</strong> เป็นการปรับแต่ง<strong>ความถี่</strong>ของคลื่นวิทยุโดยแอมพลิจูดคงที่'
        },
        {
          q: 'ข้อใดอธิบายข้อดีและข้อเสียของการกระจายเสียงวิทยุระบบ AM เทียบกับระบบ FM ได้ถูกต้องที่สุด',
          options: [
            'AM ทนทานต่อฟ้าแลบฟ้าผ่ามากกว่า FM แต่ครอบคลุมพื้นที่แคบกว่า',
            'AM ครอบคลุมพื้นที่กว้างและสะท้อนชั้นไอโอโนสเฟียร์ได้ดีกว่า แต่ถูกรบกวนจากฟ้าแลบฟ้าผ่าได้ง่ายกว่า FM',
            'FM ส่งข้ามทวีปและข้ามภูเขาสูงได้ดีกว่า AM',
            'ทั้ง AM และ FM ถูกรบกวนจากฟ้าผ่าที่ความถี่เท่ากันทุกประการ'
          ],
          correct: 1,
          explanation: 'คลื่นวิทยุ AM สะท้อนจากชั้นบรรยากาศไอโอโนสเฟียร์และอ้อมสิ่งกีดขวางอย่างตึกสูงหรือภูเขาได้ดี จึงคลุมพื้นที่ได้กว้างไกลกว่า FM แต่เนื่องจากสัญญาณรบกวนจากฟ้าแลบฟ้าผ่ามักรบกวน<strong>แอมพลิจูด</strong>ของคลื่น ระบบ AM จึงเสียงขาดหายไม่ชัดเท่าระบบ FM'
        },
        {
          q: 'โครงสร้างหลักของการสื่อสารด้วยเครือข่ายโทรศัพท์เคลื่อนที่ที่ทำให้รองรับผู้ใช้จำนวนมากในพื้นที่กว้างคือข้อใด',
          options: [
            'การแบ่งขอบเขตพื้นที่ออกเป็นส่วนย่อยเรียกว่า เซลล์ (cell) โดยมีสถานีฐาน (base station) รับ-ส่งต่อสัญญาณ',
            'การส่งสัญญาณแสงเลเซอร์ตรงจากโทรศัพท์มือถือขึ้นไปยังดาวเทียมโดยตรง',
            'การใช้สายโทรศัพท์ทองแดงเชื่อมต่อมือถือทุกเครื่องตลอดเวลา',
            'การใช้รังสีเอกซ์ในการระบุตำแหน่งของผู้รับสายปลายทาง'
          ],
          correct: 0,
          explanation: 'เครือข่ายโทรศัพท์เคลื่อนที่แบ่งพื้นที่ให้บริการเป็นขอบเขตย่อยเรียกว่า <strong>เซลล์ (cell)</strong> แต่ละเซลล์มี<strong>สถานีฐาน (base station)</strong> ทำหน้าที่รับและส่งต่อสัญญาณคลื่นวิทยุระหว่างกันจนถึงเครื่องรับปลายทาง'
        },
        {
          q: 'เพราะเหตุใดการสื่อสารด้วยคลื่นไมโครเวฟภาคพื้นดินจึงมักต้องตั้งเสาส่งและเสารับสัญญาณบนยอดอาคารสูงหรือยอดเขา รวมถึงใช้จานรับส่งสัญญาณดาวเทียม',
          options: [
            'เพราะไมโครเวฟมีอันตรายมากจึงต้องอยู่ห่างจากพื้นดิน',
            'เพราะไมโครเวฟไม่สามารถเคลื่อนที่ผ่านสิ่งกีดขวางขนาดใหญ่ได้ดีเท่าคลื่นวิทยุ จึงต้องส่งในแนวสายตาที่ไม่มีอาคารหรือภูเขากีดขวาง',
            'เพราะไมโครเวฟเคลื่อนที่ได้เร็วขึ้นเมื่ออยู่บนที่สูง',
            'เพราะไมโครเวฟไม่สามารถเดินทางผ่านชั้นบรรยากาศโลกได้'
          ],
          correct: 1,
          explanation: 'ไมโครเวฟมีความยาวคลื่นสั้นกว่าคลื่นวิทยุมาก จึงเลี้ยวเบนอ้อมหรือทะลุผ่านสิ่งกีดขวางเช่นภูเขาหรืออาคารสูงได้ไม่ดี การสื่อสารด้วยไมโครเวฟจึงจำกัดในกรณีที่ไม่มีสิ่งกีดขวางระหว่างผู้ส่งและผู้รับ (Line-of-Sight)'
        },
        {
          q: 'ในการสื่อสารระยะไกลผ่านเส้นใยนำแสง (Fiber Optic) เหตุใดจึงนิยมใช้คลื่นแม่เหล็กไฟฟ้าในช่วง <strong>รังสีอินฟราเรด</strong> มากกว่าแสงที่ตามองเห็น',
          options: [
            'เพราะรังสีอินฟราเรดมีความเร็วในแก้วมากกว่าในสุญญากาศ',
            'เพราะรังสีอินฟราเรดสูญเสียพลังงานระหว่างการเดินทางภายในเส้นใยนำแสงน้อยกว่า จึงส่งได้ไกลกว่า',
            'เพราะรังสีอินฟราเรดไม่ต้องอาศัยหลักการสะท้อนกลับหมดในแกนกลาง',
            'เพราะรังสีอินฟราเรดสามารถทะลุเปลือกหุ้มสายเคเบิลออกสู่ภายนอกได้'
          ],
          correct: 1,
          explanation: 'ตามความรู้เพิ่มเติมในบทที่ 7.3.3 การสื่อสารระยะไกลผ่านเส้นใยนำแสงจะใช้คลื่นแม่เหล็กไฟฟ้าในช่วง<strong>รังสีอินฟราเรด</strong> เนื่องจากรังสีอินฟราเรดสูญเสียพลังงานระหว่างเดินทางภายในเส้นใยนำแสงน้อยกว่าแสงที่ตามองเห็น'
        },
        {
          q: 'เส้นใยนำแสงเส้นหนึ่งมีแกนกลาง (Core) ดัชนีหักเห $n_1 = 1.50$ และชั้นหุ้ม (Cladding) ดัชนีหักเห $n_2 = 1.20$ มุมวิกฤต $\\theta_c$ ที่รอยต่อระหว่างแกนกลางและชั้นหุ้มมีค่าเท่าใด (กำหนด $\\sin 53^\\circ \\approx 0.80$)',
          options: [
            '$37^\\circ$',
            '$45^\\circ$',
            '$53^\\circ$',
            '$60^\\circ$'
          ],
          correct: 2,
          explanation: 'จากเงื่อนไขการสะท้อนกลับหมด $\\sin\\theta_c = \\frac{n_2}{n_1}$:<br>$$\\sin\\theta_c = \\frac{1.20}{1.50} = 0.80$$<br>ดังนั้นมุมวิกฤต $\\theta_c \\approx 53^\\circ$ แสงต้องตกกระทบด้วยมุมที่มากกว่า $53^\\circ$ จึงจะสะท้อนกลับหมดตลอดเส้นใยนำแสง'
        },
        {
          q: 'ข้อใดกล่าวถึงความแตกต่างระหว่างสัญญาณแอนะล็อกกับสัญญาณดิจิทัลได้ <strong>ถูกต้องที่สุด</strong>',
          options: [
            'สัญญาณแอนะล็อกมีค่าเพียง 0 กับ 1 ส่วนสัญญาณดิจิทัลเปลี่ยนแปลงต่อเนื่องตามเวลา',
            'สัญญาณแอนะล็อกเปลี่ยนแปลงต่อเนื่องตามเวลา จึงแยกสัญญาณรบกวนออกได้ยากกว่าสัญญาณดิจิทัลที่มีเพียงสองสถานะชัดเจน',
            'สัญญาณดิจิทัลไม่สามารถจัดเก็บในคอมพิวเตอร์ได้ และเสื่อมคุณภาพเมื่อทำซ้ำ',
            'โทรทัศน์แอนะล็อกให้ภาพและเสียงคมชัดกว่าโทรทัศน์ดิจิทัลเมื่อมีฝนตกฟ้าคะนอง'
          ],
          correct: 1,
          explanation: 'สัญญาณแอนะล็อกมีการเปลี่ยนแปลงอย่างต่อเนื่องตามเวลา เมื่อถูกรบกวนจะแยกสัญญาณรบกวนออกได้ยาก ส่วนสัญญาณดิจิทัลมีเพียงสองสถานะ (เช่น 0 กับ 1) ทำให้เครื่องรับกรองและแยกสัญญาณรบกวนออกได้ง่าย ข้อมูลจึงคมชัดเหมือนต้นฉบับ จัดเก็บและประมวลผลได้สะดวก'
        }
      ]
    }
  };

  function initQuizEngine() {
    const set1Btn = document.getElementById('selectSet1Btn');
    const set2Btn = document.getElementById('selectSet2Btn');
    const playArea = document.getElementById('quizPlayArea');
    const summaryArea = document.getElementById('quizSummaryArea');
    const setLabel = document.getElementById('quizSetLabel');
    const scoreLive = document.getElementById('quizScoreLive');
    const progressFill = document.getElementById('quizProgressFill');
    const questionCard = document.getElementById('quizQuestionCard');
    const feedbackBox = document.getElementById('quizFeedbackBox');
    const restartBtn = document.getElementById('quizRestartBtn');
    const submitBtn = document.getElementById('quizSubmitBtn');
    const nextBtn = document.getElementById('quizNextBtn');

    if (!questionCard) return;

    let currentSetId = 1;
    let currentIndex = 0;
    let selectedOption = null;
    let isSubmitted = false;
    let score = 0;
    let userRecords = [];

    const OPTION_LABELS = ['ก', 'ข', 'ค', 'ง'];

    function loadSet(setId) {
      currentSetId = setId;
      currentIndex = 0;
      selectedOption = null;
      isSubmitted = false;
      score = 0;
      userRecords = [];

      set1Btn.classList.toggle('active', setId === 1);
      set2Btn.classList.toggle('active', setId === 2);

      playArea.style.display = 'block';
      summaryArea.style.display = 'none';
      renderCurrentQuestion();
    }

    function renderCurrentQuestion() {
      const quizSet = QUIZ_SETS[currentSetId];
      const total = quizSet.questions.length;
      const qObj = quizSet.questions[currentIndex];

      selectedOption = null;
      isSubmitted = false;

      setLabel.textContent = `ชุดที่ ${currentSetId} • ข้อที่ ${currentIndex + 1} จาก ${total}`;
      scoreLive.textContent = `คะแนนสะสม: ${score} / ${total}`;
      progressFill.style.width = `${((currentIndex + 1) / total) * 100}%`;

      feedbackBox.style.display = 'none';
      feedbackBox.className = 'quiz-feedback';
      submitBtn.style.display = 'inline-flex';
      submitBtn.disabled = true;
      nextBtn.style.display = 'none';
      nextBtn.textContent = currentIndex === total - 1 ? 'ดูสรุปผลคะแนน →' : 'ข้อถัดไป →';

      let optionsHtml = '<div class="quiz-options-list">';
      qObj.options.forEach((optText, idx) => {
        optionsHtml += `
          <label class="quiz-option-label" data-idx="${idx}">
            <input type="radio" name="quizOption" value="${idx}">
            <span><strong>${OPTION_LABELS[idx]}.</strong> ${optText}</span>
          </label>
        `;
      });
      optionsHtml += '</div>';

      questionCard.innerHTML = `
        <div class="quiz-q-text">ข้อที่ ${currentIndex + 1}. ${qObj.q}</div>
        ${optionsHtml}
      `;

      questionCard.querySelectorAll('.quiz-option-label').forEach((label) => {
        label.addEventListener('click', () => {
          if (isSubmitted) return;
          selectedOption = parseInt(label.dataset.idx, 10);
          questionCard.querySelectorAll('.quiz-option-label').forEach((l) => l.classList.remove('selected'));
          label.classList.add('selected');
          const radio = label.querySelector('input[type="radio"]');
          if (radio) radio.checked = true;
          submitBtn.disabled = false;
        });
      });

      renderMath(questionCard);
    }

    function submitAnswer() {
      if (selectedOption === null || isSubmitted) return;
      isSubmitted = true;

      const quizSet = QUIZ_SETS[currentSetId];
      const total = quizSet.questions.length;
      const qObj = quizSet.questions[currentIndex];
      const isCorrect = selectedOption === qObj.correct;

      if (isCorrect) score++;

      userRecords.push({
        qIndex: currentIndex,
        question: qObj.q,
        selected: selectedOption,
        correct: qObj.correct,
        isCorrect
      });

      scoreLive.textContent = `คะแนนสะสม: ${score} / ${total}`;

      questionCard.querySelectorAll('.quiz-option-label').forEach((label) => {
        const idx = parseInt(label.dataset.idx, 10);
        label.classList.add('disabled');
        const radio = label.querySelector('input[type="radio"]');
        if (radio) radio.disabled = true;

        if (idx === qObj.correct) {
          label.classList.add('correct');
        } else if (idx === selectedOption && !isCorrect) {
          label.classList.add('wrong');
        }
      });

      feedbackBox.style.display = 'block';
      feedbackBox.className = `quiz-feedback ${isCorrect ? 'correct' : 'wrong'}`;
      feedbackBox.innerHTML = `
        <div class="quiz-feedback-title">
          ${isCorrect ? '✓ ถูกต้อง!' : `✗ ยังไม่ถูกต้อง (คำตอบที่ถูกคือข้อ ${OPTION_LABELS[qObj.correct]})`}
        </div>
        <div><strong>คำอธิบายอย่างละเอียด:</strong><br>${qObj.explanation}</div>
      `;
      renderMath(feedbackBox);

      submitBtn.style.display = 'none';
      nextBtn.style.display = 'inline-flex';
    }

    function showSummary() {
      const quizSet = QUIZ_SETS[currentSetId];
      const total = quizSet.questions.length;
      const pct = Math.round((score / total) * 100);
      let levelMsg = '';
      if (pct >= 80) levelMsg = 'ยอดเยี่ยมมาก! คุณเข้าใจหลักการคลื่นแม่เหล็กไฟฟ้าได้อย่างถ่องแท้';
      else if (pct >= 60) levelMsg = 'ทำได้ดี! ลองทบทวนหัวข้อที่ตอบผิดเพิ่มเติมอีกเล็กน้อย';
      else levelMsg = 'ควรทบทวนเนื้อหาบทเรียนและลองทดลองแบบจำลองใหม่อีกครั้ง';

      let reviewRows = '';
      userRecords.forEach((rec) => {
        const qObj = quizSet.questions[rec.qIndex];
        reviewRows += `
          <div class="review-row ${rec.isCorrect ? 'ok' : 'fail'}">
            <div style="font-weight: 700; margin-bottom: 0.25rem;">
              ข้อที่ ${rec.qIndex + 1}: ${rec.isCorrect ? '✓ ตอบถูก' : '✗ ตอบผิด'}
            </div>
            <div style="font-size: 0.95rem; margin-bottom: 0.25rem;">${rec.question}</div>
            <div style="font-size: 0.9rem; color: var(--text-muted);">
              คำตอบของคุณ: ข้อ ${OPTION_LABELS[rec.selected]} &nbsp;|&nbsp; เฉลย: ข้อ ${OPTION_LABELS[rec.correct]} (${qObj.options[rec.correct]})
            </div>
          </div>
        `;
      });

      const otherSetId = currentSetId === 1 ? 2 : 1;

      playArea.style.display = 'none';
      summaryArea.style.display = 'block';
      summaryArea.innerHTML = `
        <div class="quiz-summary-card">
          <h3 style="margin-bottom: 0.4rem;">สรุปผลคะแนน ${quizSet.title}</h3>
          <p style="color: var(--text-muted); margin-bottom: 1.25rem;">${levelMsg}</p>

          <div class="score-circle">
            <span class="score-num">${score}/${total}</span>
            <span class="score-total">คิดเป็น ${pct}%</span>
          </div>

          <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 0.75rem; margin-bottom: 1.5rem;">
            <button type="button" class="btn btn-primary" id="retryCurrentSetBtn">ทำแบบทดสอบชุดที่ ${currentSetId} อีกครั้ง</button>
            <button type="button" class="btn btn-teal" id="switchOtherSetBtn">ทำแบบทดสอบชุดที่ ${otherSetId} ต่อ →</button>
          </div>

          <div class="summary-review-list">
            <h4 style="margin-bottom: 0.25rem;">รายละเอียดการตอบคำถามรายข้อ</h4>
            ${reviewRows}
          </div>
        </div>
      `;

      renderMath(summaryArea);

      document.getElementById('retryCurrentSetBtn').addEventListener('click', () => loadSet(currentSetId));
      document.getElementById('switchOtherSetBtn').addEventListener('click', () => loadSet(otherSetId));
    }

    set1Btn.addEventListener('click', () => loadSet(1));
    set2Btn.addEventListener('click', () => loadSet(2));
    restartBtn.addEventListener('click', () => loadSet(currentSetId));
    submitBtn.addEventListener('click', submitAnswer);
    nextBtn.addEventListener('click', () => {
      const total = QUIZ_SETS[currentSetId].questions.length;
      if (currentIndex + 1 < total) {
        currentIndex++;
        renderCurrentQuestion();
      } else {
        showSummary();
      }
    });

    loadSet(1);
  }

  /* ------------------------------------------------------------------------
     Bootstrap Application
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initUIControls();
    initEmWaveSim();
    initSpectrumSim();
    initSignalNoiseSim();
    initQuizEngine();
    initMathOnLoad();
  });
})();
