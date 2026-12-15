// js-db.js - Camada de persistencia com IndexedDB para The Exiled Mad Witch
const WitchDB = (() => {
  const DB_NAME = 'ExiledMadWitchDB';
  const DB_VERSION = 1;
  const STORE_SAVES = 'game_saves';
  const STORE_SETTINGS = 'game_settings';

  let dbInstance = null;

  const CLASS_PRESETS = {
    bruxa: {
      label: 'Bruxa',
      level: 1,
      hpMax: 75,
      peMax: 100,
      pmMax: 220,
      starterSpell: 'rajada_de_vento',
      stats: { vitalidade: 10, capacidade: 10, resistencia: 10, inteligencia: 12, fe: 12, obscuridade: 10, forca: 9, destreza: 10 }
    },
    cleriga: {
      label: 'Clériga',
      level: 1,
      hpMax: 90,
      peMax: 115,
      pmMax: 210,
      starterSpell: 'rajada_de_vento',
      stats: { vitalidade: 13, capacidade: 12, resistencia: 11, inteligencia: 9, fe: 15, obscuridade: 8, forca: 10, destreza: 9 }
    },
    alquimista: {
      label: 'Alquimista',
      level: 1,
      hpMax: 80,
      peMax: 120,
      pmMax: 220,
      starterSpell: 'torrente_de_gelo',
      stats: { vitalidade: 11, capacidade: 14, resistencia: 12, inteligencia: 12, fe: 9, obscuridade: 10, forca: 9, destreza: 11 }
    },
    maga: {
      label: 'Maga',
      level: 1,
      hpMax: 70,
      peMax: 95,
      pmMax: 255,
      starterSpell: 'lanca_de_raio',
      stats: { vitalidade: 9, capacidade: 9, resistencia: 9, inteligencia: 16, fe: 11, obscuridade: 10, forca: 8, destreza: 11 }
    },
    maga_sortilegios: {
      label: 'Maga de Sortilégios',
      level: 1,
      hpMax: 72,
      peMax: 100,
      pmMax: 245,
      starterSpell: 'rajada_de_vento',
      stats: { vitalidade: 9, capacidade: 10, resistencia: 9, inteligencia: 12, fe: 9, obscuridade: 16, forca: 8, destreza: 12 }
    },
    piromantica: {
      label: 'Piromântica',
      level: 1,
      hpMax: 82,
      peMax: 105,
      pmMax: 225,
      starterSpell: 'bola_de_fogo',
      stats: { vitalidade: 11, capacidade: 11, resistencia: 10, inteligencia: 14, fe: 8, obscuridade: 10, forca: 12, destreza: 10 }
    }
  };

  function formatSpellName(spellId) {
    const map = {
      rajada_de_vento: 'Rajada de Vento',
      bola_de_fogo: 'Bola de Fogo',
      torrente_de_gelo: 'Torrente de Gelo',
      lanca_de_raio: 'Lança de Raio'
    };
    return map[spellId] || spellId;
  }

  function createDefaultSave(slotId = 'slot_1', classId = 'bruxa') {
    const preset = CLASS_PRESETS[classId] || CLASS_PRESETS.bruxa;
    return {
      slotId,
      updatedAt: new Date().toISOString(),
      classId: CLASS_PRESETS[classId] ? classId : 'bruxa',
      className: preset.label,
      level: preset.level,
      hp: preset.hpMax,
      hpMax: preset.hpMax,
      pe: preset.peMax,
      peMax: preset.peMax,
      pm: preset.pmMax,
      pmMax: preset.pmMax,
      fragments: 0,
      valuables: { crystals: 0, stones: 0, jewels: 0, minorSouls: 0, someoneSouls: 0 },
      essenceSplinters: 0,
      ngPlusCycle: 0,
      currentArea: 'vala_de_descarte',
      currentRoom: 1,
      mapVisited: {},
      mapPins: {},
      restingAtBench: false,
      aimDirection: 'right',
      selectedSpellIndex: 0,
      abilities: {
        dash: true,
        doubleJump: true,
        swim: true,
        climb: true
      },
      stats: { ...preset.stats },
      defeatedBosses: [],
      equippedRings: [null, null, null, null],
      inventory: {
        weapons: [{ id: 'adaga_exilio', name: 'Adaga do Exílio', damage: 12, speed: 1.15 }],
        shields: [{ id: 'broquel_ferrugem', name: 'Broquel Enferrujado', defense: 8 }],
        consumables: [{ id: 'frasco_essencia', name: 'Frasco de Essência', count: 3, effect: 'Restaura 40 PV e 50 PM' }],
        staffs: [{ id: 'cajado_ramos', name: 'Cajado de Ramos Cinzentos', magicPower: 1.0 }],
        wands: [{ id: 'varinha_fagulha', name: 'Varinha de Fagulha', castSpeed: 1.1 }],
        armors: [{ id: 'trapos_bruxa', name: 'Trapos da Exilada', defense: 6, weight: 4 }],
        rings: [],
        souls: [],
        spells: [
          {
            id: preset.starterSpell,
            baseId: preset.starterSpell,
            name: formatSpellName(preset.starterSpell),
            baseDamage: 18,
            plusLevel: 0,
            effects: [preset.starterSpell]
          },
          {
            id: 'bola_de_fogo',
            baseId: 'bola_de_fogo',
            name: 'Bola de Fogo',
            baseDamage: 24,
            plusLevel: 0,
            effects: ['explosao_area', 'queimadura']
          }
        ],
        other: []
      },
      unlockFlags: {
        isNGPlus: false,
        MadAlchemistSoul: false,
        KingsSoul: false,
        RoyalBloodRing: false
      }
    };
  }

  function open() {
    if (dbInstance) return Promise.resolve(dbInstance);
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_SAVES)) {
          db.createObjectStore(STORE_SAVES, { keyPath: 'slotId' });
        }
        if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
          db.createObjectStore(STORE_SETTINGS, { keyPath: 'id' });
        }
      };
      request.onsuccess = (event) => {
        dbInstance = event.target.result;
        resolve(dbInstance);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async function saveGame(saveData) {
    const db = await open();
    saveData.updatedAt = new Date().toISOString();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SAVES, 'readwrite');
      const store = tx.objectStore(STORE_SAVES);
      const req = store.put(saveData);
      req.onsuccess = () => resolve(saveData);
      req.onerror = () => reject(req.error);
    });
  }

  async function loadGame(slotId = 'slot_1') {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SAVES, 'readonly');
      const store = tx.objectStore(STORE_SAVES);
      const req = store.get(slotId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveSettings(settingsObj) {
    const db = await open();
    const payload = Object.assign({ id: 'global_settings', masterVolume: 0.7, deadzone: 0.25 }, settingsObj);
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SETTINGS, 'readwrite');
      const store = tx.objectStore(STORE_SETTINGS);
      const req = store.put(payload);
      req.onsuccess = () => resolve(payload);
      req.onerror = () => reject(req.error);
    });
  }

  async function loadSettings() {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SETTINGS, 'readonly');
      const store = tx.objectStore(STORE_SETTINGS);
      const req = store.get('global_settings');
      req.onsuccess = () =>
        resolve(req.result || { id: 'global_settings', masterVolume: 0.7, deadzone: 0.25 });
      req.onerror = () => reject(req.error);
    });
  }

  return {
    CLASS_PRESETS,
    createDefaultSave,
    saveGame,
    loadGame,
    saveSettings,
    loadSettings
  };
})();
