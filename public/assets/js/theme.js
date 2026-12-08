(function ($) {
  "use strict";
  if (!$) return;

  // Execute DOM-mutating animations strictly after Next.js / React finishes
  // hydrating the component tree (signaled by ThemeScripts.tsx).
  function afterHydration(fn) {
    var schedule = function () {
      requestAnimationFrame(function () {
        setTimeout(fn, 0);
      });
    };
    if (window.__GRIP_HYDRATED__) {
      schedule();
    } else {
      window.addEventListener("grip:hydrated", schedule, { once: true });
    }
  }

  function revealAnimation(selector, axis, percent, scale) {
    if (typeof gsap === "undefined") return;
    if (typeof ScrollTrigger !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);
    }

    gsap.utils.toArray(selector).forEach(function (revealItem) {
      if (!revealItem || revealItem.dataset.gripRevealInit === "1") return;
      var image = revealItem.querySelector("img");
      if (!image) return;
      revealItem.dataset.gripRevealInit = "1";

      var tl = gsap.timeline({
        scrollTrigger:
          typeof ScrollTrigger !== "undefined"
            ? {
                trigger: revealItem,
                start: "top bottom",
                toggleActions: "play none none none",
              }
            : undefined,
      });

      tl.set(revealItem, { autoAlpha: 1 })
        .from(revealItem, {
          duration: 0.6,
          [axis + "Percent"]: -(percent * 0.4),
          ease: "power2.out",
        })
        .from(image, {
          duration: 0.6,
          [axis + "Percent"]: percent * 0.4,
          scale: scale,
          delay: -0.6,
          ease: "power2.out",
        });
    });
  }

  function initTextAnimations() {
    if (typeof gsap === "undefined" || typeof SplitText === "undefined") return;
    if (typeof ScrollTrigger !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);
    }

    var animatedTextElements = document.querySelectorAll(".text-anime-style-3");
    animatedTextElements.forEach(function (element) {
      if (element.dataset.gripSplitInit === "1") return;
      element.dataset.gripSplitInit = "1";

      element.split = new SplitText(element, {
        type: "lines,words,chars",
        linesClass: "split-line",
      });
      gsap.set(element, { perspective: 400 });

      gsap.set(element.split.chars, {
        opacity: 0,
        x: "5",
      });

      element.animation = gsap.to(element.split.chars, {
        scrollTrigger:
          typeof ScrollTrigger !== "undefined"
            ? { trigger: element, start: "top 90%" }
            : undefined,
        x: "0",
        y: "0",
        rotateX: "0",
        opacity: 1,
        duration: 0.4,
        ease: typeof Back !== "undefined" ? Back.easeOut : "back.out(1.7)",
        stagger: 0.008,
      });
    });
  }

  function initWow() {
    if (!$(".wow").length || typeof WOW === "undefined") return;
    var uninit = document.querySelectorAll(".wow:not([data-grip-wow])");
    if (!uninit.length) return;
    uninit.forEach(function (el) {
      el.dataset.gripWow = "1";
    });
    var wow = new WOW({
      boxClass: "wow",
      animateClass: "animated",
      offset: 0,
      mobile: false,
      live: false,
    });
    wow.init();
  }

  function initCounters() {
    if (!$.fn || !$.fn.counterUp) return;
    var $counters = $(".counter:not([data-grip-counter])");
    if ($counters.length) {
      $counters.attr("data-grip-counter", "1").counterUp({});
    }
  }

  function initProgressBars() {
    var $bars = $(".progress-area:not([data-grip-progress])");
    if (!$bars.length || typeof IntersectionObserver === "undefined") return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var width = Number($(entry.target).find(".progress-bar").attr("aria-valuenow")) || 0;
          if (width <= 0) return;
          var count = 0;
          var time = 1000 / width;
          var progressValue = $(entry.target).find(".progress-value");
          var timerId = setInterval(function () {
            if (count >= width) {
              clearInterval(timerId);
            } else {
              count += 1;
              $(progressValue).text(count + "%");
            }
          }, time);
          $(entry.target)
            .find(".progress-bar")
            .css({ width: width + "%", transition: "width 1s linear" });
        } else {
          $(entry.target)
            .find(".progress-bar")
            .css({ width: "0%", transition: "width 1s linear" });
        }
      });
    });

    $bars.each(function () {
      this.dataset.gripProgress = "1";
      observer.observe(this);
    });
  }

  function initAccordion() {
    $(".my-accordion:not([data-grip-acc])").each(function () {
      this.dataset.gripAcc = "1";
      $(this).find("> li:eq(0) li").addClass("active").next().slideDown();
    });
  }

  function initVenoBox() {
    if (typeof VenoBox === "undefined") return;
    if (document.querySelector(".my-video-links:not([data-grip-veno])")) {
      document.querySelectorAll(".my-video-links").forEach(function (el) {
        el.dataset.gripVeno = "1";
      });
      new VenoBox({ selector: ".my-video-links" });
    }
    if (document.querySelector(".my-image-links:not([data-grip-veno])")) {
      document.querySelectorAll(".my-image-links").forEach(function (el) {
        el.dataset.gripVeno = "1";
      });
      new VenoBox({
        selector: ".my-image-links",
        numeration: true,
        infinigall: true,
        share: true,
        spinner: "rotating-plane",
      });
    }
  }

  function initSwiperIfPresent(selector, options) {
    if (typeof Swiper === "undefined") return;
    document.querySelectorAll(selector).forEach(function (el) {
      if (el.swiper || el.dataset.gripSwiper === "1") return;
      el.dataset.gripSwiper = "1";
      new Swiper(el, options);
    });
  }

  function initSwipers() {
    if (typeof Swiper === "undefined") return;

    initSwiperIfPresent(".card-services", {
      slidesPerView: 4,
      spaceBetween: 30,
      loop: true,
      navigation: { prevEl: ".si-button-prev", nextEl: ".si-button-next" },
      breakpoints: {
        1920: { slidesPerView: 4 },
        1400: { slidesPerView: 4 },
        992: { slidesPerView: 3 },
        768: { slidesPerView: 2 },
        0: { slidesPerView: 1 },
      },
    });

    initSwiperIfPresent(".card-team", {
      slidesPerView: 4,
      spaceBetween: 30,
      scrollbar: { el: ".si-swiper-scrollbar" },
      navigation: { prevEl: ".si-button-prev", nextEl: ".si-button-next" },
      breakpoints: {
        1920: { slidesPerView: 3 },
        1400: { slidesPerView: 3 },
        992: { slidesPerView: 2 },
        768: { slidesPerView: 2 },
        0: { slidesPerView: 1 },
      },
    });

    initSwiperIfPresent(".card-team2", {
      slidesPerView: 4,
      spaceBetween: 30,
      scrollbar: { el: ".si-swiper-scrollbar" },
      breakpoints: {
        1920: { slidesPerView: 3 },
        1400: { slidesPerView: 3 },
        992: { slidesPerView: 2 },
        768: { slidesPerView: 2 },
        0: { slidesPerView: 1 },
      },
    });

    initSwiperIfPresent(".card-brand", {
      slidesPerView: 4,
      spaceBetween: 30,
      loop: true,
      speed: 4000,
      autoplay: { delay: 0, disableOnInteraction: false },
      allowTouchMove: false,
      breakpoints: {
        1920: { slidesPerView: 5 },
        1400: { slidesPerView: 4 },
        992: { slidesPerView: 4 },
        768: { slidesPerView: 3 },
        0: { slidesPerView: 1 },
      },
    });

    initSwiperIfPresent(".card-testimonial", {
      slidesPerView: 4,
      spaceBetween: 30,
      loop: true,
      navigation: { prevEl: ".si-button-prev", nextEl: ".si-button-next" },
      breakpoints: {
        1920: { slidesPerView: 2 },
        1400: { slidesPerView: 2 },
        992: { slidesPerView: 2 },
        768: { slidesPerView: 2 },
        0: { slidesPerView: 1 },
      },
    });

    initSwiperIfPresent(".card-testimonial-two", {
      slidesPerView: 4,
      spaceBetween: 30,
      loop: true,
      navigation: { prevEl: ".si-button-prev", nextEl: ".si-button-next" },
      breakpoints: {
        1920: { slidesPerView: 1 },
        1400: { slidesPerView: 1 },
        992: { slidesPerView: 1 },
        768: { slidesPerView: 1 },
        0: { slidesPerView: 1 },
      },
    });

    initSwiperIfPresent(".card-brand-one", {
      slidesPerView: 4,
      spaceBetween: 30,
      loop: true,
      navigation: { prevEl: ".si-button-prev", nextEl: ".si-button-next" },
      breakpoints: {
        1920: { slidesPerView: 5 },
        1400: { slidesPerView: 5 },
        992: { slidesPerView: 5 },
        768: { slidesPerView: 4 },
        0: { slidesPerView: 2 },
      },
    });

    initSwiperIfPresent(".card-testimonial-one", {
      slidesPerView: 4,
      spaceBetween: 30,
      loop: true,
      navigation: { prevEl: ".si-button-prev", nextEl: ".si-button-next" },
      breakpoints: {
        1920: { slidesPerView: 1 },
        1400: { slidesPerView: 1 },
        992: { slidesPerView: 1 },
        768: { slidesPerView: 1 },
        0: { slidesPerView: 1 },
      },
    });

    initSwiperIfPresent(".card-blog", {
      slidesPerView: 4,
      spaceBetween: 30,
      loop: true,
      navigation: { prevEl: ".si-button-prev", nextEl: ".si-button-next" },
      breakpoints: {
        1920: { slidesPerView: 3 },
        1400: { slidesPerView: 3 },
        992: { slidesPerView: 3 },
        768: { slidesPerView: 2 },
        0: { slidesPerView: 1 },
      },
    });
  }

  function initIsotope() {
    if (!$(".image_load").length || !$.fn.imagesLoaded || !$.fn.isotope) return;
    $(".image_load:not([data-grip-isotope])").each(function () {
      var $portfolio = $(this);
      this.dataset.gripIsotope = "1";
      $portfolio.imagesLoaded(function () {
        $portfolio.isotope({
          itemSelector: ".grid-item",
          filter: "*",
          resizesContainer: true,
          layoutMode: "masonry",
          transitionDuration: "0.8s",
        });
      });
    });
  }

  function initPageEffects() {
    revealAnimation(".reveal-left", "x", 100, 1.15);
    revealAnimation(".reveal-bottom", "y", 100, 1.15);
    initTextAnimations();
    initWow();
    initCounters();
    initProgressBars();
    initAccordion();
    initVenoBox();
    initSwipers();
    initIsotope();

    if (typeof ScrollTrigger !== "undefined") {
      ScrollTrigger.refresh();
    }
  }

  var globalsBound = false;
  function bindGlobalListenersOnce() {
    if (globalsBound) return;
    globalsBound = true;

    // Sticky Header
    $(window).on("scroll.gripSticky", function () {
      if ($(this).scrollTop() > 250) {
        $("#header-sticky").addClass("si-sticky");
      } else {
        $("#header-sticky").removeClass("si-sticky");
      }
    });

    // Header Search
    $(document).on("click.gripSearch", ".search-box-outer", function () {
      $("body").addClass("search-active");
    });
    $(document).on("click.gripSearch", ".close-search", function () {
      $("body").removeClass("search-active");
    });

    // Offcanvas Bar
    $(document).on("click.gripOffcanvas", ".offset-side-bar", function (e) {
      e.preventDefault();
      e.stopPropagation();
      $(".cart-group").addClass("isActive");
    });
    $(document).on("click.gripOffcanvas", ".navSidebar-button", function (e) {
      e.preventDefault();
      e.stopPropagation();
      $(".info-group").addClass("isActive");
    });
    $(document).on("click.gripOffcanvas", ".close", function (e) {
      e.preventDefault();
      $(".cart-group, .info-group").removeClass("isActive");
    });
    $(document).on("click.gripOffcanvas", "body", function () {
      $(".info-group, .cart-group").removeClass("isActive");
    });
    $(document).on("click.gripOffcanvas", ".dt-sidebar-widget", function (e) {
      e.stopPropagation();
    });

    // Accordion click delegation
    $(document).on("click.gripAccordion", ".my-accordion li", function (e) {
      var dropDown = $(this).closest("li").find("p");
      $(this).closest(".my-accordion").find("p").not(dropDown).slideUp();

      if ($(this).hasClass("active")) {
        $(this).removeClass("active");
      } else {
        $(this).closest(".my-accordion").find("li.active").removeClass("active");
        $(this).addClass("active");
      }

      dropDown.stop(false, true).slideToggle();
      e.preventDefault();
    });

    // Smooth anchor scroll
    $(document).on("click.gripSmooth", ".title-top-content a", function (event) {
      var href = this.getAttribute("href");
      if (!href || href.charAt(0) !== "#") return;
      var target = $(href);
      if (target.length) {
        event.preventDefault();
        $("html, body").stop().animate({ scrollTop: target.offset().top }, 100);
      }
    });

    // Gallery filter delegation
    $(document).on(
      "click.gripGallery",
      ".si__gallery__menu li, .si__gallery__three__menu li",
      function () {
        $(this).siblings().removeClass("active");
        $(this).addClass("active");
        var selector = $(this).attr("data-filter");
        if ($.fn.isotope) {
          $(".image_load").isotope({ filter: selector });
        }
      }
    );

    // Page Scroll Percentage
    var scrollPercentage = function () {
      var scrollElementWrap = $("#scroll-percentage");
      if (!scrollElementWrap.length) return;
      var scrollTopPos = document.documentElement.scrollTop;
      var calcHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      var scrollValue = calcHeight > 0 ? Math.round((scrollTopPos / calcHeight) * 100) : 0;

      scrollElementWrap.css(
        "background",
        "conic-gradient( var(--si-theme-color) " +
          scrollValue +
          "%, var(--si-theme-rgba) " +
          scrollValue +
          "%)"
      );

      if (scrollTopPos > 100) {
        scrollElementWrap.addClass("active");
      } else {
        scrollElementWrap.removeClass("active");
      }

      if (scrollValue < 96) {
        $("#scroll-percentage-value").text(scrollValue + "%");
      } else {
        $("#scroll-percentage-value").html(
          '<i class="fa-sharp fa-regular fa-arrow-up-long"></i>'
        );
      }
    };

    window.addEventListener("scroll", scrollPercentage, { passive: true });
    scrollPercentage();

    $(document).on("click.gripScrollTop", "#scroll-percentage", function () {
      document.documentElement.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  afterHydration(function () {
    bindGlobalListenersOnce();
    initPageEffects();
  });

  window.addEventListener("grip:route-change", function () {
    requestAnimationFrame(function () {
      setTimeout(initPageEffects, 0);
    });
  });
})(window.jQuery);
