// Bump this date whenever public/terms.html or public/privacy.html change in a way people should re-agree to.
export const TERMS_VERSION = '2027-01-01';
// Absolute on the phone app (so they open in the browser), relative on the website.
const native = typeof window !== 'undefined' && !!window.Capacitor?.isNativePlatform?.();
const SITE = native ? (window.DRESUP_CONFIG?.SITE_URL || 'https://dressupy2k.netlify.app').replace(/\/$/, '') : '';
export const TERMS_URL = `${SITE}/terms.html`;
export const PRIVACY_URL = `${SITE}/privacy.html`;

export const REPORT_REASONS = [
  ['harassment', 'Bullying or harassment'],
  ['hate', 'Hate or slurs'],
  ['sexual', 'Sexual content'],
  ['violence', 'Threats or violence'],
  ['self_harm', 'Self-harm (they may need help)'],
  ['spam', 'Spam or scam'],
  ['impersonation', 'Pretending to be someone'],
  ['underage', 'Seems under 13'],
  ['other', 'Something else'],
];
