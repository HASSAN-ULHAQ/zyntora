(function(){
'use strict';
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
document.documentElement.classList.add('js');

/* ---------- preloader ---------- */
var pre=$('#preloader'),preNum=$('#preNum'),preBar=$('#preBar'),t0=null,loadedFired=false;
function fireLoaded(){if(loadedFired)return;loadedFired=true;pre.classList.add('done');window.dispatchEvent(new Event('zy:loaded'));}
function preTick(ts){if(t0===null)t0=ts;var k=Math.min((ts-t0)/1300,1);preNum.textContent=String(Math.round(k*100)).padStart(2,'0');preBar.style.transform='scaleX('+k+')';if(k<1)requestAnimationFrame(preTick);else setTimeout(fireLoaded,250);}
requestAnimationFrame(preTick);
setTimeout(fireLoaded,3000);

/* ---------- nav + progress ---------- */
var nav=$('#nav'),bar=$('#progress'),hero=$('#home');
function onScroll(){
  var y=window.scrollY;nav.classList.toggle('scrolled',y>40);
  var h=document.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+(h>0?y/h:0)+')';
}
addEventListener('scroll',onScroll,{passive:true});onScroll();

var links=$$('.nav-links a');
if('IntersectionObserver' in window){
  var secIO=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(a){a.classList.toggle('active',a.getAttribute('href')==='#'+e.target.id)})}})},{rootMargin:'-45% 0px -50% 0px'});
  ['services','about','work','process','faq','contact'].forEach(function(id){var el=document.getElementById(id);if(el)secIO.observe(el)});
}

/* ---------- mobile menu ---------- */
var burger=$('#burger');
burger.addEventListener('click',function(){var o=document.body.classList.toggle('menu-open');burger.setAttribute('aria-expanded',o)});
$$('#menu a').forEach(function(a){a.addEventListener('click',function(){document.body.classList.remove('menu-open');burger.setAttribute('aria-expanded','false')})});

/* ---------- contact popup ---------- */
var fab=$('#fab'),fabWrap=$('#fabWrap');
fab.addEventListener('click',function(e){e.stopPropagation();var o=document.body.classList.toggle('pop-open');fab.setAttribute('aria-expanded',o)});
document.addEventListener('click',function(e){if(!fabWrap.contains(e.target)){document.body.classList.remove('pop-open');fab.setAttribute('aria-expanded','false')}});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){document.body.classList.remove('pop-open','menu-open')}});

/* ---------- chat button contrast over orange areas ---------- */
var oranges=$$('.cta,.marquee');
function fabContrast(){var r=fab.getBoundingClientRect(),y=r.top+r.height/2,on=false;
  oranges.forEach(function(el){var b=el.getBoundingClientRect();if(y>b.top&&y<b.bottom)on=true});
  fabWrap.classList.toggle('on-orange',on)}
addEventListener('scroll',fabContrast,{passive:true});addEventListener('resize',fabContrast);fabContrast();

/* ---------- reveal ---------- */
var rev=$$('.reveal');
if('IntersectionObserver' in window){
  var rio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var t=e.target;t.classList.add('in');rio.unobserve(t);setTimeout(function(){t.classList.remove('reveal','in','d1','d2','d3')},1400)}})},{threshold:.12,rootMargin:'0px 0px -40px 0px'});
  rev.forEach(function(el){rio.observe(el)});
}else rev.forEach(function(el){el.classList.add('in')});

/* ---------- counters ---------- */
$$('[data-count]').forEach(function(el){
  if(!('IntersectionObserver' in window))return;
  var end=+el.dataset.count;el.textContent='0';
  var io=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;io.disconnect();var s=performance.now();
    (function step(t){var k=Math.min((t-s)/1600,1);el.textContent=Math.round(end*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step)})(s);
  },{threshold:.5});io.observe(el);
});

/* ---------- work filter ---------- */
$$('.filter').forEach(function(b){b.addEventListener('click',function(){
  $$('.filter').forEach(function(x){x.classList.toggle('active',x===b)});
  var f=b.dataset.filter;$$('.work-card').forEach(function(c){c.classList.toggle('hide',!(f==='all'||c.dataset.cat===f))});
})});

