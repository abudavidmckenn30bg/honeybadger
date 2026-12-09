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
      if (themeToggle) {
        themeToggle.setAttribute("aria-pressed", "true");
        themeToggle.textContent = "☀️";
      }
      window.localStorage.setItem("adm_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      if (themeToggle) {
        themeToggle.setAttribute("aria-pressed", "false");
        themeToggle.textContent = "🌙";
      }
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
  // Cookie consent banner
  // ------------------------------------------------------------------
  const cookieBanner = document.getElementById("cookieBanner");
  const cookieAccept = document.getElementById("cookieAccept");
  const cookieDecline = document.getElementById("cookieDecline");
  const GA_ID = "G-XXXXXXXXXX"; // Replace with your actual Google Analytics ID

  const cookieConsent = window.localStorage.getItem("adm_cookie_consent");

  if (cookieBanner) {
    if (cookieConsent === "accepted" || cookieConsent === "declined") {
      cookieBanner.style.display = "none";
      if (cookieConsent === "accepted") initGA();
    } else {
      cookieBanner.classList.add("visible");
    }

    cookieAccept.addEventListener("click", () => {
      window.localStorage.setItem("adm_cookie_consent", "accepted");
      cookieBanner.classList.remove("visible");
      announce("Cookie consent accepted");
      initGA();
    });

    cookieDecline.addEventListener("click", () => {
      window.localStorage.setItem("adm_cookie_consent", "declined");
      cookieBanner.classList.remove("visible");
      announce("Cookie consent declined");
    });
  }

  // ------------------------------------------------------------------
  // Google Analytics initialization (only after consent)
  // ------------------------------------------------------------------
  function initGA() {
    if (window.gtag && GA_ID !== "G-XXXXXXXXXX") {
      window.gtag('consent', 'default', {
        'ad_storage': 'granted',
        'analytics_storage': 'granted'
      });
    }
  }

  // ------------------------------------------------------------------
  // Web Vitals monitoring (logs to console; send to your endpoint in production)
  // ------------------------------------------------------------------
  if ("web-vitals" in window || true) {
    // Lightweight Core Web Vitals pollyfill-free reporting
    const reportWebVitals = (onPerfEntry) => {
      if (onPerfEntry && typeof onPerfEntry === "function") {
        import("https://unpkg.com/web-vitals@3/dist/web-vitals.attribution.js").then(({ onCLS, onFID, onLCP, onTTFB, onINP }) => {
          onCLS(onPerfEntry);
          onFID(onPerfEntry);
          onLCP(onPerfEntry);
          onTTFB(onPerfEntry);
          onINP && onINP(onPerfEntry);
        }).catch(() => {});
      }
    };
    // Non-blocking: only in production-like environments
    if (window.location.protocol === "https:" || window.location.hostname === "localhost") {
      reportWebVitals((entry) => {
        console.log("[Web Vitals]", entry.name, entry.value, entry.id);
      });
    }
  }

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
      menuToggle.classList.toggle("open", !isOpen);
      announce(isOpen ? "Navigation closed" : "Navigation opened");
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation menu");
        primaryNav.classList.remove("open");
        menuToggle.classList.remove("open");
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && primaryNav.classList.contains("open")) {
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation menu");
        primaryNav.classList.remove("open");
        menuToggle.classList.remove("open");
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
  // Fail-safe: never leave content hidden if observation fails
  window.setTimeout(() => {
    revealItems.forEach((item) => item.classList.add("visible"));
  }, 3000);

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
  // Projects data + rendering + filtering + search
  // ------------------------------------------------------------------
  const projects = [
    {
      id: "proj-1",
      title: "Recruitment Support Campaign",
      category: "hr",
      image: "assets/abu-david-mckenn-portrait.jpg",
      summary: "Supported end-to-end recruitment for three open roles, including job posting, candidate screening, interview scheduling, and offer communication.",
      details: "Coordinated the full recruitment lifecycle for an HR graduate placement program. Drafted job descriptions, posted to job boards, screened 40+ applications, scheduled interviews with hiring managers, and communicated outcomes to candidates. Maintained an applicant tracking spreadsheet and ensured GDPR-compliant handling of candidate data.",
      tags: ["Recruitment", "Candidate Communication", "ATS", "Interview Coordination"],
      outcome: "Reduced time-to-hire by approximately two weeks across all three roles."
    },
    {
      id: "proj-2",
      title: "Employee Onboarding Documentation",
      category: "admin",
      image: "assets/abu-david-mckenn-portrait.jpg",
      summary: "Created standardized onboarding checklists, welcome packets, and HR policy summaries to streamline new hire integration.",
      details: "Designed a 30-60-90 day onboarding framework covering document collection, system access setup, orientation scheduling, and manager check-ins. Converted paper-based forms into digital templates using Microsoft Word and Excel, reducing administrative processing time for each new hire.",
      tags: ["Onboarding", "Documentation", "Microsoft Office", "Process Improvement"],
      outcome: "Standardized onboarding across departments, cutting setup time per hire."
    },
    {
      id: "proj-3",
      title: "Payroll & Attendance Tracker",
      category: "office",
      image: "assets/abu-david-mckenn-portrait.jpg",
      summary: "Built an Excel-based payroll and attendance tracker with automated calculations for hours, overtime, and basic deductions.",
      details: "Developed a spreadsheet solution using formulas, conditional formatting, and data validation to track employee attendance and calculate monthly payroll entries. Included pivot summaries for management review and protected sheets to prevent accidental formula changes.",
      tags: ["Microsoft Excel", "Payroll", "Data Entry", "Spreadsheet Automation"],
      outcome: "Automated monthly payroll data preparation, reducing manual calculation errors."
    },
    {
      id: "proj-4",
      title: "Business Development Outreach",
      category: "biz",
      image: "assets/abu-david-mckenn-portrait.jpg",
      summary: "Conducted outreach to 50+ potential business partners, tracked responses in a CRM-style spreadsheet, and scheduled introductory meetings.",
      details: "Researched target organizations, drafted outreach emails, maintained a contact log with follow-up dates, and coordinated calendar invites for interested parties. Used segmentation to tailor messaging by industry and company size.",
      tags: ["Business Development", "Outreach", "CRM", "Email Communication"],
      outcome: "Secured 8 introductory meetings and identified 3 qualified partnership leads."
    }
  ];

  const projectGrid = document.getElementById("projectGrid");
  const projectFilterBtns = document.querySelectorAll(".project-filters .filter-btn");
  const modal = document.getElementById("projectModal");
  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalClose = document.getElementById("modalClose");
  const modalTitle = document.getElementById("projectModalTitle");
  const modalBody = document.getElementById("modalBody");

  let projectFilter = "all";
  let projectSearch = "";

  const renderProjects = () => {
    if (!projectGrid) return;

    projectFilterBtns.forEach((btn) => {
      const active = btn.dataset.filter === projectFilter;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    const visible = projects.filter((p) => {
      const matchFilter = projectFilter === "all" || p.category === projectFilter;
      const matchSearch = !projectSearch ||
        p.title.toLowerCase().includes(projectSearch) ||
        p.summary.toLowerCase().includes(projectSearch) ||
        p.tags.some((t) => t.toLowerCase().includes(projectSearch)) ||
        p.details.toLowerCase().includes(projectSearch);
      return matchFilter && matchSearch;
    });

    projectGrid.innerHTML = "";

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

    announce(`${visible.length} project${visible.length !== 1 ? 's' : ''} displayed`);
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

  if (projectFilterBtns.length) {
    projectFilterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        projectFilter = btn.dataset.filter;
        renderProjects();
      });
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
      avatar: "assets/abu-david-mckenn-portrait.jpg",
      quote: "Abu is detail-oriented, organized, and communicates clearly. He handled recruitment support with professionalism and met every deadline.",
      rating: 5
    },
    {
      name: "James K.",
      title: "HR Director",
      company: "Meridian Partners",
      avatar: "assets/abu-david-mckenn-portrait.jpg",
      quote: "Excellent teamwork and leadership. Abu quickly learned our HR processes and became a reliable point of contact for employee inquiries.",
      rating: 5
    },
    {
      name: "Rachel T.",
      title: "Team Lead",
      company: "TalentBridge",
      avatar: "assets/abu-david-mckenn-portrait.jpg",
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
  // Blog data + rendering + search
  // ------------------------------------------------------------------
  const blogPosts = [
    {
      id: "blog-1",
      title: "5 Interview Red Flags Every HR Graduate Should Know",
      excerpt: "Spotting warning signs early in the interview process saves time and protects company culture. Here are five red flags I watch for when screening candidates.",
      category: "Recruitment",
      date: "2026-11-20",
      image: "assets/abu-david-mckenn-portrait.jpg",
      readTime: "4 min read",
      content: "When interviewing candidates, first impressions matter — but so do patterns. Over the past year supporting recruitment efforts, I've learned to watch for specific behaviors that signal a poor fit. Here are five red flags every HR professional should know..."
    },
    {
      id: "blog-2",
      title: "Building a 30-60-90 Day Onboarding Plan",
      excerpt: "A structured onboarding framework helps new hires become productive faster. I share the template I built for streamlining employee integration.",
      category: "Administration",
      date: "2026-11-10",
      image: "assets/abu-david-mckenn-portrait.jpg",
      readTime: "5 min read",
      content: "New hire onboarding sets the tone for the entire employee experience. Without structure, new team members can feel lost and disengaged. That's why I developed a 30-60-90 day framework..."
    },
    {
      id: "blog-3",
      title: "Payroll Basics for Small Businesses",
      excerpt: "Understanding payroll fundamentals is essential for HR administrators. A practical guide to deductions, overtime, and compliance basics.",
      category: "HR Technology",
      date: "2026-10-28",
      image: "assets/abu-david-mckenn-portrait.jpg",
      readTime: "6 min read",
      content: "Payroll can seem intimidating, but mastering the basics puts you ahead of most HR administrators. This guide covers the essentials every small business owner and HR professional needs..."
    },
    {
      id: "blog-4",
      title: "Microsoft Excel for HR: Formulas That Save Time",
      excerpt: "From VLOOKUP to pivot tables, these Excel formulas automate repetitive HR tasks and reduce manual errors.",
      category: "Technical Skills",
      date: "2026-10-15",
      image: "assets/abu-david-mckenn-portrait.jpg",
      readTime: "7 min read",
      content: "Excel remains the most widely used tool in HR administration. Whether you're tracking attendance, managing leave balances, or preparing reports, knowing the right formulas..."
    }
  ];

  const blogGrid = document.getElementById("blogGrid");
  const blogSearch = document.getElementById("blogSearch");
  const blogSearchClear = document.getElementById("blogSearchClear");
  let blogSearchTerm = "";

  const renderBlog = () => {
    if (!blogGrid) return;

    const visible = blogPosts.filter((p) => {
      const match = !blogSearchTerm ||
        p.title.toLowerCase().includes(blogSearchTerm) ||
        p.excerpt.toLowerCase().includes(blogSearchTerm) ||
        p.category.toLowerCase().includes(blogSearchTerm) ||
        p.content.toLowerCase().includes(blogSearchTerm);
      return match;
    });

    blogGrid.innerHTML = visible.map((post, index) => `
      <article class="blog-card reveal" style="animation-delay:${index * 0.06}s">
        <div class="blog-media">
          <picture>
            <source srcset="${post.image}" type="image/svg+xml">
            <img src="${post.image}" alt="${post.title}" loading="lazy" width="400" height="180">
          </picture>
          <span class="blog-tag">${post.category}</span>
        </div>
        <div class="blog-body">
          <div class="blog-meta">
            <span>${post.category}</span>
            <span>${post.date}</span>
            <span>${post.readTime}</span>
          </div>
          <h3>${post.title}</h3>
          <p>${post.excerpt}</p>
          <a href="blog.html#${post.id}" class="blog-read-more">Read article →</a>
          <div class="blog-share">
            <a class="share-btn" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(location.origin + 'blog.html#' + post.id)}" target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn">in</a>
            <a class="share-btn" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(location.origin + 'blog.html#' + post.id)}" target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook">f</a>
            <a class="share-btn" href="mailto:?subject=${encodeURIComponent(post.title)}&body=${encodeURIComponent(location.origin + 'blog.html#' + post.id)}" aria-label="Share via Email">✉</a>
          </div>
        </div>
      </article>
    `).join("");

    const noteEl = document.querySelector(".search-results-note");
    if (noteEl) {
      if (blogSearchTerm) {
        noteEl.textContent = `${visible.length} article${visible.length !== 1 ? 's' : ''} found for "${blogSearchTerm}"`;
        noteEl.hidden = false;
      } else {
        noteEl.hidden = true;
      }
    }

    if (visible.length === 0 && blogGrid) {
      blogGrid.innerHTML = `<div class="email-empty" style="grid-column: 1 / -1;">No articles match your search.</div>`;
    }

    announce(`${visible.length} blog post${visible.length !== 1 ? 's' : ''} displayed`);
  };

  if (blogGrid) renderBlog();

  if (blogSearch) {
    blogSearch.addEventListener("input", (e) => {
      blogSearchTerm = e.target.value.toLowerCase().trim();
      if (blogSearchClear) blogSearchClear.hidden = !blogSearchTerm;
      renderBlog();
    });
  }

  if (blogSearchClear) {
    blogSearchClear.addEventListener("click", () => {
      blogSearch.value = "";
      blogSearchTerm = "";
      blogSearchClear.hidden = true;
      renderBlog();
      blogSearch.focus();
    });
  }

  if (projectGrid) {
    // Add project search input if not present (inject into filters)
    const projectFilters = document.querySelector(".project-filters");
    if (projectFilters && !document.getElementById("projectSearch")) {
      const searchInput = document.createElement("input");
      searchInput.type = "search";
      searchInput.id = "projectSearch";
      searchInput.placeholder = "Search projects…";
      searchInput.ariaLabel = "Search projects";
      searchInput.className = "project-search-input";
      projectFilters.appendChild(searchInput);
      const style = document.createElement("style");
      style.textContent = `
        .project-search-input { flex: 1; min-width: 180px; min-height: 38px; padding: 6px 12px; border: 1px solid var(--line); border-radius: 40px; background: var(--card-bg); color: var(--ink); font-size: 11px; margin-left: 10px; }
        html.dark .project-search-input { background: var(--card-bg); border-color: var(--line); color: var(--text); }
      `;
      document.head.appendChild(style);
      searchInput.addEventListener("input", (e) => {
        projectSearch = e.target.value.toLowerCase().trim();
        renderProjects();
      });
    }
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
          projectFilter = filter;
          renderProjects();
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
  // PWA install prompt handling
  // ------------------------------------------------------------------
  let deferredPrompt;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    // Could show a custom "Install App" button here
    announce("App install available — use browser 'Add to Home Screen'");
  });

  // ------------------------------------------------------------------
  // Service worker registration (offline cache)
  // ------------------------------------------------------------------
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/service-worker.js")
        .then((registration) => {
          registration.addEventListener("updatefound", () => {
            const installingWorker = registration.installing;
            installingWorker.addEventListener("statechange", () => {
              if (installingWorker.state === "installed" && navigator.serviceWorker.controller) {
                announce("Content updated — refresh for latest version");
              }
            });
          });
        })
        .catch((error) => {
          // Registration failed — offline cache unavailable
        });
    });
  }
})();
