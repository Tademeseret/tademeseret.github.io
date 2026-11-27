/**
 * Admin Dashboard Controller
 * Handles authentication, CRUD for Profile, Projects, Certificates,
 * image file encoding, and JSON import/export for Vercel publishing.
 */

(function () {
  const {
    loadPortfolioData,
    savePortfolioData,
    clearLocalPortfolioData,
    getAdminPassword,
    setAdminPassword,
    escapeHtml,
    initHeaderAndFooter
  } = window.PortfolioStore;

  const SESSION_AUTH_KEY = "portfolio_admin_authed";
  let state = null;

  function showToast(message, isError = false) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.toggle("error", isError);
    toast.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.classList.remove("show");
    }, 3200);
  }

  function persistState(message) {
    state = savePortfolioData(state);
    initHeaderAndFooter(state.profile);
    updateCounts();
    if (message) showToast(message);
  }

  function updateCounts() {
    const projCount = document.getElementById("count-projects");
    const certCount = document.getElementById("count-certs");
    if (projCount) projCount.textContent = String(state.projects.length);
    if (certCount) certCount.textContent = String(state.certificates.length);
  }

  function readImageFileAsDataUrl(fileInput, targetInputId) {
    fileInput.addEventListener("change", () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      if (file.size > 1.5 * 1024 * 1024) {
        showToast("Image is larger than 1.5MB. Consider a smaller image or URL.", true);
      }
      const reader = new FileReader();
      reader.onload = () => {
        const target = document.getElementById(targetInputId);
        if (target && typeof reader.result === "string") {
          target.value = reader.result;
          showToast("Image loaded! Click Save/Add to apply.");
        }
      };
      reader.readAsDataURL(file);
    });
  }

  function populateProfileForm() {
    const p = state.profile;
    document.getElementById("pf-brand").value = p.brandName || "";
    document.getElementById("pf-fullname").value = p.fullName || "";
    document.getElementById("pf-role").value = p.role || "";
    document.getElementById("pf-university").value = p.university || "";
    document.getElementById("pf-location").value = p.location || "";
    document.getElementById("pf-skills").value = Array.isArray(p.skills)
      ? p.skills.join(", ")
      : "";
    document.getElementById("pf-tagline").value = p.tagline || "";
    document.getElementById("pf-about").value = p.about || "";
    document.getElementById("pf-email").value = p.email || "";
    document.getElementById("pf-phone").value = p.phone || "";
    document.getElementById("pf-github").value = p.github || "";
    document.getElementById("pf-telegram").value = p.telegram || "";
    document.getElementById("pf-instagram").value = p.instagram || "";
    document.getElementById("pf-photo").value = p.profileImage || "";
    document.getElementById("pf-logo").value = p.logoImage || "";
  }

  function renderProjectsList() {
    const container = document.getElementById("admin-projects-list");
    if (!container) return;

    if (!state.projects.length) {
      container.innerHTML = `<div class="empty-state">No projects yet. Add one using the form.</div>`;
      return;
    }

    container.innerHTML = state.projects
      .map(
        (proj) => `
      <div class="admin-list-item">
        <div>
          <h4>${escapeHtml(proj.title)}</h4>
          <p>${escapeHtml(proj.category || "Project")} ${
          proj.date ? "• " + escapeHtml(proj.date) : ""
        }</p>
        </div>
        <div class="admin-item-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-edit-proj="${escapeHtml(
            proj.id
          )}">
            <i class="fas fa-pen"></i>
          </button>
          <button type="button" class="btn btn-danger btn-sm" data-del-proj="${escapeHtml(
            proj.id
          )}">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>`
      )
      .join("");
  }

  function resetProjectForm() {
    document.getElementById("project-form").reset();
    document.getElementById("proj-id").value = "";
    document.getElementById("proj-featured").checked = true;
    document.getElementById("project-form-title").textContent = "Add New Project";
    document.getElementById("proj-submit-btn").innerHTML =
      '<i class="fas fa-plus"></i> Add Project';
    document.getElementById("proj-cancel-btn").style.display = "none";
  }

  function renderCertificatesList() {
    const container = document.getElementById("admin-certs-list");
    if (!container) return;

    if (!state.certificates.length) {
      container.innerHTML = `<div class="empty-state">No certificates yet. Add one using the form.</div>`;
      return;
    }

    container.innerHTML = state.certificates
      .map(
        (cert) => `
      <div class="admin-list-item">
        <div>
          <h4>${escapeHtml(cert.title)}</h4>
          <p>${escapeHtml(cert.issuer || "")} ${
          cert.date ? "• " + escapeHtml(cert.date) : ""
        }</p>
        </div>
        <div class="admin-item-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-edit-cert="${escapeHtml(
            cert.id
          )}">
            <i class="fas fa-pen"></i>
          </button>
          <button type="button" class="btn btn-danger btn-sm" data-del-cert="${escapeHtml(
            cert.id
          )}">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>`
      )
      .join("");
  }

  function resetCertificateForm() {
    document.getElementById("cert-form").reset();
    document.getElementById("cert-id").value = "";
    document.getElementById("cert-form-title").textContent =
      "Add New Certificate";
    document.getElementById("cert-submit-btn").innerHTML =
      '<i class="fas fa-plus"></i> Add Certificate';
    document.getElementById("cert-cancel-btn").style.display = "none";
  }

  function exportDataJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Exported data.json! Commit it to GitHub to update Vercel.");
  }

  function initTabs() {
    const tabs = document.querySelectorAll(".admin-tab");
    const panels = document.querySelectorAll(".tab-panel");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.dataset.tab;
        tabs.forEach((t) => t.classList.toggle("active", t === tab));
        panels.forEach((p) =>
          p.classList.toggle("active", p.id === `tab-${target}`)
        );
      });
    });
  }

  function showDashboard() {
    document.getElementById("admin-login-section").style.display = "none";
    document.getElementById("admin-dashboard").style.display = "block";
    populateProfileForm();
    renderProjectsList();
    renderCertificatesList();
    updateCounts();
  }

  function bindEvents() {
    initTabs();

    readImageFileAsDataUrl(
      document.getElementById("pf-photo-file"),
      "pf-photo"
    );
    readImageFileAsDataUrl(
      document.getElementById("proj-image-file"),
      "proj-image"
    );
    readImageFileAsDataUrl(
      document.getElementById("cert-image-file"),
      "cert-image"
    );

    // Password visibility toggle
    const passInput = document.getElementById("admin-password-input");
    const togglePassBtn = document.getElementById("toggle-pass-btn");
    const authError = document.getElementById("auth-error");

    if (togglePassBtn && passInput) {
      togglePassBtn.addEventListener("click", () => {
        const isHidden = passInput.type === "password";
        passInput.type = isHidden ? "text" : "password";
        const icon = togglePassBtn.querySelector("i");
        if (icon) {
          icon.className = isHidden ? "fas fa-eye-slash" : "fas fa-eye";
        }
        togglePassBtn.setAttribute(
          "aria-label",
          isHidden ? "Hide password" : "Show password"
        );
      });
    }

    if (passInput && authError) {
      passInput.addEventListener("input", () => {
        authError.classList.remove("show");
      });
    }

    // Login
    document
      .getElementById("admin-login-form")
      .addEventListener("submit", (e) => {
        e.preventDefault();
        const input = passInput.value;
        if (input === getAdminPassword()) {
          if (authError) authError.classList.remove("show");
          sessionStorage.setItem(SESSION_AUTH_KEY, "1");
          showDashboard();
          showToast("Welcome back to Admin Dashboard!");
        } else {
          if (authError) authError.classList.add("show");
          showToast("Incorrect password. Try again.", true);
        }
      });

    // Logout
    document.getElementById("btn-logout").addEventListener("click", () => {
      sessionStorage.removeItem(SESSION_AUTH_KEY);
      document.getElementById("admin-dashboard").style.display = "none";
      document.getElementById("admin-login-section").style.display = "block";
      document.getElementById("admin-password-input").value = "";
      showToast("Admin session locked.");
    });

    // Save Profile
    document.getElementById("profile-form").addEventListener("submit", (e) => {
      e.preventDefault();
      state.profile = {
        ...state.profile,
        brandName: document.getElementById("pf-brand").value.trim(),
        fullName: document.getElementById("pf-fullname").value.trim(),
        role: document.getElementById("pf-role").value.trim(),
        university: document.getElementById("pf-university").value.trim(),
        location: document.getElementById("pf-location").value.trim(),
        skills: document
          .getElementById("pf-skills")
          .value.split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        tagline: document.getElementById("pf-tagline").value.trim(),
        about: document.getElementById("pf-about").value.trim(),
        email: document.getElementById("pf-email").value.trim(),
        phone: document.getElementById("pf-phone").value.trim(),
        github: document.getElementById("pf-github").value.trim(),
        telegram: document.getElementById("pf-telegram").value.trim(),
        instagram: document.getElementById("pf-instagram").value.trim(),
        profileImage:
          document.getElementById("pf-photo").value.trim() || "pic/p.png",
        logoImage:
          document.getElementById("pf-logo").value.trim() || "pic/l.png"
      };
      persistState("Profile saved successfully!");
    });

    // Add / Update Project
    document.getElementById("project-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const existingId = document.getElementById("proj-id").value;
      const projectData = {
        id: existingId || `proj-${Date.now()}`,
        title: document.getElementById("proj-title").value.trim(),
        category:
          document.getElementById("proj-category").value.trim() ||
          "Web Application",
        date: document.getElementById("proj-date").value.trim(),
        description: document.getElementById("proj-desc").value.trim(),
        tech: document
          .getElementById("proj-tech")
          .value.split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        liveUrl: document.getElementById("proj-live").value.trim(),
        githubUrl: document.getElementById("proj-github").value.trim(),
        image: document.getElementById("proj-image").value.trim(),
        featured: document.getElementById("proj-featured").checked
      };

      if (existingId) {
        state.projects = state.projects.map((p) =>
          p.id === existingId ? projectData : p
        );
        persistState("Project updated!");
      } else {
        state.projects.unshift(projectData);
        persistState("New project added!");
      }

      resetProjectForm();
      renderProjectsList();
    });

    document
      .getElementById("proj-cancel-btn")
      .addEventListener("click", resetProjectForm);

    document
      .getElementById("admin-projects-list")
      .addEventListener("click", (e) => {
        const editBtn = e.target.closest("[data-edit-proj]");
        const delBtn = e.target.closest("[data-del-proj]");

        if (editBtn) {
          const proj = state.projects.find(
            (p) => p.id === editBtn.dataset.editProj
          );
          if (!proj) return;
          document.getElementById("proj-id").value = proj.id;
          document.getElementById("proj-title").value = proj.title || "";
          document.getElementById("proj-category").value = proj.category || "";
          document.getElementById("proj-date").value = proj.date || "";
          document.getElementById("proj-desc").value = proj.description || "";
          document.getElementById("proj-tech").value = Array.isArray(proj.tech)
            ? proj.tech.join(", ")
            : "";
          document.getElementById("proj-live").value = proj.liveUrl || "";
          document.getElementById("proj-github").value = proj.githubUrl || "";
          document.getElementById("proj-image").value = proj.image || "";
          document.getElementById("proj-featured").checked =
            proj.featured !== false;
          document.getElementById("project-form-title").textContent =
            "Edit Project";
          document.getElementById("proj-submit-btn").innerHTML =
            '<i class="fas fa-check"></i> Update Project';
          document.getElementById("proj-cancel-btn").style.display =
            "inline-flex";
          window.scrollTo({ top: 0, behavior: "smooth" });
        }

        if (delBtn) {
          const id = delBtn.dataset.delProj;
          state.projects = state.projects.filter((p) => p.id !== id);
          persistState("Project deleted.");
          renderProjectsList();
        }
      });

    // Add / Update Certificate
    document.getElementById("cert-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const existingId = document.getElementById("cert-id").value;
      const certData = {
        id: existingId || `cert-${Date.now()}`,
        title: document.getElementById("cert-title").value.trim(),
        issuer: document.getElementById("cert-issuer").value.trim(),
        date: document.getElementById("cert-date").value.trim(),
        credentialId: document.getElementById("cert-cred-id").value.trim(),
        credentialUrl: document.getElementById("cert-cred-url").value.trim(),
        description: document.getElementById("cert-desc").value.trim(),
        image: document.getElementById("cert-image").value.trim()
      };

      if (existingId) {
        state.certificates = state.certificates.map((c) =>
          c.id === existingId ? certData : c
        );
        persistState("Certificate updated!");
      } else {
        state.certificates.unshift(certData);
        persistState("New certificate added!");
      }

      resetCertificateForm();
      renderCertificatesList();
    });

    document
      .getElementById("cert-cancel-btn")
      .addEventListener("click", resetCertificateForm);

    document
      .getElementById("admin-certs-list")
      .addEventListener("click", (e) => {
        const editBtn = e.target.closest("[data-edit-cert]");
        const delBtn = e.target.closest("[data-del-cert]");

        if (editBtn) {
          const cert = state.certificates.find(
            (c) => c.id === editBtn.dataset.editCert
          );
          if (!cert) return;
          document.getElementById("cert-id").value = cert.id;
          document.getElementById("cert-title").value = cert.title || "";
          document.getElementById("cert-issuer").value = cert.issuer || "";
          document.getElementById("cert-date").value = cert.date || "";
          document.getElementById("cert-cred-id").value =
            cert.credentialId || "";
          document.getElementById("cert-cred-url").value =
            cert.credentialUrl || "";
          document.getElementById("cert-desc").value = cert.description || "";
          document.getElementById("cert-image").value = cert.image || "";
          document.getElementById("cert-form-title").textContent =
            "Edit Certificate";
          document.getElementById("cert-submit-btn").innerHTML =
            '<i class="fas fa-check"></i> Update Certificate';
          document.getElementById("cert-cancel-btn").style.display =
            "inline-flex";
          window.scrollTo({ top: 0, behavior: "smooth" });
        }

        if (delBtn) {
          const id = delBtn.dataset.delCert;
          state.certificates = state.certificates.filter((c) => c.id !== id);
          persistState("Certificate deleted.");
          renderCertificatesList();
        }
      });

    // Password change
    document
      .getElementById("password-form")
      .addEventListener("submit", (e) => {
        e.preventDefault();
        const newPass = document.getElementById("new-admin-pass").value.trim();
        if (newPass.length < 4) {
          showToast("Password must be at least 4 characters.", true);
          return;
        }
        setAdminPassword(newPass);
        document.getElementById("new-admin-pass").value = "";
        showToast("Admin password updated!");
      });

    // Export / Import / Reset
    document
      .getElementById("btn-export-json")
      .addEventListener("click", exportDataJson);
    document
      .getElementById("btn-export-json-2")
      .addEventListener("click", exportDataJson);

    document
      .getElementById("import-json-file")
      .addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result));
            state = savePortfolioData(parsed);
            populateProfileForm();
            renderProjectsList();
            renderCertificatesList();
            updateCounts();
            initHeaderAndFooter(state.profile);
            showToast("Imported data.json successfully!");
          } catch (err) {
            showToast("Invalid JSON file.", true);
          }
        };
        reader.readAsText(file);
      });

    document
      .getElementById("btn-reset-data")
      .addEventListener("click", async () => {
        clearLocalPortfolioData();
        state = await loadPortfolioData();
        populateProfileForm();
        renderProjectsList();
        renderCertificatesList();
        updateCounts();
        initHeaderAndFooter(state.profile);
        showToast("Reset to published portfolio data.");
      });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    state = await loadPortfolioData();
    initHeaderAndFooter(state.profile);
    bindEvents();

    if (sessionStorage.getItem(SESSION_AUTH_KEY) === "1") {
      showDashboard();
    }
  });
})();
