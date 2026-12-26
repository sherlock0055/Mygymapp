# Omkar Menon — Gym Training PWA

A personal, local-first gym companion that can be installed on Android and iPhone from a browser.

## Included
- Installable PWA shell and home-screen icon
- Exercise catalogue (loads 143 records from Workout Free Videos v2.2.0)
- Search by exercise/muscle and filter by primary muscle
- Exercise details, coaching cues and streamed video demonstrations
- Gym machine guide with setup, form and safety notes
- Workout tracking: date, exercise, equipment, sets, reps, weight, rest and notes
- Workout history, CSV export, JSON backup/restore
- Favourites
- Offline app shell, machine guide and personal tracking after first successful load

## Privacy
Workout logs and favourites are saved in browser localStorage on this device only. The app does not send personal workout data to a server, does not require an account and has no analytics or advertising code. Anyone with access to the unlocked phone/browser profile may see the local data. Clearing browser site data may erase it; use Export my backup regularly.

The website source itself is not access-controlled. If you publish it on a public static host (e.g. GitHub Pages), the app code and static files are public, but personal workout entries remain local to each device. This is not a password-protected website.

## Exercise data and video source
Workout Free Videos by namnq, pinned to v2.2.0:
https://github.com/namnq/workout-free-videos
JSON: https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.2.0/data/exercises.json
Videos: same CDN base + each record's `video.path`.
The upstream project states CC0 1.0 public-domain dedication. Check the upstream repository and license before redistribution or production use. Exercise dataset and video streaming need internet. Videos are not downloaded for offline playback.

## Deploy free
1. Create a repository at https://github.com/new (e.g. `repvault-personal`).
2. Upload all files in this folder to the repository root.
3. Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save.
4. Open the Pages URL using Chrome on Android or Safari on iPhone.
5. Android Chrome: menu ⋮ → Install app / Add to Home screen.
   iPhone Safari: Share → Add to Home Screen.

GitHub Pages deployment requires a public repository on the free plan. Do not put private workout records in the repository. The app stores those locally in the browser.

## Offline behaviour
The service worker caches the app shell. Exercise videos and the remote exercise JSON require internet on first load and may not be available offline. Workout entries and machine instructions remain available after the shell has been cached.
