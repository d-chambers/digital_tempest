// Pieces that the campaign screens share: making elements, writing numbers, and pictures of machines and pilots.
import { helpButton } from '../help.js';
import { emblem, trace } from './marks.js';
import { story } from '../../data/story.js';

const ASSETS = new URL('../../../assets/', import.meta.url);

/** h('p', { class: 'dim' }, 'text', node, ...) makes an element. */
export function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
    else if (typeof value === 'boolean') node[name] = value;
    else if (value !== null && value !== undefined) node.setAttribute(name, value);
  }
  node.append(...children.flat(Infinity).filter((child) => child !== null && child !== undefined && child !== false));
  return node;
}
export const paragraphs = (lines) => lines.map((line) => h('p', {}, line));
export const number = (value) => Math.round(value).toLocaleString('en');
export const count = (n, one) => `${number(n)} ${one}${n === 1 ? '' : 's'}`;
export const capital = (text) => text[0].toUpperCase() + text.slice(1);
/** `limit`, if given, marks how far the bar could go. */
export const bar = (share, limit = null) => h('div', { class: `bar${limit === null && share < 0.35 ? ' low' : ''}` }, h('i', { style: `width:${Math.round(share * 100)}%` }), limit === null ? null : h('u', { style: `left:${Math.round(limit * 100)}%` }));

/** A button for something that cannot be undone: the first press asks, a second one does it. */
export function sure(props, text, question, action) {
  let asked = 0;
  // Holding Enter down is one press, however often the browser repeats it.
  const button = h('button', { ...props, onkeydown: (event) => event.repeat && event.preventDefault(), onclick: () => {
    if (asked && Date.now() - asked > 350) return action();
    if (!asked) {
      asked = Date.now();
      button.textContent = question;
      button.classList.add('ask');
      setTimeout(() => { asked = 0; button.textContent = text; button.classList.remove('ask'); }, 4000);
    }
    return undefined;
  } }, text);
  return button;
}

/** `large` pictures are described for those who cannot see them; small ones stand beside a name. */
const picture = (file, size, large, what, instead) => {
  const image = h('img', { ...size, src: new URL(file, ASSETS), decoding: 'sync', alt: large ? what : '', onerror: () => image.replaceWith(instead()) });
  return image;
};
const portraitFile = ({ look, named }, faction) => `portraits/${named ?? `${faction}-${look}`}`;
const whoIs = ({ named, name }) => (named ? story.named[named].name : name);
/** A pilot's portrait, or their trace if it cannot be loaded. */
export const portrait = (pilot, faction, large = true) => picture(`${portraitFile(pilot, faction)}.webp`, { class: 'portrait', width: 640, height: 800 }, large, `Portrait of ${whoIs(pilot)}`, () => trace(whoIs(pilot), faction));

let playing = { file: null, film: null };
/** The same portrait, moving. It stays still for whoever asks for less motion, and where the film cannot be played. */
export function livePortrait(pilot, faction) {
  const file = portraitFile(pilot, faction), still = portrait(pilot, faction);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return still;
  // The film goes on from where it was when a screen is drawn again.
  if (playing.file !== file) playing = { file, film: h('video', { class: 'film', src: new URL(`${file}.webm`, ASSETS), muted: true, loop: true, playsinline: '', 'aria-hidden': 'true' }) };
  const { film } = playing, over = h('span', { class: 'moving' }, still, film);
  film.onerror = () => film.remove();
  film.play().catch(() => {}); // refused, or taken off the page before it began: the still picture is under it
  return over;
}
/** A picture of a kind of machine, or its side's emblem if it cannot be loaded. */
export const shot = ({ id, name, faction }, large = true) => picture(`machines/${id}.webp`, { class: 'shot', width: 1080, height: 608 }, large, `Picture of the ${name}`, () => emblem(faction));

/** Something to pick by its picture. `mark` stands on the picture and `face` in its corner. */
export const tile = ({ picture: image, face = null, mark = null, name, on = false, locked = false, onclick, tall = false }, ...below) => h('button', { class: `tile${on ? ' on' : ''}${locked ? ' locked' : ''}${tall ? ' tall' : ''}`, 'aria-pressed': String(on), onclick },
  h('span', { class: 'view' }, image, face ? h('span', { class: 'face' }, face) : null, mark ? h('span', { class: 'mark-text' }, mark) : null), h('b', {}, name), ...below);

/** The question mark in the corner of a picture. */
export const corner = (title, sections) => { const button = helpButton(title, sections); button.classList.add('corner'); return button; };

/** Two or more views of one menu. */
export const views = (list, now, pick) => h('div', { class: 'row views' }, list.map(([id, label]) => h('button', { class: id === now ? 'on' : null, 'aria-pressed': String(id === now), onclick: () => pick(id) }, label)));
