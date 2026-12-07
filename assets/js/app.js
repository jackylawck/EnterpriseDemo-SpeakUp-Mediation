"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const store = window.SPEAKUP_I18N;
  if (!store) return;

  const ALLOWED_LANGS = new Set(["tc", "en"]);
  const ALLOWED_CASES = new Set(["t1", "t2", "t3", "t4"]);

  const simTrack = document.getElementById("simTrack");
  const simCoi = document.getElementById("simCoi");
  const simCategory = document.getElementById("simCategory");
  const simSummary = document.getElementById("simSummary");
  const simRunBtn = document.getElementById("simRunBtn");
  const tabHr = document.getElementById("tabHr");
  const tabBoss = document.getElementById("tabBoss");
  const langBtn = document.getElementById("langBtn");
  const presetBtns = document.querySelectorAll(".preset-btn");

  const teamsPreview = document.getElementById("teamsPreview");
  const cardTitle = document.getElementById("cardTitle");
  const cardDesc = document.getElementById("cardDesc");
  const cardMeta = document.getElementById("cardMeta");
  const permList1 = document.getElementById("permList1");
  const permList2 = document.getElementById("permList2");
  const permList3 = document.getElementById("permList3");

  // Strict Whitelist Parsing for URL Query Parameters
  const params = new URLSearchParams(window.location.search);
  const rawLang = (params.get("lang") || "").toLowerCase();
  const rawCase = (params.get("case") || "").toLowerCase();

  let currentLang = ALLOWED_LANGS.has(rawLang) ? rawLang : "tc";
  let currentCase = ALLOWED_CASES.has(rawCase) ? rawCase : "t1";
  let currentRole = store.scenarios[currentCase].role;
  let caseSeq = 101;

  function updateUrlState() {
    if (window.history && typeof window.history.replaceState === "function") {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set("lang", currentLang);
      nextUrl.searchParams.set("case", currentCase);
      window.history.replaceState(null, "", nextUrl.toString());
    }
  }

  function applyTranslations() {
    const t = store.dict[currentLang];
    document.documentElement.lang = t.htmlLang;
    document.title = t.pageTitle;

    const metaDescEl = document.querySelector('meta[name="description"]');
    if (metaDescEl) metaDescEl.setAttribute("content", t.metaDesc);

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (Object.prototype.hasOwnProperty.call(t, key)) {
        el.textContent = t[key];
      }
    });

    simTrack.options[0].text = t.optTrackWb;
    simTrack.options[1].text = t.optTrackMed;
    simCoi.options[0].text = t.optCoiNo;
    simCoi.options[1].text = t.optCoiYes;
    simCategory.options[0].text = t.optCat1;
    simCategory.options[1].text = t.optCat2;
    simCategory.options[2].text = t.optCat3;
  }

  function loadScenario(caseKey, syncSummary) {
    if (!ALLOWED_CASES.has(caseKey)) return;
    currentCase = caseKey;
    const sc = store.scenarios[caseKey];
    simTrack.value = sc.track;
    simCoi.value = sc.coi;
    simCategory.value = sc.category;
    currentRole = sc.role;

    if (syncSummary) {
      simSummary.value = sc.summary[currentLang];
    }

    presetBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.case === caseKey);
    });
  }

  function renderSimulation() {
    const t = store.dict[currentLang];
    const track = simTrack.value;
    const isBossEscalated = simCoi.value === "YES";
    const catText = simCategory.options[simCategory.selectedIndex].text;
    const summaryText = simSummary.value.trim() || t.noSummary;

    if (currentRole === "HR") {
      tabHr.className = "role-tab active-hr";
      tabBoss.className = "role-tab";
      permList1.className = "status-ok";
      permList1.textContent = t.permReadEdit;
      permList2.className = "status-locked";
      permList2.textContent = t.permLocked;
      permList3.className = "status-ok";
      permList3.textContent = t.permReadEdit;
    } else {
      tabHr.className = "role-tab";
      tabBoss.className = "role-tab active-boss";
      permList1.className = "status-ok";
      permList1.textContent = t.permFull;
      permList2.className = "status-ok";
      permList2.textContent = t.permFullExec;
      permList3.className = "status-ok";
      permList3.textContent = t.permFull;
    }

    if (isBossEscalated) {
      const caseId = `${track === "WB" ? "WB-BOSS-" : "MED-BOSS-"}${caseSeq}`;
      if (currentRole === "HR") {
        teamsPreview.className = "adaptive-card-preview";
        cardTitle.textContent = t.hrNoAlertTitle;
        cardDesc.textContent = t.hrNoAlertDesc;
        cardMeta.textContent = t.hrNoAlertMeta;
      } else {
        teamsPreview.className = "adaptive-card-preview boss-alert";
        cardTitle.textContent = t.bossAlertTitle.replace("{ID}", caseId);
        cardDesc.textContent = `[${catText}] ${summaryText}`;
        cardMeta.textContent = t.bossAlertMeta;
      }
    } else if (track === "WB") {
      const caseId = `WB-HR-${caseSeq}`;
      teamsPreview.className = "adaptive-card-preview";
      cardTitle.textContent = t.wbHrTitle.replace("{ID}", caseId);
      cardDesc.textContent = `[${catText}] ${summaryText}`;
      cardMeta.textContent = t.wbHrMeta;
    } else {
      const caseId = `MED-${caseSeq}`;
      teamsPreview.className = "adaptive-card-preview med-alert";
      cardTitle.textContent = t.medHrTitle.replace("{ID}", caseId);
      cardDesc.textContent = `[${catText}] ${summaryText}`;
      cardMeta.textContent = t.medHrMeta;
    }
  }

  langBtn.addEventListener("click", () => {
    const prevLang = currentLang;
    currentLang = currentLang === "tc" ? "en" : "tc";
    applyTranslations();

    const activeScenario = store.scenarios[currentCase];
    if (activeScenario && simSummary.value === activeScenario.summary[prevLang]) {
      simSummary.value = activeScenario.summary[currentLang];
    }

    updateUrlState();
    renderSimulation();
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetCase = btn.dataset.case;
      if (!ALLOWED_CASES.has(targetCase)) return;
      caseSeq += 1;
      loadScenario(targetCase, true);
      updateUrlState();
      renderSimulation();
    });
  });

  simRunBtn.addEventListener("click", () => {
    caseSeq += 1;
    currentRole = simCoi.value === "YES" ? "BOSS" : "HR";
    renderSimulation();
  });

  tabHr.addEventListener("click", () => {
    currentRole = "HR";
    renderSimulation();
  });

  tabBoss.addEventListener("click", () => {
    currentRole = "BOSS";
    renderSimulation();
  });

  // Initial Boot
  applyTranslations();
  loadScenario(currentCase, true);
  renderSimulation();
});
