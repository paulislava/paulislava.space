import 'server-only';
import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client';

export interface NextCacheOptions {
  tags?: string[];
  revalidate?: number;
  cache?: RequestCache;
}

const STRAPI_URL = process.env.STRAPI_URL || 'https://cms.paulislava.space';
const STRAPI_API_TOKEN = process.env.STRAPI_API_TOKEN ?? '';

export function getClient(cache?: NextCacheOptions) {
  const { cache: cacheMode, ...nextCache } = cache ?? {};
  const customFetch: typeof fetch = (uri, options = {}) =>
    fetch(uri, { ...options, ...(cacheMode ? { cache: cacheMode } : {}), next: nextCache } as RequestInit);

  return new ApolloClient({
    ssrMode: true,
    cache: new InMemoryCache(),
    link: new HttpLink({
      uri: `${STRAPI_URL}/graphql`,
      headers: { Authorization: `Bearer ${STRAPI_API_TOKEN}` },
      fetch: customFetch,
    }),
  });
}
