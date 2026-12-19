const lab = document.querySelector('#lab');
const lesson = lab.dataset.lesson;
const divider = lesson === 'divider';
const transistor = lesson === 'transistor';
const tasks = {
  led: 'Connect the loose wire to the negative rail to light the LED.',
  resistor: 'Run without a resistor, then replace the LED and keep it below 15 mA.',
  switch: 'Close the switch to light the LED. Open it again to turn it off.',
  divider: 'Get exactly 3 V at the midpoint of the two resistors.',
  transistor: 'Choose a base current that drives at least 8 mA through the LED.'
};
const options = {
  led: [['Leave open', 0], ['Positive (+)', 1], ['Negative (−)', 2]],
  resistor: [['No resistor', 0], ['100 Ω', 100], ['470 Ω', 470], ['1 kΩ', 1000]],
  switch: [['Open', 0], ['Closed', 1]],
  divider: [['1 kΩ', 1], ['2 kΩ', 2], ['3 kΩ', 3], ['5 kΩ', 5]],
  transistor: [['0 µA', 0], ['25 µA', 25], ['50 µA', 50], ['100 µA', 100]]
};
const initial = { led: 0, resistor: null, switch: 0, divider: 1, transistor: 0 };
const captions = { led: 'Return wire', resistor: 'Series resistance', switch: 'Switch position', divider: 'Upper resistance', transistor: 'Base current' };
const supply = divider || lesson === 'resistor' ? 9 : 5;
lab.innerHTML = `
  <div class="lab-top"><strong>${tasks[lesson]}</strong><button class="restart" type="button">Reset</button></div>
  <svg viewBox="0 0 480 252" role="img" aria-label="${supply} volt practice board" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id="holes" width="24" height="24" patternUnits="userSpaceOnUse"><rect x="8" y="8" width="8" height="8" rx="2" fill="#493e33" stroke="#b6ab98" stroke-width="2"/></pattern>
      <radialGradient id="glow"><stop stop-color="#ffcd52"/><stop offset="1" stop-color="#ff6720" stop-opacity="0"/></radialGradient>
      <linearGradient id="body" x2="0" y2="1"><stop stop-color="#fffdf4"/><stop offset="1" stop-color="#ded5c3"/></linearGradient>
    </defs>
    <rect x="1" y="1" width="478" height="250" rx="18" fill="url(#body)"/>
    <path d="M40 20H450" stroke="#c24527" stroke-width="3"/><path d="M40 232H450" stroke="#206694" stroke-width="3"/>
    <path d="M40 24H456V48H40ZM40 204H456V228H40ZM40 60H456V192H40Z" fill="url(#holes)"/>
    <path d="M38 120H456" stroke="#c8beab" stroke-width="12"/>
    <text x="12" y="42" fill="#af3113">+</text><text x="12" y="222" fill="#155688">−</text>
    <rect x="12" y="83" width="77" height="79" rx="8" fill="#312a25"/><path d="M12 102V91Q12 83 20 83H81Q89 83 89 91V102" fill="#bd4e27"/>
    <text x="51" y="138" text-anchor="middle" fill="white">${supply} V</text>
    <g fill="none" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
      <path d="M60 83V36H132" stroke="#c34424"/><path d="M60 162V216H132" stroke="#296080"/>
      <path d="M132 36V84H252V156H324" stroke="#796e61"/>
      <path id="return" stroke="#116750"/>
    </g>
    <g id="part"><rect x="154" y="70" width="76" height="28" rx="10" fill="#deb978" stroke="#826240" stroke-width="2"/>
      <path d="M167 71V97M216 71V97" stroke="#774833" stroke-width="6"/><path d="M179 71V97" stroke="#433325" stroke-width="6"/>
      <text x="190" y="57" text-anchor="middle" id="ohms"/></g>
    ${divider ? '<rect x="274" y="142" width="38" height="28" rx="8" fill="#deb978" stroke="#826240"/><text x="292" y="190" text-anchor="middle">1 kΩ</text><circle cx="252" cy="120" r="8" fill="#a1381c"/><text x="273" y="126">V out</text>' : '<circle id="halo" cx="252" cy="120" r="65" fill="url(#glow)"/><circle id="bulb" cx="252" cy="120" r="22" stroke="#722711" stroke-width="3"/><circle cx="245" cy="112" r="6" fill="#fff" opacity=".55"/><text id="burn" x="252" y="128" fill="white" text-anchor="middle">×</text>'}
    ${lesson === 'switch' ? '<path id="lever" stroke="#312923" stroke-width="10" stroke-linecap="round"/><circle cx="396" cy="156" r="8" fill="#386a5e"/>' : ''}
    ${transistor ? '<path d="M361 155V96H430" stroke="#c76012" stroke-width="5" fill="none"/><text x="362" y="79" text-anchor="middle">Base</text><rect x="330" y="135" width="64" height="42" rx="10" fill="#292724"/><text x="362" y="162" fill="white" text-anchor="middle">NPN</text>' : ''}
  </svg>
  <fieldset><legend>${captions[lesson]}</legend></fieldset>
  <div class="meter" role="status"><strong></strong><span></span></div>`;
