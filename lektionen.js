import { AUFGABEN } from './aufgaben.js'

/**
 * Die Meilensteine. Ihre Kennungen kennt auch die Alltags-App (shared/schach.ts dort), deshalb nicht umbenennen.
 *
 * Aufgaben: `schritte` sind [Frage, Zug, Antwort des Gegners]. `matt: n` nimmt jeden Zug an, der in n Zügen Matt erzwingt.
 * `streng: true` am Meilenstein: Es zählt nur, was ohne Fehler und Tipp gelöst ist.
 * `partie: stufe` ist ein Spiel gegen den Computer, das mit Matt gewonnen werden muss.
 */
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

const taktik = (stufe, theorie) => ({
  id: `taktik${stufe}`,
  titel: `Taktik auf Stufe ${stufe}`,
  theorie: `${theorie} Hier zählt nur, was du ohne Fehler und ohne Tipp löst. Alles andere kommt später noch einmal.`,
  streng: true,
  aufgaben: AUFGABEN[stufe].map(([kennung, fen, loesung, wertung, thema]) => {
    const zuege = loesung.split(' ')
    return {
      fen,
      schritte: zuege.flatMap((zug, i) => (i % 2 ? [] : [[i ? 'Und weiter?' : 'Finde den besten Zug.', zug, zuege[i + 1]]])),
      danach: `Thema: ${thema}. Wertung ${wertung}, Lichess-Aufgabe ${kennung}.`,
    }
  }),
})

