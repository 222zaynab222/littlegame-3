import {Vehicle} from './vehicle.js';

// A Vehicle driven by the keyboard: the keys give a desired velocity and the usual
// steering formula (desired - velocity, limited to maxForce) gives inertia.
// Arrows, WASD and ZQSD (AZERTY) all work.
export class Player extends Vehicle{
  constructor(x, y){
    super(x, y);
    this.maxSpeed = 2.4; this.maxForce = .35; this.r = 7;
  }

  // the input direction, normalised (x, y in -1..1)
  static input(keys){
    let x = 0, y = 0;
    if (keys.arrowleft || keys.a || keys.q) x -= 1;
    if (keys.arrowright || keys.d) x += 1;
    if (keys.arrowup || keys.w || keys.z) y -= 1;
    if (keys.arrowdown || keys.s) y += 1;
    if (x && y) { x *= Math.SQRT1_2; y *= Math.SQRT1_2; }
    return {x, y};
  }

  // pure behaviour: steering force toward the velocity the keys ask for (zero keys = brake)
  keyboard(keys){
    const d = Player.input(keys);
    return this.steer(d.x * this.maxSpeed, d.y * this.maxSpeed);
  }
}
