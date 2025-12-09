/* ===== Asset list (matches screenshot: images in assets/images/ and song in assets/song/) ===== */
const ASSETS = {
  audio: 'assets/song/song.mp3',
  images: [
    'assets/images/pic1.jpg',
    'assets/images/pic2.jpg',
    'assets/images/pic3.jpg',
    'assets/images/pic4.jpg',
    'assets/images/pic5.jpg'
  ]
};

/* ===== Audio: try autoplay + mute button ===== */
const bgAudio = document.querySelector('audio#bgAudio');
const muteBtn = document.getElementById('muteBtn');

if (bgAudio) {
  // ensure src matches ASSETS (in case HTML had placeholder)
  const srcEl = bgAudio.querySelector('source');
  if (srcEl && (!srcEl.getAttribute('src') || srcEl.getAttribute('src').includes('your-audio'))) {
    srcEl.src = ASSETS.audio;
    bgAudio.load();
  }
  bgAudio.play().catch(()=>{ /* autoplay blocked until user interacts */ });
}

if (muteBtn && bgAudio) {
  muteBtn.addEventListener('click', () => {
    bgAudio.muted = !bgAudio.muted;
    muteBtn.textContent = bgAudio.muted ? 'Unmute' : 'Mute';
    muteBtn.setAttribute('aria-pressed', String(bgAudio.muted));
  });
  document.querySelector('header')?.addEventListener('click', ()=> bgAudio.play().catch(()=>{}));
}

/* ===== Rainbow letters with confetti on click ===== */
(function initRainbow(){
  const el = document.getElementById('rainText');
  if (!el) return;
  const text = el.textContent || '';
  el.innerHTML = '';
  [...text].forEach((ch,i)=>{
    const s=document.createElement('span');
    s.textContent = ch === ' ' ? '\u00A0' : ch;
    s.style.animationDelay = `${i*60}ms`;
    s.addEventListener('click', (ev)=>{
      for (let k=0;k<12;k++){
        const p=document.createElement('div');
        p.textContent = ['🎉','✨','💫','🌟'][Math.floor(Math.random()*4)];
        p.style.position='fixed';
        p.style.left=(ev.clientX + (Math.random()*80-40))+'px';
        p.style.top=(ev.clientY + (Math.random()*80-40))+'px';
        p.style.fontSize=(8 + Math.random()*24)+'px';
        p.style.pointerEvents='none';
        document.body.appendChild(p);
        setTimeout(()=>{ p.style.transition='all 700ms ease'; p.style.transform='translateY(-60px) rotate('+(Math.random()*360)+'deg)'; p.style.opacity=0 }, 20);
        setTimeout(()=>p.remove(),820);
      }
    });
    el.appendChild(s);
  });
})();

/* ===== Slideshow: preload images, inject <img> with object-fit:contain ===== */
(function initSlideshow(){
  const slideEl = document.getElementById('slideShow');
  if (!slideEl) return;

  const candidates = Array.isArray(ASSETS.images) ? ASSETS.images.slice() : [];
  if (candidates.length === 0) {
    slideEl.textContent = 'No images configured in ASSETS.images';
    return;
  }

  const loaded = [];
  let remaining = candidates.length;

  candidates.forEach(src => {
    const img = new Image();
    img.onload = () => { loaded.push(src); remaining--; if (remaining<=0) startIfReady(); };
    img.onerror = () => { console.warn('Failed to load', src); remaining--; if (remaining<=0) startIfReady(); };
    img.src = src;
  });

  function startIfReady(){
    if (loaded.length === 0) {
      slideEl.textContent = 'Could not load any slide images. Check filenames in script.js';
    } else {
      runSlideshow(loaded);
    }
  }

  function runSlideshow(images){
    const prev = document.getElementById('prev');
    const next = document.getElementById('next');
    const pause = document.getElementById('pause');
    const speed = document.getElementById('speed');

    slideEl.innerHTML = '';
    const imgEl = document.createElement('img');
    imgEl.className = 'slide-img';
    slideEl.appendChild(imgEl);

    // warm cache
    images.forEach(s => { const i=new Image(); i.src = s; });

    let idx = 0;
    let interval = Number(speed?.value || 3500);
    let playing = true;
    let timer = null;

    function show(i){
      idx = (i + images.length) % images.length;
      imgEl.style.opacity = 0;
      setTimeout(() => {
        imgEl.src = images[idx];
        imgEl.onload = () => { imgEl.style.opacity = 1; };
      }, 120);
    }

    function startTimer(){ stopTimer(); timer = setInterval(()=> show(idx+1), interval); }
    function stopTimer(){ if (timer){ clearInterval(timer); timer = null; } }

    prev?.addEventListener('click', ()=> { show(idx-1); if (playing) startTimer(); });
    next?.addEventListener('click', ()=> { show(idx+1); if (playing) startTimer(); });
    pause?.addEventListener('click', ()=> {
      playing = !playing;
      pause.textContent = playing ? '⏸' : '▶';
      if (playing) startTimer(); else stopTimer();
    });

    speed?.addEventListener('input', (e)=> { interval = Number(e.target.value); if (playing) startTimer(); });

    show(0);
    startTimer();
  }
})();

/* ===== Home popups ===== */
(function initPopups(){
  const wrap = document.getElementById('popupWrap');
  if (!wrap) return;
  const colors = [
    'linear-gradient(90deg,#ff6b6b,#ffd93d)',
    'linear-gradient(90deg,#6bd3ff,#6bffb3)',
    'linear-gradient(90deg,#c96bff,#ff6bae)',
    'linear-gradient(90deg,#ffd93d,#ff6b6b)'
  ];

  function spawn(){
    const p = document.createElement('div');
    p.className = 'popup';
    p.textContent = 'Happy Birthday!';
    const left = Math.random() * (window.innerWidth * 0.9);
    p.style.left = `${left}px`;
    p.style.top = `${window.innerHeight * 0.85}px`;
    p.style.background = colors[Math.floor(Math.random()*colors.length)];
    p.style.color = '#071018';
    p.style.fontSize = `${12 + Math.random()*8}px`;
    wrap.appendChild(p);
    setTimeout(()=> p.remove(), 3200 + Math.random()*800);
  }

  function loop(){ spawn(); setTimeout(loop, 900 + Math.random()*2600); }

  if (document.querySelector('.home-cards')) loop();

  document.addEventListener('click', ()=> {
    if (!document.querySelector('.home-cards')) return;
    for (let i=0;i<6;i++) setTimeout(spawn, i*80 + Math.random()*200);
  });
})();
