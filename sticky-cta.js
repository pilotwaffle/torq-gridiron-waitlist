(function () {
  var bar = document.getElementById("sticky-cta");
  if (!bar) return;
  var form = document.getElementById("waitlist");
  var footer = document.querySelector("footer");
  var small = window.matchMedia("(max-width: 799px)");
  function update() {
    if (!small.matches) {
      bar.classList.remove("is-visible");
      document.body.classList.remove("has-sticky-cta");
      bar.inert = true;
      return;
    }
    var limit = window.innerHeight - bar.offsetHeight - 8;
    var formTop = form.getBoundingClientRect().top;
    var footTop = footer.getBoundingClientRect().top;
    var covered = formTop < limit || footTop < limit;
    var show = window.scrollY > 240 && !covered;
    bar.classList.toggle("is-visible", show);
    document.body.classList.toggle("has-sticky-cta", show);
    bar.inert = !show;
  }
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  if (small.addEventListener) small.addEventListener("change", update);
  update();
})();
