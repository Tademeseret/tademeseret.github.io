/**
 * Portfolio Data Layer
 * Manages loading, saving, exporting, and rendering portfolio data
 * across all public pages and the Admin dashboard.
 */

const STORAGE_KEY = "portfolio_data_v1";
const ADMIN_PASS_KEY = "portfolio_admin_pass_v1";
const THEME_KEY = "portfolio_theme_v2";
const DEFAULT_ADMIN_PASS = "tade2025";

function applyTheme(theme) {
  const resolved = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", resolved);
  const toggleBtn = document.getElementById("theme-toggle");
  if (toggleBtn) {
    const icon = toggleBtn.querySelector("i");
    if (icon) {
      icon.className = resolved === "light" ? "fas fa-moon" : "fas fa-sun";
    }
    toggleBtn.setAttribute(
      "aria-label",
      resolved === "light" ? "Switch to dark mode" : "Switch to light mode"
    );
    toggleBtn.title =
      resolved === "light" ? "Switch to Dark Mode" : "Switch to Light Mode";
  }
}

function initThemeToggle() {
  const saved = localStorage.getItem(THEME_KEY) || "light";
  applyTheme(saved);

  const toggleBtn = document.getElementById("theme-toggle");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const current =
        document.documentElement.getAttribute("data-theme") || "light";
      const next = current === "dark" ? "light" : "dark";
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    });
  }
}

// Apply saved theme immediately to minimize flash
applyTheme(localStorage.getItem(THEME_KEY) || "light");

const DEFAULT_PORTFOLIO_DATA = {
  profile: {
    brandName: "Tade",
    fullName: "Tadesse Meseret",
    role: "Frontend Developer",
    tagline:
      "Information Systems student at the University of Gondar building clean, user-friendly, and functional web applications.",
    about:
      "I’m Tadesse Meseret, an Information Systems student at the University of Gondar with a strong passion for web development. I enjoy creating simple, user-friendly, and functional websites that solve real-world problems.",
    location: "Gondar, Ethiopia",
    university: "University of Gondar",
    profileImage: "pic/p.png",
    logoImage: "pic/l.png",
    skills: [
      "HTML5",
      "CSS3",
      "JavaScript",
      "React",
      "Tailwind CSS",
      "Node.js",
      "MERN Stack",
      "MySQL",
      "MongoDB",
      "PostgreSQL",
      "React Native",
      "Flutter",
      "AI & Machine Learning",
      "Data Analysis",
      "Git & GitHub",
      "Responsive Design"
    ],
    email: "tademeseret821@gmail.com",
    phone: "+251 934 334 523",
    instagram: "https://www.instagram.com/ta_de_8",
    github: "https://github.com/Tademeseret",
    telegram: "https://t.me/Bekalu86"
  },
  projects: [
    {
      id: "proj-biruh-tesfa",
      title: "Biruh Tesfa Academy",
      category: "Full-Stack Web App",
      description:
        "A full-stack web application for Biruh Tesfa Academy, a private school in Injibara town serving students from KG1–KG3 and Grade 1–6. Features public registration, a bilingual (English/Amharic) parent-facing site, a student portal for learning materials, and a director admin dashboard for approvals and content management.",
      tech: [
        "React.js",
        "Tailwind CSS",
        "Node.js",
        "Express.js",
        "MySQL",
        "JWT",
        "react-i18next"
      ],
      liveUrl: "",
      githubUrl: "https://github.com/Tademeseret",
      image: "",
      featured: true,
      date: "2026"
    },
    {
      id: "proj-home-security-ai",
      title: "AI-Powered Offline Rational Home Security Agent",
      category: "AI & Computer Vision",
      description:
        "A fully offline, real-time home surveillance system using YOLOv8 object detection, face recognition, and a BDI rational agent, integrated with FastAPI, MongoDB, and a React monitoring dashboard.",
      tech: [
        "YOLOv8",
        "Face Recognition",
        "BDI Agent",
        "FastAPI",
        "MongoDB",
        "React"
      ],
      liveUrl: "",
      githubUrl: "https://github.com/Tademeseret",
      image: "",
      featured: true,
      date: "2026"
    },
    {
      id: "proj-tm-elite-laptops",
      title: "TM Elite Laptops",
      category: "E-Commerce",
      description:
        "A comprehensive e-commerce platform for selling premium new and used laptops, built as a full-stack web application with advanced features for secure online purchasing.",
      tech: [
        "React",
        "Node.js",
        "Express.js",
        "MongoDB",
        "Tailwind CSS"
      ],
      liveUrl: "",
      githubUrl: "https://github.com/Tademeseret",
      image: "",
      featured: true,
      date: "2026"
    },
    {
      id: "proj-1",
      title: "Vital Registration System",
      category: "Web Application",
      description:
        "A web-based system designed for managing birth, marriage, divorce, and death registrations in Gondar Kebele 18.",
      tech: ["HTML", "CSS", "JavaScript", "Database"],
      liveUrl: "",
      githubUrl: "https://github.com/Tademeseret",
      image: "",
      featured: true,
      date: "2025"
    },
    {
      id: "proj-2",
      title: "Hotel Management System",
      category: "Management System",
      description:
        "The Hotel Management System (HMS) is a database-driven web application designed to simplify and automate hotel operations. It manages essential functions such as guest registration, room booking, payments, staff information, and facility services in an organized and efficient way.",
      tech: ["HTML", "CSS", "JavaScript", "SQL"],
      liveUrl: "",
      githubUrl: "https://github.com/Tademeseret",
      image: "",
      featured: true,
      date: "2025"
    }
  ],
  certificates: [
    {
      id: "cert-ai-fundamentals",
      title: "Artificial Intelligence Fundamentals",
      issuer: "Udacity (Part of Accenture)",
      date: "February 20, 2026",
      credentialId: "47c3ba3e-09aa-11f1-9c31-93050ff9a440",
      credentialUrl:
        "https://www.udacity.com/certificate/e/47c3ba3e-09aa-11f1-9c31-93050ff9a440",
      description:
        "Verified Certificate of Nanodegree Program Completion in Artificial Intelligence Fundamentals.",
      image: "pic/cert-ai-fundamentals.jpg"
    },
    {
      id: "cert-programming-fundamentals",
      title: "Programming Fundamentals",
      issuer: "Udacity (Part of Accenture)",
      date: "February 28, 2026",
      credentialId: "6bbe5226-0f10-11f1-a077-b74df1c8de61",
      credentialUrl:
        "https://www.udacity.com/certificate/e/6bbe5226-0f10-11f1-a077-b74df1c8de61",
      description:
        "Verified Certificate of Nanodegree Program Completion in Programming Fundamentals.",
      image: "pic/cert-programming-fundamentals.jpg"
    },
    {
      id: "cert-1",
      title: "Frontend Web Development",
      issuer: "University of Gondar",
      date: "2025",
      credentialId: "",
      credentialUrl: "",
      description:
        "Completed foundational and responsive web development training covering HTML5, CSS3, and modern JavaScript.",
      image: ""
    }
  ]
};

