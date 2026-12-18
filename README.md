# Chandanaish Stranger

Anonymous 1-to-1 text chat for Bangladesh, Chandanaish-centric community.
Connect Anonymously. Discover People. Build Connections.
পরিচয় গোপন থাকুক, যোগাযোগ হোক অবাধে।

- No signup, no profile, no chat history.
- Area-based matching: all Bangladesh / Chandanaish / same district / same upazila.
- Messages end-to-end encrypted in the browser (ECDH + AES-GCM); phone numbers, links and social handles auto-hidden.
- Static site (GitHub Pages) + public MQTT broker over secure WebSocket. Zero budget, no server, no stored logs.

Built by Robiul Hosen — BSS (Hons.) Political Science, Chittagong College; Instructor, Propel Coaching Center.

Live: https://hosenrobiul43-ship-it.github.io/chandanaish-stranger/


## Phase 2 (2026-12-18)
Live: https://chandanaish-stranger.pages.dev (Cloudflare Pages)
Fallback mirror: https://chandanaish-stranger.netlify.app
Direct guest use via Firebase Anonymous Authentication (nickname only, no manual login), optional email/password account upgrade, Find Friends, Anonymous Confession (moderated), Admin dashboard (email/password admin login), share options. Firebase project: chandanaish-stranger (Spark). IMPORTANT: enable the Anonymous provider in Firebase Console (Authentication > Sign-in method) and publish firestore.rules (Firestore > Rules).
