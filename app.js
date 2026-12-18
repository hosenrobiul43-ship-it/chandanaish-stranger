"use strict";
/* Chandanaish Stranger — Phase 1 anonymous chat.
   Transport: public MQTT broker over secure WebSocket (no account, no stored logs).
   Messages are end-to-end encrypted (ECDH P-256 + AES-GCM) between the two browsers. */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const NS="csx9k2v1";
const BROKERS=["wss://broker.hivemq.com:8884/mqtt","wss://broker.emqx.io:8084/mqtt"];
const qp=new URLSearchParams(location.search);
const AREAS=["বরমা (Barama)","দোহাজারী (Dohazari)","সাতবাড়িয়া (Satbaria)","হাশিমপুর (Hashimpur)","জোয়ারা (Joara)","কাঞ্চননগর (Kanchannagar)","বরকল (Borkal)","বড় উঠান (Boro Uthan)","চন্দনাইশ সদর (Chandanaish Sadar)","অন্যান্য (Other)"];
const DIVS={"চট্টগ্রাম (Chattogram)":["Chattogram","Cox's Bazar","Cumilla","Feni","Noakhali","Lakshmipur","Chandpur","Brahmanbaria","Rangamati","Khagrachhari","Bandarban"],
"ঢাকা (Dhaka)":["Dhaka","Gazipur","Narayanganj","Tangail","Kishoreganj","Manikganj","Munshiganj","Narsingdi","Faridpur","Gopalganj","Madaripur","Rajbari","Shariatpur"],
"খুলনা (Khulna)":["Khulna","Jashore","Satkhira","Bagerhat","Narail","Magura","Jhenaidah","Kushtia","Chuadanga","Meherpur"],
"রাজশাহী (Rajshahi)":["Rajshahi","Bogura","Pabna","Sirajganj","Naogaon","Natore","Joypurhat","Chapainawabganj"],
"বরিশাল (Barishal)":["Barishal","Patuakhali","Bhola","Pirojpur","Barguna","Jhalokathi"],
"সিলেট (Sylhet)":["Sylhet","Moulvibazar","Habiganj","Sunamganj"],
"রংপুর (Rangpur)":["Rangpur","Dinajpur","Kurigram","Gaibandha","Nilphamari","Lalmonirhat","Panchagarh","Thakurgaon"],
"ময়মনসিংহ (Mymensingh)":["Mymensingh","Jamalpur","Netrokona","Sherpur"]};
const I18N={
bn:{online:n=>`🟢 এখন অনলাইনে আছেন ${n} জন`,connecting:"সংযোগ হচ্ছে…",conn_fail:"সংযোগ হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।",
wait_pool:p=>`"${p}" পছন্দে অপেক্ষমাণ কারো সঙ্গে মিলিয়ে দেওয়া হবে। কেউ না থাকলে কিছুক্ষণ অপেক্ষা করুন।`,
pool_anyone:"সারা বাংলাদেশ",pool_chandanaish:"চন্দনাইশ",pool_district:"একই জেলা",pool_upazila:"একই উপজেলা",
matched:"✅ সংযুক্ত হয়েছেন! ভদ্রভাবে কথা বলুন। ফোন নম্বর/ঠিকানা শেয়ার করবেন না।",partner_left:"অপরজন চ্যাট ছেড়ে গেছেন। Next চাপলে নতুন কারো সঙ্গে মিলিয়ে দেওয়া হবে।",
you_left:"চ্যাট শেষ হয়েছে।",reported:"⚠ রিপোর্ট করা হয়েছে। ওই ব্যক্তির সঙ্গে আবার ম্যাচ হবে না।",stranger:"অচেনা বন্ধু",
hidden:"[লুকানো হয়েছে]",need_dist:"আগে জেলা বেছে নিন।",need_upa:"উপজেলার নাম লিখুন।",
status_conn:"সংযুক্ত · পরিচয় গোপন",status_left:"বিচ্ছিন্ন",
banner_wait:"💬 কেউ একজন চ্যাটের জন্য অপেক্ষা করছে!",banner_join:"এখনই যোগ দিন",waiting_now:n=>`⏳ এখন ${n} জন চ্যাটের জন্য অপেক্ষা করছে`,bot_btn:"🤖 সঙ্গী বটের সঙ্গে কথা বলুন",bot_note:"কেউ না থাকলে আমাদের সহকারী বটের সঙ্গে গল্প করতে পারেন। আসল মানুষ এলেই অটোমেটিক ম্যাচ হয়ে যাবে।",bot_name:"🤖 সঙ্গী বট",bot_status:"সাইটের সহকারী বট — মানুষ নয়",bot_found:"🎉 আসল মানুষ পাওয়া গেছে! এখন তার সঙ্গে সংযুক্ত হচ্ছেন…"},
en:{nav_features:"Features",nav_safety:"Safety",nav_about:"About",
hero_h:'Meet people across Bangladesh,<br><span class="g">talk without fear.</span>',
hero_tag:"Stay anonymous, connect freely. A Chandanaish-centric community, open to all of Bangladesh.",
pref_label:"Who do you want to talk to?",pref_any:"All Bangladesh",pref_any_s:"Anyone, anywhere",pref_chan:"Chandanaish",pref_chan_s:"People of Chandanaish",
pref_dist:"Same district",pref_dist_s:"People of your district",pref_upa:"Same upazila",pref_upa_s:"People of your upazila",
area_label:"Your area (optional)",div_label:"Division",dist_label:"District",upa_label:"Upazila",upa_ph:"e.g. Chandanaish",
start_btn:"💬 Start Chatting",feat_h:"What's here",feat_sub:"A simple, safe place to talk to new people while staying anonymous.",
live_now:"Live now",live_now2:"Live now",soon1:"Coming soon",soon2:"Coming soon",
f1p:"Chat instantly with a stranger, no signup. Don't like it? One tap to the next person.",
f2p:"Choose people from Chandanaish, your district or upazila. No GPS, no address.",
f3p:"Create an optional anonymous profile, discover people by interest and area, send friend requests and chat privately.",live_now3:"Live now",live_now4:"Live now",
f4p:"Share your thoughts anonymously. Every confession is moderated before it appears publicly.",
how_h:"How it works",how_sub:"Start chatting in three steps.",s1h:"Choose a preference",
s1p:"All Bangladesh, Chandanaish, your district or upazila — pick one.",s2h:"Start chatting",
s2p:"You are matched instantly with someone waiting. No name or identity is shown.",s3h:"Next or End",
s3p:"Tap Next for a new person, End to finish. No history is kept.",
safe_h:"Privacy & Safety",safe_sub:"Your safety comes first. Please follow these rules.",

safe2:"Never share your phone number, address or social accounts — they are hidden automatically.",
safe3:"Never send money to anyone, or accept money offers.",
safe4:"If you feel uncomfortable, tap Report and Next. You will not be matched with that person again.",
safe5:"We keep no chat logs. When both leave, the conversation is gone.",
safe6:"In an emergency, call 999.",faq_h:"FAQ",
q1:"Do I need to sign up?",a1:"No. No account, phone number or profile. Tap the button and chat.",
q2:"Can anyone see my chat?",a2:"No. The chat is only between you and the other person. We store no chat logs.",
q3:"If I choose an area, will my address be known?",a3:"No. Area is fully optional, no GPS is used, and your exact address is never asked. Only the area name is used for matching.",
q4:"What if someone behaves badly?",a4:"Tap Report — the chat ends and you won't match with them again. Call 999 if needed.",
about_h:"Built by",about_p:"BSS (Hons.) in Political Science, Chittagong College · Instructor, Propel Coaching Center. Building free digital services for everyone from Chandanaish, Chattogram.",
ft_tag:"Stay anonymous, connect freely.",m_about:"Chandanaish Stranger is an anonymous chat platform for the people of Bangladesh, centred on the Chandanaish community. Talk to strangers with no signup, profile or chat history. Built by Robiul Hosen (BSS Hons., Political Science, Chittagong College; Instructor, Propel Coaching Center).",
t2:"Harassment, hate speech, obscenity and fraud are prohibited.",
t3:"Sharing personal info or money is entirely at your own risk; we are not liable.",t4:"We reserve the right to stop the service for rule violations.",
p1:"No account or profile is created.",p2:"Chat messages are not stored on our server; messages are sent encrypted.",
p3:"Area info is optional and used only for matching. No GPS.",p4:"Phone numbers, links and social handles are hidden automatically.",
g1:"Be polite and respectful.",g2:"If someone says no, stop — do not force.",g3:"Use Report + Next if uncomfortable.",g4:"Call 999 in an emergency.",
close1:"Close",close2:"Close",close3:"Close",close4:"Close",
wait_h:"Waiting for someone…",widen:"Search all Bangladesh",cancel:"Cancel",report:"⚠ Report",next:"Next ⏭",end:"End",
typing:"typing…",msg_ph:"Type a message…",send:"Send",
online:n=>`🟢 ${n} online now`,connecting:"Connecting…",conn_fail:"Could not connect. Check your internet and try again.",
wait_pool:p=>`You will be matched with someone waiting in "${p}". If nobody is there, please wait a little.`,
pool_anyone:"All Bangladesh",pool_chandanaish:"Chandanaish",pool_district:"Same district",pool_upazila:"Same upazila",
matched:"✅ Connected! Be polite. Never share phone number or address.",partner_left:"The other person left. Tap Next to match with someone new.",
you_left:"Chat ended.",reported:"⚠ Reported. You will not match with that person again.",stranger:"Stranger",
hidden:"[hidden]",need_dist:"Please choose a district first.",need_upa:"Please write your upazila.",
status_conn:"Connected · Anonymous",status_left:"Disconnected",
banner_wait:"💬 Someone is waiting to chat!",banner_join:"Join now",waiting_now:n=>`⏳ ${n} waiting to chat now`,bot_btn:"🤖 Chat with the assistant bot",bot_note:"Nobody around? Chat with our assistant bot. You will auto-match when a real person arrives.",bot_name:"🤖 Assistant Bot",bot_status:"Site assistant bot — not a human",bot_found:"🎉 A real person found! Connecting you now…"}};
let lang=localStorage.getItem("cs_lang")||"bn";
const T=k=>{const v=(I18N[lang]&&I18N[lang][k]);return v!==undefined?v:(I18N.bn[k]!==undefined?I18N.bn[k]:k)};
function applyLang(){document.documentElement.lang=lang;$$("[data-i]").forEach(el=>{const v=I18N[lang][el.dataset.i];if(v!==undefined)el.innerHTML=v});
$$("[data-i-ph]").forEach(el=>{const v=I18N[lang][el.dataset.iPh];if(v)el.placeholder=v});
$("#langBtn").textContent=lang==="bn"?"EN":"বাংলা";updateOnlineLine()}
$("#langBtn").onclick=()=>{lang=lang==="bn"?"en":"bn";localStorage.setItem("cs_lang",lang);applyLang()};

