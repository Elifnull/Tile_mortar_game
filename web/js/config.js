// Change shareUrl to your canonical custom domain after launch if desired.
// Analytics is disabled until a consent-aware integration is configured.
window.TEK_MORTAR_CONFIG = {
  leaderboard: true,
  analytics: false,
  apiBase: '/api/',
  shareUrl: new URL('./', window.location.href).href,
  contactUrl: 'https://www.tile-tek.com/contact'
};
