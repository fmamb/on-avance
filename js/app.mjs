import {brief, edition, reflexes, rounds, steps} from './contenus.mjs';
import {blank, conceptById, counterConcepts, counterOptions, follow, interactions, mapView, territoryById} from './parcours.mjs';
import {mountMap} from './carte.mjs';

const root = document.querySelector('#app');
const announcement = document.querySelector('#announcement');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const storageKey = 'ootb/on-avance/1';
const stage = {cover: 0, brief: 1, territories: 1, concepts: 2, pitch: 3, map: 4, counter: 5, reflexes: 6, end: 6};
const escape = source => String(source ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
const fmt = value => String(value).padStart(2, '0');
const button = (label, action, options = {}) => '<button type="button" class="button ' + (options.kind ?? 'secondary') + '" data-action="' + action + '"' +
  (options.id ? ' data-id="' + escape(options.id) + '"' : '') + (options.pressed === undefined ? '' : ' aria-pressed="' + options.pressed + '"') +
  (options.label ? ' aria-label="' + escape(options.label) + '"' : '') +
  (options.disabled ? ' disabled' : '') + '>' + escape(label) + '</button>';
const actions = (...items) => '<div class="actions">' + items.join('') + '</div>';
const title = (text, className = '') => '<h1 id="page-title" tabindex="-1" class="' + className + '">' + escape(text) + '</h1>';
const logo = '<a class="brand" href="' + edition.website + '"><img src="./assets/ootb.svg" alt="Out of the Box" width="34" height="34"><span aria-hidden="true">OUT OF<br>THE BOX</span></a>';
const sectionLabel = label => '<p class="eyebrow">' + escape(label) + '</p>';
let state = restore();
let stopStream;
let map;
let renderId = 0;

function restore() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey));
    if (saved && Object.hasOwn(stage, saved.screen) && Array.isArray(saved.history) && saved.history.every(id => interactions[id])) {
      return {...blank(), ...saved, compared: []};
    }
  } catch {}
  return blank();
}

function save() {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(state));
  } catch {}
}

function update(next, opts) {
  state = next;
  save();
  render(opts);
}

function navigate(screen, opts) {
  update({...state, screen}, opts);
}

function move(id, updates, opts) {
  update(follow(state, id, updates), {stream: true, ...opts});
}

function say(message) {
  announcement.textContent = '';
  requestAnimationFrame(() => { announcement.textContent = message; });
}

function progress() {
  const activeStage = stage[state.screen];
  return activeStage ? '<nav class="step-nav" aria-label="Progression"><ol>' + steps.map((step, index) => {
    const n = index + 1;
    return '<li class="' + (n < activeStage ? 'past' : '') + '"' + (n === activeStage ? ' aria-current="step"' : '') + '><span class="step-number" aria-hidden="true">' + fmt(n) + '</span><span class="step-label' + (n > activeStage ? ' sr-only' : '') + '">' + (n > activeStage ? 'Étape ' + n : escape(step)) + '</span></li>';
  }).join('') + '</ol></nav>' : '<span class="header-edition">' + edition.label + '</span>';
}

function header() {
  return '<header class="masthead"><div class="mast-inner">' + logo + progress() +
    '<div class="mast-actions">' + (state.screen === 'cover' ? '' : '<button class="about-trigger" type="button" data-action="replay">Recommencer</button>') +
    '<button class="about-trigger" type="button" data-action="about">À propos</button></div></div></header>';
}

function footer() {
  return '<footer class="footer"><div><span>OUT OF THE BOX <span class="footer-slash">/</span> ' + edition.label +
    '</span><span>' + (state.screen === 'cover' ? 'UNE EXPÉRIENCE INTERACTIVE' : 'LA TRAVERSE · CAS FICTIF') + '</span></div></footer>';
}

