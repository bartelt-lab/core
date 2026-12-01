import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  FaBars,
  FaBookOpen,
  FaBrain,
  FaExternalLinkAlt,
  FaIndustry,
  FaRobot,
  FaServer,
  FaTable,
  FaTimes,
  FaUserPlus,
} from "react-icons/fa";
import ThemedLogo from "./ThemedLogo";
import assetUrl from "../../utils/assetUrl";
import ShellLink from "./ShellLink";
import { useLanguage } from "../../i18n/useLanguage";

// Pages that belong to CORE Robotics (the lab formerly called CORE Labs).
const ROBOTICS_PATHS = ["/core-robotics", "/dynamo", "/vial-sort", "/leader-following", "/demos"];

// The CORE Labs group in the bar: a pill with a green gradient rim, a "CORE Labs"
// tag and its two labs. CORE Labs has no page of its own, so the tag is not a link.
const LabsPill = ({ labs, pick }) => (
  <div
    role="group"
    aria-label="CORE Labs"
    className="mx-1 flex h-[74%] shrink-0 rounded-full bg-gradient-to-r from-primary-400/80 via-primary-500/40 to-primary-400/80 p-px shadow-[0_0_22px_-6px_rgba(74,222,128,0.45)] 2xl:mx-2"
  >
    <div className="flex h-full items-center gap-1 rounded-full bg-slate-900 p-1">
      <span className="hidden h-full shrink-0 items-center rounded-full bg-primary-400/15 px-3 text-xs font-bold uppercase tracking-[0.14em] text-primary-200 lg:flex">
        CORE Labs
      </span>
      {labs.map((lab) => {
        const Icon = lab.icon;
        return (
          <Link
            key={lab.to}
            to={lab.to}
            title={`${lab.label}: ${pick(lab.tagline, lab.taglineDe)}`}
            aria-label={lab.label}
            aria-current={lab.isActive ? "page" : undefined}
            className={`group flex h-full items-center justify-center gap-2 rounded-full px-3 text-xs font-semibold whitespace-nowrap transition lg:text-[12.5px] xl:text-[13px] 2xl:px-4 2xl:text-[15px] ${
              lab.isActive
                ? "bg-primary-600 text-white shadow-[0_4px_14px_-6px_rgba(34,197,94,0.8)]"
                : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
            }`}
          >
            <Icon
              className={`hidden h-4 w-4 shrink-0 xl:block ${
                lab.isActive ? "text-white" : "text-slate-300 group-hover:text-primary-300"
              }`}
              aria-hidden="true"
            />
            {lab.short}
          </Link>
        );
      })}
    </div>
  </div>
);

// Each group's university mark, cropped to a round crest for the groups tab.
const GROUP_CRESTS = {
  TUC: { src: "/logos/tu-clausthal-crest.webp", fit: "object-contain p-[3px]" },
  MDS: { src: "/logos/rostock-crest.webp", fit: "object-cover" },
  UBB: { src: "/logos/ubb-crest.webp", fit: "object-cover" },
};

const Crest = ({ initials, className = "" }) => (
  <img
    src={assetUrl(GROUP_CRESTS[initials].src)}
    alt=""
    className={`shrink-0 rounded-full bg-[#fff] ring-1 ring-slate-200 ${GROUP_CRESTS[initials].fit} ${className}`}
  />
);

