// js-main.js - Loop principal, renderizacao, overlays, Gamepad UI e fluxo de salas/NG+
(async () => {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  const canvas = document.getElementById('game-canvas');


  let settings = await WitchDB.loadSettings();
  WitchI18n.set(settings.language || "pt");
  WitchOptions.load(settings);
  WitchGamepad.setDeadzone(settings.deadzone);
  WitchRender.init(canvas, settings.graphics || "balanced");
  WitchSFX.setVolume(WitchOptions.volume(settings));
  document.getElementById("set-graphics").value = settings.graphics || "balanced";
  document.getElementById("set-volume").value = settings.masterVolume;
  document.getElementById("set-deadzone").value = settings.deadzone;

  let currentSave = await WitchDB.loadGame('slot_1');
  if (!currentSave) {
    currentSave = WitchDB.createDefaultSave('slot_1', 'bruxa');
    await WitchDB.saveGame(currentSave);
  }
  WitchOptions.migrate(currentSave);
  WitchStats.recalculatePools(currentSave);
  WitchMap.init(currentSave);
  await WitchDB.saveGame(currentSave);

  let currentRoomData = WitchWorld.buildRoom(currentSave.currentArea, currentSave.currentRoom);
  let roomEntities = spawnRoomEntities(currentRoomData, currentSave.ngPlusCycle);
  WitchPlayer.resetPosition();
  let statusBannerText = '';
  let statusBannerTimer = 0;

  let slot1SpellIdx = 0;
  let slot2SpellIdx = Math.min(1, Math.max(0, currentSave.inventory.spells.length - 1));
  let forgeSplinters = 0;

  const keysHeld = {};
  const pendingKeys = new Set();

  function showBanner(text, seconds = 2.6) {
    statusBannerText = text;
    statusBannerTimer = seconds;
  }

  function spawnRoomEntities(room, ngCycle) {
    const entities = [];
    if (room.isBenchRoom) {
      entities.push({
        type: 'bench',
        x: 340,
        y: 220,
        w: 76,
        h: 32,
        label: 'Banco de Descanso'
      });
    }
    if (room.hasSanctuaryGate) {
      entities.push({
        type: 'sanctuary_gate',
        x: 110,
        y: 210,
        w: 54,
        h: 110,
        label: 'Portal Selado'
      });
    }
    if (room.hasMimic) {
      entities.push({
        type: 'mimic',
        x: 740,
        y: 385,
        w: 44,
        h: 46,
        hp: 55 + ngCycle * 25,
        damage: WitchStats.scaleEnemyDamage(16, ngCycle),
        awake: false,
        disguise: room.mimicDisguise
      });
    }
    if (room.isBossRoom) {
      const area = WitchWorld.getAreaById(room.areaId);
      const bossSpec = room.roomNumber === 12 || area.isSecretArea ? area.bosses[0] : area.bosses[1];
      if (bossSpec) {
        entities.push({
          type: 'boss',
          id: bossSpec.id,
          name: bossSpec.name,
          soul: bossSpec.soul,
          item: bossSpec.item,
          x: 920,
          y: 290,
          w: 68,
          h: 92,
          hp: 160 + ngCycle * 70,
          maxHp: 160 + ngCycle * 70,
          damage: WitchStats.scaleEnemyDamage(24, ngCycle)
        });
      }
    }
    return entities;
  }

  function renderHUD() {
    const ngTag = currentSave.ngPlusCycle > 0 ? ` • NG+${currentSave.ngPlusCycle}` : '';
    document.getElementById('hud-level').textContent =
      `${WitchI18n.t("NV.")} ${currentSave.level} • ${WitchI18n.t(currentSave.className).toUpperCase()}${ngTag}`;
    document.getElementById('val-hp').textContent = `${Math.ceil(currentSave.hp)}/${currentSave.hpMax}`;
    document.getElementById('val-pe').textContent = `${Math.ceil(currentSave.pe)}/${currentSave.peMax}`;
    document.getElementById('val-pm').textContent = `${Math.ceil(currentSave.pm)}/${currentSave.pmMax}`;

    document.getElementById('bar-hp').style.width = `${Math.max(0, Math.min(100, (currentSave.hp / currentSave.hpMax) * 100))}%`;
    document.getElementById('bar-pe').style.width = `${Math.max(0, Math.min(100, (currentSave.pe / currentSave.peMax) * 100))}%`;
    document.getElementById('bar-pm').style.width = `${Math.max(0, Math.min(100, (currentSave.pm / currentSave.pmMax) * 100))}%`;

    document.getElementById('hud-fragments').textContent = `${WitchI18n.t('Fragmentos')}: ${currentSave.fragments}`;
  }

  function renderInventory(category = 'weapons') {
    const vList = document.getElementById('inv-list-vertical');
    const gGrid = document.getElementById('inv-grid-items');
    vList.innerHTML = '';
    gGrid.innerHTML = '';

    if(category==='valuables'){
      for(const [label,count] of WitchOptions.valuables(currentSave)){const row=document.createElement('div');row.className='inv-card';row.textContent=`${WitchI18n.t(label)}: ${count}`;vList.append(row);}
      for(const it of currentSave.inventory.souls || []){const row=document.createElement('div');row.className='inv-card';row.textContent=WitchI18n.t(typeof it==='string'?it:it.name);vList.append(row);}return;
    }
    const items = (currentSave.inventory && currentSave.inventory[category]) || [];
    if (category === 'consumables') {
      items.forEach((it) => {
        const row = document.createElement('div');
        row.className = 'inv-card';
        row.textContent = `${WitchI18n.t(it.name)} (x${it.count || 1}) — ${WitchI18n.t(it.effect || '')}`;
        vList.appendChild(row);
      });
    } else {
      items.forEach((it, idx) => {
        const card = document.createElement('div');
        card.className = 'inv-card';
        const label = typeof it === 'string' ? it : it.name;
        const extra = typeof it === 'object' && it
          ? (it.baseDamage ? `Dano: ${it.baseDamage}` : (it.damage ? `Dano: ${it.damage}` : (it.defense ? `Def: ${it.defense}` : (it.passive || ''))))
          : '';
        const strong=document.createElement("strong");strong.textContent=WitchI18n.t(label);const detail=document.createElement("span");detail.textContent=WitchI18n.t(extra);card.append(strong,document.createElement("br"),detail);
        if (category === 'spells') {
          card.style.cursor = 'pointer';
          card.addEventListener('click', () => {
            currentSave.selectedSpellIndex = idx;
            showBanner(`Magia ativa: ${label}`);
          });
        }
        gGrid.appendChild(card);
      });
    }
  }

  function refreshForgeUI() {
    const spells = currentSave.inventory.spells || [];
    const s1 = spells[slot1SpellIdx % Math.max(1, spells.length)] || null;
    const s2 = spells[slot2SpellIdx % Math.max(1, spells.length)] || null;
    document.getElementById('forge-name-1').textContent = s1 ? `${WitchI18n.t(s1.name)} (${s1.baseDamage})` : '-';
    document.getElementById('forge-name-2').textContent = s2 ? `${WitchI18n.t(s2.name)} (${s2.baseDamage})` : '-';
    document.getElementById('forge-splinters-count').textContent = `${forgeSplinters} / ${currentSave.essenceSplinters}`;
  }

  let transitioning=false;
  async function goRoom(target,direction){
    if(!target||transitioning)return;transitioning=true;
    try{currentSave.currentArea=target.areaId;currentSave.currentRoom=target.roomNumber;
      currentRoomData=WitchWorld.buildRoom(target.areaId,target.roomNumber);
      roomEntities=spawnRoomEntities(currentRoomData,currentSave.ngPlusCycle);
      const pos={right:[110,337],left:[1120,337],down:[624,130],up:[624,535]}[direction]||[624,337];
      WitchPlayer.resetPosition(...pos);WitchMap.visit(currentSave);
      showBanner(`${currentRoomData.areaName} — Sala ${currentRoomData.roomNumber}/${WitchWorld.getAreaById(target.areaId).roomCount}`);
      await WitchDB.saveGame(currentSave);
    }finally{transitioning=false;}
  }
  function doorDirection(p){const cx=p.x+p.w/2,cy=p.y+p.h/2;
    if(Math.abs(cx-640)<65){if(p.y<=105)return 'up';if(p.y+p.h>=630)return 'down';}
    if(Math.abs(cy-360)<55){if(p.x<=82)return 'left';if(p.x+p.w>=1198)return 'right';}return null;
  }
  function toggleMap(){const overlay=document.getElementById('map-overlay');if(overlay.classList.contains('active')){overlay.classList.remove('active');return;}if(anyOverlayOpen())return;WitchMap.render(currentSave,()=>WitchDB.saveGame(currentSave));overlay.classList.add('active');}
  document.getElementById('map-open').onclick=toggleMap;
  document.getElementById('map-close').onclick=toggleMap;

  async function handleInteract() {
    const p = WitchPlayer.player;
    for (const ent of roomEntities) {
      const near = Math.hypot(p.x+p.w/2-ent.x-ent.w/2,p.y+p.h/2-ent.y-ent.h/2) < 90;
      if (!near) continue;

      if (ent.type === 'bench') {
        WitchPlayer.restAtBench(currentSave);
        await WitchDB.saveGame(currentSave);
        showBanner('Descansando no banco... PV, PE e PM restaurados e jogo salvo.');
        return;
      }

      if (ent.type === 'sanctuary_gate') {
        const check = WitchWorld.checkSanctuaryGate(currentSave);
        showBanner(check.message, 3.2);
        if (check.unlocked) {
          await goRoom({areaId:'santuario_do_sangue_palido',roomNumber:1},null);
        }
        return;
      }

      if (ent.type === 'mimic') {
        ent.awake = true;
        showBanner('Um Mímico despertou!', 2.0);
        return;
      }
    }
    const d=doorDirection(p);if(d)return goRoom(currentRoomData.exits[d],d);
  }

  // Botoes da UI
  document.getElementById('btn-resume-game').addEventListener('click', () => {
    document.getElementById('pause-overlay').classList.remove('active');
  });

  let settingsFrom='pause-overlay';
  function openSettings(from){settingsFrom=from;document.getElementById(from).classList.remove('active');WitchOptions.load(settings);document.getElementById('set-volume').value=settings.masterVolume??.7;document.getElementById('set-deadzone').value=settings.deadzone??.25;document.getElementById('set-graphics').value=settings.graphics||'balanced';document.getElementById('settings-overlay').classList.add('active');}
  function returnSettings(){for(const k in keysHeld)keysHeld[k]=false;pendingKeys.clear();WitchI18n.set(settings.language||'pt');WitchOptions.load(settings);document.getElementById('settings-overlay').classList.remove('active');document.getElementById(settingsFrom).classList.add('active');}
  document.getElementById('btn-open-settings').onclick=()=>openSettings('pause-overlay');
  document.getElementById('btn-title-settings').onclick=()=>openSettings('title-overlay');

  document.getElementById('btn-close-settings').addEventListener('click', async () => {
    const vol = Number(document.getElementById('set-volume').value);
    const dz = Number(document.getElementById('set-deadzone').value) || 0.25;
    const graphics = document.getElementById("set-graphics").value;
    settings = await WitchDB.saveSettings({...settings, ...WitchOptions.collect(), masterVolume: vol, deadzone: dz, graphics });
    WitchRender.setQuality(graphics);
    WitchSFX.setVolume(WitchOptions.volume(settings));
    WitchI18n.set(settings.language);
    WitchGamepad.setDeadzone(dz);
    returnSettings();
  });

  document.getElementById('btn-exit-menu').addEventListener('click', () => {
    document.getElementById('pause-overlay').classList.remove('active');
    document.getElementById('title-overlay').classList.add('active');
  });

  document.getElementById('btn-start-new-class').addEventListener('click', async () => {
    const chosenClass = document.getElementById('select-class').value;
    currentSave = WitchDB.createDefaultSave('slot_1', chosenClass);
    WitchMap.init(currentSave);
    WitchStats.recalculatePools(currentSave);
    await WitchDB.saveGame(currentSave);
    currentRoomData = WitchWorld.buildRoom(currentSave.currentArea, currentSave.currentRoom);
    roomEntities = spawnRoomEntities(currentRoomData, currentSave.ngPlusCycle);
    WitchPlayer.resetPosition();
    document.getElementById('title-overlay').classList.remove('active');
    showBanner(`Iniciado como ${currentSave.className}`);
  });

  document.getElementById('btn-continue-save').addEventListener('click', () => {
    document.getElementById('title-overlay').classList.remove('active');
  });

  document.getElementById('btn-cycle-spells').addEventListener('click', () => {
    const len = Math.max(1, currentSave.inventory.spells.length);
    slot1SpellIdx = (slot1SpellIdx + 1) % len;
    if (slot1SpellIdx === slot2SpellIdx && len > 1) {
      slot2SpellIdx = (slot2SpellIdx + 1) % len;
    }
    refreshForgeUI();
  });

  document.getElementById('btn-add-splinter').addEventListener('click', () => {
    if (forgeSplinters < currentSave.essenceSplinters) {
      forgeSplinters += 1;
    } else {
      showBanner('Sem Lascas de Essência extras suficientes.');
    }
    refreshForgeUI();
  });

  document.getElementById('btn-do-forge').addEventListener('click', async () => {
    const spells = currentSave.inventory.spells || [];
    const s1 = spells[slot1SpellIdx % Math.max(1, spells.length)];
    const s2 = spells[slot2SpellIdx % Math.max(1, spells.length)];
    const res = EnchantmentTable.forgeCombination(s1, s2, forgeSplinters);
    const msgEl = document.getElementById('forge-output-msg');
    if (!res.ok) {
      msgEl.textContent = WitchI18n.t(res.reason);
      return;
    }
    currentSave.essenceSplinters = Math.max(0, currentSave.essenceSplinters - forgeSplinters);
    forgeSplinters = 0;
    WitchSFX.play('forge');
    document.getElementById('forge-result-name').textContent =
      `${WitchI18n.t(res.resultSpell.name)} (${res.resultSpell.baseDamage} DMG)`;
    currentSave.inventory.spells.push(res.resultSpell);
    await WitchDB.saveGame(currentSave);
    refreshForgeUI();
    msgEl.textContent = WitchI18n.t(res.addedEffect ? `Forjado com efeito extra: ${res.addedEffect}` : 'Magia forjada e salva no IndexedDB!');
  });

  document.getElementById('btn-close-forge').addEventListener('click', () => {
    document.getElementById('forge-overlay').classList.remove('active');
  });

  document.querySelectorAll('.inv-cat-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.inv-cat-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderInventory(btn.dataset.cat);
    });
  });

  window.addEventListener('keydown', (e) => {
    if(WitchOptions.capture(e))return;
    if(e.target.matches('input,select,textarea') && document.getElementById('settings-overlay').classList.contains('active'))return;
    const key = WitchOptions.canonical(e.key);
    if(!key)return;
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key) && !anyOverlayOpen()) e.preventDefault();
    if (e.repeat) return;
    keysHeld[key] = true;
    if (!anyOverlayOpen() && [" ","shift","j","k"].includes(key)) pendingKeys.add(key);
    if (document.getElementById('title-overlay').classList.contains('active')) return;
    if (key === 'escape') {
      const open = document.querySelector('.overlay-panel.active');
      if(open?.id==='settings-overlay')returnSettings(); else if (open) open.classList.remove('active'); else document.getElementById('pause-overlay').classList.add('active');
    } else if (key === 'i') {
      const inv = document.getElementById('inventory-overlay');
      if (anyOverlayOpen() && !inv.classList.contains('active')) return;
      inv.classList.toggle('active');
      if (inv.classList.contains('active')) renderInventory('weapons');
    } else if (key === 'f') {
      const fg = document.getElementById('forge-overlay');
      if (anyOverlayOpen() && !fg.classList.contains('active')) return;
      fg.classList.toggle('active');
      refreshForgeUI();
    } else if (key === 'e' && !anyOverlayOpen()) {
      handleInteract();
    } else if (key === 'm') { toggleMap(); }
  });

  window.addEventListener('keyup', (e) => {
    keysHeld[WitchOptions.canonical(e.key)] = false;
  });

  function anyOverlayOpen() {
    return Boolean(document.querySelector('.overlay-panel.active'));
  }

  window.addEventListener('blur', () => { for (const key in keysHeld) keysHeld[key] = false; pendingKeys.clear(); });
  let lastTime = performance.now(), hudElapsed = 1, renderElapsed = 1;
  let wasOverlay = false;
  function navigateMenu(gp) {
    const overlay = document.querySelector('.overlay-panel.active');
    if (!overlay) return;
    const buttons = Array.from(overlay.querySelectorAll('button:not(:disabled),select,input'));
    if (!buttons.length) return;
    let i = buttons.indexOf(document.activeElement);
    if (gp.navY || gp.navX) { i = i < 0 ? 0 : (i + (gp.navY || gp.navX) + buttons.length) % buttons.length; buttons[i].focus(); }
    if (gp.confirmPressed) { const el = buttons[i < 0 ? 0 : i]; if (el.tagName === 'BUTTON') el.click(); else if (el.tagName === 'SELECT') { el.selectedIndex = (el.selectedIndex+1)%el.options.length; el.dispatchEvent(new Event('change'));  } else if(el.type==='checkbox'){el.checked=!el.checked;} else if(el.type==='range'){el.value=Number(el.value)>=Number(el.max)?el.min:Number(el.value)+Number(el.step); } }
    if (gp.backPressed && overlay.id==='settings-overlay') returnSettings(); else if(gp.backPressed && overlay.id !== 'title-overlay') overlay.classList.remove('active');
  }

  async function gameLoop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    const gp = WitchGamepad.poll();

    const overlayAtStart = anyOverlayOpen();
    if(gp.mapPressed)toggleMap();
    document.getElementById("map-open").hidden=anyOverlayOpen();
    if (gp.pausePressed && !document.getElementById('title-overlay').classList.contains('active')) {
      const open = document.querySelector('.overlay-panel.active');
      if(open?.id==='settings-overlay')returnSettings(); else if (open) open.classList.remove('active'); else document.getElementById('pause-overlay').classList.add('active');
    }
    if (gp.inventoryPressed && (!overlayAtStart || document.getElementById("inventory-overlay").classList.contains("active"))) {
      const inv = document.getElementById('inventory-overlay');
      inv.classList.toggle('active');
      if (inv.classList.contains('active')) renderInventory('weapons');
    }

    if(gp.forgePressed && (!overlayAtStart || document.getElementById('forge-overlay').classList.contains('active'))){const fg=document.getElementById('forge-overlay');fg.classList.toggle('active');refreshForgeUI();}
    if (overlayAtStart) navigateMenu(gp);
    if (!overlayAtStart && !anyOverlayOpen()) {
      const derived = WitchStats.getDerivedCombatStats(currentSave);

      // Combina entrada do Gamepad com teclado fallback
      const input = {
        moveX: gp.connected ? gp.moveX : ((keysHeld['d'] || keysHeld['arrowright'] ? 1 : 0) - (keysHeld['a'] || keysHeld['arrowleft'] ? 1 : 0)),
        moveY: gp.connected ? gp.moveY : ((keysHeld['s'] || keysHeld['arrowdown'] ? 1 : 0) - (keysHeld['w'] || keysHeld['arrowup'] ? 1 : 0)),
        aimDirection: gp.connected ? gp.aimDirection : WitchPlayer.player.aimDirection,
        jumpPressed: gp.jumpPressed || pendingKeys.has(' '),
        dashPressed: gp.dashPressed || pendingKeys.has('shift')
      };

      if (!gp.connected) {
        if (keysHeld['w'] || keysHeld['arrowup']) input.aimDirection = 'up';
        else if (keysHeld['s'] || keysHeld['arrowdown']) input.aimDirection = 'down';
        else if (keysHeld['a'] || keysHeld['arrowleft']) input.aimDirection = 'left';
        else if (keysHeld['d'] || keysHeld['arrowright']) input.aimDirection = 'right';
      }

      WitchPlayer.player.aimDirection = input.aimDirection;
      if (input.jumpPressed) {
        WitchPlayer.triggerJump(currentSave);
        keysHeld[' '] = false;
      }
      if (input.dashPressed) {
        if (WitchPlayer.triggerDash(currentSave, derived)) WitchSFX.play('dash');
        keysHeld['shift'] = false;
      }
      if (gp.attackPressed || pendingKeys.has('j')) {
        WitchPlayer.triggerPhysicalAttack(currentSave, derived);
        keysHeld['j'] = false;
      }
      if (gp.castPressed || pendingKeys.has('k')) {
        if (WitchPlayer.triggerSpellCast(currentSave, derived)) WitchSFX.play('cast');
        keysHeld['k'] = false;
      }
      if (gp.interactPressed) {
        await handleInteract();
      }

      WitchPlayer.update(dt, currentSave, input, currentRoomData);
      const p=WitchPlayer.player,d=doorDirection(p);
      if(d && currentRoomData.exits[d] && ((d==='up'&&input.moveY<-.25)||(d==='down'&&input.moveY>.25)||(d==='left'&&input.moveX<-.25)||(d==='right'&&input.moveX>.25))) await goRoom(currentRoomData.exits[d],d);

      // Colisao de projeteis e golpes com mimicos e chefes
      for (let i = roomEntities.length - 1; i >= 0; i--) {
        const ent = roomEntities[i];
        if (ent.type !== 'mimic' && ent.type !== 'boss') continue;

        for (let j = WitchPlayer.projectiles.length - 1; j >= 0; j--) {
          const pr = WitchPlayer.projectiles[j];
          if (pr.x > ent.x && pr.x < ent.x + ent.w && pr.y > ent.y && pr.y < ent.y + ent.h) {
            ent.hp -= pr.damage;
            WitchRender.burst(pr.x, pr.y, "#bde8ff", 9);
            if (ent.type === 'mimic') ent.awake = true;
            WitchPlayer.projectiles.splice(j, 1);
          }
        }

        for (const sl of WitchPlayer.slashes) {
          if (!sl.hit.has(ent) && sl.x > ent.x - 20 && sl.x < ent.x + ent.w + 20 && sl.y > ent.y - 20 && sl.y < ent.y + ent.h + 20) {
            sl.hit.add(ent);
            ent.hp -= sl.damage;
            WitchRender.burst(sl.x, sl.y, "#f4c78e", 7);
            if (ent.type === 'mimic') ent.awake = true;
          }
        }

        if (ent.hp <= 0) {
          const gainedFragments = ent.type === 'boss' ? 240 : 65;
          currentSave.fragments += gainedFragments;
          const loot=ent.type==='mimic'?WitchOptions.awardValuable(currentSave,currentSave.currentArea):null; // provisional loot, no automatic conversion
          WitchSFX.play('pickup');

          if (ent.type === 'boss') {
            if (!currentSave.defeatedBosses.includes(ent.id)) {
              currentSave.defeatedBosses.push(ent.id);
            }
            currentSave.inventory.souls.push({ id: ent.id + '_soul', name: ent.soul });
            currentSave.inventory.other.push({ id: ent.id + '_item', name: ent.item });
            if (ent.id === 'mad_alchemist') currentSave.unlockFlags.MadAlchemistSoul = true;
            if (ent.id === 'king_alkem_xviii') {
              currentSave.unlockFlags.KingsSoul = true;
              if (currentSave.unlockFlags.isNGPlus) {
                currentSave.unlockFlags.RoyalBloodRing = true;
                currentSave.inventory.rings.push({ id: 'RoyalBloodRing', name: 'Anel do Sangue Real', passive: 'Elo da Linhagem' });
              }
              WitchWorld.evaluateMarkedRingOnClear(currentSave);
              currentSave.ngPlusCycle += 1;
              currentSave.unlockFlags.isNGPlus = true;
              showBanner(`Rei Alkem XVIII derrotado! Ciclo NG+${currentSave.ngPlusCycle} iniciado.`);
            } else {
              showBanner(`${ent.name} derrotado! +${ent.soul} & ${ent.item}`);
            }
          } else {
            showBanner(`Mímico derrotado! +${gainedFragments} Fragmentos • +1 ${loot}`);
          }

          WitchRender.burst(ent.x+ent.w/2, ent.y+ent.h/2, "#eea6f5", 24);
          roomEntities.splice(i, 1);
          await WitchDB.saveGame(currentSave);
        }
      }
    }

    pendingKeys.clear();
    if (statusBannerTimer > 0) statusBannerTimer = Math.max(0, statusBannerTimer - dt);

    const paused = anyOverlayOpen();
    hudElapsed += dt; renderElapsed += dt;
    if (!paused || paused !== wasOverlay || renderElapsed >= 0.25) {
      WitchRender.draw(currentRoomData, roomEntities, WitchPlayer.player, WitchPlayer.projectiles, WitchPlayer.slashes, dt, !paused, WitchI18n.t(statusBannerText), statusBannerTimer);
      renderElapsed = 0;
    }
    if (hudElapsed >= 0.1) { renderHUD(); hudElapsed = 0; }
    wasOverlay = paused;
    requestAnimationFrame(gameLoop);
  }

  renderHUD();
  refreshForgeUI();
  requestAnimationFrame(gameLoop);
})();
