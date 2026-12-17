const $ = (s) => document.querySelector(s);

const chat = $('#chat');
const repliesEl = $('#replies');
const statusEl = $('#status');
const musicBtn = $('#musicBtn');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- music: plays only the 00:30-01:05 section, looped ---------- */
const audio = new Audio('music.mp3');
audio.preload = 'auto';
audio.addEventListener('timeupdate', () => {
  if (audio.currentTime >= 65) audio.currentTime = 30;
});
audio.addEventListener('ended', () => {
  audio.currentTime = 30;
  audio.play().catch(() => {});
});

async function playMusic() {
  if (audio.currentTime < 30 || audio.currentTime >= 65) audio.currentTime = 30;
  try {
    await audio.play();
    musicBtn.classList.add('on');
    musicBtn.textContent = '♪';
  } catch (_) {
    musicBtn.textContent = '▶';
  }
}
musicBtn.addEventListener('click', () => {
  if (!audio.paused) {
    audio.pause();
    musicBtn.classList.remove('on');
    musicBtn.textContent = '♫';
  } else {
    playMusic();
  }
});

/* ---------- chat helpers ---------- */
function scrollDown() {
  chat.scrollTop = chat.scrollHeight;
}

function addBubble(html, side, extraClass = '') {
  const b = document.createElement('div');
  b.className = `bubble ${side} ${extraClass}`.trim();
  b.innerHTML = html;
  chat.append(b);
  scrollDown();
  return b;
}

let typingEl = null;
function setTyping(on) {
  if (on && !typingEl) {
    typingEl = document.createElement('div');
    typingEl.className = 'bubble them typing-dots';
    typingEl.innerHTML = '<i></i><i></i><i></i>';
    chat.append(typingEl);
    scrollDown();
  } else if (!on && typingEl) {
    typingEl.remove();
    typingEl = null;
  }
}

/* Yogesh "types", then the message arrives */
async function say(text, { delay = 1000, big = false, type = false } = {}) {
  setTyping(true);
  statusEl.textContent = 'typing…';
  await wait(delay);
  setTyping(false);
  statusEl.textContent = 'online';
  if (type) {
    const b = addBubble('', 'them');
    for (let i = 1; i <= text.length; i++) {
      b.textContent = text.slice(0, i);
      scrollDown();
      await wait(28);
    }
    return b;
  }
  return addBubble(text, 'them', big ? 'big' : '');
}

/* Show quick-reply buttons and wait for one to be tapped */
function ask(options) {
  return new Promise((resolve) => {
    repliesEl.innerHTML = '';
    options.forEach((label, i) => {
      const btn = document.createElement('button');
      btn.className = 'reply';
      btn.type = 'button';
      btn.textContent = label;
      btn.addEventListener('click', () => {
        repliesEl.innerHTML = '';
        addBubble(label, 'me');
        resolve(i);
      });
      repliesEl.append(btn);
    });
  });
}

function burst(el) {
  const r = el.getBoundingClientRect();
  const symbols = ['♥', '✦', '✧', '♡'];
  for (let i = 0; i < 10; i++) {
    const h = document.createElement('span');
    h.className = 'pop';
    h.textContent = symbols[i % symbols.length];
    h.style.left = r.left + r.width / 2 + 'px';
    h.style.top = r.top + r.height / 2 + 'px';
    h.style.setProperty('--dx', Math.random() * 160 - 80 + 'px');
    document.body.append(h);
    setTimeout(() => h.remove(), 1200);
  }
}

function confetti(amount) {
  const colors = ['#ff8fb3', '#ffb703', '#ffd1e0', '#c77dff', '#e0457f'];
  for (let i = 0; i < amount; i++) {
    const el = document.createElement('i');
    el.className = 'confetti';
    el.style.left = Math.random() * 100 + 'vw';
    el.style.width = 6 + Math.random() * 6 + 'px';
    el.style.height = 9 + Math.random() * 9 + 'px';
    el.style.background = colors[Math.floor(Math.random() * colors.length)];
    el.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    el.animate(
      [
        { transform: 'translate3d(0,0,0) rotate(0)', opacity: 1 },
        { transform: `translate3d(${Math.random() * 180 - 90}px,110vh,0) rotate(${Math.random() * 720}deg)`, opacity: 0 },
      ],
      { duration: 3000 + Math.random() * 2500, delay: Math.random() * 500, easing: 'cubic-bezier(.2,.7,.4,1)' }
    );
    document.body.append(el);
    setTimeout(() => el.remove(), 6500);
  }
}

