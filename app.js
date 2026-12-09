(function(){
  const THEMES = window.THEMES, PRIX = window.PRIX;
  const LIEUX = window.RAW.map((r, i) => ({
    id: i, num: i + 1, nom: r[0], adresse: r[1], quartier: r[2], type: r[3], theme: r[4],
    anecdote: r[5], acces: r[6], defi: r[7], lat: r[8], lng: r[9], prix: r[10], tip: r[11]
  }));
  const KEY = "londres-lieux-faits-v2";
  let done = new Set(JSON.parse(localStorage.getItem(KEY) || "[]"));
  let activeThemes = new Set(), activeTypes = new Set(), current = null;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

  // Carte : OpenStreetMap en ligne (http/https), Esri si la page est ouverte comme simple fichier
  const map = L.map("map").setView([51.5074, -0.1278], 12);
  if (location.protocol.startsWith("http")) {
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap contributors" }).addTo(map);
  } else {
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, attribution: "Tiles © Esri" }).addTo(map);
  }

  const markers = new Map();
  const iconFor = l => L.divIcon({ className: "", iconSize: [26, 26], iconAnchor: [13, 26],
    html: `<div class="pin ${done.has(l.id) ? "done" : ""}" style="background:${THEMES[l.theme].color}"><span>${THEMES[l.theme].emoji}</span></div>` });
  LIEUX.forEach(l => {
    const m = L.marker([l.lat, l.lng], { icon: iconFor(l), title: l.nom });
    m.on("click", () => select(l.id, false));
    markers.set(l.id, m);
  });

  function visible(l){
    const q = $("#search").value.trim().toLowerCase();
    if (activeThemes.size && !activeThemes.has(l.theme)) return false;
    if (activeTypes.size && !activeTypes.has(l.type)) return false;
    const p = $("#prix").value;
    if (p === "free" && l.prix !== "G") return false;
    if (p === "mixed" && l.prix !== "X") return false;
    if (p === "paid" && l.prix !== "P") return false;
    const qt = $("#quartier").value;
    if (qt && l.quartier !== qt) return false;
    const st = $("#statut").value;
    if (st === "todo" && done.has(l.id)) return false;
    if (st === "done" && !done.has(l.id)) return false;
    if (q && !(l.nom + " " + l.quartier + " " + l.anecdote + " " + l.type + " " + l.defi).toLowerCase().includes(q)) return false;
    return true;
  }

  function render(){
    const ul = $("#list"); ul.innerHTML = "";
    let n = 0;
    LIEUX.forEach(l => {
      const m = markers.get(l.id);
      if (visible(l)) {
        n++;
        if (!map.hasLayer(m)) m.addTo(map);
        const li = document.createElement("li");
        li.className = (done.has(l.id) ? "done " : "") + (current === l.id ? "sel" : "");
        li.innerHTML = `<span class="dot" style="background:${THEMES[l.theme].color}"></span><div><div class="n">${l.num}. ${esc(l.nom)}</div><div class="q">${esc(l.quartier)} · ${esc(l.type)}</div></div>`;
        li.onclick = () => select(l.id, true);
        ul.appendChild(li);
      } else if (map.hasLayer(m)) map.removeLayer(m);
    });
    if (!n) ul.innerHTML = '<li class="empty">Aucun lieu avec ces filtres.</li>';
    $("#stat-count").textContent = `${n} lieu${n > 1 ? "x" : ""} affiché${n > 1 ? "s" : ""}`;
    $("#stat-done").textContent = `✔ ${done.size} / ${LIEUX.length} faits`;
  }

  function select(id, fly){
    current = id; const l = LIEUX[id], t = THEMES[l.theme];
    $("#d-cat").textContent = t.emoji + " " + t.label; $("#d-cat").style.color = t.color;
    $("#d-nom").textContent = l.nom;
    $("#d-meta").textContent = `${l.quartier} · ${l.type}`;
    $("#d-anec").textContent = l.anecdote;
    $("#d-acces").textContent = l.acces + " (" + PRIX[l.prix].toLowerCase() + ")";
    $("#d-tip").textContent = l.tip ? "👉 " + l.tip : "";
    $("#d-defi").textContent = l.defi;
    $("#d-gmaps").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(l.nom + ", " + l.adresse + ", London, UK");
    updateDoneBtn();
    $("#detail").hidden = false;
    if (fly) map.flyTo([l.lat, l.lng], 15, { duration: .6 });
    render();
  }
  function updateDoneBtn(){
    const b = $("#d-done"), is = done.has(current);
    b.textContent = is ? "✔ Fait !" : "Marquer comme fait"; b.className = is ? "done" : "";
  }
  $("#d-done").onclick = () => {
    done.has(current) ? done.delete(current) : done.add(current);
    localStorage.setItem(KEY, JSON.stringify([...done]));
    markers.get(current).setIcon(iconFor(LIEUX[current]));
    updateDoneBtn(); render();
  };
  $("#close").onclick = () => { $("#detail").hidden = true; current = null; render(); };

  // Filtres : thèmes (5)
  Object.entries(THEMES).forEach(([k, t]) => {
    const b = document.createElement("button");
    b.className = "chip"; b.style.setProperty("--c", t.color); b.textContent = t.emoji + " " + t.label;
    b.onclick = () => { activeThemes.has(k) ? activeThemes.delete(k) : activeThemes.add(k); b.classList.toggle("on"); render(); };
    $("#themes").appendChild(b);
  });
  // Filtres : types de lieux (sous-catégories)
  [...new Set(LIEUX.map(l => l.type))].forEach(ty => {
    const b = document.createElement("button");
    b.className = "chip"; b.textContent = ty;
    b.onclick = () => { activeTypes.has(ty) ? activeTypes.delete(ty) : activeTypes.add(ty); b.classList.toggle("on"); render(); };
    $("#types").appendChild(b);
  });
  // Quartiers
  [...new Set(LIEUX.map(l => l.quartier))].sort((a, b) => a.localeCompare(b, "fr")).forEach(q => {
    const o = document.createElement("option"); o.value = q; o.textContent = q; $("#quartier").appendChild(o);
  });
  ["#search", "#prix", "#quartier", "#statut"].forEach(s => { $(s).oninput = render; $(s).onchange = render; });
  $("#reset").onclick = () => {
    activeThemes.clear(); activeTypes.clear();
    document.querySelectorAll(".chip.on").forEach(c => c.classList.remove("on"));
    $("#search").value = ""; $("#prix").value = ""; $("#quartier").value = ""; $("#statut").value = "";
    render();
  };

  render();
  map.fitBounds(L.latLngBounds(LIEUX.filter(l => l.lat < 51.57 && l.lng > -0.25 && l.lng < 0.02).map(l => [l.lat, l.lng])).pad(0.05));
})();