function methodDialog() {
  return '<dialog id="method" aria-labelledby="method-title"><div class="dialog-inner">' +
    '<div class="dialog-top">' + sectionLabel('Out of the Box / Exp. 01') + button('Fermer', 'close-about', {kind:'quiet'}) + '</div>' +
    '<h2 id="method-title">À propos de cette expérience</h2>' + edition.methodology.map(item => '<p>' + escape(item) + '</p>').join('') + '</div></dialog>';
}

function cover() {
  return '<div class="cover wrap"><div class="cover-copy"><div class="cover-meta">' +
    '<span class="tiny-square" aria-hidden="true"></span><span>' + edition.label + '</span><span class="meta-line"></span><span>' + edition.duration + '</span></div>' +
    '<h1 id="page-title" class="cover-title" tabindex="-1">On<br>avance<span class="cover-dot"><span class="sr-only">.</span></span></h1>' +
    '<p class="cover-signature">' + edition.signature.map(escape).join('<br>') + '</p>' +
    button('Commencer', 'start', {kind:'primary'}) +
    '</div><figure class="cover-art"><img src="./assets/cadres.webp" width="1040" height="1300" fetchpriority="high" alt="Des cadres indigo et orange suspendus se succèdent dans l’espace."></figure></div>';
}

function briefContext() {
  return '<aside class="brief-context" aria-labelledby="brief-name"><div class="brief-inner">' +
    sectionLabel('Dossier client / 01') +
    '<h2 id="brief-name">' + edition.museum + '</h2><p class="case-subtitle">' + brief.subtitle + '</p><p class="case-intro">' + brief.intro + '</p>' +
    '<details class="brief-details"' + (state.screen === 'brief' ? ' open' : '') + '><summary>Contexte et contraintes</summary>' +
    (state.screen === 'brief' ? '' : '<p class="case-intro-compact">' + escape(brief.intro) + '</p>') + '<dl>' +
    brief.facts.map(([label, fact]) => '<dt>' + escape(label) + '</dt><dd>' + escape(fact) + '</dd>').join('') +
    '</dl></details></div></aside>';
}

function history(skipLast = false) {
  const entries = (skipLast ? state.history.slice(0, -1) : state.history).map(id => interactions[id]);
  if (!entries.length) return '';
  return '<details class="history"><summary>Historique de la conversation <span>(' + entries.length + ')</span></summary><ol>' +
    entries.map(item => '<li><p><strong>Vous</strong> ' + escape(item.prompt) + '</p><p><strong>Claude GPT</strong> ' + escape(item.response) + '</p>' +
      (item.formulated.length ? '<ul>' + item.formulated.map(id => {
        const territory = territoryById[id];
        const concept = conceptById[id] ?? conceptById[id.replace(/^reco-/, '')];
        return '<li>' + (territory ? '<strong>' + escape(territory.title) + '</strong> — ' + escape(territory.hypothesis) : concept ? '<strong>' + escape(concept.name) + '</strong> — ' + escape(concept.idea) : '') + '</li>';
      }).join('') + '</ul>' : '') + '</li>').join('') + '</ol></details>';
}

function assistantMark() {
  return '<span class="assistant-mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
}

function reply(pending, lead) {
  const last = interactions[state.history.at(-1)];
  if (!last) return '<div class="assistant-row">' + assistantMark() + '<div><strong>' + edition.assistant + '</strong><p>' + escape(lead) + '</p></div></div>';
  return '<div class="message-prompt">' + sectionLabel('Vous') + '<p>' + escape(last.prompt) + '</p></div>' +
    '<div class="assistant-row">' + assistantMark() + '<div><strong>' + edition.assistant + '</strong>' +
    '<p data-stream' + (pending ? ' aria-hidden="true"' : '') + '>' + (pending ? '' : escape(last.response)) + '</p>' +
    (pending ? '<div class="stream-tools">' + button('Afficher la réponse complète', 'fast', {kind:'quiet'}) + '</div>' : '') + '</div></div>';
}

