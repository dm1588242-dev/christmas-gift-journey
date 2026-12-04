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
  }
  if (group.dataset.key === 'recipient') data.name = $('name').value.trim();
  $('next').disabled = false;
}));
$('name').addEventListener('input', event => { data.name = event.target.value.trim(); });
$('message').addEventListener('input', event => {
  data.message = event.target.value;
  $('count').textContent = event.target.value.length;
});
function paint() {
  const paper = {
    red:{name:"CRIMSON VELVET · A CLASSIC CHRISTMAS",base:"#8f1f2c",light:"#c8494d",dark:"#42111d",pattern:"snow"},
    green:{name:"FOREST GREEN · EVERGREEN WONDER",base:"#174d39",light:"#3b8a60",dark:"#092c25",pattern:"pine"},
    gold:{name:"CHAMPAGNE GOLD · A GOLDEN WISH",base:"#ad8541",light:"#e0bd72",dark:"#60421e",pattern:"stars"},
    blue:{name:"MIDNIGHT SKY · WRAPPED IN WONDER",base:"#1b3157",light:"#486b9a",dark:"#0a172f",pattern:"snow"}
  }[data.paper] || {name:"CRIMSON VELVET · A CLASSIC CHRISTMAS",base:"#8f1f2c",light:"#c8494d",dark:"#42111d",pattern:"snow"};
  const ribbon = {
    gold:{main:"#e8c477",light:"#fff0b9",dark:"#9a6b2c"},
    snow:{main:"#dce8e8",light:"#ffffff",dark:"#829ca5"},
    holly:{main:"#a83242",light:"#e36b68",dark:"#5e1b2b"}
  }[data.ribbon] || {main:"#e8c477",light:"#fff0b9",dark:"#9a6b2c"};
  const pattern = paper.pattern === "pine"
    ? '<path d="M0 32 L16 4 L32 32 L24 27 L32 43 L0 43 L8 27Z" fill="#d8c28a" opacity=".62"/>'
    : paper.pattern === "stars"
    ? '<path d="M16 2 L20 12 L31 16 L20 20 L16 31 L12 20 L1 16 L12 12Z" fill="#fff0bd" opacity=".72"/>'
    : '<path d="M16 2 L19 12 L30 16 L19 20 L16 30 L13 20 L2 16 L13 12Z M16 8 V24 M8 16 H24" stroke="#fff0cf" stroke-width="1.8" fill="none" opacity=".78"/>';
  const bow = `<path d="M180 87 C125 15 72 30 104 75 C120 98 153 98 180 87 C207 98 240 98 256 75 C288 30 235 15 180 87Z" fill="none" stroke="${ribbon.main}" stroke-width="17" stroke-linecap="round"/><path d="M180 87 C147 111 142 147 154 157 L180 131 L206 157 C218 147 213 111 180 87Z" fill="${ribbon.dark}" stroke="${ribbon.light}" stroke-width="4"/><circle cx="180" cy="87" r="13" fill="${ribbon.light}" stroke="${ribbon.dark}" stroke-width="4"/>`;
  $("giftArt").innerHTML = `<svg class="gift-svg" viewBox="0 0 360 390" role="img" aria-label="${paper.name} gift with ${data.ribbon} ribbon"><defs><linearGradient id="boxTone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${paper.light}"/><stop offset=".48" stop-color="${paper.base}"/><stop offset="1" stop-color="${paper.dark}"/></linearGradient><linearGradient id="ribbonTone"><stop stop-color="${ribbon.dark}"/><stop offset=".32" stop-color="${ribbon.light}"/><stop offset=".58" stop-color="${ribbon.main}"/><stop offset="1" stop-color="${ribbon.dark}"/></linearGradient><pattern id="giftPattern" width="64" height="64" patternUnits="userSpaceOnUse">${pattern}</pattern><filter id="giftShadow" x="-30%" y="-30%" width="160%" height="180%"><feGaussianBlur stdDeviation="13"/></filter></defs><ellipse cx="180" cy="342" rx="140" ry="23" fill="#000" opacity=".38" filter="url(#giftShadow)"/><path d="M47 143 L314 143 L300 322 Q180 344 60 322Z" fill="url(#boxTone)" stroke="#f4d99c" stroke-opacity=".6" stroke-width="2"/><path d="M47 143 L314 143 L300 322 Q180 344 60 322Z" fill="url(#giftPattern)" opacity=".9"/><path d="M47 143 L314 143 L314 185 L47 185Z" fill="${paper.light}" stroke="#f6dca4" stroke-width="2"/><path d="M163 143 H208 V331 H163Z" fill="url(#ribbonTone)"/><path d="M39 132 Q180 116 322 132 L314 177 Q180 164 47 177Z" fill="url(#boxTone)" stroke="#f5dca6" stroke-width="2"/><path d="M163 132 H208 V178 H163Z" fill="url(#ribbonTone)"/><path d="M180 133 L180 331" stroke="${ribbon.light}" stroke-opacity=".65" stroke-width="2"/><g transform="translate(0,-2)">${bow}</g><path d="M258 200 Q285 220 287 244" stroke="#d6b779" stroke-width="2" fill="none"/><g transform="rotate(8 278 264)"><rect x="245" y="236" width="91" height="51" rx="4" fill="#f2e5c5" stroke="#b68c50" stroke-width="2"/><text x="290" y="266" text-anchor="middle" font-family="Georgia" font-size="13" font-weight="bold" fill="#60452c">FOR YOU ♥</text></g><path d="M93 130 Q68 93 47 107 M267 130 Q290 91 313 107" stroke="#e7d39c" stroke-width="3" fill="none" opacity=".8"/><g fill="#a52b39"><circle cx="145" cy="111" r="10"/><circle cx="161" cy="103" r="9"/><circle cx="176" cy="111" r="10"/></g><g stroke="#456a48" stroke-width="5" fill="none"><path d="M137 111 L112 91 M166 104 L185 82 M178 111 L207 96"/></g></svg>`;
  $("preview-caption").textContent = paper.name;
  $("preview").className = `preview paper-${data.paper} ribbon-${data.ribbon}`;
  document.querySelectorAll(".paper-choice").forEach(button => {
    const selected = button.dataset.paper === data.paper;
    button.classList.toggle("sel", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  document.querySelectorAll(".ribbons button").forEach(button => {
    const selected = button.dataset.ribbon === data.ribbon;
    button.classList.toggle("sel", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}
document.querySelectorAll(".paper-choice").forEach(button => button.addEventListener("click", () => {
  data.paper = button.dataset.paper;
  paint();
}));
document.querySelectorAll(".ribbons button").forEach(button => button.addEventListener("click", () => {
  data.ribbon = button.dataset.ribbon;
  paint();
}));
paint();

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
    $('sceneCopy').innerHTML = `<small>DELIVERY COMPLETE ✦</small><h3>A little magic reached ${safeText(destination)}.</h3><p>And the best part? You made it happen.</p>`;
    button.disabled = false;
    button.textContent = 'See your Christmas card ✦';
  }, 7000);
});

function finish() {
  const to = data.name || friendly[data.recipient] || 'Someone Special';
  $('finaltitle').textContent = data.recipient === 'Myself' ? 'A little magic, just for you.' : 'A little wonder, sent with love.';
  $('finalintro').textContent = data.recipient === 'Myself'
    ? 'A reminder to save a little wonder for yourself, too.'
    : `A small gesture can become someone's favourite Christmas memory. This one is for ${to}.`;
  $('cardto').textContent = to.toUpperCase();
  $('cardgift').textContent = data.gift;
  $('gifticon').textContent = emoji[data.gift] || '🎁';
  $('cardmessage').textContent = data.message || data.desc || 'Wishing you a Christmas filled with warmth, laughter, and all the little things that make you smile.';
  $('cardrole').textContent = data.role.toUpperCase();
  $('card').className = `card paper-${data.paper} ribbon-${data.ribbon}`;
  go(6);
}

function cardText() {
  const to = data.name || friendly[data.recipient] || 'Someone Special';
  return `✨ A little Christmas magic for ${to}! I became ${data.role}, chose “${data.gift}”, and wrapped it with a message from the heart: “${data.message || data.desc}” Create your own Christmas Gift Journey: ${location.href}`;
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
$('share').addEventListener('click', async () => {
  const text = cardText();
  try {
    const blob = await createCardBlob();
    const file = new File([blob], 'christmas-gift-card.png', {type:'image/png'});
    if (navigator.canShare && navigator.canShare({files:[file]}) && navigator.share) {
      await navigator.share({title:'My Christmas Gift', text, files:[file]});
      $('sharehint').textContent = 'Your Christmas card is ready to share.';
    } else if (navigator.share) {
      await navigator.share({title:'The Christmas Gift Journey', text, url:location.href});
      $('sharehint').textContent = 'Thanks for sharing a little Christmas magic.';
    } else {
      await downloadCard();
      try { await navigator.clipboard.writeText(text + ' ' + location.href); } catch (_) {}
      $('sharehint').textContent = 'Your card image was downloaded. You can attach it to a post or message.';
    }
  } catch (error) {
    if (error.name !== 'AbortError') $('sharehint').textContent = 'Sharing is not available here. Use Download card image instead.';
  }
});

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
