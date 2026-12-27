import { erzwungen } from './engine.js'
import { MEILENSTEINE } from './lektionen.js'
import { Chess } from './vendor/chess.js'

const $ = (id) => document.getElementById(id)
const NAMEN = { k: 'König', q: 'Dame', r: 'Turm', b: 'Läufer', n: 'Springer', p: 'Bauer' }
const deutsch = (san) => san.replace(/[KQRBN]/g, (f) => ({ K: 'K', Q: 'D', R: 'T', B: 'L', N: 'S' })[f])
const bild = (farbe, art) => `<svg viewBox="0 0 40 40" aria-hidden="true"><use href="vendor/figuren.svg#${farbe}${art}"/></svg>`

// ---- Speicher (nur in diesem Browser) ----
function lies(name, sonst) {
  try {
    return JSON.parse(localStorage.getItem(`schach-${name}`)) ?? sonst
  } catch {
    return sonst
  }
}
function merke(name, wert) {
  try {
    localStorage.setItem(`schach-${name}`, JSON.stringify(wert))
  } catch {
    // Ohne Speicher (privates Fenster) läuft der Trainer trotzdem, nur ohne Gedächtnis.
  }
}
/** Gelöste Aufgaben je Meilenstein und der Tag, an dem ein Meilenstein geschafft war. */
const geloest = lies('geloest', {})
const geschafft = lies('geschafft', {})

