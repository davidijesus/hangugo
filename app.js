import {plans,getStatus,rehydrate} from './model.mjs';
import {translate, staticText, ariaText} from './i18n.mjs';
const $=s=>document.querySelector(s);
const KEY='hangugo-plan-v1';
const save=(key,value)=>{try{localStorage.setItem(key,value)}catch{}};
const load=key=>{try{return localStorage.getItem(key)}catch{return null}};
const labels=()=>({matched:tr("Group ready"),forming:tr("Group forming"),waitlisted:tr("On the waitlist"),confirmed:tr("Attendance confirmed"),checkedIn:tr("Checked in")});
const groups=()=>({exchange:tr("Exchange"),local:tr("Local")});
const role=$('#role'), dialog=$('#dialog');
let active=rehydrate(load(KEY)), category='All';
let openPlanId=null;
const language=$('#language');
const requestedLanguage=new URLSearchParams(location.search).get('lang');
let locale=['en','ko'].includes(requestedLanguage)?requestedLanguage:(load('hangugo-language')==='ko'?'ko':'en');
const tr=message=>translate(locale,message);
function applyLanguage(){
  document.documentElement.lang=locale;
  document.title=tr('Hangugo · Seoul, together');
  language.lang=locale==='ko'?'en':'ko';
  language.textContent=locale==='ko'?'English':'한국어';
  language.setAttribute('aria-label',locale==='ko'?'영어로 전환':'Switch to Korean');
  document.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=tr(staticText[Number(el.dataset.i18n)]);});
  document.querySelectorAll('[data-i18n-aria]').forEach(el=>{el.setAttribute('aria-label',tr(ariaText[Number(el.dataset.i18n)]));});
}

role.value=active?.role||(load('hangugo-role')==='local'?'local':'exchange');
const getPlan=id=>plans.find(p=>p.id===id);
const header=p=>`<div class="poster ${p.color}" data-mark="${p.mark}" aria-hidden="true"><span class="tag">${tr(p.category)}</span></div>`;
const meta=p=>`${tr(p.district)} · ${tr(p.day)} · ${tr(p.time)}`;
function list(){
  $('#filters').innerHTML=['All','Art','Food','Walks'].map(c=>`<button class="chip" type="button" data-filter="${c}" aria-pressed="${category===c}">${c==='All'?tr("All plans"):tr(c)}</button>`).join('');
  $('#events').innerHTML=plans.filter(p=>category==='All'||p.category===category).map(p=>{
    const s=getStatus(p,role.value);
    const seat={matched:tr("One spot left for you"),forming:tr("Group forming"),waitlisted:tr("Waitlist open")}[s.state];
    return `<article class="card">${header(p)}<h3>${tr(p.title)}</h3><div class="meta">${meta(p)}</div><div class="card-footer"><span class="seats">${tr(p.price)} · ${seat}</span><button class="button subtle" data-open="${p.id}">${tr("View plan")} <svg class="arrow" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9l6-6M4 3h5v5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button></div></article>`;
  }).join('');
}
const roster=(members)=>`<div class="people">${members.map(m=>`<div class="person"><span>${m.name.slice(0,2).toUpperCase()}</span><div><strong>${tr(m.name)}</strong><small>${groups()[m.role]} · ${tr(m.interest)}</small></div></div>`).join('')}</div>`;
const groupCount=c=>locale==='ko'?`한국 학생 ${c.local}/2명 · 교환학생 ${c.exchange}/2명`:`${c.local}/2 local · ${c.exchange}/2 exchange`;
function info(p){
  openPlanId=p.id;
  const s=getStatus(p,role.value);
  const same=active?.id===p.id;
  const button=same?tr("See my plan"):s.state==='waitlisted'?tr("Join the waitlist"):tr("Join this plan");
  $('#detail').innerHTML=`<div class="modal">${header(p)}<h2 id="dialogTitle">${tr(p.title)}</h2><div class="meta">${meta(p)} · ${tr(p.price)}</div><p>${tr(p.details)}</p><div class="pill">${tr("Public meetup")} · ${tr(p.place)}</div><p class="note">${tr("Example participants")} · ${groupCount(s.counts)}${s.state==='waitlisted'?tr(" in the current group"):tr(" with you")}</p>${roster(s.members)}<div class="prompt"><strong>${tr("Icebreaker")}</strong><br>${tr(p.prompt)}</div><div class="actions"><button class="button dark" ${same?'data-see':`data-join="${p.id}"`} ${active&&!same?'disabled':''}>${button}</button>${p.source?`<a class="button subtle" href="${p.source}">${tr("Official event")} <svg class="arrow" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9l6-6M4 3h5v5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></a>`:''}</div>${active&&!same?`<p class="note">${tr('Leave your current plan before joining another.')}</p>`:''}</div>`;
  if(!dialog.open) dialog.showModal();
}
function summary(){
  $('#count').hidden=!active;
  if(!active){$('#summary').innerHTML=`<div class="state"><h3>${tr('No plan yet.')}</h3><p>${tr('Pick a plan above to see your group here.')}</p><div class="actions"><a class="button subtle" href="#content">${tr('Explore plans')}</a></div></div>`;return;}
  const p=getPlan(active.id),s=getStatus(p,active.role);
  const descriptions={matched:tr("Four spots are filled. Confirm that you can make it."),forming:tr("We\u2019ll need another student before the group is ready. The demo won\u2019t notify anyone."),waitlisted:tr("Your cohort\u2019s spots are full. Join another plan, or try again when a spot opens."),confirmed:tr("This is the group\u2019s meeting point. Check in when you arrive (simulated here)."),checkedIn:tr("You\u2019ve completed the demo check-in. If you\u2019d like to meet again, opt in below. No contact information is shared.")};
  $('#summary').innerHTML=`<div class="state"><div class="state-label">${labels()[active.stage]}</div><h3>${tr(p.title)}</h3><div class="meta">${meta(p)} · ${tr(p.place)}</div><p>${descriptions[active.stage]}</p><div class="pill">${groupCount(s.counts)}</div>${active.stage==='waitlisted'?'':roster(s.members)}${s.state==='matched'?`<div class="prompt"><strong>${tr("Icebreaker")}</strong><br>${tr(p.prompt)}</div>`:''}<div class="actions">${active.stage==='matched'?`<button class="button dark" data-action="confirm">${tr("Confirm attendance")}</button>`:''}${active.stage==='confirmed'?`<button class="button dark" data-action="check">${tr("Simulate check-in")}</button>`:''}${active.stage==='checkedIn'?`<button class="button subtle" data-action="reconnect" aria-pressed="${!!active.reconnect}">${active.reconnect?tr("Opted in \u00b7 Undo"):tr("Open to meeting again")}</button>`:''}<button class="text-button" data-action="leave">${active.stage==='waitlisted'?tr("Leave waitlist"):tr("Leave plan")}</button></div></div>`;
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
language.addEventListener('click',()=>{
  locale=locale==='ko'?'en':'ko';
  save('hangugo-language',locale);
  const url=new URL(location.href);
  url.searchParams.set('lang',locale);
  history.replaceState(null,'',url);
  applyLanguage();
  list();
  summary();
  if(dialog.open&&openPlanId)info(getPlan(openPlanId));
});
applyLanguage();
list();summary();
