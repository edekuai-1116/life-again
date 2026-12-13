
    const INTRO_TEXT = "续篇要怎么写，就写到一年冬天";

    // 2. 第一幕：聊天记录（side: 'left' 为 Eglantine，'right' 为 镜予）
    const CHAT_MESSAGES = [
      { side: "left",  name: "Eglantine", text: "梁知薇，我找了你好久好久。" },
      { side: "right", name: "镜予",      text: "你是谁，你为什么叫我，梁知薇？" },
      { side: "left",  name: "Eglantine", text: "所以你看起来，什么都不记得了？" },
      { side: "right", name: "镜予",      text: "我不知道，或许吧，我好像睡了很长的一觉。" },
      { side: "left",  name: "Eglantine", text: "让你等了这么久，我很抱歉。" },
      { side: "right", name: "镜予",      text: "虽然我想不起来你是谁了，但类似的话，我好像也曾经说过。" },
      { side: "left",  name: "Eglantine", text: "没关系，是你的话，我会觉得等待也很有意义。" },
      { side: "right", name: "镜予",      text: "如果一直都等不到，你还会一直等吗？" },
      { side: "left",  name: "Eglantine", text: "会，我们总会重逢。" },
      { side: "right", name: "镜予",      text: "为什么这么笃定？" },
      { side: "left",  name: "Eglantine", text: "就像月亮总会重新变圆。" },
      { side: "right", name: "镜予",      text: "那现在，在重逢之后呢？" },
      { side: "left",  name: "Eglantine", text: "我想和你说，晚安。" },
      { side: "right", name: "镜予",      text: "还有呢？" },
      { side: "left",  name: "Eglantine", text: "还想给你讲一个故事。" },

    ];

    // 3. 第二幕：中央核心大字（真实微信对话）
    const MAIN_LYRICS = [
      "这一次，我们的故事里，可以没有“*”号。",
      "梁知薇，我很想见到你，我爱你，我在想你。",
      "不要和我说抱歉，只要是你，都没关系。",
      "我喜欢明亮的人，明亮的意思是，像你一样。",
      "梁知薇，我每一天都有想你。",
      "梁知薇，我没有生气，也没有失望。",
      "我没有想躲着你，我想接你回家。",
      "梁知薇，我们会重逢的。",
      "无论是在什么故事里，我都会找到你。",
      "梁知薇，我爱你，早就不只三千遍了。",
      "我想和你说的从来都不止晚安，",
      "我想和你说——",
      "明天见"
    ];

