import {plans,getStatus,rehydrate} from './model.mjs';
const $=s=>document.querySelector(s);
const KEY='hangugo-plan-v1';
const save=(key,value)=>{try{localStorage.setItem(key,value)}catch{}};
const load=key=>{try{return localStorage.getItem(key)}catch{return null}};
const labels={matched:'Group ready',forming:'Group forming',waitlisted:'On the waitlist',confirmed:'Attendance confirmed',checkedIn:'Checked in'};
const groups={exchange:'Exchange',local:'Local'};
const role=$('#role'), dialog=$('#dialog');
let active=rehydrate(load(KEY)), category='All';
role.value=active?.role||(load('hangugo-role')==='local'?'local':'exchange');
const getPlan=id=>plans.find(p=>p.id===id);
const header=p=>`<div class="poster ${p.color}" data-mark="${p.mark}" aria-hidden="true"><span class="tag">${p.category}</span></div>`;
const meta=p=>`${p.district} · ${p.day} · ${p.time}`;
function list(){
  $('#filters').innerHTML=['All','Art','Food','Walks'].map(c=>`<button class="chip" type="button" data-filter="${c}" aria-pressed="${category===c}">${c==='All'?'All plans':c}</button>`).join('');
  $('#events').innerHTML=plans.filter(p=>category==='All'||p.category===category).map(p=>{
    const s=getStatus(p,role.value);
    const seat={matched:'One spot left for you',forming:'Group forming',waitlisted:'Waitlist open'}[s.state];
    return `<article class="card">${header(p)}<h3>${p.title}</h3><div class="meta">${meta(p)}</div><div class="card-footer"><span class="seats">${p.price} · ${seat}</span><button class="button subtle" data-open="${p.id}">View plan <svg class="arrow" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9l6-6M4 3h5v5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button></div></article>`;
  }).join('');
}
const roster=(members)=>`<div class="people">${members.map(m=>`<div class="person"><span>${m.name.slice(0,2).toUpperCase()}</span><div><strong>${m.name}</strong><small>${groups[m.role]} · ${m.interest}</small></div></div>`).join('')}</div>`;
const groupCount=c=>`${c.local}/2 local · ${c.exchange}/2 exchange`;
function info(p){
  const s=getStatus(p,role.value);
  const same=active?.id===p.id;
  const button=same?'See my plan':s.state==='waitlisted'?'Join the waitlist':'Join this plan';
  $('#detail').innerHTML=`<div class="modal">${header(p)}<h2 id="dialogTitle">${p.title}</h2><div class="meta">${meta(p)} · ${p.price}</div><p>${p.details}</p><div class="pill">Public meetup · ${p.place}</div><p class="note">Example participants · ${groupCount(s.counts)}${s.state==='waitlisted'?' in the current group':' with you'}</p>${roster(s.members)}<div class="prompt"><strong>Icebreaker</strong><br>${p.prompt}</div><div class="actions"><button class="button dark" ${same?'data-see':`data-join="${p.id}"`} ${active&&!same?'disabled':''}>${button}</button>${p.source?`<a class="button subtle" href="${p.source}">Official event <svg class="arrow" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9l6-6M4 3h5v5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></a>`:''}</div>${active&&!same?'<p class="note">Leave your current plan before joining another.</p>':''}</div>`;
  if(!dialog.open) dialog.showModal();
}
function summary(){
  $('#count').hidden=!active;
  if(!active){$('#summary').innerHTML='<div class="state"><h3>No plan yet.</h3><p>Pick a plan above to see your group here.</p><div class="actions"><a class="button subtle" href="#content">Explore plans</a></div></div>';return;}
  const p=getPlan(active.id),s=getStatus(p,active.role);
  const descriptions={matched:'Four spots are filled. Confirm that you can make it.',forming:'We’ll need another student before the group is ready. The demo won’t notify anyone.',waitlisted:'Your cohort’s spots are full. Join another plan, or try again when a spot opens.',confirmed:'This is the group’s meeting point. Check in when you arrive (simulated here).',checkedIn:'You’ve completed the demo check-in. If you’d like to meet again, opt in below. No contact information is shared.'};
  $('#summary').innerHTML=`<div class="state"><div class="state-label">${labels[active.stage]}</div><h3>${p.title}</h3><div class="meta">${meta(p)} · ${p.place}</div><p>${descriptions[active.stage]}</p><div class="pill">${groupCount(s.counts)}</div>${active.stage==='waitlisted'?'':roster(s.members)}${s.state==='matched'?`<div class="prompt"><strong>Icebreaker</strong><br>${p.prompt}</div>`:''}<div class="actions">${active.stage==='matched'?'<button class="button dark" data-action="confirm">Confirm attendance</button>':''}${active.stage==='confirmed'?'<button class="button dark" data-action="check">Simulate check-in</button>':''}${active.stage==='checkedIn'?`<button class="button subtle" data-action="reconnect" aria-pressed="${!!active.reconnect}">${active.reconnect?'Opted in · Undo':'Open to meeting again'}</button>`:''}<button class="text-button" data-action="leave">${active.stage==='waitlisted'?'Leave waitlist':'Leave plan'}</button></div></div>`;
}
function savePlan(){save(KEY,JSON.stringify(active));list();summary();}
function seePlan(){if(dialog.open)dialog.close();location.hash='plan';$('#plan').scrollIntoView();$('#plan h2').setAttribute('tabindex','-1');$('#plan h2').focus({preventScroll:true});}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.hasAttribute('data-close'))dialog.close();
  if(b.dataset.filter){category=b.dataset.filter;list();$('#filters').querySelector(`[data-filter="${category}"]`).focus();}
  if(b.dataset.open)info(getPlan(b.dataset.open));
  if(b.hasAttribute('data-see'))seePlan();
  if(b.dataset.join&&!active){const p=getPlan(b.dataset.join),r=role.value;active={id:p.id,role:r,stage:getStatus(p,r).state};savePlan();seePlan();}
  if(b.dataset.action&&active){
    if(b.dataset.action==='leave')active=null;
    else if(b.dataset.action==='confirm'&&active.stage==='matched')active.stage='confirmed';
    else if(b.dataset.action==='check'&&active.stage==='confirmed')active.stage='checkedIn';
    else if(b.dataset.action==='reconnect'&&active.stage==='checkedIn')active.reconnect=!active.reconnect;
    savePlan();
    const next=$('#summary button');if(next)next.focus();else $('#summary a')?.focus();
  }
});
role.addEventListener('change',()=>{save('hangugo-role',role.value);list();});
list();summary();
