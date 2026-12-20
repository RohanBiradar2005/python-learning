(() => {
  const MODELS = {
    rf: { name: "Random Forest (Tuned)", auc: 0.88, power: 3.1, color: "#38bdf8", debtFactor: 15.2 },
    forage: { name: "Forage GenAI Sim", auc: 0.86, power: 2.75, color: "#34d399", debtFactor: 15.0 },
    lr: { name: "Logistic Baseline", auc: 0.77, power: 1.85, color: "#fbbf24", debtFactor: 9.4 },
  };

  const ANOMALIES = [
    { id: "TXN-8841", cat: "Duplicate Invoice", variance: "$14,200", status: "FLAGGED" },
    { id: "TXN-9012", cat: "Threshold Split", variance: "$9,950", status: "FLAGGED" },
    { id: "TXN-9177", cat: "Off-Hours Entry", variance: "$6,480", status: "ISOLATED" },
    { id: "TXN-9304", cat: "Vendor Mismatch", variance: "$18,750", status: "FLAGGED" },
    { id: "TXN-9489", cat: "Duplicate Invoice", variance: "$4,120", status: "VERIFIED" },
    { id: "TXN-9620", cat: "Threshold Split", variance: "$9,890", status: "FLAGGED" },
  ];

  const ANOMALY_COUNTS = [
    { label: "Duplicate Inv.", count: 14, color: "#38bdf8" },
    { label: "Threshold Split", count: 11, color: "#fbbf24" },
    { label: "Off-Hours", count: 9, color: "#34d399" },
    { label: "Vendor Mismatch", count: 8, color: "#fb7185" },
  ];

  const COHORTS = [
    { label: "Jan '25", vals: [100, 78, 66, 58, 52, 49] },
    { label: "Feb '25", vals: [100, 81, 69, 61, 55, 51] },
    { label: "Mar '25", vals: [100, 84, 72, 64, 59, 54] },
    { label: "Apr '25", vals: [100, 86, 75, 67, 62, 58] },
    { label: "May '25", vals: [100, 88, 77, 70, 65, 61] },
  ];

  function initTabs() {
    const tabs = document.querySelectorAll(".lab-tab");
    const panels = document.querySelectorAll(".lab-panel");

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.dataset.tab;
        tabs.forEach((t) => {
          t.classList.remove("active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("active");
        tab.setAttribute("aria-selected", "true");

        panels.forEach((p) => {
          p.hidden = p.id !== `tab-${target}`;
        });

        if (target === "forensic") drawAnomalyChart(1);
        if (target === "sql") drawCohortHeatmap(1);
      });
    });
  }

  /* -----------------------------------------------------------
   * Tab 1: Credit Risk & ROC Explorer
   * --------------------------------------------------------- */
  let currentModel = "rf";
  let currentThreshold = 0.42;

  function computeMetrics(modelKey, threshold) {
    const m = MODELS[modelKey];
    const positives = 4000;
    const negatives = 16000;

    // Smooth monotonic TPR / FPR model based on threshold and model power
    const tNorm = (threshold - 0.15) / 0.7;
    const tpr = Math.min(0.97, Math.max(0.42, 1 - Math.pow(tNorm, m.power * 0.52) * 0.52));
    const fpr = Math.min(0.45, Math.max(0.02, Math.pow(1 - tNorm, m.power * 0.9) * 0.36));

    const tp = Math.round(positives * tpr);
    const fn = positives - tp;
    const fp = Math.round(negatives * fpr);
    const tn = negatives - fp;

    const recall = Math.round((tp / positives) * 100);
    const precision = Math.round((tp / (tp + fp)) * 100);
    const debtDrop = (m.debtFactor * (tpr * 0.65 + (1 - fpr) * 0.35)).toFixed(1);

    return { m, tp, fp, fn, tn, recall, precision, debtDrop, tpr, fpr };
  }

  function drawRocCanvas(metrics) {
    const canvas = document.getElementById("rocCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const pad = { l: 48, r: 22, t: 20, b: 36 };
    const cw = W - pad.l - pad.r;
    const ch = H - pad.t - pad.b;

    // Pixel Grid Lines
    ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const gx = Math.round(pad.l + (cw * i) / 5);
      const gy = Math.round(pad.t + (ch * i) / 5);
      ctx.beginPath();
      ctx.moveTo(gx, pad.t);
      ctx.lineTo(gx, pad.t + ch);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(pad.l, gy);
      ctx.lineTo(pad.l + cw, gy);
      ctx.stroke();
    }

    // Random Chance Diagonal
    ctx.strokeStyle = "rgba(148, 163, 184, 0.4)";
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(pad.l, pad.t + ch);
    ctx.lineTo(pad.l + cw, pad.t);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw Pixel-Stepped ROC Curve
    const steps = 40;
    ctx.fillStyle = metrics.m.color;
    for (let i = 0; i <= steps; i++) {
      const fpr = i / steps;
      const tpr = Math.pow(fpr, 1 / metrics.m.power);
      const px = Math.round(pad.l + fpr * cw);
      const py = Math.round(pad.t + ch - tpr * ch);
      ctx.fillRect(px - 2, py - 2, 5, 5);
    }

    // Operating Threshold Point
    const opX = Math.round(pad.l + metrics.fpr * cw);
    const opY = Math.round(pad.t + ch - metrics.tpr * ch);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(opX - 6, opY - 6, 12, 12);
    ctx.fillStyle = metrics.m.color;
    ctx.fillRect(opX - 3, opY - 3, 6, 6);

    // Axis Labels
    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px JetBrains Mono, monospace";
    ctx.fillText("TPR (Recall)", 8, pad.t + 10);
    ctx.fillText("False Positive Rate (FPR)", pad.l + cw / 2 - 70, H - 10);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillText(`OP (${metrics.fpr.toFixed(2)}, ${metrics.tpr.toFixed(2)})`, Math.min(opX + 10, W - 125), Math.max(opY - 8, 28));
  }

  function updateRiskExplorer() {
    const res = computeMetrics(currentModel, currentThreshold);
    document.getElementById("thresholdValue").textContent = currentThreshold.toFixed(2);
    document.getElementById("metricAuc").textContent = res.m.auc.toFixed(2);
    document.getElementById("metricRecall").textContent = `${res.recall}%`;
    document.getElementById("metricPrecision").textContent = `${res.precision}%`;
    document.getElementById("metricDebt").textContent = `-${res.debtDrop}%`;
    document.getElementById("rocModelLabel").textContent = res.m.name;

    document.getElementById("cmTp").textContent = res.tp.toLocaleString();
    document.getElementById("cmFp").textContent = res.fp.toLocaleString();
    document.getElementById("cmFn").textContent = res.fn.toLocaleString();
    document.getElementById("cmTn").textContent = res.tn.toLocaleString();

    drawRocCanvas(res);
  }

  function initRiskExplorer() {
    const slider = document.getElementById("thresholdSlider");
    if (!slider) return;

    document.querySelectorAll(".model-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        document.querySelectorAll(".model-pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        currentModel = pill.dataset.model;
        updateRiskExplorer();
      });
    });

    slider.addEventListener("input", () => {
      currentThreshold = Number(slider.value);
      updateRiskExplorer();
    });

    updateRiskExplorer();
  }

  /* -----------------------------------------------------------
   * Tab 2: Forensic Ledger Anomaly Scanner
   * --------------------------------------------------------- */
  function renderAuditTable(filter = "ALL") {
    const tbody = document.getElementById("auditTableBody");
    if (!tbody) return;
    const rows = filter === "ALL" ? ANOMALIES : ANOMALIES.filter((r) => r.cat === filter);

    tbody.innerHTML = rows
      .map(
        (r) => `
      <tr>
        <td>${r.id}</td>
        <td>${r.cat}</td>
        <td>${r.variance}</td>
        <td class="${r.status === "VERIFIED" ? "status-ok" : "status-flag"}">${r.status}</td>
      </tr>`
      )
      .join("");
  }

  function drawAnomalyChart(progress = 1) {
    const canvas = document.getElementById("anomalyCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const pad = { l: 42, r: 24, t: 28, b: 48 };
    const cw = W - pad.l - pad.r;
    const ch = H - pad.t - pad.b;
    const maxVal = 16;
    const barW = 68;
    const gap = (cw - barW * ANOMALY_COUNTS.length) / (ANOMALY_COUNTS.length + 1);

    // Horizontal grid
    ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
    for (let i = 0; i <= 4; i++) {
      const y = Math.round(pad.t + (ch * i) / 4);
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(pad.l + cw, y);
      ctx.stroke();
    }

    ANOMALY_COUNTS.forEach((item, idx) => {
      const x = Math.round(pad.l + gap + idx * (barW + gap));
      const targetH = (item.count / maxVal) * ch * progress;
      const blocks = Math.max(1, Math.round(targetH / 8));

      for (let b = 0; b < blocks; b++) {
        const by = pad.t + ch - (b + 1) * 8;
        ctx.fillStyle = item.color;
        ctx.fillRect(x, by, barW, 6);
      }

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "12px JetBrains Mono, monospace";
      ctx.fillText(`${Math.round(item.count * progress)}`, x + barW / 2 - 8, pad.t + ch - blocks * 8 - 8);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "10.5px JetBrains Mono, monospace";
      ctx.fillText(item.label, x - 4, H - 18);
    });
  }

  function initForensicScanner() {
    renderAuditTable("ALL");
    const filterSelect = document.getElementById("anomalyFilter");
    const scanBtn = document.getElementById("runAuditBtn");
    const statusLabel = document.getElementById("auditStatusLabel");

    if (filterSelect) {
      filterSelect.addEventListener("change", () => {
        renderAuditTable(filterSelect.value);
      });
    }

    if (scanBtn) {
      scanBtn.addEventListener("click", () => {
        let p = 0.08;
        statusLabel.textContent = "SCANNING 15,000+ ROWS...";
        const timer = setInterval(() => {
          p += 0.12;
          if (p >= 1) {
            p = 1;
            clearInterval(timer);
            statusLabel.textContent = "42 ANOMALIES // 99.8% INTEGRITY";
          }
          drawAnomalyChart(p);
        }, 40);
      });
    }
  }

  /* -----------------------------------------------------------
   * Tab 3: SQL Cohort Retention Heatmap
   * --------------------------------------------------------- */
  function drawCohortHeatmap(progress = 1) {
    const canvas = document.getElementById("cohortCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const padL = 78;
    const padT = 38;
    const cellW = 64;
    const cellH = 44;
    const gap = 5;

    ctx.font = "11px JetBrains Mono, monospace";
    for (let m = 0; m < 6; m++) {
      ctx.fillStyle = "#94a3b8";
      ctx.fillText(`M${m}`, padL + m * (cellW + gap) + 22, 22);
    }

    COHORTS.forEach((row, rIdx) => {
      const y = padT + rIdx * (cellH + gap);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText(row.label, 12, y + 27);

      row.vals.forEach((val, cIdx) => {
        if ((rIdx * 6 + cIdx) / 30 > progress) return;
        const x = padL + cIdx * (cellW + gap);
        const alpha = 0.18 + (val / 100) * 0.72;
        ctx.fillStyle = val >= 80 ? `rgba(56, 189, 248, ${alpha})` : `rgba(37, 99, 235, ${alpha})`;
        ctx.fillRect(x, y, cellW, cellH);
        ctx.strokeStyle = "rgba(103, 232, 249, 0.25)";
        ctx.strokeRect(x, y, cellW, cellH);

        ctx.fillStyle = "#f8fafc";
        ctx.fillText(`${val}%`, x + 18, y + 27);
      });
    });
  }

  function initSqlEngine() {
    const runBtn = document.getElementById("runSqlBtn");
    const latencyBadge = document.getElementById("sqlLatencyBadge");
    if (!runBtn) return;

    runBtn.addEventListener("click", () => {
      let p = 0.05;
      latencyBadge.textContent = "Executing indexed CTE...";
      const timer = setInterval(() => {
        p += 0.1;
        if (p >= 1) {
          p = 1;
          clearInterval(timer);
          latencyBadge.textContent = "Exec Time: 41ms (-30% indexed)";
        }
        drawCohortHeatmap(p);
      }, 38);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTabs();
    initRiskExplorer();
    initForensicScanner();
    initSqlEngine();
  });
})();
