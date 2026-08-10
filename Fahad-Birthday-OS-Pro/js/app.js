document.addEventListener("DOMContentLoaded", () => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  /* ---------------- BOOT ---------------- */
  const bootLines = [
    "BIRTHDAY_OS v10.08 // PRIVATE BUILD",
    "",
    "Initializing private archive ........ OK",
    "Loading subject profile ............ OK",
    "Loading memories ................... OK",
    "Loading visual database ............ OK",
    "Checking friendship parameters ..... OK",
    "Scanning emotional damage .......... OK",
    "",
    "Birthday detected.",
    "SUBJECT: FAHAD",
    "DATE: 10 AUGUST",
    "",
    "SYSTEM NOTE:",
    "An unreasonable amount of history found.",
    "Archive access recommended."
  ];

  let bi = 0;
  function boot() {
    if (bi >= bootLines.length) {
      $("#enter").classList.remove("hidden");
      return;
    }
    const line = document.createElement("div");
    line.textContent = bootLines[bi++];
    $("#bootLines").appendChild(line);
    $("#bootBar").style.width = (bi / bootLines.length * 100) + "%";
    setTimeout(boot, 85);
  }
  boot();

  /* ---------------- NAVIGATION ---------------- */
  const pageNames = {
    overview:"OVERVIEW",
    profile:"CLASSIFIED FILE",
    memories:"MEMORY ARCHIVE",
    gallery:"PHOTO ARCHIVE",
    challenge:"NEURAL CHALLENGE",
    reaction:"REACTION TEST",
    universe:"THE UNIVERSE",
    final:"FINAL ARCHIVE"
  };

  function openPage(id) {
    $$(".page").forEach(p => p.classList.remove("active"));
    $$(".nav-item").forEach(b => b.classList.remove("active"));
    $("#" + id).classList.add("active");
    document.querySelector(`[data-page="${id}"]`)?.classList.add("active");
    $("#pageTitle").textContent = pageNames[id] || id.toUpperCase();
    window.scrollTo({top:0, behavior:"smooth"});

    if (id === "memories" || id === "gallery") loadTrack(1, true);
    if (id === "profile") loadTrack(2, true);
    if (id === "final") loadTrack(3, true);
  }

  $$(".nav-item").forEach(btn => btn.onclick = () => openPage(btn.dataset.page));
  $$("[data-open]").forEach(btn => btn.onclick = () => openPage(btn.dataset.open));

  $("#enter").onclick = () => {
    $("#boot").classList.add("hidden");
    $("#app").classList.remove("hidden");
    loadTrack(0, true);
  };

  /* ---------------- CLOCK ---------------- */
  function clock() {
    $("#clock").textContent = new Date().toLocaleTimeString([], {hour12:false});
  }
  setInterval(clock,1000);
  clock();

  /* ---------------- MUSIC ---------------- */
  const audio = $("#audio");
  const playPause = $("#playPause");
  let currentTrack = 0;

  function loadTrack(index, autoplay=false) {
    if (!DATA.music[index]) return;
    currentTrack = index;

    const wasPlaying = !audio.paused;
    audio.pause();
    audio.currentTime = 0;
    audio.src = DATA.music[index][1];
    $("#trackName").textContent = DATA.music[index][0];

    if (autoplay || wasPlaying) {
      audio.play().then(() => {
        playPause.textContent = "❚❚";
      }).catch(() => {
        // Browsers may block playback until the user has interacted once.
        playPause.textContent = "▶";
      });
    } else {
      playPause.textContent = "▶";
    }
  }
  loadTrack(0);

  playPause.onclick = () => {
    if (audio.paused) {
      audio.play().then(() => playPause.textContent="❚❚").catch(()=>{});
    } else {
      audio.pause();
      playPause.textContent="▶";
    }
  };
  $("#mute").onclick = () => playPause.click();
  audio.onended = () => { audio.currentTime=0; audio.play().catch(()=>{}); };

  /* ---------------- MEMORY FILES ---------------- */
  DATA.memories.forEach((m, i) => {
    const card = document.createElement("article");
    card.className = "memory-file";
    card.innerHTML = `
      <div class="file-number">0${i+1}</div>
      <div class="file-main">
        <div class="file-kicker">${safe(m[0])}</div>
        <h3>${safe(m[0].split("//")[1] || "ARCHIVE FILE")}</h3>
        <p>${safe(m[1])}</p>
      </div>
      <button class="file-open">OPEN FILE <span>→</span></button>
    `;
    card.querySelector(".file-open").onclick = () =>
      openModal("MEMORY ARCHIVE // DECRYPTED", m[0], `<p>${safe(m[1])}</p>`);
    $("#memoryList").appendChild(card);
  });

  /* ---------------- GALLERY ---------------- */
  DATA.photos.forEach((p, i) => {
    const fig = document.createElement("figure");
    fig.className = "gallery-item";
    fig.innerHTML = `
      <div class="photo-wrap">
        <img src="${attr(p[0])}" alt="${attr(p[1])}">
        <span>0${i+1}</span>
      </div>
      <figcaption>${safe(p[1])}<small>VISUAL RECORD</small></figcaption>
    `;
    fig.onclick = () => openModal("VISUAL DATABASE", p[1],
      `<img class="modal-photo" src="${attr(p[0])}" alt="${attr(p[1])}">`);
    $("#galleryGrid").appendChild(fig);
  });

  /* ---------------- MODAL ---------------- */
  function openModal(kicker,title,body) {
    $("#modalKicker").textContent = kicker;
    $("#modalTitle").textContent = title;
    $("#modalBody").innerHTML = body;
    $("#modal").classList.remove("hidden");
  }
  $$("[data-close]").forEach(x => x.onclick = () => $("#modal").classList.add("hidden"));

  /* ---------------- MEMORY MATCH ---------------- */
  const symbols = ["✦","♥","◈"];
  let deck, opened, matches, locked;

  function resetGame() {
    deck = [...symbols,...symbols].sort(()=>Math.random()-.5);
    opened=[]; matches=0; locked=false;
    $("#matchStatus").textContent="0 / 3 PAIRS";
    const board=$("#memoryGame");
    board.innerHTML="";
    deck.forEach((symbol,i)=>{
      const card=document.createElement("button");
      card.className="game-card";
      card.dataset.symbol=symbol;
      card.innerHTML=`<span>?</span><b>${symbol}</b>`;
      card.onclick=()=>flip(card);
      board.appendChild(card);
    });
  }

  function flip(card) {
    if (locked || card.classList.contains("open") || card.classList.contains("matched")) return;
    card.classList.add("open");
    opened.push(card);
    if(opened.length<2) return;
    locked=true;
    const [a,b]=opened;
    if(a.dataset.symbol===b.dataset.symbol) {
      a.classList.add("matched"); b.classList.add("matched");
      matches++;
      $("#matchStatus").textContent=`${matches} / 3 PAIRS`;
      opened=[]; locked=false;
      if(matches===3) {
        $("#matchStatus").textContent="COMPLETE ✓";
        loadTrack(1,true);
      }
    } else {
      setTimeout(()=>{
        a.classList.remove("open"); b.classList.remove("open");
        opened=[]; locked=false;
      },650);
    }
  }
  $("#resetMatch").onclick=resetGame;
  resetGame();

  /* ---------------- REACTION ---------------- */
  let ready=false, timer=null, start=0;
  $("#reactionStart").onclick=()=>{
    clearTimeout(timer);
    ready=false;
    $("#reactionBox").className="reaction-box waiting";
    $("#reactionTarget").textContent="WAIT...";
    $("#reactionResult").textContent="WAITING";
    timer=setTimeout(()=>{
      ready=true; start=performance.now();
      $("#reactionBox").className="reaction-box go";
      $("#reactionTarget").textContent="CLICK";
      $("#reactionResult").textContent="NOW";
    },1200+Math.random()*2600);
  };

  $("#reactionBox").onclick=()=>{
    if(!ready) return;
    const ms=Math.round(performance.now()-start);
    ready=false;
    $("#reactionBox").className="reaction-box done";
    $("#reactionTarget").textContent="NICE.";
    $("#reactionResult").textContent=ms+" ms";
    loadTrack(2,true);
  };

  /* ---------------- FINAL ---------------- */
  $("#finalMessage").innerHTML = DATA.message.map(line =>
    `<p>${line ? safe(line) : "&nbsp;"}</p>`
  ).join("");

  $("#celebrate").onclick=()=>{
    loadTrack(3,true);
    const celebration=$("#celebration");
    celebration.classList.remove("hidden");
    const symbols=["✦","♥","✧","◆","★"];
    for(let i=0;i<70;i++){
      const s=document.createElement("span");
      s.textContent=symbols[i%symbols.length];
      s.style.left=Math.random()*100+"vw";
      s.style.animationDelay=Math.random()*1.2+"s";
      s.style.fontSize=10+Math.random()*22+"px";
      celebration.appendChild(s);
      setTimeout(()=>s.remove(),4000);
    }
    setTimeout(()=>celebration.classList.add("hidden"),4500);
  };

  function safe(v) {
    return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
  }
  function attr(v) { return String(v).replace(/"/g,"&quot;"); }
});