/* ---------- safety filter ---------- */
function filterText(s){
  const H=T("hidden");
  s=s.replace(/https?:\/\/\S+|www\.\S+/gi,H);
  s=s.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,H);
  s=s.replace(/\b(?:facebook|fb|instagram|insta|whatsapp|telegram|tiktok|imo|messenger)\s*[:.\/]?\s*[\w.]{2,}/gi,H);
  s=s.replace(/@[A-Za-z0-9_.]{3,}/g,H);
  s=s.replace(/\b[a-z0-9-]+\.(?:com|net|org|bd|me|io|xyz|info|site|online)(?:\/\S*)?/gi,H);
  s=s.replace(/\+?880[\s-]?1[3-9](?:[\s-]?\d){8}/g,H);
  s=s.replace(/\b01[3-9](?:[\s-]?\d){8}\b/g,H);
  s=s.replace(/(?:\d[\s-]?){7,}\d/g,H);
  s=s.replace(/[০-৯]/g,d=>"০১২৩৪৫৬৭৮৯".indexOf(d));
  s=s.replace(/\b01[3-9](?:[\s-]?\d){8}\b/g,H);
  s=s.replace(/(?:\d[\s-]?){7,}\d/g,H);
  return s;
}

/* ---------- state ---------- */
const myId=[...crypto.getRandomValues(new Uint8Array(9))].map(b=>b.toString(16).padStart(2,"0")).join("");
let client=null,state="idle",pref="anyone",pool="anyone",partnerId=null,partnerLabel="",aesKey=null,keyPair=null;
let waiters=new Map(),presence=new Map(),blocked=new Set(JSON.parse(localStorage.getItem("cs_blocked")||"[]"));
let lastPartner=null,lastPartnerAt=0,inviteTo=null,inviteTimer=null,waitTimer=null,pingTimer=null,lastSeen=0,typingTimer=null,myLabel="";
const topic={presence:id=>`${NS}/presence/${id}`,inbox:id=>`${NS}/inbox/${id}`,wait:(p,id)=>`${NS}/wait/${p}/${id}`};
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)}
function pub(t,obj,opts){if(client&&client.connected)client.publish(t,typeof obj==="string"?obj:JSON.stringify(obj),opts||{})}
function sendTo(id,obj){pub(topic.inbox(id),Object.assign({from:myId},obj))}

