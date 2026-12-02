// The four cars you can pick. `image` = the side-view picture shown on the car choice screen;
// in the race they are the top-down pixel cars of carSprites.js, in the same colours.
// maxSpeed in px/s, accel in px/s², turn in rad/s.
export const CAR_TYPES = [
  {name:'SILVER GHOST',  sub:'balanced', image:'assets/cars/car_silver.png', maxSpeed:150, accel:165, turn:3.3,
   colors:{body:'#c9ccd6', dark:'#6d7080', accent:'#3b5fc8', glass:'#2a2f45'}},
  {name:'PUMPKIN RUSH',  sub:'fast',     image:'assets/cars/car_orange.png', maxSpeed:164, accel:150, turn:3.0,
   colors:{body:'#f2621c', dark:'#8f3208', accent:'#181418', glass:'#c8ccd6'}},
  {name:'BUBBLEGUM BOO', sub:'nimble',   image:'assets/cars/car_pink.png', maxSpeed:146, accel:165, turn:3.8,
   colors:{body:'#f28ad8', dark:'#c1268e', accent:'#ffffff', glass:'#4a4a55'}},
  {name:'CHERRY BOW',    sub:'powerful', image:'assets/cars/car_cherry.png', maxSpeed:154, accel:195, turn:3.1,
   colors:{body:'#f4f2f4', dark:'#24202c', accent:'#c81e32', glass:'#24202c'}},
];

// what the learning cars use (the trained brain was taught with these numbers)
export const TRAINING_CAR = {name:'LEARNER', maxSpeed:150, accel:165, turn:3.3,
  colors:{body:'#9ad08a', dark:'#3f6b36', accent:'#e9f5c0', glass:'#1d2a1a'}};
