(() => {
  const stations = window.RADIO_STATIONS || [];
  const grid = document.getElementById("stationGrid");
  const audio = document.getElementById("audio");
  const playBtn = document.getElementById("playBtn");
  const search = document.getElementById("searchInput");
  const playerName = document.getElementById("playerName");
  const playerStatus = document.getElementById("playerStatus");
  const playerAvatar = document.getElementById("playerAvatar");
  const volume = document.getElementById("volume");
  let selected = null, activeFilter = "All";
  let favourites = [];
  try { favourites = JSON.parse(localStorage.getItem("jugnu-favourites") || "[]"); } catch {}
  document.getElementById("year").textContent = new Date().getFullYear();

  function render() {
    const q = search.value.trim().toLowerCase();
    const visible = stations.filter(s => (activeFilter === "All" || s.category === activeFilter) &&
      [s.name,s.city,s.category].join(" ").toLowerCase().includes(q));
    grid.innerHTML = "";
    if (!visible.length) {
      grid.innerHTML = '<div class="empty">No stations found. Try another search.</div>';
      return;
    }
    visible.forEach(s => {
      const card = document.createElement("article");
      card.className = "station-card";
      const logo = document.createElement("div"); logo.className = "station-logo"; logo.textContent = s.initials;
      const info = document.createElement("div"); info.className = "station-info";
      const h = document.createElement("h3"); h.textContent = s.name;
      const p = document.createElement("p"); p.textContent = `${s.city} · ${s.category}`;
      info.append(h,p);
      const actions = document.createElement("div"); actions.className = "card-actions";
      const fav = document.createElement("button"); fav.className = "icon-btn" + (favourites.includes(s.id) ? " fav" : "");
      fav.textContent = favourites.includes(s.id) ? "♥" : "♡"; fav.title = "Toggle favourite"; fav.setAttribute("aria-label","Toggle favourite");
      fav.addEventListener("click", () => {
        favourites = favourites.includes(s.id) ? favourites.filter(x => x !== s.id) : [...favourites,s.id];
        localStorage.setItem("jugnu-favourites",JSON.stringify(favourites)); render();
      });
      const play = document.createElement("button"); play.className = "icon-btn"; play.textContent = "▶"; play.title = "Select station";
      play.addEventListener("click", () => choose(s));
      actions.append(fav,play); card.append(logo,info,actions); grid.append(card);
    });
  }
  function choose(s) {
    selected = s; playerName.textContent = s.name; playerAvatar.textContent = s.initials;
    if (!s.stream || !s.stream.trim()) {
      audio.pause(); audio.removeAttribute("src"); audio.load();
      playerStatus.textContent = "Stream URL not configured";
      playBtn.textContent = "▶"; playBtn.setAttribute("aria-label","Play");
      return;
    }
    if (audio.src !== new URL(s.stream, location.href).href) audio.src = s.stream;
    playerStatus.textContent = "Ready to play"; play();
  }
  async function play() {
    if (!selected) { playerStatus.textContent = "Choose a station first"; return; }
    if (!selected.stream || !selected.stream.trim()) { playerStatus.textContent = "Add an authorized stream URL in stations.js"; return; }
    try { await audio.play(); playBtn.textContent = "Ⅱ"; playBtn.setAttribute("aria-label","Pause"); playerStatus.textContent = "LIVE STREAM"; }
    catch (e) { playerStatus.textContent = "Could not play stream — check URL or connection"; playBtn.textContent = "▶"; }
  }
  playBtn.addEventListener("click", () => {
    if (audio.paused) play();
    else { audio.pause(); playBtn.textContent = "▶"; playBtn.setAttribute("aria-label","Play"); playerStatus.textContent = "Paused"; }
  });
  audio.addEventListener("playing", () => { playBtn.textContent = "Ⅱ"; playerStatus.textContent = "LIVE STREAM"; });
  audio.addEventListener("waiting", () => { playerStatus.textContent = "Buffering…"; });
  audio.addEventListener("error", () => { playerStatus.textContent = "Stream unavailable or unsupported"; playBtn.textContent = "▶"; });
  volume.addEventListener("input", () => { audio.volume = Number(volume.value); });
  audio.volume = Number(volume.value);
  search.addEventListener("input",render);
  document.querySelectorAll(".filter").forEach(btn => btn.addEventListener("click",() => {
    document.querySelectorAll(".filter").forEach(b => b.classList.remove("active"));
    btn.classList.add("active"); activeFilter = btn.dataset.filter; render();
  }));
  let installPrompt;
  const installBtn = document.getElementById("installBtn");
  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault(); installPrompt = e; installBtn.hidden = false;
  });
  installBtn.addEventListener("click", async () => {
    if (!installPrompt) return;
    installPrompt.prompt(); await installPrompt.userChoice; installPrompt = null; installBtn.hidden = true;
  });
  render();
})();