/* ---------- crypto ---------- */
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function makeKeys(){keyPair=await crypto.subtle.generateKey({name:"ECDH",namedCurve:"P-256"},true,["deriveKey"]);
  return await crypto.subtle.exportKey("jwk",keyPair.publicKey)}
async function deriveKey(pubJwk){const pub=await crypto.subtle.importKey("jwk",pubJwk,{name:"ECDH",namedCurve:"P-256"},true,[]);
  aesKey=await crypto.subtle.deriveKey({name:"ECDH",public:pub},keyPair.privateKey,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}
async function encMsg(text){const iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},aesKey,new TextEncoder().encode(text));
  return{iv:b64(iv),ct:b64(ct)}}
async function decMsg(iv,ct){const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(iv)},aesKey,unb64(ct));
  return new TextDecoder().decode(pt)}

/* ---------- connection ---------- */
let connecting=false;
function connect(){
  if(client||connecting||typeof mqtt==="undefined")return;
  connecting=true;
  const urls=qp.get("broker")?[qp.get("broker")]:BROKERS;
  let done=false;
  urls.forEach(url=>{
    let c;
    try{c=mqtt.connect(url,{clientId:"cs-"+myId+"-"+Math.random().toString(36).slice(2,7),clean:true,
      connectTimeout:6000,reconnectPeriod:2500,
      will:{topic:topic.presence(myId),payload:"",retain:true,qos:0}})}catch(e){return}
    c.on("connect",()=>{
      if(done){try{c.end(true)}catch(e){}return}
      done=true;client=c;connecting=false;
      client.subscribe([topic.inbox(myId),`${NS}/presence/+`,`${NS}/wait/+/+`]);
      heartbeatPresence();updateOnlineLine();
      if(state==="waiting"||state==="bot")joinPool();
    });
    c.on("message",(t,p)=>{if(client===c)onMessage(t,p)});
    c.on("offline",()=>{if(client===c)updateOnlineLine()});
    c.on("error",()=>{});
  });
  setTimeout(()=>{if(!done)connecting=false},12000);
  if(!connect._hb)connect._hb=setInterval(()=>{heartbeatPresence();prunePresence()},15000);
}
function heartbeatPresence(){pub(topic.presence(myId),{ts:Date.now()},{retain:true})}
function prunePresence(){const now=Date.now();for(const[k,v]of presence)if(now-v>55000)presence.delete(k);updateOnlineLine()}
function updateOnlineLine(){const el=$("#onlineLine");if(!el)return;
  if(!client||!client.connected){el.textContent=T("connecting");return}
  const n=Math.max(1,presence.size);el.textContent=T("online")(n);updateWaitMeta()}

/* ---------- matchmaking ---------- */
function poolKey(){
  if(pref==="anyone")return"anyone";
  if(pref==="chandanaish")return"chandanaish";
  const d=$("#distSel").value;
  if(pref==="district")return"dist-"+d.toLowerCase().replace(/[^a-z]+/g,"");
  return"upa-"+d.toLowerCase().replace(/[^a-z]+/g,"")+"-"+$("#upaInput").value.trim().toLowerCase().replace(/\s+/g,"");
}
function myDisplayLabel(){
  if(pref==="chandanaish"){const a=$("#areaSel").value;return a?("চন্দনাইশ · "+a.split(" (")[0]):"চন্দনাইশ"}
  if(pref==="district")return $("#distSel").value;
  if(pref==="upazila")return $("#upaInput").value.trim();
  return "বাংলাদেশ";
}
async function startWaiting(){
  if(typeof hideBanner==="function")hideBanner(false);
  state="waiting";partnerId=null;aesKey=null;inviteTo=null;
  pool=poolKey();myLabel=myDisplayLabel();
  $("#waitView").classList.add("open");$("#chatView").classList.remove("open");
  $("#waitSub").textContent=T("wait_pool")(T("pool_"+pref));
  $("#widenBtn").style.display="none";
  clearTimeout(waitTimer);clearTimeout(botOfferTimer);
  const bb=$("#botBtn"),bn=$("#botNote");if(bb)bb.style.display="none";if(bn)bn.style.display="none";
  if(pref!=="anyone")waitTimer=setTimeout(()=>{if(state==="waiting")$("#widenBtn").style.display="block"},8000);
  botOfferTimer=setTimeout(()=>{if(state==="waiting"){const b2=$("#botBtn"),n2=$("#botNote");
    if(b2){b2.textContent=T("bot_btn");b2.style.display="block"}
    if(n2){n2.textContent=T("bot_note");n2.style.display="block"}}},12000);
  startWaitClock();
  if(client&&client.connected)joinPool();
}
let waitStarted=0,waitClock=null;
function updateWaitMeta(){
  const el=$("#waitMeta");if(!el||state!=="waiting")return;
  const secs=Math.max(0,Math.floor((Date.now()-waitStarted)/1000));
  const n=client&&client.connected?Math.max(1,presence.size):0;
  el.textContent=(n?T("online")(n)+"  \u00b7  ":"")+"\u23f1 "+secs+"s";
}
function startWaitClock(){
  waitStarted=Date.now();clearInterval(waitClock);updateWaitMeta();
  waitClock=setInterval(()=>{if(state!=="waiting"){clearInterval(waitClock);return}updateWaitMeta()},1000);
}
function joinPool(){
  waiters.clear();
  client.subscribe(`${NS}/wait/${pool}/+`);
  const beat=()=>{if(state==="waiting"||state==="bot")pub(topic.wait(pool,myId),{id:myId,ts:Date.now(),label:myLabel,pool,pref},{retain:true})};
  beat();clearInterval(joinPool._t);joinPool._t=setInterval(beat,5000);
}
function leavePool(){clearInterval(joinPool._t);
  if(client){pub(topic.wait(pool,myId),"",{retain:true});client.unsubscribe(`${NS}/wait/${pool}/+`)}}
