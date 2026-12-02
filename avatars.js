((root) => {
  "use strict";

  const species = [
    { name: "Gato", color: "#deaa80", ears: '<path d="M25 42 21 17 42 29M75 42 79 17 58 29" fill="COLOR" stroke="#293b38" stroke-width="3"/>' },
    { name: "Raposa", color: "#ec945e", ears: '<path d="M23 45 18 12 43 29M77 45 82 12 57 29" fill="COLOR" stroke="#293b38" stroke-width="3"/>' },
    { name: "Urso", color: "#b98966", ears: '<circle cx="27" cy="30" r="13" fill="COLOR" stroke="#293b38" stroke-width="3"/><circle cx="73" cy="30" r="13" fill="COLOR" stroke="#293b38" stroke-width="3"/>' },
    { name: "Coelho", color: "#d3b6d5", ears: '<ellipse cx="34" cy="22" rx="8" ry="22" fill="COLOR" stroke="#293b38" stroke-width="3"/><ellipse cx="66" cy="22" rx="8" ry="22" fill="COLOR" stroke="#293b38" stroke-width="3"/>' },
    { name: "Cachorro", color: "#d5ad72", ears: '<ellipse cx="23" cy="48" rx="11" ry="21" fill="COLOR" stroke="#293b38" stroke-width="3"/><ellipse cx="77" cy="48" rx="11" ry="21" fill="COLOR" stroke="#293b38" stroke-width="3"/>' },
    { name: "Guaxinim", color: "#9bacaa", ears: '<path d="M25 42 23 19 43 30M75 42 77 19 57 30" fill="COLOR" stroke="#293b38" stroke-width="3"/>' },
    { name: "Leão", color: "#e5b35e", ears: '<circle cx="50" cy="55" r="41" fill="#b8794f" stroke="#293b38" stroke-width="3"/>' },
    { name: "Panda", color: "#e6e5d8", ears: '<circle cx="27" cy="29" r="12" fill="#354a48" stroke="#293b38" stroke-width="3"/><circle cx="73" cy="29" r="12" fill="#354a48" stroke="#293b38" stroke-width="3"/>' },
    { name: "Coala", color: "#a9bec1", ears: '<circle cx="20" cy="40" r="16" fill="COLOR" stroke="#293b38" stroke-width="3"/><circle cx="80" cy="40" r="16" fill="COLOR" stroke="#293b38" stroke-width="3"/>' },
    { name: "Coruja", color: "#a991c6", ears: '<path d="M23 43 25 21 40 31M77 43 75 21 60 31" fill="COLOR" stroke="#293b38" stroke-width="3"/>' }
  ];
  const styles = [
    { name: "aventureiro", background: "#325e52", accessory: '<path d="M32 30q18-17 36 0" fill="#d2a96f" stroke="#293b38" stroke-width="3"/><path d="M28 31h44" stroke="#293b38" stroke-width="4" stroke-linecap="round"/>' },
    { name: "astronauta", background: "#395470", accessory: '<circle cx="50" cy="54" r="39" fill="none" stroke="#d7eff2" stroke-width="4"/><path d="M25 83h50" stroke="#d7eff2" stroke-width="6" stroke-linecap="round"/>' },
    { name: "mago", background: "#625278", accessory: '<path d="M28 31 48 4 63 29 73 32Z" fill="#8f83cb" stroke="#293b38" stroke-width="3"/><circle cx="49" cy="20" r="3" fill="#f3d87a"/>' },
    { name: "realeza", background: "#765b55", accessory: '<path d="M31 30 27 16 40 23 50 12 60 23 73 16 69 30Z" fill="#f2cb68" stroke="#293b38" stroke-width="3"/>' },
    { name: "músico", background: "#476276", accessory: '<path d="M15 52a35 35 0 0 1 70 0" fill="none" stroke="#f1c96e" stroke-width="6"/><rect x="11" y="46" width="10" height="19" rx="4" fill="#f1c96e"/><rect x="79" y="46" width="10" height="19" rx="4" fill="#f1c96e"/>' },
    { name: "jardineiro", background: "#325e52", accessory: '<path d="M28 32q22-9 44 0M36 28q0-16 14-18 14 2 14 18" fill="#d2a96f" stroke="#293b38" stroke-width="3"/><path d="M50 11q6-10 14-6-2 8-14 9" fill="#78d5aa"/>' },
    { name: "cientista", background: "#395470", accessory: '<circle cx="37" cy="52" r="10" fill="none" stroke="#d7eff2" stroke-width="3"/><circle cx="63" cy="52" r="10" fill="none" stroke="#d7eff2" stroke-width="3"/><path d="M47 52h6" stroke="#d7eff2" stroke-width="3"/>' },
    { name: "marinheiro", background: "#395470", accessory: '<path d="M29 30 34 18h32l5 12Z" fill="#e6e5d8" stroke="#293b38" stroke-width="3"/><path d="M35 26h30" stroke="#476276" stroke-width="4"/>' },
    { name: "pirata", background: "#765b55", accessory: '<path d="M24 30q26-21 52 0l-8 5H32Z" fill="#354a48" stroke="#293b38" stroke-width="3"/><circle cx="50" cy="26" r="4" fill="#e6e5d8"/><path d="M24 50h20v8q-10 7-20 0Z" fill="#354a48"/>' },
    { name: "chef", background: "#625278", accessory: '<path d="M31 29q-8-10 2-14 2-12 17-8 15-4 17 8 10 4 2 14Z" fill="#e6e5d8" stroke="#293b38" stroke-width="3"/>' },
    { name: "detetive", background: "#476276", accessory: '<path d="M26 31h48M33 29q17-23 34 0Z" fill="#b98966" stroke="#293b38" stroke-width="3"/><circle cx="65" cy="53" r="9" fill="none" stroke="#e9b55b" stroke-width="3"/><path d="m71 60 8 8" stroke="#e9b55b" stroke-width="3"/>' },
    { name: "artista", background: "#765b55", accessory: '<path d="M28 30q3-18 22-18t22 18Z" fill="#ec945e" stroke="#293b38" stroke-width="3"/><path d="M32 29h36" stroke="#293b38" stroke-width="3"/>' },
    { name: "explorador", background: "#325e52", accessory: '<path d="M23 31h54M32 29q2-19 18-19t18 19Z" fill="#d5ad72" stroke="#293b38" stroke-width="3"/><path d="M35 24h30" stroke="#765b55" stroke-width="3"/>' },
    { name: "atleta", background: "#395470", accessory: '<path d="M22 37q28-12 56 0" fill="none" stroke="#ef6c67" stroke-width="6"/><circle cx="50" cy="31" r="3" fill="#e6e5d8"/>' },
    { name: "florista", background: "#625278", accessory: '<circle cx="72" cy="30" r="6" fill="#ef6c67"/><circle cx="65" cy="27" r="5" fill="#f1c96e"/><circle cx="76" cy="23" r="5" fill="#d3b6d5"/><circle cx="71" cy="27" r="3" fill="#e6e5d8"/>' },
    { name: "estudante", background: "#476276", accessory: '<path d="m22 22 28-12 28 12-28 12Z" fill="#354a48" stroke="#293b38" stroke-width="3"/><path d="M74 24v13" stroke="#f2cb68" stroke-width="3"/>' },
    { name: "cowboy", background: "#765b55", accessory: '<path d="M22 31q28 10 56 0M32 29l4-16q14 6 28 0l4 16" fill="#b98966" stroke="#293b38" stroke-width="3"/>' },
    { name: "fotógrafo", background: "#395470", accessory: '<rect x="32" y="72" width="36" height="22" rx="5" fill="#354a48" stroke="#e6e5d8" stroke-width="2"/><circle cx="50" cy="83" r="7" fill="#7ec9e8" stroke="#293b38" stroke-width="2"/>' },
    { name: "ciclista", background: "#325e52", accessory: '<path d="M23 35q2-24 27-24t27 24Z" fill="#7ec9e8" stroke="#293b38" stroke-width="3"/><path d="M39 14v16M61 14v16" stroke="#e6e5d8" stroke-width="3"/>' },
    { name: "cozinheiro", background: "#765b55", accessory: '<path d="M35 80q15 9 30 0l5 17H30Z" fill="#d7eff2" stroke="#293b38" stroke-width="3"/><path d="M50 83v10" stroke="#ef6c67" stroke-width="3"/>' },
    { name: "vencedor", background: "#625278", accessory: '<path d="M29 31 25 19 39 25 50 10 61 25 75 19 71 31Z" fill="#f2cb68" stroke="#293b38" stroke-width="3"/><circle cx="50" cy="25" r="3" fill="#ef6c67"/>' },
    { name: "viajante", background: "#476276", accessory: '<path d="M30 31q20-16 40 0M32 25h36" fill="#d5ad72" stroke="#293b38" stroke-width="4"/><path d="M37 78q13 10 26 0l5 12-18 7-18-7Z" fill="#ef6c67"/>' },
    { name: "mergulhador", background: "#395470", accessory: '<rect x="25" y="43" width="50" height="22" rx="9" fill="none" stroke="#7ec9e8" stroke-width="4"/><path d="M50 44v20M75 48h8V30" fill="none" stroke="#7ec9e8" stroke-width="4"/>' },
    { name: "astrônomo", background: "#625278", accessory: '<path d="M28 31 48 4 65 30Z" fill="#395470" stroke="#293b38" stroke-width="3"/><path d="m49 15 2 4 4 1-3 3v4l-3-2-4 2 1-4-3-3 4-1Z" fill="#f2cb68"/>' },
    { name: "mecânico", background: "#325e52", accessory: '<path d="M30 32q2-18 20-18t20 18Z" fill="#476276" stroke="#293b38" stroke-width="3"/><circle cx="38" cy="30" r="6" fill="#7ec9e8" stroke="#293b38" stroke-width="2"/><circle cx="62" cy="30" r="6" fill="#7ec9e8" stroke="#293b38" stroke-width="2"/>' },
    { name: "surfista", background: "#395470", accessory: '<path d="M32 40h36l-3 14q-7 6-14 0h-2q-7 6-14 0Z" fill="#354a48" stroke="#293b38" stroke-width="3"/><path d="M35 44h11M54 44h11" stroke="#7ec9e8" stroke-width="2"/>' },
    { name: "herói", background: "#765b55", accessory: '<path d="M24 45q13-8 26-2 13-6 26 2l-4 15q-12 5-22-3-10 8-22 3Z" fill="#ef6c67" stroke="#293b38" stroke-width="3"/><circle cx="38" cy="53" r="3" fill="#e6e5d8"/><circle cx="62" cy="53" r="3" fill="#e6e5d8"/>' },
    { name: "festivo", background: "#625278", accessory: '<path d="M30 32 48 5 64 32Z" fill="#ef6c67" stroke="#293b38" stroke-width="3"/><circle cx="48" cy="7" r="4" fill="#f2cb68"/><circle cx="48" cy="22" r="3" fill="#f2cb68"/>' },
    { name: "hortelão", background: "#325e52", accessory: '<path d="M22 31h56M32 30q3-16 18-16t18 16" fill="#d5ad72" stroke="#293b38" stroke-width="3"/><path d="M35 25h30" stroke="#78d5aa" stroke-width="4"/>' },
    { name: "artesão", background: "#765b55", accessory: '<path d="M34 79q16 8 32 0l3 18H31Z" fill="#b98966" stroke="#293b38" stroke-width="3"/><path d="M43 85h14" stroke="#f2cb68" stroke-width="3"/>' }
  ];

  function isValid(id) {
    return Number.isInteger(id) && id >= 1 && id <= species.length * styles.length;
  }

  function parts(id) {
    if (id <= 50) return [species[Math.floor((id - 1) / 5)], styles[(id - 1) % 5]];
    const index = id - 51;
    return [species[Math.floor(index / (styles.length - 5))], styles[5 + index % (styles.length - 5)]];
  }

  function name(id) {
    if (!isValid(id)) return "";
    const [animal, style] = parts(id);
    return `${animal.name} ${style.name}`;
  }

  function markup(id) {
    if (!isValid(id)) return "";
    const [animal, style] = parts(id);
    const mask = animal.name === "Panda" || animal.name === "Guaxinim"
      ? '<ellipse cx="36" cy="52" rx="12" ry="10" fill="#536663"/><ellipse cx="64" cy="52" rx="12" ry="10" fill="#536663"/>'
      : "";
    const beak = animal.name === "Coruja"
      ? '<path d="m45 62 5 7 5-7Z" fill="#e9b55b"/>'
      : '<ellipse cx="50" cy="63" rx="5" ry="3" fill="#293b38"/><path d="M46 69q4 4 8 0" fill="none" stroke="#293b38" stroke-width="2" stroke-linecap="round"/>';
    return `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle cx="50" cy="50" r="50" fill="${style.background}"/>${animal.ears.replaceAll("COLOR", animal.color)}<ellipse cx="50" cy="57" rx="32" ry="29" fill="${animal.color}" stroke="#293b38" stroke-width="3"/>${mask}<circle cx="38" cy="53" r="4" fill="#293b38"/><circle cx="62" cy="53" r="4" fill="#293b38"/><circle cx="39" cy="52" r="1" fill="#fff"/><circle cx="63" cy="52" r="1" fill="#fff"/>${beak}${style.accessory}</svg>`;
  }

  function render(element, id) {
    element.innerHTML = markup(id);
  }

  root.BlefeAvatars = Object.freeze({ count: species.length * styles.length, isValid, name, markup, render });
})(globalThis);
