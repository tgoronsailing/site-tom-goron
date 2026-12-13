/* Statistiques de visite (Umami : sans cookies, sans bandeau, conforme RGPD)
   + liens prospects : tomgoron.com/?p=nom-entreprise */
(function () {
  var UMAMI_ID = "27a95ccb-b96b-41ee-b2b1-684390ae5cf2"; // site « Tom Goron » dans Umami Cloud (compte tgoronsailing, région Europe)

  var p = null;
  try {
    var q = new URLSearchParams(location.search);
    p = q.get("p");
    if (p) {
      p = p.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40);
      sessionStorage.setItem("tg-prospect", p);
      q.delete("p");
      var rest = q.toString();
      history.replaceState(null, "", location.pathname + (rest ? "?" + rest : "") + location.hash);
    } else {
      p = sessionStorage.getItem("tg-prospect");
    }
  } catch (e) {}

  if (!UMAMI_ID || !/(^|\.)tomgoron\.com$/.test(location.hostname)) return;
  try { if (localStorage.getItem("umami.disabled")) return; } catch (e) {}

  var s = document.createElement("script");
  s.defer = true;
  s.src = "https://cloud.umami.is/script.js";
  s.setAttribute("data-website-id", UMAMI_ID);
  s.setAttribute("data-domains", "tomgoron.com,www.tomgoron.com");
  if (p) s.onload = function () {
    try {
      window.umami.identify({ prospect: p });
      window.umami.track("Prospect : " + p, { page: location.pathname });
    } catch (e) {}
  };
  document.head.appendChild(s);

  // Quelques clics utiles à suivre
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a");
    if (!a || !window.umami) return;
    var h = a.getAttribute("href") || "";
    var ev = /mailto:/.test(h) ? "Clic e-mail" : /instagram\.com/.test(h) ? "Clic Instagram" : /linkedin\.com/.test(h) ? "Clic LinkedIn" : /atelier/.test(h) ? "Vers l'atelier" : "";
    if (ev) try { window.umami.track(ev); } catch (x) {}
  });
  document.addEventListener("submit", function (e) {
    if (e.target && e.target.id === "contact-form" && window.umami) try { window.umami.track("Formulaire de contact envoyé"); } catch (x) {}
  });
})();
