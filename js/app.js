/**
 * Үндсэн интерактив логик (app.js)
 * Дугтуй нээх -> Дугаар шалгах -> Урилга, Цаг тоологч, Хувцаслалт & Эвлүүлэг,
 * Хөтөлбөр, Газрын зураг, RSVP маягт, .ICS / Гүүгл Календар
 */
(function () {
  const cfg = window.INVITE_CONFIG || {};

  // DOM элементүүд
  const envelopeStage = document.getElementById("envelopeStage");
  const inviteStage = document.getElementById("inviteStage");
  const envelopeBtn = document.getElementById("envelopeBtn");
  const openEnvelopeCta = document.getElementById("openEnvelopeCta");
  const envelopeBox = document.getElementById("envelopeBox");
  const previewGuestName = document.getElementById("previewGuestName");

  const phoneModal = document.getElementById("phoneModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const phoneForm = document.getElementById("phoneForm");
  const phoneInput = document.getElementById("phoneInput");
  const phoneError = document.getElementById("phoneError");
  const submitPhoneBtn = document.getElementById("submitPhoneBtn");
  const demoHint = document.getElementById("demoHint");

  const guestPrefixEl = document.getElementById("guestPrefix");
  const guestNameEl = document.getElementById("guestName");
  const guestMetaEl = document.getElementById("guestMeta");
  const guestDeptEl = document.getElementById("guestDept");
  const guestTableEl = document.getElementById("guestTable");
  const inviteMessageEl = document.getElementById("inviteMessage");
  const inviteClosingEl = document.getElementById("inviteClosing");

  const highlightsGridEl = document.getElementById("highlightsGrid");
  const programListEl = document.getElementById("programList");

  // RSVP элементүүд
  const rsvpSection = document.getElementById("rsvpSection");
  const rsvpForm = document.getElementById("rsvpForm");
  const rsvpNameInput = document.getElementById("rsvpName");
  const rsvpGuestsSelect = document.getElementById("rsvpGuests");
  const guestCountGroup = document.getElementById("guestCountGroup");
  const rsvpContactInput = document.getElementById("rsvpContact");
  const rsvpError = document.getElementById("rsvpError");
  const rsvpSubmitBtn = document.getElementById("rsvpSubmitBtn");
  const rsvpSummary = document.getElementById("rsvpSummary");
  const editRsvpBtn = document.getElementById("editRsvpBtn");

  // Календар ба бусад
  const downloadIcsBtn = document.getElementById("downloadIcsBtn");
  const googleCalendarLink = document.getElementById("googleCalendarLink");
  const calendarNotice = document.getElementById("calendarNotice");
  const changeNumberBtn = document.getElementById("changeNumberBtn");

  let currentGuest = null;
  let countdownTimerId = null;

  const SAVED_GUEST_KEY = "caa_saved_guest_v1";

  function saveGuestToStorage(guest) {
    try {
      if (guest && guest.phone && guest.name) {
        localStorage.setItem(SAVED_GUEST_KEY, JSON.stringify(guest));
      }
    } catch (_) {}
  }

  function loadGuestFromStorage() {
    try {
      const raw = localStorage.getItem(SAVED_GUEST_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.phone && parsed.name ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function clearSavedGuest() {
    try {
      localStorage.removeItem(SAVED_GUEST_KEY);
    } catch (_) {}
  }

  // Зураг ачаалагдахгүй үед найдвартай орлуулах SVG дүрс (data URI)
  const FALLBACK_PHOTO_URI =
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400">' +
        '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#3d0812"/><stop offset="100%" stop-color="#160205"/>' +
        '</linearGradient></defs><rect width="300" height="400" fill="url(#g)"/>' +
        '<rect x="14" y="14" width="272" height="372" rx="8" fill="none" stroke="#d4af37" stroke-width="1.5"/>' +
        '<text x="150" y="195" text-anchor="middle" fill="#f3e5ab" font-family="Georgia,serif" font-size="38">★</text>' +
        '<text x="150" y="238" text-anchor="middle" fill="#d4af37" font-family="Georgia,serif" font-size="16">ШИНЭ ЖИЛ 2026</text>' +
      "</svg>"
    );

  // SVG дүрсүүд
  const ICONS = {
    carpet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20V7a2 2 0 1 1 2 0v13M18 20V7a2 2 0 1 1 2 0v13M6 10c3 3 9 3 12 0M2 20h6M16 20h6"/></svg>',
    drum: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><ellipse cx="12" cy="8" rx="8" ry="3.5"/><path d="M4 8v8c0 1.9 3.6 3.5 8 3.5s8-1.6 8-3.5V8"/><path d="M7 11l2 7M17 11l-2 7M12 11.5V19.5"/></svg>',
    podium: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 9h8l-1 11H9L8 9z"/><path d="M6 9h12"/><path d="M12 9V5a2 2 0 0 1 2-2h1"/><path d="M7 20h10"/></svg>',
    music: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    clapper: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 9l16-4 1.5 4H3z"/><path d="M8 7.7L10 9M13 6.5L15 9"/></svg>',
    laurel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 19c-3-2.5-4-7-2-11M17 19c3-2.5 4-7 2-11"/><circle cx="12" cy="11" r="4"/><path d="M9 21h6"/></svg>',
    guitar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 3l3 3-6 6"/><circle cx="9" cy="15" r="5"/><path d="M7 17l4-4"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/></svg>',
    gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/><path d="M12 8H8.5a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8zM12 8h3.5a2.5 2.5 0 0 0 0-5C13 3 12 8 12 8z"/></svg>',
    dj: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2" y="13" width="4" height="7" rx="2"/><rect x="18" y="13" width="4" height="7" rx="2"/></svg>'
  };

  // Гар утасны чичиргээ
  function triggerVibration(pattern) {
    try {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(pattern);
      }
    } catch (_) {}
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el && value) el.textContent = value;
  }

  // ==================== STATIC CONTENT HYDRATION ====================
  function hydrateStaticContent() {
    setText("envOrgMn", cfg.ORG_NAME_MN);
    setText("envTitle", cfg.EVENT_TITLE);
    setText("envSubtitle", cfg.EVENT_THEME_BADGE);

    setText("cardOrgMn", cfg.ORG_NAME_MN);
    setText("cardEventTitle", cfg.EVENT_TITLE);
    setText("cardTagline", cfg.EVENT_TAGLINE);
    setText("cardEventSubtitle", cfg.EVENT_THEME_BADGE);

    setText("detailDate", cfg.EVENT_DATE);
    setText("detailWeekday", cfg.EVENT_WEEKDAY);
    setText("detailTime", cfg.EVENT_TIME);
    setText("detailOrganizer", "Иргэний нисэхийн ерөнхий газар");
    setText("detailVenue", cfg.VENUE_NAME);
    setText("detailAddress", cfg.VENUE_ADDRESS);
    setText("locationFullAddress", cfg.VENUE_ADDRESS);
    setText("playerTitle", cfg.MUSIC_TITLE);
    setText("rsvpDeadlineText", cfg.RSVP_DEADLINE);

    const venuePhoto = document.getElementById("venuePhoto");
    if (venuePhoto && cfg.VENUE_IMAGE_URL) {
      venuePhoto.src = cfg.VENUE_IMAGE_URL;
      venuePhoto.onerror = function () {
        this.onerror = null;
        this.src = FALLBACK_PHOTO_URI;
      };
    }

    const mapsEmbed = document.getElementById("mapsEmbed");
    if (mapsEmbed && cfg.MAPS_EMBED_URL) mapsEmbed.src = cfg.MAPS_EMBED_URL;

    ["mapsLink", "heroMapsBtn"].forEach(function (id) {
      const link = document.getElementById(id);
      if (link && cfg.MAPS_URL) link.href = cfg.MAPS_URL;
    });

    if (guestPrefixEl && cfg.INVITE_GREETING_PREFIX) {
      guestPrefixEl.textContent = cfg.INVITE_GREETING_PREFIX;
    }

    if (inviteMessageEl && Array.isArray(cfg.INVITE_MESSAGE)) {
      inviteMessageEl.innerHTML = "";
      cfg.INVITE_MESSAGE.forEach(function (paragraph) {
        const p = document.createElement("p");
        p.textContent = paragraph;
        inviteMessageEl.appendChild(p);
      });
    }

    if (inviteClosingEl && cfg.INVITE_CLOSING) {
      inviteClosingEl.textContent = cfg.INVITE_CLOSING;
    }

    renderHighlights();
    renderProgram();
    setupCalendarLinks();
    startCountdown();

    if (rsvpSection) {
      rsvpSection.hidden = !cfg.ENABLE_RSVP;
    }

    if (demoHint && !cfg.SCRIPT_URL) {
      demoHint.hidden = false;
    }
  }

  function renderHighlights() {
    if (!highlightsGridEl || !Array.isArray(cfg.HIGHLIGHTS)) return;
    highlightsGridEl.innerHTML = "";
    cfg.HIGHLIGHTS.forEach(function (h) {
      const card = document.createElement("div");
      card.className = "highlight-item";

      const icon = document.createElement("div");
      icon.className = "highlight-icon";
      icon.innerHTML = ICONS[h.icon] || ICONS.laurel;

      const title = document.createElement("strong");
      title.className = "highlight-title";
      title.textContent = h.title;

      const desc = document.createElement("span");
      desc.className = "highlight-desc";
      desc.textContent = h.desc;

      card.appendChild(icon);
      card.appendChild(title);
      card.appendChild(desc);
      highlightsGridEl.appendChild(card);
    });
  }

  function renderProgram() {
    if (!programListEl || !Array.isArray(cfg.PROGRAM)) return;
    programListEl.innerHTML = "";

    cfg.PROGRAM.forEach(function (item, idx) {
      const row = document.createElement("div");
      row.className = "program-row reveal-row";
      row.style.transitionDelay = Math.min(idx * 50, 320) + "ms";

      const iconCell = document.createElement("div");
      iconCell.className = "prog-icon-cell";
      iconCell.innerHTML = ICONS[item.icon] || ICONS.laurel;

      const timeCell = document.createElement("div");
      timeCell.className = "prog-time-cell";
      timeCell.textContent = item.time;

      const bodyCell = document.createElement("div");
      bodyCell.className = "prog-body-cell";

      const titleEl = document.createElement("div");
      titleEl.className = "prog-title";
      titleEl.textContent = item.title;
      bodyCell.appendChild(titleEl);

      if (item.detail) {
        const detailEl = document.createElement("div");
        detailEl.className = "prog-detail";
        detailEl.textContent = item.detail;
        bodyCell.appendChild(detailEl);
      }

      if (Array.isArray(item.bullets) && item.bullets.length > 0) {
        const ul = document.createElement("ul");
        ul.className = "prog-bullets";
        item.bullets.forEach(function (b) {
          const li = document.createElement("li");
          li.textContent = b;
          ul.appendChild(li);
        });
        bodyCell.appendChild(ul);
      }

      row.appendChild(iconCell);
      row.appendChild(timeCell);
      row.appendChild(bodyCell);
      programListEl.appendChild(row);
    });
  }

  // ==================== LIVE COUNTDOWN TIMER ====================
  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, "0");
  }

  function startCountdown() {
    const targetMs = new Date(cfg.EVENT_START_ISO || "2026-12-11T18:30:00+08:00").getTime();
    const daysEl = document.getElementById("cdDays");
    const hoursEl = document.getElementById("cdHours");
    const minsEl = document.getElementById("cdMinutes");
    const secsEl = document.getElementById("cdSeconds");
    const doneEl = document.getElementById("countdownDone");
    const gridEl = document.getElementById("countdownGrid");

    function update() {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        if (daysEl) daysEl.textContent = "00";
        if (hoursEl) hoursEl.textContent = "00";
        if (minsEl) minsEl.textContent = "00";
        if (secsEl) secsEl.textContent = "00";
        if (doneEl) doneEl.hidden = false;
        if (gridEl) gridEl.style.opacity = "0.55";
        if (countdownTimerId) clearInterval(countdownTimerId);
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      if (daysEl) daysEl.textContent = pad2(days);
      if (hoursEl) hoursEl.textContent = pad2(hours);
      if (minsEl) minsEl.textContent = pad2(minutes);
      if (secsEl) secsEl.textContent = pad2(seconds);
    }

    update();
    if (countdownTimerId) clearInterval(countdownTimerId);
    countdownTimerId = setInterval(update, 1000);
  }

  // ==================== CALENDAR (.ICS + GOOGLE CALENDAR) ====================
  function toUtcIcsStamp(isoString) {
    const d = new Date(isoString);
    return (
      d.getUTCFullYear() +
      pad2(d.getUTCMonth() + 1) +
      pad2(d.getUTCDate()) +
      "T" +
      pad2(d.getUTCHours()) +
      pad2(d.getUTCMinutes()) +
      pad2(d.getUTCSeconds()) +
      "Z"
    );
  }

  function escapeIcsText(str) {
    return String(str || "")
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
  }

  function setupCalendarLinks() {
    const startUtc = toUtcIcsStamp(cfg.EVENT_START_ISO || "2026-12-11T18:30:00+08:00");
    const endUtc = toUtcIcsStamp(cfg.EVENT_END_ISO || "2026-12-11T23:30:00+08:00");
    const summary = cfg.EVENT_TITLE + " — " + cfg.ORG_NAME_MN;
    const location = cfg.VENUE_NAME + ", " + cfg.VENUE_ADDRESS;
    const description =
      cfg.EVENT_THEME_BADGE +
      "\n" +
      cfg.EVENT_TAGLINE +
      "\nБайршил: " +
      location +
      "\nГазрын зураг: " +
      cfg.MAPS_URL;

    if (googleCalendarLink) {
      const gcalUrl =
        "https://calendar.google.com/calendar/render?action=TEMPLATE" +
        "&text=" + encodeURIComponent(summary) +
        "&dates=" + encodeURIComponent(startUtc + "/" + endUtc) +
        "&location=" + encodeURIComponent(location) +
        "&details=" + encodeURIComponent(description);
      googleCalendarLink.href = gcalUrl;
    }

    if (downloadIcsBtn) {
      downloadIcsBtn.addEventListener("click", function () {
        triggerVibration(25);
        const nowUtc = toUtcIcsStamp(new Date().toISOString());
        const icsLines = [
          "BEGIN:VCALENDAR",
          "VERSION:2.0",
          "PRODID:-//CAA Mongolia//New Year Invite 2026//MN",
          "CALSCALE:GREGORIAN",
          "METHOD:PUBLISH",
          "BEGIN:VEVENT",
          "UID:caa-newyear-20261211@invite.mn",
          "DTSTAMP:" + nowUtc,
          "DTSTART:" + startUtc,
          "DTEND:" + endUtc,
          "SUMMARY:" + escapeIcsText(summary),
          "LOCATION:" + escapeIcsText(location),
          "DESCRIPTION:" + escapeIcsText(description),
          "END:VEVENT",
          "END:VCALENDAR"
        ].join("\r\n");

        const blob = new Blob([icsLines], { type: "text/calendar;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "shine-jiliin-urilga-2026.ics";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);

        if (calendarNotice) {
          calendarNotice.textContent = "Хуанлийн файл (.ics) татагдлаа! Нээгээд календартаа хадгална уу.";
        }
      });
    }
  }

  // ==================== PHONE NORMALIZATION & BACKEND ====================
  function normalizePhone(raw) {
    let digits = String(raw || "").replace(/\D/g, "");
    if (digits.startsWith("976") && digits.length === 11) {
      digits = digits.slice(3);
    }
    return digits;
  }

  async function lookupGuest(phone) {
    const scriptUrl = (cfg.SCRIPT_URL || "").trim();

    if (!scriptUrl) {
      await new Promise(function (r) { setTimeout(r, 420); });
      const found = cfg.DEMO_GUESTS && cfg.DEMO_GUESTS[phone];
      if (found) {
        return {
          found: true,
          phone: phone,
          name: found.name,
          department: found.department || "",
          table: found.table || "",
          rsvp: found.rsvp || ""
        };
      }
      return { found: false };
    }

    const url =
      scriptUrl + (scriptUrl.includes("?") ? "&" : "?") + "phone=" + encodeURIComponent(phone);
    const response = await fetch(url, { method: "GET", redirect: "follow" });
    if (!response.ok) throw new Error("Сервертэй холбогдоход алдаа гарлаа.");
    return await response.json();
  }

  async function submitRsvpToBackend(payload) {
    const scriptUrl = (cfg.SCRIPT_URL || "").trim();
    if (!scriptUrl) {
      await new Promise(function (r) { setTimeout(r, 350); });
      return { ok: true };
    }

    const q = new URLSearchParams({
      action: "rsvp",
      phone: payload.phone || "",
      name: payload.name || "",
      status: payload.status || "",
      guests: payload.guests || "1",
      contact: payload.contact || ""
    });

    const url = scriptUrl + (scriptUrl.includes("?") ? "&" : "?") + q.toString();
    const response = await fetch(url, { method: "GET", redirect: "follow" });
    if (!response.ok) throw new Error("Хариу хадгалахад алдаа гарлаа.");
    return await response.json();
  }

  // ==================== MODAL & TRANSITION ====================
  function openModal() {
    phoneError.textContent = "";
    phoneModal.hidden = false;
    setTimeout(function () { phoneInput.focus(); }, 100);
  }

  function closeModal() {
    phoneModal.hidden = true;
  }

  function setSubmitting(btn, loading, loadingText, normalText) {
    btn.disabled = loading;
    btn.classList.toggle("loading", loading);
    const label = btn.querySelector(".btn-text");
    if (label) label.textContent = loading ? loadingText : normalText;
  }

  function renderGuestCard(guest) {
    currentGuest = guest;
    guestNameEl.textContent = guest.name;

    const hasDept = Boolean(guest.department);
    const hasTable = Boolean(guest.table);
    guestDeptEl.textContent = guest.department || "";
    guestDeptEl.hidden = !hasDept;
    guestTableEl.textContent = guest.table || "";
    guestTableEl.hidden = !hasTable;
    guestMetaEl.hidden = !(hasDept || hasTable);

    // RSVP маягтыг зочны мэдээллээр урьдчилан бөглөх
    if (rsvpNameInput) rsvpNameInput.value = guest.name || "";
    if (rsvpContactInput) rsvpContactInput.value = guest.phone || "";

    // Өмнө нь хадгалсан хариуг шалгах (localStorage эсвэл Google Sheets)
    const savedLocal = loadSavedRsvp(guest.phone);
    if (savedLocal) {
      showRsvpSummary(savedLocal);
    } else if (guest.rsvp) {
      showRsvpSummary({
        name: guest.name,
        status: guest.rsvp,
        guests: guest.guests || "1",
        contact: guest.contact || guest.phone
      });
    } else {
      rsvpForm.hidden = false;
      rsvpSummary.hidden = true;
    }
  }

  // ==================== AUTO-SCROLL (УРИЛГА НЭЭГДМЭГЦ ЗӨӨЛӨН ДООШ ГҮЙЛГЭХ) ====================
  let autoScrollRaf = null;
  let autoScrollDelayTimer = null;
  let autoScrollActive = false;

  function stopAutoScroll() {
    autoScrollActive = false;
    if (autoScrollDelayTimer) {
      clearTimeout(autoScrollDelayTimer);
      autoScrollDelayTimer = null;
    }
    if (autoScrollRaf) {
      cancelAnimationFrame(autoScrollRaf);
      autoScrollRaf = null;
    }
    document.documentElement.style.scrollBehavior = "";
  }

  function startGentleAutoScroll(delayMs) {
    stopAutoScroll();
    autoScrollDelayTimer = setTimeout(function () {
      if (inviteStage.hidden) return;
      autoScrollActive = true;
      document.documentElement.style.scrollBehavior = "auto";

      let lastTime = performance.now();
      let currentY = window.scrollY || window.pageYOffset || 0;
      // Секундэд ~48px зөөлөн уншихад тухтай хурдаар гүйлгэнэ
      const speedPxPerSec = 48;

      function step(now) {
        if (!autoScrollActive || inviteStage.hidden) {
          stopAutoScroll();
          return;
        }
        const dt = Math.min((now - lastTime) / 1000, 0.06);
        lastTime = now;

        const maxScroll =
          Math.max(document.body.scrollHeight, document.documentElement.scrollHeight) -
          window.innerHeight;

        if (maxScroll <= 0 || currentY >= maxScroll - 2) {
          stopAutoScroll();
          return;
        }

        currentY = Math.min(maxScroll, currentY + speedPxPerSec * dt);
        window.scrollTo(0, currentY);
        revealVisibleElements();

        autoScrollRaf = requestAnimationFrame(step);
      }

      autoScrollRaf = requestAnimationFrame(step);
    }, delayMs);
  }

  // Хэрэглэгч хуруугаараа хүрэх, гүйлгэх эсвэл товч дармагц автомат гүйлгэлтийг шууд зогсооно
  ["touchstart", "wheel", "mousedown", "keydown"].forEach(function (evtName) {
    window.addEventListener(evtName, function () {
      if (autoScrollActive || autoScrollDelayTimer) {
        stopAutoScroll();
      }
    }, { passive: true });
  });

  function openInvitationImmediately(guest, withAutoScroll) {
    renderGuestCard(guest);
    envelopeStage.hidden = true;
    envelopeStage.classList.remove("fade-out");
    inviteStage.hidden = false;
    window.scrollTo(0, 0);
    initScrollReveals();
    if (withAutoScroll) {
      startGentleAutoScroll(2200);
    }
  }

  function playOpenEnvelopeTransition(guest) {
    saveGuestToStorage(guest);
    renderGuestCard(guest);
    if (previewGuestName) previewGuestName.textContent = guest.name;

    closeModal();
    envelopeBox.classList.add("opening");
    triggerVibration([40, 55, 65, 45, 110]);

    if (typeof window.triggerGoldBurst === "function") {
      setTimeout(window.triggerGoldBurst, 340);
    }

    setTimeout(function () {
      envelopeStage.classList.add("fade-out");
    }, 950);

    setTimeout(function () {
      envelopeStage.hidden = true;
      inviteStage.hidden = false;
      window.scrollTo(0, 0);
      initScrollReveals();
      // Урилга ба зочны нэр гарч ирээд 2.2 секундийн дараа дэлгэрэнгүй мэдээлэл рүү өөрөө зөөлөн гүйлгэнэ
      startGentleAutoScroll(2200);
    }, 1450);
  }

  // ==================== SCROLL REVEALS ====================
  let revealObserver = null;

  function revealVisibleElements() {
    const items = document.querySelectorAll(
      "#inviteStage .reveal-item:not(.is-visible), #inviteStage .reveal-row:not(.is-visible)"
    );
    const vh = window.innerHeight || 800;
    items.forEach(function (el) {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh + 110) {
        el.classList.add("is-visible");
      }
    });
  }

  function initScrollReveals() {
    const items = document.querySelectorAll("#inviteStage .reveal-item, #inviteStage .reveal-row");
    items.forEach(function (el) {
      el.classList.remove("is-visible");
    });

    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    if (revealObserver) revealObserver.disconnect();
    revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px 120px 0px" }
    );

    items.forEach(function (el) {
      revealObserver.observe(el);
    });

    // Эхний харагдах хэсгүүдийг тэр даруй харуулна
    requestAnimationFrame(revealVisibleElements);
  }

  window.addEventListener("scroll", function () {
    const cue = document.getElementById("scrollCue");
    if (cue) cue.classList.toggle("scrolled-away", window.scrollY > 90);
    if (!inviteStage.hidden) {
      revealVisibleElements();
    }
  }, { passive: true });

  // ==================== RSVP FORM LOGIC ====================
  function getSelectedAttendance() {
    const checked = rsvpForm.querySelector('input[name="attendance"]:checked');
    return checked ? checked.value : "";
  }

  function syncGuestCountVisibility() {
    const att = getSelectedAttendance();
    const isDeclined = att.indexOf("боломжгүй") !== -1;
    if (guestCountGroup) {
      guestCountGroup.style.opacity = isDeclined ? "0.45" : "1";
    }
    if (rsvpGuestsSelect) {
      rsvpGuestsSelect.disabled = isDeclined;
    }
  }

  function saveLocalRsvp(phone, data) {
    try {
      localStorage.setItem("caa_rsvp_" + (phone || "guest"), JSON.stringify(data));
    } catch (_) {}
  }

  function loadSavedRsvp(phone) {
    try {
      const raw = localStorage.getItem("caa_rsvp_" + (phone || "guest"));
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function showRsvpSummary(data) {
    const isDeclined = String(data.status || "").indexOf("боломжгүй") !== -1;
    setText("sumName", data.name || "—");
    setText("sumStatus", data.status || "—");
    setText("sumGuests", (data.guests || "1") + " хүн");
    setText("sumContact", data.contact || "—");

    const sumGuestsRow = document.getElementById("sumGuestsRow");
    const sumContactRow = document.getElementById("sumContactRow");
    if (sumGuestsRow) sumGuestsRow.hidden = isDeclined;
    if (sumContactRow) sumContactRow.hidden = !data.contact;

    rsvpForm.hidden = true;
    rsvpSummary.hidden = false;
  }

  if (rsvpForm) {
    rsvpForm.querySelectorAll('input[name="attendance"]').forEach(function (radio) {
      radio.addEventListener("change", function () {
        triggerVibration(18);
        syncGuestCountVisibility();
      });
    });

    rsvpForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      rsvpError.textContent = "";

      const name = (rsvpNameInput.value || "").trim();
      const status = getSelectedAttendance();
      const isDeclined = status.indexOf("боломжгүй") !== -1;
      const guests = isDeclined ? "0" : rsvpGuestsSelect.value || "1";
      const contact = (rsvpContactInput.value || "").trim();

      if (name.length < 2) {
        triggerVibration([30, 40, 30]);
        rsvpError.textContent = "Та нэрээ бүрэн оруулна уу.";
        rsvpNameInput.focus();
        return;
      }

      if (!status) {
        rsvpError.textContent = "Хүрэлцэн ирэх эсэх сонголтоо хийнэ үү.";
        return;
      }

      triggerVibration(25);
      setSubmitting(rsvpSubmitBtn, true, "ИЛГЭЭЖ БАЙНА...", "ИЛГЭЭХ");

      const payload = {
        phone: (currentGuest && currentGuest.phone) || normalizePhone(contact),
        name: name,
        status: status,
        guests: guests,
        contact: contact
      };

      try {
        await submitRsvpToBackend(payload);
        saveLocalRsvp(payload.phone, payload);
        if (currentGuest) {
          currentGuest.rsvp = status;
          currentGuest.guests = guests;
          currentGuest.contact = contact;
          saveGuestToStorage(currentGuest);
        }
        triggerVibration([30, 50, 60]);
        showRsvpSummary(payload);
      } catch (err) {
        console.error(err);
        rsvpError.textContent = "Хариу илгээхэд алдаа гарлаа. Интернэтээ шалгаад дахин оролдоно уу.";
      } finally {
        setSubmitting(rsvpSubmitBtn, false, "ИЛГЭЭЖ БАЙНА...", "ИЛГЭЭХ");
      }
    });
  }

  if (editRsvpBtn) {
    editRsvpBtn.addEventListener("click", function () {
      rsvpSummary.hidden = true;
      rsvpForm.hidden = false;
      syncGuestCountVisibility();
    });
  }

  // ==================== ENVELOPE & PHONE EVENTS ====================
  function handleOpenEnvelopeClick() {
    triggerVibration(30);
    if (window.InviteMusic) window.InviteMusic.play();
    openModal();
  }

  if (envelopeBtn) envelopeBtn.addEventListener("click", handleOpenEnvelopeClick);
  if (openEnvelopeCta) openEnvelopeCta.addEventListener("click", handleOpenEnvelopeClick);

  closeModalBtn.addEventListener("click", closeModal);
  phoneModal.addEventListener("click", function (e) {
    if (e.target === phoneModal) closeModal();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !phoneModal.hidden) closeModal();
  });

  phoneForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    phoneError.textContent = "";

    if (window.InviteMusic) window.InviteMusic.play();

    const phone = normalizePhone(phoneInput.value);
    if (phone.length < 8) {
      triggerVibration([30, 40, 30]);
      phoneError.textContent = "Та 8 оронтой утасны дугаараа зөв оруулна уу.";
      phoneInput.focus();
      return;
    }

    triggerVibration(25);
    setSubmitting(submitPhoneBtn, true, "ШАЛГАЖ БАЙНА...", "УРИЛГА НЭЭХ");

    try {
      const result = await lookupGuest(phone);
      if (result && result.found && result.name) {
        playOpenEnvelopeTransition(result);
      } else {
        triggerVibration([35, 45, 35]);
        phoneError.textContent =
          "Уучлаарай, энэ дугаар урилгын жагсаалтад бүртгэлгүй байна. Дугаараа шалгаад дахин оролдоно уу.";
      }
    } catch (err) {
      console.error(err);
      phoneError.textContent =
        "Холболтын алдаа гарлаа. Интернэтээ шалгаад дахин оролдоно уу.";
    } finally {
      setSubmitting(submitPhoneBtn, false, "ШАЛГАЖ БАЙНА...", "УРИЛГА НЭЭХ");
    }
  });

  if (changeNumberBtn) {
    changeNumberBtn.addEventListener("click", function () {
      stopAutoScroll();
      clearSavedGuest();
      inviteStage.hidden = true;
      envelopeStage.hidden = false;
      envelopeStage.classList.remove("fade-out");
      envelopeBox.classList.remove("opening");
      phoneInput.value = "";
      window.scrollTo(0, 0);
      openModal();
    });
  }

  const params = new URLSearchParams(window.location.search);
  const prefillPhone = params.get("phone");
  if (prefillPhone && phoneInput) {
    phoneInput.value = normalizePhone(prefillPhone);
  }

  hydrateStaticContent();
  syncGuestCountVisibility();

  // Өмнө нь дугаараа оруулж нээсэн хэрэглэгч бол дахин дугаар асуухгүйгээр шууд урилгыг нь нээнэ
  const rememberedGuest = loadGuestFromStorage();
  if (rememberedGuest && !prefillPhone) {
    openInvitationImmediately(rememberedGuest, true);

    // Ар талд Google Sheets-ээс шинэчлэгдсэн мэдээллийг (жнь RSVP, ширээ) чимээгүй шинэчилнэ
    if ((cfg.SCRIPT_URL || "").trim()) {
      lookupGuest(rememberedGuest.phone)
        .then(function (fresh) {
          if (fresh && fresh.found && fresh.name) {
            saveGuestToStorage(fresh);
            renderGuestCard(fresh);
          }
        })
        .catch(function () {});
    }
  }
})();
