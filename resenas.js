/* Reseñas de personajes serios.

   Una sola lista para la carta, la casa y la votación. Cada página deja un
   `<div class="resenas" data-resenas>` y este guion arma adentro el título,
   el botón para mandar una reseña por Instagram y dos cintas que corren en
   sentidos opuestos.

   Las notas imposibles (media estrella, seis y siete de cinco) y el rótulo
   «Inventada» de cada ficha avisan que es broma. Se arma en el navegador y
   sin datos estructurados de reseña, para que Google no lea esto como la
   nota del local. */
(function () {
  "use strict";

  var raiz = document.querySelector("[data-resenas]");
  if (!raiz) return;

  var INSTAGRAM = "https://ig.me/m/dailygrind.cl";

  // [personaje, nota, cita]. La nota es el número de estrellas llenas (puede
  // pasar de cinco), "media" o "bloqueada", que es la del soft de pistacho.
  var IDA = [
    ["La paloma de la vereda", 1, "Paso el día entero en la vereda invitando a entrar y nadie me ha traído uno."],
    ["Un maní con nombre de persona", 6, "Me pusieron Enrique y ahora me saludan por la calle."],
    ["El sol de las tres de la tarde", 1, "Hago todo lo posible por derretirlos y siempre me ganan."],
    ["Una vainilla de supermercado", "media", "Me parece de muy mal gusto que exista algo llamado Anti vainilla."],
    ["Una nube con forma de cono", 5, "Me pasé la tarde encima del local tratando de parecerme."],
    ["Una pasa al ron", 5, "Me bañaron en ron y nadie me juzgó."],
    ["La vitrina", 4, "Todo el día me pegan la nariz. En la noche me limpian y vuelta a empezar."],
    ["Una lúcuma", 5, "Me dicen Locura y por fin alguien me entiende."],
    ["El soft de pistacho", "bloqueada", "Sigo detrás del vidrio borroso esperando mi turno."],
    ["Un cono vacío", 2, "Me dejaron para el final, como siempre."]
  ];
  var VUELTA = [
    ["Un pingüino de Humboldt, de paso", 7, "Por fin algo a mi temperatura."],
    ["Una servilleta", 5, "Cada vez que alguien pide Chocolate me gano el sueldo."],
    ["Una hoja de menta", 4, "Me pusieron chips encima y por fin tengo personalidad."],
    ["Un cortado olvidado en la mesa", 2, "Me pidieron primero y me dejaron enfriar por un Enrique."],
    ["Una piña sin corona", 5, "Me sacaron la corona y me sentí reina igual."],
    ["Un limón", 3, "Me hicieron pie. Todavía lo estoy procesando."],
    ["Un perro de Los Leones", 5, "Me sirvieron agua en un pocillo y me rascaron la oreja. Ya estoy esperando en la puerta."],
    ["Un vasito", 4, "Llego entero a la casa. Las fotos se las dejo al cono."],
    ["Una galleta partida", 5, "Me rompieron en pedacitos para el Cookies & cream. Cero rencor."]
  ];

  // El soft de pistacho sigue el interruptor del panel. Cada página trae una
  // marca escondida con `data-bloqueo="pistacho_bloqueado"`, y el Worker le
  // deja o le saca `firma--bloqueada` igual que al bloque del soft en la
  // carta. Sin marca, o con el soft ya desbloqueado, su reseña de «sigo
  // bloqueado» no sale.
  var marca = raiz.querySelector('[data-bloqueo="pistacho_bloqueado"]');
  var pistachoBloqueado = !!marca && marca.classList.contains("firma--bloqueada");

  var ESTRELLA = "M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z";

  function esc(t) {
    return String(t)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function estrellas(tipos) {
    return tipos.map(function (t) {
      return '<svg viewBox="0 0 24 24"><use href="#estrella-' + t + '"/></svg>';
    }).join("");
  }

  function repetir(valor, veces) {
    var lista = [];
    for (var i = 0; i < veces; i++) lista.push(valor);
    return lista;
  }

  function ficha(r) {
    var nombre = r[0], nota = r[1], cita = r[2];
    var tipos, etiqueta, pie, clase = "estrellas";
    if (nota === "media") {
      tipos = ["media"].concat(repetir("vacia", 4));
      etiqueta = "Media estrella de 5";
      pie = "½ de 5";
    } else if (nota === "bloqueada") {
      tipos = repetir("vacia", 5);
      etiqueta = "Nota todavía bloqueada";
      pie = "Bloqueada";
      clase += " estrellas--bloqueada";
    } else {
      tipos = repetir("llena", nota).concat(repetir("vacia", Math.max(0, 5 - nota)));
      etiqueta = nota + " de 5 estrellas";
      pie = nota + " de 5";
    }
    return (
      '<article class="ficha resena"><div class="cuerpo">' +
        "<h3>" + esc(nombre) + "</h3>" +
        '<span class="' + clase + '" role="img" aria-label="' + esc(etiqueta) + '">' + estrellas(tipos) + "</span>" +
        "<p>«" + esc(cita) + "»</p>" +
        '<div class="pie"><span class="codigo">Inventada</span><span class="codigo">' + esc(pie) + "</span></div>" +
      "</div></article>"
    );
  }

  function fila(lista, clase) {
    var fichas = lista
      .filter(function (r) { return r[1] !== "bloqueada" || pistachoBloqueado; })
      .map(ficha)
      .join("");
    return '<div class="' + clase + '"><div class="cinta-pista">' + fichas + "</div></div>";
  }

  // Rellenos en currentColor porque `<use>` no hereda clases; el recorte de
  // la media estrella va fuera del symbol.
  var defs =
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
      '<clipPath id="estrella-mitad"><rect x="0" y="0" width="12" height="24"/></clipPath>' +
      '<symbol id="estrella-llena" viewBox="0 0 24 24"><path fill="currentColor" d="' + ESTRELLA + '"/></symbol>' +
      '<symbol id="estrella-vacia" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="' + ESTRELLA + '"/></symbol>' +
      '<symbol id="estrella-media" viewBox="0 0 24 24">' +
        '<path fill="currentColor" clip-path="url(#estrella-mitad)" d="' + ESTRELLA + '"/>' +
        '<path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="' + ESTRELLA + '"/>' +
      "</symbol>" +
    "</defs></svg>";

  raiz.innerHTML =
    defs +
    '<div class="ancho resenas-cabeza">' +
      "<div>" +
        "<h2>Reseñas de personajes serios</h2>" +
        '<p class="resenas-invita">Si tienes alguna que dejar:</p>' +
        '<div class="resenas-boton"><a class="boton" href="' + INSTAGRAM + '" target="_blank" rel="noopener">Mándanosla por Instagram ↗</a></div>' +
      "</div>" +
      '<button class="cinta-pausa" type="button" aria-pressed="false" hidden>Pausar</button>' +
    "</div>" +
    '<div class="cinta">' +
      fila(IDA, "cinta-fila") +
      fila(VUELTA, "cinta-fila cinta-fila--vuelta") +
    "</div>";

  // ── El movimiento ────────────────────────────────────────────────────────
  // Repite cada cinta las veces que haga falta para que nunca se vea el final
  // y la mueve exactamente un tramo, así el salto del bucle no se nota. Con
  // movimiento reducido no hace nada y las cintas quedan quietas.
  var cinta = raiz.querySelector(".cinta");
  var boton = raiz.querySelector(".cinta-pausa");
  if (!window.matchMedia) return;
  var reducido = window.matchMedia("(prefers-reduced-motion: reduce)");
  var pistas = Array.prototype.slice.call(cinta.querySelectorAll(".cinta-pista"));
  pistas.forEach(function (p) { p._originales = Array.prototype.slice.call(p.children); });

  function armar() {
    cinta.classList.remove("cinta--viva");
    pistas.forEach(function (p) {
      Array.prototype.slice.call(p.querySelectorAll("[data-copia]")).forEach(function (n) {
        n.parentNode.removeChild(n);
      });
    });
    boton.hidden = reducido.matches;
    if (reducido.matches) return;
    var vista = cinta.clientWidth;
    pistas.forEach(function (p, i) {
      var tramo = 0;
      p._originales.forEach(function (n) {
        tramo += n.offsetWidth + parseFloat(getComputedStyle(n).marginRight || 0);
      });
      if (!tramo) return;
      var vueltas = Math.max(1, Math.ceil(vista / tramo));
      for (var k = 0; k < vueltas; k++) {
        p._originales.forEach(function (n) {
          var copia = n.cloneNode(true);
          copia.setAttribute("aria-hidden", "true");
          copia.setAttribute("data-copia", "");
          p.appendChild(copia);
        });
      }
      // Más lenta en teléfono: la ficha cruza una pantalla angosta y la cita
      // tiene que alcanzar a leerse antes de salir.
      var velocidad = (i ? 30 : 36) * (vista < 600 ? 0.72 : 1);
      p.style.setProperty("--tramo", tramo + "px");
      p.style.setProperty("--duracion", Math.round(tramo / velocidad) + "s");
    });
    void cinta.offsetWidth;
    cinta.classList.add("cinta--viva");
  }

  boton.addEventListener("click", function () {
    var quieta = cinta.classList.toggle("cinta--quieta");
    boton.setAttribute("aria-pressed", quieta ? "true" : "false");
    boton.textContent = quieta ? "Seguir" : "Pausar";
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) {
      cinta.classList.toggle("cinta--fuera", !e[0].isIntersecting);
    }).observe(cinta);
  }

  var ancho = window.innerWidth, espera;
  window.addEventListener("resize", function () {
    if (window.innerWidth === ancho) return; // la barra del teléfono cambia el alto
    ancho = window.innerWidth;
    clearTimeout(espera);
    espera = setTimeout(armar, 200);
  });
  if (reducido.addEventListener) reducido.addEventListener("change", armar);
  else if (reducido.addListener) reducido.addListener(armar);

  armar();
})();
