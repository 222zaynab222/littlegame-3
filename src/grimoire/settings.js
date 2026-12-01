import {sound} from '../core/sound.js';
import {Vehicle} from '../engine/vehicle.js';
import {BRAIN_KEY} from '../games/race/tracks.js';
import {house} from '../house/houseState.js';

const SCARE_LEVELS = ['on', 'soft', 'off'], SCARE_NAMES = {on: 'On', soft: 'Soft', off: 'Off'};

// Entries of the grimoire's "Settings" tab. value() is shown on the page; act() runs when the
// button is pressed and returns a short message for the toast (or nothing).
export const SETTINGS = [
  {
    name: 'Sound', desc: 'The low drone of the house, the creaks, the page flips and the mini-game sounds. (M also works anywhere.)',
    value: () => sound.isOn() ? 'On' : 'Off',
    button: () => sound.isOn() ? 'Turn sound off' : 'Turn sound on',
    act(){ sound.toggle(); },
  },
  {
    name: 'Jumpscares', desc: 'In the rooms of the house. On: faces that jump at you. Soft: a little ghost says boo. Off: the house stays creepy, but nothing jumps.',
    value: () => SCARE_NAMES[house.scares],
    button: () => 'Change: ' + SCARE_NAMES[SCARE_LEVELS[(SCARE_LEVELS.indexOf(house.scares) + 1) % 3]],
    act(){ house.scares = SCARE_LEVELS[(SCARE_LEVELS.indexOf(house.scares) + 1) % 3]; return 'Jumpscares: ' + SCARE_NAMES[house.scares]; },
  },
  {
    name: 'Debug view', desc: 'In the mini-games: shows the steering vectors, perception radii, the spatial grid and the FPS. (G also works in a game.)',
    value: () => Vehicle.debug ? 'On' : 'Off',
    button: () => Vehicle.debug ? 'Hide debug view' : 'Show debug view',
    act(){ Vehicle.debug = !Vehicle.debug; return Vehicle.debug ? 'Debug view on' : 'Debug view off'; },
  },
  {
    name: 'Race driver', desc: 'Race Cars rivals drive with the shipped brain, unless you saved a new one in the Garage. This puts the shipped brain back.',
    value: () => savedDriver() ? 'From the Garage' : 'Original',
    button: () => 'Restore original driver',
    act(){ try { localStorage.removeItem(BRAIN_KEY); } catch (e) {} return 'Original driver restored'; },
  },
];

function savedDriver(){ try { return Boolean(localStorage.getItem(BRAIN_KEY)); } catch (e) { return false; } }