function workspace(step, body, pending, lead) {
  return '<div class="workspace wrap">' + briefContext() + '<section class="conversation" aria-labelledby="page-title">' +
    '<div class="conversation-top">' + sectionLabel('Acte ' + fmt(step)) + title(steps[step - 1]) + '<p class="fiction">' + escape(edition.prototype) + '</p></div>' +
    history(true) + reply(pending, lead) +
    '<div class="conversation-body"' + (pending ? ' hidden' : '') + '>' + body + '</div></section></div>';
}

function desk(pending) {
  if (state.screen === 'brief') {
    return workspace(1, '<div class="suggestion">' + sectionLabel('Votre premier prompt') +
      button(edition.opening, 'send', {kind:'prompt'}) + '</div>', pending,
    'J’ai le brief. On peut commencer par poser quelques hypothèses sur ce qui freine la première visite.');
  }
  if (state.screen === 'territories') {
    const currentRound = rounds.slice(0, state.round + 1).reverse().flat();
    const visited = new Set(state.history.flatMap(key => interactions[key].explored));
    return workspace(1, '<div class="territories">' + currentRound.map(item => '<article class="territory">' +
      '<div class="territory-heading">' + sectionLabel(item.caption) + '<h2>' + escape(item.title) + '</h2></div>' +
      '<div class="territory-copy"><p><strong>Hypothèse.</strong> ' + escape(item.hypothesis) + '</p><p>' + escape(item.reason) + '</p>' +
      button(visited.has(item.id) ? 'Reprendre cette piste' : 'Creuser cette piste', 'territory', {id:item.id, kind:'text', label:(visited.has(item.id) ? 'Reprendre cette piste' : 'Creuser cette piste') + ' — ' + item.title}) +
      '</div></article>').join('') + '</div>' +
      (state.round < rounds.length - 1 ? '<div class="suggestion">' + sectionLabel('Autre instruction') +
        button(state.round === 0 ? edition.broaden : edition.shift, 'more-territories', {kind:'prompt'}) + '</div>' : ''), pending);
  }
  if (state.screen === 'concepts') {
    const item = territoryById[state.territory];
    const visible = new Set(state.history.flatMap(id => interactions[id].formulated));
    const comparing = state.comparison.map(id => conceptById[id]).filter(Boolean);
    return workspace(2, '<p class="working-territory"><span>Piste en cours</span> ' + escape(item.caption) + '</p>' +
      (comparing.length ? comparison(comparing) : '') +
      '<div class="concept-grid">' + item.concepts.filter(concept => visible.has(concept.id)).map(conceptCard).join('') + '</div>' +
      '<div class="comparison-bar"><p>' + (state.compared.length ? state.compared.length + ' concept' + (state.compared.length > 1 ? 's' : '') + ' à comparer sur 2.' : 'Sélectionnez deux concepts pour les comparer.') + '</p>' +
      button('Comparer les deux concepts', 'compare', {disabled:state.compared.length !== 2}) + '</div>' +
      '<div class="suggestion">' + sectionLabel('Autres instructions') + '<div class="suggestion-list">' +
      (visible.has(item.concepts[2].id) ? '' : button(edition.variation, 'variant', {kind:'prompt'})) +
      (visible.has(item.concepts[3].id) ? '' : button(edition.bold, 'bold', {kind:'prompt'})) +
      button(edition.revisit, 'revisit', {kind:'prompt'}) + '</div></div>', pending);
  }
  return workspace(3, pitch(), pending);
}

function conceptCard(concept) {
  return '<article class="concept ' + (state.compared.includes(concept.id) ? 'selected' : '') + '">' +
    '<img src="./assets/' + concept.asset + '.webp" width="510" height="510" alt="' + escape(concept.alt) + '">' +
    '<div class="concept-copy">' + sectionLabel(concept.type) + '<h2>' + escape(concept.name) + '</h2><p class="concept-signature">' +
    escape(concept.signature) + '</p><p>' + escape(concept.idea) + '</p>' +
    actions(button('Retenir ce concept', 'pitch', {id:concept.id, kind:'primary', label:'Retenir ce concept — ' + concept.name}), button('Comparer', 'compare-mark', {id:concept.id, kind:'quiet', label:'Comparer — ' + concept.name, pressed:state.compared.includes(concept.id), disabled:state.compared.length === 2 && !state.compared.includes(concept.id)})) +
    '</div></article>';
}