/* ---------- service hover preview (only shows images that loaded) ---------- */
var pv=$('#svcPreview');
if(pv&&window.matchMedia('(hover:hover) and (pointer:fine)').matches){
  var pvImg=$('img',pv),pvN=$('.pv-n',pv),pvT=$('.pv-t',pv),ok={},mx=0,my=0,cx=0,cy=0,lastX=0;
  $$('.svc-row').forEach(function(r){var u=r.dataset.img;if(!u)return;var im=new Image();im.onload=function(){ok[u]=true};im.src=u});
  $$('.svc-row').forEach(function(r){
    r.addEventListener('mouseenter',function(){
      var u=r.dataset.img;pvN.textContent=$('.svc-num',r).textContent;pvT.textContent=$('h3',r).textContent;
      if(u&&ok[u]){pvImg.src=u;pv.classList.add('has-img')}else pv.classList.remove('has-img');
      pv.classList.add('show');
    });
    r.addEventListener('mouseleave',function(){pv.classList.remove('show')});
  });
  addEventListener('mousemove',function(e){mx=e.clientX;my=e.clientY},{passive:true});
  (function loop(){var dx=mx-cx;cx+=dx*.14;cy+=(my-cy)*.14;
    var tilt=Math.max(-12,Math.min(12,dx*.08))-3;pv.style.setProperty('--tilt',tilt.toFixed(2)+'deg');
    pv.style.transform='translate('+(cx+30)+'px,'+(cy-110)+'px)';requestAnimationFrame(loop)})();
}
/* ---------- service prefill ---------- */
$$('[data-service]').forEach(function(a){a.addEventListener('click',function(){var s=$('#fService');if(s)s.value=a.dataset.service})});

/* ---------- faq: one open at a time ---------- */
var dets=$$('.faq details'),DUR=400,EASE='cubic-bezier(.4,0,.2,1)';
function animH(d,from,to,done){
  if(d._anim)d._anim.cancel();
  if(!d.animate){done&&done();return}
  d._anim=d.animate({height:[from+'px',to+'px']},{duration:DUR,easing:EASE});
  d._anim.onfinish=function(){d._anim=null;d.style.height='';done&&done()};
  d._anim.oncancel=function(){d._anim=null};
}
function openD(d){var s=d.querySelector('summary').offsetHeight,from=d.offsetHeight;d.open=true;d.classList.remove('closing');animH(d,from,d.scrollHeight)}
function closeD(d){var s=d.querySelector('summary').offsetHeight,from=d.offsetHeight;d.classList.add('closing');animH(d,from,s,function(){d.open=false;d.classList.remove('closing')})}
dets.forEach(function(d){d.querySelector('summary').addEventListener('click',function(e){
  e.preventDefault();
  if(d.open&&!d.classList.contains('closing'))closeD(d);
  else{dets.forEach(function(o){if(o!==d&&o.open&&!o.classList.contains('closing'))closeD(o)});openD(d)}
})});

/* ---------- form ---------- */
var form=$('#contactForm');
var rules={
  name:function(v){return v.trim().length>=2||'Please enter your name.'},
  email:function(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())||'Please enter a valid email.'},
  service:function(v){return !!v||'Please choose a service.'},
  message:function(v){return v.trim().length>=10||'Tell me a bit more (10+ characters).'}
};
function check(n){var el=form.elements[n],r=rules[n](el.value),f=el.closest('.field');f.querySelector('.err').textContent=r===true?'':r;f.classList.toggle('bad',r!==true);return r===true}
Object.keys(rules).forEach(function(n){form.elements[n].addEventListener('input',function(){if(form.elements[n].closest('.field').classList.contains('bad'))check(n)})});
form.addEventListener('submit',function(e){
  e.preventDefault();var ok=true;Object.keys(rules).forEach(function(n){if(!check(n))ok=false});if(!ok)return;
  var E=form.elements,body='Name: '+E['name'].value+'\nEmail: '+E['email'].value+'\nService: '+E['service'].value+'\n\n'+E['message'].value;
  location.href='mailto:hello@zyntora.studio?subject='+encodeURIComponent('New project: '+E['service'].value)+'&body='+encodeURIComponent(body);
  $('#formNote').textContent='Opening your email app…';
});
$('#year').textContent=new Date().getFullYear();

