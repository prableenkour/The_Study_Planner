function loadSessions(){ return JSON.parse(localStorage.getItem("sessions")||"[]"); }
let current = new Date();

function renderCalendar(){
  const grid = document.getElementById("calGrid");
  const label = document.getElementById("monthLabel");
  grid.innerHTML = "";

  label.textContent = current.toLocaleString('en-US',{month:'long',year:'numeric'});

  let first = new Date(current.getFullYear(), current.getMonth(), 1);
  let start = first.getDay();
  let days = new Date(current.getFullYear(), current.getMonth()+1, 0).getDate();

  for(let i=0;i<start;i++){
    grid.innerHTML += `<div class="cal-day" style="opacity:.4"></div>`;
  }

  const data = loadSessions();
  const sessionsByDate = {};

  data.forEach(s=>{
    sessionsByDate[s.date] = (sessionsByDate[s.date]||0)+1;
  });

  for(let d=1; d<=days; d++){
    let date = new Date(current.getFullYear(), current.getMonth(), d);
    let iso = date.toISOString().slice(0,10);

    grid.innerHTML += `
      <div class="cal-day" onclick="showSessions('${iso}')">
        <div class="date">${d}</div>
        ${sessionsByDate[iso] ? `<div class="dot"></div>` : ""}
      </div>`;
  }
}

function showSessions(date){
  const box = document.getElementById("sessionsList");
  const data = loadSessions().filter(x=>x.date===date);
  if(data.length===0){
    box.innerHTML = "No sessions";
    return;
  }
  box.innerHTML = data.map(s=>`
    <p><b>${s.subject}</b> - ${s.duration} mins</p>
  `).join("");
}

document.getElementById("prevBtn").onclick = ()=>{ current.setMonth(current.getMonth()-1); renderCalendar(); };
document.getElementById("nextBtn").onclick = ()=>{ current.setMonth(current.getMonth()+1); renderCalendar(); };

renderCalendar();
