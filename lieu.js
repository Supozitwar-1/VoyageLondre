(function(){
  const THEMES = window.THEMES, PRIX = window.PRIX;
  const n = parseInt(new URLSearchParams(location.search).get("n"), 10);
  const r = window.RAW[n - 1];
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

  if (!r) { $("#titre").textContent = "Lieu introuvable"; $("#main").innerHTML = '<p><a href="index.html">← Retour à la carte</a></p>'; return; }

  const L = { num: n, nom: r[0], adresse: r[1], quartier: r[2], type: r[3], theme: r[4], anecdote: r[5], acces: r[6], lat: r[8], lng: r[9], prix: r[10], tip: r[11] };
  const F = (window.FICHES && window.FICHES[n]) || {};
  const T = THEMES[L.theme];
  document.documentElement.style.setProperty("--theme", T.color);
  document.title = n + " · " + L.nom + " — Londres";
  $("#num").textContent = n;
  $("#titre").textContent = L.nom;
  $("#sous").textContent = L.quartier + " · " + L.type;
  $("#back").href = "index.html?lieu=" + n;
  $("#hero").style.background = "linear-gradient(135deg," + T.color + ",#1f2a44)";

  const gmaps = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(L.nom + ", " + L.adresse + ", London, UK");
  const gdir = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(L.nom + ", " + L.adresse + ", London, UK");

  // plus proches voisins (distance à vol d'oiseau)
  function dist(a, b){ const R = 6371000, t = x => x * Math.PI / 180, dLa = t(b[0]-a[0]), dLo = t(b[1]-a[1]);
    const h = Math.sin(dLa/2)**2 + Math.cos(t(a[0]))*Math.cos(t(b[0]))*Math.sin(dLo/2)**2; return 2*R*Math.asin(Math.sqrt(h)); }
  const near = window.RAW.map((x, i) => ({ i: i + 1, nom: x[0], th: x[4], d: dist([L.lat, L.lng], [x[8], x[9]]) }))
    .filter(x => x.i !== n).sort((a, b) => a.d - b.d).slice(0, 5);
  const walk = d => { const min = Math.max(1, Math.round(d * 1.3 / 80)); return min <= 40 ? "environ " + min + " min à pied" : (d / 1000).toFixed(1) + " km"; };

  const sec = (titre, html) => html ? `<h2>${titre}</h2>${html}` : "";
  let h = "";
  h += `<div class="pills"><span class="pill"><b>Thème</b> ${esc(T.label)}</span><span class="pill"><b>Prix</b> ${esc(PRIX[L.prix])}</span><span class="pill"><b>Quartier</b> ${esc(L.quartier)}</span></div>`;
  h += `<div class="actions"><a class="btn main" target="_blank" rel="noopener" href="${gdir}">Itinéraire ↗</a><a class="btn" href="index.html?lieu=${n}">Voir sur la carte</a></div>`;
  h += `<p class="lead">${esc(F.lead || L.anecdote)}</p>`;
  if (F.cles) h += sec("🔎 En bref", `<div class="cards">${F.cles.map(c => `<div class="card"><b>${esc(c[0])}</b><span>${esc(c[1])}</span></div>`).join("")}</div>`);
  h += `<div id="gal"></div>`;
  if (F.hist) h += sec("📖 L'histoire", `<ul class="timeline">${F.hist.map(c => `<li><b>${esc(c[0])}</b> — ${esc(c[1])}</li>`).join("")}</ul>`);
  const faits = (F.faits && F.faits.length) ? F.faits : [L.anecdote];
  h += sec("💡 Le saviez-vous ?", `<div class="facts">${faits.map(f => `<div class="fact">${esc(f)}</div>`).join("")}</div>`);
  let vis = `<div class="cards"><div class="card"><b>Accès</b><span>${esc(L.acces)}</span></div></div>`;
  if (F.visit) vis += `<p>${esc(F.visit)}</p>`;
  if (F.alerte) vis += `<div class="warn"><b>À savoir :</b> ${esc(F.alerte)}</div>`;
  h += sec("🎟️ Visiter", vis);
  let go = "";
  if (F.metro) go += `<div><b>Métro</b> ${esc(F.metro)}</div>`;
  go += `<div><b>À pied</b> ${esc(F.acces || L.tip || "")}</div>`;
  go += `<div><b>Bus, bateau</b> Voir l'itinéraire détaillé dans Google Maps (bouton ci-dessus).</div>`;
  h += sec("🚇 Comment y aller", `<div class="route">${go}</div>`);
  if (F.photo && F.photo.length) h += sec("📸 Où prendre la photo", F.photo.map(p => `<div class="tip">${esc(p)}</div>`).join(""));
  h += sec("📍 À deux pas", `<div class="near">${near.map(x => `<a href="lieu.html?n=${x.i}" style="--c:${THEMES[x.th].color}"><b>${x.i}</b>${esc(x.nom)}<small>${walk(x.d)}</small></a>`).join("")}</div>`);
  $("#main").innerHTML = h;

  // Images : Wikipédia (illustration principale + 2 photos supplémentaires)
  const API = "https://en.wikipedia.org/w/api.php?format=json&origin=*&redirects=1";
  async function leadImage(title){
    const j = await (await fetch(API + "&action=query&prop=pageimages&piprop=thumbnail&pithumbsize=1280&titles=" + encodeURIComponent(title))).json();
    const p = j.query && Object.values(j.query.pages)[0];
    return p && p.thumbnail ? { src: p.thumbnail.source, title: p.title } : null;
  }
  async function searchTitle(q){
    const j = await (await fetch(API + "&action=query&list=search&srlimit=1&srsearch=" + encodeURIComponent(q))).json();
    return j.query && j.query.search[0] ? j.query.search[0].title : null;
  }
  async function extras(title, skip){
    try {
      const j = await (await fetch("https://en.wikipedia.org/api/rest_v1/page/media-list/" + encodeURIComponent(title.replace(/ /g, "_")))).json();
      const out = [];
      for (const it of (j.items || [])) {
        if (it.type !== "image" || !/\.jpe?g$/i.test(it.title || "")) continue;
        const s = it.srcset && it.srcset[0] && it.srcset[0].src; if (!s) continue;
        const u = ("https:" + s).replace(/\/\d+px-/, "/960px-");
        if (skip && u.split("/").slice(-2, -1)[0] === skip) continue;
        out.push({ src: u, title: (it.title || "").replace(/^File:/, "").replace(/\.\w+$/, "").replace(/_/g, " ") });
        if (out.length >= 3) break;
      }
      return out;
    } catch (e) { return []; }
  }
  (async function(){
    try {
      let title = F.w, lead = title ? await leadImage(title) : null;
      if (!lead) { title = await searchTitle(L.nom.replace(/,.*$/, "") + " London"); lead = title ? await leadImage(title) : null; }
      if (lead) {
        $("#hero").style.background = "#223 center/cover no-repeat url('" + lead.src + "')";
        $("#credit").hidden = false;
      }
      if (title) {
        const ex = await extras(title);
        const pics = ex.filter(e => !lead || e.src.split("/").slice(-2, -1)[0] !== lead.src.split("/").slice(-2, -1)[0]).slice(0, 2);
        if (pics.length) $("#gal").innerHTML = `<div class="gallery">${pics.map(p => `<figure><img loading="lazy" alt="${esc(L.nom)}" src="${p.src}" onerror="this.closest('figure').remove()"><figcaption>${esc(p.title)}</figcaption></figure>`).join("")}</div>`;
      }
    } catch (e) { /* pas d'image : le bandeau coloré reste */ }
  })();
})();
