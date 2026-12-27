# Schach-Trainer

Schach lernen in 14 Meilensteinen: Aufgaben am Brett, Endspiele und Partien gegen einen Computer mit drei Stufen. Eine statische Seite ohne Build.

- Starten: `python3 -m http.server`, dann http://localhost:8000 öffnen
- Testen: `npm test` spielt jede Aufgabe durch und prüft den Computergegner

Meilensteine stehen in `lektionen.js`, die schweren Aufgaben (Wertung 1400 bis 2200, aus der [Lichess-Sammlung](https://database.lichess.org/#puzzles), CC0) in `aufgaben.js`, der Computergegner in `engine.js`. Der Fortschritt liegt nur im Browser (`localStorage`).

Die Alltags-App öffnet den Trainer mit `#app=<ihre Adresse>`. Der Knopf "In Alltags-App übernehmen" führt mit `#schach=<kennung>:<JJJJ-MM-TT>,...` dorthin zurück.

Figuren (`vendor/figuren.svg`): Cburnett und Rfc1394, Wikimedia Commons, CC BY-SA 3.0, bearbeitet für cm-chessboard. Regeln: [chess.js](https://github.com/jhlywa/chess.js) 1.4.0, BSD-2-Clause.
