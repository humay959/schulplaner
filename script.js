// Daten laden (aus localStorage oder leer)
let quadranten   = JSON.parse(localStorage.getItem("quadranten"))  || [];
let pruefungen   = JSON.parse(localStorage.getItem("pruefungen"))  || [];
let wochenOffset = 0;

// Daten speichern
function speichern() {
  localStorage.setItem("quadranten", JSON.stringify(quadranten));
  localStorage.setItem("pruefungen", JSON.stringify(pruefungen));
}

// Dark/Light Toggle
function toggleTheme() {
  let html = document.documentElement;
  let btn  = document.getElementById("theme-toggle");
  if (html.getAttribute("data-theme") === "dark") {
    html.setAttribute("data-theme", "light");
    btn.textContent = "🌙";
  } else {
    html.setAttribute("data-theme", "dark");
    btn.textContent = "☀️";
  }
}

// Woche wechseln
function wocheWechseln(richtung) {
  wochenOffset += richtung;
  wocheAnzeigen();
}

// Wochenansicht aufbauen
function wocheAnzeigen() {
  let grid  = document.getElementById("woche-grid");
  let label = document.getElementById("woche-label");
  grid.innerHTML = "";

  let heute = new Date();
  heute.setHours(0, 0, 0, 0);

  let montag = new Date(heute);
  let tag    = heute.getDay();
  let diff   = (tag === 0) ? -6 : 1 - tag;
  montag.setDate(heute.getDate() + diff + wochenOffset * 7);

  let sonntag = new Date(montag);
  sonntag.setDate(montag.getDate() + 6);

  let fmt = (d) => d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" });
  label.textContent = fmt(montag) + " – " + fmt(sonntag);

  let tagNamen = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

  for (let i = 0; i < 7; i++) {
    let datum = new Date(montag);
    datum.setDate(montag.getDate() + i);
    datum.setHours(0, 0, 0, 0);

    let karte = document.createElement("div");
    karte.className = "tag-karte" + (datum.getTime() === heute.getTime() ? " heute" : "");

    let tagName = document.createElement("div");
    tagName.className = "tag-name";
    tagName.textContent = tagNamen[i];

    let tagDatum = document.createElement("div");
    tagDatum.className = "tag-datum";
    tagDatum.textContent = datum.getDate();

    karte.appendChild(tagName);
    karte.appendChild(tagDatum);

    for (let j = 0; j < quadranten.length; j++) {
      let faellig = new Date(quadranten[j].datum);
      faellig.setHours(0, 0, 0, 0);
      if (faellig.getTime() === datum.getTime()) {
        let el = document.createElement("div");
        el.className = "tag-aufgabe";
        el.textContent = quadranten[j].titel + " · " + quadranten[j].fach;
        karte.appendChild(el);
      }
    }

    for (let j = 0; j < pruefungen.length; j++) {
      let faellig = new Date(pruefungen[j].datum);
      faellig.setHours(0, 0, 0, 0);
      if (faellig.getTime() === datum.getTime()) {
        let el = document.createElement("div");
        el.className = "tag-pruefung";
        el.textContent = "📝 " + pruefungen[j].titel + " · " + pruefungen[j].fach;
        karte.appendChild(el);
      }
    }

    grid.appendChild(karte);
  }
}

// Aufgabe löschen
function aufgabeLoeschen(index) {
  quadranten.splice(index, 1);
  speichern();
  aufgabenAnzeigen();
  wocheAnzeigen();
}

// Prüfung löschen
function pruefungLoeschen(index) {
  pruefungen.splice(index, 1);
  speichern();
  pruefungenAnzeigen();
  wocheAnzeigen();
}