export const MEILENSTEINE = [
  {
    id: 'figuren',
    titel: 'Alle Figuren ziehen',
    theorie:
      'Der Turm zieht gerade, der Läufer schräg, die Dame beides. Der König geht ein Feld in jede Richtung. Der Springer geht zwei Felder gerade und eins zur Seite, dabei darf er über andere Figuren springen. Bauern ziehen vorwärts, schlagen aber schräg.',
    aufgaben: [
      { fen: '4k3/8/8/3p4/8/8/3R4/4K3 w - - 0 1', schritte: [['Schlage den Bauern mit dem Turm.', 'Rxd5']], danach: 'Der Turm zieht so weit, wie die Linie frei ist.' },
      { fen: '4k3/8/7p/8/8/8/8/2B1K3 w - - 0 1', schritte: [['Schlage den Bauern mit dem Läufer.', 'Bxh6']], danach: 'Ein Läufer bleibt die ganze Partie auf seiner Feldfarbe.' },
      { fen: '4k3/8/8/4p3/8/5N2/8/4K3 w - - 0 1', schritte: [['Schlage den Bauern mit dem Springer.', 'Nxe5']], danach: 'Zwei Felder hoch, eins zur Seite. Der Springer wechselt bei jedem Zug die Feldfarbe.' },
      { fen: '4k3/3p4/8/7p/8/8/8/3QK3 w - - 0 1', schritte: [['Die Dame greift zwei Bauern an, einer davon ist gedeckt. Schlage den anderen.', 'Qxh5+']], danach: 'Auf d7 hätte der König deine Dame zurückgeschlagen.' },
      { fen: '4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1', schritte: [['Schlage mit deinem Bauern.', 'exd5']], danach: 'Bauern schlagen schräg nach vorn. Vom Startfeld aus dürfen sie auch zwei Felder vorrücken.' },
      { fen: '4k3/8/8/8/8/8/3p4/4K3 w - - 0 1', schritte: [['Der Bauer gibt dir Schach und ist ungedeckt. Schlage ihn mit dem König.', 'Kxd2']], danach: 'Der König darf schlagen, solange er danach nicht im Schach steht.' },
    ],
  },
  {
    id: 'regeln',
    titel: 'Sonderregeln beherrschen',
    theorie:
      'Bei der Rochade zieht der König zwei Felder zum Turm und der Turm springt über ihn. Beide dürfen noch nicht gezogen haben, die Felder dazwischen sind leer, und der König darf nicht im Schach stehen oder über ein bedrohtes Feld ziehen. Wer im Schach steht, muss es sofort abwehren: weggehen, schlagen oder etwas dazwischenstellen.',
    aufgaben: [
      { fen: '4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1', schritte: [['Rochiere kurz. Tippe auf den König und dann auf g1.', 'O-O']], danach: 'Der König steht hinter seinen Bauern, der Turm kommt ins Spiel.' },
      { fen: '4k3/8/8/8/8/8/PPP5/R3K3 w Q - 0 1', schritte: [['Rochiere lang. Der König geht nach c1.', 'O-O-O']], danach: 'Auch hier zieht der König zwei Felder, nur zur anderen Seite.' },
      { fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', schritte: [['Schwarz ist gerade mit dem Bauern von d7 nach d5 gezogen. Schlage ihn en passant.', 'exd6']], danach: 'Du schlägst so, als wäre er nur ein Feld gezogen. Das geht nur direkt im nächsten Zug.' },
      { fen: '7k/P7/8/8/8/8/8/4K3 w - - 0 1', schritte: [['Bring den Bauern ans Ziel und mach eine Dame daraus.', 'a8=Q+']], danach: 'Am letzten Feld wird ein Bauer zu Dame, Turm, Läufer oder Springer. Fast immer ist die Dame richtig.' },
      { fen: '6k1/5ppp/8/8/2B5/8/5PPP/4r1K1 w - - 0 1', schritte: [['Du stehst im Schach und kannst nicht weglaufen. Wehre es ab.', 'Bf1']], danach: 'Den Turm schlagen konntest du nicht, also musste eine Figur dazwischen.' },
      { fen: '7k/8/5KQ1/8/8/8/8/8 w - - 0 1', matt: 1, frage: 'Setz matt. Pass auf: Hat Schwarz keinen Zug und steht nicht im Schach, ist es patt und damit remis.', danach: 'Die Dame gibt Schach und der König deckt sie. Kf7 wäre patt gewesen.' },
    ],
  },
  {
    id: 'matt1',
    titel: 'Matt in einem Zug',
    theorie:
      'Matt heißt: Der König steht im Schach und keine Abwehr hilft. Such zuerst alle Züge, die Schach geben. Prüfe dann bei jedem, ob der König fliehen, die Figur geschlagen oder etwas dazwischengestellt werden kann.',
    aufgaben: [
      { fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', matt: 1, frage: 'Weiß setzt in einem Zug matt.', danach: 'Grundreihenmatt: Die eigenen Bauern versperren dem König den Weg.' },
      { fen: '7k/R7/8/8/8/8/8/1R4K1 w - - 0 1', matt: 1, frage: 'Ein Turm sperrt schon die siebte Reihe.', danach: 'Zwei Türme brauchen für dieses Matt keine Hilfe vom König.' },
      { fen: '6k1/8/6K1/8/8/8/8/3Q4 w - - 0 1', matt: 1, frage: 'Dein König nimmt dem Gegner die Fluchtfelder. Setz matt.', danach: 'Stehen sich die Könige so gegenüber, reicht ein Schach auf der Grundreihe.' },
      { fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 4', matt: 1, frage: 'Schwarz hat die Drohung auf f7 übersehen.', danach: 'Das ist das Schäfermatt. Wie du es selbst abwehrst, kommt bei den Eröffnungen.' },
      { fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1', matt: 1, frage: 'Der König ist von eigenen Figuren eingemauert.', danach: 'Ersticktes Matt. Das kann nur ein Springer.' },
      { fen: '7k/R7/5N2/8/8/8/8/6K1 w - - 0 1', matt: 1, frage: 'Turm und Springer arbeiten zusammen.', danach: 'Der Springer deckt den Turm und nimmt g8.' },
      { fen: '5rk1/5ppp/8/8/8/3Q4/2B5/6K1 w - - 0 1', matt: 1, frage: 'Dame und Läufer stehen auf einer Linie.', danach: 'Der Läufer deckt die Dame, deshalb darf der König sie nicht schlagen.' },
      { fen: '6k1/3r4/8/8/8/8/5PPP/6K1 b - - 0 1', matt: 1, frage: 'Jetzt bist du Schwarz. Setz matt.', danach: 'Gegen dieses Matt hilft früh ein Bauernzug wie h3, damit der König ein Luftloch hat.' },
    ],
  },
  {
    id: 'taktik',
    titel: 'Material gewinnen',
    theorie:
      'Die Figuren haben ungefähre Werte: Bauer 1, Springer und Läufer 3, Turm 5, Dame 9. Material gewinnst du oft, indem du zwei Dinge gleichzeitig angreifst. Frag dich vor jedem Zug: Was ist ungedeckt, und welches Schach habe ich?',
    aufgaben: [
      { fen: '6k1/pp3ppp/2p5/3n4/8/8/1b3PPP/1R1R2K1 w - - 0 1', schritte: [['Deine Türme greifen zwei Figuren an, nur eine davon ist ungedeckt. Schlage sie.', 'Rxb2']], danach: 'Den Springer deckt der Bauer auf c6. Dort hättest du einen Turm für eine Figur gegeben.' },
      { fen: 'r3k3/pp3ppp/8/1N6/8/8/5PPP/6K1 w - - 0 1', schritte: [['Greif König und Turm gleichzeitig mit dem Springer an.', 'Nc7+', 'Kd7'], ['Der König musste ziehen. Hol dir den Turm.', 'Nxa8']], danach: 'Das ist eine Gabel.' },
      { fen: '6k1/5ppp/2q5/3N4/8/8/5PPP/6K1 w - - 0 1', schritte: [['Finde die Gabel auf König und Dame.', 'Ne7+', 'Kf8'], ['Und jetzt?', 'Nxc6']], danach: 'Weil die Gabel mit Schach kommt, kann Schwarz die Dame nicht retten.' },
      { fen: '6k1/5ppp/2n1b3/8/3P4/8/5PPP/3R2K1 w - - 0 1', schritte: [['Auch Bauern können gabeln.', 'd5', 'Bxd5'], ['Schlag zurück.', 'Rxd5']], danach: 'Du hast einen Bauern gegeben und einen Läufer bekommen.' },
      { fen: '8/1q3ppp/8/3k4/8/8/4BPPP/6K1 w - - 0 1', schritte: [['König und Dame stehen auf einer Diagonale. Nutze das.', 'Bf3+', 'Kc5'], ['Der König ist weg. Was steht dahinter?', 'Bxb7']], danach: 'Ein Spieß: Die wertvollere Figur muss weichen und gibt die dahinter frei.' },
      { fen: '4k3/p4ppp/2q5/8/P7/8/4BPPP/6K1 w - - 0 1', schritte: [['Fessle die Dame an ihren König.', 'Bb5', 'Qxb5'], ['Schlag zurück.', 'axb5']], danach: 'Die Dame durfte die Diagonale nicht verlassen, weil sonst der König im Schach stünde.' },
      { fen: '3qk3/pp3ppp/8/4N3/8/8/5PPP/4R1K1 w - - 0 1', schritte: [['Zieh den Springer weg, sodass der Turm Schach gibt und der Springer zugleich die Dame angreift.', 'Nc6+', 'Kf8'], ['Hol dir die Dame.', 'Nxd8']], danach: 'Ein Abzugsschach: Der Springer darf fast überall hin, weil Schwarz erst das Schach abwehren muss.' },
      { fen: '6k1/1p3ppp/2n5/4b3/8/5B2/5PPP/4R1K1 w - - 0 1', schritte: [['Der Läufer auf e5 hat nur einen Beschützer. Schlage ihn.', 'Bxc6', 'bxc6'], ['Jetzt ist der Läufer frei.', 'Rxe5']], danach: 'Du hast den Verteidiger beseitigt und eine Figur gewonnen.' },
    ],
  },
  {
    id: 'endspiel',
    titel: 'Gewonnene Endspiele gewinnen',
    theorie:
      'Mit zwei Türmen treibst du den König wie auf einer Leiter an den Rand: Ein Turm sperrt eine Reihe, der andere gibt auf der nächsten Schach. Mit der Dame engst du den König erst ein, dann holst du deinen eigenen König dazu. Achte darauf, dass kein Patt entsteht.',
    aufgaben: [
      { fen: '8/8/8/4k3/8/8/8/R3K2R w - - 0 1', partie: 2, frage: 'Setz den König mit zwei Türmen matt.', danach: 'Kommt der König einem Turm zu nahe, zieh ihn auf derselben Reihe ganz auf die andere Seite.' },
      { fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1', partie: 2, frage: 'Setz den König mit Dame und König matt.', danach: 'Dieses Endspiel entsteht oft, wenn ein Bauer durchläuft. Es sollte sicher sitzen.' },
    ],
  },
  {
    id: 'eroeffnung',
    titel: 'Gut in die Partie kommen',
    theorie:
      'Drei Regeln reichen für den Anfang: Besetze das Zentrum mit einem Bauern, bring Springer und Läufer ins Spiel, und rochiere früh. Zieh möglichst jede Figur nur einmal und lass die Dame erst einmal zu Hause.',
    aufgaben: [
      {
        fen: START,
        schritte: [
          ['Italienische Partie: Besetze das Zentrum mit dem Königsbauern, zwei Felder vor.', 'e4', 'e5'],
          ['Entwickle den Königsspringer und greif dabei den Bauern an.', 'Nf3', 'Nc6'],
          ['Stell den Läufer auf die Diagonale nach f7.', 'Bc4', 'Bc5'],
          ['Bring deinen König in Sicherheit.', 'O-O', 'Nf6'],
          ['Der Bauer auf e4 ist angegriffen. Deck ihn mit dem Damenbauern.', 'd3', 'd6'],
          ['Bereite d4 mit einem Bauern vor.', 'c3'],
        ],
        danach: 'Zentrum, Entwicklung, Rochade: Damit stehst du gegen jeden Gegner ordentlich.',
      },
      {
        fen: 'rnbqkbnr/pppp1ppp/8/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 1 2',
        schritte: [
          ['Du bist Schwarz, und Weiß will das Schäfermatt. Deck erst den Bauern auf e5 mit einem Springer.', 'Nc6', 'Bc4'],
          ['Jetzt droht Matt auf f7. Vertreib die Dame mit einem Bauern.', 'g6', 'Qf3'],
          ['Wieder droht Matt auf f7. Stell einen Springer dazwischen.', 'Nf6'],
        ],
        danach: 'Weiß hat mit der Dame Zeit verloren, du hast zwei Springer entwickelt.',
      },
      {
        fen: START,
        schritte: [
          ['Londoner System: Zieh den Damenbauern zwei Felder vor.', 'd4', 'd5'],
          ['Stell den Damenläufer nach f4, bevor deine Bauern ihn einsperren.', 'Bf4', 'Nf6'],
          ['Stütze d4 mit dem Königsbauern.', 'e3', 'e6'],
          ['Entwickle den Königsspringer.', 'Nf3', 'c5'],
          ['Stütze d4 noch einmal, mit dem c-Bauern.', 'c3'],
        ],
        danach: 'Diesen Aufbau kannst du gegen fast jede Antwort spielen.',
      },
    ],
  },
  {
    id: 'matt2',
    titel: 'Matt in zwei Zügen',
    theorie:
      'Fang mit den Zügen an, die dem Gegner am wenigsten Auswahl lassen: Schach, Schlagen, Drohung. Auch ein Opfer lohnt sich, wenn danach nur noch eine Antwort bleibt.',
    aufgaben: [
      { fen: '8/4k3/R7/8/8/1R6/8/6K1 w - - 0 1', matt: 2, frage: 'Bau die Leiter mit deinen Türmen.', danach: 'Genau so endet das Endspiel mit zwei Türmen.' },
      { fen: '2r3k1/5ppp/8/8/8/8/4QPPP/4R1K1 w - - 0 1', matt: 2, frage: 'Die Grundreihe hat nur einen Verteidiger.', danach: 'Die Dame lenkt den Turm ab, dein Turm setzt matt.' },
      { fen: '5r1k/6pp/7N/8/2Q5/8/5PPP/6K1 w - - 0 1', matt: 2, frage: 'Denk an das erstickte Matt.', danach: 'Das Damenopfer zwingt den Turm auf das letzte Fluchtfeld.' },
      { fen: '5r1k/4N1pp/8/7Q/8/R7/5PPP/6K1 w - - 0 1', matt: 2, frage: 'Der Springer nimmt dem König g8 und g6. Öffne die h-Linie.', danach: 'Dieses Muster heißt Anastasias Matt.' },
      { fen: 'k7/8/2K5/8/8/8/8/7R w - - 0 1', matt: 2, frage: 'Hier hilft ein ruhiger Königszug.', danach: 'Nicht jeder starke Zug gibt Schach.' },
      { fen: '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 1', matt: 2, frage: 'So beendete Paul Morphy 1858 eine Partie in der Pariser Oper.', danach: 'Dame geopfert, Turm und Läufer setzen matt.' },
    ],
  },
  {
    id: 'partie',
    titel: 'Den Computer schlagen',
    theorie:
      'Prüfe vor jedem Zug zwei Dinge: Was droht der Gegner, und steht nach meinem Zug etwas ungedeckt? Wenn du Material vorne liegst, tausche Figuren ab.',
    aufgaben: [{ fen: START, partie: 2, frage: 'Gewinne eine ganze Partie gegen den Computer auf Stufe Mittel.', danach: 'Du hast den Computer besiegt.' }],
  },
  taktik(1400, 'Ab hier verrät dir niemand mehr, worum es geht. Geh immer in derselben Reihenfolge vor: Schachs, Schlagzüge, Drohungen. Rechne die ganze Folge zu Ende, bevor du ziehst.'),
  taktik(1600, 'Prüfe bei jeder Idee die beste Antwort des Gegners, nicht die, die du dir wünschst. Klappt ein Zug fast, such nach einer anderen Reihenfolge.'),
  {
    id: 'partie3',
    titel: 'Den Computer auf Schwer schlagen',
    theorie:
      'Stell dir vor jedem Zug die Frage, was der Computer schlagen kann. Er bestraft jede ungedeckte Figur, plant aber nicht weit voraus. Liegst du vorne, tausche Figuren und geh ins Endspiel.',
    aufgaben: [{ fen: START, partie: 3, frage: 'Gewinne eine ganze Partie gegen den Computer auf Stufe Schwer.', danach: 'Du hast die höchste Stufe besiegt.' }],
  },
  taktik(1800, 'Oft ist der stärkste Zug kein Schach. Such auch nach stillen Zügen, die eine Drohung aufbauen, gegen die nichts hilft.'),
  taktik(2000, 'Nimm dir für jede Aufgabe mehrere Minuten. Vergleiche mindestens zwei Kandidaten, bevor du dich festlegst.'),
  taktik(2200, 'Diese Aufgaben sind auch für starke Vereinsspieler schwer. Rechne jede Folge bis zu einer ruhigen Stellung durch.'),
]
