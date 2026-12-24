(function () {
  "use strict";
  const C = window.CONFIG;
  const R = window.ROUND;           // presente solo nelle pagine dei rebus
  const $ = (s) => document.querySelector(s);

  
  /* --- testi comuni --- */
  const nomi = $("#nomi"); if (nomi) nomi.textContent = C.nomi;
  const foot = $("#footer"); if (foot) foot.textContent = "Fatto a mano con ❤️ da " + C.firma;
  const intro = $("#intro");
  if (intro && !R) {
    intro.textContent = "Ho nascosto i vostri regali dietro " + C.totale +
      " enigmi. Non sono semplici vi avverto. Ogni risposta giusta apre un regalo. Gli indizi ci sono, usateli con vergogna.";
  }

  /* --- neve --- */
  for (let i = 0; i < 24; i++) {
    const f = document.createElement("div");
    f.className = "flake";
    f.textContent = "❄";
    f.style.left = Math.random() * 100 + "vw";
    f.style.fontSize = 10 + Math.random() * 14 + "px";
    f.style.animationDuration = 9 + Math.random() * 12 + "s";
    f.style.animationDelay = -Math.random() * 20 + "s";
    document.body.appendChild(f);
  }

  if (!R) return;

  /* --- pagina di un rebus --- */
  const app = $("#app");
  const KEY = "natale26-r" + R.n;
  if (new URLSearchParams(location.search).has("reset")) { try { localStorage.removeItem(KEY); } catch (e) {} }
  let solved = false;
  try { solved = localStorage.getItem(KEY) === "1"; } catch (e) {}
  let fresh = false, hintCount = 0;

  function norm(s) {
    return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
  }

function giftCard() {
  const g = R.regalo;

  let immagine = g.img;

  // Fotografia personalizzata per il rebus 5
  if (R.n === 5) {
    const giocatore = localStorage.getItem("giocatore");

    immagine = giocatore === "Erika"
      ? "foto_E.jpg"
      : "foto_A.jpg";
  }

  const img = immagine
    ? '<img class="gimg" src="' + immagine +
      '" alt="" onerror="this.remove()">'
    : "";

  return '<article class="card gift' +
    (fresh ? " hl" : "") + '">' +
    '<div class="gemoji">' + g.emoji + '</div>' +
    '<p class="glabel">Regalo ' + R.n +
    ' di ' + C.totale + '</p>' +
    '<h2>' + g.titolo + '</h2><p>' +
    g.testo + '</p>' + img + '</article>';
}

  function afterCard() {
    if (R.n >= C.totale) {
      return '<section class="card finale"><div class="gemoji">🎄</div><h2>Fine dei rebus!</h2>' +
        '<p>Li avete risolti tutti. Buon Natale, ' + C.nomi + ' ❤️</p>' +
        '<p class="small">— ' + C.firma + '</p></section>';
    }
    if (C.mostraProssimo && R.next) {
      return '<p class="center"><a class="btn" href="' + R.next + '">Prossimo rebus →</a></p>';
    }
    return '<p class="center small">Aspetta il prossimo messaggio 😉</p>';
  }

function initLogicGrid() {
  const grid = document.querySelector(".logic-grids");
  if (!grid) {
    console.log("Griglia non trovata");
    return;
  }

  console.log("Griglia trovata!");

  grid.querySelectorAll(".grid-cell").forEach(cell => {
    cell.addEventListener("click", function () {
      const current = this.dataset.state;

      if (!current) {
        this.dataset.state = "yes";
        this.textContent = "✓";
      } else if (current === "yes") {
        this.dataset.state = "no";
        this.textContent = "✕";
      } else {
        this.dataset.state = "";
        this.textContent = "";
      }
    });
  });

  const reset = document.querySelector("#resetgrid");

  if (reset) {
    reset.addEventListener("click", function () {
      grid.querySelectorAll(".grid-cell").forEach(cell => {
        cell.dataset.state = "";
        cell.textContent = "";
      });
    });
  }
}

function logicGrid() {
  const people = ["Anna", "Bea", "Carla"];
  const items = ["Cal", "Reg", "Pig"];
  const colors = ["Ros", "Ner", "Bia"];

  function makeGrid(title, columns, key) {
    return `
      <div class="logic-grid-group">
        <h3>${title}</h3>
        <table class="logic-grid">
          <thead>
            <tr>
              <th></th>
              ${columns.map(c => `<th>${c}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${people.map(person => `
              <tr>
                <th>${person}</th>
                ${columns.map((col, i) => `
                  <td>
                    <button
                      type="button"
                      class="grid-cell"
                      data-grid="${key}"
                      data-person="${person}"
                      data-value="${col}"
                      aria-label="${person} - ${col}"
                    ></button>
                  </td>
                `).join("")}
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  return `
    <div class="logic-grids">
      ${makeGrid("Articoli", items, "items")}
      ${makeGrid("Colori", colors, "colors")}
      <button type="button" class="ghost" id="resetgrid">
        Azzera griglia
      </button>
    </div>
  `;
}

/*  function roundCard() {
  const isLogico = R.tipo === "logico";

  const toks = R.rebus.map((t) =>
    '<span class="tok' +
    (/^[−+]|→/.test(t) ? " op" : "") +
    '">' + t + '</span>'
  ).join("");

  return `
    <section class="card" id="roundcard">
      <p class="label">
        ${isLogico ? "Enigma" : "Rebus"} ${R.n} di ${C.totale}
      </p>


      <p class="schema">${R.schema}</p>
      <p class="caption">${R.caption}</p>

      ${isLogico ? logicGrid() : ""}

      <form id="form" autocomplete="off">
        <input
          type="text"
          id="answer"
          placeholder="La soluzione…"
          autocapitalize="none"
          autocorrect="off"
          spellcheck="false"
          enterkeyhint="send"
          aria-label="Soluzione dell'enigma"
        >
        <button type="submit">Controlla</button>
      </form>

      <p id="fb" aria-live="polite"></p>
      <ul id="hints"></ul>
     <button type="button" class="ghost" id="hintbtn"></button>
    </section>
 `;
 } */


function roundCard() {
  const isLogico = R.tipo === "logico";

  return `
    <section class="card" id="roundcard">
      <p class="label">
        Enigma ${R.n} di ${C.totale}
      </p>

      <p class="caption">${R.caption}</p>

      ${isLogico ? logicGrid() : ""}

      <form id="form" autocomplete="off">
        <input
          type="text"
          id="answer"
          placeholder="La soluzione…"
          autocapitalize="none"
          autocorrect="off"
          spellcheck="false"
          enterkeyhint="send"
          aria-label="Soluzione dell'enigma"
        >
        <button type="submit">Controlla</button>
      </form>

      <p id="fb" aria-live="polite"></p>
      <ul id="hints"></ul>
      <button type="button" class="ghost" id="hintbtn"></button>
    </section>
  `;
}




  
 // function roundCard() {
//${isLogico ? logicGrid() : ""}
//    const toks = R.rebus.map((t) => '<span class="tok' + (/^[−+]|→/.test(t) ? " op" : "") + '">' + t + '</span>').join("");
//    return '<section class="card" id="roundcard">' +
//      '<p class="label">Rebus ' + R.n + ' di ' + C.totale + '</p>' +
//      '<div class="rebus">' + toks + '</div>' +
//      '<p class="schema">' + R.schema + '</p>' +
//      '<p class="caption">' + R.caption + '</p>' + +
//      '<form id="form" autocomplete="off">' +
//        '<input type="text" id="answer" placeholder="La soluzione…" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="Soluzione del rebus">' +
//        '<button type="submit">Controlla</button>' +
//      '</form>' +
//      '<p id="fb" aria-live="polite"></p>' +
//      '<ul id="hints"></ul>' +
//      '<button type="button" class="ghost" id="hintbtn"></button>' +
//      '</section>';
//  }

  function render() {
    app.innerHTML = solved ? giftCard() + afterCard() : roundCard();
    if (!solved) bindRound();
  }

  function bindRound() {
    initLogicGrid();
    const form = $("#form"), input = $("#answer"), fb = $("#fb");
    const hintBtn = $("#hintbtn"), hints = $("#hints"), card = $("#roundcard");

    function drawHints() {
      hints.innerHTML = R.hints.slice(0, hintCount).map((h) => "<li>💡 " + h + "</li>").join("");
      if (hintCount >= R.hints.length) { hintBtn.disabled = true; hintBtn.textContent = "Indizi finiti"; }
      else hintBtn.textContent = "Dammi un indizio (" + (hintCount + 1) + "/" + R.hints.length + ")";
    }
    drawHints();
    hintBtn.addEventListener("click", () => { if (hintCount < R.hints.length) { hintCount++; drawHints(); } });

    const sbagliato = ["Quasi! Riprova.", "Mmh, no. Rileggilo piano.", "Ancora no… prova con un indizio.", "Non è questa, ma sei vicina."];
    let n = 0;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = norm(input.value);
      if (!val) return;
      if (R.answers.map(norm).indexOf(val) !== -1) {
        solved = true; fresh = true;
        try { localStorage.setItem(KEY, "1"); } catch (err) {}
        burst(); render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        fb.textContent = sbagliato[n++ % sbagliato.length];
        card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
        input.select();
      }
    });
  }

  function burst() {
    const emo = ["🎉", "✨", "🎁", "❤️", "⭐", "🎄"];
    for (let i = 0; i < 18; i++) {
      const s = document.createElement("span");
      s.className = "burst";
      s.textContent = emo[i % emo.length];
      const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 150;
      s.style.setProperty("--x", Math.cos(a) * d + "px");
      s.style.setProperty("--y", Math.sin(a) * d + "px");
      s.style.setProperty("--r", (Math.random() * 360 - 180) + "deg");
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1200);
    }
  }

  render();
})();
