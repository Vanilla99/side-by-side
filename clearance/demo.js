'use strict';
const $ = id => document.getElementById(id);
const lang = new URLSearchParams(location.search).get('lang');
const zh = lang === 'zh' || (!lang && navigator.language.startsWith('zh'));
const say = (chinese, english) => zh ? chinese : english;
if (zh) {
  document.documentElement.lang = 'zh';
  document.title = '开口更宽，抽屉怎么还会撞？ · Side by Side';
  document.querySelectorAll('[data-zh]').forEach(el => el.textContent = el.dataset.zh);
  const title = document.querySelector('h1');
  const line = document.createElement('span');
  line.textContent = '抽屉怎么还会撞？';
  title.replaceChildren('开口更宽，',line);
  $('lang').href = '?lang=en';
  $('lang').lang = 'en';
  $('lang').textContent = 'EN';
  $('home').href = $('more').href = '../?lang=zh';
}
const {checkDrawer} = DrawerClearance;
const X = value => 40 + value * 9;
const asPath = (id, path) => $(id).setAttribute('d', path);
let target;
const copyLabel = $('copy').textContent;
function redraw() {
  const b = $('b').valueAsNumber, c = $('c').valueAsNumber, d = c + 54;
  const {state, left, right, center, canShift} = checkDrawer({opening:[0,b], drawer:[c,d]});
  $('bOut').value = b + ' cm';
  $('cOut').value = c + ' cm';
  for (const btn of document.querySelectorAll('[data-b]')) {
    btn.setAttribute('aria-pressed', b === Number(btn.dataset.b) && c === 2);
  }
  $('front').setAttribute('transform', 'translate(' + X(c) + ' 0)');
  $('door').setAttribute('transform', 'translate(' + X(b) + ' 0)');
  $('overlap').setAttribute('x',X(b));
  $('overlap').setAttribute('width',Math.max(0,-right)*9);
  const contact = x => 'M' + X(x) + ' 85v146';
  asPath('touch', (left === 0 ? contact(c) : '') + (right === 0 ? contact(b) : ''));
  asPath('pointer', right < 0 ? 'M' + X((b+d)/2) + ' 85l-10 -16h20Z' : '');
  asPath('top', 'M40 54V39H' + X(b) + 'V54');
  asPath('bottom', 'M' + X(c) + ' 263v15H' + X(d) + 'V263');
  $('openingLabel').setAttribute('x',X(b/2));
  $('frontLabel').setAttribute('x',X((c+d)/2));
  $('openingLabel').textContent = '0 – ' + b;
  $('frontLabel').textContent = c + ' – ' + d;
  document.body.dataset.state = state;
  const side = right === 0 && left === 0 ? say('两侧','Both edges') : right === 0 ? say('右侧','Right edge') : say('左侧','Left edge');
  $('state').textContent = state === 'blocked' ? say('右边挡住 ','Right overlap · ') + (-right) + ' cm' :
    state === 'touch' ? side + say('刚好相碰', left === right ? ' touch' : ' touches') :
    say('两边都有空隙','Both sides clear');
  $('numbers').textContent = say('左 ','Left ') + left + ' cm　' + say('右 ','Right ') + right + ' cm';
  $('diagramTitle').textContent = [$('openingLabel').textContent, $('frontLabel').textContent, $('state').textContent].join(' · ');
  target = canShift ? c + center : null;
  $('align').disabled = !canShift || center === 0;
  $('align').textContent = !canShift ? say('开口须大于 54 cm','Open beyond 54 cm') :
    center === 0 ? say('已居中','Already centered') :
    (center < 0 ? say('抽屉向左挪 ','Move left ') : say('抽屉向右挪 ','Move right ')) + Math.abs(center) + say(' cm，试试居中',' cm to center');
  $('snippet').textContent = [
    "const {checkDrawer} = require('./clearance.js')",
    'const fit = checkDrawer({',
    '  opening: [0, ' + b + '],',
    '  drawer: [' + c + ', ' + d + "], unit: 'cm'",
    '})',
    'console.log(fit.state, fit.left, fit.right)',
    '// ' + state + ' ' + left + ' ' + right
  ].join('\n');
  $('copy').textContent = copyLabel;
  $('lang').search = new URLSearchParams({lang:zh?'en':'zh',b,c});
}
function syncAddress() {
  const url = new URL(location.href);
  for (const id of ['b','c']) url.searchParams.set(id, $(id).value);
  history.replaceState(history.state, '', url);
}
for (const id of ['b','c']) {
  const value = new URLSearchParams(location.search).get(id);
  if (value && Number(value) >= Number($(id).min) && Number(value) <= Number($(id).max)) $(id).value = value;
  $(id).addEventListener('input',redraw);
  $(id).addEventListener('change',syncAddress);
}
document.querySelectorAll('[data-b]').forEach(btn => btn.addEventListener('click',() => {
  $('c').value = 2;
  $('b').value = btn.dataset.b;
  redraw();
  syncAddress();
}));
$('align').addEventListener('click',() => { $('c').value = target; redraw(); syncAddress(); });
$('copy').addEventListener('click',async () => {
  try {
    await navigator.clipboard.writeText($('snippet').textContent);
    $('copy').textContent = say('已复制','Copied');
  } catch {
    const range = document.createRange();
    range.selectNodeContents($('snippet'));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    $('copy').textContent = say('已选中，请复制','Selected · copy now');
  }
});
redraw();
