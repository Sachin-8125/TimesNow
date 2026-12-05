import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ALL_DISPATCH_LOOKUP,
  BREAKING_WIRE_ITEMS,
  DISPATCHES,
  GLOBAL_BUREAUS,
  LEAD_DISPATCH,
  LIVE_NIGHT_WIRE,
  MASTHEAD_SECTIONS,
} from '../data/dispatches';
import { ArchiveAndPassStrip } from '../components/dashboard/ArchiveAndPassStrip';
import {
  ArrowDownwardIcon,
  ArrowForwardIcon,
  BookmarkAddedIcon,
  BookmarkAddIcon,
  BookmarkIcon,
  CloseIcon,
  LogoutIcon,
  ManageSearchIcon,
  OpenInNewIcon,
  SearchIcon,
  SearchOffIcon,
} from '../components/dashboard/DashboardIcons';
import { ReadingRoomDrawer } from '../components/dashboard/ReadingRoomDrawer';

const STORAGE_KEY = 'timesnow_saved_dossier_ids';
const DEFAULT_SAVED_IDS = ['sovereign-yields', 'compute-antitrust'];

function loadSavedIds() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SAVED_IDS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_SAVED_IDS;
  } catch {
    return DEFAULT_SAVED_IDS;
  }
}

function formatUtcClock(date) {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
    hour12: false,
  });
}

function formatBureauHour(date, offsetHours) {
  const shifted = new Date(date.getTime() + offsetHours * 3600 * 1000);
  return shifted.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
    hour12: false,
  });
}

