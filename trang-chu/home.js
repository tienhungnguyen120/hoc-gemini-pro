const lessons = [...document.querySelectorAll('a[data-lesson]')];
const start = document.querySelector('.start');
const views = document.querySelectorAll('[data-view]');
const design = document.documentElement.dataset.theme;
const viewKey = 'notebook-view';

function remember(key, value) {
  try { localStorage.setItem('gemini-course-' + key, value); } catch {}
}

function recall(key) {
  try { return localStorage.getItem('gemini-course-' + key); } catch { return null; }
}

function setView(view) {
  document.querySelector('.lessons').classList.toggle('list', view === 'list');
  for (const button of views) button.setAttribute('aria-pressed', String(button.dataset.view === view));
}

for (const button of views) {
  button.addEventListener('click', () => {
    remember(viewKey, button.dataset.view);
    setView(button.dataset.view);
  });
}

for (const link of [...lessons, start]) {
  link.addEventListener('click', () => {
    const lesson = lessons.find(item => item.href === link.href);
    if (lesson) remember('recent', lesson.dataset.lesson);
  });
}

function refresh() {
  setView((recall(viewKey)) || (design === '5' ? 'list' : 'grid'));
  const recent = recall('recent');
  const lesson = lessons.find(item => item.dataset.lesson === recent);
  start.href = (lesson || lessons[0]).href;
  start.querySelector('span').textContent = lesson ? 'Mở lại Bài ' + recent : 'Bắt đầu học';
}
refresh();
window.addEventListener('pageshow', refresh);

for (const button of document.querySelectorAll('[data-open]')) {
  const dialog = document.getElementById(button.dataset.open);
  button.addEventListener('click', () => dialog.showModal());
}
for (const dialog of document.querySelectorAll('dialog:not(.splash)')) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
}

// Mỗi cảnh dùng cùng một hộp thoại. Đóng hộp thoại sẽ dừng cả hạt và chuyển cảnh.
const splash = document.querySelector('.splash');
const scene = splash.querySelector('.scene');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let finishTimer, frameId;
const ease = 'cubic-bezier(.22,.68,.18,1)';

function animate(el, frames, duration, delay = 0, easing = ease) {
  return el.animate(frames, { duration, delay, easing, fill: 'both' });
}
function element(cls, tag = 'div', parent = scene) {
  const node = document.createElement(tag);
  node.className = cls;
  parent.append(node);
  return node;
}
function imageAsset(src, cls, parent) {
  const img = element(cls, 'img', parent);
  img.src = 'trang-chu/' + src;
  return img;
}
function wordmark() {
  const mark = element('mark');
  imageAsset('sao.svg','spark',mark);
  mark.append('Học AI');
  return mark;
}