const GroupLink = ({ lab, className, children }) =>
  lab.to ? (
    <ShellLink to={lab.to} title={lab.title} aria-label={lab.title} className={className}>
      {children}
    </ShellLink>
  ) : (
    <a href={lab.href} target="_blank" rel="noreferrer" title={lab.title} aria-label={lab.title} className={className}>
      {children}
    </a>
  );

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  // Below lg (1024) the sections and the lab sites live in a menu that drops
  // out of the bar: five icons without labels did not say where they led.
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  const reducedMotion = useReducedMotion();
  const location = useLocation();
  const { pick } = useLanguage();

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  // Shrink the bar slightly once scrolled. (To make the bar hide entirely past a
  // scroll threshold on a specific route, see wiki/navbar-scroll-hide.md.)
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const labSites = [
    { initials: "TUC", to: "/tuc", title: "Cognitive Software group, TU Clausthal", place: "Clausthal" },
    {
      initials: "MDS",
      href: "https://www.mds-lab.de/",
      title: "MDS Lab, Rostock",
      place: "Rostock",
    },
    { initials: "UBB", to: "/ubb", title: "CORE Cluj, Babeș-Bolyai University", place: "Cluj-Napoca" },
  ];

  const labs = [
    {
      to: "/core-robotics",
      label: "CORE Robotics",
      short: "Robotics",
      tagline: "Embodied AI and robotics",
      taglineDe: "Embodied AI und Robotik",
      icon: FaRobot,
      isActive: ROBOTICS_PATHS.some((p) => location.pathname.startsWith(p)),
    },
    {
      to: "/core-tab",
      label: "CORE Tab",
      short: "Tab",
      tagline: "Tabular foundation models",
      taglineDe: "Tabellarische Foundation Models",
      icon: FaTable,
      isActive: location.pathname.startsWith("/core-tab"),
    },
  ];

  const navItems = [
    {
      to: "/publications",
      label: "Publications",
      labelDe: "Publikationen",
      icon: FaBookOpen,
      isActive: location.pathname === "/publications",
    },
    {
      to: "/industry-projects",
      label: "Industry",
      labelDe: "Industrie",
      icon: FaIndustry,
      isActive: location.pathname.startsWith("/industry-projects"),
    },
    { group: "labs", to: "#core-labs", label: "CORE Labs" },
    {
      to: "/ai-team-projects",
      label: "AI Team Projects",
      labelDe: "AI-Team-Projekte",
      icon: FaBrain,
      isActive: location.pathname.startsWith("/ai-team-projects"),
    },
    {
      to: "/compute-cluster",
      label: "Cluster",
      icon: FaServer,
      isActive: location.pathname === "/compute-cluster",
    },
  ];

  return (
    <>
    {/* Tapping beside the open menu closes it. Outside the header, because the
        header is transformed and would trap a fixed child inside its own box. */}
    {menuOpen && (
      <div
        className="fixed inset-0 z-[59] bg-slate-950/40 lg:hidden"
        onClick={closeMenu}
        aria-hidden="true"
      />
    )}
    <header
      className={`fixed inset-x-3 top-3 z-[60] mx-auto max-w-[94rem] transition-all duration-300 sm:inset-x-5 sm:top-4 ${
        isScrolled ? "scale-[0.985] opacity-100" : "scale-100 opacity-100"
      }`}
    >
      <div className="flex h-[3.75rem] items-center gap-2 rounded-[1.5rem] border border-white/90 bg-white/90 p-2.5 shadow-[0_18px_55px_-24px_rgba(15,23,42,0.34)] backdrop-blur-xl sm:h-[4.5rem] sm:gap-4 sm:p-3"
        // The viewTransitionNames in this bar pair its parts with the lab
        // header's (LabHeader.jsx), so they morph on the way to a lab site.
        style={{ viewTransitionName: "shell-header" }}
      >
        <Link
          to="/"
          onClick={closeMenu}
          style={{ viewTransitionName: "shell-logo" }}
          aria-label="CORE Network home"
          className="flex h-full w-14 shrink-0 items-center justify-center rounded-2xl transition hover:bg-slate-50 sm:w-[7.5rem] 2xl:w-[9rem]"
        >
          <ThemedLogo
            name="core"
            alt="CORE Network"
            className="h-9 max-w-[3.25rem] object-contain sm:h-12 sm:max-w-[6.75rem]"
          />
        </Link>

        <div
          className="hidden h-10 w-px shrink-0 bg-slate-200 lg:block"
          aria-hidden="true"
        />

        <div className="flex-1 lg:hidden" aria-hidden="true" />

        <nav className="relative hidden h-full min-w-0 flex-1 items-center justify-center overflow-hidden rounded-[1.4rem] border border-slate-700/40 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 px-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_12px_30px_-18px_rgba(15,23,42,0.9)] sm:px-3 lg:flex"
          style={{ viewTransitionName: "shell-nav" }}
        >
          {navItems.map((item) => {
            if (item.group) return <LabsPill key={item.to} labs={labs} pick={pick} />;
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                title={pick(item.label, item.labelDe ?? item.label)}
                aria-label={pick(item.label, item.labelDe ?? item.label)}
                className={`group relative flex h-full min-w-0 flex-1 items-center justify-center gap-2 px-0 text-xs font-semibold whitespace-nowrap transition-colors duration-200 sm:gap-2.5 sm:px-2 sm:text-sm lg:flex-auto lg:px-1.5 lg:text-[12.5px] xl:gap-2 xl:text-[13px] 2xl:gap-2.5 2xl:px-3 2xl:text-[15px] ${
                  item.isActive
                    ? "text-white"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {/* What shows per width, so five items always fit beside the
                    logo, the Join Us button and the lab pills:
                      below lg (1024)  not in the bar: see the menu below
                      lg to xl         label only, small
                      xl (1280) up     icon and label
                    Items size to their label from lg up (flex-auto): equal
                    widths made the long labels run into their neighbours. */}
                <Icon
                  className={`h-4 w-4 shrink-0 transition-colors sm:h-[1.1rem] sm:w-[1.1rem] lg:hidden xl:block ${
                    item.isActive
                      ? "text-primary-400"
                      : "text-slate-300 group-hover:text-primary-300"
                  }`}
                  aria-hidden="true"
                />
                <span className="hidden lg:inline">
                  {pick(item.label, item.labelDe ?? item.label)}
                </span>
                {item.isActive && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute bottom-0 h-[3px] w-6 rounded-t-full bg-primary-400 shadow-[0_-2px_12px_rgba(74,222,128,0.42)] sm:w-16"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <Link
          to="/join-us"
          onClick={closeMenu}
          style={{ viewTransitionName: "shell-join" }}
          aria-label={pick("Join Us", "Mitmachen")}
          title={pick("Join Us", "Mitmachen")}
          className="flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full border border-primary-700 text-sm font-semibold whitespace-nowrap text-primary-700 transition hover:bg-primary-700 hover:text-white min-[360px]:w-auto min-[360px]:px-3.5 sm:px-4"
        >
          <FaUserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
          {/* Icon only on the narrowest phones. */}
          <span className="hidden min-[360px]:inline">{pick("Join Us", "Mitmachen")}</span>
        </Link>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          className="flex h-10 shrink-0 items-center gap-2 rounded-full border border-slate-700/40 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 px-3.5 text-sm font-semibold text-white transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 sm:px-4 lg:hidden"
        >
          {menuOpen ? (
            <FaTimes className="h-4 w-4 shrink-0 text-primary-400" aria-hidden="true" />
          ) : (
            <FaBars className="h-4 w-4 shrink-0 text-primary-400" aria-hidden="true" />
          )}
          {/* The label stays put while the icon changes: a longer word here
              would push the bar wider than a phone screen in German. */}
          {pick("Menu", "Menü")}
        </button>
      </div>

      {/* The groups hang under the right end of the bar as a tab, so the bar
          itself keeps its width for the sections (lg up; below, the menu). */}
      <div className="absolute right-6 top-full hidden lg:block">
        <div
          className="flex items-center gap-0.5 rounded-b-2xl border border-t-0 border-white/90 bg-white/90 px-1.5 pt-0.5 pb-1 shadow-[0_14px_30px_-18px_rgba(15,23,42,0.4)] backdrop-blur-xl"
          role="group"
          aria-label={pick("Groups", "Gruppen")}
          style={{ viewTransitionName: "shell-labs" }}
        >
          <span className="px-2 text-xs font-semibold text-slate-500">{pick("Groups", "Gruppen")}</span>
          {labSites.map((lab) => (
            <GroupLink
              key={lab.initials}
              lab={lab}
              className="flex h-8 items-center gap-1.5 rounded-full py-1 pr-2.5 pl-1 text-xs font-semibold text-slate-700 transition hover:bg-primary-50 hover:text-primary-700"
            >
              <Crest initials={lab.initials} className="h-6 w-6" />
              {lab.initials}
            </GroupLink>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="site-menu"
            initial={{ opacity: 0, y: reducedMotion ? 0 : -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reducedMotion ? 0 : -8 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="absolute inset-x-0 top-full mt-2 max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-[1.5rem] border border-white/90 bg-white p-2.5 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.5)] lg:hidden"
          >
            <nav aria-label={pick("Sections", "Bereiche")}>
              <ul>
                {navItems.map((item) => {
                  if (item.group) {
                    return (
                      <li key={item.to} className="my-1.5">
                        <div className="rounded-[1.1rem] bg-gradient-to-r from-primary-400/80 via-primary-500/40 to-primary-400/80 p-px shadow-[0_0_22px_-10px_rgba(74,222,128,0.6)]">
                          <div className="rounded-[calc(1.1rem-1px)] bg-white p-1.5">
                            <p className="px-2.5 pt-1 pb-1.5 text-xs font-bold uppercase tracking-[0.14em] text-primary-700">
                              CORE Labs
                            </p>
                            <ul role="group" aria-label="CORE Labs">
                              {labs.map((lab) => {
                                const Icon = lab.icon;
                                return (
                                  <li key={lab.to}>
                                    <Link
                                      to={lab.to}
                                      onClick={closeMenu}
                                      aria-current={lab.isActive ? "page" : undefined}
                                      className={`flex items-center gap-3 rounded-2xl px-2.5 py-2 transition-colors ${
                                        lab.isActive ? "bg-primary-50" : "hover:bg-slate-50"
                                      }`}
                                    >
                                      <span
                                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                                          lab.isActive ? "bg-primary-600 text-white" : "bg-primary-50 text-primary-700"
                                        }`}
                                      >
                                        <Icon className="h-4 w-4" aria-hidden="true" />
                                      </span>
                                      <span className="min-w-0">
                                        <span className={`block text-[15px] font-semibold ${lab.isActive ? "text-primary-800" : "text-slate-800"}`}>
                                          {lab.label}
                                        </span>
                                        <span className="block text-xs text-slate-600">
                                          {pick(lab.tagline, lab.taglineDe)}
                                        </span>
                                      </span>
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        </div>
                      </li>
                    );
                  }
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        onClick={closeMenu}
                        aria-current={item.isActive ? "page" : undefined}
                        className={`flex items-center gap-3 rounded-2xl px-2.5 py-2.5 text-[15px] font-semibold transition-colors ${
                          item.isActive
                            ? "bg-primary-50 text-primary-800"
                            : "text-slate-800 hover:bg-slate-50"
                        }`}
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            item.isActive
                              ? "bg-primary-100 text-primary-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        {pick(item.label, item.labelDe ?? item.label)}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="mt-2 border-t border-slate-200 px-2.5 pt-3 pb-1">
              <p className="text-xs font-semibold text-slate-500">
                {pick("Groups", "Gruppen")}
              </p>
              <ul className="mt-2 grid grid-cols-3 gap-2">
                {labSites.map((lab) => {
                  const cls =
                    "flex h-full flex-col rounded-2xl border border-slate-200 px-3 py-2.5 transition-colors hover:border-primary-300 hover:bg-slate-50";
                  const body = (
                    <>
                      <span className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                        <Crest initials={lab.initials} className="h-5 w-5" />
                        {lab.initials}
                        {lab.href && (
                          <FaExternalLinkAlt className="h-2.5 w-2.5 text-slate-500" aria-hidden="true" />
                        )}
                      </span>
                      <span className="mt-0.5 text-xs text-slate-600">{lab.place}</span>
                    </>
                  );
                  return (
                    <li key={lab.initials}>
                      {lab.to ? (
                        <ShellLink to={lab.to} onClick={closeMenu} aria-label={lab.title} className={cls}>
                          {body}
                        </ShellLink>
                      ) : (
                        <a href={lab.href} target="_blank" rel="noreferrer" aria-label={lab.title} className={cls}>
                          {body}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
    </>
  );
};

export default Navbar;
