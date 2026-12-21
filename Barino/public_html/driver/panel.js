'use strict';
const $=id=>document.getElementById(id);
let token='',map,markers,timer,first=true,activeView='all';
async function api(action,data={}){
 const r=await fetch('/driver/api.php?route=v1/users/'+action,{method:'POST',headers:{'Content-Type':'application/json','X-Driver-Token':token},body:JSON.stringify(data),signal:AbortSignal.timeout(15000)});
 if(r.status===401 && token) reset();
 let j;try{j=await r.json()}catch{throw Error('پاسخ سرور قابل‌خواندن نیست (HTTP '+r.status+')')}
 if(!r.ok||!j.success)throw Error(j.message||'درخواست انجام نشد (HTTP '+r.status+')');return j.data;
}
function reset(){
  token='';clearInterval(timer);markers?.clearLayers();$('list').replaceChildren();$('waybillList').replaceChildren();$('pending').replaceChildren();$('suspendedList').replaceChildren();$('rejectedList').replaceChildren();$('dashboard').hidden=$('exit').hidden=true;$('login').hidden=false;$('dialog').close();$('waybillDialog').close();$('create').reset();first=true;activeView='all';document.querySelectorAll('#driverMenu button').forEach(b=>b.classList.toggle('active',b.dataset.view==='all'));
 if(map)map.setView([32.4,53.7],5)
}
function button(label,fn,cls=''){
 const b=document.createElement('button');b.textContent=label;b.className=cls;b.onclick=fn;return b;
}
let version=0;
async function refresh(){
 const ticket=++version;
 try{
  const drivers=await api('drivers');if(!token||ticket!==version)return;
  $('error').textContent='';markers.clearLayers();$('list').replaceChildren();$('waybillList').replaceChildren();$('suspendedList').replaceChildren();$('rejectedList').replaceChildren();
  let points=[];
  const pending=drivers.filter(d=>d.pending).length;
  const suspended=drivers.filter(d=>d.suspended).length;
  const rejected=drivers.filter(d=>d.rejected).length;
  let shown=0;
  $('pending').hidden=!pending||!(activeView==='all'||activeView==='pending');
  $('pending').textContent='در انتظار تأیید مدیر ('+pending+')';
  $('suspended').hidden=!suspended||!(activeView==='all'||activeView==='suspended');
  $('suspended').textContent='رانندگان معلق ('+suspended+')';
  $('rejected').hidden=!rejected||!(activeView==='all'||activeView==='rejected');
  $('rejected').textContent='درخواست‌های ردشده ('+rejected+')';
  $('waybillNote').hidden=activeView!=='waybills';
  for(const d of drivers){
   const matches=activeView==='all'||(activeView==='active'&&!d.pending&&!d.suspended&&!d.rejected)||(activeView==='pending'&&d.pending)||(activeView==='waybills'&&d.has_waybill)||(activeView==='suspended'&&d.suspended)||(activeView==='rejected'&&d.rejected);
   if(!matches)continue;
   shown++;
   const el=document.createElement('div');el.className='row';
   const col=document.createElement('div'), label=document.createElement('b'),info=document.createElement('small');
   label.textContent=d.name_and_fam+' • '+(d.plate||'بدون پلاک');info.textContent=d.username+' • '+(d.pending?'در انتظار تأیید':d.rejected?'درخواست رد شده':d.suspended?'معلق':d.active?'فعال • '+new Date(d.seen*1000).toLocaleTimeString('fa-IR'):'تأییدشده • بدون موقعیت زنده');
   col.append(label,document.createElement('br'),info);el.append(col);
   if(d.pending){
    el.append(button('تأیید',async()=>{
      if(!confirm('ورود '+d.name_and_fam+' با پلاک '+d.plate+' تأیید شود؟'))return;
      try{await api('approve',{id:d.id});await refresh()}catch(e){$('error').textContent=e.message}
    }));
    el.append(button('رد درخواست',async()=>{
      if(!confirm('درخواست ثبت‌نام '+d.name_and_fam+' رد شود؟'))return;
      try{await api('reject',{id:d.id});await refresh()}catch(e){$('error').textContent=e.message}
    },'remove'));
   }
   if(d.has_waybill)el.append(button('مشاهدهٔ بارنامه',async()=>{
    try{const item=await api('waybill',{id:d.id});$('waybillImage').src='data:'+item.mime+';base64,'+item.image;$('waybillDialog').showModal()}catch(e){$('error').textContent=e.message}
   }));
   if(d.active){
    const p=[+d.latitude,+d.longitude];points.push(p);
    const tip=document.createElement('div');tip.textContent=d.name_and_fam+' • '+(d.plate||'بدون پلاک')+' • دقت '+Math.round(d.accuracy)+' متر';
    const m=L.marker(p).addTo(markers).bindPopup(tip);
    el.append(button('نمایش',()=>{map.setView(p,16);m.openPopup()}));
   }
   if(d.suspended){
    el.append(button('رفع تعلیق',async()=>{
     if(!confirm('تعلیق '+d.name_and_fam+' برداشته شود؟'))return;
     try{await api('resume',{id:d.id});await refresh()}catch(e){$('error').textContent=e.message}
    }));
   }else if(!d.pending){
    el.append(button('تعلیق راننده',async()=>{
     if(!confirm('حساب '+d.name_and_fam+' معلق و موقعیت زنده‌اش متوقف شود؟'))return;
     try{await api('suspend',{id:d.id});await refresh()}catch(e){$('error').textContent=e.message}
    },'remove'));
   }
   $(activeView==='waybills'?'waybillList':d.pending?'pending':d.suspended?'suspendedList':d.rejected?'rejectedList':'list').append(el);
  }
  $('empty').hidden=shown>0;
  $('empty').textContent=activeView==='waybills'?'هنوز بارنامه‌ای دریافت نشده است.':activeView==='pending'?'درخواستی برای تأیید وجود ندارد.':activeView==='suspended'?'رانندهٔ معلقی وجود ندارد.':activeView==='rejected'?'درخواست ردشده‌ای وجود ندارد.':activeView==='active'?'رانندهٔ تأییدشده‌ای وجود ندارد.':'هنوز راننده‌ای ثبت نشده است.';
  $('state').textContent=points.length+' دارای موقعیت زنده • '+shown+' مورد در این فهرست • '+new Date().toLocaleTimeString('fa-IR');
  if(first && points.length){map.fitBounds(points,{maxZoom:15,padding:[32,32]});first=false}
 }catch(e){if(ticket===version){markers?.clearLayers();$('list').replaceChildren();$('waybillList').replaceChildren();$('pending').replaceChildren();$('suspendedList').replaceChildren();$('rejectedList').replaceChildren();$('state').textContent='';$('error').textContent='به‌روزرسانی انجام نشد. '+e.message}}
}
$('login').onsubmit=async e=>{
 e.preventDefault();const f=e.target;f.querySelector('button').disabled=true;
 try{
  token=(await api('sign-in',{...Object.fromEntries(new FormData(f)),client:'admin'})).token;f.reset();
  $('login').hidden=true;$('exit').hidden=$('dashboard').hidden=false;
  if(!map){
   map=L.map('map').setView([32.4,53.7],5);
   L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
   markers=L.layerGroup().addTo(map)
  }
  map.invalidateSize();timer=setInterval(refresh,12000);await refresh();
 }catch(e){$('error').textContent=e.message}finally{f.querySelector('button').disabled=false}
};
$('driverMenu').addEventListener('click',e=>{
 const b=e.target.closest('button[data-view]');if(!b)return;
 activeView=b.dataset.view;document.querySelectorAll('#driverMenu button').forEach(x=>x.classList.toggle('active',x===b));refresh();
});
$('exit').onclick=async()=>{try{await api('logout')}finally{reset()}};
$('add').onclick=()=>{$('notice').textContent='';$('dialog').showModal()};
$('cancel').onclick=()=>$('dialog').close();
$('dialog').onclose=()=>$('create').reset();
$('create').onsubmit=async e=>{
 e.preventDefault();const f=e.target;f.querySelector('button').disabled=true;
 const data=Object.fromEntries(new FormData(f));
 data.username=data.username.replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776)).replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632));
 if(!/^09[0-9]{9}$/.test(data.username)){$('notice').textContent='شماره موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود.';f.querySelector('button').disabled=false;return}
 data.plate=$('plateFirst').value+'ع'+$('plateMiddle').value+' ایران '+$('plateRegion').value;
 try{await api('signup',data);$('dialog').close();await refresh()}
 catch(e){$('notice').textContent=e.message}finally{f.querySelector('button').disabled=false}
};
