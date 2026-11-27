(function () {
  "use strict";
  var C = window.RESINA || {};
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  $$("[data-precio]").forEach(function (e) { e.textContent = C.precio || "USD 17"; });
  var yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();
  // enlaces legales (solo los configurados)
  var names = { privacidad: "Política de privacidad", terminos: "Términos y condiciones", devolucion: "Política de devolución", soporte: "Soporte" }, nav = $("#legal-links");
  if (nav && C.legal) Object.keys(names).forEach(function (k) { if (C.legal[k]) { var a = document.createElement("a"); a.href = C.legal[k]; a.textContent = names[k]; a.rel = "noopener"; nav.appendChild(a); } });
  // aviso
  var toast = $("#toast"), tt;
  function aviso(t) { if (!toast) return; toast.textContent = t; toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("on"); }, 3500); }
  // Meta Pixel (solo si hay ID)
  function track(ev) { try { if (window.fbq) window.fbq("track", ev); } catch (e) {} }
  if (C.metaPixelId) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", C.metaPixelId); window.fbq("track", "PageView");
    var of = $("#oferta"); if (of && "IntersectionObserver" in window) { var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { track("ViewContent"); io.disconnect(); } }, { threshold: .3 }); io.observe(of); }
  }
  // atribución: pasa utm_* y fbclid al checkout de Hotmart (src = utm_content para identificar el anuncio)
  (function () {
    if (!C.checkoutUrl) return;
    var q = new URLSearchParams(window.location.search), out = new URLSearchParams();
    ["utm_source","utm_medium","utm_campaign","utm_content","utm_term","fbclid"].forEach(function (k) { if (q.get(k)) out.set(k, q.get(k)); });
    if (q.get("utm_content")) out.set("src", q.get("utm_content"));
    var extra = out.toString();
    if (extra) { C.checkoutUrl = C.checkoutUrl + (C.checkoutUrl.indexOf("?") > -1 ? "&" : "?") + extra; $$("[data-cta]").forEach(function (a) { a.href = C.checkoutUrl; }); }
  })();
  // botones de compra: la oferta y el cierre van al checkout; los intermedios llevan a la oferta
  var direct = { oferta: 1, cierre: 1, "barra-fija": 1 };
  $$("[data-cta]").forEach(function (a) {
    a.addEventListener("click", function (ev) {
      var w = a.getAttribute("data-where") || "";
      /* todos los botones van directo al checkout */
      if (C.checkoutUrl) { track("InitiateCheckout"); ev.preventDefault(); window.location.href = C.checkoutUrl; }
      else { ev.preventDefault(); aviso("Falta configurar el enlace de compra (checkoutUrl en config.js)."); }
    });
  });
  // barra fija móvil: visible tras el hero y oculta cerca de otros CTA/oferta; sin foco cuando está oculta
  var st = $("#sticky"), hero = $("#inicio"), btn = st && $("a", st);
  function ver(e) { var r = e.getBoundingClientRect(); return r.top < window.innerHeight * .85 && r.bottom > 0; }
  function onScroll() {
    if (!st || !hero) return;
    var near = ["#oferta", ".cierre"].some(function (s) { var e = $(s); return e && ver(e); });
    var show = hero.getBoundingClientRect().bottom < 0 && !near;
    st.classList.toggle("on", show); st.setAttribute("aria-hidden", show ? "false" : "true"); if (btn) btn.tabIndex = show ? 0 : -1;
  }
  window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("resize", onScroll); onScroll();
})();
