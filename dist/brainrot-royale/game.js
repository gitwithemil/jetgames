(() => {
  'use strict';

  const CARDS = [
    { id: 'tung', name: 'Tung Tung Sahur', cost: 3, role: 'Brawler', description: 'A sturdy frontliner with a heavy wooden club.' },
    { id: 'tralalero', name: 'Tralalero Tralala', cost: 4, role: 'Runner', description: 'A sneaker shark that charges for bonus damage after a long run.' },
    { id: 'bombardiro', name: 'Bombardiro Crocodilo', cost: 5, role: 'Flying Bomber', description: 'Flies over the river and carpet-bombs groups of enemies.' },
    { id: 'cappuccina', name: 'Ballerina Cappuccina', cost: 3, role: 'Ranged', description: 'Fires quick volleys at ground and flying enemies from behind your frontline.' },
    { id: 'chimpanzini', name: 'Chimpanzini Bananini', cost: 2, role: 'Swarm', description: 'Three banana chimps pelt ground and flying foes.' },
    { id: 'lirili', name: 'Lirili Larila', cost: 5, role: 'Siege', description: 'A cactus elephant that ignores troops and stomps straight toward towers.' },
    { id: 'brr', name: 'Brr Brr Patapim', cost: 4, role: 'Tank', description: 'A hulking forest guardian whose stomp hits nearby ground troops.' },
    { id: 'espresso', name: 'Cappuccino Assassino', cost: 2, role: 'Assassin', description: 'A swift espresso ninja that slips into close range for a flurry of strikes.' }
  ];
  const stats = {
    tung:       { hp: 580, damage: 76, delay: 0.94, range: 0.031, speed: 0.086 },
    tralalero:  { hp: 530, damage: 67, delay: 0.82, range: 0.031, speed: 0.127, charge: 84 },
    bombardiro: { hp: 530, damage: 94, delay: 1.53, range: 0.156, speed: 0.074, flying: true, splash: 0.091, missile: true },
    cappuccina: { hp: 330, damage: 49, delay: 0.69, range: 0.205, speed: 0.094, antiAir: true, missile: true },
    chimpanzini:{ hp: 104, damage: 22, delay: 0.81, range: 0.12, speed: 0.103, antiAir: true, missile: true, group: 3 },
    lirili:     { hp: 1090, damage: 118, delay: 1.37, range: 0.036, speed: 0.070, siege: true },
    brr:        { hp: 765, damage: 81, delay: 1.23, range: 0.041, speed: 0.073, splash: 0.081 },
    espresso:   { hp: 274, damage: 50, delay: 0.53, range: 0.027, speed: 0.142 }
  };
  const cardsById = Object.fromEntries(CARDS.map(card => [card.id, card]));
  const laneX = [0.28, 0.72];
  const arenaAspect = 384 / 272;
  const roundLength = 180;
  const crownHp = 1850;
  const towerHp = 1150;
  const difficultySettings = {
    easy:   { reaction: 3.40, jitter: 2.20, awareness: 0.73, error: 0.64 },
    normal: { reaction: 1.20, jitter: 0.90, awareness: 0.43, error: 0.17 },
    hard:   { reaction: 0.66, jitter: 0.52, awareness: 0.30, error: 0.05 }
  };

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function range(a, b) {
    return Math.hypot((a.x - b.x) * arenaAspect, a.y - b.y);
  }

  function random(state) {
    state.seed = (Math.imul(state.seed, 1664525) + 1013904223) >>> 0;
    return state.seed / 4294967296;
  }

  function makeTowers(side) {
    return [0, 1, 2].map(index => {
      const king = index === 2;
      const maxHp = king ? crownHp : towerHp;
      const y = king ? 0.125 : 0.225;
      return {
        id: side + '-' + index, side, king, lane: index, hp: maxHp, maxHp,
        x: king ? 0.5 : laneX[index], y: side === 'bot' ? y : 1 - y,
        radius: king ? 0.063 : 0.046, cooldown: 0.25, attackFlash: 0, targetId: null
      };
    });
  }

  function newMatch(difficulty = 'normal') {
    const ids = CARDS.map(card => card.id);
    const state = {
      difficulty: Object.hasOwn(difficultySettings, difficulty) ? difficulty : 'normal',
      phase: 'ready', result: null, playerCrowns: 0, botCrowns: 0, elapsed: 0, remaining: roundLength,
      maxElixir: 10, elixir: 6, botElixir: 6, hand: ids.slice(0, 4), queue: ids.slice(4),
      botHand: [], botQueue: [], botThink: 0, pushLane: 0, nextId: 1,
      seed: (Math.random() * 4294967296) >>> 0, towers: [...makeTowers('bot'), ...makeTowers('player')],
      units: [], projectiles: [], effects: []
    };
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(random(state) * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    state.botHand = ids.slice(0, 4);
    state.botQueue = ids.slice(4);
    state.pushLane = Math.floor(random(state) * 2);
    state.botThink = (state.difficulty === 'easy' ? 4.5 : 1.4) + random(state) * 1.4;
    return state;
  }

  function start(state) {
    if (state.phase === 'ready') state.phase = 'playing';
  }

  function effect(state, kind, object, seconds) {
    state.effects.push({ x: object.x, y: object.y, side: object.side, kind, life: seconds, maxLife: seconds });
  }

  function spawnPosition(state, id, x, y) {
    const radius = id === 'lirili' || id === 'brr' ? 0.023 : 0.017;
    const position = { x: clamp(x, 0.045, 0.955), y: clamp(y, 0.045, 0.955), radius };
    // Place ground units beside a tower if the player tapped its roof.
    if (!stats[id].flying) {
      for (const tower of state.towers) {
        if (tower.hp > 0 && range(position, tower) < tower.radius + radius) {
          position.x = tower.x + (position.x < tower.x ? -1 : 1) * (tower.radius + radius + 0.005) / arenaAspect;
        }
      }
    }
    return position;
  }

  function placementError(side, x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > 1 || y < 0 || y > 1) {
      return 'Choose a spot inside the arena.';
    }
    if (side === 'player' ? y <= 0.54 : y >= 0.46) return 'Deploy on your side of the river.';
    return null;
  }

  function previewDeployment(state, handIndex, x, y) {
    const id = state.hand[handIndex];
    if (!id || placementError('player', x, y)) return null;
    return spawnPosition(state, id, x, y);
  }

  function placeUnit(state, id, side, x, y, lane) {
    const unitStats = stats[id];
    const unit = {
      id: state.nextId++, type: id, side, lane, ...spawnPosition(state, id, x, y),
      hp: unitStats.hp, maxHp: unitStats.hp, facing: side === 'player' ? -1 : 1,
      targetId: null, cooldown: 0.32, attackFlash: 0, run: 0, summon: 0.23
    };
    state.units.push(unit);
    effect(state, 'spawn', unit, 0.40);
  }

  function playCard(state, side, index, x, y) {
    const isPlayer = side === 'player';
    const hand = isPlayer ? state.hand : state.botHand;
    const queue = isPlayer ? state.queue : state.botQueue;
    const energy = isPlayer ? 'elixir' : 'botElixir';
    if (state.phase !== 'playing') return { ok: false, reason: 'Start a battle first.' };
    if (!Number.isInteger(index) || index < 0 || index >= hand.length) return { ok: false, reason: 'Select a card.' };
    const error = placementError(side, x, y);
    if (error) return { ok: false, reason: error };
    const id = hand[index];
    const card = cardsById[id];
    if (state[energy] + 1e-8 < card.cost) return { ok: false, reason: 'Need ' + card.cost + ' elixir.' };
    state[energy] = Math.max(0, state[energy] - card.cost);
    const lane = x < 0.5 ? 0 : 1;
    placeUnit(state, id, side, x, y, lane);
    if (stats[id].group === 3) {
      const behind = isPlayer ? 0.03 : -0.03;
      placeUnit(state, id, side, x - 0.032, y + behind, lane);
      placeUnit(state, id, side, x + 0.032, y + behind, lane);
    }
    hand[index] = queue.shift();
    queue.push(id);
    return { ok: true };
  }

  function deploy(state, handIndex, x, y) {
    return playCard(state, 'player', handIndex, x, y);
  }

  function scoreBotCard(id, enemy, allies) {
    const card = cardsById[id];
    const spec = stats[id];
    let score = card.cost * 0.13;
    if (enemy.length) {
      if (spec.siege) score -= 2.5;
      if (spec.antiAir && enemy.some(unit => stats[unit.type].flying)) score += 4;
      if (spec.splash && enemy.length > 1) score += 1.65;
      if (spec.group && enemy.some(unit => stats[unit.type].siege)) score += 1.5;
      if (spec.flying && enemy.every(unit => !stats[unit.type].antiAir)) score += 1.1;
      if (spec.hp > 500 && enemy.some(unit => stats[unit.type].range > 0.1)) score += 0.6;
    }
    if (allies.some(unit => stats[unit.type].hp > 500) && spec.missile) score += 1.0;
    if (!enemy.length && !allies.length && (spec.siege || spec.hp > 500)) score += 0.9;
    return score;
  }

  function botTurn(state) {
    const settings = difficultySettings[state.difficulty];
    state.botThink = settings.reaction + random(state) * settings.jitter;
    const incoming = [[], []];
    const allies = [[], []];
    for (const unit of state.units) {
      if (unit.hp <= 0) continue;
      if (unit.side === 'bot') allies[unit.lane].push(unit);
      else if (unit.y < 1 - settings.awareness + 0.16) incoming[unit.lane].push(unit);
    }
    function threat(lane) {
      let force = incoming[lane].reduce((sum, unit) => sum + (0.25 + unit.hp / 450) * (1.3 - unit.y), 0);
      force -= allies[lane].filter(unit => unit.y < 0.57).reduce((sum, unit) => sum + unit.hp / 850, 0);
      return force;
    }
    const threats = [threat(0), threat(1)];
    const defending = Math.max(...threats) > 0.45;
    let lane = state.pushLane;
    if (defending) lane = threats[0] > threats[1] ? 0 : 1;
    else if (random(state) < 0.19) lane = 1 - lane;
    const hand = state.botHand;
    const affordable = hand.map((id, index) => ({ id, index })).filter(({ id }) => cardsById[id].cost <= state.botElixir);
    if (!affordable.length) return;
    if (!defending && state.botElixir < (state.elapsed < 8 ? 5 : 6.5) && allies[lane].length === 0) return;
    let best = affordable[0], bestScore = -Infinity;
    const careless = random(state) < settings.error;
    for (const option of affordable) {
      const score = random(state) * 1.7 + (careless ? 0 : scoreBotCard(option.id, incoming[lane], allies[lane]));
      if (score > bestScore) { bestScore = score; best = option; }
    }
    const spec = stats[best.id];
    const x = laneX[lane] + (random(state) - 0.5) * 0.115;
    let y = 0.26 + random(state) * 0.15;
    if (defending) {
      const leaderY = Math.min(...incoming[lane].map(unit => unit.y));
      y = clamp(leaderY - (spec.missile ? 0.17 : 0.05), 0.11, 0.425);
    } else if (spec.siege || spec.hp > 650) {
      y = 0.21 + random(state) * 0.10;
    }
    playCard(state, 'bot', best.index, x, y);
    if (state.difficulty === 'easy') state.botThink += 2.4;
    state.pushLane = lane;
  }

  function finish(state, result) {
    state.phase = 'ended';
    state.result = result;
  }

  function damage(state, target, amount) {
    if (target.hp <= 0 || state.phase !== 'playing') return;
    target.hp = Math.max(0, target.hp - amount);
    if (target.hp > 0) return;
    if (target.king === undefined) {
      effect(state, 'defeat', target, 0.32);
      return;
    }
    effect(state, 'collapse', target, 0.85);
    const scorer = target.side === 'bot' ? 'playerCrowns' : 'botCrowns';
    if (target.king) {
      state[scorer] = 3;
      finish(state, target.side === 'bot' ? 'win' : 'loss');
    } else {
      state[scorer]++;
    }
  }

  function impact(state, target, attack) {
    damage(state, target, attack.damage);
    if (attack.splash) {
      effect(state, 'blast', target, 0.29);
      for (const other of state.units) {
        if (other !== target && other.side !== attack.side && other.hp > 0 && !stats[other.type].flying &&
          range(target, other) < attack.splash + other.radius) damage(state, other, attack.damage * 0.76);
      }
    } else {
      effect(state, 'hit', target, 0.13);
    }
  }

  function attack(state, source, target, spec) {
    const damageAmount = spec.damage + (spec.charge && source.run >= 0.16 ? spec.charge : 0);
    const shot = { side: source.side, damage: damageAmount, splash: spec.splash || 0 };
    source.attackFlash = 0.21;
    source.cooldown = spec.delay;
    source.run = 0;
    if (spec.missile) {
      state.projectiles.push({
        ...shot, x: source.x, y: source.y, tx: target.x, ty: target.y, targetId: target.id,
        progress: 0, duration: Math.max(0.13, range(source, target) / (spec.splash ? 0.72 : 1.22))
      });
    } else {
      impact(state, target, shot);
    }
  }

  function shootTowers(state, dt, objects) {
    for (const tower of state.towers) {
      if (tower.hp <= 0) continue;
      tower.cooldown = Math.max(0, tower.cooldown - dt);
      tower.attackFlash = Math.max(0, tower.attackFlash - dt);
      if (tower.cooldown > 0) continue;
      const awake = !tower.king || tower.hp < tower.maxHp || state.towers.some(t => t.side === tower.side && t.hp <= 0);
      if (!awake) continue;
      const shotRange = tower.king ? 0.31 : 0.292;
      let target = objects.get(tower.targetId);
      if (!target || target.hp <= 0 || range(tower, target) > shotRange) {
        let closest = shotRange;
        target = null;
        for (const enemy of state.units) {
          if (enemy.hp <= 0 || enemy.side === tower.side || enemy.summon > 0) continue;
          const distance = range(tower, enemy);
          if (distance < closest) { target = enemy; closest = distance; }
        }
      }
      tower.targetId = target ? target.id : null;
      if (target) attack(state, tower, target, { damage: tower.king ? 57 : 47, delay: tower.king ? 0.88 : 0.83, missile: true });
    }
  }

  function chooseTarget(state, unit, spec, objects) {
    const last = objects.get(unit.targetId);
    if (last && last.hp > 0 && range(unit, last) <= spec.range + unit.radius + last.radius + 0.012) return last;
    let target = null;
    if (!spec.siege) {
      let closest = Math.max(0.205, spec.range + 0.11);
      for (const enemy of state.units) {
        if (enemy.side === unit.side || enemy.hp <= 0 || enemy.summon > 0 || (!spec.antiAir && stats[enemy.type].flying)) continue;
        const distance = range(unit, enemy);
        if (distance < closest) { closest = distance; target = enemy; }
      }
    }
    if (target) return target;
    const enemySide = unit.side === 'bot' ? 'player' : 'bot';
    const laneTower = objects.get(enemySide + '-' + unit.lane);
    return laneTower.hp > 0 ? laneTower : objects.get(enemySide + '-2');
  }

  function waypoint(unit, target, flying) {
    if (flying) return target;
    const heading = Math.sign(target.y - unit.y);
    const entering = heading < 0 ? unit.y >= 0.54 && target.y < 0.54 : unit.y <= 0.46 && target.y > 0.46;
    const onBridge = unit.y > 0.46 && unit.y < 0.54;
    const bridge = laneX[unit.lane];
    if (entering) {
      if (Math.abs(unit.x - bridge) > 0.014) return { x: bridge, y: heading < 0 ? 0.552 : 0.448 };
      return { x: bridge, y: heading < 0 ? 0.45 : 0.55 };
    }
    if (onBridge && Math.abs(target.x - bridge) > 0.026) {
      return { x: bridge, y: heading < 0 ? 0.45 : 0.55 };
    }
    return target;
  }

  function advanceUnit(state, unit, dt, objects) {
    unit.attackFlash = Math.max(0, unit.attackFlash - dt);
    unit.cooldown = Math.max(0, unit.cooldown - dt);
    if (unit.summon > 0) { unit.summon -= dt; return; }
    const spec = stats[unit.type];
    const target = chooseTarget(state, unit, spec, objects);
    unit.targetId = target.id;
    if (range(unit, target) <= spec.range + unit.radius + target.radius) {
      if (unit.cooldown <= 0) attack(state, unit, target, spec);
      return;
    }
    const goal = waypoint(unit, target, spec.flying);
    let dx = (goal.x - unit.x) * arenaAspect;
    let dy = goal.y - unit.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 1e-6) return;
    dx /= distance;
    dy /= distance;
    if (!spec.flying) {
      // Steer around occupied tower bases on the way to a bridge or the enemy keep.
      for (const tower of state.towers) {
        if (tower.hp <= 0 || tower === target) continue;
        const ox = (tower.x - unit.x) * arenaAspect, oy = tower.y - unit.y;
        const ahead = ox * dx + oy * dy;
        const cross = ox * dy - oy * dx;
        const clearance = tower.radius + unit.radius + 0.012;
        if (ahead > 0 && ahead < clearance + 0.043 && Math.abs(cross) < clearance) {
          const steer = (cross === 0 ? (unit.id % 2 ? 1 : -1) : Math.sign(cross)) * 1.55;
          const oldDx = dx;
          dx -= dy * steer;
          dy += oldDx * steer;
          break;
        }
      }
    }
    const move = Math.min(distance, spec.speed * dt);
    const length = Math.hypot(dx, dy);
    unit.x = clamp(unit.x + dx / length * move / arenaAspect, 0.025, 0.975);
    unit.y = clamp(unit.y + dy / length * move, 0.025, 0.975);
    unit.run += move;
    if (Math.abs(dy) > 0.2) unit.facing = Math.sign(dy);
  }

  function spreadTroops(state, dt) {
    // Let friendly groups fan out while keeping ground troops on the bridges.
    for (let i = 0; i < state.units.length; i++) {
      const a = state.units[i];
      for (let j = i + 1; j < state.units.length; j++) {
        const b = state.units[j];
        if (a.side !== b.side || Boolean(stats[a.type].flying) !== Boolean(stats[b.type].flying)) continue;
        let dx = (b.x - a.x) * arenaAspect, dy = b.y - a.y;
        let distance = Math.hypot(dx, dy);
        const gap = (a.radius + b.radius) * 0.91;
        if (distance >= gap) continue;
        if (distance < 0.0001) { dx = 0.0001; dy = 0; distance = 0.0001; }
        const push = Math.min((gap - distance) * 0.5, dt * 0.045) / distance;
        a.x -= dx * push / arenaAspect; a.y -= dy * push;
        b.x += dx * push / arenaAspect; b.y += dy * push;
      }
    }
    for (const unit of state.units) {
      unit.x = clamp(unit.x, 0.025, 0.975);
      unit.y = clamp(unit.y, 0.025, 0.975);
      if (unit.y > 0.463 && unit.y < 0.537 && !stats[unit.type].flying) {
        const center = laneX[unit.lane];
        unit.x = clamp(unit.x, center - 0.028, center + 0.028);
      }
    }
  }

  function resolveTime(state) {
    let advantage = state.playerCrowns - state.botCrowns;
    if (!advantage) {
      const health = side => state.towers.filter(t => t.side === side).reduce((total, t) => total + t.hp, 0);
      advantage = health('player') - health('bot');
    }
    finish(state, Math.abs(advantage) < 0.00001 ? 'draw' : advantage > 0 ? 'win' : 'loss');
  }

  function tick(state, dt) {
    state.elapsed = Math.min(roundLength, state.elapsed + dt);
    state.remaining = roundLength - state.elapsed;
    const regen = dt / (state.remaining <= 60 ? 1.25 : 2.50);
    state.elixir = Math.min(10, state.elixir + regen);
    state.botElixir = Math.min(10, state.botElixir + regen);
    state.effects = state.effects.filter(item => (item.life -= dt) > 0);
    state.botThink -= dt;
    if (state.botThink <= 0) botTurn(state);
    const objects = new Map([...state.towers, ...state.units].map(object => [object.id, object]));
    shootTowers(state, dt, objects);
    for (const unit of state.units) {
      if (unit.hp > 0 && state.phase === 'playing') advanceUnit(state, unit, dt, objects);
    }
    for (const shot of state.projectiles) {
      shot.progress = Math.min(1, shot.progress + dt / shot.duration);
      const target = objects.get(shot.targetId);
      if (!target || target.hp <= 0) continue;
      shot.tx = target.x;
      shot.ty = target.y;
      if (shot.progress >= 1 && state.phase === 'playing') impact(state, target, shot);
    }
    state.projectiles = state.projectiles.filter(shot => shot.progress < 1);
    state.units = state.units.filter(unit => unit.hp > 0);
    spreadTroops(state, dt);
    if (state.phase === 'playing' && state.remaining < 1e-7) {
      state.remaining = 0;
      state.elapsed = roundLength;
      resolveTime(state);
    }
  }

  function step(state, dtSeconds) {
    if (state.phase !== 'playing' || !Number.isFinite(dtSeconds) || dtSeconds <= 0) return;
    let remaining = Math.min(dtSeconds, state.remaining);
    while (remaining > 1e-8 && state.phase === 'playing') {
      const dt = Math.min(remaining, 1 / 24);
      tick(state, dt);
      remaining -= dt;
    }
  }

  window.BrainrotGame = Object.freeze({ CARDS, newMatch, start, step, deploy, previewDeployment });
})();