/* ---------- the story ---------- */
const GIFT_MSGS = [
  'Pata nahi tumhe iska ehsaas hai ya nahi, par tumhari ek chhoti si smile bhi mera poora din achha bana sakti hai. ♥',
  'Kabhi kabhi tumhari yaad bina kisi wajah ke aa jaati hai. Kuch baatein keh nahi paata, par iska matlab ye nahi ki woh mere liye important nahi hain.',
  'Har din perfect hona zaroori nahi. Kabhi koi din thoda mushkil ho, toh khud par extra pressure mat lena. Bas apna khayal rakhna.',
];

async function story() {
  await say('Hiii Ankuuu 👋', { delay: 700 });
  await say('Aaj ka din sirf tumhare naam... 🎂', { delay: 1100, big: true });
  await say('Duniya mein kuch log aate hain aur ordinary moments ko bhi special bana dete hain. Mere liye tum unhi mein se ek ho.', { delay: 1400 });

  await ask(['Hiii Yogesh 🥹', 'Aww, kya hai? 👀']);
  playMusic(); // started from the tap, so browsers allow it
  await say('Ek chhoti si surprise hai, bas tumhare liye ✨', { delay: 900 });

  /* gift boxes */
  await say('Ek gift chuno 🎁', { delay: 700 });
  const pick = await ask(['🎁 Pehla', '🎀 Doosra', '🎈 Teesra']);
  await say(GIFT_MSGS[pick], { delay: 1500, type: true });

  /* photo */
  await say('Ye photo dekho 📸', { delay: 900 });
  const photo = addBubble(
    '<img src="photos/final.jpg" alt="Yogesh and Ankuuu together" id="photoImg"><span>A moment worth keeping ♥ (tap karo)</span>',
    'them',
    'photo-bubble'
  );
  $('#photoImg').addEventListener('click', () => burst($('#photoImg')));
  await say('Har photo ke peeche ek kahani hoti hai. Is photo ko dekhkar bas itna lagta hai ki kuch moments ko words ki zaroorat nahi hoti.', { delay: 1600 });

  /* wishes */
  await say('Ab meri kuch dil ki baatein suno, Ankuuu 🌸', { delay: 900 });
  await say('Meri sabse badi wish yahi hai ki tum hamesha itni hi khush raho jitni tum mere saath muskurati ho. Tumhari ek hansi meri poori duniya ko roshan kar deti hai. ♥', { delay: 1900 });
  await say('Har subah jab meri aankh khulti hai, sabse pehle tumhara khayal aata hai. Chahe duniya kitni bhi shor kare, tumhara naam meri sabse pyaari dhadkan hai. Tum mere liye sirf ek khayal nahi, meri zindagi ka sukoon ho. 🌹', { delay: 2000 });
  await say('Meri ek hi dua hai: tumhare sapne poore hon, tumhe woh pyaar mile jo tum deserve karti ho, aur tum kabhi khud ko kam mat samajhna. Main hamesha tumhare saath hoon, is janam mein aur jo bhi janam aaye. 💗', { delay: 2000 });

  /* cake */
  await say('Ab ek wish maango, birthday girl 🎂 Aankhein band karo...', { delay: 1200 });
  await ask(['Wish made ✨']);
  const cake = addBubble('🎂', 'them', 'cake-bubble');
  cake.classList.add('blow');
  confetti(90);
  await say('Happy Birthday, Ankuuu! Tumhari har wish poori ho ✨', { delay: 1000, big: true });

  /* finale */
  await say('Bas itna yaad rakhna, Ankuuu... 💗', { delay: 1100 });
  await say('Koi hai jo tumhari ek muskurahat ko bhi bahut special maanta hai. Jo chahta hai ki tum hamesha khush raho, tumhare sapne poore hon, aur tum kabhi apni worth par doubt na karo.', { delay: 1600 });
  await say('Pata nahi, tum mujhe apni zindagi mein kya jagah deti ho… shayad kabhi jaan bhi na paaun. Par ek baat sach hai: mere liye tum sirf ek insaan nahi, meri poori duniya ho. 🌎', { delay: 1200, type: true });
  await say('Happy Birthday, Ankuuu. With love, Yogesh ♥', { delay: 1000, big: true });

  await ask(['One last surprise ✧']);
  await say('Aur ye tumhare liye... 💐 1000 phool, ek ek phool mere pyaar ka ek hissa', { delay: 900, big: true });
  await bouquet(1000);
  confetti(150);
  await say('HAPPY BIRTHDAY, ANKUUU ♥', { delay: 1800, big: true });
  await showBouquets();
  await say('May your smile always find its way back. 🌷', { delay: 900 });
  repliesEl.innerHTML = '';
}

