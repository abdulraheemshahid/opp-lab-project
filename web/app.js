'use strict';
const $ = selector => document.querySelector(selector);
const icons = {
  home:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M13 7a4 4 0 1 1-8 0a4 4 0 0 1 8 0 M17 3.3a4 4 0 0 1 0 7.4 M22 21v-2a4 4 0 0 0-3-3.8',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2 M7 3v4m10-4v4M3 10h18 M8 15l3 3 5-5',
  cube:'M12 2 2.5 7.5v10L12 23l9.5-5.5v-10z M2.5 7.5 12 13l9.5-5.5 M12 13v10 M7.25 4.75l9.5 5.5',
  card:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2 M2 10h20 M6 15h4',
  pulse:'M2 12h5l3-9 4 18 3-9h5',
  bar:'M4 19V9m5 10V4m6 15v-7m5 7V7',
  plus:'M12 5v14M5 12h14', minus:'M5 12h14',
  enter:'M10 4H4v16h6m-2-8h13m-5-5 5 5-5 5',
  check:'M4 12l5 5L20 6', x:'M6 6l12 12M6 18 18 6',
  bell:'M18 9a6 6 0 1 0-12 0c0 5-2 6-3 8h18c-1-2-3-3-3-8 M10 20q2 3 4 0',
  left:'M15 6l-6 6 6 6', right:'M9 6l6 6-6 6', arrow:'M4 12h16m-6-6 6 6-6 6',
  expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
  rotate:'M3 12a9 9 0 1 0 2-6L3 9m0-6v6h6', pause:'M9 5v14m6-14v14', play:'M7 4l13 8-13 8z',
  download:'M12 3v12l-5-5m5 5 5-5M4 15v5h16v-5', upload:'M12 15V3L7 8m5-5 5 5M4 15v5h16v-5',
  menu:'M3 6h18M3 12h18M3 18h18', clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 6v6l4 2',
  dumbbell:'M3 10v4m3-7v10m12-10v10m3-7v4M6 12h12M3 12H1m20 0h2',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 11v5m0-9v.5',
  coach:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2q0-5 5-5h6q5 0 5 5v2M9 14l3 4 3-4',
  edit:'M4 20l4-1L20 7l-3-3L5 16z M14 7l3 3', trend:'M2 17l7-7 4 4 8-9m-6 0h6v6',
  up:'M12 20V4m-6 6 6-6 6 6', down:'M12 4v16m-6-6 6 6 6-6'
};
const esc = val => String(val ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon = (id,size=18) => `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[id]}"/></svg>`;
function btn(action,label,ico='',style='',id=''){
  return `<button type="button" class="${style}" data-do="${action}" data-id="${esc(id)}">${ico?icon(ico,17):''}${esc(label)}</button>`;
}
const ib = (action,label,ico,id='') => `<button type="button" class="icon" data-do="${action}" data-id="${esc(id)}" title="${esc(label)}" aria-label="${esc(label)}">${icon(ico)}</button>`;
const options = (list,current) => list.map(item=>{
  const [value,name] = Array.isArray(item)?item:[item,item];
  return `<option value="${esc(value)}" ${value===current?'selected':''}>${esc(name)}</option>`;
}).join('');
const select = (label,name,list,value) => `<label>${label}<select required name="${name}">${options(list,value)}</select></label>`;
const field = (label,name,value='',type='text',extra='') => `<label>${label}<input name="${name}" type="${type}" required value="${esc(value)}" maxlength="60" ${extra}></label>`;
const table = (headers,rows) => `<div class="table-area"><table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(t=>`<td>${t}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const title = (name,desc,actions='') => `<div class="title"><div><h1>${name}</h1><p class="sub">${desc}</p></div><div class="actions">${actions}</div></div>`;
const empty = (desc,actions='')=>`<div class="empty">${icon('pulse',25)}${desc}${actions}</div>`;
const badge = (txt,style='')=>`<span class="pill ${style}">${esc(txt)}</span>`;
const fmtDate = (d,opts={day:'numeric',month:'short',year:'numeric'}) => new Date(d.length===10?d+'T12:00':d).toLocaleDateString('en-GB',opts);
const time = s => s.slice(11,16);
const dayShift = (date,delta)=>new Date(Date.parse(date+'T12:00Z')+86400000*delta).toISOString().slice(0,10);
const palette=['#ff8058','#72a9ff','#b893ff','#50d6ac','#edb666'];
function avatar(name) {
  let color=palette[name.charCodeAt(0)%palette.length];
  return `<span class="avatar" style="--tone:${color};--tint:${color}1b">${esc(name.split(/\s+/).map(n=>n[0]).slice(0,2).join('').toUpperCase())}</span>`;
}
let db, today, members, active, expiring, inside, byId, at, mode=localStorage.getItem('gp-mode')==='live'?'live':'demo';
let page='overview', period=7, floorView, selected=0, query='', filter='All members', dateFilter='', offset=0, busy=false, toastTimer;
const dialog=$('#dialog');
function toast(message){
  clearTimeout(toastTimer);
  $('#notice').textContent=message;
  toastTimer=setTimeout(()=>$('#notice').textContent='',3300);
}
function popup(heading,html,save,submit='Save'){
  dialog.innerHTML=`<div class="between"><h2>${esc(heading)}</h2>${ib('close','Close','x')}</div>
    <form class="stack">${html}<p class="error" role="alert"></p>${save?`<div class="actions">${btn('close','Cancel')}<button class="primary">${esc(submit)}</button></div>`:''}</form>`;
  $('dialog form').onsubmit=async e=>{
    e.preventDefault();
    if(!save || busy) return;
    const submitter=e.submitter;
    if(submitter) submitter.disabled=true;
    try{await save(Object.fromEntries(new FormData(e.target)));}
    catch(err){$('dialog .error').textContent=err.message;}
    finally{if(submitter) submitter.disabled=false;}
  };
  if(!dialog.open) dialog.showModal();
  const first=$('dialog input:not([type=hidden]),dialog select');
  if(first) first.focus();
}
function setState(result){
  db=result; today=db.now.slice(0,10);
  members=db.members.filter(m=>!m.archived);
  byId=new Map(db.members.map(m=>[m.member_id,m]));
  active=members.filter(m=>m.expires>today);
  expiring=active.filter(m=>m.expires<=dayShift(today,7)).sort((a,b)=>a.expires.localeCompare(b.expires));
  inside=db.visits.filter(v=>!v.departure);
  at=new Map(inside.map(v=>[v.member_id,v.station||'Open floor']));
}
async function send(action='state',data={},msg='',target=mode){
  if(busy) return;
  busy=true;
  try{
    const response=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json','X-GymPulse':'1'},body:JSON.stringify({mode:target,action,data})});
    const result=await response.json();
    if(!response.ok) throw new Error(result.error||'Please restart GymPulse.');
    if(mode!==target){mode=target;localStorage.setItem('gp-mode',target);page='overview';resetList();}
    setState(result);
    dialog.close();
    if(action==='register'||action==='import') resetList();
    render();
    if(msg) toast(msg);
  }catch(err){
    if(dialog.open) $('dialog .error').textContent=err.message;
    else if(!db) $('#main').innerHTML=empty('Unable to open GymPulse. '+esc(err.message),btn('refresh','Retry','rotate'));
    else toast(err.message);
  }finally{busy=false;}
}
function csv(name,rows){
  const cells=rows.map(row=>row.map(value=>{
    let s=String(value??'');
    if(/^\s*[=+@-]/.test(s)) s="'"+s;
    return '"'+s.replaceAll('"','""')+'"';
  }).join(',')).join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\uFEFF'+cells],{type:'text/csv;charset=utf-8'}));
  a.download=`GymPulse-${mode}-${name}-${today}.csv`;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function nav(){
  const group=(name,items)=>`<div class="eyebrow">${name}</div><nav>${items.map(([p,i,t])=>`<button data-do="go" data-id="${p}" class="${p===page?'selected':''}">${icon(i,19)}${t}</button>`).join('')}</nav>`;
  $('#side').innerHTML=`<div class="brand"><svg viewBox="0 0 42 40" width="36" height="36" fill="currentColor"><path d="M2 23 13 5h10L12 23zm11 11L30 5h10L23 34zM0 29h13l-3 5H0zm28 5 6-10h7l-6 10z"/></svg><span>Gym<b>Pulse</b></span></div>
    ${group('Workspace',[['overview','home','Overview'],['members','users','Members'],['attendance','calendar','Attendance'],['floor','cube','3D gym floor']])}
    ${db.studio?group('Studio',StudioUI.nav):''}
    ${group('Insights',[['reports','bar','Reports']])}
    <div class="nav-foot">${btn('help','Quick guide','info','quiet')}<div class="profile">${avatar('Abdul Raheem')}<div><strong>Abdul Raheem</strong><br><small>Club admin</small></div></div></div>`;
  $('#bar').innerHTML=`<div class="bar-left">${ib('menu','Open menu','menu').replace('class="icon"','class="icon menu"')}<span class="crumb">Workspace</span><span class="line"></span><i class="dot green"></i><span class="online white">Local server</span></div>
   <div class="bar-right"><div class="date row">${icon('calendar',16)}${fmtDate(today,{weekday:'short',day:'numeric',month:'short',year:'numeric'})}</div>
   <div class="mode">${['demo','live'].map(m=>btn('mode',m==='demo'?'Demo':'Live','',m===mode?'active':'',m)).join('')}</div>
   <span class="line"></span>${ib('refresh','Refresh data','rotate')}<button class="bell icon" data-do="alerts" title="Renewal alerts" aria-label="Renewal alerts">${icon('bell',20)}${expiring.length?'<i class="dot"></i>':''}</button></div>`;
}
function resetList(){query='';offset=0;filter='All members';dateFilter='';}
function go(where){
  page=where;resetList();dialog.close();document.body.classList.remove('open');render();window.scrollTo(0,0);
}
function render(){
  floorView?.destroy();floorView=null;
  nav();
  const pages={overview,members:directory,attendance,floor:floorPage,reports};
  $('#main').innerHTML=pages[page]?pages[page]():StudioUI.page(page);
  if($('#scene')){
    const occupied=db.stations.map(s=>inside.find(v=>v.station===s));
    floorView=GymFloor($('#scene'),occupied,i=>{
      selected=i;
      if(page==='floor') updateStation();
      else go('floor');
    });
    if(!floorView.playing()){
      const button=$('[data-do=play]');
      button.innerHTML=icon('play');button.title='Play motion';button.setAttribute('aria-label',button.title);
    }
    if(page==='floor') updateStation();
  }
  if($('#list')) updateList();
}
function days(n){return Array.from({length:n},(_,i)=>dayShift(today,i-n+1));}
function points(values,width,height,pad=0,limit=0){
  const max=limit||Math.max(...values,1),min=limit?0:Math.min(...values,0);
  return values.map((value,i)=>[pad+i*width/(values.length-1),height+pad-(value-min)*height/(max-min)]);
}
function curve(points){
  let path='M'+points[0].join(',');
  points.slice(1).forEach(([x,y],i)=>{
    const [px,py]=points[i], mid=(px+x)/2;
    path+=` C${mid} ${py} ${mid} ${y} ${x} ${y}`;
  });
  return path;
}
function gradient(id,color){
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".32"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>`;
}
function metric(label,value,ico,color,footer,values){
  const path=curve(points(values,98,33,1));
  return `<article class="card metric" style="--tone:${color}"><div class="pair"><span class="badge">${icon(ico)}</span>${label}</div>
    <div class="number">${value}</div><small>${footer}</small>
    <svg class="spark" viewBox="0 0 100 40" aria-hidden="true">${gradient(ico,color)}<path d="${path} L99 40H1Z" fill="url(#${ico})"/><path d="${path}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/></svg></article>`;
}
function metrics(){
  const dates=days(10), countOn=d=>db.visits.filter(v=>v.arrival.startsWith(d)).length;
  const atTimes=Array.from({length:10},(_,i)=>new Date(Date.parse(db.now+'Z')-3600000*(9-i)).toISOString().slice(0,19));
  const arrivals=dates.map(countOn);
  const change=arrivals[9]-arrivals[8];
  return `<div class="metrics">
    ${metric('Total members',members.length,'users',palette[0],`<span class="green">+${members.filter(m=>m.joined>=dayShift(today,-6)).length}</span> in 7 days`,dates.map(d=>members.filter(m=>m.joined===d).length))}
    ${metric('In gym now',inside.length,'pulse',palette[3],`${inside.filter(v=>v.station).length} of 8 stations busy`,atTimes.map(t=>db.visits.filter(v=>v.arrival<=t&&(!v.departure||v.departure>t)).length))}
    ${metric('Check-ins today',arrivals[9],'calendar',palette[1],`<span class="${change>=0?'green':'orange'}">${change>0?'+':''}${change}</span> vs yesterday`,arrivals)}
    ${metric('Expiring soon',expiring.length,'clock',palette[4],'Next 7 days',days(10).map(d=>active.filter(m=>m.expires===dayShift(d,10)).length))}
  </div>`;
}
function chart(){
  const dates=days(period), values=dates.map(d=>db.visits.filter(v=>v.arrival.startsWith(d)).length);
  const total=values.reduce((a,b)=>a+b,0),max=Math.max(4,Math.ceil(Math.max(...values)/4)*4);
  const coords=points(values,302,152,28,max),path=curve(coords);
  return `<section class="card chart">
   <div class="card-head"><h2>Attendance</h2><select class="range" id="period" aria-label="Time period">${options([[7,'Last 7 days'],[14,'Last 14 days'],[30,'Last 30 days']],period)}</select></div>
   <div class="chart-total"><strong>${total}</strong><span class="muted">check-ins</span></div>
   <div class="plot"><svg viewBox="0 0 354 214" aria-label="Daily check-ins for ${period} days" role="img">
    ${gradient('area','#ff603b')}
    ${[0,1,2,3,4].map(i=>`<path stroke="#343840" stroke-dasharray="3 4" d="M28 ${28+i*38}h302"/><text x="0" y="${32+i*38}">${max-i*max/4}</text>`).join('')}
    <path d="${path}V180H28Z" fill="url(#area)"/><path d="${path}" stroke="#ff6843" stroke-width="3" stroke-linecap="round" fill="none"/>
    ${coords.map(([x,y],i)=>`<g class="hit" tabindex="0" aria-label="${dates[i]}, ${values[i]} visits">
      ${i%Math.ceil(period/7)===0?`<text x="${x}" y="204" text-anchor="middle">${fmtDate(dates[i],period===7?{weekday:'short'}:{day:'numeric',month:'short'})}</text>`:''}
      <circle cx="${x}" cy="${y}" r="${period===7||i===period-1?4:1}" stroke="#ff6843" stroke-width="2" fill="#17191d"/>
      <rect x="${x-151/(period-1)}" width="${302/(period-1)}" y="18" height="166" fill="transparent"/>
      <g class="tip" transform="translate(${Math.min(311,Math.max(38,x))} ${y-18})"><rect x="-38" y="-10" width="76" height="20" rx="5" fill="#404753"/><text text-anchor="middle" y="4" style="fill:white">${fmtDate(dates[i],{day:'numeric',month:'short'})} · ${values[i]}</text></g>
    </g>`).join('')}
   </svg></div></section>`;
}
function mix(){
  const counts=db.plans.map(p=>members.filter(m=>m.plan===p).length);
  let angle=0;
  const fill=counts.map((n,i)=>{let a=angle;angle+=360*n/(members.length||1);return `${palette[i]} ${a}deg ${angle}deg`;}).join(',');
  return `<section class="card"><div class="card-head"><h2>Membership plans</h2>${ib('go','Open members','arrow','members')}</div>
    <div class="mix"><div class="donut" style="background:${members.length?'conic-gradient('+fill+')':'#2f343d'}"><div><b>${members.length}</b><small>Members</small></div></div>
    <div class="grow stack">${db.plans.map((p,i)=>`<div class="between"><span class="row"><i class="dot" style="color:${palette[i]}"></i>${p}</span><strong>${counts[i]}</strong></div>`).join('')}</div></div></section>`;
}
function floorCard(full=false){
  return `<section class="card floor"><div class="card-head"><h2>3D gym floor <span class="pill"><i class="dot"></i>${inside.length} inside</span></h2>
   ${full?btn('checkin','Check in','enter','minor'):ib('go','Explore 3D floor','expand','floor')}</div>
   <div class="scene"><canvas aria-label="Interactive gym model. Drag to rotate or choose a station from the 3D gym floor page." id="scene"></canvas>
   <div class="controls">${ib('zoom','Zoom out','minus','-1')}${ib('zoom','Zoom in','plus','1')}${ib('reset','Reset camera','rotate')}${ib('play','Pause motion','pause')}</div>
   <div class="hint">Drag to rotate ${icon('rotate',13)}</div></div>
   ${full?'<div id="station-detail" class="details"></div>':''}</section>`;
}
function person(key,details=true){
  const m=byId.get(key);
  return `<div class="pair">${avatar(m.name)}<div><strong>${esc(m.name)}</strong>${details?`<small>${esc(key)}</small>`:''}</div></div>`;
}
function overview(){
  return title('Club overview',mode==='demo'?'Explore your gym with sample data.':'Live member records on this computer.',
    btn('checkin','Check in','enter')+btn('add','Add member','plus','primary'))+metrics()+
    `<div class="split">${floorCard()}${chart()}</div>
    <div class="split"><section class="card summary"><div class="card-head"><h2>Recent check-ins</h2>${btn('go','View all','','link','attendance')}</div>
    ${db.visits.length?table(['Member','Station','Time','Status'],db.visits.slice(0,5).map(v=>[person(v.member_id,false),esc(v.station||'Open floor'),(v.arrival.startsWith(today)?'':fmtDate(v.arrival,{day:'numeric',month:'short'})+' · ')+time(v.arrival),v.departure?badge('Left','out'):badge('In gym')])):empty('Check-ins will appear here.')}</section>${mix()}</div>`;
}
function floorPage(){
  return title('3D gym floor','Drag to rotate. Pick a station to assign a member or inspect the exercise.',btn('go','Attendance','calendar','','attendance'))+
    `<div class="fullfloor">${floorCard(true)}<section class="card pad"><div class="between"><h2>Stations</h2><small>${8-inside.filter(v=>v.station).length} available</small></div><br><div class="stack stations" id="stations"></div></section></div>`;
}
function updateStation(){
  const current=db.stations[selected], v=inside.find(row=>row.station===current);
  floorView.select(selected);
  $('#stations').innerHTML=db.stations.map((s,i)=>{
    const visit=inside.find(row=>row.station===s);
    return `<button class="station ${selected===i?'selected':''}" data-do="select" data-id="${i}">
    <span class="mark ${visit?'':'free'}">${icon(i<4?'pulse':'dumbbell')}</span>
    <span class="grow">${s}<small>${visit?esc(byId.get(visit.member_id).name):'Available'}</small></span>${icon('right',16)}</button>`;
  }).join('');
  $('#station-detail').innerHTML=`<div class="break"><h3>${current} · ${['Run','Run','Cycle','Cycle','Press','Squat','Push-ups','Push-ups'][selected]}</h3>
    <p class="sub">${v?esc(byId.get(v.member_id).name)+' · Checked in at '+time(v.arrival):'Available for a member'}</p></div>
    <div class="actions">${btn('focus','Focus','expand','minor')}
    ${v?btn('release','Release','','minor',v.member_id):btn('assign','Assign member','plus','primary minor')}</div>`;
}
function directory(){
  return title('Members',`${active.length} active · ${expiring.length} expiring in 7 days · ${members.length-active.length} expired`,
      btn('import','Import JSON','upload')+btn('add','Add member','plus','primary'))+
    `<section class="card"><div class="toolbar">
    <input id="query" type="search" aria-label="Search members" placeholder="Search by name or ID" value="${esc(query)}">
    <select id="filter" aria-label="Membership status">${options(['All members','Active','Expiring soon','Expired','Archived',...db.plans],filter)}</select>
    ${btn('export','CSV','download','','members')}</div><div id="list"></div></section>`;
}
function attendance(){
  return title('Attendance',`${inside.length} in the gym right now · ${db.visits.filter(v=>v.arrival.startsWith(today)).length} check-ins today`,btn('go','3D gym floor','cube','','floor')+btn('checkin','Check in','enter','primary'))+
    `<section class="card"><div class="toolbar"><input type="search" id="query" placeholder="Search by name or ID" aria-label="Search visits" value="${esc(query)}">
    <input id="day" type="date" value="${dateFilter}" aria-label="Arrival date">
    <select id="filter" aria-label="Visit status">${options(['All visits','In gym','Checked out'],filter)}</select>
    ${btn('export','CSV','download','','visits')}</div><div id="list"></div></section>`;
}
function filtered(){
  const match=m=>(m.name+' '+m.member_id).toLowerCase().includes(query.trim().toLowerCase());
  if(page==='attendance') return db.visits.filter(v=>match(byId.get(v.member_id))&&v.arrival.startsWith(dateFilter)
    &&(filter==='In gym'?!v.departure:filter==='Checked out'?v.departure:true));
  return db.members.filter(m=>match(m)&&(filter==='Archived'?m.archived:!m.archived&&(
    filter==='Active'?m.expires>today:filter==='Expiring soon'?expiring.includes(m):
    filter==='Expired'?m.expires<=today:db.plans.includes(filter)?m.plan===filter:true)));
}
function updateList(){
  const data=filtered(),isMember=page==='members';
  if(!data.length){$('#list').innerHTML=empty(isMember?'No matching members.':'No matching visits.',isMember?btn('add','Add member','plus'):btn('checkin','Check in','enter'));return;}
  if(offset>=data.length) offset=0;
  const rows=data.slice(offset,offset+10);
  const html=isMember?table(['Member','Plan','Renewal date','Status','Actions'],rows.map(m=>[
    person(m.member_id),esc(m.plan),fmtDate(m.expires),
    m.archived?badge('Archived','out'):m.expires<=today?badge('Expired','expired'):expiring.includes(m)?badge('Due soon','pending'):badge('Active'),
    m.archived?btn('restore','Restore','','minor',m.member_id):`<div class="actions" style="justify-content:flex-end">${at.has(m.member_id)?btn('checkout','Check out','','minor',m.member_id):m.expires>today?btn('checkin','Check in','','minor',m.member_id):''}${btn('edit','Manage','','minor',m.member_id)}</div>`
  ])):table(['Member','Arrival','Station','Departure','Actions'],rows.map(v=>[
    person(v.member_id),fmtDate(v.arrival)+' · '+time(v.arrival),esc(v.station||'Open floor'),
    v.departure?fmtDate(v.departure)+' · '+time(v.departure):badge('In gym'),
    v.departure?'—':btn('move','Move','','minor',v.member_id)+' '+btn('checkout','Check out','','minor',v.member_id)
  ]));
  $('#list').innerHTML=html+`<div class="pager"><small>${offset+1}–${offset+rows.length} of ${data.length}</small>${offset?ib('previous','Previous page','left'):''}${offset+10<data.length?ib('next','Next page','right'):''}</div>`;
}
function reports(){
  const list=[['members','Members','All memberships, including archived records'],['visits','Attendance','Entry, exit and last station for each visit']];
  if(db.studio) list.push(['payments','Payments','Payment history in PKR'],['bookings','Class roster','Class bookings with member IDs']);
  return title('Reports','Export local records as CSV files. Keep personal data off GitHub.')+
    `<div class="split">${chart()}${mix()}</div><div class="grid">${list.map(([key,label,desc])=>`<section class="card pad stack"><h2>${label}</h2><p class="muted">${desc}</p>${btn('export','Export CSV','download','',key)}</section>`).join('')}</div>`;
}
function exportRows(key){
  let data=$('#list')?filtered():(db[key]||db.studio[key]);
  if(!data.length) return toast('No records to export.');
  if(key==='bookings') data=data.map(row=>({...row,...db.studio.classes.find(c=>c.id===row.class_id)}));
  if(key!=='members') data=data.map(row=>({...row,name:byId.get(row.member_id).name}));
  csv(key,[Object.keys(data[0]),...data.map(row=>Object.values(row))]);
}
function people(list){
  return [['','Select a member'],...list.map(m=>[m.member_id,`${m.name} · ${m.member_id}`])];
}
function addEdit(key){
  const m=byId.get(key);
  let n=db.members.length+1;
  while(byId.has('M'+String(n).padStart(3,'0'))) n++;
  popup(m?'Manage '+key:'Add member',
    (m?'':field('Member ID','member_id','M'+String(n).padStart(3,'0'),'text','pattern="[A-Za-z0-9_\\-]+"'))+
    field('Full name','name',m?.name)+select('Membership plan','plan',db.plans,m?.plan)+
    (m?`<p>Next renewal · ${fmtDate(m.expires)}<br><small>Changing the plan keeps this date. Renew to add time.</small></p>
    <div class="row">${btn('renew','Renew','calendar','minor',key)}${btn('archive','Archive','','quiet',key)}</div>`:'<small>Membership starts today. Payment is recorded separately.</small>'),
    data=>send(m?'edit':'register',m?{...data,member_id:key}:data,m?'Member updated.':'Member added.'),m?'Save changes':'Add member');
}
function visit(key,moving=false){
  const list=active.filter(m=>!at.has(m.member_id));
  if(!moving&&!list.length) return popup('Check in',empty('No active members waiting to check in.',btn('add','Add member','plus')));
  const free=db.stations.filter(s=>!inside.some(v=>v.station===s&&v.member_id!==key));
  popup(moving?'Move member':'Check in', (moving?person(key):select('Member','member_id',people(list),key))+
    select('Station','station',[['open','Open floor'],...free],at.get(key)),
    data=>send(moving?'move':'checkin',{member_id:moving?key:data.member_id,station:data.station==='open'?'':data.station},moving?'Station updated.':'Checked in.'));
}
function assign(){
  const station=db.stations[selected];
  if(!active.length) return popup('Assign member',empty('Add or renew an active member first.',btn('go','Members','users','','members')));
  popup(station,select('Member','member_id',people(active))+'<p>This checks the member in or moves them from their current station.</p>',
    data=>send(at.has(data.member_id)?'move':'checkin',{...data,station},'Station assigned.'),'Assign');
}
function confirmAction(heading,message,action,key,button){
  popup(heading,`<p>${esc(message)}</p>`,()=>send(action,{member_id:key},'Updated.'),button);
}
function importFile(){
  popup('Import Week 3 members',`<p>Choose your old members.json. Imported plans start today in ${mode} mode. A duplicate ID cancels the whole import.</p>
    <label>JSON file<input type="file" name="file" required accept=".json,application/json"></label>`,
    async ({file})=>{
      if(file.size>900000) throw new Error('Choose a file under 900 KB.');
      const records=JSON.parse(await file.text());
      await send('import',{records},'Members imported.');
    },'Import');
}
document.addEventListener('click',event=>{
  const b=event.target.closest('[data-do]');
  if(!b||busy)return;
  const {do:act,id:key}=b.dataset;
  const m=byId?.get(key);
  switch(act){
    case 'menu': document.body.classList.toggle('open');break;
    case 'go': go(key);break;
    case 'close':dialog.close();break;
    case 'refresh':send('state',{},'Data refreshed.');break;
    case 'mode':if(key!==mode) send('state',{},key==='live'?'Live · local records':'Demo · sample records',key);break;
    case 'play':{
      const playing=floorView.toggle();
      b.innerHTML=icon(playing?'pause':'play');b.title=playing?'Pause motion':'Play motion';b.setAttribute('aria-label',b.title);break;}
    case 'reset':floorView.reset();break;
    case 'focus':floorView.focus(selected);break;
    case 'zoom':floorView.zoom(Number(key));break;
    case 'select':selected=Number(key);updateStation();break;
    case 'assign':assign();break;
    case 'release':send('move',{member_id:key,station:''},'Moved to open floor.');break;
    case 'alerts':go('members');filter='Expiring soon';$('#filter').value=filter;updateList();break;
    case 'add':addEdit();break;
    case 'edit':addEdit(key);break;
    case 'renew':
      popup('Renew membership',person(key)+select('Add a term','plan',db.plans,m.plan)+
        '<p>Extends from today or the current renewal date, whichever is later. This only adds time.</p>'+
        (db.studio?btn('pay','Record a paid renewal','card','minor',key):''),
        data=>send('renew',{...data,member_id:key},'Membership extended.'),'Extend only');break;
    case 'archive':confirmAction('Archive member?',m.name+' will leave the active directory. Records are kept.','archive',key,'Archive');break;
    case 'restore':send('restore',{member_id:key},'Member restored.');break;
    case 'checkin':visit(key);break;
    case 'move':visit(key,true);break;
    case 'checkout':confirmAction('Check out?',m.name+' will leave the gym and release their station.','checkout',key,'Check out');break;
    case 'import':importFile();break;
    case 'export':exportRows(key);break;
    case 'next':offset+=10;updateList();break;
    case 'previous':offset=Math.max(0,offset-10);updateList();break;
    case 'help':
      document.body.classList.remove('open');
      popup('Quick guide',`<h3>01 · Choose a workspace</h3><p>Demo uses fictional members. Live starts empty. Each mode saves to its own local database.</p>
      <h3>02 · Add and check in</h3><p>Open Members to register someone, import a Week 3 JSON file or extend a plan. A plan expires at the start of its renewal date.</p>
      <h3>03 · Explore the floor</h3><p>Drag to rotate. Select a station, then assign someone. Moving to the open floor releases equipment. Check out from Attendance.</p>
      <h3>04 · Keep records private</h3><p>Use Reports to export CSV. Back up the data folder with the app closed. This is a single-user local lab project.</p>`);break;
    default:if(db.studio) StudioUI.handle(act,key);
  }
});
document.addEventListener('input',event=>{
  const target=event.target;
  if(target.id==='query')query=target.value;
  else if(target.id==='filter')filter=target.value;
  else if(target.id==='day')dateFilter=target.value;
  else if(target.id==='period'){period=Number(target.value);$('.chart').outerHTML=chart();return;}
  else return;
  offset=0;updateList();
});
send();
