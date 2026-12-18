# Mehfil — personal vocal studio

Node 22.12+ or Node 24. Install with npm install. Run npm test, npm run build and npx vite preview. Open http://localhost:4173. For development use npm run dev. Do not open dist/index.html from a file URL. Use HTTPS on a phone.

## Publish
Push this directory to a new GitHub repository. On Render choose New → Blueprint, connect the repository, choose main and render.yaml, review the single static site, then apply. For manual Static Site setup use npm install && npm run build with dist. Under Redirects/Rewrites add /* → /index.html as Rewrite. Check a direct reload of /analyzer. The optional VITE_YOUTUBE_KEY variable enables YouTube Data API v3 video search. Restrict this browser-visible key to your domain and YouTube Data API only. No key is required for playback, personal links, or external search.

## A session
Use headphones and a quiet room. Choose Sa near a quiet comfortable hum in Tanpura. Calibrate in silence before singing. Sing alone without room speakers. Five minutes of breathing, ten of Sa, ten listening, fifteen on one pattern, fifteen recording and comparing short phrases with rests, five writing one fix. Stop if uncomfortable. Watch in your own key and use the controls to slow down. Tap each completed block on Home, then Complete day. Six days after week 12 prepare a recital.

Voice analyzer uses a 4096-sample pitchy McLeod detector in an AudioWorklet with 50% overlap. Confidence above 0.9 and the adjustable dB gate filter frames. The nearest-note indicator uses twelve equal divisions relative to tuned Sa. Target scores count frames within 25 cents of the exact octave. Rest, silence and unclear frames are excluded, so scores do not assess timing, full coverage, diction or raga expression. Range is a sample, not a physiological limit. Raga drills illustrate note movement, not complete grammar. Tabla and tanpura are synthesized approximations. Background tabs and Bluetooth can introduce timing or latency errors.

In Library paste a video URL, add a title and tags such as Week 4 or ghazal, then Add video. Use bookmarks to seek. Set A and B during playback. YouTube controls available rates and embedding. Loops are approximate. Use Open YouTube when embeds are blocked. Watching YouTube contacts Google. No microphone data is sent to a server.

## Storage
Browser profile and origin specific. Use Settings to export all JSON before switching from localhost to Render. Restore only trusted exports. The file contains private audio. Keep it out of Git. Same-day takes appear in Journal. Add only external practice minutes manually. Export regularly. Private mode, eviction, clearing storage and large recordings can cause loss. Use the installed PWA after one online load and service worker activation. Offline includes app routes, audio and local data, excluding streaming/search.

## Layout
src/App.jsx owns routes, settings, course checklists and persistent drone controls. audio.js and Scene.jsx render the drone. Voice.jsx and pitch.worker.js handle local microphone analysis. Studio.jsx owns exercise playback and recording. db.js stores blobs. course.js defines teaching material. Records.jsx implements journal, trends, glossary and backups. Library.jsx embeds videos with the IFrame API. React Three Fiber loads separately with a lightweight SVG fallback. Reduced motion turns off the animated instrument.

## References
- https://developers.google.com/youtube/iframe_api_reference
- https://developers.google.com/youtube/v3/docs/search/list
- https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia
- https://raag-hindustani.com/Yaman.html
- https://www.nidcd.nih.gov/health/taking-care-your-voice
- https://render.com/docs/redirects-rewrites
- Lesson videos link to the original creators in the app.