/* ---------- three bouquet pictures, one after another, in one bubble ---------- */
async function showBouquets() {
  const bubble = addBubble('', 'them', 'bouquet-bubble');
  for (const name of ['bouquet1', 'bouquet2', 'bouquet3']) {
    const img = document.createElement('img');
    img.src = `bouquets/${name}.png`;
    img.alt = 'Flower bouquet for Ankuuu';
    img.className = 'bq';
    bubble.append(img);
    scrollDown();
    await wait(700);
  }
}

/* ---------- 1000 flowers: rise from the bottom and settle into a bouquet ---------- */
function bouquet(count = 1000) {
  return new Promise((resolve) => {
  const garden = $('#garden');
  const canvas = $('#flowers');
  const closeBtn = $('#gardenClose');
  garden.hidden = false;
  closeBtn.hidden = true;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const W = window.innerWidth;
  const H = window.innerHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width = W + 'px';
  canvas.style.height = H + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const emojis = ['🌸', '🌹', '🌷', '💮', '🌺', '💐', '🌼', '🏵️'];
  const cx = W / 2;
  const baseY = H * 0.9;          // where the stems meet
  const spread = Math.min(W * 0.42, H * 0.5);

  const flowers = Array.from({ length: count }, (_, i) => {
    // target: a fan-shaped bouquet above the base point
    const angle = ((Math.random() * 110) - 55) * Math.PI / 180;
    const r = Math.sqrt(Math.random()) * spread;
    return {
      x0: Math.random() * W,
      y0: H + 40 + Math.random() * 120,
      tx: cx + Math.sin(angle) * r,
      ty: baseY - Math.cos(angle) * r * 0.95,
      emoji: emojis[i % emojis.length],
      size: 14 + Math.random() * 14,
      delay: Math.random() * 1500,
      spin: (Math.random() - 0.5) * 2 * Math.PI,
    };
  });

  const DURATION = 1800;
  const total = Math.max(...flowers.map((f) => f.delay)) + DURATION;
  const easeOut = (p) => 1 - Math.pow(1 - p, 3);
  const start = performance.now();

  function frame(now) {
    const elapsed = now - start;
    ctx.clearRect(0, 0, W, H);
    for (const f of flowers) {
      const p = Math.min(Math.max((elapsed - f.delay) / DURATION, 0), 1);
      if (p <= 0) continue;
      const e = easeOut(p);
      const x = f.x0 + (f.tx - f.x0) * e;
      const y = f.y0 + (f.ty - f.y0) * e;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(f.spin * (1 - e));
      ctx.font = `${f.size}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(f.emoji, 0, 0);
      ctx.restore();
    }
    // keep animating until everything has settled, then stop (last frame stays on canvas)
    if (elapsed < total) requestAnimationFrame(frame);
    else closeBtn.hidden = false;
  }
  requestAnimationFrame(frame);
  closeBtn.onclick = () => {
    garden.hidden = true;
    resolve();
  };
  });
}

/* ---------- secret code ---------- */
$('#gateForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if ($('#code').value.trim() === '0718') {
    $('#err').textContent = '';
    $('#lock').classList.add('gone');
    $('#phone').hidden = false;
    setTimeout(() => {
      $('#lock').style.display = 'none';
      story();
    }, 500);
  } else {
    $('#err').textContent = 'Hint yaad karo: Our Birthday ♥';
    $('#code').value = '';
    $('#code').focus();
  }
});
