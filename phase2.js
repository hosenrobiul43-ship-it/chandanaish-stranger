"use strict";
/* Chandanaish Stranger — Phase 2: accounts, Find Friends, Confession, Admin.
   Firebase (Spark free). Anonymous MQTT chat (app.js) works without an account. */
(function(){
const ADMIN_EMAIL="hosenrobiul43@gmail.com";
const CATS=["Love & Relationships","Friendship","Education","Personal Thoughts","Life Stories","Funny Moments","Social Issues","Other"];
let db=null,auth=null,me=null,myProfile=null,unsubs=[];
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const el=id=>document.getElementById(id);
function bn(){return (typeof lang==="undefined"||lang==="bn")}
function L(b,e){return bn()?b:e}
function msg(html,kind){el("socMsg").innerHTML=html?`<div class="${kind==="ok"?"okbox":"err"}">${html}</div>`:""}
function authMsg(html,kind){el("authMsg").innerHTML=html?`<div class="${kind==="ok"?"okbox":"err"}">${html}</div>`:""}
function errText(e){
  const c=(e&&e.code)||"";
  if(c.includes("permission-denied"))return L("ডাটাবেজের অনুমতি এখনো চালু হয়নি (Firestore rules প্রকাশ বাকি)। অ্যাডমিনকে জানান।","Database permission is not enabled yet (Firestore rules not published). Please inform the admin.");
  if(c.includes("operation-not-allowed"))return L("গেস্ট ব্যবহার এখনো চালু হয়নি। অ্যাডমিনকে Firebase-এ Anonymous login চালু করতে হবে।","Guest use is not enabled yet. The admin must enable Anonymous sign-in in Firebase.");
  if(c.includes("email-already-in-use"))return L("এই ইমেইলে আগেই অ্যাকাউন্ট আছে। লগইন করুন।","Account already exists. Please log in.");
  if(c.includes("invalid-credential")||c.includes("wrong-password")||c.includes("user-not-found"))return L("ইমেইল বা পাসওয়ার্ড ভুল।","Wrong email or password.");
  if(c.includes("weak-password"))return L("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন।","Password must be at least 6 characters.");
  if(c.includes("invalid-email"))return L("সঠিক ইমেইল দিন।","Enter a valid email.");
  if(c.includes("requires-recent-login"))return L("নিরাপত্তার জন্য আবার লগইন করে চেষ্টা করুন।","Please log in again and retry.");
  return L("কিছু একটা সমস্যা হয়েছে: ","Something went wrong: ")+esc((e&&e.message)||e);
}
try{
  firebase.initializeApp({apiKey:"AIzaSyCj7Xmzo-E3uNKoabxn6NWS-REuwZvhuKk",authDomain:"chandanaish-stranger.firebaseapp.com",projectId:"chandanaish-stranger",storageBucket:"chandanaish-stranger.firebasestorage.app",messagingSenderId:"310284220982",appId:"1:310284220982:web:28d97378f8e88dcf0c7697"});
  auth=firebase.auth();db=firebase.firestore();
}catch(e){console.error("firebase init",e)}
const FV=()=>firebase.firestore.FieldValue;
const TS=()=>FV().serverTimestamp();
function isAdmin(){return me&&me.email===ADMIN_EMAIL}
function clean(t,max){return filterText(String(t||"").trim()).slice(0,max||1000)}

/* ---------- view / tabs ---------- */
let curTab="friends";
function openSocial(tab){
  el("socialView").classList.add("open");document.body.style.overflow="hidden";
  switchTab(tab||curTab);
  if((tab||curTab)!=="admin")ensureGuest();
}
function closeSocial(){el("socialView").classList.remove("open");document.body.style.overflow="";
  unsubs.forEach(u=>{try{u()}catch(e){}});unsubs=[]}
function switchTab(tab){
  curTab=tab;msg("");
  document.querySelectorAll("#socTabs .tab").forEach(b=>b.classList.toggle("on",b.dataset.tab===tab));
  ["friends","confession","profile","admin"].forEach(t=>el("tab-"+t).style.display=t===tab?"block":"none");
  el("socTitle").textContent={friends:"🤝 Find Friends",confession:"🤫 Anonymous Confession",
    profile:L("👤 আমার প্রোফাইল","👤 My Profile"),admin:"🛠 Admin Dashboard"}[tab];
  el("socSub").textContent=me?(myProfile&&myProfile.nickname?myProfile.nickname:(me.email||L("গেস্ট","Guest"))):L("সরাসরি ব্যবহার করুন","Use directly");
  if(tab==="friends")renderFriends();
  if(tab==="confession")renderConfessions();
  if(tab==="profile")renderProfile();
  if(tab==="admin")renderAdmin();
}
el("socBack").onclick=closeSocial;
document.querySelectorAll("#socTabs .tab").forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
document.querySelectorAll("[data-open-tab]").forEach(b=>b.onclick=()=>{
  openSocial(b.dataset.openTab)});
function needLogin(box){
  box.innerHTML=`<div class="fcard"><h3>${L("সরাসরি শুরু হচ্ছে…","Starting directly…")}</h3>
  <p class="mut">${L("লগইন লাগবে না। এক মুহূর্ত অপেক্ষা করুন।","No login needed. Please wait a moment.")}</p></div>`;
  ensureGuest();
}
let guestPromise=null;
async function ensureGuest(){
  if(me){maybeAskNickname();return me}
  if(guestPromise)return guestPromise;
  if(!auth){msg(L("সার্ভিস লোড হয়নি। ইন্টারনেট দেখে পেজ রিফ্রেশ করুন।","Service did not load. Check internet and refresh."));return null}
  guestPromise=(async()=>{
    try{
      await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
      const cred=await auth.signInAnonymously();
      me=cred.user;
      await ensureProfile();
      updateAccountBtn();maybeAskNickname();
      if(el("socialView").classList.contains("open"))switchTab(curTab);
      return me;
    }catch(e){msg(errText(e));return null}
    finally{guestPromise=null}
  })();
  return guestPromise;
}
function nicknameChosen(){
  return myProfile&&(myProfile.nicknameSet===true||
    (myProfile.nickname&&!/^Stranger-/.test(myProfile.nickname)));
}
function maybeAskNickname(){
  if(me&&myProfile&&!nicknameChosen()&&el("socialView").classList.contains("open"))
    el("nickModal").classList.add("open");
}

/* ---------- auth ---------- */
function updateAccountBtn(){
  el("accountBtn").textContent="👤 "+((myProfile&&nicknameChosen()&&myProfile.nickname)||L("প্রোফাইল","Profile"));
  el("adminTab").style.display=isAdmin()?"":"none";
}
el("accountBtn").onclick=()=>openSocial("profile");
el("nickSave").onclick=async()=>{
  const nick=clean(el("nickInput").value,30);
  if(nick.length<2){el("nickMsg").innerHTML=`<div class="err">${L("ডাকনাম কমপক্ষে ২ অক্ষরের দিন।","Nickname must be at least 2 characters.")}</div>`;return}
  if(!me)await ensureGuest();
  if(!me)return;
  try{
    await db.collection("users").doc(me.uid).set({nickname:nick,nicknameSet:true,discoverable:true},{merge:true});
    myProfile=Object.assign({},myProfile,{nickname:nick,nicknameSet:true,discoverable:true});
    el("nickModal").classList.remove("open");updateAccountBtn();
    toast(L("✅ শুরু হয়ে গেছে","✅ You're in"));
    if(el("socialView").classList.contains("open"))switchTab(curTab);
  }catch(e){el("nickMsg").innerHTML=`<div class="err">${errText(e)}</div>`}
};
el("nickInput").addEventListener("keydown",e=>{if(e.key==="Enter")el("nickSave").click()});
async function ensureProfile(){
  if(!me)return;
  const ref=db.collection("users").doc(me.uid);
  const snap=await ref.get();
  if(!snap.exists){
    const nick="Stranger-"+me.uid.slice(0,5);
    await ref.set({nickname:nick,nicknameSet:false,district:"",upazila:"",area:"",interests:[],discoverable:true,suspended:false,createdAt:TS()});
    myProfile={nickname:nick,nicknameSet:false,district:"",upazila:"",area:"",interests:[],discoverable:true,suspended:false};
  }else myProfile=snap.data();
}
if(auth)auth.onAuthStateChanged(async u=>{
  me=u;myProfile=null;
  if(me){try{await ensureProfile()}catch(e){msg(errText(e))}}
  updateAccountBtn();
  if(el("socialView").classList.contains("open"))switchTab(curTab);
});
el("loginBtn").onclick=async()=>{authMsg("");if(!auth){authMsg(L("লগইন সার্ভিস লোড হয়নি। ইন্টারনেট দেখে পেজ রিফ্রেশ করুন।","Login service did not load. Check internet and refresh."));return}
  try{await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
    await auth.signInWithEmailAndPassword(el("authEmail").value.trim(),el("authPass").value);
    el("authModal").classList.remove("open");toast(L("✅ লগইন হয়েছে","✅ Logged in"));
    openSocial(isAdmin()?"admin":"profile")}
  catch(e){authMsg(errText(e))}};
el("signupBtn").onclick=async()=>{authMsg("");if(!auth){authMsg(L("লগইন সার্ভিস লোড হয়নি। ইন্টারনেট দেখে পেজ রিফ্রেশ করুন।","Login service did not load. Check internet and refresh."));return}
  const em=el("authEmail").value.trim(),pw=el("authPass").value;
  try{await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
    if(me&&me.isAnonymous){
      try{await me.linkWithCredential(firebase.auth.EmailAuthProvider.credential(em,pw))}
      catch(e){
        if((e.code||"").includes("email-already-in-use")||(e.code||"").includes("credential-already-in-use"))
          await auth.signInWithEmailAndPassword(em,pw);
        else throw e;
      }
    }else await auth.createUserWithEmailAndPassword(em,pw);
    el("authModal").classList.remove("open");toast(L("✅ অ্যাকাউন্ট তৈরি হয়েছে","✅ Account created"));openSocial("profile")}
  catch(e){authMsg(errText(e))}};
el("resetBtn").onclick=async()=>{authMsg("");if(!auth){authMsg(L("লগইন সার্ভিস লোড হয়নি। ইন্টারনেট দেখে পেজ রিফ্রেশ করুন।","Login service did not load. Check internet and refresh."));return}
  const em=el("authEmail").value.trim();
  if(!em){authMsg(L("আগে ইমেইল লিখুন, তারপর এই বাটনে চাপ দিন।","Write your email first, then tap this."));return}
  try{await auth.sendPasswordResetEmail(em);
    authMsg(L("✅ পাসওয়ার্ড রিসেটের ইমেইল পাঠানো হয়েছে। ইনবক্স দেখুন।","✅ Password reset email sent. Check your inbox."),"ok")}
  catch(e){authMsg(errText(e))}};

/* ---------- profile ---------- */
function renderProfile(){
  const box=el("tab-profile");
  if(!me)return needLogin(box);
  const p=myProfile||{};
  const distOpts=[""].concat(...Object.values(DIVS)).map(d=>`<option ${d===p.district?"selected":""}>${esc(d)}</option>`).join("");
  const areaOpts=[""].concat(AREAS).map(a=>`<option ${a===p.area?"selected":""}>${esc(a)}</option>`).join("");
  box.innerHTML=`<div class="fcard">
  <h3>${L("অ্যানোনিমাস প্রোফাইল","Anonymous profile")}</h3>
  <p class="mut">${L("শুধু ডাকনাম, এলাকা ও আগ্রহ দেখা যাবে। ইমেইল/ফোন কখনো নয়।","Only nickname, area and interests are shown. Never email/phone.")}</p>
  <label>${L("ডাকনাম (Nickname)","Nickname")}</label>
  <input id="pfNick" maxlength="30" value="${esc(p.nickname||"")}">
  <label>${L("জেলা (ঐচ্ছিক)","District (optional)")}</label>
  <select id="pfDist">${distOpts}</select>
  <label>${L("উপজেলা (ঐচ্ছিক)","Upazila (optional)")}</label>
  <input id="pfUpa" maxlength="40" value="${esc(p.upazila||"")}" placeholder="${L("যেমন: চন্দনাইশ","e.g. Chandanaish")}">
  <label>${L("চন্দনাইশের এলাকা (ঐচ্ছিক)","Chandanaish area (optional)")}</label>
  <select id="pfArea">${areaOpts}</select>
  <label>${L("আগ্রহ (কমা দিয়ে লিখুন, ঐচ্ছিক)","Interests (comma separated, optional)")}</label>
  <input id="pfInt" maxlength="200" value="${esc((p.interests||[]).join(", "))}" placeholder="football, books, music">
  <label style="display:flex;gap:8px;align-items:center;margin:8px 0">
    <input type="checkbox" id="pfDisc" style="width:auto;margin:0" ${p.discoverable!==false?"checked":""}>
    ${L("Find Friends-এ আমাকে দেখান","Show me in Find Friends")}</label>
  <div class="row"><button class="small-btn primary" id="pfSave">${L("সেভ করুন","Save")}</button>
  <button class="small-btn" id="pfLogout">${L("লগআউট","Log out")}</button>
  <button class="small-btn danger" id="pfDelete">${L("অ্যাকাউন্ট মুছুন","Delete account")}</button></div>
  </div>
  <div class="fcard"><h3>${L("ইমেইল অ্যাকাউন্ট (ঐচ্ছিক)","Email account (optional)")}</h3>
  <p class="mut">${me.isAnonymous?L("আপনি এখন গেস্ট হিসেবে সরাসরি ব্যবহার করছেন। চাইলে ইমেইল অ্যাকাউন্ট যোগ করতে পারেন; অ্যাডমিন এখান থেকে ইমেইল দিয়ে লগইন করবেন।","You are using it directly as a guest. You may optionally add an email account; the admin signs in with email here."):esc(me.email||"")}</p>
  ${me.isAnonymous?`<button class="small-btn" id="emailLoginBtn">${L("অ্যাডমিন / ইমেইল লগইন","Admin / email login")}</button>`:""}
  </div>
  <div class="fcard"><h3>${L("মতামত পাঠান","Send feedback")}</h3>
  <textarea id="fbText" rows="3" maxlength="1000" placeholder="${L("আপনার মতামত লিখুন…","Write your feedback…")}"></textarea>
  <button class="small-btn primary" id="fbSend">${L("পাঠান","Send")}</button></div>`;
  el("pfSave").onclick=async()=>{
    const nick=clean(el("pfNick").value,30);
    if(nick.length<2){msg(L("ডাকনাম কমপক্ষে ২ অক্ষরের দিন।","Nickname must be at least 2 characters."));return}
    const data={nickname:nick,nicknameSet:true,district:el("pfDist").value,upazila:clean(el("pfUpa").value,40),
      area:el("pfArea").value,discoverable:el("pfDisc").checked,
      interests:el("pfInt").value.split(",").map(x=>clean(x,30)).filter(Boolean).slice(0,10)};
    try{await db.collection("users").doc(me.uid).set(data,{merge:true});
      myProfile=Object.assign({},myProfile,data);updateAccountBtn();
      msg(L("✅ প্রোফাইল সেভ হয়েছে।","✅ Profile saved."),"ok")}
    catch(e){msg(errText(e))}};
  el("pfLogout").onclick=async()=>{await auth.signOut();closeSocial();toast(L("লগআউট হয়েছে","Logged out"))};
  el("pfDelete").onclick=async()=>{
    if(!confirm(L("সত্যিই অ্যাকাউন্ট মুছে ফেলবেন? প্রোফাইল মুছে যাবে।","Really delete your account? Your profile will be removed.")))return;
    try{await db.collection("users").doc(me.uid).delete();await me.delete();
      closeSocial();toast(L("অ্যাকাউন্ট মুছে ফেলা হয়েছে","Account deleted"))}
    catch(e){msg(errText(e))}};
  const emailBtn=el("emailLoginBtn");
  if(emailBtn)emailBtn.onclick=()=>el("authModal").classList.add("open");
  el("fbSend").onclick=async()=>{
    const t=clean(el("fbText").value,1000);if(!t)return;
    try{await db.collection("feedback").add({uid:me.uid,text:t,createdAt:TS()});
      el("fbText").value="";msg(L("✅ মতামত পাঠানো হয়েছে। ধন্যবাদ!","✅ Feedback sent. Thank you!"),"ok")}
    catch(e){msg(errText(e))}};
}

/* ---------- friends ---------- */
let friendChatWith=null,friendChatUnsub=null;
async function myBlocks(){
  try{const s=await db.collection("users").doc(me.uid).collection("blocks").get();
    return new Set(s.docs.map(d=>d.id))}catch(e){return new Set()}
}
async function renderFriends(){
  const box=el("tab-friends");
  if(!me)return needLogin(box);
  box.innerHTML=`<div class="fcard"><p class="mut">${L("লোড হচ্ছে…","Loading…")}</p></div>`;
  try{
    const blocks=await myBlocks();
    const [usersSnap,reqFrom,reqTo]=await Promise.all([
      db.collection("users").where("discoverable","==",true).limit(60).get(),
      db.collection("friendRequests").where("from","==",me.uid).get(),
      db.collection("friendRequests").where("to","==",me.uid).get()]);
    const reqs={};const friends=[];const incoming=[];
    reqFrom.docs.concat(reqTo.docs).forEach(d=>{const r=d.data();r.id=d.id;
      const other=r.from===me.uid?r.to:r.from;reqs[other]=r;
      if(r.status==="accepted")friends.push(other);
      if(r.status==="pending"&&r.to===me.uid)incoming.push(r)});
    const users={};usersSnap.docs.forEach(d=>users[d.id]=d.data());
    const missing=friends.filter(f=>!users[f]);
    for(const f of missing){try{const s=await db.collection("users").doc(f).get();
      if(s.exists)users[f]=s.data()}catch(e){}}
    const card=(uid,u,actions)=>`<div class="fcard"><div class="row" style="justify-content:space-between">
      <div><b>${esc(u.nickname||"Stranger")}</b>
      <div class="mut">${esc([u.area,u.upazila,u.district].filter(Boolean).join(" · "))}</div>
      <div>${(u.interests||[]).map(i=>`<span class="pill">${esc(i)}</span>`).join("")}</div></div>
      <div class="row">${actions}</div></div></div>`;
    let h="";
    if(incoming.length){h+=`<h3 style="margin:6px 0 10px">📩 ${L("বন্ধুর অনুরোধ এসেছে","Friend requests received")} (${incoming.length})</h3>`;
      h+=incoming.map(r=>card(r.from,users[r.from]||{},
        `<button class="small-btn primary" data-acc="${r.id}">${L("গ্রহণ","Accept")}</button>
         <button class="small-btn" data-rej="${r.id}">${L("বাতিল","Reject")}</button>`)).join("")}
    h+=`<h3 style="margin:14px 0 10px">🤝 ${L("আমার বন্ধুরা","My friends")} (${friends.length})</h3>`;
    h+=friends.length?friends.map(f=>card(f,users[f]||{},
      `<button class="small-btn primary" data-chat="${f}">${L("💬 চ্যাট","💬 Chat")}</button>
       <button class="small-btn" data-unfriend="${reqs[f].id}">${L("বন্ধু সরান","Remove")}</button>
       <button class="small-btn danger" data-block="${f}">${L("ব্লক","Block")}</button>`)).join("")
      :`<div class="fcard"><p class="mut">${L("এখনো কোনো বন্ধু নেই। নিচে থেকে অনুরোধ পাঠান।","No friends yet. Send a request below.")}</p></div>`;
    h+=`<div id="friendChatBox"></div>`;
    h+=`<h3 style="margin:14px 0 10px">🔍 ${L("মানুষ খুঁজুন","Discover people")}</h3>`;
    const discover=Object.keys(users).filter(uid=>uid!==me.uid&&!blocks.has(uid)&&!users[uid].suspended);
    h+=discover.length?discover.map(uid=>{const r=reqs[uid];let act;
      if(r&&r.status==="accepted")act=`<span class="pill">✓ ${L("বন্ধু","Friends")}</span>`;
      else if(r&&r.status==="pending"&&r.from===me.uid)act=`<span class="pill">${L("অনুরোধ পাঠানো হয়েছে","Request sent")}</span>`;
      else if(r&&r.status==="pending")act=`<button class="small-btn primary" data-acc="${r.id}">${L("গ্রহণ","Accept")}</button>`;
      else act=`<button class="small-btn primary" data-req="${uid}">${L("বন্ধুর অনুরোধ","Add friend")}</button>`;
      act+=`<button class="small-btn danger" data-block="${uid}">${L("ব্লক","Block")}</button>
            <button class="small-btn" data-report-user="${uid}">${L("রিপোর্ট","Report")}</button>`;
      return card(uid,users[uid],act)}).join("")
      :`<div class="fcard"><p class="mut">${L("এখনো কেউ Find Friends-এ আসেনি। আপনিই প্রথম! প্রোফাইলে আগ্রহ যোগ করুন।","Nobody is here yet. You are the first! Add interests to your profile.")}</p></div>`;
    box.innerHTML=h;
    box.querySelectorAll("[data-req]").forEach(b=>b.onclick=async()=>{
      try{await db.collection("friendRequests").doc(me.uid+"_"+b.dataset.req)
        .set({from:me.uid,to:b.dataset.req,status:"pending",createdAt:TS()});
        toast(L("✅ অনুরোধ পাঠানো হয়েছে","✅ Request sent"));renderFriends()}
      catch(e){msg(errText(e))}});
    box.querySelectorAll("[data-acc]").forEach(b=>b.onclick=async()=>{
      try{await db.collection("friendRequests").doc(b.dataset.acc).update({status:"accepted"});
        toast(L("✅ বন্ধু হয়েছেন!","✅ You are now friends!"));renderFriends()}
      catch(e){msg(errText(e))}});
    box.querySelectorAll("[data-rej]").forEach(b=>b.onclick=async()=>{
      try{await db.collection("friendRequests").doc(b.dataset.rej).delete();renderFriends()}
      catch(e){msg(errText(e))}});
    box.querySelectorAll("[data-unfriend]").forEach(b=>b.onclick=async()=>{
      if(!confirm(L("বন্ধু সরিয়ে দেবেন?","Remove this friend?")))return;
      try{await db.collection("friendRequests").doc(b.dataset.unfriend).delete();renderFriends()}
      catch(e){msg(errText(e))}});
    box.querySelectorAll("[data-block]").forEach(b=>b.onclick=async()=>{
      try{await db.collection("users").doc(me.uid).collection("blocks").doc(b.dataset.block)
        .set({createdAt:TS()});toast(L("ব্লক করা হয়েছে","Blocked"));renderFriends()}
      catch(e){msg(errText(e))}});
    box.querySelectorAll("[data-report-user]").forEach(b=>b.onclick=()=>reportItem("user",b.dataset.reportUser));
    box.querySelectorAll("[data-chat]").forEach(b=>b.onclick=()=>openFriendChat(b.dataset.chat,users[b.dataset.chat]));
  }catch(e){box.innerHTML="";msg(errText(e))}
}
async function reportItem(type,id){
  const reason=prompt(L("রিপোর্টের কারণ লিখুন:","Write the reason for reporting:"));
  if(!reason)return;
  try{await db.collection("reports").add({reporterUid:me.uid,targetType:type,targetId:id,
    reason:clean(reason,500),status:"open",createdAt:TS()});
    toast(L("✅ রিপোর্ট পাঠানো হয়েছে। অ্যাডমিন দেখবেন।","✅ Report sent. Admin will review."))}
  catch(e){msg(errText(e))}
}
function openFriendChat(uid,u){
  friendChatWith=uid;
  const chatId=[me.uid,uid].sort().join("_");
  const box=el("friendChatBox");
  box.innerHTML=`<div class="fcard"><h3>💬 ${esc((u&&u.nickname)||"Stranger")}</h3>
  <div id="friendChatMsgs"><p class="mut">${L("লোড হচ্ছে…","Loading…")}</p></div>
  <div class="row"><input id="fcInput" maxlength="1000" placeholder="${L("বার্তা লিখুন…","Type a message…")}" style="flex:1;margin:0">
  <button class="small-btn primary" id="fcSend">${L("পাঠান","Send")}</button></div></div>`;
  box.scrollIntoView({behavior:"smooth"});
  if(friendChatUnsub)friendChatUnsub();
  friendChatUnsub=db.collection("friendChats").doc(chatId).collection("messages")
    .orderBy("createdAt","asc").limitToLast(80).onSnapshot(snap=>{
      const m=el("friendChatMsgs");if(!m)return;
      m.innerHTML=snap.empty?`<p class="mut">${L("এখনো কোনো বার্তা নেই। হাই বলুন!","No messages yet. Say hi!")}</p>`
        :snap.docs.map(d=>{const x=d.data();const mine=x.sender===me.uid;
          return `<div class="bub ${mine?"me":"them"}" style="align-self:${mine?"flex-end":"flex-start"}">${esc(x.text)}</div>`}).join("");
      m.scrollTop=m.scrollHeight;
    },e=>msg(errText(e)));
  unsubs.push(friendChatUnsub);
  const send=async()=>{const inp=el("fcInput");const t=clean(inp.value,1000);if(!t)return;inp.value="";
    try{await db.collection("friendChats").doc(chatId).collection("messages")
      .add({sender:me.uid,text:t,createdAt:TS()})}catch(e){msg(errText(e))}};
  el("fcSend").onclick=send;
  el("fcInput").addEventListener("keydown",e=>{if(e.key==="Enter")send()});
}

/* ---------- confession ---------- */
let confCat="All",confSort="latest",confSearch="";
function timeAgo(ts){
  if(!ts||!ts.toDate)return "";
  const s=(Date.now()-ts.toDate().getTime())/1000;
  if(s<60)return L("এইমাত্র","just now");
  if(s<3600)return Math.floor(s/60)+L(" মিনিট আগে"," min ago");
  if(s<86400)return Math.floor(s/3600)+L(" ঘণ্টা আগে"," h ago");
  return Math.floor(s/86400)+L(" দিন আগে"," d ago");
}
async function renderConfessions(){
  const box=el("tab-confession");
  const catOpts=["All"].concat(CATS).map(c=>`<option ${c===confCat?"selected":""}>${c}</option>`).join("");
  box.innerHTML=`
  <div class="fcard"><h3>🤫 ${L("মনের কথা লিখুন","Share your confession")}</h3>
  <p class="mut">${L("নাম গোপন থাকবে। প্রকাশের আগে অ্যাডমিন যাচাই করবেন। ফোন নম্বর/লিংক অটোমেটিক লুকিয়ে যাবে।","Your name stays hidden. Admin reviews before publishing. Phone/links are auto-hidden.")}</p>
  <label>${L("বিভাগ","Category")}</label>
  <select id="cfCat">${CATS.map(c=>`<option>${c}</option>`).join("")}</select>
  <textarea id="cfText" rows="4" maxlength="2000" placeholder="${L("আপনার কথা লিখুন…","Write your confession…")}"></textarea>
  <button class="small-btn primary" id="cfSubmit">${L("জমা দিন","Submit")}</button></div>
  <div class="fcard"><div class="row">
    <select id="cfFilter" style="flex:1;margin:0">${catOpts}</select>
    <select id="cfSort" style="flex:1;margin:0">
      <option value="latest" ${confSort==="latest"?"selected":""}>${L("সর্বশেষ","Latest")}</option>
      <option value="trending" ${confSort==="trending"?"selected":""}>${L("জনপ্রিয়","Trending")}</option>
    </select></div>
    <input id="cfSearch" placeholder="${L("খুঁজুন…","Search…")}" value="${esc(confSearch)}" style="margin-top:10px">
  </div>
  <div id="cfList"><div class="fcard"><p class="mut">${L("লোড হচ্ছে…","Loading…")}</p></div></div>`;
  el("cfSubmit").onclick=async()=>{
    if(!me)await ensureGuest();
    if(!me)return;
    if(myProfile&&myProfile.suspended){msg(L("আপনার অ্যাকাউন্ট স্থগিত আছে।","Your account is suspended."));return}
    const t=clean(el("cfText").value,2000);
    if(t.length<10){msg(L("কমপক্ষে ১০ অক্ষর লিখুন।","Write at least 10 characters."));return}
    try{await db.collection("confessions").add({authorUid:me.uid,category:el("cfCat").value,
      text:t,status:"pending",likeCount:0,commentCount:0,createdAt:TS()});
      el("cfText").value="";
      msg(L("✅ জমা হয়েছে! অ্যাডমিন অনুমোদন দিলে প্রকাশিত হবে।","✅ Submitted! It will appear after admin approval."),"ok")}
    catch(e){msg(errText(e))}};
  el("cfFilter").onchange=e=>{confCat=e.target.value;loadConfList()};
  el("cfSort").onchange=e=>{confSort=e.target.value;loadConfList()};
  el("cfSearch").oninput=e=>{confSearch=e.target.value;loadConfList()};
  loadConfList();
}
async function loadConfList(){
  const list=el("cfList");if(!list)return;
  if(!db){list.innerHTML=`<div class="fcard"><p class="mut">${L("ডাটাবেজ লোড হয়নি। ইন্টারনেট দেখে রিফ্রেশ করুন।","Database did not load. Check internet and refresh.")}</p></div>`;return}
  try{
    let q=db.collection("confessions").where("status","==","approved");
    q=confSort==="trending"?q.orderBy("likeCount","desc"):q.orderBy("createdAt","desc");
    const snap=await q.limit(50).get();
    let items=snap.docs.map(d=>Object.assign({id:d.id},d.data()));
    if(confCat!=="All")items=items.filter(x=>x.category===confCat);
    if(confSearch)items=items.filter(x=>(x.text||"").toLowerCase().includes(confSearch.toLowerCase()));
    if(!items.length){list.innerHTML=`<div class="fcard"><p class="mut">${L("এখনো কোনো Confession প্রকাশিত হয়নি। আপনিই প্রথম লিখুন!","No confessions published yet. Be the first!")}</p></div>`;return}
    list.innerHTML=items.map(x=>`<div class="fcard">
      <div class="row" style="justify-content:space-between"><span class="pill">${esc(x.category)}</span>
      <span class="mut">${timeAgo(x.createdAt)}</span></div>
      <p style="white-space:pre-wrap;margin:10px 0">${esc(x.text)}</p>
      <div class="row">
        <button class="small-btn" data-like="${x.id}">❤️ ${x.likeCount||0}</button>
        <button class="small-btn" data-comments="${x.id}">💬 ${x.commentCount||0}</button>
        <button class="small-btn" data-share-conf="${x.id}">↗ ${L("শেয়ার","Share")}</button>
        <button class="small-btn" data-report-conf="${x.id}">${L("রিপোর্ট","Report")}</button>
      </div><div id="comments-${x.id}"></div></div>`).join("");
    list.querySelectorAll("[data-like]").forEach(b=>b.onclick=()=>toggleLike(b.dataset.like));
    list.querySelectorAll("[data-comments]").forEach(b=>b.onclick=()=>toggleComments(b.dataset.comments));
    list.querySelectorAll("[data-report-conf]").forEach(b=>b.onclick=async()=>{
      if(!me)await ensureGuest();
      if(me)reportItem("confession",b.dataset.reportConf)});
    list.querySelectorAll("[data-share-conf]").forEach(b=>b.onclick=()=>{
      const x=items.find(i=>i.id===b.dataset.shareConf);
      shareSite(L("একটি অ্যানোনিমাস Confession: ","An anonymous confession: ")+
        String(x.text||"").slice(0,120)+"… — Chandanaish Stranger")});
  }catch(e){list.innerHTML="";msg(errText(e))}
}
async function toggleLike(id){
  if(!me)await ensureGuest();
  if(!me)return;
  const ref=db.collection("confessions").doc(id);
  const likeRef=ref.collection("likes").doc(me.uid);
  try{
    const s=await likeRef.get();
    if(s.exists){await likeRef.delete();await ref.update({likeCount:FV().increment(-1)})}
    else{await likeRef.set({createdAt:TS()});await ref.update({likeCount:FV().increment(1)})}
    loadConfList();
  }catch(e){msg(errText(e))}
}
async function toggleComments(id){
  const box=el("comments-"+id);
  if(box.innerHTML){box.innerHTML="";return}
  box.innerHTML=`<p class="mut">${L("লোড হচ্ছে…","Loading…")}</p>`;
  try{
    const snap=await db.collection("confessions").doc(id).collection("comments")
      .orderBy("createdAt","asc").limit(50).get();
    box.innerHTML=`<div style="margin-top:12px">`+
      (snap.empty?`<p class="mut">${L("এখনো কোনো মন্তব্য নেই।","No comments yet.")}</p>`
        :snap.docs.map(d=>{const c=d.data();
          return `<div style="border-top:1px solid var(--line);padding:8px 0">
          <b>${esc(c.nickname||"Stranger")}</b> <span class="mut">${timeAgo(c.createdAt)}</span>
          <p style="white-space:pre-wrap">${esc(c.text)}</p></div>`}).join(""))+
      `<div class="row" style="margin-top:10px">
       <input id="cm-${id}" maxlength="500" placeholder="${L("মন্তব্য লিখুন…","Write a comment…")}" style="flex:1;margin:0">
       <button class="small-btn primary" id="cmBtn-${id}">${L("পাঠান","Send")}</button></div></div>`;
    el("cmBtn-"+id).onclick=async()=>{
      if(!me)await ensureGuest();
      if(!me)return;
      const t=clean(el("cm-"+id).value,500);if(!t)return;
      try{await db.collection("confessions").doc(id).collection("comments")
        .add({uid:me.uid,nickname:(myProfile&&myProfile.nickname)||"Stranger",text:t,createdAt:TS()});
        await db.collection("confessions").doc(id).update({commentCount:FV().increment(1)});
        box.innerHTML="";toggleComments(id)}
      catch(e){msg(errText(e))}};
  }catch(e){box.innerHTML="";msg(errText(e))}
}

/* ---------- share ---------- */
const SITE_URL="https://chandanaish-stranger.netlify.app";
const SHARE_TEXT="পরিচয় গোপন রেখে অচেনা মানুষের সঙ্গে চ্যাট করুন! Chandanaish Stranger — সারা বাংলাদেশের অ্যানোনিমাস চ্যাট, সাইনআপ ছাড়াই।";
async function shareSite(text){
  const t=text||SHARE_TEXT;
  if(navigator.share){try{await navigator.share({title:"Chandanaish Stranger",text:t,url:SITE_URL});return}
    catch(e){if(e&&e.name==="AbortError")return}}
  openShareModal(t);
}
function openShareModal(text){
  const t=text||SHARE_TEXT;
  const u=encodeURIComponent(SITE_URL),tx=encodeURIComponent(t);
  let m=el("shareModal");
  if(!m){m=document.createElement("div");m.className="modal";m.id="shareModal";document.body.appendChild(m)}
  m.innerHTML=`<div class="modal-box"><h3>↗ ${L("শেয়ার করুন","Share")}</h3>
  <p>${esc(t)}</p>
  <div style="display:grid;gap:10px;margin-top:12px">
  <a class="btn" style="text-align:center" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${u}">Facebook-এ শেয়ার</a>
  <a class="btn ghost" style="text-align:center" target="_blank" rel="noopener" href="https://wa.me/?text=${tx}%0A${u}">WhatsApp-এ শেয়ার</a>
  <a class="btn ghost" style="text-align:center" target="_blank" rel="noopener" href="https://www.facebook.com/dialog/send?link=${u}&app_id=291494419107518&redirect_uri=${u}">Messenger-এ পাঠান</a>
  <button class="btn ghost" id="copyLinkBtn">${L("🔗 লিংক কপি করুন","🔗 Copy link")}</button>
  <button class="btn ghost" id="shareClose">${L("বন্ধ করুন","Close")}</button>
  </div></div>`;
  m.classList.add("open");
  m.onclick=e=>{if(e.target===m)m.classList.remove("open")};
  el("shareClose").onclick=()=>m.classList.remove("open");
  el("copyLinkBtn").onclick=async()=>{
    try{await navigator.clipboard.writeText(SITE_URL);
      toast(L("✅ লিংক কপি হয়েছে","✅ Link copied"))}
    catch(e){prompt(L("লিংকটি কপি করুন:","Copy this link:"),SITE_URL)}
    m.classList.remove("open")};
}
window.shareSite=shareSite;

/* ---------- admin ---------- */
async function renderAdmin(){
  const box=el("tab-admin");
  if(!isAdmin()){box.innerHTML=`<div class="fcard"><p class="mut">${L("শুধু অ্যাডমিনের জন্য।","Admin only.")}</p></div>`;return}
  box.innerHTML=`<div class="fcard"><p class="mut">${L("লোড হচ্ছে…","Loading…")}</p></div>`;
  try{
    const [users,pending,approved,reports,feedback]=await Promise.all([
      db.collection("users").get(),
      db.collection("confessions").where("status","==","pending").get(),
      db.collection("confessions").where("status","==","approved").get(),
      db.collection("reports").where("status","==","open").get(),
      db.collection("feedback").orderBy("createdAt","desc").limit(20).get()]);
    let h=`<div class="stat-grid">
      <div class="stat"><b>${users.size}</b>${L("মোট ব্যবহারকারী","Total users")}</div>
      <div class="stat"><b>${pending.size}</b>${L("অপেক্ষমাণ Confession","Pending confessions")}</div>
      <div class="stat"><b>${approved.size}</b>${L("প্রকাশিত Confession","Published confessions")}</div>
      <div class="stat"><b>${reports.size}</b>${L("খোলা রিপোর্ট","Open reports")}</div></div>`;
    h+=`<h3 style="margin:14px 0 10px">🤫 ${L("অনুমোদনের অপেক্ষায়","Awaiting approval")}</h3>`;
    h+=pending.empty?`<div class="fcard"><p class="mut">${L("কিছু নেই।","Nothing pending.")}</p></div>`
      :pending.docs.map(d=>{const x=d.data();return `<div class="fcard">
        <span class="pill">${esc(x.category)}</span> <span class="mut">${timeAgo(x.createdAt)}</span>
        <p style="white-space:pre-wrap;margin:10px 0">${esc(x.text)}</p>
        <div class="row"><button class="small-btn primary" data-approve="${d.id}">${L("✅ অনুমোদন","✅ Approve")}</button>
        <button class="small-btn danger" data-reject-conf="${d.id}">${L("❌ বাতিল","❌ Reject")}</button></div></div>`}).join("");
    h+=`<h3 style="margin:14px 0 10px">⚠ ${L("রিপোর্ট","Reports")}</h3>`;
    h+=reports.empty?`<div class="fcard"><p class="mut">${L("কোনো রিপোর্ট নেই।","No reports.")}</p></div>`
      :reports.docs.map(d=>{const r=d.data();return `<div class="fcard">
        <b>${esc(r.targetType)}</b> <span class="mut">${esc(r.targetId)} · ${timeAgo(r.createdAt)}</span>
        <p style="margin:8px 0">${esc(r.reason)}</p>
        <button class="small-btn" data-review="${d.id}">${L("দেখা হয়েছে","Mark reviewed")}</button></div>`}).join("");
    h+=`<h3 style="margin:14px 0 10px">👥 ${L("ব্যবহারকারী","Users")}</h3>`;
    h+=users.docs.map(d=>{const u=d.data();return `<div class="fcard"><div class="row" style="justify-content:space-between">
      <div><b>${esc(u.nickname||"Stranger")}</b> ${u.suspended?'<span class="pill">⛔ suspended</span>':""}
      <div class="mut">${esc([u.area,u.upazila,u.district].filter(Boolean).join(" · "))}</div></div>
      <button class="small-btn ${u.suspended?"primary":"danger"}" data-suspend="${d.id}" data-val="${u.suspended?0:1}">
      ${u.suspended?L("স্থগিত তুলুন","Unsuspend"):L("স্থগিত করুন","Suspend")}</button></div></div>`}).join("");
    h+=`<h3 style="margin:14px 0 10px">💬 ${L("মতামত","Feedback")}</h3>`;
    h+=feedback.empty?`<div class="fcard"><p class="mut">${L("কোনো মতামত নেই।","No feedback.")}</p></div>`
      :feedback.docs.map(d=>{const f=d.data();return `<div class="fcard">
        <p style="white-space:pre-wrap">${esc(f.text)}</p>
        <span class="mut">${timeAgo(f.createdAt)}</span></div>`}).join("");
    box.innerHTML=h;
    box.querySelectorAll("[data-approve]").forEach(b=>b.onclick=async()=>{
      try{await db.collection("confessions").doc(b.dataset.approve)
        .update({status:"approved",approvedAt:TS()});renderAdmin()}catch(e){msg(errText(e))}});
    box.querySelectorAll("[data-reject-conf]").forEach(b=>b.onclick=async()=>{
      try{await db.collection("confessions").doc(b.dataset.rejectConf)
        .update({status:"rejected"});renderAdmin()}catch(e){msg(errText(e))}});
    box.querySelectorAll("[data-review]").forEach(b=>b.onclick=async()=>{
      try{await db.collection("reports").doc(b.dataset.review)
        .update({status:"reviewed"});renderAdmin()}catch(e){msg(errText(e))}});
    box.querySelectorAll("[data-suspend]").forEach(b=>b.onclick=async()=>{
      try{await db.collection("users").doc(b.dataset.suspend)
        .update({suspended:b.dataset.val==="1"});renderAdmin()}catch(e){msg(errText(e))}});
  }catch(e){box.innerHTML="";msg(errText(e))}
}
updateAccountBtn();
})();
