(function(){
  const THEMES = window.THEMES, PRIX = window.PRIX;
  const LIEUX = window.RAW.map((r, i) => ({
    id: i, num: i + 1, nom: r[0], adresse: r[1], quartier: r[2], type: r[3], theme: r[4],
    anecdote: r[5], acces: r[6], lat: r[8], lng: r[9], prix: r[10], tip: r[11]
  }));

  // Titre Wikipédia (image) et fiche détaillée : voir fiches1-4.js
  const FI = window.FICHES || {};
  const WIKI = new Proxy({}, { get: (o, k) => FI[k] && FI[k].w });

  const KEY = "londres-lieux-faits-v2";
  let done = new Set(JSON.parse(localStorage.getItem(KEY) || "[]"));
  let activeThemes = new Set(), activeTypes = new Set(), current = null;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

  const map = L.map("map", { zoomControl: true }).setView([51.5074, -0.1278], 12);
  if (location.protocol.startsWith("http")) {
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap contributors" }).addTo(map);
  } else {
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, attribution: "Tiles © Esri" }).addTo(map);
  }

  // Repères = gros numéros colorés selon le thème
  const markers = new Map();
  const iconFor = l => L.divIcon({ className: "", iconSize: [34, 34], iconAnchor: [17, 17],
    html: `<div class="num ${done.has(l.id) ? "done" : ""} ${current === l.id ? "cur" : ""}" style="background:${THEMES[l.theme].color}">${l.num}</div>` });
  LIEUX.forEach(l => {
    const m = L.marker([l.lat, l.lng], { icon: iconFor(l), title: l.num + ". " + l.nom });
    m.on("click", () => select(l.id, false));
    markers.set(l.id, m);
  });

  // Petite image : Wikipédia (mise en cache dans le navigateur)
  async function thumb(l, forced){
    const k = "thumb4:" + l.num;
    const c = localStorage.getItem(k);
    if (c !== null) return c;
    try {
      const base = "https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=400&format=json&origin=*&redirects=1";
      const get = async url => { const j = await (await fetch(url)).json(); const p = j.query && Object.values(j.query.pages)[0]; return p && p.thumbnail ? p.thumbnail.source : ""; };
      const title = forced || WIKI[l.num]; let u = title ? await get(base + "&titles=" + encodeURIComponent(title)) : "";
      if (!u) u = await get(base + "&generator=search&gsrlimit=1&gsrsearch=" + encodeURIComponent(l.nom.replace(/,.*$/, "") + " London"));
      localStorage.setItem(k, u);
      return u;
    } catch (e) { return ""; }
  }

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
    if (q && !(l.num + " " + l.nom + " " + l.quartier + " " + l.anecdote + " " + l.type).toLowerCase().includes(q)) return false;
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
        li.innerHTML = `<span class="badge" style="background:${THEMES[l.theme].color}">${l.num}</span><div><div class="n">${esc(l.nom)}</div><div class="q">${esc(l.quartier)} · ${esc(l.type)}</div></div>`;
        li.onclick = () => select(l.id, true);
        ul.appendChild(li);
      } else if (map.hasLayer(m)) map.removeLayer(m);
    });
    if (!n) ul.innerHTML = '<li class="empty">Aucun lieu avec ces filtres.</li>';
    $("#stat-count").textContent = `${n} lieu${n > 1 ? "x" : ""} affiché${n > 1 ? "s" : ""}`;
    $("#stat-done").textContent = `✔ ${done.size} / ${LIEUX.length} faits`;
  }

  function refreshIcon(id){ if (markers.has(id)) markers.get(id).setIcon(iconFor(LIEUX[id])); }

  function select(id, fly){
    const prev = current; current = id;
    if (prev !== null && prev !== id) refreshIcon(prev);
    refreshIcon(id);
    const l = LIEUX[id], t = THEMES[l.theme];
    $("#d-cat").textContent = t.label; $("#d-cat").style.color = t.color;
    $("#d-nom").textContent = l.num + ". " + l.nom;
    $("#d-meta").textContent = `${l.quartier} · ${l.type}`;
    $("#d-acces").textContent = "🎟️ " + l.acces;
    $("#d-gmaps").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(l.nom + ", " + l.adresse + ", London, UK");
    const more = $("#d-more"); $("#d-done").hidden = false;
    more.href = "lieu.html?n=" + l.num; more.hidden = false;
    const box = $("#d-img");
    box.style.background = t.color; box.innerHTML = `<span>${l.num}</span>`;
    thumb(l).then(u => { if (u && current === id) box.innerHTML = `<img src="${u}" alt="${esc(l.nom)}" onerror="this.remove()"><span>${l.num}</span>`; });
    updateDoneBtn();
    $("#detail").hidden = false;
    if (fly) map.flyTo([l.lat, l.lng], 15, { duration: .6 });
    render();
  }
  // Hôtel : repère permanent
  const H = window.HOTEL;
  const hotelMarker = L.marker([H.lat, H.lng], { zIndexOffset: 2000, title: "Notre hôtel : " + H.nom,
    icon: L.divIcon({ className: "", iconSize: [40, 52], iconAnchor: [20, 50], html: `<div class="hpin"><i><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/></svg></i></div><span class="hlabel">Hôtel</span>` }) }).addTo(map);
  hotelMarker.on("click", () => selectHotel(false));
  function selectHotel(fly){
    const prev = current; current = "H"; refreshIcon(prev);
    $("#d-cat").textContent = "Notre hôtel"; $("#d-cat").style.color = "#1f2a44";
    $("#d-nom").textContent = H.nom;
    $("#d-meta").textContent = H.adresse;
    $("#d-acces").textContent = "🛎️ Arrivée dès 14h · départ avant 11h";
    $("#d-gmaps").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(H.nom + ", " + H.adresse + ", UK");
    $("#d-more").href = "hotel.html"; $("#d-more").hidden = false; $("#d-done").hidden = true;
    const box = $("#d-img"); box.style.background = "#1f2a44"; box.innerHTML = "<span>Hôtel</span>";
    thumb({ num: "hotel", nom: H.nom }, H.wiki).then(u => { if (u && current === "H") box.innerHTML = `<img src="${u}" alt="${esc(H.nom)}" onerror="this.remove()"><span>Hôtel</span>`; });
    $("#detail").hidden = false;
    if (fly) map.flyTo([H.lat, H.lng], 16, { duration: .6 });
    render();
  }
  function updateDoneBtn(){
    const b = $("#d-done"), is = done.has(current);
    b.textContent = is ? "✔ Fait" : "Marquer fait"; b.className = is ? "done" : "";
  }
  $("#d-done").onclick = () => {
    done.has(current) ? done.delete(current) : done.add(current);
    localStorage.setItem(KEY, JSON.stringify([...done]));
    refreshIcon(current); updateDoneBtn(); render();
  };
  $("#close").onclick = () => { const p = current; $("#detail").hidden = true; current = null; refreshIcon(p); render(); };

  Object.entries(THEMES).forEach(([k, t]) => {
    const b = document.createElement("button");
    b.className = "chip"; b.style.setProperty("--c", t.color); b.textContent = t.label;
    b.onclick = () => { activeThemes.has(k) ? activeThemes.delete(k) : activeThemes.add(k); b.classList.toggle("on"); render(); };
    $("#themes").appendChild(b);
  });
  [...new Set(LIEUX.map(l => l.type))].forEach(ty => {
    const b = document.createElement("button");
    b.className = "chip"; b.textContent = ty;
    b.onclick = () => { activeTypes.has(ty) ? activeTypes.delete(ty) : activeTypes.add(ty); b.classList.toggle("on"); render(); };
    $("#types").appendChild(b);
  });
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
  // Retour depuis une fiche : ?lieu=1 ouvre directement le lieu
  const qp = new URLSearchParams(location.search).get("lieu");
  const wanted = parseInt(qp, 10);
  if (qp === "hotel") selectHotel(true);
  else if (wanted >= 1 && wanted <= LIEUX.length) select(wanted - 1, true);
})();
