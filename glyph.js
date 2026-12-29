/* Glyph Rally: a road drawn in text characters. The car steers left and right only. */
{
  const $ = s => document.querySelector(s);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function h2(a, b) { let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); n = n ^ (n >>> 16); return (n >>> 0) / 4294967296 }
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mixC = (a, b, f) => `rgb(${a[0] + (b[0] - a[0]) * f | 0},${a[1] + (b[1] - a[1]) * f | 0},${a[2] + (b[2] - a[2]) * f | 0})`;
  function runWhenVisible(el, tick) {
    let vis = false, last = 0;
    function loop(now) { if (!vis) return; const dt = last ? Math.min(.05, (now - last) / 1000) : 0; if (now - last >= 32 || !last) { last = now; tick(dt) } requestAnimationFrame(loop) }
    new IntersectionObserver(e => { vis = e[0].isIntersecting; last = 0; if (vis && !reduce) requestAnimationFrame(loop) }).observe(el);
  }
  (function(){
    const cv=$('#glyph'),ctx=cv.getContext('2d');
    let W=0,H=0,cols=0,rows=0,cw=0,ch=0,t=0,lat=0;
    const hold={l:false,r:false},LIM=24;
    const S1=hex('#DCEDF5'),S2=hex('#CFE4EF'),R1=hex('#2B3A55'),R2=hex('#26344D'),LEM=hex('#F3E86B'),SNW=hex('#F1F8FB'),HAZE=hex('#8FB3CC'),
      LINE=hex('#EAF5FA'),SPECK=hex('#5E7393'),KDARK=hex('#4A6888'),PINE=hex('#17345E'),SNOWD=hex('#8FB3CC');
    const car=['  .------.  ',' /_|____|_\\ ','[=|______|=]',' (_)    (_) '];
    function size(){const r=cv.getBoundingClientRect();if(!r.width)return;const dpr=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
      const fs=Math.max(9,Math.min(13,W/56));cw=fs*.6;ch=fs*1.18;cols=Math.floor(W/cw);rows=Math.floor(H/ch);ctx.font=`600 ${fs}px "JetBrains Mono", ui-monospace, Menlo, monospace`;ctx.textBaseline='top';draw()}
    function draw(){
      if(!cols)return;
      const ox=(W-cols*cw)/2,oy=(H-rows*ch)/2,X=c=>ox+c*cw,Y=r=>oy+r*ch;
      const hz=Math.floor(rows*.42);
      ctx.fillStyle='#071428';ctx.fillRect(0,0,W,H);
      const sky=ctx.createLinearGradient(0,oy,0,Y(hz));sky.addColorStop(0,'#071428');sky.addColorStop(.6,'#18366A');sky.addColorStop(1,'#5E93B8');
      ctx.fillStyle=sky;ctx.fillRect(0,0,W,Y(hz));
      const sx=Math.round(cols*.72),sy=hz-4;ctx.fillStyle='#F3E86B';
      for(let y=sy-3;y<=sy+3;y++)for(let x=sx-6;x<=sx+6;x++){const dx=(x-sx)/5.2,dy=(y-sy)/2.6;if(dx*dx+dy*dy<1)ctx.fillRect(X(x),Y(y),cw+.5,ch+.5)}
      ctx.fillStyle='rgba(234,245,250,.75)';
      for(let y=0;y<hz-5;y++)for(let x=0;x<cols;x++){const v=h2(x+11,y*7+3);if(v<.02){const tw=((t*2+x)|0)%3===0;ctx.fillText(v<.006&&tw?'+':v<.01?'*':'.',X(x),Y(y))}}
      const sh=t*1.5,mh=x=>{const u=x+sh;return Math.max(1,Math.round(2.6+2.2*Math.sin(u*.19)+1.5*Math.sin(u*.47+1)+.8*Math.sin(u*1.1+2)))};
      for(let x=0;x<cols;x++){const h=mh(x),l=mh(x-1),r=mh(x+1);
        for(let k=0;k<h;k++){const y=hz-1-k,top=k===h-1,cap=k>=h-2&&h>=4;
          ctx.fillStyle=cap?'#9CC3D9':'#2C5886';ctx.fillRect(X(x),Y(y),cw+.5,ch+.5);
          const c=top?((l<h&&r<h)?'^':l<h?'/':r<h?'\\':'_'):(h2(Math.floor(x+sh),k)<.25?':':' ');
          if(c!==' '){ctx.fillStyle=cap?'#F1F8FB':'#86B6D2';ctx.fillText(c,X(x),Y(y))}}}
      const camZ=t*26,zb=rows-hz,K=Math.max(60,zb*5),zNear=K/(zb-.5),F=(cols*.44)*zNear/20;
      const curve=z=>16*Math.sin(z*.011)+7*Math.sin(z*.029+1.3),cRef=curve(camZ+zNear);
      const rect=(a,b,col,yy)=>{a=Math.max(0,Math.round(a));b=Math.min(cols,Math.round(b));if(b>a){ctx.fillStyle=col;ctx.fillRect(X(a),yy,(b-a)*cw+.5,ch+.5)}};
      for(let y=hz;y<rows;y++){
        const dz=y-hz+.5,z=K/dz,zw=camZ+z,sc=F/z,cx=cols/2+(curve(zw)-cRef)*sc,hw=20*sc,kb=Math.max(.6,2.2*sc);
        const f=Math.pow(clamp((z-zNear*2)/(K*1.4)),.7),yy=Y(y);
        const bk=Math.floor(zw/3)&1,snow=(Math.floor(zw/8)&1)?S1:S2,road=(Math.floor(zw/5)&1)?R1:R2,kA=bk?LEM:SNW;
        rect(0,cx-hw-kb,mixC(snow,HAZE,f),yy);rect(cx-hw-kb,cx-hw,mixC(kA,HAZE,f),yy);rect(cx-hw,cx+hw,mixC(road,HAZE,f),yy);rect(cx+hw,cx+hw+kb,mixC(kA,HAZE,f),yy);rect(cx+hw+kb,cols,mixC(snow,HAZE,f),yy);
        const dash=!(Math.floor(zw/6)&1),l1=Math.floor(cx-.34*hw),l2=Math.floor(cx+.34*hw);
        for(let x=0;x<cols;x++){
          const d=(x+.5-cx)/hw;let c=' ',col=null;
          if(Math.abs(d)<1){
            if(dash&&(x===l1||x===l2)){c='|';col=LINE}
            else if(sc>.5&&h2(Math.floor(zw*2),Math.floor((x+.5-cx)/sc*1.5))<.035){c='.';col=SPECK}
          }else if(Math.abs(d)<(hw+kb)/hw){c=bk?'=':'-';col=KDARK}
          else{const v=h2(Math.floor(zw*1.3),Math.floor((x+.5-cx)/sc));if(v<.05){const far=z>zNear*6;c=far?'^':',';col=far?PINE:SNOWD}else if(v<.12){c='.';col=SNOWD}}
          if(col){ctx.fillStyle=mixC(col,HAZE,f);ctx.fillText(c,X(x),yy)}
        }
      }
      const hg=ctx.createLinearGradient(0,Y(hz-1),0,Y(hz+4));hg.addColorStop(0,'rgba(143,179,204,0)');hg.addColorStop(.4,'rgba(143,179,204,.45)');hg.addColorStop(1,'rgba(143,179,204,0)');
      ctx.fillStyle=hg;ctx.fillRect(0,Y(hz-1),W,ch*5);
      const x0=Math.round(cols/2-6+lat*(cols*.44/20)),y0=rows-5;
      ctx.fillStyle='rgba(7,20,40,.45)';ctx.fillRect(X(x0),Y(y0+4)-ch*.35,12*cw,ch*.6);
      car.forEach((line,ri)=>{for(let i=0;i<line.length;i++){const c=line[i];if(c===' ')continue;const xx=X(x0+i),yy=Y(y0+ri);
        if(ri===1||ri===2){ctx.fillStyle=ri===1?'#F3E86B':'#E0D44F';ctx.fillRect(xx,yy,cw+.5,ch+.5)}else if(ri===3){ctx.fillStyle='#0B1220';ctx.fillRect(xx,yy,cw+.5,ch+.5)}
        ctx.fillStyle=ri===0?'#F3E86B':ri===3?'#8FB3CC':(c==='='?'#F0645A':(ri===1&&c==='_'?'#2C5886':'#071428'));ctx.fillText(c,xx,yy)}});
    }
    new ResizeObserver(size).observe(cv);
    /* steering: left and right only */
    const steerDir=()=>(hold.r?1:0)-(hold.l?1:0);
    const inView=()=>{const r=cv.getBoundingClientRect();return r.width>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth};
    const nudge=()=>{if(reduce){lat=clamp(lat+steerDir()*3,-LIM,LIM);draw()}};
    const keyDir=e=>e.key==='ArrowLeft'||e.key==='a'||e.key==='A'?'l':e.key==='ArrowRight'||e.key==='d'||e.key==='D'?'r':null;
    addEventListener('keydown',e=>{
      const k=keyDir(e);if(!k||!inView())return;
      const tag=(e.target&&e.target.tagName)||'';if(tag==='INPUT'||tag==='TEXTAREA')return;
      e.preventDefault();hold[k]=true;nudge();
    });
    addEventListener('keyup',e=>{const k=keyDir(e);if(k)hold[k]=false});
    addEventListener('blur',()=>{hold.l=hold.r=false});
    [['stL','l'],['stR','r']].forEach(([id,k])=>{
      const b=document.getElementById(id);
      const on=e=>{e.preventDefault();hold[k]=true;b.classList.add('held');try{b.setPointerCapture(e.pointerId)}catch(_){}nudge()};
      const off=()=>{hold[k]=false;b.classList.remove('held')};
      b.addEventListener('pointerdown',on);
      ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,off));
    });
    runWhenVisible(cv,dt=>{t+=dt;lat=clamp(lat+steerDir()*22*dt,-LIM,LIM);draw()});
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(size);
  })();
}
