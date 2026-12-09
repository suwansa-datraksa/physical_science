/**
 * Interactive Physics Simulations for Physical Science 2, Grade 11 (บทที่ 1 การเคลื่อนที่และแรง)
 * 1. Kinematics & Motion Curves (s-t, v-t)
 * 2. Vector Addition (Triangle & Parallelogram Methods)
 * 3. Projectile Trajectory Simulator (with comparison & presets)
 * 4. Ticker Timer Simulator (เครื่องเคาะสัญญาณเวลา กิจกรรม 1.1)
 * 5. Circular Motion Simulator (การเคลื่อนที่แบบวงกลม & ตัดเชือก)
 * 6. Simple Harmonic Motion Simulator (การเคลื่อนที่แบบสั่น & กราฟ & พลังงาน)
 */

// ==========================================
// HELPER: DRAW TEXT BADGE (ป้องกันข้อความทับเส้น)
// ==========================================
function drawTextBadge(ctx, text, x, y, options = {}) {
  const {
    textColor = '#0f172a',
    bgColor = '#ffffff',
    borderColor = '#cbd5e1',
    borderWidth = 1,
    fontSize = 12,
    fontWeight = '600',
    fontFamily = "'Prompt', -apple-system, sans-serif",
    paddingX = 7,
    paddingY = 3,
    borderRadius = 4,
    shadow = true
  } = options;

  ctx.save();
  ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
  const metrics = ctx.measureText(text);
  const textWidth = metrics.width;
  const w = textWidth + paddingX * 2;
  const h = fontSize + paddingY * 2 + 2;
  const rx = x - w / 2;
  const ry = y - h / 2;

  if (shadow) {
    ctx.shadowColor = 'rgba(15, 23, 42, 0.08)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 1;
  }

  // Background
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(rx, ry, w, h, borderRadius);
  } else {
    ctx.rect(rx, ry, w, h);
  }
  ctx.fill();

  // Border
  if (borderColor && borderWidth > 0) {
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = borderWidth;
    ctx.stroke();
  }

  // Text
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);

  ctx.restore();
}

// ==========================================
// 1. KINEMATICS SIMULATOR (การเคลื่อนที่แนวตรง)
// ==========================================
class KinematicsSim {
  constructor(canvasTrackId, canvasGraphSId, canvasGraphVId) {
    this.canvasTrack = document.getElementById(canvasTrackId);
    this.canvasS = document.getElementById(canvasGraphSId);
    this.canvasV = document.getElementById(canvasGraphVId);

    if (!this.canvasTrack || !this.canvasS || !this.canvasV) return;

    this.ctxTrack = this.canvasTrack.getContext('2d');
    this.ctxS = this.canvasS.getContext('2d');
    this.ctxV = this.canvasV.getContext('2d');

    // Parameters
    this.s0 = 0;       // initial position (m)
    this.u = 2;        // initial velocity (m/s)
    this.a = 1.0;      // acceleration (m/s^2)

    this.t = 0;        // current time (s)
    this.maxT = 10;    // duration (s)
    this.isPlaying = false;
    this.animId = null;
    this.lastTimestamp = null;
    this.trail = [];

    this.initControls();
    this.resizeCanvases();
    window.addEventListener('resize', () => {
      this.resizeCanvases();
      this.render();
    });
    this.render();
  }

