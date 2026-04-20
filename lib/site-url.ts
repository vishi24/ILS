import { headers } from "next/headers";

const DEFAULT_SITE_URL = "https://ils-self.vercel.app";

function normalizeUrl(value: string) {
  return value.replace(/\/+$/, "");
}

export async function getSiteUrl() {
  const configuredUrl =
    process.env.SITE_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_VERCEL_URL ||
    process.env.VERCEL_URL;

  const requestHeaders = await headers();
  const forwardedHost = requestHeaders.get("x-forwarded-host");
  const host = requestHeaders.get("host");
  const forwardedProto = requestHeaders.get("x-forwarded-proto");

  const resolvedHost = forwardedHost || host;
  if (resolvedHost) {
    const protocol =
      forwardedProto || (resolvedHost.includes("localhost") ? "http" : "https");

    return normalizeUrl(`${protocol}://${resolvedHost}`);
  }

  if (configuredUrl) {
    const withProtocol = configuredUrl.startsWith("http")
      ? configuredUrl
      : `https://${configuredUrl}`;

    return normalizeUrl(withProtocol);
  }

  return DEFAULT_SITE_URL;
}
