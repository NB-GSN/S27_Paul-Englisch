# Operation Red Dragon – Englisch Klasse 7

Ein Text-Adventure für das iPad zur Vorbereitung auf die Englisch-Klassenarbeit
(Access 3, Gymnasium NRW, **Unit 2 Wales**): **Leseverstehen, if-clauses Typ 1 und 2, Schreiben**.

**Spielen:** https://nb-gsn.github.io/S27_Paul-Englisch/ (am besten in Safari auf dem iPad)

![QR-Code](qr/qr-operation-red-dragon.png)

## Die Geschichte

Agent P. ist undercover auf Klassenfahrt in Nordwales. Ein Unbekannter namens **Red Dragon**
will den Snowdon für immer schließen. Mit dem Roboter-Corgi **Cadi** folgt Agent P. seiner Spur:

| Kapitel | Ort | Schwerpunkt |
|---|---|---|
| 1 · The Eagle Tower | Caernarfon Castle | Befehle tippen, Typ 1 erkennen und bilden, erster Bericht-Absatz |
| 2 · The Message in the Bottle | Menai Bridge, Llanddwyn Island | Brief lesen, Typ 1 + 2, Nachricht schreiben |
| 3 · The Secret Lab | Conwy | Zeitungsartikel, Typ 2 (were, could), Tagebuch |
| 4 · The Dragon's Cave | Beddgelert, Dinas Emrys | Legende lesen (zwischen den Zeilen), ganzer Bericht mit 4 Absätzen |
| 5 · Showdown on Snowdon | Watkin Path, Gipfel | Bossfight in 3 Runden: Reading, Grammatik, Writing |

Danach: **Generalprobe** (Probe-Klassenarbeit ohne Hilfen) und **Auswertung** mit Notenprognose.

## Was das Spiel abfängt und erklärt

- Befehle: Tippfehler (`raed poster` → „Meintest du read poster?“), deutsche Befehle,
  fehlende Verben oder Dinge, unbekannte Gegenstände (Liste der Dinge im Raum), gestufte Hilfe mit `help`.
- If-Sätze: *will* im if-Satz, fehlendes *-s* bei he/she/it, Typ verwechselt, *didn't* + Grundform,
  unregelmäßige Vergangenheit, *was/were*.
- Texte: Topic Sentences, Absätze, Simple Past (inkl. *finded → found*), Linking Words,
  Großschreibung und Satzzeichen, Länge und Details. Danach Vergleich mit einem Mustertext.

## Modi

- **Lehrling:** Verb-Knöpfe, antippbare Wörter, Satzanfänge, Wortbausteine, markierte Signalwörter.
- **Profi:** alles selbst tippen, wie in der Klassenarbeit.

## Für Eltern

Im **Elternbereich** (HQ-Menü oder Startbildschirm): Überblick mit Spieltagen und Fahrplan,
Auswertung nach Fähigkeiten (Stärken/Schwächen, typische Fehler), alle geschriebenen Texte mit
Sternebewertung, Einstellungen (Datum der Klassenarbeit, Modus, Ton, Sicherungscode).

Der Spielstand liegt nur im Browser (localStorage, Schlüssel `operation-red-dragon-paul-v1`).
Als Home-Bildschirm-App hat das Spiel einen eigenen Speicher: vorher den Sicherungscode übertragen.

## Technik

- `index.html` ist das ganze Spiel in einer Datei (Bilder als WebP eingebettet).
- Quellen in `src/`, Bilder in `img/`. Bauen: `node src/build.js`
- `manifest.webmanifest` und `icons/` für den App-Modus auf dem iPad.
- Alle Personen im Spiel sind ausgedacht.
