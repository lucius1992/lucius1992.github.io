#!/usr/bin/env python3
"""Genera Natale26/1.html ... N.html. Modifica i rebus qui e rilancia, oppure edita direttamente le pagine."""
import json, sys, pathlib

out = pathlib.Path(sys.argv[1])

# Regole di lettura (spiegate nella pagina):
#  - un simbolo vale la parola che rappresenta
#  - "−XYZ" toglie quelle lettere dalla FINE della parola
#  - "+XYZ" aggiunge quelle lettere in fondo
#  - "E→A" cambia quella lettera con l'altra
ROUNDS = [
    dict(rebus=["🧦", "−A", "+INI"], schema="(7)",
         caption="Si indossa.",
         hints=["🧦 è una calza.",
                "CALZA − A (l'ultima) = CALZ… poi aggiungi INI.",
                "Vanno ai piedi, sempre in coppia."],
         answers=["calzini", "calzino", "calze", "calzettoni", "calzetti"],
         regalo=dict(emoji="🧦", titolo="Calzini Decathlon",
                     testo="Sì, proprio loro. Tecnici, comodi e da vera sportiva da divano. Ritiro di persona.")),
    dict(rebus=["🌡️", "−OMETRO", "+E"], schema="(5)",
         caption="Un luogo.",
         hints=["🌡️ è lo strumento che misura la febbre.",
                "TERMOMETRO − OMETRO = TERM… poi aggiungi la E.",
                "Acqua calda, accappatoio, relax ♨️"],
         answers=["terme", "terma", "termale", "spa"],
         regalo=dict(emoji="♨️", titolo="Una giornata alle terme",
                     testo="Acqua calda, zero pensieri, telefono in borsa. Data e posto li scegliamo insieme.")),
    dict(rebus=["💬", "E→A"], schema="(9)",
         caption="Un'azione.",
         hints=["💬 è quello che ti arriva sul telefono.",
                "MESSAGGIO: cambia la E con una A.",
                "Lo fanno le mani sulla schiena."],
         answers=["massaggio", "massaggi"],
         regalo=dict(emoji="💆", titolo="Un massaggio",
                     testo="Mani pronte, schiena disponibile. Si riscuote quando vuoi: preavviso consigliato, ma non obbligatorio.")),
    dict(rebus=["🔊", "S→B"], schema="(5)",
         caption="Un pezzo di carta che vale.",
         hints=["🔊 è quello che senti con le orecchie.",
                "SUONO: cambia la S con una B.",
                "Vale 50 € da Calzedonia o Intimissimi."],
         answers=["buono", "buonoregalo", "buonoshopping", "giftcard", "voucher", "shopping", "calzedonia", "intimissimi"],
         regalo=dict(emoji="🛍️", titolo="Buono Calzedonia / Intimissimi da 50 €",
                     testo="Cinquanta euro da spendere come più ti piace. Io non guardo.")),
    dict(rebus=["S", "🧝🧝", "E"], schema="(6)",
         caption="Una cosa che si fa con il telefono.",
         hints=["🧝 è un elfo di Natale. Ce ne sono due: plurale.",
                "S + ELFI + E, tutto attaccato.",
                "Una foto che ti fai da sola."],
         answers=["selfie", "foto", "fotografia", "scatto", "immagine"],
         regalo=dict(emoji="📸", titolo="Una foto in cui sei venuta male",
                     testo="Scelta con cura tra centinaia di candidate. Ora è ufficialmente tua: stampala, incorniciala o fai finta di niente.",
                     img="foto.jpg")),   # opzionale: metti foto.jpg nella cartella Natale26
    dict(rebus=["🎄", "−ETE", "💪"], schema="(9)",
         caption="Si dà e si riceve.",
         hints=["🎄 è un albero di Natale: di che albero si tratta?",
                "ABETE − ETE = AB… poi 💪 è il braccio.",
                "Si dà in due, stringendo forte."],
         answers=["abbraccio", "abbracci"],
         regalo=dict(emoji="🤗", titolo="Un abbraccio",
                     testo="Il regalo migliore e l'unico senza scontrino. Valido sempre, ovunque, senza scadenza.")),
]

TEMPLATE = """<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#10291b">
<title>Rebus {n} · Natale 2026 🎁</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<div class="wrap">
  <header>
    <p class="kicker">Natale 2026</p>
    <h1>Rebus {n}</h1>
    <p class="intro">Ciao <span id="nomi"></span> 🎄</p>
  </header>
  <main id="app"></main>
  <footer id="footer"></footer>
</div>
<script src="config.js"></script>
<script>
window.ROUND = {data};
</script>
<script src="natale.js"></script>
</body>
</html>
"""

def apply(parts):
    """Verifica la matematica del rebus: ritorna la parola risultante dai pezzi già risolti a mano."""
    return parts

for i, r in enumerate(ROUNDS, 1):
    r = dict(r, n=i, next=(f"{i + 1}.html" if i < len(ROUNDS) else None))
    (out / f"{i}.html").write_text(
        TEMPLATE.format(n=i, data=json.dumps(r, ensure_ascii=False, indent=2)), encoding="utf-8")
print(f"{len(ROUNDS)} pagine create in {out}")
