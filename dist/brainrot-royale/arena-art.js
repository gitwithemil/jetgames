/* The battlefield is drawn in whole pixels, at its native 384 × 272 resolution. */
(() => {
  'use strict';
  const W = 384, H = 272;
  const ink = '#192c2b';
  const team = {
    player: { dark: '#105068', mid: '#168bab', light: '#35d5e0', shine: '#a0fff0', bar: '#39e5d6' },
    bot: { dark: '#7c324d', mid: '#be3b61', light: '#f16183', shine: '#ffb1b1', bar: '#ff6994' }
  };
  const rect = (c, x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const poly = (c, points, color) => {
    const ys = points.map(p => p[1]);
    c.fillStyle = color;
    for (let y = Math.ceil(Math.min(...ys)); y < Math.max(...ys); y++) {
      const edges = [], scan = y + .5;
      for (let i=0, j=points.length-1; i<points.length; j=i++) {
        const a=points[i], b=points[j];
        if ((a[1] > scan) !== (b[1] > scan)) edges.push(a[0]+(scan-a[1])*(b[0]-a[0])/(b[1]-a[1]));
      }
      edges.sort((a,b)=>a-b);
      for (let i=0;i<edges.length-1;i+=2) {
        const x = Math.round(edges[i]);
        c.fillRect(x, y, Math.round(edges[i+1])-x, 1);
      }
    }
  };
  function random(seed) {
    return () => { seed = (Math.imul(seed,1664525)+1013904223)>>>0; return seed / 4294967296; };
  }
  function grass(c,x,y,shade) {
    const low=shade?'#3e672d':'#4e7733', high=shade?'#64913d':'#8ba948';
    rect(c,x-2,y,4,1,low); rect(c,x-3,y-2,1,2,low); rect(c,x,y-3,1,3,low);
    rect(c,x+2,y-2,1,2,high); rect(c,x+3,y-3,1,1,high);
  }
  function stone(c,x,y,s=1,moss=true) {
    c.save(); c.translate(x,y); c.scale(s,s);
    poly(c,[[-7,1],[-5,-3],[-1,-5],[4,-4],[7,0],[6,3],[0,5],[-5,4]],'#365538');
    poly(c,[[-7,-1],[-4,-5],[2,-6],[5,-4],[7,0],[5,2],[-2,3],[-6,2]],'#425554');
    poly(c,[[-6,-2],[-3,-5],[1,-5],[4,-3],[3,0],[-2,1],[-5,0]],'#87947b');
    poly(c,[[-5,-2],[-3,-5],[1,-5],[2,-4],[-1,-4],[-2,-2]],'#b2b299');
    rect(c,2,0,3,1,'#697c6e'); rect(c,-6,1,3,1,'#5d7263');
    if(moss){rect(c,-4,-5,3,2,'#759248');rect(c,-5,-4,2,2,'#638344');}
    c.restore();
  }
  function fir(c,x,y,h,variant) {
    const w=Math.round(h*.56);
    const tint=variant?['#1e4533','#285b3c','#377849','#4b8a4c','#729d4d']:['#213e32','#2a5438','#376a3e','#538747','#70984c'];
    c.save(); c.translate(x,y); c.scale(w/18,h/31);
    poly(c,[[-9,-1],[-4,-3],[8,-3],[13,0],[12,2],[4,4],[-5,3]],'#355a34');
    rect(c,-2,-7,4,8,'#3f4030'); rect(c,-1,-5,2,6,'#977448');
    poly(c,[[0,-31],[2,-30],[3,-25],[5,-23],[5,-21],[4,-20],[7,-17],[7,-15],[6,-14],[9,-11],[8,-9],[11,-6],[8,-3],[4,-4],[3,-2],[-1,-3],[-5,-2],[-6,-4],[-10,-4],[-9,-7],[-10,-8],[-7,-11],[-8,-12],[-5,-16],[-6,-17],[-3,-21],[-4,-22],[-2,-25]],tint[0]);
    poly(c,[[0,-29],[2,-24],[4,-22],[2,-22],[3,-19],[6,-16],[3,-17],[4,-14],[8,-11],[4,-12],[4,-10],[8,-6],[5,-6],[3,-7],[3,-5],[0,-7],[-2,-5],[-4,-6],[-8,-5],[-6,-8],[-8,-8],[-5,-11],[-2,-13],[-6,-13],[-3,-16],[-2,-19],[-5,-17],[-1,-23],[-3,-22]],tint[2]);
    poly(c,[[0,-29],[1,-25],[-1,-23],[2,-23],[1,-21],[-3,-20],[-2,-22]],tint[4]);
    poly(c,[[-1,-19],[0,-19],[-1,-16],[2,-16],[1,-15],[-3,-14],[-5,-14]],tint[3]);
    poly(c,[[-4,-12],[-2,-12],[-3,-10],[1,-10],[0,-9],[-5,-7],[-7,-7]],tint[3]);
    poly(c,[[2,-20],[4,-18],[4,-17],[1,-18],[3,-14],[0,-15]],tint[1]);
    rect(c,0,-12,2,1,tint[1]);rect(c,-3,-9,2,1,tint[4]);rect(c,2,-7,3,1,tint[1]);
    c.restore();
  }
  function shrub(c,x,y,flip=false) {
    c.save();c.translate(x,y);if(flip)c.scale(-1,1);
    poly(c,[[-8,1],[-6,-4],[-3,-5],[-2,-8],[3,-9],[6,-6],[6,-3],[9,-1],[9,2],[6,4],[-2,5],[-7,3]],'#355a3b');
    poly(c,[[-7,0],[-5,-4],[-2,-4],[-1,-7],[3,-8],[5,-5],[4,-3],[7,-2],[7,1],[4,2],[2,1],[-1,3],[-4,2]],'#4e8043');
    poly(c,[[-6,-1],[-4,-3],[-1,-3],[0,-6],[2,-7],[4,-6],[2,-4],[2,-2],[-1,-2],[-3,0]],'#80a64c');
    rect(c,-3,-4,2,1,'#a4ba5d');rect(c,1,-6,2,1,'#a4ba5d');rect(c,3,-2,2,1,'#a94e54');
    rect(c,4,-3,1,1,'#f19578');rect(c,-4,-1,2,1,'#ba6660');
    c.restore();
  }
  function ruin(c,x,y,flip){
    c.save();c.translate(x,y);if(flip)c.scale(-1,1);
    poly(c,[[-9,1],[-4,-3],[6,-3],[11,1],[10,4],[4,6],[-7,5]],'#527743');
    rect(c,-7,0,15,4,'#596b56');rect(c,-7,0,14,2,'#9b9e7c');
    brickwork(c,-5,-8,11,8,true);
    rect(c,-6,-10,13,3,'#4c6355');rect(c,-6,-10,12,2,'#9caa88');
    rect(c,-6,-12,4,3,'#82977a');rect(c,-6,-12,4,1,'#bfbc95');
    rect(c,2,-13,4,4,'#82977a');rect(c,2,-13,4,1,'#b4bb91');
    rect(c,-5,-9,3,2,'#62874e');rect(c,-4,-8,2,3,'#5c8050');
    rect(c,-1,-5,2,4,'#3c5143');rect(c,0,-6,1,3,'#425748');
    stone(c,8,2,.56);grass(c,-5,3,true);c.restore();
  }
  function pennant(c,x,y,side,flip) {
    const p=team[side];
    rect(c,x-2,y-1,5,2,'#536f45');rect(c,x,y-18,2,18,'#5d553e');rect(c,x,y-18,1,17,'#b09864');
    c.save();c.translate(x+(flip?0:1),y-17);if(flip)c.scale(-1,1);
    poly(c,[[0,0],[4,0],[7,1],[11,0],[9,3],[10,4],[7,5],[4,4],[0,5]],p.dark);
    poly(c,[[0,0],[4,0],[7,1],[10,0],[8,2],[9,3],[6,4],[3,3],[0,4]],p.mid);
    rect(c,0,0,4,1,p.shine);rect(c,4,1,3,1,p.light);
    c.restore();rect(c,x,y-19,2,2,'#e3bf74');
  }
  function bank(x) {
    const profile=[0,0,-1,-2,-2,-1,0,1,2,1,1,0,-1,-1,0,1];
    return profile[Math.floor(x/7)%profile.length];
  }
  function paving(c,x,y,w,h,rand) {
    const cut = w>7?2:1;
    poly(c,[[x+cut,y],[x+w-1,y],[x+w,y+1],[x+w-1,y+h-1],[x+w-3,y+h],[x+1,y+h],[x,y+h-2],[x,y+1]],'#9c8b55');
    poly(c,[[x+cut,y-1],[x+w-2,y-1],[x+w,y],[x+w-1,y+h-2],[x+1,y+h-2],[x,y+h-3],[x,y+1]],rand()>.5?'#c5af72':'#d0b879');
    rect(c,x+cut,y-1,Math.max(1,w-4),1,'#dfc58b');
    if(w>7)rect(c,x+w-4,y+1,2,1,'#b3a16a');
  }
  function drawPath(c,cx,rand) {
    for(let y=31;y<H-30;y++) {
      const half = 13+((Math.floor(y/5)+cx)%5===0?1:0);
      const offset = Math.round(2*Math.sin(y*.038 + cx));
      rect(c,cx-half+offset-2,y,half*2+4,1,'#82964a');
      rect(c,cx-half+offset,y,half*2,1,'#b5a564');
      rect(c,cx-half+offset+2,y,half*2-4,1,'#c7ae70');
    }
    for(let i=0;i<135;i++) {
      const x=cx-13+Math.floor(rand()*25), y=32+Math.floor(rand()*(H-64));
      rect(c,x,y,1+Math.floor(rand()*2),1,rand()>.5?'#dac086':'#ad995e');
    }
    for(let y=33;y<H-33;y+=7) {
      const x=cx-9+Math.floor(rand()*12);
      if(rand()>.26)paving(c,x,y,5+Math.floor(rand()*5),3+Math.floor(rand()*2),rand);
      if(rand()>.4)paving(c,cx+(x<cx-4?6:-10),y+3,4,3,rand);
    }
  }
  function bridge(c,x) {
    const top=117,bottom=156;
    rect(c,x-16,top+3,33,39,'#264c4b');
    rect(c,x-15,top,29,bottom-top,'#382e2b');
    rect(c,x-12,top,24,bottom-top,'#855c3c');
    for(let j=0;j<8;j++){
      const y=top+j*5;
      rect(c,x-12,y,24,1,'#dab77a');
      rect(c,x-12,y+1,24,2,j%2?'#b98b51':'#c1975a');
      rect(c,x-12,y+3,24,1,'#956b40');
      rect(c,x-11+(j*7)%16,y+2,3+j%3,1,'#9b7447');
    }
    for(const side of [-1,1]){
      const rail=x+(side<0?-17:13);
      rect(c,rail+1,top-3,3,42,'#513c30');
      rect(c,rail+1,top-3,1,40,'#dec18a');
      for(const y of [top-1,top+17,bottom-1]){
        rect(c,rail-1,y-4,5,8,'#503a2e');
        rect(c,rail,y-4,3,6,'#ae8050'); rect(c,rail-1,y-5,5,2,'#d7b179');
        rect(c,rail-1,y,5,2,'#655347');rect(c,rail,y,2,1,'#a4a68b');
      }
    }
  }
  function terrain() {
    const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
    const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
    const rand=random(72038);
    rect(c,0,0,W,H,'#659447');
    for(let y=0;y<H;y+=16) for(let x=0;x<W;x+=16) {
      rect(c,x,y,16,16,(x/16+y/16)%2?'#709d4a':'#659447');
    }
    // Speckled turf, low weed clumps, wildflowers and broken mossy flagstones.
    for(let i=0;i<7200;i++){
      const x=Math.floor(rand()*W), y=Math.floor(rand()*H);
      rect(c,x,y,rand()>.7?2:1,1,rand()>.5?'#80a94c':'#5f8e43');
    }
    for(let i=0;i<340;i++){
      const x=Math.floor(rand()*W),y=Math.floor(rand()*H);
      grass(c,x,y,rand()>.7);
      if(rand()>.85) {
        rect(c,x,y-3,1,1,'#d4c96b'); rect(c,x+2,y-2,1,1,'#e5da86');
      }
    }
    for(const y of [38,234]) {
      for(let x=107;x<277;x++){
        const dy=Math.round(3*Math.cos((x-192)*.033));
        rect(c,x,y+dy-4,1,10,'#98a052');
        rect(c,x,y+dy-3,1,7,'#b1aa66');
      }
      for(let j=0;j<85;j++) {
        let x=110+Math.floor(rand()*165);
        rect(c,x,y+Math.round(3*Math.cos((x-192)*.033))-3+Math.floor(rand()*6),2,1,'#c2b575');
      }
    }
    drawPath(c,108,rand);drawPath(c,276,rand);
    for(let x=0;x<W;x++){
      const y=bank(x), top=121+y, bottom=150+y;
      rect(c,x,top-3,1,2,'#9eac56');rect(c,x,top-1,1,4,'#586e44');
      rect(c,x,top+2,1,bottom-top-1,'#276f87');rect(c,x,top+6,1,bottom-top-8,'#358da2');
      rect(c,x,top+7,1,1,'#53a7ae');rect(c,x,bottom-3,1,2,'#56aaba');
      rect(c,x,bottom-1,1,2,'#a2b994');rect(c,x,bottom,1,2,'#536e48');
      rect(c,x,bottom+2,1,2,'#9ba954');
    }
    for(let x=-3;x<W;x+=6+Math.floor(rand()*6)){
      const y=121+bank(Math.max(0,x)), w=3+Math.floor(rand()*7);
      rect(c,x,y,w,2,'#819064');rect(c,x+1,y,w-2,1,'#a4a77b');
      rect(c,x+1,y+2,w-1,1,'#536958');
      if(rand()>.35){rect(c,x+2,150+bank(Math.max(0,x)),w,1,'#b4b68b');}
    }
    for(let j=0;j<260;j++){
      const x=Math.floor(rand()*W),y=125+bank(x)+Math.floor(rand()*24),w=2+Math.floor(rand()*8);
      rect(c,x,y,w,1,['#59acb8','#4396ae','#69bbbe','#2e829a'][j%4]);
      if(j%7===0)rect(c,x+w-1,y-1,3,1,'#82c8c4');
    }
    bridge(c,108);bridge(c,276);
    // Jagged forest margins frame the playable lawn.
    for (const flip of [false,true]) {
      c.save(); if(flip){c.translate(W,0);c.scale(-1,1);}
      for(let y=0;y<H;y++) {
        if(y>118 && y<153)continue;
        const edge=Math.round(10+3*Math.sin(y/7)+5*Math.cos(y/16));
        rect(c,0,y,edge+3,1,'#577e3a'); rect(c,0,y,edge,1,'#396239');
      }
      const trees=[];
      for(let y=-12;y<H+20;y+=8) {
        if(y>115 && y<161)continue;
        const x=-1+Math.round(rand()*10);
        trees.push([x,y,18+Math.floor(rand()*12)]);
        if(rand()>.3)trees.push([x+11+Math.round(rand()*8),y+5,15+Math.floor(rand()*13)]);
      }
      for(let j=0;j<9;j++){
        const x=22+Math.floor(rand()*48), y=j<4?Math.floor(rand()*12):H+Math.floor(rand()*8);
        trees.push([x,y,14+Math.floor(rand()*12)]);
      }
      for(let j=0;j<28;j++){
        const x=10+Math.floor(rand()*27),y=Math.floor(rand()*H);
        if(y<122||y>152)stone(c,x,y,.5+Math.floor(rand()*2)*.5);
      }
      for(const [x,y,h] of trees.sort((a,b)=>a[1]-b[1]))fir(c,x,y,h,rand()>.53);
      for(const [x,y,s] of [[6,121,1.3],[15,124,.7],[27,122,.8],[5,154,1.1],[21,151,.55]])stone(c,x,y,s);
      c.restore();
    }
    for(const flip of [false,true]) {
      c.save();if(flip){c.translate(W,0);c.scale(-1,1);}
      for(const [x,y] of [[22,24],[27,58],[20,108],[20,180],[33,239],[36,260],[54,2]])shrub(c,x,y,flip);
      ruin(c,36,101,flip);ruin(c,39,174,!flip);
      for(const [x,y] of [[23,80],[36,219],[21,8],[42,265]]) {
        rect(c,x,y,2,3,'#d4c997');rect(c,x-1,y-1,4,2,'#b65c51');rect(c,x,y-2,2,1,'#ea9575');
        rect(c,x+3,y+1,3,1,'#c87463');rect(c,x+4,y+2,1,2,'#c0bd8e');
      }
      pennant(c,61,57,'bot',flip);pennant(c,64,227,'player',flip);
      for(const [x,y] of [[72,25],[81,26],[77,27],[70,249],[81,247],[74,246]]) {
        rect(c,x,y,2,1,'#f6d582');rect(c,x+1,y-1,1,1,'#f6e1aa');
      }
      c.restore();
    }
    return canvas;
  }
  function brickwork(c,x,y,w,h,dark=false) {
    rect(c,x,y,w,h,dark?'#67766b':'#9ba89a');
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    for(let row=0; row<h;row+=4){
      for(let col=-(row%8?4:0);col<w;col+=8){
        const i=Math.abs(Math.floor((col+row*2)/4))%3;
        const tile=(dark?['#647666','#738477','#72816e']:['#b9bd9e','#b0b9a2','#a5b29d'])[i];
        rect(c,x+col,y+row,7,3,tile);
        rect(c,x+col,y+row,6,1,dark?'#87937f':'#c8cbb1');
      }
    }c.restore();
  }
  function crenels(c,x,y,count,step=5) {
    for(let i=0;i<count;i++){
      rect(c,x+i*step,y,4,6,ink);rect(c,x+i*step,y,3,4,'#c3c5a5');
      rect(c,x+i*step,y,3,1,'#e4dfb9');rect(c,x+i*step+2,y+2,1,3,'#849481');
    }
  }
  function crown(c,x,y,w=1){
    c.save();c.translate(x,y);c.scale(w,w);
    poly(c,[[-7,-4],[-4,-3],[-3,-1],[-1,-3],[0,-6],[2,-5],[2,-2],[4,-2],[7,-5],[7,2],[5,5],[-5,5],[-7,2]],'#6b4828');
    poly(c,[[-6,-3],[-3,0],[0,-4],[2,0],[6,-3],[5,2],[-5,2]],'#ffce61');
    rect(c,-5,2,10,2,'#d99b44');rect(c,-4,2,7,1,'#fff291');
    rect(c,-5,-2,1,2,'#fff5b7');rect(c,0,-3,1,2,'#fff5b7');rect(c,0,1,2,2,'#c77d33');
    c.restore();
  }
  function drawBanner(c,x,y,p){
    poly(c,[[x,y],[x+8,y],[x+8,y+9],[x+4,y+12],[x,y+9]],'#435344');
    poly(c,[[x,y],[x+7,y],[x+7,y+8],[x+4,y+10],[x,y+8]],p.mid);
    rect(c,x,y,1,8,p.light);rect(c,x+1,y,5,1,p.shine);rect(c,x+3,y+3,2,4,'#f3d37e');
    rect(c,x+2,y+4,4,2,'#f3d37e');
  }
  function drawTower(c,t,sec){
    const x=Math.round(t.x*W), y=Math.round(t.y*H), p=team[t.side]||team.player;
    c.save();c.translate(x,y);
    if(t.hp<=0){
      for(let i=0;i<6;i++)stone(c,(i%3)*7-8,Math.floor(i/3)*4-2,.67,false);
      rect(c,-4,-5,7,2,p.dark);rect(c,-4,-6,3,1,p.mid);c.restore();return;
    }
    if(t.king) {
      poly(c,[[-21,-1],[-16,-6],[17,-6],[27,3],[24,9],[3,15],[-16,11],[-22,6]],'#526e3b');
      poly(c,[[-21,-4],[-16,-8],[16,-8],[21,-4],[21,8],[16,11],[-17,11],[-21,7]],ink);
      brickwork(c,-19,-7,36,16);brickwork(c,14,-5,5,13,true);
      rect(c,-20,7,36,3,'#85927b');rect(c,-19,7,33,1,'#c2c2a0');
      // The central arched entrance and its portcullis.
      poly(c,[[-6,9],[-6,0],[-4,-3],[-2,-4],[2,-4],[5,-2],[6,0],[6,9]],'#75816f');
      poly(c,[[-4,9],[-4,1],[-2,-2],[2,-2],[4,1],[4,9]],'#334941');
      rect(c,-3,1,1,6,'#8a8064');rect(c,0,-1,1,8,'#8a8064');rect(c,3,1,1,6,'#6c6857');
      rect(c,-3,1,7,1,'#a19170');
      for(const k of [-1,1]){
        const xx=k*16;
        rect(c,xx-5,-14,10,21,ink);brickwork(c,xx-4,-13,8,19);rect(c,xx+2,-12,2,18,'#778773');
        rect(c,xx-5,4,10,3,'#b8bca0');rect(c,xx-5,6,10,1,'#7f8e78');
        rect(c,xx-1,-9,2,5,'#394c46');rect(c,xx-1,-9,1,3,'#e4b85c');
        poly(c,[[xx-7,-14],[xx-7,-16],[xx-4,-18],[xx-1,-24],[xx+1,-25],[xx+3,-19],[xx+7,-15],[xx+7,-13]],ink);
        poly(c,[[xx-6,-15],[xx-2,-20],[xx,-24],[xx+1,-21],[xx+1,-16],[xx+5,-15]],p.light);
        poly(c,[[xx,-22],[xx+2,-19],[xx+5,-16],[xx+5,-15],[xx,-15]],p.mid);
        rect(c,xx-6,-14,12,2,p.dark);rect(c,xx-5,-15,6,1,p.shine);
        rect(c,xx,-25,1,3,'#e9bd65');
      }
      rect(c,-11,-19,22,17,ink);brickwork(c,-10,-18,20,14);rect(c,7,-18,3,13,'#81907b');
      rect(c,-12,-15,24,3,'#727f6c');rect(c,-12,-16,24,2,'#c6c9aa');
      crenels(c,-12,-20,5);drawBanner(c,-4,-14,p);
      rect(c,-9,-26,18,8,'#314437');rect(c,-8,-25,16,6,p.dark);
      rect(c,-7,-24,14,4,p.mid);rect(c,-7,-24,11,1,p.light);
      crown(c,0,-28,1);
    }else{
      poly(c,[[-13,-1],[-9,-6],[8,-5],[17,0],[16,7],[6,11],[-10,9],[-15,5]],'#56733e');
      poly(c,[[-12,-5],[-8,-9],[8,-9],[12,-5],[12,6],[9,9],[-9,9],[-12,6]],ink);
      brickwork(c,-10,-6,19,12);brickwork(c,7,-5,4,11,true);
      rect(c,-11,5,22,3,'#929d84');rect(c,-10,5,18,1,'#c2c6a9');
      rect(c,-8,0,3,4,'#40564c');rect(c,6,0,2,4,'#3d5147');
      rect(c,-7,1,1,2,'#e0b56c');
      rect(c,-12,-13,24,9,ink);brickwork(c,-11,-12,22,7);
      rect(c,-12,-7,24,2,'#778674');rect(c,-12,-8,24,1,'#d3d4b8');
      crenels(c,-12,-14,5);
      // Low team-color hipped roof, with a bright ridge and slate eaves.
      poly(c,[[-13,-14],[-12,-17],[-8,-19],[-4,-25],[1,-27],[5,-25],[7,-21],[12,-17],[13,-14]],ink);
      poly(c,[[-11,-16],[-7,-20],[-3,-24],[1,-25],[4,-24],[7,-19],[11,-16]],p.mid);
      poly(c,[[-11,-16],[-7,-20],[-3,-24],[0,-25],[-1,-21],[-5,-17]],p.light);
      poly(c,[[2,-24],[4,-23],[7,-19],[10,-17],[6,-17]],p.dark);
      rect(c,-8,-18,4,1,p.shine);rect(c,-4,-22,3,1,p.shine);
      rect(c,-11,-16,22,1,p.light);rect(c,-11,-15,22,2,p.dark);
      drawBanner(c,-3,-8,p);
      rect(c,0,-29,1,4,'#734f36');rect(c,0,-29,2,1,'#f1cc79');
    }
    if(t.king) {
      const pole=t.side==='player'?8:-8, frame=Math.floor(sec*3)%2;
      rect(c,pole,-39,1,18,'#664c36');rect(c,pole,-39,1,1,'#ffe19b');
      poly(c,[[pole+1,-38],[pole+6,-38],[pole+10,-37+frame],[pole+13,-38+frame],[pole+11,-35+frame],[pole+13,-33+frame],[pole+8,-32+frame],[pole+5,-33],[pole+1,-33]],p.dark);
      poly(c,[[pole+1,-38],[pole+5,-38],[pole+9,-37+frame],[pole+12,-37+frame],[pole+9,-35+frame],[pole+6,-35],[pole+1,-34]],p.light);
      rect(c,pole+1,-38,3,1,p.shine);
    }
    // In-world health meters.
    const bw=t.king?23:17, by=t.king?13:11;
    rect(c,-Math.floor(bw/2)-1,by-1,bw+2,4,'#253d32');
    rect(c,-Math.floor(bw/2),by,bw,2,'#4e6552');
    rect(c,-Math.floor(bw/2),by,Math.max(1,Math.round((t.hp/t.maxHp)*bw)),2,p.bar);
    c.restore();
  }
  // Each letter is a palette index on a one-pixel sprite grid.
  const sprites={
    tung:{
      colors:{a:'#67412d',b:'#a2693d',c:'#cd9451',d:'#edbb72',e:'#fff1ab',f:'#2a292c'},
      rows:[
        '    aaaaa       ', '   adcccca     a', '   accccbba   ac',
        '   acffcffb   ad', '   aceeceeb   ac', '   accbccbb   ab',
        '  aacfffcbb  aa ', ' abacccccbbaab  ', ' abacbcccbabb   ',
        '  aacccbcbba    ', '   abbbbbba     ', '    aba aba     ',
        '   abba abba    ', '   aaaa aaaa    ']
    },
    tralalero:{
      colors:{a:'#233c4d',b:'#417a92',c:'#76a6b0',d:'#bae1d5',e:'#f9ebce',g:'#238ae5',h:'#65baff'},
      rows:[
        '        a       ', '       aca      ', '  aa  abbaa     ',
        '  acaaacccbaa   ', '  abbbccccccba  ', ' aabbbccaccdcba ',
        'aaabbcccaedddeaa', '  aabccdddeeaaa ', '   abddeeeaa    ',
        '    aaaaaaa     ', '    agga aga    ', '   aghhgaaghga  ',
        '   aeeea aeeea  ']
    },
    cappuccina:{
      colors:{a:'#543c3a',b:'#956947',c:'#e1b58b',d:'#ffe5b6',e:'#b95d81',g:'#ec94ac',h:'#ffcbcc',q:'#3c3033'},
      rows:[
        '     aaaaaa    ', '   aabcccbaa   ', '   adcbbccdaa  ',
        '   addccdddada ', '   adcqdqcdada ', '   addbcdddaa  ',
        '    accccca    ', '   aagddgaa    ', ' aadageegadaa  ',
        ' aa aghhgga aa ', '   aghhhgga    ', ' aaghggghhgaa  ',
        '  aaaaaaaa aa  ', '     ac ac     ', '    ahh aah    ']
    },
    bombardiro:{
      colors:{a:'#253d35',b:'#47653e',c:'#76924f',d:'#aec371',e:'#e8d494',g:'#b4b8aa',h:'#627b79',q:'#f9e89b'},
      rows:[
        '        aa      ', '     aa agaa    ', '   aaacaagha    ',
        '   abcdccghaaaa ', ' aaaacqaccdcdcca', 'agghbcccdccdccda',
        ' ahhbbccceeeeaa ', '  aabbbccaaa    ', '    aaghhgaa    ',
        '    agghaaa     ', '   agghaa       ', '   aaaa         ']
    },
    chimpanzini:{
      colors:{a:'#49402c',b:'#84772e',c:'#d4ae36',d:'#f1d45b',e:'#ffee92',g:'#956648',h:'#d99f68',q:'#322d28'},
      rows:[
        '        ab     ', '        aea    ', '     aaaada    ',
        '   aaggggda    ', '   ahgghhgda   ', '   aghqhqgda   ',
        '   aghhhhgaada ', '    agggga adda', '    adeedaaaca ',
        '   abdeedcaa   ', '  abadecdca    ', ' aaaacddca     ',
        '     agaga     ', '    agh agha   ']
    },
    lirili:{
      colors:{a:'#28493d',b:'#397054',c:'#59986c',d:'#94bb76',e:'#e9d8a2',g:'#b68555',h:'#3b4a42'},
      rows:[
        '        aa      ', '      aacca     ', '  aa  accdca    ',
        ' adca accccaa   ', ' accaaccddccaa  ', '  abbbccbdcdcda ',
        '   abcccdbcdhda ', '  abcccdcccceca ', '  abcbdccdcacca ',
        '  abbbccccaccca ', '   abcabcaaaccaa', '   aga aga  aaa ',
        '  agga agga     ', '  aaaa aaaa     ']
    },
    brr:{
      colors:{a:'#334236',b:'#665138',c:'#936b45',d:'#b68b53',e:'#527747',g:'#739e50',h:'#a4be5c',q:'#f7ce6b'},
      rows:[
        '     aa  a     ', '  aaaggagaaa   ', ' aeehgggggha   ',
        ' aaegchdcegaaa ', '  aacqcqcceega ', '  abccbccca ga ',
        ' aaacdddcbaa   ', 'acbabbbccbaca  ', 'acaaccdccaaaca ',
        'adabcccccbaada ', 'aa abbccba  aa ', '  abcbabca     ',
        '  acba acba    ', ' aadda acdda   ']
    },
    espresso:{
      colors:{a:'#252c38',b:'#554643',c:'#a17554',d:'#dcb781',e:'#df5354',g:'#f48370',h:'#bfd3c7',q:'#fff0c7'},
      rows:[
        '       aaa       ', '     aaccbaa     ', '    adcccbdda    ',
        '    aeeeeeeaeaa  ', '    agqaaqaaggeaa', '    abbbbcba  aaa',
        '    acccbdaa   ah', '     abccba   ah ',
        '   aaabeebaaaaa  ', '   abbbbbaabba   ', '    abbeba aa    ',
        '    aaaaaaa      ', '    aba  aba     ', '   abba  abba    ']
    }
  };
  const spriteCache=new Map();
  function sprite(type){
    if(spriteCache.has(type))return spriteCache.get(type);
    const data=sprites[type]||sprites.tung;
    const c=document.createElement('canvas');
    c.width=Math.max(...data.rows.map(s=>s.length)); c.height=data.rows.length;
    const g=c.getContext('2d');
    data.rows.forEach((s,y)=>[...s].forEach((key,x)=>{if(data.colors[key])rect(g,x,y,1,1,data.colors[key]);}));
    spriteCache.set(type,c);return c;
  }
  function unit(c,u,sec){
    const p=team[u.side]||team.player, x=Math.round(u.x*W), y=Math.round(u.y*H);
    const im=sprite(u.type), wobble=Math.floor(sec*5+(x+y)*.03)%2;
    const motion=u.attackFlash>0?1:0, facing=u.side==='player'?-1:1;
    rect(c,x-5,y+1,11,2,'#496343');rect(c,x-3,y+3,7,1,p.dark);
    rect(c,x-4,y+2,9,1,p.light);
    c.drawImage(im,x-Math.floor(im.width/2),y-im.height+2-wobble+motion*facing);
    if(u.attackFlash>.05){rect(c,x+6,y-8+facing*2,2,2,'#ffe992');rect(c,x+8,y-10+facing*2,1,1,'#ffecb3');}
    if(u.hp<u.maxHp){
      rect(c,x-5,y-im.height-3,10,3,'#30443b');rect(c,x-4,y-im.height-2,Math.max(1,Math.round(8*u.hp/u.maxHp)),1,p.bar);
    }
  }
  const towers=new Map();
  function towerArt(c,t,sec){
    const broken=t.hp<=0;
    const key=[t.side,!!t.king,broken,t.king?Math.floor(sec*3)%2:0].join('/');
    if(!towers.has(key)){
      const sprite=document.createElement('canvas');sprite.width=68;sprite.height=66;
      const g=sprite.getContext('2d');
      g.translate(32,44);
      // The health meter is added live below the cached building art.
      drawTower(g,{...t,x:0,y:0,hp:broken?0:1,maxHp:1},sec);
      if(!broken){const by=t.king?13:11; g.clearRect(-13,by-1,27,4);}
      towers.set(key,sprite);
    }
    const x=Math.round(t.x*W),y=Math.round(t.y*H)+(t.king&&t.side==='bot'?8:0);
    c.drawImage(towers.get(key),x-32,y-44);
    if(!broken){
      const bw=t.king?23:17, by=y+(t.king?13:11), left=x-Math.floor(bw/2);
      rect(c,left-1,by-1,bw+2,4,'#253d32');rect(c,left,by,bw,2,'#4e6552');
      rect(c,left,by,Math.max(1,Math.round(bw*t.hp/t.maxHp)),2,team[t.side].bar);
    }
  }
  function effect(c,e){
    const x=Math.round(e.x*W),y=Math.round(e.y*H)-3;
    const r=1-Math.max(0,Math.min(1,e.life/(e.maxLife||1)));
    const big=e.kind==='collapse'||e.kind==='blast';
    const radius=(big?4:2)+r*(big?18:8), n=big?10:6;
    const p=team[e.side]||team.player;
    const color=e.kind==='spawn'?p.shine:e.kind==='defeat'?'#ddd1a5':r<.6?'#fff5b4':'#e5ad64';
    for(let i=0;i<n;i++){
      const a=i*6.283/n+.2, dx=Math.round(Math.cos(a)*radius),dy=Math.round(Math.sin(a)*radius*.75);
      rect(c,x+dx,y+dy,big&&r<.65?3:2,r<.65?2:1,color);
    }
    if(big&&r<.42){
      rect(c,x-3,y-4,6,8,'#ffcf6a');rect(c,x-5,y-2,10,4,'#fff2a1');
    }
  }
  function pointer(c,state,v,sec){
    if(!v||v.selected==null||v.selected===false||!v.hover)return;
    const spot=window.BrainrotGame.previewDeployment(state,v.selected,v.hover.x,v.hover.y);
    if(!spot)return;
    const x=Math.round(spot.x*W), y=Math.round(spot.y*H), r=6+Math.floor(sec*3)%2;
    for(const s of [-1,1])for(const t of [-1,1]){
      rect(c,x+(s<0?-r:r-2),y+t*r,3,1,'#e1ff9d');
      rect(c,x+s*r,y+(t<0?-r:r-2),1,3,'#e1ff9d');
    }
    rect(c,x-1,y,3,1,'#d7f698');rect(c,x,y-1,1,3,'#d7f698');
  }
  let ground;
  window.ArenaArt={width:W,height:H,draw(c,state,view={}){
    ground ||= terrain();
    c.save();c.imageSmoothingEnabled=false;c.drawImage(ground,0,0);
    const sec=Number(state.elapsed)||0;
    for(let i=0;i<27;i++){
      const x=Math.floor((i*37+sec*(i%3+2))%W);
      if(Math.abs(x-108)<19||Math.abs(x-276)<19)continue;
      const y=128+(i*11)%16+bank(x);
      rect(c,x,y,2+i%4,1,i%4?'#5ab0b9':'#8ad1ce');
    }
    const layers=[
      ...(state.towers||[]).map(t=>({y:t.y,draw:()=>towerArt(c,t,sec)})),
      ...(state.units||[]).map(u=>({y:u.y,draw:()=>unit(c,u,sec)}))
    ];
    layers.sort((a,b)=>a.y-b.y);for(const l of layers)l.draw();
    for(const b of state.projectiles||[]){
      const t=Math.max(0,Math.min(1,b.progress||0));
      const x=Math.round((b.x+(b.tx-b.x)*t)*W), y=Math.round((b.y+(b.ty-b.y)*t)*H)-6;
      rect(c,x-2,y-2,4,4,'#594e3c');rect(c,x-1,y-1,3,2,'#ffd85d');rect(c,x,y-1,2,1,'#fff6bb');
    }
    for(const e of state.effects||[])effect(c,e);
    pointer(c,state,view,sec); c.restore();
  }};
})();