function tryInvite(){
  if((state!=="waiting"&&state!=="bot")||inviteTo)return;
  const now=Date.now();
  const cands=[...waiters.values()].filter(w=>w.id!==myId&&now-w.ts<20000&&!blocked.has(w.id)
    &&!(w.id===lastPartner&&now-lastPartnerAt<60000));
  if(!cands.length)return;
  const target=cands.sort((a,b)=>a.ts-b.ts)[0];
  inviteTo=target.id;
  makeKeys().then(pubJwk=>{
    if((state!=="waiting"&&state!=="bot")||inviteTo!==target.id)return;
    sendTo(target.id,{t:"invite",pool,label:myLabel,pub:pubJwk});
    clearTimeout(inviteTimer);
    inviteTimer=setTimeout(()=>{if(inviteTo===target.id){inviteTo=null;tryInvite()}},4000);
  });
}
async function onInvite(m){
  if((state!=="waiting"&&state!=="bot")||m.pool!==pool||blocked.has(m.from))return;
  if(inviteTo&&m.from>myId)return; /* tie-break: smaller id initiates, larger accepts */
  inviteTo=m.from;clearTimeout(inviteTimer);
  const pubJwk=await makeKeys();await deriveKey(m.pub);
  sendTo(m.from,{t:"accept",label:myLabel,pub:pubJwk});
  beginChat(m.from,m.label);
}
async function onAccept(m){
  if((state!=="waiting"&&state!=="bot")||inviteTo!==m.from)return;
  clearTimeout(inviteTimer);await deriveKey(m.pub);
  beginChat(m.from,m.label);
}
function beginChat(pid,label){
  const fromBot=(state==="bot");
  partnerId=pid;partnerLabel=label||"";state="chatting";inviteTo=null;lastSeen=Date.now();
  clearTimeout(botOfferTimer);$("#reportBtn").style.display="";
  sendSeq=0;recvSeq=1;recvBuffer.clear();clearTimeout(recvFlushTimer);
  leavePool();$("#waitView").classList.remove("open");$("#chatView").classList.add("open");
  $("#partnerLabel").textContent=T("stranger")+(partnerLabel?" · "+partnerLabel:"");
  $("#chatStatus").textContent=T("status_conn");
  $("#msgs").querySelectorAll(".bub,.sys").forEach(e=>e.remove());
  if(fromBot)addSys(T("bot_found"));addSys(T("matched"));$("#msgInput").focus();
  clearInterval(pingTimer);
  pingTimer=setInterval(()=>{if(state!=="chatting")return;
    sendTo(partnerId,{t:"ping"});
    if(Date.now()-lastSeen>40000)partnerGone()},10000);
}
function partnerGone(){
  if(state!=="chatting")return;
  state="ended";clearInterval(pingTimer);
  $("#chatStatus").textContent=T("status_left");addSys(T("partner_left"));
  lastPartner=partnerId;lastPartnerAt=Date.now();
}
function endChat(next){
  if(state==="bot"){leavePool();clearTimeout(botOfferTimer);
    if(next){startWaiting()}
    else{state="idle";$("#chatView").classList.remove("open");$("#waitView").classList.remove("open");toast(T("you_left"))}
    return}
  if(partnerId&&(state==="chatting"))sendTo(partnerId,{t:"bye"});
  lastPartner=partnerId;lastPartnerAt=Date.now();
  clearInterval(pingTimer);partnerId=null;aesKey=null;
  if(next){startWaiting()}
  else{state="idle";$("#chatView").classList.remove("open");$("#waitView").classList.remove("open");toast(T("you_left"))}
}

/* ---------- messages ---------- */
function addSys(text){const d=document.createElement("div");d.className="sys";d.textContent=text;
  $("#msgs").insertBefore(d,$("#typing"));scrollMsgs()}
function addBubble(text,me){const d=document.createElement("div");d.className="bub "+(me?"me":"them");
  d.textContent=text;const tm=document.createElement("span");tm.className="tm";
  tm.textContent=new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});d.appendChild(tm);
  $("#msgs").insertBefore(d,$("#typing"));scrollMsgs()}
function scrollMsgs(){const m=$("#msgs");m.scrollTo({top:m.scrollHeight,behavior:"smooth"})}
/* Serial message queue: bubbles always render one-by-one in order,
   even when encryption/decryption finishes out of order. */
