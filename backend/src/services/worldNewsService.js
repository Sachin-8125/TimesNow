import { env } from '../config/env.js';

const WORLD_NEWS_BASE_URL = 'https://api.worldnewsapi.com';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const UPSTREAM_TIMEOUT_MS = 12_000;
const UPSTREAM_MIN_GAP_MS = 280;
const RATE_LIMIT_RETRY_DELAY_MS = 700;

const responseCache = new Map();
const inFlightRequests = new Map();

let upstreamQueue = Promise.resolve();
let lastUpstreamFinishedAt = 0;

function enqueueUpstreamCall(task) {
    const run = async () => {
        const elapsed = Date.now() - lastUpstreamFinishedAt;
        if (elapsed < UPSTREAM_MIN_GAP_MS) {
            await new Promise((resolve) =>
                setTimeout(resolve, UPSTREAM_MIN_GAP_MS - elapsed),
            );
        }
        try {
            return await task();
        } finally {
            lastUpstreamFinishedAt = Date.now();
        }
    };

    const next = upstreamQueue.then(run, run);
    upstreamQueue = next.catch(() => {});
    return next;
}

const SECTION_QUERY_CONFIG = {
    'All Desks': {},
    'Live Updates': {},
    Politics: { categories: 'politics' },
    Technology: { categories: 'technology' },
    Design: { text: 'design OR architecture OR typography' },
    Business: { categories: 'business' },
    Culture: { categories: 'culture' },
    Opinion: { text: 'opinion OR editorial' },
};

const CATEGORY_TO_SECTION = {
    politics: 'Politics',
    environment: 'Politics',
    technology: 'Technology',
    science: 'Technology',
    business: 'Business',
    culture: 'Culture',
    entertainment: 'Culture',
    lifestyle: 'Culture',
    design: 'Design',
    opinion: 'Opinion',
};

function createHttpError(statusCode, message) {
    return Object.assign(new Error(message), { statusCode });
}

function sanitizeHttpUrl(rawUrl) {
    if (typeof rawUrl !== 'string' || !rawUrl.trim()) return null;
    try {
        const parsed = new URL(rawUrl.trim());
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
            return parsed.href;
        }
        return null;
    } catch {
        return null;
    }
}

function parsePublishDate(rawDate) {
    if (!rawDate || typeof rawDate !== 'string') return null;
    const trimmed = rawDate.trim();
    const normalized =
        /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}$/.test(trimmed)
            ? `${trimmed.replace(' ', 'T')}Z`
            : trimmed;
    const parsed = new Date(normalized);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatUtcTime(date) {
    if (!date) return 'LIVE UTC';
    return `${date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'UTC',
        hour12: false,
    })} UTC`;
}

function cleanText(value) {
    if (typeof value !== 'string') return '';
    return value.replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').trim();
}

const ABBREVIATION_PATTERN =
    /\b(Jan|Feb|Mar|Apr|Aug|Sept|Sep|Oct|Nov|Dec|Mr|Mrs|Ms|Dr|Prof|Sen|Rep|Gov|Pres|Gen|Lt|Col|Sgt|Rev|St|Jr|Sr|Hon|Inc|Corp|Ltd|Co|No|Vol|Fig|Est|Approx|vs|etc|[A-Z])\./g;

const DOTTED_ACRONYM_PATTERN = /\b(U\.S|U\.K|E\.U|U\.N|e\.g|i\.e|a\.m|p\.m)\./gi;

