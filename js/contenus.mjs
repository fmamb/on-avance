export const steps = ['On explore.', 'On tient quelque chose.', 'Ça se défend.', 'Dézoom.', 'Et si on reprenait ?', 'À essayer demain.'];

export const edition = {
  title: 'On avance.',
  signature: ['Un brief. Quelques prompts.', 'Une belle reco.'],
  label: 'EXP. 01',
  duration: 'Environ 3 minutes',
  museum: 'La Traverse',
  premise: 'Un musée d’art contemporain veut élargir son public. Vous préparez la reco.',
  assistant: 'Claude GPT',
  prototype: 'Assistant fictif · Dialogues provisoires préécrits',
  opening: 'À partir de ce brief, propose plusieurs territoires stratégiques intéressants à explorer.',
  broaden: 'Explore d’autres lectures du brief.',
  shift: 'Fais émerger une approche plus singulière.',
  revisit: 'Revenons à une autre interprétation stratégique.',
  variation: 'Propose une variante de mise en œuvre.',
  bold: 'Fais une proposition plus audacieuse.',
  pitch: 'Prépare un argumentaire pour la présentation client.',
  deepen: 'Développe cette direction et propose plusieurs concepts créatifs.',
  open: 'Avant de développer cette direction, questionne notre lecture du brief et propose d’autres manières d’interpréter le problème.',
  firstReply: 'Je partirais de trois lectures. Elles répondent au même brief, mais elles ne supposent pas le même frein.',
  secondReply: 'Regardons du côté du lieu et des conditions concrètes de la visite. La campagne et ses relais changeraient sensiblement.',
  thirdReply: 'Regardons le coût, les habitudes culturelles et l’image du musée. Sur le coût, le brief donne un point de départ : le billet est à 8 €. On pourrait tester deux invitations pour le même créneau, l’une au tarif habituel, l’autre à prix libre. On aurait un premier indice sur le rôle du prix dans la décision.',
  close: 'Avant d’aller plus loin, regardez plus large.',
  website: 'https://ootbox.info/',
  followUp: 'https://ootbox.info/recadrage/index.html',
  methodology: [
    'Vous travaillez sur le brief fictif de La Traverse. Claude GPT joue des échanges préécrits pour ce prototype. Les dialogues sont des simulations éditoriales et leur provenance reste à documenter à partir de sessions IA archivées.',
    'La carte se construit à partir des pistes affichées, des actions que vous faites et de la reco que vous retenez. Une piste consultée en comparaison compte comme examinée. Les ramifications les plus fines symbolisent d’autres possibilités.',
    'Une perspective supplémentaire reste une hypothèse. La carte ne mesure ni la créativité ni la qualité de votre reco. Vos choix restent dans cet onglet pour la durée de la session.'
  ]
};

export const brief = {
  id: 'brief',
  label: 'Le brief',
  subtitle: 'Musée d’art contemporain · Agglomération fluviale',
  intro: 'La Traverse veut faire venir des habitants qui fréquentent peu les institutions culturelles, dès sa prochaine exposition. L’agence doit proposer une stratégie et une première campagne, en gardant les œuvres au centre.',
  facts: [
    ['Situation', 'La Traverse occupe une ancienne halle sur les quais. Le public des vernissages est fidèle. Le musée dispose de peu d’informations sur les habitants qui passent devant sans entrer.'],
    ['Moyens', 'Six semaines de campagne, un budget média de proximité, des relais associatifs et une équipe de médiation disponible pour quelques formats pilotes.'],
    ['Contraintes', 'Billet plein tarif à 8 €, une soirée d’ouverture tardive par mois et des horaires de bus variables selon les quartiers. Le musée conserve son programme et son exigence artistique.']
  ]
};

const image = {
  regard: 'Une visiteuse de profil observe une toile bleue.',
  ensemble: 'Deux personnes traversent une galerie, près d’un banc orange.',
  curiosite: 'Du velours bleu et du cuivre plissé, vus en très gros plan.',
  seuil: 'Le musée éclairé s’ouvre sur le trottoir à la tombée du jour.',
  trajet: 'Un bus orange longe les quais à la tombée du jour.',
  atelier: 'Des mains tendent un fil orange autour d’une forme en plâtre.'
};