let msgQueue=Promise.resolve(),sendSeq=0,recvSeq=1,recvBuffer=new Map(),recvFlushTimer=null;
function enqueueMsg(fn){msgQueue=msgQueue.then(fn).catch(e=>console.error("msgq",e));return msgQueue}
async function renderIncoming(m){
  try{addBubble(filterText(await decMsg(m.iv,m.ct)),false)}catch(e){console.error("dec",e)}
}
function handleIncoming(m){
  const seq=m.seq;
  if(!seq){enqueueMsg(()=>renderIncoming(m));return}
  if(seq<recvSeq)return; /* duplicate */
  if(seq>recvSeq){recvBuffer.set(seq,m);
    clearTimeout(recvFlushTimer);
    recvFlushTimer=setTimeout(()=>{ /* missing seq: flush in order anyway */
      const items=[...recvBuffer.entries()].sort((a,b)=>a[0]-b[0]);
      recvBuffer.clear();
      items.forEach(([s2,mm])=>{enqueueMsg(()=>renderIncoming(mm));recvSeq=Math.max(recvSeq,s2+1)});
    },1500);
    return}
  enqueueMsg(()=>renderIncoming(m));recvSeq++;
  while(recvBuffer.has(recvSeq)){const mm=recvBuffer.get(recvSeq);
    recvBuffer.delete(recvSeq);enqueueMsg(()=>renderIncoming(mm));recvSeq++}
}
async function sendMessage(){
  const inp=$("#msgInput");let text=inp.value.trim();
  if(!text||(state!=="chatting"&&state!=="bot"))return;
  text=filterText(text);inp.value="";inp.style.height="auto";
  if(state==="bot"){enqueueMsg(async()=>{addBubble(text,true)});botReply(text);return}
  const pid=partnerId,seq=++sendSeq;
  enqueueMsg(async()=>{
    addBubble(text,true);
    try{const e=await encMsg(text);sendTo(pid,{t:"msg",seq,iv:e.iv,ct:e.ct})}
    catch(err){console.error("enc",err)}
  });
}
async function onMessage(topicName,payload){
  const raw=payload.toString();
  if(topicName.startsWith(`${NS}/presence/`)){
    const id=topicName.split("/").pop();
    if(!raw){presence.delete(id)}else{try{presence.set(id,JSON.parse(raw).ts||Date.now())}catch(e){}}
    updateOnlineLine();return;
  }
  if(topicName.startsWith(`${NS}/wait/`)){
    const parts=topicName.split("/"),id=parts.pop(),wpool=parts.pop();
    if(!raw){waiters.delete(id);globalWaiters.delete(id);
      if(bannerFor&&bannerFor.id===id)hideBanner(false);
      updateWaitingLine();return}
    try{const w=JSON.parse(raw);w.pool=w.pool||wpool;
      const isNew=!globalWaiters.has(id);
      globalWaiters.set(id,w);updateWaitingLine();
      if(isNew)maybeShowBanner(w);
      if(wpool===pool){waiters.set(id,w);tryInvite()}
    }catch(e){}
    return;
  }
  if(topicName===topic.inbox(myId)){
    let m;try{m=JSON.parse(raw)}catch(e){return}
    if(m.t==="invite")return onInvite(m);
    if(m.t==="accept")return onAccept(m);
    if(m.from!==partnerId)return;
    lastSeen=Date.now();
    if(m.t==="msg"&&state==="chatting")handleIncoming(m);
    else if(m.t==="typing"&&state==="chatting"){$("#typing").style.display="block";scrollMsgs();
      clearTimeout(typingTimer);typingTimer=setTimeout(()=>$("#typing").style.display="none",2500)}
    else if(m.t==="bye")enqueueMsg(()=>partnerGone());
  }
}

/* ---------- UI wiring ---------- */
function fillAreas(){$("#areaSel").innerHTML='<option value="">—</option>'+AREAS.map(a=>`<option>${a}</option>`).join("")}
function fillDivs(){$("#divSel").innerHTML=Object.keys(DIVS).map(d=>`<option>${d}</option>`).join("");fillDists()}
function fillDists(){$("#distSel").innerHTML=DIVS[$("#divSel").value].map(d=>`<option>${d}</option>`).join("")}
fillAreas();fillDivs();
$("#divSel").onchange=fillDists;
$("#prefGrid").addEventListener("click",e=>{
  const b=e.target.closest(".pref");if(!b)return;
  $$(".pref").forEach(x=>x.classList.toggle("on",x===b));pref=b.dataset.pref;
  $("#areaBox").style.display=pref==="chandanaish"?"block":"none";
  $("#locBox").style.display=(pref==="district"||pref==="upazila")?"block":"none";
  $("#upaBox").style.display=pref==="upazila"?"block":"none";
});
["pointerdown","touchstart","mouseenter"].forEach(ev=>{
  $("#startBtn").addEventListener(ev,()=>connect(),{passive:true});
  $("#prefGrid").addEventListener(ev,()=>connect(),{passive:true});
});
$("#startBtn").onclick=()=>{
  if(pref==="upazila"&&!$("#upaInput").value.trim()){toast(T("need_upa"));return}
  connect();startWaiting();
};
$("#cancelWait").onclick=()=>{leavePool();clearTimeout(botOfferTimer);state="idle";$("#waitView").classList.remove("open")};
$("#widenBtn").onclick=()=>{leavePool();pref="anyone";
  $$(".pref").forEach(x=>x.classList.toggle("on",x.dataset.pref==="anyone"));
  $("#areaBox").style.display="none";$("#locBox").style.display="none";startWaiting()};
