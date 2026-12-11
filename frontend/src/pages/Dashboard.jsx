import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { GLOBAL_BUREAUS, MASTHEAD_SECTIONS } from '../data/deskConfig';
import { ThemeToggle } from '../components/ThemeToggle';
import {
  EDITION_BUREAUS,
  fetchNewsFeed,
  fetchTopNews,
  getSentimentMeta,
} from '../lib/newsApi';
import { ArchiveAndPassStrip } from '../components/dashboard/ArchiveAndPassStrip';
import {
  ArrowDownwardIcon,
  ArrowForwardIcon,
  BookmarkAddedIcon,
  BookmarkAddIcon,
  BookmarkIcon,
  CloseIcon,
  ErrorIcon,
  GlobeIcon,
  LogoutIcon,
  ManageSearchIcon,
  OpenInNewIcon,
  SearchIcon,
  SearchOffIcon,
  SyncWireIcon,
} from '../components/dashboard/DashboardIcons';
import { DispatchImage } from '../components/dashboard/DispatchImage';
import { ReadingRoomDrawer } from '../components/dashboard/ReadingRoomDrawer';

const DOSSIER_STORAGE_KEY = 'timesnow_saved_dossier_v2';

function loadSavedDossier() {
  try {
    const rawV2 = window.localStorage.getItem(DOSSIER_STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (item) => item && typeof item.id === 'string' && typeof item.headline === 'string',
        );
      }
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  return [];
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

function formatIsoUtcTime(isoString) {
  if (!isoString) return null;
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return null;
  return `${formatUtcClock(parsed)} UTC`;
}

function extractErrorMessage(error) {
  const serverMsg = error?.response?.data?.message;
  if (typeof serverMsg === 'string' && serverMsg.trim()) {
    return serverMsg.trim();
  }
  if (typeof error?.message === 'string' && error.message.trim()) {
    return error.message.trim();
  }
  return 'Live wire connection unavailable';
}

function isCanceledRequest(error) {
  return (
    error?.name === 'CanceledError' ||
    error?.name === 'AbortError' ||
    error?.code === 'ERR_CANCELED'
  );
}

export default function Dashboard() {
  const { user, logout, refreshSession } = useAuth();
  const { isLight } = useTheme();
  const navigate = useNavigate();

  const searchInputRef = useRef(null);
  const dispatchesGridRef = useRef(null);

  const [activeSection, setActiveSection] = useState('All Desks');
  const [selectedCountry, setSelectedCountry] = useState('US');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [savedDossier, setSavedDossier] = useState(loadSavedDossier);
  const [activeDispatch, setActiveDispatch] = useState(null);
  const [now, setNow] = useState(() => new Date());
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [forceRefreshState, setForceRefreshState] = useState({
    topNonce: null,
    feedKey: null,
  });
  const [dismissedErrorKey, setDismissedErrorKey] = useState(null);

  const [topResult, setTopResult] = useState({
    key: null,
    lead: null,
    wire: [],
    breakingWire: [],
    dispatches: [],
    meta: null,
    error: null,
  });

  const [feedResult, setFeedResult] = useState({
    key: null,
    dispatches: null,
    meta: null,
    error: null,
  });

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 30000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
    }, 450);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        DOSSIER_STORAGE_KEY,
        JSON.stringify(savedDossier),
      );
    } catch {
      // Ignore storage quota errors in restricted contexts
    }
  }, [savedDossier]);

  const topRequestKey = `${selectedCountry}::${refreshNonce}`;

  useEffect(() => {
    const controller = new AbortController();
    const requestKey = topRequestKey;
    const shouldRefresh = forceRefreshState.topNonce === refreshNonce;

    fetchTopNews({
      country: selectedCountry,
      refresh: shouldRefresh,
      signal: controller.signal,
    })
      .then((data) => {
        setTopResult({
          key: requestKey,
          lead: data?.lead || null,
          wire: Array.isArray(data?.wire) ? data.wire : [],
          breakingWire: Array.isArray(data?.breakingWire) ? data.breakingWire : [],
          dispatches: Array.isArray(data?.dispatches) ? data.dispatches : [],
          meta: data?.meta || null,
          error: null,
        });
      })
      .catch((error) => {
        if (isCanceledRequest(error)) return;
        setTopResult((prev) => ({
          ...prev,
          key: requestKey,
          error: extractErrorMessage(error),
        }));
      });

    return () => {
      controller.abort();
    };
  }, [selectedCountry, refreshNonce, forceRefreshState.topNonce, topRequestKey]);

  const feedRequestKey =
    activeSection === 'Saved Dossier'
      ? 'saved-dossier'
      : `${selectedCountry}::${activeSection}::${debouncedQuery}::${refreshNonce}`;

  useEffect(() => {
    if (activeSection === 'Saved Dossier') {
      return undefined;
    }

    // Sequence feed fetch after top-news for this country/sync settles to avoid upstream 429 concurrency limits
    if (topResult.key !== topRequestKey) {
      return undefined;
    }

    const controller = new AbortController();
    const requestKey = feedRequestKey;
    const shouldRefresh = forceRefreshState.feedKey === feedRequestKey;

    fetchNewsFeed({
      section: activeSection,
      q: debouncedQuery,
      country: selectedCountry,
      number: 12,
      refresh: shouldRefresh,
      signal: controller.signal,
    })
      .then((data) => {
        setFeedResult({
          key: requestKey,
          dispatches: Array.isArray(data?.dispatches) ? data.dispatches : [],
          meta: data?.meta || null,
          error: null,
        });
      })
      .catch((error) => {
        if (isCanceledRequest(error)) return;
        setFeedResult((prev) => ({
          ...prev,
          key: requestKey,
          error: extractErrorMessage(error),
        }));
      });

    return () => {
      controller.abort();
    };
  }, [
    activeSection,
    debouncedQuery,
    selectedCountry,
    refreshNonce,
    forceRefreshState.feedKey,
    feedRequestKey,
    topResult.key,
    topRequestKey,
  ]);

  const isLoadingTop = topResult.key !== topRequestKey;
  const isLoadingFeed =
    activeSection !== 'Saved Dossier' && feedResult.key !== feedRequestKey;
  const isSyncing = isLoadingTop || isLoadingFeed;

  const isWireOffline =
    activeSection === 'Saved Dossier'
      ? Boolean(topResult.error)
      : Boolean(feedResult.error) ||
        (Boolean(topResult.error) && !(feedResult.dispatches?.length > 0));

  const heroLead = !topResult.error && topResult.lead ? topResult.lead : null;
  const heroWire = !topResult.error ? topResult.wire : [];
  const marqueeItems = !topResult.error ? topResult.breakingWire : [];

  const savedSet = useMemo(
    () => new Set(savedDossier.map((item) => item.id)),
    [savedDossier],
  );

  const allDispatchLookup = useMemo(() => {
    const map = {};
    for (const item of savedDossier) {
      if (item?.id) map[item.id] = item;
    }
    if (topResult.lead?.id) map[topResult.lead.id] = topResult.lead;
    for (const item of topResult.dispatches) {
      if (item?.id) map[item.id] = item;
    }
    if (Array.isArray(feedResult.dispatches)) {
      for (const item of feedResult.dispatches) {
        if (item?.id) map[item.id] = item;
      }
    }
    return map;
  }, [savedDossier, topResult, feedResult.dispatches]);

  const liveDigestPool = useMemo(() => {
    const items = [];
    if (heroLead) items.push(heroLead);
    if (!topResult.error) items.push(...topResult.dispatches);
    if (!feedResult.error && Array.isArray(feedResult.dispatches)) {
      items.push(...feedResult.dispatches);
    }
    return items;
  }, [heroLead, topResult.error, topResult.dispatches, feedResult.error, feedResult.dispatches]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredDispatches = useMemo(() => {
    const isSavedView = activeSection === 'Saved Dossier';

    let pool;
    if (isSavedView) {
      pool = savedDossier;
    } else if (!feedResult.error && Array.isArray(feedResult.dispatches)) {
      pool =
        feedResult.dispatches.length > 0
          ? feedResult.dispatches
          : activeSection === 'All Desks' && !normalizedQuery
            ? topResult.dispatches
            : [];
    } else {
      pool = [];
    }

    return pool.filter((item) => {
      if (isSavedView && !savedSet.has(item.id)) {
        return false;
      }

      if (!normalizedQuery) return true;

      const haystack = [
        item.headline,
        item.deck,
        item.bureau,
        item.section,
        item.dateline,
        item.sourceCountry,
        ...(item.keyPoints ?? []),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [
    activeSection,
    feedResult.dispatches,
    feedResult.error,
    normalizedQuery,
    savedDossier,
    savedSet,
    topResult.dispatches,
  ]);

  const photoDispatches = useMemo(
    () => filteredDispatches.filter((item) => Boolean(item.image)),
    [filteredDispatches],
  );

  const briefingDispatches = useMemo(
    () => filteredDispatches.filter((item) => !item.image),
    [filteredDispatches],
  );

  const activeQuota = feedResult.meta?.quota || topResult.meta?.quota || null;
  const activeFetchedAt =
    feedResult.meta?.fetchedAt || topResult.meta?.fetchedAt || null;
  const syncTimestampLabel =
    formatIsoUtcTime(activeFetchedAt) || `${formatUtcClock(now)} UTC`;

  const activeErrorMessage =
    activeSection === 'Saved Dossier'
      ? topResult.error
      : feedResult.error || topResult.error || null;
  const activeErrorKey = activeErrorMessage
    ? `${selectedCountry}::${activeSection}::${activeErrorMessage}`
    : null;
  const showFallbackBanner =
    Boolean(activeErrorMessage) && dismissedErrorKey !== activeErrorKey;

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

  function handleToggleSave(dispatchOrId) {
    const targetId =
      typeof dispatchOrId === 'string' ? dispatchOrId : dispatchOrId?.id;
    if (!targetId) return;

    setSavedDossier((prev) => {
      if (prev.some((item) => item.id === targetId)) {
        return prev.filter((item) => item.id !== targetId);
      }
      const snapshot =
        typeof dispatchOrId === 'object' && dispatchOrId?.headline
          ? dispatchOrId
          : allDispatchLookup[targetId];
      return snapshot ? [snapshot, ...prev] : prev;
    });
  }

  function handleOpenById(dispatchId) {
    const found = allDispatchLookup[dispatchId];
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
    setDebouncedQuery('');
  }

  function handleSyncWire() {
    const nextNonce = refreshNonce + 1;
    setDismissedErrorKey(null);
    setRefreshNonce(nextNonce);
    setForceRefreshState({
      topNonce: nextNonce,
      feedKey:
        activeSection === 'Saved Dossier'
          ? null
          : `${selectedCountry}::${activeSection}::${debouncedQuery}::${nextNonce}`,
    });
  }

  function handleSelectCountry(code) {
    if (code === selectedCountry) return;
    setDismissedErrorKey(null);
    setForceRefreshState({ topNonce: null, feedKey: null });
    setSelectedCountry(code);
  }

  function scrollToElement(id) {
    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }

  const isLeadSaved = heroLead ? savedSet.has(heroLead.id) : false;
  const leadSentiment = heroLead ? getSentimentMeta(heroLead) : null;
  const hasActiveFilters =
    activeSection !== 'All Desks' || normalizedQuery.length > 0;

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

      {/* 1. Top Dual-Track Breaking Wire Bar */}
      <div
        id="top-wire"
        role="region"
        aria-label="Live breaking news wire"
        className="relative z-40 wire-bar-surface border-b border-crimson/35"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-10 flex items-center gap-4 overflow-hidden">
          <div className="flex items-center gap-2.5 shrink-0 pr-3 border-r border-hairline-strong">
            <span className="inline-flex items-center gap-1.5 font-label text-[11px] font-bold uppercase tracking-[0.14em] text-crimson-hover">
              <span className="w-2 h-2 rounded-full bg-crimson animate-live-pulse" />
              LIVE WIRE
            </span>
            <span className="hidden sm:inline-block bg-crimson text-on-crimson px-2 py-0.5 font-label text-[10px] font-bold uppercase tracking-[0.12em]">
              {selectedCountry} Edition
            </span>
          </div>

          <div className="ticker-track relative flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_3%,black_97%,transparent)]">
            {marqueeItems.length > 0 ? (
              <div className="flex w-max animate-marquee items-center">
                {[0, 1].map((copyIdx) => (
                  <div key={copyIdx} className="flex items-center shrink-0">
                    {marqueeItems.map((item) => (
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
            ) : (
              <div className="flex items-center justify-between gap-4 font-label text-[11px] uppercase tracking-[0.1em] text-ash">
                <span className="truncate">
                  {isLoadingTop
                    ? 'Connecting to live WorldNewsAPI global wire...'
                    : 'Live wire standby — click Sync Wire to fetch global headlines.'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. Sticky Authenticated Masthead */}
      <header className="sticky top-0 z-30 bg-obsidian/92 backdrop-blur-md border-b border-hairline animate-slide-down">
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
                {isLight ? 'Morning Edition' : 'Night Edition'}
              </span>
              <span className="hidden xl:inline-block font-label text-[11px] uppercase tracking-[0.1em] text-muted-slate whitespace-nowrap">
                Vol. CXIV • {formatUtcClock(now)} UTC
              </span>
            </div>

            {/* Authenticated Utility Controls */}
            <div className="flex flex-nowrap items-center justify-between sm:justify-end gap-1.5 sm:gap-2 w-full sm:w-auto min-w-0">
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
                className={`min-h-[38px] sm:min-h-[40px] inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 border font-label text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] sm:tracking-[0.12em] whitespace-nowrap transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan ${
                  searchOpen || normalizedQuery
                    ? 'border-cyan/60 bg-cyan/10 text-cyan'
                    : 'border-hairline-strong bg-carbon text-ash hover:text-ivory hover:border-cyan/50'
                }`}
              >
                {searchOpen ? (
                  <CloseIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                ) : (
                  <SearchIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                )}
                <span className="sm:hidden">Query</span>
                <span className="hidden sm:inline">Query Wire</span>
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
                className={`min-h-[38px] sm:min-h-[40px] inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 border font-label text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] sm:tracking-[0.12em] whitespace-nowrap transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan ${
                  activeSection === 'Saved Dossier'
                    ? 'border-crimson/70 bg-crimson/15 text-ivory'
                    : 'border-hairline-strong bg-carbon text-ash hover:text-ivory hover:border-cyan/50'
                }`}
              >
                <BookmarkIcon
                  filled={activeSection === 'Saved Dossier'}
                  className="w-[14px] h-[14px] sm:w-[15px] sm:h-[15px] text-crimson-hover"
                />
                <span>Saved ({savedDossier.length})</span>
              </button>

              {/* Theme Mode Toggle */}
              <ThemeToggle />

              {/* Subscriber Press Pass Chip */}
              <button
                type="button"
                onClick={() => scrollToElement('press-pass-panel')}
                title="View Subscriber Press Pass & Session Integrity"
                className="hidden lg:inline-flex min-h-[40px] items-center gap-2 px-3 py-1.5 bg-well border border-hairline-strong hover:border-cyan/50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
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
                className="min-h-[38px] sm:min-h-[40px] inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 bg-carbon hover:bg-crimson/15 border border-hairline-strong hover:border-crimson/60 font-label text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] sm:tracking-[0.12em] text-ivory whitespace-nowrap transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                <LogoutIcon className="w-[14px] h-[14px] sm:w-[15px] sm:h-[15px] text-crimson-hover" />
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
                    aria-label="Filter dispatches or query live global wire"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search live WorldNewsAPI wire or filter loaded dispatches..."
                    className="w-full bg-well border border-well-border focus:border-cyan focus-visible:outline-none text-ivory placeholder:text-muted-slate font-body text-[14px] pl-11 pr-4 py-2.5 transition-colors"
                  />
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <span
                    role="status"
                    className="font-label text-[11px] font-semibold uppercase tracking-[0.1em] text-cyan whitespace-nowrap"
                  >
                    {isLoadingFeed
                      ? 'Querying Wire...'
                      : `${filteredDispatches.length} ${
                          filteredDispatches.length === 1 ? 'Dispatch' : 'Dispatches'
                        }`}
                  </span>
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setDebouncedQuery('');
                      }}
                      className="min-h-[40px] px-3.5 py-2 bg-graphite hover:bg-tint-hover border border-hairline-strong font-label text-[11px] font-bold uppercase tracking-[0.12em] text-ivory transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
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
            className="flex items-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar pt-1 mt-2 border-t border-hairline pr-8 sm:pr-0 [mask-image:linear-gradient(to_right,black_88%,transparent)] sm:[mask-image:none]"
          >
            {MASTHEAD_SECTIONS.map((section) => {
              const isSelected = activeSection === section;
              return (
                <button
                  key={section}
                  type="button"
                  onClick={() => {
                    setActiveSection(section);
                    if (section === 'Saved Dossier') {
                      dispatchesGridRef.current?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                      });
                    }
                  }}
                  aria-current={isSelected ? 'page' : undefined}
                  className={`relative font-label text-[11px] font-bold uppercase tracking-[0.14em] whitespace-nowrap py-2.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-full after:bg-cyan after:origin-left after:transition-transform after:duration-200 ${
                    isSelected
                      ? 'text-ivory after:scale-x-100'
                      : 'text-ash hover:text-ivory after:scale-x-0 hover:after:scale-x-100'
                  }`}
                >
                  {section === 'Saved Dossier'
                    ? `Saved Dossier (${savedDossier.length})`
                    : section}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* 3. Main Broadsheet Command Desk */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-8 space-y-8 lg:space-y-10">
        {/* Live Edition Control Strip */}
        <section
          aria-label="Edition bureau and live wire telemetry"
          className="space-y-3"
        >
          <div className="bg-carbon/90 border border-hairline px-3.5 sm:px-5 py-2.5 sm:py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 sm:gap-3">
            {/* Edition Bureau Country Switcher */}
            <div className="flex items-center gap-2 sm:gap-2.5 w-full lg:w-auto">
              <span className="inline-flex items-center gap-1.5 font-label text-[10px] font-bold uppercase tracking-[0.14em] text-ash shrink-0">
                <GlobeIcon className="w-3.5 h-3.5 text-cyan" />
                <span className="hidden sm:inline">Edition Bureau</span>
              </span>

              <div
                role="group"
                aria-label="Select edition country bureau"
                className="flex-1 sm:flex-initial grid grid-cols-5 sm:inline-flex border border-hairline bg-well"
              >
                {EDITION_BUREAUS.map((bureau, idx) => {
                  const isActive = selectedCountry === bureau.code;
                  return (
                    <button
                      key={bureau.code}
                      type="button"
                      onClick={() => handleSelectCountry(bureau.code)}
                      aria-pressed={isActive}
                      title={`${bureau.label} Edition`}
                      className={`min-h-[36px] px-2 sm:px-3.5 py-1.5 font-label text-[11px] font-bold uppercase tracking-[0.12em] text-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan ${
                        idx > 0 ? 'border-l border-hairline' : ''
                      } ${
                        isActive
                          ? 'bg-cyan/15 text-cyan'
                          : 'text-ash hover:text-ivory hover:bg-graphite/60'
                      }`}
                    >
                      {bureau.code}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Wire Status Telemetry Pill & Sync Control */}
            <div className="w-full lg:w-auto flex items-center justify-between lg:justify-end gap-2 sm:gap-2.5">
              <div
                role="status"
                className={`inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 border font-label text-[10px] font-bold uppercase tracking-[0.1em] sm:tracking-[0.12em] min-w-0 ${
                  isWireOffline
                    ? 'border-amber/40 bg-amber/10 text-amber'
                    : 'border-emerald/40 bg-emerald/10 text-emerald'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    isWireOffline
                      ? 'bg-amber'
                      : 'bg-emerald animate-live-pulse'
                  }`}
                />
                <span className="truncate">
                  {isWireOffline ? (
                    <>
                      <span className="sm:hidden">WIRE OFFLINE</span>
                      <span className="hidden sm:inline">WIRE OFFLINE • STANDBY</span>
                    </>
                  ) : (
                    <>
                      <span className="sm:hidden">LIVE WIRE</span>
                      <span className="hidden sm:inline">LIVE • WORLDNEWSAPI</span>
                    </>
                  )}
                </span>
                {!isWireOffline && activeQuota?.left != null && (
                  <span className="text-ivory/80 border-l border-emerald/30 pl-1.5 sm:pl-2 shrink-0">
                    {activeQuota.left} PTS
                  </span>
                )}
              </div>

              <span className="hidden sm:inline-block font-label text-[10px] uppercase tracking-[0.1em] text-muted-slate whitespace-nowrap">
                Synced {syncTimestampLabel}
              </span>

              <button
                type="button"
                onClick={handleSyncWire}
                disabled={isSyncing}
                className="min-h-[36px] shrink-0 inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 bg-well hover:bg-graphite border border-hairline-strong hover:border-cyan/60 font-label text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.1em] sm:tracking-[0.12em] text-ivory whitespace-nowrap transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                <SyncWireIcon
                  className={`w-3.5 h-3.5 text-cyan ${isSyncing ? 'animate-spin' : ''}`}
                />
                <span>{isSyncing ? 'Syncing...' : 'Sync Wire'}</span>
              </button>
            </div>
          </div>

          {/* Dismissible Graceful Fallback Banner */}
          {showFallbackBanner && (
            <div
              role="status"
              className="bg-amber/10 border border-amber/35 px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
                <ErrorIcon className="w-4 h-4 text-amber shrink-0 mt-0.5 sm:mt-0" />
                <p className="font-body text-[13px] text-ivory/90 leading-snug">
                  Live WorldNewsAPI feed unavailable (
                  <span className="text-amber font-medium">
                    {activeErrorMessage}
                  </span>
                  ).
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleSyncWire}
                  className="min-h-[34px] px-3 py-1 bg-amber/20 hover:bg-amber/30 border border-amber/50 font-label text-[10px] font-bold uppercase tracking-[0.12em] text-ivory transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                >
                  Retry Live Wire
                </button>
                <button
                  type="button"
                  aria-label="Dismiss archive fallback notice"
                  onClick={() => setDismissedErrorKey(activeErrorKey)}
                  className="w-8 h-8 flex items-center justify-center border border-hairline-strong hover:border-cyan/50 text-ash hover:text-ivory transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                >
                  <CloseIcon className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Hero Editorial Spread (12-Column Asymmetric Grid) */}
        <section
          aria-labelledby="lead-dispatch-heading"
          className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-stretch"
        >
          {/* Left 8 Columns — Lead Edition Dispatch */}
          {isLoadingTop && !topResult.lead ? (
            <div
              aria-label="Loading lead edition dispatch"
              className="lg:col-span-8 bg-carbon border border-hairline overflow-hidden animate-pulse"
            >
              <div className="aspect-[16/9] lg:aspect-auto lg:h-[300px] xl:h-[320px] w-full bg-well border-b border-hairline" />
              <div className="p-5 sm:p-7 space-y-4">
                <div className="h-8 bg-graphite w-5/6" />
                <div className="h-8 bg-graphite w-2/3" />
                <div className="h-4 bg-well w-full" />
                <div className="h-4 bg-well w-4/5" />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 border-y border-hairline">
                  <div className="h-14 bg-well" />
                  <div className="h-14 bg-well" />
                  <div className="h-14 bg-well" />
                </div>
                <div className="flex gap-3">
                  <div className="h-11 w-44 bg-graphite" />
                  <div className="h-11 w-36 bg-well" />
                </div>
              </div>
            </div>
          ) : heroLead ? (
            <article className="lg:col-span-8 bg-carbon border border-hairline flex flex-col justify-between overflow-hidden animate-fade-up">
              <div>
                {/* Cover Image with Dark Editorial Scrim (Preserved in Light & Dark Modes) */}
                <div className="relative aspect-[16/9] lg:aspect-auto lg:h-[300px] xl:h-[320px] w-full overflow-hidden bg-well border-b border-hairline group">
                  <DispatchImage
                    src={heroLead.image}
                    alt={heroLead.imageAlt || heroLead.headline}
                    section={heroLead.section}
                    seed={heroLead.id}
                    loading="eager"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#07080B] via-[#07080B]/55 to-transparent flex flex-col justify-between p-4 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 px-3 py-1 bg-[#07080B]/85 border border-[#E11D48]/50 font-label text-[10px] font-bold uppercase tracking-[0.14em] text-[#FB7185]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E11D48] animate-live-pulse" />
                        {isLight ? 'Lead Morning Edition' : 'Lead Night Edition'}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        {heroLead.sourceCountry && (
                          <span className="px-2 py-1 bg-[#07080B]/85 border border-white/15 font-label text-[10px] font-bold uppercase tracking-[0.12em] text-[#F4F1EA]">
                            {heroLead.sourceCountry}
                          </span>
                        )}
                        {heroLead.isLive && leadSentiment && (
                          <span
                            className={`px-2 py-1 border font-label text-[10px] font-bold uppercase tracking-[0.12em] ${leadSentiment.photoBadgeClass}`}
                          >
                            {leadSentiment.label}
                          </span>
                        )}
                        <span className="px-2.5 py-1 bg-[#07080B]/85 border border-white/15 font-label text-[10px] font-semibold uppercase tracking-[0.12em] text-[#38BDF8]">
                          {heroLead.readTime}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 font-label text-[11px] font-bold uppercase tracking-[0.12em] text-[#F4F1EA]/90">
                      <span className="text-[#38BDF8]">{heroLead.bureau}</span>
                      <span aria-hidden="true" className="text-[#9CA3AF]">
                        •
                      </span>
                      <span>{heroLead.dateline}</span>
                    </div>
                  </div>
                </div>

                {/* Lead Headline & Deck */}
                <div className="p-5 sm:p-7">
                  <h1
                    id="lead-dispatch-heading"
                    className="font-headline text-[26px] sm:text-[34px] lg:text-[36px] xl:text-[38px] font-extrabold text-ivory leading-[1.1] tracking-[-0.02em] mb-3"
                  >
                    {heroLead.headline}
                  </h1>

                  <p className="font-body text-[15px] sm:text-[16px] text-ash leading-relaxed mb-5">
                    {heroLead.deck}
                  </p>

                  {/* Key Takeaway Metadata Strip */}
                  {heroLead.keyPoints?.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-3.5 border-y border-hairline mb-5">
                      {heroLead.keyPoints.slice(0, 3).map((point, index) => (
                        <div
                          key={`${heroLead.id}-kp-${index}`}
                          className={
                            index > 0
                              ? 'sm:pl-4 sm:border-l sm:border-hairline'
                              : ''
                          }
                        >
                          <div className="font-label text-[10px] font-bold uppercase tracking-[0.14em] text-cyan mb-1">
                            Brief 0{index + 1}
                          </div>
                          <p className="font-body text-[13px] text-ivory/85 leading-snug line-clamp-3">
                            {point}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Lead Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveDispatch(heroLead)}
                        className="min-h-[44px] group relative overflow-hidden px-5 sm:px-6 py-3 bg-crimson hover:bg-crimson-hover text-on-crimson font-label text-[11px] font-bold uppercase tracking-[0.14em] shadow-[0_10px_30px_-10px_rgba(225,29,72,0.5)] transition-all flex items-center gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-carbon"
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
                        onClick={() => handleToggleSave(heroLead)}
                        aria-pressed={isLeadSaved}
                        className={`min-h-[44px] px-4 py-3 border font-label text-[11px] font-bold uppercase tracking-[0.12em] transition-colors inline-flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan ${
                          isLeadSaved
                            ? 'bg-crimson/15 border-crimson/60 text-crimson-hover'
                            : 'bg-well border-hairline-strong text-ivory hover:border-cyan/60 hover:text-cyan'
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
                      {heroLead.author}
                    </span>
                  </div>
                </div>
              </div>
            </article>
          ) : (
            <div className="lg:col-span-8 bg-carbon border border-hairline p-8 sm:p-10 flex flex-col items-start justify-center">
              <span className="inline-flex items-center gap-2 px-3 py-1 bg-amber/10 border border-amber/40 font-label text-[10px] font-bold uppercase tracking-[0.14em] text-amber mb-4">
                Live Wire Standby
              </span>
              <h1
                id="lead-dispatch-heading"
                className="font-headline text-[28px] sm:text-[34px] font-extrabold text-ivory leading-[1.15] tracking-[-0.02em] mb-3"
              >
                No Live Lead Dispatch Available
              </h1>
              <p className="font-body text-[15px] text-ash leading-relaxed max-w-xl mb-6">
                Connect the TimesNow backend proxy to stream live global breaking headlines and front-page stories from WorldNewsAPI for the {selectedCountry} bureau.
              </p>
              <button
                type="button"
                onClick={handleSyncWire}
                disabled={isSyncing}
                className="min-h-[44px] px-5 py-3 bg-crimson hover:bg-crimson-hover text-on-crimson font-label text-[11px] font-bold uppercase tracking-[0.14em] transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                <SyncWireIcon className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>Retry Live Wire</span>
              </button>
            </div>
          )}

          {/* Right 4 Columns — Live Wire & Global Bureau Pulse */}
          <aside
            aria-label="Live Wire and Global Bureau Telemetry"
            className="lg:col-span-4 flex flex-col gap-6 animate-slide-in-right"
          >
            {/* Chronological Live Wire */}
            <div className="bg-carbon border border-hairline p-5 sm:p-6 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3 pb-3.5 mb-3.5 border-b border-hairline">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-crimson animate-live-pulse" />
                    <h2 className="font-label text-[11px] font-bold uppercase tracking-[0.16em] text-crimson-hover">
                      {isLight ? 'Live Morning Wire' : 'Live Night Wire'}
                    </h2>
                  </div>
                  <span className="font-label text-[10px] font-semibold uppercase tracking-[0.1em] text-ash">
                    {selectedCountry} • Chronological
                  </span>
                </div>

                {isLoadingTop && topResult.wire.length === 0 ? (
                  <div className="space-y-4 animate-pulse">
                    {[0, 1, 2, 3, 4].map((slot) => (
                      <div key={slot} className="space-y-2 py-2 border-b border-hairline last:border-b-0">
                        <div className="h-3 w-28 bg-well" />
                        <div className="h-4 w-full bg-graphite" />
                      </div>
                    ))}
                  </div>
                ) : heroWire.length > 0 ? (
                  <div className="divide-y divide-hairline">
                    {heroWire.map((entry) => (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => handleOpenById(entry.dispatchId)}
                        className="group w-full text-left py-3 first:pt-1 last:pb-1 flex items-start justify-between gap-3 cursor-pointer hover:bg-tint-hover px-2 -mx-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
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
                            {entry.sourceCountry && (
                              <span className="px-1.5 py-0.5 bg-well border border-hairline font-label text-[9px] font-bold uppercase tracking-[0.1em] text-ivory/80">
                                {entry.sourceCountry}
                              </span>
                            )}
                          </div>
                          <h3 className="font-headline text-[15px] font-bold text-ivory leading-snug group-hover:text-cyan transition-colors line-clamp-2">
                            {entry.headline}
                          </h3>
                        </div>
                        <OpenInNewIcon className="w-4 h-4 text-muted-slate group-hover:text-cyan shrink-0 mt-1 transition-colors" />
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="bg-well border border-hairline p-4 text-center">
                    <p className="font-body text-[13px] text-ash leading-relaxed">
                      No live wire headlines available for the {selectedCountry} bureau.
                    </p>
                  </div>
                )}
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
                className="mt-4 min-h-[40px] pt-3.5 border-t border-hairline w-full flex items-center justify-between font-label text-[11px] font-bold uppercase tracking-[0.12em] text-ash hover:text-cyan transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                <span>Filter All Live Updates</span>
                <ArrowDownwardIcon className="w-4 h-4" />
              </button>
            </div>

            {/* Global Bureau Telemetry Strip */}
            <div className="bg-carbon border border-hairline p-5">
              <div className="flex items-center justify-between gap-2 mb-3.5 pb-2.5 border-b border-hairline">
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
                    className="bg-well border border-hairline px-3 py-2.5 flex flex-col gap-1"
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
          <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-hairline">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-2 h-2 bg-cyan inline-block" />
                <span className="font-label text-[11px] font-bold uppercase tracking-[0.16em] text-cyan">
                  {activeSection === 'Saved Dossier'
                    ? 'Personal Intelligence Dossier'
                    : `${selectedCountry} Bureau Reporting`}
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
                {isLoadingFeed
                  ? 'Fetching live dispatches...'
                  : `Showing ${filteredDispatches.length} ${
                      filteredDispatches.length === 1 ? 'Dispatch' : 'Dispatches'
                    }${normalizedQuery ? ` for "${searchQuery.trim()}"` : ''}`}
              </span>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="min-h-[38px] px-3 py-1.5 bg-well hover:bg-graphite border border-hairline-strong font-label text-[10px] font-bold uppercase tracking-[0.12em] text-cyan transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>

          {/* Loading Skeletons */}
          {isLoadingFeed ? (
            <div
              aria-label="Loading curated dispatches"
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {[0, 1, 2, 3].map((slot) => (
                <div
                  key={slot}
                  className="bg-carbon border border-hairline overflow-hidden animate-pulse"
                >
                  <div className="aspect-[16/9] w-full bg-well border-b border-hairline" />
                  <div className="p-5 sm:p-6 space-y-3">
                    <div className="h-3 w-32 bg-well" />
                    <div className="h-6 w-5/6 bg-graphite" />
                    <div className="h-6 w-2/3 bg-graphite" />
                    <div className="h-4 w-full bg-well" />
                    <div className="h-4 w-4/5 bg-well" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredDispatches.length === 0 ? (
            <div className="bg-carbon border border-hairline p-8 sm:p-10 text-center max-w-2xl mx-auto">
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
                  ? `Bookmark any dispatch from the ${isLight ? 'Morning Edition' : 'Night Edition'} or Live Wire to store its full snapshot in your reading dossier.`
                  : 'Try clearing your wire query, switching edition countries, or returning to All Desks.'}
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="min-h-[44px] px-5 py-3 bg-crimson hover:bg-crimson-hover font-label text-[11px] font-bold uppercase tracking-[0.14em] text-on-crimson transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                Browse All Desks
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Photographic Feature Cards (Balanced 2-Col Grid, Zero Orphan Gaps) */}
              {photoDispatches.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {photoDispatches.map((item, idx) => {
                    const isSaved = savedSet.has(item.id);
                    const sentiment = getSentimentMeta(item);
                    const spanFull =
                      photoDispatches.length % 2 === 1 && idx === 0;
                    return (
                      <article
                        key={item.id}
                        className={`group bg-carbon border border-hairline hover:border-hairline-strong transition-colors flex flex-col justify-between overflow-hidden ${
                          spanFull ? 'md:col-span-2' : ''
                        }`}
                      >
                        <div>
                          <div
                            className={`relative w-full overflow-hidden bg-well border-b border-hairline ${
                              spanFull
                                ? 'aspect-[16/9] md:aspect-[21/9]'
                                : 'aspect-[16/9]'
                            }`}
                          >
                            <DispatchImage
                              src={item.image}
                              alt={item.imageAlt || item.headline}
                              section={item.section}
                              seed={item.id}
                              loading={idx < 2 ? 'eager' : 'lazy'}
                              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#07080B]/90 via-transparent to-transparent flex items-end justify-between gap-2 p-4">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-label text-[10px] font-bold uppercase tracking-[0.14em] text-[#38BDF8] bg-[#07080B]/85 border border-[#38BDF8]/30 px-2.5 py-1">
                                  {item.bureau}
                                </span>
                                {item.sourceCountry && (
                                  <span className="font-label text-[10px] font-bold uppercase tracking-[0.12em] text-[#F4F1EA] bg-[#07080B]/85 border border-white/15 px-2 py-1">
                                    {item.sourceCountry}
                                  </span>
                                )}
                              </div>
                              <span className="font-label text-[10px] font-medium uppercase tracking-[0.1em] text-[#F4F1EA]/90 bg-[#07080B]/85 border border-white/15 px-2.5 py-1">
                                {item.timestamp} • {item.readTime}
                              </span>
                            </div>
                          </div>

                          <div className="p-5 sm:p-6">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                              <span className="font-label text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-slate">
                                {item.dateline}
                              </span>
                              {item.isLive && (
                                <span
                                  className={`px-2 py-0.5 border font-label text-[9px] font-bold uppercase tracking-[0.12em] ${sentiment.badgeClass}`}
                                >
                                  {sentiment.label}
                                </span>
                              )}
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
                            <p className="font-body text-[14px] sm:text-[15px] text-ash leading-relaxed line-clamp-3">
                              {item.deck}
                            </p>
                          </div>
                        </div>

                        <div className="px-4 sm:px-6 py-3.5 border-t border-hairline bg-well/40 flex flex-wrap items-center justify-between gap-2.5">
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
                            onClick={() => handleToggleSave(item)}
                            className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 border font-label text-[10px] font-bold uppercase tracking-[0.1em] whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan ${
                              isSaved
                                ? 'bg-crimson/15 border-crimson/55 text-crimson-hover'
                                : 'bg-well border-hairline-strong text-ash hover:text-ivory hover:border-cyan/50'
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

              {/* Broadsheet Briefing Cards (Balanced 2-Col Grid, Zero Orphan Gaps) */}
              {briefingDispatches.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {briefingDispatches.map((item, idx) => {
                    const isSaved = savedSet.has(item.id);
                    const sentiment = getSentimentMeta(item);
                    const spanFull =
                      briefingDispatches.length % 2 === 1 && idx === 0;
                    return (
                      <article
                        key={item.id}
                        className={`group bg-carbon border border-hairline hover:border-hairline-strong transition-colors p-5 sm:p-6 flex flex-col justify-between ${
                          spanFull ? 'md:col-span-2' : ''
                        }`}
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3.5 border-b border-hairline">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-label text-[10px] font-bold uppercase tracking-[0.14em] text-cyan">
                                {item.bureau}
                              </span>
                              {item.sourceCountry && (
                                <span className="px-1.5 py-0.5 bg-well border border-hairline font-label text-[9px] font-bold uppercase tracking-[0.1em] text-ivory/85">
                                  {item.sourceCountry}
                                </span>
                              )}
                              {item.isLive && (
                                <span
                                  className={`px-1.5 py-0.5 border font-label text-[9px] font-bold uppercase tracking-[0.1em] ${sentiment.badgeClass}`}
                                >
                                  {sentiment.label}
                                </span>
                              )}
                            </div>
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

                          <p className="font-body text-[14px] text-ash leading-relaxed mb-5 line-clamp-3">
                            {item.deck}
                          </p>
                        </div>

                        <div className="pt-3.5 border-t border-hairline flex flex-wrap items-center justify-between gap-2.5">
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
                            onClick={() => handleToggleSave(item)}
                            className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 border font-label text-[10px] font-bold uppercase tracking-[0.1em] whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan ${
                              isSaved
                                ? 'bg-crimson/15 border-crimson/55 text-crimson-hover'
                                : 'bg-well border-hairline-strong text-ash hover:text-ivory hover:border-cyan/50'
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

        {/* 5. Live Wire Digest & Subscriber Press Pass */}
        <ArchiveAndPassStrip
          user={user}
          dispatches={liveDigestPool}
          selectedCountry={selectedCountry}
          isLoading={isSyncing}
          onOpenDispatch={setActiveDispatch}
          onSelectSection={(desk) => {
            setActiveSection(desk);
            dispatchesGridRef.current?.scrollIntoView({
              behavior: 'smooth',
              block: 'start',
            });
          }}
          onRefreshSession={refreshSession}
        />
      </main>

      {/* 6. Broadsheet Editorial Footer */}
      <footer className="relative z-10 bg-carbon/80 border-t border-hairline mt-12">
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
              Saved Dossier ({savedDossier.length})
            </button>
            <button
              type="button"
              onClick={() => scrollToElement('wire-digest')}
              className="min-h-[38px] font-label text-[12px] font-bold uppercase tracking-[0.12em] text-ash hover:text-ivory transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
            >
              Wire Digest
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
