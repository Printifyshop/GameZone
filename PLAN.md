# GameZone — technisch plan

## Fase 1
React en TypeScript verzorgen de pagina's. Vite bouwt en serveert de app. Tailwind is beschikbaar via de Vite-plugin. React Router beheert navigatie. De centrale catalogus in src/catalog.ts bevat metadata en verwijzingen naar zelfstandige spellen in public/games. De speelpagina laadt het gekozen spel pas na starten in een iframe. Originele spelbestanden zijn gekopieerd.

## Fase 2
Lokale favorieten, recent gespeeld, geluid en highscores worden in de browser bewaard. Fullscreen en responsieve bediening zijn beschikbaar op de speelpagina. Scores vereisen een integratie per spel.

## Vervolg
Fase 3 voegt vijf geteste spellen toe. Fasen 4 en 5 breiden uit tot minimaal vijftig. Phaser en Three.js worden toegevoegd wanneer nieuwe spellen die nodig hebben. Fase 6 omvat volledige browser- en prestatietests. Accounts en multiplayer kunnen later via een aparte backend worden toegevoegd.
