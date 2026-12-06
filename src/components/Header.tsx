import { useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { BUSINESS } from "../data/business";
import { BrandLogo } from "./BrandLogo";
import { buildAppUrl } from "../utils/routing";

interface HeaderProps {
  currentPath: string;
  basePrefix: string;
  onNavigate: (path: string) => void;
}

export function Header({ currentPath, basePrefix, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const linkHref = (path: string) => buildAppUrl(basePrefix, path);

  const go = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(path);
  };

  const isServicesActive =
    currentPath === "/services" ||
    currentPath === "/end-of-lease-cleaning-canberra" ||
    currentPath === "/carpet-cleaning-canberra" ||
    currentPath === "/house-cleaning-canberra" ||
    currentPath === "/commercial-cleaning-canberra";

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-[#0B2545] text-[#DBEAFE] text-[11.5px] sm:text-[12.5px] py-1.5 px-3 text-center border-b border-blue-950 leading-snug">
        <span className="tabular-nums">{BUSINESS.hoursTopBar}</span>
        <span className="hidden sm:inline">
          <span className="mx-1.5 opacity-60">|</span> Same day service available
        </span>
        <span className="mx-1.5 opacity-60">|</span> Call{" "}
        <a
          href={BUSINESS.phoneHref}
          className="text-white font-semibold hover:underline tabular-nums whitespace-nowrap"
        >
          {BUSINESS.phoneDisplay}
        </a>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#DCE6F2]">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-5 h-[58px] sm:h-[62px] flex items-center justify-between gap-3 sm:gap-6">
          <a
            href={linkHref("/")}
            onClick={(e) => go(e, "/")}
            aria-label={`${BUSINESS.name} home`}
            className="flex items-center gap-2 sm:gap-2.5 min-w-0 whitespace-nowrap"
          >
            <BrandLogo size={34} variant="navy" className="sm:w-[38px] sm:h-[38px] shrink-0" />
            <span className="font-display font-bold text-[0.98rem] sm:text-[1.12rem] text-[#0B2545] truncate">
              Canberra <em className="not-italic text-[#1D4ED8]">Pro Cleaners</em>
            </span>
          </a>

          <button
            type="button"
            id="menu"
            aria-expanded={mobileOpen}
            aria-controls="main-nav"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 border border-[#DCE6F2] rounded-md text-sm font-medium text-[#0B2545] bg-white hover:bg-blue-50 shrink-0 cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span>Menu</span>
          </button>

          <nav
            id="main-nav"
            aria-label="Main"
            className={`${
              mobileOpen
                ? "block absolute left-0 right-0 top-full bg-white border-b border-[#DCE6F2] px-4 sm:px-5 pt-2 pb-5 shadow-lg max-h-[calc(100dvh-100px)] overflow-auto z-40"
                : "hidden lg:block"
            }`}
          >
            <ul className="flex flex-col lg:flex-row lg:items-center gap-0.5 lg:gap-[22px] m-0 p-0 list-none">
              <li>
                <a
                  href={linkHref("/")}
                  onClick={(e) => go(e, "/")}
                  aria-current={currentPath === "/" ? "page" : undefined}
                  className={`flex items-center min-h-[44px] lg:min-h-0 py-2 lg:py-1 font-medium text-[15px] whitespace-nowrap transition-colors ${
                    currentPath === "/"
                      ? "text-[#1D4ED8] font-semibold"
                      : "text-[#0B2545] hover:text-[#1D4ED8]"
                  }`}
                >
                  Home
                </a>
              </li>

              <li className="relative group">
                <a
                  href={linkHref("/services")}
                  onClick={(e) => go(e, "/services")}
                  aria-current={isServicesActive ? "page" : undefined}
                  className={`flex items-center gap-1 min-h-[44px] lg:min-h-0 py-2 lg:py-1 font-medium text-[15px] whitespace-nowrap transition-colors ${
                    isServicesActive
                      ? "text-[#1D4ED8] font-semibold"
                      : "text-[#0B2545] hover:text-[#1D4ED8]"
                  }`}
                >
                  <span>Services</span>
                  <ChevronDown className="w-3.5 h-3.5 hidden lg:inline" />
                </a>
                <ul className="lg:hidden lg:group-hover:flex lg:group-focus-within:flex lg:absolute lg:top-full lg:-left-3.5 lg:min-w-[260px] bg-white lg:border lg:border-[#DCE6F2] lg:rounded-lg lg:shadow-xl lg:py-2 pl-3.5 lg:pl-0 flex-col z-40">
                  <li>
                    <a
                      href={linkHref("/end-of-lease-cleaning-canberra")}
                      onClick={(e) => go(e, "/end-of-lease-cleaning-canberra")}
                      className="flex items-center min-h-[42px] lg:min-h-0 py-1.5 lg:py-2 lg:px-4.5 text-[14px] text-slate-600 lg:text-[#0B2545] hover:bg-blue-50 hover:text-[#1D4ED8] whitespace-nowrap"
                    >
                      End of lease cleaning
                    </a>
                  </li>
                  <li>
                    <a
                      href={linkHref("/carpet-cleaning-canberra")}
                      onClick={(e) => go(e, "/carpet-cleaning-canberra")}
                      className="flex items-center min-h-[42px] lg:min-h-0 py-1.5 lg:py-2 lg:px-4.5 text-[14px] text-slate-600 lg:text-[#0B2545] hover:bg-blue-50 hover:text-[#1D4ED8] whitespace-nowrap"
                    >
                      Carpet steam cleaning
                    </a>
                  </li>
                  <li>
                    <a
                      href={linkHref("/house-cleaning-canberra")}
                      onClick={(e) => go(e, "/house-cleaning-canberra")}
                      className="flex items-center min-h-[42px] lg:min-h-0 py-1.5 lg:py-2 lg:px-4.5 text-[14px] text-slate-600 lg:text-[#0B2545] hover:bg-blue-50 hover:text-[#1D4ED8] whitespace-nowrap"
                    >
                      House cleaning
                    </a>
                  </li>
                  <li>
                    <a
                      href={linkHref("/commercial-cleaning-canberra")}
                      onClick={(e) => go(e, "/commercial-cleaning-canberra")}
                      className="flex items-center min-h-[42px] lg:min-h-0 py-1.5 lg:py-2 lg:px-4.5 text-[14px] text-slate-600 lg:text-[#0B2545] hover:bg-blue-50 hover:text-[#1D4ED8] whitespace-nowrap"
                    >
                      Office and commercial cleaning
                    </a>
                  </li>
                </ul>
              </li>

              <li>
                <a
                  href={linkHref("/about")}
                  onClick={(e) => go(e, "/about")}
                  aria-current={currentPath === "/about" ? "page" : undefined}
                  className={`flex items-center min-h-[44px] lg:min-h-0 py-2 lg:py-1 font-medium text-[15px] whitespace-nowrap transition-colors ${
                    currentPath === "/about"
                      ? "text-[#1D4ED8] font-semibold"
                      : "text-[#0B2545] hover:text-[#1D4ED8]"
                  }`}
                >
                  About
                </a>
              </li>

              <li>
                <a
                  href={linkHref("/blog")}
                  onClick={(e) => go(e, "/blog")}
                  aria-current={currentPath.startsWith("/blog") ? "page" : undefined}
                  className={`flex items-center min-h-[44px] lg:min-h-0 py-2 lg:py-1 font-medium text-[15px] whitespace-nowrap transition-colors ${
                    currentPath.startsWith("/blog")
                      ? "text-[#1D4ED8] font-semibold"
                      : "text-[#0B2545] hover:text-[#1D4ED8]"
                  }`}
                >
                  Blog
                </a>
              </li>

              <li>
                <a
                  href={linkHref("/reviews")}
                  onClick={(e) => go(e, "/reviews")}
                  aria-current={currentPath === "/reviews" ? "page" : undefined}
                  className={`flex items-center min-h-[44px] lg:min-h-0 py-2 lg:py-1 font-medium text-[15px] whitespace-nowrap transition-colors ${
                    currentPath === "/reviews"
                      ? "text-[#1D4ED8] font-semibold"
                      : "text-[#0B2545] hover:text-[#1D4ED8]"
                  }`}
                >
                  Reviews
                </a>
              </li>

              <li>
                <a
                  href={linkHref("/contact")}
                  onClick={(e) => go(e, "/contact")}
                  aria-current={currentPath === "/contact" ? "page" : undefined}
                  className={`flex items-center min-h-[44px] lg:min-h-0 py-2 lg:py-1 font-medium text-[15px] whitespace-nowrap transition-colors ${
                    currentPath === "/contact"
                      ? "text-[#1D4ED8] font-semibold"
                      : "text-[#0B2545] hover:text-[#1D4ED8]"
                  }`}
                >
                  Contact
                </a>
              </li>

              <li className="pt-2 lg:pt-0">
                <a
                  href={linkHref("/contact#quote")}
                  onClick={(e) => go(e, "/contact#quote")}
                  className="flex items-center justify-center min-h-[44px] lg:min-h-0 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-[15px] px-[18px] py-[9px] rounded-md whitespace-nowrap transition-colors"
                >
                  Get a quote
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </header>
    </>
  );
}
