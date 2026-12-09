/**
 * Physics EdTech Interactive Application: แรงในธรรมชาติ (ม.5 เล่ม 2 บทที่ 2)
 * Clean, Modular Vanilla JavaScript
 * Credit: จัดทำโดย ครูสุวรรณษา เดชรักษา
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize KaTeX on page if available
  if (window.renderMathInElement) {
    window.renderMathInElement(document.body, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '\\[', right: '\\]', display: true },
        { left: '$', right: '$', display: false },
        { left: '\\(', right: '\\)', display: false }
      ],
      throwOnError: false
    });
  }

  // 2. Initialize Navigation & Smooth Scroll
  initNavigation();

  // 3. Initialize Interactive Simulations
  initOrbitSimulation();
  initMagneticFieldSimulation();
  initLorentzSimulation();

  // 4. Initialize Interactive Quiz Engine
  initQuizEngine();
});

/* ==========================================================================
   Navigation Handler
   ========================================================================== */
function initNavigation() {
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');

  if (mobileBtn && navLinks) {
    mobileBtn.addEventListener('click', () => {
      navLinks.classList.toggle('mobile-open');
    });

    // Close mobile menu when clicking any nav link
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('mobile-open');
      });
    });
  }

  // Active section indicator on scroll
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;
    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 100;
      const sectionId = current.getAttribute('id');
      const navItem = document.querySelector(`.nav-links a[href*='${sectionId}']`);
      if (navItem) {
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          navItem.classList.add('active');
        } else {
          navItem.classList.remove('active');
        }
      }
    });
  });
}

/* ==========================================================================
   Simulation 1: Orbit Simulator (ดาวเทียมโคจรรอบโลก)
   ========================================================================== */
