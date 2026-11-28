(function () {
  "use strict";
  var C = window.RESINA || {};
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function seguro(fn) { try { fn(); } catch (e) { /* nunca romper la página */ } }

  seguro(function () { $$("[data-precio]").forEach(function (e) { e.textContent = C.precio || "$299 MXN"; }); });
  seguro(function () { var yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear(); });

  // Precio en pesos: solo si PRECIO_MXN tiene valor
  seguro(function () {
    var m = $("#mxn"); if (m && C.PRECIO_MXN) { m.textContent = "Referencia en pesos: " + C.PRECIO_MXN + ". El importe final lo muestra la página de pago."; m.hidden = false; }
  });

  // Pie legal: los enlaces ya están en el HTML; el JS solo los actualiza si config.js trae URLs
  seguro(function () {
    var L = C.legal || {};
    $$("#legal-links a[data-legal]").forEach(function (a) {
      var k = a.getAttribute("data-legal"), v = L[k];
      if (v) a.href = (k === "soporte" && v.indexOf("@") > -1 && v.indexOf(":") < 0) ? "mailto:" + v : v;
    });
  });

  var toast = $("#toast"), tt;
  function aviso(t) { if (!toast) return; toast.textContent = t; toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("on"); }, 3500); }

  // ---------- Meta Pixel
  // PageView y ViewContent se disparan en el <head> (más temprano). Hotmart solo envía Purchase (ventas realizadas),
  // así que InitiateCheckout aquí mide el CLIC en comprar y no se duplica con Hotmart.
  var PIXEL_ID = C.PIXEL_ID || C.metaPixelId || "";
  function track(ev, params, custom) {
    try { if (window.fbq) { custom ? window.fbq("trackCustom", ev, params || {}) : window.fbq("track", ev, params || {}); } } catch (e) {}
  }
  seguro(function () {
    if (window.__px) return; // el píxel ya se cargó en el <head>
    if (!PIXEL_ID || /COMPLETAR/i.test(PIXEL_ID)) return;
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", PIXEL_ID);
    window.fbq("track", "PageView");
    window.fbq("track", "ViewContent", { value: 299, currency: "MXN", content_name: "Resina Epoxi para Principiantes" });
  });

  // ---------- Enlace al checkout con parámetros de campaña
  // Reenvía utm_* y arma sck = utm_source|utm_campaign|utm_content.
  // PENDIENTE: confirma en la ayuda de Hotmart qué parámetros (utm_*, sck, src) llegan realmente a los reportes de ventas.
  var checkout = C.checkoutUrl || "";
  seguro(function () {
    if (!checkout) return;
    var q = new URLSearchParams(window.location.search), out = new URLSearchParams();
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (k) { var v = q.get(k); if (v) out.set(k, v); });
    var sck = [q.get("utm_source"), q.get("utm_campaign"), q.get("utm_content")].filter(function (x) { return x; }).join("|");
    if (sck) out.set("sck", sck);
    var extra = out.toString();
    if (extra) checkout += (checkout.indexOf("?") > -1 ? "&" : "?") + extra;
    $$("a[data-cta]").forEach(function (a) { a.href = checkout; });
  });

  // ---------- Clic en comprar: evento personalizado ClickComprar { lugar }
  $$("a[data-cta]").forEach(function (a) {
    a.addEventListener("click", function (ev) {
      seguro(function () { track("ClickComprar", { lugar: a.getAttribute("data-where") || "" }, true); track("InitiateCheckout", {}, false); });
      if (!checkout) { ev.preventDefault(); aviso("Falta configurar el enlace de compra (checkoutUrl en config.js)."); }
      /* si hay checkout, el enlace navega solo (href ya es el checkout) */
    });
  });

  // ---------- Barra fija móvil
  seguro(function () {
    var st = $("#sticky"), hero = $("#inicio"), btn = st && $("a", st);
    function ver(e) { var r = e.getBoundingClientRect(); return r.top < window.innerHeight * .85 && r.bottom > 0; }
    function onScroll() {
      if (!st || !hero) return;
      var near = ["#oferta", ".cierre"].some(function (s) { var e = $(s); return e && ver(e); });
      var show = hero.getBoundingClientRect().bottom < 0 && !near;
      st.classList.toggle("on", show); st.setAttribute("aria-hidden", show ? "false" : "true"); if (btn) btn.tabIndex = show ? 0 : -1;
    }
    window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("resize", onScroll); onScroll();
  });
})();