// Die Alltags-App öffnet den Trainer mit ihrer eigenen Adresse. So steht diese nirgends im öffentlichen Code.
const app = location.hash.match(/^#app=(https:\/\/[\w.-]+\.workers\.dev|http:\/\/localhost:\d+)$/)?.[1]
if (app) {
  merke('app', app)
  history.replaceState(null, '', location.pathname)
}

// ---- Startseite ----
function zeigeListe() {
  const fertig = MEILENSTEINE.filter((m) => geschafft[m.id])
  const dran = MEILENSTEINE.find((m) => !geschafft[m.id])
  $('stand').textContent = dran ? `${fertig.length} von ${MEILENSTEINE.length} geschafft. Du kannst überall einsteigen.` : 'Du hast alle geschafft.'
  $('meilensteine').innerHTML = MEILENSTEINE.map((m) => {
    const tag = geschafft[m.id]
    const text = tag ? `geschafft am ${tag.split('-').reverse().join('.')}` : `${geloest[m.id]?.length ?? 0} von ${m.aufgaben.length}`
    return `<li><a href="#/${m.id}" class="${tag ? 'fertig' : m === dran ? 'dran' : ''}"><b>${m.titel}</b><small>${text}</small></a></li>`
  }).join('')

  const ziel = lies('app')
  $('uebertragen').hidden = !ziel || !fertig.length
  $('uebertragen').href = `${ziel}/#schach=${fertig.map((m) => `${m.id}:${geschafft[m.id]}`).join(',')}`
  $('apphinweis').textContent = !ziel
    ? 'Öffne den Trainer einmal über das Feld "Schach" in deiner Alltags-App. Danach kannst du geschaffte Meilensteine von hier übernehmen.'
    : fertig.length
      ? 'Trägt alle geschafften Meilensteine mit Datum ein.'
      : 'Sobald du einen Meilenstein geschafft hast, kannst du ihn hier übernehmen.'
}

// ---- chess.com ----
async function zeigeWertung(name) {
  const feld = $('wertung')
  feld.textContent = 'Wird geladen …'
  try {
    const res = await fetch(`https://api.chess.com/pub/player/${encodeURIComponent(name.toLowerCase())}/stats`, { signal: AbortSignal.timeout(10_000) })
    if (res.status === 404) return (feld.textContent = 'Diesen Benutzer gibt es auf chess.com nicht.')
    if (!res.ok) throw new Error(res.status)
    const s = await res.json()
    const werte = [
      ['Schnellschach', s.chess_rapid?.last?.rating],
      ['Blitz', s.chess_blitz?.last?.rating],
      ['Bullet', s.chess_bullet?.last?.rating],
      ['Aufgaben, Bestwert', s.tactics?.highest?.rating],
    ].filter(([, wert]) => Number.isFinite(wert))
    feld.innerHTML = werte.length ? `<dl>${werte.map(([art, wert]) => `<div><dt>${art}</dt><dd>${wert}</dd></div>`).join('')}</dl>` : 'Noch keine gewerteten Partien.'
  } catch {
    feld.textContent = 'chess.com ist gerade nicht erreichbar.'
  }
}
$('name').value = lies('chesscom', '')
if ($('name').value) void zeigeWertung($('name').value)
$('profil').onsubmit = (e) => {
  e.preventDefault()
  merke('chesscom', $('name').value)
  void zeigeWertung($('name').value)
}

// ---- Brett ----
/** Was gerade läuft: Meilenstein `m` (null bei freier Partie), Aufgabe `a`, eigene Farbe `ich`. */
let lauf = null
let chess = new Chess()
let gewaehlt = null
let gedreht = false
let fokus = 'e2'
const felder = Array.from({ length: 64 }, (_, i) => {
  const b = document.createElement('button')
  b.type = 'button'
  if ((i + (i >> 3)) % 2) b.className = 'dunkel'
  b.onclick = () => tippe(feldName(i))
  $('brett').append(b)
  return b
})
const feldName = (i) => {
  const n = gedreht ? 63 - i : i
  return 'abcdefgh'[n % 8] + (8 - (n >> 3))
}

function zeichne() {
  const ziele = gewaehlt ? chess.moves({ square: gewaehlt, verbose: true }).map((z) => z.to) : []
  const letzter = chess.history({ verbose: true }).at(-1)
  felder.forEach((b, i) => {
    const feld = feldName(i)
    const f = chess.get(feld)
    const ziel = ziele.includes(feld)
    b.innerHTML = (f ? bild(f.color, f.type) : '') + (i % 8 ? '' : `<i class="reihe">${feld[1]}</i>`) + (i < 56 ? '' : `<i class="linie">${feld[0]}</i>`)
    b.setAttribute('aria-label', `${feld}${f ? `, ${NAMEN[f.type]} ${f.color === 'w' ? 'weiß' : 'schwarz'}` : ''}${ziel ? ', möglicher Zug' : ''}`)
    b.setAttribute('aria-pressed', feld === gewaehlt)
    b.tabIndex = feld === fokus ? 0 : -1
    b.classList.toggle('gewaehlt', feld === gewaehlt)
    b.classList.toggle('ziel', ziel)
    b.classList.toggle('besetzt', !!f)
    b.classList.toggle('letzter', !!letzter && [letzter.from, letzter.to].includes(feld))
    b.classList.remove('tipp')
  })
  $('verlauf').textContent = chess
    .history()
    .map((z, i) => (i % 2 ? '' : `${i / 2 + 1}. `) + deutsch(z))
    .join(' ')
  $('zurueck').hidden = !lauf.stufe
  $('zurueck').disabled = !amZug() || chess.history().length < 2
  $('tipp').hidden = !!lauf.stufe || lauf.fertig
}
$('brett').onkeydown = (e) => {
  const schritt = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[e.key]
  if (!schritt) return
  e.preventDefault()
  const i = felder.indexOf(document.activeElement)
  const n = i + schritt
  if (n < 0 || n > 63 || (Math.abs(schritt) === 1 && n >> 3 !== i >> 3)) return
  fokus = feldName(n)
  felder.forEach((b, j) => (b.tabIndex = j === n ? 0 : -1))
  felder[n].focus()
}
const amZug = () => !lauf.fertig && !lauf.wartet && chess.turn() === lauf.ich

async function tippe(feld) {
  if (!amZug()) return
  fokus = feld
  const zuege = gewaehlt ? chess.moves({ square: gewaehlt, verbose: true }).filter((z) => z.to === feld) : []
  if (!zuege.length) {
    gewaehlt = chess.get(feld)?.color === lauf.ich && gewaehlt !== feld ? feld : null
    return zeichne()
  }
  let zug = zuege[0]
  if (zuege.length > 1) {
    const vorher = lauf
    const art = await waehleFigur()
    if (!art || lauf !== vorher) return
    zug = zuege.find((z) => z.promotion === art)
  }
  gewaehlt = null
  chess.move(zug)
  if (lauf.stufe) nachZug()
  else pruefe(zug.san)
}

function waehleFigur() {
  const d = $('umwandlung')
  d.innerHTML = ['q', 'r', 'b', 'n'].map((f) => `<button value="${f}" aria-label="${NAMEN[f]}">${bild(lauf.ich, f)}</button>`).join('')
  d.returnValue = ''
  d.onclick = (e) => {
    const b = e.target.closest('button')
    if (b) d.close(b.value)
  }
  d.showModal()
  return new Promise((ok) => (d.onclose = () => ok(d.returnValue)))
}

const melde = (text, fehler = false) => {
  $('meldung').textContent = text
  $('meldung').classList.toggle('fehler', fehler)
}

// ---- Aufgaben ----
/** Sperrt das Brett kurz und tut dann etwas, außer die Aufgabe hat inzwischen gewechselt. */
function gleich(aktion, ms = 500) {
  const vorher = lauf
  lauf.wartet = true
  setTimeout(() => {
    if (lauf !== vorher) return
    lauf.wartet = false
    aktion()
    zeichne()
  }, ms)
}

function pruefe(san) {
  const { a, schritt } = lauf
  const richtig = a.matt ? erzwungen(chess, a.matt - schritt) : chess.isCheckmate() || a.schritte[schritt][1] === san
  if (!richtig) {
    lauf.unsauber = true
    melde(`${deutsch(san)} ist hier nicht der gesuchte Zug.${chess.isStalemate() ? ' Das wäre patt.' : ''}`, true)
    gleich(() => chess.undo(), 900)
    return zeichne()
  }
  lauf.schritt++
  const antwort = !chess.isCheckmate() && (a.matt ? chess.moves()[0] : a.schritte[schritt][2])
  if (!antwort) return fertig()
  melde('Richtig.')
  zeichne()
  gleich(() => {
    chess.move(antwort)
    zeigeFrage()
  })
}
const zeigeFrage = () => ($('frage').textContent = lauf.a.schritte?.[lauf.schritt]?.[0] ?? lauf.a.frage)

$('tipp').onclick = () => {
  if (!amZug()) return
  lauf.unsauber = true
  const { a, schritt } = lauf
  const zug = chess.moves({ verbose: true }).find((z) => {
    if (!a.matt) return z.san === a.schritte[schritt][1]
    chess.move(z)
    const ja = erzwungen(chess, a.matt - schritt)
    chess.undo()
    return ja
  })
  gewaehlt = null
  zeichne()
  felder.find((_, i) => feldName(i) === zug.from).classList.add('tipp')
  melde(`Versuch es mit ${{ q: 'der Dame', k: 'dem König', r: 'dem Turm', b: 'dem Läufer', n: 'dem Springer', p: 'dem Bauern' }[zug.piece]} auf ${zug.from}.`)
}

function fertig() {
  const { m, i, a } = lauf
  lauf.fertig = true
  const zaehlt = !m.streng || !lauf.unsauber
  if (zaehlt) geloest[m.id] = [...new Set([...(geloest[m.id] ?? []), i])]
  merke('geloest', geloest)
  let text = `Gelöst${zaehlt ? '' : ', aber mit Fehler oder Tipp. Die Aufgabe kommt später noch einmal'}. ${a.danach}`
  if (!geschafft[m.id] && geloest[m.id]?.length === m.aufgaben.length) {
    geschafft[m.id] = new Date().toLocaleDateString('sv')
    merke('geschafft', geschafft)
    text += ` Meilenstein „${m.titel}“ geschafft!`
  }
  melde(text)
  zeichne()
  $('weiter').hidden = false
  $('weiter').textContent = offene(m, i) === null ? 'Zur Übersicht' : 'Weiter'
  $('weiter').focus()
}
/** Nächste ungelöste Aufgabe nach `i`, sonst von vorn, sonst null. */
const offene = (m, i) => [...m.aufgaben.keys()].map((n) => (i + 1 + n) % m.aufgaben.length).find((n) => !geloest[m.id]?.includes(n)) ?? null
$('weiter').onclick = () => {
  const n = offene(lauf.m, lauf.i)
  if (n === null) location.hash = ''
  else starteAufgabe(lauf.m, n)
}

function starte(teile, fen) {
  chess = new Chess(fen)
  lauf = { m: null, i: 0, a: null, schritt: 0, ich: chess.turn(), stufe: 0, wartet: false, fertig: false, unsauber: false, ...teile }
  gewaehlt = null
  gedreht = lauf.ich === 'b'
  fokus = gedreht ? 'e7' : 'e2'
  melde('')
  $('weiter').hidden = true
  $('wahl').hidden = !!lauf.m
  $('theorie').hidden = !lauf.m
}
function starteAufgabe(m, i) {
  const a = m.aufgaben[i]
  starte({ m, i, a, stufe: a.partie ?? 0 }, a.fen)
  $('titel').textContent = m.titel
  $('theorie').lastElementChild.textContent = m.theorie
  $('zaehler').textContent = `Aufgabe ${i + 1} von ${m.aufgaben.length}, du bist ${lauf.ich === 'w' ? 'Weiß' : 'Schwarz'}`
  zeigeFrage()
  if (lauf.stufe) nachZug()
  else zeichne()
}

// ---- Partien gegen den Computer ----
const computer = new Worker('engine.js', { type: 'module' })
// Die Stellung kommt mit zurück. Antworten für eine verlassene Partie passen nicht mehr und fallen weg.
computer.onmessage = ({ data }) =>
  setTimeout(() => {
    if (!lauf?.stufe || data.fen !== chess.fen()) return
    chess.move(data.zug)
    nachZug()
  }, 300)
computer.onerror = () => melde('Der Computergegner konnte nicht starten. Lade die Seite neu.', true)

function starteFrei() {
  starte({ ich: $('farbe').value, stufe: Number($('stufe').value) })
  $('titel').textContent = 'Freie Partie'
  $('zaehler').textContent = ''
  $('frage').textContent = ''
  nachZug()
}
$('stufe').onchange = $('farbe').onchange = starteFrei

function nachZug() {
  zeichne()
  if (chess.isGameOver()) {
    const gewonnen = chess.isCheckmate() && chess.turn() !== lauf.ich
    if (gewonnen && lauf.m) return fertig()
    lauf.fertig = true
    zeichne()
    const ende = gewonnen ? 'Matt, du hast gewonnen.' : chess.isCheckmate() ? 'Matt, der Computer hat gewonnen.' : chess.isStalemate() ? 'Patt, die Partie endet remis.' : 'Remis.'
    return melde(ende + (lauf.m ? ' Starte neu und versuch es noch einmal.' : ''), !gewonnen)
  }
  if (chess.turn() === lauf.ich) return melde(chess.isCheck() ? 'Schach! Wehre es ab.' : 'Du bist am Zug.')
  melde('Der Computer überlegt …')
  computer.postMessage({ fen: chess.fen(), stufe: lauf.stufe })
}
$('zurueck').onclick = () => {
  if (!amZug() || chess.history().length < 2) return
  chess.undo()
  chess.undo()
  gewaehlt = null
  nachZug()
}
$('neu').onclick = () => {
  if (!lauf.m) return starteFrei()
  const { unsauber } = lauf
  starteAufgabe(lauf.m, lauf.i)
  // Sonst ließe sich ein Fehler durch Neustarten wegwischen.
  lauf.unsauber = unsauber
}

// ---- Seiten ----
function oeffne() {
  const seite = location.hash.slice(2)
  const m = MEILENSTEINE.find((x) => x.id === seite)
  const spielt = !!m || seite === 'spiel'
  $('liste').hidden = spielt
  $('uebung').hidden = !spielt
  scrollTo(0, 0)
  if (m) {
    $('theorie').open = !geloest[m.id]?.length
    starteAufgabe(m, offene(m, -1) ?? 0)
  } else if (spielt) starteFrei()
  else {
    lauf = null
    zeigeListe()
  }
}
addEventListener('hashchange', oeffne)
oeffne()
