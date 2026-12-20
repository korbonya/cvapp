CV de Mamadou Alpha Baldé
=========================

Site publié : https://korbonya.github.io/cvapp/ (français) et https://korbonya.github.io/cvapp/index-en.html (anglais).

Fichiers
- `index.html`, `index-en.html` : le CV en français et en anglais (HTML statique, sprite d’icônes SVG intégré).
- `styles.css` : design, thème clair et sombre, impression A4.
- `script.js` : bouton de thème, partage, PDF, animations discrètes.
- `assets/fonts/` : Bricolage Grotesque, Instrument Sans, Instrument Serif (italique), JetBrains Mono (SIL OFL), auto-hébergées.
- `assets/favicon.svg`, `photo.jpg`.
- `cv.md`, `cv-en.md` : versions texte du contenu.

Thème
- Par défaut, le thème suit celui du système (clair ou sombre).
- Le bouton de la barre du haut passe à : automatique, clair, sombre. Le choix forcé est mémorisé dans le navigateur.
- Les couleurs sont celles de Korbon Labs (marine #0c2642, bleu #126bff, turquoise #09cbbf, sarcelle #007e79) ; elles sont définies une seule fois dans `:root` de `styles.css` avec `light-dark()`.

Icônes (toutes libres)
- Lucide (licence ISC), Bootstrap Icons pour LinkedIn (MIT), Simple Icons pour GitHub (CC0). Aucun émoji.

PDF
- Le bouton « PDF » ouvre la boîte d’impression ; choisir « Enregistrer au format PDF ». L’impression est toujours en clair.

Modifier le contenu
- Éditer directement `index.html` et `index-en.html` (même structure dans les deux langues).
