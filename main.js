/* ===============================
   LankanHarvest Hub - main.js
   - Hero slider (4 slides, 7s, dots)
   - Product Quick Look modal + Inquiry Now auto-fill (query param)
   - Products filter bar
   - Reviews slider (manual)
================================ */

(function () {
  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ================= HERO SLIDER ================= */
  function initHeroSlider() {
    const slider = qs("[data-hero-slider]");
    if (!slider) return;

    const slides = qsa(".hero-slide", slider);
    const dots = qsa("[data-hero-dot]", slider);
    if (slides.length === 0 || dots.length === 0) return;

    let index = 0;
    let timer = null;

    const set = (i) => {
      index = (i + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle("is-active", k === index));
      dots.forEach((d, k) => d.classList.toggle("is-active", k === index));
    };

    const next = () => set(index + 1);

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const i = Number(dot.getAttribute("data-hero-dot"));
        set(i);
        restart();
      });
    });

    function restart() {
      if (timer) clearInterval(timer);
      timer = setInterval(next, 7000);
    }

    set(0);
    restart();
  }

  /* ================= MODAL + PRODUCT QUICK LOOK ================= */
  function initProductModal() {
    const modal = qs("#productModal");
    if (!modal) return;

    const closeBtns = qsa("[data-modal-close]", modal);

    const modalImg = qs("#modalImg", modal);
    const modalTitle = qs("#modalTitle", modal);
    const modalCode = qs("#modalCode", modal);
    const modalName = qs("#modalName", modal);
    const modalRegion = qs("#modalRegion", modal);
    const modalHarvest = qs("#modalHarvest", modal);
    const modalQty = qs("#modalQty", modal);
    const modalNotes = qs("#modalNotes", modal);
    const inquiryBtn = qs("#modalInquiryBtn", modal);

    const open = (data) => {
      modalImg.src = data.img || "";
      modalImg.alt = data.name || "Product image";

      modalTitle.textContent = data.name || "";
      if (modalCode) modalCode.textContent = data.code || "";
      if (modalName) modalName.textContent = data.name || "";
      if (modalRegion) modalRegion.textContent = data.region || "";
      if (modalHarvest) modalHarvest.textContent = data.harvest || "";
      if (modalQty) modalQty.textContent = data.qty || "";
      if (modalNotes) modalNotes.textContent = data.notes || "";

      // Inquiry button → contact with auto-fill
      if (inquiryBtn) {
        const code = encodeURIComponent(data.code || "");
        inquiryBtn.href = `contact.html?item=${code}#inquiry`;
      }

      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    };

    const close = () => {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };

    // Close handlers
    closeBtns.forEach((btn) => btn.addEventListener("click", close));
    modal.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("is-open")) close();
    });

    // Quick Look buttons
    qsa("[data-product]").forEach((card) => {
      const quickBtn = qs(".quick-look", card);
      if (!quickBtn) return;

      quickBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        open({
          code: card.getAttribute("data-code"),
          name: card.getAttribute("data-name"),
          region: card.getAttribute("data-region"),
          harvest: card.getAttribute("data-harvest"),
          qty: card.getAttribute("data-qty"),
          notes: card.getAttribute("data-notes"),
          img: card.getAttribute("data-img") || qs("img", card)?.getAttribute("src"),
        });
      });

      // Also allow clicking the card (optional) to open:
      card.addEventListener("click", () => {
        open({
          code: card.getAttribute("data-code"),
          name: card.getAttribute("data-name"),
          region: card.getAttribute("data-region"),
          harvest: card.getAttribute("data-harvest"),
          qty: card.getAttribute("data-qty"),
          notes: card.getAttribute("data-notes"),
          img: card.getAttribute("data-img") || qs("img", card)?.getAttribute("src"),
        });
      });
    });
  }

  /* ================= PREFILL CONTACT ITEM CODE ================= */
  function initInquiryPrefill() {
    const itemInput = qs("#itemCode");
    if (!itemInput) return;

    const url = new URL(window.location.href);
    const item = url.searchParams.get("item");
    if (item) {
      itemInput.value = item;
      // optional: focus for user
      itemInput.focus({ preventScroll: true });
    }
  }

  /* ================= PRODUCTS FILTER BAR ================= */
  function initFilters() {
    const bar = qs("[data-filter-bar]");
    const grid = qs("[data-products-grid]");
    if (!bar || !grid) return;

    const category = qs("#filterCategory");
    const region = qs("#filterRegion");
    const windowSel = qs("#filterWindow");
    const apply = qs("[data-filter-apply]", bar);
    const reset = qs("[data-filter-reset]", bar);

    const cards = qsa("[data-product]", grid);

    const applyFilters = () => {
      const c = category?.value || "All";
      const r = region?.value || "All";
      const w = windowSel?.value || "All";

      // Window is placeholder logic; kept simple (you can extend later)
      cards.forEach((card) => {
        const okCategory = c === "All" || card.getAttribute("data-category") === c;
        const okRegion = r === "All" || card.getAttribute("data-region") === r;

        // simple matching: if window chosen, we don't hide anything by date (placeholder)
        const okWindow = w === "All" || true;

        card.style.display = okCategory && okRegion && okWindow ? "" : "none";
      });
    };

    const resetFilters = () => {
      if (category) category.value = "All";
      if (region) region.value = "All";
      if (windowSel) windowSel.value = "All";
      cards.forEach((c) => (c.style.display = ""));
    };

    apply?.addEventListener("click", applyFilters);
    reset?.addEventListener("click", resetFilters);
  }

  /* ================= REVIEWS SLIDER (MANUAL) ================= */
  function initReviewsSlider() {
    const wrap = qs("[data-reviews]");
    if (!wrap) return;

    const slides = qsa("[data-reviews-slide]", wrap);
    const dots = qsa("[data-reviews-dot]", wrap);
    const prev = qs("[data-reviews-prev]", wrap);
    const next = qs("[data-reviews-next]", wrap);

    if (slides.length === 0) return;

    let index = 0;

    const set = (i) => {
      index = (i + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle("is-active", k === index));
      dots.forEach((d, k) => d.classList.toggle("is-active", k === index));
    };

    prev?.addEventListener("click", () => set(index - 1));
    next?.addEventListener("click", () => set(index + 1));

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const i = Number(dot.getAttribute("data-reviews-dot"));
        set(i);
      });
    });

    set(0);
  }

  /* ================= SIMPLE FORM FEEDBACK ================= */
  function initForms() {
    qsa("form").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        alert("Thank you! Your message has been sent.");
        form.reset();
      });
    });
  }

  /* ================= INIT ================= */
  document.addEventListener("DOMContentLoaded", () => {
    initHeroSlider();
    initProductModal();
    initInquiryPrefill();
    initFilters();
    initReviewsSlider();
    initForms();
  });
})();