/* ---------- hero scroll progress + steps ---------- */
var steps=$$('.step'),target=0,stepIdx=0;
function heroProgress(){
  var r=hero.getBoundingClientRect(),max=hero.offsetHeight-innerHeight;
  target=max>0?Math.min(Math.max(-r.top/max,0),1):0;
  hero.classList.toggle('moved',target>.03);
}
addEventListener('scroll',heroProgress,{passive:true});addEventListener('resize',heroProgress);heroProgress();
function setStep(i){stepIdx=i;steps.forEach(function(s,k){s.classList.toggle('active',k===i)})}
steps.forEach(function(s,k){s.addEventListener('click',function(){var max=hero.offsetHeight-innerHeight;window.scrollTo({top:hero.offsetTop+max*(k/2)+2,behavior:'smooth'})})});

/* ---------- 3D laptop ---------- */
var SY='Syne, sans-serif',IN='Inter, sans-serif';
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function fr(g,x,y,w,h,r,c){rr(g,x,y,w,h,r);g.fillStyle=c;g.fill()}
function txt(g,s,x,y,font,c){g.font=font;g.fillStyle=c;g.fillText(s,x,y)}

function drawWeb(g,W,H){
  g.textAlign='left';g.textBaseline='middle';
  g.fillStyle='#0d0d0d';g.fillRect(0,0,W,H);
  txt(g,'Zyntora',40,46,'800 28px '+SY,'#fff');txt(g,'.',40+g.measureText('Zyntora').width,46,'800 28px '+SY,'#FF6D00');
  ['Work','Services','About'].forEach(function(s,i){txt(g,s,560+i*100,46,'500 17px '+IN,'#9a9a9a')});
  fr(g,860,26,124,40,20,'#FF6D00');txt(g,'Let\u2019s talk',882,47,'600 16px '+IN,'#fff');
  txt(g,'We build',40,175,'800 76px '+SY,'#fff');txt(g,'websites.',40,257,'800 76px '+SY,'#FF6D00');
  fr(g,40,318,390,12,6,'#333');fr(g,40,344,300,12,6,'#2a2a2a');
  fr(g,40,388,180,52,26,'#FF6D00');txt(g,'Start a project',60,415,'600 18px '+IN,'#fff');
  rr(g,236,388,140,52,26);g.strokeStyle='#555';g.lineWidth=2;g.stroke();txt(g,'Our work',263,415,'600 18px '+IN,'#ddd');
  fr(g,560,108,424,334,24,'#1b1b1b');fr(g,592,140,170,170,85,'#FF6D00');
  fr(g,784,152,168,22,11,'#333');fr(g,784,190,128,22,11,'#2c2c2c');fr(g,784,250,170,60,14,'#2a2a2a');fr(g,592,340,360,70,16,'#262626');
  for(var i=0;i<3;i++){fr(g,40+i*318,478,300,132,18,'#181818');fr(g,64+i*318,504,40,40,10,i===0?'#FF6D00':'#2e2e2e');fr(g,64+i*318,564,200,12,6,'#333');fr(g,64+i*318,586,140,12,6,'#2a2a2a')}
}
function drawStore(g,W,H){
  g.textAlign='left';g.textBaseline='middle';
  g.fillStyle='#fff';g.fillRect(0,0,W,H);
  txt(g,'Shop',40,46,'800 28px '+SY,'#111');txt(g,'.',40+g.measureText('Shop').width,46,'800 28px '+SY,'#FF6D00');
  ['New','Men','Women','Sale'].forEach(function(s,i){txt(g,s,420+i*90,46,'500 17px '+IN,'#666')});
  fr(g,930,24,44,44,22,'#111');fr(g,958,18,24,24,12,'#FF6D00');txt(g,'3',966,31,'700 14px '+IN,'#fff');
  fr(g,40,92,944,150,22,'#FF6D00');txt(g,'New arrivals',72,148,'800 46px '+SY,'#111');txt(g,'Up to 30% off this week',74,200,'500 19px '+IN,'#3a1a00');
  fr(g,800,142,150,50,25,'#111');txt(g,'Shop now',836,168,'600 17px '+IN,'#fff');
  var cols=['#111','#FF6D00','#d9cbb8','#9a9a9a'],names=['Hoodie','Sneakers','Tote bag','Cap'],price=['$59','$89','$29','$19'];
  for(var i=0;i<4;i++){var x=40+i*240;fr(g,x,266,224,250,18,'#f3f3f1');fr(g,x+62,296,100,100,50,cols[i]);
    txt(g,names[i],x+18,444,'600 19px '+IN,'#111');txt(g,price[i],x+18,478,'700 19px '+IN,'#E05F00');
    fr(g,x+160,458,46,40,12,'#111');txt(g,'+',x+176,478,'700 22px '+IN,'#fff')}
  fr(g,40,540,944,70,18,'#111');txt(g,'Free delivery  \u00b7  Secure checkout  \u00b7  Easy returns',72,576,'600 18px '+IN,'#fff');
}
function drawBrand(g,W,H){
  g.textBaseline='middle';
  g.fillStyle='#FF6D00';g.fillRect(0,0,W,H);
  fr(g,60,90,300,300,150,'#111');g.textAlign='center';txt(g,'Z',210,250,'800 190px '+SY,'#FF6D00');g.textAlign='left';
  txt(g,'Brand',420,140,'800 60px '+SY,'#111');txt(g,'identity',420,208,'800 60px '+SY,'#111');
  txt(g,'Logo \u00b7 Colours \u00b7 Type \u00b7 Guidelines',422,268,'500 20px '+IN,'#3a1a00');
  ['#111111','#ffffff','#FF6D00','#f1e6d8'].forEach(function(c,i){fr(g,420+i*110,306,92,92,20,c);if(c==='#FF6D00'){rr(g,420+i*110,306,92,92,20);g.strokeStyle='#111';g.lineWidth=3;g.stroke()}});
  fr(g,60,440,904,160,24,'#111');txt(g,'Aa',100,520,'800 92px '+SY,'#fff');
  txt(g,'Syne \u2014 Headings',300,494,'600 22px '+IN,'#FF6D00');txt(g,'Inter \u2014 Body text',300,544,'600 22px '+IN,'#bbb');
}
function drawDeck(g,W,H){
  g.fillStyle='#232327';g.fillRect(0,0,W,H);
  var kw=(W-120)/14;for(var r=0;r<6;r++)for(var c=0;c<14;c++)fr(g,60+c*kw+4,50+r*52+4,kw-8,44,8,'#141416');
  fr(g,W/2-170,402,340,220,20,'#2d2d32');
}
function drawLogo(g){g.clearRect(0,0,256,256);g.beginPath();g.arc(128,128,118,0,Math.PI*2);g.fillStyle='#FF6D00';g.fill();g.textAlign='center';g.textBaseline='middle';txt(g,'Z',128,136,'800 150px '+SY,'#111')}

