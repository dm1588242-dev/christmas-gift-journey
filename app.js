const $ = id => document.getElementById(id);
const screens = [...document.querySelectorAll('.screen')];
const labels = ['YOUR ROLE', 'SOMEONE SPECIAL', 'THE PERFECT GIFT', 'WRAP WITH LOVE', 'THE DELIVERY', 'THE BIG REVEAL'];
const data = { step:0, role:'', recipient:'', gift:'', desc:'', paper:'red', ribbon:'gold', message:'', name:'' };
const emoji = {'A Hug in a Box':'🧸','A Wish Star':'⭐','A Memory Box':'📦','A Little Warmth':'🧣','A Secret Letter':'💌','A Mystery Gift':'🎁'};
const friendly = {'Someone I Love':'Someone you love','My Family':'Your family','My Partner':'Your special someone','My Best Friend':'Your best friend','Someone Far Away':'Someone far away','Myself':'You'};
let deliveryComplete = false;
const safeText = value => String(value).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\"/g,"&quot;").replace(/'/g,"&#39;");
let deliveryTimer = null;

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
    paint();
  }
  if (group.dataset.key === 'recipient') data.name = $('name').value.trim();
  $('next').disabled = false;
}));
$('name').addEventListener('input', event => { data.name = event.target.value.trim(); });
document.querySelectorAll('#paperChoices [data-paper]').forEach(button => {
  button.addEventListener('click', () => { data.paper = button.dataset.paper; paint(); });
});
document.querySelectorAll('#ribbonChoices [data-ribbon]').forEach(button => {
  button.addEventListener('click', () => { data.ribbon = button.dataset.ribbon; paint(); });
});

