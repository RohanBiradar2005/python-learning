(() => {
  const SKILLS = [
    { name: "Python", category: "languages", level: 9, proof: "Deloitte Audits, Credit Risk ML & EDA" },
    { name: "SQL (CTEs & Window Fn)", category: "languages", level: 9, proof: "50,000+ rows analyzed, -30% query time" },
    { name: "Java / C / C++", category: "languages", level: 8, proof: "DSA, OOP & System Software (B.Tech)" },
    { name: "Pandas & NumPy", category: "tools", level: 9, proof: "Data cleansing & imputation across 20k+ rows" },
    { name: "Scikit-learn", category: "tools", level: 9, proof: "0.88 ROC-AUC Random Forest & Logistic Reg." },
    { name: "Matplotlib & Seaborn", category: "tools", level: 8, proof: "Publication-grade model & feature plots" },
    { name: "Microsoft Excel (Advanced)", category: "tools", level: 9, proof: "Pivot Tables, Lookups & Deloitte Audits" },
    { name: "Exploratory Data Analysis", category: "domain", level: 9, proof: "Behavioral segmentation & cohort retention" },
    { name: "Credit Risk & Delinquency", category: "domain", level: 9, proof: "Forage Sim (-15% projected bad-debt)" },
    { name: "Forensic & Anomaly Detection", category: "domain", level: 9, proof: "40+ ledger anomalies, 99.8% integrity" },
    { name: "Feature Engineering & Prep", category: "domain", level: 8, proof: "Encoding, scaling & class-imbalance tuning" },
    { name: "Executive Dashboarding", category: "domain", level: 9, proof: "Accelerated stakeholder reviews by 25%" },
  ];

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`Copied ${label}: ${text}`);
    } catch {
      showToast(`${label}: ${text}`);
    }
  }

  function animateKpis() {
    const els = document.querySelectorAll(".kpi-value[data-count]");
    els.forEach((el) => {
      const target = Number(el.dataset.count);
      const decimals = Number(el.dataset.decimals || 0);
      const suffix = el.dataset.suffix || "";
      const duration = 1100;
      const start = performance.now();

      function tick(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = target * eased;
        const formatted = decimals > 0 ? val.toFixed(decimals) : Math.round(val).toLocaleString();
        el.textContent = `${formatted}${suffix}`;
        if (t < 1) requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
    });
  }

  function renderSkills(filter = "all") {
    const grid = document.getElementById("skillsGrid");
    if (!grid) return;

    const list = filter === "all" ? SKILLS : SKILLS.filter((s) => s.category === filter);
    grid.innerHTML = list
      .map((s) => {
        const blocks = Array.from({ length: 10 }, (_, idx) => {
          return `<span class="meter-block ${idx < s.level ? "filled" : ""}"></span>`;
        }).join("");

        return `
          <article class="skill-card">
            <div class="skill-head">
              <span class="skill-name">${s.name}</span>
              <span class="skill-pct">${s.level * 10}%</span>
            </div>
            <div class="pixel-meter" aria-hidden="true">${blocks}</div>
            <div class="skill-proof">${s.proof}</div>
          </article>
        `;
      })
      .join("");
  }

  function initSkillFilters() {
    renderSkills("all");
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderSkills(btn.dataset.filter);
      });
    });
  }

  function initScrollReveal() {
    const targets = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      targets.forEach((t) => t.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    targets.forEach((el) => observer.observe(el));
  }

  function initResumeModal() {
    const modal = document.getElementById("resumeModal");
    const openBtns = [
      document.getElementById("openResumeBtn"),
      document.getElementById("openResumeBtnMobile"),
    ];
    const closeBtn = document.getElementById("closeResumeBtn");
    const printBtn = document.getElementById("printResumeBtn");

    if (!modal) return;

    const open = () => {
      modal.hidden = false;
      document.body.style.overflow = "hidden";
    };

    const close = () => {
      modal.hidden = true;
      document.body.style.overflow = "";
    };

    openBtns.forEach((b) => b && b.addEventListener("click", open));
    closeBtn && closeBtn.addEventListener("click", close);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) close();
    });
    printBtn && printBtn.addEventListener("click", () => window.print());
  }

  function initNavigationAndContact() {
    const menuBtn = document.getElementById("mobileMenuBtn");
    const mobileNav = document.getElementById("mobileNav");
    if (menuBtn && mobileNav) {
      menuBtn.addEventListener("click", () => {
        const nextHidden = !mobileNav.hidden;
        mobileNav.hidden = nextHidden;
        menuBtn.setAttribute("aria-expanded", String(!nextHidden));
      });
      mobileNav.querySelectorAll("a, button").forEach((item) => {
        item.addEventListener("click", () => {
          mobileNav.hidden = true;
          menuBtn.setAttribute("aria-expanded", "false");
        });
      });
    }

    const email = "shivajibiradar69@gmail.com";
    const phone = "+917020144434";

    document.getElementById("heroCopyEmailBtn")?.addEventListener("click", () => copyText(email, "Email"));
    document.getElementById("copyEmailCard")?.addEventListener("click", () => copyText(email, "Email"));
    document.getElementById("copyPhoneCard")?.addEventListener("click", () => copyText(phone, "Phone"));

    const form = document.getElementById("contactForm");
    const copyPitchBtn = document.getElementById("copyPitchBtn");

    function buildMessageText() {
      const name = document.getElementById("recruiterName").value.trim() || "Hiring Team";
      const role = document.getElementById("recruiterRole").value.trim() || "Data Analyst Opportunity";
      const msg = document.getElementById("recruiterMsg").value.trim() || "Let's connect regarding an analytics role.";
      return {
        subject: `[Portfolio Inquiry] ${role} - ${name}`,
        body: `Hi Rohan,\n\nFrom: ${name}\nRole: ${role}\n\n${msg}`,
      };
    }

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const { subject, body } = buildMessageText();
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      showToast("Opening your email client...");
    });

    copyPitchBtn?.addEventListener("click", () => {
      const { subject, body } = buildMessageText();
      copyText(`${subject}\n\n${body}`, "Recruiter Message");
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    animateKpis();
    initSkillFilters();
    initScrollReveal();
    initResumeModal();
    initNavigationAndContact();
  });
})();