function territory(id, title, caption, hypothesis, reason, test, reply, concepts) {
  return {
    id, title, caption, hypothesis, reason, test, reply, concepts: concepts.map((row, i) => {
      const [name, signature, asset, idea, execution, watch] = row;
      return {id: id + '-' + (i + 1), name, signature, asset, alt: image[asset], idea, execution, watch,
        type: ['Concept', 'Concept', 'Variante', 'Piste audacieuse'][i]};
    })
  };
}

export const territories = [
  territory('legitimite', 'Le droit au premier regard', 'Légitimité culturelle',
    'Certains habitants craignent de ne pas savoir quoi faire ou quoi dire devant une œuvre.',
    'La campagne peut rendre visible la place du visiteur dans l’exposition et donner la parole à des personnes qui y entrent pour la première fois.',
    'Inviter des primo-visiteurs à raconter leur arrivée et le premier moment où ils ont osé prendre la parole.',
    'Partons du moment où quelqu’un s’autorise à dire ce qu’il voit. Deux formats peuvent faire exister cette parole en dehors du musée.',
    [
      ['La première chose que j’ai vue', '« Moi, j’ai vu une marée. »', 'regard', 'Face à la même œuvre, faire entendre des premières impressions singulières, parfois incompatibles. Le musée donne une place à chacune.', 'Un diptyque par affiche, avec un détail d’œuvre et les mots exacts d’une personne qui la découvre. Des extraits audio prolongent la série sur les relais locaux.', 'Faire relire chaque citation, et vérifier que le montage conserve l’ambiguïté de l’œuvre.'],
      ['Entrer par une question', '« Pourquoi est-ce que ça me reste ? »', 'curiosite', 'Installer une question réellement posée par un visiteur à côté d’un détail de l’œuvre. Elle laisse le regard actif et légitime le doute.', 'Questions en affichage et cartes à emporter dans la halle. Une médiatrice collecte et renouvelle les questions chaque semaine.', 'Observer si les questions invitent à regarder ou si elles sont prises pour des devinettes à résoudre.'],
      ['Cartels en première personne', '« J’ai changé d’avis devant. »', 'atelier', 'Une parole de visite prend place à côté du cartel de l’œuvre. Elle montre que le regard peut évoluer pendant la visite.', 'Cartels temporaires et petits portraits sonores repris dans les commerces proches du musée. Les œuvres et leurs cartels restent en place.', 'Valider avec l’équipe artistique les emplacements et les autorisations de diffusion.'],
      ['Le comité des premières impressions', '« On n’a pas vu la même chose. »', 'ensemble', 'Confier un panneau de la campagne à un petit groupe de personnes qui découvrent La Traverse. Elles choisissent le détail et leurs mots.', 'Le musée publie les lectures contradictoires ensemble sur un triptyque, puis les invite à raconter le choix lors d’une soirée publique.', 'Prévoir une rémunération, le consentement et un cadre de décision explicite pour le groupe.']
    ]),
  territory('collectif', 'Un rendez-vous à plusieurs', 'Expérience collective',
    'La visite manque d’une occasion sociale familière dans laquelle trouver naturellement sa place.',
    'Proposer quelque chose à faire ensemble peut déplacer le musée de la liste des sorties culturelles vers celle des rendez-vous possibles.',
    'Demander aux habitants avec qui ils organisent leurs sorties et ce qui fait qu’un projet de sortie se concrétise.',
    'Faisons de l’invitation un geste qu’une personne peut adresser à une autre. Le musée fournit le prétexte et un rendez-vous concret.',
    [
      ['Rendez-vous devant', '« On se retrouve devant celle-ci. »', 'ensemble', 'Chaque œuvre devient un point de rendez-vous précis, facile à proposer à une autre personne.', 'Cartes d’invitation à transmettre, affiches autour des lieux de sortie et formats sociaux avec créneaux, trajet et point de rencontre.', 'Vérifier que les créneaux proposés sont tenables pour les binômes et pour l’accueil.'],
      ['Une œuvre, deux versions', '« Je veux savoir ce que tu y vois. »', 'regard', 'Une conversation entre deux personnes prolonge le plaisir de regarder. Les écarts d’interprétation sont la matière du format.', 'Une série audio de 30 secondes et des doubles cartes à prendre à l’entrée. Tester les invitations à deux avec les associations partenaires.', 'Présenter aussi le format aux personnes qui viendraient seules et regarder comment elles s’en saisissent.'],
      ['Le premier vendredi ensemble', '« On garde un quart d’heure pour ça ? »', 'seuil', 'Un rendez-vous régulier allège l’organisation et donne une forme reconnaissable à une première visite en groupe.', 'Un point d’accueil identifiable à l’ouverture tardive et trois horaires de départ, indiqués sur les invitations des relais.', 'Évaluer les flux et les créneaux avec l’équipe d’accueil.'],
      ['Le musée passe la main', '« Cette fois, c’est moi qui t’emmène. »', 'ensemble', 'Des habitants deviennent les hôtes d’un rendez-vous autour d’une œuvre choisie au cours de leur propre visite.', 'Cartes distribuées par les hôtes et récits en duo dans les médias locaux. L’équipe du musée assure l’accueil et la préparation.', 'Rémunérer les hôtes et vérifier la capacité du musée à accompagner chaque rendez-vous.']
    ]),
  territory('curiosite', 'Quelque chose à voir de près', 'Curiosité et découverte',
    'Le public ne se représente pas ce qu’il pourrait trouver de surprenant dans l’exposition actuelle.',
    'Un fragment d’œuvre peut devenir une raison précise de faire un détour et d’entrer, avant même de connaître le programme.',
    'Tester quels fragments donnent envie de découvrir l’œuvre entière et recueillir ce que les personnes imaginent à partir de chacun.',
    'L’exposition a besoin d’un point d’accroche sensible. Je testerais deux façons de faire exister physiquement une œuvre dans la ville.',
    [
      ['Ce détail est à dix minutes', '« Vous êtes à dix minutes de ce pli. »', 'curiosite', 'Un fragment d’œuvre déclenche la curiosité. La distance réelle transforme cette sensation en détour possible.', 'Trois affiches grand format près du parcours piéton, chacune avec un détail, la distance vérifiée et une indication d’itinéraire.', 'Obtenir l’accord des artistes pour les recadrages et mesurer la distance depuis chaque emplacement.'],
      ['Ce que l’image ne donne pas', '« Ici, ça fait trois mètres. »', 'atelier', 'Matérialiser l’écart entre une image consultée sur écran et une œuvre rencontrée à son échelle réelle.', 'Portraits d’œuvres et marquages main courante à l’échelle, dans les lieux partenaires. Le recto donne le détail et le verso l’échelle.', 'Choisir des œuvres dont l’échelle ou la matière change réellement l’expérience.'],
      ['Trois regards, un détail', '« Revenez un peu plus près. »', 'regard', 'Une même œuvre se révèle à trois distances et relance la curiosité d’un support à l’autre.', 'Une série courte reprise dans les vitrines, les abribus et les publications du musée avec un repère de distance constant.', 'Vérifier que chaque support suscite de l’intérêt même quand il est vu seul.'],
      ['Le fragment grandeur nature', '« Le reste est dans la halle. »', 'curiosite', 'Un fragment à l’échelle réelle rend sensible la présence matérielle de l’œuvre avant l’arrivée au musée.', 'Produire une impression de grand format autorisée, posée pendant quelques jours dans le parcours quotidien du quartier.', 'Valider l’accord de l’artiste, le coût de production et le statut clairement annoncé de la reproduction.']
    ]),
  territory('territoire', 'Une adresse sur le chemin', 'Rapport au territoire',
    'Les habitants connaissent le bâtiment, mais il reste en dehors de leurs itinéraires et de leurs lieux de référence.',
    'Inscrire le musée dans un trajet réel peut rendre son entrée familière. Les partenaires locaux aident à choisir des points d’appui que la communication institutionnelle ignore.',
    'Marcher avec des habitants et repérer les rues empruntées, les entrées visibles et les lieux où l’on s’arrête déjà.',
    'Partons des trajets que les habitants font déjà. Cela donne deux façons très concrètes de remettre le musée sur la carte.',
    [
      ['Au bout des quais', '« Après la passerelle, la halle. »', 'seuil', 'Le musée prend la place d’une adresse nommée par les gens du quartier, à partir de repères qu’ils partagent.', 'Une série d’affiches situées, avec la variante propre à chaque point de départ. Le dernier repère est l’entrée elle-même.', 'Vérifier les itinéraires à pied avec plusieurs habitants et intégrer les accès adaptés.'],
      ['Le voisinage expose', '« Cette vitrine vous mène à La Traverse. »', 'atelier', 'Les lieux déjà fréquentés deviennent les premiers relais de l’exposition grâce à un document d’œuvre choisi avec chaque partenaire.', 'Cartes et images dans quatre lieux volontaires, avec itinéraire court jusqu’à la halle et un lien vers l’œuvre présentée.', 'Vérifier l’intérêt des relais et adapter la présence des supports à leurs usages.'],
      ['Une adresse, plusieurs chemins', '« La Traverse, par chez vous. »', 'trajet', 'Rendre lisibles plusieurs accès au musée en partant de repères de quartier.', 'Plans de poche distribués par les partenaires et adaptés aux tracés piétons et accessibles.', 'Vérifier les distances et tester la compréhension des cartes sur place.'],
      ['Une œuvre au retour du marché', '« Deux haltes sur le même trajet. »', 'seuil', 'Un rendez-vous régulier associe la visite à la sortie du marché avec une rencontre autour d’une œuvre.', 'Un départ à pied assuré par un partenaire local à deux dates, suivi d’un accueil court en salle.', 'Confirmer l’intérêt des commerçants, le calendrier du marché et les conditions en cas de pluie.']
    ]),
  territory('acces', 'Le temps d’une vraie visite', 'Temps et mobilité',
    'Le trajet, les horaires et l’incertitude sur le temps à prévoir font reporter la visite.',
    'Une campagne peut réduire l’effort de préparation en annonçant exactement le trajet, le temps utile sur place et les créneaux possibles.',
    'Vérifier les temps porte à porte et les heures de retour avant de promettre une visite compatible avec ces trajets.',
    'Traitons le temps comme une composante de l’offre. Voici deux manières de rendre le trajet et la visite prévisibles.',
    [
      ['Une œuvre avant le dernier bus', '« 18 h 40 ici. 19 h 12 à l’arrêt. »', 'trajet', 'Une première visite devient possible quand on sait combien de temps elle prend et comment on rentre.', 'Des affiches près des correspondances proposent un parcours autour d’une œuvre et le retour, créneau par créneau.', 'Faire valider les horaires, les marges et la distance jusqu’aux arrêts concernés.'],
      ['Le quart d’heure de la halle', '« Quinze minutes devant une œuvre. »', 'regard', 'Donner un format bref et annoncé à la première visite, laissant chacun libre de rester ensuite.', 'Départs signalés depuis le hall, au même horaire chaque semaine. Une affiche permet de se projeter avant de venir.', 'Le pilote doit confirmer que le format permet un regard attentif et reste compatible avec l’accueil.'],
      ['Le retour est compris', '« Voici aussi le chemin du retour. »', 'seuil', 'La campagne rend disponible l’information décisive au moment de proposer la visite à quelqu’un.', 'Billet au format carte de trajet aller-retour, décliné dans les abribus et sur le site.', 'Prévoir la mise à jour des horaires et les solutions en cas de perturbation.'],
      ['Le musée s’accorde à la ligne', '« Le musée vous attend après le 6. »', 'trajet', 'Aligner un créneau d’ouverture pilote sur une correspondance réellement utilisée.', 'Une ouverture expérimentale construite avec l’opérateur de mobilité, annoncée sur une seule ligne et dans les lieux partenaires.', 'Conditionner la campagne au partenariat et aux moyens d’ouverture supplémentaires.']
    ]),
  territory('mediation', 'Une prise sur l’œuvre', 'Médiation culturelle',
    'Même une fois entré, le visiteur manque parfois d’un point de départ pour engager son regard.',
    'Un geste, un matériau ou une question d’atelier donnent une prise concrète sur l’exposition et orientent l’attention vers l’œuvre.',
    'Observer les points où des primo-visiteurs s’arrêtent, ce qu’ils remarquent et les questions qu’ils posent spontanément.',
    'Mettons un geste d’artiste au premier plan. La campagne peut prolonger un échange déjà en train de se produire devant l’œuvre.',
    [
      ['Comment ça tient ?', '« Un fil peut-il porter ça ? »', 'atelier', 'Un geste de fabrication donne une première prise sur le travail de l’artiste et mène au sens de l’œuvre.', 'Des fragments vidéo brefs et des rencontres en salle suivent une question matérielle qui ne se résout qu’en regardant.', 'Vérifier avec l’artiste que la démonstration éclaire une tension réelle de son travail.'],
      ['Regardez le bord', '« Tout commence sur le bord. »', 'curiosite', 'Une consigne de regard précise met en mouvement la visite et laisse chacun libre de sa lecture.', 'Affiches, cartes et interventions de médiation utilisent la même première consigne sur des œuvres différentes.', 'Observer ce que les personnes découvrent réellement en suivant la consigne.'],
      ['Le geste d’abord', '« Tendre. Attendre. Regarder. »', 'atelier', 'Un petit protocole de regard fait le lien entre le geste de l’artiste et l’expérience du public.', 'Trois verbes posés sur des supports de rue, puis réutilisés sous forme de cartes d’observation en salle.', 'Tester si la consigne aide à découvrir l’œuvre sans réduire le geste artistique à une recette.'],
      ['L’atelier en plein passage', '« Venez voir le geste prendre. »', 'seuil', 'Un micro-atelier visible depuis la rue révèle un geste de création avant l’entrée dans le musée.', 'Deux interventions derrière la vitrine de la halle, à des heures de passage repérées avec les associations.', 'Concevoir les séances avec un artiste et vérifier la circulation à l’entrée.']
    ])
];