  resizeCanvases() {
    [this.canvasTrack, this.canvasS, this.canvasV].forEach(canvas => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      const ctx = canvas.getContext('2d');
      ctx.resetTransform();
      ctx.scale(dpr, dpr);
    });
  }

  initControls() {
    this.s0Slider = document.getElementById('kin-s0');
    this.uSlider = document.getElementById('kin-u');
    this.aSlider = document.getElementById('kin-a');

    this.s0Val = document.getElementById('kin-s0-val');
    this.uVal = document.getElementById('kin-u-val');
    this.aVal = document.getElementById('kin-a-val');

    this.playBtn = document.getElementById('kin-play');
    this.resetBtn = document.getElementById('kin-reset');
    this.timeScrubber = document.getElementById('kin-time-scrubber');

    this.readoutT = document.getElementById('kin-readout-t');
    this.readoutS = document.getElementById('kin-readout-s');
    this.readoutV = document.getElementById('kin-readout-v');
    this.readoutA = document.getElementById('kin-readout-a');

    if (this.s0Slider) {
      this.s0Slider.addEventListener('input', (e) => {
        this.s0 = parseFloat(e.target.value);
        if (this.s0Val) this.s0Val.textContent = `${this.s0} m`;
        this.reset();
      });
    }

    if (this.uSlider) {
      this.uSlider.addEventListener('input', (e) => {
        this.u = parseFloat(e.target.value);
        if (this.uVal) this.uVal.textContent = `${this.u} m/s`;
        this.reset();
      });
    }

    if (this.aSlider) {
      this.aSlider.addEventListener('input', (e) => {
        this.a = parseFloat(e.target.value);
        if (this.aVal) this.aVal.textContent = `${this.a} m/s²`;
        this.reset();
      });
    }

    // Preset buttons
    const btnAcc = document.getElementById('kin-preset-acc');
    const btnDec = document.getElementById('kin-preset-dec');
    const btnConst = document.getElementById('kin-preset-const');

    if (btnAcc) {
      btnAcc.addEventListener('click', () => {
        this.setParams(0, 0, 2);
      });
    }
    if (btnDec) {
      btnDec.addEventListener('click', () => {
        this.setParams(-15, 8, -1.5);
      });
    }
    if (btnConst) {
      btnConst.addEventListener('click', () => {
        this.setParams(-10, 4, 0);
      });
    }

    if (this.playBtn) {
      this.playBtn.addEventListener('click', () => {
        if (this.isPlaying) {
          this.pause();
        } else {
          this.play();
        }
      });
    }

    if (this.resetBtn) {
      this.resetBtn.addEventListener('click', () => {
        this.reset();
      });
    }

    if (this.timeScrubber) {
      this.timeScrubber.addEventListener('input', (e) => {
        this.pause();
        this.t = parseFloat(e.target.value);
        this.render();
      });
    }
  }

  setParams(s0, u, a) {
    this.s0 = s0;
    this.u = u;
    this.a = a;
    if (this.s0Slider) this.s0Slider.value = s0;
    if (this.uSlider) this.uSlider.value = u;
    if (this.aSlider) this.aSlider.value = a;
    if (this.s0Val) this.s0Val.textContent = `${s0} m`;
    if (this.uVal) this.uVal.textContent = `${u} m/s`;
    if (this.aVal) this.aVal.textContent = `${a} m/s²`;
    this.reset();
  }

  play() {
    if (this.t >= this.maxT) this.t = 0;
    this.isPlaying = true;
    this.lastTimestamp = performance.now();
    if (this.playBtn) this.playBtn.innerHTML = '⏸ หยุดชั่วคราว';
    this.loop();
  }

  pause() {
    this.isPlaying = false;
    if (this.playBtn) this.playBtn.innerHTML = '▶ เล่นต่อ';
    if (this.animId) cancelAnimationFrame(this.animId);
  }

  reset() {
    this.pause();
    this.t = 0;
    this.trail = [];
    if (this.playBtn) this.playBtn.innerHTML = '▶ เริ่มการเคลื่อนที่';
    if (this.timeScrubber) this.timeScrubber.value = 0;
    this.render();
  }

  loop() {
    if (!this.isPlaying) return;
    const now = performance.now();
    const dt = (now - this.lastTimestamp) / 1000;
    this.lastTimestamp = now;

    this.t += dt;
    if (this.t >= this.maxT) {
      this.t = this.maxT;
      this.pause();
    }
    if (this.timeScrubber) this.timeScrubber.value = this.t;
    this.render();

    if (this.isPlaying) {
      this.animId = requestAnimationFrame(() => this.loop());
    }
  }

  calcStateAt(time) {
    const s = this.s0 + this.u * time + 0.5 * this.a * time * time;
    const v = this.u + this.a * time;
    return { s, v, a: this.a };
  }

  render() {
    const current = this.calcStateAt(this.t);

    if (this.readoutT) this.readoutT.textContent = `${this.t.toFixed(2)} s`;
    if (this.readoutS) this.readoutS.textContent = `${current.s.toFixed(2)} m`;
    if (this.readoutV) this.readoutV.textContent = `${current.v.toFixed(2)} m/s`;
    if (this.readoutA) this.readoutA.textContent = `${this.a.toFixed(2)} m/s²`;

    this.renderTrack(current);
    this.renderGraphS(current);
    this.renderGraphV(current);
  }

  renderTrack(current) {
    const canvas = this.canvasTrack;
    const ctx = this.ctxTrack;
    const w = canvas.getBoundingClientRect().width;
    const h = canvas.getBoundingClientRect().height;

    ctx.clearRect(0, 0, w, h);

    const roadY = h * 0.65;
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, roadY - 22, w, 44);

    // Track lane stripes
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(0, roadY);
    ctx.lineTo(w, roadY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Solid base rails
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, roadY + 20);
    ctx.lineTo(w, roadY + 20);
    ctx.stroke();

    const minM = -25;
    const maxM = 55;
    const meterToPx = (m) => ((m - minM) / (maxM - minM)) * (w - 70) + 35;

    // Ticks every 10 meters
    ctx.fillStyle = '#64748b';
    ctx.font = '11px Prompt, sans-serif';
    ctx.textAlign = 'center';
    for (let m = -20; m <= 50; m += 10) {
      const px = meterToPx(m);
      ctx.beginPath();
      ctx.moveTo(px, roadY + 16);
      ctx.lineTo(px, roadY + 24);
      ctx.stroke();
      ctx.fillText(`${m}m`, px, roadY + 36);
    }

    // Origin Reference Point marker (x = 0)
    const originPx = meterToPx(0);
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(originPx, roadY, 5, 0, Math.PI * 2);
    ctx.fill();
    drawTextBadge(ctx, 'จุดอ้างอิง (0 m)', originPx, roadY - 26, {
      textColor: '#0284c7',
      borderColor: '#93c5fd',
      bgColor: '#eff6ff',
      fontSize: 11
    });

    // Initial position marker (s0)
    if (Math.abs(this.s0) > 0.5) {
      const s0Px = meterToPx(this.s0);
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.arc(s0Px, roadY + 20, 4, 0, Math.PI * 2);
      ctx.fill();
      drawTextBadge(ctx, `s₀ = ${this.s0}m`, s0Px, roadY + 50, {
        textColor: '#d97706',
        borderColor: '#fde68a',
        bgColor: '#fffbeb',
        fontSize: 11
      });
    }

    // Car position
    const carPx = meterToPx(current.s);
    const carW = 46;
    const carH = 24;
    const carX = carPx - carW / 2;
    const carY = roadY - carH - 4;

    // Tire tread / wheels
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(carX + 10, carY + carH, 5.5, 0, Math.PI * 2);
    ctx.arc(carX + carW - 10, carY + carH, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Wheel hubs
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(carX + 10, carY + carH, 2.5, 0, Math.PI * 2);
    ctx.arc(carX + carW - 10, carY + carH, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Car Body
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(carX, carY + 7, carW, carH - 7, [5, 5, 2, 2]);
    } else {
      ctx.rect(carX, carY + 7, carW, carH - 7);
    }
    ctx.fill();

    // Car Cabin / Roof
    ctx.fillStyle = '#93c5fd';
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(carX + 9, carY, carW - 18, 9, [4, 4, 0, 0]);
    } else {
      ctx.rect(carX + 9, carY, carW - 18, 9);
    }
    ctx.fill();

    // Headlight
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(carX + carW - 2, carY + 11, 2, 5);

    // Velocity vector arrow on car
    const vLen = current.v * 3.5;
    if (Math.abs(vLen) > 3) {
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(carPx, carY - 6);
      ctx.lineTo(carPx + vLen, carY - 6);
      ctx.stroke();

      const sign = Math.sign(vLen);
      ctx.fillStyle = '#059669';
      ctx.beginPath();
      ctx.moveTo(carPx + vLen, carY - 6);
      ctx.lineTo(carPx + vLen - sign * 5, carY - 10);
      ctx.lineTo(carPx + vLen - sign * 5, carY - 2);
      ctx.fill();

      drawTextBadge(ctx, `v = ${current.v.toFixed(1)} m/s`, carPx + vLen / 2, carY - 20, {
        textColor: '#059669',
        borderColor: '#86efac',
        bgColor: '#f0fdf4',
        fontSize: 11
      });
    }

    // Acceleration indicator if a != 0
    if (Math.abs(this.a) > 0.05) {
      const aSign = Math.sign(this.a);
      const aLen = aSign * 24;
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(carPx, carY + 12);
      ctx.lineTo(carPx + aLen, carY + 12);
      ctx.stroke();
    }
  }

  renderGraphS(current) {
    const canvas = this.canvasS;
    const ctx = this.ctxS;
    const w = canvas.getBoundingClientRect().width;
    const h = canvas.getBoundingClientRect().height;

    ctx.clearRect(0, 0, w, h);

    const padL = 40, padR = 20, padT = 20, padB = 30;
    const gw = w - padL - padR;
    const gh = h - padT - padB;

    let minS = 0, maxS = 10;
    for (let time = 0; time <= this.maxT; time += 0.5) {
      const { s } = this.calcStateAt(time);
      if (s < minS) minS = s;
      if (s > maxS) maxS = s;
    }
    minS = Math.floor(minS / 10) * 10 - 5;
    maxS = Math.ceil(maxS / 10) * 10 + 5;
    if (maxS - minS < 20) maxS = minS + 20;

    const tToPx = (t) => padL + (t / this.maxT) * gw;
    const sToPx = (s) => padT + gh - ((s - minS) / (maxS - minS)) * gh;

    // Axes
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + gh);
    ctx.lineTo(padL + gw, padT + gh);
    ctx.stroke();

    if (minS < 0 && maxS > 0) {
      const y0 = sToPx(0);
      ctx.strokeStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(padL, y0);
      ctx.lineTo(padL + gw, y0);
      ctx.stroke();
    }

    // Full theoretical curve
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    for (let time = 0; time <= this.maxT; time += 0.1) {
      const { s } = this.calcStateAt(time);
      const px = tToPx(time);
      const py = sToPx(s);
      if (time === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Active traveled curve
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let time = 0; time <= this.t; time += 0.05) {
      const { s } = this.calcStateAt(time);
      const px = tToPx(time);
      const py = sToPx(s);
      if (time === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    const curPx = tToPx(this.t);
    const curPy = sToPx(current.s);
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(curPx, curPy, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#475569';
    ctx.font = '10px Prompt, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${maxS}m`, padL - 5, padT + 10);
    ctx.fillText(`${minS}m`, padL - 5, padT + gh);
    ctx.textAlign = 'center';
    ctx.fillText('0s', padL, padT + gh + 15);
    ctx.fillText(`${this.maxT}s`, padL + gw, padT + gh + 15);
    ctx.fillText('กราฟ ตำแหน่ง-เวลา (s - t)', padL + gw / 2, padT - 5);
  }

  renderGraphV(current) {
    const canvas = this.canvasV;
    const ctx = this.ctxV;
    const w = canvas.getBoundingClientRect().width;
    const h = canvas.getBoundingClientRect().height;

    ctx.clearRect(0, 0, w, h);

    const padL = 40, padR = 20, padT = 20, padB = 30;
    const gw = w - padL - padR;
    const gh = h - padT - padB;

    let minV = 0, maxV = 10;
    for (let time = 0; time <= this.maxT; time += 1) {
      const { v } = this.calcStateAt(time);
      if (v < minV) minV = v;
      if (v > maxV) maxV = v;
    }
    minV = Math.floor(minV / 5) * 5 - 2;
    maxV = Math.ceil(maxV / 5) * 5 + 2;
    if (maxV - minV < 10) maxV = minV + 10;

    const tToPx = (t) => padL + (t / this.maxT) * gw;
    const vToPx = (v) => padT + gh - ((v - minV) / (maxV - minV)) * gh;

    // Axes
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + gh);
    ctx.lineTo(padL + gw, padT + gh);
    ctx.stroke();

    if (minV < 0 && maxV > 0) {
      const y0 = vToPx(0);
      ctx.strokeStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(padL, y0);
      ctx.lineTo(padL + gw, y0);
      ctx.stroke();
    }

    // Full line dashed
    ctx.strokeStyle = '#86efac';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(tToPx(0), vToPx(this.calcStateAt(0).v));
    ctx.lineTo(tToPx(this.maxT), vToPx(this.calcStateAt(this.maxT).v));
    ctx.stroke();
    ctx.setLineDash([]);

    // Active line
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(tToPx(0), vToPx(this.calcStateAt(0).v));
    ctx.lineTo(tToPx(this.t), vToPx(current.v));
    ctx.stroke();

    const curPx = tToPx(this.t);
    const curPy = vToPx(current.v);
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(curPx, curPy, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#475569';
    ctx.font = '10px Prompt, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${maxV}`, padL - 5, padT + 10);
    ctx.fillText(`${minV}`, padL - 5, padT + gh);
    ctx.textAlign = 'center';
    ctx.fillText('0s', padL, padT + gh + 15);
    ctx.fillText(`${this.maxT}s`, padL + gw, padT + gh + 15);
    ctx.fillText('กราฟ ความเร็ว-เวลา (v - t)', padL + gw / 2, padT - 5);
  }
}

// ==========================================
// 2. VECTOR ADDITION SIMULATOR (การรวมแรงลัพธ์)
// ==========================================
class VectorAdditionSim {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');

    this.f1 = 8;        // Magnitude of F1 (N)
    this.f2 = 6;        // Magnitude of F2 (N)
    this.thetaDeg = 60; // Angle between F1 and F2 (degrees)
    this.method = 'triangle'; // 'triangle' or 'parallelogram'

    this.initControls();
    this.resizeCanvas();
    window.addEventListener('resize', () => {
      this.resizeCanvas();
      this.render();
    });
    this.render();
  }

  resizeCanvas() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.ctx.resetTransform();
    this.ctx.scale(dpr, dpr);
  }

  initControls() {
    this.f1Slider = document.getElementById('vec-f1');
    this.f2Slider = document.getElementById('vec-f2');
    this.thetaSlider = document.getElementById('vec-theta');

    this.f1Val = document.getElementById('vec-f1-val');
    this.f2Val = document.getElementById('vec-f2-val');
    this.thetaVal = document.getElementById('vec-theta-val');

    this.btnTriangle = document.getElementById('vec-btn-triangle');
    this.btnParallelogram = document.getElementById('vec-btn-parallelogram');

    this.readoutResult = document.getElementById('vec-readout-result');
    this.readoutFormula = document.getElementById('vec-readout-formula');

    if (this.f1Slider) {
      this.f1Slider.addEventListener('input', (e) => {
        this.f1 = parseFloat(e.target.value);
        if (this.f1Val) this.f1Val.textContent = `${this.f1} N`;
        this.render();
      });
    }

    if (this.f2Slider) {
      this.f2Slider.addEventListener('input', (e) => {
        this.f2 = parseFloat(e.target.value);
        if (this.f2Val) this.f2Val.textContent = `${this.f2} N`;
        this.render();
      });
    }

    if (this.thetaSlider) {
      this.thetaSlider.addEventListener('input', (e) => {
        this.thetaDeg = parseFloat(e.target.value);
        if (this.thetaVal) this.thetaVal.textContent = `${this.thetaDeg}°`;
        this.render();
      });
    }

    // Angle Preset Buttons
    document.querySelectorAll('.vec-preset-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const deg = parseFloat(btn.dataset.angle);
        this.thetaDeg = deg;
        if (this.thetaSlider) this.thetaSlider.value = deg;
        if (this.thetaVal) this.thetaVal.textContent = `${deg}°`;
        this.render();
      });
    });

    if (this.btnTriangle) {
      this.btnTriangle.addEventListener('click', () => {
        this.method = 'triangle';
        this.btnTriangle.classList.add('active');
        if (this.btnParallelogram) this.btnParallelogram.classList.remove('active');
        this.render();
      });
    }

    if (this.btnParallelogram) {
      this.btnParallelogram.addEventListener('click', () => {
        this.method = 'parallelogram';
        this.btnParallelogram.classList.add('active');
        if (this.btnTriangle) this.btnTriangle.classList.remove('active');
        this.render();
      });
    }
  }

  drawArrow(fromX, fromY, toX, toY, color, width = 3) {
    const ctx = this.ctx;
    const headLen = 14;
    const angle = Math.atan2(toY - fromY, toX - fromX);

    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(toX, toY);
    ctx.lineTo(toX - headLen * Math.cos(angle - Math.PI / 6), toY - headLen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(toX - headLen * Math.cos(angle + Math.PI / 6), toY - headLen * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
  }

  render() {
    const canvas = this.canvas;
    const ctx = this.ctx;
    const w = canvas.getBoundingClientRect().width;
    const h = canvas.getBoundingClientRect().height;

    ctx.clearRect(0, 0, w, h);

    const thetaRad = (this.thetaDeg * Math.PI) / 180;
    const cosTheta = Math.cos(thetaRad);
    const rMag = Math.sqrt(this.f1 * this.f1 + this.f2 * this.f2 + 2 * this.f1 * this.f2 * cosTheta);

    const sinAlpha = (this.f2 * Math.sin(thetaRad)) / (rMag || 1);
    const alphaRad = Math.asin(Math.max(-1, Math.min(1, sinAlpha)));
    const alphaDeg = (alphaRad * 180) / Math.PI;

    if (this.readoutResult) {
      this.readoutResult.textContent = `|F_ลัพธ์| = ${rMag.toFixed(2)} N (ทำมุม ${alphaDeg.toFixed(1)}° กับ F₁)`;
    }

    if (this.readoutFormula) {
      this.readoutFormula.innerHTML = `
        <div style="font-size: 0.95rem; color: #1e293b; line-height: 1.8;">
          <div><b>สูตรคำนวณแรงลัพธ์:</b> $$R = \\sqrt{F_1^2 + F_2^2 + 2F_1F_2\\cos\\theta}$$</div>
          <div style="margin-top: 4px;"><b>แทนค่า:</b> $$R = \\sqrt{${this.f1}^2 + ${this.f2}^2 + 2(${this.f1})(${this.f2})\\cos(${this.thetaDeg}^\\circ)} = \\mathbf{${rMag.toFixed(2)}\\text{ N}}$$</div>
        </div>
      `;
      if (window.renderMathInElement) {
        window.renderMathInElement(this.readoutFormula, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false }
          ],
          throwOnError: false
        });
      }
    }

    const f2VxUnit = this.f2 * Math.cos(thetaRad);
    const f2VyUnit = this.f2 * Math.sin(thetaRad);

    let minX = 0, maxX = this.f1;
    if (this.method === 'triangle') {
      minX = Math.min(0, this.f1 + f2VxUnit);
      maxX = Math.max(this.f1, this.f1 + f2VxUnit);
    } else {
      minX = Math.min(0, f2VxUnit, this.f1 + f2VxUnit);
      maxX = Math.max(this.f1, this.f1 + f2VxUnit);
    }
    const maxY = Math.max(f2VyUnit, 1);

    const spanX = Math.max(maxX - minX, 4);
    const spanY = Math.max(maxY, 4);

    const padLeft = 85;
    const padRight = 85;
    const padTop = 50;
    const padBottom = 60;

    const availW = w - padLeft - padRight;
    const availH = h - padTop - padBottom;

    const scale = Math.min(availW / spanX, availH / spanY);

    const ox = padLeft - minX * scale;
    const oy = h - padBottom;

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(ox, oy, 5, 0, Math.PI * 2);
    ctx.fill();

    drawTextBadge(ctx, 'จุดเริ่มต้น (O)', ox - 50, oy, {
      textColor: '#475569',
      borderColor: '#cbd5e1',
      bgColor: '#ffffff',
      fontSize: 11
    });

    const f1X = ox + this.f1 * scale;
    const f1Y = oy;

    const f2Vx = f2VxUnit * scale;
    const f2Vy = -f2VyUnit * scale;

    if (this.method === 'triangle') {
      const rEndX = f1X + f2Vx;
      const rEndY = f1Y + f2Vy;

      this.drawArrow(ox, oy, f1X, f1Y, '#2563eb', 3.5);
      this.drawArrow(f1X, f1Y, rEndX, rEndY, '#059669', 3.5);
      this.drawArrow(ox, oy, rEndX, rEndY, '#dc2626', 4);

      drawTextBadge(ctx, `F₁ = ${this.f1} N`, (ox + f1X) / 2, oy + 24, {
        textColor: '#2563eb',
        borderColor: '#93c5fd',
        bgColor: '#eff6ff'
      });

      const f2MidX = (f1X + rEndX) / 2;
      const f2MidY = (f1Y + rEndY) / 2;
      const f2Dx = rEndX - f1X;
      const f2Dy = rEndY - f1Y;
      const f2Len = Math.hypot(f2Dx, f2Dy) || 1;
      const f2NormX = -f2Dy / f2Len;
      const f2NormY = f2Dx / f2Len;

      drawTextBadge(ctx, `F₂ = ${this.f2} N`, f2MidX + f2NormX * 26, f2MidY + f2NormY * 26, {
        textColor: '#059669',
        borderColor: '#86efac',
        bgColor: '#f0fdf4'
      });

      const rMidX = (ox + rEndX) / 2;
      const rMidY = (oy + rEndY) / 2;
      const rDx = rEndX - ox;
      const rDy = rEndY - oy;
      const rLen = Math.hypot(rDx, rDy) || 1;
      const rNormX = rDy / rLen;
      const rNormY = -rDx / rLen;

      drawTextBadge(ctx, `R = ${rMag.toFixed(2)} N`, rMidX + rNormX * 24, rMidY + rNormY * 24, {
        textColor: '#dc2626',
        borderColor: '#fca5a5',
        bgColor: '#fff1f2'
      });

      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(f1X, f1Y);
      ctx.lineTo(f1X + 45, f1Y);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const arcR = 30;
      ctx.arc(f1X, f1Y, arcR, 0, -thetaRad, true);
      ctx.stroke();

      const halfTheta = thetaRad / 2;
      const arcBadgeX = f1X + (arcR + 18) * Math.cos(-halfTheta);
      const arcBadgeY = f1Y + (arcR + 18) * Math.sin(-halfTheta);
      drawTextBadge(ctx, `${this.thetaDeg}°`, arcBadgeX, arcBadgeY, {
        textColor: '#334155',
        borderColor: '#cbd5e1',
        bgColor: '#ffffff',
        fontSize: 11,
        paddingX: 5,
        paddingY: 2
      });

    } else {
      const f2X = ox + f2Vx;
      const f2Y = oy + f2Vy;
      const rEndX = ox + f2Vx + this.f1 * scale;
      const rEndY = oy + f2Vy;

      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(f1X, f1Y);
      ctx.lineTo(rEndX, rEndY);
      ctx.lineTo(f2X, f2Y);
      ctx.stroke();
      ctx.setLineDash([]);

      this.drawArrow(ox, oy, f1X, f1Y, '#2563eb', 3.5);
      this.drawArrow(ox, oy, f2X, f2Y, '#059669', 3.5);
      this.drawArrow(ox, oy, rEndX, rEndY, '#dc2626', 4);

      drawTextBadge(ctx, `F₁ = ${this.f1} N`, (ox + f1X) / 2, oy + 24, {
        textColor: '#2563eb',
        borderColor: '#93c5fd',
        bgColor: '#eff6ff'
      });

      const f2MidX = (ox + f2X) / 2;
      const f2MidY = (oy + f2Y) / 2;
      const f2Dx = f2X - ox;
      const f2Dy = f2Y - oy;
      const f2Len = Math.hypot(f2Dx, f2Dy) || 1;
      const f2NormX = f2Dy / f2Len;
      const f2NormY = -f2Dx / f2Len;

      drawTextBadge(ctx, `F₂ = ${this.f2} N`, f2MidX + f2NormX * 26, f2MidY + f2NormY * 26, {
        textColor: '#059669',
        borderColor: '#86efac',
        bgColor: '#f0fdf4'
      });

      const rMidX = (ox + rEndX) / 2;
      const rMidY = (oy + rEndY) / 2;
      const rDx = rEndX - ox;
      const rDy = rEndY - oy;
      const rLen = Math.hypot(rDx, rDy) || 1;
      const rNormX = -rDy / rLen;
      const rNormY = rDx / rLen;

      drawTextBadge(ctx, `R = ${rMag.toFixed(2)} N`, rMidX + rNormX * 24, rMidY + rNormY * 24, {
        textColor: '#dc2626',
        borderColor: '#fca5a5',
        bgColor: '#fff1f2'
      });

      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const arcR = 34;
      ctx.arc(ox, oy, arcR, 0, -thetaRad, true);
      ctx.stroke();

      const halfTheta = thetaRad / 2;
      const arcBadgeX = ox + (arcR + 18) * Math.cos(-halfTheta);
      const arcBadgeY = oy + (arcR + 18) * Math.sin(-halfTheta);
      drawTextBadge(ctx, `θ = ${this.thetaDeg}°`, arcBadgeX, arcBadgeY, {
        textColor: '#334155',
        borderColor: '#cbd5e1',
        bgColor: '#ffffff',
        fontSize: 11,
        paddingX: 5,
        paddingY: 2
      });
    }
  }
}

