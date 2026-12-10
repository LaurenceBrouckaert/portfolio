# Ring portfolio

Interactieve 3D-portfoliogalerij (Three.js, vanilla JS/CSS).

```
index.html   – structuur (top-bar, bottom-bar, detail, index, about)
style.css    – kleuren, typografie, layout, responsive
projects.js  – JOUW INHOUD: naam, about-tekst en alle projecten
app.js       – 3D-ring, physics, level view, detail, thema
images/      – maak deze map aan voor je eigen foto's
```

## Eigen foto's koppelen

1. Maak een map `images/` naast `index.html`, met per project een submap:
   `images/01/cover.jpg`, `images/01/detail-1.jpg`, …
2. Open `projects.js` en vul per project het veld `images` in:
   ```js
   images: ['images/01/cover.jpg', 'images/01/detail-1.jpg', 'images/01/detail-2.jpg'],
   ```
   De eerste afbeelding is de kaart in de ring; alle afbeeldingen worden thumbnails in de detailweergave.
   Video's (.mp4) mogen er ook tussen; zet naast elke video een stilstaand beeld `naam-poster.jpg`.
   `covers.js` bevat ingebakken kaartbeelden zodat de ring ook werkt zonder server — vraag Claude om dit bestand opnieuw te maken als je covers wijzigt.
3. Pas `title`, `client`, `type`, `year`, `role` en `description` aan.
4. Kies per project in welke tab het hangt met `category: 'graphic-design'` of `category: 'styling'`. De tabs zelf (namen, volgorde, extra tabs) staan in `SITE.categories`.
5. Meer of minder projecten? Voeg objecten toe aan of verwijder ze uit de array. De ring, nummers en teller passen zich automatisch aan.

Bestandsnamen zijn hoofdlettergevoelig op GitHub Pages (`Cover.JPG` ≠ `cover.jpg`).

## Lokaal bekijken

Met placeholders kun je `index.html` gewoon dubbelklikken. Met **eigen foto's** heb je een lokale server nodig (browsers blokkeren lokale afbeeldingen in WebGL):

- VS Code → extensie *Live Server* → "Go Live", of
- in deze map: `python3 -m http.server` en open http://localhost:8000

## Online zetten via GitHub Pages

1. Maak een nieuwe repository en upload alle bestanden (incl. `images/`).
2. *Settings → Pages → Build and deployment*: Source = *Deploy from a branch*, branch = `main`, map = `/ (root)`.
3. Na ±1 minuut staat je site op `https://<gebruikersnaam>.github.io/<repo>/`.

## Aanpassen

- Achtergrondfoto: `SITE.background` bovenaan `projects.js` (foto, welk stuk zichtbaar is, vervaagkleur). Zet op `null` voor een effen achtergrond.

- Kleuren/fonts: variabelen bovenaan `style.css`.
- Kaartgrootte, kromming, snelheid, inertie: object `CFG` bovenaan `app.js`.
- Bediening: slepen in eender welke richting = de ring vrij draaien (ook helemaal rond), muiswiel/trackpad = langs de ring draaien, Shift + scroll of ↑ ↓ = kantelen, ← → = vorig/volgend project, de ring veert na loslaten altijd terug rechtop (kantelgrens en snelheid: `maxTilt`, `returnSpring` in `CFG`), Enter = open project, Esc = terug.
- Wasrek-effect (kaarten zwaaien uit bij snel draaien): `swingOut`, `swingMax`, `swingStiffness`, `swingDamping` in `CFG`.
- Rek: `railRadius` (dikte buis), `wireRadius` (dikte draad), `hangerWidth` (breedte hanger), `railHeight` (hoogte buis boven de kaarten).
