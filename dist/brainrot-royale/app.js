(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const icons = {
    swords: 'M1 1h3v1h2v2h2v2h2v2H8v2H6V8H4V6H2V4H1zM15 1h-3v1h-2v2H8v2H6v2H4v2H2V8H0v3h2v2H0v2h2v-2h2v2h2v-2H4v-2h2v-1h2V8h2V6h2V4h2V3h1zM10 8h2v2h2V8h2v3h-2v2h2v2h-2v-2h-2v2h-2v-2h2v-2h-2z',
    cards: 'M1 4h2v8h7v2H1zM4 1h10v2h1v9H5V2H4zm3 2v7h6V3z',
    volume: 'M1 6h3l4-4h2v12H8l-4-4H1zM11 5h2v6h-2zM13 2h2v3h1v6h-1v3h-2v-3h1V5h-1z',
    mute: 'M1 6h3l4-4h2v12H8l-4-4H1zM11 5h2v2h1V5h2v2h-1v2h1v2h-2V9h-1v2h-2V9h1V7h-1z',
    help: 'M4 1h8v1h2v2h1v8h-1v2h-2v1H4v-1H2v-2H1V4h1V2h2zm0 2v1H3v8h1v1h8v-1h1V4h-1V3zm1 2h5v1h1v2h-1v1H8v1H6V8h2V7h1V6H7v1H5zm1 6h2v2H6z',
    bot: 'M7 0h2v3h4v2h2v7h-2v2H3v-2H1V5h2V3h4zM4 6v3h3V6zm5 0v3h3V6zm-4 5v1h6v-1z',
    down: 'M2 5h3v2h2v2h2V7h2V5h3v2h-2v2h-2v2H9v2H7v-2H6V9H4V7H2z',
    crown: 'M0 3h3v2h2v2h1V5h1V2h2v3h1v2h1V5h2V3h3v8H0zm2 10h12v2H2z',
    clock: 'M5 0h6v2h2v1h1v2h2v6h-2v2h-1v1h-2v2H5v-2H3v-1H2v-2H0V5h2V3h1V2h2zm0 3v1H4v1H3v6h1v1h1v1h6v-1h1v-1h1V5h-1V4h-1V3zm2 1h2v4h3v2H7z',
    map: 'M0 4h2V3h3V2h2v1h3v1h2V3h2V2h2v11h-2v1h-3v1H9v-1H6v-1H4v1H2v1H0zm2 2v6l3-1V4zm5-1v6l3 1V6zm5 1v6l2-1V5z',
    drop: 'M7 0h2v3h2v3h2v2h1v5h-2v2H4v-2H2V8h1V6h2V3h2zm-2 9v3h2V9z',
    cycle: 'M3 2h7V0l5 4-5 4V5H4v3H1V5h2zm10 12H6v2l-5-4 5-4v3h6V8h3v3h-2z',
    gamepad: 'M3 3h10v1h2v3h1v6h-3v-1h-2v-2H5v2H3v1H0V7h1V4h2zm1 2v2H2v1h2v2h1V8h2V7H5V5zm8 1v2h2V6zm-3 2v2h2V8z',
    mouse: 'M5 0h6v2h2v2h1v8h-1v2h-2v2H5v-2H3v-2H2V4h1V2h2zm0 3v1H4v7h1v2h6v-2h1V4h-1V3H9v4H7V3z',
    pause: 'M3 2h4v12H3zm6 0h4v12H9z',
    play: 'M4 1h2v1h2v2h2v1h2v2h2v2h-2v2h-2v1H8v2H6v1H4z',
    close: 'M2 2h2v2h2v2h4V4h2V2h2v2h-2v2h-2v4h2v2h2v2h-2v-2h-2v-2H6v2H4v2H2v-2h2v-2h2V6H4V4H2z'
  };
  function icon(name) {
    return '<svg class="pix" viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="' + icons[name] + '"/></svg>';
  }
  document.querySelectorAll('[data-icon]').forEach(node => { node.outerHTML = icon(node.dataset.icon); });
  const G = window.BrainrotGame;
  const cards = new Map(G.CARDS.map(card => [card.id, card]));
  const canvas = $('arena'), ctx = canvas.getContext('2d');
  const colors = { tung:'#db9b4a', tralalero:'#39b5d7', bombardiro:'#a6c668', cappuccina:'#d699c8', chimpanzini:'#e3c765', lirili:'#77b89b', brr:'#7fb16a', espresso:'#bd9272' };
  const handButtons = [];
  let state = G.newMatch();
  let selected = null, hover = null, paused = false, screen = 'battle', guideOpen = false;
  let previousTime = 0, lastDraw = 0, ambientTime = 0, lastUi = '', noticeUntil = 0, lastSound = 0;
  let audio, sound = true;
  try {sound = localStorage.getItem('brainrot-royale-sound') !== 'off';} catch {}
  function updateSoundButton() {
    $('sound').innerHTML = icon(sound ? 'volume' : 'mute');
    $('sound').title = $('sound').ariaLabel = sound ? 'Mute sound' : 'Enable sound';
    $('sound').setAttribute('aria-pressed',String(sound));
  }
  function tone(pitch, duration = .07, wave = 'square', volume = .035, endPitch = pitch) {
    if (!sound) return;
    try {
      const Synth = window.AudioContext || window.webkitAudioContext;
      audio ||= new Synth();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      const osc = audio.createOscillator(), gain = audio.createGain(), now = audio.currentTime;
      osc.type = wave; osc.frequency.setValueAtTime(pitch,now); osc.frequency.exponentialRampToValueAtTime(endPitch,now+duration);
      gain.gain.setValueAtTime(.0001,now); gain.gain.exponentialRampToValueAtTime(volume,now+.009);
      gain.gain.exponentialRampToValueAtTime(.0001,now+duration);osc.connect(gain);gain.connect(audio.destination);osc.start(now);osc.stop(now+duration+.01);
    } catch {}
  }
  function portrait(canvas, id) { window.CardArt.draw(canvas.getContext('2d'),id); }
  document.querySelectorAll('[data-portrait]').forEach(c => portrait(c,c.dataset.portrait));
  for (let i=0;i<4;i++) {
    const button = document.createElement('button');
    button.className = 'card';
    button.innerHTML = '<canvas class="art" width="96" height="60" aria-hidden="true"></canvas><span class="cost"></span><span class="card-key">'+(i+1)+'</span><span class="card-foot"><span class="card-name"></span><span class="card-role"></span></span>';
    button.addEventListener('click',() => choose(i));
    $('hand').append(button);handButtons.push(button);
  }
  const meterPips = Array.from({length:10},() => $('elixir-meter').appendChild(document.createElement('span')));
  for (const card of cards.values()) {
    const item = document.createElement('article');item.className='collection-card panel';
    item.innerHTML = '<div class="collection-art"><canvas width="96" height="60" aria-hidden="true"></canvas><span class="cost">'+card.cost+'</span></div><section><span class="micro">'+card.role.toUpperCase()+'</span><h2>'+card.name+'</h2><p>'+card.description+'</p></section>';
    portrait(item.querySelector('canvas'),card.id);$('roster').append(item);
  }
  function notice(message, ms=2200) {
    $('field-notice').textContent = message;$('field-notice').hidden = false;noticeUntil = performance.now()+ms;
  }
  function clearNotice() { $('field-notice').hidden = true; noticeUntil = 0; }
  function choose(index) {
    if (paused || state.phase === 'ended' || screen !== 'battle' || guideOpen) return;
    const c = cards.get(state.hand[index]);
    if (Math.floor(state.elixir + 1e-8) < c.cost) {
      selected = null;
      syncUi();
      notice('Need '+c.cost+' elixir for '+c.name+'.');
      tone(130,.1,'triangle');
      return;
    }
    selected = selected === index ? null : index;
    if (selected !== null) {
      tone(420+index*50,.07,'triangle');
      notice('Deploy '+c.name+' on your half.',2600);
    } else {clearNotice();}
    syncUi();
  }
  function deploy(x,y) {
    if (paused || guideOpen || state.phase==='ended') return;
    if (selected === null) { notice('Select a card from your hand.'); return; }
    if (state.phase==='ready' && y>.54) {G.start(state);}
    const result = G.deploy(state,selected,x,y);
    if (!result.ok) {notice(y<=.54 ? 'Deploy below the river on your half.' : result.reason);tone(120,.07,'triangle');return;}
    selected = null;clearNotice();tone(250,.14,'square',.028,530);syncUi();
  }
  function startRound() {
    if (state.phase==='ended') { state=G.newMatch($('difficulty').value);selected=null; }
    paused=false;G.start(state);tone(250,.23,'square',.035,620);
    notice(selected===null ? 'Pick a card, then a spot below the river.' : 'Pick a spot below the river to deploy.',3250);
    previousTime=performance.now();syncUi();
  }
  function battleAction() {
    if (screen!=='battle' || guideOpen) return;
    if (state.phase !== 'playing') { startRound(); return; }
    paused=!paused;previousTime=performance.now();clearNotice();tone(paused?180:360,.09,'triangle');syncUi();
  }
  function syncUi() {
    const n = Math.floor(state.elixir+1e-8), sec = Math.ceil(state.remaining);
    const signature = [n,sec,state.phase,state.result,paused,selected,state.hand.join(),state.playerCrowns,state.botCrowns].join('|');
    if (signature===lastUi) return;lastUi=signature;
    $('clock').textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
    $('clock').closest('.clock').classList.toggle('urgent',sec<=30);
    $('your-score').textContent=state.playerCrowns;$('bot-score').textContent=state.botCrowns;
    $('elixir').textContent=n;$('elixir-meter').setAttribute('aria-valuenow',String(n));
    meterPips.forEach((s,i)=>s.classList.toggle('filled',i<n));
    handButtons.forEach((b,i)=>{
      const c=cards.get(state.hand[i]);
      if (b.dataset.id!==c.id) {
        b.dataset.id=c.id;b.style.setProperty('--card-color',colors[c.id]);b.querySelector('.card-name').textContent=c.name;b.querySelector('.card-role').textContent=c.role;b.querySelector('.cost').textContent=c.cost;
        portrait(b.querySelector('canvas'),c.id);b.title=c.name+' · '+c.role+' · '+c.description;
        b.setAttribute('aria-label',(i+1)+'. '+c.name+', '+c.cost+' elixir, '+c.role);
      }
      b.classList.toggle('selected',selected===i);b.setAttribute('aria-pressed',String(selected===i));
      b.classList.toggle('low',n<c.cost);b.disabled=paused||state.phase==='ended';
    });
    const next=cards.get(state.queue[0]);
    if ($('next-portrait').dataset.id!==next.id) {portrait($('next-portrait'),next.id);$('next-portrait').dataset.id=next.id;$('next-name').textContent=next.name;}
    $('difficulty').disabled=state.phase==='playing';
    const live=state.phase==='playing'&&!paused, ended=state.phase==='ended';
    $('match-status').textContent = ended?'Match complete':paused?'Paused':live?(sec<=60?'Double elixir':'In battle'):'Ready to battle';
    $('match-status').parentElement.classList.toggle('live',live);
    const action = ended?'Battle again':paused?'Resume battle':live?'Pause battle':'Start battle';
    const button=$('battle-action');
    if(button.dataset.action!==action){
      button.innerHTML=icon(ended?'cycle':live?'pause':paused?'play':'swords')+'<span>'+action+'</span><kbd>SPACE</kbd>';
      button.dataset.action=action;button.classList.toggle('secondary',live);
    }
    $('field-overlay').hidden=!(ended||paused);$('leave-match').hidden=!paused;
    if(ended||paused) {
      $('field-overlay').querySelector('.overlay-card > .pix').outerHTML=icon(ended?'crown':'pause');
      $('overlay-title').textContent=ended?({win:'Victory!',loss:'Defeat',draw:'Draw game'}[state.result]):'Paused';
      let summary='Your troops are holding position.';
      if (ended) {
        const destroyed=state.towers.find(t=>t.king&&t.hp<=0);
        summary=destroyed?(destroyed.side==='bot'?'You destroyed the enemy crown tower.':'The bot destroyed your crown tower.'):
          (state.playerCrowns===state.botCrowns ? (state.result==='draw'?'Crowns and tower health are tied.':'Tower damage decided the tie.') : 'The match was decided by crowns.');
        summary+=' '+state.playerCrowns+' – '+state.botCrowns;
      }
      $('overlay-text').textContent=summary;$('overlay-action').textContent=action;
    }
  }
  function showScreen(target) {
    if(screen===target)return;
    screen=target;
    if(target==='collection' && state.phase==='playing'){paused=true;clearNotice();}
    const battle=target==='battle';$('battle').hidden=!battle;$('collection').hidden=battle;$('difficulty-label').hidden=!battle;
    $('page-title').textContent=battle?'Battle Arena':'Card Collection';$('mode-label').textContent=battle?'BOT MATCH':'YOUR DECK';
    document.title='Brainrot Royale · '+$('page-title').textContent;
    for(const [id,active] of [['battle-tab',battle],['collection-tab',!battle]]){
      $(id).classList.toggle('active',active);if(active)$(id).setAttribute('aria-current','page');else $(id).removeAttribute('aria-current');
    }
    syncUi();
  }
  function pointer(e) {const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};}
  canvas.addEventListener('pointermove',e=>{hover=pointer(e);});
  canvas.addEventListener('pointerleave',()=>{hover=null;});
  canvas.addEventListener('click',e=>{const p=pointer(e);deploy(p.x,p.y);});
  $('battle-action').onclick=battleAction;$('overlay-action').onclick=battleAction;
  $('leave-match').onclick=()=>{state=G.newMatch($('difficulty').value);selected=null;paused=false;clearNotice();lastUi='';syncUi();$('battle-action').focus();};
  $('difficulty').onchange=()=>{if(state.phase==='playing')return;state=G.newMatch($('difficulty').value);selected=null;paused=false;clearNotice();lastUi='';syncUi();};
  $('battle-tab').onclick=()=>showScreen('battle');$('collection-tab').onclick=()=>showScreen('collection');
  document.querySelector('.brand').onclick=e=>{e.preventDefault();showScreen('battle');};
  $('sound').onclick=()=>{sound=!sound;try{localStorage.setItem('brainrot-royale-sound',sound?'on':'off');}catch{} updateSoundButton();if(sound)tone(440,.1,'triangle');};
  $('help').onclick=()=>{guideOpen=true;$('guide').showModal();};
  $('guide').addEventListener('close',()=>{guideOpen=false;previousTime=performance.now();});
  $('guide').addEventListener('click',e=>{if(e.target===$('guide')){const r=$('guide').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('guide').close();}});
  $('close-help').onclick=$('guide-done').onclick=()=>$('guide').close();
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||guideOpen||screen!=='battle'||e.target.tagName==='SELECT')return;
    if(/^[1-4]$/.test(e.key)){e.preventDefault();choose(Number(e.key)-1);}
    else if(e.code==='Space'){
      if(e.target.closest('button,a')&&!e.target.closest('#hand,#battle-action,#overlay-action'))return;
      e.preventDefault();battleAction();
    } else if(e.code==='KeyA'||e.code==='KeyD'){e.preventDefault();deploy(e.code==='KeyA'?.28:.72,.66);}
    else if(e.key==='Escape'){
      if(selected!==null){selected=null;clearNotice();syncUi();}else if(state.phase==='playing')battleAction();
    }
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&state.phase==='playing'){paused=true;clearNotice();syncUi();}
    previousTime=performance.now();
  });
  function frame(time) {
    const dt=previousTime?Math.min(.15,(time-previousTime)/1000):0;previousTime=time;
    if(screen==='battle' && !document.hidden){
      if(state.phase==='playing'&&!paused&&!guideOpen){
        const before=state.remaining, crowns=state.playerCrowns+state.botCrowns;
        G.step(state,dt);
        if(state.phase==='ended'){clearNotice();tone(state.result==='win'?330:220,.4,'triangle',.1,state.result==='win'?880:98);}
        else if(before>60&&state.remaining<=60){notice('Double elixir!',2700);tone(330,.22,'square',.025,660);}
        else if(crowns<state.playerCrowns+state.botCrowns){tone(600,.22,'triangle',.08,170);}
        else if(time-lastSound>420 && state.effects.some(e=>e.kind==='hit'||e.kind==='blast')){tone(95,.055,'triangle',.04,48);lastSound=time;}
        syncUi();
      }
      if(state.phase==='ready'&&!guideOpen){ambientTime+=dt;}
      if(time-lastDraw>32){window.ArenaArt.draw(ctx,state.phase==='ready'?{...state,elapsed:ambientTime}:state,{selected,hover});lastDraw=time;}
      if(noticeUntil && time>noticeUntil)clearNotice();
    }
    requestAnimationFrame(frame);
  }
  updateSoundButton();syncUi();window.ArenaArt.draw(ctx,state,{});requestAnimationFrame(frame);
})();
