import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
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

const TONIGHTS_BRIEFINGS = [
  {
    id: "geopolitics",
    bureau: "GEOPOLITICS",
    timestamp: "02:40 UTC",
    readTime: "6 min read",
    headline: "Red Sea Freight Corridors Stabilize Under Joint Maritime Protocol",
  },
  {
    id: "markets",
    bureau: "MARKETS",
    timestamp: "02:15 UTC",
    readTime: "4 min read",
    headline:
      "Tokyo & Frankfurt Yield Curves Diverge Ahead of Sovereign Auction",
  },
  {
    id: "tech-ai",
    bureau: "TECH & AI",
    timestamp: "01:50 UTC",
    readTime: "5 min read",
    headline:
      "Frontier Compute Consortium Publishes Open Hardware Telemetry Audit",
  },
];

const FOOTER_UTILITY_NOTES = {
  "About Us":
    "TimesNow delivers independent, nocturnal broadsheet reporting across 62 global bureaus.",
  Masthead:
    "Vol. CXIV • Night Edition — Edited in New York, London, and Tokyo under the TimesNow Reader Compact.",
  "Privacy Policy":
    "Zero third-party ad trackers. Sessions rely strictly on encrypted HttpOnly cookie refresh rotation.",
  "Terms of Service":
    "Subscriber credentials grant personal access to live dispatches and the 1884–Present digital archive.",
  "1884 Archive":
    "Sign in with your subscriber pass to query over 140 years of indexed broadsheets.",
  Contact:
    "Need press pass assistance? Reach the Night Desk Circulation team at desk@timesnow.news.",
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignIn() {
  const { login } = useAuth();
  const { isLight } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const formSectionRef = useRef(null);
  const emailInputRef = useRef(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [keepSession, setKeepSession] = useState(true);
  const [recoveryOpen, setRecoveryOpen] = useState(false);

  const [searchActive, setSearchActive] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchNotice, setSearchNotice] = useState(null);
  const [activeSection, setActiveSection] = useState("Latest");
  const [oauthNotice, setOauthNotice] = useState(null);
  const [deskNotice, setDeskNotice] = useState(null);

  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectPath = location.state?.from?.pathname;
  const hasProtectedRedirect = Boolean(redirectPath && redirectPath !== "/");

  function focusCredentialsForm(noticeMessage = null) {
    if (noticeMessage) {
      setDeskNotice(noticeMessage);
    }
    formSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
    emailInputRef.current?.focus({ preventScroll: true });
  }

  function handleSectionClick(section) {
    setActiveSection(section);
    focusCredentialsForm(
      `Section "${section}" selected — sign in below to unlock live ${section.toLowerCase()} dispatches.`,
    );
  }

  function handleBriefingClick(briefing) {
    focusCredentialsForm(
      `Authenticate your press pass to read "${briefing.headline}" (${briefing.bureau}).`,
    );
  }

  function handleFooterUtilityClick(label) {
    const message = FOOTER_UTILITY_NOTES[label];
    focusCredentialsForm(message);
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
      `Archive query "${searchQuery.trim()}" queued — sign in below to open matching dispatches.`,
    );
  }

  function handleOAuthPreview() {
    setOauthNotice(
      "OAuth single sign-on is currently in preview — please sign in with your registered email and password below.",
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError("Please enter a valid email address for your press pass.");
      return;
    }

    if (!password) {
      setError("Please enter your password to unlock your TimesNow session.");
      return;
    }

    setIsSubmitting(true);

    try {
      await login({ email: trimmedEmail, password });
      const from = location.state?.from?.pathname || "/dashboard";
      navigate(from, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to sign in. Please check your credentials and try again.",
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
                to="/signin"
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
                aria-current="page"
                className="min-h-[38px] sm:min-h-[40px] inline-flex items-center font-label text-[10px] sm:text-[12px] font-bold uppercase tracking-[0.08em] sm:tracking-[0.12em] text-ivory px-2.5 sm:px-3 py-1.5 bg-crimson/15 border border-crimson/55 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                Sign In
              </Link>

              <Link
                to="/signup"
                className="min-h-[38px] sm:min-h-[40px] inline-flex items-center bg-carbon hover:bg-graphite text-ivory font-label text-[10px] sm:text-[12px] font-bold uppercase tracking-[0.08em] sm:tracking-[0.14em] px-2.5 sm:px-5 py-1.5 sm:py-2 border border-hairline-strong hover:border-crimson/60 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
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
                  <span className="material-symbols-outlined text-[18px] text-ash absolute left-3.5 top-1/2 -translate-y-1/2">
                    manage_search
                  </span>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search 140-year archive, bureaus, or live dispatches..."
                    className="w-full bg-well border border-well-border focus:border-cyan focus-visible:outline-none text-ivory placeholder:text-muted-slate font-body text-[14px] pl-10 pr-4 py-2.5 transition-colors"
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
                <p role="status" className="font-label text-[12px] text-cyan pb-2">
                  {searchNotice}
                </p>
              )}
            </div>
          </div>

          {/* Section Navigation Row with Narrow-Viewport Right-Edge Fade Mask */}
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
                  className={`relative font-label text-[11px] font-bold uppercase tracking-[0.14em] whitespace-nowrap pb-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-full after:bg-cyan after:origin-left after:transition-transform after:duration-200 ${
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
          {/* Left Column (6 Cols — Subscriber Credentials) */}
          <section
            ref={formSectionRef}
            aria-labelledby="signin-heading"
            className="lg:col-span-6 flex flex-col lg:pr-4"
          >
            {/* Overline & Title */}
            <div
              className="flex flex-wrap items-center gap-2.5 mb-3 animate-fade-up"
              style={{ animationDelay: "60ms" }}
            >
              <span className="w-2.5 h-2.5 bg-crimson animate-live-pulse inline-block" />
              <span className="font-label text-[12px] font-bold uppercase tracking-[0.14em] text-crimson-hover">
                Subscriber Press Pass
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
              id="signin-heading"
              className="font-headline text-[36px] sm:text-[46px] font-extrabold text-ivory tracking-[-0.02em] leading-[1.08] mb-3 animate-fade-up"
              style={{ animationDelay: "120ms" }}
            >
              Sign in to TimesNow
            </h1>

            <p
              className="font-body text-[16px] sm:text-[17px] text-ash max-w-xl leading-7 mb-7 animate-fade-up"
              style={{ animationDelay: "180ms" }}
            >
              Unlock live global dispatches, saved briefings, and full access to
              the 1884–Present digital archive.
            </p>

            {/* Protected Route Redirect Strip */}
            {hasProtectedRedirect && (
              <div
                role="status"
                className="mb-6 p-3.5 bg-cyan/[0.08] border border-cyan/35 border-l-4 border-l-cyan flex items-start gap-3 animate-fade-up"
                style={{ animationDelay: "210ms" }}
              >
                <span className="material-symbols-outlined text-cyan text-[20px] shrink-0 mt-0.5">
                  route
                </span>
                <p className="font-body text-[13px] sm:text-[14px] leading-relaxed text-ivory">
                  You are signing in to access{" "}
                  <span className="font-label text-[12px] font-semibold text-cyan bg-well px-1.5 py-0.5 border border-cyan/30">
                    {redirectPath}
                  </span>
                  . Authenticate your pass to continue.
                </p>
              </div>
            )}

            {/* Contextual Desk / Section Notice */}
            {deskNotice && (
              <div
                role="status"
                className="mb-6 flex items-center justify-between gap-3 px-4 py-2.5 bg-carbon border border-cyan/30 text-cyan font-body text-[13px]"
              >
                <div className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-[17px] shrink-0">
                    bolt
                  </span>
                  <span>{deskNotice}</span>
                </div>
                <button
                  type="button"
                  aria-label="Dismiss desk notice"
                  onClick={() => setDeskNotice(null)}
                  className="text-ash hover:text-ivory cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    close
                  </span>
                </button>
              </div>
            )}

            {/* Quick OAuth Row */}
            <div
              className="space-y-3 mb-7 animate-fade-up"
              style={{ animationDelay: "240ms" }}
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
                    className="text-ash hover:text-ivory cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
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
              style={{ animationDelay: "280ms" }}
            >
              <div className="w-full h-px bg-hairline" />
              <span className="absolute bg-obsidian px-4 font-label text-[11px] font-bold uppercase tracking-[0.16em] text-ash whitespace-nowrap">
                Or with email credentials
              </span>
            </div>

            {/* Sign In Form */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col space-y-5 animate-fade-up"
              style={{ animationDelay: "340ms" }}
            >
              {/* Email */}
              <div className="flex flex-col space-y-2">
                <div className="flex justify-between items-center gap-2">
                  <label
                    htmlFor="email"
                    className="font-label text-[12px] font-bold uppercase tracking-[0.1em] text-ivory"
                  >
                    Email Address
                  </label>
                  <span className="font-label text-[11px] font-medium text-ash">
                    Registered dispatch address
                  </span>
                </div>
                <input
                  ref={emailInputRef}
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

              {/* Password */}
              <div className="flex flex-col space-y-2">
                <div className="flex justify-between items-center gap-2">
                  <label
                    htmlFor="password"
                    className="font-label text-[12px] font-bold uppercase tracking-[0.1em] text-ivory"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 font-label text-[11px] font-bold uppercase tracking-[0.1em] text-cyan hover:text-ivory transition-colors cursor-pointer px-1.5 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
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
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your press pass password"
                  className="w-full bg-well text-ivory placeholder:text-muted-slate font-body text-[16px] px-4 py-3.5 border border-well-border outline-none transition-all duration-200 focus:border-crimson focus:ring-2 focus:ring-crimson/20"
                />
              </div>

              {/* Keep Session Active & Password Recovery Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
                <label
                  htmlFor="keep-session"
                  className="inline-flex items-center gap-2.5 cursor-pointer select-none group"
                >
                  <input
                    id="keep-session"
                    type="checkbox"
                    checked={keepSession}
                    onChange={(e) => setKeepSession(e.target.checked)}
                    className="sr-only peer"
                  />
                  <span
                    aria-hidden="true"
                    className={`w-4 h-4 flex items-center justify-center border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-cyan peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-obsidian ${
                      keepSession
                        ? "bg-cyan border-cyan text-obsidian"
                        : "bg-well border-well-border text-transparent group-hover:border-cyan/60"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[13px] font-bold">
                      check
                    </span>
                  </span>
                  <span className="font-label text-[12px] font-medium tracking-[0.04em] text-ash group-hover:text-ivory transition-colors">
                    Keep session active
                  </span>
                </label>

                <button
                  type="button"
                  aria-expanded={recoveryOpen}
                  aria-controls="password-recovery-drawer"
                  onClick={() => setRecoveryOpen((prev) => !prev)}
                  className="font-label text-[12px] font-bold uppercase tracking-[0.08em] text-cyan hover:text-ivory underline decoration-cyan/45 underline-offset-4 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                >
                  {recoveryOpen ? "Close recovery help" : "Forgot password?"}
                </button>
              </div>

              {/* Interactive Password Recovery Notice Drawer */}
              <div
                id="password-recovery-drawer"
                className={`grid transition-all duration-300 ease-out ${
                  recoveryOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0 pointer-events-none"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="p-4 bg-carbon border border-hairline border-l-4 border-l-cyan flex flex-col gap-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[18px] text-cyan">
                          key
                        </span>
                        <span className="font-label text-[11px] font-bold uppercase tracking-[0.12em] text-ivory">
                          Credential Recovery Protocol
                        </span>
                      </div>
                      <button
                        type="button"
                        aria-label="Close password recovery drawer"
                        onClick={() => setRecoveryOpen(false)}
                        className="text-ash hover:text-ivory cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          close
                        </span>
                      </button>
                    </div>
                    <p className="font-body text-[13px] leading-relaxed text-ash">
                      Self-service password resets are issued only to verified
                      press pass addresses. Contact the Night Desk Circulation
                      team at{" "}
                      <a
                        href="mailto:desk@timesnow.news?subject=TimesNow%20Password%20Reset"
                        className="text-cyan underline underline-offset-4 hover:text-ivory transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                      >
                        desk@timesnow.news
                      </a>{" "}
                      from your registered email for immediate re-verification.
                    </p>
                  </div>
                </div>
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
                className="group relative overflow-hidden w-full py-4 px-6 bg-crimson hover:bg-crimson-hover text-on-crimson font-label text-[12px] font-bold uppercase tracking-[0.14em] shadow-[0_10px_30px_-10px_rgba(225,29,72,0.5)] transition-all duration-200 flex items-center justify-center gap-3 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-[320%]"
                />
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    <span>Authenticating Pass...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to TimesNow</span>
                    <span className="material-symbols-outlined text-[18px] transition-transform duration-200 group-hover:translate-x-1">
                      arrow_forward
                    </span>
                  </>
                )}
              </button>

              {/* Sign-up Switch */}
              <div className="text-center pt-2 pb-2">
                <p className="font-body text-[15px] text-ash">
                  New to TimesNow?{" "}
                  <Link
                    to="/signup"
                    className="font-headline text-[16px] font-bold text-ivory underline decoration-crimson decoration-2 underline-offset-4 hover:text-crimson-hover transition-colors ml-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                  >
                    Create a reader pass
                  </Link>
                </p>
              </div>
            </form>
          </section>

          {/* Right Column (6 Cols — Nightly Desk & Edition Preview) */}
          <aside
            aria-label="Nightly desk and session integrity preview"
            className="lg:col-span-6 flex flex-col space-y-6 animate-slide-in-right"
          >
            {/* 1. Midnight Dispatch Visual Card */}
            <div className="group bg-carbon border border-hairline p-5 sm:p-6">
              <div className="relative w-full h-52 sm:h-60 mb-5 overflow-hidden bg-well border border-hairline">
                <img
                  src="/images/press-desk-night.png"
                  alt="TimesNow nocturnal reading desk with folded broadsheet and global wire telemetry monitor"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07080B]/95 via-[#07080B]/40 to-transparent flex items-end justify-between gap-3 p-4">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E11D48] animate-live-pulse shrink-0" />
                    <span className="font-label text-[11px] font-bold uppercase tracking-[0.14em] text-[#F4F1EA]">
                      NIGHT DESK ONLINE
                    </span>
                  </div>
                  <span className="font-label text-[10px] font-semibold uppercase tracking-[0.12em] text-[#38BDF8] whitespace-nowrap shrink-0">
                    NYC • LDN • TYO
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-hairline">
                <span className="font-label text-[11px] font-bold uppercase tracking-[0.16em] text-crimson-hover">
                  Tonight&apos;s Subscriber Briefings
                </span>
                <span className="font-label text-[11px] font-medium uppercase tracking-[0.08em] text-ash whitespace-nowrap">
                  3 Dispatches Ready
                </span>
              </div>

              <div className="divide-y divide-hairline">
                {TONIGHTS_BRIEFINGS.map((briefing) => (
                  <button
                    key={briefing.id}
                    type="button"
                    onClick={() => handleBriefingClick(briefing)}
                    className="group/row w-full text-left py-3.5 first:pt-1 last:pb-1 flex items-start justify-between gap-4 cursor-pointer transition-colors hover:bg-tint-hover px-2 -mx-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="font-label text-[10px] font-bold uppercase tracking-[0.12em] text-cyan">
                          {briefing.bureau}
                        </span>
                        <span
                          aria-hidden="true"
                          className="text-muted-slate text-[10px]"
                        >
                          •
                        </span>
                        <span className="font-label text-[10px] font-medium uppercase tracking-[0.08em] text-ash">
                          {briefing.timestamp}
                        </span>
                        <span
                          aria-hidden="true"
                          className="text-muted-slate text-[10px]"
                        >
                          •
                        </span>
                        <span className="font-label text-[10px] font-medium uppercase tracking-[0.08em] text-ash">
                          {briefing.readTime}
                        </span>
                      </div>
                      <h2 className="font-headline text-[16px] sm:text-[17px] font-bold text-ivory leading-snug group-hover/row:text-cyan transition-colors">
                        {briefing.headline}
                      </h2>
                    </div>

                    <span
                      aria-hidden="true"
                      className="mt-1 w-8 h-8 shrink-0 flex items-center justify-center border border-hairline bg-well text-ash group-hover/row:border-cyan/50 group-hover/row:text-cyan transition-all"
                    >
                      <span className="material-symbols-outlined text-[16px] group-hover/row:hidden">
                        lock
                      </span>
                      <span className="material-symbols-outlined text-[16px] hidden group-hover/row:inline">
                        lock_open
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Security & Session Integrity Card */}
            <div className="relative bg-carbon border border-hairline p-6 overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute top-0 left-0 w-1 h-full bg-cyan"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <span className="font-label text-[11px] font-bold uppercase tracking-[0.16em] text-cyan">
                  Security &amp; Session Integrity
                </span>
                <span className="inline-flex items-center gap-1.5 font-label text-[10px] font-bold uppercase tracking-[0.12em] text-emerald px-2 py-0.5 bg-emerald/10 border border-emerald/30">
                  <span className="material-symbols-outlined text-[13px]">
                    verified_user
                  </span>
                  Zero Trackers
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-hairline mb-4">
                <div>
                  <div className="font-headline text-[28px] sm:text-[32px] font-extrabold text-ivory tracking-tight leading-none mb-1.5">
                    1884
                  </div>
                  <div className="font-label text-[11px] font-bold uppercase tracking-[0.1em] text-ash">
                    Archive Access
                  </div>
                </div>
                <div className="pl-4 border-l border-hairline">
                  <div className="font-headline text-[28px] sm:text-[32px] font-extrabold text-ivory tracking-tight leading-none mb-1.5">
                    TLS 1.3
                  </div>
                  <div className="font-label text-[11px] font-bold uppercase tracking-[0.1em] text-ash">
                    Session Guard
                  </div>
                </div>
              </div>

              <p className="font-body text-[14px] leading-relaxed text-ash mb-4">
                Your reading session is isolated with encrypted HttpOnly cookie
                refresh rotation, strict same-origin token binding, and zero
                third-party advertising trackers.
              </p>

              <div className="pt-3 border-t border-hairline flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-cyan text-[18px]">
                    policy
                  </span>
                  <span className="font-label text-[11px] font-bold uppercase tracking-[0.12em] text-ivory">
                    TimesNow Reader Compact
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 font-label text-[11px] font-bold uppercase tracking-[0.1em] text-emerald">
                  <span className="material-symbols-outlined text-[14px]">
                    lock
                  </span>
                  Encrypted Pass
                </span>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* 4. Broadsheet Editorial Footer */}
      <footer className="relative z-10 bg-carbon/80 border-t border-hairline mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 flex flex-col items-center text-center">
          <Link
            to="/signin"
            className="font-headline text-[30px] sm:text-[48px] font-extrabold tracking-[-0.02em] text-ivory mb-8 hover:text-ivory/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
          >
            TimesNow
          </Link>

          <div className="flex flex-wrap justify-center gap-x-8 gap-y-3 mb-8">
            <Link
              to="/signin"
              aria-current="page"
              className="font-label text-[12px] font-bold uppercase tracking-[0.12em] text-ivory underline decoration-crimson underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="font-label text-[12px] font-bold uppercase tracking-[0.12em] text-ash hover:text-crimson-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
            >
              Sign Up
            </Link>
            {Object.keys(FOOTER_UTILITY_NOTES).map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => handleFooterUtilityClick(label)}
                className="font-label text-[12px] font-bold uppercase tracking-[0.12em] text-ash hover:text-ivory transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                {label}
              </button>
            ))}
          </div>

          <p className="font-label text-[12px] tracking-[0.06em] text-ash">
            © 2026 TimesNow. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
