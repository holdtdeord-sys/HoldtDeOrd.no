# Regler for endringer i HoldtDeOrd.no

Hver regel her håndheves av noe som feiler. Kjør `npm test` før du committer.

| Regel | Håndheves av |
| --- | --- |
| Interne lenker (`href`/`src`) peker til en fil som finnes. Fra `saker/dokumenter/` er stien `../../`; rotrelative lenker starter med `/HoldtDeOrd.no/`. | `scripts/sjekk-lenker.mjs` (`npm test`) |
| Felles stil står bare i `assets/site.css`. En sides egen `<style>` (etter `site.css`) inneholder bare det som avviker. | `scripts/sjekk-css.mjs` (`npm test`) |
| Meny (`<nav>`) og bunntekst (`<footer>`) er like på alle sider. `index.html` er fasit; bare stier, `active` og `aria-current="page"` kan variere. | `scripts/sjekk-meny.mjs` (`npm test`) |
| `assets/tailwind.css` er det `npm run build` lager av sidene i repoet; endrer du klasser eller fjerner CSS fra en side, bygg og commit på nytt. | `scripts/sjekk-tailwind.mjs` (`npm test`) |
