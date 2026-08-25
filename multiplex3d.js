(() => {
"use strict";
const canvas=document.getElementById("gl"),gl=canvas.getContext("webgl",{antialias:true});
if(!gl){alert("This browser does not support WebGL.");return}
function resize(){const d=Math.min(devicePixelRatio||1,1.35);canvas.width=innerWidth*d;canvas.height=innerHeight*d;gl.viewport(0,0,canvas.width,canvas.height)}addEventListener("resize",resize);resize();
const VS=`attribute vec3 aPos;attribute vec3 aColor;uniform mat4 uMVP;varying vec3 vColor;void main(){gl_Position=uMVP*vec4(aPos,1.);vColor=aColor;}`;
const FS=`precision mediump float;varying vec3 vColor;void main(){gl_FragColor=vec4(vColor,1.);}`;
function sh(t,s){const q=gl.createShader(t);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(q));return q}
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
const ap=gl.getAttribLocation(pr,"aPos"),ac=gl.getAttribLocation(pr,"aColor"),um=gl.getUniformLocation(pr,"uMVP");
const v=[];
function tri(a,b,c,k){for(const p of[a,b,c])v.push(...p,...k)}
function quad(a,b,c,d,k){tri(a,b,c,k);tri(a,c,d,k)}
function cube(x,y,z,w,h,d,k){let A=x-w/2,B=x+w/2,C=y-h/2,D=y+h/2,E=z-d/2,F=z+d/2;quad([A,C,F],[B,C,F],[B,D,F],[A,D,F],k);quad([B,C,E],[A,C,E],[A,D,E],[B,D,E],k);quad([A,C,E],[A,C,F],[A,D,F],[A,D,E],k);quad([B,C,F],[B,C,E],[B,D,E],[B,D,F],k);quad([A,D,F],[B,D,F],[B,D,E],[A,D,E],k);quad([A,C,E],[B,C,E],[B,C,F],[A,C,F],k)}
const C={floor:[.11,.12,.15],wall:[.13,.16,.21],carpet:[.22,.045,.055],seat:[.28,.025,.04],dark:[.055,.055,.065],metal:[.14,.14,.16],cup:[.04,.04,.045],screen:[.95,.96,.98],sign:[.15,.35,.62],counter:[.36,.17,.07]};

// Lobby + wide central concourse: intentionally simple, not maze-like.
cube(0,-.15,32,42,.3,20,C.floor); cube(-21,3,32,.4,6,20,C.wall);cube(21,3,32,.4,6,20,C.wall);cube(0,3,42,42,6,.4,C.wall);
cube(-11,1,37,14,2,2.5,C.counter);cube(11,1,37,11,2,2.5,C.sign);
cube(0,-.15,-25,18,.3,94,C.carpet);cube(-9,3,-25,.35,6,94,C.wall);cube(9,3,-25,.35,6,94,C.wall);

// Auditorium door markers along left/right sides, 17 each.
const doors=[];
for(let i=0;i<17;i++){
 const z=16-i*5.0;
 const leftNum=i*2+1,rightNum=i*2+2;
 cube(-8.75,1.6,z,0.35,3.2,2.6,C.sign);cube(8.75,1.6,z,.35,3.2,2.6,C.sign);
 doors.push({n:leftNum,x:-7.6,z,side:-1},{n:rightNum,x:7.6,z,side:1});
}

// One reusable detailed auditorium is positioned far away. Entering any door teleports here;
// room number/format changes, so all 34 doors are independently selectable.
const AZ=-150;
cube(0,-.2,AZ,36,.4,28,C.dark);cube(-18,4,AZ,.4,8,28,C.wall);cube(18,4,AZ,.4,8,28,C.wall);cube(0,4,AZ-14,36,8,.4,C.wall);cube(0,4,AZ+14,36,8,.4,C.wall);
cube(0,4.6,AZ-13.6,24,10,.25,C.screen);cube(0,.3,AZ-11.8,26,.6,3,C.dark);
cube(0,.02,AZ,2.5,.08,24,[.05,.05,.06]);cube(-16,.02,AZ,1,.08,24,[.06,.06,.07]);cube(16,.02,AZ,1,.08,24,[.06,.06,.07]);

// Real chair silhouette: angled back impression via stacked tapering pieces,
// padded cushion, armrests, pedestal/base and cup holders.
const seats=[];
const letters="ABCDEFGHIJKLMNOPQRSTUVWXYZ";
for(let r=0;r<26;r++){
 const z=AZ+10-r*.78,rise=Math.min(3.2,r*.12);
 for(let s=0;s<12;s++){
   const idx=s<6?s:s-6;
   const xx=s<6?(-14+idx*2.18):(3.1+idx*2.18);
   // pedestal/base
   cube(xx,.30+rise,z,.58,.52,.62,C.metal);
   cube(xx,.55+rise,z,1.55,.18,1.2,C.dark);
   // thick cushion, extending forward
   cube(xx,.78+rise,z+.12,1.48,.32,1.05,C.seat);
   // multi-part padded back gives less boxy theater-chair silhouette
   cube(xx,1.35+rise,z-.37,1.48,.82,.28,C.seat);
   cube(xx,1.88+rise,z-.47,1.38,.38,.25,C.seat);
   // armrests
   cube(xx-.84,1.03+rise,z,.15,.43,1.08,C.dark);cube(xx+.84,1.03+rise,z,.15,.43,1.08,C.dark);
   // cup holders as small dark recessed-looking blocks at front of arms
   cube(xx-.84,1.26+rise,z+.37,.27,.08,.27,C.cup);cube(xx+.84,1.26+rise,z+.37,.27,.08,.27,C.cup);
   seats.push({row:letters[r],num:s+1,x:xx,z,y:rise});
 }
 cube(0,.04+rise,z-.25,33,.08,1.55,[.10,.055,.06]);
}
// aisle lighting
for(let r=0;r<26;r++){const z=AZ+10-r*.78,rise=Math.min(3.2,r*.12);cube(-1.18,.12+rise,z,.12,.12,.3,[1,.48,.12]);cube(1.18,.12+rise,z,.12,.12,.3,[1,.48,.12])}

const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(ac);gl.vertexAttribPointer(ac,3,gl.FLOAT,false,24,12);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
function mul(a,b){let o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function persp(f,a,n,z){let t=1/Math.tan(f/2),q=1/(n-z);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(z+n)*q,-1,0,0,2*z*n*q,0])}
function look(e,t,u){let zx=e[0]-t[0],zy=e[1]-t[1],zz=e[2]-t[2],l=Math.hypot(zx,zy,zz);zx/=l;zy/=l;zz/=l;let xx=u[1]*zz-u[2]*zy,xy=u[2]*zx-u[0]*zz,xz=u[0]*zy-u[1]*zx;l=Math.hypot(xx,xy,xz);xx/=l;xy/=l;xz/=l;let yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;return new Float32Array([xx,yx,zx,0,xy,yy,zy,0,xz,yz,zz,0,-(xx*e[0]+xy*e[1]+xz*e[2]),-(yx*e[0]+yy*e[1]+yz*e[2]),-(zx*e[0]+zy*e[1]+zz*e[2]),1])}
let x=0,y=1.65,z=36,yaw=Math.PI,pitch=0,started=false,sprint=false,jx=0,jy=0,current=0;const keys={};
const formats=["Standard Digital","RealD 3D","D-BOX","IMAX","Sammy's XPAND X","Sammy's ULTRA X","Sammy's 4DS","Sammy's 4DS RealD 3D","Xtreme Sammy's 4DS","Sammy's X D-BOX 4DS","Sammy's X IMAX 4DS","SAMMY'S X XPAND X 4DS","Ultimate Sammy's 4DS"];
function fmt(n){return formats[(n-1)%formats.length]}
function toast(t){let e=document.getElementById("toast");e.textContent=t;e.style.display="block";clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display="none",1900)}
function detect(){if(("ontouchstart"in window)||navigator.maxTouchPoints>0||matchMedia("(pointer:coarse)").matches||matchMedia("(hover:none)").matches)document.body.classList.add("touch-ui")}detect();
document.getElementById("mobileToggle").onclick=()=>{let on=document.body.classList.toggle("force-mobile-ui");document.getElementById("mobileToggle").textContent=on?"📱 Hide Mobile Controls":"📱 Show Mobile Controls"};
const list=document.getElementById("audList");for(let n=1;n<=34;n++){let q=document.createElement("button");q.textContent=`Auditorium ${n}`;q.onclick=()=>enterAud(n);list.appendChild(q)}
function enterAud(n){current=n;x=0;z=AZ+12;y=1.65;document.getElementById("aud").textContent=`Auditorium ${n} — ${fmt(n)}`;document.getElementById("place").textContent=`Auditorium ${n}`;document.getElementById("directory").classList.add("hidden");toast(`🎬 Auditorium ${n}: ${fmt(n)}`)}
function interact(){if(z<AZ+15){let best=null,d=999;for(const s of seats){let q=Math.hypot(x-s.x,z-s.z);if(q<d){d=q;best=s}}if(best&&d<1.4)toast(`💺 Auditorium ${current} — Seat ${best.row}${best.num}`);else toast(`🎬 Auditorium ${current} — ${fmt(current)}`);return}let best=null,d=999;for(const q of doors){let k=Math.hypot(x-q.x,z-q.z);if(k<d){d=k;best=q}}if(best&&d<2.2)enterAud(best.n);else if(z>25)toast("🍿 Main lobby");else toast("🚶 Main auditorium concourse")}
addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=1;if(e.key.toLowerCase()==="e")interact()});addEventListener("keyup",e=>keys[e.key.toLowerCase()]=0);
canvas.onclick=()=>{if(started&&matchMedia("(pointer:fine)").matches&&document.pointerLockElement!==canvas)canvas.requestPointerLock?.()};document.addEventListener("mousemove",e=>{if(document.pointerLockElement===canvas){yaw-=e.movementX*.0025;pitch-=e.movementY*.0025;pitch=Math.max(-1.15,Math.min(1.15,pitch))}});
document.getElementById("enter").onclick=()=>{started=true;document.getElementById("start").style.display="none";toast("🎬 34-auditorium multiplex loaded.")};document.querySelector(".close").onclick=()=>document.getElementById("directory").classList.add("hidden");document.getElementById("mdir").onclick=()=>document.getElementById("directory").classList.remove("hidden");document.getElementById("mi").onclick=interact;document.getElementById("ms").onclick=()=>{sprint=!sprint;document.getElementById("ms").textContent=sprint?"⚡ Sprint ON":"⚡ Sprint"};
let last=performance.now();function frame(n){let dt=Math.min(.04,(n-last)/1000);last=n;if(started){let f=0,r=0;if(keys.w||keys.arrowup)f++;if(keys.s||keys.arrowdown)f--;if(keys.d||keys.arrowright)r++;if(keys.a||keys.arrowleft)r--;f+=-jy;r+=jx;let q=Math.hypot(f,r);if(q>1){f/=q;r/=q}let sp=4*((keys.shift||sprint)?1.7:1);x+=(Math.sin(yaw)*f+Math.cos(yaw)*r)*sp*dt;z+=(-Math.cos(yaw)*f+Math.sin(yaw)*r)*sp*dt;if(z>AZ+15){x=Math.max(-7.7,Math.min(7.7,x));z=Math.max(-68,Math.min(40,z));document.getElementById("place").textContent=z>25?"Main Lobby":"Auditorium Concourse"}else{x=Math.max(-16.5,Math.min(16.5,x));z=Math.max(AZ-13,Math.min(AZ+13,z))}}
let t=[x+Math.sin(yaw)*Math.cos(pitch),y+Math.sin(pitch),z-Math.cos(yaw)*Math.cos(pitch)],P=persp(Math.PI/3,canvas.width/canvas.height,.1,220),V=look([x,y,z],t,[0,1,0]);gl.clearColor(.025,.03,.045,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(um,false,mul(P,V));gl.drawArrays(gl.TRIANGLES,0,v.length/6);
let p=document.getElementById("prompt"),near=false;if(z>AZ+15){for(const q of doors)if(Math.hypot(x-q.x,z-q.z)<2.2)near=true}else near=true;p.style.display=near?"block":"none";if(near)p.textContent="E / Interact";requestAnimationFrame(frame)}requestAnimationFrame(frame);
const joy=document.getElementById("joy"),kn=document.getElementById("knob");function uj(a,b){let r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=a-cx,dy=b-cy,m=r.width*.34,d=Math.hypot(dx,dy);if(d>m){dx=dx/d*m;dy=dy/d*m}jx=dx/m;jy=dy/m;kn.style.transform=`translate(${dx}px,${dy}px)`}function reset(){jx=jy=0;kn.style.transform="translate(0,0)"}joy.onpointerdown=e=>{joy.setPointerCapture?.(e.pointerId);uj(e.clientX,e.clientY)};joy.onpointermove=e=>{if(e.buttons||e.pointerType==="touch")uj(e.clientX,e.clientY)};joy.onpointerup=reset;joy.onpointercancel=reset;
let lk=false,lx=0,ly=0,L=document.getElementById("look");L.onpointerdown=e=>{lk=true;lx=e.clientX;ly=e.clientY;L.setPointerCapture?.(e.pointerId)};L.onpointermove=e=>{if(lk){yaw-=(e.clientX-lx)*.005;pitch-=(e.clientY-ly)*.005;pitch=Math.max(-1.15,Math.min(1.15,pitch));lx=e.clientX;ly=e.clientY}};L.onpointerup=()=>lk=false;L.onpointercancel=()=>lk=false;
})();