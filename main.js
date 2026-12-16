const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s);
const data={Skin:[['Bridal Glow Facial',2799],['Gold Facial',2499],['Deep Cleansing Facial',999],['Anti-Tan Facial',1199],['Fruit Facial',1499]],
Nails:[['Nail Art',499],['Soft Gel Nails',2299],['Acrylic Extensions',2399]],
Spa:[['Full Hand Wax',549],['Full Leg Wax',549],['Full Body Wax',1399],['Manicure & Pedicure',899],['Spa & Massage',1099]],
Bridal:[['Bridal HD 1 (MAC, NYX, PAC)',20000],['Bridal HD 2 (Huda, Bobbi Brown, Charlotte Tilbury, Too Faced, Estee Lauder)',25000],['Bridal HD 3 (Airbrush)',30000],['Bridal Hair Styling',5000],['Saree Draping',1000],['Pre-Bridal Skin Package',12000],['Complete Bridal Package',25000]]};
const rs=n=>'₹'+n.toLocaleString('en-IN');
[['Glow Starter',1999],['Moonstone Luxe',3799],['Celestial Bride',15000],...Object.values(data).flat()].forEach(([n,p])=>$('#service').add(new Option(n+' - '+rs(p),n)));
for(let h=10;h<20;h++)$('#time').add(new Option((h%12||12)+':00 '+(h<12?'AM':'PM')));

function go(id){
  all('.page').forEach(p=>p.classList.toggle('on',p.id===id));
  all('nav button').forEach(b=>b.classList.toggle('on',b.dataset.go===id));
  scrollTo(0,0);
}
function show(cat){
  all('.tabs button').forEach(b=>b.classList.toggle('on',b.textContent===cat));
  $('#list').innerHTML=data[cat].map(([n,p])=>`<button data-go="book" data-pick="${n}"><span>${n}</span><span>${rs(p)}</span></button>`).join('');
}
Object.keys(data).forEach(c=>{const b=document.createElement('button');b.textContent=c;b.onclick=()=>show(c);$('.tabs').append(b)});
show('Skin');go('home');
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-go]');if(!b)return;
  if(b.dataset.cat)show(b.dataset.cat);
  if(b.dataset.pick)$('#service').value=b.dataset.pick;
  go(b.dataset.go);
});

all('input[type=date]').forEach(d=>{d.min=new Date(Date.now()+198e5).toISOString().slice(0,10);
  d.oninput=()=>d.setCustomValidity(d.value&&new Date(d.value).getUTCDay()===0?'We are closed on Sundays.':'')});
all('form').forEach(f=>{
  const trap=document.createElement('input');trap.name='website';trap.tabIndex=-1;trap.autocomplete='off';trap.style.display='none';f.append(trap);
  const note=document.createElement('p');note.className='wide';note.setAttribute('role','status');f.append(note);
  f.onsubmit=async e=>{
    e.preventDefault();
    const fields=new FormData(f);
    const text=[f.dataset.t,...[...fields].filter(x=>x[1]).map(x=>x.join(': '))].join('\n');
    // Open WhatsApp first, while the browser still treats this as a tap
    open('https://wa.me/917358282937?text='+encodeURIComponent(text),'_blank');
    if(!BACKEND_URL)return;
    const btn=f.querySelector('.btn');btn.disabled=true;note.textContent='Saving your request…';
    try{
      const res=await fetch(BACKEND_URL,{method:'POST',body:new URLSearchParams([['type',f.dataset.t],...fields])});
      const out=await res.json();
      if(!out.ok)throw new Error(out.error);
      note.textContent='Request received. We will confirm on WhatsApp.';f.reset();
    }catch(err){note.textContent='We could not save your request. Please send the WhatsApp message or call us.'}
    btn.disabled=false;
  };
});
