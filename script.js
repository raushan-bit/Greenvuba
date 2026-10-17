// GreenVuba — shared front-end behaviour
document.addEventListener("DOMContentLoaded", () => {
  /* ---------- Mobile nav toggle ---------- */
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  if (toggle && header) {
    toggle.addEventListener("click", () => {
      header.classList.toggle("open");
      toggle.setAttribute("aria-expanded", header.classList.contains("open"));
    });
    document.querySelectorAll(".main-nav a").forEach((a) => {
      a.addEventListener("click", () => header.classList.remove("open"));
    });
  }

  document.querySelectorAll(".yt-embed iframe").forEach((iframe, i) => {
    console.log(i, iframe.src, iframe.contentWindow);
  });

  /* ---------- Active nav link ---------- */
  const path = location.pathname.replace(/\/index\.html$/, "/");
  document.querySelectorAll(".main-nav a, .footer-col a").forEach((a) => {
    try {
      const url = new URL(a.getAttribute("href"), location.href);
      const linkPath = url.pathname;
      const isHome = linkPath === "/" || linkPath.endsWith("index.html");
      const hereIsHome =
        path === "/" || path.endsWith("index.html") || path === "";
      if (
        (isHome && hereIsHome) ||
        (!isHome &&
          path.endsWith(linkPath.split("/").filter(Boolean).pop() + "/"))
      ) {
        a.classList.add("active");
      }
    } catch (e) {
      /* relative hrefs like mailto: ignored */
    }
  });

  /* ---------- Count-up numbers on scroll into view ---------- */
  const counters = document.querySelectorAll("[data-count-to]");
  if (counters.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const to = parseFloat(el.dataset.countTo);
          const decimals = el.dataset.countTo.includes(".")
            ? el.dataset.countTo.split(".")[1].length
            : 0;
          const prefix = el.dataset.prefix || "";
          const suffix = el.dataset.suffix || "";
          const dur = 1200;
          const start = performance.now();
          function tick(now) {
            const p = Math.min(1, (now - start) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            const val = (to * eased).toFixed(decimals);
            el.textContent =
              prefix +
              Number(val).toLocaleString(undefined, {
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals,
              }) +
              suffix;
            if (p < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
          io.unobserve(el);
        });
      },
      { threshold: 0.4 },
    );
    counters.forEach((c) => io.observe(c));
  }

  /* ---------- Reveal-on-scroll for cards/sections ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length && "IntersectionObserver" in window) {
    const io2 = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io2.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 },
    );
    reveals.forEach((r) => io2.observe(r));
  }

  /* ---------- Video "play" placeholders ---------- */
  document.querySelectorAll(".video-card").forEach((card) => {
    card.addEventListener("click", () => {
      const label = card.dataset.label || "this video";
      card.querySelector(".cap").textContent =
        "Playback unavailable in this preview — " + label;
    });
  });

  /* ---------- Contact form (client-side only demo, with inline validation) ---------- */
const form = document.querySelector("#contact-form");

if (form) {
  const requiredFields = form.querySelectorAll("[required]");

  function clearFieldError(field) {
    field.classList.remove("invalid");

    const err = field.closest(".field")?.querySelector(".field-error");

    if (err) {
      err.classList.remove("show");
    }
  }

  function showFieldError(field) {
    field.classList.add("invalid");

    const err = field.closest(".field")?.querySelector(".field-error");

    if (err) {
      err.classList.add("show");
    }
  }

  // Remove validation error while typing
  requiredFields.forEach((field) => {
    field.addEventListener("input", () => {
      if (field.checkValidity()) {
        clearFieldError(field);
      }
    });
  });

  // Full-page loading overlay, created once, reused on every submit
  let formLoadingOverlay = document.querySelector(".form-loading-overlay");
  if (!formLoadingOverlay) {
    formLoadingOverlay = document.createElement("div");
    formLoadingOverlay.className = "form-loading-overlay";
    formLoadingOverlay.innerHTML = `
      <div class="form-loading-spinner"></div>
      <div class="form-loading-text">Sending your message…</div>
    `;
    document.body.appendChild(formLoadingOverlay);
  }

  // Form submit
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    let firstInvalid = null;

    // ================================
    // VALIDATION
    // ================================

    requiredFields.forEach((field) => {
      if (field.checkValidity()) {
        clearFieldError(field);
      } else {
        showFieldError(field);

        if (!firstInvalid) {
          firstInvalid = field;
        }
      }
    });

    // Stop if validation fails
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    // ================================
    // CREATE PAYLOAD
    // ================================

    const payload = {
      site: "greenvuba",
      name: document.querySelector("#name").value.trim(),
      email: document.querySelector("#email").value.trim(),
      org: document.querySelector("#org").value.trim(),
      role: document.querySelector("#role").value.trim(),
      message: document.querySelector("#message").value.trim(),
    };

    const submitBtn = form.querySelector("#submit-btn") || form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;
    formLoadingOverlay.classList.add("open");

    try {
      console.log("Sending data to Google Sheet...");

      const response = await fetch(CONFIG.GOOGLE_SHEET_URL, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      console.log("Google Sheet response:", response);

      const result = await response.text();

      console.log("Google Sheet result:", result);

      // ================================
      // SUCCESS MESSAGE
      // ================================

      const success = document.querySelector(".form-success");

      if (success) {
        success.classList.add("show");

        success.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }

      // Clear form only after request
      form.reset();

    } catch (error) {
      // ================================
      // ERROR
      // ================================

      console.error("Google Sheet submission failed:", error);
    } finally {
      formLoadingOverlay.classList.remove("open");
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

  /* ---------- Lightbox for gallery images (fullscreen, zoom, share, download) ---------- */
  const galleryImgs = Array.from(
    document.querySelectorAll(".gallery-tile img, .tech-gallery-row2 img, .tech-gallery-row3 img"),
  );
  if (galleryImgs.length) {
    const overlay = document.createElement("div");
    overlay.className = "lightbox-overlay";
    overlay.innerHTML = `
      <div class="lightbox-topbar">
        <span class="lightbox-count"></span>
        <div class="lightbox-actions">
          <button type="button" class="lightbox-icon-btn" data-action="fullscreen" aria-label="Toggle fullscreen">⛶</button>
          <button type="button" class="lightbox-icon-btn" data-action="zoom-out" aria-label="Zoom out">−</button>
          <button type="button" class="lightbox-icon-btn" data-action="zoom-in" aria-label="Zoom in">+</button>
          <button type="button" class="lightbox-icon-btn" data-action="share" aria-label="Share">⤴</button>
          <div class="lightbox-share-menu">
            <button type="button" data-share="facebook"><span class="ic">📘</span>Facebook</button>
            <button type="button" data-share="pinterest"><span class="ic">📌</span>Pinterest</button>
            <button type="button" data-share="instagram"><span class="ic">📷</span>Instagram (copy link)</button>
          </div>
          <button type="button" class="lightbox-icon-btn" data-action="download" aria-label="Download image">⬇</button>
          <button type="button" class="lightbox-icon-btn" data-action="close" aria-label="Close">✕</button>
        </div>
      </div>
      <button type="button" class="lightbox-nav lightbox-prev" aria-label="Previous image">‹</button>
      <div class="lightbox-stage"><img src="" alt=""></div>
      <button type="button" class="lightbox-nav lightbox-next" aria-label="Next image">›</button>
      <p class="lightbox-caption"></p>
    `;
    document.body.appendChild(overlay);

    const stageImg = overlay.querySelector(".lightbox-stage img");
    const countEl = overlay.querySelector(".lightbox-count");
    const captionEl = overlay.querySelector(".lightbox-caption");
    const shareMenu = overlay.querySelector(".lightbox-share-menu");
    let currentIndex = 0;
    let zoomLevel = 1;

    function setZoom(z) {
      zoomLevel = Math.min(3, Math.max(1, z));
      stageImg.style.transform = `scale(${zoomLevel})`;
      stageImg.classList.toggle("zoomed", zoomLevel > 1);
    }

    function render(index) {
      currentIndex = (index + galleryImgs.length) % galleryImgs.length;
      const src =
        galleryImgs[currentIndex].currentSrc || galleryImgs[currentIndex].src;
      stageImg.src = src;
      stageImg.alt = galleryImgs[currentIndex].alt || "";
      captionEl.textContent = galleryImgs[currentIndex].alt || "";
      countEl.textContent = `${currentIndex + 1} / ${galleryImgs.length}`;
      setZoom(1);
    }

    function openLightbox(index) {
      render(index);
      overlay.classList.add("open");
      document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
      overlay.classList.remove("open");
      document.body.style.overflow = "";
      shareMenu.classList.remove("open");
      if (document.fullscreenElement) document.exitFullscreen?.();
    }

    galleryImgs.forEach((img, i) => {
      img.addEventListener("click", () => openLightbox(i));
    });

    overlay
      .querySelector(".lightbox-prev")
      .addEventListener("click", () => render(currentIndex - 1));
    overlay
      .querySelector(".lightbox-next")
      .addEventListener("click", () => render(currentIndex + 1));

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (!overlay.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") render(currentIndex - 1);
      if (e.key === "ArrowRight") render(currentIndex + 1);
    });

    stageImg.addEventListener("click", () => setZoom(zoomLevel > 1 ? 1 : 2));

    overlay
      .querySelector('[data-action="close"]')
      .addEventListener("click", closeLightbox);
    overlay
      .querySelector('[data-action="zoom-in"]')
      .addEventListener("click", () => setZoom(zoomLevel + 0.5));
    overlay
      .querySelector('[data-action="zoom-out"]')
      .addEventListener("click", () => setZoom(zoomLevel - 0.5));

    overlay
      .querySelector('[data-action="fullscreen"]')
      .addEventListener("click", () => {
        if (!document.fullscreenElement) {
          overlay.requestFullscreen?.();
        } else {
          document.exitFullscreen?.();
        }
      });

    overlay
      .querySelector('[data-action="download"]')
      .addEventListener("click", () => {
        const a = document.createElement("a");
        a.href = stageImg.src;
        a.download = stageImg.src.split("/").pop() || "image";
        document.body.appendChild(a);
        a.click();
        a.remove();
      });

    overlay
      .querySelector('[data-action="share"]')
      .addEventListener("click", (e) => {
        e.stopPropagation();
        shareMenu.classList.toggle("open");
      });
    document.addEventListener("click", (e) => {
      if (
        !shareMenu.contains(e.target) &&
        e.target.dataset.action !== "share"
      ) {
        shareMenu.classList.remove("open");
      }
    });

    shareMenu.querySelectorAll("[data-share]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const imageUrl = new URL(stageImg.src, location.href).href;
        const network = btn.dataset.share;
        if (network === "facebook") {
          window.open(
            `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(imageUrl)}`,
            "_blank",
            "noopener,width=600,height=500",
          );
        } else if (network === "pinterest") {
          window.open(
            `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(location.href)}&media=${encodeURIComponent(imageUrl)}&description=${encodeURIComponent(captionEl.textContent)}`,
            "_blank",
            "noopener,width=700,height=550",
          );
        } else if (network === "instagram") {
          navigator.clipboard?.writeText(imageUrl).then(() => {
            btn.querySelector(".ic").textContent = "✅";
            setTimeout(() => {
              btn.querySelector(".ic").textContent = "📷";
            }, 1500);
          });
        }
        shareMenu.classList.remove("open");
      });
    });
  }
});