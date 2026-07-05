let run=false, start=0, elapsed=0, loop=null;

function fmt(sec){
  let h=Math.floor(sec/3600), m=Math.floor(sec%3600/60), s=sec%60;
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

function update(){ document.getElementById("timeText").textContent = fmt(Math.floor(elapsed)); }

function startTimer(){
  if(run) return;
  run=true;
  start = Date.now()/1000 - elapsed;
  loop = setInterval(()=>{
    elapsed = Date.now()/1000 - start;
    update();
  },500);
}

function stopTimer(){ run=false; clearInterval(loop); }
function resetTimer(){ stopTimer(); elapsed=0; update(); }

function saveSession(){
  const mins = Math.floor(elapsed/60);
  if(mins<1) return alert("Study at least 1 minute");

  const today = new Date().toISOString().slice(0,10);

  let sessions = JSON.parse(localStorage.getItem("sessions")||"[]");
  sessions.push({ date:today, subject:"Timer Study", duration:mins, notes:"Timer session" });
  localStorage.setItem("sessions", JSON.stringify(sessions));

  alert("Saved session: "+mins+" mins");
}
update();