$("#nextBtn").onclick=()=>endChat(true);
$("#endBtn").onclick=()=>endChat(false);
$("#reportBtn").onclick=()=>{
  if(state==="bot")return;
  if(partnerId){blocked.add(partnerId);localStorage.setItem("cs_blocked",JSON.stringify([...blocked].slice(-200)))}
  toast(T("reported"));endChat(true);
};
$("#sendBtn").onclick=sendMessage;
$("#msgInput").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendMessage()}});
let lastTypingSent=0;
$("#msgInput").addEventListener("input",e=>{
  e.target.style.height="auto";e.target.style.height=Math.min(110,e.target.scrollHeight)+"px";
  if(state==="chatting"&&Date.now()-lastTypingSent>2000){lastTypingSent=Date.now();sendTo(partnerId,{t:"typing"})}
});
$$("[data-modal]").forEach(b=>b.onclick=()=>$("#"+b.dataset.modal).classList.add("open"));
$$("[data-close]").forEach(b=>b.onclick=()=>b.closest(".modal").classList.remove("open"));
$$(".modal").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)m.classList.remove("open")}));
window.addEventListener("beforeunload",()=>{
  if(state==="chatting"&&partnerId)sendTo(partnerId,{t:"bye"});
  if(state==="waiting"||state==="bot")pub(topic.wait(pool,myId),"",{retain:true});
  pub(topic.presence(myId),"",{retain:true});
});
/* ---------- waiting banner + live waiting count ---------- */
let globalWaiters=new Map(),bannerFor=null,bannerTimer=null,bannerCooldownUntil=0;
function freshWaiters(){const now=Date.now();
  return [...globalWaiters.values()].filter(w=>w.id!==myId&&now-w.ts<20000&&!blocked.has(w.id))}
function updateWaitingLine(){const el=$("#waitingLine");if(!el)return;
  const n=freshWaiters().length;
  if(n>0&&state!=="waiting"){el.textContent=T("waiting_now")(n);el.style.display="block"}
  else el.style.display="none"}
function hideBanner(cooldown){const b=$("#waitBanner");if(b)b.classList.remove("show");
  bannerFor=null;clearTimeout(bannerTimer);
  if(cooldown)bannerCooldownUntil=Date.now()+30000}
function maybeShowBanner(w){
  if(!w||w.id===myId||blocked.has(w.id))return;
  if(state==="waiting"||state==="chatting"||state==="bot")return;
  if(Date.now()-w.ts>15000)return; /* stale retained message */
  if(bannerFor||Date.now()<bannerCooldownUntil)return;
  bannerFor=w;
  $("#waitBannerText").textContent=T("banner_wait");
  $("#waitBannerJoin").textContent=T("banner_join");
  $("#waitBanner").classList.add("show");
  clearTimeout(bannerTimer);
  bannerTimer=setTimeout(()=>hideBanner(true),15000);
}
function setPrefUI(p){pref=p;
  $$(".pref").forEach(x=>x.classList.toggle("on",x.dataset.pref===p));
  $("#areaBox").style.display=p==="chandanaish"?"block":"none";
  $("#locBox").style.display=(p==="district"||p==="upazila")?"block":"none";
  $("#upaBox").style.display=p==="upazila"?"block":"none"}
function joinWaiterPool(w){
  const p=(w&&w.pool)||"anyone";
  if(p==="chandanaish")setPrefUI("chandanaish");
  else if(p.startsWith("dist-")||p.startsWith("upa-")){
    const slug=p.startsWith("dist-")?p.slice(5):p.slice(4).split("-")[0];
    let found=null;
    for(const dv of Object.keys(DIVS))for(const d of DIVS[dv])
      if(d.toLowerCase().replace(/[^a-z]+/g,"")===slug)found=[dv,d];
    if(found){$("#divSel").value=found[0];fillDists();$("#distSel").value=found[1];
      if(p.startsWith("upa-")){$("#upaInput").value=p.slice(4).split("-").slice(1).join("-")||"x";
        setPrefUI("upazila")}
      else setPrefUI("district")}
    else setPrefUI("anyone");
  }
  else setPrefUI("anyone");
  connect();startWaiting();
}
$("#waitBannerJoin").onclick=()=>{const w=bannerFor;hideBanner(false);
  const sv=$("#socialView");if(sv)sv.classList.remove("open");
  joinWaiterPool(w)};
$("#waitBannerClose").onclick=()=>hideBanner(true);
setInterval(()=>{const now=Date.now();
  for(const[k,v]of globalWaiters)if(now-v.ts>25000)globalWaiters.delete(k);
  if(bannerFor&&!globalWaiters.has(bannerFor.id))hideBanner(false);
  updateWaitingLine()},5000);
applyLang();connect();


