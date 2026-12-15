// js-classes-stats.js - Classes, 8 atributos, conversao de cristais/lascas e NG+
const WitchStats = (() => {

  const ATTRIBUTE_KEYS = [
    'vitalidade',
    'capacidade',
    'resistencia',
    'inteligencia',
    'fe',
    'obscuridade',
    'forca',
    'destreza'
  ];

  // Recalcula PV, PE e PM maximos com base na classe e nos atributos upados
  function recalculatePools(save) {
    if (!save || !save.stats) return save;
    const s = save.stats;

    const classBonus = {
      bruxa: { hp: 0, pe: 0, pm: 0 },
      cleriga: { hp: 15, pe: 15, pm: -10 },
      alquimista: { hp: 5, pe: 20, pm: 0 },
      maga: { hp: -5, pe: -5, pm: 35 },
      maga_sortilegios: { hp: -3, pe: 0, pm: 25 },
      piromantica: { hp: 7, pe: 5, pm: 5 }
    }[save.classId] || { hp: 0, pe: 0, pm: 0 };

    const vitExtra = Math.max(0, (s.vitalidade || 10) - 10);
    const capExtra = Math.max(0, (s.capacidade || 10) - 10);
    const intExtra = Math.max(0, (s.inteligencia || 10) - 10);
    const feExtra = Math.max(0, (s.fe || 10) - 10);
    const obsExtra = Math.max(0, (s.obscuridade || 10) - 10);

    save.hpMax = 75 + classBonus.hp + vitExtra * 8;
    save.peMax = 100 + classBonus.pe + capExtra * 6;
    save.pmMax = 220 + classBonus.pm + intExtra * 6 + feExtra * 3 + obsExtra * 4;

    save.hp = Math.min(save.hp ?? save.hpMax, save.hpMax);
    save.pe = Math.min(save.pe ?? save.peMax, save.peMax);
    save.pm = Math.min(save.pm ?? save.pmMax, save.pmMax);

    return save;
  }

  // Upar 1 ponto em um dos 8 atributos (custo em cristais de essencia)
  function upgradeAttribute(save, attrKey) {
    if (!save || !save.stats || !ATTRIBUTE_KEYS.includes(attrKey)) {
      return { ok: false, reason: 'Atributo inválido.' };
    }
    const currentVal = Number(save.stats[attrKey]) || 1;
    const cost = 35 + (save.level - 1) * 15;

    if ((save.fragments || 0) < cost) {
      return { ok: false, reason: `Fragmentos insuficientes (necessário: ${cost}).` };
    }

    save.fragments -= cost;
    save.stats[attrKey] = currentVal + 1;
    save.level = (Number(save.level) || 1) + 1;

    recalculatePools(save);
    save.hp = save.hpMax;
    save.pe = save.peMax;
    save.pm = save.pmMax;

    return { ok: true, cost, newValue: save.stats[attrKey], newLevel: save.level };
  }

  // Deriva bonus de combate, resistencias, i-frames e manejo fisico (quando o PM acaba)
  function getDerivedCombatStats(save) {
    const s = (save && save.stats) || {};
    const vit = s.vitalidade || 10;
    const cap = s.capacidade || 10;
    const res = s.resistencia || 10;
    const intel = s.inteligencia || 10;
    const fe = s.fe || 10;
    const obs = s.obscuridade || 10;
    const forca = s.forca || 10;
    const destreza = s.destreza || 10;

    const noMana = (save && save.pm <= 0);

    return {
      equipLoadMax: 25 + vit * 3.5,
      moveSpeed: 180 + cap * 4.5,
      dashIFrames: Math.min(0.45, 0.14 + res * 0.012),
      generalResistance: Math.min(0.65, res * 0.015),
      magicPower: 1 + (intel - 10) * 0.045,
      miracleEnchantPower: 1 + (fe - 10) * 0.045,
      hexPower: 1 + (obs - 10) * 0.05,
      resistances: {
        fireIce: Math.min(0.7, (intel - 10) * 0.02 + res * 0.01),
        lightningAilment: Math.min(0.7, (fe - 10) * 0.02 + res * 0.01),
        darkPlague: Math.min(0.75, (obs - 10) * 0.025 + res * 0.01)
      },
      physicalDamage: Math.round((10 + forca * 2.2 + destreza * 1.1) * (noMana ? 1.15 : 1.0)),
      physicalAttackSpeed: 1 + (destreza - 10) * 0.03,
      outOfManaMode: noMana
    };
  }

  // Escalonamento de dano de inimigos e chefes conforme ciclos de NG+
  function scaleEnemyDamage(baseDamage, ngPlusCycle = 0) {
    const cycle = Math.max(0, Number(ngPlusCycle) || 0);
    if (cycle === 0) return Math.round(baseDamage);
    const mult = 1 + cycle * 0.35;
    return Math.round(baseDamage * mult);
  }

  return {
    ATTRIBUTE_KEYS,
    recalculatePools,
    upgradeAttribute,
    getDerivedCombatStats,
    scaleEnemyDamage
  };
})();