// ==========================================
// 3. PROJECTILE SIMULATOR (การเคลื่อนที่แบบโพรเจกไทล์)
// ==========================================
class ProjectileSim {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');

    this.v0 = 20;        // Initial speed (m/s)
    this.angleDeg = 45;  // Launch angle (degrees)
    this.h0 = 0;         // Launch height (m)
    this.g = 9.8;        // Gravity (m/s^2)

    this.t = 0;
    this.isPlaying = false;
    this.animId = null;
    this.lastTimestamp = null;
    this.trail = [];
    this.showVectors = true;
    this.showComparison = false;

    this.initControls();
    this.resizeCanvas();
    window.addEventListener('resize', () => {
      this.resizeCanvas();
      this.render();
    });
    this.render();
  }

  resizeCanvas() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.ctx.resetTransform();
    this.ctx.scale(dpr, dpr);
  }

  initControls() {
    this.v0Slider = document.getElementById('proj-v0');
    this.angleSlider = document.getElementById('proj-angle');
    this.h0Slider = document.getElementById('proj-h0');
    this.gSelect = document.getElementById('proj-g');

    this.v0Val = document.getElementById('proj-v0-val');
    this.angleVal = document.getElementById('proj-angle-val');
    this.h0Val = document.getElementById('proj-h0-val');

    this.btnLaunch = document.getElementById('proj-launch');
    this.btnReset = document.getElementById('proj-reset');
    this.toggleVectors = document.getElementById('proj-toggle-vectors');
    this.toggleComparison = document.getElementById('proj-toggle-compare');

    this.statTime = document.getElementById('proj-stat-t');
    this.statHmax = document.getElementById('proj-stat-hmax');
    this.statRange = document.getElementById('proj-stat-range');
    this.statVx = document.getElementById('proj-stat-vx');
    this.statVy = document.getElementById('proj-stat-vy');

    if (this.v0Slider) {
      this.v0Slider.addEventListener('input', (e) => {
        this.v0 = parseFloat(e.target.value);
        if (this.v0Val) this.v0Val.textContent = `${this.v0} m/s`;
        this.reset();
      });
    }

    if (this.angleSlider) {
      this.angleSlider.addEventListener('input', (e) => {
        this.angleDeg = parseFloat(e.target.value);
        if (this.angleVal) this.angleVal.textContent = `${this.angleDeg}°`;
        this.reset();
      });
    }

    if (this.h0Slider) {
      this.h0Slider.addEventListener('input', (e) => {
        this.h0 = parseFloat(e.target.value);
        if (this.h0Val) this.h0Val.textContent = `${this.h0} m`;
        this.reset();
      });
    }

    if (this.gSelect) {
      this.gSelect.addEventListener('change', (e) => {
        this.g = parseFloat(e.target.value);
        this.reset();
      });
    }

    if (this.toggleVectors) {
      this.toggleVectors.addEventListener('change', (e) => {
        this.showVectors = e.target.checked;
        this.render();
      });
    }

    if (this.toggleComparison) {
      this.toggleComparison.addEventListener('change', (e) => {
        this.showComparison = e.target.checked;
        this.render();
      });
    }

    // Angle Presets
    document.querySelectorAll('.proj-angle-preset').forEach(btn => {
      btn.addEventListener('click', () => {
        const angle = parseFloat(btn.dataset.angle);
        this.angleDeg = angle;
        if (this.angleSlider) this.angleSlider.value = angle;
        if (this.angleVal) this.angleVal.textContent = `${angle}°`;
        this.reset();
      });
    });

    if (this.btnLaunch) {
      this.btnLaunch.addEventListener('click', () => {
        if (this.isPlaying) {
          this.pause();
        } else {
          this.play();
        }
      });
    }

    if (this.btnReset) {
      this.btnReset.addEventListener('click', () => {
        this.reset();
      });
    }
  }

  getSimMetrics(angleDeg = this.angleDeg) {
    const rad = (angleDeg * Math.PI) / 180;
    const vx = this.v0 * Math.cos(rad);
    const vy0 = this.v0 * Math.sin(rad);

    const tPeak = vy0 / this.g;
    const hMax = this.h0 + (vy0 * vy0) / (2 * this.g);

    const disc = vy0 * vy0 + 2 * this.g * this.h0;
    const tTotal = (vy0 + Math.sqrt(Math.max(0, disc))) / this.g;
    const range = vx * tTotal;

    return { rad, vx, vy0, tPeak, hMax, tTotal, range };
  }

  play() {
    const { tTotal } = this.getSimMetrics();
    if (this.t >= tTotal) {
      this.t = 0;
      this.trail = [];
    }
    this.isPlaying = true;
    this.lastTimestamp = performance.now();
    if (this.btnLaunch) this.btnLaunch.innerHTML = '⏸ หยุดชั่วคราว';
    this.loop();
  }

  pause() {
    this.isPlaying = false;
    if (this.btnLaunch) this.btnLaunch.innerHTML = '🚀 ยิงต่อ';
    if (this.animId) cancelAnimationFrame(this.animId);
  }

  reset() {
    this.pause();
    this.t = 0;
    this.trail = [];
    if (this.btnLaunch) this.btnLaunch.innerHTML = '🚀 ปล่อย / ยิงวัตถุ';
    this.render();
  }

  loop() {
    if (!this.isPlaying) return;
    const now = performance.now();
    const dt = (now - this.lastTimestamp) / 1000;
    this.lastTimestamp = now;

    this.t += dt;
    const { tTotal } = this.getSimMetrics();

    if (this.t >= tTotal) {
      this.t = tTotal;
      this.pause();
    }

    this.render();

    if (this.isPlaying) {
      this.animId = requestAnimationFrame(() => this.loop());
    }
  }

  render() {
    const canvas = this.canvas;
    const ctx = this.ctx;
    const w = canvas.getBoundingClientRect().width;
    const h = canvas.getBoundingClientRect().height;

    ctx.clearRect(0, 0, w, h);

    const metrics = this.getSimMetrics();

    const xCur = metrics.vx * this.t;
    const yCur = Math.max(0, this.h0 + metrics.vy0 * this.t - 0.5 * this.g * this.t * this.t);
    const vyCur = metrics.vy0 - this.g * this.t;

    if (this.isPlaying || this.trail.length === 0) {
      this.trail.push({ x: xCur, y: yCur });
    }

    if (this.statTime) this.statTime.textContent = `${this.t.toFixed(2)} s (รวม ${metrics.tTotal.toFixed(2)} s)`;
    if (this.statHmax) this.statHmax.textContent = `${metrics.hMax.toFixed(2)} m`;
    if (this.statRange) this.statRange.textContent = `${metrics.range.toFixed(2)} m`;
    if (this.statVx) this.statVx.textContent = `${metrics.vx.toFixed(2)} m/s (คงตัว)`;
    if (this.statVy) this.statVy.textContent = `${vyCur.toFixed(2)} m/s`;

    const groundY = h * 0.82;
    const originX = w * 0.08;

    // Calculate maximum bounds across angles if comparing
    const maxRangeAll = Math.max((this.v0 * this.v0) / this.g, metrics.range, 40);
    const maxHAll = Math.max((this.v0 * this.v0) / (2 * this.g) + this.h0, metrics.hMax, 20);

    const maxX = maxRangeAll * 1.15;
    const maxY = maxHAll * 1.35;

    const toPxX = (x) => originX + (x / maxX) * (w * 0.86);
    const toPxY = (y) => groundY - (y / maxY) * (groundY - 30);

    // Ground
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, groundY, w, h - groundY);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(w, groundY);
    ctx.stroke();

    ctx.fillStyle = '#10b981';
    ctx.fillRect(0, groundY, w, 4);

    // Distance ticks along ground
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px Prompt, sans-serif';
    ctx.textAlign = 'center';
    const tickInterval = maxX > 60 ? 20 : 10;
    for (let d = 0; d <= maxX; d += tickInterval) {
      const px = toPxX(d);
      ctx.beginPath();
      ctx.moveTo(px, groundY);
      ctx.lineTo(px, groundY + 6);
      ctx.stroke();
      ctx.fillText(`${d}m`, px, groundY + 18);
    }

    // Launch Platform if h0 > 0
    if (this.h0 > 0) {
      const platTopY = toPxY(this.h0);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(originX - 16, platTopY, 20, groundY - platTopY);
      ctx.strokeStyle = '#475569';
      ctx.strokeRect(originX - 16, platTopY, 20, groundY - platTopY);
    }

    // Comparison Mode: Overlay 30°, 45°, 60° paths
    if (this.showComparison) {
      const anglesToCompare = [30, 45, 60];
      const colors = ['#94a3b8', '#3b82f6', '#f59e0b'];
      anglesToCompare.forEach((ang, idx) => {
        const mComp = this.getSimMetrics(ang);
        ctx.strokeStyle = colors[idx];
        ctx.lineWidth = ang === 45 ? 2 : 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        const steps = 50;
        for (let i = 0; i <= steps; i++) {
          const st = (i / steps) * mComp.tTotal;
          const sx = mComp.vx * st;
          const sy = Math.max(0, this.h0 + mComp.vy0 * st - 0.5 * this.g * st * st);
          const px = toPxX(sx);
          const py = toPxY(sy);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        drawTextBadge(ctx, `${ang}° (R=${mComp.range.toFixed(1)}m)`, toPxX(mComp.range), groundY - 6 - idx * 20, {
          textColor: colors[idx],
          borderColor: colors[idx],
          fontSize: 10
        });
      });
    }

    // Theoretical trajectory of current angle
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const stepT = (i / steps) * metrics.tTotal;
      const sx = metrics.vx * stepT;
      const sy = Math.max(0, this.h0 + metrics.vy0 * stepT - 0.5 * this.g * stepT * stepT);
      const px = toPxX(sx);
      const py = toPxY(sy);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Animated Trail
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 3;
    ctx.beginPath();
    this.trail.forEach((pt, idx) => {
      const px = toPxX(pt.x);
      const py = toPxY(pt.y);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Apex Marker with badge
    const apexPxX = toPxX(metrics.vx * metrics.tPeak);
    const apexPxY = toPxY(metrics.hMax);
    ctx.fillStyle = '#7c3aed';
    ctx.beginPath();
    ctx.arc(apexPxX, apexPxY, 4.5, 0, Math.PI * 2);
    ctx.fill();

    drawTextBadge(ctx, `จุดสูงสุด H = ${metrics.hMax.toFixed(1)} m`, apexPxX, apexPxY - 18, {
      textColor: '#7c3aed',
      borderColor: '#c084fc',
      bgColor: '#f3e8ff',
      fontSize: 11
    });

    // Landing marker with badge
    const landingPxX = toPxX(metrics.range);
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(landingPxX, groundY, 4.5, 0, Math.PI * 2);
    ctx.fill();

    drawTextBadge(ctx, `ระยะตก R = ${metrics.range.toFixed(1)} m`, landingPxX, groundY + 32, {
      textColor: '#dc2626',
      borderColor: '#fca5a5',
      bgColor: '#fff1f2',
      fontSize: 11
    });

    // Ball
    const ballPxX = toPxX(xCur);
    const ballPxY = toPxY(yCur);

    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ballPxX, ballPxY, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Velocity Vectors
    if (this.showVectors) {
      const vecScale = 2.0;

      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ballPxX, ballPxY);
      ctx.lineTo(ballPxX + metrics.vx * vecScale, ballPxY);
      ctx.stroke();

      ctx.strokeStyle = '#16a34a';
      ctx.beginPath();
      ctx.moveTo(ballPxX, ballPxY);
      ctx.lineTo(ballPxX, ballPxY - vyCur * vecScale);
      ctx.stroke();

      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(ballPxX, ballPxY);
      ctx.lineTo(ballPxX + metrics.vx * vecScale, ballPxY - vyCur * vecScale);
      ctx.stroke();
    }
  }
}

