// Small DOM overlays shared by scenes: "Press E" prompt, toast message, hallway intro fade.
// They are created here so index.html stays a plain entry point.
document.body.insertAdjacentHTML('beforeend', `
  <div id="prompt"></div>
  <div id="toast"></div>
  <div id="fade">The door slams shut behind you…<br><span style="font-size:10px;opacity:.6">something waits on the lectern</span></div>`);

export function toast(msg){
  const el = document.getElementById('toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2200);
}

export function showFade(){
  const el = document.getElementById('fade');
  el.classList.remove('play'); void el.offsetWidth; el.classList.add('play');
}
