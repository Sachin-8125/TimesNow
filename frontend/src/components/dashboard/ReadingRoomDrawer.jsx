import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { getSentimentMeta } from '../../lib/newsApi';
import {
  BookmarkAddedIcon,
  BookmarkAddIcon,
  CheckCircleIcon,
  CloseIcon,
  LinkIcon,
  OpenInNewIcon,
  SummarizeIcon,
} from './DashboardIcons';
import { DispatchImage } from './DispatchImage';

export function ReadingRoomDrawer({
  dispatch,
  isSaved,
  onToggleSave,
  onClose,
}) {
  const { isLight } = useTheme();
  const [fontScale, setFontScale] = useState('standard');
  const [copyState, setCopyState] = useState(null);
  const closeButtonRef = useRef(null);
  const previousDispatchIdRef = useRef(null);

  const copyStatus =
    dispatch && copyState?.dispatchId === dispatch.id ? copyState.message : null;

  useEffect(() => {
    if (!dispatch) {
      previousDispatchIdRef.current = null;
      return undefined;
    }

    if (previousDispatchIdRef.current !== dispatch.id) {
      previousDispatchIdRef.current = dispatch.id;
      closeButtonRef.current?.focus();
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [dispatch, onClose]);

  useEffect(() => {
    if (!copyState) return undefined;
    const timer = window.setTimeout(() => setCopyState(null), 2600);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  if (!dispatch) return null;

  const sentiment = getSentimentMeta(dispatch);
  const paragraphs =
    Array.isArray(dispatch.paragraphs) && dispatch.paragraphs.length > 0
      ? dispatch.paragraphs
      : [dispatch.deck].filter(Boolean);

  async function handleCopyLink() {
    const shareUrl =
      dispatch.url ||
      `${window.location.origin}/dashboard?dispatch=${encodeURIComponent(dispatch.id)}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setCopyState({
          dispatchId: dispatch.id,
          message: 'Dispatch link copied to clipboard',
        });
      } else {
        setCopyState({
          dispatchId: dispatch.id,
          message: `Share path: /dashboard?dispatch=${dispatch.id}`,
        });
      }
    } catch {
      setCopyState({
        dispatchId: dispatch.id,
        message: `Share path: /dashboard?dispatch=${dispatch.id}`,
      });
    }
  }

  const proseSizeClass =
    fontScale === 'large'
      ? 'text-[17px] sm:text-[18px] leading-[1.85]'
      : 'text-[15px] sm:text-[16px] leading-[1.75]';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reading-room-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close reading room"
        onClick={onClose}
        className="fixed inset-0 bg-[#07080B]/65 backdrop-blur-sm cursor-pointer"
      />

      {/* Slide-over Broadsheet Panel */}
      <aside className="relative z-10 w-full max-w-2xl bg-carbon border-l border-hairline-strong drawer-panel-shadow flex flex-col h-full animate-slide-in-right">
        {/* Top Utility Toolbar */}
        <div className="shrink-0 px-5 sm:px-8 py-3.5 bg-obsidian/95 border-b border-hairline flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-2 h-2 rounded-full bg-crimson animate-live-pulse shrink-0" />
            <span className="font-label text-[11px] font-bold uppercase tracking-[0.14em] text-crimson-hover truncate">
              Reading Room
            </span>
            <span aria-hidden="true" className="text-muted-slate text-[11px]">
              /
            </span>
            <span className="font-label text-[11px] font-semibold uppercase tracking-[0.1em] text-cyan truncate">
              {dispatch.bureau}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Font Size Toggle */}
            <div
              role="group"
              aria-label="Reading text size"
              className="inline-flex border border-hairline bg-well"
            >
              <button
                type="button"
                onClick={() => setFontScale('standard')}
                aria-pressed={fontScale === 'standard'}
                className={`min-h-[38px] px-3 py-1.5 font-label text-[10px] font-bold uppercase tracking-[0.1em] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan ${
                  fontScale === 'standard'
                    ? 'bg-graphite text-ivory'
                    : 'text-ash hover:text-ivory'
                }`}
              >
                Standard
              </button>
              <button
                type="button"
                onClick={() => setFontScale('large')}
                aria-pressed={fontScale === 'large'}
                className={`min-h-[38px] px-3 py-1.5 font-label text-[10px] font-bold uppercase tracking-[0.1em] border-l border-hairline transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan ${
                  fontScale === 'large'
                    ? 'bg-graphite text-cyan'
                    : 'text-ash hover:text-ivory'
                }`}
              >
                Large
              </button>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close Reading Room Drawer"
              className="w-10 h-10 flex items-center justify-center border border-hairline-strong bg-well hover:bg-graphite hover:border-crimson/60 text-ash hover:text-ivory transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
            >
              <CloseIcon className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>

        {/* Scrollable Editorial Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-7 space-y-6">
          {/* Dateline, Source Country, Sentiment & Read Time */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-hairline">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-label text-[11px] font-semibold uppercase tracking-[0.12em] text-ash">
                {dispatch.dateline || `${dispatch.bureau} • ${dispatch.timestamp}`}
              </span>
              {dispatch.sourceCountry && (
                <span className="px-2 py-0.5 bg-well border border-hairline font-label text-[10px] font-bold uppercase tracking-[0.12em] text-ivory">
                  {dispatch.sourceCountry}
                </span>
              )}
              {dispatch.isLive && (
                <span
                  className={`px-2 py-0.5 border font-label text-[10px] font-bold uppercase tracking-[0.12em] ${sentiment.badgeClass}`}
                >
                  {sentiment.label}
                </span>
              )}
            </div>
            <span className="font-label text-[11px] font-bold uppercase tracking-[0.1em] text-cyan">
              {dispatch.timestamp} • {dispatch.readTime}
            </span>
          </div>

          <h2
            id="reading-room-title"
            className="font-headline text-[28px] sm:text-[34px] font-extrabold text-ivory leading-[1.14] tracking-[-0.02em]"
          >
            {dispatch.headline}
          </h2>

          {dispatch.deck && (
            <p className="font-body text-[16px] sm:text-[17px] text-ivory/85 leading-relaxed border-l-2 border-crimson pl-4">
              {dispatch.deck}
            </p>
          )}

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-y border-hairline">
            <div className="font-label text-[11px] uppercase tracking-[0.08em] text-ash">
              {dispatch.author || `TimesNow ${dispatch.bureau} Desk`}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onToggleSave(dispatch)}
                aria-pressed={isSaved}
                className={`min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 border font-label text-[11px] font-bold uppercase tracking-[0.1em] whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan ${
                  isSaved
                    ? 'bg-crimson/15 border-crimson/60 text-crimson-hover'
                    : 'bg-well border-hairline-strong text-ivory hover:border-cyan/60 hover:text-cyan'
                }`}
              >
                {isSaved ? (
                  <BookmarkAddedIcon className="w-[15px] h-[15px]" />
                ) : (
                  <BookmarkAddIcon className="w-[15px] h-[15px]" />
                )}
                <span>{isSaved ? 'Saved in Dossier' : 'Save to Dossier'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyLink}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 bg-well border border-hairline-strong hover:border-cyan/50 font-label text-[11px] font-bold uppercase tracking-[0.1em] text-ash hover:text-ivory whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                <LinkIcon className="w-[15px] h-[15px]" />
                <span>Copy Dispatch Link</span>
              </button>

              {dispatch.url && (
                <a
                  href={dispatch.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 bg-cyan/10 border border-cyan/45 hover:bg-cyan/20 hover:border-cyan font-label text-[11px] font-bold uppercase tracking-[0.1em] text-cyan whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                >
                  <span>Open Original Source</span>
                  <OpenInNewIcon className="w-[14px] h-[14px]" />
                </a>
              )}
            </div>
          </div>

          {copyStatus && (
            <div
              role="status"
              className="px-3.5 py-2 bg-cyan/10 border border-cyan/35 font-label text-[11px] font-semibold uppercase tracking-[0.08em] text-cyan flex items-center gap-2"
            >
              <CheckCircleIcon className="w-[15px] h-[15px]" />
              <span>{copyStatus}</span>
            </div>
          )}

          {/* Editorial Photography with Resilient Fallback */}
          {dispatch.image && (
            <figure className="border border-hairline bg-well overflow-hidden">
              <div className="aspect-[16/9] w-full overflow-hidden">
                <DispatchImage
                  src={dispatch.image}
                  alt={dispatch.imageAlt || dispatch.headline}
                  section={dispatch.section}
                  seed={dispatch.id}
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="px-4 py-2.5 border-t border-hairline font-label text-[10px] uppercase tracking-[0.1em] text-ash">
                TimesNow {isLight ? 'Morning' : 'Nocturnal'} Wire Photography • {dispatch.bureau}
                {dispatch.sourceCountry ? ` • ${dispatch.sourceCountry}` : ''}
              </figcaption>
            </figure>
          )}

          {/* Key Intelligence Takeaway Box */}
          {dispatch.keyPoints?.length > 0 && (
            <div className="bg-well border border-hairline border-l-4 border-l-cyan p-5 space-y-2.5">
              <div className="flex items-center gap-2 font-label text-[11px] font-bold uppercase tracking-[0.14em] text-cyan">
                <SummarizeIcon className="w-4 h-4" />
                <span>Key Intelligence Brief</span>
              </div>
              <ul className="space-y-2">
                {dispatch.keyPoints.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 font-body text-[14px] text-ivory/90 leading-relaxed"
                  >
                    <span
                      aria-hidden="true"
                      className="text-crimson-hover font-bold mt-0.5"
                    >
                      ◆
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Editorial Prose */}
          <div className="space-y-5 pb-6">
            {paragraphs.map((paragraph, idx) => (
              <p
                key={`${dispatch.id}-p-${idx}`}
                className={`font-body text-ivory/90 ${proseSizeClass} ${
                  idx === 0
                    ? 'first-letter:font-headline first-letter:text-[42px] first-letter:font-extrabold first-letter:text-ivory first-letter:float-left first-letter:mr-3 first-letter:leading-[0.9] first-letter:pt-1'
                    : ''
                }`}
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="shrink-0 px-5 sm:px-8 py-4 bg-obsidian/95 border-t border-hairline flex items-center justify-between gap-3">
          <span className="font-label text-[11px] uppercase tracking-[0.1em] text-muted-slate">
            TimesNow Reader Compact • Zero Trackers
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 py-2 bg-graphite hover:bg-tint-hover border border-hairline-strong font-label text-[11px] font-bold uppercase tracking-[0.12em] text-ivory whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
          >
            Return to Desk
          </button>
        </div>
      </aside>
    </div>
  );
}
