'use strict';
// GymPulse calls these three entry points only when the studio folder is installed.
const StudioUI = (() => {
  const nav=[['payments','card','Payments'],['trainers','coach','Trainers'],['classes','calendar','Classes'],['workouts','dumbbell','Workouts']];
  const cash=n=>'PKR '+n.toLocaleString('en-US');
  const coach=id=>esc(db.studio.trainers.find(t=>t.id===id).name);
  const trainerOptions=()=>select('Trainer','trainer',db.studio.trainers.map(t=>[t.id,t.name]));
  const submit=(action,message,extra={})=>data=>send('studio.'+action,{...data,...extra},message);
  const trainerBtn=()=>btn('trainer','Add trainer','plus','primary');
  const roster=id=>db.studio.bookings.filter(b=>b.class_id===id);
  const eventById=id=>db.studio.classes.find(c=>c.id===Number(id));
  const events=()=>db.studio.classes.filter(c=>!c.cancelled&&c.ends>db.now);
  function payments(){
    const records=db.studio.payments;
    const total=records.filter(p=>p.paid.startsWith(today.slice(0,7))).reduce((sum,p)=>sum+p.amount,0);
    return title('Payments','Local payment log · Amounts in Pakistani rupees',
      btn('export','CSV','download','','payments')+btn('pay','Record payment','plus','primary'))+
      `<section class="card"><div class="card-head"><div><div class="eyebrow">Collected this month</div>
      <div class="number">${cash(total)}</div></div>${badge(records.length+' receipts','out')}</div>
      ${records.length?table(['Receipt','Member','Paid on','Method','Plan','Total',''],records.map(p=>[
        '#'+p.id,person(p.member_id),fmtDate(p.paid),esc(p.method),esc(p.plan)+(p.renewed?' · Renewal':''),cash(p.amount),
        btn('receipt','Receipt','','minor',p.id)])):empty('No payments have been recorded.')}</section>`;
  }
  function receipt(id){
    const p=db.studio.payments.find(p=>p.id===Number(id));
    popup('GymPulse · Receipt #'+p.id,`<div class="stack ticket">
      ${mode==='demo'?badge('Demo receipt · sample data','pending'):''}
      <strong>${cash(p.amount)}</strong><div class="rule"></div>
      ${[['Member',byId.get(p.member_id).name],['ID',p.member_id],['Date',fmtDate(p.paid)+' · '+time(p.paid)],['Plan',p.plan],
         ['Payment',p.method],['Term added',p.renewed?'Yes':'No']].map(([a,b])=>`<div class="between"><small>${a}</small><b class="break">${esc(b)}</b></div>`).join('')}
      <div class="rule"></div><small>Local bookkeeping record. No transaction was processed online.</small>
      ${btn('print','Print / Save PDF','download','primary')}</div>`);
  }
  function payment(key){
    if(!members.length)return popup('Record payment',empty('Register a member first.',btn('add','Add member','plus')));
    const m=byId.get(key)||members[0];
    popup('Record payment',
      select('Member','member_id',people(members),m.member_id)+select('Plan','plan',db.plans,m.plan)+
      field('Amount received (PKR)','amount','','number','min="1" max="10000000" step="1"')+
      select('Payment method','method',['Cash','Card','Bank transfer'])+
      `<label class="check"><input type="checkbox" name="renew" value="yes" ${key?'checked':''}>Extend membership by one term</label>
       <small>Leave unchecked for a new registration. Only record money already received.</small>`,
      submit('pay','Payment recorded.'),'Record');
    const form=$('dialog form');
    form.elements.member_id.onchange=e=>{
      const m=byId.get(e.target.value);
      if(m) form.elements.plan.value=m.plan;
    };
  }
  function trainers(){
    const all=db.studio.trainers;
    return title('Trainers','Manage coaching assignments and upcoming classes.',trainerBtn())+
      `<div class="grid">${all.map(t=>{
        const count=events().filter(c=>c.trainer===t.id).length;
        const jobs=db.studio.workouts.filter(w=>w.trainer===t.id&&!w.done).length;
        return `<section class="card pad stack"><div class="pair">${avatar(t.name)}<div class="break"><h2>${esc(t.name)}</h2><p class="sub">${esc(t.specialty)}</p></div></div>
          <div class="rule"></div><div class="between"><span class="muted">Scheduled classes</span>${count}</div>
          <div class="between"><span class="muted">Pending workouts</span>${jobs}</div>
          ${btn('schedule','Schedule class','calendar','',t.id)}</section>`;
      }).join('')||empty('Add a trainer to start scheduling.')}</div>`;
  }
  function schedule(key){
    if(!db.studio.trainers.length)return popup('Schedule a class',empty('Add a trainer first.',trainerBtn()));
    popup('Schedule a class',field('Class name','title')+trainerOptions()+
      field('Starts · local time','starts',dayShift(today,1)+'T09:00','datetime-local')+
      field('Duration (minutes)','minutes','45','number','min="1" max="240"')+
      field('Capacity','capacity','10','number','min="1" max="100"'),submit('schedule','Class scheduled.'),'Schedule');
    if(key)$('dialog [name=trainer]').value=key;
  }
  function classes(){
    const items=[...events(),...db.studio.classes.filter(c=>c.cancelled||c.ends<=db.now).reverse()];
    return title('Classes','Schedule group training and reserve seats.',btn('schedule','Schedule class','plus','primary'))+
      `<div class="grid">${items.map(c=>{
        const count=roster(c.id).length,open=!c.cancelled&&c.starts>db.now;
        const tag=c.cancelled?'Cancelled':c.ends<=db.now?'Finished':!open?'In progress':count===c.capacity?'Full':'Upcoming';
        return `<article class="card pad stack"><div class="between"><span class="muted">${fmtDate(c.starts)}</span>
         ${badge(tag,open?'':'out')}</div><h2 class="break">${esc(c.title)}</h2>
         <div class="pair break">${icon('coach')}${coach(c.trainer)}</div>
         <div class="pair">${icon('clock')}${time(c.starts)} – ${time(c.ends)} ${c.starts.slice(0,10)!==c.ends.slice(0,10)?'(+1 day)':''}</div>
         <div class="rule"></div><div class="between"><small>${count} / ${c.capacity} seats</small>${btn('roster',open?'Manage':'Roster','','minor',c.id)}</div></article>`;
      }).join('')||empty('Schedule your first class.')}</div>`;
  }
  function manage(id){
    const c=eventById(id), open=!c.cancelled&&c.starts>db.now;
    const booked=roster(c.id).map(b=>b.member_id);
    const free=active.filter(m=>!booked.includes(m.member_id)&&m.expires>c.starts.slice(0,10));
    const allow=open&&booked.length<c.capacity&&free.length;
    popup(c.title,`<p>${booked.length} of ${c.capacity} seats · ${fmtDate(c.starts)} at ${time(c.starts)}</p>
       ${booked.map(key=>`<div class="between">${person(key)}${open?btn('unbook','Remove','','minor',key):''}</div>`).join('')}
       ${open?`<div class="rule"></div>${allow?select('Add an eligible member','member_id',people(free)):'<small>No seats or eligible members available.</small>'}
        ${btn('cancelClass','Cancel class','','quiet',id)}`:''}`,
       allow?submit('book','Seat reserved.',{id}):null,'Reserve seat');
    dialog.dataset.classId=id;
  }
  function workouts(){
    return title('Workouts','Assign individual training sessions and track completion.',btn('workout','Assign workout','plus','primary'))+
      `<div class="grid">${db.studio.workouts.map(w=>`<section class="card pad stack">
        <div class="between">${person(w.member_id)}${w.done?badge('Completed'):badge('Pending','pending')}</div>
        <div class="rule"></div><h2 class="break">${esc(w.title)}</h2>
        <p class="pre">${esc(w.exercises)}</p><small class="break">${coach(w.trainer)} · ${fmtDate(w.created)}</small>
        ${w.done?`<small>Completed ${fmtDate(w.done)}</small>`:btn('complete','Mark complete','check','',w.id)}
        </section>`).join('')||empty('No sessions assigned yet.')}</div>`;
  }
  function handle(act,key){
    switch(act){
      case 'pay':payment(key);break;
      case 'receipt':receipt(key);break;
      case 'print':window.print();break;
      case 'trainer':popup('Add trainer',field('Name','name')+field('Specialty','specialty'),submit('trainer','Trainer added.'));break;
      case 'schedule':schedule(key);break;
      case 'roster':manage(key);break;
      case 'unbook':send('studio.remove',{id:dialog.dataset.classId,member_id:key},'Seat released.');break;
      case 'cancelClass':popup('Cancel class?',`<p>${esc(eventById(key).title)} will close for all members. The roster will stay on file.</p>`,submit('cancel','Class cancelled.',{id:key}),'Cancel class');break;
      case 'workout':
        if(!active.length)return popup('Assign workout',empty('Add an active member first.',btn('add','Add member','plus')));
        if(!db.studio.trainers.length)return popup('Assign workout',empty('Add a trainer first.',trainerBtn()));
        popup('Assign workout',select('Member','member_id',people(active))+trainerOptions()+field('Workout title','title')+
          '<label>Exercises and sets<textarea required name="exercises" maxlength="500" placeholder="One exercise per line"></textarea></label>',
          submit('workout','Workout assigned.'),'Assign');break;
      case 'complete':send('studio.complete',{id:key},'Workout complete.');break;
    }
  }
  return {nav,handle,page:name=>({trainers,payments,classes,workouts})[name]()};
})();
