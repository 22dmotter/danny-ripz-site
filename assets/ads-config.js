/*
 * Danny Ripz — ad settings.
 * Everything is OFF until you are approved by Google AdSense (or another network).
 *
 * After approval:
 *   1. Paste your publisher ID, your own "ca-pub-..." ID from AdSense.
 *   2. Create one display ad unit per spot in AdSense and paste each data-ad-slot number below.
 *   3. Set enabled: true.
 *   4. Replace the comment in /ads.txt with the line AdSense gives you.
 *   5. The site Content-Security-Policy (in each page's <head>) does not allow
 *      AdSense hosts. If you turn ads on, you must also add the hosts AdSense
 *      requires to that policy (pagead2.googlesyndication.com and related).
 * Placeholders show "Ad space" boxes while ads are off so you can see where ads will go;
 * set showPlaceholders: false to hide them.
 */
window.DR_ADS = {
  enabled: false,          // true = load AdSense and fill the slots below
  publisherId: "",         // "ca-pub-XXXXXXXXXXXXXXXX" (leave empty until approved)
  showPlaceholders: true,  // show dashed "Ad space" boxes while ads are off
  mobileAnchor: false,     // true = sticky bottom ad bar on phones
  slots: {
    header: "",            // leaderboard under the nav (all pages)
    sidebar: "",           // right rail on About / Videos / News (desktop)
    inContent: "",         // between sections on Home / Videos / Collection
    mobileAnchor: ""       // sticky bottom bar (phones only, if mobileAnchor: true)
  }
};
