"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

declare global {
  interface Window {
    __GRIP_HYDRATED__?: boolean;
    __GRIP_SCRIPTS_LOADED__?: Promise<void>;
  }
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve) => {
    const existing = document.querySelector(`script[data-grip-src="${src}"]`) as HTMLScriptElement | null;
    if (existing) {
      if (existing.dataset.loaded === "1") {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => resolve(), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.dataset.gripSrc = src;
    script.onload = () => {
      script.dataset.loaded = "1";
      resolve();
    };
    script.onerror = () => {
      // Never block subsequent scripts if an optional plugin fails to load
      resolve();
    };
    document.body.appendChild(script);
  });
}

function ensureVendorScripts(): Promise<void> {
  if (window.__GRIP_SCRIPTS_LOADED__) {
    return window.__GRIP_SCRIPTS_LOADED__;
  }

  window.__GRIP_SCRIPTS_LOADED__ = (async () => {
    // Stage 1: Core libraries (jQuery & GSAP)
    await Promise.all([
      loadScript("/assets/js/vendor/jquery-3.7.1.min.js"),
      loadScript("/assets/js/gsap.min.js"),
    ]);

    // Stage 2: jQuery & GSAP plugins
    await Promise.all([
      loadScript("/assets/js/waypoints.min.js"),
      loadScript("/assets/js/bootstrap.min.js"),
      loadScript("/assets/js/jquery.meanmenu.js"),
      loadScript("/assets/js/swiper-bundle.min.js"),
      loadScript("/assets/js/imagesloaded.pkgd.min.js"),
      loadScript("/assets/js/isotope.pkgd.min.js"),
      loadScript("/assets/js/ScrollTrigger.min.js"),
      loadScript("/assets/js/SplitText.js"),
      loadScript("/assets/js/smooth-scroll.js"),
      loadScript("/assets/js/venobox.min.js"),
      loadScript("/assets/js/wow.min.js"),
    ]);

    // Stage 3: CounterUp depends on jQuery + Waypoints
    await loadScript("/assets/js/jquery.counterup.min.js");

    // Stage 4: Theme script (runs only after React hydration & all plugins are ready)
    await loadScript("/assets/js/theme.js?v=hydrate2");
  })();

  return window.__GRIP_SCRIPTS_LOADED__;
}

export default function ThemeScripts() {
  const pathname = usePathname();
  const initialMountRef = useRef(true);

  useEffect(() => {
    let cancelled = false;

    // Wait one animation frame + macrotask after React commits hydration
    const rafId = requestAnimationFrame(() => {
      setTimeout(() => {
        if (cancelled) return;
        window.__GRIP_HYDRATED__ = true;
        ensureVendorScripts().then(() => {
          if (cancelled) return;
          if (initialMountRef.current) {
            initialMountRef.current = false;
            window.dispatchEvent(new CustomEvent("grip:hydrated", { detail: { pathname } }));
          } else {
            window.dispatchEvent(new CustomEvent("grip:route-change", { detail: { pathname } }));
          }
        });
      }, 0);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  return null;
}

