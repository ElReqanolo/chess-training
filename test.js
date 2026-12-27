import assert from 'node:assert/strict'
import { test } from 'node:test'
import { besterZug, erzwungen, mattIn } from './engine.js'
import { MEILENSTEINE } from './lektionen.js'
import { Chess } from './vendor/chess.js'

for (const m of MEILENSTEINE)
  m.aufgaben.forEach((a, i) =>
    test(`${m.id} ${i + 1}`, () => {
      const chess = new Chess(a.fen)
      assert.ok(a.danach)
      if (a.partie) return assert.equal(chess.turn(), 'w')
      if (a.matt) {
        assert.ok(a.frage)
        assert.ok(a.matt === 1 || !mattIn(chess, a.matt - 1), 'geht schneller')
        const loesungen = chess.moves().filter((z) => {
          chess.move(z)
          const ja = erzwungen(chess, a.matt)
          chess.undo()
          return ja
        })
        if (process.env.ZEIG) console.log(m.id, i + 1, loesungen)
        return assert.ok(loesungen.length > 0 && loesungen.length <= 2, `Lösungen: ${loesungen}`)
      }
      for (const [frage, zug, antwort] of a.schritte) {
        assert.ok(frage)
        // Gleich geschrieben wie in chess.js, sonst erkennt der Trainer den Zug nicht.
        assert.equal(chess.move(zug).san, zug)
        if (antwort) assert.equal(chess.move(antwort).san, antwort)
      }
    }),
  )

test('Computer findet Matt, schlägt Freies und lässt Gedecktes stehen', () => {
  const san = (fen, stufe) => new Chess(fen).move(besterZug(fen, stufe)).san
  assert.equal(san('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', 2), 'Ra8#')
  assert.equal(san('6k1/pp3ppp/2p5/3n4/8/8/1b3PPP/1R1R2K1 w - - 0 1', 2), 'Rxb2')
  assert.equal(san('7k/8/5KQ1/8/8/8/8/8 w - - 0 1', 3), 'Qg7#')
})

test('Computer spielt auf jeder Stufe nur erlaubte Züge und bleibt schnell', () => {
  for (const stufe of [1, 2, 3]) {
    const chess = new Chess()
    let laengste = 0
    for (let i = 0; i < 40 && !chess.isGameOver(); i++) {
      const t = performance.now()
      chess.move(besterZug(chess.fen(), stufe))
      laengste = Math.max(laengste, performance.now() - t)
    }
    console.log(`Stufe ${stufe}: höchstens ${Math.round(laengste)} ms`)
    assert.ok(laengste < 20_000)
  }
})
