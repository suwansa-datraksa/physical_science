/* ==========================================================================
   วิทยาศาสตร์กายภาพ ม.5 เล่ม 2 — บทที่ 6 แสงสี (Light and Color)
   Interactive Engine: Navigation, 4 Optical Canvas Simulators, 20-Item Quiz
   ========================================================================== */

(function () {
  "use strict";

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

    const sectionIds = [
      "overview",
      "module-1",
      "module-2",
      "module-3",
      "module-4",
      "module-5",
      "module-6",
      "module-7",
      "module-8",
      "module-9",
      "module-quiz"
    ];
    const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

    function onScroll() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

      if (progressEl) progressEl.style.width = pct.toFixed(1) + "%";
      if (backToTopBtn) backToTopBtn.classList.toggle("visible", scrollTop > 420);

      let currentId = sectionIds[0];
      const offset = 150;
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
     Shared Optical Color Data Helpers
     ------------------------------------------------------------------------ */
  const RGB_NAMES = {
    "0,0,0": "สีดำ (ไม่มีแสงสีเข้าตา)",
    "1,0,0": "แสงสีแดง",
    "0,1,0": "แสงสีเขียว",
    "0,0,1": "แสงสีน้ำเงิน",
    "1,1,0": "แสงสีเหลือง",
    "1,0,1": "แสงสีแดงม่วง (Magenta)",
    "0,1,1": "แสงสีน้ำเงินเขียว (Cyan)",
    "1,1,1": "แสงขาว (ทุกแสงสี)"
  };

  const SURFACE_NAMES = {
    "0,0,0": "สีดำ",
    "1,0,0": "สีแดง",
    "0,1,0": "สีเขียว",
    "0,0,1": "สีน้ำเงิน",
    "1,1,0": "สีเหลือง",
    "1,0,1": "สีแดงม่วง",
    "0,1,1": "สีน้ำเงินเขียว",
    "1,1,1": "สีขาว"
  };

  function rgbKey(rgb) {
    return (rgb[0] ? 1 : 0) + "," + (rgb[1] ? 1 : 0) + "," + (rgb[2] ? 1 : 0);
  }

  function rgbToHex(rgb, darkWhite) {
    const r = rgb[0] ? 239 : 15;
    const g = rgb[1] ? 210 : 23;
    const b = rgb[2] ? 245 : 42;
    if (rgb[0] && rgb[1] && rgb[2]) return darkWhite ? "#ffffff" : "#f8fafc";
    if (!rgb[0] && !rgb[1] && !rgb[2]) return "#0f172a";
    if (rgb[0] && !rgb[1] && !rgb[2]) return "#ef4444";
    if (!rgb[0] && rgb[1] && !rgb[2]) return "#22c55e";
    if (!rgb[0] && !rgb[1] && rgb[2]) return "#2563eb";
    if (rgb[0] && rgb[1] && !rgb[2]) return "#facc15";
    if (rgb[0] && !rgb[1] && rgb[2]) return "#e879f9";
    if (!rgb[0] && rgb[1] && rgb[2]) return "#06b6d4";
    return "rgb(" + r + "," + g + "," + b + ")";
  }

  function listComponentsThai(rgb) {
    const arr = [];
    if (rgb[0]) arr.push("แดง");
    if (rgb[1]) arr.push("เขียว");
    if (rgb[2]) arr.push("น้ำเงิน");
    return arr.length ? arr.join(" + ") : "ไม่มี";
  }

  /* ------------------------------------------------------------------------
     3. Simulator 1: Color Blindness & Temporary Afterimage Lab (Activity 6.1)
     ------------------------------------------------------------------------ */
  function initColorBlindSimulator() {
    const tabAfter = document.getElementById("cb-tab-afterimage");
    const tabIsh = document.getElementById("cb-tab-ishihara");
    const panelAfter = document.getElementById("cb-panel-afterimage");
    const panelIsh = document.getElementById("cb-panel-ishihara");
    if (!tabAfter || !tabIsh || !panelAfter || !panelIsh) return;

    // --- Part A: Afterimage (Activity 6.1 Part 1) ---
    const afterCanvas = document.getElementById("cb-after-canvas");
    const stimSel = document.getElementById("cb-stim-color");
    const durSel = document.getElementById("cb-duration");
    const startBtn = document.getElementById("cb-start-btn");
    const switchBtn = document.getElementById("cb-switch-white-btn");
    const resetBtn = document.getElementById("cb-reset-btn");

    const timerOut = document.getElementById("cb-timer-out");
    const fatigueOut = document.getElementById("cb-cone-fatigue-out");
    const perceivedOut = document.getElementById("cb-perceived-out");
    const statusOut = document.getElementById("cb-status-out");

    const STIMULI = {
      red: {
        name: "วัตถุสีแดง",
        hex: "#ef4444",
        compHex: "#06b6d4",
        compName: "สีน้ำเงินเขียว (Cyan)",
        fatiguedCone: "เซลล์รูปกรวยสีแดงอ่อนล้า",
        activeCones: "กรวยเขียว + น้ำเงินทำงานเด่นกว่า"
      },
      green: {
        name: "วัตถุสีเขียว",
        hex: "#22c55e",
        compHex: "#e879f9",
        compName: "สีแดงม่วง (Magenta)",
        fatiguedCone: "เซลล์รูปกรวยสีเขียวอ่อนล้า",
        activeCones: "กรวยแดง + น้ำเงินทำงานเด่นกว่า"
      },
      blue: {
        name: "วัตถุสีน้ำเงิน",
        hex: "#2563eb",
        compHex: "#facc15",
        compName: "สีเหลือง (Yellow)",
        fatiguedCone: "เซลล์รูปกรวยสีน้ำเงินอ่อนล้า",
        activeCones: "กรวยแดง + เขียวทำงานเด่นกว่า"
      },
      yellow: {
        name: "วัตถุสีเหลือง",
        hex: "#eab308",
        compHex: "#2563eb",
        compName: "สีน้ำเงิน (Blue)",
        fatiguedCone: "เซลล์รูปกรวยแดง + เขียวอ่อนล้า",
        activeCones: "กรวยน้ำเงินทำงานเด่นกว่า"
      }
    };

    let afterPhase = "idle"; // idle | staring | white
    let elapsed = 0;
    let fatigueLevel = 0; // 0..1
    let lastTs = null;

    function updateAfterReadouts() {
      const cfg = STIMULI[stimSel.value];
      const targetDur = Number(durSel.value);
      if (afterPhase === "idle") {
        timerOut.textContent = "0 / " + targetDur + " วินาที";
        fatigueOut.textContent = "ปกติ 100% (R / G / B)";
        perceivedOut.textContent = cfg.name + " (รอเริ่มจ้อง)";
        statusOut.textContent = "พร้อมเริ่มกิจกรรม 6.1 ตอนที่ 1";
      } else if (afterPhase === "staring") {
        const rem = Math.max(0, targetDur - elapsed);
        timerOut.textContent = "เหลือ " + rem.toFixed(1) + " วินาที";
        fatigueOut.textContent = cfg.fatiguedCone + " (" + Math.round(fatigueLevel * 100) + "%)";
        perceivedOut.textContent = "กำลังจ้อง " + cfg.name;
        statusOut.textContent = "มองเครื่องหมาย + ตรงกลางภาพค้างไว้";
      } else {
        timerOut.textContent = "กำลังมองฉากขาว";
        fatigueOut.textContent = "ฟื้นตัว: " + Math.round((1 - fatigueLevel) * 100) + "%";
        perceivedOut.textContent = fatigueLevel > 0.12 ? cfg.compName : "สีขาวปกติ (หายเป็นปกติแล้ว)";
        statusOut.textContent = fatigueLevel > 0.12 ? "ตาบอดสีชั่วคราว: " + cfg.activeCones : "เซลล์รูปกรวยพักฟื้นตัวสมบูรณ์แล้ว";
      }
    }

    function drawAfterCanvas(ts) {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.1, (ts - lastTs) / 1000);
      lastTs = ts;

      const targetDur = Number(durSel.value);
      if (afterPhase === "staring") {
        elapsed += dt;
        fatigueLevel = Math.min(1, elapsed / targetDur);
        if (elapsed >= targetDur) {
          afterPhase = "white";
        }
        updateAfterReadouts();
      } else if (afterPhase === "white" && fatigueLevel > 0) {
        fatigueLevel = Math.max(0, fatigueLevel - dt * 0.085);
        updateAfterReadouts();
      }

      if (afterCanvas) {
        const ctx = afterCanvas.getContext("2d");
        const W = afterCanvas.width;
        const H = afterCanvas.height;
        const cfg = STIMULI[stimSel.value];

        ctx.clearRect(0, 0, W, H);
        if (afterPhase === "white") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, W, H);

          // Faint grid border for white paper
          ctx.strokeStyle = "#cbd5e1";
          ctx.lineWidth = 2;
          ctx.strokeRect(8, 8, W - 16, H - 16);

          // Complementary afterimage shape
          if (fatigueLevel > 0.02) {
            ctx.save();
            ctx.globalAlpha = Math.min(0.85, fatigueLevel * 0.9);
            ctx.fillStyle = cfg.compHex;
            ctx.beginPath();
            ctx.arc(W / 2, H / 2 - 10, 88, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Crosshair
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(W / 2 - 12, H / 2 - 10);
          ctx.lineTo(W / 2 + 12, H / 2 - 10);
          ctx.moveTo(W / 2, H / 2 - 22);
          ctx.lineTo(W / 2, H / 2 + 2);
          ctx.stroke();

          ctx.fillStyle = "#0f172a";
          ctx.font = "700 15px Sarabun, sans-serif";
          ctx.textAlign = "center";
          const msg =
            fatigueLevel > 0.12
              ? "ฉากสีขาว: มองเห็นภาพติดตาเป็น " + cfg.compName + " (" + cfg.activeCones + ")"
              : "พักสายตาแล้ว: เซลล์รูปกรวยฟื้นตัว กลับมามองเห็นฉากสีขาวปกติ";
          ctx.fillText(msg, W / 2, H - 24);
        } else {
          // Stimulus screen
          ctx.fillStyle = "#f1f5f9";
          ctx.fillRect(0, 0, W, H);

          // Stimulus Circle
          ctx.fillStyle = cfg.hex;
          ctx.beginPath();
          ctx.arc(W / 2, H / 2 - 10, 88, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = "#334155";
          ctx.stroke();

          // Fixation cross
          ctx.strokeStyle = stimSel.value === "yellow" ? "#0f172a" : "#ffffff";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(W / 2 - 12, H / 2 - 10);
          ctx.lineTo(W / 2 + 12, H / 2 - 10);
          ctx.moveTo(W / 2, H / 2 - 22);
          ctx.lineTo(W / 2, H / 2 + 2);
          ctx.stroke();

          ctx.fillStyle = "#0f172a";
          ctx.font = "700 15px Sarabun, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(
            afterPhase === "staring"
              ? "จ้องเครื่องหมาย + ตรงกลางค้างไว้ (" + Math.round(fatigueLevel * 100) + "%)"
              : "กด 'เริ่มจ้องสี' แล้วจ้องเครื่องหมาย + ค้างไว้ จากนั้นสลับมองฉากขาว",
            W / 2,
            H - 24
          );
        }
      }
      requestAnimationFrame(drawAfterCanvas);
    }

    startBtn.addEventListener("click", () => {
      afterPhase = "staring";
      elapsed = 0;
      fatigueLevel = 0;
      updateAfterReadouts();
    });

    switchBtn.addEventListener("click", () => {
      if (afterPhase === "idle") {
        fatigueLevel = 0.85;
      }
      afterPhase = "white";
      updateAfterReadouts();
    });

    resetBtn.addEventListener("click", () => {
      afterPhase = "idle";
      elapsed = 0;
      fatigueLevel = 0;
      updateAfterReadouts();
    });

    stimSel.addEventListener("change", () => {
      afterPhase = "idle";
      elapsed = 0;
      fatigueLevel = 0;
      updateAfterReadouts();
    });
    durSel.addEventListener("change", updateAfterReadouts);
    updateAfterReadouts();
    requestAnimationFrame(drawAfterCanvas);

    // --- Part B: Ishihara Plate Tester & Color Deficiency Simulator (Activity 6.1 Part 2) ---
    const plateCanvas = document.getElementById("cb-plate-canvas");
    const plateSel = document.getElementById("cb-plate-select");
    const visionSel = document.getElementById("cb-vision-mode");
    const guessInput = document.getElementById("cb-guess-input");
    const checkBtn = document.getElementById("cb-check-btn");

    const trueOut = document.getElementById("cb-plate-true-out");
    const visionDescOut = document.getElementById("cb-vision-desc-out");
    const guessResOut = document.getElementById("cb-guess-result-out");
    const coneStatOut = document.getElementById("cb-cone-status-out");

    const PLATE_CONFIGS = {
      "29": {
        num: "29",
        fgColors: [[234, 88, 12], [220, 38, 38], [249, 115, 22]],
        bgColors: [[132, 204, 22], [101, 163, 13], [163, 230, 53], [77, 124, 15]],
        rgSee: "อาจเห็นเป็น 70 หรือแยกตัวเลขไม่ออก",
        note: "แผ่นตรวจจากหนังสือเรียน สสวท. หน้า 188"
      },
      "74": {
        num: "74",
        fgColors: [[21, 128, 61], [22, 163, 74], [74, 222, 128]],
        bgColors: [[249, 115, 22], [251, 146, 60], [234, 88, 12], [253, 186, 116]],
        rgSee: "อาจเห็นเป็น 21 หรือแยกตัวเลขไม่ออก",
        note: "แผ่นตรวจจากหนังสือเรียน สสวท. หน้า 188"
      },
      "97": {
        num: "97",
        fgColors: [[220, 38, 38], [239, 68, 68], [185, 28, 28]],
        bgColors: [[34, 197, 94], [22, 163, 74], [74, 222, 128], [21, 128, 61]],
        rgSee: "แยกตัวเลข 97 ออกจากพื้นหลังสีเขียวได้ยาก",
        note: "แผ่นตรวจจากหนังสือเรียน สสวท. หน้า 188"
      },
      "12": {
        num: "12",
        fgColors: [[239, 68, 68], [249, 115, 22]],
        bgColors: [[59, 130, 246], [37, 99, 235], [96, 165, 250]],
        rgSee: "มองเห็นเลข 12 ได้ทุกคน (แผ่นควบคุมมาตรฐาน)",
        note: "แผ่นควบคุม (ใช้ตรวจสอบความเข้าใจวิธีอ่าน)"
      },
      "45": {
        num: "45",
        fgColors: [[234, 179, 8], [245, 158, 11]],
        bgColors: [[139, 92, 246], [124, 58, 237], [167, 139, 250]],
        rgSee: "ผู้บอดสีน้ำเงิน-เหลืองอาจอ่านไม่ออก",
        note: "แผ่นคัดกรองการแยกสีน้ำเงิน-เหลือง"
      }
    };

    const VISION_MODES = {
      normal: {
        label: "สายตาปกติ (Trichromacy)",
        cones: "กรวย R, G, B ทำงานปกติทั้ง 3 ชนิด",
        matrix: [1, 0, 0, 0, 1, 0, 0, 0, 1]
      },
      protanopia: {
        label: "บอดสีแดง (Protanopia)",
        cones: "เซลล์รูปกรวยสีแดงบกพร่อง (เห็นสีแดงมืด/กลืนกับเขียว)",
        matrix: [0.567, 0.433, 0, 0.558, 0.442, 0, 0, 0.242, 0.758]
      },
      deuteranopia: {
        label: "บอดสีเขียว (Deuteranopia)",
        cones: "เซลล์รูปกรวยสีเขียวบกพร่อง (แยกแดงกับเขียวไม่ได้)",
        matrix: [0.625, 0.375, 0, 0.7, 0.3, 0, 0, 0.3, 0.7]
      },
      tritanopia: {
        label: "บอดสีน้ำเงิน-เหลือง (Tritanopia)",
        cones: "เซลล์รูปกรวยสีน้ำเงินบกพร่อง (พบน้อย)",
        matrix: [0.95, 0.05, 0, 0, 0.433, 0.567, 0, 0.475, 0.525]
      },
      achromatopsia: {
        label: "บอดทุกสี (Monochromacy)",
        cones: "เห็นเฉพาะระดับความเข้มแสง ขาว-เทา-ดำ (พึ่งพาเซลล์รูปแท่ง)",
        matrix: [0.299, 0.587, 0.114, 0.299, 0.587, 0.114, 0.299, 0.587, 0.114]
      }
    };

    function applyVisionMatrix(rgb, m) {
      const r = Math.min(255, Math.max(0, Math.round(rgb[0] * m[0] + rgb[1] * m[1] + rgb[2] * m[2])));
      const g = Math.min(255, Math.max(0, Math.round(rgb[0] * m[3] + rgb[1] * m[4] + rgb[2] * m[5])));
      const b = Math.min(255, Math.max(0, Math.round(rgb[0] * m[6] + rgb[1] * m[7] + rgb[2] * m[8])));
      return "rgb(" + r + "," + g + "," + b + ")";
    }

    // Deterministic pseudo-random generator for clean dot placement
    function seededRand(seed) {
      let s = seed;
      return function () {
        s = (s * 1664525 + 1013904223) % 4294967296;
        return s / 4294967296;
      };
    }

    function renderIshiharaPlate() {
      if (!plateCanvas) return;
      const ctx = plateCanvas.getContext("2d");
      const W = plateCanvas.width;
      const H = plateCanvas.height;
      const pCfg = PLATE_CONFIGS[plateSel.value];
      const vCfg = VISION_MODES[visionSel.value];

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, W, H);

      // Offscreen mask canvas for number shape
      const off = document.createElement("canvas");
      const R = 132;
      off.width = R * 2;
      off.height = R * 2;
      const octx = off.getContext("2d");
      octx.fillStyle = "#000000";
      octx.font = "900 132px Sarabun, Arial, sans-serif";
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.fillText(pCfg.num, R, R + 4);
      const imgData = octx.getImageData(0, 0, R * 2, R * 2).data;

      const cx = 210;
      const cy = H / 2;

      // Plate background circle
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(cx, cy, R + 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.stroke();

      const rand = seededRand(Number(pCfg.num) * 97 + 13);
      const placed = [];
      const maxDots = 780;

      for (let attempt = 0; attempt < 3400 && placed.length < maxDots; attempt++) {
        const ang = rand() * Math.PI * 2;
        const dist = Math.sqrt(rand()) * (R - 7);
        const dx = Math.cos(ang) * dist;
        const dy = Math.sin(ang) * dist;
        const rad = 3.2 + rand() * 5.2;

        let overlap = false;
        for (let i = 0; i < placed.length; i++) {
          const p = placed[i];
          const ddx = dx - p.x;
          const ddy = dy - p.y;
          if (ddx * ddx + ddy * ddy < (rad + p.r + 1.4) * (rad + p.r + 1.4)) {
            overlap = true;
            break;
          }
        }
        if (overlap) continue;

        const px = Math.floor(dx + R);
        const py = Math.floor(dy + R);
        const alpha = imgData[(py * R * 2 + px) * 4 + 3];
        const isFg = alpha > 90;
        const palette = isFg ? pCfg.fgColors : pCfg.bgColors;
        const baseRgb = palette[Math.floor(rand() * palette.length)];

        placed.push({ x: dx, y: dy, r: rad, rgb: baseRgb });
      }

      placed.forEach((dot) => {
        ctx.fillStyle = applyVisionMatrix(dot.rgb, vCfg.matrix);
        ctx.beginPath();
        ctx.arc(cx + dot.x, cy + dot.y, dot.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Right Side Info Panel inside Canvas
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.5;
      ctx.fillRect(380, 26, W - 404, H - 52);
      ctx.strokeRect(380, 26, W - 404, H - 52);

      ctx.fillStyle = "#0369a1";
      ctx.font = "700 17px Sarabun, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("การวิเคราะห์มุมมอง: " + vCfg.label, 404, 62);

      ctx.fillStyle = "#334155";
      ctx.font = "600 14.5px Sarabun, sans-serif";
      ctx.fillText("• " + vCfg.cones, 404, 96);
      ctx.fillText("• หมายเหตุแผ่นตรวจ: " + pCfg.note, 404, 126);
      ctx.fillText("• ผลในผู้มีภาวะตาบอดสี: " + pCfg.rgSee, 404, 156);

      // Draw simulated cone bars
      const bars = [
        { label: "กรวยสีแดง (L)", val: visionSel.value === "protanopia" || visionSel.value === "achromatopsia" ? 0.1 : 1, color: "#ef4444" },
        { label: "กรวยสีเขียว (M)", val: visionSel.value === "deuteranopia" || visionSel.value === "achromatopsia" ? 0.1 : 1, color: "#22c55e" },
        { label: "กรวยสีน้ำเงิน (S)", val: visionSel.value === "tritanopia" || visionSel.value === "achromatopsia" ? 0.1 : 1, color: "#2563eb" }
      ];
      bars.forEach((b, idx) => {
        const by = 198 + idx * 36;
        ctx.fillStyle = "#0f172a";
        ctx.font = "700 13.5px Sarabun, sans-serif";
        ctx.fillText(b.label, 404, by);
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(530, by - 13, 220, 16);
        ctx.fillStyle = b.color;
        ctx.fillRect(530, by - 13, 220 * b.val, 16);
        ctx.fillStyle = b.val < 0.5 ? "#dc2626" : "#15803d";
        ctx.font = "700 13px Sarabun, sans-serif";
        ctx.fillText(b.val < 0.5 ? "บกพร่อง" : "ปกติ", 760, by);
      });

      // Update readouts
      trueOut.textContent = "หมายเลข " + pCfg.num + " (ในคนสายตาปกติ)";
      visionDescOut.textContent = vCfg.label;
      coneStatOut.textContent = vCfg.cones;
    }

    checkBtn.addEventListener("click", () => {
      const pCfg = PLATE_CONFIGS[plateSel.value];
      const guess = (guessInput.value || "").trim();
      if (!guess) {
        guessResOut.textContent = "กรุณาพิมพ์ตัวเลขที่มองเห็นก่อนตรวจสอบ";
        return;
      }
      if (guess === pCfg.num) {
        guessResOut.textContent = "✅ ถูกต้อง (" + pCfg.num + ") — แยกสีบนแผ่นตรวจนี้ได้ปกติ";
      } else {
        guessResOut.textContent = "⚠️ อ่านได้ " + guess + " (คำตอบจริงคือ " + pCfg.num + ") — ควรลองตรวจซ้ำในโหมดสายตาปกติหรือพบจักษุแพทย์";
      }
    });

    plateSel.addEventListener("change", () => {
      guessResOut.textContent = "พิมพ์ตัวเลขที่เห็นแล้วกดตรวจคำตอบ";
      renderIshiharaPlate();
    });
    visionSel.addEventListener("change", renderIshiharaPlate);

    tabAfter.addEventListener("click", () => {
      tabAfter.classList.add("active");
      tabIsh.classList.remove("active");
      panelAfter.classList.remove("is-hidden");
      panelIsh.classList.add("is-hidden");
    });

    tabIsh.addEventListener("click", () => {
      tabIsh.classList.add("active");
      tabAfter.classList.remove("active");
      panelIsh.classList.remove("is-hidden");
      panelAfter.classList.add("is-hidden");
      renderIshiharaPlate();
    });

    renderIshiharaPlate();
  }

  /* ------------------------------------------------------------------------
     4. Simulator 2: Color Filter Simulator (Section 6.4 / Activity 6.2)
     ------------------------------------------------------------------------ */
  function initFilterSimulator() {
    const canvas = document.getElementById("filter-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const flt1Sel = document.getElementById("flt-1");
    const flt2Sel = document.getElementById("flt-2");
    const qualSel = document.getElementById("flt-quality");

    const passOut = document.getElementById("flt-pass-out");
    const blockOut = document.getElementById("flt-block-out");
    const coneOut = document.getElementById("flt-cone-out");
    const screenOut = document.getElementById("flt-screen-out");

    // 6 Spectral Bands matching รูป 6.4 ข: แดง, แสด, เหลือง, เขียว, น้ำเงิน, ม่วง
    const BANDS = [
      { id: "red", name: "สีแดง", color: "#ef4444" },
      { id: "orange", name: "สีแสด", color: "#f97316" },
      { id: "yellow", name: "สีเหลือง", color: "#eab308" },
      { id: "green", name: "สีเขียว", color: "#22c55e" },
      { id: "blue", name: "สีน้ำเงิน", color: "#3b82f6" },
      { id: "violet", name: "สีม่วง", color: "#8b5cf6" }
    ];

    const FILTERS = {
      none: { name: "ไม่ใช้แผ่นกรอง", hex: "transparent", ideal: [1, 1, 1, 1, 1, 1], general: [1, 1, 1, 1, 1, 1], rgb: [1, 1, 1] },
      red: { name: "แผ่นกรองสีแดง", hex: "#ef4444", ideal: [1, 0, 0, 0, 0, 0], general: [1, 0.4, 0.3, 0, 0, 0], rgb: [1, 0, 0] },
      green: { name: "แผ่นกรองสีเขียว", hex: "#22c55e", ideal: [0, 0, 0, 1, 0, 0], general: [0, 0, 0.35, 1, 0.3, 0], rgb: [0, 1, 0] },
      blue: { name: "แผ่นกรองสีน้ำเงิน", hex: "#2563eb", ideal: [0, 0, 0, 0, 1, 0], general: [0, 0, 0, 0.25, 1, 0.4], rgb: [0, 0, 1] },
      yellow: { name: "แผ่นกรองสีเหลือง", hex: "#facc15", ideal: [1, 1, 1, 1, 0, 0], general: [1, 1, 1, 1, 0, 0], rgb: [1, 1, 0] },
      magenta: { name: "แผ่นกรองสีแดงม่วง", hex: "#e879f9", ideal: [1, 0, 0, 0, 1, 1], general: [1, 0.3, 0, 0, 1, 1], rgb: [1, 0, 1] },
      cyan: { name: "แผ่นกรองสีน้ำเงินเขียว", hex: "#06b6d4", ideal: [0, 0, 0, 1, 1, 0], general: [0, 0, 0.25, 1, 1, 0.3], rgb: [0, 1, 1] }
    };

    function drawFilterSim() {
      const f1 = FILTERS[flt1Sel.value];
      const f2 = FILTERS[flt2Sel.value];
      const isGeneral = qualSel.value === "general";

      const t1 = isGeneral ? f1.general : f1.ideal;
      const t2 = isGeneral ? f2.general : f2.ideal;
      const tTotal = BANDS.map((_, i) => t1[i] * t2[i]);

      // Resultant RGB on screen using textbook primary filter rules
      const rOn = flt2Sel.value === "none" ? f1.rgb[0] : f1.rgb[0] && f2.rgb[0] ? 1 : 0;
      const gOn = flt2Sel.value === "none" ? f1.rgb[1] : f1.rgb[1] && f2.rgb[1] ? 1 : 0;
      const bOn = flt2Sel.value === "none" ? f1.rgb[2] : f1.rgb[2] && f2.rgb[2] ? 1 : 0;
      const resRgb = [rOn, gOn, bOn];
      const resKey = rgbKey(resRgb);

      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, W, H);

      // White light source on left
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(24, 54, 72, 232, 10);
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.font = "700 15px Sarabun, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("แสงขาว", 60, 165);
      ctx.font = "600 12px Sarabun, sans-serif";
      ctx.fillText("(ทุกสี)", 60, 184);

      const xF1 = 300;
      const xF2 = 500;
      const xScreen = 748;

      // Draw rays
      const passedNames = [];
      const blockedNames = [];
      BANDS.forEach((band, i) => {
        const y = 76 + i * 38;
        // Incident white spectrum ray
        ctx.strokeStyle = band.color;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(96, y);
        ctx.lineTo(xF1, y);
        ctx.stroke();

        // Between F1 and F2
        if (t1[i] > 0.05) {
          ctx.save();
          ctx.globalAlpha = t1[i] >= 0.9 ? 1 : 0.45;
          ctx.lineWidth = t1[i] >= 0.9 ? 6 : 2.5;
          if (t1[i] < 0.9) ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.moveTo(xF1 + 24, y);
          ctx.lineTo(flt2Sel.value === "none" ? xScreen : xF2, y);
          ctx.stroke();
          ctx.restore();
        }

        // Between F2 and Screen
        if (flt2Sel.value !== "none" && tTotal[i] > 0.05) {
          ctx.save();
          ctx.globalAlpha = tTotal[i] >= 0.9 ? 1 : 0.45;
          ctx.lineWidth = tTotal[i] >= 0.9 ? 6 : 2.5;
          if (tTotal[i] < 0.9) ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.moveTo(xF2 + 24, y);
          ctx.lineTo(xScreen, y);
          ctx.stroke();
          ctx.restore();
        }

        if (tTotal[i] >= 0.9) passedNames.push(band.name);
        else if (tTotal[i] > 0.05) passedNames.push(band.name + " (ปริมาณน้อย)");
        else blockedNames.push(band.name);

        // Label on left
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "600 12px Sarabun, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(band.name, 110, y - 8);
      });

      // Draw Filter 1
      ctx.fillStyle = f1.hex;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(xF1, 48, 24, 244);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.strokeRect(xF1, 48, 24, 244);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "700 13px Sarabun, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("1. " + f1.name, xF1 + 12, 34);

      // Draw Filter 2 if active
      if (flt2Sel.value !== "none") {
        ctx.fillStyle = f2.hex;
        ctx.globalAlpha = 0.85;
        ctx.fillRect(xF2, 48, 24, 244);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.strokeRect(xF2, 48, 24, 244);
        ctx.fillStyle = "#f8fafc";
        ctx.font = "700 13px Sarabun, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("2. " + f2.name, xF2 + 12, 34);
      } else {
        ctx.strokeStyle = "#475569";
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(xF2, 48, 24, 244);
        ctx.setLineDash([]);
        ctx.fillStyle = "#94a3b8";
        ctx.font = "600 12px Sarabun, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("(ไม่ใส่แผ่นที่ 2)", xF2 + 12, 34);
      }

      // Draw White Screen Result
      const screenHex = rgbToHex(resRgb, true);
      ctx.fillStyle = screenHex;
      ctx.fillRect(xScreen, 48, 86, 244);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(xScreen, 48, 86, 244);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "700 13.5px Sarabun, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("ฉากขาว", xScreen + 43, 34);

      ctx.fillStyle = resKey === "0,0,0" || resKey === "0,0,1" || resKey === "1,0,0" ? "#ffffff" : "#0f172a";
      ctx.font = "700 14px Sarabun, sans-serif";
      ctx.fillText(resKey === "0,0,0" ? "มืด (สีดำ)" : SURFACE_NAMES[resKey], xScreen + 43, 174);

      // Update Readouts
      passOut.textContent = passedNames.length ? passedNames.join(", ") : "ไม่มีแสงสีใดผ่านได้";
      blockOut.textContent = blockedNames.length ? blockedNames.join(", ") : "ไม่มี";
      coneOut.textContent = resKey === "0,0,0" ? "ไม่กระตุ้นเซลล์รูปกรวยใดเลย" : "กระตุ้นกรวย: " + listComponentsThai(resRgb);
      screenOut.textContent = resKey === "0,0,0" ? "มืด / สีดำ (แสงถูกกั้นทั้งหมด)" : RGB_NAMES[resKey];
    }

    [flt1Sel, flt2Sel, qualSel].forEach((el) => el.addEventListener("change", drawFilterSim));
    drawFilterSim();
  }

  /* ------------------------------------------------------------------------
     5. Simulator 3: Additive Light vs. Subtractive Pigment Mixing (6.5 & 6.6)
     ------------------------------------------------------------------------ */
  function initMixingSimulator() {
    const canvas = document.getElementById("mixing-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const modeLightBtn = document.getElementById("mix-mode-light");
    const modePigmentBtn = document.getElementById("mix-mode-pigment");

    const s1 = document.getElementById("mix-c1");
    const s2 = document.getElementById("mix-c2");
    const s3 = document.getElementById("mix-c3");
    const l1 = document.getElementById("mix-c1-label");
    const l2 = document.getElementById("mix-c2-label");
    const l3 = document.getElementById("mix-c3-label");
    const v1 = document.getElementById("mix-c1-val");
    const v2 = document.getElementById("mix-c2-val");
    const v3 = document.getElementById("mix-c3-val");

    const presetAll = document.getElementById("mix-preset-all");
    const preset12 = document.getElementById("mix-preset-12");
    const preset13 = document.getElementById("mix-preset-13");
    const preset23 = document.getElementById("mix-preset-23");
    const presetComp = document.getElementById("mix-preset-comp");

    const resOut = document.getElementById("mix-result-out");
    const typeOut = document.getElementById("mix-type-out");
    const eyeOut = document.getElementById("mix-eye-out");
    const compOut = document.getElementById("mix-comp-out");

    let mode = "light"; // "light" | "pigment"

    function syncLabels() {
      if (mode === "light") {
        l1.textContent = "แสงสีแดง (Red)";
        l2.textContent = "แสงสีเขียว (Green)";
        l3.textContent = "แสงสีน้ำเงิน (Blue)";
        preset12.textContent = "แดง + เขียว";
        preset13.textContent = "แดง + น้ำเงิน";
        preset23.textContent = "เขียว + น้ำเงิน";
        presetAll.textContent = "ผสมทั้ง 3 สี (ขาว)";
        presetComp.textContent = "ตัวอย่างสีเติมเต็ม";
      } else {
        l1.textContent = "สารสีแดงม่วง (Magenta)";
        l2.textContent = "สารสีเหลือง (Yellow)";
        l3.textContent = "สารสีน้ำเงินเขียว (Cyan)";
        preset12.textContent = "แดงม่วง + เหลือง";
        preset13.textContent = "แดงม่วง + น้ำเงินเขียว";
        preset23.textContent = "เหลือง + น้ำเงินเขียว";
        presetAll.textContent = "ผสมทั้ง 3 สี (ดำ)";
        presetComp.textContent = "ตัวอย่างสีเติมเต็ม";
      }
    }

    function drawMixing() {
      const a1 = Number(s1.value) / 100;
      const a2 = Number(s2.value) / 100;
      const a3 = Number(s3.value) / 100;

      v1.textContent = Math.round(a1 * 100) + "%";
      v2.textContent = Math.round(a2 * 100) + "%";
      v3.textContent = Math.round(a3 * 100) + "%";

      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      let R, G, B;
      if (mode === "light") {
        ctx.fillStyle = "#090d16";
        ctx.fillRect(0, 0, W, H);

        R = Math.round(255 * a1);
        G = Math.round(255 * a2);
        B = Math.round(255 * a3);

        // Draw 3 overlapping additive spotlights on left side
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const cx = 240;
        const cy = 190;
        const rad = 86;

        ctx.fillStyle = "rgb(" + R + ",0,0)";
        ctx.beginPath();
        ctx.arc(cx, cy - 42, rad, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgb(0," + G + ",0)";
        ctx.beginPath();
        ctx.arc(cx - 46, cy + 36, rad, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgb(0,0," + B + ")";
        ctx.beginPath();
        ctx.arc(cx + 46, cy + 36, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Circle outlines & labels
        ctx.strokeStyle = "rgba(255,255,255,0.35)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(240, 148, 86, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(194, 226, 86, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(286, 226, 86, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = "700 14px Sarabun, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("แดง", 240, 92);
        ctx.fillText("เขียว", 142, 260);
        ctx.fillText("น้ำเงิน", 338, 260);
      } else {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.strokeRect(4, 4, W - 8, H - 8);

        // Subtractive CMY: M absorbs Green, Y absorbs Blue, C absorbs Red
        const m = a1;
        const y = a2;
        const c = a3;

        R = Math.round(255 * (1 - c));
        G = Math.round(255 * (1 - m));
        B = Math.round(255 * (1 - y));

        ctx.save();
        ctx.globalCompositeOperation = "multiply";
        const cx = 240;
        const cy = 190;
        const rad = 86;

        // Top: Yellow (absorbs Blue -> 255, 255, 255*(1-y))
        ctx.fillStyle = "rgb(255,255," + Math.round(255 * (1 - y)) + ")";
        ctx.beginPath();
        ctx.arc(cx, cy - 42, rad, 0, Math.PI * 2);
        ctx.fill();

        // Bottom-left: Cyan (absorbs Red -> 255*(1-c), 255, 255)
        ctx.fillStyle = "rgb(" + Math.round(255 * (1 - c)) + ",255,255)";
        ctx.beginPath();
        ctx.arc(cx - 46, cy + 36, rad, 0, Math.PI * 2);
        ctx.fill();

        // Bottom-right: Magenta (absorbs Green -> 255, 255*(1-m), 255)
        ctx.fillStyle = "rgb(255," + Math.round(255 * (1 - m)) + ",255)";
        ctx.beginPath();
        ctx.arc(cx + 46, cy + 36, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(240, 148, 86, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(194, 226, 86, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(286, 226, 86, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#0f172a";
        ctx.font = "700 14px Sarabun, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("เหลือง", 240, 92);
        ctx.fillText("น้ำเงินเขียว", 142, 260);
        ctx.fillText("แดงม่วง", 338, 260);
      }

      // Draw Right Analysis Panel inside Canvas
      const panelX = 460;
      ctx.fillStyle = mode === "light" ? "#1e293b" : "#f8fafc";
      ctx.strokeStyle = mode === "light" ? "#475569" : "#cbd5e1";
      ctx.lineWidth = 1.5;
      ctx.fillRect(panelX, 28, W - panelX - 24, H - 56);
      ctx.strokeRect(panelX, 28, W - panelX - 24, H - 56);

      // Center result swatch
      ctx.fillStyle = "rgb(" + R + "," + G + "," + B + ")";
      ctx.fillRect(panelX + 24, 52, 110, 110);
      ctx.strokeStyle = mode === "light" ? "#ffffff" : "#475569";
      ctx.lineWidth = 2;
      ctx.strokeRect(panelX + 24, 52, 110, 110);

      // Interpret dominant color
      const rBit = R >= 128 ? 1 : 0;
      const gBit = G >= 128 ? 1 : 0;
      const bBit = B >= 128 ? 1 : 0;
      const key = rBit + "," + gBit + "," + bBit;
      const colorThai = mode === "light" ? RGB_NAMES[key] : SURFACE_NAMES[key];

      ctx.fillStyle = mode === "light" ? "#f8fafc" : "#0f172a";
      ctx.font = "700 17px Sarabun, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("สีผลลัพธ์ตรงกลาง:", panelX + 150, 78);
      ctx.fillStyle = mode === "light" ? "#38bdf8" : "#0369a1";
      ctx.font = "700 18px Sarabun, sans-serif";
      ctx.fillText(colorThai, panelX + 150, 108);

      ctx.fillStyle = mode === "light" ? "#cbd5e1" : "#475569";
      ctx.font = "600 13.5px Sarabun, sans-serif";
      ctx.fillText("ค่าแสง R:" + R + "  G:" + G + "  B:" + B, panelX + 150, 140);

      // Cone excitation bars
      const bars = [
        { name: "กรวยสีแดง (R)", pct: R / 255, col: "#ef4444" },
        { name: "กรวยสีเขียว (G)", pct: G / 255, col: "#22c55e" },
        { name: "กรวยสีน้ำเงิน (B)", pct: B / 255, col: "#3b82f6" }
      ];
      bars.forEach((b, i) => {
        const y = 202 + i * 38;
        ctx.fillStyle = mode === "light" ? "#f8fafc" : "#0f172a";
        ctx.font = "700 13.5px Sarabun, sans-serif";
        ctx.fillText(b.name, panelX + 24, y);
        ctx.fillStyle = mode === "light" ? "#334155" : "#e2e8f0";
        ctx.fillRect(panelX + 144, y - 13, 175, 16);
        ctx.fillStyle = b.col;
        ctx.fillRect(panelX + 144, y - 13, 175 * b.pct, 16);
        ctx.fillStyle = mode === "light" ? "#cbd5e1" : "#475569";
        ctx.fillText(Math.round(b.pct * 100) + "%", panelX + 328, y);
      });

      // Readouts below canvas
      resOut.textContent = colorThai;
      typeOut.textContent = mode === "light" ? "การผสมแสงสีแบบบวก (Additive)" : "การผสมสารสีแบบลบ (Subtractive)";
      eyeOut.textContent = listComponentsThai([rBit, gBit, bBit]) === "ไม่มี" ? "ไม่มีแสงสีสะท้อนเข้าตา" : "กระตุ้นกรวย: " + listComponentsThai([rBit, gBit, bBit]);
      compOut.textContent =
        mode === "light"
          ? "แสงสีเติมเต็ม: แดง+น้ำเงินเขียว / เขียว+แดงม่วง / น้ำเงิน+เหลือง = ขาว"
          : "สารสีเติมเต็ม: แดง+น้ำเงินเขียว / เขียว+แดงม่วง / น้ำเงิน+เหลือง = ดำ";
    }

    modeLightBtn.addEventListener("click", () => {
      mode = "light";
      modeLightBtn.classList.add("active");
      modePigmentBtn.classList.remove("active");
      syncLabels();
      drawMixing();
    });

    modePigmentBtn.addEventListener("click", () => {
      mode = "pigment";
      modePigmentBtn.classList.add("active");
      modeLightBtn.classList.remove("active");
      syncLabels();
      drawMixing();
    });

    presetAll.addEventListener("click", () => { s1.value = 100; s2.value = 100; s3.value = 100; drawMixing(); });
    preset12.addEventListener("click", () => { s1.value = 100; s2.value = 100; s3.value = 0; drawMixing(); });
    preset13.addEventListener("click", () => { s1.value = 100; s2.value = 0; s3.value = 100; drawMixing(); });
    preset23.addEventListener("click", () => { s1.value = 0; s2.value = 100; s3.value = 100; drawMixing(); });
    presetComp.addEventListener("click", () => {
      // Complementary example: Red + Cyan (in light mode: R=100, G=100, B=100; in pigment: Y+C vs M etc. Let's demonstrate Red + Cyan light or Green + Magenta pigment)
      if (mode === "light") {
        // Red (100,0,0) + Cyan (0,100,100) = White (100,100,100)
        s1.value = 100; s2.value = 100; s3.value = 100;
      } else {
        // Complementary pigment: Yellow+Cyan = Green + Magenta = Black
        s1.value = 100; s2.value = 100; s3.value = 100;
      }
      drawMixing();
    });

    [s1, s2, s3].forEach((el) => el.addEventListener("input", drawMixing));
    syncLabels();
    drawMixing();
  }

  /* ------------------------------------------------------------------------
     6. Simulator 4: Object Color Under Colored Light & Filter (Section 6.7)
     ------------------------------------------------------------------------ */
  function initObjectLightSimulator() {
    const canvas = document.getElementById("obj-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const lightSel = document.getElementById("obj-light-sel");
    const surfSel = document.getElementById("obj-surface-sel");
    const filtSel = document.getElementById("obj-filter-sel");

    const incOut = document.getElementById("obj-incident-out");
    const refOut = document.getElementById("obj-reflected-out");
    const coneOut = document.getElementById("obj-cones-out");
    const seenOut = document.getElementById("obj-seen-out");
    const explainBox = document.getElementById("obj-explain-box");

    const LIGHTS = {
      white: { name: "แสงขาว", rgb: [1, 1, 1], hex: "#ffffff" },
      red: { name: "แสงสีแดง", rgb: [1, 0, 0], hex: "#ef4444" },
      green: { name: "แสงสีเขียว", rgb: [0, 1, 0], hex: "#22c55e" },
      blue: { name: "แสงสีน้ำเงิน", rgb: [0, 0, 1], hex: "#3b82f6" },
      yellow: { name: "แสงสีเหลือง", rgb: [1, 1, 0], hex: "#facc15" },
      magenta: { name: "แสงสีแดงม่วง", rgb: [1, 0, 1], hex: "#e879f9" },
      cyan: { name: "แสงสีน้ำเงินเขียว", rgb: [0, 1, 1], hex: "#22d3ee" }
    };

    const SURFACES = {
      rose: { name: "ดอกกุหลาบ (กลีบแดง + ใบเขียว)", petalRgb: [1, 0, 0], leafRgb: [0, 1, 0], isRose: true },
      white: { name: "วัตถุสีขาว", rgb: [1, 1, 1] },
      black: { name: "วัตถุสีดำ", rgb: [0, 0, 0] },
      red: { name: "วัตถุสีแดง", rgb: [1, 0, 0] },
      green: { name: "วัตถุสีเขียว", rgb: [0, 1, 0] },
      blue: { name: "วัตถุสีน้ำเงิน", rgb: [0, 0, 1] },
      yellow: { name: "วัตถุสีเหลือง", rgb: [1, 1, 0] },
      magenta: { name: "วัตถุสีแดงม่วง", rgb: [1, 0, 1] },
      cyan: { name: "วัตถุสีน้ำเงินเขียว", rgb: [0, 1, 1] },
      yellow_plus_cyan: { name: "สารสีผสม (เหลือง + น้ำเงินเขียว = เขียว)", rgb: [0, 1, 0] }
    };

    const FILTERS = {
      none: { name: "ไม่มองผ่านแผ่นกรอง", rgb: [1, 1, 1], hex: "transparent" },
      red: { name: "แผ่นกรองสีแดง", rgb: [1, 0, 0], hex: "#ef4444" },
      green: { name: "แผ่นกรองสีเขียว", rgb: [0, 1, 0], hex: "#22c55e" },
      blue: { name: "แผ่นกรองสีน้ำเงิน", rgb: [0, 0, 1], hex: "#2563eb" },
      yellow: { name: "แผ่นกรองสีเหลือง", rgb: [1, 1, 0], hex: "#facc15" },
      magenta: { name: "แผ่นกรองสีแดงม่วง", rgb: [1, 0, 1], hex: "#e879f9" },
      cyan: { name: "แผ่นกรองสีน้ำเงินเขียว", rgb: [0, 1, 1], hex: "#06b6d4" }
    };

    function multiplyRgb(a, b) {
      return [a[0] && b[0] ? 1 : 0, a[1] && b[1] ? 1 : 0, a[2] && b[2] ? 1 : 0];
    }

    function drawRgbArrows(x1, y1, x2, y2, rgb) {
      const cols = ["#ef4444", "#22c55e", "#3b82f6"];
      let idx = 0;
      for (let i = 0; i < 3; i++) {
        if (!rgb[i]) continue;
        const off = (idx - 1) * 7;
        ctx.strokeStyle = cols[i];
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(x1 + off, y1);
        ctx.lineTo(x2 + off, y2);
        ctx.stroke();
        idx++;
      }
    }

    function drawObjectSim() {
      const L = LIGHTS[lightSel.value];
      const S = SURFACES[surfSel.value];
      const F = FILTERS[filtSel.value];

      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, W, H);

      // Spotlight cone
      ctx.save();
      ctx.fillStyle = L.hex;
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.moveTo(190, 60);
      ctx.lineTo(70, 290);
      ctx.lineTo(310, 290);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Lamp fixture
      ctx.fillStyle = "#334155";
      ctx.fillRect(166, 26, 48, 28);
      ctx.fillStyle = L.hex;
      ctx.beginPath();
      ctx.arc(190, 56, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.font = "700 13px Sarabun, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(L.name, 190, 20);

      // Incident rays
      drawRgbArrows(190, 74, 190, 178, L.rgb);

      let reflRgb, seenRgb, explainHtml;
      if (S.isRose) {
        const reflPetal = multiplyRgb(L.rgb, S.petalRgb);
        const reflLeaf = multiplyRgb(L.rgb, S.leafRgb);
        const seenPetal = multiplyRgb(reflPetal, F.rgb);
        const seenLeaf = multiplyRgb(reflLeaf, F.rgb);
        reflRgb = reflPetal;
        seenRgb = seenPetal;

        const petalHex = rgbToHex(seenPetal, true);
        const leafHex = rgbToHex(seenLeaf, true);

        // Draw Rose Object under current illumination & filter
        ctx.strokeStyle = leafHex === "#0f172a" ? "#1e293b" : leafHex;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(190, 224);
        ctx.lineTo(190, 318);
        ctx.stroke();

        // Leaf
        ctx.fillStyle = leafHex;
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(190, 268);
        ctx.quadraticCurveTo(140, 248, 134, 278);
        ctx.quadraticCurveTo(160, 294, 190, 276);
        ctx.fill();
        ctx.stroke();

        // Blossom
        ctx.fillStyle = petalHex;
        ctx.beginPath();
        ctx.arc(190, 206, 36, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#e2e8f0";
        ctx.font = "700 13.5px Sarabun, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("กลีบเห็นเป็น: " + SURFACE_NAMES[rgbKey(seenPetal)], 190, 336);
        ctx.fillText("ใบเห็นเป็น: " + SURFACE_NAMES[rgbKey(seenLeaf)], 190, 353);

        // Reflected rays from petals to filter/eye
        drawRgbArrows(226, 206, 440, 206, reflPetal);
        drawRgbArrows(466, 206, 650, 206, seenPetal);

        incOut.textContent = L.name + " (" + listComponentsThai(L.rgb) + ")";
        refOut.textContent = "กลีบสะท้อน: " + listComponentsThai(reflPetal) + " | ใบสะท้อน: " + listComponentsThai(reflLeaf);
        coneOut.textContent = "กลีบกระตุ้น: " + listComponentsThai(seenPetal);
        seenOut.textContent = "กลีบ: " + SURFACE_NAMES[rgbKey(seenPetal)] + " | ใบ: " + SURFACE_NAMES[rgbKey(seenLeaf)];

        explainHtml =
          "<strong>การวิเคราะห์ (ดอกกุหลาบสีแดง + ใบสีเขียว):</strong> กลีบกุหลาบมีสารสีแดงซึ่งสะท้อนได้เฉพาะแสงสีแดงและดูดกลืนสีอื่น ส่วนใบสีเขียวสะท้อนได้เฉพาะแสงสีเขียว " +
          "เมื่อฉาย <strong>" + L.name + "</strong> (ประกอบด้วยแสง: " + listComponentsThai(L.rgb) + ") " +
          "กลีบกุหลาบสะท้อน <strong>" + listComponentsThai(reflPetal) + "</strong> และใบสะท้อน <strong>" + listComponentsThai(reflLeaf) + "</strong>" +
          (filtSel.value !== "none" ? " เมื่อมองผ่าน <strong>" + F.name + "</strong> จึงเหลือแสงผ่านเข้าตาเป็น กลีบ" + SURFACE_NAMES[rgbKey(seenPetal)] + " และใบ" + SURFACE_NAMES[rgbKey(seenLeaf)] : " จึงมองเห็นกลีบเป็น <strong>" + SURFACE_NAMES[rgbKey(seenPetal)] + "</strong> และใบเป็น <strong>" + SURFACE_NAMES[rgbKey(seenLeaf)] + "</strong>");
      } else {
        reflRgb = multiplyRgb(L.rgb, S.rgb);
        seenRgb = multiplyRgb(reflRgb, F.rgb);
        const seenHex = rgbToHex(seenRgb, true);

        // Draw colored block
        ctx.fillStyle = seenHex;
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(122, 180, 136, 92, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = seenHex === "#0f172a" || seenHex === "#2563eb" || seenHex === "#ef4444" ? "#ffffff" : "#0f172a";
        ctx.font = "700 14px Sarabun, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(SURFACE_NAMES[rgbKey(seenRgb)], 190, 232);

        ctx.fillStyle = "#e2e8f0";
        ctx.font = "700 13.5px Sarabun, sans-serif";
        ctx.fillText(S.name, 190, 304);

        // Rays from object to filter to eye
        drawRgbArrows(258, 226, 440, 226, reflRgb);
        drawRgbArrows(466, 226, 650, 226, seenRgb);

        incOut.textContent = L.name + " (" + listComponentsThai(L.rgb) + ")";
        refOut.textContent = listComponentsThai(reflRgb) === "ไม่มี" ? "ถูกดูดกลืนทั้งหมด (ไม่สะท้อน)" : "สะท้อน: " + listComponentsThai(reflRgb);
        coneOut.textContent = listComponentsThai(seenRgb) === "ไม่มี" ? "ไม่กระตุ้นเซลล์รูปกรวย" : "กระตุ้นกรวย: " + listComponentsThai(seenRgb);
        seenOut.textContent = "มองเห็นเป็น " + SURFACE_NAMES[rgbKey(seenRgb)];

        explainHtml =
          "<strong>การวิเคราะห์:</strong> " + S.name + " มีสมบัติสะท้อนแสงสี <strong>" + listComponentsThai(S.rgb) + "</strong> " +
          "เมื่อได้รับ <strong>" + L.name + "</strong> (" + listComponentsThai(L.rgb) + ") " +
          "วัตถุจะสะท้อนเฉพาะแสงสีที่มีร่วมกันคือ <strong>" + listComponentsThai(reflRgb) + "</strong> ออกมา" +
          (filtSel.value !== "none"
            ? " จากนั้นเมื่อผ่าน <strong>" + F.name + "</strong> แผ่นกรองจะยอมให้เฉพาะ <strong>" + listComponentsThai(seenRgb) + "</strong> ผ่านเข้าตา จึงเห็นวัตถุเป็น <strong>" + SURFACE_NAMES[rgbKey(seenRgb)] + "</strong>"
            : " เข้าสู่นัยน์ตา จึงเห็นวัตถุเป็น <strong>" + SURFACE_NAMES[rgbKey(seenRgb)] + "</strong>");
      }

      // Draw optional Filter Plate at x=440
      if (filtSel.value !== "none") {
        ctx.fillStyle = F.hex;
        ctx.globalAlpha = 0.85;
        ctx.fillRect(440, 120, 26, 180);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.strokeRect(440, 120, 26, 180);
        ctx.fillStyle = "#f8fafc";
        ctx.font = "700 13px Sarabun, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(F.name, 453, 108);
      } else {
        ctx.strokeStyle = "#475569";
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(440, 120, 26, 180);
        ctx.setLineDash([]);
        ctx.fillStyle = "#94a3b8";
        ctx.font = "600 12px Sarabun, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("(ไม่ใส่แผ่นกรอง)", 453, 108);
      }

      // Draw Eye & Perceived Color Box on right (x=660..830)
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.5;
      ctx.fillRect(650, 74, 188, 224);
      ctx.strokeRect(650, 74, 188, 224);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "700 14.5px Sarabun, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("👁️ สีที่ตามองเห็น", 744, 104);

      ctx.fillStyle = rgbToHex(seenRgb, true);
      ctx.fillRect(686, 122, 116, 86);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.strokeRect(686, 122, 116, 86);

      ctx.fillStyle = "#38bdf8";
      ctx.font = "700 15px Sarabun, sans-serif";
      ctx.fillText(SURFACE_NAMES[rgbKey(seenRgb)], 744, 236);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "600 12px Sarabun, sans-serif";
      ctx.fillText("แสงเข้าตา: " + listComponentsThai(seenRgb), 744, 264);

      explainBox.innerHTML = explainHtml;
    }

    [lightSel, surfSel, filtSel].forEach((el) => el.addEventListener("change", drawObjectSim));
    drawObjectSim();
  }

  /* ------------------------------------------------------------------------
     7. Quiz Engine (2 Sets × 10 Questions = 20 Full Questions)
     ------------------------------------------------------------------------ */
  const QUIZ_SETS = {
    set1: {
      title: "ชุดที่ 1: การมองเห็นสี นัยน์ตา การบอดสี และแผ่นกรองแสงสี",
      questions: [
        {
          q: "เมื่อแสงขาวตกกระทบดอกกุหลาบสีแดงภายใต้แสงอาทิตย์ เหตุใดเราจึงมองเห็นกลีบดอกกุหลาบมีสีแดง",
          options: [
            "กลีบกุหลาบดูดกลืนแสงสีแดงไว้และสะท้อนแสงสีอื่นออกมาทั้งหมด",
            "สารสีแดงในกลีบกุหลาบดูดกลืนแสงสีอื่น ๆ ไว้ได้มากกว่า และสะท้อนแสงสีแดงออกมาเข้าตาเรามากที่สุด",
            "กลีบกุหลาบหักเหแสงขาวผ่านปริซึมให้กลายเป็นแสงสีแดงเพียงสีเดียว",
            "กลีบกุหลาบผลิตแสงสีแดงออกมาเองโดยไม่ต้องมีแสงตกกระทบ"
          ],
          answer: 1,
          explanation:
            "อ้างอิงหัวข้อ 6.1 (รูป 6.2): เมื่อแสงขาวตกกระทบดอกกุหลาบ สารสีแดงในกลีบกุหลาบจะดูดกลืนแสงสีอื่น ๆ ไว้ได้มากกว่า และ <strong>สะท้อนแสงสีแดงออกมาเข้าตาเราได้ดีกว่าแสงสีอื่น</strong> จึงมองเห็นเป็นสีแดง"
        },
        {
          q: "ภายใต้แสงขาว วัตถุที่เรามองเห็นเป็นสีขาวและวัตถุที่เรามองเห็นเป็นสีดำ มีสมบัติการดูดกลืนและสะท้อนแสงแตกต่างกันอย่างไร",
          options: [
            "วัตถุสีขาวสะท้อนแสงสีทุกสีโดยไม่ดูดกลืนเลย ส่วนวัตถุสีดำดูดกลืนแสงสีทุกสีไว้และไม่สะท้อนแสงสีใดเลย",
            "วัตถุสีขาวดูดกลืนแสงสีทุกสีไว้ ส่วนวัตถุสีดำสะท้อนแสงสีทุกสีออกมา",
            "วัตถุสีขาวสะท้อนเฉพาะแสงสีเหลืองและน้ำเงิน ส่วนวัตถุสีดำสะท้อนเฉพาะแสงสีม่วง",
            "ทั้งวัตถุสีขาวและสีดำสะท้อนแสงสีทุกสีเท่ากัน แต่ต่างกันที่เซลล์รูปแท่ง"
          ],
          answer: 0,
          explanation:
            "วัตถุสีขาวสะท้อนแสงสีทุกสีออกมาโดยไม่ดูดกลืนแสงสีใดเลย ส่วนวัตถุสีดำดูดกลืนแสงสีทุกสีเอาไว้ ทำให้ไม่มีแสงสีใดสะท้อนออกมาเข้าตาจึงเห็นเป็นสีดำ"
        },
        {
          q: "เซลล์รับแสงบริเวณจอตา (Retina) ของมนุษย์ชนิดใดที่ทำหน้าที่รับรู้ความมืด-สว่าง และทำงานได้ดีในที่มีแสงน้อย",
          options: [
            "เซลล์รูปกรวยชนิดไวต่อแสงสีแดง",
            "เซลล์รูปกรวยชนิดไวต่อแสงสีน้ำเงิน",
            "เซลล์รูปแท่ง (Rod cells)",
            "เลนส์ตาและกระจกตา"
          ],
          answer: 2,
          explanation:
            "อ้างอิงหัวข้อ 6.2 (รูป 6.3): <strong>เซลล์รูปแท่ง (Rod cells)</strong> ทำหน้าที่รับรู้ความมืดและความสว่าง ทำงานได้ดีในที่มีแสงน้อย และไม่เกี่ยวข้องกับการเห็นสี ส่วนเซลล์รูปกรวยทำหน้าที่รับรู้สีและทำงานได้ดีในที่แสงสว่างเพียงพอ"
        },
        {
          q: "เมื่อแสงสีเหลืองเข้าสู่ตาและตกบนจอตา เซลล์รูปกรวยชนิดใดจะถูกกระตุ้นให้ทำงานร่วมกัน",
          options: [
            "เซลล์รูปกรวยที่ไวต่อแสงสีแดงและแสงสีน้ำเงิน",
            "เซลล์รูปกรวยที่ไวต่อแสงสีเขียวและแสงสีน้ำเงิน",
            "เซลล์รูปกรวยที่ไวต่อแสงสีแดงและแสงสีเขียว",
            "เซลล์รูปกรวยที่ไวต่อแสงสีเหลืองโดยเฉพาะเพียงชนิดเดียว"
          ],
          answer: 2,
          explanation:
            "เซลล์รูปกรวยของมนุษย์มี 3 ชนิด คือ ไวสูงสุดต่อแสงสีน้ำเงิน เขียว และแดง แสงสีเหลืองเกิดจากการผสมแสงสีแดงกับแสงสีเขียว จึงกระตุ้น <strong>เซลล์รูปกรวยที่ไวต่อแสงสีแดงและแสงสีเขียว</strong> ให้ทำงานร่วมกันแล้วส่งสัญญาณไปแปลผลที่สมอง"
        },
        {
          q: "ในคืนเดือนเพ็ญขึ้น 15 ค่ำที่ไม่มีแสงไฟอื่น แสงจากดวงจันทร์ทำให้เรามองเห็นวัตถุรอบตัวเป็นลักษณะขาว-ดำ หรือเข้ม-จาง แต่แยกสีได้ไม่ชัดเจน เพราะเหตุใด",
          options: [
            "แสงจันทร์มีเฉพาะแสงสีขาวและสีดำเท่านั้น ไม่มีสเปกตรัมสี",
            "ปริมาณแสงสว่างจากดวงจันทร์น้อยเกินกว่าที่จะกระตุ้นการทำงานของเซลล์รูปกรวย จึงอาศัยเซลล์รูปแท่งเป็นหลัก",
            "ในเวลากลางคืนสารสีบนผิววัตถุจะหยุดสะท้อนแสงชั่วคราว",
            "เลนส์ตาของมนุษย์จะปิดกั้นแสงสีทั้งหมดในเวลากลางคืน"
          ],
          answer: 1,
          explanation:
            "อ้างอิงตรวจสอบความเข้าใจ 6.2 ข้อ 4: ในที่มีแสงน้อย เช่น แสงจันทร์ในคืนเดือนเพ็ญ <strong>เซลล์รูปกรวย</strong> มีความสามารถในการรับรู้สีลดลง จึงต้องอาศัยการทำงานของ <strong>เซลล์รูปแท่ง</strong> ซึ่งรับรู้ได้เฉพาะความมืด-สว่าง (เข้ม-จาง) ไม่เกี่ยวข้องกับการเห็นสี"
        },
        {
          q: "จากการทำกิจกรรม 6.1 ตอนที่ 1 เมื่อจ้องมองกระดาษสีแดงในที่สว่างจ้านานประมาณ 1 นาที แล้วหันไปมองกระดาษขาวทันที จะมองเห็นภาพติดตาบนพื้นขาวเป็นสีใด และเกิดจากสาเหตุใด",
          options: [
            "เห็นเป็นสีแดงเข้ม เพราะเซลล์รูปกรวยสีแดงยังคงตื่นตัวอยู่",
            "เห็นเป็นสีน้ำเงินเขียว เพราะเซลล์รูปกรวยสีแดงอ่อนล้าชั่วคราว ทำให้กรวยสีน้ำเงินและสีเขียวทำงานเด่นกว่า",
            "เห็นเป็นสีดำสนิท เพราะเซลล์รูปกรวยทุกชนิดหยุดทำงานชั่วคราว",
            "เห็นเป็นสีเหลือง เพราะกรวยสีแดงทำงานร่วมกับกรวยสีเขียว"
          ],
          answer: 1,
          explanation:
            "การจ้องสีแดงนาน ๆ ทำให้เซลล์รูปกรวยที่ไวต่อแสงสีแดงอ่อนล้า เมื่อมองกระดาษขาวที่สะท้อนทุกแสงสี เซลล์รูปกรวยที่ไวต่อแสงสีน้ำเงินและแสงสีเขียวจะถูกกระตุ้นได้ดีกว่า จึงเห็นภาพบนฉากขาวเป็น <strong>สีน้ำเงินเขียว</strong> เรียกว่า ตาบอดสีชั่วคราว"
        },
        {
          q: "ข้อใดกล่าวถูกต้องเกี่ยวกับลักษณะและสาเหตุของ 'การบอดสี (Color Blindness)' มาแต่กำเนิด",
          options: [
            "เกิดจากความบกพร่องของเซลล์รูปแท่ง ถ่ายทอดทางพันธุกรรม และพบในเพศหญิงมากกว่าเพศชาย",
            "เกิดจากความบกพร่องของเซลล์รับแสงรูปกรวยบางชนิด ควบคุมโดยยีนบนโครโมโซมเพศ พบในเพศชายมากกว่าเพศหญิง",
            "เกิดจากการมองหน้าจอคอมพิวเตอร์เป็นเวลานาน และสามารถผ่าตัดเปลี่ยนสีตาให้หายขาดได้",
            "พบผู้ตาบอดสีน้ำเงินมากที่สุดในประชากรโลก"
          ],
          answer: 1,
          explanation:
            "อ้างอิงหัวข้อ 6.3 และกรอบรู้หรือไม่: ตาบอดสีเกิดจากความบกพร่องของ <strong>เซลล์รูปกรวย</strong> (ส่วนมากบอดสีแดงหรือสีเขียว พบน้อยที่บอดสีน้ำเงิน) ถ่ายทอดทางพันธุกรรมโดยยีนบนโครโมโซมเพศ จึงพบใน <strong>เพศชายมากกว่าเพศหญิง</strong> และไม่สามารถรักษาให้หายเป็นปกติได้"
        },
        {
          q: "คนที่มีเซลล์รับแสงรูปกรวยที่ไวต่อแสงสีเขียวบกพร่อง แต่เซลล์รูปกรวยที่ไวต่อแสงสีแดงและแสงสีน้ำเงินทำงานได้ตามปกติ จะมีลักษณะการมองเห็นเป็นอย่างไร",
          options: [
            "มองเห็นทุกสิ่งเป็นสีขาว-ดำเท่านั้น",
            "ไม่สามารถมองเห็นแสงสีเขียวตามความเป็นจริง แต่มองเห็นแสงสีแดง แสงสีน้ำเงิน และสีผสมระหว่างแดงกับน้ำเงินได้",
            "มองเห็นแสงสีแดงเป็นสีเขียว และเห็นแสงสีน้ำเงินเป็นสีเหลือง",
            "ไม่สามารถมองเห็นแสงสีใด ๆ ได้เลยในเวลากลางวัน"
          ],
          answer: 1,
          explanation:
            "อ้างอิงหัวข้อ 6.3: ผู้ที่เซลล์รูปกรวยสีเขียวบกพร่อง (คนตาบอดสีเขียว) จะไม่สามารถรับรู้แสงสีเขียวได้ตามความเป็นจริง แต่ยังมองเห็น <strong>แสงสีแดง แสงสีน้ำเงิน และสีที่ผสมกันระหว่างแดงกับน้ำเงิน</strong> ได้ตามปกติ"
        },
        {
          q: "เมื่อนำแผ่นกรองแสงสีแดงซึ่งเป็นวัสดุใสทั่วไป (ดังรูป 6.4 ข) มารับแสงขาว แสงสีใดที่ทะลุผ่านแผ่นกรองออกมาได้",
          options: [
            "แสงสีน้ำเงินและแสงสีม่วงผ่านออกมาได้ดีที่สุด",
            "แสงสีแดงผ่านออกมาได้ และอาจมีแสงสีแสดกับแสงสีเหลืองผ่านออกมาบางส่วนปริมาณน้อย",
            "แสงสีเขียวผ่านออกมาได้ทั้งหมด ส่วนสีแดงถูกกั้นไว้",
            "ไม่มีแสงสีใดผ่านออกมาได้เลย"
          ],
          answer: 1,
          explanation:
            "อ้างอิงหัวข้อ 6.4 (รูป 6.4 ข): วัสดุใสมีสีทั่วไปไม่สามารถกั้นแสงสีอื่นได้สมบูรณ์ แผ่นกรองแสงสีแดงจะยอมให้แสงสีแดงผ่านออกมาได้เป็นหลัก และอาจมี <strong>แสงสีแสดกับแสงสีเหลืองผ่านออกมาบางส่วน</strong> แต่ปริมาณน้อย ส่วนแสงสีเขียว น้ำเงิน ม่วง ถูกกั้นไว้"
        },
        {
          q: "ถ้านำแผ่นกรองแสงสีแดงมาตรฐานมาซ้อนทับสนิทกับแผ่นกรองแสงสีน้ำเงินมาตรฐาน แล้วนำไปรับแสงขาว บนฉากขาวด้านหลังจะปรากฏสีใด",
          options: [
            "สีแดงม่วง",
            "สีขาว",
            "สีเขียว",
            "สีดำ (มืด ไม่เห็นแสงสีใดตกบนฉาก)"
          ],
          answer: 3,
          explanation:
            "อ้างอิงตรวจสอบความเข้าใจ 6.4 ข้อ 2: แผ่นกรองแสงสีแดงจะกั้นแสงสีอื่นทั้งหมด เหลือเฉพาะแสงสีแดงผ่านไปตกกระทบแผ่นกรองแสงสีน้ำเงิน จากนั้นแผ่นกรองแสงสีน้ำเงินจะกั้นแสงสีแดงไว้ <strong>จึงไม่มีแสงสีใดผ่านแผ่นกรองทั้งสองมาตกบนฉากขาว</strong> (เห็นมืดเป็นสีดำ)"
        }
      ]
    },
    set2: {
      title: "ชุดที่ 2: การผสมแสงสี การผสมสารสี การมองเห็นภายใต้แสงสี และการประยุกต์ใช้",
      questions: [
        {
          q: "ข้อใดระบุ 'แสงสีปฐมภูมิ' (Primary Colors of Light) และผลลัพธ์เมื่อผสมแสงสีปฐมภูมิทั้ง 3 สีในสัดส่วนเหมาะสมได้ถูกต้อง",
          options: [
            "เหลือง แดงม่วง น้ำเงินเขียว ผสมกันได้แสงขาว",
            "แดง เขียว น้ำเงิน ผสมกันได้แสงขาว",
            "แดง เหลือง น้ำเงิน ผสมกันได้แสงสีดำ",
            "แดง เขียว น้ำเงิน ผสมกันได้แสงสีดำ"
          ],
          answer: 1,
          explanation:
            "อ้างอิงหัวข้อ 6.5 (รูป 6.6): <strong>แสงสีปฐมภูมิ</strong> ได้แก่ <strong>แสงสีแดง แสงสีเขียว และแสงสีน้ำเงิน</strong> เมื่อผสมทั้ง 3 สีในสัดส่วนที่เหมาะสม จะได้ <strong>แสงขาว</strong>"
        },
        {
          q: "แสงสีคู่ใดต่อไปนี้เป็น 'แสงสีเติมเต็ม' (Complementary Colors of Light)",
          options: [
            "แสงสีแดง กับ แสงสีเขียว",
            "แสงสีน้ำเงิน กับ แสงสีแดงม่วง",
            "แสงสีแดง กับ แสงสีน้ำเงินเขียว",
            "แสงสีเหลือง กับ แสงสีน้ำเงินเขียว"
          ],
          answer: 2,
          explanation:
            "แสงสีเติมเต็มคือแสงสีคู่ที่ผสมกันแล้วได้แสงขาว ได้แก่ <strong>แสงสีแดง + แสงสีน้ำเงินเขียว</strong> (เพราะน้ำเงินเขียวประกอบด้วยเขียว+น้ำเงิน), แสงสีเขียว + แสงสีแดงม่วง, และแสงสีน้ำเงิน + แสงสีเหลือง"
        },
        {
          q: "ในการผสมสารสีปฐมภูมิ (กิจกรรม 6.4) ข้อใดระบุ 'สารสีปฐมภูมิ' และผลจากการผสมสารสีเหลืองกับสารสีน้ำเงินเขียวได้ถูกต้อง",
          options: [
            "สารสีปฐมภูมิคือ แดง เขียว น้ำเงิน และผสมแล้วได้สีแดงม่วง",
            "สารสีปฐมภูมิคือ เหลือง แดงม่วง น้ำเงินเขียว และผสมเหลืองกับน้ำเงินเขียวได้สารสีเขียว",
            "สารสีปฐมภูมิคือ เหลือง แดง น้ำเงิน และผสมเหลืองกับน้ำเงินเขียวได้สารสีดำ",
            "สารสีปฐมภูมิคือ เหลือง แดงม่วง น้ำเงินเขียว และผสมเหลืองกับน้ำเงินเขียวได้สีขาว"
          ],
          answer: 1,
          explanation:
            "อ้างอิงหัวข้อ 6.6 (รูป 6.8): <strong>สารสีปฐมภูมิ</strong> คือ สีเหลือง สีแดงม่วง และสีน้ำเงินเขียว เมื่อผสมสารสีเหลือง (สะท้อนแดง+เขียว) กับสารสีน้ำเงินเขียว (สะท้อนเขียว+น้ำเงิน) แสงสีแดงและน้ำเงินถูกดูดกลืน จึงเหลือเฉพาะ <strong>แสงสีเขียว</strong> สะท้อนออกมา"
        },
        {
          q: "เหตุใดการผสม 'แสงสีน้ำเงินกับแสงสีเหลือง' จึงให้ผลต่างจากการผสม 'สารสีน้ำเงินกับสารสีเหลือง'",
          options: [
            "แสงสีน้ำเงิน+แสงสีเหลืองเป็นการผสมแสงสีซึ่งได้แสงขาว (แสงสีเติมเต็ม) ส่วนสารสีน้ำเงิน+สารสีเหลืองเป็นการดูดกลืนแสงจนไม่เหลือสีสะท้อน จึงได้สีดำ (สารสีเติมเต็ม)",
            "แสงสีน้ำเงิน+แสงสีเหลืองได้แสงสีเขียว ส่วนสารสีน้ำเงิน+สารสีเหลืองได้สีขาว",
            "ทั้งคู่ได้ผลลัพธ์เป็นสีเขียวเหมือนกัน",
            "สารสีน้ำเงินและสารสีเหลืองไม่ดูดกลืนแสงสีใดเลย"
          ],
          answer: 0,
          explanation:
            "อ้างอิงหัวข้อ 6.6 (หน้า 198): การผสมแสงสีน้ำเงินกับแสงสีเหลือง (แดง+เขียว) กระตุ้นกรวยครบทั้ง 3 ชนิดจึงเห็นเป็น <strong>แสงขาว</strong> ส่วนการผสมสารสีน้ำเงิน (สะท้อนน้ำเงิน ดูดกลืนแดง-เขียว) กับสารสีเหลือง (สะท้อนแดง-เขียว ดูดกลืนน้ำเงิน) ทำให้ทุกแสงสีถูกดูดกลืนหมดจึงได้ <strong>สีดำ</strong>"
        },
        {
          q: "เมื่อฉายแสงสีน้ำเงินลงบนดอกกุหลาบสีแดงที่มีใบสีเขียว (ดังรูป 6.10) เราจะมองเห็นกลีบดอกและใบเป็นสีใด ตามลำดับ",
          options: [
            "กลีบสีแดง ใบสีเขียว",
            "กลีบสีแดงม่วง ใบสีน้ำเงินเขียว",
            "กลีบสีดำ ใบสีดำ",
            "กลีบสีน้ำเงิน ใบสีน้ำเงิน"
          ],
          answer: 2,
          explanation:
            "อ้างอิงรูป 6.10 (หน้า 200): สารสีแดงของกลีบกุหลาบและสารสีเขียวของใบต่าง <strong>ดูดกลืนแสงสีน้ำเงินไว้ทั้งหมด</strong> จึงไม่มีแสงสีใดสะท้อนเข้าตา ทำให้มองเห็นทั้งกลีบดอกและใบเป็น <strong>สีดำ</strong>"
        },
        {
          q: "หากนำวัตถุสีเหลืองไปวางไว้ภายใต้แสงสีแดงม่วง (Magenta) เราจะมองเห็นวัตถุชิ้นนี้เป็นสีใด เพราะเหตุใด",
          options: [
            "สีเหลือง เพราะสารสีเหลืองสะท้อนสีเหลืองเสมอ",
            "สีดำ เพราะวัตถุสีเหลืองดูดกลืนแสงสีแดงม่วงทั้งหมด",
            "สีแดง เพราะแสงสีแดงม่วงมีแสงสีแดงกับน้ำเงิน วัตถุสีเหลืองดูดกลืนแสงสีน้ำเงินไว้และสะท้อนแสงสีแดงออกมา",
            "สีน้ำเงิน เพราะแสงสีน้ำเงินสะท้อนจากวัตถุสีเหลืองได้ดีที่สุด"
          ],
          answer: 2,
          explanation:
            "อ้างอิงหัวข้อ 6.7 (หน้า 200): วัตถุสีเหลืองสะท้อนได้เฉพาะแสงสีแดงและสีเขียว ส่วนแสงสีแดงม่วงประกอบด้วยแสงสีแดงและแสงสีน้ำเงิน ดังนั้นวัตถุสีเหลืองจะดูดกลืนแสงสีน้ำเงินไว้แล้วสะท้อนออกมาเฉพาะ <strong>แสงสีแดง</strong>"
        },
        {
          q: "รถ 4 คัน ที่มีสีดำ สีเหลือง สีแดง และสีน้ำเงิน จอดอยู่ใต้หลอดไฟที่ฉายแสงสีเหลืองเพียงอย่างเดียว ผู้สังเกตจะเห็นรถทั้ง 4 คันเป็นสีใดตามลำดับ",
          options: [
            "ดำ เหลือง แดง ดำ",
            "ดำ เหลือง ดำ น้ำเงิน",
            "ดำ เหลือง แดง น้ำเงิน",
            "เหลือง เหลือง แดง ดำ"
          ],
          answer: 0,
          explanation:
            "อ้างอิงแบบฝึกหัดท้ายบท ข้อ 11: แสงสีเหลืองประกอบด้วยแสงสีแดงและแสงสีเขียว • รถสีดำดูดกลืนทั้งหมด → <strong>ดำ</strong> • รถสีเหลืองสะท้อนแดงและเขียว → <strong>เหลือง</strong> • รถสีแดงสะท้อนเฉพาะแสงสีแดง (ดูดกลืนเขียว) → <strong>แดง</strong> • รถสีน้ำเงินดูดกลืนทั้งแดงและเขียว → <strong>ดำ</strong>"
        },
        {
          q: "ถ้านำสารสีเหลืองมาผสมกับสารสีน้ำเงินเขียวเข้าด้วยกัน แล้วนำสารสีผสมที่ได้ไปวางกลางห้องที่มีเฉพาะแสงไฟสีแดง เราจะเห็นสารสีผสมนี้เป็นสีใด",
          options: [
            "สีเขียว",
            "สีแดง",
            "สีดำ",
            "สีน้ำเงิน"
          ],
          answer: 2,
          explanation:
            "อ้างอิงแบบฝึกหัดท้ายบท ข้อ 12: สารสีเหลืองผสมสารสีน้ำเงินเขียวจะได้สารสีผสมที่สะท้อนได้เฉพาะ <strong>แสงสีเขียว</strong> (ดูดกลืนแสงสีแดงและน้ำเงิน) เมื่อฉายเฉพาะแสงสีแดงลงไปจึงถูกดูดกลืนไว้ทั้งหมด ทำให้มองเห็นเป็น <strong>สีดำ</strong>"
        },
        {
          q: "ใบไม้ที่มีสีเขียวเมื่อวางอยู่กลางแสงแดด (แสงขาว) แล้วเรามองใบไม้ผ่าน 'แผ่นกรองแสงสีเขียว' กับมองผ่าน 'แผ่นกรองแสงสีแดง' จะเห็นใบไม้เป็นสีใดตามลำดับ",
          options: [
            "สีเขียว และ สีดำ",
            "สีเขียว และ สีแดง",
            "สีดำ และ สีเขียว",
            "สีขาว และ สีดำ"
          ],
          answer: 0,
          explanation:
            "อ้างอิงแบบฝึกหัดท้ายบท ข้อ 3: ภายใต้แสงขาว ใบไม้สีเขียวสะท้อนเฉพาะแสงสีเขียวออกมา เมื่อมองผ่าน <strong>แผ่นกรองแสงสีเขียว</strong> แสงสีเขียวจึงผ่านเข้าตาได้เห็นเป็น <strong>สีเขียว</strong> แต่เมื่อมองผ่าน <strong>แผ่นกรองแสงสีแดง</strong> แสงสีเขียวจากใบไม้จะถูกแผ่นกรองสีแดงกั้นไว้ทั้งหมด จึงเห็นใบไม้เป็น <strong>สีดำ</strong>"
        },
        {
          q: "ระบบแสดงผลบนหน้าจอสมาร์ทโฟนและระบบหมึกพิมพ์ของเครื่องพิมพ์สีในหัวข้อ 6.8 อาศัยหลักการใดตามลำดับ",
          options: [
            "ทั้งสองระบบใช้หลักการผสมแสงสี RGB เหมือนกัน",
            "หน้าจอสมาร์ทโฟนใช้การผสมแสงสี (RGB) ส่วนเครื่องพิมพ์ใช้การผสมสารสีด้วยหมึกพิมพ์ 4 สี (CMYK)",
            "หน้าจอสมาร์ทโฟนใช้การผสมสารสี (CMY) ส่วนเครื่องพิมพ์ใช้การผสมแสงสี (RGB)",
            "ทั้งสองระบบใช้หลักการแผ่นกรองแสงสีเดียวเท่านั้น"
          ],
          answer: 1,
          explanation:
            "อ้างอิงหัวข้อ 6.8 (หน้า 201): หน้าจอแสดงผลสมาร์ทโฟนและคอมพิวเตอร์ใช้หลักการ <strong>ผสมแสงสี RGB</strong> (Red, Green, Blue) ในแต่ละพิกเซล ส่วนโรงพิมพ์และเครื่องพิมพ์สีใช้หลักการ <strong>ผสมสารสีระบบ CMYK</strong> (Cyan, Magenta, Yellow, Black)"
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
      answers: []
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

      if (state.currentIndex >= total) {
        const score = state.answers.filter((a) => a.isCorrect).length;
        const pct = Math.round((score / total) * 100);
        let badgeMsg = "ยอดเยี่ยมมาก! คุณเข้าใจหลักการแสงสี สารสี และการมองเห็นสีของมนุษย์อย่างถ่องแท้";
        if (pct < 50) {
          badgeMsg = "ควรทบทวนบทเรียนและทดลองใช้แบบจำลองเชิงโต้ตอบเพิ่มเติมแล้วลองทำใหม่อีกครั้ง";
        } else if (pct < 80) {
          badgeMsg = "ทำได้ดี! ทบทวนข้อที่ตอบผิดด้านล่างเพื่อความแม่นยำยิ่งขึ้น";
        }

        const otherKey = state.setKey === "set1" ? "set2" : "set1";
        const otherLabel =
          state.setKey === "set1"
            ? "ทำแบบทดสอบชุดที่ 2 (ผสมแสงสี สารสี และการประยุกต์) →"
            : "ทำแบบทดสอบชุดที่ 1 (การมองเห็นสี นัยน์ตา และแผ่นกรอง) →";

        const reviewHtml = currentSet.questions
          .map((item, idx) => {
            const ans = state.answers[idx];
            const cls = ans && ans.isCorrect ? "ok" : "bad";
            const statusText =
              ans && ans.isCorrect
                ? "✅ ตอบถูก"
                : "❌ ตอบผิด (คำตอบที่ถูก: ข้อ " + THAI_KEYS[item.answer] + ")";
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
     8. Boot Application
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initColorBlindSimulator();
    initFilterSimulator();
    initMixingSimulator();
    initObjectLightSimulator();
    initQuizEngine();
    renderMath(document.body);
  });
})();