const get = s => lab.querySelector(s);
let tried = false;
const choices = options[lesson];
const controls = choices.map(([label, value]) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', () => update(value));
  get('fieldset').append(button);
  return button;
});
function update(value) {
  controls.forEach((b, i) => b.setAttribute('aria-pressed', String(value === choices[i][1])));
  const resistance = lesson === 'resistor' ? value : divider ? value * 1000 : 330;
  const open = lesson === 'led' ? value !== 2 : lesson === 'switch' && !value;
  const burn = lesson === 'resistor' && value !== null && value < 350;
  const volts = divider ? supply / (value + 1) : 0;
  // Red LED: 2 V forward drop. Saturated NPN: 0.2 V drop, gain 100 before saturation.
  const current = open || !resistance ? 0 : transistor ? Math.min(value / 10, (supply - 2.2) * 1000 / resistance) : (supply - 2) * 1000 / resistance;
  get('#part').style.visibility = resistance ? 'visible' : 'hidden';
  get('#ohms').textContent = resistance >= 1000 ? `${resistance / 1000} kΩ` : `${resistance} Ω`;
  let wire = 'M324 156H396V216H132';
  if (lesson === 'led' && open) wire = value ? 'M324 156H396V36H132' : 'M324 156H396V180';
  if (lesson === 'switch') {
    wire = 'M396 156V216H132';
    get('#lever').setAttribute('d', `M324 156L396 ${value ? 156 : 98}`);
  }
  if (value === null) wire = '';
  get('#return').setAttribute('d', wire);
  if (!divider) {
    get('#halo').style.opacity = burn ? 0 : Math.min(1, current / 9);
    get('#bulb').setAttribute('fill', burn ? '#332824' : current ? '#ff4820' : '#9a4034');
    get('#burn').style.visibility = burn ? 'visible' : 'hidden';
  }
  let result, solved;
  switch (lesson) {
    case 'led':
      solved = !open;
      result = solved ? 'It lights! The return wire completes the loop.' : value ? 'Both ends are at the same voltage. Try the other rail.' : 'The loose end breaks the loop.';
      break;
    case 'resistor':
      if (value === 0) tried = true;
      solved = tried && !burn && current > 0 && current < 15;
      result = value === null ? 'Choose a connection. Each test starts with a fresh virtual LED.' : burn ? 'Burned out! Choose a higher resistance to try a fresh LED.' : solved ? 'Safe current. The resistor drops the remaining 7 V.' : 'Safe! Now compare with no resistor, then fix it.';
      break;
    case 'switch':
      if (value) tried = true;
      solved = tried && !value;
      result = value ? 'Current flows. Open the switch again.' : solved ? 'Light off. A break anywhere stops the current.' : 'The contacts are apart. Close the switch.';
      break;
    case 'divider':
      solved = volts === 3;
      result = solved ? 'Exactly one third of the supply across the lower resistor.' : `Output too ${volts > 3 ? 'high. Increase' : 'low. Reduce'} the upper resistance.`;
      break;
    case 'transistor':
      solved = current >= 8;
      result = solved ? 'Saturated! The 330 Ω resistor now limits LED current.' : 'Try more base current. This model has a current gain of 100.';
  }
  get('.meter strong').textContent = divider ? `${volts.toFixed(2)} V` : burn ? 'Overload' : `${current.toFixed(1)} mA`;
  get('.meter span').textContent = result;
  lab.classList.toggle('solved', solved);
  if (solved) lab.dispatchEvent(new Event('solved', { bubbles: true }));
}
get('.restart').addEventListener('click', () => { tried = false; update(initial[lesson]); });
update(initial[lesson]);
