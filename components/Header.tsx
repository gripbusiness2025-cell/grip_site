"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";

interface HeaderProps {
  menuType?: "standard" | "zone";
  zoneSlug?: string;
}

export default function Header({ menuType = "standard", zoneSlug }: HeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedSubmenu, setExpandedSubmenu] = useState<string | null>(null);

  const toggleSubmenu = (name: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setExpandedSubmenu((prev) => (prev === name ? null : name));
  };

  useEffect(() => {
    setMobileOpen(false);
    setExpandedSubmenu(null);

    let cancelled = false;
    const rafId = requestAnimationFrame(() => {
      setTimeout(() => {
        if (cancelled) return;
        (window as unknown as { __GRIP_LEAF_HYDRATED_PATH__?: string }).__GRIP_LEAF_HYDRATED_PATH__ =
          window.location.pathname;
        window.dispatchEvent(
          new CustomEvent("grip:leaf-hydrated", { detail: { pathname: window.location.pathname } })
        );
      }, 0);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  const isActive = (...paths: string[]) =>
    paths.some((p) => pathname === p || pathname.startsWith(p + "/"))
      ? "active"
      : "";

  return (
    <>
      <section id="header-sticky" className="si__header__area inner-page-header">
        <div className="container custom__container">
          <div className="row">
            <div className="col-lg-2">
              <div className="si__header__logo">
                <Link href={zoneSlug ? `/${zoneSlug}/home` : "/"}>
                  <img src="/assets/griplogo.webp" alt="GRIP – The Business Forum logo" />
                </Link>
              </div>
            </div>
            <div className="col-lg-10">
              <div className="si__header__content">
                <div className="si__header__menubar">
                  <div className="si__header__menu">
                    <ul>
                      {menuType === "zone" ? (
                        <>
                          <li>
                            <Link
                              href={zoneSlug ? `/${zoneSlug}/home` : "/"}
                              className={isActive(zoneSlug ? `/${zoneSlug}/home` : "/") || pathname === "/" ? "active" : ""}
                            >
                              Home
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="#"
                              className={isActive(
                                zoneSlug ? `/${zoneSlug}/membership-policies` : "/membership-policies",
                                zoneSlug ? `/${zoneSlug}/enquiry` : "/enquiry",
                                zoneSlug ? `/${zoneSlug}/faq` : "/faq"
                              )}
                            >
                              Become an Associate{" "}
                              <i className="fa-light fa-chevron-down"></i>
                            </Link>
                            <ul className="sub__menu">
                              <li className={isActive(zoneSlug ? `/${zoneSlug}/membership-policies` : "/membership-policies") ? "current__item" : ""}>
                                <Link href={zoneSlug ? `/${zoneSlug}/membership-policies` : "/membership-policies"}>
                                  Associate Policies
                                </Link>
                              </li>
                              <li className={isActive(zoneSlug ? `/${zoneSlug}/enquiry` : "/enquiry") ? "current__item" : ""}>
                                <Link href={zoneSlug ? `/${zoneSlug}/enquiry` : "/enquiry"}>Become an Associate</Link>
                              </li>
                              <li className={isActive(zoneSlug ? `/${zoneSlug}/faq` : "/faq") ? "current__item" : ""}>
                                <Link href={zoneSlug ? `/${zoneSlug}/faq` : "/faq"}>FAQ</Link>
                              </li>
                            </ul>
                          </li>
                          <li>
                            <Link
                              href={zoneSlug ? `/${zoneSlug}/events` : "/upcoming-events"}
                              className={isActive(zoneSlug ? `/${zoneSlug}/events` : "/upcoming-events")}
                            >
                              Events
                            </Link>
                          </li>
                          <li>
                            <Link
                              href={`/${zoneSlug || ""}`}
                              className={
                                pathname === `/${zoneSlug}` ||
                                (zoneSlug && pathname.startsWith(`/${zoneSlug}/`) &&
                                  !pathname.endsWith("/home") &&
                                  !pathname.includes("/membership-policies") &&
                                  !pathname.includes("/enquiry") &&
                                  !pathname.includes("/faq") &&
                                  !pathname.includes("/events") &&
                                  !pathname.includes("/contact"))
                                  ? "active"
                                  : ""
                              }
                            >
                              Chapters
                            </Link>
                          </li>
                          <li>
                            <Link
                              href={zoneSlug ? `/${zoneSlug}/contact` : "/contact"}
                              className={isActive(zoneSlug ? `/${zoneSlug}/contact` : "/contact")}
                            >
                              Contact
                            </Link>
                          </li>
                          <li>
                            <a
                              href="https://user.gripforum.com/"
                              target="_blank"
                              rel="noreferrer"
                            >
                              Associates Login
                            </a>
                          </li>
                        </>
                      ) : (
                        <>
                          <li>
                            <Link href="/" className={isActive("/") || pathname === "/" ? "active" : ""}>
                              Home
                            </Link>
                          </li>
                          <li>
                            <Link href="/about" className={isActive("/about")}>
                              About GRIP
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="#"
                              className={isActive(
                                "/membership-policies",
                                "/enquiry",
                                "/faq"
                              )}
                            >
                              Become an Associate{" "}
                              <i className="fa-light fa-chevron-down"></i>
                            </Link>
                            <ul className="sub__menu">
                              <li className={isActive("/membership-policies") ? "current__item" : ""}>
                                <Link href="/membership-policies">
                                  Associate Policies
                                </Link>
                              </li>
                              <li className={isActive("/enquiry") ? "current__item" : ""}>
                                <Link href="/enquiry">Become an Associate</Link>
                              </li>
                              <li className={isActive("/faq") ? "current__item" : ""}>
                                <Link href="/faq">FAQ</Link>
                              </li>
                            </ul>
                          </li>
                          <li>
                            <Link href="/franchise-partners" className={isActive("/franchise-partners")}>
                              Franchise Partners
                            </Link>
                          </li>
                          <li>
                            <Link href="/franchising" className={isActive("/franchising")}>
                              Franchising
                            </Link>
                          </li>
                          <li>
                            <Link href="#" className={isActive("/upcoming-events")}>
                              Events <i className="fa-light fa-chevron-down"></i>
                            </Link>
                            <ul className="sub__menu">
                              <li className={isActive("/upcoming-events") ? "current__item" : ""}>
                                <Link href="/upcoming-events">Upcoming Events</Link>
                              </li>
                            </ul>
                          </li>
                          <li>
                            <Link href="/blog" className={isActive("/blog")}>
                              Blog
                            </Link>
                          </li>
                          <li>
                            <Link href="/contact" className={isActive("/contact")}>
                              Contact
                            </Link>
                          </li>
                        </>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Offcanvas Sidebar */}
      <section className="xs-sidebar-group info-group">
        <div className="dt-overlay bt-black"></div>
        <div className="dt-sidebar-widget">
          <div className="sidebar-container">
            <div className="widget-top">
              <a href="#" className="close">
                X
              </a>
            </div>
            <div className="sidebar-textwidget">
              <section className="sidebar-info-contents">
                <div className="content-inner">
                  <div className="logo">
                    <Link href={zoneSlug ? `/${zoneSlug}/home` : "/"}>
                      <img src="/assets/griplogo.webp" alt="GRIP – The Business Forum logo" />
                    </Link>
                  </div>
                  <div className="content-text">
                    <h2>About Us</h2>
                    <p className="text-white">
                      GRIP - India&apos;s First Paperless Digital empowered referral
                      networking organization. We foster meaningful discussions and
                      share insights to build powerful professional relationships
                      across industries.
                    </p>
                  </div>
                  <div className="contact-info">
                    <h2>Contact Us</h2>
                    <ul>
                      <li>
                        <i className="fa-light fa-phone"></i>{" "}
                        <a href="tel:+919841012721">+91 98410 12721</a>
                      </li>
                      <li>
                        <i className="fa-light fa-envelope"></i>{" "}
                        <a href="mailto:care@gripforum.com">care@gripforum.com</a>
                      </li>
                    </ul>
                  </div>
                </div>
              </section>
              <div className="social-icon pt-40">
                <ul>
                  <li>
                    <a href="https://www.facebook.com/gripbusinessforum" target="_blank" rel="noreferrer">
                      <i className="fab fa-facebook-f"></i>
                    </a>
                  </li>
                  <li>
                    <a href="https://www.instagram.com/gripbusinessforum/" target="_blank" rel="noreferrer">
                      <i className="fa-brands fa-instagram"></i>
                    </a>
                  </li>
                  <li>
                    <a href="https://www.youtube.com/@GripBusinessForum" target="_blank" rel="noreferrer">
                      <i className="fab fa-youtube"></i>
                    </a>
                  </li>
                  <li>
                    <a href="https://www.linkedin.com/in/grip-business-forum-b83578363/" target="_blank" rel="noreferrer">
                      <i className="fab fa-linkedin-in"></i>
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Header Bar & Responsive Dropdown Menu */}
      <header className="grip__mobile__header">
        <div className="grip__mobile__bar">
          <Link
            href={zoneSlug ? `/${zoneSlug}/home` : "/"}
            className="grip__mobile__logo"
            onClick={() => setMobileOpen(false)}
          >
            <img src="/assets/griplogo.webp" alt="GRIP – The Business Forum logo" />
          </Link>
          <button
            type="button"
            className="grip__mobile__toggle"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? (
              <span className="grip__mobile__close">✕</span>
            ) : (
              <span className="grip__mobile__hamburger">
                <span></span>
                <span></span>
                <span></span>
              </span>
            )}
          </button>
        </div>

        {mobileOpen && (
          <nav className="grip__mobile__nav">
            <ul>
              {menuType === "zone" ? (
                <>
                  <li className={pathname === (zoneSlug ? `/${zoneSlug}/home` : "/") ? "active" : ""}>
                    <Link href={zoneSlug ? `/${zoneSlug}/home` : "/"} onClick={() => setMobileOpen(false)}>
                      Home
                    </Link>
                  </li>
                  <li className={`has-submenu ${expandedSubmenu === "associate" ? "open" : ""}`}>
                    <div className="grip__mobile__link-row">
                      <Link
                        href={zoneSlug ? `/${zoneSlug}/membership-policies` : "/membership-policies"}
                        onClick={() => setMobileOpen(false)}
                      >
                        Become an Associate
                      </Link>
                      <button
                        type="button"
                        className="grip__mobile__expand-btn"
                        onClick={(e) => toggleSubmenu("associate", e)}
                        aria-label="Toggle Associate submenu"
                      >
                        {expandedSubmenu === "associate" ? "−" : "+"}
                      </button>
                    </div>
                    {expandedSubmenu === "associate" && (
                      <ul className="grip__mobile__submenu">
                        <li>
                          <Link
                            href={zoneSlug ? `/${zoneSlug}/membership-policies` : "/membership-policies"}
                            onClick={() => setMobileOpen(false)}
                          >
                            Associate Policies
                          </Link>
                        </li>
                        <li>
                          <Link
                            href={zoneSlug ? `/${zoneSlug}/enquiry` : "/enquiry"}
                            onClick={() => setMobileOpen(false)}
                          >
                            Become an Associate
                          </Link>
                        </li>
                        <li>
                          <Link
                            href={zoneSlug ? `/${zoneSlug}/faq` : "/faq"}
                            onClick={() => setMobileOpen(false)}
                          >
                            FAQ
                          </Link>
                        </li>
                      </ul>
                    )}
                  </li>
                  <li className={isActive(zoneSlug ? `/${zoneSlug}/events` : "/upcoming-events")}>
                    <Link
                      href={zoneSlug ? `/${zoneSlug}/events` : "/upcoming-events"}
                      onClick={() => setMobileOpen(false)}
                    >
                      Events
                    </Link>
                  </li>
                  <li className={pathname === `/${zoneSlug}` ? "active" : ""}>
                    <Link href={`/${zoneSlug || ""}`} onClick={() => setMobileOpen(false)}>
                      Chapters
                    </Link>
                  </li>
                  <li className={isActive(zoneSlug ? `/${zoneSlug}/contact` : "/contact")}>
                    <Link
                      href={zoneSlug ? `/${zoneSlug}/contact` : "/contact"}
                      onClick={() => setMobileOpen(false)}
                    >
                      Contact
                    </Link>
                  </li>
                  <li>
                    <a
                      href="https://user.gripforum.com/"
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setMobileOpen(false)}
                    >
                      Associates Login
                    </a>
                  </li>
                </>
              ) : (
                <>
                  <li className={pathname === "/" ? "active" : ""}>
                    <Link href="/" onClick={() => setMobileOpen(false)}>
                      Home
                    </Link>
                  </li>
                  <li className={isActive("/about")}>
                    <Link href="/about" onClick={() => setMobileOpen(false)}>
                      About GRIP
                    </Link>
                  </li>
                  <li className={`has-submenu ${expandedSubmenu === "associate" ? "open" : ""}`}>
                    <div className="grip__mobile__link-row">
                      <Link href="/membership-policies" onClick={() => setMobileOpen(false)}>
                        Become an Associate
                      </Link>
                      <button
                        type="button"
                        className="grip__mobile__expand-btn"
                        onClick={(e) => toggleSubmenu("associate", e)}
                        aria-label="Toggle Associate submenu"
                      >
                        {expandedSubmenu === "associate" ? "−" : "+"}
                      </button>
                    </div>
                    {expandedSubmenu === "associate" && (
                      <ul className="grip__mobile__submenu">
                        <li>
                          <Link href="/membership-policies" onClick={() => setMobileOpen(false)}>
                            Associate Policies
                          </Link>
                        </li>
                        <li>
                          <Link href="/enquiry" onClick={() => setMobileOpen(false)}>
                            Become an Associate
                          </Link>
                        </li>
                        <li>
                          <Link href="/faq" onClick={() => setMobileOpen(false)}>
                            FAQ
                          </Link>
                        </li>
                      </ul>
                    )}
                  </li>
                  <li className={isActive("/franchise-partners")}>
                    <Link href="/franchise-partners" onClick={() => setMobileOpen(false)}>
                      Franchise Partners
                    </Link>
                  </li>
                  <li className={isActive("/franchising")}>
                    <Link href="/franchising" onClick={() => setMobileOpen(false)}>
                      Franchising
                    </Link>
                  </li>
                  <li className={`has-submenu ${expandedSubmenu === "events" ? "open" : ""}`}>
                    <div className="grip__mobile__link-row">
                      <Link href="/upcoming-events" onClick={() => setMobileOpen(false)}>
                        Events
                      </Link>
                      <button
                        type="button"
                        className="grip__mobile__expand-btn"
                        onClick={(e) => toggleSubmenu("events", e)}
                        aria-label="Toggle Events submenu"
                      >
                        {expandedSubmenu === "events" ? "−" : "+"}
                      </button>
                    </div>
                    {expandedSubmenu === "events" && (
                      <ul className="grip__mobile__submenu">
                        <li>
                          <Link href="/upcoming-events" onClick={() => setMobileOpen(false)}>
                            Upcoming Events
                          </Link>
                        </li>
                      </ul>
                    )}
                  </li>
                  <li className={isActive("/blog")}>
                    <Link href="/blog" onClick={() => setMobileOpen(false)}>
                      Blog
                    </Link>
                  </li>
                  <li className={isActive("/contact")}>
                    <Link href="/contact" onClick={() => setMobileOpen(false)}>
                      Contact
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </nav>
        )}
      </header>

      <style>{`
        .si__header__area.inner-page-header,
        #header-sticky.inner-page-header {
          background-color: #fff !important;
          background: #fff !important;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05) !important;
          padding-top: 15px !important;
          padding-bottom: 15px !important;
          border-bottom: 1px solid #eaeaea !important;
          z-index: 999 !important;
        }
        .si__header__area.inner-page-header .si__header__menu,
        #header-sticky.inner-page-header .si__header__menu {
          border: 1px solid #eaeaea !important;
        }
      `}</style>
    </>
  );
}
