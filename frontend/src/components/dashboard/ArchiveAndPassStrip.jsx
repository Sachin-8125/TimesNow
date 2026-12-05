import { useState } from 'react';
import { ARCHIVE_EDITIONS } from '../../data/dispatches';
import {
  ArrowForwardIcon,
  CheckCircleIcon,
  ErrorIcon,
  HistoryEduIcon,
  SyncLockIcon,
  VerifiedUserIcon,
} from './DashboardIcons';

function formatLastLogin(value) {
  if (!value) return 'Current Night Session';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'Current Night Session';
  return `${parsed.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
    hour12: false,
  })} UTC`;
}

export function ArchiveAndPassStrip({
  user,
  onOpenDispatch,
  onRefreshSession,
}) {
  const [selectedYear, setSelectedYear] = useState(ARCHIVE_EDITIONS[0].year);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [sessionStatus, setSessionStatus] = useState(null);

  const selectedEdition =
    ARCHIVE_EDITIONS.find((edition) => edition.year === selectedYear) ??
    ARCHIVE_EDITIONS[0];

  const subscriberName = user?.name?.trim() || 'Night Edition Subscriber';
  const subscriberEmail = user?.email?.trim() || 'Authenticated Press Pass';
  const subscriberRole = (user?.role || 'subscriber').toUpperCase();

  async function handleVerifySession() {
    setIsRefreshing(true);
    setSessionStatus(null);
    try {
      await onRefreshSession();
      const verifiedAt = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        timeZone: 'UTC',
        hour12: false,
      });
      setSessionStatus({
        tone: 'emerald',
        message: `Session token rotated & verified at ${verifiedAt} UTC.`,
      });
    } catch {
      setSessionStatus({
        tone: 'crimson',
        message:
          'Session verification failed — please sign in again if your pass expired.',
      });
    } finally {
      setIsRefreshing(false);
    }
  }

  return (
    <section
      id="archive-explorer"
      aria-labelledby="archive-section-heading"
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pt-2"
    >
      {/* Left 7 Columns — 1884–Present Digital Archive Explorer */}
      <div className="lg:col-span-7 bg-carbon border border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.08] mb-5">
            <div className="flex items-center gap-2.5">
              <HistoryEduIcon className="w-[18px] h-[18px] text-amber" />
              <h2
                id="archive-section-heading"
                className="font-label text-[11px] font-bold uppercase tracking-[0.16em] text-amber"
              >
                1884–Present Digital Archive
              </h2>
            </div>
            <span className="font-label text-[11px] font-medium uppercase tracking-[0.08em] text-ash">
              142 Years Indexed
            </span>
          </div>

          {/* Year Selector Timeline */}
          <div
            role="tablist"
            aria-label="Historical broadsheet editions"
            className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-6"
          >
            {ARCHIVE_EDITIONS.map((edition) => {
              const isActive = edition.year === selectedEdition.year;
              return (
                <button
                  key={edition.year}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedYear(edition.year)}
                  className={`min-h-[44px] py-2.5 px-3 border font-headline text-[18px] font-extrabold tracking-tight transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan ${
                    isActive
                      ? 'bg-graphite border-amber text-amber shadow-[0_0_20px_-8px_rgba(245,158,11,0.5)]'
                      : 'bg-well border-white/[0.08] text-ash hover:text-ivory hover:border-white/25'
                  }`}
                >
                  {edition.year}
                </button>
              );
            })}
          </div>

          {/* Active Archival Front-Page Card */}
          <div className="bg-well border border-white/[0.08] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="font-label text-[11px] font-bold uppercase tracking-[0.12em] text-cyan">
                {selectedEdition.volume}
              </span>
              <span className="font-label text-[11px] uppercase tracking-[0.1em] text-muted-slate">
                {selectedEdition.dateline}
              </span>
            </div>

            <h3 className="font-headline text-[22px] sm:text-[26px] font-extrabold text-ivory leading-[1.2] mb-3">
              {selectedEdition.headline}
            </h3>

            <p className="font-body text-[14px] sm:text-[15px] text-ash leading-relaxed mb-5">
              {selectedEdition.synopsis}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/[0.06]">
              <span className="font-label text-[10px] font-bold uppercase tracking-[0.14em] text-amber px-2.5 py-1 bg-amber/10 border border-amber/30">
                {selectedEdition.desk}
              </span>

              <button
                type="button"
                onClick={() => onOpenDispatch(selectedEdition.dispatch)}
                className="min-h-[40px] inline-flex items-center gap-2 py-2 font-label text-[11px] font-bold uppercase tracking-[0.12em] text-ivory hover:text-cyan transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                <span>Inspect Archival Clipping</span>
                <ArrowForwardIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right 5 Columns — Subscriber Press Pass & Session Integrity */}
      <aside
        id="press-pass-panel"
        aria-labelledby="press-pass-heading"
        className="lg:col-span-5 relative bg-carbon border border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 w-1 h-full bg-cyan"
        />

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <h2
              id="press-pass-heading"
              className="font-label text-[11px] font-bold uppercase tracking-[0.16em] text-cyan"
            >
              Subscriber Press Pass
            </h2>
            <span className="inline-flex items-center gap-1.5 font-label text-[10px] font-bold uppercase tracking-[0.12em] text-emerald px-2.5 py-1 bg-emerald/10 border border-emerald/30">
              <VerifiedUserIcon className="w-[14px] h-[14px]" />
              <span>Zero Trackers</span>
            </span>
          </div>

          {/* Subscriber Identity Block */}
          <div className="bg-well border border-white/[0.08] p-4 mb-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="font-headline text-[21px] font-bold text-ivory truncate">
                  {subscriberName}
                </div>
                <div className="font-body text-[13px] text-ash truncate mt-0.5">
                  {subscriberEmail}
                </div>
              </div>
              <span className="shrink-0 px-2.5 py-1 bg-cyan/10 border border-cyan/35 font-label text-[10px] font-bold uppercase tracking-[0.12em] text-cyan">
                {subscriberRole}
              </span>
            </div>

            <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2 font-label text-[11px] text-ash">
              <span className="uppercase tracking-[0.08em]">Last Verified</span>
              <span className="text-ivory font-semibold">
                {formatLastLogin(user?.lastLoginAt)}
              </span>
            </div>
          </div>

          {/* Security Telemetry Row */}
          <div className="grid grid-cols-2 gap-4 py-4 border-y border-white/[0.08] mb-5">
            <div>
              <div className="font-headline text-[22px] sm:text-[24px] font-extrabold text-ivory tracking-tight leading-none mb-1.5">
                TLS 1.3
              </div>
              <div className="font-label text-[10px] font-bold uppercase tracking-[0.1em] text-ash">
                Transport Guard
              </div>
            </div>
            <div className="pl-4 border-l border-white/[0.08]">
              <div className="font-headline text-[22px] sm:text-[24px] font-extrabold text-emerald tracking-tight leading-none mb-1.5">
                HttpOnly
              </div>
              <div className="font-label text-[10px] font-bold uppercase tracking-[0.1em] text-ash">
                Cookie Rotation
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {sessionStatus && (
            <div
              role="status"
              className={`px-3.5 py-2.5 border font-body text-[13px] flex items-start gap-2 ${
                sessionStatus.tone === 'emerald'
                  ? 'bg-emerald/10 border-emerald/40 text-emerald'
                  : 'bg-crimson/10 border-crimson/45 text-crimson-hover'
              }`}
            >
              {sessionStatus.tone === 'emerald' ? (
                <CheckCircleIcon className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <ErrorIcon className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{sessionStatus.message}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleVerifySession}
            disabled={isRefreshing}
            className="min-h-[44px] w-full py-3 px-4 bg-graphite hover:bg-white/10 border border-white/15 hover:border-cyan/60 font-label text-[11px] font-bold uppercase tracking-[0.14em] text-ivory transition-colors flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
          >
            {isRefreshing ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-cyan border-t-transparent rounded-full animate-spin" />
                <span>Verifying Session...</span>
              </>
            ) : (
              <>
                <SyncLockIcon className="w-4 h-4 text-cyan" />
                <span>Verify / Refresh Session</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </section>
  );
}