// Aufgabe hinzufügen
function aufgabeHinzufuegen() {
  let titel    = document.getElementById("eingabeTitel").value;
  let fach     = document.getElementById("eingabeFach").value;
  let datum    = document.getElementById("eingabeDatum").value;
  let quadrant = document.getElementById("eingabeQuadrant").value;

  if (titel === "" || datum === "") {
    alert("Bitte Titel und Datum ausfüllen!");
    return;
  }

  quadranten.push({ titel, fach, datum, quadrant });
  speichern();
  aufgabenAnzeigen();
  wocheAnzeigen();

  document.getElementById("eingabeTitel").value = "";
  document.getElementById("eingabeDatum").value = "";
}

// Prüfung hinzufügen
function pruefungHinzufuegen() {
  let titel = document.getElementById("pruefungTitel").value;
  let fach  = document.getElementById("pruefungFach").value;
  let typ   = document.getElementById("pruefungTyp").value;
  let datum = document.getElementById("pruefungDatum").value;

  if (titel === "" || datum === "") {
    alert("Bitte Titel und Datum ausfüllen!");
    return;
  }

  pruefungen.push({ titel, fach, typ, datum });
  speichern();
  pruefungenAnzeigen();
  wocheAnzeigen();

  document.getElementById("pruefungTitel").value = "";
  document.getElementById("pruefungDatum").value = "";
}

// Matrix anzeigen (mit Löschen-Button)
function aufgabenAnzeigen() {
  document.getElementById("q1").innerHTML = "<div class='quadrant-titel'>🔥 Sofort erledigen</div>";
  document.getElementById("q2").innerHTML = "<div class='quadrant-titel'>📅 Einplanen</div>";
  document.getElementById("q3").innerHTML = "<div class='quadrant-titel'>⚡ Schnell abhaken</div>";
  document.getElementById("q4").innerHTML = "<div class='quadrant-titel'>🌱 Irgendwann</div>";

  for (let i = 0; i < quadranten.length; i++) {
    let aufgabe = quadranten[i];
    let datumFormatiert = new Date(aufgabe.datum).toLocaleDateString("de-DE", {
      day: "2-digit", month: "long", year: "numeric"
    });

    let karte = document.createElement("div");
    karte.className = "postit";
    karte.innerHTML =
      "<div class='postit-header'>" +
        "<strong>" + aufgabe.titel + "</strong>" +
        "<button class='postit-loeschen' onclick='aufgabeLoeschen(" + i + ")' title='Löschen'>✕</button>" +
      "</div>" +
      "<div class='postit-fach'>" + aufgabe.fach + "</div>" +
      "<div class='postit-datum'>📅 " + datumFormatiert + "</div>";

    document.getElementById(aufgabe.quadrant).appendChild(karte);
  }
}

// Prüfungsliste anzeigen (mit Löschen-Button)
function pruefungenAnzeigen() {
  let liste = document.getElementById("pruefungen-liste");
  if (!liste) return;

  liste.innerHTML = "";

  if (pruefungen.length === 0) {
    liste.innerHTML = "<p class='keine-pruefungen'>Noch keine Prüfungen eingetragen.</p>";
    return;
  }

  for (let i = 0; i < pruefungen.length; i++) {
    let p = pruefungen[i];
    let datumFormatiert = new Date(p.datum).toLocaleDateString("de-DE", {
      day: "2-digit", month: "long", year: "numeric"
    });

    let eintrag = document.createElement("div");
    eintrag.className = "pruefung-eintrag";
    eintrag.innerHTML =
      "<div class='pruefung-info'>" +
        "<span class='pruefung-typ-badge'>" + p.typ + "</span>" +
        "<strong>" + p.titel + "</strong>" +
        "<span class='pruefung-fach'>" + p.fach + "</span>" +
        "<span class='pruefung-datum'>📅 " + datumFormatiert + "</span>" +
      "</div>" +
      "<button class='postit-loeschen' onclick='pruefungLoeschen(" + i + ")' title='Löschen'>✕</button>";

    liste.appendChild(eintrag);
  }
}

// Beim Laden alles anzeigen
aufgabenAnzeigen();
pruefungenAnzeigen();
wocheAnzeigen();