function comparison(items) {
  return '<section class="comparison" aria-labelledby="comparison-title"><div class="comparison-heading"><h2 id="comparison-title">Les concepts côte à côte</h2>' +
    button('Fermer la comparaison', 'close-compare', {kind:'quiet'}) + '</div><div class="split">' + items.map(concept =>
      '<article><h3>' + escape(concept.name) + '</h3><dl><dt>Geste proposé</dt><dd>' + escape(concept.idea) +
      '</dd><dt>Dispositif</dt><dd>' + escape(concept.execution) + '</dd><dt>À vérifier</dt><dd>' + escape(concept.watch) + '</dd></dl>' +
      button('Retenir ce concept', 'pitch', {id:concept.id, kind:'primary'}) + '</article>').join('') + '</div></section>';
}

function pitch() {
  const concept = conceptById[state.concept];
  const territory = territoryById[state.territory];
  return '<article class="pitch"><div class="pitch-picture"><img src="./assets/' + concept.asset + '.webp" alt="' + escape(concept.alt) + '" width="510" height="510"></div>' +
    '<div class="pitch-copy">' + sectionLabel('La Traverse / Recommandation') + '<h2>' + escape(concept.name) + '</h2><p class="pitch-signature">' + escape(concept.signature) + '</p></div>' +
    '<div class="pitch-rationale"><div><h3>Parti pris</h3><p>' + escape(territory.reason) + '</p></div><div><h3>Rationnel</h3><p>' + escape(concept.idea) + '</p></div>' +
    '<div><h3>Campagne</h3><p>' + escape(concept.execution) + '</p></div><div><h3>Premier test</h3><p>' + escape(concept.watch) + '</p></div></div></article>' +
    '<div class="pitch-finish"><div><h2>On tient notre reco.</h2><p>Regardons un instant le chemin parcouru.</p></div>' +
    actions(button('Voir le chemin parcouru', 'map', {kind:'primary'}),button('Revenir aux concepts', 'back-concepts', {kind:'quiet'})) + '</div>';
}

const mapLabels = [
  ['explored', 'Exploré'],
  ['formulated', 'Formulé mais non approfondi'],
  ['unseen', 'Perspective non formulée']
];

function legend(counter = false) {
  return '<ul class="map-legend" aria-label="Légende">' + [...mapLabels, ...(counter ? [['counter', 'Perspective mise en regard']] : [])].map(([key, label]) =>
    '<li><i class="swatch ' + key + '" aria-hidden="true"></i>' + label + '</li>').join('') + '</ul>';
}

function mapText(graph) {
  return '<details class="map-text"><summary>Lire et explorer la carte en texte</summary><div class="map-text-grid">' +
    [...mapLabels, ...(graph.nodes.some(n => n.counter) ? [['counter', 'Perspective mise en regard']] : [])].map(([status, label]) => {
      const shown = graph.nodes.filter(n => status === 'counter' ? n.counter : n.status === status);
      return '<section><h3>' + label + '</h3>' + (shown.length ? '<ul>' + shown.map(n => '<li><details><summary>' +
        escape(n.label) + '</summary><p>' + escape(n.detail) + '</p></details></li>').join('') + '</ul>' : '<p>Aucun élément dans ce parcours.</p>') + '</section>';
    }).join('') + '</div></details>';
}

