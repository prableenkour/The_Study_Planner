function computeStreaks(){
  let sessions = JSON.parse(localStorage.getItem("sessions")||"[]");
  let dates = [...new Set(sessions.map(s=>s.date))].sort();

  if(dates.length===0) return {current:0,longest:0};

  let set = new Set(dates);

  // current streak
  let cur = 0;
  let d = new Date();
  while(true){
    let key = d.toISOString().slice(0,10);
    if(set.has(key)){ cur++; d.setDate(d.getDate()-1); }
    else break;
  }

  // longest streak
  let longest = 1, run = 1;
  for(let i=1;i<dates.length;i++){
    let prev = new Date(dates[i-1]);
    let now = new Date(dates[i]);
    if((now-prev)/(1000*60*60*24) === 1) run++;
    else{ longest = Math.max(longest, run); run=1; }
  }
  longest = Math.max(longest, run);

  return { current:cur, longest };
}