// ==========================================
// 4. TICKER TIMER SIMULATOR (เครื่องเคาะสัญญาณเวลา กิจกรรม 1.1)
// ==========================================
class TickerTimerSim {
  constructor(canvasId = 'tickerCanvas') {
    this.canvas = document.getElementById(canvasId) || document.getElementById('canvas-ticker-tape');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');

    this.presets = {
      sandbag1: { name: 'ถุงทราย 1 ถุง (m)', u: 0, a: 980, dot: 4, massKg: 0.5, isSandbag: true },
      sandbag2: { name: 'ถุงทราย 2 ถุง (2m)', u: 0, a: 980, dot: 4, massKg: 1.0, isSandbag: true },
      sandbag3: { name: 'ถุงทราย 3 ถุง (3m)', u: 0, a: 980, dot: 4, massKg: 1.5, isSandbag: true },
      const: { name: 'ความเร็วคงตัว (a=0)', u: 60, a: 0, dot: 5, isSandbag: false },
      accel: { name: 'รถเร่ง (+a)', u: 20, a: 200, dot: 5, isSandbag: false },
      decel: { name: 'รถเบรก (−a)', u: 100, a: -300, dot: 6, isSandbag: false }
    };

    this.currentPresetKey = 'sandbag1';
    this.u = 0; // cm/s
    this.a = 980; // cm/s^2 (g = 9.8 m/s^2)
    this.selectedDot = 4;

    this.playing = false;
    this.progress = 1.0;
    this.lastTs = null;
    this.dotPixels = [];

    this.initDOM();
    this.initHiDPICanvas();
    this.bindEvents();
    this.applyPreset('sandbag1');
  }

  initDOM() {
    this.uSlider = document.getElementById('tickerU');
    this.aSlider = document.getElementById('tickerA');
    this.dotSlider = document.getElementById('tickerDot');

    this.uReadout = document.getElementById('tickerUReadout');
    this.aReadout = document.getElementById('tickerAReadout');
    this.dotReadout = document.getElementById('tickerDotReadout');
    this.accSliderVal = document.getElementById('tickerAccSliderVal');

    this.output = document.getElementById('tickerOutput');
    this.avgVal = document.getElementById('tickerAvgVal');
    this.dxAcVal = document.getElementById('tickerDxAcVal');
    this.vbVal = document.getElementById('tickerVbVal');
    this.insight = document.getElementById('tickerInsight');
    this.intervalsTable = document.getElementById('tickerIntervalsTable') || document.getElementById('ticker-intervals-table');

    this.playBtn = document.getElementById('tickerPlayBtn') || document.getElementById('ticker-btn-drop');
    this.resetBtn = document.getElementById('tickerResetBtn') || document.getElementById('ticker-btn-reset');
    this.presetBtns = document.querySelectorAll('.ticker-preset-btn, [data-ticker-preset]');
  }

