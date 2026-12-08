(() => {
  "use strict";

  // ------------------------------------------------------------------
  // ARIA live announcer for dynamic changes (screen readers)
  // ------------------------------------------------------------------
  const announcer = document.createElement("div");
  announcer.setAttribute("aria-live", "polite");
  announcer.setAttribute("aria-atomic", "true");
  announcer.className = "sr-only";
  announcer.style.position = "absolute";
  announcer.style.width = "1px";
  announcer.style.height = "1px";
  announcer.style.padding = "0";
  announcer.style.margin = "-1px";
  announcer.style.overflow = "hidden";
  announcer.style.clip = "rect(0, 0, 0, 0)";
  announcer.style.border = "0";
  announcer.style.whiteSpace = "nowrap";
  document.body.appendChild(announcer);

  const announce = (message) => {
    announcer.textContent = "";
    announcer.textContent = message;
  };

  // ------------------------------------------------------------------
  // Dark mode toggle (persisted in localStorage)
  // ------------------------------------------------------------------
  const themeToggle = document.getElementById("themeToggle");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");
  const savedTheme = window.localStorage.getItem("adm_theme");

  const applyTheme = (theme) => {
    if (theme === "dark" || (!theme && prefersDark.matches)) {
      document.documentElement.classList.add("dark");
      if (themeToggle) themeToggle.setAttribute("aria-pressed", "true");
      themeToggle.textContent = "☀️";
      window.localStorage.setItem("adm_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      if (themeToggle) themeToggle.setAttribute("aria-pressed", "false");
      themeToggle.textContent = "🌙";
      window.localStorage.setItem("adm_theme", "light");
    }
  };

  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const isDark = document.documentElement.classList.toggle("dark");
      applyTheme(isDark ? "dark" : "light");
      announce(isDark ? "Dark mode enabled" : "Dark mode disabled");
    });
  }

  prefersDark.addEventListener("change", (e) => {
    if (!window.localStorage.getItem("adm_theme")) applyTheme(null);
  });

  // ------------------------------------------------------------------
  // Scroll progress bar
  // ------------------------------------------------------------------
  const progressBar = document.querySelector(".scroll-progress-bar");
  const updateScrollProgress = () => {
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = height ? (winScroll / height) * 100 : 0;
    if (progressBar) progressBar.style.transform = `scaleX(${scrolled / 100})`;
  };
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  window.addEventListener("load", updateScrollProgress);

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
      announce(isOpen ? "Navigation closed" : "Navigation opened");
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
  // Projects data + rendering + filtering
  // ------------------------------------------------------------------
  const projects = [
    {
      id: "proj-1",
      title: "Recruitment Support Campaign",
      category: "hr",
      image: "assets/abu-david-mckenn-portrait.svg",
      summary: "Supported end-to-end recruitment for three open roles, including job posting, candidate screening, interview scheduling, and offer communication.",
      details: "Coordinated the full recruitment lifecycle for an HR graduate placement program. Drafted job descriptions, posted to job boards, screened 40+ applications, scheduled interviews with hiring managers, and communicated outcomes to candidates. Maintained an applicant tracking spreadsheet and ensured GDPR-compliant handling of candidate data.",
      tags: ["Recruitment", "Candidate Communication", "ATS", "Interview Coordination"],
      outcome: "Reduced time-to-hire by approximately two weeks across all three roles."
    },
    {
      id: "proj-2",
      title: "Employee Onboarding Documentation",
      category: "admin",
      image: "assets/abu-david-mckenn-portrait.svg",
      summary: "Created standardized onboarding checklists, welcome packets, and HR policy summaries to streamline new hire integration.",
      details: "Designed a 30-60-90 day onboarding framework covering document collection, system access setup, orientation scheduling, and manager check-ins. Converted paper-based forms into digital templates using Microsoft Word and Excel, reducing administrative processing time for each new hire.",
      tags: ["Onboarding", "Documentation", "Microsoft Office", "Process Improvement"],
      outcome: "Standardized onboarding across departments, cutting setup time per hire."
    },
    {
      id: "proj-3",
      title: "Payroll & Attendance Tracker",
      category: "office",
      image: "assets/abu-david-mckenn-portrait.svg",
      summary: "Built an Excel-based payroll and attendance tracker with automated calculations for hours, overtime, and basic deductions.",
      details: "Developed a spreadsheet solution using formulas, conditional formatting, and data validation to track employee attendance and calculate monthly payroll entries. Included pivot summaries for management review and protected sheets to prevent accidental formula changes.",
      tags: ["Microsoft Excel", "Payroll", "Data Entry", "Spreadsheet Automation"],
      outcome: "Automated monthly payroll data preparation, reducing manual calculation errors."
    },
    {
      id: "proj-4",
      title: "Business Development Outreach",
      category: "biz",
      image: "assets/abu-david-mckenn-portrait.svg",
      summary: "Conducted outreach to 50+ potential business partners, tracked responses in a CRM-style spreadsheet, and scheduled introductory meetings.",
      details: "Researched target organizations, drafted outreach emails, maintained a contact log with follow-up dates, and coordinated calendar invites for interested parties. Used segmentation to tailor messaging by industry and company size.",
      tags: ["Business Development", "Outreach", "CRM", "Email Communication"],
      outcome: "Secured 8 introductory meetings and identified 3 qualified partnership leads."
    }
  ];

  const projectGrid = document.getElementById("projectGrid");
  const filterBtns = document.querySelectorAll(".project-filters .filter-btn");
  const modal = document.getElementById("projectModal");
  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalClose = document.getElementById("modalClose");
  const modalTitle = document.getElementById("projectModalTitle");
  const modalBody = document.getElementById("modalBody");

  const renderProjects = (filter = "all") => {
    if (!projectGrid) return;

    // Update filter button states and counts
    filterBtns.forEach((btn) => {
      const active = btn.dataset.filter === filter;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    const counts = {};
    projects.forEach((p) => { counts[p.category] = (counts[p.category] || 0) + 1; });
    document.querySelectorAll(".project-filters .filter-btn").forEach((btn) => {
      const span = btn.querySelector(".filter-count");
      if (span) span.textContent = counts[btn.dataset.filter] || projects.length;
    });

    projectGrid.innerHTML = "";
    const visible = projects.filter((p) => filter === "all" || p.category === filter);

    visible.forEach((project, index) => {
      const card = document.createElement("article");
      card.className = `project-card reveal`;
      card.style.animationDelay = `${index * 0.06}s`;
      card.innerHTML = `
        <div class="project-media">
          <picture>
            <source srcset="${project.image}" type="image/svg+xml">
            <img src="${project.image}" alt="${project.title}" loading="lazy" width="400" height="220">
          </picture>
          <span class="project-badge">${project.tags[0]}</span>
        </div>
        <div class="project-body">
          <div class="project-tags">
            ${project.tags.map((t) => `<span class="project-tag">${t}</span>`).join("")}
          </div>
          <h3>${project.title}</h3>
          <p>${project.summary}</p>
          <div class="project-meta">
            <span class="project-category">${project.category.toUpperCase()}</span>
            <a href="#" class="project-view" data-id="${project.id}">View details →</a>
          </div>
        </div>
      `;

      card.querySelector(".project-view").addEventListener("click", (event) => {
        event.preventDefault();
        openProjectModal(project.id);
      });

      projectGrid.appendChild(card);
    });
  };

  const openProjectModal = (id) => {
    const project = projects.find((p) => p.id === id);
    if (!project || !modal) return;

    modalTitle.textContent = project.title;
    modalBody.innerHTML = `
      <div class="modal-media">
        <picture>
          <source srcset="${project.image}" type="image/svg+xml">
          <img src="${project.image}" alt="${project.title}" width="700" height="300">
        </picture>
      </div>
      <div class="modal-meta">
        <span class="meta-chip">${project.category.toUpperCase()}</span>
        ${project.tags.map((t) => `<span class="meta-chip">${t}</span>`).join("")}
      </div>
      <p><strong>Overview:</strong> ${project.summary}</p>
      <p><strong>Details:</strong> ${project.details}</p>
      ${project.outcome ? `<p><strong>Outcome:</strong> ${project.outcome}</p>` : ""}
      <div class="modal-actions">
        <a href="mailto:abudavidmckenn5@gmail.com?subject=Project%20Inquiry:%20${encodeURIComponent(project.title)}&body=Hi%20Abu,%0A%0AI%20am%20interested%20in%20your%20project%20%22${encodeURIComponent(project.title)}%22.%20Could%20we%20discuss%20this%20further%3F" class="btn btn-primary">Discuss this project</a>
        <button class="btn btn-secondary" id="modalCloseAction">Close</button>
      </div>
    `;

    modal.classList.add("visible");
    modalBackdrop.classList.add("visible");
    document.body.style.overflow = "hidden";
    announce(`Project details opened: ${project.title}`);
    modalClose.focus();

    const closeModal = () => {
      modal.classList.remove("visible");
      modalBackdrop.classList.remove("visible");
      document.body.style.overflow = "";
      announce("Project details closed");
    };

    modalClose.addEventListener("click", closeModal, { once: true });
    document.getElementById("modalCloseAction").addEventListener("click", closeModal, { once: true });
    modalBackdrop.addEventListener("click", closeModal, { once: true });

    document.addEventListener("keydown", function escClose(e) {
      if (e.key === "Escape") {
        closeModal();
        document.removeEventListener("keydown", escClose);
      }
    }, { once: true });
  };

  if (filterBtns.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => renderProjects(btn.dataset.filter));
    });
  }

  if (projectGrid) renderProjects();

  // ------------------------------------------------------------------
  // Testimonials data + rendering
  // ------------------------------------------------------------------
  const testimonials = [
    {
      name: "Sarah M.",
      title: "Operations Manager",
      company: "CityGroup",
      avatar: "assets/abu-david-mckenn-portrait.svg",
      quote: "Abu is detail-oriented, organized, and communicates clearly. He handled recruitment support with professionalism and met every deadline.",
      rating: 5
    },
    {
      name: "James K.",
      title: "HR Director",
      company: "Meridian Partners",
      avatar: "assets/abu-david-mckenn-portrait.svg",
      quote: "Excellent teamwork and leadership. Abu quickly learned our HR processes and became a reliable point of contact for employee inquiries.",
      rating: 5
    },
    {
      name: "Rachel T.",
      title: "Team Lead",
      company: "TalentBridge",
      avatar: "assets/abu-david-mckenn-portrait.svg",
      quote: "A fast learner and adaptable professional. The onboarding documentation Abu created is still in use across our team.",
      rating: 4
    }
  ];

  const testimonialGrid = document.getElementById("testimonialGrid");
  if (testimonialGrid) {
    testimonialGrid.innerHTML = testimonials.map((t, index) => `
      <article class="testimonial-card reveal" style="animation-delay:${index * 0.06}s">
        <div class="quote-icon">“</div>
        <div class="testimonial-body"><p>${t.quote}</p></div>
        <div class="testimonial-footer">
          <img class="testimonial-avatar" src="${t.avatar}" alt="${t.name}" width="36" height="36" loading="lazy">
          <div class="testimonial-info">
            <h4>${t.name}</h4>
            <span>${t.title}, ${t.company}</span>
          </div>
          <div class="rating">${"★".repeat(t.rating)}${"☆".repeat(5 - t.rating)}</div>
        </div>
      </article>
    `).join("");
  }

  // ------------------------------------------------------------------
  // Email References log — client-side only (localStorage)
  // ------------------------------------------------------------------
  const OWN_EMAIL = "abudavidmckenn5@gmail.com";
  const STORAGE_KEY = "adm_email_log_v1";
  const emailLogEl = document.getElementById("emailLog");
  const emailEmptyEl = document.getElementById("emailEmpty");
  const emailAddForm = document.getElementById("emailAddForm");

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

    const filterBtnsEmail = document.querySelectorAll(".email-filters .filter-btn");
    const filterCounts = document.querySelectorAll(".email-filters .filter-count");
    filterBtnsEmail.forEach((btn) => {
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
    renderEmails(getActiveFilter("email"));
    emailAddForm.reset();
    announce(`New ${entry.direction} email logged: ${entry.subject}`);
  };

  const toggleRead = (id) => {
    const entry = entries.find((e) => e.id === id);
    if (entry) {
      entry.read = !entry.read;
      saveEntries();
      renderEmails(getActiveFilter("email"));
    }
  };

  const deleteEntry = (id) => {
    entries = entries.filter((e) => e.id !== id);
    saveEntries();
    renderEmails(getActiveFilter("email"));
    announce("Email reference deleted");
  };

  const getActiveFilter = (context) => {
    const selector = context === "email" ? ".email-filters .filter-btn" : ".project-filters .filter-btn";
    const active = document.querySelector(`${selector}.active`);
    return active ? active.dataset.filter : "all";
  };

  const setupFilterButtons = (context) => {
    const selector = context === "email" ? ".email-filters .filter-btn" : ".project-filters .filter-btn";
    document.querySelectorAll(selector).forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter;
        if (context === "email") {
          renderEmails(filter);
          announce(`Email filter changed to ${filter}`);
        } else {
          renderProjects(filter);
          announce(`Project filter changed to ${filter}`);
        }
      });
    });
  };

  if (emailLogEl && emailAddForm) {
    loadEntries();
    setupFilterButtons("email");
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

  setupFilterButtons("projects");

  // ------------------------------------------------------------------
  // Static contact form — mailto handoff with honeypot, no server
  // ------------------------------------------------------------------
  const contactForm = document.getElementById("contactForm");
  const formNotice = document.getElementById("formNotice");
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      // Honeypot check — if filled, silently abort (bot)
      const honeypot = contactForm.querySelector('input[name="website"]');
      if (honeypot && honeypot.value.trim()) return;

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
      announce("Contact form ready — opening your email application.");
      window.location.href = `mailto:abudavidmckenn5@gmail.com?subject=${mailSubject}&body=${mailBody}`;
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

  // ------------------------------------------------------------------
  // Service worker registration (offline cache)
  // ------------------------------------------------------------------
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/service-worker.js")
        .then((registration) => {
          // Registration successful
        })
        .catch((error) => {
          // Registration failed — offline cache unavailable
        });
    });
  }
})();
