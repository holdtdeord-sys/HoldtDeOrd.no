# Regler for endringer i HoldtDeOrd.no

Hver regel her håndheves av noe som feiler. Kjør `npm test` før du committer.

| Regel | Håndheves av |
| --- | --- |
| Interne lenker (`href`/`src`) peker til en fil som finnes. Fra `saker/dokumenter/` er stien `../../`; rotrelative lenker starter med `/HoldtDeOrd.no/`. | `scripts/sjekk-lenker.mjs` (`npm test`) |
| Felles stil står bare i `assets/site.css`. En sides egen `<style>` (etter `site.css`) inneholder bare det som avviker. | `scripts/sjekk-css.mjs` (`npm test`) |
