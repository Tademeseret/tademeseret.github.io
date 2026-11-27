/**
 * Public Pages Renderer
 * Populates Home, About, Projects, and Certificates pages from PortfolioStore.
 */

(function () {
  const { loadPortfolioData, escapeHtml, sanitizeUrl, initHeaderAndFooter } =
    window.PortfolioStore;

  function renderSocialLinks(profile, container) {
    if (!container) return;
    const links = [
      {
        url: profile.github,
        icon: "fab fa-github",
        label: "GitHub"
      },
      {
        url: profile.instagram,
        icon: "fab fa-instagram",
        label: "Instagram"
      },
      {
        url: profile.telegram,
        icon: "fab fa-telegram",
        label: "Telegram"
      }
    ];

    container.innerHTML = links
      .filter((item) => sanitizeUrl(item.url))
      .map(
        (item) => `
        <a href="${escapeHtml(sanitizeUrl(item.url))}" class="icon" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(item.label)}">
          <i class="${item.icon}"></i>
        </a>`
      )
      .join("");
  }

  let allProjectsCache = [];

  function ensureProjectModal() {
    let modal = document.getElementById("project-modal");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = "project-modal";
    modal.className = "modal-overlay";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.innerHTML = `
      <div class="modal-card">
        <button type="button" class="modal-close" id="project-modal-close" aria-label="Close modal">
          <i class="fas fa-xmark"></i>
        </button>
        <div id="project-modal-content"></div>
      </div>
    `;
    document.body.appendChild(modal);

    const close = () => modal.classList.remove("open");
    modal
      .querySelector("#project-modal-close")
      .addEventListener("click", close);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("open")) close();
    });

    return modal;
  }

  function openProjectModal(projectId) {
    const project = allProjectsCache.find((p) => p.id === projectId);
    if (!project) return;

    const modal = ensureProjectModal();
    const content = modal.querySelector("#project-modal-content");

    const thumb = sanitizeUrl(project.image)
      ? `<img src="${escapeHtml(sanitizeUrl(project.image))}" alt="${escapeHtml(project.title)}" class="modal-thumb" />`
      : "";

    const techList = Array.isArray(project.tech)
      ? project.tech
      : String(project.tech || "")
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);

    const techHtml = techList.length
      ? `<div class="tech-tags">${techList
          .map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`)
          .join("")}</div>`
      : "";

    const liveUrl = sanitizeUrl(project.liveUrl);
    const githubUrl = sanitizeUrl(project.githubUrl);

    const linksHtml =
      liveUrl || githubUrl
        ? `<div class="item-links">
            ${
              liveUrl
                ? `<a href="${escapeHtml(liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm"><i class="fas fa-arrow-up-right-from-square"></i> Live Demo</a>`
                : ""
            }
            ${
              githubUrl
                ? `<a href="${escapeHtml(githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm"><i class="fab fa-github"></i> Source</a>`
                : ""
            }
          </div>`
        : "";

    content.innerHTML = `
      ${thumb}
      <div class="modal-body">
        <div class="item-meta-top">
          <span class="category-badge">${escapeHtml(project.category || "Project")}</span>
          ${project.date ? `<span class="date-text">${escapeHtml(project.date)}</span>` : ""}
        </div>
        <h3 class="item-title">${escapeHtml(project.title)}</h3>
        <p class="item-desc">${escapeHtml(project.description || "No description provided.")}</p>
        ${techHtml}
        ${linksHtml}
      </div>
    `;

    modal.classList.add("open");
  }

  function bindProjectModalClicks(container) {
    if (!container || container.dataset.modalBound) return;
    container.dataset.modalBound = "1";
    container.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-read-more]");
      if (!btn) return;
      openProjectModal(btn.dataset.readMore);
    });
  }

  function renderProjectCard(project) {
    const thumb = sanitizeUrl(project.image)
      ? `<img src="${escapeHtml(sanitizeUrl(project.image))}" alt="${escapeHtml(project.title)}" class="item-thumb" loading="lazy" />`
      : `<div class="item-thumb-placeholder"><i class="fas fa-laptop-code"></i></div>`;

    return `
      <article class="card item-card project-card-compact fade-in">
        ${thumb}
        <div class="item-body">
          <div class="item-meta-top">
            <span class="category-badge">${escapeHtml(project.category || "Project")}</span>
            ${project.date ? `<span class="date-text">${escapeHtml(project.date)}</span>` : ""}
          </div>
          <h3 class="item-title">${escapeHtml(project.title)}</h3>
          <div class="item-links">
            <button type="button" class="btn btn-primary btn-sm" data-read-more="${escapeHtml(project.id)}">
              Read More <i class="fas fa-arrow-right"></i>
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function renderCertificateCard(cert) {
    const thumb = sanitizeUrl(cert.image)
      ? `<img src="${escapeHtml(sanitizeUrl(cert.image))}" alt="${escapeHtml(cert.title)}" class="item-thumb" loading="lazy" />`
      : `<div class="item-thumb-placeholder"><i class="fas fa-award"></i></div>`;

    const credUrl = sanitizeUrl(cert.credentialUrl);

    return `
      <article class="card item-card fade-in">
        ${thumb}
        <div class="item-body">
          <div class="item-meta-top">
            <span class="category-badge">Certificate</span>
            ${cert.date ? `<span class="date-text">${escapeHtml(cert.date)}</span>` : ""}
          </div>
          <h3 class="item-title">${escapeHtml(cert.title)}</h3>
          <p class="item-issuer"><i class="fas fa-building-columns"></i> ${escapeHtml(cert.issuer || "Verified Issuer")}</p>
          <p class="item-desc">${escapeHtml(cert.description || "")}</p>
          ${
            cert.credentialId
              ? `<div class="tech-tags"><span class="tech-tag">ID: ${escapeHtml(cert.credentialId)}</span></div>`
              : ""
          }
          ${
            credUrl
              ? `<div class="item-links"><a href="${escapeHtml(credUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm"><i class="fas fa-certificate"></i> Verify Credential</a></div>`
              : ""
          }
        </div>
      </article>
    `;
  }

  function renderHomePage(data) {
    const { profile, projects, certificates } = data;
    document.title = `${profile.fullName || "Portfolio"} — ${profile.role || "Developer"}`;

    const nameEl = document.getElementById("hero-name");
    if (nameEl) nameEl.textContent = profile.fullName || "Tadesse Meseret";

    const roleEl = document.getElementById("hero-role");
    if (roleEl) roleEl.textContent = profile.role || "Frontend Developer";

    const taglineEl = document.getElementById("hero-tagline");
    if (taglineEl) taglineEl.textContent = profile.tagline || "";

    const photoEl = document.getElementById("hero-photo");
    if (photoEl) {
      photoEl.src = sanitizeUrl(profile.profileImage) || "pic/p.png";
      photoEl.alt = `${profile.fullName || "Profile"} photo`;
    }

    renderSocialLinks(profile, document.getElementById("home-social-links"));

    const statProjects = document.getElementById("stat-projects");
    if (statProjects) statProjects.textContent = String(projects.length);

    const statCerts = document.getElementById("stat-certs");
    if (statCerts) statCerts.textContent = String(certificates.length);

    const statSkills = document.getElementById("stat-skills");
    if (statSkills) {
      statSkills.textContent = String(
        Array.isArray(profile.skills) ? profile.skills.length : 0
      );
    }

    const featuredGrid = document.getElementById("home-featured-projects");
    if (featuredGrid) {
      const featured = projects.filter((p) => p.featured).slice(0, 3);
      const list = featured.length ? featured : projects.slice(0, 3);
      featuredGrid.innerHTML = list.length
        ? list.map(renderProjectCard).join("")
        : `<div class="empty-state">No projects added yet. Add your first project from the Admin page.</div>`;
    }
  }

  function renderAboutPage(data) {
    const { profile } = data;
    document.title = `About — ${profile.fullName || "Portfolio"}`;

    const bioEl = document.getElementById("about-bio");
    if (bioEl) bioEl.textContent = profile.about || "";

    const uniEl = document.getElementById("about-university");
    if (uniEl) uniEl.textContent = profile.university || "University of Gondar";

    const locEl = document.getElementById("about-location");
    if (locEl) locEl.textContent = profile.location || "Gondar, Ethiopia";

    const skillsEl = document.getElementById("about-skills");
    if (skillsEl) {
      const skills = Array.isArray(profile.skills) ? profile.skills : [];
      const categories = [
        {
          label: "Web Development",
          match: [
            "html5",
            "css3",
            "javascript",
            "react",
            "tailwind css",
            "tailwindcss",
            "node.js",
            "nodejs",
            "mern stack",
            "responsive design",
            "ui/ux"
          ]
        },
        {
          label: "Databases",
          match: ["mysql", "mongodb", "postgresql", "sql"]
        },
        {
          label: "Mobile App Development",
          match: ["react native", "flutter"]
        },
        {
          label: "AI & Data",
          match: ["ai & machine learning", "machine learning", "ai", "data analysis"]
        }
      ];

      const buckets = categories.map((cat) => ({ label: cat.label, items: [] }));
      const otherItems = [];

      skills.forEach((skill) => {
        const lower = skill.trim().toLowerCase();
        const idx = categories.findIndex((cat) => cat.match.includes(lower));
        if (idx !== -1) {
          buckets[idx].items.push(skill);
        } else {
          otherItems.push(skill);
        }
      });

      if (otherItems.length) {
        buckets.push({ label: "Tools & Other", items: otherItems });
      }

      const nonEmpty = buckets.filter((b) => b.items.length > 0);
      skillsEl.className = "skill-groups";
      skillsEl.innerHTML = nonEmpty
        .map(
          (group) => `
          <div class="skill-group">
            <h4 class="skill-group-label">${escapeHtml(group.label)}</h4>
            <div class="skills-list">
              ${group.items
                .map((s) => `<span class="skill-tag">${escapeHtml(s)}</span>`)
                .join("")}
            </div>
          </div>`
        )
        .join("");
    }

    const phoneEl = document.getElementById("contact-phone");
    if (phoneEl && profile.phone) {
      phoneEl.textContent = profile.phone;
      phoneEl.href = `tel:${profile.phone.replace(/\s+/g, "")}`;
    }

    const emailEl = document.getElementById("contact-email");
    if (emailEl && profile.email) {
      emailEl.textContent = profile.email;
      emailEl.href = `mailto:${profile.email}`;
    }

    renderSocialLinks(profile, document.getElementById("about-social-links"));
  }

  function renderProjectsPage(data) {
    const { projects, profile } = data;
    document.title = `Projects — ${profile.fullName || "Portfolio"}`;

    const grid = document.getElementById("projects-grid");
    const filterBar = document.getElementById("projects-filter");
    if (!grid) return;

    const categories = [
      "All",
      ...new Set(projects.map((p) => p.category).filter(Boolean))
    ];

    let activeCategory = "All";

    function draw() {
      const filtered =
        activeCategory === "All"
          ? projects
          : projects.filter((p) => p.category === activeCategory);

      grid.innerHTML = filtered.length
        ? filtered.map(renderProjectCard).join("")
        : `<div class="empty-state">No projects found in this category.</div>`;
    }

    if (filterBar) {
      filterBar.innerHTML = categories
        .map(
          (cat) =>
            `<button type="button" class="filter-btn ${
              cat === activeCategory ? "active" : ""
            }" data-category="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
        )
        .join("");

      filterBar.addEventListener("click", (e) => {
        const btn = e.target.closest(".filter-btn");
        if (!btn) return;
        activeCategory = btn.dataset.category || "All";
        filterBar
          .querySelectorAll(".filter-btn")
          .forEach((b) => b.classList.toggle("active", b === btn));
        draw();
      });
    }

    draw();
  }

  function renderCertificatesPage(data) {
    const { certificates, profile } = data;
    document.title = `Certificates — ${profile.fullName || "Portfolio"}`;

    const grid = document.getElementById("certificates-grid");
    if (!grid) return;

    grid.innerHTML = certificates.length
      ? certificates.map(renderCertificateCard).join("")
      : `<div class="empty-state">No certificates added yet. Visit the Admin page to add your certificates.</div>`;
  }

  document.addEventListener("DOMContentLoaded", async () => {
    const data = await loadPortfolioData();
    allProjectsCache = data.projects || [];
    initHeaderAndFooter(data.profile);

    const page = document.body.dataset.page;
    if (page === "home") {
      renderHomePage(data);
      bindProjectModalClicks(document.getElementById("home-featured-projects"));
    }
    if (page === "about") renderAboutPage(data);
    if (page === "projects") {
      renderProjectsPage(data);
      bindProjectModalClicks(document.getElementById("projects-grid"));
    }
    if (page === "certificates") renderCertificatesPage(data);
  });
})();
