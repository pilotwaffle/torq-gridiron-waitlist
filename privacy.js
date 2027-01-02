(function () {
  var incoming = new URLSearchParams(window.location.search);
  var kept = new URLSearchParams();
  incoming.forEach(function (value, key) {
    if (key.indexOf("utm_") === 0) {
      kept.append(key, value);
    }
  });
  var query = kept.toString();
  if (!query) {
    return;
  }
  document.querySelectorAll("a[href]").forEach(function (link) {
    var target = new URL(link.getAttribute("href"), window.location.href);
    if (target.origin === window.location.origin && (target.pathname === "/" || target.pathname === "/index.html")) {
      link.setAttribute("href", target.pathname + "?" + query + target.hash);
    }
  });
})();