function initOrbitSimulation() {
  const canvas = document.getElementById('orbitCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Controls
  const altitudeSlider = document.getElementById('orbitAltitude');
  const speedSlider = document.getElementById('orbitSpeed');
  const altitudeVal = document.getElementById('orbitAltitudeVal');
  const speedVal = document.getElementById('orbitSpeedVal');
  const playBtn = document.getElementById('orbitPlayBtn');
  const resetBtn = document.getElementById('orbitResetBtn');

  // Readouts
  const readSpeed = document.getElementById('readOrbitSpeed');
  const readPeriod = document.getElementById('readOrbitPeriod');
  const readGravity = document.getElementById('readOrbitGravity');
  const readStatus = document.getElementById('readOrbitStatus');

  // Preset buttons
  const presetBtns = document.querySelectorAll('.orbit-preset-btn');

  // Real Earth & Physics constants
  const G = 6.6743e-11;
  const M_EARTH = 5.972e24; // kg
  const R_EARTH_KM = 6371; // km
  const EARTH_PIXEL_RADIUS = 50; // px on canvas

  let isPlaying = true;
  let hasImpacted = false;

  // State
  let altitudeKm = 2000; // default 2,000 km
  let speedFactor = 1.0; // 1.0 = ideal circular speed
  let currentAngle = 0;  // angle theta in radians
  let trail = [];

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // Mapping altitude in km to base canvas pixels
  function getBasePixelR(altKm, w, h) {
    const maxPixelR = Math.min(w, h) * 0.42;
    const minPixelR = EARTH_PIXEL_RADIUS + 12;
    return minPixelR + (altKm / 36000) * (maxPixelR - minPixelR);
  }

  // Exact Keplerian radius function in canvas pixels
  // Origin at Earth center (cx, cy), theta measured from launch axis
  function calculateKeplerR(theta, r0, k) {
    if (Math.abs(k - 1.0) <= 0.02) {
      return r0;
    }
    if (k < 1.0) {
      // Sub-circular orbit: theta = 0 is Apoapsis (highest point)
      const e = Math.min(0.96, 1.0 - k * k);
      const a = r0 / (2.0 - k * k);
      const denom = 1.0 - e * Math.cos(theta);
      return denom > 0.01 ? (a * (1.0 - e * e)) / denom : r0;
    } else if (k < 1.414) {
      // Super-circular ellipse: theta = 0 is Periapsis (closest point)
      const e = Math.min(0.96, k * k - 1.0);
      const a = r0 / (2.0 - k * k);
      const denom = 1.0 + e * Math.cos(theta);
      return denom > 0.01 ? (a * (1.0 - e * e)) / denom : r0;
    } else {
      // Hyperbolic escape: theta = 0 is Periapsis
      const e = Math.min(2.5, k * k - 1.0);
      const p = r0 * (1.0 + e);
      const denom = 1.0 + e * Math.cos(theta);
      return denom > 0.02 ? p / denom : 2500;
    }
  }

  function updatePhysicsParams() {
    altitudeKm = parseFloat(altitudeSlider.value);
    speedFactor = parseFloat(speedSlider.value);
    altitudeVal.textContent = Number(altitudeKm).toLocaleString() + ' km';
    speedVal.textContent = speedFactor.toFixed(2) + 'x';

    const r_m = (R_EARTH_KM + altitudeKm) * 1000;
    const v_ideal = Math.sqrt((G * M_EARTH) / r_m);
    const v_actual = v_ideal * speedFactor;
    const g_h = (G * M_EARTH) / (r_m * r_m);

    const k = speedFactor;
    let periodText = '';
    let statusText = '';

    if (k >= 1.414) {
      periodText = 'ไม่ครบรอบ (หลุดพ้นสู่อวกาศ)';
      statusText = '<span style="color:#a855f7; font-weight:700;">ความเร็วหลุดพ้น - หลุดจากวงโคจร (Escape)</span>';
    } else if (Math.abs(k - 1.0) <= 0.02) {
      const periodHours = (2 * Math.PI * r_m) / v_ideal / 3600;
      periodText = periodHours.toFixed(2) + ' ชม.';
      statusText = '<span style="color:#10b981; font-weight:700;">วงโคจรวงกลมเสถียร (Circular Orbit)</span>';
    } else if (k < 1.0) {
      const a_m = r_m / (2.0 - k * k);
      const r_peri_km = (R_EARTH_KM + altitudeKm) * (k * k) / (2.0 - k * k);

      if (r_peri_km <= R_EARTH_KM) {
        periodText = 'ไม่ครบรอบ (ตกกระทบผิวโลก)';
        statusText = '<span style="color:#ef4444; font-weight:700;">ความเร็วต่ำเกินไป - ตกสู่บรรยากาศโลก (Decay)</span>';
      } else {
        const periodHours = 2 * Math.PI * Math.sqrt(Math.pow(a_m, 3) / (G * M_EARTH)) / 3600;
        periodText = periodHours.toFixed(2) + ' ชม.';
        statusText = '<span style="color:#0284c7; font-weight:700;">วงโคจรรูปวงรีเสถียร (Elliptical Orbit)</span>';
      }
    } else {
      const a_m = r_m / (2.0 - k * k);
      const periodHours = 2 * Math.PI * Math.sqrt(Math.pow(a_m, 3) / (G * M_EARTH)) / 3600;
      periodText = periodHours.toFixed(2) + ' ชม.';
      statusText = '<span style="color:#3b82f6; font-weight:700;">วงโคจรรูปวงรีระดับสูง (High Elliptical)</span>';
    }

    if (readSpeed) readSpeed.textContent = (v_actual / 1000).toFixed(2) + ' km/s';
    if (readPeriod) readPeriod.textContent = periodText;
    if (readGravity) readGravity.textContent = g_h.toFixed(2) + ' m/s²';
    if (readStatus) readStatus.innerHTML = statusText;
  }

  function applyPreset(km) {
    altitudeSlider.value = km;
    speedSlider.value = 1.0;
    trail = [];
    currentAngle = 0;
    hasImpacted = false;
    updatePhysicsParams();
  }

  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      presetBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      applyPreset(parseFloat(btn.dataset.alt));
    });
  });

  altitudeSlider.addEventListener('input', () => {
    trail = [];
    currentAngle = 0;
    hasImpacted = false;
    updatePhysicsParams();
  });

  speedSlider.addEventListener('input', () => {
    trail = [];
    currentAngle = 0;
    hasImpacted = false;
    updatePhysicsParams();
  });

  playBtn.addEventListener('click', () => {
    if (hasImpacted) {
      hasImpacted = false;
      currentAngle = 0;
      trail = [];
    }
    isPlaying = !isPlaying;
    playBtn.textContent = isPlaying ? '⏸ พัก' : '▶ เล่น';
  });

  resetBtn.addEventListener('click', () => {
    trail = [];
    currentAngle = 0;
    hasImpacted = false;
    speedSlider.value = 1.0;
    updatePhysicsParams();
  });

  updatePhysicsParams();

  // Animation Loop
  function render() {
    const w = canvas.getBoundingClientRect().width;
    const h = canvas.getBoundingClientRect().height;
    const cx = w / 2;
    const cy = h / 2;

    ctx.clearRect(0, 0, w, h);

    // Deep space background
    ctx.fillStyle = '#080d1a';
    ctx.fillRect(0, 0, w, h);

    // Earth drawing
    ctx.save();
    // Atmospheric glow
    const glow = ctx.createRadialGradient(cx, cy, EARTH_PIXEL_RADIUS * 0.9, cx, cy, EARTH_PIXEL_RADIUS * 1.45);
    glow.addColorStop(0, 'rgba(59, 130, 246, 0.45)');
    glow.addColorStop(1, 'rgba(59, 130, 246, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, EARTH_PIXEL_RADIUS * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // Planet Earth sphere
    const earthGrad = ctx.createRadialGradient(cx - 14, cy - 14, 8, cx, cy, EARTH_PIXEL_RADIUS);
    earthGrad.addColorStop(0, '#60a5fa');
    earthGrad.addColorStop(0.5, '#2563eb');
    earthGrad.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = earthGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, EARTH_PIXEL_RADIUS, 0, Math.PI * 2);
    ctx.fill();

    // Continents
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.ellipse(cx - 12, cy - 8, 18, 12, Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 15, cy + 16, 15, 10, -Math.PI / 6, 0, Math.PI * 2);
    ctx.fill();

    // Earth Center Point
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Base orbit pixel radius at altitude
    const r0 = getBasePixelR(altitudeKm, w, h);
    const k = speedFactor;

    // 1. Draw Reference Circular Orbit (Dashed subtle blue)
    ctx.save();
    ctx.strokeStyle = 'rgba(147, 197, 253, 0.3)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 2. Draw Actual Orbit Trajectory Line (Mathematically exact)
    ctx.save();
    let trajectoryColor = '#10b981';
    if (k >= 1.414) trajectoryColor = '#a855f7';
    else if (k < 1.0) {
      const r_peri = r0 * (k * k) / (2.0 - k * k);
      trajectoryColor = r_peri <= EARTH_PIXEL_RADIUS ? '#ef4444' : '#0284c7';
    } else if (k > 1.02) {
      trajectoryColor = '#3b82f6';
    }

    ctx.strokeStyle = trajectoryColor;
    ctx.lineWidth = 2;
    ctx.beginPath();

    const maxSteps = 180;
    let started = false;
    for (let i = 0; i <= maxSteps; i++) {
      const th = (i / maxSteps) * Math.PI * 2;
      const r_val = calculateKeplerR(th, r0, k);

      if (k < 1.0 && r_val < EARTH_PIXEL_RADIUS - 2) {
        continue;
      }
      if (k >= 1.414 && r_val > Math.max(w, h)) {
        continue;
      }

      const px = cx + r_val * Math.cos(th);
      const py = cy + r_val * Math.sin(th);

      if (!started) {
        ctx.moveTo(px, py);
        started = true;
      } else {
        ctx.lineTo(px, py);
      }
    }
    if (k < 1.414 && started) {
      const r_start = calculateKeplerR(0, r0, k);
      ctx.lineTo(cx + r_start, cy);
    }
    ctx.stroke();
    ctx.restore();

    // 3. Update Satellite Position along this exact Kepler trajectory
    const currentR = calculateKeplerR(currentAngle, r0, k);

    // Check impact condition
    if (k < 1.0 && currentR <= EARTH_PIXEL_RADIUS + 1.5) {
      hasImpacted = true;
    }

    if (isPlaying && !hasImpacted) {
      // Significantly reduced rotation speed (calm, steady, easily observable)
      // Kepler's 2nd law: dTheta / dt = constant / r^2
      const baseSpeedConst = 0.0035;
      const dTheta = baseSpeedConst * (r0 / Math.max(EARTH_PIXEL_RADIUS, currentR)) * k;
      currentAngle += dTheta;

      if (currentAngle > Math.PI * 2) {
        currentAngle -= Math.PI * 2;
      }
    }

    const satX = cx + currentR * Math.cos(currentAngle);
    const satY = cy + currentR * Math.sin(currentAngle);

    // Trail
    if (isPlaying && !hasImpacted) {
      trail.push({ x: satX, y: satY });
      if (trail.length > 55) trail.shift();
    }

    // Draw Trail
    if (trail.length > 1) {
      ctx.save();
      for (let i = 0; i < trail.length - 1; i++) {
        ctx.beginPath();
        ctx.moveTo(trail[i].x, trail[i].y);
        ctx.lineTo(trail[i + 1].x, trail[i + 1].y);
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.15 + (i / trail.length) * 0.7})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      ctx.restore();
    }

    // If impacted, draw impact marker
    if (hasImpacted) {
      ctx.save();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(satX, satY, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fee2e2';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = 'bold 13px Sarabun, sans-serif';
      ctx.fillStyle = '#fca5a5';
      ctx.fillText('💥 ตกกระทบผิวโลก', satX + 12, satY - 6);
      ctx.restore();
    }

    // Draw Satellite Body
    ctx.save();
    ctx.translate(satX, satY);
    ctx.rotate(currentAngle + Math.PI / 2);

    // Solar panels
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(-20, -4, 11, 8);
    ctx.fillRect(9, -4, 11, 8);
    // Center Body
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-6, -6, 12, 12);
    ctx.fillStyle = hasImpacted ? '#ef4444' : '#10b981';
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Draw Force & Velocity Vectors (only if not crashed)
    if (!hasImpacted) {
      ctx.save();
      // 1. Gravitational Force F_G Vector (strictly toward Earth center - RED)
      const fgAngle = Math.atan2(cy - satY, cx - satX);
      const fgLen = 42;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(satX, satY);
      ctx.lineTo(satX + fgLen * Math.cos(fgAngle), satY + fgLen * Math.sin(fgAngle));
      ctx.stroke();
      drawArrowHead(ctx, satX + fgLen * Math.cos(fgAngle), satY + fgLen * Math.sin(fgAngle), fgAngle, '#ef4444');

      // Label F_G
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 12px Sarabun, sans-serif';
      ctx.fillText('F_G (แรงสู่ศูนย์กลาง)', satX + (fgLen + 8) * Math.cos(fgAngle), satY + (fgLen + 8) * Math.sin(fgAngle));

      // 2. Velocity v Vector (tangent - GREEN)
      const delta = 0.01;
      const r_next = calculateKeplerR(currentAngle + delta, r0, k);
      const x_next = cx + r_next * Math.cos(currentAngle + delta);
      const y_next = cy + r_next * Math.sin(currentAngle + delta);
      const vAngle = Math.atan2(y_next - satY, x_next - satX);
      const vLen = 38 * k;

      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(satX, satY);
      ctx.lineTo(satX + vLen * Math.cos(vAngle), satY + vLen * Math.sin(vAngle));
      ctx.stroke();
      drawArrowHead(ctx, satX + vLen * Math.cos(vAngle), satY + vLen * Math.sin(vAngle), vAngle, '#10b981');

      // Label v
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 12px Sarabun, sans-serif';
      ctx.fillText('v (ความเร็ววงโคจร)', satX + (vLen + 8) * Math.cos(vAngle), satY + (vLen + 8) * Math.sin(vAngle));
      ctx.restore();
    }

    animId = requestAnimationFrame(render);
  }

  render();
}

/* ==========================================================================
   Simulation 2: Magnetic Field Visualizer & Right-Hand Rule
   ========================================================================== */