function zoomScreen() {
  const current = conceptById[state.concept];
  const graph = mapView(state);
  const explored = graph.nodes.filter(n => n.kind === 'territory' && n.status === 'explored');
  const unseen = graph.nodes.filter(n => n.kind === 'territory' && n.status === 'unseen');
  const neglected = graph.nodes.filter(n => n.kind === 'territory' && n.status === 'formulated');
  const conclusion = unseen.length && neglected.length ? 'Certaines perspectives ont été délaissées. D’autres n’ont jamais été formulées.'
    : unseen.length ? 'Certaines lectures du brief n’ont jamais été formulées au cours de cet échange.'
      : neglected.length ? 'Toutes les lectures de cette carte ont été formulées. Certaines sont restées à l’état de pistes.'
        : 'Vous avez travaillé toutes les lectures nommées sur cette carte. D’autres restent possibles au-delà du parcours.';
  const path = explored.length > 1
    ? 'Vous avez travaillé ' + explored.length + ' lectures du brief, puis construit « ' + current.name + ' ».'
    : 'Votre recommandation prend forme autour de cette lecture du brief : ' + territoryById[state.territory].caption.toLowerCase() + '.';
  return '<section class="zoom-section wrap" aria-labelledby="page-title"><div class="zoom-top"><div>' + sectionLabel('Acte 04 / Le trajet de votre reco') +
    title(steps[3]) + '</div><div class="zoom-tools">' + button('Passer l’animation', 'skip-map') + '</div></div>' +
    '<figure class="map-frame"><canvas id="map" aria-hidden="true"></canvas>' +
    '<div class="map-corner map-corner-top" aria-hidden="true"><span>LA TRAVERSE</span><span>CHAMP DE RÉFLEXION</span></div>' +
    '<div class="map-corner map-corner-bottom" aria-hidden="true"><span class="map-phase">01 / RECOMMANDATION</span><span class="map-meter"><i></i></span></div>' +
    '<div class="map-poster" aria-hidden="true"><div class="map-poster-image"><img src="./assets/' + current.asset + '.webp" alt=""></div><div class="map-poster-copy">' +
    sectionLabel('La Traverse / Recommandation') + '<strong>' + escape(current.name) + '</strong><p>' + escape(current.signature) + '</p></div></div>' +
    '</figure>' +
    '<div class="reveal" hidden>' + legend() + '<div class="reveal-grid"><h2>Tout ce que vous avez exploré.<br><span>' +
    (neglected.length || unseen.length ? 'Tout ce que vous n’avez plus regardé.' : 'Tout ce qu’on pourrait encore regarder.') + '</span></h2>' +
    '<div><p>' + escape(path) + '</p><p>' + escape(conclusion) + '</p></div></div>' +
    mapText(graph) + '<p class="map-note">Les ramifications fines figurent d’autres possibilités. La carte ne compte pas les idées possibles et ne les classe pas.</p>' +
    actions(button('Reprendre au moment du choix', 'counter', {kind:'primary'})) + '</div></section>';
}

