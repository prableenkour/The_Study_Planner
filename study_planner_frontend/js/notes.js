let notes = JSON.parse(localStorage.getItem("notes")||"{}");
let current = null;

function saveAll(){ localStorage.setItem("notes", JSON.stringify(notes)); }

function renderSubs(){
  const box = document.getElementById("subjectList");
  box.innerHTML = Object.keys(notes).map(s=>`
    <div class="subject-item" onclick="selectSub('${s}')">${s}</div>
  `).join("");
}

function addSubject(){
  let s = document.getElementById("newSubject").value.trim();
  if(!s) return alert("Enter subject");
  notes[s] = notes[s] || { text:"", revised:"" };
  saveAll();
  document.getElementById("newSubject").value = "";
  renderSubs();
}

function selectSub(s){
  current = s;
  document.getElementById("noteTitle").textContent = s;
  document.getElementById("noteText").value = notes[s].text;
  document.getElementById("lastRev").textContent = notes[s].revised ? "Last revised: "+notes[s].revised : "";
}

function saveNote(){
  if(!current) return alert("Select subject");
  notes[current].text = document.getElementById("noteText").value;
  saveAll();
  alert("Saved");
}

function markRevised(){
  if(!current) return alert("Select subject");
  const t = new Date().toLocaleString();
  notes[current].revised = t;
  saveAll();
  document.getElementById("lastRev").textContent = "Last revised: "+t;
}

renderSubs();
