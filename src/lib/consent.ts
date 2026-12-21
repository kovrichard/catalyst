export type Consent = "granted" | "denied";
export type ConsentMode = "basic" | "advanced";

// Visitors who answered the banner before keep their answer under this key.
const CONSENT_KEY = "ga-consent";

export function readConsent(): Consent | null {
  const stored = localStorage.getItem(CONSENT_KEY);

  return stored === "granted" || stored === "denied" ? stored : null;
}

export function writeConsent(consent: Consent) {
  localStorage.setItem(CONSENT_KEY, consent);
  // Browsers fire "storage" only in other tabs, so this tab announces its own write.
  window.dispatchEvent(new Event("storage"));
}

export function subscribeToConsent(onChange: () => void) {
  window.addEventListener("storage", onChange);

  return () => window.removeEventListener("storage", onChange);
}

export function shouldLoadGoogleTags(mode: ConsentMode, consent: Consent | null) {
  return mode === "advanced" || consent === "granted";
}

type GoogleTagIds = Readonly<{
  gaId?: string;
  gtmId?: string;
  googleAdsId?: string;
}>;

const privateConfig = `{
  'allow_google_signals': false,
  'allow_ad_personalization_signals': false
}`;

export function gtagScriptId({ gaId, googleAdsId }: GoogleTagIds) {
  return gaId || googleAdsId || undefined;
}

export function googleTagsScript({ gaId, gtmId, googleAdsId }: GoogleTagIds) {
  const configs = [gaId, googleAdsId]
    .filter(Boolean)
    .map((id) => `gtag('config', '${id}', ${privateConfig});`);
  const gtmLoader = gtmId
    ? `dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
var gtm = document.createElement('script');
gtm.async = true;
gtm.src = 'https://www.googletagmanager.com/gtm.js?id=${gtmId}';
document.head.appendChild(gtm);`
    : "";

  return `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
var consent = localStorage.getItem('${CONSENT_KEY}') === 'granted' ? 'granted' : 'denied';
gtag('consent', 'default', {
  'ad_storage': consent,
  'ad_user_data': consent,
  'ad_personalization': consent,
  'analytics_storage': consent
});
gtag('js', new Date());
${configs.join("")}
${gtmLoader}`;
}
