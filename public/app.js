const $ = id => document.getElementById(id);
const screens = [...document.querySelectorAll('.screen')];
const labels = ['YOUR ROLE', 'SOMEONE SPECIAL', 'THE PERFECT GIFT', 'WRAP WITH LOVE', 'THE DELIVERY', 'THE BIG REVEAL'];
const data = { step:0, role:'', recipient:'', gift:'', desc:'', paper:'kraft', ribbon:'gold', message:'', name:'' };
const emoji = {'A Hug in a Box':'🧸','A Wish Star':'⭐','A Memory Box':'📦','A Little Warmth':'🧣','A Secret Letter':'💌','A Mystery Gift':'🎁'};
const friendly = {'Someone I Love':'Someone you love','My Family':'Your family','My Partner':'Your special someone','My Best Friend':'Your best friend','Someone Far Away':'Someone far away','Myself':'You'};
let deliveryComplete = false;
const safeText = value => String(value).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\"/g,"&quot;").replace(/'/g,"&#39;");
let deliveryTimer = null;
let deliveryStageTimers = [];

function go(n) {
  data.step = n;
  screens.forEach((screen, i) => screen.classList.toggle('active', i === n));
  $('progress').hidden = !(n > 0 && n < 6);
  $('nav').hidden = !(n > 0 && n < 6);
  if (n > 0 && n < 6) {
    $('stepname').textContent = labels[n - 1];
    $('stepnum').textContent = `${n} / 6`;
    $('bar').style.width = `${n / 6 * 100}%`;
  }
  $('next').disabled = n === 1 ? !data.role : n === 2 ? !data.recipient : n === 3 ? !data.gift : false;
  $('back').style.visibility = n === 1 ? 'hidden' : 'visible';
  $('next').style.visibility = n >= 4 ? 'hidden' : 'visible';
  window.scrollTo({top:0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
}

$('start').addEventListener('click', () => go(1));
document.querySelectorAll('.choices').forEach(group => group.addEventListener('click', event => {
  const button = event.target.closest('button[data-v]');
  if (!button) return;
  group.querySelectorAll('button').forEach(item => item.classList.toggle('selected', item === button));
  data[group.dataset.key] = button.dataset.v;
  if (group.dataset.key === 'gift') {
    data.desc = button.dataset.desc;
    $('meaning').textContent = data.desc;
  }
  if (group.dataset.key === 'recipient') data.name = $('name').value.trim();
  paint();
  $('next').disabled = false;
}));
$('name').addEventListener('input', event => { data.name = event.target.value.trim(); paint(); });
document.querySelectorAll('#paperChoices img').forEach(img => {
  img.addEventListener('error', () => {
    if (!img.dataset.fallbackTried && img.dataset.fallback) {
      img.dataset.fallbackTried = "1";
      img.src = img.dataset.fallback;
    }
  });
});
document.querySelectorAll('#paperChoices [data-paper]').forEach(button => {
  button.addEventListener('click', () => { data.paper = button.dataset.paper; paint(); });
});
document.querySelectorAll('#ribbonChoices [data-ribbon]').forEach(button => {
  button.addEventListener('click', () => { data.ribbon = button.dataset.ribbon; paint(); });
});

$('message').addEventListener('input', event => {
  data.message = event.target.value;
  $('count').textContent = event.target.value.length;
  paint();
});
function paint() {
  const looks = {
    "A Hug in a Box": { title:"A HUG IN A BOX", caption:"A LITTLE COMFORT, WRAPPED IN LOVE", icon:"🧸", copy:"A soft reminder that they are loved, held, and never alone." },
    "A Wish Star": { title:"A WISH STAR", caption:"A LITTLE LIGHT FOR THE YEAR AHEAD", icon:"⭐", copy:"A golden wish for brighter days and beautiful beginnings." },
    "A Memory Box": { title:"A MEMORY BOX", caption:"A TREASURE CHEST OF LITTLE MOMENTS", icon:"📸", copy:"A keepsake for the stories, photographs, and moments worth keeping." },
    "A Little Warmth": { title:"A LITTLE WARMTH", caption:"SOFTNESS FOR THE COLDEST DAYS", icon:"🧣", copy:"A cosy reminder that someone is thinking of them." },
    "A Secret Letter": { title:"A SECRET LETTER", caption:"WORDS THAT DESERVE TO BE KEPT", icon:"💌", copy:"A heartfelt message, sealed with love and made just for them." },
    "A Mystery Gift": { title:"A MYSTERY GIFT", caption:"A SURPRISE WAITING TO BE DISCOVERED", icon:"🎁", copy:"A little mystery, a little wonder, and a lovely surprise." }
  };
  const meta = looks[data.gift] || {title:"A CHRISTMAS GIFT",caption:"A LITTLE WONDER, WRAPPED WITH LOVE",icon:"🎁",copy:"A thoughtful surprise made with love."};
  const packaging = {
    red: { image:"https://images.pexels.com/photos/13975264/pexels-photo-13975264.jpeg?auto=compress&cs=tinysrgb&w=1600", thumbnail:"https://images.pexels.com/photos/13975264/pexels-photo-13975264.jpeg?auto=compress&cs=tinysrgb&w=480", fallback:"https://images.pexels.com/photos/4972535/pexels-photo-4972535.jpeg?auto=compress&cs=tinysrgb&w=1600", title:"CRIMSON VELVET & CHERRY RED", alt:"A complete red gift box tied with a satin ribbon on a clean white textured background", filter:"none", overlay:"none", position:"center center" },
    green: { image:"https://images.pexels.com/photos/10482144/pexels-photo-10482144.jpeg?auto=compress&cs=tinysrgb&w=1600", thumbnail:"https://images.pexels.com/photos/10482144/pexels-photo-10482144.jpeg?auto=compress&cs=tinysrgb&w=480", fallback:"https://images.pexels.com/photos/19791015/pexels-photo-19791015.jpeg?auto=compress&cs=tinysrgb&w=1600", title:"FOREST GREEN & NATURAL TWINE", alt:"A complete black gift box with natural twine and a fresh evergreen sprig on a pale wooden surface", filter:"none", overlay:"none", position:"center center" },
    blue: { image:"https://images.pexels.com/photos/6102169/pexels-photo-6102169.jpeg?auto=compress&cs=tinysrgb&w=1600", thumbnail:"https://images.pexels.com/photos/6102169/pexels-photo-6102169.jpeg?auto=compress&cs=tinysrgb&w=480", fallback:"https://images.pexels.com/photos/13975264/pexels-photo-13975264.jpeg?auto=compress&cs=tinysrgb&w=1600", title:"MIDNIGHT BLUE & CRYSTAL SILVER", alt:"A complete midnight-blue gift box with a silver ribbon and bow", filter:"none", overlay:"none", position:"center center" },
    gold: { image:"https://images.pexels.com/photos/6160288/pexels-photo-6160288.jpeg?auto=compress&cs=tinysrgb&w=1600", thumbnail:"https://images.pexels.com/photos/6160288/pexels-photo-6160288.jpeg?auto=compress&cs=tinysrgb&w=480", fallback:"https://images.pexels.com/photos/5708959/pexels-photo-5708959.jpeg?auto=compress&cs=tinysrgb&w=1600", title:"ROSE GOLD & WINTER BOTANICALS", alt:"A complete kraft gift box with a rose-toned ribbon bow, pine cones and winter berries on a rustic table", filter:"none", overlay:"none", position:"center center" },
    kraft: { image:"https://images.pexels.com/photos/4972535/pexels-photo-4972535.jpeg?auto=compress&cs=tinysrgb&w=1600", thumbnail:"https://images.pexels.com/photos/4972535/pexels-photo-4972535.jpeg?auto=compress&cs=tinysrgb&w=480", fallback:"https://images.pexels.com/photos/5708959/pexels-photo-5708959.jpeg?auto=compress&cs=tinysrgb&w=1600", title:"NORDIC KRAFT & WINTER BOTANICALS", alt:"A complete kraft-paper gift box with red ribbon, evergreen sprigs, berries and pine cones on rustic wood", filter:"none", overlay:"none", position:"center center" },
    silver: { image:"https://images.pexels.com/photos/5708960/pexels-photo-5708960.jpeg?auto=compress&cs=tinysrgb&w=1600", thumbnail:"https://images.pexels.com/photos/5708960/pexels-photo-5708960.jpeg?auto=compress&cs=tinysrgb&w=480", fallback:"https://images.pexels.com/photos/19791015/pexels-photo-19791015.jpeg?auto=compress&cs=tinysrgb&w=1600", title:"WINTER IVORY & CRIMSON RIBBON", alt:"A complete ivory gift box tied with a red ribbon and festive pine cones on a light background", filter:"none", overlay:"none", position:"center center" },
    candy: { image:"https://images.pexels.com/photos/5708959/pexels-photo-5708959.jpeg?auto=compress&cs=tinysrgb&w=1600", thumbnail:"https://images.pexels.com/photos/5708959/pexels-photo-5708959.jpeg?auto=compress&cs=tinysrgb&w=480", fallback:"https://images.pexels.com/photos/6160288/pexels-photo-6160288.jpeg?auto=compress&cs=tinysrgb&w=1600", title:"CANDY CANE & NATURAL KRAFT", alt:"A complete natural kraft gift box with a red ribbon and holiday tag beside fir sprigs", filter:"none", overlay:"none", position:"center center" },
    emerald: { image:"https://images.pexels.com/photos/19791015/pexels-photo-19791015.jpeg?auto=compress&cs=tinysrgb&w=1600", thumbnail:"https://images.pexels.com/photos/19791015/pexels-photo-19791015.jpeg?auto=compress&cs=tinysrgb&w=480", fallback:"https://images.pexels.com/photos/10482144/pexels-photo-10482144.jpeg?auto=compress&cs=tinysrgb&w=1600", title:"EVERGREEN RIBBON & WINTER WHITE", alt:"A complete white gift box wrapped with a dark evergreen satin ribbon", filter:"none", overlay:"none", position:"center center" }
  };
  const selectedPackage = packaging[data.paper] || packaging.red;
  const giftPhoto = $("giftPhoto");
  $("giftArt").classList.remove("photo-unavailable");
  giftPhoto.dataset.fallbackTried = "";
  const giftArt = $("giftArt");
  const setPhotoSource = src => {
    giftArt.style.setProperty("--gift-photo-bg", `url("${src}")`);
    giftPhoto.src = src;
  };
  giftPhoto.onerror = () => {
    if (!giftPhoto.dataset.fallbackTried && selectedPackage.fallback) {
      giftPhoto.dataset.fallbackTried = "1";
      setPhotoSource(selectedPackage.fallback);
      return;
    }
    giftArt.classList.add("photo-unavailable");
  };
  giftPhoto.onload = () => giftArt.classList.remove("photo-unavailable");
  setPhotoSource(selectedPackage.image);
  giftPhoto.alt = selectedPackage.alt;
  giftPhoto.style.filter = "none";
  giftPhoto.style.objectPosition = "center center";
  $("giftArt").setAttribute("data-style", selectedPackage.overlay || "none");
  $("gift-finish-title").textContent = meta.title;
  $("gift-finish-copy").textContent = meta.copy;
  $("preview").className = "preview paper-" + data.paper;
  $("preview-caption").textContent = selectedPackage.title;
  $("gift-finish-title").textContent = meta.title;
  $("gift-finish-copy").textContent = meta.copy;
  $("preview").className = "preview paper-" + data.paper + " ribbon-" + data.ribbon;
  document.querySelectorAll("#paperChoices [data-paper]").forEach(button => {
    const selected = button.dataset.paper === data.paper;
    button.classList.toggle("sel",selected);
    button.setAttribute("aria-pressed",String(selected));
  });
  $("preview").setAttribute("data-gift", data.gift || "");
  $("preview").setAttribute("data-paper", data.paper);
  $("scene").dataset.paper = data.paper;
  const recipient = data.name || friendly[data.recipient] || "Someone Special";
  $("liveCardTo").textContent = recipient.toUpperCase();
  $("liveCardGift").textContent = data.gift || "A Christmas Gift";
  $("liveCardSeal").textContent = meta.icon;
  $("liveCardMessage").textContent = data.message || data.desc || "A little wonder, made with love and sent with warmest wishes.";
  $("liveCardFrom").textContent = (data.role || "Christmas Elf").toUpperCase();
  $("liveCardTo").setAttribute("title", recipient);
  $("liveCardGift").setAttribute("title", data.gift || "A Christmas Gift");
  $("liveCardPaper").className = "live-card-paper paper-" + data.paper;
}

$('next').addEventListener('click', () => {
  if (data.step === 1) go(2);
  else if (data.step === 2) { data.name = $('name').value.trim(); go(3); }
  else if (data.step === 3) go(4);
});
$('back').addEventListener('click', () => go(Math.max(1, data.step - 1)));
$('seal').addEventListener('click', () => {
  data.name = $('name').value.trim();
  data.message = $('message').value.trim();
  go(5);
});

// One persistent handler controls both delivery states; it is never reassigned or removed.
function clearDeliveryTimers() {
  if (deliveryTimer) window.clearTimeout(deliveryTimer);
  deliveryTimer = null;
  deliveryStageTimers.forEach(timer => window.clearTimeout(timer));
  deliveryStageTimers = [];
}

function setFlightStatus(kicker, title) {
  $("flightStatus").innerHTML = `<small>${safeText(kicker)}</small><b>${safeText(title)}</b>`;
}

$('deliver').addEventListener('click', () => {
  if (deliveryComplete) { finish(); return; }
  clearDeliveryTimers();
  const button = $('deliver');
  button.disabled = true;
  button.textContent = 'Your gift is on its way...';
  deliveryComplete = false;

  const scene = $('scene');
  const sleigh = $('sleigh');
  scene.classList.remove('launch','arrival');
  $('giftDrop').classList.remove('landed');
  $('arrivalSparkles').classList.remove('burst');
  sleigh.classList.remove('fly');
  void scene.offsetWidth;
  scene.dataset.paper = data.paper;
  scene.classList.add('launch');
  sleigh.classList.add('fly');

  const destination = data.name || friendly[data.recipient] || 'someone special';
  $('sceneCopy').innerHTML = `<small>A VERY SPECIAL DELIVERY</small><h3>Off to ${safeText(destination)}...</h3><p>Your ${safeText(data.gift.toLowerCase())} is travelling with a little love.</p>`;
  setFlightStatus('THE JOURNEY BEGINS', 'A little magic is taking flight');

  deliveryStageTimers.push(window.setTimeout(() => {
    setFlightStatus('ABOVE THE WINTER VILLAGE', 'Following the northern lights');
  }, 2100));
  deliveryStageTimers.push(window.setTimeout(() => {
    setFlightStatus('ALMOST THERE', 'A special parcel is coming down');
  }, 5350));

  deliveryTimer = window.setTimeout(() => {
    deliveryComplete = true;
    scene.classList.remove('launch');
    scene.classList.add('arrival');
    $('giftDrop').classList.add('landed');
    $('arrivalSparkles').classList.add('burst');
    const recipient = data.name || friendly[data.recipient] || 'someone special';
    const arrival = data.name ? `A little magic has reached you, ${safeText(data.name)}.` : `A little magic has reached ${safeText(recipient)}.`;
    $('sceneCopy').innerHTML = `<small>DELIVERY COMPLETE ✦</small><h3>${arrival}</h3><p>And the best part? You made it happen.</p>`;
    setFlightStatus('DELIVERED WITH LOVE', 'Your little wonder has arrived');
    button.disabled = false;
    button.textContent = 'See your Christmas card ✦';
  }, 8500);
});

function finish() {
  const to = data.name || friendly[data.recipient] || 'Someone Special';
  $('finaltitle').textContent = data.recipient === 'Myself' ? 'A little magic, just for you.' : 'A little wonder, sent with love.';
  $('finalintro').textContent = data.recipient === 'Myself'
    ? 'A reminder to save a little wonder for yourself, too.'
    : `This little wonder was made especially for ${to}.`;
  paint();
  const card = $('card');
  card.className = 'card live-card-paper paper-' + data.paper;
  card.innerHTML = $('liveCardPaper').innerHTML;
  const cardTo = card.querySelector('#liveCardTo');
  const cardGift = card.querySelector('#liveCardGift');
  const cardSeal = card.querySelector('#liveCardSeal');
  const cardMessage = card.querySelector('#liveCardMessage');
  const cardFrom = card.querySelector('#liveCardFrom');
  cardTo?.classList.add('live-card-to');
  cardGift?.classList.add('live-card-gift');
  cardSeal?.classList.add('live-card-seal');
  cardMessage?.classList.add('live-card-message');
  cardFrom?.classList.add('live-card-from');
  if (cardTo) cardTo.textContent = to.toUpperCase();
  if (cardGift) cardGift.textContent = data.gift || 'A Christmas Gift';
  if (cardSeal) cardSeal.textContent = emoji[data.gift] || '🎁';
  if (cardMessage) cardMessage.textContent = data.message || data.desc || 'Wishing you a Christmas filled with warmth, laughter, and all the little things that make you smile.';
  if (cardFrom) cardFrom.textContent = (data.role || 'Christmas Elf').toUpperCase();
  go(6);
}

function encodeShareState() {
  const payload = {role:data.role,recipient:data.recipient,gift:data.gift,desc:data.desc,paper:data.paper,ribbon:data.ribbon,message:data.message,name:data.name};
  return btoa(unescape(encodeURIComponent(JSON.stringify(payload))))
    .replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
function buildShareUrl() {
  const url = new URL(location.href);
  url.search = "";
  url.hash = "";
  url.searchParams.set("gift", encodeShareState());
  return url.toString();
}
function cardText() {
  const to = data.name || friendly[data.recipient] || 'Someone Special';
  return `✨ A little Christmas magic for ${to}! I became ${data.role}, chose “${data.gift}”, and wrote a message from the heart: “${data.message || data.desc}” Make your own Christmas Gift Journey: ${buildShareUrl()}`;
}
function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, width, height, radius);
  else ctx.rect(x, y, width, height);
}
async function createCardBlob() {
  const canvas = document.createElement('canvas');
  canvas.width = 1200; canvas.height = 1500;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not supported in this browser.');
  const paper = {red:'#f7e8d1',green:'#e8efdf',gold:'#f7edcf',blue:'#e5ebf4',kraft:'#f0e3c9',silver:'#e9edf0',candy:'#f8e9e0',emerald:'#e5efdf'}[data.paper] || '#f7e8d1';
  const accent = {red:'#a84445',green:'#3d7257',gold:'#b48b4c',blue:'#526d99',kraft:'#a27a4d',silver:'#8299a7',candy:'#b63d49',emerald:'#38734e'}[data.paper] || '#b48b4c';
  const ink = '#23483c';
  const recipient = data.name || friendly[data.recipient] || 'Someone Special';
  const message = data.message || data.desc || 'Wishing you a Christmas filled with warmth, laughter, and all the little things that make you smile.';
  const rounded = (x,y,w,h,r) => { ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(x,y,w,h,r); else ctx.rect(x,y,w,h); };
  const fit = (text,max,font,weight='bold') => {
    let size=max; do { ctx.font=weight+' '+size+'px Georgia'; if(ctx.measureText(text).width<=900) return size; size-=2; } while(size>22); return 22;
  };
  const bg=ctx.createLinearGradient(0,0,1200,1500); bg.addColorStop(0,'#173f35'); bg.addColorStop(1,'#071f1c');
  ctx.fillStyle=bg; ctx.fillRect(0,0,1200,1500);
  for(let i=0;i<90;i++){const x=(i*173)%1200,y=(i*293)%1500;ctx.fillStyle=i%3?'rgba(232,202,132,.38)':'rgba(255,255,255,.28)';ctx.beginPath();ctx.arc(x,y,(i%4)+1,0,Math.PI*2);ctx.fill();}
  const pg=ctx.createLinearGradient(75,70,1125,1430);pg.addColorStop(0,'#fff8e7');pg.addColorStop(1,paper);
  ctx.shadowColor='rgba(0,0,0,.34)';ctx.shadowBlur=35;ctx.shadowOffsetY=18;ctx.fillStyle=pg;rounded(65,65,1070,1370,20);ctx.fill();ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  ctx.strokeStyle=accent;ctx.lineWidth=10;ctx.strokeRect(88,88,1024,1324);
  ctx.strokeStyle='#d8c69f';ctx.lineWidth=2;ctx.strokeRect(112,112,976,1276);
  ctx.strokeStyle=accent;ctx.lineWidth=3;
  [[145,145,1,1],[1055,145,-1,1],[145,1360,1,-1],[1055,1360,-1,-1]].forEach(([x,y,sx,sy])=>{ctx.beginPath();ctx.moveTo(x,y+70*sy);ctx.bezierCurveTo(x+12*sx,y+20*sy,x+45*sx,y+14*sy,x+70*sx,y);ctx.stroke();ctx.beginPath();ctx.arc(x+22*sx,y+24*sy,7,0,Math.PI*2);ctx.stroke();});
  ctx.textAlign='center';ctx.fillStyle='#9a713c';ctx.font='bold 27px Georgia';ctx.fillText('✦  A CHRISTMAS GIFT  ✦',600,220);
  // Evergreen keepsake crown with holly berries and a velvet-red bow.
  ctx.save();ctx.strokeStyle='#315b43';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(315,285);ctx.quadraticCurveTo(600,350,885,285);ctx.stroke();
  for(let i=0;i<25;i++){const x=330+i*22.5,y=286+Math.sin(i/24*Math.PI)*24;ctx.strokeStyle=i%2?'#315b43':'#47724e';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-9,y-12);ctx.moveTo(x,y);ctx.lineTo(x+9,y-12);ctx.stroke();}
  ctx.fillStyle='#a82d3d';[[365,292],[382,301],[835,292],[818,301]].forEach(([x,y])=>{ctx.beginPath();ctx.arc(x,y,6,0,Math.PI*2);ctx.fill();});
  ctx.fillStyle='#b3313c';ctx.beginPath();ctx.ellipse(570,278,35,18,-.5,0,Math.PI*2);ctx.ellipse(630,278,35,18,.5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e2b66e';ctx.beginPath();ctx.arc(600,278,9,0,Math.PI*2);ctx.fill();ctx.restore();
  ctx.fillStyle='#294c3f';ctx.font='82px Georgia';ctx.fillText('✧',600,365);
  ctx.fillStyle='#987b4d';ctx.font='bold 22px Arial';ctx.fillText('MADE ESPECIALLY FOR',600,420);
  ctx.fillStyle=ink;ctx.font='bold '+fit(recipient,46)+'px Georgia';ctx.fillText(recipient.slice(0,34),600,485);
  ctx.strokeStyle='#c4a66e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(260,545);ctx.lineTo(940,545);ctx.stroke();
  // A small winter vignette: moon, snowbanks, firs and a warmly lit cottage.
  ctx.fillStyle='#dce8e0';rounded(205,585,790,300,18);ctx.fill();
  const sky=ctx.createLinearGradient(0,585,0,885);sky.addColorStop(0,'#9db6bd');sky.addColorStop(1,'#e7eee5');ctx.fillStyle=sky;rounded(215,595,770,280,14);ctx.fill();
  ctx.fillStyle='#fff3d4';ctx.beginPath();ctx.arc(850,665,43,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#d5e1d9';ctx.beginPath();ctx.moveTo(215,805);ctx.quadraticCurveTo(390,730,560,805);ctx.quadraticCurveTo(780,710,985,810);ctx.lineTo(985,875);ctx.lineTo(215,875);ctx.fill();
  function pine(x,y,s){ctx.fillStyle='#2d634d';for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(x,y-95*s+k*30*s);ctx.lineTo(x-32*s,y-25*s+k*30*s);ctx.lineTo(x+32*s,y-25*s+k*30*s);ctx.closePath();ctx.fill();}ctx.fillStyle='#b98c53';ctx.fillRect(x-4*s,y-24*s,8*s,22*s);}
  pine(285,845,1);pine(365,858,.72);pine(910,850,.95);
  ctx.fillStyle='#8e5944';ctx.fillRect(675,770,110,90);ctx.fillStyle='#70463a';ctx.beginPath();ctx.moveTo(655,775);ctx.lineTo(730,715);ctx.lineTo(805,775);ctx.closePath();ctx.fill();ctx.fillStyle='#f4d48a';ctx.fillRect(715,800,30,60);ctx.fillStyle='#ffe8a8';ctx.fillRect(765,795,12,18);
  for(let i=0;i<65;i++){const x=235+(i*97)%730,y=610+(i*53)%250;ctx.fillStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.arc(x,y,(i%3)+1,0,Math.PI*2);ctx.fill();}
  ctx.fillStyle=ink;ctx.font='bold '+fit(data.gift||'A Christmas Surprise',48)+'px Georgia';ctx.fillText(data.gift||'A Christmas Surprise',600,970);
  ctx.fillStyle='#806a4d';ctx.font='italic 30px Georgia';
  const words=message.split(/\s+/);let lines=[],line='';for(const word of words){const test=line?line+' '+word:word;if(ctx.measureText(test).width>850&&line){lines.push(line);line=word;}else line=test;}if(line)lines.push(line);
  let fs=30;while(lines.length*fs*1.4>190&&fs>20){fs-=2;ctx.font='italic '+fs+'px Georgia';lines=[];line='';for(const word of words){const test=line?line+' '+word:word;if(ctx.measureText(test).width>850&&line){lines.push(line);line=word;}else line=test;}if(line)lines.push(line);}
  ctx.font='italic '+fs+'px Georgia';ctx.fillStyle='#78634c';lines.slice(0,5).forEach((l,i)=>ctx.fillText(l,600,1040+i*fs*1.4));
  ctx.strokeStyle='#c4a66e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(260,1240);ctx.lineTo(940,1240);ctx.stroke();
  ctx.fillStyle='#987b4d';ctx.font='bold 23px Arial';ctx.fillText('WITH LOVE FROM YOUR',600,1300);
  ctx.fillStyle=ink;ctx.font='bold 34px Georgia';ctx.fillText(data.role.toUpperCase(),600,1350);
  ctx.fillStyle='#987b4d';ctx.font='bold 17px Arial';ctx.fillText("MAKE SOMEONE'S CHRISTMAS MAGICAL",600,1400);
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Could not create the card image.')),'image/png'));
}

async function downloadCard() {
  const blob = await createCardBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = 'christmas-gift-card.png';
  document.body.appendChild(link); link.click(); link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}
$('download').addEventListener('click', async () => {
  try { await downloadCard(); $('sharehint').textContent = 'Your Christmas card image has been downloaded.'; }
  catch (error) { $('sharehint').textContent = 'The card image could not be created in this browser. You can still take a screenshot of the card.'; }
});
async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const field = document.createElement('textarea');
  field.value = text;
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.select();
  const ok = document.execCommand('copy');
  field.remove();
  if (!ok) throw new Error('Clipboard unavailable');
}
$('copylink').addEventListener('click', async () => {
  try {
    await copyText(buildShareUrl());
    $('sharehint').textContent = 'Your personalised gift link has been copied. Anyone opening it can see the finished card.';
  } catch (_) {
    $('sharehint').textContent = 'Copy is unavailable in this browser. Use Share your Christmas card instead.';
  }
});
$('share').addEventListener('click', async () => {
  const text = cardText();
  const url = buildShareUrl();
  try {
    if (navigator.share) {
      await navigator.share({title:'The Christmas Gift Journey',text,url});
      $('sharehint').textContent = 'Thanks for sharing a little Christmas magic.';
    } else {
      await copyText(url);
      $('sharehint').textContent = 'Your personalised gift link has been copied. Share it with someone special.';
    }
  } catch (error) {
    if (error.name !== 'AbortError') $('sharehint').textContent = 'Sharing is not available here. Use Copy gift link instead.';
  }
});

