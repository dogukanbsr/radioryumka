'use strict'
if(window.top!==window.self)throw Error('Yalnızca doğrudan erişim')
const el=id=>document.getElementById(id)
let ws,state,view='chat',timer
function status(s){el('status').textContent=s}
function send(data){
 if(ws?.readyState!==1)return status('Bağlantı yok. Yeniden giriş yapın.')
 status('')
 ws.send(JSON.stringify(data))
}
function reset(){
 clearInterval(timer)
 state=null
 el('board').hidden=el('logout').hidden=true
 el('login').hidden=false
 el('login').querySelector('button').disabled=false
 el('rows').replaceChildren()
 el('compose').reset()
 el('login').reset()
}
el('login').onsubmit=e=>{
 e.preventDefault()
 if(window.top!==window.self)return
 const socket=ws=new WebSocket('wss://radioryumka-v1-chat.ambalaj-online.workers.dev/api/admin')
 el('login').querySelector('button').disabled=true
 status('Bağlanılıyor…')
 const deadline=setTimeout(()=>socket.close(),12000)
 socket.onopen=()=>{
   send({type:'login',password:el('pass').value})
   el('login').reset()
 }
 socket.onmessage=e=>{
   if(socket!==ws)return
   const data=JSON.parse(e.data)
   if(data.error)return status(data.error)
   if(data.posted)el('compose').reset()
   if(!data.panel)return
   if(!state){
     clearTimeout(deadline)
     status('')
     el('login').hidden=true
     el('board').hidden=el('logout').hidden=false
     timer=setInterval(()=>{if(socket.readyState===1)socket.send('{"type":"refresh"}')},30000)
   }
   state=data
   render()
 }
 socket.onclose=e=>{
   clearTimeout(deadline)
   if(socket!==ws)return
   const message=state?'Oturum sona erdi. Yeniden giriş yapın.':e.reason==='Rate limit'?'Çok fazla deneme. Beş dakika sonra tekrar deneyin.':'Giriş başarısız. Parolayı ve bağlantıyı kontrol edin.'
   reset()
   status(message)
 }
}
el('logout').onclick=()=>{ws.close();ws=null;reset();status('Çıkış yaptınız.')}
el('compose').onsubmit=e=>{e.preventDefault();send({type:'post',text:el('body').value})}
el('clear').onclick=()=>{
 if(prompt('Tüm mesajlar ve şikâyetler kalıcı olarak silinecek. Onaylamak için TEMİZLE yazın.')==='TEMİZLE')send({type:'clear',confirm:'TEMİZLE'})
}
function node(tag,label){
 const n=document.createElement(tag)
 n.textContent=label
 return n
}
function action(label,fn,danger=false){
 const btn=node('button',label)
 if(danger)btn.className='danger'
 btn.onclick=fn
 return btn
}
for(const id of ['chat','flags','blocks'])el(id).onclick=()=>{view=id;render()}
function render(){
 el('count').textContent=state.active+' aktif kullanıcı'
 el('flags').textContent='Şikâyetler ('+state.messages.filter(m=>m.flags).length+')'
 el('blocks').textContent='Engeller ('+state.sanctions.length+')'
 for(const id of ['chat','flags','blocks'])el(id).setAttribute('aria-pressed',String(view===id))
 el('compose').hidden=el('clear').hidden=view!=='chat'
 const rows=el('rows')
 const choices=new Map([...rows.querySelectorAll('select')].map(s=>[s.id,s.value]))
 rows.replaceChildren()
 if(view==='blocks'){
   for(const ban of state.sanctions){
     const card=document.createElement('article')
     card.append(node('strong',ban.nick),node('p',ban.until?'Susturma bitişi · '+new Date(ban.until).toLocaleString('tr-TR'):'Süresiz engel'),
       action(ban.until?'Susturmayı kaldır':'Engeli kaldır',()=>send({type:'unblock',subject:ban.subject})))
     rows.append(card)
   }
 }else for(const m of state.messages){
   if(view==='flags'&&!m.flags)continue
   const card=document.createElement('article')
   const buttons=document.createElement('div')
   buttons.className='actions'
   card.append(node('strong',m.badge?'◆ Moderatör':m.nick),node('small',' · #'+m.id+(m.flags?' · '+m.flags+' şikâyet':'')),node('p',m.text),buttons)
   if(m.subject&&!m.badge){
     const select=document.createElement('select')
     select.id='period-'+m.id
     select.setAttribute('aria-label','Susturma süresi')
     for(const [value,label] of [[10,'10 dakika'],[60,'1 saat'],[1440,'24 saat']])select.add(new Option(label,value))
     select.value=choices.get(select.id)||'10'
     const approve=verb=>confirm(m.nick+' için '+verb+' uygulansın mı? Aynı internet adresini paylaşan kullanıcılar da etkilenebilir.')
     buttons.append(select,action('Sustur',()=>{if(approve('susturma'))send({type:'mute',id:m.id,minutes:Number(select.value)})}),
       action('Engelle',()=>{if(approve('süresiz engel'))send({type:'block',id:m.id})}))
   }
   if(m.flags)buttons.append(action('Şikâyeti kapat',()=>send({type:'dismiss',id:m.id})))
   buttons.append(action('Sil',()=>{if(confirm('Bu mesaj silinsin mi?'))send({type:'delete',id:m.id})},true))
   rows.append(card)
 }
 if(!rows.childElementCount)rows.append(node('p','Henüz kayıt yok.'))
}
