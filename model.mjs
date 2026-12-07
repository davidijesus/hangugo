const sample = (name,role,interest) => ({name,role,interest});
const local = 'local', exchange = 'exchange';
const ji=sample('Jiwon',local,'Street photography'), min=sample('Minseo',local,'Live music'), hy=sample('Hyun',local,'Hidden cafés');
const al=sample('Alex',exchange,'City walks'), emi=sample('Emi',exchange,'Illustration'), lea=sample('Lea',exchange,'Night photography');
export const plans=[
  {id:'ddp',category:'Art',title:'Lights at DDP',district:'Dongdaemun',day:'Fri, Dec 18',time:'7:00 PM',price:'Free',place:'DDP main plaza',mark:'✷',color:'lavender',details:'Meet at the plaza, see the Seoul Light DDP winter projections, and compare favorite installations.',source:'https://festival.seoul.go.kr/festival/main/festivalView.do?festacode=452',prompt:'What would you show a friend on their first day in your city?',members:[ji,min,lea]},
  {id:'market',category:'Food',title:'Market bites together',district:'Jongno',day:'Sat, Dec 19',time:'6:30 PM',price:'₩10,000–15,000',place:'Gwangjang Market entrance',mark:'✶',color:'peach',details:'A sample evening walk through the market, with time to pick your own snacks and trade recommendations.',prompt:'What snack feels most like home to you?',members:[hy,al]},
  {id:'walk',category:'Walks',title:'River lights walk',district:'Jamsil',day:'Sat, Dec 19',time:'7:15 PM',price:'Free',place:'Seokchon Lake east entrance',mark:'≈',color:'green',details:'A sample short walk at Seokchon Lake with relaxed conversation and a public meeting point.',prompt:'What is your favorite place to go for a walk?',members:[hy,emi,al]}
];
export const caps={local:2,exchange:2};
export function getStatus(plan,role){
  if(!plan||!(role in caps)) return null;
  const counts={local:0,exchange:0};
  for(const person of plan.members) counts[person.role]++;
  if(counts[role]>=caps[role]) return {state:'waitlisted',counts,members:plan.members};
  counts[role]++;
  const members=[...plan.members,{name:'You',role,interest:'Trying something new'}];
  return {state:counts.local===2&&counts.exchange===2?'matched':'forming',counts,members};
}
export function rehydrate(raw){
  try{
    const p=JSON.parse(raw);
    if(!p||!plans.some(plan=>plan.id===p.id)||!['exchange','local'].includes(p.role)) return null;
    const status=getStatus(plans.find(plan=>plan.id===p.id),p.role);
    if(p.stage==='confirmed'||p.stage==='checkedIn') return status.state==='matched' ? {id:p.id,role:p.role,stage:p.stage,reconnect:p.stage==='checkedIn'&&p.reconnect===true}:null;
    return {id:p.id,role:p.role,stage:status.state};
  }catch{return null;}
}