// Restore a shared gift card when someone opens a personalised link.
(function restoreSharedGift() {
  const token = new URLSearchParams(location.search).get("gift");
  if (!token) return;
  try {
    const normalized = token.replace(/-/g,"+").replace(/_/g,"/");
    const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
    const json = decodeURIComponent(escape(atob(padded)));
    const shared = JSON.parse(json);
    const roles = ["Santa Claus","Christmas Elf","Reindeer","Snowman"];
    const recipients = Object.keys(friendly);
    const gifts = Object.keys(emoji);
    if (!roles.includes(shared.role) || !recipients.includes(shared.recipient) || !gifts.includes(shared.gift)) return;
    Object.assign(data,{role:shared.role,recipient:shared.recipient,gift:shared.gift,desc:String(shared.desc||"").slice(0,220),paper:["red","green","blue","gold","kraft","silver","candy","emerald"].includes(shared.paper)?shared.paper:"kraft",ribbon:["gold","snow","holly"].includes(shared.ribbon)?shared.ribbon:"gold",message:String(shared.message||"").slice(0,220),name:String(shared.name||"").slice(0,32)});
    $("name").value=data.name;
    paint();
    $("message").value=data.message;
    $("count").textContent=String(data.message.length);
    finish();
    $("sharehint").textContent="A little Christmas surprise was shared with you.";
  } catch (_) {
    // Invalid share links open the normal home screen.
  }
})();