$('message').addEventListener('input', event => {
  data.message = event.target.value;
  $('count').textContent = event.target.value.length;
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
  const paper = {
    red: {base:"#9d2938",light:"#d75b61",dark:"#591c2b",pattern:"dots"},
    green:{base:"#23664a",light:"#56a77a",dark:"#103c32",pattern:"pine"},
    gold:{base:"#b68a3e",light:"#e6c77d",dark:"#795525",pattern:"stars"},
    blue:{base:"#304b7d",light:"#6689c4",dark:"#192d53",pattern:"snow"}
  }[data.paper] || {base:"#9d2938",light:"#d75b61",dark:"#591c2b",pattern:"dots"};
  const ribbon = {
    gold:{base:"#d6ae59",light:"#fff0b9",dark:"#98702f"},
    snow:{base:"#bdcbd0",light:"#ffffff",dark:"#718995"},
    holly:{base:"#a52d3d",light:"#ed8b86",dark:"#641d2b"}
  }[data.ribbon] || {base:"#d6ae59",light:"#fff0b9",dark:"#98702f"};
  const pattern = data.paper === "green"
    ? '<path d="M0 28L28 0M0 78L78 0M52 100L100 52" stroke="#fff" stroke-opacity=".13" stroke-width="3"/>'
    : data.paper === "gold"
    ? '<g fill="#fff4d2" fill-opacity=".42"><circle cx="18" cy="18" r="3"/><circle cx="68" cy="48" r="3"/><circle cx="38" cy="88" r="3"/></g>'
    : data.paper === "blue"
    ? '<g stroke="#eaf4ff" stroke-opacity=".42" stroke-width="2" fill="none"><path d="M20 12v16m-8-8h16m-14-6l12 12m0-12L14 26"/><path d="M72 62v16m-8-8h16m-14-6l12 12m0-12L66 76"/></g>'
    : '<path d="M0 20L20 0M0 70L70 0M30 100L100 30" stroke="#fff" stroke-opacity=".15" stroke-width="3"/>';
  const art = $("giftArt");
  art.classList.remove("photo-unavailable");
  art.innerHTML = `
    <svg class="gift-illustration" viewBox="0 0 900 900" role="img" aria-label="${meta.title}, wrapped in ${data.paper} paper with a ${data.ribbon} ribbon">
      <defs>
        <radialGradient id="atelierBg" cx="50%" cy="42%" r="70%"><stop offset="0" stop-color="#54776a"/><stop offset=".55" stop-color="#173d35"/><stop offset="1" stop-color="#071e1a"/></radialGradient>
        <linearGradient id="boxFace" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${paper.light}"/><stop offset=".48" stop-color="${paper.base}"/><stop offset="1" stop-color="${paper.dark}"/></linearGradient>
        <linearGradient id="boxSide" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${paper.base}"/><stop offset="1" stop-color="${paper.dark}"/></linearGradient>
        <linearGradient id="ribbon" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${ribbon.dark}"/><stop offset=".35" stop-color="${ribbon.light}"/><stop offset=".58" stop-color="${ribbon.base}"/><stop offset=".82" stop-color="${ribbon.light}"/><stop offset="1" stop-color="${ribbon.dark}"/></linearGradient>
        <pattern id="paperPattern" width="100" height="100" patternUnits="userSpaceOnUse">${pattern}</pattern>
        <filter id="giftShadow" x="-30%" y="-30%" width="160%" height="180%"><feGaussianBlur stdDeviation="24"/></filter>
        <filter id="softGlow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="20"/></filter>
      </defs>
      <rect width="900" height="900" fill="url(#atelierBg)"/>
      <circle cx="450" cy="410" r="285" fill="#e7c77b" opacity=".12" filter="url(#softGlow)"/>
      <g fill="#f2d99b" opacity=".8"><circle cx="130" cy="160" r="3"/><circle cx="760" cy="210" r="4"/><circle cx="190" cy="650" r="3"/><circle cx="720" cy="680" r="3"/><path d="M760 110l8 18 18 8-18 8-8 18-8-18-18-8 18-8z"/></g>
      <path d="M90 790Q450 710 810 790" fill="none" stroke="#d9c18a" stroke-opacity=".18" stroke-width="3"/>
      <ellipse cx="455" cy="704" rx="290" ry="68" fill="#020c0b" opacity=".65" filter="url(#giftShadow)"/>
      <g transform="translate(110 145)">
        <path d="M125 290L530 210L675 280L675 585L270 680L125 605Z" fill="url(#boxSide)" stroke="#f4d99a" stroke-opacity=".25" stroke-width="3"/>
        <path d="M125 290L530 210L530 515L125 605Z" fill="url(#boxFace)"/>
        <path d="M125 290L530 210L675 280L270 365Z" fill="${paper.light}" stroke="#fff" stroke-opacity=".28" stroke-width="3"/>
        <path d="M125 290L530 210L675 280L270 365Z" fill="url(#paperPattern)"/>
        <path d="M125 290L530 210L530 515L125 605Z" fill="url(#paperPattern)" opacity=".9"/>
        <path d="M530 210L675 280L675 585L530 515Z" fill="url(#paperPattern)" opacity=".55"/>
        <path d="M292 257L367 242L367 568L292 584Z" fill="url(#ribbon)"/>
        <path d="M292 257L367 242L512 312L437 329Z" fill="url(#ribbon)"/>
        <path d="M367 242L437 329L437 633L367 568Z" fill="${ribbon.dark}" opacity=".65"/>
        <path d="M292 257L367 242L367 568L292 584Z" fill="url(#ribbon)"/>
        <path d="M90 265L495 185L700 266L294 352Z" fill="url(#boxFace)" stroke="#f7e4b3" stroke-opacity=".55" stroke-width="4"/>
        <path d="M90 265L495 185L700 266L294 352Z" fill="url(#paperPattern)"/>
        <path d="M276 228L353 213L558 294L480 310Z" fill="url(#ribbon)"/>
        <path d="M276 228L353 213L353 248L276 263Z" fill="${ribbon.dark}" opacity=".6"/>
        <path d="M353 213L430 244L430 277L353 248Z" fill="url(#ribbon)"/>
        <path d="M352 219C265 150 210 115 194 174C178 232 279 259 352 245C425 220 474 143 423 123C365 102 342 177 352 219Z" fill="none" stroke="url(#ribbon)" stroke-width="31" stroke-linecap="round"/>
        <path d="M352 219C265 150 210 115 194 174C178 232 279 259 352 245C425 220 474 143 423 123C365 102 342 177 352 219Z" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="5" stroke-linecap="round"/>
        <path d="M350 235C319 302 284 335 263 352M359 237C400 300 430 319 457 337" fill="none" stroke="url(#ribbon)" stroke-width="30" stroke-linecap="round"/>
        <ellipse cx="355" cy="231" rx="27" ry="20" fill="${ribbon.base}" stroke="${ribbon.light}" stroke-width="5"/>
        <circle cx="355" cy="231" r="7" fill="#fff4d4" opacity=".75"/>
        <path d="M150 306L505 235" stroke="#fff" stroke-opacity=".2" stroke-width="3"/>
      </g>
      <g transform="translate(450 760)"><rect x="-155" y="-45" width="310" height="62" rx="14" fill="#09251f" fill-opacity=".9" stroke="#dfc17d"/><text x="0" y="-7" text-anchor="middle" fill="#f5e8c9" font-family="Georgia,serif" font-size="19" font-weight="bold" letter-spacing="2">${meta.title}</text></g>
    </svg>
    <div class="gift-emblem"><span class="gift-emblem-icon">${meta.icon}</span><b>${meta.title}</b></div>`;
  $("gift-finish-title").textContent = meta.title;
  $("gift-finish-copy").textContent = meta.copy;
  $("preview").className = "preview paper-" + data.paper + " ribbon-" + data.ribbon;
  const paperNames = {red:"CRIMSON",green:"FOREST GREEN",gold:"CHAMPAGNE GOLD",blue:"MIDNIGHT BLUE"};
  const ribbonNames = {gold:"GOLD SATIN",snow:"WINTER SILVER",holly:"HOLLY RED"};
  $("preview-caption").textContent = paperNames[data.paper] + " · " + ribbonNames[data.ribbon];
  document.querySelectorAll("#paperChoices [data-paper]").forEach(button => {
    const selected = button.dataset.paper === data.paper;
    button.classList.toggle("sel",selected);
    button.setAttribute("aria-pressed",String(selected));
  });
  document.querySelectorAll("#ribbonChoices [data-ribbon]").forEach(button => {
    const selected = button.dataset.ribbon === data.ribbon;
    button.classList.toggle("sel",selected);
    button.setAttribute("aria-pressed",String(selected));
  });
  $("preview").setAttribute("data-gift", data.gift || "");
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
$('deliver').addEventListener('click', () => {
  if (deliveryComplete) { finish(); return; }
  const button = $('deliver');
  button.disabled = true;
  button.textContent = 'Your gift is on its way...';
  $('sleigh').classList.remove('fly');
  void $('sleigh').offsetWidth;
  $('scene').classList.remove('launch','arrival');
  void $('scene').offsetWidth;
  $('scene').classList.add('launch');
  $('sleigh').classList.add('fly');
  const destination = data.name || friendly[data.recipient] || 'someone special';
  $('sceneCopy').innerHTML = `<small>A VERY SPECIAL DELIVERY</small><h3>Off to ${safeText(destination)}...</h3><p>Your ${safeText(data.gift.toLowerCase())} is travelling with a little love.</p>`;
  deliveryTimer = window.setTimeout(() => {
    deliveryComplete = true;
    $('scene').classList.add('arrival');
    const recipient = data.name || friendly[data.recipient] || 'someone special';
    const arrival = data.name ? `A little magic has reached you, ${safeText(data.name)}.` : `A little magic has reached ${safeText(recipient)}.`;
    $('sceneCopy').innerHTML = `<small>DELIVERY COMPLETE ✦</small><h3>${arrival}</h3><p>And the best part? You made it happen.</p>`;
    button.disabled = false;
    button.textContent = 'See your Christmas card ✦';
  }, 7000);
});

function finish() {
  const to = data.name || friendly[data.recipient] || 'Someone Special';
  $('finaltitle').textContent = data.recipient === 'Myself' ? 'A little magic, just for you.' : 'A little wonder, sent with love.';
  $('finalintro').textContent = data.recipient === 'Myself'
    ? 'A reminder to save a little wonder for yourself, too.'
    : `This little wonder was made especially for ${to}.`;
  $('cardto').textContent = to.toUpperCase();
  $('cardgift').textContent = data.gift;
  $('gifticon').textContent = emoji[data.gift] || '🎁';
  $('cardmessage').textContent = data.message || data.desc || 'Wishing you a Christmas filled with warmth, laughter, and all the little things that make you smile.';
  $('cardrole').textContent = data.role.toUpperCase();
  $('card').className = `card paper-${data.paper} ribbon-${data.ribbon}`;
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
  canvas.width = 1200;
  canvas.height = 1500;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not supported in this browser.');
  const paper = {red:'#9f373b',green:'#28694b',gold:'#b8954f',blue:'#344d79'}[data.paper] || '#9f373b';
  const ribbon = data.ribbon === 'snow' ? '#f4ead1' : data.ribbon === 'holly' ? '#3b754b' : '#e5c477';
  const background = ctx.createLinearGradient(0,0,1200,1500);
  background.addColorStop(0,'#173c34'); background.addColorStop(1,'#091f24');
  ctx.fillStyle = background; ctx.fillRect(0,0,1200,1500);
  ctx.fillStyle = '#f4e9cb'; roundedRect(ctx,75,75,1050,1350,28); ctx.fill();
  ctx.strokeStyle = '#b58b4e'; ctx.lineWidth = 12; ctx.strokeRect(105,105,990,1290);
  ctx.strokeStyle = '#d8c18f'; ctx.lineWidth = 2; ctx.strokeRect(128,128,944,1244);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#98723f'; ctx.font = 'bold 28px Georgia';
  ctx.fillText('✦  A CHRISTMAS GIFT  ✦',600,220);
  ctx.font = '100px Georgia'; ctx.fillText('🎄',600,390);
  ctx.font = 'bold 24px Arial'; ctx.fillStyle = '#927b55'; ctx.fillText('MADE ESPECIALLY FOR',600,485);
  ctx.font = 'bold 48px Georgia'; ctx.fillStyle = '#294b3e';
  const recipient = data.name || friendly[data.recipient] || 'Someone Special';
  ctx.fillText(recipient.slice(0,30),600,555);
  // Draw a gift illustration using canvas shapes so the card does not depend on external assets.
  ctx.save(); ctx.translate(600,745);
  const giftGradient = ctx.createLinearGradient(-145,-90,145,115);
  giftGradient.addColorStop(0,paper); giftGradient.addColorStop(1,'#241f28');
  ctx.fillStyle = giftGradient; ctx.fillRect(-145,-90,290,205);
  ctx.save(); ctx.beginPath(); ctx.rect(-145,-90,290,205); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 3;
  for(let x=-180;x<180;x+=24){ctx.beginPath();ctx.moveTo(x,-100);ctx.lineTo(x+190,130);ctx.stroke();}
  ctx.restore();
  ctx.fillStyle = ribbon; ctx.fillRect(-30,-90,60,205); ctx.fillRect(-165,-105,330,42);
  ctx.strokeStyle = ribbon; ctx.lineWidth = 17; ctx.beginPath(); ctx.ellipse(-45,-122,48,28,-.55,0,Math.PI*2); ctx.ellipse(45,-122,48,28,.55,0,Math.PI*2); ctx.stroke();
  ctx.fillStyle = '#f7e6b8'; ctx.beginPath(); ctx.arc(0,-122,13,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.font = 'bold 16px Arial'; ctx.textAlign='center'; ctx.fillText('✦',0,12);
  ctx.restore();
  ctx.fillStyle = '#98723f'; ctx.font = 'bold 23px Arial'; ctx.fillText('YOUR THOUGHTFUL GIFT',600,910);
  ctx.fillStyle = '#294b3e'; ctx.font = 'bold 52px Georgia'; ctx.fillText(data.gift || 'A Christmas Surprise',600,985);
  const message = data.message || data.desc || 'Wishing you a Christmas filled with warmth, laughter, and little things that make you smile.';
  // Fit the complete message into the reserved card area, including unusually long words.
  const maxWidth = 850, maxHeight = 205;
  let fontSize = 34, lines = [], lineHeight = 0;
  while (fontSize >= 20) {
    ctx.font = `italic ${fontSize}px Georgia`;
    const candidate = [];
    let line = '';
    for (const word of message.split(/\s+/)) {
      const pieces = ctx.measureText(word).width > maxWidth ? [...word] : [word];
      for (const piece of pieces) {
        const test = line ? line + ' ' + piece : piece;
        if (ctx.measureText(test).width > maxWidth && line) { candidate.push(line); line = piece; }
        else line = test;
      }
    }
    if (line) candidate.push(line);
    lineHeight = Math.round(fontSize * 1.35);
    if (candidate.length * lineHeight <= maxHeight) { lines = candidate; break; }
    fontSize -= 2;
  }
  ctx.font = `italic ${fontSize}px Georgia`;
  ctx.fillStyle = '#695b48';
  const firstY = 1080 + Math.max(0, Math.round((maxHeight - lines.length * lineHeight) / 2));
  lines.forEach((line, index) => ctx.fillText(line,600,firstY + index * lineHeight));
  ctx.fillStyle = '#927b55'; ctx.font = 'bold 22px Arial';
  ctx.fillText(`WITH LOVE FROM YOUR ${data.role.toUpperCase()}`,600,1325);
  return new Promise((resolve,reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not create the card image.')),'image/png'));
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
    Object.assign(data,{role:shared.role,recipient:shared.recipient,gift:shared.gift,desc:String(shared.desc||"").slice(0,220),paper:["red","green","gold","blue"].includes(shared.paper)?shared.paper:"red",ribbon:["gold","snow","holly"].includes(shared.ribbon)?shared.ribbon:"gold",message:String(shared.message||"").slice(0,220),name:String(shared.name||"").slice(0,32)});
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
  if (deliveryTimer) window.clearTimeout(deliveryTimer);
  deliveryTimer = null;
  deliveryComplete = false;
  Object.assign(data,{step:0,role:'',recipient:'',gift:'',desc:'',paper:'red',ribbon:'gold',message:'',name:''});
  $('card').className = 'card paper-red ribbon-gold';
  document.querySelectorAll('.choices button').forEach(item => item.classList.remove('selected'));
  document.querySelectorAll('.swatch').forEach((item,i) => item.classList.toggle('sel',i===0));
  document.querySelectorAll('.ribbons button').forEach((item,i) => item.classList.toggle('sel',i===0));
  $('name').value = ''; $('message').value = ''; $('count').textContent = '0';
  $('meaning').textContent = 'Choose a gift to discover the meaning behind it.';
  $('sceneCopy').innerHTML = '<small>A VERY SPECIAL DELIVERY</small><h3>Across the snowy sky...</h3><p>Your gift is on its way.</p>';
  $('sleigh').classList.remove('fly');
  $('scene').classList.remove('launch','arrival');
  $('deliver').textContent = 'Send the gift ✦'; $('deliver').disabled = false;
  $('sharehint').textContent = 'Your card is ready to share with someone special.';
  paint(); go(0);
});
