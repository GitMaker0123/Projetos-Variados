// js-gamepad.js - Leitura de Gamepad, direcao em 4 vias e navegacao de menus
const WitchGamepad = (() => {
  const state = {
    connected: false,
    id: null,
    aimDirection: 'right', // 'up' | 'down' | 'left' | 'right'
    moveX: 0,
    moveY: 0,
    jumpPressed: false,
    dashPressed: false,
    attackPressed: false,
    castPressed: false,
    interactPressed: false,
    pausePressed: false,
    mapPressed: false,
    inventoryPressed: false,
    forgePressed: false,
    confirmPressed: false,
    backPressed: false,
    navX: 0,
    navY: 0
  };

  const prevButtons = new Map();
  let deadzone = 0.25;

  function setDeadzone(val) {
    const n = Number(val);
    if (!Number.isNaN(n) && n >= 0.05 && n <= 0.8) {
      deadzone = n;
    }
  }

  function applyDeadzone(v) {
    if (Math.abs(v) < deadzone) return 0;
    const sign = Math.sign(v);
    return sign * ((Math.abs(v) - deadzone) / (1 - deadzone));
  }

  function justPressed(padIndex, btnIndex, pressedNow) {
    const key = `${padIndex}:${btnIndex}`;
    const wasPressed = prevButtons.get(key) || false;
    prevButtons.set(key, pressedNow);
    return pressedNow && !wasPressed;
  }

  function poll() {
    state.jumpPressed = false;
    state.dashPressed = false;
    state.attackPressed = false;
    state.castPressed = false;
    state.interactPressed = false;
    state.pausePressed = false;
    state.mapPressed = false;
    state.inventoryPressed = false;
    state.forgePressed = false;
    state.confirmPressed = false;
    state.backPressed = false;
    state.navX = 0;
    state.navY = 0;

    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let activePad = null;
    for (let i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected) {
        activePad = { pad: pads[i], index: i };
        break;
      }
    }

    if (!activePad) {
      prevButtons.clear();
      state.connected = false;
      state.id = null;
      state.moveX = 0;
      state.moveY = 0;
      return state;
    }

    const { pad, index } = activePad;
    state.connected = true;
    state.id = pad.id || `Gamepad ${index + 1}`;

    const axX = applyDeadzone(pad.axes[0] || 0);
    const axY = applyDeadzone(pad.axes[1] || 0);

    const dpadUp = Boolean(pad.buttons[12] && pad.buttons[12].pressed);
    const dpadDown = Boolean(pad.buttons[13] && pad.buttons[13].pressed);
    const dpadLeft = Boolean(pad.buttons[14] && pad.buttons[14].pressed);
    const dpadRight = Boolean(pad.buttons[15] && pad.buttons[15].pressed);

    let mx = axX;
    let my = axY;
    if (dpadLeft) mx = -1;
    if (dpadRight) mx = 1;
    if (dpadUp) my = -1;
    if (dpadDown) my = 1;

    state.moveX = Math.max(-1, Math.min(1, mx));
    state.moveY = Math.max(-1, Math.min(1, my));

    // Direcao estrita em 4 direcoes (cima, baixo, esquerda, direita)
    if (Math.abs(state.moveX) > 0.15 || Math.abs(state.moveY) > 0.15) {
      if (Math.abs(state.moveY) >= Math.abs(state.moveX)) {
        state.aimDirection = state.moveY < 0 ? 'up' : 'down';
      } else {
        state.aimDirection = state.moveX < 0 ? 'left' : 'right';
      }
    }

    // Navegacao discreta por D-pad para menus/inventario/pausa
    if (justPressed(index, 12, dpadUp)) state.navY = -1;
    if (justPressed(index, 13, dpadDown)) state.navY = 1;
    if (justPressed(index, 14, dpadLeft)) state.navX = -1;
    if (justPressed(index, 15, dpadRight)) state.navX = 1;

    const edge = pad.buttons.map((b,i)=>justPressed(index,i,Boolean(b?.pressed)));
    // D-pad is reserved for menu navigation; action buttons are configurable.
    const mapping=WitchOptions.gamepad();
    for(const [action,button] of Object.entries(mapping)) if(edge[button])state[action]=true;
    state.confirmPressed=!!edge[0];state.backPressed=!!edge[1];
    return state;
  }

  return {
    poll,
    setDeadzone,
    getState: () => state
  };
})();
