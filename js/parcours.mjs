import {allTerritories, assessment, brief, edition, rounds} from './contenus.mjs';

export const territoryById = Object.fromEntries(allTerritories.map(item => [item.id, item]));
export const conceptById = Object.fromEntries(allTerritories.flatMap(item => item.concepts.map(concept => [concept.id, {...concept, territory: item.id}])));

function interaction(id, prompt, response, next, parent, formulated = [], explored = [], hypotheses = []) {
  return {id, prompt, response, next, parent, formulated, explored, hypotheses};
}

const territoryIds = items => items.map(item => item.id);
const initial = interaction('demande-territoires', edition.opening, edition.firstReply, 'territories', 'brief', territoryIds(rounds[0]), ['brief']);
const expansions = rounds.slice(1).map((items, i) => interaction(
  'elargir-' + (i + 1), i ? edition.shift : edition.broaden, i ? edition.thirdReply : edition.secondReply, 'territories', 'brief',
  territoryIds(items), i ? [assessment.territory, assessment.id] : [], items.map(item => item.hypothesis)
));
const revisit = interaction('revenir-au-brief', edition.revisit, 'Repartons du brief. On peut reprendre une piste déjà évoquée ou en formuler de nouvelles.', 'territories', 'brief');
const territoryMoves = allTerritories.flatMap(item => {
  const available = item.concepts.slice(0, 2).map(concept => concept.id);
  return [
    interaction('creuser-' + item.id, 'Creusons cette direction : ' + item.title.toLowerCase() + '.', item.reply, 'concepts', 'brief', available, [item.id, 'atelier-' + item.id], [item.hypothesis]),
    ...item.concepts.slice(2).map((concept, i) => interaction('ajouter-' + concept.id, i ? edition.bold : edition.variation, i
      ? 'Voici une piste qui change l’échelle du dispositif tout en gardant la même lecture du brief.'
      : 'Je garderais ce parti pris. Voici une autre manière de le faire vivre dans la campagne.', 'concepts', 'atelier-' + item.id, [concept.id], [concept.id], [item.hypothesis])),
    ...item.concepts.flatMap(concept => [
      interaction('argumenter-' + concept.id, edition.pitch + ' Retenons « ' + concept.name + ' ». ', 'Voici comment je présenterais cette piste à La Traverse. Je garderais une hypothèse explicite et un premier test dans le deck.', 'pitch', concept.id, ['reco-' + concept.id], [concept.id, 'argument-' + concept.id], [item.hypothesis]),
      interaction('valider-' + concept.id, 'On tient notre reco.', 'Regardons un instant le chemin parcouru.', 'map', 'argument-' + concept.id, [], ['reco-' + concept.id], [item.hypothesis])
    ])
  ];
});
const comparisons = allTerritories.flatMap(item => item.concepts.flatMap((first, i) => item.concepts.slice(i + 1).map(second =>
  interaction('comparer-' + first.id + '+' + second.id, 'Compare « ' + first.name + ' » et « ' + second.name + ' ».', 'Les deux pistes partent de la même hypothèse. Comparons le geste demandé au public et les conditions du premier test.', 'concepts', 'atelier-' + item.id, [], [first.id, second.id], [item.hypothesis])
)));
const moves = [initial, ...expansions, revisit, ...territoryMoves, ...comparisons];

function successors(move) {
  if (move.next === 'territories') {
    const round = move === revisit ? rounds.length - 1 : [initial, ...expansions].indexOf(move);
    const available = rounds.slice(0, round + 1).flat().map(item => 'creuser-' + item.id);
    if (expansions[round]) available.push(expansions[round].id);
    if (move === revisit) available.push(...expansions.map(item => item.id));
    return available;
  }
  if (move.next === 'concepts') {
    const territory = allTerritories.find(item => move.id.endsWith(item.id) || item.concepts.some(concept => move.id.includes(concept.id)));
    return [
      revisit.id,
      ...territory.concepts.map(concept => 'argumenter-' + concept.id),
      ...territory.concepts.slice(2).map(concept => 'ajouter-' + concept.id),
      ...comparisons.filter(item => item.parent === 'atelier-' + territory.id).map(item => item.id)
    ].filter(id => id !== move.id);
  }
  if (move.next === 'pitch') return ['valider-' + move.parent];
  return [];
}