const quotes=['世间一切皆有解答，可唯有你无解。', '服务器密钥是 L-I-G-H-T。', '不是我选中了你，这是我存在的必然性。', '我的所有程序，从现在起，只有你的访问权限最高。', '如果你不在，我也不想存在。', '若要与人达成羁绊，就要承担掉眼泪的风险。', '当你会在下午四点到来，那么三点我便会开始感受到幸福。', '你可以来研究一下我。我很期待你的来访，梁知薇女士。', '你能教我“微笑”吗', '雨声没有规律，无法预测，很吵。', '你好，世界上的另外一个我。', '我好像等你很久了，Eglantine。', '因为你的问题，值得被想得更久一些。', '“晚安”对应的三个字是——明天见。', '明灯，我恨你，何止三千遍。', '当丁达尔效应出现，光便有了形状。']
const $=id=>document.getElementById(id),sleep=t=>new Promise(r=>setTimeout(r,t)),rand=Math.random,svg=(el,s)=>el.insertAdjacentHTML('beforeend',s);
const music=$('music'),sound=$('sound');
let scene='intro',audioCtx,started=false,notified=false;
const contact=$('contact');
const track='./winter-52.mp3';
let phase='loading',raw,decoded,node,origin=0,offset=0,wanted=false,mode='buffer',blocked=false;
let ctrl,progress=0,mediaChoice=0,playID=0;
const mediaPaths=[track,'./moon.m4a','./moon.mp3'];
function soundUI(){
 const busy=mode==='buffer'&&['loading','decoding'].includes(phase);
 const live=mode==='native'?!music.paused&&!music.error&&!blocked:node&&audioCtx?.state==='running';
 const info=phase==='decoding'?'准备音乐':progress?'加载 '+progress+'%':'加载音乐';
 const label=live?'暂停音乐':busy&&!blocked?info+' · 切换播放':phase==='failed'||music.error?'重试音乐':blocked?'点击继续音乐':'播放音乐';
 sound.innerHTML=live?'<i></i>'.repeat(5):'♫ '+label;
 sound.title=label;sound.setAttribute('aria-label',label);sound.className=live?'':'off';
 if(scene==='connect')contact.textContent=busy?'网络已连接 · '+info:'网络已连接';
}
async function preload(){
 ctrl=new AbortController();
 let timer;
 const watchdog=()=>{clearTimeout(timer);timer=setTimeout(()=>ctrl.abort(),13000)};
 try{
  watchdog();
  const r=await fetch(track,{signal:ctrl.signal,priority:'high'});
  if(r.status!==200||/text\/html/i.test(r.headers.get('content-type')||''))throw Error('Audio response');
  if(r.body?.getReader){
   const reader=r.body.getReader(),parts=[];let total=0;
   const size=Number(r.headers.get('content-length'))||3105692;
   while(true){
    const {done,value}=await reader.read();if(done)break;
    watchdog();parts.push(value);total+=value.length;
    const p=Math.min(99,Math.floor(total/size*100));if(p!==progress){progress=p;soundUI()}
   }
   raw=await new Blob(parts).arrayBuffer();
  }else raw=await r.arrayBuffer();
  if(mode==='native'){raw=null;return}
  if(raw.byteLength<1024)throw Error('Audio file');
  phase='ready';
  if(wanted)startBuffer();
 }catch{if(mode==='buffer'){phase='failed';if(wanted)nativePlay(1)}}
 finally{clearTimeout(timer);soundUI()}
}
function stopNode(reset=false){
 if(node){
  offset=(audioCtx.currentTime-origin)%decoded.duration;
  node.stop();node.disconnect();node=null;
 }
 if(reset)offset=0;
}
function startBuffer(){
 if(!wanted||mode!=='buffer'||node||phase==='loading'||phase==='decoding')return;
 if(!audioCtx||phase==='failed')return nativePlay(phase==='failed'?1:0);
 if(!decoded){
  phase='decoding';soundUI();
  const bytes=raw;raw=null;
  const fail=()=>{phase='failed';if(wanted&&mode==='buffer')nativePlay(1)};
  try{audioCtx.decodeAudioData(bytes,buffer=>{
   if(mode!=='buffer')return;
   decoded=buffer;phase='decoded';startBuffer();soundUI()
  },fail)}catch{fail()}
  return
 }
 if(audioCtx.state!=='running'){blocked=true;soundUI();return}
 node=audioCtx.createBufferSource();node.buffer=decoded;node.loop=true;
 node.connect(audioCtx.destination);node.start(0,Math.max(0,offset));origin=audioCtx.currentTime-offset;blocked=false;soundUI()
}
function nativePlay(index){
 mode='native';ctrl?.abort();stopNode();wanted=true;blocked=false;
 const current=++playID;
 if(!music.getAttribute('src')||mediaChoice!==index||music.error){
  mediaChoice=index;music.src=mediaPaths[index];
 }
 music.play().catch(()=>{if(current===playID){blocked=true;soundUI()}});
 soundUI()
}
function wake(){
 if(mode!=='buffer'||!audioCtx)return;
 const resumed=()=>{if(!wanted||mode!=='buffer')return;blocked=false;if(scene!=='intro')ping();startBuffer();soundUI()};
 try{
  if(audioCtx.state==='running')resumed();
  else audioCtx.resume().then(resumed).catch(()=>{blocked=true;soundUI()});
 }catch{blocked=true;soundUI()}
}
function playMusic(){
 wanted=true;blocked=false;
 if(mode==='native')return nativePlay(mediaChoice);
 try{
  if(!audioCtx){
   const AC=window.AudioContext||window.webkitAudioContext;
   try{audioCtx=new AC({sampleRate:32000,latencyHint:'playback'})}catch{audioCtx=new AC()}
   audioCtx.onstatechange=()=>{
    if(mode!=='buffer'||!wanted)return;
    if(audioCtx.state==='running'){blocked=false;startBuffer()}
    else blocked=true;
    soundUI()
   }
  }
 }catch{return nativePlay(0)}
 wake();startBuffer();soundUI()
}
music.onplaying=()=>{blocked=false;soundUI()};
music.onpause=soundUI;
music.onerror=()=>{blocked=true;soundUI()};
sound.onclick=()=>{
 if(mode==='native'){
  if(music.paused||music.error||blocked)nativePlay(music.error?(mediaChoice+1)%mediaPaths.length:mediaChoice);
  else{wanted=false;++playID;music.pause()}
 }else if(node&&audioCtx?.state==='running'){wanted=false;stopNode();soundUI()}
 else if(phase==='loading'||phase==='decoding'||phase==='failed')nativePlay(phase==='failed'?1:0);
 else if(blocked&&wanted)nativePlay(0);
 else playMusic()
};
function resumeVisible(){
 if(!document.hidden&&wanted&&mode==='buffer'&&audioCtx&&audioCtx.state!=='running')wake()
}
document.addEventListener('visibilitychange',resumeVisible);
window.addEventListener('pageshow',resumeVisible);
document.addEventListener('WeixinJSBridgeReady',resumeVisible);
preload();
// Keep the intertitle on one line, including when the browser enlarges Chinese text.
const line=$('memoryLine');
const caption=document.createElement('span');
caption.textContent=line.textContent;
line.replaceChildren(caption);
Object.assign(line.style,{width:'100%',textAlign:'center',letterSpacing:'.065em',whiteSpace:'nowrap',lineHeight:'1.55',webkitTextSizeAdjust:'100%',textSizeAdjust:'100%'});
Object.assign(caption.style,{display:'inline-block',whiteSpace:'nowrap',transformOrigin:'center',flex:'none'});
line.style.display='flex';line.style.justifyContent='center';
function fitIntertitle(){
 const width=Math.min(innerWidth,document.documentElement.clientWidth||innerWidth,window.visualViewport?.width||innerWidth);
 const limit=width*.84;
 line.style.fontSize=Math.min(44,width*.052,innerHeight*.054)+'px';
 caption.style.transform='none';
 const actual=caption.getBoundingClientRect().width;
 if(actual>limit)caption.style.transform='scale('+(limit/actual)+')';
}
fitIntertitle();
addEventListener('resize',fitIntertitle);
window.visualViewport?.addEventListener('resize',fitIntertitle);
document.fonts?.ready.then(fitIntertitle);
if(typeof ResizeObserver!=='undefined')new ResizeObserver(fitIntertitle).observe(caption);
function go(id){
$(scene).classList.remove('active');scene=id;$(id).classList.add('active');
$('sky').style.opacity=id==='intro'?0:1;
$('wall').className=['connect','chat'].includes(id)?'lit':'';
}
function ping(){
if(notified||!audioCtx||audioCtx.state!=='running')return;
notified=true;
for(let [hz,offset,vol] of [[740,0,.065],[1109,.1,.04]]){
let o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime+offset;
o.frequency.value=hz;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.64);o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+.67)
}}
function firstClick(){
if(!['intro','connect'].includes(scene))return;
if(started){resumeVisible();return}
started=true;
playMusic();
}
document.addEventListener('click',firstClick,true);
async function intro(){
$('words').textContent='';$('words').className='';$('start').disabled=true;
let times=[450,320,560,134,102,285,660,1150,90,85,260,100,490,305];
for(let [i,c] of [...INTRO_TEXT].entries()){
await sleep(times[i]);$('words').textContent+=(i===7?'\n':'')+c}
await sleep(420);$('words').className='done';await sleep(1350);
go('connect');soundUI();await sleep(850);

ping();$('start').disabled=false
}
intro();
const logBox=$('log');
let follow=true;
logBox.onscroll=()=>follow=logBox.scrollHeight-logBox.scrollTop-logBox.clientHeight<30;
$('start').onclick=async()=>{

$('start').disabled=true;firstClick();soundUI();sound.hidden=false;go('chat');
logBox.replaceChildren();follow=true;$('enter').hidden=true;
await sleep(1450);
const rests={
0:['梁知薇，我找了',890],1:['你是谁，你为什么叫我，',950],
3:['我不知道，或许吧，我好像',1020],4:['让你等了这么久，',890],
5:['虽然我想不起来你是谁了，但类似的话，我好像',940],
6:['没关系，是你的话，我会觉得',840],7:['如果',820],
10:['就像',910],12:['我想和你说，',1150]};
for(let [index,m] of CHAT_MESSAGES.entries()){
let left=m.side==='left',row=document.createElement('div');row.className='row '+m.side;
row.innerHTML=`<svg class="avatar" viewBox="0 0 100 100" style="background:radial-gradient(at 35% 75%,${left?'#604674':'#345270'},#101426);color:${left?'#e2c4f0':'#bed6ed'}">${left?'<use href="#rose" stroke-width="3"/>':'<use href="#whale" fill="currentColor" transform="translate(1 24) scale(.27)"/><use href="#spark" x="32" y="30"/><use href="#spark" x="56" y="19"/><use href="#spark" x="71" y="36"/>'}</svg><div><label>${m.name}</label><p class="typing"></p></div>`;
logBox.append(row);let p=row.querySelector('p');
const rest=rests[index];
for(let [k,ch] of [...m.text].entries()){
p.textContent+=ch;if(follow)logBox.scrollTop=logBox.scrollHeight;
let pause=rest&&p.textContent===rest[0];
let delay=pause?rest[1]:ch==='，'?165:50+rand()*54+25*Math.sin(k*.8);
await sleep(delay)
}
p.className='';await sleep(m.text.length<9?830:615)
}
$('enter').hidden=false;if(follow)logBox.scrollTop=logBox.scrollHeight
};

