import { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { ThemeToggle } from "../components/ThemeToggle";

const BREAKING_DISPATCHES = [
  {
    desk: "MARKETS",
    headline:
      "Global Sovereign Yields Steady as Central Banks Signal Measured Q4 Liquidity Path",
  },
  {
    desk: "TECH ANTITRUST",
    headline:
      "Silicon Valley Awaits Landmark Cross-Border Compute & Cloud Antitrust Ruling",
  },
  {
    desk: "CLIMATE SUMMIT",
    headline:
      "150 Nations Ratify Binding Industrial Carbon Ledger & Grid Storage Compact",
  },
  {
    desk: "MARS DISPATCH",
    headline:
      "Jezero Crater Core Telemetry Confirms Ancient Subsurface Mineral Stratification",
  },
];

const MASTHEAD_SECTIONS = [
  "Latest",
  "Live Updates",
  "Politics",
  "Technology",
  "Design",
  "Business",
  "Culture",
  "Opinion",
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function evaluatePassword(password) {
  const checks = [
    { key: "length", label: "8+ chars", met: password.length >= 8 },
    { key: "upper", label: "A-Z", met: /[A-Z]/.test(password) },
    { key: "lower", label: "a-z", met: /[a-z]/.test(password) },
    { key: "number", label: "0-9", met: /[0-9]/.test(password) },
    { key: "symbol", label: "Symbol", met: /[^A-Za-z0-9]/.test(password) },
  ];

  const passedCount = checks.filter((item) => item.met).length;

  if (!password) {
    return {
      checks,
      passedCount: 0,
      isFortified: false,
      label: "Inactive",
      labelClass: "text-muted-slate",
      activeSegments: 0,
      segmentClass: "bg-well-border",
    };
  }

  if (passedCount <= 2) {
    return {
      checks,
      passedCount,
      isFortified: false,
      label: "Weak",
      labelClass: "text-crimson-hover",
      activeSegments: 1,
      segmentClass: "bg-crimson shadow-[0_0_10px_rgba(225,29,72,0.5)]",
    };
  }

  if (passedCount === 3) {
    return {
      checks,
      passedCount,
      isFortified: false,
      label: "Moderate",
      labelClass: "text-amber",
      activeSegments: 2,
      segmentClass: "bg-amber shadow-[0_0_10px_rgba(245,158,11,0.45)]",
    };
  }

  if (passedCount === 4) {
    return {
      checks,
      passedCount,
      isFortified: false,
      label: "Strong",
      labelClass: "text-cyan",
      activeSegments: 3,
      segmentClass: "bg-cyan shadow-[0_0_10px_rgba(56,189,248,0.45)]",
    };
  }

  return {
    checks,
    passedCount,
    isFortified: true,
    label: "Fortified",
    labelClass: "text-emerald",
    activeSegments: 4,
    segmentClass: "bg-emerald shadow-[0_0_12px_rgba(16,185,129,0.5)]",
  };
}

export default function Signup() {
  const { register } = useAuth();
  const { isLight } = useTheme();
  const navigate = useNavigate();
  const formSectionRef = useRef(null);

  const [tier, setTier] = useState("paid"); // 'free' | 'paid'
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [searchActive, setSearchActive] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchNotice, setSearchNotice] = useState(null);
  const [activeSection, setActiveSection] = useState("Latest");
  const [oauthNotice, setOauthNotice] = useState(null);

  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordStatus = useMemo(() => evaluatePassword(password), [password]);

  function handleSectionClick(section) {
    setActiveSection(section);
    formSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    if (!searchQuery.trim()) {
      setSearchNotice(
        "Enter a topic, bureau, or archive year to query the night wire.",
      );
      return;
    }
    setSearchNotice(
      `Archive query "${searchQuery.trim()}" queued — complete reader registration below to unlock full dispatches.`,
    );
  }

  function handleOAuthPreview() {
    setOauthNotice(
      "OAuth single sign-on is currently in preview — please register with email dispatch below.",
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      setError("Please enter your full name (between 2 and 80 characters).");
      return;
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError("Please provide a valid email address for dispatch delivery.");
      return;
    }

    if (!passwordStatus.isFortified) {
      const missing = passwordStatus.checks
        .filter((item) => !item.met)
        .map((item) => item.label)
        .join(", ");
      setError(
        `Password must satisfy all security criteria. Missing: ${missing}.`,
      );
      return;
    }

    setIsSubmitting(true);

    try {
      await register({
        name: trimmedName,
        email: trimmedEmail,
        password,
      });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create account. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="relative min-h-screen bg-obsidian text-ivory font-body overflow-x-hidden flex flex-col">
      {/* Ambient Broadsheet Background Layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 newsprint-grid opacity-75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 ambient-glow"
      />

      {/* 1. Seamless Dual-Track Breaking Wire Bar */}
      <div
        role="region"
        aria-label="Live breaking news wire"
        className="relative z-50 wire-bar-surface border-b border-crimson/35"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-10 flex items-center gap-4 overflow-hidden">
          <div className="flex items-center gap-2.5 shrink-0 pr-3 border-r border-hairline-strong">
            <span className="inline-flex items-center gap-1.5 font-label text-[11px] font-bold uppercase tracking-[0.14em] text-crimson-hover">
              <span className="w-2 h-2 rounded-full bg-crimson animate-live-pulse" />
              LIVE WIRE
            </span>
            <span className="hidden sm:inline-block bg-crimson text-on-crimson px-2 py-0.5 font-label text-[10px] font-bold uppercase tracking-[0.12em]">
              Breaking News
            </span>
          </div>

          <div className="ticker-track relative flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_3%,black_97%,transparent)]">
            <div className="flex w-max animate-marquee items-center">
              {[0, 1].map((copyIdx) => (
                <div key={copyIdx} className="flex items-center shrink-0">
                  {BREAKING_DISPATCHES.map((item) => (
                    <span
                      key={`${copyIdx}-${item.desk}`}
                      className="inline-flex items-center gap-2.5 pr-10 whitespace-nowrap font-label text-[12px] tracking-[0.03em] text-ivory/90"
                    >
                      <span className="text-crimson-hover font-bold uppercase tracking-[0.1em]">
                        [{item.desk}]
                      </span>
                      <span>{item.headline}</span>
                      <span
                        aria-hidden="true"
                        className="text-muted-slate pl-4"
                      >
                        ◆
                      </span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Sticky Broadsheet Masthead */}
      <header className="sticky top-0 z-40 bg-obsidian/90 backdrop-blur-md border-b border-hairline animate-slide-down">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-4 pb-3">
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <Link
                to="/signup"
                className="font-headline text-[22px] sm:text-[34px] lg:text-[40px] font-extrabold tracking-[-0.02em] text-ivory hover:text-ivory/90 transition-colors truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                TimesNow
              </Link>
              <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 border border-crimson/40 bg-crimson/10 font-label text-[10px] font-bold uppercase tracking-[0.14em] text-crimson-hover shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-crimson animate-live-pulse" />
                {isLight ? "Morning Edition" : "Night Edition"}
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              <button
                type="button"
                aria-label={
                  searchActive
                    ? "Close dispatch search"
                    : "Open dispatch search"
                }
                aria-expanded={searchActive}
                aria-controls="masthead-search-drawer"
                onClick={() => {
                  setSearchActive((prev) => !prev);
                  setSearchNotice(null);
                }}
                className={`min-h-[38px] sm:min-h-[40px] w-[38px] sm:w-[40px] flex items-center justify-center border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan ${
                  searchActive
                    ? "border-cyan/60 bg-cyan/10 text-cyan"
                    : "border-hairline-strong bg-carbon text-ash hover:text-ivory hover:border-cyan/50"
                }`}
              >
                <span className="material-symbols-outlined text-[19px]">
                  {searchActive ? "close" : "search"}
                </span>
              </button>

              <ThemeToggle />

              <Link
                to="/signin"
                className="min-h-[38px] sm:min-h-[40px] inline-flex items-center font-label text-[10px] sm:text-[12px] font-bold uppercase tracking-[0.08em] sm:tracking-[0.12em] text-ash hover:text-ivory transition-colors px-2 sm:px-3 py-1.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                Sign In
              </Link>

              <Link
                to="/signup"
                aria-current="page"
                className="min-h-[38px] sm:min-h-[40px] inline-flex items-center bg-crimson hover:bg-crimson-hover text-on-crimson font-label text-[10px] sm:text-[12px] font-bold uppercase tracking-[0.08em] sm:tracking-[0.14em] px-2.5 sm:px-5 py-1.5 sm:py-2 border border-crimson-hover/40 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                Sign Up
              </Link>
            </div>
          </div>

          {/* Collapsible Quick-Search Drawer */}
          <div
            id="masthead-search-drawer"
            className={`grid transition-all duration-300 ease-out ${
              searchActive
                ? "grid-rows-[1fr] opacity-100 mt-3"
                : "grid-rows-[0fr] opacity-0 mt-0"
            }`}
          >
            <div className="overflow-hidden">
              <form
                onSubmit={handleSearchSubmit}
                className="flex flex-col sm:flex-row gap-2 pb-2"
              >
                <div className="relative flex-1">
                  <span className="material-symbols-outlined text-[18px] text-muted-slate absolute left-3.5 top-1/2 -translate-y-1/2">
                    manage_search
                  </span>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search 140-year archive, bureaus, or live dispatches..."
                    className="w-full bg-well border border-well-border focus:border-cyan text-ivory placeholder:text-muted-slate font-body text-[14px] pl-10 pr-4 py-2.5 outline-none transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-graphite hover:bg-tint-hover border border-hairline-strong font-label text-[11px] font-bold uppercase tracking-[0.12em] text-ivory transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                >
                  Query Wire
                </button>
              </form>
              {searchNotice && (
                <p className="font-label text-[12px] text-cyan pb-2">
                  {searchNotice}
                </p>
              )}
            </div>
          </div>

          {/* Section Navigation Row */}
          <nav
            aria-label="News sections"
            className="flex items-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar pt-3 mt-2 border-t border-hairline pr-8 sm:pr-0 [mask-image:linear-gradient(to_right,black_88%,transparent)] sm:[mask-image:none]"
          >
            {MASTHEAD_SECTIONS.map((section) => {
              const isSelected = activeSection === section;
              return (
                <button
                  key={section}
                  type="button"
                  onClick={() => handleSectionClick(section)}
                  className={`relative font-label text-[11px] font-bold uppercase tracking-[0.14em] whitespace-nowrap pb-1.5 transition-colors cursor-pointer after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-full after:bg-cyan after:origin-left after:transition-transform after:duration-200 ${
                    isSelected
                      ? "text-ivory after:scale-x-100"
                      : "text-ash hover:text-ivory after:scale-x-0 hover:after:scale-x-100"
                  }`}
                >
                  {section}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* 3. Main 12-Column Asymmetric Grid */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column (7 Cols — Registration Flow) */}
          <section
            ref={formSectionRef}
            aria-labelledby="signup-heading"
            className="lg:col-span-7 flex flex-col"
          >
            {/* Overline & Title */}
            <div
              className="flex flex-wrap items-center gap-2.5 mb-3 animate-fade-up"
              style={{ animationDelay: "60ms" }}
            >
              <span className="w-2.5 h-2.5 bg-crimson animate-live-pulse inline-block" />
              <span className="font-label text-[12px] font-bold uppercase tracking-[0.14em] text-crimson-hover">
                Reader Membership
              </span>
              <span
                aria-hidden="true"
                className="text-muted-slate font-label text-[12px]"
              >
                /
              </span>
              <span className="font-label text-[12px] font-semibold uppercase tracking-[0.1em] text-ash">
                Vol. CXIV • {isLight ? "Morning Edition" : "Night Edition"}
              </span>
            </div>

            <h1
              id="signup-heading"
              className="font-headline text-[36px] sm:text-[46px] font-extrabold text-ivory tracking-[-0.02em] leading-[1.08] mb-3 animate-fade-up"
              style={{ animationDelay: "120ms" }}
            >
              Join TimesNow
            </h1>

            <p
              className="font-body text-[16px] sm:text-[17px] text-ash max-w-xl leading-7 mb-8 animate-fade-up"
              style={{ animationDelay: "180ms" }}
            >
              Select a membership to start reading, or create a free reader
              account. Unbiased, architectural journalism delivered at digital
              speed.
            </p>

            {/* 2-Column Interactive Tier Cards */}
            <div
              role="radiogroup"
              aria-label="Membership tier"
              className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-7 animate-fade-up"
              style={{ animationDelay: "240ms" }}
            >
              {/* Free Reader Card */}
              <label
                className={`group relative cursor-pointer p-6 border transition-all duration-200 flex flex-col justify-between ${
                  tier === "free"
                    ? "bg-graphite border-cyan/80 shadow-[0_0_28px_-10px_rgba(56,189,248,0.45)] -translate-y-0.5"
                    : "bg-carbon border-hairline hover:border-hairline-strong hover:bg-graphite/60"
                }`}
              >
                <input
                  type="radio"
                  name="membership_tier"
                  value="free"
                  checked={tier === "free"}
                  onChange={() => setTier("free")}
                  className="sr-only"
                />
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <span className="font-label text-[11px] font-bold uppercase tracking-[0.12em] text-ash">
                      Standard Access
                    </span>
                    <span
                      className={`w-5 h-5 flex items-center justify-center border transition-all duration-200 ${
                        tier === "free"
                          ? "bg-cyan border-cyan text-obsidian animate-badge-pop"
                          : "bg-well border-well-border text-transparent"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px] font-bold">
                        check
                      </span>
                    </span>
                  </div>

                  <div className="mb-2 flex items-baseline gap-1.5">
                    <span className="font-headline text-[28px] font-extrabold text-ivory leading-none">
                      $0
                    </span>
                    <span className="font-label text-[12px] uppercase tracking-[0.08em] text-ash">
                      / forever
                    </span>
                  </div>

                  <h2 className="font-headline text-[19px] font-bold text-ivory mb-1.5">
                    Free Reader
                  </h2>

                  <p className="font-body text-[14px] leading-relaxed text-ash mb-5">
                    Essential monthly dispatches and curated morning briefing
                    newsletters.
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-hairline text-ivory/90">
                  <span className="material-symbols-outlined text-[16px] text-cyan">
                    mark_email_read
                  </span>
                  <span className="font-label text-[12px] font-medium tracking-[0.04em]">
                    Daily Morning Briefing
                  </span>
                </div>
              </label>

              {/* All-Access Digital Card */}
              <label
                className={`group relative cursor-pointer p-6 border transition-all duration-200 flex flex-col justify-between ${
                  tier === "paid"
                    ? "bg-graphite border-crimson shadow-[0_0_32px_-10px_rgba(225,29,72,0.5)] -translate-y-0.5"
                    : "bg-carbon border-hairline hover:border-crimson/45 hover:bg-graphite/60"
                }`}
              >
                <span className="absolute -top-3 right-4 bg-crimson text-on-crimson px-2.5 py-0.5 font-label text-[10px] font-bold uppercase tracking-[0.14em] shadow-sm">
                  Limited Promo
                </span>
                <input
                  type="radio"
                  name="membership_tier"
                  value="paid"
                  checked={tier === "paid"}
                  onChange={() => setTier("paid")}
                  className="sr-only"
                />
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <span className="font-label text-[11px] font-bold uppercase tracking-[0.12em] text-cyan">
                      Recommended
                    </span>
                    <span
                      className={`w-5 h-5 flex items-center justify-center border transition-all duration-200 ${
                        tier === "paid"
                          ? "bg-crimson border-crimson text-on-crimson animate-badge-pop"
                          : "bg-well border-well-border text-transparent"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px] font-bold">
                        check
                      </span>
                    </span>
                  </div>

                  <div className="mb-2 flex items-baseline gap-2">
                    <span className="font-headline text-[28px] font-extrabold text-ivory leading-none">
                      $4
                    </span>
                    <span className="font-label text-[12px] uppercase tracking-[0.08em] text-ash">
                      / month
                    </span>
                    <span className="font-label text-[11px] text-muted-slate line-through decoration-crimson">
                      $16/mo
                    </span>
                  </div>

                  <h2 className="font-headline text-[19px] font-bold text-ivory mb-1.5">
                    All-Access Digital
                  </h2>

                  <p className="font-body text-[14px] leading-relaxed text-ash mb-5">
                    Unlimited investigative reporting, 140-year historic archive
                    &amp; live tickers.
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-hairline text-ivory/90">
                  <span className="material-symbols-outlined text-[16px] text-crimson-hover">
                    bolt
                  </span>
                  <span className="font-label text-[12px] font-medium tracking-[0.04em]">
                    Live Room &amp; Priority Audio
                  </span>
                </div>
              </label>
            </div>

            {/* Quick OAuth Row */}
            <div
              className="space-y-3 mb-7 animate-fade-up"
              style={{ animationDelay: "300ms" }}
            >
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleOAuthPreview}
                  className="flex-1 flex items-center justify-center gap-3 py-3.5 px-4 bg-carbon/90 hover:bg-graphite border border-hairline-strong hover:border-cyan/50 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                >
                  <svg
                    className="w-4 h-4 shrink-0"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.4 9 5 12 5z"
                      fill="#EA4335"
                    />
                    <path
                      d="M23.5 12.3c0-.8-.1-1.7-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z"
                      fill="#4285F4"
                    />
                    <path
                      d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.8s.2-2.1.4-2.8L1.9 6.3C.7 8.7 0 10.3 0 12s.7 3.3 1.9 5.7l3.7-2.9z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2-6.4-4.8L1.9 16.4C3.7 20.1 7.5 23 12 23z"
                      fill="#34A853"
                    />
                  </svg>
                  <span className="font-label text-[12px] font-bold uppercase tracking-[0.1em] text-ivory">
                    Continue with Google
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleOAuthPreview}
                  className="flex-1 flex items-center justify-center gap-3 py-3.5 px-4 bg-carbon/90 hover:bg-graphite border border-hairline-strong hover:border-cyan/50 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                >
                  <svg
                    className="w-4 h-4 shrink-0 fill-ivory"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.61-.75 1.04-1.8 0.92-2.85-.92.04-2.02.62-2.66 1.37-.56.65-1.06 1.71-.93 2.72 1.03.08 2.06-.5 2.67-1.24z" />
                  </svg>
                  <span className="font-label text-[12px] font-bold uppercase tracking-[0.1em] text-ivory">
                    Continue with Apple
                  </span>
                </button>
              </div>

              {oauthNotice && (
                <div
                  role="status"
                  className="flex items-center justify-between gap-3 px-4 py-2.5 bg-carbon border border-cyan/30 text-cyan font-body text-[13px]"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-[17px] shrink-0">
                      info
                    </span>
                    <span>{oauthNotice}</span>
                  </div>
                  <button
                    type="button"
                    aria-label="Dismiss OAuth notice"
                    onClick={() => setOauthNotice(null)}
                    className="text-ash hover:text-ivory cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      close
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Divider */}
            <div
              className="relative flex items-center justify-center mb-7 animate-fade-up"
              style={{ animationDelay: "340ms" }}
            >
              <div className="w-full h-px bg-hairline" />
              <span className="absolute bg-obsidian px-4 font-label text-[11px] font-bold uppercase tracking-[0.16em] text-muted-slate whitespace-nowrap">
                Or with email dispatch
              </span>
            </div>

            {/* Registration Form */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col space-y-5 animate-fade-up"
              style={{ animationDelay: "400ms" }}
            >
              {/* Full Name */}
              <div className="flex flex-col space-y-2">
                <div className="flex justify-between items-center gap-2">
                  <label
                    htmlFor="fullName"
                    className="font-label text-[12px] font-bold uppercase tracking-[0.1em] text-ivory"
                  >
                    Full Name
                  </label>
                  <span className="font-label text-[11px] font-medium text-muted-slate">
                    For editorial accreditation
                  </span>
                </div>
                <input
                  id="fullName"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Alistair Vance"
                  className="w-full bg-well text-ivory placeholder:text-muted-slate font-body text-[16px] px-4 py-3.5 border border-well-border outline-none transition-all duration-200 focus:border-cyan focus:ring-2 focus:ring-cyan/20"
                />
              </div>

              {/* Work or Personal Email */}
              <div className="flex flex-col space-y-2">
                <div className="flex justify-between items-center gap-2">
                  <label
                    htmlFor="email"
                    className="font-label text-[12px] font-bold uppercase tracking-[0.1em] text-ivory"
                  >
                    Work or Personal Email
                  </label>
                  <span className="font-label text-[11px] font-medium text-muted-slate">
                    Primary dispatch address
                  </span>
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@organization.com"
                  className="w-full bg-well text-ivory placeholder:text-muted-slate font-body text-[16px] px-4 py-3.5 border border-well-border outline-none transition-all duration-200 focus:border-cyan focus:ring-2 focus:ring-cyan/20"
                />
              </div>

              {/* Password + Live Fortification Meter */}
              <div className="flex flex-col space-y-2">
                <div className="flex justify-between items-center gap-2">
                  <label
                    htmlFor="password"
                    className="font-label text-[12px] font-bold uppercase tracking-[0.1em] text-ivory"
                  >
                    Create Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 font-label text-[11px] font-bold uppercase tracking-[0.1em] text-cyan hover:text-ivory transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px]">
                      {showPassword ? "visibility_off" : "visibility"}
                    </span>
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 chars, mixed case, number & symbol"
                  className="w-full bg-well text-ivory placeholder:text-muted-slate font-body text-[16px] px-4 py-3.5 border border-well-border outline-none transition-all duration-200 focus:border-crimson focus:ring-2 focus:ring-crimson/20"
                />

                {/* 4-Segment Progress Bar */}
                <div className="pt-1.5">
                  <div className="grid grid-cols-4 gap-1.5 h-1.5 w-full">
                    {[0, 1, 2, 3].map((segmentIndex) => {
                      const isLit =
                        segmentIndex < passwordStatus.activeSegments;
                      return (
                        <div
                          key={segmentIndex}
                          className={`h-full transition-all duration-300 ${
                            isLit
                              ? passwordStatus.segmentClass
                              : "bg-well-border/70"
                          }`}
                        />
                      );
                    })}
                  </div>

                  <div className="flex justify-between items-center mt-2">
                    <span className="font-label text-[11px] uppercase tracking-[0.1em] text-ash">
                      Fortification:{" "}
                      <span
                        className={`font-bold ${passwordStatus.labelClass}`}
                      >
                        {passwordStatus.label}
                      </span>
                    </span>
                    <span className="font-label text-[11px] font-semibold text-muted-slate tracking-[0.06em]">
                      {passwordStatus.passedCount}/5 Criteria
                    </span>
                  </div>

                  {/* 5 Live Requirement Pills */}
                  <div
                    className="flex flex-wrap gap-2 mt-3"
                    aria-label="Password requirements"
                  >
                    {passwordStatus.checks.map((item) => (
                      <span
                        key={item.key}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 border font-label text-[11px] font-semibold tracking-[0.04em] transition-all duration-200 ${
                          item.met
                            ? "border-emerald/50 bg-emerald/10 text-emerald"
                            : "border-hairline bg-carbon text-muted-slate"
                        }`}
                      >
                        <span className="material-symbols-outlined text-[13px]">
                          {item.met ? "check_circle" : "radio_button_unchecked"}
                        </span>
                        {item.label}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Terms Agreement Notice */}
              <div className="p-4 bg-carbon border border-hairline flex items-start gap-3">
                <span className="material-symbols-outlined text-cyan text-[20px] shrink-0 mt-0.5">
                  verified_user
                </span>
                <p className="font-body text-[13px] sm:text-[14px] leading-relaxed text-ash">
                  By continuing, you agree to the{" "}
                  <span className="text-ivory font-medium">
                    TimesNow
                  </span>{" "}
                  Terms of Service and Privacy Policy. Recurring memberships can
                  be canceled at any time with one click.
                </p>
              </div>

              {/* Inline Error Banner */}
              {error && (
                <div
                  role="alert"
                  className="p-4 bg-crimson/10 border border-crimson/50 border-l-4 border-l-crimson flex items-start gap-3"
                >
                  <span className="material-symbols-outlined text-crimson-hover text-[20px] shrink-0 mt-0.5">
                    error
                  </span>
                  <p className="font-body text-[14px] leading-relaxed text-ivory">
                    {error}
                  </p>
                </div>
              )}

              {/* Primary Submit Button with Sheen Sweep */}
              <button
                type="submit"
                disabled={isSubmitting}
                className={`group relative overflow-hidden w-full py-4 px-6 font-label text-[12px] font-bold uppercase tracking-[0.14em] transition-all duration-200 flex items-center justify-center gap-3 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian ${
                  tier === "paid"
                    ? "bg-crimson hover:bg-crimson-hover text-on-crimson shadow-[0_10px_30px_-10px_rgba(225,29,72,0.5)]"
                    : "bg-ivory hover:bg-ivory/90 text-obsidian shadow-[0_10px_28px_-12px_rgba(20,23,31,0.28)]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-[320%]"
                />
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    <span>Securing Reader Pass...</span>
                  </>
                ) : (
                  <>
                    <span>
                      {tier === "free"
                        ? "Create Free Account"
                        : "Activate All-Access ($4/mo)"}
                    </span>
                    <span className="material-symbols-outlined text-[18px] transition-transform duration-200 group-hover:translate-x-1">
                      arrow_forward
                    </span>
                  </>
                )}
              </button>

              {/* Sign-in Switch */}
              <div className="text-center pt-2 pb-4">
                <p className="font-body text-[15px] text-ash">
                  Already have an account?{" "}
                  <Link
                    to="/signin"
                    className="font-headline text-[16px] font-bold text-ivory underline decoration-crimson decoration-2 underline-offset-4 hover:text-crimson-hover transition-colors ml-1"
                  >
                    Sign in
                  </Link>
                </p>
              </div>
            </form>
          </section>

          {/* Right Column (5 Cols — Nocturnal Editorial Dossier) */}
          <aside
            aria-label="Editorial credentials and member privileges"
            className="lg:col-span-5 flex flex-col space-y-6 lg:pl-4 animate-slide-in-right"
          >
            {/* Independent Dispatch Quote Card */}
            <div className="relative bg-carbon border border-hairline p-7 sm:p-8 overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute top-0 left-0 w-1 h-full bg-crimson"
              />
              <span className="font-label text-[11px] font-bold uppercase tracking-[0.16em] text-crimson-hover block mb-4">
                Independent Dispatch
              </span>
              <blockquote className="font-headline text-[23px] sm:text-[25px] font-bold text-ivory leading-[1.24] mb-5">
                “Over 2.4 million readers rely on TimesNow for unbiased,
                real-time global reporting.”
              </blockquote>
              <p className="font-body text-[15px] text-ash leading-relaxed mb-6">
                Founded on unyielding editorial independence and rigorous data
                verification, TimesNow cuts through algorithmic noise
                with architectural clarity and decisive reporting.
              </p>

              {/* 2-Column Stat Callouts */}
              <div className="grid grid-cols-2 gap-4 py-5 border-y border-hairline mb-6">
                <div>
                  <div className="font-headline text-[32px] font-extrabold text-ivory tracking-tight leading-none mb-1.5">
                    140<span className="text-crimson">+</span>
                  </div>
                  <div className="font-label text-[11px] font-bold uppercase tracking-[0.1em] text-ash">
                    Years of Integrity
                  </div>
                </div>
                <div className="pl-4 border-l border-hairline">
                  <div className="font-headline text-[32px] font-extrabold text-ivory tracking-tight leading-none mb-1.5">
                    62
                  </div>
                  <div className="font-label text-[11px] font-bold uppercase tracking-[0.1em] text-ash">
                    Global Bureaus
                  </div>
                </div>
              </div>

              {/* Elena Rostova Byline */}
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full overflow-hidden bg-graphite border border-hairline-strong ring-2 ring-crimson/30 shrink-0">
                  <img
                    src="/images/editor-elena.png"
                    alt="Elena Rostova, Executive Editor"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="font-headline text-[17px] font-bold text-ivory">
                    Elena Rostova
                  </span>
                  <span className="font-label text-[11px] font-bold uppercase tracking-[0.1em] text-ash">
                    Executive Editor, TimesNow
                  </span>
                </div>
              </div>
            </div>

            {/* Newsroom Live Pulse Card */}
            <div className="group bg-carbon border border-hairline p-6">
              <div className="relative w-full h-48 mb-5 overflow-hidden bg-well border border-hairline">
                <img
                  src="/images/newsroom-night.png"
                  alt="TimesNow midnight investigative newsroom floor"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07080B]/95 via-[#07080B]/40 to-transparent flex items-end justify-between p-4">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E11D48] animate-live-pulse" />
                    <span className="font-label text-[11px] font-bold uppercase tracking-[0.14em] text-[#F4F1EA]">
                      Newsroom Live Dispatch Active
                    </span>
                  </div>
                  <span className="font-label text-[10px] font-semibold uppercase tracking-[0.12em] text-[#38BDF8]">
                    NYC • LDN • TYO
                  </span>
                </div>
              </div>

              <h3 className="font-headline text-[19px] font-bold text-ivory mb-3">
                Member Privileges
              </h3>
              <ul className="space-y-3 font-body text-[14px] sm:text-[15px] text-ash">
                <li className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-[18px] text-cyan shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <span>
                    Zero algorithmic feeds or sponsored advertorial noise.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-[18px] text-cyan shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <span>
                    Offline sync &amp; morning audio narration briefs.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-[18px] text-cyan shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <span>
                    Unrestricted access to the 1884–Present Digital Archives.
                  </span>
                </li>
              </ul>
            </div>

            {/* Editorial Guarantee Stamp */}
            <div className="p-4 bg-graphite/80 border border-hairline flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-cyan text-[22px]">
                  policy
                </span>
                <span className="font-label text-[12px] font-bold uppercase tracking-[0.12em] text-ivory">
                  TimesNow Reader Compact
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 font-label text-[11px] font-bold uppercase tracking-[0.1em] text-emerald">
                <span className="material-symbols-outlined text-[14px]">
                  lock
                </span>
                TLS 1.3 Encrypted
              </span>
            </div>
          </aside>
        </div>
      </main>

      {/* 4. Broadsheet Editorial Footer */}
      <footer className="relative z-10 bg-carbon/80 border-t border-hairline mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 flex flex-col items-center text-center">
          <Link
            to="/signup"
            className="font-headline text-[30px] sm:text-[48px] font-extrabold tracking-[-0.02em] text-ivory mb-8 hover:text-ivory/90 transition-colors"
          >
            TimesNow
          </Link>

          <div className="flex flex-wrap justify-center gap-x-8 gap-y-3 mb-8">
            <Link
              to="/signin"
              className="font-label text-[12px] font-bold uppercase tracking-[0.12em] text-ash hover:text-crimson-hover transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="font-label text-[12px] font-bold uppercase tracking-[0.12em] text-ivory underline decoration-crimson underline-offset-4"
            >
              Sign Up
            </Link>
            {[
              "About Us",
              "Masthead",
              "Privacy Policy",
              "Terms of Service",
              "1884 Archive",
              "Contact",
            ].map((label) => (
              <button
                key={label}
                type="button"
                onClick={() =>
                  formSectionRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  })
                }
                className="font-label text-[12px] font-bold uppercase tracking-[0.12em] text-ash hover:text-ivory transition-colors cursor-pointer"
              >
                {label}
              </button>
            ))}
          </div>

          <p className="font-label text-[12px] tracking-[0.06em] text-muted-slate">
            © 2026 TimesNow. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