export default function Dashboard() {
  const { user, logout, refreshSession } = useAuth();
  const navigate = useNavigate();

  const searchInputRef = useRef(null);
  const dispatchesGridRef = useRef(null);

  const [activeSection, setActiveSection] = useState('All Desks');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [savedIds, setSavedIds] = useState(loadSavedIds);
  const [activeDispatch, setActiveDispatch] = useState(null);
  const [now, setNow] = useState(() => new Date());
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 30000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota errors in restricted contexts
    }
  }, [savedIds]);

  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredDispatches = useMemo(() => {
    const isSavedView = activeSection === 'Saved Dossier';
    const pool =
      isSavedView || normalizedQuery.length > 0
        ? [LEAD_DISPATCH, ...DISPATCHES]
        : DISPATCHES;

    return pool.filter((item) => {
      if (isSavedView && !savedSet.has(item.id)) {
        return false;
      }

      if (
        !isSavedView &&
        activeSection !== 'All Desks' &&
        !item.sections?.includes(activeSection) &&
        item.section !== activeSection
      ) {
        return false;
      }

      if (!normalizedQuery) return true;

      const haystack = [
        item.headline,
        item.deck,
        item.bureau,
        item.section,
        item.dateline,
        ...(item.keyPoints ?? []),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [activeSection, normalizedQuery, savedSet]);

  const photoDispatches = useMemo(
    () => filteredDispatches.filter((item) => Boolean(item.image)),
    [filteredDispatches],
  );

  const briefingDispatches = useMemo(
    () => filteredDispatches.filter((item) => !item.image),
    [filteredDispatches],
  );

  const subscriberLabel =
    user?.name?.trim() || user?.email?.trim() || 'Subscriber Pass';
  const subscriberRole = (user?.role || 'subscriber').toUpperCase();

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      navigate('/signin', { replace: true });
    }
  }

  function handleToggleSave(dispatchId) {
    setSavedIds((prev) =>
      prev.includes(dispatchId)
        ? prev.filter((id) => id !== dispatchId)
        : [...prev, dispatchId],
    );
  }

  function handleOpenById(dispatchId) {
    const found = ALL_DISPATCH_LOOKUP[dispatchId];
    if (found) {
      setActiveDispatch(found);
    }
  }

  function handleToggleSearch() {
    setSearchOpen((prev) => {
      const next = !prev;
      if (next) {
        window.setTimeout(() => searchInputRef.current?.focus(), 60);
      }
      return next;
    });
  }

  function handleResetFilters() {
    setActiveSection('All Desks');
    setSearchQuery('');
  }

  function scrollToElement(id) {
    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }

  const isLeadSaved = savedSet.has(LEAD_DISPATCH.id);
  const hasActiveFilters =
    activeSection !== 'All Desks' || normalizedQuery.length > 0;

  return (
    <div className="relative min-h-screen bg-obsidian text-ivory font-body overflow-x-hidden flex flex-col">
      {/* Ambient Nocturnal Background Layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 newsprint-grid opacity-75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_75%_55%_at_25%_14%,rgba(17,21,32,0.92),transparent_70%),radial-gradient(circle_at_85%_20%,rgba(225,29,72,0.09),transparent_42%),radial-gradient(circle_at_15%_80%,rgba(56,189,248,0.06),transparent_45%)]"
      />

      {/* 1. Top Dual-Track Breaking Wire Bar */}
      <div
        id="top-wire"
        role="region"
        aria-label="Live breaking news wire"
        className="relative z-40 bg-gradient-to-r from-[#17070D] via-[#0E0A10] to-[#17070D] border-b border-crimson/35"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-10 flex items-center gap-4 overflow-hidden">
          <div className="flex items-center gap-2.5 shrink-0 pr-3 border-r border-white/15">
            <span className="inline-flex items-center gap-1.5 font-label text-[11px] font-bold uppercase tracking-[0.14em] text-crimson-hover">
              <span className="w-2 h-2 rounded-full bg-crimson animate-live-pulse" />
              LIVE WIRE
            </span>
            <span className="hidden sm:inline-block bg-crimson text-ivory px-2 py-0.5 font-label text-[10px] font-bold uppercase tracking-[0.12em]">
              Breaking News
            </span>
          </div>

          <div className="ticker-track relative flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_3%,black_97%,transparent)]">
            <div className="flex w-max animate-marquee items-center">
              {[0, 1].map((copyIdx) => (
                <div key={copyIdx} className="flex items-center shrink-0">
                  {BREAKING_WIRE_ITEMS.map((item) => (
                    <button
                      key={`${copyIdx}-${item.dispatchId}`}
                      type="button"
                      onClick={() => handleOpenById(item.dispatchId)}
                      className="inline-flex items-center gap-2.5 pr-10 whitespace-nowrap font-label text-[12px] tracking-[0.03em] text-ivory/90 hover:text-cyan transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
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
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Sticky Authenticated Masthead */}
      <header className="sticky top-0 z-30 bg-obsidian/92 backdrop-blur-md border-b border-white/[0.08] animate-slide-down">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-3 pb-2">
          <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-2.5 lg:gap-4">
            {/* Wordmark & Live Edition */}
            <div className="flex items-center gap-3 min-w-0">
              <Link
                to="/dashboard"
                className="font-headline text-[24px] sm:text-[28px] lg:text-[32px] font-extrabold tracking-[-0.02em] text-ivory hover:text-ivory/90 transition-colors truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                TimesNow
              </Link>
              <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 border border-crimson/40 bg-crimson/10 font-label text-[10px] font-bold uppercase tracking-[0.14em] text-crimson-hover shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-crimson animate-live-pulse" />
                Night Edition
              </span>
              <span className="hidden xl:inline-block font-label text-[11px] uppercase tracking-[0.1em] text-muted-slate whitespace-nowrap">
                Vol. CXIV • {formatUtcClock(now)} UTC
              </span>
            </div>

            {/* Authenticated Utility Controls */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto min-w-0">
              {/* Query Wire Search Toggle */}
              <button
                type="button"
                aria-label={
                  searchOpen
                    ? 'Close dispatch query drawer'
                    : 'Open dispatch query drawer'
                }
                aria-expanded={searchOpen}
                aria-controls="masthead-search-drawer"
                onClick={handleToggleSearch}
                className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 border font-label text-[11px] font-bold uppercase tracking-[0.12em] whitespace-nowrap transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan ${
                  searchOpen || normalizedQuery
                    ? 'border-cyan/60 bg-cyan/10 text-cyan'
                    : 'border-white/15 bg-carbon text-ash hover:text-ivory hover:border-white/30'
                }`}
              >
                {searchOpen ? (
                  <CloseIcon className="w-4 h-4" />
                ) : (
                  <SearchIcon className="w-4 h-4" />
                )}
                <span>Query Wire</span>
              </button>

              {/* Saved Dossier Filter Toggle */}
              <button
                type="button"
                aria-pressed={activeSection === 'Saved Dossier'}
                onClick={() => {
                  setActiveSection((prev) =>
                    prev === 'Saved Dossier' ? 'All Desks' : 'Saved Dossier',
                  );
                  dispatchesGridRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                  });
                }}
                className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 border font-label text-[11px] font-bold uppercase tracking-[0.12em] whitespace-nowrap transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan ${
                  activeSection === 'Saved Dossier'
                    ? 'border-crimson/70 bg-crimson/15 text-ivory'
                    : 'border-white/15 bg-carbon text-ash hover:text-ivory hover:border-white/30'
                }`}
              >
                <BookmarkIcon
                  filled={activeSection === 'Saved Dossier'}
                  className="w-[15px] h-[15px] text-crimson-hover"
                />
                <span>Saved ({savedIds.length})</span>
              </button>

              {/* Subscriber Press Pass Chip */}
              <button
                type="button"
                onClick={() => scrollToElement('press-pass-panel')}
                title="View Subscriber Press Pass & Session Integrity"
                className="hidden lg:inline-flex min-h-[40px] items-center gap-2 px-3 py-1.5 bg-well border border-white/[0.1] hover:border-cyan/50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                <span className="w-2 h-2 rounded-full bg-emerald shrink-0" />
                <span className="font-body text-[12px] font-medium text-ivory max-w-[130px] truncate">
                  {subscriberLabel}
                </span>
                <span className="px-1.5 py-0.5 bg-cyan/10 border border-cyan/30 font-label text-[9px] font-bold uppercase tracking-[0.12em] text-cyan">
                  {subscriberRole}
                </span>
              </button>

              {/* Log Out Button */}
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 bg-carbon hover:bg-crimson/15 border border-white/15 hover:border-crimson/60 font-label text-[11px] font-bold uppercase tracking-[0.12em] text-ivory whitespace-nowrap transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                <LogoutIcon className="w-[15px] h-[15px] text-crimson-hover" />
                <span>{isLoggingOut ? 'Signing Out' : 'Log out'}</span>
              </button>
            </div>
          </div>

          {/* Collapsible Live Search Drawer */}
          <div
            id="masthead-search-drawer"
            aria-hidden={!searchOpen}
            inert={!searchOpen ? true : undefined}
            className={`grid transition-all duration-300 ease-out ${
              searchOpen
                ? 'grid-rows-[1fr] opacity-100 mt-3 visible'
                : 'grid-rows-[0fr] opacity-0 mt-0 pointer-events-none invisible'
            }`}
          >
            <div className="overflow-hidden">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pb-2">
                <div className="relative flex-1">
                  <ManageSearchIcon className="w-[18px] h-[18px] text-ash absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="search"
                    aria-label="Filter dispatches by headline, bureau, or topic"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Filter live dispatches by keyword, bureau, or dateline..."
                    className="w-full bg-well border border-well-border focus:border-cyan focus-visible:outline-none text-ivory placeholder:text-muted-slate font-body text-[14px] pl-11 pr-4 py-2.5 transition-colors"
                  />
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <span
                    role="status"
                    className="font-label text-[11px] font-semibold uppercase tracking-[0.1em] text-cyan whitespace-nowrap"
                  >
                    {filteredDispatches.length}{' '}
                    {filteredDispatches.length === 1 ? 'Dispatch' : 'Dispatches'}
                  </span>
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="min-h-[40px] px-3.5 py-2 bg-graphite hover:bg-white/10 border border-white/15 font-label text-[11px] font-bold uppercase tracking-[0.12em] text-ivory transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Section Navigation Row */}
          <nav
            aria-label="Editorial desk sections"
            className="flex items-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar pt-1 mt-2 border-t border-white/[0.06] pr-8 sm:pr-0 [mask-image:linear-gradient(to_right,black_88%,transparent)] sm:[mask-image:none]"
          >
            {MASTHEAD_SECTIONS.map((section) => {
              const isSelected = activeSection === section;
              return (
                <button
                  key={section}
                  type="button"
                  onClick={() => setActiveSection(section)}
                  aria-current={isSelected ? 'page' : undefined}
                  className={`relative font-label text-[11px] font-bold uppercase tracking-[0.14em] whitespace-nowrap py-2.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-full after:bg-cyan after:origin-left after:transition-transform after:duration-200 ${
                    isSelected
                      ? 'text-ivory after:scale-x-100'
                      : 'text-ash hover:text-ivory after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  {section === 'Saved Dossier'
                    ? `Saved Dossier (${savedIds.length})`
                    : section}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* 3. Main Broadsheet Command Desk */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-8 space-y-10 lg:space-y-12">
        {/* Hero Editorial Spread (12-Column Asymmetric Grid) */}
        <section
          aria-labelledby="lead-dispatch-heading"
          className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-stretch"
        >
          {/* Left 8 Columns — Lead Night Edition Dispatch */}
          <article className="lg:col-span-8 bg-carbon border border-white/[0.08] flex flex-col justify-between overflow-hidden animate-fade-up">
            <div>
              {/* Cover Image with Nocturnal Scrim */}
              <div className="relative aspect-[16/9] lg:aspect-auto lg:h-[300px] xl:h-[320px] w-full overflow-hidden bg-well border-b border-white/[0.08] group">
                <img
                  src={LEAD_DISPATCH.image}
                  alt={LEAD_DISPATCH.imageAlt}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/45 to-transparent flex flex-col justify-between p-4 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 px-3 py-1 bg-obsidian/85 border border-crimson/50 font-label text-[10px] font-bold uppercase tracking-[0.14em] text-crimson-hover">
                      <span className="w-1.5 h-1.5 rounded-full bg-crimson animate-live-pulse" />
                      Lead Night Edition
                    </span>
                    <span className="px-2.5 py-1 bg-obsidian/85 border border-white/15 font-label text-[10px] font-semibold uppercase tracking-[0.12em] text-cyan">
                      {LEAD_DISPATCH.readTime}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 font-label text-[11px] font-bold uppercase tracking-[0.12em] text-ivory/90">
                    <span className="text-cyan">{LEAD_DISPATCH.bureau}</span>
                    <span aria-hidden="true" className="text-muted-slate">
                      •
                    </span>
                    <span>{LEAD_DISPATCH.dateline}</span>
                  </div>
                </div>
              </div>

              {/* Lead Headline & Deck */}
              <div className="p-5 sm:p-7">
                <h1
                  id="lead-dispatch-heading"
                  className="font-headline text-[26px] sm:text-[34px] lg:text-[36px] xl:text-[38px] font-extrabold text-ivory leading-[1.1] tracking-[-0.02em] mb-3"
                >
                  {LEAD_DISPATCH.headline}
                </h1>

                <p className="font-body text-[15px] sm:text-[16px] text-ash leading-relaxed mb-5">
                  {LEAD_DISPATCH.deck}
                </p>

                {/* Key Takeaway Metadata Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-3.5 border-y border-white/[0.08] mb-5">
                  {LEAD_DISPATCH.keyPoints.map((point, index) => (
                    <div
                      key={point}
                      className={
                        index > 0 ? 'sm:pl-4 sm:border-l sm:border-white/[0.08]' : ''
                      }
                    >
                      <div className="font-label text-[10px] font-bold uppercase tracking-[0.14em] text-cyan mb-1">
                        Brief 0{index + 1}
                      </div>
                      <p className="font-body text-[13px] text-ivory/85 leading-snug">
                        {point}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Lead Actions */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveDispatch(LEAD_DISPATCH)}
                      className="min-h-[44px] group relative overflow-hidden px-5 sm:px-6 py-3 bg-crimson hover:bg-crimson-hover text-ivory font-label text-[11px] font-bold uppercase tracking-[0.14em] shadow-[0_10px_30px_-10px_rgba(225,29,72,0.6)] transition-all flex items-center gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-carbon"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-[320%]"
                      />
                      <span>Read Full Dispatch</span>
                      <ArrowForwardIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleSave(LEAD_DISPATCH.id)}
                      aria-pressed={isLeadSaved}
                      className={`min-h-[44px] px-4 py-3 border font-label text-[11px] font-bold uppercase tracking-[0.12em] transition-colors inline-flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan ${
                        isLeadSaved
                          ? 'bg-crimson/15 border-crimson/60 text-crimson-hover'
                          : 'bg-well border-white/15 text-ivory hover:border-cyan/60 hover:text-cyan'
                      }`}
                    >
                      {isLeadSaved ? (
                        <BookmarkAddedIcon className="w-4 h-4" />
                      ) : (
                        <BookmarkAddIcon className="w-4 h-4" />
                      )}
                      <span>
                        {isLeadSaved ? 'Saved in Dossier' : 'Save to Dossier'}
                      </span>
                    </button>
                  </div>

                  <span className="font-label text-[11px] uppercase tracking-[0.08em] text-muted-slate">
                    {LEAD_DISPATCH.author}
                  </span>
                </div>
              </div>
            </div>
          </article>

          {/* Right 4 Columns — Live Night Wire & Global Bureau Pulse */}
          <aside
            aria-label="Live Night Wire and Global Bureau Telemetry"
            className="lg:col-span-4 flex flex-col gap-6 animate-slide-in-right"
          >
            {/* Chronological Live Wire */}
            <div className="bg-carbon border border-white/[0.08] p-5 sm:p-6 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3 pb-3.5 mb-3.5 border-b border-white/[0.08]">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-crimson animate-live-pulse" />
                    <h2 className="font-label text-[11px] font-bold uppercase tracking-[0.16em] text-crimson-hover">
                      Live Night Wire
                    </h2>
                  </div>
                  <span className="font-label text-[10px] font-semibold uppercase tracking-[0.1em] text-ash">
                    Chronological
                  </span>
                </div>

                <div className="divide-y divide-white/[0.06]">
                  {LIVE_NIGHT_WIRE.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => handleOpenById(entry.dispatchId)}
                      className="group w-full text-left py-3 first:pt-1 last:pb-1 flex items-start justify-between gap-3 cursor-pointer hover:bg-white/[0.02] px-2 -mx-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className={`font-label text-[10px] font-bold uppercase tracking-[0.12em] ${
                              entry.urgent ? 'text-crimson-hover' : 'text-cyan'
                            }`}
                          >
                            {entry.bureau}
                          </span>
                          <span
                            aria-hidden="true"
                            className="text-muted-slate text-[10px]"
                          >
                            •
                          </span>
                          <span className="font-label text-[10px] font-medium uppercase tracking-[0.08em] text-ash">
                            {entry.timestamp}
                          </span>
                        </div>
                        <h3 className="font-headline text-[15px] font-bold text-ivory leading-snug group-hover:text-cyan transition-colors">
                          {entry.headline}
                        </h3>
                      </div>
                      <OpenInNewIcon className="w-4 h-4 text-muted-slate group-hover:text-cyan shrink-0 mt-1 transition-colors" />
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setActiveSection('Live Updates');
                  dispatchesGridRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                  });
                }}
                className="mt-4 min-h-[40px] pt-3.5 border-t border-white/[0.08] w-full flex items-center justify-between font-label text-[11px] font-bold uppercase tracking-[0.12em] text-ash hover:text-cyan transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                <span>Filter All Live Updates</span>
                <ArrowDownwardIcon className="w-4 h-4" />
              </button>
            </div>

            {/* Global Bureau Telemetry Strip */}
            <div className="bg-carbon border border-white/[0.08] p-5">
              <div className="flex items-center justify-between gap-2 mb-3.5 pb-2.5 border-b border-white/[0.08]">
                <h2 className="font-label text-[11px] font-bold uppercase tracking-[0.14em] text-cyan">
                  Global Bureau Pulse
                </h2>
                <span className="font-label text-[11px] font-bold uppercase tracking-[0.1em] text-ivory">
                  {formatUtcClock(now)} UTC
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {GLOBAL_BUREAUS.map((bureau) => (
                  <div
                    key={bureau.code}
                    className="bg-well border border-white/[0.07] px-3 py-2.5 flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-[11px] font-bold uppercase tracking-[0.14em] text-ivory">
                        {bureau.code}
                      </span>
                      <span className="font-label text-[11px] font-semibold text-cyan">
                        {formatBureauHour(now, bureau.offsetHours)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald" />
                      <span className="font-label text-[10px] uppercase tracking-[0.08em] text-ash truncate">
                        {bureau.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </section>

        {/* 4. Curated Dispatches Grid */}
        <section
          ref={dispatchesGridRef}
          aria-labelledby="curated-dispatches-heading"
          className="space-y-6 pt-2"
        >
          {/* Section Header & Active Filter Summary */}
          <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-white/[0.08]">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-2 h-2 bg-cyan inline-block" />
                <span className="font-label text-[11px] font-bold uppercase tracking-[0.16em] text-cyan">
                  {activeSection === 'Saved Dossier'
                    ? 'Personal Intelligence Dossier'
                    : 'Curated Bureau Reporting'}
                </span>
              </div>
              <h2
                id="curated-dispatches-heading"
                className="font-headline text-[28px] sm:text-[34px] font-extrabold text-ivory tracking-[-0.02em] leading-none"
              >
                {activeSection}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="font-label text-[11px] font-semibold uppercase tracking-[0.1em] text-ash">
                Showing {filteredDispatches.length}{' '}
                {filteredDispatches.length === 1 ? 'Dispatch' : 'Dispatches'}
                {normalizedQuery ? ` for "${searchQuery.trim()}"` : ''}
              </span>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="min-h-[38px] px-3 py-1.5 bg-well hover:bg-graphite border border-white/15 font-label text-[10px] font-bold uppercase tracking-[0.12em] text-cyan transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>

          {/* Empty State */}
          {filteredDispatches.length === 0 ? (
            <div className="bg-carbon border border-white/[0.08] p-8 sm:p-10 text-center max-w-2xl mx-auto">
              <div className="flex justify-center mb-3 text-muted-slate">
                {activeSection === 'Saved Dossier' ? (
                  <BookmarkIcon className="w-9 h-9" />
                ) : (
                  <SearchOffIcon className="w-9 h-9" />
                )}
              </div>
              <h3 className="font-headline text-[24px] font-bold text-ivory mb-2">
                {activeSection === 'Saved Dossier'
                  ? 'Your Saved Dossier is Empty'
                  : 'No Matching Dispatches Found'}
              </h3>
              <p className="font-body text-[15px] text-ash leading-relaxed mb-6">
                {activeSection === 'Saved Dossier'
                  ? 'Bookmark any dispatch from the Night Edition or Live Wire to store it in your reading dossier.'
                  : 'Try clearing your wire query or switching back to All Desks to view tonight’s full broadsheet.'}
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="min-h-[44px] px-5 py-3 bg-crimson hover:bg-crimson-hover font-label text-[11px] font-bold uppercase tracking-[0.14em] text-ivory transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                Browse All Desks
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Photographic Feature Cards (Even 2-Col Asymmetric Grid) */}
              {photoDispatches.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {photoDispatches.map((item) => {
                    const isSaved = savedSet.has(item.id);
                    return (
                      <article
                        key={item.id}
                        className="group bg-carbon border border-white/[0.08] hover:border-white/20 transition-colors flex flex-col justify-between overflow-hidden"
                      >
                        <div>
                          <div className="relative aspect-[16/9] w-full overflow-hidden bg-well border-b border-white/[0.08]">
                            <img
                              src={item.image}
                              alt={item.imageAlt || item.headline}
                              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-transparent to-transparent flex items-end justify-between gap-2 p-4">
                              <span className="font-label text-[10px] font-bold uppercase tracking-[0.14em] text-cyan bg-obsidian/85 border border-cyan/30 px-2.5 py-1">
                                {item.bureau}
                              </span>
                              <span className="font-label text-[10px] font-medium uppercase tracking-[0.1em] text-ivory/90 bg-obsidian/85 border border-white/10 px-2.5 py-1">
                                {item.timestamp} • {item.readTime}
                              </span>
                            </div>
                          </div>

                          <div className="p-5 sm:p-6">
                            <div className="font-label text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-slate mb-2">
                              {item.dateline}
                            </div>
                            <h3 className="font-headline text-[21px] sm:text-[24px] font-extrabold text-ivory leading-[1.2] mb-3 group-hover:text-cyan transition-colors">
                              <button
                                type="button"
                                onClick={() => setActiveDispatch(item)}
                                className="text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                              >
                                {item.headline}
                              </button>
                            </h3>
                            <p className="font-body text-[14px] sm:text-[15px] text-ash leading-relaxed">
                              {item.deck}
                            </p>
                          </div>
                        </div>

                        <div className="px-4 sm:px-6 py-3.5 border-t border-white/[0.06] bg-well/40 flex flex-wrap items-center justify-between gap-2.5">
                          <button
                            type="button"
                            onClick={() => setActiveDispatch(item)}
                            className="min-h-[40px] inline-flex items-center gap-2 py-2 pr-2 font-label text-[11px] font-bold uppercase tracking-[0.12em] text-ivory hover:text-crimson-hover whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                          >
                            <span>Read Dispatch</span>
                            <ArrowForwardIcon className="w-[15px] h-[15px]" />
                          </button>

                          <button
                            type="button"
                            aria-label={
                              isSaved
                                ? `Remove "${item.headline}" from saved dossier`
                                : `Save "${item.headline}" to saved dossier`
                            }
                            aria-pressed={isSaved}
                            onClick={() => handleToggleSave(item.id)}
                            className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 border font-label text-[10px] font-bold uppercase tracking-[0.1em] whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan ${
                              isSaved
                                ? 'bg-crimson/15 border-crimson/55 text-crimson-hover'
                                : 'bg-well border-white/10 text-ash hover:text-ivory hover:border-white/25'
                            }`}
                          >
                            {isSaved ? (
                              <BookmarkAddedIcon className="w-[14px] h-[14px]" />
                            ) : (
                              <BookmarkAddIcon className="w-[14px] h-[14px]" />
                            )}
                            <span>{isSaved ? 'Saved' : 'Save'}</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Broadsheet Briefing Cards (Balanced 2-Col Grid) */}
              {briefingDispatches.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {briefingDispatches.map((item) => {
                    const isSaved = savedSet.has(item.id);
                    return (
                      <article
                        key={item.id}
                        className="group bg-carbon border border-white/[0.08] hover:border-white/20 transition-colors p-5 sm:p-6 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 pb-3 mb-3.5 border-b border-white/[0.06]">
                            <span className="font-label text-[10px] font-bold uppercase tracking-[0.14em] text-cyan">
                              {item.bureau}
                            </span>
                            <span className="font-label text-[10px] uppercase tracking-[0.08em] text-ash">
                              {item.timestamp} • {item.readTime}
                            </span>
                          </div>

                          <h3 className="font-headline text-[20px] sm:text-[21px] font-bold text-ivory leading-snug mb-2.5 group-hover:text-cyan transition-colors">
                            <button
                              type="button"
                              onClick={() => setActiveDispatch(item)}
                              className="text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                            >
                              {item.headline}
                            </button>
                          </h3>

                          <p className="font-body text-[14px] text-ash leading-relaxed mb-5">
                            {item.deck}
                          </p>
                        </div>

                        <div className="pt-3.5 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2.5">
                          <button
                            type="button"
                            onClick={() => setActiveDispatch(item)}
                            className="min-h-[40px] inline-flex items-center gap-1.5 py-2 pr-2 font-label text-[11px] font-bold uppercase tracking-[0.12em] text-ivory hover:text-crimson-hover whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                          >
                            <span>Read Dispatch</span>
                            <ArrowForwardIcon className="w-[15px] h-[15px]" />
                          </button>

                          <button
                            type="button"
                            aria-label={
                              isSaved
                                ? `Remove "${item.headline}" from saved dossier`
                                : `Save "${item.headline}" to saved dossier`
                            }
                            aria-pressed={isSaved}
                            onClick={() => handleToggleSave(item.id)}
                            className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 border font-label text-[10px] font-bold uppercase tracking-[0.1em] whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan ${
                              isSaved
                                ? 'bg-crimson/15 border-crimson/55 text-crimson-hover'
                                : 'bg-well border-white/10 text-ash hover:text-ivory hover:border-white/25'
                            }`}
                          >
                            {isSaved ? (
                              <BookmarkAddedIcon className="w-[14px] h-[14px]" />
                            ) : (
                              <BookmarkAddIcon className="w-[14px] h-[14px]" />
                            )}
                            <span>{isSaved ? 'Saved' : 'Save'}</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>

        {/* 5. 1884–Present Digital Archive Explorer & Subscriber Press Pass */}
        <ArchiveAndPassStrip
          user={user}
          onOpenDispatch={setActiveDispatch}
          onRefreshSession={refreshSession}
        />
      </main>

      {/* 6. Dark Editorial Footer */}
      <footer className="relative z-10 bg-carbon/80 border-t border-white/[0.08] mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 flex flex-col items-center text-center">
          <Link
            to="/dashboard"
            className="font-headline text-[30px] sm:text-[46px] font-extrabold tracking-[-0.02em] text-ivory mb-7 hover:text-ivory/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
          >
            TimesNow
          </Link>

          <div className="flex flex-wrap justify-center gap-x-8 gap-y-3 mb-8">
            <button
              type="button"
              onClick={() => scrollToElement('top-wire')}
              className="min-h-[38px] font-label text-[12px] font-bold uppercase tracking-[0.12em] text-ash hover:text-ivory transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
            >
              Top Wire
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveSection('Saved Dossier');
                dispatchesGridRef.current?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start',
                });
              }}
              className="min-h-[38px] font-label text-[12px] font-bold uppercase tracking-[0.12em] text-ash hover:text-ivory transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
            >
              Saved Dossier ({savedIds.length})
            </button>
            <button
              type="button"
              onClick={() => scrollToElement('archive-explorer')}
              className="min-h-[38px] font-label text-[12px] font-bold uppercase tracking-[0.12em] text-ash hover:text-ivory transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
            >
              1884 Archive
            </button>
            <button
              type="button"
              onClick={() => scrollToElement('press-pass-panel')}
              className="min-h-[38px] font-label text-[12px] font-bold uppercase tracking-[0.12em] text-ash hover:text-ivory transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
            >
              Subscriber Press Pass
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[38px] font-label text-[12px] font-bold uppercase tracking-[0.12em] text-crimson-hover hover:text-ivory transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
            >
              Log out
            </button>
          </div>

          <p className="font-label text-[12px] tracking-[0.06em] text-ash">
            © 2026 TimesNow. All rights reserved.
          </p>
        </div>
      </footer>

      {/* 7. Accessible Slide-Over Reading Room Drawer */}
      <ReadingRoomDrawer
        dispatch={activeDispatch}
        isSaved={activeDispatch ? savedSet.has(activeDispatch.id) : false}
        onToggleSave={handleToggleSave}
        onClose={() => setActiveDispatch(null)}
      />
    </div>
  );
}
