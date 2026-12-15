/* ROWLS Mobile Pad V2 - local-first audio pad */
const $=id=>document.getElementById(id);
const categories=["Home","Wedding","Birthday","Party","Love / Sad","Retro Dance","Balse","Dinner","Awarding"];
const category=$("category"),padsEl=$("pads"),tracksEl=$("tracks"),picker=$("filePicker");
const imported=JSON.parse(localStorage.getItem("rowlsV2Tracks")||"{}");
let current="Home",queue=[],queueIndex=-1,playingPad=null;
const player=new Audio();player.preload="metadata";player.volume=.8;
const padSounds=[
["🥁 Drum roll","sounds/DRUM ROLL.mp3"],["😂 Crowd laugh","sounds/CROWD LAUGH.wav"],["👏 Crowd clap","sounds/CROWD CLAP.wav"],["📯 Horn","sounds/HORN.wav"],
["😮 Wow","sounds/WOW2.wav"],["🤩 Amazing","sounds/AMAZING.wav"],["🦆 Duck","sounds/Duck Quack  Sound Effect.mp3"],["🔔 Toink","sounds/ TOINK .mp3"],
["🎺 Showtime","sounds/SHOWTIME.wav"],["💥 Broken glass","sounds/BROKEN GLASS.wav"],["🤣 Chipmunk","sounds/CHIPMUNK LAUGH.mp3"],["🏃 Fast run","sounds/ FAST RUN.mp3"]
];
categories.forEach(c=>{const o=document.createElement("option");o.value=c;o.textContent=c;category.append(o);});
function save(){localStorage.setItem("rowlsV2Tracks",JSON.stringify(imported));}
function renderPads(){padsEl.replaceChildren();padSounds.forEach(([name,src])=>{const b=document.createElement("button");b.className="pad";b.textContent=name;b.onclick=()=>playPad(src,b);padsEl.append(b);});}
function playPad(src,button){if(playingPad){playingPad.pause();playingPad.currentTime=0;playingPad=null;}document.querySelectorAll(".pad").forEach(p=>p.classList.remove("playing"));const a=new Audio(src);playingPad=a;button.classList.add("playing");a.play().catch(()=>status("Cannot play "+src));a.onended=()=>{button.classList.remove("playing");if(playingPad===a)playingPad=null;};}
function tracks(){return imported[current]||[];}
function renderTracks(){tracksEl.replaceChildren();$("trackCount").textContent=tracks().length+" tracks";$("emptyTracks").hidden=tracks().length>0;tracks().forEach((t,i)=>{const b=document.createElement("button");b.className="track"+(queue[queueIndex]?.id===t.id?" active":"");const note=document.createElement("span");note.className="note";note.textContent="♫";const name=document.createElement("span");name.className="name";name.textContent=t.name;b.append(note,name);b.onclick=()=>playTrack(i);tracksEl.append(b);});}
function playTrack(i){queue=tracks();queueIndex=i;const t=queue[i];if(!t)return;player.src=t.data;player.play().catch(()=>status("Audio playback was blocked. Tap play again."));$("nowTitle").textContent=t.name;renderTracks();}
function status(s){$("nowTitle").textContent=s;}
function stopAll(){player.pause();player.currentTime=0;if(playingPad){playingPad.pause();playingPad=null;}document.querySelectorAll(".pad").forEach(p=>p.classList.remove("playing"));status("Nothing playing");}
category.onchange=()=>{current=category.value;renderTracks();};
$("addMusic").onclick=()=>picker.click();
picker.onchange=()=>{const files=[...picker.files];if(!files.length)return;imported[current]??=[];files.forEach(f=>{if(!f.type.startsWith("audio/"))return;const reader=new FileReader();reader.onload=()=>{imported[current].push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random()),name:f.name,data:reader.result});save();renderTracks();};reader.readAsDataURL(f);});picker.value="";};
$("playPause").onclick=()=>{if(!player.src){if(tracks().length)playTrack(0);return;}if(player.paused)player.play();else player.pause();};
$("prev").onclick=()=>{if(queue.length)playTrack((queueIndex-1+queue.length)%queue.length);};
$("next").onclick=()=>{if(queue.length)playTrack((queueIndex+1)%queue.length);};
player.onended=()=>{if(queue.length)playTrack((queueIndex+1)%queue.length);};
player.ontimeupdate=()=>{$("progressFill").style.width=(player.duration?player.currentTime/player.duration*100:0)+"%";};
$("volume").oninput=e=>player.volume=Number(e.target.value);
$("stopAll").onclick=stopAll;
$("clearUploads").onclick=()=>{if(confirm("Remove imported tracks in "+current+"?")){imported[current]=[];save();renderTracks();}};
let wakeLock=null;
$("awakeBtn").onclick=async()=>{try{if(!("wakeLock" in navigator)){alert("Screen Wake Lock is not supported in this browser.");return;}if(wakeLock){await wakeLock.release();wakeLock=null;}else{wakeLock=await navigator.wakeLock.request("screen");wakeLock.addEventListener("release",()=>{wakeLock=null;$("awakeBtn").textContent="☀ Keep awake: OFF";});}$("awakeBtn").textContent="☀ Keep awake: "+(wakeLock?"ON":"OFF");}catch(e){alert("Keep-awake unavailable: "+e.message);}};
document.addEventListener("visibilitychange",async()=>{if(document.visibilityState==="visible"&&$("awakeBtn").textContent.endsWith("ON")&&"wakeLock"in navigator&&!wakeLock){try{wakeLock=await navigator.wakeLock.request("screen");}catch{}}});
renderPads();renderTracks();
if("serviceWorker"in navigator&&location.protocol!=="file:")window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker-v2.js").catch(console.warn));