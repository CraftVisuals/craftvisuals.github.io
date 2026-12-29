(()=>{
const $=id=>document.getElementById(id), modal=$('account'), free=Date.now()<Date.parse('2027-01-29T00:00:00+03:00');
const endpoint='https://craftvisuals-id.mistybread131072.chatgpt.site/v1/account',labels={month:'1 месяц',quarter:'3 месяца',forever:'Навсегда'};
let session=null,waiting=false;
if(!free){
 $('offer').textContent='Выбери подписку';
 $('terms').textContent='Акция завершена. Оплата пока недоступна.';
 $('disclosure').textContent='Можно создать ID и сохранить выбор тарифа. Доступ не активируется до оплаты.';
 document.querySelector('.offers').classList.add('standard');
}
$('signupNote').textContent=free?'Бесплатно до 00:00 МСК 29 января 2027. Выбор тарифа не оформляет платную подписку.':'Регистрация без оплаты. Покупки пока недоступны.';
function open(view,plan){
 if(waiting)return;
 if(session)view='profile';
 $('accountTitle').textContent={signup:'Регистрация',signinForm:'Вход в профиль',login:'Вход по ID',profile:'Мой профиль'}[view];
 for(let k of ['signup','login','signinForm','profile'])$(k).hidden=k!==view;
 if(plan)$('signup').elements.plan.value=plan;
 $('msg').textContent='';
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
document.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>open('signup',b.dataset.plan));
$('register').onclick=()=>open('signup');
$('accountLink').onclick=$('signin').onclick=()=>open('signinForm');
$('legacy').onclick=()=>open('login');
$('dismiss').onclick=()=>{if(!waiting)modal.close()};
modal.oncancel=e=>{if(waiting)e.preventDefault()};
modal.onclose=()=>{$('signup').reset();$('signinForm').reset();$('challenge').hidden=true;$('login').reset();$('keyValue').value='';$('secret').hidden=true};
$('resetDevice').onclick=async()=>{
 if(!session?.canReset||waiting||!confirm('Снять привязку и заменить личный ключ? Старый ключ перестанет работать.'))return;
 const nextKey=Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('');
 waiting=true;
 try{
   const res=await fetch(endpoint,{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'reset',id:session.id,key:session.key,nextKey}),signal:AbortSignal.timeout(20000)});
   if(!res.ok){$('msg').textContent='Сброс не подтверждён. Войди в профиль снова.';return}
   session.key=nextKey;session.canReset=false;$('secret').hidden=false;$('keyValue').value=nextKey;
   $('device').textContent='Привязка снята. Сохрани новый ключ и войди на нужном ПК.';$('resetDevice').hidden=true;
 }catch{$('msg').textContent='Связь прервалась. Сохрани возможный новый ключ и проверь вход.';$('secret').hidden=false;$('keyValue').value=nextKey}
 finally{waiting=false}
};
$('leave').onclick=()=>{session=null;$('accountLink').textContent=$('signin').textContent='Войти';modal.close()};
$('saveId').onclick=()=>{
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob(['CraftVisuals ID\r\n'+session.id+'\r\n'+$('keyValue').value+'\r\nНе передавай этот файл другим игрокам.'],{type:'text/plain;charset=utf-8'}));
 link.download=session.id+'.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
};
async function submit(e){
 e.preventDefault();if(waiting)return;
 const form=e.currentTarget,create=form.id==='signup',old=form.id==='login';
 const payload=Object.fromEntries(new FormData(form));
 payload.action=create?'register':old?'login':'signin';
 if(old)payload.id=payload.id.trim().toUpperCase();
 if(payload.key)payload.key=payload.key.trim().toLowerCase();
 try{
   let token=localStorage.getItem('cv-browser');
   if(!token){token=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');localStorage.setItem('cv-browser',token)}
   payload.browser=token;
 }catch{}
 waiting=true;form.querySelector('button').disabled=true;$('msg').textContent='Проверяем данные…';
 try{
 const res=await fetch(endpoint,{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(20000)});
 if(!res.ok){
   if(res.status===403){$('challenge').hidden=false;form.elements.key.focus()}
   $('msg').textContent=({400:'Проверь поля формы.',401:'Проверь данные для входа.',403:'Введи личный ключ. Привязка игры не изменится.',409:'Не удалось создать аккаунт. Если почта уже зарегистрирована, войди в профиль.',429:'Повтори попытку через пять минут.'})[res.status]||'Сервис временно недоступен.';return
 }
 const a=await res.json();if(!a.id||!labels[a.plan])throw Error();
 $('displayName').textContent=a.name||'Игрок';
 $('mail').textContent=a.email||'Аккаунт без почты';
 $('hardware').textContent=a.hwid||'HWID ещё не привязан';
 $('signup').reset();$('signinForm').reset();$('challenge').hidden=true;
 session={id:a.id,key:a.key||payload.key,canReset:a.canReset};$('member').textContent=a.id;$('accountLink').textContent=$('signin').textContent='Мой профиль';
 $('device').textContent=a.bound?'ПК привязан. Сброс HWID — 59 ₽.'+(a.canReset?' Сброс оплачен.':' Приём платежей пока не подключён.'):'ПК пока не привязан. Войди в лаунчер на основном компьютере.';
 $('resetDevice').hidden=!(a.bound&&a.canReset);
 $('access').textContent=(a.free?'Бесплатный период. ':a.active?'Тариф — '+labels[a.plan]+'. ':'')+(a.free?'Доступ до 00:00 МСК 29 января 2027.':a.active?'Доступ активен.':'Нет активной подписки.');
 $('secret').hidden=!create;$('keyValue').value=a.key||'';$('login').reset();waiting=false;open('profile')
 }catch{$('msg').textContent='Нет связи с сервером. Проверь интернет и повтори попытку.'}
 finally{waiting=false;form.querySelector('button').disabled=false}
}
$('signinForm').onsubmit=$('signup').onsubmit=$('login').onsubmit=submit;
})();

