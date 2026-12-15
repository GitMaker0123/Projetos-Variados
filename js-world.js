// js-world.js - 7 areas, 25 salas por area principal, 13 chefes, mimicos, bancos e Santuario do Sangue Palido
const WitchWorld = (() => {
  const AREAS = [
    {
      id: 'vala_de_descarte',
      name: 'Vala De Descarte',
      isSecretArea: false,
      roomCount: 25,
      appearance: 'Fossos úmidos, grades enferrujadas, entulhos e restos do exílio; contém a porta trancada para o Santuario do Sangue Pálido.',
      bosses: [
        { id: 'carcereiro_corrompido', name: 'Carcereiro da Vala', soul: 'Alma do Carcereiro', item: 'Corrente Enferrujada' },
        { id: 'aberracao_esgoto', name: 'Aberração do Descarte', soul: 'Alma da Aberração', item: 'Anel do Exílio' }
      ]
    },
    {
      id: 'bosque_ensandecido',
      name: 'Bosque Ensandecido',
      isSecretArea: false,
      roomCount: 25,
      appearance: 'Árvores retorcidas pela praga, esporos, criaturas imprevisíveis e mímicos camuflados.',
      bosses: [
        { id: 'ancião_esporos', name: 'Ancião dos Esporos', soul: 'Alma do Ancião', item: 'Cajado de Raiz Podre' },
        { id: 'caca_louca', name: 'Matilha Ensandecida', soul: 'Alma da Matilha', item: 'Manto de Folhas Cegas' }
      ]
    },
    {
      id: 'aqueduto_de_agua_podre',
      name: 'Aqueduto de Agua Podre',
      isSecretArea: false,
      roomCount: 25,
      appearance: 'Canais estagnados, comportas antigas, seções submersas para nadar e salas secretas atrás de quedas d’água.',
      bosses: [
        { id: 'guardiao_comporta', name: 'Guardião da Comporta', soul: 'Alma do Guardião', item: 'Tridente da Maré Podre' },
        { id: 'sanguessuga_abissal', name: 'Sanguessuga Abissal', soul: 'Alma Abissal', item: 'Anel da Água Estagnada' }
      ]
    },
    {
      id: 'catedral_da_chama',
      name: 'Catedral da Chama',
      isSecretArea: false,
      roomCount: 25,
      appearance: 'Uma das maiores áreas do jogo; naves imensas, torres altas para escalar, fogo ritualístico e vitrais partidos.',
      bosses: [
        { id: 'arauto_brasa', name: 'Arauto da Brasa', soul: 'Alma do Arauto', item: 'Incensário Ardente' },
        { id: 'sumo_inquisidor', name: 'Sumo Inquisidor da Chama', soul: 'Alma do Inquisidor', item: 'Veste da Cinza Sagrada' }
      ]
    },
    {
      id: 'laboratorio_da_origem',
      name: 'Laboratorio da Origem',
      isSecretArea: false,
      roomCount: 25,
      appearance: 'Origem da praga, tanques alquímicos trincados, experimentos grotescos e mímicos letais.',
      bosses: [
        { id: 'prototipo_zero', name: 'Protótipo Zero', soul: 'Alma do Protótipo', item: 'Frasco de Reagente Instável' },
        { id: 'mad_alchemist', name: 'Mad Alchemist', soul: 'Alma do Mad Alchemist', item: 'Elixir da Origem' }
      ]
    },
    {
      id: 'cidadela_enlouquecida',
      name: 'Cidadela Enlouquecida',
      isSecretArea: false,
      roomCount: 25,
      appearance: 'Salões reais em ruínas do reino que exilou a bruxa; guarda a sala secreta atrás do trono após o Rei no NG+.',
      bosses: [
        { id: 'capitao_real_louco', name: 'Capitão Real Enlouquecido', soul: 'Alma do Capitão Real', item: 'Lâmina da Coroa Partida' },
        { id: 'king_alkem_xviii', name: 'Rei Alkem XVIII', soul: 'Alma do Rei Alkem XVIII', item: 'Cetro do Rei Alkem' }
      ]
    },
    {
      id: 'santuario_do_sangue_palido',
      name: 'Santuario do Sangue Pálido',
      isSecretArea: true,
      roomCount: 6,
      appearance: 'Área secreta ligada à criação de uma nova alma e corpo; acessada pela Vala de Descarte com os requisitos cumpridos.',
      bosses: [
        { id: 'guardiao_sangue_palido', name: 'Guardião do Sangue Pálido', soul: 'Alma do Sangue Pálido', item: 'Essência da Nova Alma' }
      ]
    }
  ];

  function getAreaById(areaId) {
    return AREAS.find((a) => a.id === areaId) || AREAS[0];
  }

  // A fixed, bidirectional room graph. The sanctuary remains gated by the existing portal.
  const DIRECTIONS = ['up','right','down','left'];
  function coordinates(n) { return {x:(n-1)%5,y:Math.floor((n-1)/5)}; }
  function exits(areaId,n) {
    const area=getAreaById(areaId), i=AREAS.indexOf(area), {x,y}=coordinates(n), out={};
    for(const [d,dx,dy] of [['up',0,-1],['right',1,0],['down',0,1],['left',-1,0]]) {
      const nx=x+dx,ny=y+dy,nn=ny*5+nx+1;
      if(nx>=0&&nx<5&&ny>=0&&nn>=1&&nn<=area.roomCount) out[d]={areaId:area.id,roomNumber:nn};
    }
    if(!area.isSecretArea){
      if(n===area.roomCount&&i<5)out.right={areaId:AREAS[i+1].id,roomNumber:1};
      if(n===1&&i>0)out.left={areaId:AREAS[i-1].id,roomNumber:AREAS[i-1].roomCount};
    }else if(n===1)out.left={areaId:AREAS[0].id,roomNumber:1};
    return out;
  }
  function buildRoom(areaId, roomNumber) {
    const area = getAreaById(areaId);
    const isBenchRoom = roomNumber === 1 || roomNumber % 6 === 0;
    const isBossRoom = area.isSecretArea ? roomNumber === area.roomCount : (roomNumber === 12 || roomNumber === 25);
    const hasSecretWall = roomNumber % 4 === 0;
    const hasMimic = roomNumber % 3 === 0 && !isBenchRoom;

    return {
      exits: exits(area.id, roomNumber),
      areaId: area.id,
      areaName: area.name,
      roomNumber,
      isBenchRoom,
      benchPose: isBenchRoom ? 'lying_down' : null,
      isBossRoom,
      hasSecretWall,
      secretRequires: hasSecretWall ? (roomNumber % 8 === 0 ? 'dash_or_ability' : 'hit_wall') : null,
      hasMimic,
      mimicDisguise: hasMimic ? (roomNumber % 6 === 0 ? 'fake_bench' : 'fake_chest') : null,
      hasSanctuaryGate: area.id === 'vala_de_descarte' && roomNumber === 1,
      hasThroneSecretRoom: area.id === 'cidadela_enlouquecida' && roomNumber === 25
    };
  }

  function checkSanctuaryGate(save) {
    if (!save) return { unlocked: false, message: 'Requer a Marca de Sangue Puro' };
    const flags = save.unlockFlags || {};
    const rings = (save.inventory && save.inventory.rings) || [];
    const equipped = save.equippedRings || [];

    const hasMarkedRing =
      rings.some((r) => (typeof r === 'string' ? r === 'MarkedRing' : r && r.id === 'MarkedRing')) ||
      equipped.some((r) => (typeof r === 'string' ? r === 'MarkedRing' : r && r.id === 'MarkedRing'));

    const allowed =
      hasMarkedRing &&
      flags.MadAlchemistSoul === true &&
      flags.KingsSoul === true;

    if (!allowed) {
      return { unlocked: false, message: 'Requer a Marca de Sangue Puro' };
    }
    return { unlocked: true, message: 'A passagem para o Santuario do Sangue Pálido foi aberta.' };
  }

  function evaluateMarkedRingOnClear(save) {
    if (!save || !save.unlockFlags) return false;
    const f = save.unlockFlags;
    const ready =
      f.isNGPlus === true &&
      f.MadAlchemistSoul === true &&
      f.KingsSoul === true &&
      f.RoyalBloodRing === true;

    if (!ready) return false;

    const rings = save.inventory.rings || [];
    for (let i = 0; i < rings.length; i++) {
      if (rings[i] === 'RoyalBloodRing') {
        rings[i] = 'MarkedRing';
      } else if (rings[i] && rings[i].id === 'RoyalBloodRing') {
        rings[i] = { id: 'MarkedRing', name: 'Anel Marcado', passive: 'Marca de Sangue Puro' };
      }
    }

    if (Array.isArray(save.equippedRings)) {
      for (let i = 0; i < save.equippedRings.length; i++) {
        if (save.equippedRings[i] === 'RoyalBloodRing') {
          save.equippedRings[i] = 'MarkedRing';
        } else if (save.equippedRings[i] && save.equippedRings[i].id === 'RoyalBloodRing') {
          save.equippedRings[i] = { id: 'MarkedRing', name: 'Anel Marcado', passive: 'Marca de Sangue Puro' };
        }
      }
    }

    return true;
  }

  return {
    AREAS, coordinates, exits, DIRECTIONS,
    getAreaById,
    buildRoom,
    checkSanctuaryGate,
    evaluateMarkedRingOnClear
  };
})();
