import { api } from './api';

export const EDITION_BUREAUS = [
  { code: 'US', label: 'United States' },
  { code: 'GB', label: 'United Kingdom' },
  { code: 'IN', label: 'India' },
  { code: 'DE', label: 'Germany' },
  { code: 'JP', label: 'Japan' },
];

export const SECTION_QUERY_MAP = {
  'All Desks': { mode: 'general' },
  'Live Updates': { mode: 'live' },
  Politics: { categories: 'politics' },
  Technology: { categories: 'technology' },
  Design: { q: 'design OR architecture OR typography' },
  Business: { categories: 'business' },
  Culture: { categories: 'culture' },
  Opinion: { q: 'opinion OR editorial' },
};

export function getSentimentMeta(dispatch) {
  const score =
    typeof dispatch?.sentiment === 'number' && Number.isFinite(dispatch.sentiment)
      ? dispatch.sentiment
      : 0;
  const label =
    dispatch?.sentimentLabel ||
    (score >= 0.15 ? 'Constructive' : score <= -0.15 ? 'Critical' : 'Neutral');

  if (label === 'Constructive') {
    return {
      label: 'Constructive',
      badgeClass: 'text-emerald border-emerald/30 bg-emerald/10',
    };
  }
  if (label === 'Critical') {
    return {
      label: 'Critical',
      badgeClass: 'text-crimson-hover border-crimson/35 bg-crimson/10',
    };
  }
  return {
    label: 'Neutral',
    badgeClass: 'text-ash border-white/10 bg-well/80',
  };
}

export async function fetchTopNews({
  country = 'US',
  refresh = false,
  signal,
} = {}) {
  const response = await api.get('/news/top', {
    params: {
      country: country.toLowerCase(),
      refresh,
    },
    signal,
  });
  return response.data;
}

export async function fetchNewsFeed({
  section = 'All Desks',
  q = '',
  country = 'US',
  number = 12,
  refresh = false,
  signal,
} = {}) {
  if (section === 'Saved Dossier') {
    return { dispatches: [], meta: { provider: 'local-dossier', cached: true } };
  }

  const trimmedQuery = q.trim();
  const sectionSpec = SECTION_QUERY_MAP[section] || {};
  const effectiveQuery = trimmedQuery || sectionSpec.q || '';

  const response = await api.get('/news/feed', {
    params: {
      section,
      q: effectiveQuery,
      country: country.toLowerCase(),
      number,
      refresh,
    },
    signal,
  });

  return response.data;
}