function initMagneticFieldSimulation() {
  const canvas = document.getElementById('magneticCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const currentSlider = document.getElementById('magCurrent');
  const currentVal = document.getElementById('magCurrentVal');
  const typeBtns = document.querySelectorAll('.mag-type-btn');
  const readBStrength = document.getElementById('readMagB');
  const readDirection = document.getElementById('readMagDir');

  let conductorType = 'wire'; // 'wire', 'loop', 'solenoid'
  let currentAmps = 5; // -10 to +10

  // Interactive Compass Position
  let compassX = 220;
  let compassY = 160;
  let isDraggingCompass = false;

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  typeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      typeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      conductorType = btn.dataset.type;
      updateCalculations();
    });
  });

  currentSlider.addEventListener('input', () => {
    currentAmps = parseFloat(currentSlider.value);
    currentVal.textContent = (currentAmps > 0 ? '+' : '') + currentAmps.toFixed(1) + ' A';
    updateCalculations();
  });

  // Mouse & Touch Interaction for Compass
  function handlePointer(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX || (e.touches && e.touches[0].clientX);
    const clientY = e.clientY || (e.touches && e.touches[0].clientY);
    if (clientX && clientY) {
      compassX = clientX - rect.left;
      compassY = clientY - rect.top;
      updateCalculations();
    }
  }

  canvas.addEventListener('mousedown', (e) => {
    isDraggingCompass = true;
    handlePointer(e);
  });
  window.addEventListener('mousemove', (e) => {
    if (isDraggingCompass) handlePointer(e);
  });
  window.addEventListener('mouseup', () => { isDraggingCompass = false; });

  canvas.addEventListener('touchstart', (e) => {
    isDraggingCompass = true;
    handlePointer(e);
  }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (isDraggingCompass) handlePointer(e);
  }, { passive: true });
  window.addEventListener('touchend', () => { isDraggingCompass = false; });

  function calculateBField(px, py, cx, cy) {
    const dx = px - cx;
    const dy = py - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (conductorType === 'wire') {
      // B = mu0 * I / (2 * pi * r), tangent to circle
      if (dist < 10) return { bx: 0, by: 0, magnitude: 0, angle: 0 };
      const strength = (Math.abs(currentAmps) / dist) * 40;
      // Tangent vector
      const sign = currentAmps >= 0 ? 1 : -1;
      const angle = Math.atan2(dy, dx) + (sign * Math.PI / 2);
      return {
        bx: strength * Math.cos(angle),
        by: strength * Math.sin(angle),
        magnitude: strength,
        angle: angle
      };
    } else if (conductorType === 'loop') {
      // Magnetic dipole field
      const sign = currentAmps >= 0 ? 1 : -1;
      const strength = (Math.abs(currentAmps) / Math.max(30, dist)) * 30;
      const angle = Math.atan2(dy * 0.5, dx) + (sign * Math.PI / 2);
      return {
        bx: strength * Math.cos(angle),
        by: strength * Math.sin(angle),
        magnitude: strength,
        angle: angle
      };
    } else {
      // Solenoid: inside is uniform along X, outside loops back
      const sign = currentAmps >= 0 ? 1 : -1;
      const insideLength = 120;
      const insideRadius = 45;
      const isInside = Math.abs(dx) < insideLength / 2 && Math.abs(dy) < insideRadius;
      let angle = 0;
      let strength = 0;
      if (isInside) {
        angle = sign > 0 ? 0 : Math.PI;
        strength = Math.abs(currentAmps) * 2.2;
      } else {
        angle = Math.atan2(dy, dx) + (sign * Math.PI / 2);
        strength = (Math.abs(currentAmps) / (dist * 0.8)) * 25;
      }
      return {
        bx: strength * Math.cos(angle),
        by: strength * Math.sin(angle),
        magnitude: strength,
        angle: angle
      };
    }
  }

  function updateCalculations() {
    const w = canvas.getBoundingClientRect().width;
    const h = canvas.getBoundingClientRect().height;
    const b = calculateBField(compassX, compassY, w / 2, h / 2);

    if (readBStrength) {
      readBStrength.textContent = (b.magnitude * 0.12).toFixed(2) + ' mT';
    }
    if (readDirection) {
      if (currentAmps === 0) {
        readDirection.textContent = 'ไม่มีสนามแม่เหล็ก (I = 0)';
      } else if (conductorType === 'wire') {
        readDirection.textContent = currentAmps > 0 ? 'วนทวนเข็มนาฬิกา (CCW)' : 'วนตามเข็มนาฬิกา (CW)';
      } else {
        readDirection.textContent = currentAmps > 0 ? 'ขั้วเหนืออยู่ทางขวา (N→)' : 'ขั้วเหนืออยู่ทางซ้าย (←N)';
      }
    }
  }

  function render() {
    const w = canvas.getBoundingClientRect().width;
    const h = canvas.getBoundingClientRect().height;
    const cx = w / 2;
    const cy = h / 2;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    // Draw Magnetic Field Grid Lines
    ctx.save();
    if (conductorType === 'wire') {
      const radii = [35, 65, 100, 140, 185];
      radii.forEach(r => {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();

        // Direction arrows on circles
        if (Math.abs(currentAmps) > 0.2) {
          const sign = currentAmps > 0 ? 1 : -1;
          for (let a = 0; a < Math.PI * 2; a += Math.PI / 2) {
            const ax = cx + r * Math.cos(a);
            const ay = cy + r * Math.sin(a);
            const tangentAngle = a + (sign * Math.PI / 2);
            drawArrowHead(ctx, ax, ay, tangentAngle, 'rgba(56, 189, 248, 0.7)');
          }
        }
      });

      // Straight Conductor Symbol at center (cross or dot)
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.fillStyle = '#334155';
      ctx.fill();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (currentAmps > 0) {
        ctx.fillStyle = '#10b981';
        ctx.fillText('⊙', cx, cy); // current out of page
        ctx.font = '12px Sarabun, sans-serif';
        ctx.fillText('กระแสพุ่งออก (⊙)', cx, cy + 32);
      } else if (currentAmps < 0) {
        ctx.fillStyle = '#ef4444';
        ctx.fillText('⊗', cx, cy); // current into page
        ctx.font = '12px Sarabun, sans-serif';
        ctx.fillText('กระแสพุ่งเข้า (⊗)', cx, cy + 32);
      } else {
        ctx.fillText('0', cx, cy);
      }

    } else if (conductorType === 'loop') {
      // Circular loop
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 120, 50, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Field lines looping through center
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1.5;
      [-70, 0, 70].forEach(offset => {
        ctx.beginPath();
        ctx.ellipse(cx + offset, cy, 35, 110, 0, 0, Math.PI * 2);
        ctx.stroke();
      });

    } else if (conductorType === 'solenoid') {
      // Solenoid coils
      const numCoils = 7;
      const startX = cx - 100;
      const step = 200 / (numCoils - 1);
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 5;

      for (let i = 0; i < numCoils; i++) {
        ctx.beginPath();
        ctx.ellipse(startX + i * step, cy, 12, 45, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Internal uniform field lines
      if (Math.abs(currentAmps) > 0.2) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        [-20, 0, 20].forEach(offsetY => {
          ctx.beginPath();
          ctx.moveTo(cx - 140, cy + offsetY);
          ctx.lineTo(cx + 140, cy + offsetY);
          ctx.stroke();
          const sign = currentAmps > 0 ? 1 : -1;
          const arrowDir = sign > 0 ? 0 : Math.PI;
          drawArrowHead(ctx, cx + (sign > 0 ? 60 : -60), cy + offsetY, arrowDir, '#38bdf8');
        });
      }

      // Poles indicator
      ctx.font = 'bold 16px Sarabun, sans-serif';
      ctx.fillStyle = currentAmps > 0 ? '#1d4ed8' : '#dc2626';
      ctx.fillText(currentAmps > 0 ? 'ขั้วใต้ [S]' : 'ขั้วเหนือ [N]', cx - 130, cy + 65);
      ctx.fillStyle = currentAmps > 0 ? '#dc2626' : '#1d4ed8';
      ctx.fillText(currentAmps > 0 ? 'ขั้วเหนือ [N]' : 'ขั้วใต้ [S]', cx + 70, cy + 65);
    }
    ctx.restore();

    // Draw Interactive Compass
    ctx.save();
    const bField = calculateBField(compassX, compassY, cx, cy);
    ctx.translate(compassX, compassY);

    // Compass Housing
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Rotate needle to B field direction
    ctx.rotate(bField.angle);

    // North Needle (Red)
    ctx.beginPath();
    ctx.moveTo(0, -17);
    ctx.lineTo(6, 0);
    ctx.lineTo(-6, 0);
    ctx.closePath();
    ctx.fillStyle = '#ef4444';
    ctx.fill();

    // South Needle (Blue)
    ctx.beginPath();
    ctx.moveTo(0, 17);
    ctx.lineTo(6, 0);
    ctx.lineTo(-6, 0);
    ctx.closePath();
    ctx.fillStyle = '#3b82f6';
    ctx.fill();

    // Center pivot
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.restore();

    // Compass Label instruction
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.font = '12px Sarabun, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('💡 คลิกหรือลากเมาส์/สัมผัส เพื่อย้ายตำแหน่งเข็มทิศสำรวจสนามแม่เหล็ก', 16, h - 16);

    requestAnimationFrame(render);
  }

  updateCalculations();
  render();
}

/* ==========================================================================
   Simulation 3: Lorentz Force Deflection Simulator
   ========================================================================== */
