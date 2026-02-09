/* ================== المتغيرات ================== */
let players = [];
let scores = {};
let current = 0;
let liarIndex = 0;
let secretPlace = null;
let individualVotes = {}; // تخزين تصويت كل لاعب بشكل منفصل
let timerInterval = null;

const words = [
  { name: "مطار", img: "https://cdn-icons-png.flaticon.com/512/723/723955.png" },
  { name: "مدرسة", img: "https://cdn-icons-png.flaticon.com/512/167/167707.png" },
  { name: "مستشفى", img: "https://cdn-icons-png.flaticon.com/512/4320/4320337.png" },
  { name: "سينما", img: "https://cdn-icons-png.flaticon.com/512/2809/2809590.png" },
  { name: "مطعم", img: "https://cdn-icons-png.flaticon.com/512/3448/3448609.png" },
  { name: "جيم", img: "https://cdn-icons-png.flaticon.com/512/2964/2964514.png" },
  { name: "حمام سباحة", img: "https://cdn-icons-png.flaticon.com/512/2749/2749836.png" },
  { name: "مكتبة", img: "https://cdn-icons-png.flaticon.com/512/3066/3066318.png" }
];

/* ================== التحكم في الشاشات ================== */
function show(screenId) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(screenId).classList.add("active");
}

/* ================== إعداد اللاعبين ================== */
function setupPlayers() {
  const count = Number(document.getElementById("playerCount").value);
  if (count < 3) return alert("أقل حاجة 3 لاعبين");
  
  const container = document.getElementById("namesContainer");
  container.innerHTML = "";
  for (let i = 0; i < count; i++) {
    container.innerHTML += `<input id="p${i}" placeholder="اسم اللاعب ${i + 1}">`;
  }
  show("names");
}

/* ================== بدء اللعبة ================== */
function startGame() {
  const inputs = document.querySelectorAll("#namesContainer input");
  players = Array.from(inputs).map(inp => inp.value.trim() || `لاعب ${players.length + 1}`);
  
  players.forEach(p => { if (!(p in scores)) scores[p] = 0; });

  liarIndex = Math.floor(Math.random() * players.length);
  secretPlace = words[Math.floor(Math.random() * words.length)];
  current = 0;
  individualVotes = {}; 

  show("role");
  updateRoleTurn();
}

/* ================== توزيع الأدوار ================== */
function updateRoleTurn() {
  document.getElementById("turnTitle").innerText = `مرر الموبايل لـ: ${players[current]}`;
  document.getElementById("roleResult").innerHTML = "";
  document.getElementById("nextBtn").style.display = "none";
}

function showRole() {
  const res = document.getElementById("roleResult");
  if (current === liarIndex) {
    res.innerHTML = `<h2 style="color:#ff5252">🤫 أنت الكدّاب!</h2><p>اسمع أسئلتهم بتركيز وحاول تهبد إجابة ذكية.</p>`;
  } else {
    res.innerHTML = `<h3>المكان هو: <span style="color:#4CAF50">${secretPlace.name}</span></h3>
                     <img src="${secretPlace.img}" width="100">`;
  }
  document.getElementById("nextBtn").style.display = "block";
}

function nextPlayer() {
  current++;
  if (current < players.length) {
    updateRoleTurn();
  } else {
    startDiscuss();
  }
}

/* ================== مرحلة النقاش ================== */
function startDiscuss() {
  show("discuss");
  let timeLeft = 180; 
  const display = document.getElementById("timerDisplay");

  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    let mins = Math.floor(timeLeft / 60);
    let secs = timeLeft % 60;
    display.innerText = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      setupVote();
    }
    timeLeft--;
  }, 1000);
}

/* ================== التصويت المتسلسل ================== */
function setupVote() {
  clearInterval(timerInterval);
  current = 0;
  show("vote");
  updateVoteUI();
}

function updateVoteUI() {
  document.getElementById("voteTitle").innerText = `دور ${players[current]} في التصويت`;
  const select = document.getElementById("manualVote");
  select.innerHTML = "";
  
  players.forEach((p, i) => {
    if (i !== current) { 
      let opt = document.createElement("option");
      opt.value = i;
      opt.innerText = p;
      select.appendChild(opt);
    }
  });
}

function confirmVote() {
  const votedIdx = document.getElementById("manualVote").value;
  individualVotes[current] = Number(votedIdx); // تخزين صوت اللاعب الحالي ضد مين
  
  current++;
  if (current < players.length) {
    updateVoteUI();
  } else {
    showFinalResult();
  }
}

/* ================== النتيجة العادلة ================== */
function showFinalResult() {
  show("result");
  let resDiv = document.getElementById("resultText");
  let caughtByCount = 0; 
  let roundDetails = "";

  players.forEach((playerName, i) => {
    if (i === liarIndex) return; 

    if (individualVotes[i] === liarIndex) {
      scores[playerName] += 10;
      roundDetails += `<div class="score" style="border-right: 5px solid #4CAF50;">✅ <b>${playerName}</b> عرف الكداب (+10)</div>`;
      caughtByCount++;
    } else {
      let votedAgainst = players[individualVotes[i]];
      roundDetails += `<div class="score" style="border-right: 5px solid #ff5252;">❌ <b>${playerName}</b> ظلم ${votedAgainst} (0)</div>`;
    }
  });

  // نقاط الكداب: 10 نقط عن كل واحد ضحك عليه
  let fooledCount = (players.length - 1) - caughtByCount;
  let liarBonus = fooledCount * 10;
  scores[players[liarIndex]] += liarBonus;

  resDiv.innerHTML = `
    <h2 style="color:#ff9800">الكداب كان: ${players[liarIndex]}</h2>
    <p>المكان: <strong>${secretPlace.name}</strong></p>
    <div style="background:rgba(0,0,0,0.2); padding:10px; border-radius:10px; margin-bottom:15px;">
      ${roundDetails}
      <div class="score" style="background:#444; border-right: 5px solid #ff9800;">🎭 <b>${players[liarIndex]}</b> (الكداب) خدع ${fooledCount} لاعبين (+${liarBonus})</div>
    </div>
    <hr>
    <h3>الترتيب العام:</h3>
  `;

  // عرض السكور النهائي
  players.sort((a,b) => scores[b] - scores[a]).forEach(p => {
    resDiv.innerHTML += `<div class="score"><span>${p}</span> <span>${scores[p]} نقطة</span></div>`;
  });
}

function restart() {
  startGame();
}