function counterScreen() {
  const territory = territoryById[state.territory];
  const opening = state.counter === 'open';
  const options = opening ? counterOptions(state) : counterConcepts(state);
  const output = opening ? 'Mettons l’hypothèse « ' + territory.caption.toLowerCase() + ' » entre parenthèses. Voici des lectures dont les premiers tests et les campagnes changent.'
    : 'En gardant l’hypothèse « ' + territory.caption.toLowerCase() + ' », voici deux façons de donner une autre forme à la campagne.';
  const graphics = mapView(state, state.counter);
  return '<section class="editorial wrap" aria-labelledby="page-title"><div class="editorial-heading">' + sectionLabel('Acte 05 / Retour au choix stratégique') +
    title(steps[4]) + '<p>Au moment de creuser « ' + escape(territory.title) + ' », deux instructions étaient possibles.</p></div>' +
    '<div class="counter-choices" role="group" aria-label="Comparer les instructions">' +
    '<button type="button" data-action="counter-mode" data-id="deepen" aria-pressed="' + !opening + '"><strong>Approfondir</strong><span>« ' + escape(edition.deepen) + ' »</span></button>' +
    '<button type="button" data-action="counter-mode" data-id="open" aria-pressed="' + opening + '"><strong>Ouvrir</strong><span>« ' + escape(edition.open) + ' »</span></button></div>' +
    '<div class="counter-output" id="counter-output"><div class="assistant-row">' + assistantMark() + '<div><strong>Claude GPT</strong><p>' + escape(output) + '</p></div></div>' +
    '<div class="counter-grid ' + (opening ? 'counter-three' : '') + '">' + options.map(option => opening ?
      '<article>' + sectionLabel(option.caption) + '<h2>' + escape(option.title) + '</h2><p><strong>Hypothèse.</strong> ' + escape(option.hypothesis) +
      '</p><p><strong>Première proposition.</strong> ' + escape(option.concepts[0].name) + '. ' + escape(option.concepts[0].idea) +
      '</p><p><strong>Pour trancher.</strong> ' + escape(option.test) + '</p></article>' :
      '<article>' + sectionLabel(option.type) + '<h2>' + escape(option.name) + '</h2><p>' + escape(option.idea) +
      '</p><p><strong>Première mise en œuvre.</strong> ' + escape(option.execution) + '</p></article>').join('') + '</div></div>' +
    '<div class="counter-map"><canvas id="map" aria-hidden="true"></canvas>' + legend(true) + '</div>' + mapText(graphics) +
    '<p class="editorial-pull">Diversifier les réponses n’est pas nécessairement diversifier les questions.</p>' +
    '<p class="editorial-caption">Approfondir solidifie un parti pris. Ouvrir permet de mettre d’autres hypothèses au travail avant de choisir.</p>' +
    actions(button('Voir les deux réflexes', 'reflexes', {kind:'primary'}), button('Revoir ma carte', 'back-map', {kind:'quiet'})) + '</section>';
}

function reflexScreen() {
  return '<section class="editorial wrap" aria-labelledby="page-title"><div class="editorial-heading">' + sectionLabel('Acte 06 / Deux réflexes à garder') +
    title(steps[5]) + '</div><div class="reflex-grid">' + reflexes.map((item, index) => '<article class="reflex">' +
    sectionLabel('Réflexe ' + fmt(index + 1) + ' / ' + item.label) + '<h2>' + escape(item.title) + '</h2><p>' + escape(item.when) +
    '</p><blockquote>' + escape(item.prompt) + '</blockquote>' + button('Copier le prompt', 'copy-prompt', {id:item.id, kind:'primary'}) + '</article>').join('') +
    '</div><p class="editorial-caption">Ces questions peuvent faire émerger des angles morts. Les faits, l’équipe et le client restent nécessaires pour mettre les hypothèses à l’épreuve.</p>' +
    actions(button('Terminer l’expérience', 'end', {kind:'primary'})) + '</section>';
}

function endScreen() {
  return '<section class="closing wrap" aria-labelledby="page-title"><div class="closing-copy">' + sectionLabel('Out of the Box / Exp. 01') +
    title(edition.close) + '<p>Explorer le hors-champ de l’intelligence artificielle dans nos métiers.</p>' +
    actions(button('Rejouer l’expérience', 'replay', {kind:'primary'}), button('Partager l’expérience', 'share'), button('Copier le lien', 'copy-link')) +
    '<div class="follow-up"><a href="' + edition.website + '">Prolonger la réflexion sur Out of the Box</a>' +
    '<p>À poursuivre en équipe avec <a href="' + edition.followUp + '">Re:Cadrage Créatif</a>.</p></div></div>' +
    '<figure><img src="./assets/cadres.webp" alt="" width="1040" height="1300"></figure></section>';
}

