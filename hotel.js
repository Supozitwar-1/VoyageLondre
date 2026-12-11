(function(){
  const H = window.HOTEL, THEMES = window.THEMES;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const q = encodeURIComponent(H.nom + ", " + H.adresse + ", UK");

  function dist(a, b){ const R = 6371000, t = x => x * Math.PI / 180, dLa = t(b[0]-a[0]), dLo = t(b[1]-a[1]);
    const h = Math.sin(dLa/2)**2 + Math.cos(t(a[0]))*Math.cos(t(b[0]))*Math.sin(dLo/2)**2; return 2*R*Math.asin(Math.sqrt(h)); }
  const near = window.RAW.map((x, i) => ({ i: i + 1, nom: x[0], th: x[4], d: dist([H.lat, H.lng], [x[8], x[9]]) }))
    .sort((a, b) => a.d - b.d).slice(0, 8);
  const walk = d => { const min = Math.max(1, Math.round(d * 1.3 / 80)); return min <= 45 ? "environ " + min + " min à pied" : (d / 1000).toFixed(1) + " km"; };
  const sec = (t, h) => `<h2>${t}</h2>${h}`;

  let h = "";
  h += `<div class="pills"><span class="pill"><b>Adresse</b> ${esc(H.adresse)}</span><span class="pill"><b>Arrivée</b> dès 14h</span><span class="pill"><b>Départ</b> avant 11h</span></div>`;
  h += `<div class="actions"><a class="btn main" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${q}">Itinéraire ↗</a><a class="btn" href="index.html?lieu=hotel">Voir sur la carte</a><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${q}">Photos de l'hôtel ↗</a></div>`;
  h += `<p class="lead">Notre point de départ : un hôtel installé dans l'un des élégants bâtiments georgiens d'un croissant de Bloomsbury, un quartier calme et verdoyant, à deux pas d'Euston, de King's Cross et du British Museum.</p>`;

  h += sec("🔎 En bref", `<div class="cards">
    <div class="card"><b>Adresse</b><span>57 Cartwright Gardens, London WC1H 9EL</span></div>
    <div class="card"><b>Arrivée</b><span>à partir de 14h (jusqu'à minuit environ)</span></div>
    <div class="card"><b>Départ</b><span>avant 11h</span></div>
    <div class="card"><b>Téléphone</b><span><a href="tel:+442073871939">+44 20 7387 1939</a></span></div>
    <div class="card"><b>Parking</b><span>non</span></div>
    <div class="card"><b>Animaux</b><span>non admis</span></div>
    <div class="card"><b>Avis</b><span>environ 7,5/10 sur les sites de réservation</span></div>
  </div>`);
  h += `<div id="gal"></div>`;

  h += sec("🏛️ Le croissant de Cartwright Gardens", `<ul class="timeline">
    <li><b>1809-1811</b> — Le croissant est construit sous le nom de Burton Crescent, d'après son promoteur, James Burton, pour le domaine de la Skinners' Company.</li>
    <li><b>1831</b> — Une statue en bronze du réformateur John Cartwright est installée dans le jardin central.</li>
    <li><b>Fin du XIXe siècle</b> — Les maisons, d'abord résidentielles, deviennent des pensions et des hôtels.</li>
    <li><b>1908</b> — Burton Crescent est rebaptisé Cartwright Gardens en l'honneur de John Cartwright, qui vivait dans le quartier.</li>
    <li><b>Aujourd'hui</b> — Une partie des maisons (les n°46 à 63) est classée monument historique de niveau II ; le croissant est surtout composé d'hôtels dans des bâtiments georgiens d'origine.</li>
  </ul>`);

  h += sec("💡 Le saviez-vous ?", `<div class="facts">
    <div class="fact">Le jardin central, entouré de grilles et de platanes, possède même des courts de tennis, réservés aux habitants et aux hôtels du croissant. Renseignez-vous à la réception pour savoir si vous pouvez les utiliser.</div>
    <div class="fact">La statue de John Cartwright repose sur un socle de granit qui énumère ses combats de réformateur politique.</div>
    <div class="fact">Le quartier de Bloomsbury est celui des universités, des librairies et du British Museum : calme le soir et très bien situé pour tout faire à pied.</div>
  </div>`);

  h += sec("🚇 Comment y aller", `<div class="route">
    <div><b>Métro le plus proche</b> Russell Square (Piccadilly), environ 6 min à pied ; Euston (Northern, Victoria) et Euston Square (Circle, Hammersmith & City, Metropolitan), environ 8 min ; King's Cross St Pancras, environ 12 min.</div>
    <div><b>Depuis Stansted</b> Stansted Express jusqu'à Liverpool Street (environ 50 min), puis métro Circle, Hammersmith & City ou Metropolitan jusqu'à Euston Square ou King's Cross, puis marche.</div>
    <div><b>Depuis Heathrow</b> Ligne Piccadilly directe jusqu'à Russell Square (environ 1 h), puis 6 min à pied.</div>
    <div><b>Depuis Gatwick ou Luton</b> Train Thameslink jusqu'à St Pancras International, puis environ 12 min à pied.</div>
    <div><b>En Eurostar</b> Arrivée à St Pancras International : environ 12 min à pied jusqu'à l'hôtel.</div>
  </div>`);

  h += sec("📍 Les lieux de la carte les plus proches", `<div class="near">${near.map(x => `<a href="lieu.html?n=${x.i}" style="--c:${THEMES[x.th].color}"><b>${x.i}</b>${esc(x.nom)}<small>${walk(x.d)}</small></a>`).join("")}</div>`);

  h += sec("🧳 Conseils pratiques", `<div class="tip">Avant 14h, demandez à la réception si vous pouvez laisser les bagages en consigne.</div>
    <div class="tip">Vérifiez sur votre confirmation de réservation le petit-déjeuner, la taxe de séjour éventuelle et l'heure d'arrivée tardive.</div>
    <div class="tip">Le quartier est calme le soir ; Euston et King's Cross, tout proches, ont de nombreux restaurants et cafés.</div>`);
  $("#main").innerHTML = h;

  // Photos du quartier (Wikipédia / Commons)
  const API = "https://en.wikipedia.org/w/api.php?format=json&origin=*&redirects=1";
  (async function(){
    try {
      const j = await (await fetch(API + "&action=query&prop=pageimages&piprop=thumbnail&pithumbsize=1280&titles=" + encodeURIComponent(H.wiki))).json();
      const p = Object.values(j.query.pages)[0];
      if (p.thumbnail) { $("#hero").style.background = "#223 center/cover no-repeat url('" + p.thumbnail.source + "')"; $("#credit").hidden = false; }
      const m = await (await fetch("https://en.wikipedia.org/api/rest_v1/page/media-list/" + encodeURIComponent(H.wiki.replace(/ /g, "_")))).json();
      const pics = (m.items || []).filter(it => it.type === "image" && /\.jpe?g$/i.test(it.title || "") && it.srcset && it.srcset[0])
        .map(it => ({ src: ("https:" + it.srcset[0].src).replace(/\/\d+px-/, "/960px-"), title: it.title.replace(/^File:/, "").replace(/\.\w+$/, "").replace(/_/g, " ") }))
        .filter(x => !p.thumbnail || x.src.split("/").slice(-2, -1)[0] !== p.thumbnail.source.split("/").slice(-2, -1)[0]).slice(0, 2);
      if (pics.length) $("#gal").innerHTML = `<div class="gallery">${pics.map(x => `<figure><img loading="lazy" alt="Cartwright Gardens" src="${x.src}" onerror="this.closest('figure').remove()"><figcaption>${esc(x.title)}</figcaption></figure>`).join("")}</div>`;
    } catch (e) {}
  })();
})();
