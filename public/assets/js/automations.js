// Swaps each workflow's node list for n8n's own interactive canvas (the
// <n8n-demo> web component that n8n.io uses) once the card is near the
// viewport. If the JSON or the component doesn't load, the node list stays.
(function () {
  var cards = document.querySelectorAll(".wf-card[data-workflow]");
  if (!cards.length || !("IntersectionObserver" in window) || !window.fetch) return;

  function defined(ms) {
    if (!window.customElements) return Promise.reject(new Error("no custom elements"));
    return Promise.race([
      customElements.whenDefined("n8n-demo"),
      new Promise(function (_, no) { setTimeout(function () { no(new Error("timeout")); }, ms); })
    ]);
  }

  function load(card) {
    var box = card.querySelector(".wf-canvas");
    fetch(card.getAttribute("data-workflow"), { credentials: "omit" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (json) {
        if (!json || !Array.isArray(json.nodes)) throw new Error("no nodes");
        return defined(8000).then(function () { return json; });
      })
      .then(function (json) {
        var el = document.createElement("n8n-demo");
        el.setAttribute("clicktointeract", "true");
        el.setAttribute("hidecanvaserrors", "true");
        el.setAttribute("collapseformobile", "true");
        el.setAttribute("disableinteractivity", "false");
        el.setAttribute("theme", "dark");
        el.setAttribute("frame", "true");
        el.setAttribute("workflow", encodeURIComponent(JSON.stringify(json)));
        box.appendChild(el);
        box.classList.add("live");
      })
      .catch(function () { /* keep the node list */ });
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { io.unobserve(en.target); load(en.target); } });
  }, { rootMargin: "600px 0px" });
  cards.forEach(function (c) { io.observe(c); });
})();