/* ===============================
   Newsletter Slider + Modal
================================ */
function initNewsletter() {
  const wrap = document.querySelector("[data-newsletters]");
  if (!wrap) return;

  const slides = Array.from(wrap.querySelectorAll("[data-news-slide]"));
  const prev = wrap.querySelector("[data-news-prev]");
  const next = wrap.querySelector("[data-news-next]");

  const modal = document.getElementById("newsletterModal");
  const modalTitle = document.getElementById("newsletterTitle");
  const modalFull = document.getElementById("newsletterFull");
  const modalImg = document.getElementById("newsletterImg");
  const closeBtn = modal?.querySelector("[data-news-close]");

  let index = 0;

  const set = (i) => {
    index = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle("is-active", k === index));
  };

  const openNews = (slideEl) => {
    if (!modal) return;

    modalTitle.textContent = slideEl.getAttribute("data-news-title") || "";
    modalFull.textContent = slideEl.getAttribute("data-news-full") || "";
    modalImg.src = slideEl.getAttribute("data-news-img") || "";
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeNews = () => {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  prev?.addEventListener("click", () => set(index - 1));
  next?.addEventListener("click", () => set(index + 1));

  slides.forEach((slide) => {
    slide.addEventListener("click", () => openNews(slide));
    slide.querySelector("[data-news-read]")?.addEventListener("click", (e) => {
      e.stopPropagation();
      openNews(slide);
    });
  });

  closeBtn?.addEventListener("click", closeNews);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeNews();
  });

  set(0);
}

document.addEventListener("DOMContentLoaded", () => {
  initNewsletter();
});
