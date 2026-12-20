(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -------------------------------------------------------------------------- */
  /*  1. Typing Animation (Name -> Cycling Subtitle)                            */
  /* -------------------------------------------------------------------------- */
  const NAME_TEXT = "Pratham Chouhan";
  const SUBTITLES = [
    "Python Developer",
    "Web Developer",
    "Computer Science Student",
  ];

  const typedNameEl = document.getElementById("typed-name");
  const nameCursorEl = document.getElementById("name-cursor");
  const subtitleWrapperEl = document.getElementById("subtitle-wrapper");
  const typedSubtitleEl = document.getElementById("typed-subtitle");
  const subtitleCursorEl = document.getElementById("subtitle-cursor");
  const heroActionsEl = document.getElementById("hero-actions");

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function typeText(el, cursorEl, text, minDelay, maxDelay) {
    cursorEl.classList.add("is-typing");
    for (let i = 0; i < text.length; i++) {
      el.textContent += text[i];
      const char = text[i];
      let delay = minDelay + Math.random() * (maxDelay - minDelay);
      if (char === " ") delay += 35;
      await sleep(delay);
    }
    cursorEl.classList.remove("is-typing");
  }

  async function eraseText(el, cursorEl, speed = 34) {
    cursorEl.classList.add("is-typing");
    while (el.textContent.length > 0) {
      el.textContent = el.textContent.slice(0, -1);
      await sleep(speed + Math.random() * 14);
    }
    cursorEl.classList.remove("is-typing");
  }

  async function startTypingSequence() {
    if (prefersReducedMotion) {
      typedNameEl.textContent = NAME_TEXT;
      nameCursorEl.classList.add("is-hidden");
      typedSubtitleEl.textContent = SUBTITLES[0];
      subtitleWrapperEl.classList.add("is-visible");
      heroActionsEl.classList.add("is-visible");
      return;
    }

    // Start with a blinking terminal-style cursor
    await sleep(720);

    // Type "Pratham Chouhan" letter by letter
    await typeText(typedNameEl, nameCursorEl, NAME_TEXT, 62, 108);

    // Brief beat on the completed name before handing focus to subtitle
    await sleep(480);
    nameCursorEl.classList.add("is-hidden");

    // Reveal subtitle & CTA buttons smoothly
    subtitleWrapperEl.classList.add("is-visible");
    setTimeout(() => {
      heroActionsEl.classList.add("is-visible");
    }, 260);

    await sleep(220);

    // Infinite smooth cycling subtitle
    let index = 0;
    while (true) {
      const current = SUBTITLES[index];
      await typeText(typedSubtitleEl, subtitleCursorEl, current, 48, 82);
      await sleep(1950);
      await eraseText(typedSubtitleEl, subtitleCursorEl, 30);
      await sleep(280);
      index = (index + 1) % SUBTITLES.length;
    }
  }

  /* -------------------------------------------------------------------------- */
  /*  2. Magnetic Hover, Glowing Border Tracking & Click Ripple                 */
  /* -------------------------------------------------------------------------- */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2400);
  }

  function createRipple(button, event) {
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2.2;
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    const x = event.clientX ? event.clientX - rect.left : rect.width / 2;
    const y = event.clientY ? event.clientY - rect.top : rect.height / 2;
    ripple.style.left = `${x - size / 2}px`;
    ripple.style.top = `${y - size / 2}px`;
    button.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
  }

  document.querySelectorAll(".magnetic").forEach((btn) => {
    const strength = 0.24;

    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const relY = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const deltaX = (relX - centerX) * strength;
      const deltaY = (relY - centerY) * strength;

      btn.style.transform = `translate3d(${deltaX.toFixed(2)}px, ${deltaY.toFixed(2)}px, 0)`;
      btn.style.setProperty("--mx", `${relX.toFixed(1)}px`);
      btn.style.setProperty("--my", `${relY.toFixed(1)}px`);
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "translate3d(0, 0, 0)";
    });

    btn.addEventListener("click", (e) => {
      createRipple(btn, e);

      const href = btn.getAttribute("href");
      if (href && href.startsWith("#")) {
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: "start",
          });
        }
      }
    });
  });

  /* Smooth scrolling for all other in-page navigation links */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    if (link.classList.contains("magnetic")) return;
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        closeMobileMenu();
        target.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start",
        });
      }
    });
  });

  /* -------------------------------------------------------------------------- */
  /*  Navigation Bar: Scroll Spy, Sliding Indicator & Mobile Hamburger Menu     */
  /* -------------------------------------------------------------------------- */
  const navbarEl = document.getElementById("navbar");
  const navLinks = Array.from(document.querySelectorAll(".navbar__link"));
  const mobileLinks = Array.from(document.querySelectorAll(".mobile-menu__link"));
  const navIndicator = document.getElementById("nav-indicator");
  const navToggle = document.getElementById("nav-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  const sections = ["home", "about", "skills", "projects", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function moveIndicator(activeLink) {
    if (!navIndicator || !activeLink || window.innerWidth <= 720) return;
    const navRect = activeLink.closest(".navbar__nav").getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    navIndicator.style.width = `${linkRect.width}px`;
    navIndicator.style.transform = `translate3d(${(linkRect.left - navRect.left).toFixed(1)}px, 0, 0)`;
    navIndicator.style.opacity = "1";
  }

  function setActiveSection(id) {
    let matchedLink = null;
    navLinks.forEach((link) => {
      const isMatch = link.dataset.section === id;
      link.classList.toggle("is-active", isMatch);
      if (isMatch) matchedLink = link;
    });
    mobileLinks.forEach((link) => {
      link.classList.toggle("is-active", link.dataset.section === id);
    });
    moveIndicator(matchedLink);
  }

  function closeMobileMenu() {
    if (!navToggle || !mobileMenu) return;
    navToggle.setAttribute("aria-expanded", "false");
    mobileMenu.classList.remove("is-open");
    mobileMenu.setAttribute("aria-hidden", "true");
  }

  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      mobileMenu.classList.toggle("is-open", !expanded);
      mobileMenu.setAttribute("aria-hidden", String(expanded));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMobileMenu();
    });
  }

  function updateScrollSpy() {
    if (navbarEl) {
      navbarEl.classList.toggle("is-scrolled", window.scrollY > 24);
    }
    const scrollPos = window.scrollY + window.innerHeight * 0.35;
    let currentId = sections[0]?.id || "home";
    for (const sec of sections) {
      if (sec.offsetTop <= scrollPos) {
        currentId = sec.id;
      }
    }
    // Ensure Contact activates cleanly at very bottom of page
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
      currentId = "contact";
    }
    setActiveSection(currentId);
  }

  window.addEventListener("scroll", updateScrollSpy, { passive: true });
  window.addEventListener("resize", () => {
    const active = document.querySelector(".navbar__link.is-active");
    moveIndicator(active);
    if (window.innerWidth > 720) closeMobileMenu();
  });
  setTimeout(updateScrollSpy, 80);

  /* Project Card 3D Tilt + Cursor Glow (desktop fine pointer only) */
  const isFinePointer = window.matchMedia("(pointer: fine)").matches;
  document.querySelectorAll(".project-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--cmx", `${x.toFixed(1)}px`);
      card.style.setProperty("--cmy", `${y.toFixed(1)}px`);

      if (isFinePointer && !prefersReducedMotion && card.classList.contains("tilt-card")) {
        const rotateY = ((x / rect.width) - 0.5) * 9;
        const rotateX = (0.5 - (y / rect.height)) * 9;
        card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-5px)`;
      }
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });

  /* Custom Desktop Cursor (automatically skipped on touch devices) */
  const cursorDot = document.getElementById("cursor-dot");
  const cursorRing = document.getElementById("cursor-ring");
  if (isFinePointer && !prefersReducedMotion && cursorDot && cursorRing) {
    let cx = -100;
    let cy = -100;
    let rx = -100;
    let ry = -100;

    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        cx = e.clientX;
        cy = e.clientY;
        cursorDot.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
        cursorDot.classList.add("is-visible");
        cursorRing.classList.add("is-visible");
      },
      { passive: true }
    );

    window.addEventListener("pointerleave", () => {
      cursorDot.classList.remove("is-visible");
      cursorRing.classList.remove("is-visible");
    });

    const interactiveSelector = "a, button, input, textarea, .project-card, .skill-card";
    document.addEventListener("pointerover", (e) => {
      if (e.target.closest(interactiveSelector)) {
        cursorRing.classList.add("is-hovering");
      }
    });
    document.addEventListener("pointerout", (e) => {
      if (e.target.closest(interactiveSelector)) {
        cursorRing.classList.remove("is-hovering");
      }
    });

    function animateCursor() {
      rx += (cx - rx) * 0.16;
      ry += (cy - ry) * 0.16;
      cursorRing.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
      requestAnimationFrame(animateCursor);
    }
    requestAnimationFrame(animateCursor);
  }

  /* Scroll-reveal observer for Projects & Contact sections */
  const revealItems = document.querySelectorAll(".reveal");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-revealed"));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );
    revealItems.forEach((el) => observer.observe(el));
  }

  // /* Contact form handling with honest mailto: fallback (no fake backend send) */
  // const contactForm = document.getElementById("contact-form");
  // const formStatus = document.getElementById("form-status");
  // const CONTACT_EMAIL = "prathamchouhan1978@gmail.com";

  // if (contactForm && formStatus) {
  //   contactForm.addEventListener("submit", (e) => {
  //     e.preventDefault();
  //     const nameVal = document.getElementById("contact-name").value.trim();
  //     const emailVal = document.getElementById("contact-email").value.trim();
  //     const messageVal = document.getElementById("contact-message").value.trim();

  //     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  //     if (!nameVal || !emailVal || !messageVal) {
  //       formStatus.textContent = "Please fill in your full name, email address, and message.";
  //       formStatus.classList.add("is-error");
  //       return;
  //     }

  //     if (!emailRegex.test(emailVal)) {
  //       formStatus.textContent = "Please enter a valid email address.";
  //       formStatus.classList.add("is-error");
  //       return;
  //     }

  //     const subject = encodeURIComponent(`Portfolio Inquiry from ${nameVal}`);
  //     const body = encodeURIComponent(
  //       `Name: ${nameVal}\nEmail: ${emailVal}\n\nMessage:\n${messageVal}`
  //     );
  //     const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

  //     formStatus.classList.remove("is-error");
  //     formStatus.innerHTML =
  //       `Opening your email app to send this draft. If nothing opened, ` +
  //       `<a class="form-draft-link" href="${mailtoUrl}">click here to open the email draft</a>.`;
  //     showToast("Opening email draft...");

  //     window.location.href = mailtoUrl;
  //   });
  // }

  /* Footer current year */
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* -------------------------------------------------------------------------- */
  /*  3. Interactive 3D Abstract Objects & Floating Particles Engine            */
  /* -------------------------------------------------------------------------- */
  const canvas = document.getElementById("scene-canvas");
  const ctx = canvas.getContext("2d", { alpha: true });

  let width = 0;
  let height = 0;
  let dpr = 1;
  let fov = 720;

  // Smooth mouse state (-1..1)
  const pointer = {
    tx: 0,
    ty: 0,
    x: 0,
    y: 0,
    active: false,
  };

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fov = Math.max(540, Math.min(width, height) * 0.92);
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.active = true;
      pointer.tx = (e.clientX / width) * 2 - 1;
      pointer.ty = (e.clientY / height) * 2 - 1;
    },
    { passive: true }
  );

  window.addEventListener(
    "pointerleave",
    () => {
      pointer.active = false;
      pointer.tx = 0;
      pointer.ty = 0;
    },
    { passive: true }
  );

  // Subtle ambient energy pulse on background click
  let pulseStrength = 0;
  window.addEventListener(
    "pointerdown",
    () => {
      pulseStrength = 1;
    },
    { passive: true }
  );

  // 3D math helpers
  function rotatePoint(p, rx, ry, rz) {
    // Rotate X
    const cosX = Math.cos(rx);
    const sinX = Math.sin(rx);
    const y1 = p.y * cosX - p.z * sinX;
    const z1 = p.y * sinX + p.z * cosX;

    // Rotate Y
    const cosY = Math.cos(ry);
    const sinY = Math.sin(ry);
    const x2 = p.x * cosY + z1 * sinY;
    const z2 = -p.x * sinY + z1 * cosY;

    // Rotate Z
    const cosZ = Math.cos(rz);
    const sinZ = Math.sin(rz);
    const x3 = x2 * cosZ - y1 * sinZ;
    const y3 = x2 * sinZ + y1 * cosZ;

    return { x: x3, y: y3, z: z2 };
  }

  function project(x, y, z) {
    const zOffset = fov + z;
    if (zOffset <= 12) return null;
    const scale = fov / zOffset;
    return {
      sx: width * 0.5 + x * scale,
      sy: height * 0.5 + y * scale,
      scale,
      z,
    };
  }

  // Geometry builders
  function buildIcosahedron(radius) {
    const t = (1 + Math.sqrt(5)) / 2;
    const rawVerts = [
      [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
      [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
      [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
    ];
    const vertices = rawVerts.map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      return { x: (x / len) * radius, y: (y / len) * radius, z: (z / len) * radius };
    });

    const faces = [
      [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
      [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
      [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
    ];

    const edgeSet = new Set();
    const edges = [];
    for (const f of faces) {
      for (let i = 0; i < 3; i++) {
        const a = f[i];
        const b = f[(i + 1) % 3];
        const key = a < b ? `${a}-${b}` : `${b}-${a}`;
        if (!edgeSet.has(key)) {
          edgeSet.add(key);
          edges.push([a, b]);
        }
      }
    }
    return { vertices, edges, faces };
  }

  function buildOctahedron(radius) {
    const vertices = [
      { x: 0, y: -radius, z: 0 },
      { x: radius, y: 0, z: 0 },
      { x: 0, y: 0, z: radius },
      { x: -radius, y: 0, z: 0 },
      { x: 0, y: 0, z: -radius },
      { x: 0, y: radius, z: 0 },
    ];
    const edges = [
      [0, 1], [0, 2], [0, 3], [0, 4],
      [5, 1], [5, 2], [5, 3], [5, 4],
      [1, 2], [2, 3], [3, 4], [4, 1],
    ];
    const faces = [
      [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1],
      [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4],
    ];
    return { vertices, edges, faces };
  }

  // Create scene entities
  const coreGeo = buildIcosahedron(215);
  const innerGeo = buildOctahedron(105);

  const floaters = [
    {
      geo: buildOctahedron(36),
      bx: -370,
      by: -155,
      bz: 90,
      rx: 0.4,
      ry: 0.8,
      rz: 0.1,
      srx: 0.0045,
      sry: 0.006,
      phase: 0.2,
      hue: "blue",
    },
    {
      geo: buildOctahedron(44),
      bx: 385,
      by: 140,
      bz: 120,
      rx: 1.1,
      ry: 0.2,
      rz: 0.6,
      srx: -0.004,
      sry: 0.0052,
      phase: 2.1,
      hue: "purple",
    },
    {
      geo: buildIcosahedron(28),
      bx: 330,
      by: -190,
      bz: 180,
      rx: 0.2,
      ry: 0.5,
      rz: 0.0,
      srx: 0.0038,
      sry: -0.0048,
      phase: 4.0,
      hue: "blue",
    },
    {
      geo: buildOctahedron(26),
      bx: -320,
      by: 185,
      bz: 200,
      rx: 0.8,
      ry: 0.1,
      rz: 0.3,
      srx: 0.0055,
      sry: 0.0036,
      phase: 5.1,
      hue: "purple",
    },
  ];

  // Orbital rings
  const rings = [
    { radius: 295, tiltX: 1.18, tiltZ: 0.32, speed: 0.0024, color: "56, 189, 248", segments: 96, dash: false },
    { radius: 345, tiltX: -0.82, tiltZ: -0.45, speed: -0.0018, color: "168, 85, 247", segments: 84, dash: true },
  ];

  // Floating 3D particle starfield
  const PARTICLE_COUNT = window.innerWidth < 640 ? 75 : 130;
  const particles = Array.from({ length: PARTICLE_COUNT }, () => {
    const palette = [
      "56, 189, 248",   // neon blue
      "34, 211, 238",   // cyan
      "168, 85, 247",   // purple
      "196, 181, 253",  // soft violet
      "226, 232, 240",  // starlight white
    ];
    return {
      x: (Math.random() - 0.5) * 1500,
      y: (Math.random() - 0.5) * 950,
      z: (Math.random() - 0.5) * 760 + 140,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.18,
      size: Math.random() * 1.9 + 0.65,
      alpha: Math.random() * 0.55 + 0.18,
      twinkleSpeed: Math.random() * 0.02 + 0.008,
      twinklePhase: Math.random() * Math.PI * 2,
      color: palette[Math.floor(Math.random() * palette.length)],
    };
  });

  function drawPolyhedron(geo, ox, oy, oz, rx, ry, rz, scaleFactor, opts) {
    const transformed = geo.vertices.map((v) => {
      const r = rotatePoint(v, rx, ry, rz);
      return {
        x: r.x * scaleFactor + ox,
        y: r.y * scaleFactor + oy,
        z: r.z * scaleFactor + oz,
      };
    });

    const projected = transformed.map((p) => project(p.x, p.y, p.z));

    // Translucent depth-sorted facets
    if (opts.fillAlpha > 0) {
      const sortedFaces = geo.faces
        .map((f) => {
          const avgZ = (transformed[f[0]].z + transformed[f[1]].z + transformed[f[2]].z) / 3;
          return { f, avgZ };
        })
        .sort((a, b) => b.avgZ - a.avgZ);

      for (const { f, avgZ } of sortedFaces) {
        const p0 = projected[f[0]];
        const p1 = projected[f[1]];
        const p2 = projected[f[2]];
        if (!p0 || !p1 || !p2) continue;

        const depthFactor = Math.max(0.15, Math.min(1, (480 - avgZ) / 680));
        ctx.beginPath();
        ctx.moveTo(p0.sx, p0.sy);
        ctx.lineTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.closePath();

        const isPurple = (f[0] + f[1]) % 2 === 0;
        const rgb = opts.colorMode === "mixed"
          ? (isPurple ? "168, 85, 247" : "56, 189, 248")
          : opts.rgb;

        ctx.fillStyle = `rgba(${rgb}, ${(opts.fillAlpha * depthFactor).toFixed(4)})`;
        ctx.fill();
      }
    }

    // Crisp neon edges
    ctx.lineWidth = opts.lineWidth || 1;
    for (const [a, b] of geo.edges) {
      const p0 = projected[a];
      const p1 = projected[b];
      if (!p0 || !p1) continue;

      const avgZ = (p0.z + p1.z) * 0.5;
      const depthFactor = Math.max(0.16, Math.min(1, (500 - avgZ) / 660));
      const strokeAlpha = opts.edgeAlpha * depthFactor;

      if (opts.colorMode === "mixed") {
        const grad = ctx.createLinearGradient(p0.sx, p0.sy, p1.sx, p1.sy);
        grad.addColorStop(0, `rgba(56, 189, 248, ${strokeAlpha.toFixed(3)})`);
        grad.addColorStop(1, `rgba(168, 85, 247, ${strokeAlpha.toFixed(3)})`);
        ctx.strokeStyle = grad;
      } else {
        ctx.strokeStyle = `rgba(${opts.rgb}, ${strokeAlpha.toFixed(3)})`;
      }

      ctx.beginPath();
      ctx.moveTo(p0.sx, p0.sy);
      ctx.lineTo(p1.sx, p1.sy);
      ctx.stroke();
    }

    // Subtle vertex glow nodes
    if (opts.nodes) {
      for (const p of projected) {
        if (!p) continue;
        const depthFactor = Math.max(0.2, Math.min(1, (520 - p.z) / 660));
        const r = Math.max(1.2, 2.7 * p.scale);
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(186, 230, 253, ${(opts.nodeAlpha * depthFactor).toFixed(3)})`;
        ctx.fill();
      }
    }
  }

  function drawRing(ring, time, scaleFactor, mx, my) {
    const pts = [];
    const rotY = time * ring.speed * 60 + mx * 0.35;
    const rotX = ring.tiltX + my * 0.25;
    const rotZ = ring.tiltZ;

    for (let i = 0; i <= ring.segments; i++) {
      const theta = (i / ring.segments) * Math.PI * 2;
      const raw = {
        x: Math.cos(theta) * ring.radius * scaleFactor,
        y: Math.sin(theta) * ring.radius * scaleFactor,
        z: 0,
      };
      const rotated = rotatePoint(raw, rotX, rotY, rotZ);
      rotated.z += 120;
      pts.push({ p: project(rotated.x, rotated.y, rotated.z), z: rotated.z });
    }

    ctx.lineWidth = 1.1;
    for (let i = 0; i < ring.segments; i++) {
      if (ring.dash && i % 6 >= 4) continue;
      const a = pts[i];
      const b = pts[i + 1];
      if (!a.p || !b.p) continue;

      const depthFactor = Math.max(0.12, Math.min(1, (480 - a.z) / 760));
      const alpha = (0.28 + pulseStrength * 0.18) * depthFactor;
      ctx.strokeStyle = `rgba(${ring.color}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(a.p.sx, a.p.sy);
      ctx.lineTo(b.p.sx, b.p.sy);
      ctx.stroke();
    }

    // Traveling glowing beacon on each ring
    const beaconIdx = Math.floor(((time * 0.14 + (ring.dash ? 0.5 : 0)) % 1) * ring.segments);
    const beacon = pts[beaconIdx];
    if (beacon && beacon.p) {
      const br = 3.2 * beacon.p.scale;
      const glow = ctx.createRadialGradient(beacon.p.sx, beacon.p.sy, 0, beacon.p.sx, beacon.p.sy, br * 5.5);
      glow.addColorStop(0, `rgba(255, 255, 255, 0.92)`);
      glow.addColorStop(0.28, `rgba(${ring.color}, 0.65)`);
      glow.addColorStop(1, `rgba(${ring.color}, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(beacon.p.sx, beacon.p.sy, br * 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  let startTime = performance.now();

  function render(now) {
    const time = (now - startTime) * 0.001;

    // Smooth mouse damping
    pointer.x += (pointer.tx - pointer.x) * 0.048;
    pointer.y += (pointer.ty - pointer.y) * 0.048;
    pulseStrength *= 0.94;

    ctx.clearRect(0, 0, width, height);

    const responsiveScale = Math.max(0.56, Math.min(1.12, Math.min(width, height) / 840));
    const breathScale = 1 + Math.sin(time * 0.7) * 0.018 + pulseStrength * 0.04;

    // 1. Floating 3D particles & subtle edge constellations
    const projectedParticles = [];
    for (let i = 0; i < particles.length; i++) {
      const pt = particles[i];
      if (!prefersReducedMotion) {
        pt.x += pt.vx;
        pt.y += pt.vy;
        if (pt.x > 780) pt.x = -780;
        if (pt.x < -780) pt.x = 780;
        if (pt.y > 500) pt.y = -500;
        if (pt.y < -500) pt.y = 500;
      }

      // Depth-based parallax offset from mouse
      const depthParallax = (620 - pt.z) * 0.085;
      const px = pt.x - pointer.x * depthParallax;
      const py = pt.y - pointer.y * depthParallax * 0.85;
      const proj = project(px, py, pt.z);
      if (!proj) continue;

      projectedParticles.push({ sx: proj.sx, sy: proj.sy, z: pt.z });

      const twinkle = 0.65 + 0.35 * Math.sin(time * 2.2 + pt.twinklePhase);
      const depthAlpha = Math.max(0.15, Math.min(1, (820 - pt.z) / 760));
      const finalAlpha = pt.alpha * twinkle * depthAlpha;
      const radius = Math.max(0.5, pt.size * proj.scale);

      ctx.beginPath();
      ctx.arc(proj.sx, proj.sy, radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${pt.color}, ${finalAlpha.toFixed(3)})`;
      ctx.fill();
    }

    // Subtle connections between nearby outer particles (keep center uncluttered)
    const cx = width * 0.5;
    const cy = height * 0.5;
    ctx.lineWidth = 0.65;
    for (let i = 0; i < projectedParticles.length; i++) {
      const a = projectedParticles[i];
      const distCenterA = Math.hypot(a.sx - cx, a.sy - cy);
      if (distCenterA < Math.min(width, height) * 0.2) continue;

      for (let j = i + 1; j < projectedParticles.length; j++) {
        const b = projectedParticles[j];
        const dx = a.sx - b.sx;
        const dy = a.sy - b.sy;
        const dist = Math.hypot(dx, dy);
        if (dist < 105) {
          const lineAlpha = (1 - dist / 105) * 0.095;
          ctx.strokeStyle = `rgba(125, 211, 252, ${lineAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
        }
      }
    }

    // 2. Orbital Gyroscopic Rings behind text
    drawRing(rings[1], time, responsiveScale * breathScale, pointer.x, pointer.y);
    drawRing(rings[0], time, responsiveScale * breathScale, pointer.x, pointer.y);

    // 3. Central Abstract 3D Icosahedron (subtle behind name)
    const coreRx = time * 0.14 + pointer.y * 0.42;
    const coreRy = time * 0.22 + pointer.x * 0.48;
    const coreRz = Math.sin(time * 0.25) * 0.12;
    drawPolyhedron(
      coreGeo,
      pointer.x * -24,
      pointer.y * -18,
      145,
      coreRx,
      coreRy,
      coreRz,
      responsiveScale * breathScale,
      {
        colorMode: "mixed",
        fillAlpha: 0.028 + pulseStrength * 0.02,
        edgeAlpha: 0.27 + pulseStrength * 0.14,
        lineWidth: 1.05,
        nodes: true,
        nodeAlpha: 0.42,
      }
    );

    // 4. Counter-rotating inner crystal core
    drawPolyhedron(
      innerGeo,
      pointer.x * -32,
      pointer.y * -24,
      145,
      -time * 0.26 + pointer.y * 0.5,
      -time * 0.34 + pointer.x * 0.55,
      time * 0.1,
      responsiveScale * (1 + pulseStrength * 0.06),
      {
        colorMode: "mixed",
        fillAlpha: 0.045,
        edgeAlpha: 0.22,
        lineWidth: 0.9,
        nodes: false,
      }
    );

    // 5. Peripheral Floating 3D Crystals (depth parallax)
    for (const fl of floaters) {
      const floatY = Math.sin(time * 0.95 + fl.phase) * 18;
      const floatX = Math.cos(time * 0.6 + fl.phase) * 8;
      const ox = (fl.bx * responsiveScale) + floatX + pointer.x * (fl.bz * -0.22);
      const oy = (fl.by * responsiveScale) + floatY + pointer.y * (fl.bz * -0.2);

      fl.rx += prefersReducedMotion ? 0 : fl.srx;
      fl.ry += prefersReducedMotion ? 0 : fl.sry;

      drawPolyhedron(
        fl.geo,
        ox,
        oy,
        fl.bz,
        fl.rx + pointer.y * 0.25,
        fl.ry + pointer.x * 0.25,
        fl.rz,
        responsiveScale,
        {
          colorMode: "solid",
          rgb: fl.hue === "blue" ? "56, 189, 248" : "168, 85, 247",
          fillAlpha: 0.055,
          edgeAlpha: 0.34,
          lineWidth: 1,
          nodes: true,
          nodeAlpha: 0.5,
        }
      );
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(render);
    }
  }

  requestAnimationFrame(render);
  startTypingSequence();
})();