function animateText(id) {
  const target = document.querySelector('[data-stream]');
  const container = document.querySelector('.conversation-body');
  const control = document.querySelector('.stream-tools');
  if (!target || !container || !control) return;
  const response = interactions[state.history.at(-1)].response;
  const chunks = response.match(/\S+\s*/g) ?? [response];
  let at = 0;
  let timer;
  const accessibility = event => {
    if (event.matches) stopStream?.(true);
  };
  function complete(announce = true) {
    clearTimeout(timer);
    reducedMotion.removeEventListener('change', accessibility);
    stopStream = undefined;
    if (id !== renderId || !announce) return;
    const hadFocus = control.contains(document.activeElement);
    target.textContent = response;
    target.classList.remove('generating');
    target.removeAttribute('aria-hidden');
    control.remove();
    container.hidden = false;
    if (container.getBoundingClientRect().top > innerHeight - 80 && (hadFocus || document.activeElement?.id === 'page-title')) {
      const selector = hadFocus ? 'button' : '.working-territory, .territory, .pitch, .suggestion';
      container.querySelector(selector)?.scrollIntoView({block:'nearest', behavior:reducedMotion.matches ? 'instant' : 'smooth'});
    }
    if (hadFocus) container.querySelector('button')?.focus({preventScroll:true});
    say('Réponse de Claude GPT disponible.');
  }
  function tick() {
    if (id !== renderId) return;
    at += at % 4 === 0 ? 1 : 2;
    target.textContent = chunks.slice(0, at).join('');
    if (at >= chunks.length) complete();
    else timer = setTimeout(tick, at % 5 === 0 ? 90 : 43);
  }
  target.classList.add('generating');
  stopStream = complete;
  reducedMotion.addEventListener('change', accessibility);
  timer = setTimeout(tick, 235);
}

function showMap({animate}) {
  const zoom = state.screen === 'map';
  const completed = () => {
    if (!zoom) return;
    const tools = document.querySelector('.zoom-tools');
    const focused = tools.contains(document.activeElement);
    document.querySelector('.map-poster').hidden = true;
    document.querySelector('.reveal').hidden = false;
    tools.innerHTML = button('Rejouer l’animation', 'replay-map');
    if (focused) tools.querySelector('button').focus({preventScroll:true});
    if (animate) say('Dézoom terminé. La carte de votre parcours est disponible.');
  };
  const makeProgress = p => {
    if (!zoom) return;
    const poster = document.querySelector('.map-poster');
    const phase = document.querySelector('.map-phase');
    poster.style.setProperty('--poster-scale', Math.max(.035, 1 - p * 3.2));
    poster.style.setProperty('--poster-opacity', Math.max(0, 1.07 - p * 6.8));
    document.querySelector('.map-meter i').style.width = Math.round(p * 100) + '%';
    phase.textContent = p < .18 ? '01 / RECOMMANDATION' : p < .5 ? '02 / LE CHEMIN SUIVI' : p < .78 ? '03 / AUTOUR DU CHEMIN' : '04 / CHAMP ÉLARGI';
  };
  map = mountMap(document.querySelector('#map'), mapView(state, zoom ? null : state.counter), {progress:makeProgress, finish:completed}, zoom && animate);
}

function render({stream = false, focus, keepScroll = false, animate = false} = {}) {
  renderId++;
  if (stopStream) stopStream(false);
  map?.destroy();
  map = undefined;
  const pending = stream && !reducedMotion.matches;
  const pages = {cover, brief:desk, territories:desk, concepts:desk, pitch:desk, map:zoomScreen, counter:counterScreen, reflexes:reflexScreen, end:endScreen};
  document.body.classList.toggle('dark', state.screen === 'map');
  document.body.dataset.screen = state.screen;
  root.innerHTML = header() + '<main id="main" aria-labelledby="page-title">' + pages[state.screen](pending) + '</main>' + footer() + methodDialog();
  if (pending) animateText(renderId);
  if (state.screen === 'map' || state.screen === 'counter') showMap({animate});
  if (!keepScroll) window.scrollTo(0, 0);
  document.querySelector(focus ?? '#page-title')?.focus({preventScroll:true});
}

function shareUrl() {
  const configured = document.querySelector('link[rel="canonical"]')?.href;
  const current = new URL(configured || window.location.href);
  current.search = '';
  current.hash = '';
  return current.href;
}

function manualCopy(value) {
  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.className = 'sr-only';
  textarea.setAttribute('readonly', '');
  const focused = document.activeElement;
  document.body.append(textarea);
  textarea.select();
  const success = document.execCommand('copy');
  textarea.remove();
  focused?.focus({preventScroll:true});
  if (!success) throw new Error('Clipboard unavailable');
}

