function loadSessions(){
  return JSON.parse(localStorage.getItem("sessions") || "[]");
}

const sessions = loadSessions();

// WEEKLY DATA
function getWeeklyData(){
  const today = new Date();
  const labels = [];
  const data = [];

  for(let i=6;i>=0;i--){
    let d = new Date(today);
    d.setDate(today.getDate()-i);
    let key = d.toISOString().slice(0,10);
    labels.push(d.toLocaleDateString('en-US',{weekday:'short'}));

    let total = sessions.filter(x=>x.date===key)
                        .reduce((a,b)=>a + (b.duration||0),0);
    data.push(total);
  }
  return {labels,data};
}

// SUBJECT STATS
function getSubjectStats(){
  const subs = {};
  sessions.forEach(s=>{
    subs[s.subject] = (subs[s.subject]||0) + (s.duration||0);
  });
  return subs;
}

const weekly = getWeeklyData();
const subjects = getSubjectStats();

// CHART 1: WEEKLY
new Chart(document.getElementById("weeklyLine"), {
  type:"line",
  data:{labels:weekly.labels, datasets:[{data:weekly.data}]}
});

// CHART 2: PIE
new Chart(document.getElementById("subjectPie"), {
  type:"pie",
  data:{labels:Object.keys(subjects), datasets:[{data:Object.values(subjects)}]}
});

// CHART 3: BAR
new Chart(document.getElementById("subjectBar"), {
  type:"bar",
  data:{labels:Object.keys(subjects), datasets:[{data:Object.values(subjects)}]}
});
