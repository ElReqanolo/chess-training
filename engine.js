import { Chess } from './vendor/chess.js'

const WERT = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 }
const MATT = 100_000

/** Material plus ein kleiner Bonus für Figuren nahe der Mitte, aus Sicht von Weiß. */
function bewerte(chess) {
  let summe = 0
  for (const reihe of chess.board())
    for (const f of reihe) {
      if (!f) continue
      const x = f.square.charCodeAt(0) - 97
      const y = Number(f.square[1]) - 1
      const mitte = 7 - Math.abs(x - 3.5) - Math.abs(y - 3.5)
      const vor = f.color === 'w' ? y : 7 - y
      const platz = f.type === 'p' ? vor * 6 + mitte : f.type === 'k' ? -mitte * 3 : f.type === 'q' ? mitte : mitte * 6
      summe += (f.color === 'w' ? 1 : -1) * (WERT[f.type] + platz)
    }
  return summe
}

// Die öffentlichen Methoden von chess.js erzeugen je Zug mehrere FEN-Texte und sind für die Suche zu langsam.
// Die internen sind sicher, weil die Bibliothek mit fester Version in vendor/ liegt.
const wucht = (z) => (z.captured ? 10 * WERT[z.captured] - WERT[z.piece] / 10 : 0) + (z.promotion ? WERT[z.promotion] : 0)
const zuegeVon = (chess) => chess._moves({ legal: true }).sort((a, b) => wucht(b) - wucht(a))

/** Am Ende der Suche laufen Schlagabtausche noch zu Ende, sonst schlägt der Computer gedeckte Figuren. */
function ruhe(chess, alpha, beta) {
  const stand = bewerte(chess) * (chess.turn() === 'w' ? 1 : -1)
  if (stand >= beta) return stand
  alpha = Math.max(alpha, stand)
  for (const z of zuegeVon(chess)) {
    if (!z.captured && !z.promotion) break
    chess._makeMove(z)
    const wert = -ruhe(chess, -beta, -alpha)
    chess._undoMove()
    if (wert >= beta) return wert
    alpha = Math.max(alpha, wert)
  }
  return alpha
}

function suche(chess, tiefe, alpha, beta) {
  const zuege = zuegeVon(chess)
  // Ein früheres Matt ist besser als ein spätes.
  if (!zuege.length) return chess.isCheck() ? -MATT - 100 * tiefe : 0
  if (!tiefe) return ruhe(chess, alpha, beta)
  for (const z of zuege) {
    chess._makeMove(z)
    const wert = -suche(chess, tiefe - 1, -beta, -alpha)
    chess._undoMove()
    if (wert >= beta) return wert
    alpha = Math.max(alpha, wert)
  }
  return alpha
}

/** Stufe 1 spielt jeden dritten Zug zufällig, Stufe 2 sieht zwei, Stufe 3 drei Halbzüge weit. */
export function besterZug(fen, stufe, zufall = Math.random) {
  const chess = new Chess(fen)
  const zuege = zuegeVon(chess)
  let wahl = zuege[Math.floor(zufall() * zuege.length)]
  if (stufe > 1 || zufall() > 1 / 3) {
    let bester = -Infinity
    for (const z of zuege) {
      chess._makeMove(z)
      // Der kleine Zufall sorgt für Abwechslung zwischen gleich guten Zügen.
      const wert = -suche(chess, stufe - 1, -Infinity, -bester + 8) + zufall() * 8
      chess._undoMove()
      if (wert > bester) [bester, wahl] = [wert, z]
    }
  }
  chess._makeMove(wahl)
  const feld = (n) => 'abcdefgh'[n & 15] + (8 - (n >> 4))
  return { from: feld(wahl.from), to: feld(wahl.to), promotion: wahl.promotion }
}

/** Kann die Seite am Zug in höchstens `n` Zügen Matt erzwingen? */
export function mattIn(chess, n) {
  return zuegeVon(chess).some((z) => {
    chess._makeMove(z)
    const ja = erzwungen(chess, n)
    chess._undoMove()
    return ja
  })
}

/** Nach einem Zug: Ist es matt, oder führt jede Antwort in den übrigen Zügen dorthin? */
export function erzwungen(chess, n) {
  if (chess.isCheckmate()) return true
  const antworten = zuegeVon(chess)
  if (n <= 1 || !antworten.length) return false
  return antworten.every((a) => {
    chess._makeMove(a)
    const ja = mattIn(chess, n - 1)
    chess._undoMove()
    return ja
  })
}

if (typeof WorkerGlobalScope !== 'undefined') onmessage = ({ data }) => postMessage({ fen: data.fen, zug: besterZug(data.fen, data.stufe) })
