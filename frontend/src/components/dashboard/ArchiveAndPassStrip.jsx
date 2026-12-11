import { useMemo, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { getSentimentMeta } from '../../lib/newsApi';
import {
  ArrowForwardIcon,
  CheckCircleIcon,
  ErrorIcon,
  GlobeIcon,
  SyncLockIcon,
  VerifiedUserIcon,
} from './DashboardIcons';

function formatLastLogin(value, editionName = 'Night') {
  if (!value) return `Current ${editionName} Session`;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return `Current ${editionName} Session`;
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
  dispatches = [],
  selectedCountry = 'US',
  isLoading = false,
  onOpenDispatch,
  onSelectSection,
  onRefreshSession,
}) {
  const { isLight } = useTheme();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [sessionStatus, setSessionStatus] = useState(null);

  const digest = useMemo(() => {
    const seen = new Set();
    const unique = [];
    for (const item of dispatches) {
      if (!item?.id || seen.has(item.id)) continue;
      seen.add(item.id);
      unique.push(item);
    }

    const sentimentCounts = { Constructive: 0, Neutral: 0, Critical: 0 };
    const deskMap = new Map();
    const countrySet = new Set();

    for (const item of unique) {
      const { label } = getSentimentMeta(item);
      sentimentCounts[label] = (sentimentCounts[label] || 0) + 1;

      const deskName = item.section || 'Live Updates';
      deskMap.set(deskName, (deskMap.get(deskName) || 0) + 1);

      if (item.sourceCountry) {
        countrySet.add(item.sourceCountry);
      }
    }

    const topDesks = [...deskMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    return {
      total: unique.length,
      countries: countrySet.size,
      sentimentCounts,
      topDesks,
      highlights: unique.slice(0, 3),
    };
  }, [dispatches]);

  const editionName = isLight ? 'Morning' : 'Night';
  const subscriberName = user?.name?.trim() || `${editionName} Edition Subscriber`;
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
      id="wire-digest"
      aria-labelledby="wire-digest-heading"
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pt-2"
    >
      {/* Left 7 Columns — Live WorldNewsAPI Edition Digest */}
      <div className="lg:col-span-7 bg-carbon border border-hairline p-6 sm:p-8 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-hairline mb-5">
            <div className="flex items-center gap-2.5">
              <GlobeIcon className="w-[18px] h-[18px] text-cyan" />
              <h2
                id="wire-digest-heading"
                className="font-label text-[11px] font-bold uppercase tracking-[0.16em] text-cyan"
              >
                Live Wire Digest • {selectedCountry} Bureau
              </h2>
            </div>
            <span className="font-label text-[11px] font-medium uppercase tracking-[0.08em] text-ash">
              {digest.total} Live {digest.total === 1 ? 'Dispatch' : 'Dispatches'}
            </span>
          </div>

          {isLoading && digest.total === 0 ? (
            <div className="space-y-4 animate-pulse">
              <div className="grid grid-cols-3 gap-3">
                <div className="h-20 bg-well" />
                <div className="h-20 bg-well" />
                <div className="h-20 bg-well" />
              </div>
              <div className="h-28 bg-well" />
              <div className="h-28 bg-well" />
            </div>
          ) : digest.total === 0 ? (
            <div className="bg-well border border-hairline p-6 text-center">
              <p className="font-body text-[14px] text-ash leading-relaxed">
                No live dispatches are currently loaded for the{' '}
                <span className="text-ivory font-medium">{selectedCountry}</span>{' '}
                bureau. Use <span className="text-cyan font-medium">Sync Wire</span>{' '}
                above to pull the latest global reporting.
              </p>
            </div>
          ) : (
            <>
              {/* Live Sentiment & Coverage Telemetry */}
              <div className="grid grid-cols-3 gap-3 mb-5">
                <div className="bg-well border border-hairline p-3.5">
                  <div className="font-headline text-[24px] font-extrabold text-emerald leading-none mb-1.5">
                    {digest.sentimentCounts.Constructive}
                  </div>
                  <div className="font-label text-[10px] font-bold uppercase tracking-[0.1em] text-ash">
                    Constructive
                  </div>
                </div>
                <div className="bg-well border border-hairline p-3.5">
                  <div className="font-headline text-[24px] font-extrabold text-ivory leading-none mb-1.5">
                    {digest.sentimentCounts.Neutral}
                  </div>
                  <div className="font-label text-[10px] font-bold uppercase tracking-[0.1em] text-ash">
                    Neutral Tone
                  </div>
                </div>
                <div className="bg-well border border-hairline p-3.5">
                  <div className="font-headline text-[24px] font-extrabold text-crimson-hover leading-none mb-1.5">
                    {digest.sentimentCounts.Critical}
                  </div>
                  <div className="font-label text-[10px] font-bold uppercase tracking-[0.1em] text-ash">
                    Critical Tone
                  </div>
                </div>
              </div>

              {/* Active Desk Filters Derived From Live Feed */}
              {digest.topDesks.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 mb-5">
                  <span className="font-label text-[10px] font-bold uppercase tracking-[0.12em] text-muted-slate mr-1">
                    Active Desks:
                  </span>
                  {digest.topDesks.map(([deskName, count]) => (
                    <button
                      key={deskName}
                      type="button"
                      onClick={() => onSelectSection?.(deskName)}
                      className="min-h-[34px] px-2.5 py-1 bg-well hover:bg-graphite border border-hairline hover:border-cyan/50 font-label text-[10px] font-bold uppercase tracking-[0.1em] text-ivory/90 hover:text-cyan transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                    >
                      {deskName} ({count})
                    </button>
                  ))}
                </div>
              )}

              {/* Top Live Wire Highlights */}
              <div className="divide-y divide-hairline bg-well border border-hairline px-4 sm:px-5">
                {digest.highlights.map((item) => (
                  <div
                    key={item.id}
                    className="py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-label text-[10px] font-bold uppercase tracking-[0.12em] text-cyan">
                          {item.bureau}
                        </span>
                        <span aria-hidden="true" className="text-muted-slate text-[10px]">
                          •
                        </span>
                        <span className="font-label text-[10px] uppercase tracking-[0.08em] text-ash">
                          {item.timestamp}
                        </span>
                      </div>
                      <h3 className="font-headline text-[16px] sm:text-[17px] font-bold text-ivory leading-snug line-clamp-1">
                        {item.headline}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenDispatch(item)}
                      className="min-h-[38px] shrink-0 inline-flex items-center gap-1.5 font-label text-[10px] font-bold uppercase tracking-[0.12em] text-ivory hover:text-cyan transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                    >
                      <span>Open</span>
                      <ArrowForwardIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Right 5 Columns — Subscriber Press Pass & Session Integrity */}
      <aside
        id="press-pass-panel"
        aria-labelledby="press-pass-heading"
        className="lg:col-span-5 relative bg-carbon border border-hairline p-6 sm:p-8 flex flex-col justify-between overflow-hidden"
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
          <div className="bg-well border border-hairline p-4 mb-5">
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

            <div className="mt-4 pt-3 border-t border-hairline flex items-center justify-between gap-2 font-label text-[11px] text-ash">
              <span className="uppercase tracking-[0.08em]">Last Verified</span>
              <span className="text-ivory font-semibold">
                {formatLastLogin(user?.lastLoginAt, editionName)}
              </span>
            </div>
          </div>

          {/* Security Telemetry Row */}
          <div className="grid grid-cols-2 gap-4 py-4 border-y border-hairline mb-5">
            <div>
              <div className="font-headline text-[22px] sm:text-[24px] font-extrabold text-ivory tracking-tight leading-none mb-1.5">
                TLS 1.3
              </div>
              <div className="font-label text-[10px] font-bold uppercase tracking-[0.1em] text-ash">
                Transport Guard
              </div>
            </div>
            <div className="pl-4 border-l border-hairline">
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
            className="min-h-[44px] w-full py-3 px-4 bg-graphite hover:bg-tint-hover border border-hairline-strong hover:border-cyan/60 font-label text-[11px] font-bold uppercase tracking-[0.14em] text-ivory transition-colors flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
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