  initHiDPICanvas() {
    this.resizeCanvas();
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => {
        this.resizeCanvas();
        this.render();
      }).observe(this.canvas);
    } else {
      window.addEventListener('resize', () => {
        this.resizeCanvas();
        this.render();
      });
    }
  }

  resizeCanvas() {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 5 || rect.height < 5) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  generateDots() {
    const u = this.u; // cm/s
    const a = this.a; // cm/s^2
    const dots = [{ idx: 0, t: 0, x: 0, v: u }];
    for (let i = 1; i <= 18; i++) {
      const t = i * 0.02;
      const v = u + a * t;
      const x = Math.max(0, u * t + 0.5 * a * t * t);
      if (v < 0.2 && a < 0) break;
      if (i >= 3 && x > 35) break;
      dots.push({ idx: i, t, x, v });
      if (dots.length >= 16) break;
    }
    return { u, a, dots };
  }

  bindEvents() {
    if (this.dotSlider) {
      this.dotSlider.addEventListener('input', (e) => {
        this.selectedDot = parseInt(e.target.value, 10);
        this.render();
      });
    }

    if (this.uSlider) {
      this.uSlider.addEventListener('input', (e) => {
        this.u = parseFloat(e.target.value);
        if (this.uReadout) this.uReadout.textContent = `${this.u.toFixed(1)} cm/s`;
        this.presetBtns.forEach(b => b.classList.remove('active'));
        this.playing = false;
        this.progress = 1.0;
        if (this.playBtn) this.playBtn.textContent = '▶ ปล่อยถุงทราย / ดึงแถบกระดาษ';
        this.render();
      });
    }

    if (this.aSlider) {
      this.aSlider.addEventListener('input', (e) => {
        this.a = parseFloat(e.target.value);
        const aMps = (this.a / 100).toFixed(2);
        if (this.accSliderVal) this.accSliderVal.textContent = `${this.a >= 0 ? '+' : ''}${this.a.toFixed(0)} cm/s² (${aMps} m/s²)`;
        this.presetBtns.forEach(b => b.classList.remove('active'));
        this.playing = false;
        this.progress = 1.0;
        if (this.playBtn) this.playBtn.textContent = '▶ ปล่อยถุงทราย / ดึงแถบกระดาษ';
        this.render();
      });
    }

    this.presetBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.tickerPreset;
        if (key && this.presets[key]) {
          this.applyPreset(key);
        }
      });
    });

    if (this.playBtn) {
      this.playBtn.addEventListener('click', () => {
        if (this.playing) {
          this.playing = false;
          this.playBtn.textContent = '▶ จำลองต่อ';
        } else {
          if (this.progress >= 0.999) {
            this.progress = 0;
          }
          this.playing = true;
          this.playBtn.textContent = '⏸ หยุดชั่วคราว';
          this.lastTs = null;
          requestAnimationFrame((ts) => this.tick(ts));
        }
      });
    }

    if (this.resetBtn) {
      this.resetBtn.addEventListener('click', () => {
        this.playing = false;
        this.progress = 1.0;
        if (this.playBtn) this.playBtn.textContent = '▶ ปล่อยถุงทราย / ดึงแถบกระดาษ';
        this.render();
      });
    }

    this.canvas.addEventListener('click', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      let bestIdx = null;
      let bestDist = 22;
      this.dotPixels.forEach(p => {
        const d = Math.abs(clickX - p.px);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = p.idx;
        }
      });
      if (bestIdx !== null) {
        this.selectedDot = bestIdx;
        if (this.dotSlider) this.dotSlider.value = String(bestIdx);
        this.render();
      }
    });
  }

  applyPreset(key) {
    this.currentPresetKey = key;
    const p = this.presets[key];
    if (!p) return;

    this.presetBtns.forEach(b => {
      if (b.dataset.tickerPreset === key) b.classList.add('active');
      else b.classList.remove('active');
    });

    this.u = p.u;
    this.a = p.a;
    this.selectedDot = p.dot;

    if (this.uSlider) this.uSlider.value = String(this.u);
    if (this.aSlider) this.aSlider.value = String(this.a);
    if (this.dotSlider) this.dotSlider.value = String(this.selectedDot);

    if (this.uReadout) this.uReadout.textContent = `${this.u.toFixed(1)} cm/s`;
    const aMps = (this.a / 100).toFixed(2);
    if (this.accSliderVal) this.accSliderVal.textContent = `${this.a >= 0 ? '+' : ''}${this.a.toFixed(0)} cm/s² (${aMps} m/s²)`;

    this.progress = 0;
    this.playing = true;
    if (this.playBtn) this.playBtn.textContent = '⏸ หยุดชั่วคราว';
    this.lastTs = null;
    requestAnimationFrame((ts) => this.tick(ts));
  }

  tick(ts) {
    if (!this.playing) return;
    if (this.lastTs !== null) {
      const dt = Math.min((ts - this.lastTs) / 1000, 0.05);
      const { dots } = this.generateDots();
      const animDuration = Math.max(1.6, (dots.length - 1) * 0.15);
      this.progress = Math.min(1.0, this.progress + dt / animDuration);
      if (this.progress >= 1.0) {
        this.playing = false;
        if (this.playBtn) this.playBtn.textContent = '▶ ปล่อยถุงทราย / ดึงแถบกระดาษ';
      }
    }
    this.lastTs = ts;
    this.render();
    if (this.playing) {
      requestAnimationFrame((t) => this.tick(t));
    }
  }

  render() {
    const rect = this.canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    const ctx = this.ctx;

    ctx.clearRect(0, 0, w, h);

    const { u, a, dots } = this.generateDots();
    const hasInteriorDots = dots.length >= 3;
    const maxB = Math.max(1, dots.length - 2);

    if (this.dotSlider) {
      this.dotSlider.max = String(maxB);
      this.dotSlider.disabled = !hasInteriorDots;
      this.selectedDot = hasInteriorDots ? Math.max(1, Math.min(this.selectedDot, maxB)) : 1;
      this.dotSlider.value = String(this.selectedDot);
    }
    const bIdx = this.selectedDot;

    if (this.dotReadout) {
      this.dotReadout.textContent = hasInteriorDots ? `จุด ${bIdx} (a=${bIdx - 1}, c=${bIdx + 1})` : 'ไม่พอวัด 2 ช่วง';
    }

    const first = dots[0];
    const last = dots[dots.length - 1];
    const vAvgTape = dots.length >= 2 ? (last.x - first.x) / Math.max(0.02, last.t - first.t) : u;

    if (this.output) {
      this.output.textContent = `50 Hz (1 ช่วง = 0.02 s) | รวม ${dots.length - 1} ช่วงจุด`;
    }
    if (this.avgVal) {
      this.avgVal.textContent = `${vAvgTape.toFixed(1)} cm/s (${(vAvgTape / 100).toFixed(3)} m/s)`;
    }

    const aMps = (a / 100).toFixed(2);
    if (this.aReadout) {
      this.aReadout.textContent = `${a >= 0 ? '+' : ''}${a.toFixed(0)} cm/s² (${aMps} m/s²)`;
    }

    let dxAc = 0;
    let vb = 0;
    let vbExact = 0;

    if (hasInteriorDots) {
      const dotA = dots[bIdx - 1];
      const dotB = dots[bIdx];
      const dotC = dots[bIdx + 1];
      dxAc = dotC.x - dotA.x;
      vb = dxAc / 0.04;
      vbExact = dotB.v;

      if (this.dxAcVal) this.dxAcVal.textContent = `${dxAc.toFixed(2)} cm`;
      if (this.vbVal) this.vbVal.textContent = `${vb.toFixed(1)} cm/s (${(vb / 100).toFixed(3)} m/s)`;

      if (this.insight) {
        const isSandbag = this.currentPresetKey.startsWith('sandbag');
        let conclusionText = '';
        if (isSandbag) {
          conclusionText = `📌 <b>ผลการทดลองและข้อสรุป กิจกรรม 1.1:</b> เมื่อเปรียบเทียบการตกของถุงทราย 1 ถุง, 2 ถุง และ 3 ถุง ระยะห่างระหว่างจุดบนแถบกระดาษจะมีขนาดเท่ากันทุกประการ! อัตราเร่งที่คำนวณได้มีค่าคงตัว <b>g ≈ 9.8 m/s² (980 cm/s²)</b> สรุปได้ว่า <b>ความเร่งโน้มถ่วงของโลกไม่ขึ้นกับมวลของวัตถุ</b><br>`;
        } else if (Math.abs(a) < 1e-4) {
          conclusionText = '🚗 <b>การเคลื่อนที่ด้วยความเร็วคงตัว (a = 0):</b> จุดบนแถบกระดาษมีระยะห่างสม่ำเสมอตลอดทั้งแถบ<br>';
        } else if (a > 0) {
          conclusionText = '⚡ <b>การเคลื่อนที่ด้วยความเร่ง (+a):</b> ระยะห่างระหว่างจุดจะกว้างขึ้นเรื่อย ๆ ในทิศที่วัตถุเคลื่อนที่ไป<br>';
        } else {
          conclusionText = '🛑 <b>การเคลื่อนที่ด้วยความหน่วง (−a):</b> ระยะห่างระหว่างจุดจะแคบลงเรื่อย ๆ ตามการเคลื่อนที่<br>';
        }

        this.insight.innerHTML = `${conclusionText}📐 <b>การคำนวณความเร็วขณะหนึ่ง ณ จุด b (จุดที่ ${bIdx}):</b> หาจากระยะทางคร่อม 2 ช่วงจุด (a → c, ช่วงเวลา 0.04 s): <br>
          <span style="font-family: monospace; font-size: 0.95rem; font-weight: 700; color: #0f8c8d;">
            v<sub>b</sub> = Δx<sub>ac</sub> ÷ 0.04 s = ${dxAc.toFixed(2)} cm ÷ 0.04 s = ${vb.toFixed(1)} cm/s (${(vb / 100).toFixed(3)} m/s)
          </span> (ตรงกับค่าทฤษฎี v = u + at = ${vbExact.toFixed(1)} cm/s)`;
      }
    } else {
      if (this.dxAcVal) this.dxAcVal.textContent = '—';
      if (this.vbVal) this.vbVal.textContent = '—';
      if (this.insight) this.insight.innerHTML = 'จุดบนแถบกระดาษไม่เพียงพอสำหรับการวัด 2 ช่วงจุด';
    }

    // Physical time & position
    const tTotal = last.t;
    const tNow = this.playing || this.progress < 1 ? this.progress * tTotal : tTotal;
    const sNow = Math.max(0, u * tNow + 0.5 * a * tNow * tNow);
    const visibleDots = dots
      .filter(d => d.t <= tNow + 1e-9)
      .map(d => ({ ...d, xPos: Math.max(0, sNow - d.x) }));

    const tapeLeft = 100;
    const tapeRight = Math.max(tapeLeft + 220, w - 85);
    const maxCm = Math.max(12, Math.ceil(last.x + 2));
    const mapCmX = (cm) => tapeLeft + (cm / maxCm) * (tapeRight - tapeLeft);

    const tapeY = Math.round(h * 0.38);
    const tapeH = 40;
    const tapeCenterY = tapeY + tapeH / 2;

    // Top status pill
    const statusText = `t = ${tNow.toFixed(2)} s | ดึงไปแล้ว ${sNow.toFixed(2)} cm`;
    drawTextBadge(ctx, statusText, w - 16, 22, {
      bgColor: '#f1f5f9',
      textColor: '#334155',
      borderColor: '#cbd5e1',
      fontSize: 10
    });

    // Paper Tape Strip
    const tapeStartX = 14;
    const tapeLeadX = mapCmX(sNow) + 8;
    ctx.fillStyle = '#fffdf0';
    ctx.strokeStyle = '#d8d1b5';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(tapeStartX, tapeY, Math.max(30, tapeLeadX - tapeStartX), tapeH, 4) : ctx.rect(tapeStartX, tapeY, Math.max(30, tapeLeadX - tapeStartX), tapeH);
    ctx.fill();
    ctx.stroke();

    // Carbon disc at striker position
    ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
    ctx.beginPath();
    ctx.arc(tapeLeft, tapeCenterY, 10, 0, Math.PI * 2);
    ctx.fill();

    // Stationary 50 Hz Timer housing (Left)
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(18, tapeY - 38, 58, 38, 6) : ctx.rect(18, tapeY - 38, 58, 38);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 11px Prompt, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('50 Hz', 47, tapeY - 24);
    ctx.font = '500 9px Prompt, sans-serif';
    ctx.fillText('Timer', 47, tapeY - 11);

    // Striker arm vibrating at 50 Hz
    const cyclePhase = (tNow / 0.02) % 1;
    const isStriking = this.playing && (cyclePhase < 0.25 || cyclePhase > 0.88);
    const strikerTipY = this.playing
      ? tapeCenterY - (isStriking ? 0 : 7 * Math.sin(cyclePhase * Math.PI))
      : tapeCenterY - 6;

    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(76, tapeY - 24);
    ctx.lineTo(tapeLeft, strikerTipY);
    ctx.stroke();

    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(tapeLeft, strikerTipY, 3.5, 0, Math.PI * 2);
    ctx.fill();

    if (isStriking) {
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.6)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(tapeLeft, tapeCenterY, 8, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Clip connecting leading edge of tape to pulling entity
    ctx.fillStyle = '#475569';
    ctx.fillRect(tapeLeadX - 5, tapeCenterY - 7, 12, 14);

    // Pulling entity: Sandbag vs Trolley
    const currentPreset = this.presets[this.currentPresetKey];
    const isSandbag = currentPreset && currentPreset.isSandbag;

    if (isSandbag) {
      // Draw Sandbags hanging / pulling right
      const bagX = tapeLeadX + 22;
      const numBags = this.currentPresetKey === 'sandbag3' ? 3 : this.currentPresetKey === 'sandbag2' ? 2 : 1;

      for (let b = 0; b < numBags; b++) {
        const bx = bagX + b * 14;
        ctx.fillStyle = '#d97706';
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(bx - 10, tapeY - 12, 18, 32, 4) : ctx.rect(bx - 10, tapeY - 12, 18, 32);
        ctx.fill();
        ctx.stroke();
      }

      ctx.fillStyle = '#92400e';
      ctx.font = '700 9.5px Prompt, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${numBags} ถุงทราย (m=${(numBags * 0.5).toFixed(1)} kg)`, bagX + (numBags - 1) * 7, tapeY - 18);
      ctx.fillText('แรงโน้มถ่วงดึง →', bagX + (numBags - 1) * 7, tapeY + 32);
    } else {
      // Draw Laboratory Trolley
      const trolleyX = tapeLeadX + 32;
      ctx.fillStyle = '#3b82f6';
      ctx.strokeStyle = '#1d4ed8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(trolleyX - 22, tapeY - 6, 44, 24, 4) : ctx.rect(trolleyX - 22, tapeY - 6, 44, 24);
      ctx.fill();
      ctx.stroke();

      // Wheels
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(trolleyX - 12, tapeY + 20, 5, 0, Math.PI * 2);
      ctx.arc(trolleyX + 12, tapeY + 20, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1e3a8a';
      ctx.font = '700 9.5px Prompt, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('รถทดลอง →', trolleyX, tapeY - 12);
    }

    // Centimeter Ruler below tape
    const rulerY = tapeY + tapeH + 24;
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tapeLeft, rulerY);
    ctx.lineTo(tapeRight + 12, rulerY);
    ctx.stroke();

    const stepCm = maxCm > 20 ? 2 : 1;
    for (let cm = 0; cm <= maxCm; cm += stepCm) {
      const rx = mapCmX(cm);
      if (rx > tapeRight + 15) break;
      const isMajor = cm % 5 === 0;
      const tickH = isMajor ? 12 : 7;

      ctx.strokeStyle = isMajor ? '#0f172a' : '#94a3b8';
      ctx.lineWidth = isMajor ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(rx, rulerY);
      ctx.lineTo(rx, rulerY + tickH);
      ctx.stroke();

      if (isMajor || cm % 2 === 0 || maxCm <= 10) {
        ctx.fillStyle = isMajor ? '#0f172a' : '#64748b';
        ctx.font = `${isMajor ? '700' : '500'} 9px Prompt, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(String(cm), rx, rulerY + tickH + 2);
      }
    }
    ctx.fillStyle = '#64748b';
    ctx.font = '700 9px Prompt, sans-serif';
    ctx.fillText('cm', tapeRight + 20, rulerY + 8);

    // Caliper for points a, b, c
    const stampedA = hasInteriorDots ? visibleDots.find(d => d.idx === bIdx - 1) : null;
    const stampedB = hasInteriorDots ? visibleDots.find(d => d.idx === bIdx) : null;
    const stampedC = hasInteriorDots ? visibleDots.find(d => d.idx === bIdx + 1) : null;

    if (stampedA && stampedB && stampedC) {
      const xa = mapCmX(stampedA.xPos);
      const xb = mapCmX(stampedB.xPos);
      const xc = mapCmX(stampedC.xPos);

      // Shaded area
      ctx.fillStyle = 'rgba(15, 140, 141, 0.15)';
      ctx.fillRect(xc, tapeY, xa - xc, tapeH);

      // Vertical guide lines
      ctx.strokeStyle = '#0f8c8d';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(xc, tapeY - 24);
      ctx.lineTo(xc, tapeY + tapeH);
      ctx.moveTo(xa, tapeY - 24);
      ctx.lineTo(xa, tapeY + tapeH);
      ctx.stroke();
      ctx.setLineDash([]);

      // Top caliper bracket
      ctx.strokeStyle = '#0f8c8d';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(xc, tapeY - 18);
      ctx.lineTo(xa, tapeY - 18);
      ctx.stroke();

      const midX = (xc + xa) / 2;
      drawTextBadge(ctx, `Δx_ac = ${dxAc.toFixed(2)} cm (0.04 s)`, midX, tapeY - 28, {
        bgColor: '#e6f8f8',
        textColor: '#0f8c8d',
        borderColor: '#0f8c8d',
        fontSize: 10
      });

      drawTextBadge(ctx, `จุด b (${bIdx}): v_b = ${vb.toFixed(1)} cm/s`, xb, rulerY + 40, {
        bgColor: '#0f8c8d',
        textColor: '#ffffff',
        borderColor: '#0f8c8d',
        fontSize: 10
      });
    }

    // Draw dots
    this.dotPixels = [];
    visibleDots.forEach(d => {
      const px = mapCmX(d.xPos);
      const py = tapeCenterY;

      const isA = hasInteriorDots && d.idx === bIdx - 1;
      const isB = hasInteriorDots && d.idx === bIdx;
      const isC = hasInteriorDots && d.idx === bIdx + 1;

      ctx.fillStyle = isB ? '#dc2626' : (isA || isC ? '#0f8c8d' : '#0f172a');
      ctx.beginPath();
      ctx.arc(px, py, isB ? 5 : (isA || isC ? 4.2 : 3), 0, Math.PI * 2);
      ctx.fill();

      if (isA || isB || isC) {
        const tag = isA ? 'a' : isB ? 'b' : 'c';
        ctx.fillStyle = isB ? '#dc2626' : '#0f8c8d';
        ctx.font = '800 11px Prompt, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(tag, px, tapeY - 2);
      } else if (d.idx === 0 && sNow > 0.4) {
        ctx.fillStyle = '#64748b';
        ctx.font = '700 9px Prompt, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText('0', px, tapeY - 2);
      }

      if (d.idx >= 1 && d.idx <= dots.length - 2) {
        this.dotPixels.push({ idx: d.idx, px, py });
      }
    });

    this.updateTable(dots);
  }

  updateTable(dots) {
    if (!this.intervalsTable) return;
    let rowsHtml = '';
    for (let i = 1; i < dots.length; i++) {
      const dPrev = dots[i - 1];
      const dCurr = dots[i];
      const ds = dCurr.x - dPrev.x;
      const vCm = ds / 0.02;
      const vM = vCm / 100;
      const isHighlighted = i === this.selectedDot;

      rowsHtml += `<tr style="${isHighlighted ? 'background-color: #e0f2fe; font-weight: 700;' : ''}">
        <td style="padding: 5px; border-bottom: 1px solid #f1f5f9;">ช่วงที่ ${i} (${i-1}→${i})</td>
        <td style="padding: 5px; border-bottom: 1px solid #f1f5f9;">${dCurr.t.toFixed(2)}</td>
        <td style="padding: 5px; border-bottom: 1px solid #f1f5f9;">${dCurr.x.toFixed(2)}</td>
        <td style="padding: 5px; border-bottom: 1px solid #f1f5f9;">${ds.toFixed(2)}</td>
        <td style="padding: 5px; border-bottom: 1px solid #f1f5f9; color: #0284c7;">${vCm.toFixed(1)}</td>
        <td style="padding: 5px; border-bottom: 1px solid #f1f5f9; color: #0369a1;">${vM.toFixed(3)}</td>
      </tr>`;
    }
    this.intervalsTable.innerHTML = rowsHtml || '<tr><td colspan="6" style="padding: 10px; color: #94a3b8;">ไม่มีข้อมูล</td></tr>';
  }
}


class CircularMotionSim {
  constructor(canvasId = 'canvas-circular') {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');

    // Parameters (Laboratory scale)
    this.radius = 1.5;   // m (slider 0.5 to 3.0 m)
    this.speed = 3.0;    // m/s (slider 1.0 to 8.0 m/s)
    this.mass = 0.5;     // kg (slider 0.1 to 3.0 kg)

    this.angle = 0;      // radians
    this.isCut = false;  // string cut state
    this.tangentPos = null;
    this.tangentVel = null;

    this.isPlaying = true;
    this.animId = null;
    this.lastTimestamp = null;
    this.trail = [];

    this.initControls();
    this.resizeCanvas();
    window.addEventListener('resize', () => {
      this.resizeCanvas();
      this.render();
    });
    this.loop();
  }

  resizeCanvas() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.canvas.width = Math.round(rect.width * dpr);
    this.canvas.height = Math.round(rect.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  initControls() {
    this.rSlider = document.getElementById('circ-radius');
    this.vSlider = document.getElementById('circ-speed');
    this.mSlider = document.getElementById('circ-mass');

    this.rVal = document.getElementById('circ-radius-val');
    this.vVal = document.getElementById('circ-speed-val');
    this.mVal = document.getElementById('circ-mass-val');

    this.btnCut = document.getElementById('circ-btn-cut');
    this.btnReset = document.getElementById('circ-btn-reset');
    this.btnPlay = document.getElementById('circ-btn-play');

    this.statT = document.getElementById('circ-stat-period');
    this.statFreq = document.getElementById('circ-stat-freq');
    this.statAc = document.getElementById('circ-stat-ac');
    this.statFc = document.getElementById('circ-stat-fc');
    this.cutNotice = document.getElementById('circ-cut-notice');

    if (this.rSlider) {
      this.rSlider.addEventListener('input', (e) => {
        this.radius = parseFloat(e.target.value);
        if (this.rVal) this.rVal.textContent = `${this.radius.toFixed(1)} m`;
        this.render();
      });
    }

    if (this.vSlider) {
      this.vSlider.addEventListener('input', (e) => {
        this.speed = parseFloat(e.target.value);
        if (this.vVal) this.vVal.textContent = `${this.speed.toFixed(1)} m/s`;
        this.render();
      });
    }

    if (this.mSlider) {
      this.mSlider.addEventListener('input', (e) => {
        this.mass = parseFloat(e.target.value);
        if (this.mVal) this.mVal.textContent = `${this.mass.toFixed(1)} kg`;
        this.render();
      });
    }

    document.querySelectorAll('.circ-preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const r = parseFloat(btn.dataset.r);
        if (!isNaN(r)) {
          this.radius = r;
          if (this.rSlider) this.rSlider.value = String(r);
          if (this.rVal) this.rVal.textContent = `${r.toFixed(1)} m`;
          this.render();
        }
      });
    });

    document.querySelectorAll('.circ-preset-v-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const v = parseFloat(btn.dataset.v);
        if (!isNaN(v)) {
          this.speed = v;
          if (this.vSlider) this.vSlider.value = String(v);
          if (this.vVal) this.vVal.textContent = `${v.toFixed(1)} m/s`;
          this.render();
        }
      });
    });

    if (this.btnCut) {
      this.btnCut.addEventListener('click', () => this.cutString());
    }

    if (this.btnReset) {
      this.btnReset.addEventListener('click', () => this.reset());
    }

    if (this.btnPlay) {
      this.btnPlay.addEventListener('click', () => {
        this.isPlaying = !this.isPlaying;
        this.btnPlay.innerHTML = this.isPlaying ? '⏸️ หยุดชั่วคราว' : '▶️ เล่นต่อ';
        if (this.isPlaying) {
          this.lastTimestamp = null;
          this.loop();
        }
      });
    }
  }

  cutString() {
    if (this.isCut) return;
    this.isCut = true;

    // Tangential direction in standard screen coordinates:
    // Position: x = r * cos(theta), y = r * sin(theta)
    // Velocity: vx = -v * sin(theta), vy = v * cos(theta)
    const vx = -this.speed * Math.sin(this.angle);
    const vy = this.speed * Math.cos(this.angle);
    this.tangentPos = {
      x: this.radius * Math.cos(this.angle),
      y: this.radius * Math.sin(this.angle)
    };
    this.tangentVel = { vx, vy };

    if (this.btnCut) {
      this.btnCut.disabled = true;
      this.btnCut.innerHTML = '✂️ เชือกขาดแล้ว!';
    }
    if (this.cutNotice) {
      this.cutNotice.style.display = 'block';
    }
  }

  reset() {
    this.isCut = false;
    this.angle = 0;
    this.trail = [];
    this.tangentPos = null;
    this.tangentVel = null;
    if (this.btnCut) {
      this.btnCut.disabled = false;
      this.btnCut.innerHTML = '✂️ ตัดเชือกทันที! (สาธิตกฎข้อที่ 1)';
    }
    if (this.cutNotice) {
      this.cutNotice.style.display = 'none';
    }
    this.render();
  }

  loop(timestamp) {
    if (!this.isPlaying) return;

    const now = timestamp || performance.now();
    const dt = this.lastTimestamp ? Math.min((now - this.lastTimestamp) / 1000, 0.05) : 0.016;
    this.lastTimestamp = now;

    if (!this.isCut) {
      // Angular velocity omega = v / r
      const omega = this.speed / this.radius;
      this.angle += omega * dt;
      if (this.angle > Math.PI * 2) this.angle -= Math.PI * 2;
    } else if (this.tangentPos && this.tangentVel) {
      // Moves linearly in straight line along tangent (Newton's 1st Law!)
      this.tangentPos.x += this.tangentVel.vx * dt;
      this.tangentPos.y += this.tangentVel.vy * dt;
    }

    this.render();

    if (this.isPlaying) {
      this.animId = requestAnimationFrame((ts) => this.loop(ts));
    }
  }

  render() {
    const canvas = this.canvas;
    const ctx = this.ctx;
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.48;
    const cy = h * 0.50;

    // Responsive scaling: Max radius (3.0m) strictly fits within 40% of the canvas height/width
    const maxR = this.rSlider ? parseFloat(this.rSlider.max) || 3.0 : 3.0;
    const maxCanvasR = Math.min(w * 0.38, h * 0.40);
    const pxPerMeter = maxCanvasR / maxR;
    const rPx = Math.max(25, Math.min(this.radius * pxPerMeter, maxCanvasR));

    // Physics metrics
    const period = (2 * Math.PI * this.radius) / this.speed;
    const freq = 1 / period;
    const ac = (this.speed * this.speed) / this.radius;
    const fc = this.mass * ac;

    if (this.statT) this.statT.textContent = `${period.toFixed(2)} s`;
    if (this.statFreq) this.statFreq.textContent = `${freq.toFixed(2)} Hz`;
    if (this.statAc) this.statAc.textContent = `${ac.toFixed(2)} m/s²`;
    if (this.statFc) this.statFc.textContent = this.isCut ? '0.00 N (เชือกขาด)' : `${fc.toFixed(2)} N`;

    // Center pivot (O)
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();

    drawTextBadge(ctx, 'จุดศูนย์กลาง (O)', cx, cy + 18, {
      textColor: '#475569',
      borderColor: '#cbd5e1',
      fontSize: 10
    });

    // Circular Path (dashed)
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    let objX, objY;

    if (!this.isCut) {
      objX = cx + rPx * Math.cos(this.angle);
      objY = cy + rPx * Math.sin(this.angle);

      // Tension string
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(objX, objY);
      ctx.stroke();

      // Tangential Velocity vector v (blue arrow)
      const vLen = Math.min(65, this.speed * 9);
      const tangAngle = this.angle + Math.PI / 2;
      const vEndX = objX + vLen * Math.cos(tangAngle);
      const vEndY = objY + vLen * Math.sin(tangAngle);
      this.drawArrow(ctx, objX, objY, vEndX, vEndY, '#2563eb', 2.8, 9);

      // Centripetal Force vector Fc (red arrow towards center)
      const fcLen = Math.min(fc * 8 + 20, rPx - 8);
      const angleToCenter = Math.atan2(cy - objY, cx - objX);
      const fcEndX = objX + fcLen * Math.cos(angleToCenter);
      const fcEndY = objY + fcLen * Math.sin(angleToCenter);
      this.drawArrow(ctx, objX, objY, fcEndX, fcEndY, '#dc2626', 2.8, 9);

      // Vector labels
      drawTextBadge(ctx, `v = ${this.speed.toFixed(1)} m/s`, vEndX + 10 * Math.cos(tangAngle), vEndY + 10 * Math.sin(tangAngle), {
        textColor: '#2563eb',
        borderColor: '#93c5fd',
        bgColor: '#eff6ff',
        fontSize: 10
      });

      drawTextBadge(ctx, `Fc = ${fc.toFixed(1)} N`, (objX + fcEndX) / 2, (objY + fcEndY) / 2 - 12, {
        textColor: '#dc2626',
        borderColor: '#fca5a5',
        bgColor: '#fff1f2',
        fontSize: 10
      });

    } else {
      // Cut state: linear straight path along tangent!
      objX = cx + this.tangentPos.x * pxPerMeter;
      objY = cy + this.tangentPos.y * pxPerMeter;

      // Draw dashed trajectory line of straight line motion
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      const originTangX = cx + this.radius * Math.cos(this.angle) * pxPerMeter;
      const originTangY = cy + this.radius * Math.sin(this.angle) * pxPerMeter;
      ctx.moveTo(originTangX, originTangY);
      ctx.lineTo(objX, objY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Only velocity v remains (no Fc anymore!)
      const vLen = Math.min(65, this.speed * 9);
      const vAngle = Math.atan2(this.tangentVel.vy, this.tangentVel.vx);
      const vEndX = objX + vLen * Math.cos(vAngle);
      const vEndY = objY + vLen * Math.sin(vAngle);
      this.drawArrow(ctx, objX, objY, vEndX, vEndY, '#2563eb', 2.8, 9);

      drawTextBadge(ctx, 'หลุดลอยเป็นเส้นตรงตามแนวสัมผัส (กฎข้อ 1)', objX, objY - 24, {
        textColor: '#dc2626',
        borderColor: '#fca5a5',
        bgColor: '#fff1f2',
        fontSize: 10
      });
    }

    // Moving object (Ball)
    ctx.shadowColor = 'rgba(0,0,0,0.2)';
    ctx.shadowBlur = 6;
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(objX, objY, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = '#047857';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  drawArrow(ctx, x1, y1, x2, y2, color, lineWidth = 2.5, headLen = 8) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 2) return;

    const angle = Math.atan2(dy, dx);
    const hl = Math.min(headLen, len * 0.45);

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - hl * 0.7 * Math.cos(angle), y2 - hl * 0.7 * Math.sin(angle));
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - hl * Math.cos(angle - Math.PI / 6), y2 - hl * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(x2 - hl * Math.cos(angle + Math.PI / 6), y2 - hl * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}


class SimpleHarmonicSim {
  constructor(canvasPendId, canvasWaveId) {
    this.canvasPend = document.getElementById(canvasPendId);
    this.canvasWave = document.getElementById(canvasWaveId);

    if (!this.canvasPend || !this.canvasWave) return;

    this.ctxPend = this.canvasPend.getContext('2d');
    this.ctxWave = this.canvasWave.getContext('2d');

    // Parameters
    this.length = 1.0;     // m (string length)
    this.thetaMaxDeg = 20; // degrees (amplitude)
    this.mass = 0.5;       // kg
    this.g = 9.8;          // m/s^2

    this.t = 0;
    this.speedMult = 1.0;
    this.isPlaying = true;
    this.animId = null;
    this.lastTimestamp = null;
    this.waveHistory = []; // { t, theta }

    this.initControls();
    this.resizeCanvases();
    window.addEventListener('resize', () => {
      this.resizeCanvases();
      this.render();
    });
    this.loop();
  }

  resizeCanvases() {
    [this.canvasPend, this.canvasWave].forEach(canvas => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      const ctx = canvas.getContext('2d');
      ctx.resetTransform();
      ctx.scale(dpr, dpr);
    });
  }

  initControls() {
    this.lSlider = document.getElementById('shm-length');
    this.thetaSlider = document.getElementById('shm-theta');
    this.mSlider = document.getElementById('shm-mass');

    this.lVal = document.getElementById('shm-length-val');
    this.thetaVal = document.getElementById('shm-theta-val');
    this.mVal = document.getElementById('shm-mass-val');

    this.btnPlay = document.getElementById('shm-btn-play');
    this.btnReset = document.getElementById('shm-btn-reset');
    this.btnSlow = document.getElementById('shm-btn-slow');

    this.statPeriod = document.getElementById('shm-stat-period');
    this.statFreq = document.getElementById('shm-stat-freq');
    this.statVmax = document.getElementById('shm-stat-vmax');
    this.statAmax = document.getElementById('shm-stat-amax');

    this.barEk = document.getElementById('shm-bar-ek');
    this.barEp = document.getElementById('shm-bar-ep');
    this.valEk = document.getElementById('shm-val-ek');
    this.valEp = document.getElementById('shm-val-ep');

    if (this.lSlider) {
      this.lSlider.addEventListener('input', (e) => {
        this.length = parseFloat(e.target.value);
        if (this.lVal) this.lVal.textContent = `${this.length.toFixed(2)} m`;
        this.reset();
      });
    }

    if (this.thetaSlider) {
      this.thetaSlider.addEventListener('input', (e) => {
        this.thetaMaxDeg = parseFloat(e.target.value);
        if (this.thetaVal) this.thetaVal.textContent = `${this.thetaMaxDeg}°`;
        this.reset();
      });
    }

    if (this.mSlider) {
      this.mSlider.addEventListener('input', (e) => {
        this.mass = parseFloat(e.target.value);
        if (this.mVal) this.mVal.textContent = `${this.mass.toFixed(1)} kg`;
        this.render();
      });
    }

    if (this.btnPlay) {
      this.btnPlay.addEventListener('click', () => {
        if (this.isPlaying) {
          this.isPlaying = false;
          this.btnPlay.innerHTML = '▶ แกว่งต่อ';
        } else {
          this.isPlaying = true;
          this.lastTimestamp = performance.now();
          this.btnPlay.innerHTML = '⏸ หยุดชั่วคราว';
          this.loop();
        }
      });
    }

    if (this.btnReset) {
      this.btnReset.addEventListener('click', () => {
        this.reset();
      });
    }

    if (this.btnSlow) {
      this.btnSlow.addEventListener('click', () => {
        this.speedMult = this.speedMult === 1.0 ? 0.4 : 1.0;
        this.btnSlow.innerHTML = this.speedMult === 0.4 ? '🐢 สโลว์โมชัน (0.4x)' : '⚡ ความเร็วปกติ (1.0x)';
      });
    }
  }

  reset() {
    this.t = 0;
    this.waveHistory = [];
    this.render();
  }

  loop() {
    if (!this.isPlaying) return;
    const now = performance.now();
    const dt = this.lastTimestamp ? (now - this.lastTimestamp) / 1000 : 0.016;
    this.lastTimestamp = now;

    this.t += dt * this.speedMult;

    // Angular frequency omega = sqrt(g / L)
    const omega = Math.sqrt(this.g / this.length);
    const thetaMaxRad = (this.thetaMaxDeg * Math.PI) / 180;
    const theta = thetaMaxRad * Math.cos(omega * this.t);

    this.waveHistory.push({ t: this.t, theta: theta });
    if (this.waveHistory.length > 250) {
      this.waveHistory.shift();
    }

    this.render();

    if (this.isPlaying) {
      this.animId = requestAnimationFrame(() => this.loop());
    }
  }

  render() {
    this.renderPendulum();
    this.renderWave();
  }

  renderPendulum() {
    const canvas = this.canvasPend;
    const ctx = this.ctxPend;
    const w = canvas.getBoundingClientRect().width;
    const h = canvas.getBoundingClientRect().height;

    ctx.clearRect(0, 0, w, h);

    const omega = Math.sqrt(this.g / this.length);
    const period = 2 * Math.PI * Math.sqrt(this.length / this.g);
    const freq = 1 / period;

    const thetaMaxRad = (this.thetaMaxDeg * Math.PI) / 180;
    const theta = thetaMaxRad * Math.cos(omega * this.t);
    // Angular velocity dtheta/dt = -omega * thetaMax * sin(omega * t)
    const omegaInst = -omega * thetaMaxRad * Math.sin(omega * this.t);
    const vInst = this.length * omegaInst; // linear velocity (m/s)
    const aTan = -this.g * Math.sin(theta); // tangential acceleration (m/s^2)

    const vMax = this.length * omega * thetaMaxRad;
    const aMax = this.g * Math.sin(thetaMaxRad);

    // Kinetic & Potential Energy
    const ek = 0.5 * this.mass * vInst * vInst;
    const deltaH = this.length * (1 - Math.cos(theta));
    const ep = this.mass * this.g * deltaH;
    const eTotal = Math.max(ek + ep, 0.01);

    // Update stats
    if (this.statPeriod) this.statPeriod.textContent = `${period.toFixed(2)} s`;
    if (this.statFreq) this.statFreq.textContent = `${freq.toFixed(2)} Hz`;
    if (this.statVmax) this.statVmax.textContent = `${vMax.toFixed(2)} m/s (ที่ O)`;
    if (this.statAmax) this.statAmax.textContent = `${aMax.toFixed(2)} m/s² (ที่ A, B)`;

    // Update Energy Bars
    if (this.barEk) this.barEk.style.width = `${Math.min(100, (ek / eTotal) * 100)}%`;
    if (this.barEp) this.barEp.style.width = `${Math.min(100, (ep / eTotal) * 100)}%`;
    if (this.valEk) this.valEk.textContent = `${ek.toFixed(2)} J`;
    if (this.valEp) this.valEp.textContent = `${ep.toFixed(2)} J`;

    // Coordinates mapping
    const pivotX = w * 0.5;
    const pivotY = 35;
    const lenPx = Math.min(h * 0.65, 180) * this.length;

    // Ceiling mount
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pivotX - 35, pivotY);
    ctx.lineTo(pivotX + 35, pivotY);
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(pivotX, pivotY, 4, 0, Math.PI * 2);
    ctx.fill();

    // Arc path of oscillation
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(pivotX, pivotY, lenPx, Math.PI / 2 - thetaMaxRad, Math.PI / 2 + thetaMaxRad);
    ctx.stroke();
    ctx.setLineDash([]);

    // Equilibrium vertical dashed line
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(pivotX, pivotY + lenPx);
    ctx.stroke();
    ctx.setLineDash([]);

    // Extreme points A and B markers
    const ax = pivotX - lenPx * Math.sin(thetaMaxRad);
    const ay = pivotY + lenPx * Math.cos(thetaMaxRad);
    const bx = pivotX + lenPx * Math.sin(thetaMaxRad);
    const by = pivotY + lenPx * Math.cos(thetaMaxRad);

    drawTextBadge(ctx, 'จุด A', ax - 20, ay, { textColor: '#d97706', borderColor: '#fde68a', fontSize: 10 });
    drawTextBadge(ctx, 'จุด B', bx + 20, by, { textColor: '#d97706', borderColor: '#fde68a', fontSize: 10 });
    drawTextBadge(ctx, 'จุดสมดุล (O)', pivotX, pivotY + lenPx + 24, { textColor: '#0284c7', borderColor: '#93c5fd', fontSize: 10 });

    // Active Pendulum Bob position
    const bobX = pivotX + lenPx * Math.sin(theta);
    const bobY = pivotY + lenPx * Math.cos(theta);

    // String
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(bobX, bobY);
    ctx.stroke();

    // Bob
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(bobX, bobY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Velocity Vector (tangent - blue)
    if (Math.abs(vInst) > 0.05) {
      const vLen = vInst * 35;
      const tangAngle = theta; // tangent is rotated by 90 deg from string
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bobX, bobY);
      ctx.lineTo(bobX + vLen * Math.cos(tangAngle), bobY - vLen * Math.sin(tangAngle));
      ctx.stroke();
    }

    // Restoring Acceleration Vector (towards equilibrium - red)
    if (Math.abs(aTan) > 0.1) {
      const aLen = aTan * 12;
      const tangAngle = theta;
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bobX, bobY);
      ctx.lineTo(bobX + aLen * Math.cos(tangAngle), bobY - aLen * Math.sin(tangAngle));
      ctx.stroke();
    }
  }

  renderWave() {
    const canvas = this.canvasWave;
    const ctx = this.ctxWave;
    const w = canvas.getBoundingClientRect().width;
    const h = canvas.getBoundingClientRect().height;

    ctx.clearRect(0, 0, w, h);

    const padL = 35, padR = 20, padT = 20, padB = 25;
    const gw = w - padL - padR;
    const gh = h - padT - padB;
    const midY = padT + gh / 2;

    // Axes
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + gh);
    ctx.moveTo(padL, midY);
    ctx.lineTo(padL + gw, midY);
    ctx.stroke();

    // Sinusoidal wave trail
    if (this.waveHistory.length > 1) {
      ctx.strokeStyle = '#7c3aed';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      const thetaMaxRad = (this.thetaMaxDeg * Math.PI) / 180;
      const len = this.waveHistory.length;

      this.waveHistory.forEach((pt, idx) => {
        const px = padL + (idx / len) * gw;
        const py = midY - (pt.theta / thetaMaxRad) * (gh * 0.42);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      // Current point on wave
      const lastPt = this.waveHistory[len - 1];
      const curX = padL + gw;
      const curY = midY - (lastPt.theta / thetaMaxRad) * (gh * 0.42);
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(curX, curY, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#64748b';
    ctx.font = '10px Prompt, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`+${this.thetaMaxDeg}°`, padL - 5, padT + 12);
    ctx.fillText(`-${this.thetaMaxDeg}°`, padL - 5, padT + gh);
    ctx.textAlign = 'center';
    ctx.fillText('กราฟ การกระจัด-เวลา (x - t) รูปไซน์', padL + gw / 2, padT - 5);
  }
}

// Global initialization
window.addEventListener('DOMContentLoaded', () => {
  window.simKinematics = new KinematicsSim('canvas-kin-track', 'canvas-kin-s', 'canvas-kin-v');
  window.simVector = new VectorAdditionSim('canvas-vector');
  window.simProjectile = new ProjectileSim('canvas-projectile');
  window.simTicker = new TickerTimerSim('tickerCanvas');
  window.simCircular = new CircularMotionSim('canvas-circular');
  window.simSHM = new SimpleHarmonicSim('canvas-shm-pend', 'canvas-shm-wave');
});