export const wider = [
  {id: 'prix', title: 'Le prix d’essayer', caption: 'Freins économiques',
    hypothesis: 'Le billet rend l’essai risqué quand on ignore ce que la visite va apporter.',
    reason: 'Intégrer le prix dans le dispositif plutôt que le reléguer dans les informations pratiques.',
    test: 'Tester un créneau d’essai, avec un prix lisible dès l’invitation. Distinguer le prix du billet des frais de déplacement.',
    reply: 'Le prix peut jouer au moment de décider. Le mettre au travail suppose un pilote avec la billetterie.',
    concepts: [
      {id:'prix-1', name:'Le prix du premier essai', signature:'« À votre rythme, à prix libre. »', asset:'seuil', alt:image.seuil, type:'Concept', idea:'Proposer un premier créneau à prix libre pour réduire le risque perçu d’une sortie inconnue.', execution:'Deux créneaux pilotes accompagnés d’une invitation qui précise la tarification et la durée.', watch:'Vérifier que le musée peut tenir le dispositif et comprendre ce qui déclenche la visite.'},
      {id:'prix-2', name:'Le billet suspendu', signature:'« Une place vous attend. »', asset:'ensemble', alt:image.ensemble, type:'Concept', idea:'Rendre visibles des invitations déjà financées par un réseau de partenaires du territoire.', execution:'Des billets transmissibles sont remis aux relais qui en définissent avec le musée les modalités.', watch:'Éviter un retrait stigmatisant et chiffrer le dispositif.'},
      {id:'prix-3', name:'Le premier jeudi', signature:'« Entrée à prix libre, ce jeudi. »', asset:'seuil', alt:image.seuil, type:'Variante', idea:'Donner une date repérable à un essai à prix libre.', execution:'Une série de petits supports dans les lieux partenaires, synchronisée avec la billetterie.', watch:'Mesurer si le créneau est accessible aux publics concernés.'},
      {id:'prix-4', name:'Une œuvre hors billet', signature:'« Une œuvre vous attend dans le hall. »', asset:'regard', alt:image.regard, type:'Piste audacieuse', idea:'Donner accès à une première œuvre sans obligation d’acheter un billet.', execution:'Un accrochage tournant dans le hall, accompagné d’une signalétique claire pour la suite payante.', watch:'Valider les conditions d’accrochage, de sécurité et d’accueil.'}
    ]},
  territory('habitudes', 'Partir des pratiques existantes', 'Habitudes culturelles',
    'La visite au musée fait rarement partie des sorties habituelles, alors que des pratiques créatives existent déjà.',
    'Partir de gestes de montage, de fabrication ou de composition pratiqués ailleurs crée un lien concret avec une œuvre.',
    'Identifier avec les partenaires des pratiques déjà installées et vérifier quels rapprochements leur parlent.',
    'Partons d’une pratique déjà présente dans la vie du public. La campagne peut prolonger un geste de création qui existe hors du musée.',
    [
      ['De l’établi à la halle', '« Vous aussi, vous composez avec ce qui reste. »', 'atelier', 'Mettre en écho un geste de réemploi local et le travail d’un artiste de l’exposition.', 'Deux récits de fabrication sont distribués ensemble chez des partenaires et repris dans la halle.', 'Construire le rapprochement avec les praticiens et l’artiste.'],
      ['Votre regard s’entraîne ailleurs', '« Vous cadrez déjà tous les jours. »', 'regard', 'Relier l’art du cadrage dans l’exposition à des gestes de photographie familiers.', 'Un parcours de cadrages dans un lieu partenaire mène à une œuvre photographique de l’exposition.', 'Vérifier la pertinence du lien selon les pratiques des participants.'],
      ['Un geste en commun', '« Regardons ce que ce geste produit. »', 'curiosite', 'Monter ensemble une série de fragments autour d’un geste commun.', 'Une courte série en ligne est éditée avec un groupe partenaire et donne rendez-vous devant l’œuvre.', 'Clarifier les droits et la rémunération des participants.'],
      ['Atelier croisé', '« Un établi, deux manières de faire. »', 'atelier', 'Une personne qui fabrique dans le quartier et un artiste travaillent côte à côte.', 'Leur séance publique devient le point de départ d’une visite coanimée.', 'Rémunérer les interventions et tester la présence du public hors de ses horaires habituels.']
    ]),
  territory('image', 'L’art contemporain au singulier', 'Représentations du musée',
    'Le mot « contemporain » peut évoquer une catégorie abstraite, éloignée des œuvres que le musée expose.',
    'Donner à voir une œuvre dans sa singularité peut déplacer les images convenues associées à la catégorie.',
    'Demander ce que le nom et les visuels de l’exposition font imaginer, puis montrer des extraits d’œuvres et recueillir les écarts.',
    'Éprouvons ce que le nom de la discipline fait imaginer. Nous pouvons laisser les œuvres installer un autre repère.',
    [
      ['Cette œuvre a une histoire', '« Ce cuivre a changé de rive. »', 'curiosite', 'Raconter un fait précis sur la matière ou l’origine d’une œuvre, puis inviter à l’observer.', 'Une séquence d’affiches raconte trois faits vérifiés, chacun menant à une œuvre distincte.', 'Vérifier chaque fait avec l’artiste et l’équipe de l’exposition.'],
      ['Ce qu’on s’attendait à voir', '« On pensait trouver autre chose. »', 'regard', 'Documenter les écarts entre l’image du musée et ce qu’un visiteur découvre effectivement.', 'Courts témoignages en audio avec des fragments d’œuvres ayant suscité les écarts.', 'Recueillir des témoignages libres, y compris les déceptions.'],
      ['Le musée par ses matières', '« Cuivre, tissu, plâtre. Venez voir. »', 'atelier', 'Entrer dans l’exposition par des matières nommées et observables.', 'Série d’images en gros plan et cartes de visite organisées par matière.', 'S’assurer que les supports ouvrent vers les œuvres entières.'],
      ['Une vitrine qui donne le ton', '« Cette fois, regardez depuis la rue. »', 'seuil', 'Une œuvre visible depuis l’extérieur engage une rencontre avant que le visiteur lise les codes du lieu.', 'Mettre en scène la visibilité d’une œuvre avec l’équipe de l’exposition, puis la relayer dans la rue.', 'Valider les contraintes de conservation et l’accord de l’artiste.']
    ])
];