async function copy(value, target, label, name) {
  try {
    if (navigator.clipboard?.writeText) {
      try { await navigator.clipboard.writeText(value); }
      catch { manualCopy(value); }
    } else manualCopy(value);
    target.textContent = label;
    say(label);
  } catch {
    const dialog = document.createElement('dialog');
    dialog.className = 'copy-dialog';
    dialog.setAttribute('aria-label', name);
    dialog.innerHTML = '<div class="dialog-inner"><label for="manual-copy">' + escape(name) + '</label><textarea id="manual-copy" readonly></textarea><form method="dialog"><button class="button secondary">Fermer</button></form></div>';
    const field = dialog.querySelector('textarea');
    field.value = value;
    dialog.addEventListener('close', () => { dialog.remove(); target.focus(); });
    document.body.append(dialog);
    dialog.showModal();
    field.select();
  }
}

root.addEventListener('click', async event => {
  const target = event.target.closest('button[data-action]');
  if (!target) return;
  const {action, id} = target.dataset;
  switch (action) {
    case 'about': document.querySelector('#method').showModal(); break;
    case 'close-about': document.querySelector('#method').close(); break;
    case 'start': navigate('brief'); break;
    case 'send': move('demande-territoires', {round:0}); break;
    case 'more-territories': move('elargir-' + (state.round + 1), {round: state.round + 1}); break;
    case 'territory': move('creuser-' + id, {territory:id, concept:'', compared:[], comparison:[]}); break;
    case 'variant': move('ajouter-' + state.territory + '-3'); break;
    case 'bold': move('ajouter-' + state.territory + '-4'); break;
    case 'revisit': move('revenir-au-brief', {compared:[], comparison:[]}); break;
    case 'compare-mark': {
      const compared = state.compared.includes(id) ? state.compared.filter(item => item !== id) : [...state.compared, id];
      update({...state, compared}, {keepScroll:true, focus:'[data-action="compare-mark"][data-id="' + id + '"]'});
      break;
    }
    case 'compare': {
      const items = [...state.compared].sort();
      move('comparer-' + items.join('+'), {compared:[], comparison:items});
      break;
    }
    case 'close-compare': update({...state, comparison:[]}, {keepScroll:true}); break;
    case 'pitch': move('argumenter-' + id, {concept:id}); break;
    case 'back-concepts': navigate('concepts'); break;
    case 'map': move('valider-' + state.concept, {}, {stream:false, animate:true}); break;
    case 'skip-map': map?.skip(); break;
    case 'replay-map': render({animate:true, focus:'[data-action="skip-map"]'}); break;
    case 'back-map': navigate('map'); break;
    case 'counter': navigate('counter'); break;
    case 'counter-mode': {
      if (state.counter === id) break;
      update({...state, counter:id}, {keepScroll:true, focus:'[data-action="counter-mode"][data-id="' + id + '"]'});
      say(id === 'open' ? 'Trois autres lectures du brief affichées.' : 'Deux concepts dans le territoire retenu affichés.');
      break;
    }
    case 'reflexes': navigate('reflexes'); break;
    case 'copy-prompt': copy(reflexes.find(item => item.id === id).prompt, target, 'Prompt copié', 'Prompt à copier'); break;
    case 'end': navigate('end'); break;
    case 'copy-link': copy(shareUrl(), target, 'Lien copié', 'Lien à copier'); break;
    case 'share':
      if (!navigator.share) await copy(shareUrl(), target, 'Lien copié', 'Lien à copier');
      else {
        try { await navigator.share({title: edition.title, text: edition.signature.join(' '), url: shareUrl()}); }
        catch (error) { if (error.name !== 'AbortError') await copy(shareUrl(), target, 'Lien copié', 'Lien à copier'); }
      }
      break;
    case 'replay': update(blank()); break;
    case 'fast': stopStream?.(true); break;
  }
});

render();