function initLorentzSimulation() {
  const canvas = document.getElementById('lorentzCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Controls
  const bSlider = document.getElementById('lorentzB');
  const vSlider = document.getElementById('lorentzV');
  const bVal = document.getElementById('lorentzBVal');
  const vVal = document.getElementById('lorentzVVal');
  const particleBtns = document.querySelectorAll('.particle-type-btn');
  const bDirBtn = document.getElementById('lorentzBDirBtn');
  const fireBtn = document.getElementById('lorentzFireBtn');
  const resetBtn = document.getElementById('lorentzResetBtn');

  // Readouts
  const readForce = document.getElementById('readLorentzForce');
  const readRadius = document.getElementById('readLorentzRadius');
  const readPeriod = document.getElementById('readLorentzPeriod');

  let particleType = 'proton'; // proton, electron, alpha, neutron
  let bMagnitude = 1.0; // Tesla
  let bDirection = 1; // 1 = Into Page (⊗), -1 = Out of Page (⊙)
  let speedKmS = 500; // km/s

  let particles = [];
  let animId = null;

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  const PARTICLE_SPECS = {
    proton: { q: 1, m: 1.0, color: '#ef4444', label: 'โปรตอน (p⁺)' },
    electron: { q: -1, m: 0.15, color: '#3b82f6', label: 'อิเล็กตรอน (e⁻)' },
    alpha: { q: 2, m: 4.0, color: '#f59e0b', label: 'แอลฟา (α²⁺)' },
    neutron: { q: 0, m: 1.0, color: '#94a3b8', label: 'นิวตรอน (n⁰)' }
  };

  particleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      particleBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      particleType = btn.dataset.particle;
      updateCalculations();
      spawnParticle();
    });
  });

  bSlider.addEventListener('input', () => {
    bMagnitude = parseFloat(bSlider.value);
    bVal.textContent = bMagnitude.toFixed(1) + ' T';
    updateCalculations();
  });

  vSlider.addEventListener('input', () => {
    speedKmS = parseFloat(vSlider.value);
    vVal.textContent = Number(speedKmS).toLocaleString() + ' km/s';
    updateCalculations();
  });

  bDirBtn.addEventListener('click', () => {
    bDirection *= -1;
    bDirBtn.textContent = bDirection === 1 ? 'พุ่งเข้าจอ ⊗' : 'พุ่งออกจอ ⊙';
    updateCalculations();
  });

  fireBtn.addEventListener('click', spawnParticle);
  resetBtn.addEventListener('click', () => {
    particles = [];
  });

  function updateCalculations() {
    const spec = PARTICLE_SPECS[particleType];
    const q_coulomb = spec.q * 1.6e-19;
    const v_ms = speedKmS * 1000;
    const f_newtons = Math.abs(q_coulomb) * v_ms * bMagnitude; // sin(90) = 1

    let radiusM = 0;
    let periodS = 0;
    if (spec.q !== 0 && bMagnitude > 0) {
      const m_kg = spec.m * 1.67e-27;
      radiusM = (m_kg * v_ms) / (Math.abs(q_coulomb) * bMagnitude);
      periodS = (2 * Math.PI * m_kg) / (Math.abs(q_coulomb) * bMagnitude);
    }

    if (readForce) readForce.textContent = spec.q === 0 ? '0 N' : (f_newtons * 1e14).toFixed(2) + ' × 10⁻¹⁴ N';
    if (readRadius) readRadius.textContent = spec.q === 0 ? '∞ (เส้นตรง)' : (radiusM * 100).toFixed(2) + ' cm';
    if (readPeriod) readPeriod.textContent = spec.q === 0 ? '-' : (periodS * 1e9).toFixed(2) + ' ns';
  }

  function spawnParticle() {
    const rect = canvas.getBoundingClientRect();
    const startY = rect.height / 2;
    const spec = PARTICLE_SPECS[particleType];

    particles.push({
      x: 30,
      y: startY,
      vx: (speedKmS / 300) * 2.2,
      vy: 0,
      q: spec.q,
      m: spec.m,
      color: spec.color,
      trail: [],
      alive: true
    });
  }

  function render() {
    const w = canvas.getBoundingClientRect().width;
    const h = canvas.getBoundingClientRect().height;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, w, h);

    // Magnetic Chamber Grid
    ctx.save();
    const chamberLeft = 120;
    const chamberRight = w - 20;
    const chamberTop = 20;
    const chamberBottom = h - 20;

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(chamberLeft, chamberTop, chamberRight - chamberLeft, chamberBottom - chamberTop);

    // B-field glyphs
    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const glyph = bDirection === 1 ? '⊗' : '⊙';
    for (let x = chamberLeft + 30; x < chamberRight; x += 45) {
      for (let y = chamberTop + 30; y < chamberBottom; y += 40) {
        ctx.fillText(glyph, x, y);
      }
    }
    ctx.restore();

    // Injector Gun
    ctx.fillStyle = '#334155';
    ctx.fillRect(10, h / 2 - 12, 100, 24);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(100, h / 2 - 8, 12, 16);

    // Update and draw particles
    particles.forEach(p => {
      if (!p.alive) return;

      // Inside magnetic field?
      if (p.x >= chamberLeft) {
        // F = q (v x B)
        // With v in plane and B perpendicular, a_perp = q * v * B / m
        const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        const forceMag = p.q * speed * (bMagnitude * 0.05) * bDirection;
        const ax = -forceMag * (p.vy / speed) / p.m;
        const ay = forceMag * (p.vx / speed) / p.m;

        p.vx += ax;
        p.vy += ay;
      }

      p.x += p.vx;
      p.y += p.vy;

      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 120) p.trail.shift();

      // Bounds check
      if (p.x > w + 20 || p.x < 0 || p.y > h + 20 || p.y < 0) {
        p.alive = false;
      }

      // Draw Trail
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < p.trail.length; i++) {
        if (i === 0) ctx.moveTo(p.trail[i].x, p.trail[i].y);
        else ctx.lineTo(p.trail[i].x, p.trail[i].y);
      }
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();

      // Draw Particle Head
      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 10;
      ctx.fill();

      // Vectors at head if inside chamber
      if (p.x >= chamberLeft && p.q !== 0) {
        const velAngle = Math.atan2(p.vy, p.vx);
        // Velocity vector (green)
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + 28 * Math.cos(velAngle), p.y + 28 * Math.sin(velAngle));
        ctx.stroke();

        // Magnetic force vector (red, perpendicular to v)
        const forceAngle = velAngle + (p.q * bDirection > 0 ? -Math.PI / 2 : Math.PI / 2);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + 28 * Math.cos(forceAngle), p.y + 28 * Math.sin(forceAngle));
        ctx.stroke();
      }
      ctx.restore();
    });

    // Remove dead particles
    particles = particles.filter(p => p.alive);

    requestAnimationFrame(render);
  }

  updateCalculations();
  spawnParticle();
  render();
}

