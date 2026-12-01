export interface MonetagConfig {
  enabled: boolean;
  /** Verification token from Monetag dashboard: <meta name="monetag" content="..."> */
  metaVerificationToken: string;
  /** Primary MultiTag / OnClick zone ID for jobs.apexsofteck.com (leave empty until verified in Monetag dashboard) */
  multitagZoneId: string;
  multitagDomain: string;
  /** Web Push Notification zone ID and service worker domain */
  pushZoneId: string;
  pushDomain: string;
  /** In-Page Push Banner zone ID */
  inPagePushZoneId: string;
  inPagePushDomain: string;
  /** Vignette Banner zone ID */
  vignetteZoneId: string;
  vignetteDomain: string;
  /** Optional Smart/Direct Link URL for contextual career & tool recommendation buttons */
  directLinkUrl: string;
  /** Require cookie consent or explicit engagement interaction before loading dynamic ad tags (keeps LCP/INP 99+) */
  gateOnEngagement: boolean;
  consentMode: 'opt-out-friendly' | 'strict-opt-in';
}

export const MONETAG: MonetagConfig = {
  enabled: (process.env.MONETAG_ENABLED ?? 'true') === 'true',
  metaVerificationToken: process.env.MONETAG_META_TOKEN ?? '',
  multitagZoneId: process.env.MONETAG_MULTITAG_ZONE ?? '',
  multitagDomain: process.env.MONETAG_MULTITAG_DOMAIN ?? 'nap5k.com',
  pushZoneId: process.env.MONETAG_PUSH_ZONE ?? '12397855',
  pushDomain: process.env.MONETAG_PUSH_DOMAIN ?? '3nbf4.com',
  inPagePushZoneId: process.env.MONETAG_INPAGE_ZONE ?? '',
  inPagePushDomain: process.env.MONETAG_INPAGE_DOMAIN ?? 'psege.com',
  vignetteZoneId: process.env.MONETAG_VIGNETTE_ZONE ?? '',
  vignetteDomain: process.env.MONETAG_VIGNETTE_DOMAIN ?? 'al5sm.com',
  directLinkUrl: process.env.MONETAG_DIRECT_LINK ?? '',
  gateOnEngagement: true,
  consentMode: 'opt-out-friendly',
};
