/**
 * ==============================================================================
 * Interactive Educational Platform: พลังงาน (Physical Science 2, Chapter 3)
 * Senior Front-End & Physics EdTech Engine
 * 1. KaTeX Math Renderer Helper
 * 2. Solar Cell p-n Junction Simulator (HTML5 Canvas)
 * 3. Nuclear Fission Chain Reaction Simulator (HTML5 Canvas)
 * 4. Hydrogen Fuel Cell Flow Simulator (HTML5 Canvas)
 * 5. Interactive Quiz Engine (2 Sets x 10 Questions = 20 Questions)
 * ==============================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Reading Progress Bar & Navigation
  initReadingProgress();
  initMobileMenu();

  // 2. Initialize KaTeX rendering
  renderKaTeXFormulas();

  // 3. Initialize Simulators
  initSolarSimulator();
  initNuclearSimulator();
  initFuelCellSimulator();

  // 4. Initialize Quiz Engine
  initQuizEngine();
});

/* --------------------------------------------------------------------------
   1. Reading Progress & UI Nav Helpers
   -------------------------------------------------------------------------- */
function initReadingProgress() {
  const progressBar = document.getElementById('reading-progress');
  window.addEventListener('scroll', () => {
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = (window.scrollY / (totalHeight || 1)) * 100;
    if (progressBar) progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;

    // Highlight active nav link based on scroll position
    const sections = document.querySelectorAll('section[id], div[id].quiz-section');
    let currentId = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 120;
      if (window.scrollY >= top) {
        currentId = sec.getAttribute('id');
      }
    });

    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentId}`) {
        link.classList.add('active');
      }
    });
  });
}

function initMobileMenu() {
  const toggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => navLinks.classList.remove('open'));
    });
  }
}

function renderKaTeXFormulas() {
  if (window.renderMathInElement) {
    window.renderMathInElement(document.body, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false }
      ],
      throwOnError: false
    });
  }
}

/* --------------------------------------------------------------------------
   2. SIMULATOR 1: Solar Cell p-n Junction Simulator
   -------------------------------------------------------------------------- */
function initSolarSimulator() {
  const canvas = document.getElementById('solar-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Interactive controls
  const intensitySlider = document.getElementById('solar-intensity');
  const intensityVal = document.getElementById('solar-intensity-val');
  const wavelengthSelect = document.getElementById('solar-wavelength');
  const resistanceSlider = document.getElementById('solar-resistance');
  const resistanceVal = document.getElementById('solar-resistance-val');
  const btnPlay = document.getElementById('solar-btn-play');
  const btnReset = document.getElementById('solar-btn-reset');
  const toggleVectors = document.getElementById('solar-toggle-vectors');

  // Readouts
  const outVoltage = document.getElementById('solar-out-voltage');
  const outCurrent = document.getElementById('solar-out-current');
  const outPower = document.getElementById('solar-out-power');
  const outEfficiency = document.getElementById('solar-out-eff');

  let isRunning = true;
  let showVectors = true;
  let animationId = null;

  // Particle pools
  let photons = [];
  let carriers = []; // electron-hole pairs
  let circuitElectrons = [];

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = 400;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Initialize circuit electrons in the wire
  function initCircuitElectrons() {
    circuitElectrons = [];
    const count = 28;
    for (let i = 0; i < count; i++) {
      circuitElectrons.push({ progress: i / count });
    }
  }
  initCircuitElectrons();

  // Event Listeners
  if (intensitySlider) {
    intensitySlider.addEventListener('input', (e) => {
      if (intensityVal) intensityVal.textContent = `${e.target.value}%`;
    });
  }
  if (resistanceSlider) {
    resistanceSlider.addEventListener('input', (e) => {
      if (resistanceVal) resistanceVal.textContent = `${e.target.value} Ω`;
    });
  }
  if (toggleVectors) {
    toggleVectors.addEventListener('change', (e) => {
      showVectors = e.target.checked;
    });
  }
  if (btnPlay) {
    btnPlay.addEventListener('click', () => {
      isRunning = !isRunning;
      btnPlay.textContent = isRunning ? 'หยุดชั่วคราว (Pause)' : 'เริ่มจำลองต่อ (Play)';
      if (isRunning) loop();
    });
  }
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      photons = [];
      carriers = [];
      initCircuitElectrons();
    });
  }

  function loop() {
    if (!isRunning) return;
    update();
    render();
    animationId = requestAnimationFrame(loop);
  }

  function update() {
    const W = canvas.width;
    const H = canvas.height;
    const intensity = intensitySlider ? parseFloat(intensitySlider.value) : 75;
    const wavelength = wavelengthSelect ? wavelengthSelect.value : 'green';
    const R = resistanceSlider ? parseFloat(resistanceSlider.value) : 10;

    // Device layout coordinates
    const cellX = 80;
    const cellW = W - 260;
    const cellTop = 130;
    const nHeight = 55;
    const depHeight = 70;
    const pHeight = 85;
    const junctionY = cellTop + nHeight + depHeight / 2;

    // Photon generation rate based on intensity
    const spawnChance = (intensity / 100) * 0.45;
    if (Math.random() < spawnChance) {
      let pColor = '#fbbf24';
      let energyFactor = 1.0;
      if (wavelength === 'uv') { pColor = '#c084fc'; energyFactor = 1.6; }
      else if (wavelength === 'blue') { pColor = '#60a5fa'; energyFactor = 1.3; }
      else if (wavelength === 'green') { pColor = '#4ade80'; energyFactor = 1.0; }
      else if (wavelength === 'red') { pColor = '#f87171'; energyFactor = 0.8; }
      else if (wavelength === 'ir') { pColor = '#94a3b8'; energyFactor = 0.4; } // sub-bandgap: cannot generate pair

      photons.push({
        x: cellX + 15 + Math.random() * (cellW - 30),
        y: 40,
        vx: 0.8 * (Math.random() - 0.5),
        vy: 3.5,
        color: pColor,
        energy: energyFactor
      });
    }

    // Update Photons
    for (let i = photons.length - 1; i >= 0; i--) {
      const p = photons[i];
      p.x += p.vx;
      p.y += p.vy;

      // Absorption inside semiconductor
      if (p.y >= cellTop + 10 && p.y <= cellTop + nHeight + depHeight + pHeight - 10) {
        // Bandgap threshold for Silicon Eg ≈ 1.1 eV
        if (p.energy >= 0.75 && Math.random() < 0.12) {
          // Photogeneration: Electron-Hole Pair created!
          carriers.push({
            // Electron (-)
            ex: p.x - 3,
            ey: p.y,
            evy: 0,
            // Hole (+)
            hx: p.x + 3,
            hy: p.y,
            hvy: 0,
            separated: false,
            life: 180
          });
          photons.splice(i, 1);
          continue;
        }
      }

      if (p.y > cellTop + nHeight + depHeight + pHeight) {
        photons.splice(i, 1);
      }
    }

    // Update Electron-Hole Carriers
    const depTop = cellTop + nHeight;
    const depBottom = depTop + depHeight;

    for (let i = carriers.length - 1; i >= 0; i--) {
      const c = carriers[i];
      c.life--;

      // Built-in electric field E points downwards (n-side to p-side)
      // Electron experiences force upward: F = -e * E (towards n-side)
      // Hole experiences force downward: F = +e * E (towards p-side)
      if (c.ey >= depTop && c.ey <= depBottom) {
        c.evy = -1.8; // accelerated upward to n-layer
        c.hvy = 1.8;  // accelerated downward to p-layer
        c.separated = true;
      } else {
        // In neutral regions: slower diffusion
        c.evy = c.ey < depTop ? -0.2 : 0;
        c.hvy = c.hy > depBottom ? 0.2 : 0;
      }

      c.ey += c.evy;
      c.hy += c.hvy;

      // Remove after lifetime or reaching terminals
      if (c.life <= 0 || (c.ey < cellTop + 5 && c.hy > cellTop + nHeight + depHeight + pHeight - 5)) {
        carriers.splice(i, 1);
      }
    }

    // Circuit Current & Voltage Calculation
    const activeCarrierCount = carriers.filter(c => c.separated).length;
    const efficiencyFactor = wavelength === 'ir' ? 0.05 : wavelength === 'uv' ? 0.85 : 1.0;
    const openCircuitVoltage = 0.58 * (intensity / 100); // Volts
    const internalRes = 2.0; // Ohms
    const totalCurrent = (openCircuitVoltage / (R + internalRes)) * efficiencyFactor; // Amperes
    const loadVoltage = totalCurrent * R;
    const loadPower = totalCurrent * loadVoltage * 1000; // milliwatts
    const totalIncidentPower = (intensity * 12.0) * (cellW / 400); // mW
    const effPercent = totalIncidentPower > 0 ? ((loadPower / totalIncidentPower) * 100).toFixed(1) : 0;

    // Update Circuit Electrons speed based on current
    const electronSpeed = totalCurrent * 0.012 + 0.001;
    circuitElectrons.forEach(e => {
      e.progress = (e.progress + electronSpeed) % 1.0;
    });

    // Update Readouts
    if (outVoltage) outVoltage.textContent = `${loadVoltage.toFixed(2)} V`;
    if (outCurrent) outCurrent.textContent = `${(totalCurrent * 1000).toFixed(0)} mA`;
    if (outPower) outPower.textContent = `${loadPower.toFixed(1)} mW`;
    if (outEfficiency) outEfficiency.textContent = `${effPercent}%`;
  }

  function render() {
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Background gradient (Dark laboratory view)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#0f172a');
    bgGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const cellX = 80;
    const cellW = W - 260;
    const cellTop = 130;
    const nHeight = 55;
    const depHeight = 70;
    const pHeight = 85;

    // 1. Draw Semiconductor Layers
    // Anti-reflective coating
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(cellX, cellTop - 8, cellW, 8);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px Sarabun';
    ctx.fillText('ชั้นเคลือบกันการสะท้อน (Anti-reflective coating)', cellX + 10, cellTop - 12);

    // n-type Silicon
    const nGrad = ctx.createLinearGradient(0, cellTop, 0, cellTop + nHeight);
    nGrad.addColorStop(0, '#0284c7');
    nGrad.addColorStop(1, '#0369a1');
    ctx.fillStyle = nGrad;
    ctx.fillRect(cellX, cellTop, cellW, nHeight);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px Prompt';
    ctx.fillText('สารกึ่งตัวนำชนิด n (n-type Si: พาหะส่วนใหญ่คืออิเล็กตรอน e⁻)', cellX + 15, cellTop + 24);

    // Depletion Layer (p-n Junction)
    const depGrad = ctx.createLinearGradient(0, cellTop + nHeight, 0, cellTop + nHeight + depHeight);
    depGrad.addColorStop(0, '#334155');
    depGrad.addColorStop(0.5, '#475569');
    depGrad.addColorStop(1, '#334155');
    ctx.fillStyle = depGrad;
    ctx.fillRect(cellX, cellTop + nHeight, cellW, depHeight);

    // Donor & Acceptor Space Charge Ions
    ctx.strokeStyle = '#64748b';
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(cellX, cellTop + nHeight, cellW, depHeight);
    ctx.setLineDash([]);

    ctx.fillStyle = '#bae6fd';
    ctx.font = 'bold 11px sans-serif';
    for (let x = cellX + 30; x < cellX + cellW - 20; x += 65) {
      ctx.beginPath();
      ctx.arc(x, cellTop + nHeight + 20, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0369a1';
      ctx.fillText('+', x - 4, cellTop + nHeight + 24);
      ctx.fillStyle = '#bae6fd';
    }

    ctx.fillStyle = '#fecaca';
    for (let x = cellX + 30; x < cellX + cellW - 20; x += 65) {
      ctx.beginPath();
      ctx.arc(x, cellTop + nHeight + depHeight - 20, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#991b1b';
      ctx.fillText('-', x - 3, cellTop + nHeight + depHeight - 16);
      ctx.fillStyle = '#fecaca';
    }

    // p-type Silicon
    const pGrad = ctx.createLinearGradient(0, cellTop + nHeight + depHeight, 0, cellTop + nHeight + depHeight + pHeight);
    pGrad.addColorStop(0, '#dc2626');
    pGrad.addColorStop(1, '#991b1b');
    ctx.fillStyle = pGrad;
    ctx.fillRect(cellX, cellTop + nHeight + depHeight, cellW, pHeight);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px Prompt';
    ctx.fillText('สารกึ่งตัวนำชนิด p (p-type Si: พาหะส่วนใหญ่คือโฮล h⁺)', cellX + 15, cellTop + nHeight + depHeight + 28);

    // Back metal contact
    ctx.fillStyle = '#64748b';
    ctx.fillRect(cellX, cellTop + nHeight + depHeight + pHeight, cellW, 10);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '10px Sarabun';
    ctx.fillText('ขั้วโลหะด้านหลัง (Back Metal Contact: ขั้วบวก +)', cellX + 10, cellTop + nHeight + depHeight + pHeight + 22);

    // 2. Draw Field Vectors
    if (showVectors) {
      ctx.fillStyle = '#f87171';
      ctx.font = 'bold 12px Prompt';
      ctx.fillText('สนามไฟฟ้าภายใน E_internal', cellX + cellW - 190, cellTop + nHeight + 38);

      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 2.5;
      for (let vx = cellX + cellW - 160; vx < cellX + cellW - 30; vx += 45) {
        ctx.beginPath();
        ctx.moveTo(vx, cellTop + nHeight + 15);
        ctx.lineTo(vx, cellTop + nHeight + depHeight - 15);
        ctx.stroke();
        // Arrowhead pointing down
        ctx.beginPath();
        ctx.moveTo(vx - 4, cellTop + nHeight + depHeight - 22);
        ctx.lineTo(vx, cellTop + nHeight + depHeight - 15);
        ctx.lineTo(vx + 4, cellTop + nHeight + depHeight - 22);
        ctx.fillStyle = '#f87171';
        ctx.fill();
      }
    }

    // 3. Draw External Circuit with Load & Wire
    const wireX = cellX + cellW + 50;
    const topContactY = cellTop - 4;
    const botContactY = cellTop + nHeight + depHeight + pHeight + 5;
    const bulbY = (topContactY + botContactY) / 2;

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    // Top wire out from n-layer
    ctx.moveTo(cellX + cellW * 0.7, topContactY);
    ctx.lineTo(wireX, topContactY);
    ctx.lineTo(wireX, bulbY - 30);
    // Bottom wire out from p-layer
    ctx.moveTo(cellX + cellW * 0.7, botContactY);
    ctx.lineTo(wireX, botContactY);
    ctx.lineTo(wireX, bulbY + 30);
    ctx.stroke();

    // Light bulb / Load box
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(wireX, bulbY, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bulb glow when running
    const bulbGlow = ctx.createRadialGradient(wireX, bulbY, 5, wireX, bulbY, 40);
    bulbGlow.addColorStop(0, 'rgba(251, 191, 36, 0.9)');
    bulbGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = bulbGlow;
    ctx.beginPath();
    ctx.arc(wireX, bulbY, 40, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px Prompt';
    ctx.fillText('โหลด R', wireX - 18, bulbY + 4);

    // Draw Circuit Electrons
    // Path points: 
    // 1: (cellX + cellW*0.7, topContactY)
    // 2: (wireX, topContactY)
    // 3: (wireX, botContactY)
    // 4: (cellX + cellW*0.7, botContactY)
    const leg1 = wireX - (cellX + cellW * 0.7);
    const leg2 = botContactY - topContactY;
    const leg3 = leg1;
    const totalCircuitLen = leg1 + leg2 + leg3;

    circuitElectrons.forEach(e => {
      let dist = e.progress * totalCircuitLen;
      let cx = 0, cy = 0;
      if (dist <= leg1) {
        cx = (cellX + cellW * 0.7) + dist;
        cy = topContactY;
      } else if (dist <= leg1 + leg2) {
        cx = wireX;
        cy = topContactY + (dist - leg1);
      } else {
        cx = wireX - (dist - leg1 - leg2);
        cy = botContactY;
      }

      ctx.fillStyle = '#60a5fa';
      ctx.beginPath();
      ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // 4. Draw Photons
    photons.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Photon tail
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 3, p.y - p.vy * 3);
      ctx.stroke();
    });

    // 5. Draw Generated Carriers
    carriers.forEach(c => {
      // Electron (-) Blue
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(c.ex, c.ey, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Hole (+) Orange/Red
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(c.hx, c.hy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  loop();
}

/* --------------------------------------------------------------------------
   3. SIMULATOR 2: Nuclear Fission Chain Reaction Simulator
   -------------------------------------------------------------------------- */
function initNuclearSimulator() {
  const canvas = document.getElementById('nuclear-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Controls
  const rodSlider = document.getElementById('nuclear-rods');
  const rodVal = document.getElementById('nuclear-rods-val');
  const btnInject = document.getElementById('nuclear-btn-inject');
  const btnScram = document.getElementById('nuclear-btn-scram');
  const btnReset = document.getElementById('nuclear-btn-reset');

  // Readouts
  const outK = document.getElementById('nuclear-out-k');
  const outTemp = document.getElementById('nuclear-out-temp');
  const outPower = document.getElementById('nuclear-out-power');
  const outNeutrons = document.getElementById('nuclear-out-neutrons');
  const outFissions = document.getElementById('nuclear-out-fissions');
  const statusBanner = document.getElementById('nuclear-status-banner');

  let isRunning = true;
  let animationId = null;

  let neutrons = [];
  let fuelAtoms = [];
  let fissionFlashes = [];
  let totalFissionCount = 0;
  let coreTemp = 280; // °C
  let reactorPower = 100; // MW

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = 420;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Initialize core lattice of Uranium-235 atoms
  function initFuelLattice() {
    fuelAtoms = [];
    const W = canvas.width;
    const H = canvas.height;
    const startX = 60;
    const endX = W - 60;
    const startY = 80;
    const endY = H - 50;

    const cols = Math.floor((endX - startX) / 45);
    const rows = Math.floor((endY - startY) / 45);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        fuelAtoms.push({
          x: startX + c * 45 + (r % 2 === 0 ? 0 : 20),
          y: startY + r * 45,
          fissionReady: true,
          fissile: true // U-235
        });
      }
    }
  }
  initFuelLattice();

  // Inject initial trigger neutrons
  function injectNeutrons(count = 5) {
    const W = canvas.width;
    const H = canvas.height;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 1.5;
      neutrons.push({
        x: W / 2 + (Math.random() - 0.5) * 80,
        y: H / 2 + (Math.random() - 0.5) * 80,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        isThermal: true, // slowed by moderator
        life: 300
      });
    }
  }

  // Event Listeners
  if (rodSlider) {
    rodSlider.addEventListener('input', (e) => {
      if (rodVal) rodVal.textContent = `${e.target.value}%`;
    });
  }
  if (btnInject) {
    btnInject.addEventListener('click', () => injectNeutrons(6));
  }
  if (btnScram) {
    btnScram.addEventListener('click', () => {
      if (rodSlider) rodSlider.value = 100;
      if (rodVal) rodVal.textContent = '100% (SCRAM!)';
    });
  }
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      neutrons = [];
      fissionFlashes = [];
      totalFissionCount = 0;
      coreTemp = 280;
      reactorPower = 50;
      initFuelLattice();
      injectNeutrons(3);
    });
  }

  // Start with 4 initial neutrons
  injectNeutrons(4);

  function loop() {
    if (!isRunning) return;
    update();
    render();
    animationId = requestAnimationFrame(loop);
  }

  function update() {
    const W = canvas.width;
    const H = canvas.height;
    const rodDepthPct = rodSlider ? parseFloat(rodSlider.value) : 50;
    const rodPixelDepth = (rodDepthPct / 100) * (H - 120);

    // Control rods positions (4 vertical absorber rods)
    const rodPositions = [
      W * 0.22,
      W * 0.40,
      W * 0.60,
      W * 0.78
    ];
    const rodWidth = 18;

    let fissionsThisFrame = 0;

    // Update Neutrons
    for (let i = neutrons.length - 1; i >= 0; i--) {
      const n = neutrons[i];
      n.x += n.vx;
      n.y += n.vy;
      n.life--;

      // Boundary escape
      if (n.x < 30 || n.x > W - 30 || n.y < 50 || n.y > H - 30 || n.life <= 0) {
        neutrons.splice(i, 1);
        continue;
      }

      // Check collision with Control Rods (Neutron absorption)
      let absorbed = false;
      for (const rx of rodPositions) {
        if (n.x >= rx - rodWidth / 2 && n.x <= rx + rodWidth / 2 && n.y <= 60 + rodPixelDepth) {
          // Absorbed by boron/cadmium!
          neutrons.splice(i, 1);
          absorbed = true;
          break;
        }
      }
      if (absorbed) continue;

      // Check collision with Uranium-235 fuel atoms
      for (const atom of fuelAtoms) {
        if (!atom.fissionReady) continue;
        const dist = Math.hypot(n.x - atom.x, n.y - atom.y);
        if (dist < 15) {
          // Fission occurs!
          atom.fissionReady = false;
          fissionsThisFrame++;
          totalFissionCount++;

          // Visual explosion flash
          fissionFlashes.push({
            x: atom.x,
            y: atom.y,
            radius: 8,
            maxRadius: 28,
            alpha: 1.0
          });

          // Prompt neutrons release (2 or 3 new neutrons)
          const newNeutronCount = Math.random() < 0.6 ? 3 : 2;
          for (let k = 0; k < newNeutronCount; k++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 2.4 + Math.random() * 1.6;
            neutrons.push({
              x: atom.x,
              y: atom.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              isThermal: true,
              life: 250
            });
          }

          // Fuel recovers / ready again after a cool period
          setTimeout(() => { atom.fissionReady = true; }, 3000);

          neutrons.splice(i, 1);
          break;
        }
      }
    }

    // Limit maximum active neutrons for smooth performance
    if (neutrons.length > 180) {
      neutrons.splice(0, neutrons.length - 180);
    }

    // Update Fission Flashes
    for (let f = fissionFlashes.length - 1; f >= 0; f--) {
      const flash = fissionFlashes[f];
      flash.radius += 1.5;
      flash.alpha -= 0.05;
      if (flash.alpha <= 0) fissionFlashes.splice(f, 1);
    }

    // Physics calculations: Core temperature & Power output
    // Base heat loss to coolant
    const ambientCooling = (coreTemp - 280) * 0.03;
    const heatGain = fissionsThisFrame * 4.2;
    coreTemp = Math.max(280, Math.min(850, coreTemp + heatGain - ambientCooling));
    reactorPower = Math.max(20, Math.round((coreTemp - 270) * 3.5));

    // Calculate multiplication factor k
    let k = 1.0;
    if (rodDepthPct > 55) {
      k = (0.75 + (100 - rodDepthPct) * 0.005).toFixed(2);
    } else if (rodDepthPct < 45) {
      k = (1.05 + (45 - rodDepthPct) * 0.008).toFixed(2);
    } else {
      k = 1.00;
    }

    // Update Status Banner
    if (statusBanner) {
      if (rodDepthPct >= 95 || (neutrons.length === 0 && coreTemp < 300)) {
        statusBanner.className = 'callout tip';
        statusBanner.innerHTML = '<strong>สถานะเตาปฏิกรณ์:</strong> ดับสนิท / ชัตดาวน์ (Subcritical k &lt; 1) ปลอดภัย 100%';
      } else if (k > 1.05 || coreTemp > 650) {
        statusBanner.className = 'callout danger';
        statusBanner.innerHTML = `<strong>เตือนภัย:</strong> สภาวะเหนือวิกฤต (Supercritical k = ${k}) อุณหภูมิแกนสูงเกินเกณฑ์! กรุณากดปุ่ม SCRAM หรือเสียบแท่งควบคุมเพิ่ม`;
      } else if (k < 0.98) {
        statusBanner.className = 'callout warning';
        statusBanner.innerHTML = `<strong>สถานะเตาปฏิกรณ์:</strong> ใต้วิกฤต (Subcritical k = ${k}) อัตราการเกิดฟิชชันกำลังลดลงเรื่อยๆ`;
      } else {
        statusBanner.className = 'callout tip';
        statusBanner.innerHTML = `<strong>สถานะเตาปฏิกรณ์:</strong> ภาวะวิกฤตเสถียร (Critical k = 1.00) กำลังผลิตไฟฟ้าได้อย่างสม่ำเสมอและปลอดภัย`;
      }
    }

    // Update Readouts
    if (outK) outK.textContent = k;
    if (outTemp) outTemp.textContent = `${Math.round(coreTemp)} °C`;
    if (outPower) outPower.textContent = `${reactorPower} MW`;
    if (outNeutrons) outNeutrons.textContent = neutrons.length;
    if (outFissions) outFissions.textContent = totalFissionCount;
  }

  function render() {
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Vessel background (Moderator Water Blue)
    const vesselGrad = ctx.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, W / 2);
    vesselGrad.addColorStop(0, '#0c4a6e');
    vesselGrad.addColorStop(1, '#082f49');
    ctx.fillStyle = vesselGrad;
    ctx.fillRect(0, 0, W, H);

    // Water moderator label
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.font = 'bold 16px Prompt';
    ctx.fillText('สารหน่วงนิวตรอน (Moderator: น้ำมวลเบา/น้ำมวลหนัก ชะลอความเร็วนิวตรอน)', 40, H - 20);

    // Reactor Core Boundary Ring
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 50, W - 60, H - 90);

    // 1. Draw Uranium Fuel Atoms
    fuelAtoms.forEach(atom => {
      ctx.beginPath();
      ctx.arc(atom.x, atom.y, 11, 0, Math.PI * 2);
      if (atom.fissionReady) {
        ctx.fillStyle = '#dc2626';
        ctx.fill();
        ctx.strokeStyle = '#fca5a5';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 8px sans-serif';
        ctx.fillText('²³⁵U', atom.x - 8, atom.y + 3);
      } else {
        // Spent / cooling state
        ctx.fillStyle = '#64748b';
        ctx.fill();
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '8px sans-serif';
        ctx.fillText('Fiss', atom.x - 7, atom.y + 3);
      }
    });

    // 2. Draw Movable Control Rods
    const rodDepthPct = rodSlider ? parseFloat(rodSlider.value) : 50;
    const rodPixelDepth = (rodDepthPct / 100) * (H - 120);
    const rodPositions = [
      W * 0.22,
      W * 0.40,
      W * 0.60,
      W * 0.78
    ];
    const rodWidth = 18;

    rodPositions.forEach(rx => {
      // Guide channel
      ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
      ctx.fillRect(rx - rodWidth / 2 - 2, 50, rodWidth + 4, H - 100);

      // Boron/Cadmium Rod
      const rodGrad = ctx.createLinearGradient(rx - rodWidth / 2, 0, rx + rodWidth / 2, 0);
      rodGrad.addColorStop(0, '#334155');
      rodGrad.addColorStop(0.5, '#64748b');
      rodGrad.addColorStop(1, '#1e293b');
      ctx.fillStyle = rodGrad;
      ctx.fillRect(rx - rodWidth / 2, 50, rodWidth, rodPixelDepth);

      // Rod tip
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(rx - rodWidth / 2, 50 + rodPixelDepth - 4, rodWidth, 4);
    });

    // Top Drive Mechanism bar
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(W * 0.15, 38, W * 0.7, 14);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px Prompt';
    ctx.fillText('กลไกแท่งควบคุมดูดกลืนนิวตรอน (Control Rods: Boron/Cadmium)', W * 0.28, 48);

    // 3. Draw Fission Flashes
    fissionFlashes.forEach(flash => {
      const flashGrad = ctx.createRadialGradient(flash.x, flash.y, 2, flash.x, flash.y, flash.radius);
      flashGrad.addColorStop(0, `rgba(255, 255, 255, ${flash.alpha})`);
      flashGrad.addColorStop(0.4, `rgba(251, 191, 36, ${flash.alpha * 0.8})`);
      flashGrad.addColorStop(1, `rgba(239, 68, 68, 0)`);
      ctx.fillStyle = flashGrad;
      ctx.beginPath();
      ctx.arc(flash.x, flash.y, flash.radius, 0, Math.PI * 2);
      ctx.fill();
    });

    // 4. Draw Neutrons
    neutrons.forEach(n => {
      ctx.fillStyle = '#38bdf8';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(n.x, n.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Trailing line
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(n.x, n.y);
      ctx.lineTo(n.x - n.vx * 2.5, n.y - n.vy * 2.5);
      ctx.stroke();
    });
  }

  loop();
}

/* --------------------------------------------------------------------------
   4. SIMULATOR 3: Hydrogen Fuel Cell Flow Simulator (PEMFC)
   -------------------------------------------------------------------------- */
function initFuelCellSimulator() {
  const canvas = document.getElementById('fuelcell-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Controls
  const h2Slider = document.getElementById('fc-h2-flow');
  const h2Val = document.getElementById('fc-h2-val');
  const o2Slider = document.getElementById('fc-o2-flow');
  const o2Val = document.getElementById('fc-o2-val');
  const loadSlider = document.getElementById('fc-load');
  const loadVal = document.getElementById('fc-load-val');
  const btnPlay = document.getElementById('fc-btn-play');
  const btnReset = document.getElementById('fc-btn-reset');

  // Readouts
  const outVolt = document.getElementById('fc-out-volt');
  const outCurr = document.getElementById('fc-out-curr');
  const outPwr = document.getElementById('fc-out-pwr');
  const outWater = document.getElementById('fc-out-water');

  let isRunning = true;
  let animationId = null;

  let h2Gas = [];
  let o2Gas = [];
  let protons = [];
  let circuitElectrons = [];
  let waterDroplets = [];

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = 420;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function initCircuitElectrons() {
    circuitElectrons = [];
    for (let i = 0; i < 24; i++) {
      circuitElectrons.push({ progress: i / 24 });
    }
  }
  initCircuitElectrons();

  // Event Listeners
  if (h2Slider) {
    h2Slider.addEventListener('input', (e) => {
      if (h2Val) h2Val.textContent = `${e.target.value} sccm`;
    });
  }
  if (o2Slider) {
    o2Slider.addEventListener('input', (e) => {
      if (o2Val) o2Val.textContent = `${e.target.value} sccm`;
    });
  }
  if (loadSlider) {
    loadSlider.addEventListener('input', (e) => {
      if (loadVal) loadVal.textContent = `${e.target.value} Ω`;
    });
  }
  if (btnPlay) {
    btnPlay.addEventListener('click', () => {
      isRunning = !isRunning;
      btnPlay.textContent = isRunning ? 'หยุดชั่วคราว (Pause)' : 'เริ่มจำลองต่อ (Play)';
      if (isRunning) loop();
    });
  }
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      h2Gas = [];
      o2Gas = [];
      protons = [];
      waterDroplets = [];
      initCircuitElectrons();
    });
  }

  function loop() {
    if (!isRunning) return;
    update();
    render();
    animationId = requestAnimationFrame(loop);
  }

  function update() {
    const W = canvas.width;
    const H = canvas.height;
    const h2Rate = h2Slider ? parseFloat(h2Slider.value) : 60;
    const o2Rate = o2Slider ? parseFloat(o2Slider.value) : 60;
    const loadR = loadSlider ? parseFloat(loadSlider.value) : 10;

    // Fuel cell geometry layout
    const anodeX = W * 0.32;
    const memX = W * 0.44;
    const memW = W * 0.12;
    const cathodeX = memX + memW;
    const topY = 120;
    const botY = H - 60;

    // 1. Spawn Hydrogen Molecules H2 on the Left Anode Channel
    if (Math.random() < (h2Rate / 100) * 0.5) {
      h2Gas.push({
        x: 40,
        y: topY + 20 + Math.random() * (botY - topY - 40),
        vx: 2.2 + Math.random() * 0.8,
        vy: (Math.random() - 0.5) * 1.2
      });
    }

    // 2. Spawn Oxygen Molecules O2 on the Right Cathode Channel
    if (Math.random() < (o2Rate / 100) * 0.5) {
      o2Gas.push({
        x: W - 40,
        y: topY + 20 + Math.random() * (botY - topY - 40),
        vx: -(2.2 + Math.random() * 0.8),
        vy: (Math.random() - 0.5) * 1.2
      });
    }

    // Update H2 gas & catalytic oxidation at Anode
    for (let i = h2Gas.length - 1; i >= 0; i--) {
      const g = h2Gas[i];
      g.x += g.vx;
      g.y += g.vy;

      if (g.y < topY) g.y = topY + 5;
      if (g.y > botY) g.y = botY - 5;

      // Contact with Anode Platinum Catalyst (x ≈ anodeX)
      if (g.x >= anodeX) {
        // Oxidation: 2H2 -> 4H+ + 4e-
        protons.push({
          x: anodeX + 5,
          y: g.y - 4,
          vx: 1.2,
          vy: (Math.random() - 0.5) * 0.4
        });
        protons.push({
          x: anodeX + 5,
          y: g.y + 4,
          vx: 1.2,
          vy: (Math.random() - 0.5) * 0.4
        });
        h2Gas.splice(i, 1);
      }
    }

    // Update Protons H+ traversing the PEM membrane
    for (let p = protons.length - 1; p >= 0; p--) {
      const pr = protons[p];
      pr.x += pr.vx;
      pr.y += pr.vy;

      // Arriving at Cathode Platinum Catalyst (x >= cathodeX)
      if (pr.x >= cathodeX) {
        // Check if there is an O2 molecule nearby to form water
        let reacted = false;
        for (let j = 0; j < o2Gas.length; j++) {
          const og = o2Gas[j];
          if (Math.hypot(og.x - pr.x, og.y - pr.y) < 35) {
            // Synthesis: O2 + 4H+ + 4e- -> 2H2O
            waterDroplets.push({
              x: cathodeX + 15,
              y: pr.y,
              vx: 1.5,
              vy: 2.2 + Math.random() * 0.8, // drains downward out the exhaust
              radius: 5 + Math.random() * 3
            });
            o2Gas.splice(j, 1);
            reacted = true;
            break;
          }
        }
        protons.splice(p, 1);
      }
    }

    // Update O2 gas
    for (let o = o2Gas.length - 1; o >= 0; o--) {
      const og = o2Gas[o];
      og.x += og.vx;
      og.y += og.vy;

      if (og.y < topY) og.y = topY + 5;
      if (og.y > botY) og.y = botY - 5;

      if (og.x <= cathodeX) {
        og.x = cathodeX + 2;
        og.vx *= -0.5; // bounce slightly
      }
    }

    // Update Water Droplets
    for (let w = waterDroplets.length - 1; w >= 0; w--) {
      const drop = waterDroplets[w];
      drop.x += drop.vx;
      drop.y += drop.vy;
      if (drop.y > H || drop.x > W) {
        waterDroplets.splice(w, 1);
      }
    }

    // Calculate Cell Metrics
    const activeCurrent = Math.min(h2Rate, o2Rate) * 0.045; // Amperes
    const openCellV = 1.18; // Volts
    const cellV = Math.max(0.4, openCellV - (activeCurrent * (loadR * 0.02 + 0.1)));
    const powerW = cellV * activeCurrent;
    const waterRate = (activeCurrent * 7.5).toFixed(1);

    // Circuit electron flow speed
    const electronSpeed = activeCurrent * 0.025 + 0.002;
    circuitElectrons.forEach(e => {
      e.progress = (e.progress + electronSpeed) % 1.0;
    });

    // Update Readouts
    if (outVolt) outVolt.textContent = `${cellV.toFixed(2)} V`;
    if (outCurr) outCurr.textContent = `${activeCurrent.toFixed(2)} A`;
    if (outPwr) outPwr.textContent = `${powerW.toFixed(2)} W`;
    if (outWater) outWater.textContent = `${waterRate} mL/h`;
  }

  function render() {
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Background
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, H);

    const anodeX = W * 0.32;
    const memX = W * 0.44;
    const memW = W * 0.12;
    const cathodeX = memX + memW;
    const topY = 120;
    const botY = H - 60;
    const cellH = botY - topY;

    // 1. Gas Flow Channels
    // Anode Fuel Channel (Left)
    ctx.fillStyle = 'rgba(2, 132, 199, 0.15)';
    ctx.fillRect(40, topY, anodeX - 40, cellH);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 12px Prompt';
    ctx.fillText('ทางเข้าแก๊สไฮโดรเจน H₂ (Fuel)', 50, topY - 12);

    // Cathode Air Channel (Right)
    ctx.fillStyle = 'rgba(220, 38, 38, 0.15)';
    ctx.fillRect(cathodeX + 25, topY, W - cathodeX - 65, cellH);
    ctx.fillStyle = '#f87171';
    ctx.font = 'bold 12px Prompt';
    ctx.fillText('ทางเข้าแก๊สออกซิเจน O₂ / อากาศ', cathodeX + 35, topY - 12);

    // 2. Anode Platinum Catalyst Plate (-)
    const anGrad = ctx.createLinearGradient(anodeX, 0, memX, 0);
    anGrad.addColorStop(0, '#64748b');
    anGrad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = anGrad;
    ctx.fillRect(anodeX, topY, memX - anodeX, cellH);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px Prompt';
    ctx.fillText('ขั้วแอโนด (-)', anodeX + 6, topY + 25);
    ctx.font = '9px Sarabun';
    ctx.fillText('ตัวเร่ง Pt', anodeX + 12, topY + 40);

    // 3. Proton Exchange Membrane (PEM) Electrolyte
    const pemGrad = ctx.createLinearGradient(memX, 0, memX + memW, 0);
    pemGrad.addColorStop(0, '#fef08a');
    pemGrad.addColorStop(0.5, '#fde047');
    pemGrad.addColorStop(1, '#eab308');
    ctx.fillStyle = pemGrad;
    ctx.fillRect(memX, topY, memW, cellH);
    ctx.fillStyle = '#78350f';
    ctx.font = 'bold 11px Prompt';
    ctx.fillText('เยื่อ PEM', memX + 10, topY + 25);
    ctx.font = '9px Sarabun';
    ctx.fillText('ยอมให้เฉพาะ H⁺ ผ่าน', memX + 4, topY + 40);

    // 4. Cathode Platinum Catalyst Plate (+)
    const catGrad = ctx.createLinearGradient(cathodeX, 0, cathodeX + 25, 0);
    catGrad.addColorStop(0, '#94a3b8');
    catGrad.addColorStop(1, '#64748b');
    ctx.fillStyle = catGrad;
    ctx.fillRect(cathodeX, topY, 25, cellH);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px Prompt';
    ctx.fillText('ขั้วแคโทด (+)', cathodeX + 3, topY + 25);

    // 5. Draw External Wire Circuit at Top with Motor Load
    const wireY = 50;
    const motorX = W / 2;

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(anodeX + 10, topY);
    ctx.lineTo(anodeX + 10, wireY);
    ctx.lineTo(motorX - 30, wireY);
    ctx.moveTo(motorX + 30, wireY);
    ctx.lineTo(cathodeX + 12, wireY);
    ctx.lineTo(cathodeX + 12, topY);
    ctx.stroke();

    // Electric Motor Box
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(motorX, wireY, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#b45309';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('M', motorX - 7, wireY + 5);

    // Circuit Electrons in Wire
    const wirePathLen = (motorX - 30 - (anodeX + 10)) + 60 + ((cathodeX + 12) - (motorX + 30)) + (topY - wireY) * 2;
    circuitElectrons.forEach(e => {
      let p = e.progress;
      let cx = 0, cy = 0;
      if (p < 0.25) {
        // going up from anode
        cx = anodeX + 10;
        cy = topY - p * 4 * (topY - wireY);
      } else if (p < 0.5) {
        // moving towards motor
        const sub = (p - 0.25) * 4;
        cx = anodeX + 10 + sub * ((cathodeX + 12) - (anodeX + 10));
        cy = wireY;
      } else if (p < 0.75) {
        // moving through cathode side
        const sub = (p - 0.5) * 4;
        cx = anodeX + 10 + (0.5 + sub * 0.5) * ((cathodeX + 12) - (anodeX + 10));
        cy = wireY;
      } else {
        // down to cathode
        cx = cathodeX + 12;
        cy = wireY + (p - 0.75) * 4 * (topY - wireY);
      }

      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // 6. Draw H2 Molecules (Cyan double spheres)
    h2Gas.forEach(g => {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(g.x - 3, g.y, 4, 0, Math.PI * 2);
      ctx.arc(g.x + 3, g.y, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    // 7. Draw H+ Protons in Membrane (Yellow spheres)
    protons.forEach(pr => {
      ctx.fillStyle = '#ca8a04';
      ctx.shadowColor = '#ca8a04';
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // 8. Draw O2 Molecules (Red double spheres)
    o2Gas.forEach(og => {
      ctx.fillStyle = '#f87171';
      ctx.beginPath();
      ctx.arc(og.x - 4, og.y, 5, 0, Math.PI * 2);
      ctx.arc(og.x + 4, og.y, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    // 9. Draw Water Droplets (Blue tear shapes)
    waterDroplets.forEach(d => {
      ctx.fillStyle = '#60a5fa';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // Exhaust water drainage label
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 12px Prompt';
    ctx.fillText('น้ำบริสุทธิ์ H₂O ระบายออก (Zero Emission)', cathodeX + 35, botY + 30);
  }

  loop();
}

/* --------------------------------------------------------------------------
   5. INTERACTIVE QUIZ ENGINE (2 Sets x 10 Questions = 20 Questions Total)
   -------------------------------------------------------------------------- */
const QUIZ_DATA = {
  set1: [
    {
      id: 1,
      question: "1. เซลล์สุริยะ (Solar Cell) หรือเซลล์โฟโตโวลตาอิก ทำหน้าที่เปลี่ยนพลังงานรูปใดเป็นพลังงานรูปใด?",
      options: [
        "A. เปลี่ยนพลังงานความร้อนเป็นพลังงานไฟฟ้า",
        "B. เปลี่ยนพลังงานแสงอาทิตย์เป็นพลังงานไฟฟ้า",
        "C. เปลี่ยนพลังงานเคมีเป็นพลังงานไฟฟ้า",
        "D. เปลี่ยนพลังงานกลเป็นพลังงานไฟฟ้า"
      ],
      correct: 1,
      explanation: "คำตอบที่ถูกต้องคือ <strong>B</strong><br>เซลล์สุริยะ (Solar cell หรือ Photovoltaic cell) เป็นอุปกรณ์สารกึ่งตัวนำที่ทำหน้าที่เปลี่ยน <em>พลังงานแสงอาทิตย์ (Solar Energy)</em> เป็น <em>พลังงานไฟฟ้า (Electrical Energy)</em> โดยตรงผ่านปรากฏการณ์โฟโตโวลตาอิก (Photovoltaic effect)"
    },
    {
      id: 2,
      question: "2. สารกึ่งตัวนำชนิด n (n-type semiconductor) ที่ใช้ในโครงสร้างเซลล์สุริยะ มีอนุภาคพาหะส่วนใหญ่ (Majority carrier) คืออนุภาคใด?",
      options: [
        "A. โฮล (Holes หรือประจุบวกสมมติ)",
        "B. อิเล็กตรอนอิสระ (Free electrons)",
        "C. โปรตอนในนิวเคลียส",
        "D. นิวตรอนอิสระ"
      ],
      correct: 1,
      explanation: "คำตอบที่ถูกต้องคือ <strong>B</strong><br>สารกึ่งตัวนำชนิด n (Negative) เกิดจากการโดปซิลิคอนด้วยธาตุหมู่ V (เช่น ฟอสฟอรัส) ทำให้มี <em>อิเล็กตรอนอิสระส่วนเกิน</em> ทำหน้าที่เป็นพาหะส่วนใหญ่ ส่วนสารกึ่งตัวนำชนิด p จะมีโฮลเป็นพาหะส่วนใหญ่"
    },
    {
      id: 3,
      question: "3. เมื่อโฟตอนของแสงอาทิตย์ที่มีพลังงานสูงกว่าแถบพลังงานต้องห้าม (Bandgap) ตกกระทบที่รอยต่อ p-n ของเซลล์สุริยะ จะเกิดสิ่งใดขึ้น?",
      options: [
        "A. เกิดการแตกตัวเป็นคู่อิเล็กตรอน-โฮล (Electron-Hole Pair) และถูกสนามไฟฟ้าภายในผลักแยกออกจากกัน",
        "B. นิวเคลียสของซิลิคอนเกิดปฏิกิริยานิวเคลียร์ฟิชชัน",
        "C. เกิดการหลอมรวมเป็นนิวเคลียสชนิดใหม่ที่หนักขึ้น",
        "D. ซิลิคอนจะคายความร้อนออกมากลายเป็นไอน้ำหมุนกังหัน"
      ],
      correct: 0,
      explanation: "คำตอบที่ถูกต้องคือ <strong>A</strong><br>เมื่อแสงตกกระทบ พลังงานโฟตอนจะกระตุ้นให้อิเล็กตรอนในแถบวาเลนซ์หลุดขึ้นสู่แถบคอนดักชัน เกิดเป็น <em>คู่อิเล็กตรอน-โฮล</em> จากนั้น <strong>สนามไฟฟ้าภายใน (Internal Electric Field: $\\overset{\\rightharpoonup}{E}$)</strong> บริเวณรอยต่อ p-n จะทำหน้าที่ดันอิเล็กตรอนไปยังชั้น n และดันโฮลไปยังชั้น p ทำให้เกิดความต่างศักย์ไฟฟ้า"
    },
    {
      id: 4,
      question: "4. ไฟฟ้าที่ผลิตได้โดยตรงจากแผงเซลล์สุริยะมีลักษณะเป็นไฟฟ้าชนิดใด และหากต้องการนำไปใช้กับเครื่องใช้ไฟฟ้าในบ้านเรือนทั่วไป ต้องใช้อุปกรณ์ใดแปลงกระแส?",
      options: [
        "A. ไฟฟ้ากระแสสลับ (AC) / ต้องใช้เครื่องกำเนิดไฟฟ้า (Generator)",
        "B. ไฟฟ้ากระแสตรง (DC) / ต้องใช้อินเวอร์เตอร์ (Inverter) แปลงเป็นไฟฟ้ากระแสสลับ (AC)",
        "C. ไฟฟ้ากระแสตรง (DC) / ต้องใช้หม้อแปลงความถี่สูง (Transformer)",
        "D. ไฟฟ้ากระแสสลับ (AC) / ต้องใช้เรกูเลเตอร์ (Regulator)"
      ],
      correct: 1,
      explanation: "คำตอบที่ถูกต้องคือ <strong>B</strong><br>กระแสไฟฟ้าที่ได้จากเซลล์สุริยะเป็น <em>ไฟฟ้ากระแสตรง (DC)</em> เช่นเดียวกับแบตเตอรี่ แต่เครื่องใช้ไฟฟ้าในบ้านส่วนใหญ่ใช้ไฟฟ้ากระแสสลับ (AC, 220V 50Hz) จึงจำเป็นต้องมี <strong>อินเวอร์เตอร์ (Inverter หรือ เครื่องแปลงกระแสไฟฟ้า)</strong> เพื่อแปลงไฟฟ้ากระแสตรงเป็นไฟฟ้ากระแสสลับ"
    },
    {
      id: 5,
      question: "5. ปฏิกิริยานิวเคลียร์ฟิชชัน (Nuclear Fission) มีลักษณะสำคัญตามข้อใด?",
      options: [
        "A. นิวเคลียสที่มีมวลน้อยหลอมรวมกันเป็นนิวเคลียสที่มีมวลมากกว่า",
        "B. นิวเคลียสที่มีมวลมากแตกออกเป็นนิวเคลียสใหม่ที่มีมวลน้อยกว่า พร้อมปลดปล่อยพลังงานและนิวตรอน",
        "C. การถ่ายโอนอิเล็กตรอนระหว่างอะตอมของธาตุต่างชนิดกัน",
        "D. การเผาไหม้ของคาร์บอนร่วมกับแก๊สออกซิเจน"
      ],
      correct: 1,
      explanation: "คำตอบที่ถูกต้องคือ <strong>B</strong><br>ฟิชชัน (Fission) คือปฏิกิริยานิวเคลียร์ที่ <em>นิวเคลียสหนัก (มวลมาก) แตกออกเป็นนิวเคลียสที่เบากว่า (มวลน้อยกว่า)</em> เช่น เมื่อ $^{235}_{92}\\text{U}$ ดักจับนิวตรอนแล้วแตกออกเป็น $^{141}_{56}\\text{Ba}$ และ $^{92}_{36}\\text{Kr}$ พร้อมปล่อยนิวตรอนอิสระและพลังงานมหาศาล"
    },
    {
      id: 6,
      question: "6. พลังงานนิวเคลียร์มหาศาลที่ปลดปล่อยออกมาจากปฏิกิริยาฟิชชัน มีที่มาจากสิ่งใดตามทฤษฎีของอัลเบิร์ต ไอน์สไตน์?",
      options: [
        "A. ความเสียดทานระหว่างอนุภาคโปรตอน",
        "B. มวลรวมของอนุภาคหลังเกิดปฏิกิริยาน้อยกว่ามวลก่อนเกิดปฏิกิริยา (มวลพร่อง $\\Delta m$) ซึ่งเปลี่ยนเป็นพลังงานตาม $E = \\Delta m c^2$",
        "C. พลังงานความร้อนที่ดูดกลืนมาจากสิ่งแวดล้อมภายนอก",
        "D. ความดันบรรยากาศที่บีบอัดรอบนิวเคลียส"
      ],
      correct: 1,
      explanation: "คำตอบที่ถูกต้องคือ <strong>B</strong><br>ในการเกิดฟิชชัน มวลรวมของอนุภาคหลังปฏิกิริยาจะน้อยกว่ามวลรวมก่อนปฏิกิริยาเสมอ มวลที่หายไปนี้เรียกว่า <strong>มวลพร่อง (Mass Defect: $\\Delta m$)</strong> ซึ่งเปลี่ยนรูปไปเป็นพลังงานตามสมการ $E = \\Delta m c^2$ ของไอน์สไตน์"
    },
    {
      id: 7,
      question: "7. ในเครื่องปฏิกรณ์นิวเคลียร์ฟิชชัน 'แท่งควบคุม' (Control Rods) ทำหน้าที่อะไร?",
      options: [
        "A. ชะลอความเร็วของนิวตรอนให้ช้าลง",
        "B. ดูดกลืนอนุภาคนิวตรอนส่วนเกิน เพื่อควบคุมอัตราการเกิดปฏิกิริยาลูกโซ่ให้อยู่ในระดับที่เหมาะสม",
        "C. เป็นเชื้อเพลิงนิวเคลียร์ในการแตกตัว",
        "D. หล่อเย็นไอน้ำให้กลั่นตัวกลับเป็นน้ำเหลว"
      ],
      correct: 1,
      explanation: "คำตอบที่ถูกต้องคือ <strong>B</strong><br>แท่งควบคุม (มักทำจากโบรอน หรือ แคดเมียม) มีสมบัติในการ <em>ดูดกลืนนิวตรอน</em> ได้ดีมาก จึงใช้สอดเข้า-ดึงออกจากแกนปฏิกรณ์เพื่อควบคุมจำนวนนิวตรอนที่จะไปทำให้เกิดฟิชชันต่อ ช่วยให้ปฏิกิริยาลูกโซ่อยู่ในสภาวะวิกฤตที่เสถียร ($k = 1$)"
    },
    {
      id: 8,
      question: "8. ปฏิกิริยานิวเคลียร์ฟิวชันระหว่าง ดิวเทอเรียม ($^2_1\\text{H}$) และ ทริเทียม ($^3_1\\text{H}$) ได้ผลผลิตเป็นนิวเคลียสของธาตุใดและอนุภาคใด?",
      options: [
        "A. ฮีเลียม ($^4_2\\text{He}$) และ อนุภาคนิวตรอน ($^1_0\\text{n}$)",
        "B. ยูเรเนียม ($^{235}_{92}\\text{U}$) และ โปรตอน ($^1_1\\text{p}$)",
        "C. คาร์บอน ($^{12}_6\\text{C}$) และ อิเล็กตรอน ($^0_{-1}\\text{e}$)",
        "D. ไฮโดรเจน ($^1_1\\text{H}$) และ รังสีแอลฟา"
      ],
      correct: 0,
      explanation: "คำตอบที่ถูกต้องคือ <strong>A</strong><br>สมการปฏิกิริยาฟิวชันคือ: $^2_1\\text{H} + ^3_1\\text{H} \\rightarrow ^4_2\\text{He} + ^1_0\\text{n} + \\text{พลังงาน}$ โดยจะได้นิวเคลียสของฮีเลียม-4 (อนุภาคแอลฟา) ร่วมกับนิวตรอนอิสระพลังงานสูง 1 อนุภาค และพลังงาน 17.6 MeV"
    },
    {
      id: 9,
      question: "9. แบตเตอรี่แบบทุติยภูมิ (Secondary Battery) มีลักษณะแตกต่างจากแบตเตอรี่แบบปฐมภูมิ (Primary Battery) อย่างไร?",
      options: [
        "A. แบตเตอรี่ทุติยภูมิไม่สามารถประจุหรือชาร์จไฟซ้ำได้ ใช้ครั้งเดียวทิ้ง",
        "B. แบตเตอรี่ทุติยภูมิสามารถประจุไฟฟ้า (Recharge) เพื่อนำกลับมาใช้ซ้ำได้หลายครั้ง",
        "C. แบตเตอรี่ทุติยภูมิเปลี่ยนพลังงานนิวเคลียร์เป็นพลังงานไฟฟ้า",
        "D. แบตเตอรี่ทุติยภูมิให้ไฟฟ้ากระแสสลับเท่านั้น"
      ],
      correct: 1,
      explanation: "คำตอบที่ถูกต้องคือ <strong>B</strong><br>แบตเตอรี่ปฐมภูมิ (Primary) เกิดปฏิกิริยาเคมีที่ผันกลับไม่ได้ เมื่อสารเคมีทำปฏิกิริยาหมดจะไม่สามารถชาร์จไฟได้อีก ส่วน <em>แบตเตอรี่ทุติยภูมิ (Secondary)</em> เกิดปฏิกิริยาเคมีที่ผันกลับได้ จึงสามารถอัดประจุไฟฟ้า (Recharge) เพื่อนำกลับมาใช้ใหม่ได้ เช่น แบตเตอรี่ลิเทียมไอออน หรือแบตเตอรี่ตะกั่ว-กรด"
    },
    {
      id: 10,
      question: "10. ในเซลล์เชื้อเพลิงไฮโดรเจน (Hydrogen Fuel Cell) สารเคมีใดทำหน้าที่เป็นเชื้อเพลิง และผลผลิตพลอยได้คืออะไร?",
      options: [
        "A. ใช้แก๊สธรรมชาติเป็นเชื้อเพลิง / ได้คาร์บอนมอนอกไซด์และควันพิษ",
        "B. ใช้แก๊สไฮโดรเจนเป็นเชื้อเพลิง ทำปฏิกิริยากับออกซิเจน / ได้น้ำบริสุทธิ์และความร้อน",
        "C. ใช้ถ่านหินเป็นเชื้อเพลิง / ได้แก๊สซัลเฟอร์ไดออกไซด์",
        "D. ใช้น้ำเป็นเชื้อเพลิง / ได้แก๊สไฮโดรเจนและออกซิเจน"
      ],
      correct: 1,
      explanation: "คำตอบที่ถูกต้องคือ <strong>B</strong><br>เซลล์เชื้อเพลิงจ่ายแก๊สไฮโดรเจน ($\\text{H}_2$) เข้าที่ขั้วแอโนด และแก๊สออกซิเจน ($\\text{O}_2$) เข้าที่ขั้วแคโทด ปฏิกิริยารวมคือ $2\\text{H}_2 + \\text{O}_2 \\rightarrow 2\\text{H}_2\\text{O} + \\text{พลังงานไฟฟ้า} + \\text{ความร้อน}$ ผลผลิตจึงมีเพียงน้ำบริสุทธิ์และไอความร้อน ปราศจากมลพิษ"
    }
  ],

  set2: [
    {
      id: 11,
      question: "11. แผงเซลล์สุริยะขนาด $2\\text{ m}^2$ ได้รับพลังงานแสงอาทิตย์ตกกระทบด้วยอัตรา $1,000\\text{ W/m}^2$ สามารถผลิตกำลังไฟฟ้าออกมาได้ $360\\text{ W}$ แผงเซลล์สุริยะนี้มีประสิทธิภาพร้อยละเท่าใด?",
      options: [
        "A. ร้อยละ 13%",
        "B. ร้อยละ 18%",
        "C. ร้อยละ 20%",
        "D. ร้อยละ 36%"
      ],
      correct: 1,
      explanation: "คำตอบที่ถูกต้องคือ <strong>B</strong><br>กำลังแสงอาทิตย์ทั้งหมดที่ตกกระทบ: $P_{\\text{in}} = 1,000\\text{ W/m}^2 \\times 2\\text{ m}^2 = 2,000\\text{ W}$<br>กำลังไฟฟ้าที่ผลิตได้: $P_{\\text{out}} = 360\\text{ W}$<br>สูตร: $\\text{ประสิทธิภาพ} = \\frac{P_{\\text{out}}}{P_{\\text{in}}} \\times 100\\% = \\frac{360}{2,000} \\times 100\\% = 18\\%$"
    },
    {
      id: 12,
      question: "12. ระบบการติดตั้งเซลล์สุริยะแบบ On-Grid (เชื่อมต่อสายส่ง) มีจุดเด่นและข้อควรคำนึงถึงตามข้อใด?",
      options: [
        "A. ต้องใช้แบตเตอรี่ขนาดใหญ่มากเพื่อกักเก็บพลังงานไว้ใช้ทั้งหมด",
        "B. ประหยัดค่าไฟช่วงกลางวันได้ดีและต้นทุนต่ำสุด แต่หากไฟจากการไฟฟ้าดับ ระบบจะตัดการทำงานอัตโนมัติเพื่อความปลอดภัยของช่างซ่อมบำรุง",
        "C. สามารถจ่ายไฟได้ต่อเนื่องตลอด 24 ชั่วโมงแม้ไม่มีแสงแดดและไม่มีสายส่ง",
        "D. ผลิตเฉพาะไฟฟ้าแรงดันสูงระดับกิโลโวลต์เท่านั้น"
      ],
      correct: 1,
      explanation: "คำตอบที่ถูกต้องคือ <strong>B</strong><br>ระบบ On-Grid ไม่จำเป็นต้องมีแบตเตอรี่ จึงลงทุนต่ำสุดและคืนทุนเร็ว แต่มีข้อบังคับความปลอดภัย (Anti-Islanding Protection) คือเมื่อไฟฟ้าของสายส่งการไฟฟ้าดับ อินเวอร์เตอร์ออนกริดจะต้องหยุดจ่ายไฟทันทีเพื่อป้องกันกระแสไฟย้อนไปทำอันตรายต่อเจ้าหน้าที่การไฟฟ้าที่กำลังซ่อมสายไฟ"
    },
    {
      id: 13,
      question: "13. จากสมการ $E = \\Delta m c^2$ หากในปฏิกิริยาฟิชชันของยูเรเนียม-235 มีมวลพร่องไป $\\Delta m = 0.356 \\times 10^{-27}\\text{ kg}$ จะปลดปล่อยพลังงานออกมาประมาณกี่จูล? (กำหนด $c = 3 \\times 10^8\\text{ m/s}$)",
      options: [
        "A. $1.068 \\times 10^{-19}\\text{ J}$",
        "B. $3.204 \\times 10^{-11}\\text{ J}$",
        "C. $3.204 \\times 10^{-20}\\text{ J}$",
        "D. $9.612 \\times 10^{-11}\\text{ J}$"
      ],
      correct: 1,
      explanation: "คำตอบที่ถูกต้องคือ <strong>B</strong><br>จาก $E = \\Delta m \\cdot c^2$<br>$E = (0.356 \\times 10^{-27}\\text{ kg}) \\times (3 \\times 10^8\\text{ m/s})^2$<br>$E = 0.356 \\times 10^{-27} \\times 9 \\times 10^{16} = 3.204 \\times 10^{-11}\\text{ J}$<br>ซึ่งค่านี้เป็นพลังงานต่อหนึ่งนิวเคลียส หากเกิดฟิชชันเป็นจำนวนมหาศาลจะให้พลังงานสูงกว่าการเผาไหม้เชื้อเพลิงฟอสซิลถึง 10 ล้านเท่า"
    },
    {
      id: 14,
      question: "14. เหตุใดน้ำในระบบหล่อเย็นวงรอบที่ 3 (Tertiary Loop หรือหอระบายความร้อน) ของโรงไฟฟ้านิวเคลียร์ จึงไม่มีสารกัมมันตรังสีปนเปื้อนออกสู่สิ่งแวดล้อม?",
      options: [
        "A. เพราะน้ำผ่านการกรองด้วยแสงเลเซอร์กำลังสูง",
        "B. เพราะระบบน้ำหล่อเย็นภายนอกถูกออกแบบแยกขาดจากระบบน้ำที่สัมผัสกับแท่งเชื้อเพลิงในถังปฏิกรณ์อย่างสิ้นเชิงผ่านเครื่องแลกเปลี่ยนความร้อน",
        "C. เพราะสารกัมมันตรังสีถูกทำลายด้วยความร้อนจนระเหยหายไปหมด",
        "D. เพราะน้ำในหอระบายความร้อนเป็นสารสังเคราะห์ชนิดพิเศษที่ดูดซับรังสีไม่ได้"
      ],
      correct: 1,
      explanation: "คำตอบที่ถูกต้องคือ <strong>B</strong><br>โรงไฟฟ้านิวเคลียร์ทำงานผ่าน 3 ระบบวงรอบ (Loops) ที่แยกออกจากกัน: วงรอบที่ 1 (Primary) สัมผัสแท่งเชื้อเพลิงในระบบปิดความดันสูง $\\rightarrow$ ถ่ายโอนความร้อนให้วงรอบที่ 2 (Secondary) เพื่อต้มน้ำเป็นไอน้ำไปหมุนกังหัน $\\rightarrow$ ไอน้ำถ่ายโอนความร้อนให้วงรอบที่ 3 (Tertiary) ที่เครื่องควบแน่น ดังนั้นน้ำที่ระบายออกสู่หอหล่อเย็นจึงไม่เคยสัมผัสกับสารกัมมันตรังสีเลย ไอน้ำที่เห็นลอยขึ้นจึงเป็นไอน้ำบริสุทธิ์ 100%"
    },
    {
      id: 15,
      question: "15. เมื่อเปรียบเทียบระหว่าง 'ฟิชชัน' และ 'ฟิวชัน' ข้อความใดต่อไปนี้ถูกต้องที่สุด?",
      options: [
        "A. ฟิชชันให้พลังงานต่อน้ำหนักเชื้อเพลิงมากกว่าฟิวชันประมาณ 3-5 เท่า",
        "B. ฟิวชันให้พลังงานต่อน้ำหนักเชื้อเพลิงมากกว่าฟิชชันประมาณ 3-5 เท่า และเชื้อเพลิง (ไอโซโทปไฮโดรเจน) มีอยู่มหาศาลในน้ำทะเล",
        "C. ฟิวชันก่อให้เกิดกากกัมมันตรังสีอายุยืนที่กำจัดได้ยากกว่าฟิชชันมาก",
        "D. ฟิชชันต้องใช้อุณหภูมิสูงกว่า 100 ล้านองศาเซลเซียสจึงจะเริ่มเกิดปฏิกิริยาได้"
      ],
      correct: 1,
      explanation: "คำตอบที่ถูกต้องคือ <strong>B</strong><br>เมื่อพิจารณาพลังงานที่ได้ต่อน้ำหนักเชื้อเพลิง (Energy per mass) <em>ฟิวชันให้พลังงานมากกว่าฟิชชันประมาณ 3-5 เท่า</em> อีกทั้งเชื้อเพลิงคือดิวเทอเรียมซึ่งสกัดได้จากน้ำทะเล และฟิวชันไม่ก่อให้เกิดกากกัมมันตรังสีอายุยืนนับหมื่นปีเหมือนฟิชชัน"
    },
    {
      id: 16,
      question: "16. เหตุใดการสร้างปฏิกิริยานิวเคลียร์ฟิวชันเพื่อผลิตไฟฟ้าบนโลกจึงทำได้ยากกว่าฟิชชันมาก?",
      options: [
        "A. เพราะนิวเคลียสของไฮโดรเจนทั้งสองมีประจุบวก จึงมีแรงผลักไฟฟ้าคูลอมบ์สูงมาก ต้องใช้อุณหภูมิสูงกว่า 100-150 ล้านองศาเซลเซียสเพื่อกักเก็บพลาสมา",
        "B. เพราะบนโลกไม่มีไฮโดรเจนและออกซิเจน",
        "C. เพราะฟิวชันปล่อยรังสีแกมมารุนแรงจนทำลายอุปกรณ์อิเล็กทรอนิกส์ทั้งหมด",
        "D. เพราะฟิวชันเกิดขึ้นได้เฉพาะในสุญญากาศของอวกาศลึกเท่านั้น"
      ],
      correct: 0,
      explanation: "คำตอบที่ถูกต้องคือ <strong>A</strong><br>นิวเคลียสมีประจุบวกทั้งคู่ (โปรตอน) เมื่อเข้าใกล้กันจะเกิด <strong>แรงผลักทางไฟฟ้าคูลอมบ์ (Coulomb Repulsion)</strong> อย่างมหาศาล การจะหลอมรวมกันได้ต้องให้อนุภาคมีพลังงานจลน์สูงยิ่งยวด นั่นคือต้องมีอุณหภูมิสูงกว่า 100-150 ล้านองศาเซลเซียส และต้องใช้สนามแม่เหล็กกักขังพลาสมาไว้ในเครื่องโทคาแมค (Tokamak) ซึ่งเทคโนโลยีปัจจุบันยังอยู่ระหว่างการทดลองเพื่อให้ได้พลังงานสุทธิที่เสถียร"
    },
    {
      id: 17,
      question: "17. ขณะที่แบตเตอรี่ลิเทียมไอออนกำลังจ่ายไฟฟ้าให้อุปกรณ์ (Discharging: คายประจุ) ลิเทียมไอออน ($\\text{Li}^+$) และอิเล็กตรอน ($\\text{e}^-$) เคลื่อนที่อย่างไร?",
      options: [
        "A. $\\text{Li}^+$ เคลื่อนจากขั้วบวกไปขั้วลบผ่านวงจรภายนอก",
        "B. $\\text{Li}^+$ เคลื่อนจากขั้วลบ (แกรไฟต์) ผ่านสารละลายอิเล็กโทรไลต์ไปยังขั้วบวก (ออกไซด์ของโลหะ) ส่วนอิเล็กตรอนวิ่งผ่านวงจรภายนอก",
        "C. อิเล็กตรอนวิ่งผ่านแผ่นกั้นรูพรุน (Separator) จากขั้วบวกไปขั้วลบ",
        "D. ทั้งลิเทียมไอออนและอิเล็กตรอนหยุดนิ่งอยู่กับที่"
      ],
      correct: 1,
      explanation: "คำตอบที่ถูกต้องคือ <strong>B</strong><br>ขณะคายประจุ (Discharge): ลิเทียมที่สะสมอยู่ในแกรไฟต์ที่ขั้วลบจะแตกตัวเป็น $\\text{Li}^+$ และ $\\text{e}^-$ โดย $\\text{Li}^+$ จะเคลื่อนที่ผ่านสารละลายอิเล็กโทรไลต์และแผ่นกั้น (Separator) ไปฝังตัวที่ขั้วบวก ในขณะที่ $\\text{e}^-$ ไม่สามารถผ่านแผ่นกั้นได้ จึงถูกบังคับให้วิ่งผ่านวงจรภายนอกเพื่อจ่ายพลังงานให้กับอุปกรณ์ไฟฟ้า"
    },
    {
      id: 18,
      question: "18. ในเทคโนโลยีด้านพลังงานสำหรับอาคารและที่พักอาศัย ข้อใดอธิบายหลักการลดการถ่ายโอนความร้อนได้ถูกต้อง?",
      options: [
        "A. ผนังสองชั้นที่มีช่องว่างอากาศตรงกลางช่วยลดการถ่ายโอนความร้อน เพราะอากาศนิ่งเป็นฉนวนความร้อนที่ดี",
        "B. แผ่นอะลูมิเนียมฟอยล์ใต้หลังคาทำหน้าที่ดูดซับความร้อนจากแสงอาทิตย์เข้ามาภายในบ้าน",
        "C. การใช้กระจกใสธรรมดาช่วยประหยัดพลังงานได้ดีกว่ากระจกเขียวตัดแสง",
        "D. การใช้ผนังคอนกรีตทึบหนาชั้นเดียวจะถ่ายโอนความร้อนช้ากว่าผนังอิฐมวลเบา"
      ],
      correct: 0,
      explanation: "คำตอบที่ถูกต้องคือ <strong>A</strong><br>อากาศนิ่งมีค่าการนำความร้อนต่ำมาก จึงเป็นฉนวนความร้อนที่ดี การสร้างผนัง 2 ชั้นโดยเว้นช่องว่างอากาศไว้ตรงกลาง หรือการใช้อิฐมวลเบาที่มีโพรงอากาศขนาดเล็กกระจายอยู่ จะช่วยลดอัตราการถ่ายโอนความร้อนจากภายนอกเข้าสู่อาคารได้อย่างมีประสิทธิภาพ ส่วนอะลูมิเนียมฟอยล์ทำหน้าที่ <em>สะท้อนรังสีความร้อน</em> ไม่ใช่ดูดซับ"
    },
    {
      id: 19,
      question: "19. มอเตอร์ประสิทธิภาพสูง (High-Efficiency Motor) ในภาคอุตสาหกรรม สามารถช่วยประหยัดพลังงานได้อย่างไร?",
      options: [
        "A. ใช้วัสดุแม่เหล็กและขดลวดทองแดงคุณภาพสูง ทำให้ลดการสูญเสียพลังงานในรูปความร้อนได้ร้อยละ 25-30",
        "B. เปลี่ยนมอเตอร์ไฟฟ้าเป็นเครื่องยนต์ดีเซลเผาไหม้ภายใน",
        "C. ลดกำลังแรงบิดของมอเตอร์ลงครึ่งหนึ่งตลอดเวลา",
        "D. ใช้สารกัมมันตรังสีเป็นแหล่งขับเคลื่อนมอเตอร์"
      ],
      correct: 0,
      explanation: "คำตอบที่ถูกต้องคือ <strong>A</strong><br>มอเตอร์ประสิทธิภาพสูงได้รับการออกแบบทางวิศวกรรมให้ลดการสูญเสียพลังงาน (Losses) ทั้งการสูญเสียในขดลวดทองแดง แกนเหล็กแม่เหล็กไฟฟ้า และความเสียดทานในตลับลูกปืน ทำให้สามารถทำงานได้แรงบิดเท่าเดิมแต่ลดการสูญเสียพลังงานไฟฟ้าลงได้ถึง 25 - 30%"
    },
    {
      id: 20,
      question: "20. ข้อใดคือความท้าทายหลักที่ทำให้การใช้งาน 'เซลล์เชื้อเพลิงไฮโดรเจน' ยังไม่แพร่หลายเท่าที่ควรในปัจจุบัน?",
      options: [
        "A. เซลล์เชื้อเพลิงปล่อยแก๊สเรือนกระจกปริมาณมหาศาล",
        "B. เซลล์เชื้อเพลิงมีราคาต้นทุนสูง การสึกกร่อนของเซลล์ และยังมีสถานีเติมแก๊สไฮโดรเจนไม่ครอบคลุมเพียงพอ",
        "C. ประสิทธิภาพในการเปลี่ยนพลังงานเคมีเป็นพลังงานไฟฟ้าต่ำกว่าเครื่องยนต์ทั่วไปมาก",
        "D. เซลล์เชื้อเพลิงส่งเสียงดังและมีน้ำหนักมากเกินไปสำหรับยานพาหนะ"
      ],
      correct: 1,
      explanation: "คำตอบที่ถูกต้องคือ <strong>B</strong><br>แม้เซลล์เชื้อเพลิงจะมีประสิทธิภาพสูงถึง 60-75% ปราศจากมลพิษ และทำงานเงียบ แต่วัสดุตัวเร่งปฏิกิริยา (เช่น แพลทินัม: Pt) มีราคาสูง เซลล์เกิดการเสื่อมสภาพได้ และโครงสร้างพื้นฐานอย่างสถานีเติมแก๊สไฮโดรเจน (Hydrogen Refueling Stations) ยังมีอยู่น้อยมากในปัจจุบัน"
    }
  ]
};

let currentSet = 'set1';
let currentQuestionIndex = 0;
let userAnswers = {};
let score = 0;

function initQuizEngine() {
  const tabSet1 = document.getElementById('quiz-tab-1');
  const tabSet2 = document.getElementById('quiz-tab-2');
  const btnNext = document.getElementById('quiz-btn-next');
  const btnRestart = document.getElementById('quiz-btn-restart');

  if (tabSet1 && tabSet2) {
    tabSet1.addEventListener('click', () => switchQuizSet('set1'));
    tabSet2.addEventListener('click', () => switchQuizSet('set2'));
  }

  if (btnNext) {
    btnNext.addEventListener('click', handleNextQuestion);
  }

  if (btnRestart) {
    btnRestart.addEventListener('click', () => {
      startQuiz(currentSet);
    });
  }

  startQuiz('set1');
}

function switchQuizSet(setName) {
  currentSet = setName;
  document.getElementById('quiz-tab-1').classList.toggle('active', setName === 'set1');
  document.getElementById('quiz-tab-2').classList.toggle('active', setName === 'set2');
  startQuiz(setName);
}

function startQuiz(setName) {
  currentSet = setName;
  currentQuestionIndex = 0;
  userAnswers = {};
  score = 0;

  // Toggle screens
  const quizCard = document.getElementById('quiz-active-card');
  const summaryCard = document.getElementById('quiz-summary-card');
  if (quizCard) quizCard.style.display = 'flex';
  if (summaryCard) summaryCard.style.display = 'none';

  loadQuestion(currentQuestionIndex);
}

function loadQuestion(index) {
  const questions = QUIZ_DATA[currentSet];
  const q = questions[index];
  if (!q) return;

  // Update progress & live score
  const stepText = document.getElementById('quiz-current-step');
  const scoreText = document.getElementById('quiz-live-score');
  if (stepText) stepText.textContent = `ข้อที่ ${index + 1} จาก ${questions.length}`;
  if (scoreText) scoreText.textContent = `คะแนนปัจจุบัน: ${score}/${index}`;

  // Update question text
  const qText = document.getElementById('quiz-question-text');
  if (qText) qText.innerHTML = q.question;

  // Hide feedback box
  const feedbackBox = document.getElementById('quiz-feedback-box');
  if (feedbackBox) feedbackBox.style.display = 'none';

  // Render options
  const optionsContainer = document.getElementById('quiz-options-container');
  if (!optionsContainer) return;
  optionsContainer.innerHTML = '';

  const btnNext = document.getElementById('quiz-btn-next');
  if (btnNext) {
    btnNext.disabled = true;
    btnNext.textContent = index === questions.length - 1 ? 'ดูผลการทดสอบ (Summary)' : 'ข้อถัดไป (Next)';
  }

  q.options.forEach((opt, optIndex) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-opt-btn';
    const letter = ['A', 'B', 'C', 'D'][optIndex];
    btn.innerHTML = `
      <span class="opt-letter">${letter}</span>
      <span class="opt-text">${opt.substring(3)}</span>
    `;

    btn.addEventListener('click', () => handleOptionSelect(optIndex));
    optionsContainer.appendChild(btn);
  });

  // Re-render KaTeX if KaTeX formulas exist inside question or options
  renderKaTeXFormulas();
}

function handleOptionSelect(selectedIndex) {
  const questions = QUIZ_DATA[currentSet];
  const q = questions[currentQuestionIndex];
  if (userAnswers[currentQuestionIndex] !== undefined) return; // already answered

  userAnswers[currentQuestionIndex] = selectedIndex;
  const isCorrect = selectedIndex === q.correct;
  if (isCorrect) score++;

  // Update UI options highlighting
  const optionButtons = document.querySelectorAll('.quiz-opt-btn');
  optionButtons.forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === q.correct) {
      btn.classList.add('correct');
    } else if (idx === selectedIndex) {
      btn.classList.add('wrong');
    }
  });

  // Display Feedback Box
  const feedbackBox = document.getElementById('quiz-feedback-box');
  const feedbackTitle = document.getElementById('quiz-feedback-title');
  const feedbackExplanation = document.getElementById('quiz-feedback-explanation');

  if (feedbackBox && feedbackTitle && feedbackExplanation) {
    feedbackBox.style.display = 'block';
    if (isCorrect) {
      feedbackTitle.className = 'quiz-feedback-title correct';
      feedbackTitle.innerHTML = 'ถูกต้องยอดเยี่ยม! 🎉';
    } else {
      feedbackTitle.className = 'quiz-feedback-title wrong';
      feedbackTitle.innerHTML = 'ยังไม่ถูกต้อง';
    }
    feedbackExplanation.innerHTML = q.explanation;
  }

  // Enable Next button
  const btnNext = document.getElementById('quiz-btn-next');
  if (btnNext) btnNext.disabled = false;

  // Re-render KaTeX in feedback explanation
  renderKaTeXFormulas();
}

function handleNextQuestion() {
  const questions = QUIZ_DATA[currentSet];
  if (currentQuestionIndex < questions.length - 1) {
    currentQuestionIndex++;
    loadQuestion(currentQuestionIndex);
  } else {
    showSummaryScreen();
  }
}

function showSummaryScreen() {
  const quizCard = document.getElementById('quiz-active-card');
  const summaryCard = document.getElementById('quiz-summary-card');
  if (quizCard) quizCard.style.display = 'none';
  if (summaryCard) summaryCard.style.display = 'block';

  const sumScore = document.getElementById('summary-score');
  const sumMsg = document.getElementById('summary-message');
  const questions = QUIZ_DATA[currentSet];

  if (sumScore) sumScore.textContent = score;

  if (sumMsg) {
    const percentage = (score / questions.length) * 100;
    if (percentage >= 80) {
      sumMsg.textContent = `ยอดเยี่ยมมาก! คุณทำได้ ${percentage}% มีความเข้าใจเนื้อหาบทเรียนพลังงานและหลักฟิสิกส์ได้อย่างลึกซึ้ง พร้อมสำหรับการสอบวัดผล`;
    } else if (percentage >= 50) {
      sumMsg.textContent = `ทำได้ดี! คุณทำได้ ${percentage}% ผ่านเกณฑ์การประเมิน แนะนำให้ทบทวนหัวข้อที่ยังไม่มั่นใจเพิ่มเติมเพื่อความแม่นยำยิ่งขึ้น`;
    } else {
      sumMsg.textContent = `ได้คะแนน ${percentage}% คุณควรกลับไปทบทวนเนื้อหาในส่วนของเซลล์สุริยะ ปฏิกิริยานิวเคลียร์ และเทคโนโลยีพลังงานอีกครั้ง แล้วลองทำแบบทดสอบใหม่อีกรอบนะครับ`;
    }
  }
}