function drawArrowHead(ctx, x, y, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-7, -4);
  ctx.lineTo(-7, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/* ==========================================================================
   Quiz Engine: 2 Distinct Sets x 10 Questions = 20 Full Questions
   1 Question per screen, Instant step-by-step Thai Feedback, Final Summary
   ========================================================================== */
const QUIZ_SETS = {
  1: [
    {
      id: 1,
      question: "ตามกฎความโน้มถ่วงสากลของนิวตัน เมื่อพิจารณาแรงดึงดูดระหว่างโลกกับดวงจันทร์ ข้อใดถูกต้องตามกฎการเคลื่อนที่ข้อที่ 3 ของนิวตัน?",
      options: [
        "โลกมีมวลมากกว่า จึงดึงดูดดวงจันทร์ด้วยแรงที่มีขนาดมากกว่าที่ดวงจันทร์ดึงดูดโลก",
        "แรงดึงดูดที่โลกกระทำต่อดวงจันทร์ และแรงที่ดวงจันทร์กระทำต่อโลกมีขนาดเท่ากัน และมีทิศทางตรงข้ามกันเสมอ",
        "ดวงจันทร์ดึงดูดโลกด้วยแรงที่มากกว่า เนื่องจากดวงจันทร์เคลื่อนที่โคจรรอบโลก",
        "แรงดึงดูดระหว่างทั้งสองจะเกิดขึ้นเฉพาะเมื่อดวงจันทร์เคลื่อนที่เข้าใกล้โลกมากที่สุดเท่านั้น"
      ],
      correctIndex: 1,
      explanation: "ตามกฎความโน้มถ่วงสากล $F = G\\frac{m_1 m_2}{r^2}$ แรงดึงดูดระหว่างมวลสองก้อนจัดเป็น 'แรงคู่กิริยา-ปฏิกิริยา' (Action-Reaction Pair) ตามกฎการเคลื่อนที่ข้อที่ 3 ของนิวตัน ดังนั้นแม้ว่าโลกจะมีมวลมากกว่าดวงจันทร์มหาศาล แรงที่โลกดึงดูดดวงจันทร์ ($\overset{\rightharpoonup}{F}_{EM}$) และแรงที่ดวงจันทร์ดึงดูดโลก ($\overset{\rightharpoonup}{F}_{ME}$) จะมีขนาดเท่ากันทุกประการ แต่มีทิศทางตรงกันข้ามกันเสมอ"
    },
    {
      id: 2,
      question: "ดาวเทียม A โคจรที่ระดับความสูง 500 กิโลเมตรจากผิวโลก ขณะที่ดาวเทียม B โคจรที่ระดับความสูง 35,786 กิโลเมตร (วงโคจรค้างฟ้า) ข้อใดเปรียบเทียบอัตราเร็วในการโคจรได้ถูกต้อง?",
      options: [
        "ดาวเทียม A โคจรด้วยอัตราเร็วสูงกว่าดาวเทียม B",
        "ดาวเทียม B โคจรด้วยอัตราเร็วสูงกว่าดาวเทียม A เพราะอยู่ไกลกว่า",
        "ดาวเทียมทั้งสองดวงโคจรด้วยอัตราเร็วเท่ากันพอดี",
        "ไม่สามารถเปรียบเทียบได้จนกว่าจะทราบมวลของดาวเทียมแต่ละดวง"
      ],
      correctIndex: 0,
      explanation: "จากสมการความเร็ววงโคจร $v = \\sqrt{\\frac{GM}{r}}$ (เมื่อ $r = R + h$) จะเห็นว่าอัตราเร็ววงโคจรแปรผกผันกับรากที่สองของระยะห่างจากจุดศูนย์กลางโลก ($v \\propto \\frac{1}{\\sqrt{r}}$) ดังนั้นดาวเทียม A ซึ่งอยู่วงโคจรต่ำกว่า (r น้อยกว่า) จะต้องโคจรด้วยอัตราเร็วสูงกว่าดาวเทียม B เพื่อให้แรงสู่ศูนย์กลางสมดุลกับแรงโน้มถ่วงของโลก"
    },
    {
      id: 3,
      question: "ในการให้สารน้ำทางหลอดเลือดดำ (IV Drip) แก่ผู้ป่วย เหตุใดพยาบาลจึงจำเป็นต้องแขวนขวดน้ำเกลือให้อยู่สูงกว่าระดับหัวใจหรือตำแหน่งที่แทงเข็ม?",
      options: [
        "เพื่อให้อากาศภายนอกดันน้ำเกลือลงมาอย่างรวดเร็ว",
        "เพื่ออาศัยแรงโน้มถ่วงสร้างความดันของลำของเหลว (Hydrostatic Pressure) ให้ชนะความดันเลือดดำ",
        "เพื่อป้องกันไม่ให้สารน้ำเกิดการตกตะกอนภายในถุง",
        "เพื่อให้ตัวยาเกิดการแตกตัวเป็นไอออนเมื่อสัมผัสกับแรงโน้มถ่วงโลก"
      ],
      correctIndex: 1,
      explanation: "ความดันของของเหลวในแนวดิ่งแปรผันตรงกับความสูงตามสมการ $P = \\rho g h$ เมื่อแขวนถุงน้ำเกลือให้สูงขึ้น ความดันเนื่องจากน้ำหนักของลำสารน้ำภายใต้แรงโน้มถ่วง ($g$) จะเพิ่มสูงขึ้นจนสามารถเอาชนะความดันของเลือดภายในหลอดเลือดดำของผู้ป่วยได้ สารน้ำจึงไหลเข้าสู่กระแสเลือดได้อย่างสม่ำเสมอโดยไม่ต้องพึ่งพาปั๊มไฟฟ้า"
    },
    {
      id: 4,
      question: "ฮานส์ คริสเตียน เออร์สเตด ค้นพบปรากฏการณ์ใดในปี พ.ศ. 2363 ซึ่งเป็นจุดเริ่มต้นของวิชาแม่เหล็กไฟฟ้า?",
      options: [
        "แม่เหล็กสามารถดึงดูดโลหะทองแดงได้เมื่อได้รับความร้อนสูง",
        "เมื่อมีกระแสไฟฟ้าไหลผ่านเส้นลวดตัวนำ จะทำให้เกิดสนามแม่เหล็กรอบเส้นลวดนั้น",
        "การเหนี่ยวนำขดลวดในสนามแม่เหล็กทำให้เกิดกระแสไฟฟ้ากระแสสลับ",
        "แสงเป็นคลื่นแม่เหล็กไฟฟ้าชนิดหนึ่งที่มีความเร็วคงที่"
      ],
      correctIndex: 1,
      explanation: "เออร์สเตดค้นพบโดยบังเอิญขณะทำการทดลองในห้องเรียนว่า เมื่อต่อกระแสไฟฟ้าให้ไหลผ่านเส้นลวดตัวนำ เข็มทิศที่วางอยู่ใกล้เคียงจะเกิดการเบนออกจากแนวทิศเหนือ-ใต้เดิม แสดงให้เห็นอย่างชัดเจนว่า 'กระแสไฟฟ้าทำให้เกิดสนามแม่เหล็กรอบเส้นลวดตัวนำ'"
    },
    {
      id: 5,
      question: "หากมีเส้นลวดตัวนำวางตัวในแนวดิ่ง และมีกระแสไฟฟ้าไหลจากล่างขึ้นบน ทิศทางของสนามแม่เหล็กรอบเส้นลวดเมื่อมองจากด้านบนลงมาจะเป็นอย่างไร?",
      options: [
        "วนตามเข็มนาฬิกา (Clockwise)",
        "วนทวนเข็มนาฬิกา (Counter-clockwise)",
        "พุ่งออกจากเส้นลวดในแนวรัศมีตรง",
        "พุ่งเข้าหาเส้นลวดในแนวรัศมีตรง"
      ],
      correctIndex: 1,
      explanation: "ตามกฎมือขวาสำหรับลวดตัวนำตรง ให้นิ้วหัวแม่มือชี้ตามทิศทางของกระแสไฟฟ้า (ชี้ขึ้น) ปลายนิ้วทั้งสี่ที่กำรอบเส้นลวดจะวนชี้ทิศของสนามแม่เหล็ก เมื่อมองจากด้านบนลงมา ปลายนิ้วทั้งสี่จะวนในทิศ 'ทวนเข็มนาฬิกา' (Counter-clockwise)"
    },
    {
      id: 6,
      question: "ข้อใดอธิบายลักษณะของสนามแม่เหล็ก 'ภายใน' แกนของขดลวดโซเลนอยด์ที่มีกระแสไฟฟ้าผ่านได้ถูกต้องที่สุด?",
      options: [
        "มีค่าเป็นศูนย์ตลอดทั้งแกนของขดลวด",
        "มีความสม่ำเสมอและเส้นสนามแม่เหล็กเรียงตัวขนานกันอย่างหนาแน่นในแนวแกน",
        "มีทิศทางวนเป็นวงกลมล้อมรอบแกนกลาง",
        "มีความเข้มสูงสุดเฉพาะที่บริเวณกึ่งกลางภายนอกขดลวดเท่านั้น"
      ],
      correctIndex: 1,
      explanation: "ภายในขดลวดโซเลนอยด์ สนามแม่เหล็กที่เกิดจากแต่ละวงลวดจะรวมกันแบบเสริม ทำให้เส้นสนามแม่เหล็กภายในมีลักษณะขนานกันอย่างเป็นระเบียบ มีความสม่ำเสมอเกือบตลอดความยาว และมีพฤติกรรมเสมือนแท่งแม่เหล็กที่มีขั้วเหนือและขั้วใต้อยู่ที่ปลายแต่ละข้าง"
    },
    {
      id: 7,
      question: "ถ้ายิงอนุภาคโปรตอนเข้าไปในบริเวณที่มีสนามแม่เหล็กสม่ำเสมอในทิศ 'ขนาน' กับแนวเส้นสนามแม่เหล็ก อนุภาคโปรตอนจะมีแนวทางการเคลื่อนที่อย่างไร?",
      options: [
        "เบี่ยงเบนเป็นแนวโค้งวงกลม",
        "เคลื่อนที่ต่อไปเป็นแนวเส้นตรงด้วยความเร็วคงตัวเดิม เพราะไม่มีแรงแม่เหล็กกระทำ",
        "เคลื่อนที่ช้าลงเรื่อย ๆ จนกระทั่งหยุดนิ่ง",
        "เลี้ยวกลับทิศทางการเคลื่อนที่ 180 องศาในทันที"
      ],
      correctIndex: 1,
      explanation: "จากสมการแรงแม่เหล็กกระทำต่อประจุ $F = |q| v B \\sin\\theta$ เมื่อทิศความเร็ว $\\overset{\\rightharpoonup}{v}$ ขนานกับสนามแม่เหล็ก $\\overset{\\rightharpoonup}{B}$ มุม $\\theta = 0^\\circ$ หรือ $180^\\circ$ ทำให้ $\\sin\\theta = 0$ ส่งผลให้แรงแม่เหล็ก $F = 0$ เมื่อไม่มีแรงภายนอกมากระทำ อนุภาคจึงเคลื่อนที่แนวเส้นตรงด้วยความเร็วคงที่ตามกฎข้อที่ 1 ของนิวตัน"
    },
    {
      id: 8,
      question: "เมื่อยิงลำอนุภาคอิเล็กตรอน (ประจุลบ) จากซ้ายไปขวา เข้าไปในสนามแม่เหล็กที่มีทิศพุ่งเข้าตั้งฉากกับระนาบกระดาษ ลำอิเล็กตรอนจะเบี่ยงเบนไปทางใด?",
      options: [
        "เบี่ยงเบนโค้งขึ้นด้านบน",
        "เบี่ยงเบนโค้งลงด้านล่าง",
        "เบี่ยงเบนพุ่งออกจากหน้ากระดาษ",
        "ไม่เบี่ยงเบนเลย เคลื่อนที่ตรงต่อไป"
      ],
      correctIndex: 1,
      explanation: "ใช้กฎมือขวา: นิ้วชี้ชี้ตามความเร็ว $\\overset{\\rightharpoonup}{v}$ (ไปทางขวา), นิ้วกลางชี้ตามสนาม $\\overset{\\rightharpoonup}{B}$ (พุ่งเข้ากระดาษ) สำหรับประจุบวก นิ้วหัวแม่มือจะชี้ขึ้นด้านบน แต่เนื่องจากอิเล็กตรอนมีประจุลบ ($-e$) ทิศทางของแรงแม่เหล็ก $\\overset{\\rightharpoonup}{F}$ จะตรงกันข้ามกับนิ้วหัวแม่มือ คือชี้ 'ลงด้านล่าง' ทำให้ลำอิเล็กตรอนเบนโค้งลง"
    },
    {
      id: 9,
      question: "หากมีลวดตัวนำยาวสองเส้นวางขนานกันในระยะห่างหนึ่ง เมื่อให้กระแสไฟฟ้าไหลผ่านลวดทั้งสองใน 'ทิศทางตรงกันข้าม' จะเกิดผลอย่างไร?",
      options: [
        "ลวดทั้งสองเส้นจะดูดเข้าหากัน",
        "ลวดทั้งสองเส้นจะผลักออกจากกัน",
        "ไม่เกิดแรงกระทำต่อกันเนื่องจากสนามแม่เหล็กหักล้างกันหมด",
        "ลวดทั้งสองเส้นจะหมุนวนรอบจุดกึ่งกลาง"
      ],
      correctIndex: 1,
      explanation: "เมื่อกระแสไฟฟ้าไหลในทิศทางตรงกันข้าม สนามแม่เหล็กที่แต่ละลวดสร้างขึ้นในบริเวณระหว่างกลางจะมีทิศทางเสริมกัน ทำให้เกิดความหนาแน่นสนามสูงและสร้างแรงแม่เหล็กผลักลวดทั้งสองออกจากกัน (จำง่าย: 'กระแสทิศเดียวกันดูดกัน กระแสสวนทางกันผลักกัน')"
    },
    {
      id: 10,
      question: "ลูกเหล็กมวล 5 กิโลกรัม กับก้อนหินมวล 1 กิโลกรัม ถูกปล่อยให้ตกอย่างอิสระจากความสูงเท่ากันในหลอดสุญญากาศใกล้ผิวโลก ข้อใดถูกต้อง?",
      options: [
        "ลูกเหล็กตกถึงพื้นก่อนเพราะมีน้ำหนักมากกว่า",
        "ก้อนหินตกถึงพื้นก่อนเพราะมีมวลน้อยกว่าจึงมีความเฉื่อยน้อย",
        "วัตถุทั้งสองตกถึงพื้นพร้อมกันด้วยความเร่งเท่ากัน คือความเร่งโน้มถ่วง g",
        "ไม่สามารถสรุปได้จนกว่าจะทราบความหนาแน่นของวัตถุ"
      ],
      correctIndex: 2,
      explanation: "จากกฎข้อที่ 2 ของนิวตัน $F = ma$ เมื่อแรงเดียวที่กระทำคือน้ำหนักเนื่องจากแรงโน้มถ่วง $F_G = mg$ จะได้ $mg = ma \\Rightarrow a = g$ จะเห็นว่ามวล $m$ ตัดกันได้ ความเร่งในการตกจึงเท่ากับค่า $g \\approx 9.8\\text{ m/s}^2$ เสมอ ไม่ขึ้นกับมวลหรือขนาดของวัตถุเมื่อไม่มีแรงต้านอากาศ"
    }
  ],

  2: [
    {
      id: 11,
      question: "อุปกรณ์ใดในมอเตอร์ไฟฟ้ากระแสตรง (DC Motor) ที่ทำหน้าที่สลับทิศทางของกระแสไฟฟ้าในขดลวดทุกๆ ครึ่งรอบ เพื่อให้ขดลวดหมุนไปในทิศทางเดิมอย่างต่อเนื่อง?",
      options: [
        "แปรงสัมผัสคาร์บอน (Carbon brushes) เพียงอย่างเดียว",
        "คอมมิวเทเตอร์แบบผ่าซีก (Split-ring commutator)",
        "แท่งแม่เหล็กถาวร (Permanent magnet)",
        "วงแหวนลื่น (Slip rings)"
      ],
      correctIndex: 1,
      explanation: "คอมมิวเทเตอร์แบบผ่าซีก (Split-ring commutator) ทำหน้าที่เป็นสวิตช์เชิงกลที่คอยสลับการต่อขั้วไฟฟ้ากับแปรงสัมผัสทุกครั้งที่ขดลวดหมุนผ่านระนาบตั้งฉาก (ทุก 180 องศา) ทำให้ทิศทางกระแสไฟฟ้าในแต่ละด้านของขดลวดกลับทิศ ส่งผลให้โมเมนต์ของแรงคู่ควบหมุนขดลวดไปในทิศทางเดิมอย่างต่อเนื่อง"
    },
    {
      id: 12,
      question: "หากต้องการเพิ่มอัตราเร็วหรือแรงบิดในการหมุนของมอเตอร์ไฟฟ้ากระแสตรง วิธีการใดต่อไปนี้ 'ไม่ถูกต้อง'?",
      options: [
        "เพิ่มจำนวนรอบของขดลวดตัวนำในมอเตอร์",
        "เพิ่มขนาดของกระแสไฟฟ้าที่ป้อนให้กับขดลวด",
        "ใช้แท่งแม่เหล็กที่มีความเข้มสนามแม่เหล็กสูงขึ้น",
        "สลับขั้วบวกและขั้วลบของแหล่งจ่ายไฟกระแสตรง"
      ],
      correctIndex: 3,
      explanation: "การสลับขั้วไฟฟ้าของแหล่งจ่ายไฟจะส่งผลให้มอเตอร์ 'หมุนกลับทิศทาง' เท่านั้น ไม่ได้ช่วยเพิ่มแรงบิดหรือความเร็วในการหมุน การเพิ่มกำลังของมอเตอร์ทำได้โดยการเพิ่มจำนวนรอบ ($N$), เพิ่มกระแส ($I$), หรือเพิ่มความเข้มสนามแม่เหล็ก ($B$)"
    },
    {
      id: 13,
      question: "ตามกฎการเหนี่ยวนำแม่เหล็กไฟฟ้าของฟาราเดย์ (Faraday's Law) อีเอ็มเอฟเหนี่ยวนำและกระแสเหนี่ยวนำจะเกิดขึ้นได้เมื่อใด?",
      options: [
        "เมื่อวางแท่งแม่เหล็กอยู่นิ่ง ๆ ภายในขดลวดตัวนำเป็นเวลานาน",
        "เมื่อมีฟลักซ์แม่เหล็กที่ตัดผ่านพื้นที่ของขดลวดตัวนำเกิดการเปลี่ยนแปลงตามเวลา",
        "เมื่อสนามแม่เหล็กมีค่าคงที่สม่ำเสมอตลอดเวลา",
        "เมื่อขดลวดทำจากวัสดุที่ไม่นำไฟฟ้าเท่านั้น"
      ],
      correctIndex: 1,
      explanation: "ฟาราเดย์ค้นพบว่าอีเอ็มเอฟเหนี่ยวนำเกิดจาก 'อัตราการเปลี่ยนแปลงของฟลักซ์แม่เหล็กต่อเวลา' ตามสมการ $\\mathcal{E} = -\\frac{\\Delta \\Phi_B}{\\Delta t}$ ตราบใดที่ฟลักซ์แม่เหล็กคงที่ (แม้จะมีความเข้มสูงมาก) ก็จะไม่เกิดอีเอ็มเอฟเหนี่ยวนำ แต่ต้องมีการขยับหรือเปลี่ยนแปลงฟลักซ์แม่เหล็กตัดผ่านขดลวด"
    },
    {
      id: 14,
      question: "ตามกฎของเลนซ์ (Lenz's Law) หากเราเคลื่อนแท่งแม่เหล็กโดยนำ 'ขั้วเหนือ (N)' พุ่งเข้าหาขดลวดตัวนำ ปลายของขดลวดด้านที่หันเข้าหาแม่เหล็กจะเกิดขั้วแม่เหล็กใด?",
      options: [
        "เกิดขั้วเหนือ (N) เพื่อสร้างแรงผลักต้านการเคลื่อนที่เข้าของแท่งแม่เหล็ก",
        "เกิดขั้วใต้ (S) เพื่อสร้างแรงดึงดูดเร่งให้แม่เหล็กเคลื่อนที่เข้าเร็วขึ้น",
        "ไม่เกิดขั้วแม่เหล็กใด ๆ มีเพียงความร้อนเกิดขึ้นเท่านั้น",
        "เกิดขั้วเหนือและใต้สลับกันอย่างรวดเร็วโดยไม่มีแรงกระทำ"
      ],
      correctIndex: 0,
      explanation: "กฎของเลนซ์ระบุว่า 'กระแสไฟฟ้าเหนี่ยวนำจะไหลในทิศทางที่สร้างสนามแม่เหล็กขึ้นมาเพื่อต้านการเปลี่ยนแปลงของฟลักซ์แม่เหล็กที่ทำให้เกิดมัน' เมื่อขั้วเหนือกำลังพุ่งเข้ามา ขดลวดจะสร้าง 'ขั้วเหนือ (N)' ขึ้นมาประจันหน้าเพื่อสร้างแรงผลักต้านไม่ให้แท่งแม่เหล็กเคลื่อนที่เข้ามาใกล้"
    },
    {
      id: 15,
      question: "ข้อแตกต่างสำคัญในการผลิตไฟฟ้าของเครื่องกำเนิดไฟฟ้ากระแสสลับ (AC Alternator) เทียบกับเครื่องกำเนิดไฟฟ้ากระแสตรง (DC Generator) คือข้อใด?",
      options: [
        "เครื่องกำเนิดไฟฟ้ากระแสสลับใช้วงแหวนลื่น (Slip rings) ส่วนกระแสตรงใช้วงแหวนผ่าซีก (Split-ring commutator)",
        "เครื่องกำเนิดไฟฟ้ากระแสสลับไม่ต้องใช้สนามแม่เหล็กในการทำงาน",
        "เครื่องกำเนิดไฟฟ้ากระแสตรงมีประสิทธิภาพพลังงานเป็น 100% เสมอ",
        "เครื่องกำเนิดไฟฟ้ากระแสสลับหมุนขดลวดได้ในทิศทางเดียวเท่านั้น"
      ],
      correctIndex: 0,
      explanation: "เครื่องกำเนิดไฟฟ้ากระแสสลับใช้วงแหวนลื่น (Slip rings) ต่อแยกสองวง ทำให้รูปคลื่นแรงดันไฟฟ้าที่ได้เป็นรูปคลื่นไซน์สลับทิศทางไปมาตามธรรมชาติ ส่วนเครื่องกำเนิดไฟฟ้ากระแสตรงจะใช้วงแหวนผ่าซีก (Split ring) เพื่อสลับขั้วทุกครึ่งรอบ ทำให้ได้กระแสไฟฟ้าที่มีทิศทางเดียวสม่ำเสมอ"
    },
    {
      id: 16,
      question: "หลักการทำงานของเตาแม่เหล็กไฟฟ้า (Induction Cooker) อาศัยปรากฏการณ์ทางฟิสิกส์ข้อใดทำให้เกิดความร้อนขึ้นที่ก้นภาชนะ?",
      options: [
        "การแผ่รังสีอินฟราเรดความเข้มสูงจากขดลวดความร้อนใต้เตา",
        "สนามแม่เหล็กสลับความถี่สูงเหนี่ยวนำให้เกิดกระแสไหลวน (Eddy Currents) ในเนื้อโลหะก้นหม้อ",
        "การเสียดสีของคลื่นไมโครเวฟกับโมเลกุลของน้ำในอาหาร",
        "การแตกตัวของประจุไฟฟ้าสถิตบนหน้าเตาเซรามิก"
      ],
      correctIndex: 1,
      explanation: "ใต้เตาแม่เหล็กไฟฟ้ามีขดลวดเหนี่ยวนำที่ป้อนไฟฟ้ากระแสสลับความถี่สูง (ประมาณ 20-50 kHz) ทำให้เกิดสนามแม่เหล็กที่เปลี่ยนแปลงทิศทางอย่างรวดเร็วทะลุผ่านหน้าเตาเข้าสู่ก้นภาชนะที่เป็นสารแม่เหล็ก (เหล็กหรือสแตนเลส) เหนี่ยวนำให้เกิด 'กระแสไหลวน' (Eddy Current) ความต้านทานไฟฟ้าของก้นภาชนะจะเปลี่ยนพลังงานนี้เป็นความร้อนอย่างรวดเร็ว โดยที่หน้าเตาไม่ได้ร้อนขึ้นเอง"
    },
    {
      id: 17,
      question: "อนุภาคใดในแบบจำลองมาตรฐาน (Standard Model) ที่ทำหน้าที่เป็นอนุภาคสื่อนำ 'แรงเข้ม' (Strong Nuclear Force) ยึดเหนี่ยวควาร์กไว้ด้วยกัน?",
      options: [
        "โฟตอน (Photon)",
        "กลูออน (Gluon)",
        "โบซอน W และ Z (W/Z Bosons)",
        "กราวิตอน (Graviton)"
      ],
      correctIndex: 1,
      explanation: "กลูออน (Gluon: มาจากคำว่า Glue ที่แปลว่ากาว) เป็นเกจโบซอนที่ทำหน้าที่เป็นสื่อกลางของแรงเข้ม (Strong Force) คอยยึดเหนี่ยวควาร์ก 3 ตัวให้อยู่รวมกันเป็นโปรตอนหรือนิวตรอน และแรงเข้มตกค้างยังยึดเหนี่ยวนิวคลีออนให้อยู่รวมกันในนิวเคลียส"
    },
    {
      id: 18,
      question: "ปรากฏการณ์ทางธรรมชาติข้อใดต่อไปนี้เป็นผลสืบเนื่องโดยตรงจากการกระทำของ 'แรงอ่อน' (Weak Nuclear Force)?",
      options: [
        "การที่โลกโคจรรอบดวงอาทิตย์โดยไม่หลุดออกจากวงโคจร",
        "การสลายตัวให้อนุภาคบีตา (Beta Decay) ของธาตุกัมมันตรังสี เช่น คาร์บอน-14",
        "การเกิดแรงดึงดูดระหว่างแท่งแม่เหล็กสองแท่ง",
        "การรวมตัวกันของโมเลกุลน้ำด้วยพันธะไฮโดรเจน"
      ],
      correctIndex: 1,
      explanation: "แรงอ่อนมีบทบาทสำคัญในการเปลี่ยนชนิด (Flavor) ของควาร์ก เช่น การเปลี่ยนควาร์กดาวน์ ($d$) ให้เป็นควาร์กอัป ($u$) ส่งผลให้นิวตรอนสลายตัวกลายเป็นโปรตอน พร้อมทั้งปล่อยอิเล็กตรอน (อนุภาคบีตาลบ) และปฏิแอนตินิวทริโน ซึ่งเป็นกระบวนการสลายบีตาที่ใช้ในการหาอายุวัตถุโบราณด้วยคาร์บอน-14"
    },
    {
      id: 19,
      question: "เหตุใดอนุภาคโปรตอนซึ่งมีประจุบวกเหมือนกัน จึงสามารถอยู่รวมกันภายในนิวเคลียสของอะตอมได้โดยไม่ถูกแรงผลักทางไฟฟ้าผลักให้แตกกระจาย?",
      options: [
        "เพราะมีแรงโน้มถ่วงระหว่างโปรตอนที่มีขนาดมหาศาลดึงดูดไว้",
        "เพราะมีแรงนิวเคลียร์ (แรงเข้ม) ซึ่งมีขนาดแรงดึงดูดมากกว่าแรงผลักทางไฟฟ้าในระยะสั้นระดับนิวเคลียส",
        "เพราะประจุบวกของโปรตอนจะสลายหายไปเมื่อเข้าไปอยู่ในนิวเคลียส",
        "เพราะมีอิเล็กตรอนแทรกตัวอยู่ตรงกลางระหว่างโปรตอนทุกตัว"
      ],
      correctIndex: 1,
      explanation: "ในระยะห่างระดับขนาดของนิวเคลียส (ประมาณ $10^{-15}$ เมตร) แรงเข้มตกค้าง (Residual Strong Force) หรือแรงนิวเคลียร์ จะมีขนาดความแรงมากกว่าแรงผลักไฟฟ้าสถิตคูลอมบ์ประมาณ 100 เท่า จึงสามารถยึดเหนี่ยวโปรตอนและนิวตรอนให้อยู่รวมกันเป็นนิวเคลียสที่มีเสถียรภาพได้อย่างมั่นคง"
    },
    {
      id: 20,
      question: "หากเรียงลำดับความแรงสัมพัทธ์ของ 4 แรงพื้นฐานในธรรมชาติจาก 'แรงมากที่สุด' ไปหา 'แรงน้อยที่สุด' ข้อใดถูกต้อง?",
      options: [
        "แรงโน้มถ่วง > แรงแม่เหล็กไฟฟ้า > แรงอ่อน > แรงเข้ม",
        "แรงเข้ม > แรงแม่เหล็กไฟฟ้า > แรงอ่อน > แรงโน้มถ่วง",
        "แรงแม่เหล็กไฟฟ้า > แรงเข้ม > แรงโน้มถ่วง > แรงอ่อน",
        "แรงเข้ม > แรงอ่อน > แรงแม่เหล็กไฟฟ้า > แรงโน้มถ่วง"
      ],
      correctIndex: 1,
      explanation: "ลำดับความแรงสัมพัทธ์ของ 4 แรงพื้นฐานในธรรมชาติเรียงจากมากไปน้อยคือ: 1. แรงเข้ม (ความแรง = 1) > 2. แรงแม่เหล็กไฟฟ้า (ประมาณ $10^{-2}$) > 3. แรงอ่อน (ประมาณ $10^{-13}$) > 4. แรงโน้มถ่วง (ประมาณ $10^{-38}$ ซึ่งอ่อนที่สุดในธรรมชาติ)"
    }
  ]
};

function initQuizEngine() {
  let currentSet = 1;
  let currentIndex = 0;
  let selectedOption = null;
  let isAnswerSubmitted = false;
  let score = 0;
  let answerHistory = [];

  // DOM Elements
  const tabSet1 = document.getElementById('quizTabSet1');
  const tabSet2 = document.getElementById('quizTabSet2');
  const progressText = document.getElementById('quizProgressText');
  const scoreLive = document.getElementById('quizScoreLive');
  const progressFill = document.getElementById('quizProgressFill');
  const questionEl = document.getElementById('quizQuestionText');
  const optionsContainer = document.getElementById('quizOptionsContainer');
  const feedbackBox = document.getElementById('quizFeedbackBox');
  const feedbackHeader = document.getElementById('quizFeedbackHeader');
  const feedbackDesc = document.getElementById('quizFeedbackDesc');
  const submitBtn = document.getElementById('quizSubmitBtn');
  const nextBtn = document.getElementById('quizNextBtn');

  const questionScreen = document.getElementById('quizQuestionScreen');
  const summaryScreen = document.getElementById('quizSummaryScreen');
  const summaryScoreBadge = document.getElementById('summaryScoreBadge');
  const summaryFeedbackMsg = document.getElementById('summaryFeedbackMsg');
  const summaryBreakdown = document.getElementById('summaryBreakdown');
  const retryBtn = document.getElementById('quizRetryBtn');
  const nextSetBtn = document.getElementById('quizNextSetBtn');

  if (!tabSet1 || !tabSet2) return;

  function loadQuizSet(setNum) {
    currentSet = setNum;
    currentIndex = 0;
    score = 0;
    answerHistory = [];
    isAnswerSubmitted = false;
    selectedOption = null;

    tabSet1.classList.toggle('active', setNum === 1);
    tabSet2.classList.toggle('active', setNum === 2);

    questionScreen.style.display = 'block';
    summaryScreen.classList.remove('show');
    summaryScreen.style.display = 'none';

    renderCurrentQuestion();
  }

  tabSet1.addEventListener('click', () => loadQuizSet(1));
  tabSet2.addEventListener('click', () => loadQuizSet(2));

  function renderCurrentQuestion() {
    const questions = QUIZ_SETS[currentSet];
    const q = questions[currentIndex];

    // Progress updates
    progressText.textContent = `ชุดที่ ${currentSet} • ข้อที่ ${currentIndex + 1} จาก ${questions.length}`;
    scoreLive.textContent = `คะแนนสะสม: ${score} / ${currentIndex}`;
    progressFill.style.width = `${((currentIndex + 1) / questions.length) * 100}%`;

    // Question content
    questionEl.textContent = `${currentIndex + 1}. ${q.question}`;
    optionsContainer.innerHTML = '';
    feedbackBox.className = 'feedback-box';
    feedbackBox.style.display = 'none';

    selectedOption = null;
    isAnswerSubmitted = false;
    submitBtn.style.display = 'inline-flex';
    submitBtn.disabled = true;
    nextBtn.style.display = 'none';

    const markers = ['ก', 'ข', 'ค', 'ง'];
    q.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.innerHTML = `<span class="option-marker">${markers[idx]}</span> <span class="option-text">${optText}</span>`;

      btn.addEventListener('click', () => {
        if (isAnswerSubmitted) return;
        selectedOption = idx;
        document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        submitBtn.disabled = false;
      });

      optionsContainer.appendChild(btn);
    });

    // Re-render math inside question if needed
    if (window.renderMathInElement) {
      window.renderMathInElement(questionEl, { throwOnError: false });
    }
  }

  submitBtn.addEventListener('click', () => {
    if (selectedOption === null || isAnswerSubmitted) return;
    isAnswerSubmitted = true;

    const questions = QUIZ_SETS[currentSet];
    const q = questions[currentIndex];
    const isCorrect = selectedOption === q.correctIndex;

    if (isCorrect) score++;

    answerHistory.push({
      questionText: q.question,
      userChoice: selectedOption,
      correctChoice: q.correctIndex,
      isCorrect: isCorrect
    });

    // Visual indicators on option buttons
    const optButtons = optionsContainer.querySelectorAll('.option-btn');
    optButtons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === q.correctIndex) {
        btn.classList.add('correct');
      } else if (idx === selectedOption) {
        btn.classList.add('incorrect');
      }
    });

    // Show step-by-step feedback box
    feedbackBox.className = `feedback-box show ${isCorrect ? 'correct' : 'incorrect'}`;
    feedbackHeader.innerHTML = isCorrect
      ? '✓ ถูกต้องยอดเยี่ยม!'
      : '✕ ยังไม่ถูกต้อง - คำอธิบายทางฟิสิกส์:';
    feedbackDesc.innerHTML = q.explanation;

    if (window.renderMathInElement) {
      window.renderMathInElement(feedbackDesc, { throwOnError: false });
    }

    submitBtn.style.display = 'none';
    nextBtn.style.display = 'inline-flex';
    nextBtn.textContent = currentIndex === questions.length - 1 ? 'ดูผลการทดสอบ 🎉' : 'ข้อถัดไป ➔';
  });

  nextBtn.addEventListener('click', () => {
    const questions = QUIZ_SETS[currentSet];
    if (currentIndex < questions.length - 1) {
      currentIndex++;
      renderCurrentQuestion();
    } else {
      showSummaryScreen();
    }
  });

  function showSummaryScreen() {
    questionScreen.style.display = 'none';
    summaryScreen.classList.add('show');
    summaryScreen.style.display = 'block';

    const questions = QUIZ_SETS[currentSet];
    const percent = Math.round((score / questions.length) * 100);

    summaryScoreBadge.textContent = `${score}/${questions.length}`;

    let msg = '';
    if (percent >= 80) {
      msg = 'ยอดเยี่ยมมาก! คุณมีความเข้าใจในเรื่องแรงในธรรมชาติอย่างลึกซึ้งและแม่นยำ พร้อมสำหรับการสอบระดับชาติและชั้นสูง';
    } else if (percent >= 60) {
      msg = 'ดีมาก! คุณเข้าใจหลักการพื้นฐานส่วนใหญ่ได้ดี ลองทบทวนจุดที่ตอบผิดอีกนิดจะสมบูรณ์แบบ';
    } else {
      msg = 'พยายามได้ดี! แนะนำให้กลับไปทบทวนเนื้อหาและทดลองเล่นแบบจำลองฟิสิกส์ในแต่ละบทเรียนอีกครั้งเพื่อความเข้าใจที่แน่นแฟ้น';
    }
    summaryFeedbackMsg.textContent = msg;

    // Render detailed breakdown list
    summaryBreakdown.innerHTML = '';
    answerHistory.forEach((item, idx) => {
      const div = document.createElement('div');
      div.className = `summary-item ${item.isCorrect ? 'pass' : 'fail'}`;
      div.innerHTML = `
        <div style="font-size:1.2rem; font-weight:700;">${item.isCorrect ? '✓' : '✕'}</div>
        <div style="flex:1;">
          <strong>ข้อที่ ${idx + 1}:</strong> ${item.questionText}
          <div style="font-size:0.85rem; color:${item.isCorrect ? '#166534' : '#991b1b'}; margin-top:0.25rem;">
            ${item.isCorrect ? 'คุณตอบถูกต้อง' : 'คุณตอบผิด (ดูคำอธิบายละเอียดในระบบ)'}
          </div>
        </div>
      `;
      summaryBreakdown.appendChild(div);
    });

    nextSetBtn.style.display = currentSet === 1 ? 'inline-flex' : 'none';
  }

  retryBtn.addEventListener('click', () => {
    loadQuizSet(currentSet);
  });

  nextSetBtn.addEventListener('click', () => {
    loadQuizSet(2);
  });

  // Start with Set 1
  loadQuizSet(1);
}