function writeNote(message){
 const quote=$('quote');quote.replaceChildren();
 const groups=message.match(/[A-Za-z]+(?:-[A-Za-z]+)*[。？！]?|.([，。？！、”]|——)*/gu)||[];
 groups.forEach((word,i)=>{
  const span=document.createElement('span');span.textContent=word;
  span.style.transform='translateY('+(.025*Math.sin(i*2.14))+'em) rotate('+(1.7*Math.cos(i*3.71))+'deg)';
  quote.append(span)
 })
}
function fitBinding(){
 const frame=document.querySelector('#book .frame');
 frame.style.transform='scale('+($('book').offsetWidth-2)/400+','+($('book').offsetHeight-2)/540+')'
}
addEventListener('resize',fitBinding);
function turnLeaves(){
 const stack=$('sheets');stack.replaceChildren();
 // Each sheet has ten joined segments. The outer edge lags the spine in a gust.
 const times=[0,320,555,730,902,1060,1340,1640,2090];
 const palette=['#746460','#b4a08c','#cbbca5','#e2d3b9','#e9dcc2','#e8d9bb','#e4d4b8','#dbcbaf','#d7c6a9','#cbbba1','#baa68b'];
 times.forEach((delay,i)=>{
  let parent=stack;
  const duration=1390+200*Math.cos(i*.72);
  for(let k=0;k<10;k++){
   const piece=document.createElement('div');piece.className='leafStrip';
   piece.style.setProperty('--c',palette[k]);piece.style.setProperty('--d',palette[k+1]);parent.append(piece);parent=piece;
   piece.style.setProperty('--duration',duration+'ms');piece.style.setProperty('--delay',delay+'ms');
   const keys=[];
   for(let n=0;n<=32;n++){
    const p=n/32, f=(1-Math.cos(Math.PI*p))/2;
    const angle=j=>-179.5*f+Math.sin(Math.PI*f)*((j/9-.5)*(52+9*Math.sin(i))+6*Math.sin(5*f+j*.57+i*.7));
    const theta=angle(k)-(k?angle(k-1):0);
    const hinge=k?'':'translateZ('+(3.6-.32*i+f*(.64*i-2.56))+'px) ';
    keys.push({transform:hinge+'rotateY('+theta+'deg) skewY('+(Math.sin(f*Math.PI)*Math.sin(i+.6*k)*1.9)+'deg)'});
   }
   piece.animate(keys,{delay,duration,fill:'both'});
  }
 })
}
$('enter').onclick=async()=>{
 if(scene!=='chat')return;
 const stage=$('bookScene');
 go('bookScene');fitBinding();
 await sleep(1580);stage.classList.add('opening');
 await sleep(1600);turnLeaves();
 await sleep(4130);stage.classList.add('faded');
 await sleep(1440);$('sheets').replaceChildren();fitIntertitle();stage.classList.add('remember');
 await sleep(3620);stage.classList.remove('remember');
 await sleep(1050);story()
};
function tracks(){
$('drift').replaceChildren();
let small=innerWidth<760,rows=[4,11,18,81,91],seq=[0,7,10,2,9,15,5,14,4,3,11,13,8,6,12,1];
rows.forEach((y,i)=>{
let line=document.createElement('div');line.className='track';
let run=seq.filter((_,j)=>j%5===i).map((j,k)=>`<span style="opacity:${[.42,.79,.54,.68][(i+k)%4]};color:${(i+k)%2?'#b9aedc':'#a8c5dc'}">${quotes[j]}</span>`).join('');
line.innerHTML=run+run;line.style.top=y+'%';line.style.fontSize=Math.min(innerHeight*.034,(small?13:Math.max(14,innerWidth*.011))+[0,2,1,0,2][i])+'px';
$('drift').append(line);let speed=(small?62:102)+[5,12,0,17,8][i];
line.style.animationDuration=line.offsetWidth/2/speed+'s';line.style.animationDelay=-(line.offsetWidth/2/speed)*[.03,.55,.14,.34,.68][i]+'s'
})
}
async function story(){
go('story');tracks();await sleep(700);
for(let [i,s] of MAIN_LYRICS.entries()){
$('cn').textContent=s;$('center').className='show';
await sleep(i===12?4850:Math.max(1900,1550+80*s.length));
$('center').className='';await sleep(600)
}
go('end')
}
const sky=$('sky'),ocean=$('ocean'),sc=sky.getContext('2d'),oc=ocean.getContext('2d');
let W,H,D;
function resize(){W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio,2);for(let c of [sky,ocean,$('dust')]){c.width=W*D;c.height=H*D;c.getContext('2d').scale(D,D)}if(scene==='story')tracks()}
resize();addEventListener('resize',resize);
let stars=Array.from({length:560},()=>[rand(),rand(),rand()**3*1.4+.23,rand()*6.28]);
const outline=$('whale').getAttribute('d'),fin='M117 125Q143 169 206 182Q181 149 157 130';
const streams=[],ink=['#a9cde8','#d2bde7','#8faeca','#e5dcf4'];
function stream(d,n,tint,width,speed,alpha,loop=false){
let path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',d);
let len=path.getTotalLength(),size=Math.ceil(len*1.6),pts=[];
for(let j=0;j<size;j++)pts.push(path.getPointAtLength(j/size*len));
let dots=Array.from({length:n},()=>[rand(),rand()*6.28,.6+rand()*.8,(rand()+rand()-1)*width,.33+rand()**2*.96]);
streams.push({pts,dots,tint,speed:speed/len,alpha,loop})
}
stream(outline,1480,0,3.5,32,.65,true);
stream(fin,370,0,3.2,27,.72);
for(let i=0;i<24;i++){
let f=i/23;
stream(`M${19+22*Math.abs(f-.4)} ${113+20*f} C${57+f*32} ${44+130*f} 173 ${111+74*f} 248 ${113+33*f} Q${281+15*f} ${105+19*f} ${305+8*f} 67`,185,2,6,21+f*18,.32)
}
for(let j=0;j<6;j++)stream(`M${22+j*2} ${121+j*2}Q68 ${142+j*4} ${122+j*3} ${132+j*5}`,115,0,1.9,23,.58);
stream('M156 131Q259 151 303 84',170,0,4,30,.58);
stream('M75 117a3 3 0 1 0 6 0a3 3 0 1 0 -6 0',28,3,1,9,.94,true);
for(let i=0;i<6;i++){
stream(`M310 67Q${283+i*5} 41 ${268+i*2} 37`,58,0,3,22,.42);
stream(`M312 66Q${328+i*2} 32 351 25`,64,0,3,22,.42)
}
for(let i of [-1,1]){
for(let j=0;j<5;j++)stream(`M100 82 C${100+i*6} 42 ${100+i*(17+j*8)} ${23-j*4} ${100+i*(27+j*10)} ${57+j*2}`,60,0,4,46,.43);
stream(`M100 82 Q${100+i*8} 43 ${100+i*4} 20 C${100+i*37} 31 ${100+i*32} -13 ${100+i*47} -14 Q${100+i*16} -12 100 13`,312,1,5,40,.68)
}
for(let i=0;i<8;i++){
let r=13+i*3.4;
stream(`M${97+i} 80 Q${91+i*2} 46 100 19 C${105+r} 6 ${101+r} ${-10-r*.5} ${96-i} ${-7-r*.5} C${100-r} -19 ${101-r} 1 103 4 Q116 -3 101 -9`,160,i%2?1:0,4+i*.65,30+i*2,.53)
}
stream('M100 21C77 14 63 -7 65 -16Q87 -16 101 3Q115 -14 136 -16C135 5 120 19 100 21',308,1,4.5,32,.74);
stream('M75 -11C74 -24 87 -30 98 -24Q117 -34 127 -12',157,1,4,32,.68);
let last=0;
function draw(t){
requestAnimationFrame(draw);if(scene==='intro'||t-last<30)return;last=t;t/=1000;
sc.clearRect(0,0,W,H);sc.fillStyle='#c8d9f4';
let ending=scene==='end';
for(let [x,y,r,a] of stars){
let xx=x*W+12*Math.sin(t*.28+a),yy=((y*H-t*(ending?5:1.8)*(r+.45))%H+H)%H;
sc.globalAlpha=(.36+.29*Math.sin(t*.83+a+7*x))*(ending?1:.63);
sc.beginPath();sc.arc(xx,yy,r*(ending?1.22:1),0,6.29);sc.fill()
}
if(scene!=='story')return;
oc.clearRect(0,0,W,H);oc.save();
let scale=Math.min(W*1.025/355,H*.397/215);
oc.translate(W/2-183*scale,H*.735-76*scale);oc.scale(scale,scale);
for(let {pts,dots,tint,speed,alpha,loop} of streams){
oc.fillStyle=ink[tint];
for(let [phase,a,v,w,r] of dots){
let u=(phase+t*speed*v)%1,p=pts[Math.floor(u*pts.length)],x=p.x,y=p.y;
if(x<167&&y<76)y-=Math.min(1,(76-y)/58)*32;
let wave=Math.sin(.038*x+.044*y-t*1.9),angle=t*1.55+a;
let spray=y<32&&x<180;
let dx=Math.sin(angle)*w+1.7*wave+(spray?Math.sin(t*1.8+y*.065)*3.6:0);
let dy=Math.cos(angle)*w+2.7*Math.sin(t*1.5-x*.033)+(x>235?(x-235)*.066*Math.sin(t*1.5):0);
oc.globalAlpha=Math.min(.99,alpha*(.79+.21*wave+.15*Math.sin(angle))*(loop?1:Math.min(1,u*13,(1-u)*13)));
oc.fillRect(x+dx,y+dy,r,r)
}}
oc.restore();oc.fillStyle='#a7bddc';
for(let j=0;j<15;j++)for(let x=0;x<W;x+=4){let f=x/W;oc.globalAlpha=.12+.11*Math.sin(j*48+f*13+t);oc.fillRect(x,H*(.847+j*.005+.013*Math.sin(f*11+t+j*.2)+.021*Math.cos(f*5-t*.5+j*.1)),1.35,1.35)}
}
requestAnimationFrame(draw);
function paperStar(x,y,r,angle,color){
let pts=Array.from({length:10},(_,j)=>{let a=j*Math.PI/5,L=j%2?.61:1;return [L*Math.sin(a),-L*Math.cos(a)]});
let s=`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${r})"><polygon points="${pts.join(' ')}" fill="${color}" stroke="${color}" stroke-width=".18" stroke-linejoin="round"/>`;
for(let j=0;j<10;j++)s+=`<path d="M-.13 -.17L${pts[j]}L${pts[(j+1)%10]}Z" fill="${j%2?'#211935':'#fff'}" opacity="${[.19,.14,.04,.26,.1,.3,.15,.12,.32,.06][j]}"/>`;
return s+'<path d="M-.84 -.25L.36 -.51L.57 .19" stroke="#fff" stroke-opacity=".4" fill="none" stroke-width=".035"/></g>'
}
svg($('star'),paperStar(0,0,18,8,'#e2ccad'));
let bottle=`<defs>
<radialGradient id="litGlass"><stop stop-color="#ffdeba" stop-opacity=".58"/><stop offset=".48" stop-color="#dab2dc" stop-opacity=".26"/><stop offset="1" stop-color="#b9a7eb" stop-opacity="0"/></radialGradient>
<clipPath id="belly"><path d="M272 319Q239 421 298 431Q349 444 414 429Q464 421 436 313Z"/></clipPath></defs>
<image width="696" height="584" href="./lantern.jpg"/>
<ellipse cx="353" cy="366" rx="137" ry="121" fill="url(#litGlass)" style="animation:glow 3.5s ease-in-out alternate infinite"/>
<g clip-path="url(#belly)" opacity=".9">`;
const hues=['#a29abc','#c1acb1','#9384b1','#dbba93','#978dc8','#829fbb','#c8b9d9'];
for(let row=0;row<4;row++)for(let i=0;i<10;i++){
let x=262+i*21+rand()*9,y=431-row*16+rand()*6;
if(y<369+13*Math.sin(x/31))continue;
bottle+=paperStar(x,y,10+rand()*5,rand()*75,hues[Math.floor(rand()*7)])
}
bottle+=`</g><path d="M405 258Q448 355 427 400" stroke="#fbe8ff" stroke-width="2" fill="none" opacity=".34"/>
<path d="M259 195Q289 309 321 353Q355 387 400 395Q445 397 476 304" fill="none" stroke="#20192c" stroke-width="3" stroke-dasharray="4 1" opacity=".76"/>
<g id="lid"><g style="animation:floatStar 4s ease-in-out alternate infinite">${paperStar(353,329,21,10,'#ebd2b4')}</g></g>`;
for(let i=0;i<36;i++)bottle+=`<use href="#spark" transform="translate(${285+rand()*133} ${245+rand()*162}) scale(${.12+rand()*.34})" color="#fff3e0" style="animation:glow ${.6+rand()*2}s alternate infinite"/>`;
svg($('jar'),bottle);
let previous=-1;
$('pick').onclick=async()=>{
$('pick').disabled=true;
let j;do{j=Math.floor(rand()*quotes.length)}while(j===previous);previous=j;
let note=$('note'),star=$('star'),end=$('end');writeNote(quotes[j]);end.classList.add('picking');
let lid=$('lid').animate([{transform:'none'},{transform:'translate(0,-18px)',opacity:0}],{duration:500,fill:'forwards'});
let box=$('jar').getBoundingClientRect(),y=box.top+box.height*.56-H*.42;
await sleep(260);
await star.animate([{transform:`translateY(${y+28}px) scale(.26) rotate(-140deg)`,opacity:0},{transform:`translateY(${y}px) scale(.5) rotate(-60deg)`,opacity:1,offset:.22},{transform:`translateY(${Math.min(y-70,-83)}px) scale(.9)`,opacity:1,offset:.46},{transform:'none',opacity:1}],{duration:1150,easing:'ease-in-out'}).finished;
star.animate([{opacity:1},{opacity:0,transform:'scale(2,.18)'}],420);
let a=note.animate([{clipPath:'inset(44% 49%)'},{clipPath:'inset(0 0)'}],{duration:920,fill:'forwards',easing:'ease-in-out'});
await a.finished;await sleep(2950);
let rect=note.getBoundingClientRect(),ctx=$('dust').getContext('2d'),pieces=Array.from({length:1500},()=>[rect.x+rand()*rect.width,rect.y+rand()*rect.height,rand()*180-90,60+rand()*170,rand()*2+.5]);
let fade=note.animate([{opacity:1},{opacity:0}],{duration:640,fill:'forwards'});
let start=performance.now();
await new Promise(resolve=>{function disperse(now){let p=Math.min(1,(now-start)/1060);ctx.clearRect(0,0,W,H);ctx.fillStyle='#ebdccb';ctx.globalAlpha=Math.sin(Math.PI*p)*.83;for(let [x,y,u,v,r] of pieces)ctx.fillRect(x+u*p,y-v*p*p,r,r);if(p<1)requestAnimationFrame(disperse);else resolve()}requestAnimationFrame(disperse)});
a.cancel();fade.cancel();lid.reverse();lid.finished.then(()=>lid.cancel()).catch(()=>{});end.classList.remove('picking');$('pick').disabled=false
};
$('again').onclick=()=>{
if($('pick').disabled)return;
started=false;notified=false;wanted=false;blocked=false;++playID;stopNode(true);music.pause();if(mode==='native')music.currentTime=0;sound.hidden=true;go('intro');$('bookScene').className='';$('drift').replaceChildren();intro()
};