$('again').addEventListener('click', () => {
  clearDeliveryTimers();
  deliveryComplete = false;
  Object.assign(data,{step:0,role:'',recipient:'',gift:'',desc:'',paper:'kraft',ribbon:'gold',message:'',name:''});
  $('card').className = 'card paper-kraft ribbon-gold';
  document.querySelectorAll('.choices button').forEach(item => item.classList.remove('selected'));
  document.querySelectorAll('.swatch').forEach((item,i) => item.classList.toggle('sel',item.dataset.paper==='kraft'));
  document.querySelectorAll('.ribbons button').forEach((item,i) => item.classList.toggle('sel',i===0));
  $('name').value = ''; $('message').value = ''; $('count').textContent = '0';
  $('meaning').textContent = 'Choose a gift to discover the meaning behind it.';
  $('sceneCopy').innerHTML = '<small>A VERY SPECIAL DELIVERY</small><h3>Across the snowy sky...</h3><p>Your gift is on its way.</p>';
  $('sleigh').classList.remove('fly');
  $('scene').classList.remove('launch','arrival');
  $('giftDrop').classList.remove('landed');
  $('arrivalSparkles').classList.remove('burst');
  setFlightStatus('THE JOURNEY BEGINS', 'Preparing a little Christmas magic');
  $('scene').dataset.paper = 'kraft';
  $('deliver').textContent = 'Send the gift ✦'; $('deliver').disabled = false;
  $('sharehint').textContent = 'Your card is ready to share with someone special.';
  paint(); go(0);
});
