const recoveryOrigins = new Set([
  "https://kuantum-ticaret-web-site.lovable.app",
  "https://id-preview--67f2667a-2bfc-4afb-b383-88792d91ca22.lovable.app",
  "https://67f2667a-2bfc-4afb-b383-88792d91ca22.lovableproject.com",
]);

export function safeRedirectUrl(rawUrl: unknown) {
  const fallback = "https://kuantum-ticaret-web-site.lovable.app/account";
  try {
    const url = new URL(String(rawUrl));
    if (recoveryOrigins.has(url.origin) && !url.username && !url.password && url.pathname === "/account") return url.toString();
  } catch { /* Fixed destination, never trust the request Origin. */ }
  return fallback;
}

export function random6DigitCode() {
  let value: number;
  do { value = crypto.getRandomValues(new Uint32Array(1))[0]; } while (value >= 4294800000);
  return (100000 + value % 900000).toString();
}