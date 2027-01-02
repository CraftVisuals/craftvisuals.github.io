(()=>{
const $=id=>document.getElementById(id), modal=$('account');
const endpoint='https://craftvisuals-id.mistybread131072.chatgpt.site/v1/account',labels={none:'Без подписки',month:'1 месяц',quarter:'3 месяца',forever:'Навсегда'};
let session=null,waiting=false,audio,sound=true;
const update=$('updateLauncher'),releaseNote=$('releaseNote'),storageKey='cv-launcher-sha256';
let latest='',downloaded='',updating=false;
const guestEnd=Date.parse('2027-01-20T00:00:00+03:00');
let guest=false,guestBusy=false,guestTimer;
const guestOpen=()=>guest&&Date.now()<guestEnd;
const serviceError=()=>guestOpen()?'Сервис входа недоступен. Закрой это окно и нажми «Скачать без входа».':'Сервис входа недоступен. Повтори попытку позже.';
try{downloaded=localStorage.getItem(storageKey)||''}catch{}
function showRelease(){
 const same=!!latest&&latest===downloaded,newer=!!downloaded&&!!latest&&!same;
 update.textContent=same?'Скачать снова':'Обновить';
 update.classList.toggle('available',newer);
 releaseNote.textContent=same?'Последний установщик уже скачан. В лаунчере с версии 1.0.8 нажми на номер версии для проверки обновлений.':newer?'Доступна новая сборка. С версии 1.0.8 можно обновляться прямо в лаунчере.':guest?'С версии 1.0.8 обновляйся в лаунчере. Для более ранних версий установи 1.0.10 поверх старой.':'Уже есть лаунчер? Обнови его через профиль.';
 $('download').textContent=same?'Скачать Java повторно':newer||updating||session?.bound?'Обновить CraftVisuals':'Скачать Java · Windows x64';
}
async function checkRelease(){
 const promo=guest;
 try{
   const r=await fetch(promo?'./guest-2027.txt':'./SHA256.txt',{cache:'no-store',signal:AbortSignal.timeout(12000)});
   if(!r.ok)return;
   const match=(await r.text()).trim().match(promo?/^([a-f0-9]{64})\s+CraftVisuals-Free-Setup\.exe$/i:/^([a-f0-9]{64})\s+CraftVisuals-Setup\.exe$/i);
   if(promo&&Date.parse(r.headers.get('Date'))>=guestEnd){offer(false);return}
   if(match&&promo===guest){latest=match[1].toUpperCase();showRelease();return latest}
 }catch{}
}
async function guestDownload(){
 if(guestBusy)return;
 if(!guestOpen()){offer(false);return}
 guestBusy=true;
 const note=modal.open?$('msg'):releaseNote;
 try{
   note.textContent='Проверяем установщик…';
   const hash=await checkRelease();
   if(!hash||!guestOpen())throw Error();
   const r=await fetch('./CraftVisuals-Free-Setup.exe?v='+hash.slice(0,12),{signal:AbortSignal.timeout(90000)});
   if(!r.ok)throw Error();
   const blob=await r.blob();
   const actual=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();
   if(!guestOpen()||actual!==hash)throw Error();
   const link=document.createElement('a');link.download='CraftVisuals-Free-Setup.exe';link.href=URL.createObjectURL(blob);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
   downloaded=hash;try{localStorage.setItem(storageKey,hash)}catch{}
   showRelease();note.textContent='Открой CraftVisuals-Free-Setup.exe и выбери «Играть как гость» в лаунчере.';
 }catch{note.textContent=guestOpen()?'Не удалось получить и проверить файл. Повтори скачивание.':'Акция завершена. Войди в профиль.'}
 finally{guestBusy=false}
}
update.onclick=e=>{e.preventDefault();if(guest)return guestDownload();updating=true;showRelease();open('signinForm')};
modal.addEventListener('close',()=>{updating=false;showRelease()});
document.addEventListener('visibilitychange',checkRelease);
window.addEventListener('storage',e=>{if(e.key===storageKey){downloaded=e.newValue||'';showRelease()}});
setInterval(checkRelease,300000);
try{sound=localStorage.getItem('cv-sound')!=='off'}catch{}
function soundState(){
 $('sound').textContent=sound?'Звук включён':'Звук выключен';
 $('sound').setAttribute('aria-pressed',String(sound));
}
function tone(notes){
 if(!sound)return;
 try{
 audio??=new AudioContext();audio.resume().catch(()=>{});
 notes.forEach((hz,i)=>{
 const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.095;
 osc.frequency.value=hz;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.035,t+.012);
 gain.gain.exponentialRampToValueAtTime(.0001,t+.22);osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+.23);
 });
 }catch{}
}
soundState();
$('sound').onclick=()=>{sound=!sound;soundState();try{localStorage.setItem('cv-sound',sound?'on':'off')}catch{}tone([660])};
function offer(free){
 free=free&&Date.now()<guestEnd;
 const changed=guest!==free;
 guest=free;
 clearTimeout(guestTimer);
 if(guest)guestTimer=setTimeout(()=>offer(false),Math.min(2147483000,guestEnd-Date.now()+1));
 $('guestNote').hidden=$('installGuest').hidden=!guest;
 $('installAccount').hidden=guest;
 $('playStep').textContent=guest?'Нажми «Играть как гость»':'Войди и нажми «Играть»';
 $('checksum').href=guest?'guest-2027.txt':'SHA256.txt';
 $('releaseVersion').textContent=guest?'1.0.10':'1.0.5';
 if(changed){latest='';showRelease();checkRelease()}
 $('signupNote').textContent=free?'До 20 января 2027, 00:00 МСК скачивание и игра бесплатны. Карта не нужна.':'Регистрация бесплатна. Для скачивания нужна подписка.';
 if(!$('offer'))return;
 $('offer').textContent=free?'Бесплатно до 20 января':'Выбери подписку';
 $('terms').textContent=free?'Java доступна без входа. Для Bedrock войди в профиль. Все действующие подписки сбросятся 20 января 2027 года в 00:00 по Москве.':'Регистрация бесплатна. Скачивание и игра доступны с оплаченной подпиской.';
 $('disclosure').textContent=free?'Временный доступ действует для всех тарифов. Автопродления и списаний нет. Сброс HWID оплачивается отдельно.':'Без автоматических списаний. Доступность оплаты указана в профиле.';
 $('heroSignup').textContent=free?'Скачать без входа':session?'Мой профиль':'Создать профиль';
 document.querySelectorAll('[data-plan]').forEach(b=>{
   const price=b.previousElementSibling,regular=price.dataset.rub;
   price.replaceChildren();
   if(free){const old=document.createElement('del');old.textContent=regular+' ₽';price.append(old,' ')}
   const value=document.createElement('strong');value.textContent=(free?'0':regular)+' ₽';price.append(value);
   b.textContent=free?'Получить доступ':'Выбрать';
 });
}
let deadline;
async function syncOffer(){
 try{
   const response=await fetch(endpoint,{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:'{"action":"offer"}'});
   if(!response.ok)return;
   const data=await response.json();if(typeof data.free!=='boolean')return;
   offer(data.free);clearTimeout(deadline);
   if(data.free)deadline=setTimeout(()=>{syncOffer();if(session)shop('status')},Math.min(2147483000,data.remaining+500));
 }catch{}
}
offer(Date.now()<guestEnd);
if(!guest)checkRelease();
syncOffer();
$('navProfile').onclick=e=>{e.preventDefault();open('signinForm')};
$('heroSignup').onclick=e=>{e.preventDefault();if(guest)return guestDownload();open('signup')};
$('switchLogin').onclick=()=>{if(!waiting){$('signinForm').elements.email.value=$('signup').elements.email.value;open('signinForm')}};
$('switchSignup').onclick=()=>open('signup');
function renderShop(a){
 const released=session.bound===true&&!a.bound;
 Object.assign(session,a);
 const lifetime=a.paid&&a.plan==='forever';
 offer(a.free);
 $('access').textContent=a.paid?(lifetime?'Бессрочная подписка':'Оплачено до '+new Date(a.until).toLocaleString('ru-RU',{timeZone:'Europe/Moscow'})+' МСК'):a.free?'Бесплатный доступ до 20 января 2027, 00:00 МСК.':'Без подписки';
 $('device').textContent=a.bound?'ПК привязан. Для смены компьютера нужен сброс HWID.':released?'Привязка снята. Теперь войди в лаунчер на новом ПК.':'При первом входе в лаунчер ПК привяжется автоматически. Если уже вошёл, нажми «Обновить статус».';
 if(a.bound&&!a.hwid&&$('hardware').textContent.includes('не привязан'))$('hardware').textContent='HWID привязан';
 if(!a.bound)$('hardware').textContent='HWID не привязан';
 $('packHelp').hidden=$('bedrock').hidden=$('download').hidden=!(a.paid||a.free);
 showRelease();
 $('buy').hidden=$('options').hidden=lifetime||a.free;
 $('buy').disabled=!a.enabled;
 $('unbind').hidden=false;
 $('unbind').disabled=!a.bound||!a.enabled;
 $('paymentNote').textContent=!a.enabled?'Приём платежей пока не подключён. Сброс HWID за 59 ₽ недоступен.':a.bound?'Разовый платёж 59 ₽ через Robokassa. После подтверждения оплаты привязка снимется автоматически. Подписка сохранится.':'Сброс не нужен, пока нет привязанного ПК.';
}
async function shop(action,sku){
 if(!session||waiting)return;
 const owner=session;
 waiting=true;$('msg').textContent='Проверяем доступ…';
 try{
 const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,sku,token:session.token}),signal:AbortSignal.timeout(25000)});
 if(session!==owner)return;
 if(!r.ok){$('msg').textContent=r.status===401?'Сеанс истёк. Выйди и войди снова.':r.status===402?'Для скачивания нужна подписка.':'Операция недоступна. Обнови статус.';return}
 $('msg').textContent='';
 $('backup').hidden=true;
 if(action==='download'||action==='bedrock'){
 const blob=await r.blob();
 let hash='';
 if(action==='download'){
   await checkRelease();
   hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();
   if(latest&&latest!==hash){$('msg').textContent='Версии на сайте и сервере пока не совпадают. Повтори через минуту.';return}
 }
 if(session!==owner)return;
 const link=document.createElement('a');link.download=action==='bedrock'?'CraftVisuals-Bedrock.mcaddon':'CraftVisuals-Setup.exe';link.href=URL.createObjectURL(blob);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
 if(hash){
   downloaded=hash;
   try{localStorage.setItem(storageKey,hash)}catch{}
   showRelease();
   $('msg').textContent='Закрой лаунчер и запусти CraftVisuals-Setup.exe. Миры и настройки сохранятся.';
 }
 return;
 }
 const data=await r.json();
 if(action==='status'){renderShop(data);return}
 const url=new URL(data.url);if(url.origin!=='https://auth.robokassa.ru')throw Error();
 location.assign(url.href);
 }catch{$('msg').textContent='Не удалось связаться с сервисом. Попробуй ещё раз.'}
 finally{waiting=false}
}
const paymentConfirm=$('paymentConfirm');
const products={month:'Подписка на 1 месяц — 79 ₽',quarter:'Подписка на 3 месяца — 250 ₽',forever:'Бессрочная подписка — 400 ₽',reset:'Сброс HWID — 59 ₽'};
let pendingPayment=null;
function askPayment(sku){
 if(waiting||!session?.enabled||!Object.hasOwn(products,sku)||paymentConfirm.open)return;
 if(sku==='reset'?!session.bound:session.free||session.paid&&session.plan==='forever')return;
 pendingPayment={sku,owner:session};
 $('paymentDetails').textContent=products[sku]+'. Аккаунт '+session.id+'.'+(sku==='reset'?' После оплаты привязка к ПК будет снята.':'');
 paymentConfirm.showModal();
 $('paymentNo').focus();
}
function cancelPayment(){pendingPayment=null;paymentConfirm.close()}
$('paymentNo').onclick=cancelPayment;
paymentConfirm.oncancel=()=>{pendingPayment=null};
$('paymentYes').onclick=()=>{
 const item=pendingPayment;
 cancelPayment();
 if(item&&item.owner===session&&session.enabled&&!waiting)shop('order',item.sku);
};
$('buy').onclick=()=>askPayment($('sku').value);
$('unbind').onclick=()=>askPayment('reset');
$('refresh').onclick=()=>shop('status');
$('bedrock').onclick=()=>shop('bedrock');$('download').onclick=()=>guest?guestDownload():shop('download');
function open(view,plan){
 if(waiting)return;
 if(plan)$('sku').value=plan; if(session)view='profile';
 $('rememberRow').hidden=view==='profile';
 $('accountTitle').textContent={signup:'Регистрация',signinForm:'Вход в профиль',login:'Вход по ID',profile:'Мой профиль'}[view];
 for(let k of ['signup','login','signinForm','profile'])$(k).hidden=k!==view;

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
const remembered='cv-remember-v1';
let authEpoch=0;
function markRemembered(value){
 try{if(value)localStorage.setItem(remembered,'yes');else localStorage.removeItem(remembered)}catch{}
}
function clearLogin(){
 authEpoch++;
 session=null;
 if($('accountLink'))$('accountLink').textContent='Войти';
 $('signin').textContent='Войти';
 $('secret').hidden=true;$('keyValue').value='';
 if(modal.open)modal.close();
 syncOffer();
}
function requestSession(body){
 return fetch(endpoint,{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:true,signal:AbortSignal.timeout(15000)});
}
async function restore(){
 const epoch=authEpoch;
 try{
   const browser=localStorage.getItem('cv-browser');
   if(!browser||!localStorage.getItem(remembered)||session||waiting)return;
   const response=await requestSession({action:'resume',browser});
   if(epoch!==authEpoch||waiting||session)return;
   if(response.status===401){markRemembered(false);return}
   if(!response.ok)return;
   const a=await response.json();
   if(epoch!==authEpoch||waiting||session||!a.id||!a.token)return;
   session={id:a.id,canReset:a.canReset};
   $('member').textContent=a.id;$('mail').textContent=a.email||'Аккаунт без почты';
   $('displayName').textContent=a.name||'Игрок';
   $('hardware').textContent=a.hwid||'HWID ещё не привязан';
   $('signin').textContent='Мой профиль';
   if($('accountLink'))$('accountLink').textContent='Мой профиль';
   $('secret').hidden=true;$('keyValue').value='';
   $('replaceKey').hidden=a.bound||a.paid||!a.email;
   renderShop(a);
   if(modal.open)open('profile');
 }catch{}
}
window.addEventListener('online',restore);
window.addEventListener('storage',e=>{if(e.key===remembered&&!e.newValue)clearLogin()});
$('leave').onclick=()=>{
 const token=session?.token;
 markRemembered(false);clearLogin();
 requestSession({action:'logout',token}).catch(()=>{});
};
$('saveId').onclick=()=>{
const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob(['CraftVisuals ID\r\n'+session.id+'\r\n'+$('keyValue').value+'\r\nНе передавай этот файл другим игрокам.'],{type:'text/plain;charset=utf-8'}));
 link.download=session.id+'.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
};
async function submit(e){
 e.preventDefault();if(waiting)return;
 const form=e.currentTarget,create=form.id==='signup',old=form.id==='login';
 authEpoch++;
 tone([440]);const payload=Object.fromEntries(new FormData(form));
 payload.action=create?'register':old?'login':'signin';
 payload.remember=$('rememberMe').checked;
 if(old)payload.id=payload.id.trim().toUpperCase();
 if(payload.key)payload.key=payload.key.trim().toLowerCase();
 try{
   let token=localStorage.getItem('cv-browser');
   if(!token){token=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');localStorage.setItem('cv-browser',token)}
   payload.browser=token;
 }catch{}
 if(create&&payload.name.trim().length<2){$('msg').textContent='Введи минимум два символа в имени.';form.elements.name.focus();return}
 if(!old&&Array.from(payload.password).length<8){$('msg').textContent='В пароле нужно хотя бы 8 символов.';form.elements.password.focus();return}
 waiting=true;form.querySelector('button').disabled=true;$('msg').textContent=create?'Создаём профиль…':'Проверяем данные…';
 $('backup').hidden=true;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),45000);
 let received=false;
 try{
 const send=async body=>{
   const request={method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:controller.signal};
   try{
     const first=await fetch(endpoint,request);
     if(![502,503,504].includes(first.status))return first;
   }catch(error){if(controller.signal.aborted)throw error}
   $('msg').textContent='Связь прервалась. Повторяем запрос…';
   await new Promise(resolve=>setTimeout(resolve,1400));
   return fetch(endpoint,request);
 };
 let res=await send(payload);
 const existing=create&&res.status===409;
 if(existing){
   $('msg').textContent='Проверяем, был ли уже создан профиль…';
   res=await send({...payload,action:'signin'});
   if(res.status===401||res.status===403){
     waiting=false;open('signinForm');
     $('signinForm').elements.email.value=payload.email;
     if(res.status===403)$('signinForm').elements.password.value=payload.password;
     $('signup').reset();
     if(res.status===401){
       $('msg').textContent='Не удалось войти. Проверь пароль от существующего аккаунта или попробуй регистрацию позже.';
       $('signinForm').elements.password.focus();return
     }
   }
 }
 received=true;
 if(!res.ok){tone([330,247]);
   if(res.status>=500)$('backup').hidden=location.hostname!=='craftvisuals.github.io';
   if(res.status===429&&create&&!existing){$('msg').textContent='Сейчас много регистраций. Повтори через минуту.';return}
   if(res.status===403&&!res.headers.get('content-type')?.includes('application/json')){$('msg').textContent=serviceError();return}
   if(res.status===403){$('challenge').hidden=false;$('signinForm').elements.key.focus()}
   $('msg').textContent=({400:'Проверь поля формы.',401:'Проверь данные для входа.',403:'Введи личный ключ. Привязка игры не изменится.',409:'Не удалось создать аккаунт. Если почта уже зарегистрирована, войди в профиль.',429:'Повтори попытку через пять минут.'})[res.status]||'Сервис временно недоступен.';return
 }
 const a=await res.json();if(!a.id||!labels[a.plan])throw Error();
 markRemembered(payload.remember&&!!payload.browser);
 if(create&&a.key){$('keyValue').value=a.key;$('secret').hidden=false}
 $('displayName').textContent=a.name||'Игрок';
 $('mail').textContent=a.email||'Аккаунт без почты';
 $('hardware').textContent=a.hwid||'HWID ещё не привязан';
 $('signup').reset();$('signinForm').reset();$('challenge').hidden=true;
 tone(create?[523,659,784]:[587,784]);session={id:a.id,key:a.key||payload.key,canReset:a.canReset};$('member').textContent=a.id;$('accountLink').textContent=$('signin').textContent='Мой профиль';
 renderShop(a);
 $('secret').hidden=!a.key;$('keyValue').value=a.key||'';$('login').reset();waiting=false;open('profile');
 $('replaceKey').hidden=!!a.key||a.bound||a.paid||!a.email;
 if(existing)$('msg').textContent='Профиль уже был создан. Ты вошёл в него.';
 }catch{
 $('msg').textContent=received?'Сервер ответил, но профиль не открылся.':serviceError();
 $('backup').hidden=location.hostname!=='craftvisuals.github.io';
 }finally{clearTimeout(timer);waiting=false;form.querySelector('button').disabled=false}
}
$('signinForm').onsubmit=$('signup').onsubmit=$('login').onsubmit=submit;
$('replaceKey').onclick=async()=>{
 if(waiting||!session||!confirm('Создать новый ключ для непривязанного аккаунта? Старый перестанет работать.'))return;
 waiting=true;
 try{
   const r=await fetch(endpoint,{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'replaceKey',token:session.token}),signal:AbortSignal.timeout(30000)});
   if(!r.ok)throw Error();
   const data=await r.json();if(!data.key)throw Error();
   $('keyValue').value=session.key=data.key;$('secret').hidden=false;$('replaceKey').hidden=true;
   $('secret').scrollIntoView({block:'center'});$('msg').textContent='Сохрани новый ключ. Старый больше не действует.';
 }catch{$('msg').textContent='Не удалось подтвердить замену. Войди снова и проверь привязку.'}
 finally{waiting=false}
};
function route(){if(location.hash==='#register')open('signup');else if(location.hash==='#login')open('signinForm')}
addEventListener('hashchange',route);route();restore();
})();






