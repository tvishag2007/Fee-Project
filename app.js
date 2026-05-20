(function(){
'use strict';
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
const LS={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){localStorage.setItem(k,JSON.stringify(v))}};
function toast(m,t='success'){const w=$('#toast-wrap'),d=document.createElement('div');d.className=`toast ${t}`;d.textContent=m;w.appendChild(d);setTimeout(()=>{d.style.opacity='0';d.style.transform='translateX(30px)';setTimeout(()=>d.remove(),300)},3000)}
function esc(s){const d=document.createElement('div');d.textContent=s||'';return d.innerHTML}
function fmtDate(d){return new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric'})}

// ===== NAV =====
function initNav(){
  $$('.nav-item').forEach(b=>b.addEventListener('click',()=>{
    $$('.nav-item').forEach(x=>x.classList.remove('active'));
    $$('.panel').forEach(x=>x.classList.remove('active'));
    b.classList.add('active');$(`#panel-${b.dataset.tab}`).classList.add('active');
    $('#sidebar').classList.remove('open');$('#sidebar-overlay').classList.remove('show');
    refreshDash();
  }));
  $('#menu-toggle').addEventListener('click',()=>{$('#sidebar').classList.toggle('open');$('#sidebar-overlay').classList.toggle('show')});
  $('#sidebar-overlay').addEventListener('click',()=>{$('#sidebar').classList.remove('open');$('#sidebar-overlay').classList.remove('show')});
}

// ===== THEME =====
function initTheme(){
  const saved=LS.get('theme')||'light';setTheme(saved);
  $('#theme-toggle').addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark'));
  $$('.toggle-opt').forEach(b=>b.addEventListener('click',()=>setTheme(b.dataset.theme)));
}
function setTheme(t){document.documentElement.dataset.theme=t;LS.set('theme',t);$$('.toggle-opt').forEach(b=>b.classList.toggle('active',b.dataset.theme===t))}

// ===== DASHBOARD =====
function refreshDash(){
  const p=LS.get('profile')||{};const name=p.name||'Tvisha';
  const h=new Date().getHours();const g=h<12?'Good Morning':h<17?'Good Afternoon':'Good Evening';
  $('#greeting-msg').textContent=`${g}, ${name} 👋`;
  const now=new Date();$('#date-badge').textContent=now.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
  const tasks=LS.get('tasks')||[];const done=tasks.filter(t=>t.done).length;const total=tasks.length;
  const prodPct=total?Math.round(done/total*100):0;
  $('#stat-productivity').textContent=prodPct+'%';$('#stat-tasks').textContent=done;
  // attendance
  const subs=LS.get('subjects')||[];let tA=0,tT=0;subs.forEach(s=>{tA+=s.attended;tT+=s.total});
  const attPct=tT?Math.round(tA/tT*100):0;$('#stat-attendance').textContent=attPct+'%';
  $('#stat-sessions').textContent=LS.get('pomoTotal')||0;
  // study ring
  const ringPct=total?Math.round(done/total*100):0;
  const circ=2*Math.PI*58;$('#study-ring').style.strokeDashoffset=circ-(ringPct/100)*circ;
  $('#study-ring-pct').textContent=ringPct+'%';
  // sidebar user
  $('#sidebar-user-name').textContent=name;
  // profile avatar letter
  const letter=(name.charAt(0)||'T').toUpperCase();
  $$('.profile-avatar, .user-avatar-sm, #profile-avatar-big').forEach(el=>el.textContent=letter);
  // today tasks
  const active=tasks.filter(t=>!t.done).slice(0,5);const tl=$('#dash-tasks');
  tl.innerHTML=active.length?active.map(t=>`<li class="${t.done?'done':''}"><span class="prio ${t.priority}"></span>${esc(t.text)}</li>`).join(''):'<li class="empty" style="padding:.8rem">No pending tasks 🎉</li>';
  // deadlines
  const dl=$('#dash-deadlines');const upcoming=tasks.filter(t=>!t.done&&t.deadline).sort((a,b)=>new Date(a.deadline)-new Date(b.deadline)).slice(0,4);
  dl.innerHTML=upcoming.length?upcoming.map(t=>`<li><span>${esc(t.text)}</span><span class="dl-date">${fmtDate(t.deadline)}</span></li>`).join(''):'<li class="empty" style="padding:.8rem">No upcoming deadlines</li>';
}

// ===== QUOTES =====
async function fetchQuote(){
  $('#quote-text').textContent='Loading...';$('#quote-author').textContent='';
  try{
    const r=await fetch('https://api.quotable.io/random');if(!r.ok)throw 0;const d=await r.json();
    $('#quote-text').textContent=`"${d.content}"`;$('#quote-author').textContent=`— ${d.author}`;
  }catch{
    const fb=[{t:"The secret of getting ahead is getting started.",a:"Mark Twain"},{t:"Education is the most powerful weapon which you can use to change the world.",a:"Nelson Mandela"},{t:"Success is not final, failure is not fatal.",a:"Winston Churchill"},{t:"The only way to do great work is to love what you do.",a:"Steve Jobs"},{t:"It always seems impossible until it's done.",a:"Nelson Mandela"},{t:"Don't watch the clock; do what it does. Keep going.",a:"Sam Levenson"},{t:"Believe you can and you're halfway there.",a:"Theodore Roosevelt"},{t:"Your limitation—it's only your imagination.",a:"Unknown"},{t:"Push yourself, because no one else is going to do it for you.",a:"Unknown"}];
    const q=fb[Math.floor(Math.random()*fb.length)];$('#quote-text').textContent=`"${q.t}"`;$('#quote-author').textContent=`— ${q.a}`;
  }
}

// ===== ATTENDANCE =====
function initAtt(){
  $('#att-form').addEventListener('submit',e=>{
    e.preventDefault();const name=$('#att-subject').value.trim(),a=parseInt($('#att-attended').value),t=parseInt($('#att-total').value);
    if(!name||isNaN(a)||isNaN(t)||t<1||a<0||a>t){toast('Invalid input','error');return}
    const subs=LS.get('subjects')||[];subs.push({id:Date.now(),name,attended:a,total:t});LS.set('subjects',subs);
    $('#att-form').reset();renderAtt();toast(`${name} added!`);
  });renderAtt();
}
function renderAtt(){
  const subs=LS.get('subjects')||[];const list=$('#att-list');
  if(!subs.length){list.innerHTML='<p class="empty">No subjects added yet.</p>';updateAttRing(0);$('#att-status').textContent='No data';return}
  list.innerHTML=subs.map(s=>{
    const p=Math.round(s.attended/s.total*100),c=p>=75?'safe':p>=60?'warn':'crit';
    return `<div class="att-row"><div class="att-row-info"><h4>${esc(s.name)}</h4><small>${s.attended}/${s.total} classes</small></div><span class="att-row-pct ${c}">${p}%</span><div class="att-row-actions"><button onclick="attInc(${s.id})" title="Add class">➕</button><button onclick="attDel(${s.id})" title="Remove">🗑️</button></div></div>`;
  }).join('');
  let tA=0,tT=0;subs.forEach(s=>{tA+=s.attended;tT+=s.total});const ov=tT?Math.round(tA/tT*100):0;
  updateAttRing(ov);$('#att-status').textContent=ov>=75?'✅ Safe':ov>=60?'⚠️ Warning':'🚨 Critical';
}
function updateAttRing(p){const c=2*Math.PI*66;$('#att-ring').style.strokeDashoffset=c-(p/100)*c;$('#att-ring-pct').textContent=p+'%';
  $('#att-ring').style.stroke=p>=75?'var(--green)':p>=60?'var(--orange)':'var(--red)';
}
window.attInc=id=>{const s=LS.get('subjects')||[];const x=s.find(i=>i.id===id);if(x){x.attended++;x.total++;LS.set('subjects',s);renderAtt();toast('Class recorded!')}};
window.attDel=id=>{LS.set('subjects',(LS.get('subjects')||[]).filter(i=>i.id!==id));renderAtt();toast('Removed','info')};

// ===== TASKS =====
function initTasks(){
  $('#task-form').addEventListener('submit',e=>{
    e.preventDefault();const text=$('#task-input').value.trim();if(!text)return;
    const tasks=LS.get('tasks')||[];tasks.push({id:Date.now(),text,priority:$('#task-priority').value,deadline:$('#task-deadline').value||null,done:false,created:new Date().toISOString()});
    LS.set('tasks',tasks);$('#task-input').value='';$('#task-deadline').value='';renderTasks();toast('Task added!');
  });
  $$('.chip').forEach(b=>b.addEventListener('click',()=>{$$('.chip').forEach(x=>x.classList.remove('active'));b.classList.add('active');renderTasks(b.dataset.filter)}));
  renderTasks();
}
function renderTasks(f='all'){
  let tasks=LS.get('tasks')||[];if(f==='active')tasks=tasks.filter(t=>!t.done);else if(f==='completed')tasks=tasks.filter(t=>t.done);
  const ul=$('#task-list');
  if(!tasks.length){ul.innerHTML='<li class="empty">No tasks found.</li>';return}
  ul.innerHTML=tasks.map(t=>`<li class="task-item ${t.done?'done':''}">
    <div class="t-check ${t.done?'checked':''}" onclick="taskToggle(${t.id})"></div>
    <span class="t-text">${esc(t.text)}</span>
    <span class="t-badge ${t.priority}">${t.priority}</span>
    ${t.deadline?`<span class="t-deadline">${fmtDate(t.deadline)}</span>`:''}
    <div class="t-actions"><button onclick="taskDel(${t.id})">🗑️</button></div>
  </li>`).join('');
}
window.taskToggle=id=>{const tasks=LS.get('tasks')||[];const t=tasks.find(x=>x.id===id);if(t){t.done=!t.done;LS.set('tasks',tasks);renderTasks($('.chip.active')?.dataset.filter);refreshDash()}};
window.taskDel=id=>{LS.set('tasks',(LS.get('tasks')||[]).filter(x=>x.id!==id));renderTasks($('.chip.active')?.dataset.filter);toast('Deleted','info');refreshDash()};

// ===== NOTES =====
let editNoteId=null,noteColor='#FF6B4A';
function initNotes(){
  $$('.cdot').forEach(d=>d.addEventListener('click',()=>{$$('.cdot').forEach(x=>x.classList.remove('active'));d.classList.add('active');noteColor=d.dataset.color}));
  $('#new-note-btn').addEventListener('click',()=>{editNoteId=null;$('#note-form').reset();$('#note-editor').style.display='block';$$('.cdot').forEach(x=>x.classList.toggle('active',x.dataset.color==='#FF6B4A'));noteColor='#FF6B4A'});
  $('#cancel-note').addEventListener('click',()=>{$('#note-editor').style.display='none';editNoteId=null});
  $('#note-form').addEventListener('submit',e=>{
    e.preventDefault();const title=$('#note-title').value.trim(),content=$('#note-content').value.trim();if(!title){toast('Title required','error');return}
    const notes=LS.get('notes')||[];
    if(editNoteId){const n=notes.find(x=>x.id===editNoteId);if(n){n.title=title;n.content=content;n.color=noteColor;n.updated=new Date().toISOString()}editNoteId=null;toast('Note updated!')}
    else{notes.push({id:Date.now(),title,content,color:noteColor,created:new Date().toISOString()});toast('Note saved!')}
    LS.set('notes',notes);$('#note-editor').style.display='none';$('#note-form').reset();renderNotes();
  });
  $('#note-search').addEventListener('input',()=>renderNotes($('#note-search').value.toLowerCase()));
  renderNotes();
}
function renderNotes(q=''){
  let notes=LS.get('notes')||[];if(q)notes=notes.filter(n=>n.title.toLowerCase().includes(q)||n.content.toLowerCase().includes(q));
  const g=$('#notes-grid');
  if(!notes.length){g.innerHTML='<div class="empty" style="grid-column:1/-1">No notes found.</div>';return}
  g.innerHTML=notes.map(n=>`<div class="note-card" style="border-top-color:${n.color}">
    <h3>${esc(n.title)}</h3><p>${esc(n.content)}</p>
    <div class="note-card-footer"><small>${fmtDate(n.updated||n.created)}</small><div class="t-actions"><button onclick="noteEdit(${n.id})">✏️</button><button onclick="noteDel(${n.id})">🗑️</button></div></div>
  </div>`).join('');
}
window.noteEdit=id=>{const notes=LS.get('notes')||[];const n=notes.find(x=>x.id===id);if(!n)return;editNoteId=id;$('#note-title').value=n.title;$('#note-content').value=n.content;noteColor=n.color;$$('.cdot').forEach(d=>d.classList.toggle('active',d.dataset.color===n.color));$('#note-editor').style.display='block';window.scrollTo({top:0,behavior:'smooth'})};
window.noteDel=id=>{LS.set('notes',(LS.get('notes')||[]).filter(x=>x.id!==id));renderNotes();toast('Note deleted','info')};

// ===== TIMETABLE =====
function initTT(){
  $('#tt-form').addEventListener('submit',e=>{
    e.preventDefault();const day=$('#tt-day').value,time=$('#tt-time').value,subj=$('#tt-subject').value.trim(),room=$('#tt-room').value.trim();
    if(!day||!time||!subj){toast('Fill required fields','error');return}
    const tt=LS.get('timetable')||[];tt.push({id:Date.now(),day,time,subj,room});LS.set('timetable',tt);$('#tt-form').reset();renderTT();toast('Class added!');
  });renderTT();
}
function renderTT(){
  const tt=LS.get('timetable')||[];const grid=$('#tt-grid');
  const order=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const todayName=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][new Date().getDay()];
  const grouped={};tt.forEach(c=>{if(!grouped[c.day])grouped[c.day]=[];grouped[c.day].push(c)});
  Object.keys(grouped).forEach(d=>grouped[d].sort((a,b)=>a.time.localeCompare(b.time)));
  const days=order.filter(d=>grouped[d]);
  if(!days.length){grid.innerHTML='<div class="card empty">No classes added yet.</div>';return}
  grid.innerHTML=days.map(d=>`<div class="tt-day"><div class="tt-day-head ${d===todayName?'today':''}">${d}${d===todayName?' (Today)':''}</div>${grouped[d].map(c=>`<div class="tt-class"><span class="tt-time">${c.time}</span><span class="tt-subj">${esc(c.subj)}</span><span class="tt-room">${esc(c.room||'')}</span><button onclick="ttDel(${c.id})">✕</button></div>`).join('')}</div>`).join('');
}
window.ttDel=id=>{LS.set('timetable',(LS.get('timetable')||[]).filter(x=>x.id!==id));renderTT();toast('Removed','info')};

// ===== POMODORO =====
let pInt=null,pSec=25*60,pRun=false,pMode='focus',pTotal=25*60;
function initPomo(){
  updPomoDisp();
  $('#pomo-start').addEventListener('click',startPomo);
  $('#pomo-pause').addEventListener('click',pausePomo);
  $('#pomo-reset').addEventListener('click',resetPomo);
  $$('.pomo-tab').forEach(t=>t.addEventListener('click',()=>{if(pRun)return;$$('.pomo-tab').forEach(x=>x.classList.remove('active'));t.classList.add('active');pMode=t.dataset.mode;resetPomo()}));
  $('#pomo-focus-dur').addEventListener('change',()=>{if(!pRun)resetPomo()});
  $('#pomo-break-dur').addEventListener('change',()=>{if(!pRun)resetPomo()});
  updPomoStats();
}
function startPomo(){
  if(pRun)return;pRun=true;$('#pomo-start').style.display='none';$('#pomo-pause').style.display='inline-flex';
  pInt=setInterval(()=>{
    pSec--;updPomoDisp();updPomoRing();
    if(pSec<=0){clearInterval(pInt);pRun=false;$('#pomo-start').style.display='inline-flex';$('#pomo-pause').style.display='none';
      if(pMode==='focus'){const tot=(LS.get('pomoTotal')||0)+1;LS.set('pomoTotal',tot);const fd=parseInt($('#pomo-focus-dur').value)||25;LS.set('pomoFocusMin',(LS.get('pomoFocusMin')||0)+fd);
        const today=new Date().toDateString(),ts=LS.get('pomoToday')||{d:today,c:0};if(ts.d===today)ts.c++;else{ts.d=today;ts.c=1}LS.set('pomoToday',ts);
        toast('🎉 Focus session complete!');pMode='break';$$('.pomo-tab').forEach(x=>x.classList.toggle('active',x.dataset.mode==='break'));
      }else{toast('Break over! Ready to focus?','info');pMode='focus';$$('.pomo-tab').forEach(x=>x.classList.toggle('active',x.dataset.mode==='focus'))}
      resetPomo();updPomoStats();refreshDash();
      if('Notification' in window&&Notification.permission==='granted')new Notification('StudyHub',{body:pMode==='focus'?'Break done!':'Session done!'});
    }
  },1000);
}
function pausePomo(){clearInterval(pInt);pRun=false;$('#pomo-start').style.display='inline-flex';$('#pomo-pause').style.display='none'}
function resetPomo(){clearInterval(pInt);pRun=false;const dur=pMode==='focus'?parseInt($('#pomo-focus-dur').value)||25:parseInt($('#pomo-break-dur').value)||5;pSec=dur*60;pTotal=pSec;updPomoDisp();updPomoRing();$('#pomo-start').style.display='inline-flex';$('#pomo-pause').style.display='none'}
function updPomoDisp(){$('#pomo-min').textContent=String(Math.floor(pSec/60)).padStart(2,'0');$('#pomo-sec').textContent=String(pSec%60).padStart(2,'0')}
function updPomoRing(){const c=2*Math.PI*115,p=pSec/pTotal,o=c*(1-p);$('#pomo-ring').style.strokeDashoffset=o;
  $('#pomo-ring').style.stroke=pMode==='focus'?(p>.3?'var(--accent)':p>.1?'var(--orange)':'var(--red)'):'var(--green)';
}
function updPomoStats(){const today=new Date().toDateString(),ts=LS.get('pomoToday')||{d:today,c:0};$('#pomo-today').textContent=ts.d===today?ts.c:0;$('#pomo-total-min').textContent=(LS.get('pomoFocusMin')||0)+' min';$('#pomo-all').textContent=LS.get('pomoTotal')||0;$('#pomo-streak').textContent=LS.get('pomoStreak')||0}

// ===== PROFILE =====
function initProfile(){
  const p=LS.get('profile')||{};if(p.name)$('#pf-name').value=p.name;if(p.roll)$('#pf-roll').value=p.roll;if(p.section)$('#pf-section').value=p.section;if(p.semester)$('#pf-semester').value=p.semester;
  $('#profile-form').addEventListener('submit',e=>{e.preventDefault();LS.set('profile',{name:$('#pf-name').value.trim(),roll:$('#pf-roll').value.trim(),section:$('#pf-section').value.trim(),semester:$('#pf-semester').value});refreshDash();toast('Profile saved!')});
  $('#reset-btn').addEventListener('click',()=>showModal('Reset All Data','This will permanently delete everything.',()=>{localStorage.clear();location.reload()}));
  $('#export-btn').addEventListener('click',()=>{const d={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);d[k]=LS.get(k)}const b=new Blob([JSON.stringify(d,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`studyhub-${new Date().toISOString().slice(0,10)}.json`;a.click();toast('Exported!')});
}

// ===== MODAL =====
function showModal(t,m,cb){$('#modal-title').textContent=t;$('#modal-msg').textContent=m;$('#modal-bg').classList.add('show');
  const close=()=>$('#modal-bg').classList.remove('show');$('#modal-confirm').onclick=()=>{close();cb()};$('#modal-cancel').onclick=close;$('#modal-bg').onclick=e=>{if(e.target===$('#modal-bg'))close()};
}

// ===== GLOBAL SEARCH =====
function initSearch(){
  const input=$('#global-search'),dd=$('#search-dropdown');
  let debounce=null;
  input.addEventListener('input',()=>{
    clearTimeout(debounce);
    debounce=setTimeout(()=>runSearch(input.value.trim()),200);
  });
  input.addEventListener('focus',()=>{if(input.value.trim())runSearch(input.value.trim())});
  document.addEventListener('click',e=>{if(!e.target.closest('#search-box'))dd.classList.remove('open')});
}
function runSearch(q){
  const dd=$('#search-dropdown');
  if(!q){dd.classList.remove('open');return}
  const ql=q.toLowerCase();let html='';
  // Search tasks
  const tasks=(LS.get('tasks')||[]).filter(t=>t.text.toLowerCase().includes(ql));
  if(tasks.length){
    html+=`<div class="sr-group"><div class="sr-group-title">Tasks</div>`;
    tasks.slice(0,4).forEach(t=>{
      html+=`<div class="sr-item" data-go="tasks"><div class="sr-icon task">✓</div><span class="sr-text">${esc(t.text)}</span><span class="sr-meta">${t.done?'Done':'Active'}</span></div>`;
    });
    html+=`</div>`;
  }
  // Search notes
  const notes=(LS.get('notes')||[]).filter(n=>n.title.toLowerCase().includes(ql)||n.content.toLowerCase().includes(ql));
  if(notes.length){
    html+=`<div class="sr-group"><div class="sr-group-title">Notes</div>`;
    notes.slice(0,4).forEach(n=>{
      html+=`<div class="sr-item" data-go="notes"><div class="sr-icon note">📄</div><span class="sr-text">${esc(n.title)}</span><span class="sr-meta">${fmtDate(n.updated||n.created)}</span></div>`;
    });
    html+=`</div>`;
  }
  // Search subjects
  const subs=(LS.get('subjects')||[]).filter(s=>s.name.toLowerCase().includes(ql));
  if(subs.length){
    html+=`<div class="sr-group"><div class="sr-group-title">Subjects</div>`;
    subs.slice(0,3).forEach(s=>{
      const pct=Math.round(s.attended/s.total*100);
      html+=`<div class="sr-item" data-go="attendance"><div class="sr-icon subject">📋</div><span class="sr-text">${esc(s.name)}</span><span class="sr-meta">${pct}%</span></div>`;
    });
    html+=`</div>`;
  }
  // Search timetable
  const tt=(LS.get('timetable')||[]).filter(c=>c.subj.toLowerCase().includes(ql)||(c.room||'').toLowerCase().includes(ql));
  if(tt.length){
    html+=`<div class="sr-group"><div class="sr-group-title">Timetable</div>`;
    tt.slice(0,3).forEach(c=>{
      html+=`<div class="sr-item" data-go="timetable"><div class="sr-icon class">📅</div><span class="sr-text">${esc(c.subj)}</span><span class="sr-meta">${c.day} ${c.time}</span></div>`;
    });
    html+=`</div>`;
  }
  if(!html) html=`<div class="sr-empty">No results for "${esc(q)}"</div>`;
  dd.innerHTML=html;
  dd.classList.add('open');
  // Click to navigate
  dd.querySelectorAll('.sr-item[data-go]').forEach(item=>{
    item.addEventListener('click',()=>{
      const tab=item.dataset.go;
      $$('.nav-item').forEach(x=>x.classList.remove('active'));
      $$('.panel').forEach(x=>x.classList.remove('active'));
      document.querySelector(`.nav-item[data-tab="${tab}"]`).classList.add('active');
      document.querySelector(`#panel-${tab}`).classList.add('active');
      dd.classList.remove('open');
      $('#global-search').value='';
    });
  });
}

// ===== NOTIFICATIONS =====
function initNotif(){
  if('Notification' in window&&Notification.permission==='default')Notification.requestPermission();
  $('#notif-btn').addEventListener('click',e=>{
    e.stopPropagation();
    const dd=$('#notif-dropdown');
    dd.classList.toggle('open');
    if(dd.classList.contains('open')) buildNotifications();
  });
  document.addEventListener('click',e=>{if(!e.target.closest('#notif-wrap'))$('#notif-dropdown').classList.remove('open')});
  $('#notif-clear').addEventListener('click',()=>{
    LS.set('dismissedNotifs',Date.now());
    $('#notif-list').innerHTML='<div class="notif-empty">All caught up! 🎉</div>';
    $('#notif-dot').style.display='none';
  });
  // Check for notifications on load
  checkNotifDot();
}
function buildNotifications(){
  const list=$('#notif-list');
  const notifs=[];
  const tasks=LS.get('tasks')||[];
  const subs=LS.get('subjects')||[];
  const today=new Date();
  // Deadline alerts
  tasks.filter(t=>!t.done&&t.deadline).forEach(t=>{
    const dl=new Date(t.deadline);
    const diff=Math.ceil((dl-today)/(1000*60*60*24));
    if(diff<0) notifs.push({icon:'🔴',type:'deadline',title:'Overdue: '+t.text,desc:Math.abs(diff)+' day(s) past deadline',priority:3});
    else if(diff===0) notifs.push({icon:'🟠',type:'deadline',title:'Due today: '+t.text,desc:'Deadline is today!',priority:2});
    else if(diff<=3) notifs.push({icon:'🟡',type:'deadline',title:'Upcoming: '+t.text,desc:diff+' day(s) remaining',priority:1});
  });
  // Attendance warnings
  subs.forEach(s=>{
    const pct=Math.round(s.attended/s.total*100);
    if(pct<60) notifs.push({icon:'🚨',type:'attendance',title:'Critical: '+s.name,desc:`Attendance at ${pct}% — needs immediate attention`,priority:2});
    else if(pct<75) notifs.push({icon:'⚠️',type:'attendance',title:'Low attendance: '+s.name,desc:`At ${pct}% — aim for 75%+`,priority:1});
  });
  // Pending tasks count
  const pending=tasks.filter(t=>!t.done).length;
  if(pending>=5) notifs.push({icon:'📋',type:'reminder',title:pending+' tasks pending',desc:'You have several tasks to complete',priority:0});
  // Achievement
  const done=tasks.filter(t=>t.done).length;
  if(done>0&&done===tasks.length&&tasks.length>0) notifs.push({icon:'🏆',type:'achievement',title:'All tasks completed!',desc:'Amazing work — keep it up!',priority:0});
  const pomoTotal=LS.get('pomoTotal')||0;
  if(pomoTotal>=10) notifs.push({icon:'🔥',type:'achievement',title:pomoTotal+' focus sessions done',desc:'You\'re building great study habits!',priority:0});
  // Sort by priority
  notifs.sort((a,b)=>b.priority-a.priority);
  if(!notifs.length){
    list.innerHTML='<div class="notif-empty">All caught up! 🎉</div>';
    return;
  }
  list.innerHTML=notifs.map(n=>`<div class="notif-item" data-goto="${n.type==='deadline'||n.type==='reminder'?'tasks':n.type==='attendance'?'attendance':'dashboard'}">
    <div class="notif-icon ${n.type}">${n.icon}</div>
    <div class="notif-body"><strong>${esc(n.title)}</strong><small>${esc(n.desc)}</small></div>
  </div>`).join('');
  // Click notification to navigate
  list.querySelectorAll('.notif-item').forEach(item=>{
    item.addEventListener('click',()=>{
      const tab=item.dataset.goto;
      $$('.nav-item').forEach(x=>x.classList.remove('active'));
      $$('.panel').forEach(x=>x.classList.remove('active'));
      document.querySelector(`.nav-item[data-tab="${tab}"]`).classList.add('active');
      document.querySelector(`#panel-${tab}`).classList.add('active');
      $('#notif-dropdown').classList.remove('open');
    });
  });
}
function checkNotifDot(){
  const tasks=LS.get('tasks')||[];const subs=LS.get('subjects')||[];const today=new Date();
  let hasAlert=false;
  tasks.filter(t=>!t.done&&t.deadline).forEach(t=>{
    const diff=Math.ceil((new Date(t.deadline)-today)/(1000*60*60*24));
    if(diff<=3) hasAlert=true;
  });
  subs.forEach(s=>{if(Math.round(s.attended/s.total*100)<75) hasAlert=true});
  if(tasks.filter(t=>!t.done).length>=5) hasAlert=true;
  $('#notif-dot').style.display=hasAlert?'block':'none';
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded',()=>{
  initNav();initTheme();refreshDash();fetchQuote();
  initAtt();initTasks();initNotes();initTT();initPomo();initProfile();
  initSearch();initNotif();
  $('#refresh-quote').addEventListener('click',fetchQuote);
});
})();
