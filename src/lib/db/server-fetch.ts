/**
 * Server-side fetch for Supabase and other Node.js server actions.
 *
 * On Windows, Node's built-in fetch often fails against Supabase (IPv6/DNS issues).
 * node-fetch with an IPv4 keep-alive agent is reliable and fast (~20ms warm).
 * ONLY import this from server code (actions, route handlers, server components).
 */
import dns from 'node:dns';
import http from 'node:http';
import https from 'node:https';
import nodeFetch, { type RequestInit as NodeFetchInit } from 'node-fetch';

dns.setDefaultResultOrder('ipv4first');

const httpsAgent = new https.Agent({
  keepAlive: true,
  keepAliveMsecs: 30_000,
  maxSockets: 32,
  family: 4,
});

const httpAgent = new http.Agent({
  keepAlive: true,
  keepAliveMsecs: 30_000,
  maxSockets: 32,
  family: 4,
});

function resolveUrl(input: string | URL | Request): string {
  if (typeof input === 'string') return input;
  if (input instanceof URL) return input.href;
  return input.url;
}

export async function serverFetch(
  input: string | URL | Request,
  init?: RequestInit
): Promise<Response> {
  const url = resolveUrl(input);
  const agent = url.startsWith('https:') ? httpsAgent : httpAgent;

  const response = await nodeFetch(url, {
    ...(init as NodeFetchInit),
    agent,
  });

  return response as unknown as Response;
}
