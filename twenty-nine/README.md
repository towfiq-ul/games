# twenty-nine

Public website for the 29 Twenty Nine Card Game app, served by GitHub Pages:

- https://towfiq-ul.github.io/games/twenty-nine/ — landing page
- https://towfiq-ul.github.io/games/twenty-nine/how-to-play/ — full rules
- https://towfiq-ul.github.io/games/twenty-nine/contact-us/ — contact form (embedded from contact.advancedinventorybd.com)
- https://towfiq-ul.github.io/games/twenty-nine/privacy-policy/ — privacy policy (linked from Google Play and the app)

Plain static HTML and CSS, no build step. Shared styles and script live in `assets/`
(`site.css`, `site.js`); fonts are self-hosted Latin subsets of Cormorant Garamond and Inter,
and the screenshots are WebP copies of `design/store/screenshots/` from the app repo.

The source of the privacy policy lives in the app repo at `apps/app/public/privacy.html`;
copy it to `privacy-policy/index.html` after changes.

## When the app is live on Google Play

The official "Get it on Google Play" badges (`assets/img/google-play-badge.png`, from
Google's badge page) and the QR code (`assets/img/play-qr.svg`) already point to
`https://play.google.com/store/apps/details?id=com.advancedinventorybd.twentynine`;
that page only works once the app is published. At launch, update the "coming soon" wording
in the closing section and the "When can I get it" FAQ answer.

## When online play goes live

Version 1.0 ships without online play, so the landing page shows an "Online, coming later" card and
the meta and social descriptions say "Wi-Fi or offline". Once the game server is running, change that
card back to online tables with friends and add online play to the descriptions.
