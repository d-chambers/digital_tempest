// What a player needs to read only once or twice stands behind a question mark, one for each panel.

let card = null;

function make() {
  card = document.createElement('dialog');
  card.className = 'help';
  card.innerHTML = '<header><h2></h2><button aria-label="Close">✕</button></header><div></div>';
  card.querySelector('button').onclick = () => card.close();
  card.onclick = (event) => { if (event.target === card) card.close(); }; // beside the card
  document.body.append(card);
}

/** Opens the card with these elements in it. */
export function openCard(title, ...nodes) {
  if (!card) make();
  const [head, body] = card.children;
  head.firstChild.textContent = title;
  body.replaceChildren(...nodes);
  // It lies outside of every screen, so it is told whose colours to wear.
  card.dataset.faction = document.querySelector('.battle:not([hidden])[data-faction]')?.dataset.faction ?? document.getElementById('app')?.dataset.faction ?? '';
  if (!card.open) card.showModal();
  body.scrollTop = 0;
}
export const closeCard = () => card?.close();

/** Opens the card with something to read. `sections` are [heading or null, ...texts], and a text may be [name, explanation]. Empty ones are left out. */
export function openHelp(title, sections) {
  openCard(title, ...sections.map(([heading, ...texts]) => [heading, texts.filter(Boolean)]).filter(([, texts]) => texts.length).flatMap(([heading, texts]) => [
    ...(heading ? [Object.assign(document.createElement('h3'), { textContent: heading })] : []),
    ...texts.map((text) => {
      const line = document.createElement('p');
      if (Array.isArray(text)) line.append(Object.assign(document.createElement('b'), { textContent: text[0] }), ` ${text[1]}`);
      else line.textContent = text;
      return line;
    }),
  ]));
}

/** The question mark itself. `sections` may be a function, called when it is pressed. */
export function helpButton(title, sections) {
  const button = Object.assign(document.createElement('button'), { className: 'what', textContent: '?', onclick: () => openHelp(title, typeof sections === 'function' ? sections() : sections) });
  button.dataset.place = `help ${title}`;
  button.setAttribute('aria-label', `Help: ${title}`);
  return button;
}
