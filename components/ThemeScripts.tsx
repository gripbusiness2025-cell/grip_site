"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    __GRIP_LEAF_HYDRATED_PATH__?: string;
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

    // Stage 4: Theme script (waits for leaf Suspense boundary hydration before mutating DOM)
    await loadScript("/assets/js/theme.js?v=hydrate3");
  })();

  return window.__GRIP_SCRIPTS_LOADED__;
}

export default function ThemeScripts() {
  useEffect(() => {
    ensureVendorScripts();
  }, []);

  return null;
}