function splitSentences(value) {
    const normalized = cleanText(value).replace(/\n+/g, ' ');
    if (!normalized) return [];

    const shielded = normalized
        .replace(DOTTED_ACRONYM_PATTERN, (match) => match.replace(/\./g, '\u0000'))
        .replace(ABBREVIATION_PATTERN, '$1\u0000');

    return shielded
        .split(/(?<=[.!?])\s+(?=[A-Z"“‘])/)
        .map((sentence) => sentence.replace(/\u0000/g, '.').trim())
        .filter((sentence) => sentence.length >= 20);
}

function buildParagraphs(rawText, fallbackDeck) {
    const cleaned = cleanText(rawText);
    if (!cleaned) {
        return fallbackDeck ? [fallbackDeck] : [];
    }

    const explicitParagraphs = cleaned
        .split(/\n{2,}|\n/)
        .map((p) => p.trim())
        .filter((p) => p.length > 0);

    if (explicitParagraphs.length > 1) {
        return explicitParagraphs.slice(0, 10);
    }

    const sentences = splitSentences(cleaned);
    if (sentences.length <= 3) {
        return [cleaned];
    }

    const grouped = [];
    for (let i = 0; i < sentences.length; i += 2) {
        grouped.push(sentences.slice(i, i + 2).join(' '));
        if (grouped.length >= 8) break;
    }
    return grouped;
}

function computeReadTime(rawText) {
    const words = cleanText(rawText).split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(2, Math.min(12, Math.ceil(words / 200)));
    return `${minutes} min read`;
}

function resolveSentimentLabel(score) {
    if (score >= 0.15) return 'Constructive';
    if (score <= -0.15) return 'Critical';
    return 'Neutral';
}

function resolveSectionMapping(article, requestedSection) {
    const rawCategory =
        typeof article.category === 'string' ? article.category.trim().toLowerCase() : '';
    const mappedFromCategory = CATEGORY_TO_SECTION[rawCategory] || null;
    const specificRequested =
        requestedSection &&
        requestedSection !== 'All Desks' &&
        requestedSection !== 'Live Updates' &&
        requestedSection !== 'Saved Dossier'
            ? requestedSection
            : null;

    const primarySection = specificRequested || mappedFromCategory || 'Live Updates';
    const sections = Array.from(
        new Set(['Live Updates', primarySection, mappedFromCategory].filter(Boolean)),
    );

    return { primarySection, sections, rawCategory };
}

export function normalizeArticle(article, { country = 'us', requestedSection = 'All Desks' } = {}) {
    const sourceCountry = (
        typeof article.source_country === 'string' && article.source_country.trim()
            ? article.source_country.trim()
            : country
    ).toUpperCase();

    const publishedDate = parsePublishDate(article.publish_date);
    const timestamp = formatUtcTime(publishedDate);
    const { primarySection, sections, rawCategory } = resolveSectionMapping(
        article,
        requestedSection,
    );

    const headline = cleanText(article.title) || 'Untitled Wire Dispatch';
    const rawSummary = cleanText(article.summary);
    const rawText = cleanText(article.text);
    const summarySentences = splitSentences(rawSummary);
    const textSentences = splitSentences(rawText);

    const deck =
        rawSummary ||
        textSentences.slice(0, 2).join(' ') ||
        `${sourceCountry} bureau live update via WorldNewsAPI.`;

    const keyPointPool = [...summarySentences, ...textSentences].filter(
        (sentence) => sentence !== deck,
    );
    const uniquePoints = [];
    for (const sentence of keyPointPool) {
        if (!uniquePoints.includes(sentence) && sentence.length <= 240) {
            uniquePoints.push(sentence);
        }
        if (uniquePoints.length === 3) break;
    }

    if (uniquePoints.length === 0 && deck) {
        uniquePoints.push(deck);
    }
    if (uniquePoints.length < 2) {
        uniquePoints.push(
            `Filed by ${sourceCountry} bureau desk at ${timestamp}.`,
        );
    }

    const numericSentiment =
        typeof article.sentiment === 'number' && Number.isFinite(article.sentiment)
            ? Number(article.sentiment.toFixed(2))
            : 0;

    const authors = Array.isArray(article.authors)
        ? article.authors.map((a) => cleanText(a)).filter(Boolean)
        : [];
    const author =
        authors.length > 0
            ? authors.join(', ')
            : cleanText(article.author) || 'TimesNow Global Wire';

    const bureau = rawCategory
        ? rawCategory.toUpperCase()
        : `${sourceCountry} BUREAU`;

    const paragraphs = buildParagraphs(rawText, deck);

    return {
        id: `wn-${article.id}`,
        bureau,
        section: primarySection,
        sections,
        timestamp,
        dateline: `${sourceCountry} WIRE • LIVE EDITION`,
        readTime: computeReadTime(rawText || rawSummary || deck),
        author,
        image: sanitizeHttpUrl(article.image),
        imageAlt: headline,
        headline,
        deck,
        keyPoints: uniquePoints,
        paragraphs: paragraphs.length > 0 ? paragraphs : [deck],
        url: sanitizeHttpUrl(article.url),
        sourceCountry,
        sentiment: numericSentiment,
        sentimentLabel: resolveSentimentLabel(numericSentiment),
        isLive: true,
        publishedAt: publishedDate ? publishedDate.toISOString() : null,
    };
}

function parseQuotaHeader(headers, name) {
    const raw = headers.get(name);
    if (raw === null || raw === '') return null;
    const num = Number(raw);
    return Number.isFinite(num) ? num : null;
}

function extractQuotaTelemetry(headers) {
    return {
        request: parseQuotaHeader(headers, 'x-api-quota-request'),
        used: parseQuotaHeader(headers, 'x-api-quota-used'),
        left: parseQuotaHeader(headers, 'x-api-quota-left'),
    };
}

function getCachedEntry(cacheKey) {
    const entry = responseCache.get(cacheKey);
    if (!entry) return null;
    if (entry.expiresAt <= Date.now()) {
        responseCache.delete(cacheKey);
        return null;
    }
    return {
        ...entry.payload,
        meta: {
            ...entry.payload.meta,
            cached: true,
        },
    };
}

function setCachedEntry(cacheKey, payload) {
    if (responseCache.size > 100) {
        const now = Date.now();
        for (const [key, item] of responseCache.entries()) {
            if (item.expiresAt <= now) {
                responseCache.delete(key);
            }
        }
    }

    responseCache.set(cacheKey, {
        expiresAt: Date.now() + CACHE_TTL_MS,
        payload,
    });
}

async function fetchWorldNewsJson(pathname, searchParams, attempt = 0) {
    if (!env.worldNewsApiKey) {
        throw createHttpError(
            503,
            'WorldNewsAPI key is not configured on the backend server',
        );
    }

    const url = new URL(`${WORLD_NEWS_BASE_URL}${pathname}`);
    for (const [key, value] of Object.entries(searchParams)) {
        if (value !== undefined && value !== null && value !== '') {
            url.searchParams.set(key, String(value));
        }
    }

    const response = await enqueueUpstreamCall(async () => {
        try {
            return await fetch(url, {
                method: 'GET',
                headers: {
                    'x-api-key': env.worldNewsApiKey,
                    Accept: 'application/json',
                },
                signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
            });
        } catch (error) {
            if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
                throw createHttpError(504, 'Upstream WorldNewsAPI request timed out');
            }
            throw createHttpError(502, 'Unable to reach upstream WorldNewsAPI service');
        }
    });

    const quota = extractQuotaTelemetry(response.headers);

    if (!response.ok) {
        let upstreamMessage = '';
        try {
            const errorBody = await response.json();
            if (typeof errorBody?.message === 'string') {
                upstreamMessage = errorBody.message;
            }
        } catch {
            // Ignore non-JSON error body
        }

        if (response.status === 429 && attempt < 1) {
            await new Promise((resolve) =>
                setTimeout(resolve, RATE_LIMIT_RETRY_DELAY_MS),
            );
            return fetchWorldNewsJson(pathname, searchParams, attempt + 1);
        }

        if (response.status === 401 || response.status === 403) {
            throw createHttpError(
                502,
                'Upstream news provider rejected credentials',
            );
        }
        if (response.status === 402) {
            throw createHttpError(
                402,
                upstreamMessage || 'WorldNewsAPI daily quota exhausted',
            );
        }
        if (response.status === 429) {
            throw createHttpError(
                429,
                upstreamMessage || 'WorldNewsAPI rate limit exceeded — please retry shortly',
            );
        }
        throw createHttpError(
            response.status >= 500 ? 502 : response.status,
            upstreamMessage || `WorldNewsAPI returned status ${response.status}`,
        );
    }

    const data = await response.json();
    return { data, quota };
}

async function runWithDeduplication(cacheKey, refresh, producer) {
    if (!refresh) {
        const cached = getCachedEntry(cacheKey);
        if (cached) return cached;

        const existing = inFlightRequests.get(cacheKey);
        if (existing) return existing;
    }

    const promise = producer().finally(() => {
        if (inFlightRequests.get(cacheKey) === promise) {
            inFlightRequests.delete(cacheKey);
        }
    });

    inFlightRequests.set(cacheKey, promise);
    return promise;
}

export async function fetchTopHeadlines({ country = 'us', refresh = false } = {}) {
    const normalizedCountry = country.toLowerCase();
    const cacheKey = `top-news::${normalizedCountry}`;

    return runWithDeduplication(cacheKey, refresh, async () => {
        const { data, quota } = await fetchWorldNewsJson('/top-news', {
            'source-country': normalizedCountry,
            language: 'en',
        });

        const clusters = Array.isArray(data?.top_news) ? data.top_news : [];
        const seenIds = new Set();
        const seenHeadlines = new Set();
        const clusterRepresentatives = [];
        const secondaryDispatches = [];

        for (const cluster of clusters) {
            const clusterNews = Array.isArray(cluster?.news) ? cluster.news : [];
            const clusterItems = [];

            for (const article of clusterNews) {
                if (!article || article.id === undefined || seenIds.has(article.id)) {
                    continue;
                }
                seenIds.add(article.id);
                clusterItems.push(
                    normalizeArticle(article, {
                        country: normalizedCountry,
                        requestedSection: 'Live Updates',
                    }),
                );
            }

            if (clusterItems.length === 0) continue;

            // Pick 1 representative per cluster (preferring one with an image + deck)
            const repIndex = clusterItems.findIndex(
                (item) => Boolean(item.image) && Boolean(item.deck),
            );
            const fallbackRepIndex = clusterItems.findIndex((item) => Boolean(item.image));
            const chosenIndex =
                repIndex >= 0 ? repIndex : fallbackRepIndex >= 0 ? fallbackRepIndex : 0;
            const representative = clusterItems[chosenIndex];

            const headlineKey = representative.headline
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, ' ')
                .trim()
                .slice(0, 72);

            if (!seenHeadlines.has(headlineKey)) {
                seenHeadlines.add(headlineKey);
                clusterRepresentatives.push(representative);
            } else {
                secondaryDispatches.push(representative);
            }

            for (let idx = 0; idx < clusterItems.length; idx += 1) {
                if (idx !== chosenIndex) {
                    secondaryDispatches.push(clusterItems[idx]);
                }
            }
        }

        const leadIndex = clusterRepresentatives.findIndex((item) => Boolean(item.image));
        const lead =
            leadIndex >= 0
                ? clusterRepresentatives[leadIndex]
                : clusterRepresentatives[0] || secondaryDispatches[0] || null;

        const distinctRemaining = clusterRepresentatives.filter(
            (item) => item.id !== lead?.id,
        );
        const allTopDispatches = [...clusterRepresentatives, ...secondaryDispatches];
        const remaining = [...distinctRemaining, ...secondaryDispatches].filter(
            (item) => item.id !== lead?.id,
        );

        const wire = clusterRepresentatives.slice(0, 5).map((item, index) => ({
            id: `wire-${item.id}`,
            dispatchId: item.id,
            bureau: item.bureau,
            timestamp: item.timestamp,
            headline: item.headline,
            urgent: index === 0,
            sourceCountry: item.sourceCountry,
            sentimentLabel: item.sentimentLabel,
        }));

        const breakingWire = clusterRepresentatives.slice(0, 6).map((item) => ({
            desk: item.bureau,
            dispatchId: item.id,
            headline: item.headline,
        }));

        const payload = {
            lead,
            wire,
            breakingWire,
            dispatches: remaining,
            allTopDispatches,
            meta: {
                provider: 'worldnewsapi',
                endpoint: 'top-news',
                country: normalizedCountry.toUpperCase(),
                cached: false,
                fetchedAt: new Date().toISOString(),
                total: allTopDispatches.length,
                clusters: clusterRepresentatives.length,
                quota,
            },
        };

        setCachedEntry(cacheKey, payload);
        return payload;
    });
}

export async function fetchNewsFeed({
    section = 'All Desks',
    q = '',
    country = 'us',
    number = 12,
    refresh = false,
} = {}) {
    const normalizedCountry = country.toLowerCase();
    const trimmedQuery = q.trim();
    const sectionConfig = SECTION_QUERY_CONFIG[section] || {};

    let textQuery = trimmedQuery;
    if (!textQuery && sectionConfig.text) {
        textQuery = sectionConfig.text;
    } else if (textQuery && sectionConfig.text) {
        textQuery = `${trimmedQuery} (${sectionConfig.text})`;
    }

    const cacheKey = `search-news::${normalizedCountry}::${section}::${textQuery.toLowerCase()}::${number}`;

    return runWithDeduplication(cacheKey, refresh, async () => {
        const { data, quota } = await fetchWorldNewsJson('/search-news', {
            language: 'en',
            number,
            sort: 'publish-time',
            'sort-direction': 'DESC',
            'source-countries': normalizedCountry,
            categories: sectionConfig.categories || undefined,
            text: textQuery || undefined,
        });

        const rawArticles = Array.isArray(data?.news) ? data.news : [];
        const seenIds = new Set();
        const dispatches = [];

        for (const article of rawArticles) {
            if (!article || article.id === undefined || seenIds.has(article.id)) {
                continue;
            }
            seenIds.add(article.id);
            dispatches.push(
                normalizeArticle(article, {
                    country: normalizedCountry,
                    requestedSection: section,
                }),
            );
        }

        const payload = {
            dispatches,
            meta: {
                provider: 'worldnewsapi',
                endpoint: 'search-news',
                country: normalizedCountry.toUpperCase(),
                section,
                query: trimmedQuery,
                available: typeof data?.available === 'number' ? data.available : dispatches.length,
                cached: false,
                fetchedAt: new Date().toISOString(),
                quota,
            },
        };

        setCachedEntry(cacheKey, payload);
        return payload;
    });
}
