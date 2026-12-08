(() => {
  "use strict";

  // ------------------------------------------------------------------
  // Rotating role line (hero)
  // ------------------------------------------------------------------
  const roles = [
    "HR Management Graduate",
    "Recruitment Specialist",
    "HR Administrator",
    "Business Development Enthusiast",
    "Employee Relations Advocate",
    "HR Technology Enthusiast"
  ];

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const typingText = document.getElementById("typingText");
  const menuToggle = document.getElementById("menuToggle");
  const primaryNav = document.getElementById("primaryNav");
  const scrollTop = document.getElementById("scrollTop");
  const navLinks = [...document.querySelectorAll(".nav-link")];

  if (typingText && !reduceMotion) {
    let roleIndex = 0;
    let characterIndex = roles[0].length;
    let deleting = false;

    const typeRole = () => {
      const currentRole = roles[roleIndex];
      typingText.textContent = currentRole.slice(0, characterIndex);

      if (!deleting && characterIndex < currentRole.length) {
        characterIndex += 1;
        window.setTimeout(typeRole, 68);
      } else if (!deleting) {
        deleting = true;
        window.setTimeout(typeRole, 1450);
      } else if (characterIndex > 0) {
        characterIndex -= 1;
        window.setTimeout(typeRole, 34);
      } else {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        window.setTimeout(typeRole, 280);
      }
    };
    window.setTimeout(() => {
      deleting = true;
      typeRole();
    }, 1450);
  }

  // ------------------------------------------------------------------
  // Mobile navigation
  // ------------------------------------------------------------------
  if (menuToggle && primaryNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
      primaryNav.classList.toggle("open", !isOpen);
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation menu");
        primaryNav.classList.remove("open");
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && primaryNav.classList.contains("open")) {
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation menu");
        primaryNav.classList.remove("open");
        menuToggle.focus();
      }
    });
  }

  // ------------------------------------------------------------------
  // Reveal on scroll
  // ------------------------------------------------------------------
  const revealItems = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("visible"));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  // ------------------------------------------------------------------
  // Active nav state + scroll-to-top
  // ------------------------------------------------------------------
  const sections = [...document.querySelectorAll("main section[id]")];
  const updateScrollUI = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    if (scrollTop) scrollTop.classList.toggle("visible", y > 420);

    let current = "home";
    sections.forEach((section) => {
      if (y >= section.offsetTop - 150) current = section.id;
    });
    navLinks.forEach((link) => {
      const active = link.getAttribute("href") === `#${current}`;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };
  window.addEventListener("scroll", updateScrollUI, { passive: true });
  window.addEventListener("load", updateScrollUI);
  updateScrollUI();

  if (scrollTop) {
    scrollTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  // ------------------------------------------------------------------
  // Static contact form — mailto handoff, no server
  // ------------------------------------------------------------------
  const contactForm = document.getElementById("contactForm");
  const formNotice = document.getElementById("formNotice");
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = document.getElementById("visitorName").value.trim();
      const email = document.getElementById("visitorEmail").value.trim();
      const subject = document.getElementById("visitorSubject").value.trim();
      const message = document.getElementById("visitorMessage").value.trim();

      let problem = "";
      if (name.length < 2) problem = "Please enter your name (at least 2 characters).";
      else if (!emailPattern.test(email)) problem = "Please enter a valid email address.";
      else if (subject.length < 3) problem = "Please enter a subject (at least 3 characters).";
      else if (message.length < 10) problem = "Please enter a message (at least 10 characters).";

      if (problem) {
        if (formNotice) formNotice.textContent = problem;
        const firstInvalid = [...contactForm.querySelectorAll("input, textarea")].find((field) => !field.checkValidity());
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const mailSubject = encodeURIComponent(subject);
      const mailBody = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
      if (formNotice) {
        formNotice.textContent = "Your email app will open — please send the message from there.";
      }
      window.location.href = `mailto:abudavidmckenn5@gmail.com?subject=${mailSubject}&body=${mailBody}`;
    });
  }

  // ------------------------------------------------------------------
  // Email References log — client-side only (localStorage)
  // ------------------------------------------------------------------
  const OWN_EMAIL = "abudavidmckenn5@gmail.com";
  const STORAGE_KEY = "adm_email_log_v1";
  const emailLogEl = document.getElementById("emailLog");
  const emailEmptyEl = document.getElementById("emailEmpty");
  const emailAddForm = document.getElementById("emailAddForm");

  // Illustrative starter entries (clearly marked as examples).
  const starterEntries = [
    {
      id: "seed-1",
      from: "Hiring Manager · CityGroup",
      to: OWN_EMAIL,
      direction: "received",
      subject: "Re: HR Graduate Role",
      date: "2026-11-28T09:45:00",
      preview: "Thank you for your interest. We have received your application and will be in touch regarding next steps.",
      read: false
    },
    {
      id: "seed-2",
      from: OWN_EMAIL,
      to: "recruiting@talentbridge.example",
      direction: "sent",
      subject: "Follow-up: Recruitment Support Opportunity",
      date: "2026-11-25T14:20:00",
      preview: "I am writing to follow up on my application for the recruitment support role and reiterate my availability.",
      read: true
    },
    {
      id: "seed-3",
      from: "Operations · Meridian Partners",
      to: OWN_EMAIL,
      direction: "received",
      subject: "Interview Invitation",
      date: "2026-11-20T11:10:00",
      preview: "We would like to invite you to a short conversation about the administration opening with our team.",
      read: true
    },
    {
      id: "seed-4",
      from: OWN_EMAIL,
      to: "hr@fenwoke.example",
      direction: "sent",
      subject: "HR Administrator Application",
      date: "2026-11-15T16:55:00",
      preview: "Please find my application attached for the HR Administrator position advertised on your website.",
      read: true
    }
  ];

  let entries = [];

  const loadEntries = () => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        entries = JSON.parse(raw);
      } else {
        entries = [...starterEntries];
        saveEntries();
      }
    } catch (e) {
      entries = [...starterEntries];
    }
  };

  const saveEntries = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch (e) {
      // Storage unavailable — session only.
    }
  };

  const fmtDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  const escapeHtml = (text) => {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  };

  const countsBy = (direction) => entries.filter((e) => e.direction === direction).length;

  const renderEmails = (filter = "all") => {
    if (!emailLogEl) return;

    const filterBtns = document.querySelectorAll(".filter-btn");
    const filterCounts = document.querySelectorAll(".filter-count");
    filterBtns.forEach((btn) => {
      const active = btn.dataset.filter === filter;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    if (filterCounts[0]) filterCounts[0].textContent = entries.length;
    if (filterCounts[1]) filterCounts[1].textContent = countsBy("sent");
    if (filterCounts[2]) filterCounts[2].textContent = countsBy("received");

    const visible = entries.filter((e) => filter === "all" || e.direction === filter);

    emailLogEl.innerHTML = "";
    if (visible.length === 0) {
      if (emailEmptyEl) emailEmptyEl.hidden = false;
      return;
    }
    if (emailEmptyEl) emailEmptyEl.hidden = true;

    visible.slice().reverse().forEach((entry) => {
      const card = document.createElement("article");
      card.className = `email-card ${entry.direction} ${!entry.read ? "unread" : ""}`;
      card.style.animationDelay = `${entries.indexOf(entry) * 0.06}s`;

      const directionLabel = entry.direction === "sent" ? "Sent to" : "Received from";
      const otherParty = entry.direction === "sent" ? entry.to : entry.from;

      card.innerHTML = `
        <div class="email-avatar">${escapeHtml(otherParty.charAt(0).toUpperCase())}</div>
        <div class="email-body">
          <div class="email-header">
            <span class="email-direction ${entry.direction}">${directionLabel}</span>
            <span class="email-subject">${escapeHtml(entry.subject)}</span>
          </div>
          <div class="email-from">${escapeHtml(otherParty)}</div>
          <div class="email-meta">
            <span class="email-date">${fmtDate(entry.date)}</span>
            <span class="email-status ${entry.read ? "status-read" : "status-unread"}">
              ${entry.read ? "Read" : "Unread"}
            </span>
          </div>
          <p class="email-preview">${escapeHtml(entry.preview)}</p>
        </div>
        <div class="email-actions">
          <button class="icon-btn" aria-label="${entry.read ? "Mark as unread" : "Mark as read"}" title="${entry.read ? "Mark as unread" : "Mark as read"}" data-id="${entry.id}" data-action="toggle-read">${entry.read ? "✓" : "●"}</button>
          <button class="icon-btn delete" aria-label="Delete entry" title="Delete entry" data-id="${entry.id}" data-action="delete">🗑</button>
        </div>
      `;

      card.querySelector("[data-action='toggle-read']").addEventListener("click", () => toggleRead(entry.id));
      card.querySelector("[data-action='delete']").addEventListener("click", () => {
        if (confirm("Remove this email reference?")) deleteEntry(entry.id);
      });

      emailLogEl.appendChild(card);
    });
  };

  const addEntry = (entry) => {
    entries.unshift(entry);
    saveEntries();
    renderEmails(getActiveFilter());
    emailAddForm.reset();
  };

  const toggleRead = (id) => {
    const entry = entries.find((e) => e.id === id);
    if (entry) {
      entry.read = !entry.read;
      saveEntries();
      renderEmails(getActiveFilter());
    }
  };

  const deleteEntry = (id) => {
    entries = entries.filter((e) => e.id !== id);
    saveEntries();
    renderEmails(getActiveFilter());
  };

  const getActiveFilter = () => {
    const active = document.querySelector(".filter-btn.active");
    return active ? active.dataset.filter : "all";
  };

  const setupFilterButtons = () => {
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => renderEmails(btn.dataset.filter));
    });
  };

  if (emailLogEl && emailAddForm) {
    loadEntries();
    setupFilterButtons();
    renderEmails();

    emailAddForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const from = document.getElementById("addFrom").value.trim();
      const to = document.getElementById("addTo").value.trim();
      const direction = document.getElementById("addDirection").value;
      const subject = document.getElementById("addSubject").value.trim();
      const date = document.getElementById("addDate").value;
      const preview = document.getElementById("addPreview").value.trim();

      if (!from || !to || !subject || !date || !preview) return;

      addEntry({
        id: `log-${Date.now()}`,
        from,
        to,
        direction,
        subject,
        date,
        preview,
        read: false
      });
    });
  }

  // ------------------------------------------------------------------
  // Parallax tilt on about card (mouse move)
  // ------------------------------------------------------------------
  const aboutCard = document.querySelector(".about-card");
  if (aboutCard && !reduceMotion) {
    aboutCard.addEventListener("mousemove", (event) => {
      const rect = aboutCard.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      aboutCard.style.setProperty("--mouse-x", `${x}%`);
      aboutCard.style.setProperty("--mouse-y", `${y}%`);
    });
    aboutCard.addEventListener("mouseleave", () => {
      aboutCard.style.setProperty("--mouse-x", "50%");
      aboutCard.style.setProperty("--mouse-y", "50%");
    });
  }
})();
