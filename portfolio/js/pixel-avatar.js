(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -----------------------------------------------------------
   * 1. Ambient Pixel Data Grid Background
   * --------------------------------------------------------- */
  function initPixelBackground() {
    const canvas = document.getElementById("pixelBgCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    const mouse = { x: -9999, y: -9999 };
    const pixelSize = 5;
    const count = Math.min(72, Math.floor((width * height) / 22000));

    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vy: -(0.22 + Math.random() * 0.45),
      vx: (Math.random() - 0.5) * 0.16,
      alpha: 0.15 + Math.random() * 0.45,
      color: Math.random() > 0.35 ? "#38bdf8" : "#2563eb",
      kind: Math.random() > 0.75 ? "bar" : "dot",
    }));

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    window.addEventListener("pointermove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    function draw() {
      ctx.clearRect(0, 0, width, height);

      // Subtle pixel grid intersections
      ctx.fillStyle = "rgba(56, 189, 248, 0.045)";
      const step = 48;
      for (let gx = 0; gx < width; gx += step) {
        for (let gy = 0; gy < height; gy += step) {
          ctx.fillRect(gx, gy, 2, 2);
        }
      }

      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -20) {
            p.y = height + 16;
            p.x = Math.random() * width;
          }
          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
        }

        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        const boost = dist < 140 ? (1 - dist / 140) * 0.55 : 0;

        ctx.globalAlpha = Math.min(0.95, p.alpha + boost);
        ctx.fillStyle = boost > 0.2 ? "#67e8f9" : p.color;

        const px = Math.round(p.x / 2) * 2;
        const py = Math.round(p.y / 2) * 2;

        if (p.kind === "bar") {
          ctx.fillRect(px, py, pixelSize, pixelSize * 2);
        } else {
          ctx.fillRect(px, py, pixelSize, pixelSize);
        }
      }
      ctx.globalAlpha = 1;

      if (!prefersReducedMotion) {
        requestAnimationFrame(draw);
      }
    }

    draw();
  }

  /* -----------------------------------------------------------
   * 2. Hand-Crafted 32x32 Pixel Sprite (Reference Character)
   *    Matches messy black hair, glowing blue headphones,
   *    calm brown eyes, and royal-blue hoodie.
   * --------------------------------------------------------- */
  const PALETTE = {
    ".": null,
    "O": "#0b0e14", // deep outline
    "H": "#141820", // black messy hair
    "h": "#232a36", // hair highlight
    "S": "#f1c292", // skin base
    "s": "#d8a06d", // skin shadow
    "E": "#3d2714", // iris
    "W": "#e2e8f0", // eye white
    "B": "#1d4ed8", // royal blue hoodie
    "b": "#1e3a8a", // hoodie shadow
    "L": "#3b82f6", // hoodie highlight
    "T": "#0f172a", // dark inner tee
    "N": "#1e293b", // headphone shell
    "C": "#38bdf8", // glowing cyan ring
    "c": "#67e8f9", // bright cyan core
    "G": "#475569", // drawstring/metal
  };

  // 32 cols x 32 rows pixel art portrait matching reference image
  const SPRITE_BASE = [
    "................................",
    "...............OO...............",
    "..............OHHO..............",
    "............OOHHHHOO............",
    "..........OOHHHHHHHHO...........",
    ".........OHHNNNNNNNNHO..........",
    "........OHHNCCCCCCCCNHO.........",
    ".......OHHNHHHHHHHHHHNHO........",
    ".....OOHHHHHHHhHHHHHhHHHO.......",
    "......OHHHHHHSSSHHHSSSHHO.......",
    ".......OHHHSSOOOOSSOOOSSO.......",
    "......OONNSSSSSSSOOSSSSNNO......",
    ".....ONCNNSSSOOOOSSOOOSSNNO.....",
    "....ONCCNNSSOWEEWSSWEEWSNCNO....",
    "....ONCCNNSSOWEEWSSWEEWSNCNO....",
    "....ONCCNNSSSSSSSSSSSSSSNCNO....",
    ".....ONCNNSSSSSSSSSSSSSNNO......",
    "......OONNSSSSSSSSSSSSNNO.......",
    "........OOsSSSSSSSSSSsOO........",
    "..........OOssssssssOO..........",
    ".........OOBBBOssOBBBOO.........",
    "........OBBBBBOTTOBBBBBO........",
    ".......OBBBLBBOTTOBBLBBBO.......",
    "......OBBBLLBBOTTOBBLLBBBO......",
    "......OBBBBBBOOGGOOBBBBBBO......",
    ".....OBBBBBBBOTTTTOBBBBBBBO.....",
    ".....OBbBBBBBOTTTTOBBBBBbBO.....",
    ".....OBbBBBBBGTTTTGBBBBBbBO.....",
    ".....OBbBBBBBGTTTTGBBBBBbBO.....",
    "......OOBBBBBTTTTTTBBBBBOO......",
    ".......OOBBBBTTTTTTBBBBOO.......",
    "................................",
  ];

  function initAvatarConsole() {
    const spriteCanvas = document.getElementById("pixelAvatarCanvas");
    const refCanvas = document.getElementById("refPixelateCanvas");
    const refOriginalWrap = document.getElementById("refOriginalWrap");
    const eqCanvas = document.getElementById("pixelEqCanvas");
    const pixelSizeGroup = document.getElementById("pixelSizeGroup");
    const modeBadge = document.getElementById("avatarModeBadge");
    const termText = document.getElementById("avatarTermText");

    if (!spriteCanvas || !refCanvas || !eqCanvas) return;

    const sCtx = spriteCanvas.getContext("2d");
    const rCtx = refCanvas.getContext("2d");
    const eCtx = eqCanvas.getContext("2d");
    sCtx.imageSmoothingEnabled = false;
    rCtx.imageSmoothingEnabled = false;
    eCtx.imageSmoothingEnabled = false;

    const state = {
      renderMode: "sprite", // sprite | pixelate | original
      activity: "focus",    // focus | audit | train
      gridSize: 10,
      tick: 0,
      bursts: [],
      mouseX: -1,
      mouseY: -1,
    };

    const statusMessages = {
      focus: [
        "Running exploratory_data_analysis.py across 20k+ rows...",
        "Lo-fi beat synced // Feature scaling & missing-value imputation active.",
        "Visualizing feature importance with Matplotlib & Seaborn...",
      ],
      audit: [
        "DELOITTE MODE // Scanning 15,000+ ledger records for anomalies...",
        "40+ systemic irregularities isolated — 99.8% data integrity locked.",
        "Generating executive summary deck (-25% review turnaround).",
      ],
      train: [
        "Benchmarking Logistic Regression vs. Random Forest classifiers...",
        "Peak ROC-AUC: 0.88 achieved! High-risk recall improved +18%.",
        "Optimizing delinquency thresholds -> -15% projected bad-debt exposure.",
      ],
    };

    let msgIdx = 0;
    function setTerminalMsg(custom) {
      if (custom) {
        termText.textContent = custom;
        return;
      }
      const list = statusMessages[state.activity];
      termText.textContent = list[msgIdx % list.length];
    }

    // Load reference image for pixelate mode
    const refImg = new Image();
    refImg.src = "assets/avatar.jpg";
    const offscreen = document.createElement("canvas");
    const offCtx = offscreen.getContext("2d");
    let refLoaded = false;
    refImg.onload = () => {
      refLoaded = true;
    };

    function spawnBurst(cx, cy) {
      const colors = state.activity === "audit"
        ? ["#34d399", "#fbbf24", "#38bdf8"]
        : ["#38bdf8", "#67e8f9", "#2563eb"];
      for (let i = 0; i < 18; i++) {
        const angle = (Math.PI * 2 * i) / 18 + Math.random() * 0.25;
        const speed = 1.6 + Math.random() * 2.8;
        state.bursts.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          size: Math.random() > 0.5 ? 6 : 4,
          color: colors[i % colors.length],
        });
      }
    }

    spriteCanvas.addEventListener("click", (e) => {
      const rect = spriteCanvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * spriteCanvas.width;
      const y = ((e.clientY - rect.top) / rect.height) * spriteCanvas.height;
      spawnBurst(x, y);
      msgIdx += 1;
      setTerminalMsg();
    });

    refCanvas.addEventListener("pointermove", (e) => {
      const rect = refCanvas.getBoundingClientRect();
      state.mouseX = ((e.clientX - rect.left) / rect.width) * refCanvas.width;
      state.mouseY = ((e.clientY - rect.top) / rect.height) * refCanvas.height;
    });

    refCanvas.addEventListener("pointerleave", () => {
      state.mouseX = -1;
      state.mouseY = -1;
    });

    refCanvas.addEventListener("click", () => {
      msgIdx += 1;
      setTerminalMsg();
    });

    // Mode Buttons
    document.querySelectorAll("[data-render]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-render]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.renderMode = btn.dataset.render;

        spriteCanvas.hidden = state.renderMode !== "sprite";
        refCanvas.hidden = state.renderMode !== "pixelate";
        refOriginalWrap.hidden = state.renderMode !== "original";
        pixelSizeGroup.hidden = state.renderMode !== "pixelate";

        modeBadge.textContent = `MODE: ${state.renderMode.toUpperCase()}`;
      });
    });

    document.querySelectorAll("[data-grid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-grid]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.gridSize = Number(btn.dataset.grid);
      });
    });

    document.querySelectorAll("[data-activity]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-activity]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.activity = btn.dataset.activity;
        msgIdx = 0;
        setTerminalMsg();
        spawnBurst(160, 140);
      });
    });

    function drawPixelSprite() {
      const W = spriteCanvas.width;
      const H = spriteCanvas.height;
      sCtx.clearRect(0, 0, W, H);

      const scale = 8; // 32 * 8 = 256px sprite centered in 320x320
      const ox = (W - 32 * scale) / 2;
      const bob = prefersReducedMotion ? 0 : Math.round(Math.sin(state.tick * 0.08) * 3);
      const oy = 32 + bob;

      // Circular charcoal badge behind character (from reference image)
      const cx = W / 2;
      const cy = H / 2 + 2;
      const radius = 136;
      sCtx.save();
      sCtx.beginPath();
      sCtx.arc(cx, cy, radius, 0, Math.PI * 2);
      sCtx.fillStyle = "#3f3b38";
      sCtx.fill();

      // Glowing outer pixel ring
      const pulse = 0.55 + 0.45 * Math.sin(state.tick * 0.09);
      sCtx.lineWidth = 4;
      sCtx.strokeStyle =
        state.activity === "audit"
          ? `rgba(52, 211, 153, ${pulse})`
          : state.activity === "train"
            ? `rgba(251, 191, 36, ${pulse})`
            : `rgba(56, 189, 248, ${pulse})`;
      sCtx.stroke();
      sCtx.clip();

      const isBlinking = !prefersReducedMotion && state.tick % 135 > 128;
      const glowCyan = pulse > 0.68 ? "#67e8f9" : "#38bdf8";

      for (let r = 0; r < SPRITE_BASE.length; r++) {
        const row = SPRITE_BASE[r];
        for (let c = 0; c < row.length; c++) {
          let ch = row[c];
          if (ch === ".") continue;

          // Eye blink animation on rows 13-14
          if (isBlinking && (r === 13 || r === 14) && (ch === "W" || ch === "E")) {
            ch = r === 13 ? "S" : "O";
          }

          let fill = PALETTE[ch];
          if (ch === "C") fill = glowCyan;
          if (state.activity === "audit" && ch === "C") fill = pulse > 0.6 ? "#34d399" : "#38bdf8";
          if (state.activity === "train" && ch === "C") fill = pulse > 0.6 ? "#fbbf24" : "#38bdf8";

          sCtx.fillStyle = fill;
          sCtx.fillRect(ox + c * scale, oy + r * scale, scale, scale);
        }
      }

      // Activity-specific animated pixel overlays
      if (!prefersReducedMotion) {
        if (state.activity === "audit") {
          const scanY = ((state.tick * 3) % (radius * 2)) + (cy - radius);
          sCtx.fillStyle = "rgba(52, 211, 153, 0.25)";
          sCtx.fillRect(cx - radius, scanY, radius * 2, 6);
        } else if (state.activity === "train") {
          for (let i = 0; i < 6; i++) {
            const bx = 46 + i * 42;
            const by = 265 - ((state.tick * 2 + i * 27) % 190);
            sCtx.fillStyle = i % 2 === 0 ? "#fbbf24" : "#38bdf8";
            sCtx.fillRect(bx, by, 6, 6);
          }
        } else {
          // Floating lo-fi pixel notes/data sparkles
          for (let i = 0; i < 4; i++) {
            const nx = 44 + i * 72 + Math.round(Math.sin(state.tick * 0.05 + i) * 6);
            const ny = 82 + Math.round(Math.cos(state.tick * 0.07 + i * 1.4) * 14);
            sCtx.fillStyle = i % 2 === 0 ? "#67e8f9" : "#38bdf8";
            sCtx.fillRect(nx, ny, 5, 5);
            sCtx.fillRect(nx + 5, ny - 5, 5, 5);
          }
        }
      }
      sCtx.restore();

      // Particle bursts on click/state change
      for (let i = state.bursts.length - 1; i >= 0; i--) {
        const b = state.bursts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.life -= 0.035;
        if (b.life <= 0) {
          state.bursts.splice(i, 1);
          continue;
        }
        sCtx.globalAlpha = b.life;
        sCtx.fillStyle = b.color;
        sCtx.fillRect(Math.round(b.x), Math.round(b.y), b.size, b.size);
        sCtx.globalAlpha = 1;
      }
    }

    function drawPixelatedReference() {
      if (!refLoaded) return;
      const W = refCanvas.width;
      const H = refCanvas.height;
      const block = state.gridSize;
      const cols = Math.floor(W / block);
      const rows = Math.floor(H / block);

      offscreen.width = cols;
      offscreen.height = rows;
      offCtx.clearRect(0, 0, cols, rows);
      offCtx.drawImage(refImg, 0, 0, cols, rows);

      rCtx.clearRect(0, 0, W, H);
      try {
        const data = offCtx.getImageData(0, 0, cols, rows).data;

        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const idx = (y * cols + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            // Skip near-black outer background corners so it blends into console
            if (r < 12 && g < 12 && b < 12) continue;

            const px = x * block;
            const py = y * block;
            let wave = 0;
            if (!prefersReducedMotion) {
              wave = Math.sin(state.tick * 0.08 + x * 0.28 + y * 0.2) * 1.1;
            }

            const dist = state.mouseX >= 0 ? Math.hypot(px - state.mouseX, py - state.mouseY) : 999;
            rCtx.fillStyle = dist < 34 ? "#67e8f9" : `rgb(${r},${g},${b})`;
            rCtx.fillRect(px, py + Math.round(wave), block - 1, block - 1);
          }
        }
      } catch {
        // Strict file:// origin fallback: crisp nearest-neighbor pixel upscaling
        rCtx.save();
        rCtx.beginPath();
        rCtx.arc(W / 2, H / 2, 138, 0, Math.PI * 2);
        rCtx.clip();
        rCtx.imageSmoothingEnabled = false;
        rCtx.drawImage(offscreen, 0, 0, cols, rows, 0, 0, W, H);
        rCtx.restore();
      }
    }

    function drawEqualizer() {
      const W = eqCanvas.width;
      const H = eqCanvas.height;
      eCtx.clearRect(0, 0, W, H);

      const bars = 24;
      const gap = 3;
      const barW = Math.floor((W - gap * (bars - 1)) / bars);

      for (let i = 0; i < bars; i++) {
        const speed = state.activity === "train" ? 0.22 : state.activity === "audit" ? 0.16 : 0.11;
        const norm = prefersReducedMotion
          ? 0.4 + 0.3 * Math.sin(i * 0.7)
          : 0.2 + 0.75 * Math.abs(Math.sin(state.tick * speed + i * 0.55));
        const segments = Math.max(1, Math.round(norm * 6));

        for (let s = 0; s < segments; s++) {
          const sx = i * (barW + gap);
          const sy = H - (s + 1) * 6;
          eCtx.fillStyle =
            s >= 4
              ? state.activity === "audit"
                ? "#34d399"
                : "#67e8f9"
              : "#2563eb";
          eCtx.fillRect(sx, sy, barW, 4);
        }
      }
    }

    function loop() {
      state.tick += 1;
      if (state.renderMode === "sprite") drawPixelSprite();
      if (state.renderMode === "pixelate") drawPixelatedReference();
      drawEqualizer();

      if (!prefersReducedMotion) {
        requestAnimationFrame(loop);
      }
    }

    loop();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initPixelBackground();
    initAvatarConsole();
  });
})();