function stepFallback(){
  // no 3D: still move the step highlight with scroll
  function u(){setStep(target<.375?0:target<.875?1:2)}
  addEventListener('scroll',u,{passive:true});u();
}

function initScene(){
  var stage=$('#stage'),canvas=$('#scene');
  function noGL(){stage.classList.add('no3d');stepFallback()}
  if(!window.THREE)return noGL();
  var renderer;
  try{renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return noGL()}
  if(!renderer.getContext())return noGL();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.outputEncoding=THREE.sRGBEncoding;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  renderer.physicallyCorrectLights=false;

  var scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(30,1,.1,100);
  scene.add(new THREE.HemisphereLight(0xffffff,0x111111,.55));
  var key=new THREE.DirectionalLight(0xffffff,1.25);key.position.set(3,6,5);scene.add(key);
  var fill=new THREE.DirectionalLight(0xbfcfff,.35);fill.position.set(-5,2,4);scene.add(fill);
  var rim=new THREE.PointLight(0xff6d00,2.2,18);rim.position.set(-4,2.5,-3);scene.add(rim);
  var rim2=new THREE.PointLight(0xff8a2f,1.1,18);rim2.position.set(4,-.5,-2.5);scene.add(rim2);

  function mk(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
  var aniso=renderer.capabilities.getMaxAnisotropy();
  function tex(c){var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=aniso;return t}
  var screens=[drawWeb,drawStore,drawBrand].map(function(fn){var c=mk(1024,640);fn(c.getContext('2d'),1024,640);return {c:c,fn:fn,t:tex(c)}});
  var logoC=mk(256,256);drawLogo(logoC.getContext('2d'));var logoT=tex(logoC);

  // studio reflections: soft boxes painted into an environment map
  var envC=mk(1024,512),eg=envC.getContext('2d');
  var bgG=eg.createLinearGradient(0,0,0,512);bgG.addColorStop(0,'#2a2a2e');bgG.addColorStop(.5,'#121214');bgG.addColorStop(1,'#050505');
  eg.fillStyle=bgG;eg.fillRect(0,0,1024,512);
  function soft(x,y,w,h,c,a){eg.save();eg.globalAlpha=a;eg.filter='blur(14px)';eg.fillStyle=c;eg.fillRect(x,y,w,h);eg.restore()}
  soft(380,40,260,90,'#ffffff',.95);soft(60,150,140,200,'#ffffff',.55);soft(820,170,120,170,'#ff7a1a',.8);soft(0,330,1024,40,'#ff6d00',.25);
  var envT=new THREE.CanvasTexture(envC);envT.mapping=THREE.EquirectangularReflectionMapping;envT.encoding=THREE.sRGBEncoding;
  var pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromEquirectangular(envT).texture;pmrem.dispose();

  // shadow + glow textures
  var shC=mk(256,256),sg=shC.getContext('2d'),sr=sg.createRadialGradient(128,128,10,128,128,128);
  sr.addColorStop(0,'rgba(0,0,0,.85)');sr.addColorStop(.55,'rgba(0,0,0,.45)');sr.addColorStop(1,'rgba(0,0,0,0)');sg.fillStyle=sr;sg.fillRect(0,0,256,256);
  var glC=mk(256,256),gg=glC.getContext('2d'),gr=gg.createRadialGradient(128,128,4,128,128,128);
  gr.addColorStop(0,'rgba(255,109,0,.38)');gr.addColorStop(1,'rgba(255,109,0,0)');gg.fillStyle=gr;gg.fillRect(0,0,256,256);

  function roundedSlab(w,h,depth,r,bevel){
    var s=new THREE.Shape(),x=-w/2,y=-h/2;
    s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
    return new THREE.ExtrudeGeometry(s,{depth:depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:4,curveSegments:10});
  }

  var pivot=new THREE.Group();scene.add(pivot);
  var laptop=new THREE.Group();laptop.position.z=.32;pivot.add(laptop);
  var alu=new THREE.MeshPhysicalMaterial({color:0x4a4b50,metalness:.92,roughness:.3,clearcoat:.35,clearcoatRoughness:.25,envMapIntensity:1.2});
  var W=3.3,D=2.25,T=.1,LH=2.12,LT=.05,BV=.025;

  // base
  var baseG=roundedSlab(W,D,T,.14,BV);baseG.rotateX(-Math.PI/2);
  var base=new THREE.Mesh(baseG,alu);base.position.y=BV;laptop.add(base);
  var topY=T+BV*2;
  // keyboard well + keys
  var well=new THREE.Mesh(new THREE.PlaneGeometry(W-.42,.98),new THREE.MeshStandardMaterial({color:0x101012,roughness:.8,metalness:.2}));
  well.rotation.x=-Math.PI/2;well.position.set(0,topY+.001,-D/2+.25+.49);laptop.add(well);
  var cols=14,rows=6,kw=(W-.5)/cols,kh=.94/rows;
  var keyG=new THREE.BoxGeometry(kw*.84,.022,kh*.8);
  var keyM=new THREE.MeshLambertMaterial({color:0x040405});
  var keys=new THREE.InstancedMesh(keyG,keyM,cols*(rows-1)+9),m4=new THREE.Matrix4(),n=0;
  for(var r=0;r<rows-1;r++)for(var c=0;c<cols;c++){m4.makeTranslation(-W/2+.25+kw*(c+.5),topY+.012,-D/2+.27+kh*(r+.5));keys.setMatrixAt(n++,m4)}
  // bottom row with a wide space bar
  [[0,1],[1,1],[2,1],[3,1],[4,5],[9,1],[10,1],[11,1],[12,2]].forEach(function(k){
    var cx=-W/2+.25+kw*(k[0]+k[1]/2);
    m4.makeTranslation(cx,topY+.012,-D/2+.27+kh*(rows-.5)).multiply(new THREE.Matrix4().makeScale((k[1]*kw-kw*.16)/(kw*.84),1,1));
    keys.setMatrixAt(n++,m4);
  });
  keys.count=n;laptop.add(keys);
  // trackpad
  var pad=new THREE.Mesh(roundedSlab(1.25,.72,.004,.05,.002),new THREE.MeshLambertMaterial({color:0x0b0b0d}));
  pad.geometry.rotateX(-Math.PI/2);pad.position.set(0,topY+.001,D/2-.5);laptop.add(pad);
  // front lip notch
  var lip=new THREE.Mesh(new THREE.BoxGeometry(.5,.012,.02),new THREE.MeshStandardMaterial({color:0x222225,roughness:.6}));
  lip.position.set(0,topY-.01,D/2+BV-.005);laptop.add(lip);
  // hinge
  var hinge=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,W-.7,24),new THREE.MeshStandardMaterial({color:0x1a1a1c,metalness:.8,roughness:.35}));
  hinge.rotation.z=Math.PI/2;hinge.position.set(0,topY+.02,-D/2+.01);laptop.add(hinge);

  // lid
  var lid=new THREE.Group();lid.position.set(0,topY+.02,-D/2+.02);laptop.add(lid);
  var lidG=roundedSlab(W,LH,LT,.14,BV);lidG.translate(0,LH/2,-LT-BV);
  var lidBody=new THREE.Mesh(lidG,alu);lid.add(lidBody);
  var bezel=new THREE.Mesh(roundedSlab(W-.05,LH-.05,.001,.12,0),new THREE.MeshStandardMaterial({color:0x050506,roughness:.15,metalness:.3}));
  bezel.position.set(0,LH/2,BV*0+.001);lid.add(bezel);
  var screenMat=new THREE.MeshBasicMaterial({map:screens[0].t,toneMapped:false});
  var sw=W-.2,sh=sw*.625,screen=new THREE.Mesh(new THREE.PlaneGeometry(sw,sh),screenMat);screen.position.set(0,LH/2+.025,.004);lid.add(screen);
  var glass=new THREE.Mesh(new THREE.PlaneGeometry(W-.06,LH-.06),new THREE.MeshPhysicalMaterial({color:0x000000,metalness:1,roughness:.04,transparent:true,opacity:.22,envMapIntensity:2,depthWrite:false}));
  glass.position.set(0,LH/2,.006);lid.add(glass);
  var cam=new THREE.Mesh(new THREE.CircleGeometry(.018,16),new THREE.MeshBasicMaterial({color:0x1d1d22}));cam.position.set(0,LH-.05,.005);lid.add(cam);
  var logo=new THREE.Mesh(new THREE.PlaneGeometry(.55,.55),new THREE.MeshBasicMaterial({map:logoT,transparent:true}));
  logo.position.set(0,LH/2,-LT-BV*2-.003);logo.rotation.y=Math.PI;lid.add(logo);

  // soft contact shadow + subtle orange glow
  var shadow=new THREE.Mesh(new THREE.PlaneGeometry(4.6,3.4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shC),transparent:true,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;shadow.position.y=-.02;laptop.add(shadow);
  var glow=new THREE.Mesh(new THREE.PlaneGeometry(4.2,3.2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(glC),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
  glow.rotation.x=-Math.PI/2;glow.position.y=-.04;laptop.add(glow);

  // fit camera to a bounding sphere so nothing is ever cut off
  var R=2.12;
  function fit(){
    var w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
    renderer.setSize(w,h,false);camera.aspect=w/h;
    var v=THREE.MathUtils.degToRad(camera.fov),hf=2*Math.atan(Math.tan(v/2)*camera.aspect);
    var d=R/Math.sin(Math.min(v,hf)/2);
    camera.position.set(0,d*.3,d);camera.lookAt(0,.1,0);camera.updateProjectionMatrix();
  }
  if('ResizeObserver' in window)new ResizeObserver(fit).observe(stage);else addEventListener('resize',fit);
  fit();

  var cur=0,mx=0,my=0,cmx=0,cmy=0,lidStart=null,shown=-1,visible=true;
  addEventListener('mousemove',function(e){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1},{passive:true});
  function startLid(){if(lidStart===null)lidStart=performance.now()}
  if(loadedFired)startLid();addEventListener('zy:loaded',startLid);setTimeout(startLid,3200);
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){visible=es[0].isIntersecting}).observe(hero);

  function show(i){if(i===shown)return;shown=i;screenMat.map=screens[i].t;screenMat.needsUpdate=true;setStep(i)}
  show(0);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){
    screens.forEach(function(s){s.fn(s.c.getContext('2d'),1024,640);s.t.needsUpdate=true});
    drawLogo(logoC.getContext('2d'));logoT.needsUpdate=true;
  });

  var ease=function(t){return 1-Math.pow(1-t,3)},TAU=Math.PI*2,clock=new THREE.Clock();
  function frame(now){
    requestAnimationFrame(frame);if(!visible)return;
    var t=clock.getElapsedTime();
    cur+=(target-cur)*.08;cmx+=(mx-cmx)*.05;cmy+=(my-cmy)*.05;
    var lk=lidStart===null?0:Math.min((now-lidStart)/1400,1);
    lid.rotation.x=Math.PI/2+(-.22-Math.PI/2)*ease(lk);
    var spin=-.45+cur*TAU*2;                    // two full turns across the pinned hero
    pivot.rotation.y=spin+cmx*.18;
    pivot.rotation.x=.06+cmy*.05;
    laptop.position.y=-1.05+Math.sin(t*1.2)*.05;
    show(Math.min(Math.max(Math.floor((spin+Math.PI/2)/TAU),0),2)); // swap screen while it faces away
    renderer.render(scene,camera);
  }
  requestAnimationFrame(frame);
  stage.classList.add('ready');
}
initScene();
})();

/* ---------- fit the big background words to their section width ---------- */
(function(){
  var items=[
    {el:document.querySelector('.hero-word'),box:function(){return document.querySelector('.hero-pin')},fill:.94},
    {el:document.querySelector('.cta-word'),box:function(){return document.querySelector('.cta')},fill:.92},
    {el:document.querySelector('.f-word'),box:function(){return document.querySelector('.footer .container')},fill:1}
  ].filter(function(i){return i.el});
  function fit(){
    items.forEach(function(i){
      var box=i.box();if(!box)return;
      i.el.style.transition='none';i.el.style.fontSize='100px';
      var w=i.el.getBoundingClientRect().width;if(!w)return;
      var target=box.clientWidth*i.fill;
      i.el.style.fontSize=Math.floor(100*target/w)+'px';void i.el.offsetWidth;i.el.style.transition='';
    });
  }
  fit();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
  addEventListener('load',fit);
  var t;addEventListener('resize',function(){clearTimeout(t);t=setTimeout(fit,120)});
})();