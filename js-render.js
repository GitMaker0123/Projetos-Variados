// V3 - renderer procedural, logical coordinates 1280x720; one room cache only.
const WitchRender = (() => {
  const W=1280,H=720, TAU=Math.PI*2;
  const presets={low:{w:640,h:360,dust:12,detail:0},balanced:{w:960,h:540,dust:28,detail:1},high:{w:1280,h:720,dust:48,detail:2}};
  const palettes={
    vala_de_descarte:['#100d1c','#2a2035','#443446','#72525e','#d2a477','crypt'],
    bosque_ensandecido:['#081918','#16312d','#294b3c','#4c6a53','#b6e28a','forest'],
    aqueduto_de_agua_podre:['#08161e','#18333b','#294b50','#51766a','#8fdfc0','water'],
    catedral_da_chama:['#1c101c','#42232d','#69403d','#956253','#ffc16b','cathedral'],
    laboratorio_da_origem:['#100d22','#262642','#45456a','#717aa0','#8cefe2','lab'],
    cidadela_enlouquecida:['#110e20','#30243e','#51445b','#887082','#e4b5fa','castle'],
    santuario_do_sangue_palido:['#221323','#49303f','#765365','#ad8590','#ffe1d6','sanctuary']
  };
  let canvas,ctx,cache,bg,quality='balanced',key='',palette=palettes.vala_de_descarte,clock=0,face=1;
  const dust=Array.from({length:48},()=>({x:Math.random()*W,y:Math.random()*H,s:1+Math.random()*2,v:8+Math.random()*14}));
  const sparks=Array.from({length:96},()=>({life:0,x:0,y:0,vx:0,vy:0,color:'#fff',size:2}));
  let sparkIndex=0;
  function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
  function poly(c,color,pts){c.fillStyle=color;c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fill();}
  function line(c,color,width,pts){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.stroke();}
  function rect(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function ellipse(c,color,x,y,rx,ry){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();}
  function arch(c,x,y,w,h,color){c.fillStyle=color;c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+w*.55);c.quadraticCurveTo(x,y+w*.15,x+w*.5,y);c.quadraticCurveTo(x+w,y+w*.15,x+w,y+w*.55);c.lineTo(x+w,y+h);c.closePath();c.fill();}
  function setQuality(q){quality=presets[q]?q:'balanced';const p=presets[quality];canvas.width=p.w;canvas.height=p.h;cache.width=p.w;cache.height=p.h;ctx.setTransform(p.w/W,0,0,p.h/H,0,0);bg.setTransform(p.w/W,0,0,p.h/H,0,0);key='';}
  function init(el,q){canvas=el;ctx=canvas.getContext('2d',{alpha:false});cache=document.createElement('canvas');bg=cache.getContext('2d',{alpha:false});setQuality(q);}
  function build(room){
    palette=palettes[room.areaId]||palettes.vala_de_descarte;
    const [dark,mid,stone,edge,accent,kind]=palette,c=bg,detail=presets[quality].detail;
    let seed=room.roomNumber;for(const ch of room.areaId)seed=Math.imul(seed,31)+ch.charCodeAt(0);const r=random(seed);
    rect(c,dark,0,0,W,H);
    const floor=c.createRadialGradient(W/2,H/2,60,W/2,H/2,650);floor.addColorStop(0,stone);floor.addColorStop(1,mid);rect(c,floor,64,88,1152,556);
    // Floor tiles seen from above, with cached cracks and wear.
    for(let y=88;y<644;y+=52)for(let x=64-((y-88)/52%2)*38;x<1216;x+=76){
      const xx=Math.max(x,64),ww=Math.min(x+74,1216)-xx;if(ww<=0)continue;
      rect(c,dark+'55',xx,y,ww,50);rect(c,edge+'38',xx+1,y+1,Math.max(0,ww-2),2);
      if(detail&&r()<.42)line(c,dark+'99',1,[xx+ww*.25,y+3,xx+ww*.4,y+18,xx+ww*.32,y+34]);
    }
    if(kind==='water'){rect(c,'#296d6388',64,430,1152,214);rect(c,accent+'55',64,430,1152,3);}
    if(kind==='cathedral'||kind==='castle'||kind==='sanctuary'){
      ellipse(c,dark+'55',640,360,205,148);c.strokeStyle=accent+'44';c.lineWidth=3;c.beginPath();c.ellipse(640,360,190,133,0,0,TAU);c.stroke();
      poly(c,accent+'22',[640,225,820,360,640,495,460,360]);
    }
    for(let i=0;i<(detail===2?1700:detail===1?650:140);i++){const x=70+r()*1140,y=92+r()*548;rect(c,i%3?dark+'30':edge+'38',x,y,1+r()*3,1+r()*2);}
    // Four enclosing walls; visible openings are generated from the room graph.
    rect(c,mid,0,0,W,88);rect(c,mid,0,644,W,76);rect(c,mid,0,88,64,556);rect(c,mid,1216,88,64,556);
    for(let x=0;x<W;x+=64){for(const y of [8,650]){rect(c,stone,x+2,y,60,30);rect(c,edge+'88',x+3,y,58,3);rect(c,dark,x+2,y+33,60,5);}}
    for(let y=88;y<644;y+=48)for(const x of [0,1216]){rect(c,stone,x+4,y+2,56,43);rect(c,edge+'66',x+5,y+3,53,2);}
    for(const [d,x,y,w,h] of [['up',580,0,120,96],['down',580,636,120,84],['left',0,306,76,108],['right',1204,306,76,108]]){
      if(!room.exits[d])continue;rect(c,dark,x,y,w,h);c.strokeStyle=accent+'bb';c.lineWidth=3;c.strokeRect(x+4,y+4,w-8,h-8);
      const cx=x+w/2,cy=y+h/2;const v={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[d];line(c,accent,3,[cx-v[1]*8-v[0]*7,cy+v[0]*8-v[1]*7,cx+v[0]*9,cy+v[1]*9,cx+v[1]*8-v[0]*7,cy-v[0]*8-v[1]*7]);
    }
    // Region-specific details placed outside the walkable arena, no invisible obstacles.
    for(const x of [190,405,875,1090])for(const y of [64,658]){
      if(kind==='forest'){ellipse(c,dark,x,y,45,25);ellipse(c,stone,x-8,y-5,30,21);ellipse(c,edge,x+12,y+4,24,16);}
      else if(kind==='lab'){rect(c,edge,x-25,y-19,50,38);rect(c,accent+'66',x-20,y-14,40,28);ellipse(c,accent,x,y,7,5);}
      else {rect(c,stone,x-15,y-14,30,28);ellipse(c,dark,x,y,11,9);ellipse(c,accent,x,y,5,8);}
      const g=c.createRadialGradient(x,y,2,x,y,100);g.addColorStop(0,accent+'33');g.addColorStop(1,accent+'00');rect(c,g,x-100,y-100,200,200);
    }
    const v=c.createRadialGradient(640,360,250,640,360,735);v.addColorStop(0,'#00000000');v.addColorStop(1,'#040309a0');rect(c,v,0,0,W,H);
    key=room.areaId+':'+room.roomNumber;
  }
  function burst(x,y,color='#bba0ff',count=12){for(let i=0;i<count;i++){const s=sparks[sparkIndex++%sparks.length],a=Math.random()*TAU,v=35+Math.random()*160;s.x=x;s.y=y;s.vx=Math.cos(a)*v;s.vy=Math.sin(a)*v;s.life=.22+Math.random()*.35;s.color=color;s.size=1+Math.random()*3;}}
  function witch(p){const c=ctx;let moving=Math.hypot(p.vx,p.vy)>8; if(Math.abs(p.vx)>8)face=p.vx<0?-1:1;else if(p.aimDirection==='left'||p.aimDirection==='right')face=p.aimDirection==='left'?-1:1;
    const step=moving?Math.sin(clock*13)*6:0, bob=(moving?Math.abs(step)*.35:Math.sin(clock*2)*.8)+Math.sin((p.hopTimer||0)/.32*Math.PI)*20;
    ellipse(c,'#05030a99',p.x+16,p.y+44,19,7);
    c.save();c.translate(p.x+16,p.y+26-bob);c.scale(face,1);if(p.lyingOnBench){c.translate(0,12);c.rotate(Math.PI/2);}if(p.dashTimer>0)c.rotate(.22);
    if(p.aimDirection==='up'){c.scale(1,.96);}
    if(p.iFramesTimer>0&&Math.floor(clock*22)%2)c.globalAlpha=.6;
    // boots, trailing cloak, dress, arms, face, pointed hat and glowing wand
    line(c,'#100b1b',7,[-5,8,-7+step,19]);line(c,'#100b1b',7,[5,8,7-step,19]);
    poly(c,'#140d26',[-10,-15,-24-moving*9,8+step*.3,-16,16,12,13,10,-15]);
    poly(c,'#35234e',[-9,-14,-19-moving*8,9,-11,13,8,8,7,-13]);
    poly(c,'#6b407d',[-7,-14,-10,4,-14,12,12,13,7,-14]);
    poly(c,'#40244e',[-2,-13,0,10,12,13,7,-14]);line(c,'#c59b79',1,[-12,11,0,8,12,11]);rect(c,'#23152e',-8,-2,16,4);rect(c,'#d7a65c',-2,-3,4,5);
    ellipse(c,'#23182c',0,-20,10,12);ellipse(c,p.aimDirection==='up'?'#3d294c':'#e3b6a5',3,-19,7,8);poly(c,'#c8b2d8',[-9,-25,-3,-9,-11,-13,-12,-26]);if(p.aimDirection!=='up')rect(c,'#2b172a',6,-21,2,2);
    poly(c,'#170f2b',[-23,-25,-12,-31,-5,-49,8,-43,4,-34,15,-28,23,-25,10,-20,-10,-21]);poly(c,'#59376f',[-14,-30,-5,-46,5,-42,2,-34,12,-27,-7,-27]);line(c,'#c79c65',3,[-12,-30,12,-27]);rect(c,'#ffe0a1',0,-31,4,4);
    const cast=p.castTimer>0||p.attackTimer>0;line(c,'#483059',6,[5,-10,12,cast?-10:1,15,cast?-12:3]);line(c,'#c5a27a',2,[12,cast?-8:4,23,cast?-18:-5]);ellipse(c,'#ead8ff',23,cast?-18:-5,2,2);c.restore();
  }
  function entity(e){const c=ctx,x=e.x,y=e.y,w=e.w,h=e.h,a=palette[4];c.save();c.translate(x,y);
    if(e.type==='bench'){rect(c,'#17101d',-5,6,w+10,12);rect(c,'#956342',0,0,w,7);rect(c,'#51392e',0,8,w,8);for(const k of [8,w-12]){rect(c,'#322532',k,14,6,h-14);rect(c,'#bd8b60',k-2,12,10,3);}line(c,'#ddb08a',1,[2,1,w-2,1]);}
    else if(e.type==='sanctuary_gate'){arch(c,-9,-7,w+18,h+7,palette[3]);arch(c,0,2,w,h,'#21132e');for(let i=1;i<5;i++)rect(c,'#694c7f',i*w/5-1,20,3,h-20);ellipse(c,'#d8a2de',w/2,49,8,8);ellipse(c,'#2a1738',w/2,49,5,5);rect(c,'#e2b7e2',w/2-1,47,2,5);}
    else if(e.type==='mimic'){const open=e.awake?9+Math.sin(clock*9)*3:0;rect(c,'#311b23',0,18,w,h-18);rect(c,'#96603f',3,20,w-6,h-23);rect(c,'#59363a',0,6-open,w,15);rect(c,'#b17e4f',3,7-open,w-6,7);for(const k of [5,w-9])rect(c,'#d9af68',k,7-open,4,h-9+open);rect(c,'#ffcc7e',w/2-3,19,6,7);if(e.awake){for(let i=0;i<6;i++)poly(c,'#f3ded2',[3+i*7,18-open,8+i*7,18-open,6+i*7,24-open]);ellipse(c,'#ff5472',13,10-open,3,2);ellipse(c,'#ff5472',30,10-open,3,2);}}
    else if(e.type==='boss'){const b=Math.sin(clock*2.5)*2;ellipse(c,'#05030a99',w/2,h,w*.58,5);c.translate(0,b);poly(c,'#190e21',[w*.23,24,2,h-3,w/2,h-11,w-2,h-3,w*.77,24]);poly(c,palette[2],[w*.25,27,w*.12,h-12,w*.5,h-20,w*.89,h-12,w*.76,27]);poly(c,palette[3],[w*.35,21,w*.18,48,w*.5,40,w*.82,48,w*.65,21]);ellipse(c,'#211628',w/2,19,18,20);poly(c,palette[3],[w*.2,17,w*.12,-8,w*.4,1,w*.5,-9,w*.6,1,w*.88,-8,w*.8,17]);ellipse(c,a,w*.38,19,4,2);ellipse(c,a,w*.62,19,4,2);line(c,'#a78c82',5,[w*.78,45,w+9,65,w+13,12]);poly(c,a,[w+13,-3,w+19,14,w+13,29,w+7,14]);c.translate(0,-b);rect(c,'#110a19',0,-19,w,5);rect(c,'#c65671',1,-18,(w-2)*Math.max(0,e.hp/(e.maxHp||e.hp)),3);c.font='600 13px system-ui';c.textAlign='center';c.fillStyle='#f1d8c6';c.fillText(WitchI18n.t(e.name),w/2,-26);}
    c.restore();
  }
  function draw(room,entities,p,projectiles,slashes,dt,active,banner,timer){const c=ctx,pr=presets[quality];if(key!==room.areaId+':'+room.roomNumber){build(room);for(const s of sparks)s.life=0;}
    if(active)clock+=dt;c.drawImage(cache,0,0,W,H);
    for(let i=0;i<pr.dust;i++){const d=dust[i];if(active){d.y-=d.v*dt;d.x+=Math.sin(clock+i)*dt*7;if(d.y<15){d.y=550;d.x=(d.x+371)%W;}}c.globalAlpha=.2+.16*Math.sin(clock*1.6+i);rect(c,palette[4],d.x,d.y,d.s,d.s);}c.globalAlpha=1;
    if(palette[5]==='water'){c.strokeStyle='#a0efd855';c.lineWidth=2;c.beginPath();for(let x=64;x<=1216;x+=16){const y=430+Math.sin(x*.035+clock*2)*3;if(x===64)c.moveTo(x,y);else c.lineTo(x,y);}c.stroke();}
    if(p.dashTimer>0){const len=Math.hypot(p.vx,p.vy)||1;c.globalAlpha=.25;line(c,'#a36aea',24,[p.x+16-p.vx/len*85,p.y+24-p.vy/len*85,p.x+16,p.y+24]);c.globalAlpha=1;}for(const e of entities.filter(e=>e.y+e.h<=p.y+p.h).sort((a,b)=>a.y+a.h-b.y-b.h))entity(e);witch(p);for(const e of entities.filter(e=>e.y+e.h>p.y+p.h).sort((a,b)=>a.y+a.h-b.y-b.h))entity(e);
    for(const a of projectiles){const name=a.name.toLowerCase(),col=/fogo|chama/.test(name)?'#ff9c54':/gelo/.test(name)?'#8deaff':/raio/.test(name)?'#fff2a1':'#c1f1e8';const len= Math.hypot(a.vx,a.vy)||1;line(c,col+'55',a.r*1.5,[a.x-a.vx/len*35,a.y-a.vy/len*35,a.x,a.y]);ellipse(c,col+'33',a.x,a.y,a.r*1.65,a.r*1.65);ellipse(c,col,a.x,a.y,a.r*.75,a.r*.75);ellipse(c,'#fff6ec',a.x,a.y,a.r*.35,a.r*.35);}
    for(const a of slashes){const angle={right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2}[a.dir]||0;c.globalAlpha=Math.min(1,a.life/.07);c.strokeStyle='#c9a1ed';c.lineWidth=7;c.beginPath();c.arc(a.x,a.y,a.r,angle-1.05,angle+1.05);c.stroke();c.strokeStyle='#fff0c7';c.lineWidth=2;c.stroke();c.globalAlpha=1;}
    for(let i=0;i<(quality==='low'?48:96);i++){const s=sparks[i];if(s.life<=0)continue;if(active){s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=100*dt;}c.globalAlpha=Math.max(0,Math.min(1,s.life*4));rect(c,s.color,s.x,s.y,s.size,s.size);}c.globalAlpha=1;
    c.textAlign='right';c.font='600 16px system-ui';c.fillStyle='#efe0ce';c.fillText(WitchI18n.t(room.areaName)+'  /  '+String(room.roomNumber).padStart(2,'0'),W-78,30);
    if(timer>0&&banner){rect(c,'#140e20ed',W/2-340,64,680,40);rect(c,palette[3],W/2-340,103,680,1);c.fillStyle='#f8dfb3';c.font='600 14px system-ui';c.textAlign='center';c.fillText(banner,W/2,89,660);}
  }
  return {init,setQuality,draw,burst};
})();