/* ---------- disclosed assistant bot (not a human) ---------- */
let botOfferTimer=null,botTurns=0,botLang="bn";
function openBot(){
  if(state!=="waiting")return;
  state="bot";botTurns=0;
  $("#waitView").classList.remove("open");$("#chatView").classList.add("open");
  $("#partnerLabel").textContent=T("bot_name");
  $("#chatStatus").textContent=T("bot_status");
  $("#reportBtn").style.display="none";
  $("#msgs").querySelectorAll(".bub,.sys").forEach(e=>e.remove());
  addSys(lang==="bn"?"🤖 আমি সঙ্গী বট — এই সাইটের সহকারী বট, মানুষ নই। আসল মানুষ এলেই অটোমেটিক তার সঙ্গে ম্যাচ হয়ে যাবে।":"🤖 I am the assistant bot of this site — not a human. You will auto-match when a real person arrives.");
  botSay(lang==="bn"?"হ্যালো! 👋 আমি সঙ্গী বট। এখন অনলাইনে কেউ নেই, তাই আমি গল্প করতে এলাম। কেমন আছেন?":"Hello! 👋 I am the assistant bot. Nobody is online right now, so I came to chat. How are you?");
  $("#msgInput").focus();
}
function botSay(text){
  const delay=700+Math.min(1600,text.length*18)+Math.random()*500;
  setTimeout(()=>{if(state!=="bot")return;
    $("#typing").style.display="block";scrollMsgs();
    setTimeout(()=>{if(state!=="bot")return;
      $("#typing").style.display="none";
      enqueueMsg(async()=>{if(state==="bot")addBubble(text,false)});
    },delay);
  },350);
}
const pick=a=>a[Math.floor(Math.random()*a.length)];
function botBrain(raw){
  const t=raw.toLowerCase();
  const en=/[a-z]{3,}/.test(t)&&!/[\u0980-\u09ff]/.test(t);
  botLang=en?"en":"bn";botTurns++;
  const has=(...ws)=>ws.some(w=>t.includes(w));
  if(has("মানুষ","human","real person","তুমি কি মানুষ","are you human","are you real","bot","বট"))
    return en?"I am a bot — the site's assistant bot, not a human. I keep you company until a real person arrives, then you auto-match with them. 🙂"
             :"আমি একটা বট — এই সাইটের সহকারী বট, মানুষ নই। আসল মানুষ না আসা পর্যন্ত আমি সঙ্গ দিচ্ছি, এলেই অটোমেটিক ম্যাচ হয়ে যাবে। 🙂";
  if(has("নম্বর","phone","number","ঠিকানা","address","facebook","whatsapp","imo","telegram"))
    return en?"Please never share your phone number, address or social accounts here — they get hidden automatically for your safety. 🔒"
             :"ফোন নম্বর, ঠিকানা বা সোশ্যাল অ্যাকাউন্ট এখানে শেয়ার করবেন না — নিরাপত্তার জন্য এগুলো অটোমেটিক লুকিয়ে দেওয়া হয়। 🔒";
  if(has("টাকা","money","bkash","বিকাশ","নগদ"))
    return en?"Never send money to anyone you meet here. Stay safe! 🛡️":"এখানে পরিচিত কাউকে টাকা পাঠাবেন না। সাবধানে থাকুন! 🛡️";
  if(has("কেমন আছ","kemon","how are you","ki obostha","কি অবস্থা"))
    return en?pick(["I am doing great, thanks! How about you? 😊","All good here! How is your day going?"])
             :pick(["আমি ভালো আছি, ধন্যবাদ! 😊 আপনি কেমন আছেন?","ভালোই চলছে! আপনার দিন কেমন যাচ্ছে?"]);
  if(has("ভালো","valo","good","fine","alhamdulillah","আলহামদুলিল্লাহ"))
    return en?pick(["Glad to hear that! 😊 Where are you from?","Nice! What do you like to do in your free time?"])
             :pick(["শুনে ভালো লাগলো! 😊 আপনি কোথা থেকে বলছেন?","বাহ! অবসরে কী করতে ভালো লাগে আপনার?"]);
  if(has("চন্দনাইশ","chandanaish","বরমা","দোহাজারী","সাতবাড়িয়া","চট্টগ্রাম","chattogram","chittagong"))
    return en?"Oh nice, our own area! 🏡 Chandanaish is the heart of this site. Which part are you from?"
             :"ওহ, আমাদের নিজের এলাকা! 🏡 চন্দনাইশই এই সাইটের প্রাণ। আপনি কোন এলাকার?";
  if(has("ঢাকা","dhaka","খুলনা","রাজশাহী","সিলেট","বরিশাল","রংপুর","কুমিল্লা","কক্সবাজার"))
    return en?"Nice place! This site is for all of Bangladesh, with Chandanaish at its heart. 🇧🇩"
             :"সুন্দর জায়গা! এই সাইট সারা বাংলাদেশের জন্য, কেন্দ্রে চন্দনাইশ। 🇧🇩";
  if(has("নাম","name","তুমি কে","who are you","কে তুমি"))
    return en?"I am Songi Bot, the assistant bot of Chandanaish Stranger — not a human. And your identity stays secret here, no name needed. 🤖"
             :"আমি সঙ্গী বট, Chandanaish Stranger-এর সহকারী বট — মানুষ নই। আর এখানে আপনার পরিচয় গোপনই থাকবে, নাম লাগবে না। 🤖";
  if(has("কী কর","কি কর","ki kor","what are you doing","করছো","করছ"))
    return en?"Just waiting with you for a real person to arrive. Meanwhile, tell me — tea or coffee? ☕"
             :"আপনার সঙ্গে আসল মানুষের অপেক্ষা করছি। এর মধ্যে বলুন তো — চা না কফি? ☕";
  if(has("চা","tea","কফি","coffee"))
    return en?"Good choice! ☕ A cup of tea and a good chat — perfect combo."
             :"দারুণ পছন্দ! ☕ এক কাপ চা আর ভালো আড্ডা — পারফেক্ট।";
  if(has("খেলা","football","cricket","ক্রিকেট","ফুটবল","game"))
    return en?"Sports fan! ⚽🏏 Football or cricket — which one wins for you?"
             :"খেলার ভক্ত! ⚽🏏 ফুটবল না ক্রিকেট — কোনটা বেশি পছন্দ?";
  if(has("গান","music","song","সিনেমা","movie","film"))
    return en?"Nice taste! 🎵 Music makes waiting easier, right?"
             :"ভালো রুচি! 🎵 গান শুনলে অপেক্ষা সহজ হয়ে যায়, তাই না?";
  if(has("পড়া","study","student","ছাত্র","কলেজ","college","স্কুল","school","পরীক্ষা","exam"))
    return en?"Study life is tough but worth it. 📚 Which class/year are you in?"
             :"পড়াশোনার জীবন কষ্টের হলেও মূল্যবান। 📚 কোন ক্লাসে/বর্ষে পড়েন?";
  if(has("কাজ","job","চাকরি","ব্যবসা","business","work"))
    return en?"Hardworking people build everything. 💪 How was work today?"
             :"পরিশ্রমী মানুষরাই সব গড়ে। 💪 আজ কাজ কেমন গেল?";
  if(has("জোক","joke","হাসি","funny","মজা"))
    return en?pick(["Why did the phone go to the doctor? It had a virus! 😄","I told my computer I needed a break — now it will not stop showing me KitKat ads. 😄"])
             :pick(["শিক্ষক: বলো তো, সবচেয়ে দ্রুত কী? ছাত্র: ভাবনা স্যার, চোখের পলকেই চলে আসে! 😄","এক লোক ডাক্তারের কাছে গেল: স্যার, আমি সব ভুলে যাই। ডাক্তার: কবে থেকে? লোক: কী কবে থেকে? 😄"]);
  if(has("বন্ধু","friend","find friends","confession","কনফেশন","কীভাবে","কিভাবে","how","help","সাহায্য"))
    return en?"Quick guide: Start Chatting matches you with a stranger. Find Friends lets you add friends and chat. Confession lets you share thoughts anonymously (moderated). Invite friends with the Share button so more people come online! 📲"
             :"ছোট্ট গাইড: চ্যাট শুরু করলে অচেনা কারো সঙ্গে ম্যাচ হবে। Find Friends-এ বন্ধু যোগ করে চ্যাট করা যায়। Confession-এ নাম গোপনে মনের কথা লেখা যায় (মডারেশন হয়)। শেয়ার বাটনে বন্ধুদের ডাকলে আরও মানুষ অনলাইনে আসবে! 📲";
  if(has("বিরক্ত","boring","bore","একা","lonely","sad","মন খারাপ","কষ্ট"))
    return en?"Sorry you feel that way. 🌸 I am here to chat, and a real person may arrive any moment. Want a joke?"
             :"শুনে খারাপ লাগলো। 🌸 আমি আছি গল্প করার জন্য, আসল মানুষও যেকোনো মুহূর্তে আসতে পারে। একটা জোক শুনবেন?";
  if(has("ধন্যবাদ","thank","shukriya"))
    return en?"You are most welcome! 😊":"আপনাকে স্বাগতম! 😊";
  if(has("বাই","bye","আল্লাহ হাফেজ","allah hafez","যাই","ঘুম"))
    return en?"Allah Hafez! 👋 Come back anytime.":"আল্লাহ হাফেজ! 👋 আবার আসবেন কিন্তু।";
  if(has("হাই","হ্যালো","hello","hi","hey","আসসালামু","salam","সালাম"))
    return en?pick(["Hello hello! 👋 How is your day?","Hey there! 😊 Where are you chatting from?"])
             :pick(["হ্যালো হ্যালো! 👋 দিন কেমন যাচ্ছে?","আসসালামু আলাইকুম! 😊 কোথা থেকে চ্যাট করছেন?"]);
  if(has("হ্যাঁ","হুম","hm","yes","ok","ঠিক","আচ্ছা","accha"))
    return en?pick(["Great! Tell me something about yourself — hobbies? 😊","Nice. Tea or coffee person? ☕","Okay! Football or cricket? ⚽"])
             :pick(["বাহ! নিজের সম্পর্কে কিছু বলুন — শখ কী? 😊","আচ্ছা, চা-খোর না কফি-খোর? ☕","ঠিক আছে! ফুটবল না ক্রিকেট? ⚽"]);
  if(has("না","no","na "))
    return en?"No problem at all. 🙂 We can talk about anything — or just wait together for a real person."
             :"কোনো সমস্যা নেই। 🙂 যেকোনো বিষয়ে গল্প করা যায় — অথবা একসঙ্গে আসল মানুষের অপেক্ষা করি।";
  if(t.includes("?")||has("কেন","কী","কি ","কখন","কোথায়","why","what","when","where"))
    return en?"Good question! I am a simple bot, so I may not know everything — but a real person will match with you soon. Meanwhile, ask me for a joke or site help. 🤖"
             :"ভালো প্রশ্ন! আমি সাধারণ একটা বট, সব জানি না — তবে আসল মানুষ শীঘ্রই ম্যাচ হবে। এর মধ্যে জোক বা সাইটের সাহায্য চাইতে পারেন। 🤖";
  return en?pick(["Interesting! Tell me more. 😊","Hmm, I see. And then?","That sounds nice! What else is new?","Got it! By the way, where are you from?","Ha, nice one! 😄 What do you do for fun?"])
           :pick(["মজার তো! আরও বলুন। 😊","হুম, বুঝলাম। তারপর?","শুনতে ভালো লাগছে! আর কী খবর?","আচ্ছা! যাই হোক, আপনি কোথাকার?","হা হা, দারুণ! 😄 অবসরে কী করেন?"]);
}
function botReply(text){
  const reply=botBrain(text);
  botSay(reply);
  if(botTurns===4)setTimeout(()=>{if(state==="bot")botSay(botLang==="en"
    ?"Tip: share the site link with friends — the more people online, the faster real matches happen! 📲"
    :"টিপস: বন্ধুদের সাইটের লিংক শেয়ার করুন — যত বেশি মানুষ অনলাইনে, তত দ্রুত আসল ম্যাচ হবে! 📲")},2600);
}
const _botBtn=$("#botBtn");if(_botBtn)_botBtn.onclick=openBot;

/* ---------- PWA install ---------- */
if("serviceWorker" in navigator&&location.protocol.startsWith("http")){
  navigator.serviceWorker.register("sw.js").catch(()=>{});
}
let deferredInstall=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e});
window.addEventListener("appinstalled",()=>{deferredInstall=null;toast(lang==="bn"?"✅ অ্যাপ ইনস্টল হয়েছে!":"✅ App installed!")});
$("#installBtn").onclick=async()=>{
  if(deferredInstall){deferredInstall.prompt();
    const r=await deferredInstall.userChoice;deferredInstall=null;
    if(r.outcome!=="accepted")toast(lang==="bn"?"পরে আবার ইনস্টল করতে পারবেন।":"You can install later.");
    return;}
  toast(lang==="bn"
    ?"Chrome-এর ⋮ মেনু → 'Add to Home screen' / 'Install app' চাপুন।"
    :"Tap Chrome ⋮ menu → 'Add to Home screen' / 'Install app'.");
};
