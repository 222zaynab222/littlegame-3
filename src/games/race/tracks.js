import {TrackMap} from './trackMap.js';
import {TRACK_DATA} from './trackData.js';
import {DRIVER_BRAIN} from './driverBrain.js';
import {NeuralNetwork} from '../../engine/neuralNetwork.js';

// The five circuits. hint = rough racing direction at the finish line (used when trackData.js is regenerated).
export const TRACKS = [
  {name:'Crypt Courtyard', hint:{x:1, y:0}},
  {name:'Swamp Loop', hint:{x:1, y:0}},
  {name:'Ghost Bridges',      hint:{x:1, y:0}},
  {name:'Forbidden Manor',    hint:{x:0, y:1}},
  {name:'The Nightmare',      hint:{x:1, y:0}},
];

const maps = [];

// The TrackMap of a circuit, built once from the precomputed data.
export function trackMap(index){
  return maps[index] || (maps[index] = TrackMap.fromData(TRACK_DATA[index]));
}

// The driver brain: one saved from the Garage in this browser, otherwise the shipped one.
export const BRAIN_KEY = 'hmgp.driverBrain';
export function loadDriverBrain(){
  try {
    const saved = localStorage.getItem(BRAIN_KEY);
    if (saved) return NeuralNetwork.fromJSON(JSON.parse(saved));
  } catch (e) { /* storage blocked: use the shipped brain */ }
  return NeuralNetwork.fromJSON(DRIVER_BRAIN);
}