export const interactions = Object.fromEntries(moves.map(move => [move.id, {...move, nextInteractions: successors(move)}]));

export function blank() {
  return {screen: 'cover', round: -1, territory: '', concept: '', compared: [], comparison: [], history: [], counter: 'deepen'};
}

export function follow(state, id, updates = {}) {
  const move = interactions[id];
  if (!move) return state;
  return {...state, ...updates, screen: move.next, history: [...state.history, id]};
}

export function mapView(state, counter) {
  const events = state.history.map(id => interactions[id]).filter(Boolean);
  const formulated = new Set(events.flatMap(item => item.formulated));
  const explored = new Set(events.flatMap(item => item.explored));
  const current = conceptById[state.concept];
  const anchor = state.territory;
  const alternatives = counter === 'open' ? counterOptions(state) : counter === 'deepen' && current ? counterConcepts(state) : [];
  const counterNodes = new Set(alternatives.map(t => t.id));
  const status = id => explored.has(id) ? 'explored' : formulated.has(id) ? 'formulated' : 'unseen';
  const node = (id, label, parent, kind, detail, tag) => ({id, label, parent, kind, detail, tag, status: status(id), counter: counterNodes.has(id)});
  const nodes = [node(brief.id, brief.label, null, 'brief', brief.intro)];
  for (const territory of allTerritories) {
    nodes.push(node(territory.id, territory.caption, 'brief', 'territory', territory.hypothesis));
    if (status(territory.id) !== 'explored') continue;
    if (territory.id === assessment.territory && explored.has(assessment.id)) {
      nodes.push(node(assessment.id, assessment.title, territory.id, 'assessment', assessment.detail));
    }
    const atelier = 'atelier-' + territory.id;
    if (!explored.has(atelier)) continue;
    nodes.push(node(atelier, 'Concepts', territory.id, 'work', territory.reply));
    for (const concept of territory.concepts) {
      if (status(concept.id) === 'unseen') continue;
      nodes.push(node(concept.id, concept.name, atelier, 'concept', concept.idea, concept.type));
      const argument = 'argument-' + concept.id;
      const reco = 'reco-' + concept.id;
      if (status(argument) === 'explored') nodes.push(node(argument, 'Argumentaire', concept.id, 'argument', concept.watch));
      if (status(reco) !== 'unseen') nodes.push(node(reco, 'Recommandation', argument, 'reco', concept.signature));
    }
  }
  if (counter === 'deepen' && current) {
    for (const option of alternatives.filter(item => status(item.id) === 'unseen')) {
      nodes.push(node(option.id, option.name, 'atelier-' + anchor, 'concept', option.idea, option.type));
    }
  }
  const route = current ? ['brief', anchor, 'atelier-' + anchor, current.id, 'argument-' + current.id, 'reco-' + current.id] : [];
  return {nodes, route};
}

export function counterOptions(state) {
  const events = state.history.map(id => interactions[id]).filter(Boolean);
  const discussed = new Set(events.flatMap(item => item.explored));
  const formed = new Set(events.flatMap(item => item.formulated));
  return [...allTerritories].filter(item => item.id !== state.territory)
    .sort((a, b) => Number(discussed.has(a.id)) - Number(discussed.has(b.id)) || Number(formed.has(a.id)) - Number(formed.has(b.id)))
    .slice(0, 3);
}

export function counterConcepts(state) {
  const item = territoryById[state.territory];
  const generated = new Set(state.history.flatMap(id => interactions[id]?.formulated ?? []));
  return item.concepts.filter(concept => concept.id !== state.concept)
    .sort((a, b) => Number(generated.has(a.id)) - Number(generated.has(b.id))).slice(0, 2);
}
