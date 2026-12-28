# GameZone

Een Nederlandstalig browsergameplatform. Deze versie bevat zeven tycoonspellen, waaronder Restaurant Tycoon en Viswereld, geïntegreerd als zelfstandige HTML-games. De originele bestanden blijven onaangetast.

## Direct openen

Dubbelklik op `index.html` of `Speel GameZone.html`. De offline versie werkt zonder ontwikkelserver. Na wijzigingen aan de broncode maak je met `pnpm build` ook de offline versie opnieuw. Browserinstellingen kunnen lokale opslag voor losse bestanden beperken.

## Starten

Installeer Node.js 20.19+ of 22.12+ en pnpm. Open een terminal in deze map en voer uit

```sh
pnpm install
pnpm dev
```

Open het adres dat Vite toont. Voor een productiebuild gebruik je `pnpm build`, gevolgd door `pnpm preview`. Open de losse index.html niet rechtstreeks. De app gebruikt modules en client-side routes.

## Voorgebouwde versie openen

Als de map `dist` aanwezig is, start je GameZone met `python3 serve.py`. Open daarna http://127.0.0.1:8080. Na wijzigingen aan de broncode moet je eerst opnieuw bouwen.

## Structuur

- `arcade/` bevat de spelregels, spelconfiguraties en generator. Met `pnpm build` worden de spellen en de offline versie opnieuw gemaakt.
- `src/catalog.ts` bevat de centrale catalogus.
- `src/main.tsx` bevat de pagina's, navigatie en lokale opslag.
- `src/style.css` bevat de huisstijl en responsieve vormgeving.
- `public/games/` bevat de zelfstandige games.
- `public/art/` bevat de originele SVG-illustraties.
- `PLAN.md` beschrijft de fasen en vervolgstappen.

## Huidige grenzen

De catalogus bevat 67 spellen. Zeven tycoonspellen en 60 arcadespellen, verdeeld over 20 spelmechanieken met varianten in snelheid, doelen en regels. De arcadespellen gebruiken Canvas 2D. Phaser en Three.js zijn nog niet geïntegreerd. De knop Herstart herlaadt het spel en behoudt eventuele opgeslagen voortgang. Pauze en geluid werken via de bestaande spelknoppen waar die aanwezig zijn. Arcadespellen bewaren hun highscores lokaal en geven die door aan het platform waar de browser opslag toestaat. Tycoonspellen leveren nog geen platformhighscore. Populair sorteert op lokaal geregistreerde starts. Aanbevolen gebruikt de catalogusvolgorde omgekeerd.

Voor publicatie moet de webserver onbekende app-routes naar index.html verwijzen, met behoud van statische bestanden onder /games en /art.

## Multiplayer en extra's

- Bij geschikte arcadegames staat de badge `2 spelers`. Op de spelpagina kun je solo of lokale multiplayer kiezen. De twee spelers spelen om de beurt op hetzelfde toestel; speler 2 krijgt na speler 1 de telefoon of tablet.
- Tikken, slepen en de ingebouwde aanraakknoppen blijven beschikbaar op telefoons; de pagina's passen zich aan een smal scherm aan.
- **Dagelijkse doelen** houden bijgehouden hoeveel verschillende games en genres je die dag opent. Na twee doelen kun je 60 XP claimen. Je XP en levels staan lokaal op dit toestel.
- **Trofeeën** volgen je eerste ronde, vijf verschillende games, vijf favorieten en een score van 100. Met **Verras me** opent GameZone willekeurig een andere game.

De multiplayer is lokaal op één toestel. Online samen spelen op aparte telefoons vraagt om een realtime server of een externe matchmaking/signalingdienst; die zit niet in deze GitHub Pages-build.