function cloneData(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function normalizeData(raw) {
  const base = cloneData(DEFAULT_PORTFOLIO_DATA);
  if (!raw || typeof raw !== "object") return base;
  return {
    profile: { ...base.profile, ...(raw.profile || {}) },
    projects: Array.isArray(raw.projects) ? raw.projects : base.projects,
    certificates: Array.isArray(raw.certificates)
      ? raw.certificates
      : base.certificates
  };
}

async function loadPortfolioData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return normalizeData(JSON.parse(saved));
    }
  } catch (err) {
    console.warn("Could not read localStorage portfolio data:", err);
  }

  if (window.location.protocol !== "file:") {
    try {
      const response = await fetch("data.json", { cache: "no-store" });
      if (response.ok) {
        const json = await response.json();
        return normalizeData(json);
      }
    } catch (err) {
      console.warn("Could not fetch data.json, using default data:", err);
    }
  }

  return cloneData(DEFAULT_PORTFOLIO_DATA);
}

function savePortfolioData(data) {
  const normalized = normalizeData(data);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  return normalized;
}

function clearLocalPortfolioData() {
  localStorage.removeItem(STORAGE_KEY);
}

function getAdminPassword() {
  return localStorage.getItem(ADMIN_PASS_KEY) || DEFAULT_ADMIN_PASS;
}

function setAdminPassword(newPass) {
  localStorage.setItem(ADMIN_PASS_KEY, newPass);
}

function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeUrl(url) {
  if (!url) return "";
  const trimmed = String(url).trim();
  if (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("tel:") ||
    trimmed.startsWith("data:image/") ||
    trimmed.startsWith("pic/")
  ) {
    return trimmed;
  }
  return "";
}

function initHeaderAndFooter(profile) {
  initThemeToggle();
  const menuToggle = document.getElementById("menu-toggle");
  const navList = document.getElementById("nav-list");
  if (menuToggle && navList) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navList.classList.toggle("active");
      menuToggle.classList.toggle("open", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navList.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navList.classList.remove("active");
        menuToggle.classList.remove("open");
      });
    });
  }

  const brandNameEl = document.getElementById("brand-name");
  if (brandNameEl && profile.brandName) {
    brandNameEl.textContent = profile.brandName;
  }

  const brandLogoEl = document.getElementById("brand-logo");
  if (brandLogoEl && profile.logoImage) {
    brandLogoEl.src = sanitizeUrl(profile.logoImage) || "pic/l.png";
  }

  const footerTextEl = document.getElementById("footer-text");
  if (footerTextEl) {
    const year = new Date().getFullYear();
    footerTextEl.innerHTML = `&copy; ${year} ${escapeHtml(
      profile.fullName || "Tadesse Meseret"
    )}. All rights reserved.`;
  }
}

window.PortfolioStore = {
  loadPortfolioData,
  savePortfolioData,
  clearLocalPortfolioData,
  getAdminPassword,
  setAdminPassword,
  escapeHtml,
  sanitizeUrl,
  initHeaderAndFooter,
  DEFAULT_PORTFOLIO_DATA
};