function lightShow() {
  const mark = wordmark();
  animate(mark,[{transform:'scale(.38)',opacity:0,filter:'blur(12px)'},{transform:'scale(1)',opacity:1,filter:'blur(0px)'}],560);
  animate(mark,[{transform:'scale(1)',opacity:1},{transform:'scale(1.15)',opacity:1,offset:.35},{transform:'scale(6)',opacity:0}],640,840,'ease-in');
  animate(element('flare'),[{transform:'scaleX(0)',opacity:0},{transform:'scaleX(.7)',opacity:.85},{transform:'scaleX(1.3)',opacity:0}],850,350);
  for (let i=-28;i<=28;i++) {
    const beam=element('beam');
    beam.style.left=(49.4+i*1.82)+'%';
    beam.style.color='hsl('+(239+i*3+Math.cos(i*17)*24)+' 98% 64%)';
    animate(beam,[
      {transform:'translateX('+(-i*1.78)+'vw) scaleY(.01)',opacity:0},
      {transform:'translateX('+(-i*.65)+'vw) scaleY(1.3)',opacity:.9,offset:.58},
      {transform:'translateX('+(i*1.3)+'vw) scaleY(2.8)',opacity:0}
    ],780,810+Math.abs(i)*5+Math.sin(i*12)*40,'cubic-bezier(.45,.04,.75,.5)');
  }
}
function notebook() {
  const book = element('frame');
  for(let index=0;index<5;index++) {
    const page=element(index===4?'sheet cover':'sheet','div',book);
    if(index===4) {
      imageAsset('sach.svg','',page);
      page.append('Học AI');
    }
    animate(page,[{transform:'rotateY(0deg)'},{transform:'rotateY(-175deg)'}],730,620+(4-index)*100,'ease-in-out');
  }
  animate(book,[{transform:'translateY(65%) rotate(14deg) scale(.5)',opacity:0},{transform:'none',opacity:1}],480);
  animate(book,[{transform:'scale(1)'},{transform:'translateX(18vmin) scale(1.2)',offset:.45},{transform:'translateX(24vmin) scale(3.8)',opacity:0}],1000,660,'ease-in');
}
function constellation() {
  const canvas=element('stars','canvas');
  const ctx=canvas.getContext('2d');
  const w=canvas.width=innerWidth, h=canvas.height=innerHeight;
  const radius=Math.hypot(w,h)/2;
  const dust=Array.from({length:240},(_,i)=>[Math.random()*6.28,.13+Math.random(),1+i%3]);
  const started=performance.now();
  function draw(now) {
    const t=Math.min(1,(now-started)/1660);
    const burst=Math.max(0,(t-.62)/.38);
    ctx.clearRect(0,0,w,h);
    for(const [a,r,s] of dust) {
      const angle=a+Math.min(t,.62)*2.6*r;
      const dist=radius*r*(Math.max(0,1-t/.62)**1.6+burst**2*2);
      ctx.fillStyle=['','#b2ebff','#b690ff','#fff'][s];
      ctx.beginPath();
      ctx.arc(w/2+Math.cos(angle)*dist,h/2+Math.sin(angle)*dist,s*(1+burst),0,Math.PI*2);
      ctx.fill();
    }
    if(t<1)frameId=requestAnimationFrame(draw);
  }
  frameId=requestAnimationFrame(draw);
  const star=imageAsset('sao.svg','spark');
  animate(star,[{transform:'scale(0) rotate(-100deg)'},{transform:'scale(1.55)',offset:.63},{transform:'scale(.98)',offset:.76},{transform:'scale(1.3)'}],1330,250,'ease-in-out');
}
function comic() {
  const rays=element('rays');
  animate(rays,[{transform:'scale(1.6) rotate(-20deg)'},{transform:'scale(1.6) rotate(10deg)'}],1550,0,'linear');
  const flyer=imageAsset('bay.webp','fly');
  animate(flyer,[{transform:'translate(60vw,45vh) scale(.1)'},{transform:'translate(0,0) scale(1.1)',offset:.52},{transform:'scale(1)',offset:.77},{transform:'translate(-85vw,-50vh) scale(2.2)'}],1540,0,'ease-in-out');
}
function iris() {
  const ripple = element('frame');
  animate(ripple,[{transform:'scale(.03)',opacity:1},{transform:'scale(.6)',opacity:.55},{transform:'scale(4.5)',opacity:0}],1180);
  const star=imageAsset('sao.svg','spark');
  animate(star,[{transform:'scale(.01) rotate(-90deg)'},{transform:'scale(1.2)'},{transform:'scale(.95)'}],770);
  // Mở khoảng trống hình sao từ tâm bằng đường bao chẵn-lẻ.
  const mask = size => {
    const outer='0 0,100% 0,100% 100%,0 100%,0 0';
    const hole=Array.from({length:65},(_,i)=>{
      const a=i*Math.PI/32;
      const coord=n=>'calc(50% + '+(size*n**3).toFixed(3)+'vmax)';
      return coord(Math.cos(a))+' '+coord(Math.sin(a));
    });
    return 'polygon(evenodd,'+outer+','+hole.join(',')+',0 0)';
  };
  animate(star,[{opacity:1},{opacity:0}],220,780);
  animate(scene,[{clipPath:mask(0)},{clipPath:mask(160)}],850,820,'cubic-bezier(.7,0,.2,1)');
}

function stopIntro() {
  clearTimeout(finishTimer);
  cancelAnimationFrame(frameId);
  scene.getAnimations({subtree:true}).forEach(animation=>animation.cancel());
  scene.replaceChildren();
  if (splash.open) splash.close();
}

function showIntro() {
  if(splash.open || !scene.animate) return;
  window.scrollTo(0,0);
  splash.showModal();
  // Luôn có giới hạn thời gian, kể cả khi trình duyệt thiếu một hiệu ứng.
  const duration = [0,1850,1680,1760,1570,1700][design];
  finishTimer=setTimeout(stopIntro,duration);
  [null,lightShow,notebook,constellation,comic,iris][design]();
  if(design !== '5') animate(scene,[{opacity:1},{opacity:0}],320,duration-320,'ease-out');
}

splash.querySelector('.skip').addEventListener('click',stopIntro);
splash.addEventListener('cancel',stopIntro);
document.querySelector('#replay').addEventListener('click',showIntro);
window.addEventListener('pagehide',stopIntro);
if (!reduced.matches && !location.hash &&
    performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') showIntro();
