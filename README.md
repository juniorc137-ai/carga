# Carga

Personal gym workout tracker (web app, installable on iPhone, Android and Mac).

- Log sets with last-time values, rest timer, PR detection, supersets and percentage ramp sets
- Templates, multi-week programs and a rule-based program generator
- Analytics: muscle breakdown, weekly sets, exertion (RPE), estimated 1RM, rep-max tables
- Tools: plate calculator, 1RM and RPE calculators, interval timer
- Works offline; data stays on the device (export/import a JSON backup in Settings)

## Install

Open the site in Safari (iPhone) or Chrome (Android), then **Share → Add to Home Screen**.

## Develop

The app is a single file, `src/app.html`. After editing it run `python3 build.py`, which
writes `index.html` and stamps the service worker cache name. Tests:

```
NODE_PATH=$(npm root -g) node e2e/english.e2e.js
NODE_PATH=$(npm root -g) node e2e/pwa.e2e.js
```