export const assessment = {
  id: 'tester-prix',
  territory: 'prix',
  title: 'Tester l’effet du prix',
  detail: 'Comparer deux invitations pour le même créneau, au tarif habituel de 8 € et à prix libre. Le test doit garder l’heure et le parcours de visite identiques.'
};

export const allTerritories = [...territories, ...wider];
export const rounds = [territories.slice(0, 3), territories.slice(3), wider];

export const reflexes = [
  {id: 'avant-creuser', label: 'Avant de creuser', title: 'Changer de cadre avant de multiplier les idées.',
    when: 'Quand une piste commence à dominer et que le brief peut encore se lire de plusieurs façons.',
    prompt: 'Quelles hypothèses avons-nous adoptées dans cette conversation sans réellement les questionner ? Propose d’autres lectures du brief qui pourraient conduire à des stratégies fondamentalement différentes. Distingue ce qui repose sur le brief de ce qui reste hypothétique.'},
  {id: 'avant-valider', label: 'Avant de valider', title: 'Faire un arrêt sur le hors-champ.',
    when: 'Juste avant d’envoyer le deck, pour distinguer ce que vous avancez de ce qu’il reste à vérifier.',
    prompt: 'Reviens sur notre cheminement depuis le brief initial. Quelles perspectives avons-nous écartées, lesquelles n’avons-nous jamais explorées et quelles hypothèses restent à vérifier avant de défendre notre recommandation ?'}
];
