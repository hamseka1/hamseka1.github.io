(() => {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const isMouse = (event) => event.pointerType === "mouse";

  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const prefersReducedMotion = () => reducedMotion.matches;
  const onMediaChange = (query, handler) => {
    if (typeof query.addEventListener === "function") query.addEventListener("change", handler);
    else if (typeof query.addListener === "function") query.addListener(handler);
  };

  /* ---------------------------------------------------------
     7. Dropdown menu — disclosure pattern (click, hover, keyboard)
     --------------------------------------------------------- */

  const dropdown = $("[data-dropdown]");
  const dropdownToggle = dropdown ? $(".nav-dropdown-toggle", dropdown) : null;
  const dropdownMenu = dropdown ? $(".nav-dropdown-menu", dropdown) : null;
  const dropdownLinks = dropdownMenu ? $$("a", dropdownMenu) : [];
  let dropdownCloseTimer = 0;
  let dropdownOpen = false;
  let dropdownSource = "click";

  const openDropdown = ({ focusFirst = false, focusLast = false, source = "click" } = {}) => {
    if (!dropdown || !dropdownToggle || !dropdownMenu) return;
    window.clearTimeout(dropdownCloseTimer);
    dropdownOpen = true;
    dropdownSource = source;
    dropdownMenu.hidden = false;
    dropdown.classList.add("is-open");
    dropdownToggle.setAttribute("aria-expanded", "true");
    if (focusFirst) dropdownLinks[0]?.focus();
    if (focusLast) dropdownLinks[dropdownLinks.length - 1]?.focus();
  };

  const closeDropdown = ({ restoreFocus = false } = {}) => {
    if (!dropdown || !dropdownToggle || !dropdownMenu || !dropdownOpen) return;
    window.clearTimeout(dropdownCloseTimer);
    dropdownOpen = false;
    dropdownSource = "click";
    dropdown.classList.remove("is-open");
    dropdownToggle.setAttribute("aria-expanded", "false");
    dropdownMenu.hidden = true;
    if (restoreFocus) dropdownToggle.focus();
  };

  if (dropdown && dropdownToggle && dropdownMenu) {
    dropdownToggle.addEventListener("click", () => {
      // A hover-opened menu is pinned open by the first click instead of
      // closing right under the pointer. A second click closes it again.
      if (dropdownOpen && dropdownSource === "hover") {
        dropdownSource = "click";
      } else if (dropdownOpen) {
        closeDropdown();
      } else {
        openDropdown({ source: "click" });
      }
    });

    // Hover open only for real mice; touch devices use the click toggle.
    dropdown.addEventListener("pointerenter", (event) => {
      if (!isMouse(event)) return;
      window.clearTimeout(dropdownCloseTimer);
      if (!dropdownOpen) openDropdown({ source: "hover" });
    });
    dropdown.addEventListener("pointerleave", (event) => {
      if (!isMouse(event)) return;
      window.clearTimeout(dropdownCloseTimer);
      if (dropdownSource !== "hover") return;
      dropdownCloseTimer = window.setTimeout(() => closeDropdown(), 160);
    });

    dropdownToggle.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        openDropdown({ focusFirst: true, source: "keyboard" });
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        openDropdown({ focusLast: true, source: "keyboard" });
      }
    });

    dropdownMenu.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDropdown({ restoreFocus: true });
        return;
      }
      const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
      if (!keys.includes(event.key)) return;
      const index = dropdownLinks.indexOf(document.activeElement);
      if (index === -1) return;
      event.preventDefault();
      let nextIndex = index;
      if (event.key === "ArrowDown") nextIndex = (index + 1) % dropdownLinks.length;
      if (event.key === "ArrowUp") nextIndex = (index - 1 + dropdownLinks.length) % dropdownLinks.length;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = dropdownLinks.length - 1;
      dropdownLinks[nextIndex].focus();
    });

    dropdownLinks.forEach((link) => {
      link.addEventListener("click", () => closeDropdown());
    });

    document.addEventListener("pointerdown", (event) => {
      if (!dropdownOpen) return;
      if (event.target instanceof Node && !dropdown.contains(event.target)) closeDropdown();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !dropdownOpen || $("dialog[open]")) return;
      closeDropdown({ restoreFocus: dropdown.contains(document.activeElement) });
    });

    dropdown.addEventListener("focusout", () => {
      window.setTimeout(() => {
        if (dropdownOpen && !dropdown.contains(document.activeElement)) closeDropdown();
      }, 0);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth <= 980) closeDropdown();
    }, { passive: true });

    closeDropdown();
  }

  /* ---------------------------------------------------------
     8. Smooth scrolling — offset-aware in-page anchors
     --------------------------------------------------------- */

  const siteHeader = $("#site-header");

  const scrollToHashTarget = (target) => {
    if (!(target instanceof Element)) return;
    const headerOffset = (siteHeader ? siteHeader.getBoundingClientRect().height : 0) + 20;
    const top = target.id === "home"
      ? 0
      : Math.max(0, window.scrollY + target.getBoundingClientRect().top - headerOffset);
    window.scrollTo({ top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey) return;
    const origin = event.target instanceof Element ? event.target : null;
    const link = origin ? origin.closest('a[href^="#"]') : null;
    if (!link || link.classList.contains("skip-link")) return;

    const hash = link.getAttribute("href");
    if (!hash || hash === "#") return;
    let id = hash.slice(1);
    try {
      id = decodeURIComponent(id);
    } catch (error) {
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;

    event.preventDefault();
    if (window.location.hash !== `#${id}`) {
      try {
        window.history.pushState(null, "", `#${id}`);
      } catch (error) {
        // Some file:// contexts reject history updates; scrolling still works.
      }
    }
    scrollToHashTarget(target);
  });

  /* ---------------------------------------------------------
     3. Spotlight cards — radial light follows the pointer
     --------------------------------------------------------- */

  $$("[data-spotlight]").forEach((card) => {
    let frame = 0;
    let point = null;

    const stopSpotlight = () => {
      point = null;
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
      card.classList.remove("is-spotlight-active");
    };

    card.addEventListener("pointermove", (event) => {
      if (!isMouse(event)) return;
      point = { x: event.clientX, y: event.clientY };
      card.classList.add("is-spotlight-active");
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        if (!point) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${Math.round(point.x - rect.left)}px`);
        card.style.setProperty("--my", `${Math.round(point.y - rect.top)}px`);
      });
    }, { passive: true });

    card.addEventListener("pointerleave", stopSpotlight);
    card.addEventListener("pointercancel", stopSpotlight);
  });

  /* ---------------------------------------------------------
     2. Magnetic buttons — subtle pull toward the pointer
     --------------------------------------------------------- */

  $$("[data-magnetic]").forEach((button) => {
    let frame = 0;
    let target = null;

    const reset = () => {
      target = null;
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
      button.classList.remove("is-magnet-active");
      button.style.removeProperty("--magnet-x");
      button.style.removeProperty("--magnet-y");
    };

    button.addEventListener("pointermove", (event) => {
      if (!isMouse(event) || prefersReducedMotion()) return;
      const rect = button.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      target = {
        x: clamp((event.clientX - (rect.left + rect.width / 2)) * 0.3, -7, 7),
        y: clamp((event.clientY - (rect.top + rect.height / 2)) * 0.45, -5, 5)
      };
      button.classList.add("is-magnet-active");
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        if (!target) return;
        button.style.setProperty("--magnet-x", `${target.x.toFixed(2)}px`);
        button.style.setProperty("--magnet-y", `${target.y.toFixed(2)}px`);
      });
    }, { passive: true });

    button.addEventListener("pointerleave", reset);
    button.addEventListener("pointercancel", reset);
    button.addEventListener("blur", reset);
  });

  /* ---------------------------------------------------------
     4. Tilt cards — 3D tilt toward the pointer (fine pointers)
     --------------------------------------------------------- */

  $$("[data-tilt]").forEach((card) => {
    let frame = 0;
    let target = null;

    const reset = () => {
      target = null;
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
      card.classList.remove("is-tilting");
      card.style.removeProperty("transform");
    };

    card.addEventListener("pointermove", (event) => {
      if (!isMouse(event) || prefersReducedMotion()) return;
      // Never fight the scroll-reveal transition before the card enters.
      if (card.classList.contains("is-reveal-pending")) return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = clamp((event.clientX - rect.left) / rect.width, 0, 1) - 0.5;
      const py = clamp((event.clientY - rect.top) / rect.height, 0, 1) - 0.5;
      const maxTilt = 5;
      target = {
        x: (-py * maxTilt * 2).toFixed(2),
        y: (px * maxTilt * 2).toFixed(2)
      };
      card.classList.add("is-tilting");
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        if (!target) return;
        card.style.transform =
          `perspective(1000px) rotateX(${target.x}deg) rotateY(${target.y}deg) translateY(-4px)`;
      });
    }, { passive: true });

    card.addEventListener("pointerleave", reset);
    card.addEventListener("pointercancel", reset);
  });

  onMediaChange(reducedMotion, () => {
    if (!reducedMotion.matches) return;
    $$("[data-magnetic]").forEach((button) => {
      button.classList.remove("is-magnet-active");
      button.style.removeProperty("--magnet-x");
      button.style.removeProperty("--magnet-y");
    });
    $$("[data-tilt]").forEach((card) => {
      card.classList.remove("is-tilting");
      card.style.removeProperty("transform");
    });
  });

  /* ---------------------------------------------------------
     10. Back to top — reveal after the hero, hide when back at top
     --------------------------------------------------------- */

  const backToTop = $("#back-to-top");
  let backToTopFrame = 0;

  const updateBackToTop = () => {
    backToTopFrame = 0;
    if (!backToTop) return;
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    const threshold = Math.max(560, window.innerHeight * 0.7);
    const visible = y > threshold;
    if (backToTop.classList.contains("is-visible") === visible) return;
    backToTop.classList.toggle("is-visible", visible);
    backToTop.setAttribute("aria-hidden", visible ? "false" : "true");
    if (visible) backToTop.removeAttribute("tabindex");
    else backToTop.setAttribute("tabindex", "-1");
  };

  const queueBackToTopUpdate = () => {
    if (!backToTopFrame) backToTopFrame = window.requestAnimationFrame(updateBackToTop);
  };

  if (backToTop) {
    backToTop.setAttribute("aria-hidden", "true");
    backToTop.setAttribute("tabindex", "-1");
    window.addEventListener("scroll", queueBackToTopUpdate, { passive: true });
    window.addEventListener("resize", queueBackToTopUpdate, { passive: true });
    updateBackToTop();
  }

  /* ---------------------------------------------------------
     9. Custom cursor — dot, lagging ring, contextual "View" label
     --------------------------------------------------------- */

  let customCursor = null;

  const createCustomCursor = () => {
    const root = document.createElement("div");
    root.className = "custom-cursor";
    root.setAttribute("aria-hidden", "true");
    root.innerHTML =
      '<span class="custom-cursor-ring"><span class="custom-cursor-label"></span></span>' +
      '<span class="custom-cursor-dot"></span>';
    document.body.append(root);

    const ring = $(".custom-cursor-ring", root);
    const dot = $(".custom-cursor-dot", root);
    const label = $(".custom-cursor-label", root);

    const interactiveSelector = 'a, button, [role="button"], summary, .gallery-item, .project-link';
    const nativeSelector = 'input:not([type="hidden"]), textarea, select';
    const viewSelector = ".gallery-item";

    let targetX = 0;
    let targetY = 0;
    let ringX = 0;
    let ringY = 0;
    let dotX = 0;
    let dotY = 0;
    let frame = 0;
    let visible = false;
    let hovering = false;
    let viewing = false;
    let nativeField = false;
    let destroyed = false;

    const updateTarget = (target) => {
      const element = target instanceof Element ? target : null;
      const native = Boolean(element?.closest(nativeSelector));
      const view = !native && Boolean(element?.closest(viewSelector));
      const hover = !native && !view && Boolean(element?.closest(interactiveSelector));

      if (native !== nativeField) {
        nativeField = native;
        root.classList.toggle("is-native", native);
      }
      if (view !== viewing) {
        viewing = view;
        root.classList.toggle("is-viewing", view);
        label.textContent = view ? "View" : "";
      }
      if (hover !== hovering) {
        hovering = hover;
        root.classList.toggle("is-hovering", hover);
      }
    };

    const render = () => {
      frame = 0;
      if (destroyed) return;
      dotX += (targetX - dotX) * 0.55;
      dotY += (targetY - dotY) * 0.55;
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;
      ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
      dot.style.transform = `translate3d(${dotX.toFixed(2)}px, ${dotY.toFixed(2)}px, 0)`;
      const settled = Math.abs(targetX - ringX) < 0.15 && Math.abs(targetY - ringY) < 0.15 &&
        Math.abs(targetX - dotX) < 0.15 && Math.abs(targetY - dotY) < 0.15;
      if (!settled) frame = window.requestAnimationFrame(render);
    };

    const kick = () => {
      if (!frame && !destroyed) frame = window.requestAnimationFrame(render);
    };

    const hide = () => {
      visible = false;
      root.classList.remove("is-visible");
    };

    const onPointerMove = (event) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      const first = !visible;
      targetX = event.clientX;
      targetY = event.clientY;
      if (first) {
        ringX = dotX = targetX;
        ringY = dotY = targetY;
        visible = true;
        root.classList.add("is-visible");
      }
      updateTarget(event.target);
      kick();
    };

    const onPointerOver = (event) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      if (!visible) return;
      updateTarget(event.target);
      kick();
    };

    const onPointerDown = (event) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      root.classList.add("is-pressed");
    };

    const onPointerUp = () => root.classList.remove("is-pressed");

    const onVisibilityChange = () => {
      if (document.hidden) hide();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerover", onPointerOver, { passive: true });
    document.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("pointerup", onPointerUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", hide);
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", onVisibilityChange);
    document.documentElement.classList.add("has-custom-cursor");

    return {
      root,
      destroy() {
        destroyed = true;
        window.cancelAnimationFrame(frame);
        window.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("pointerover", onPointerOver);
        document.removeEventListener("pointerdown", onPointerDown);
        document.removeEventListener("pointerup", onPointerUp);
        document.documentElement.removeEventListener("mouseleave", hide);
        window.removeEventListener("blur", hide);
        document.removeEventListener("visibilitychange", onVisibilityChange);
        document.documentElement.classList.remove("has-custom-cursor");
        root.remove();
      }
    };
  };

  const syncCustomCursor = () => {
    const shouldUse = finePointer.matches && !prefersReducedMotion();
    if (shouldUse && !customCursor) {
      customCursor = createCustomCursor();
    } else if (!shouldUse && customCursor) {
      customCursor.destroy();
      customCursor = null;
    }
  };

  syncCustomCursor();
  onMediaChange(finePointer, syncCustomCursor);
  onMediaChange(reducedMotion, syncCustomCursor);
})();
