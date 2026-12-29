(()=>{
const $=id=>document.getElementById(id), modal=$('account'), free=Date.now()<Date.parse('2027-01-30T00:00:00+03:00');
const endpoint='https://craftvisuals-id.mistybread131072.chatgpt.site/v1/account',labels={month:'1 месяц',quarter:'3 месяца',forever:'Навсегда'};
let session=null,waiting=false;
if(!free){
 $('offer').textContent='Выбери подписку';
 $('terms').textContent='Акция завершена. Оплата пока недоступна.';
 $('disclosure').textContent='Можно создать ID и сохранить выбор тарифа. Доступ не активируется до оплаты.';
 document.querySelector('.offers').classList.add('standard');
}
$('signupNote').textContent=free?'Бесплатно до 29 января 2027 включительно. Выбор тарифа не оформляет платную подписку.':'Регистрация без оплаты. Покупки пока недоступны.';
function open(view,plan){
 if(waiting)return;
 if(session)view='profile';
 $('accountTitle').textContent={signup:'Регистрация',login:'Вход по ID',profile:'Мой профиль'}[view];
 for(let k of ['signup','login','profile'])$(k).hidden=k!==view;
 if(plan)$('signup').elements.plan.value=plan;
 $('msg').textContent='';
 if(!modal.open)modal.showModal();
}
document.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>open('signup',b.dataset.plan));
$('register').onclick=()=>open('signup');
$('accountLink').onclick=$('signin').onclick=()=>open('login');
$('dismiss').onclick=()=>{if(!waiting)modal.close()};
modal.oncancel=e=>{if(waiting)e.preventDefault()};
modal.onclose=()=>{$('login').reset();$('keyValue').value='';$('secret').hidden=true};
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
$('leave').onclick=()=>{session=null;$('accountLink').textContent=$('signin').textContent='Войти по ID';modal.close()};
$('saveId').onclick=()=>{
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob(['CraftVisuals ID\r\n'+session.id+'\r\n'+$('keyValue').value+'\r\nНе передавай этот файл другим игрокам.'],{type:'text/plain;charset=utf-8'}));
 link.download=session.id+'.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
};
async function submit(e){
 e.preventDefault();if(waiting)return;
 const form=e.currentTarget,create=form.id==='signup',payload=create?{action:'register',plan:form.elements.plan.value}:{action:'login',id:form.elements.id.value.trim().toUpperCase(),key:form.elements.key.value.trim().toLowerCase()};
 waiting=true;form.querySelector('button').disabled=true;$('msg').textContent='Проверяем данные…';
 try{
 const res=await fetch(endpoint,{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(20000)});
 if(!res.ok){$('msg').textContent=[400,401].includes(res.status)?'Проверь ID и ключ.':res.status===429?'Слишком много регистраций. Попробуй через минуту.':'Сервис временно недоступен.';return}
 const a=await res.json();if(!a.id||!labels[a.plan])throw Error();
 session={id:a.id,key:a.key||payload.key,canReset:a.canReset};$('member').textContent=a.id;$('accountLink').textContent=$('signin').textContent='Мой профиль';
 $('device').textContent=a.bound?'ПК привязан. Сброс HWID — 59 ₽.'+(a.canReset?' Сброс оплачен.':' Приём платежей пока не подключён.'):'ПК пока не привязан. Войди в лаунчер на основном компьютере.';
 $('resetDevice').hidden=!(a.bound&&a.canReset);
 $('access').textContent='Выбранный тариф — '+labels[a.plan]+'. '+(a.free?'Бесплатный доступ до 29 января 2027 включительно.':a.active?'Доступ активен.':'Нет активной подписки.');
 $('secret').hidden=!create;$('keyValue').value=a.key||'';$('login').reset();waiting=false;open('profile')
 }catch{$('msg').textContent='Нет связи с сервером. Проверь интернет и повтори попытку.'}
 finally{waiting=false;form.querySelector('button').disabled=false}
}
$('signup').onsubmit=$('login').onsubmit=submit;
})();
