/* Course content. Each lesson = entities (drawn in an isometric SVG) + steps that say which ones are visible.
   Coordinates are SVG units; an iso grid cell is 28×14. at = centre of a block's top face. */
(() => {
  const B = (at, c, o = {}) => ({ t: 'block', at, c, ...o });
  const F = (at, w, o = {}) => ({ t: 'floor', at, w, c: 'slab', d: 10, ...o });
  const C = (at, c, o = {}) => ({ t: 'cyl', at, c, ...o });
  const P = (at, text, o = {}) => ({ t: 'pill', at, text, ...o });
  const K = (a, b, o = {}) => ({ t: 'link', a, b, ...o });
  const DEV = (at, o = {}) => ({ t: 'device', at, ...o });
  // a point on a floor centred at (cx, cy), moved a cells along one iso axis and b along the other
  const io = (cx, cy, a, b) => [cx + (a - b) * 28, cy + (a + b) * 14];
  // a block of depth d standing on the floor point p
  const on = (p, d) => [p[0], p[1] - d];

  const MODULES = [
    { id: 'containers', title: 'Conteneurs', color: '#d8a86b', lessons: ['docker-run', 'image-layers'] },
    { id: 'cluster', title: 'Le cluster', color: '#2f86ce', lessons: ['cluster-anatomy', 'pod-life'] },
    { id: 'workloads', title: 'Workloads', color: '#5fae57', lessons: ['deployments', 'rolling-update'] },
    { id: 'network', title: 'Réseau', color: '#e8834d', lessons: ['services'] },
    { id: 'scaling', title: 'Mise à l’échelle', color: '#7c63d0', lessons: ['autoscaling'] },
  ];

  const LESSONS = {};

  // ───────────────────────── 1. Du code au conteneur ─────────────────────────
  {
    const ents = {
      dev: DEV([-250, 50]),
      you: P([-250, 140], 'toi', { icon: 'user' }),
      works: P([-250, -62], 'ça marche chez moi ✓', { tone: 'ok' }),
      dfile: B([-112, -70], 'orange', { w: 30, d: 30, icon: 'file', isz: 16 }),
      dfileL: P([-112, -122], 'Dockerfile', { icon: 'file' }),
      lDf: K('dev', 'dfile', { style: 'dash', arrow: 'end' }),
      engine: B([0, 4], 'blue', { icon: 'box', label: ['Docker', 'Engine'] }),
      lBuild: K('dev', 'engine', { via: [[-140, 100]] }),
      buildL: P([-104, 142], 'docker build -t app:1.0 .'),
      img0: B([160, -40], 'yellow', { w: 44, d: 14, z: 0 }),
      img1: B([160, -58], 'green', { w: 44, d: 14, z: 100 }),
      img2: B([160, -76], 'orange', { w: 44, d: 14, z: 200 }),
      imgL: P([140, -130], 'image app:1.0', { icon: 'layers' }),
      lImg: K('engine', 'img0', { tb: 40 }),
      registry: C([320, -70], 'purple', { rx: 32, h: 36, icon: 'cloud' }),
      regL: P([320, 4], 'registry', { icon: 'cloud' }),
      lPush: K('img1', 'registry', { ta: 40 }),
      pushL: P([262, -104], 'docker push'),
      host: F([130, 110], 120),
      hostL: P([130, 204], 'noyau Linux partagé', { icon: 'cpu' }),
      ctr: B(on(io(130, 110, -0.8, -0.8), 30), 'green', { w: 34, d: 30, icon: 'box', isz: 16 }),
      ctrL: P([258, 40], 'conteneur  :8080 → :80', { icon: 'box' }),
      ctr2: B(on(io(130, 110, 0.9, -0.5), 24), 'green', { w: 26, d: 24, icon: 'box', isz: 13 }),
      ctr3: B(on(io(130, 110, -0.5, 0.9), 24), 'green', { w: 26, d: 24, icon: 'box', isz: 13 }),
      lRun: K('engine', 'ctr', { tb: 30 }),
      runL: P([-36, 112], 'docker run -p 8080:80', { tone: 'info' }),
    };
    const s1 = ['dev', 'you', 'works'];
    const s2 = [...s1, 'dfile', 'dfileL', 'lDf'];
    const s3 = [...s2, 'engine', 'lBuild', 'buildL'];
    const s4 = [...s3, 'img0', 'img1', 'img2', 'imgL', 'lImg'];
    const s5 = [...s4, 'registry', 'regL', 'lPush', 'pushL'];
    const s6 = [...s5, 'ctr', 'ctrL', 'lRun', 'runL'];
    const s7 = [...s6.filter((x) => x !== 'runL'), 'host', 'hostL', 'ctr2', 'ctr3'];
    LESSONS['docker-run'] = {
      title: 'Du code au conteneur', time: '8 min', level: 'Débutant',
      subtitle: 'Suis ton appli du laptop jusqu’à un conteneur qui tourne — et vois ce que Docker fait vraiment.',
      hud: [{ k: 'build', label: 'build', icon: 'hammer' }, { k: 'size', label: 'image', icon: 'layers' }, { k: 'layers', label: 'couches', icon: 'list' }, { k: 'start', label: 'démarrage', icon: 'zap' }],
      legend: [['req', 'commande'], ['res', 'données']],
      learn: [['Ce que décrit un Dockerfile', 2], ['Comment une image se construit en couches', 4], ['À quoi sert un registry', 5], ['Ce qui se passe au docker run', 6], ['Pourquoi un conteneur n’est pas une VM', 7]],
      ents,
      steps: [
        { s: 'Le problème', tag: 'problem', title: '« Pourtant, ça marche sur ma machine »', show: s1,
          body: ['Ton appli tourne parfaitement sur ton laptop. Sur le serveur, elle plante : autre version de Python, une librairie système absente, une variable d’environnement oubliée.', 'Le code est le même. C’est **l’environnement** autour qui change d’une machine à l’autre.'],
          callout: { k: 'idea', t: 'Un conteneur emballe l’appli avec tout ce dont elle a besoin — runtime, librairies, configuration — pour qu’elle tourne pareil partout.' } },
        { s: 'Dockerfile', tag: 'concept', title: 'La recette : le Dockerfile', show: s2,
          body: ['Un **Dockerfile** est un fichier texte qui décrit l’environnement pas à pas : l’image de départ, les dépendances à installer, les fichiers à copier, la commande à lancer.', 'Il vit dans le dépôt, à côté du code. Tout le monde construit donc exactement la même chose.'],
          code: 'FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install -r requirements.txt\nCOPY . .\nCMD ["python", "app.py"]',
          changed: ['+ Dockerfile'] },
        { s: 'Build', tag: 'technique', title: '`docker build` suit la recette', show: s3, hud: { build: '38 s' },
          flows: [['lBuild', 'req', 0, 1.1]],
          body: ['`docker build -t app:1.0 .` envoie le dossier au **Docker Engine**, qui exécute les instructions du Dockerfile dans l’ordre.', 'Chaque instruction produit une **couche** : un instantané des fichiers qu’elle a ajoutés ou modifiés.'],
          changed: ['+ Docker Engine', '+ build : 38 s'] },
        { s: 'Image', tag: 'concept', title: 'Le résultat : une image', show: s4, hud: { size: '142 Mo', layers: '5' },
          flows: [['lBuild', 'req', 0, 1.1], ['lImg', 'res', 1.2, 0.8]],
          body: ['L’**image** est l’empilement de ces couches, en lecture seule. Elle porte un nom et un tag : `app:1.0`.', 'Elle contient tout : le système de fichiers de base, Python, tes dépendances et ton code. Rien d’autre n’est nécessaire pour la lancer.'],
          callout: { k: 'know', t: 'Une image ne tourne pas : c’est un modèle figé, comme une classe. Le conteneur en est l’instance.' },
          changed: ['+ Image : 142 Mo, 5 couches'] },
        { s: 'Push', tag: 'technique', title: '`docker push` : partager l’image', show: s5,
          flows: [['lPush', 'req', 0, 1], ['lPush', 'req', 0.35, 1], ['lPush', 'req', 0.7, 1]],
          body: ['Pour qu’un serveur lance ton image, il doit pouvoir la récupérer. On la pousse dans un **registry** : Docker Hub, GitHub Container Registry, ou un registry privé.', 'Seules les couches que le registry n’a pas déjà sont envoyées. Le serveur fera ensuite un `docker pull`.'],
          changed: ['+ Registry'] },
        { s: 'Run', tag: 'technique', title: '`docker run` : l’image prend vie', show: s6, hud: { start: '0,4 s' },
          flows: [['lRun', 'req', 0, 0.9]],
          body: ['`docker run -p 8080:80 app:1.0` crée un **conteneur** à partir de l’image : une fine couche inscriptible par-dessus, une interface réseau, puis le processus `python app.py` démarre.', 'L’option `-p 8080:80` relie le port 8080 de la machine au port 80 du conteneur.'],
          changed: ['+ Conteneur', '+ démarrage : 0,4 s'] },
        { s: 'Pas une VM', tag: 'concept', title: 'Un conteneur n’est pas une machine virtuelle', show: s7,
          body: ['Une machine virtuelle émule tout un ordinateur et démarre son propre système. Un conteneur est un simple **processus** de la machine hôte, qui partage son noyau.', 'Le noyau Linux l’isole avec les **namespaces** (ce qu’il voit : fichiers, réseau, processus) et le limite avec les **cgroups** (ce qu’il consomme : CPU, mémoire).'],
          callout: { k: 'know', t: 'Résultat : démarrage en une fraction de seconde, quelques Mo de surcoût, et des dizaines de conteneurs sur une seule machine.' },
          changed: ['+ 2 conteneurs de plus, même noyau'] },
        { s: 'Récap', tag: 'recap', title: 'Récap : du code au conteneur', show: s7,
          flows: [['lBuild', 'req', 0, 1], ['lImg', 'res', 1.05, 0.7], ['lPush', 'req', 1.8, 0.9], ['lRun', 'req', 2.8, 0.8]],
          body: ['Dockerfile → `docker build` → image → `docker push` → registry → `docker run` → conteneur.', 'Le même artefact passe du laptop à la prod sans changer. C’est la brique de base que Kubernetes va orchestrer.'] },
      ],
    };
  }

  // ───────────────────────── 2. Images & couches ─────────────────────────
  {
    const X = -60, Y = [100, 72, 44, 16];
    const layer = (k, c) => B([X, Y[k]], c, { w: 78, d: 22, z: k * 100 });
    const lbl = (k, text, o) => P([X + 104, Y[k] + 12], text, { align: 'start', ...o });
    const cache = (k, text, tone) => P([X - 150, Y[k] + 12], text, { tone, align: 'start' });
    const ents = {
      L0: layer(0, 'yellow'), L1: layer(1, 'slab'), L2: layer(2, 'green'), L3: layer(3, 'blue'),
      p0: lbl(0, 'FROM python:3.12-slim · 45 Mo'),
      p1: lbl(1, 'COPY requirements.txt · 1 Ko'),
      p2: lbl(2, 'RUN pip install · 95 Mo'),
      p3: lbl(3, 'COPY . . · 2 Mo'),
      c0: cache(0, 'cache ✓', 'ok'), c1: cache(1, 'cache ✓', 'ok'), c2: cache(2, 'cache ✓', 'ok'), c3: cache(3, 'rebuild', 'warn'),
      ca: B([X - 30, -54], 'orange', { w: 30, d: 12, z: 500 }),
      cb: B([X + 44, -30], 'orange', { w: 30, d: 12, z: 500 }),
      caL: P([X - 150, -66], 'conteneur A', { icon: 'box', align: 'start' }),
      cbL: P([X + 104, -30], 'conteneur B · couche inscriptible', { icon: 'box', align: 'start' }),
      bld: B([-330, 52], 'purple', { w: 56, d: 52, icon: 'hammer', label: ['étape', 'build'] }),
      bldL: P([-330, 152], '1,1 Go : gcc, sources', { tone: 'soft' }),
      lCopy: K('bld', 'L2', { tb: 70 }),
      copyL: P([-196, 6], 'COPY --from=build'),
    };
    const base = ['L0', 'p0'];
    const three = [...base, 'L1', 'p1', 'L2', 'p2'];
    const all = [...three, 'L3', 'p3'];
    const cached = [...all, 'c0', 'c1', 'c2', 'c3'];
    LESSONS['image-layers'] = {
      title: 'Images & couches', time: '7 min', level: 'Débutant',
      subtitle: 'Comprends le cache de build, et pourquoi l’ordre des lignes de ton Dockerfile change tout.',
      hud: [{ k: 'build', label: 'build', icon: 'hammer' }, { k: 'size', label: 'image', icon: 'layers' }, { k: 'layers', label: 'couches', icon: 'list' }, { k: 'disk', label: 'disque', icon: 'disk' }],
      legend: [['req', 'construit'], ['res', 'copié']],
      learn: [['Le lien entre instructions et couches', 1], ['Comment marche le cache de build', 4], ['Pourquoi l’ordre du Dockerfile compte', 5], ['Ce que partagent deux conteneurs', 6], ['Le build multi-étapes', 7]],
      ents,
      steps: [
        { s: 'Image de base', tag: 'concept', title: 'Chaque instruction ajoute une couche', show: base, hud: { size: '45 Mo', layers: '1' },
          body: ['La première ligne choisit une **image de base** : ici une Debian minimale avec Python. C’est la couche du bas.', 'Elle est téléchargée une fois, puis réutilisée par toutes les images qui partent de la même base.'],
          code: 'FROM python:3.12-slim' },
        { s: 'Dépendances', tag: 'concept', title: 'Les dépendances s’empilent', show: three, hud: { size: '140 Mo', layers: '3' },
          body: ['On copie d’abord **seulement** `requirements.txt`, puis `pip install` télécharge les librairies. Chaque instruction crée sa couche, posée sur la précédente.', 'Une couche ne contient que la différence : les fichiers ajoutés, modifiés ou supprimés.'],
          code: 'COPY requirements.txt .\nRUN pip install -r requirements.txt',
          changed: ['+ 2 couches · 95 Mo'] },
        { s: 'Ton code', tag: 'concept', title: 'Ton code arrive en dernier', show: all, hud: { size: '142 Mo', layers: '4', build: '38 s' },
          body: ['`COPY . .` ajoute le code de l’appli, la partie qui change à chaque commit. Le premier build prend 38 secondes, surtout à cause de `pip install`.'],
          code: 'COPY . .\nCMD ["python", "app.py"]',
          changed: ['+ couche du code · 2 Mo'] },
        { s: 'Cache', tag: 'technique', title: 'Le cache de build', show: cached, hud: { build: '1,2 s' },
          set: { L3: { c: 'orange', pulse: true } },
          body: ['Tu modifies une ligne de `app.py` et tu relances le build. Docker compare chaque instruction et ses fichiers d’entrée à ceux du build précédent.', 'Rien n’a changé pour les trois premières : elles sortent du **cache**. Seule la couche du code est reconstruite.'],
          callout: { k: 'idea', t: 'Dès qu’une couche change, toutes celles qui sont au-dessus sont reconstruites. Les couches du dessous restent en cache.' },
          changed: ['- build : 38 s → 1,2 s'] },
        { s: 'Mauvais ordre', tag: 'pitfall', title: 'Le Dockerfile dans le mauvais ordre', show: [...three, 'c0', 'c1', 'c2'], hud: { build: '38 s', layers: '3' },
          set: { p1: { text: 'COPY . . · 2 Mo' }, L1: { c: 'orange', pulse: true }, L2: { c: 'orange' }, c1: { text: 'rebuild', tone: 'warn' }, c2: { text: 'rebuild', tone: 'warn' } },
          body: ['Si tu copies tout le code **avant** `pip install`, la moindre modification invalide la couche `COPY . .`… et `pip install` repart de zéro à chaque build.'],
          code: 'COPY . .            # change à chaque commit\nRUN pip install …   # donc toujours reconstruit',
          callout: { k: 'warn', t: 'Mets en haut ce qui change rarement (base, dépendances) et en bas ce qui change souvent (ton code).' } },
        { s: 'Partage', tag: 'concept', title: 'Deux conteneurs, une seule image', show: [...all, 'ca', 'cb', 'caL', 'cbL'], hud: { disk: '142 Mo', build: '1,2 s', layers: '4' },
          body: ['Lance deux conteneurs depuis la même image : ils partagent les mêmes couches en lecture seule. Chacun reçoit seulement une fine **couche inscriptible** pour ses propres écritures.', 'Sur le disque : 142 Mo pour les deux, pas 284.'],
          callout: { k: 'know', t: 'C’est le copy-on-write : un fichier de l’image n’est copié dans la couche du conteneur qu’au moment où il le modifie.' },
          changed: ['+ conteneur A', '+ conteneur B'] },
        { s: 'Multi-étapes', tag: 'technique', title: 'Le build multi-étapes', show: [...all, 'bld', 'bldL', 'lCopy', 'copyL'], hud: { size: '58 Mo' },
          set: { p2: { text: 'RUN pip install /wheels · 11 Mo' } },
          flows: [['lCopy', 'res', 0, 1.2]],
          body: ['Les compilateurs et les sources ne servent qu’au build. Avec un **build multi-étapes**, on compile dans une première image, puis on ne copie que le résultat dans une image finale minimale.', 'L’étape de build n’est jamais publiée : l’image livrée passe de 142 à 58 Mo.'],
          code: 'FROM python:3.12 AS build\nRUN pip wheel -r requirements.txt -w /wheels\n\nFROM python:3.12-slim\nCOPY --from=build /wheels /wheels\nRUN pip install /wheels/*',
          changed: ['- image : 142 Mo → 58 Mo'] },
        { s: 'Récap', tag: 'recap', title: 'Récap : penser en couches', show: [...all, 'ca', 'cb', 'caL', 'cbL'],
          body: ['Une instruction = une couche. Le cache garde tout ce qui est sous la première couche modifiée.', 'Base et dépendances en haut, code en bas, build multi-étapes pour l’image finale : des builds en secondes et des images légères qui se téléchargent vite.'] },
      ],
    };
  }

  // ───────────────────────── 3. Anatomie d'un cluster ─────────────────────────
  {
    const cp = [-150, 10], w1 = [150, -70], w2 = [250, 64];
    const ents = {
      cpF: F(cp, 150, { c: 'purple' }),
      cpL: P([-292, 72], 'control plane', { icon: 'shield' }),
      w1F: F(w1, 104), w1L: P([88, 0], 'worker-1', { icon: 'server' }),
      w2F: F(w2, 104), w2L: P([188, 134], 'worker-2', { icon: 'server' }),
      api: B(on(io(...cp, 1, 1), 38), 'blue', { w: 38, d: 38, icon: 'server', label: ['API'], fs: 12 }),
      apiL: P([-150, 102], 'kube-apiserver', { tone: 'info' }),
      etcd: C(on(io(...cp, -1.4, 1.4), 30), 'purple', { rx: 22, h: 28, icon: 'db' }),
      etcdL: P([-262, -54], 'etcd', { icon: 'db' }),
      lEtcd: K('api', 'etcd', { arrow: 'both', ta: 40 }),
      sched: B(on(io(...cp, 1.4, -1.4), 26), 'yellow', { w: 26, d: 26, icon: 'target', isz: 14 }),
      schedL: P([-6, -44], 'scheduler', { icon: 'target' }),
      lSched: K('sched', 'api', { style: 'dash' }),
      cm: B(on(io(...cp, -1.6, -1.6), 26), 'orange', { w: 26, d: 26, icon: 'loop', isz: 14 }),
      cmL: P([-150, -118], 'controller-manager', { icon: 'loop' }),
      lCm: K('cm', 'api', { style: 'dash' }),
      k1: B(on(io(...w1, 0.7, 0.7), 24), 'green', { w: 24, d: 24, icon: 'eye', isz: 13 }),
      k2: B(on(io(...w2, 0.7, 0.7), 24), 'green', { w: 24, d: 24, icon: 'eye', isz: 13 }),
      kL: P([318, 150], 'kubelet', { icon: 'eye' }),
      lK1: K('api', 'k1', { style: 'dash', via: [[-30, 20]], ta: 40 }),
      lK2: K('api', 'k2', { style: 'dash', via: [[-30, 20], [60, 70]], ta: 40 }),
      x1: B(on(io(...w1, 1, -0.6), 18), 'teal', { w: 18, d: 18, icon: 'network', isz: 11 }),
      x2: B(on(io(...w2, 1, -0.6), 18), 'teal', { w: 18, d: 18, icon: 'network', isz: 11 }),
      xL: P([300, -86], 'kube-proxy', { icon: 'network' }),
      p1a: B(on(io(...w1, -0.8, -0.2), 16), 'blue', { w: 16, d: 16, icon: 'box', isz: 10 }),
      p1b: B(on(io(...w1, -0.2, -1), 16), 'blue', { w: 16, d: 16, icon: 'box', isz: 10 }),
      p2a: B(on(io(...w2, -0.8, -0.2), 16), 'blue', { w: 16, d: 16, icon: 'box', isz: 10 }),
      p2b: B(on(io(...w2, -0.2, -1), 16), 'blue', { w: 16, d: 16, icon: 'box', isz: 10 }),
      dev: DEV([-410, 14], { w: 60 }),
      devL: P([-410, 92], 'kubectl', { icon: 'terminal' }),
      lDev: K('dev', 'api', { via: [[-334, 112]], ta: 30 }),
    };
    const s1 = ['cpF', 'cpL', 'w1F', 'w1L', 'w2F', 'w2L'];
    const s2 = [...s1, 'api', 'apiL'];
    const s3 = [...s2, 'etcd', 'etcdL', 'lEtcd'];
    const s4 = [...s3, 'sched', 'schedL', 'lSched'];
    const s5 = [...s4, 'cm', 'cmL', 'lCm'];
    const s6 = [...s5, 'k1', 'k2', 'kL', 'lK1', 'lK2'];
    const s7 = [...s6, 'x1', 'x2', 'xL', 'p1a', 'p1b', 'p2a', 'p2b'];
    const s8 = [...s7, 'dev', 'devL', 'lDev'];
    LESSONS['cluster-anatomy'] = {
      title: 'Anatomie d’un cluster', time: '9 min', level: 'Débutant',
      subtitle: 'Fais le tour d’un cluster Kubernetes : qui décide, qui se souvient, qui exécute.',
      hud: [{ k: 'nodes', label: 'nœuds', icon: 'server' }, { k: 'cp', label: 'control plane', icon: 'shield' }, { k: 'pods', label: 'pods', icon: 'box' }],
      legend: [['req', 'requête'], ['res', 'réponse'], ['evt', 'watch (événement)']],
      learn: [['Le rôle du plan de contrôle et des workers', 1], ['Pourquoi tout passe par l’API server', 2], ['Ce que stocke etcd', 3], ['La boucle de réconciliation', 5], ['Ce qui tourne sur chaque nœud', 7]],
      ents,
      steps: [
        { s: 'Des machines', tag: 'concept', title: 'Un cluster, ce sont des machines', show: s1, hud: { nodes: '3', cp: '0 / 4', pods: '0' },
          body: ['Un cluster Kubernetes regroupe des machines appelées **nœuds**. Les **workers** font tourner tes conteneurs. Le **control plane** prend les décisions.', 'Tu ne parles jamais directement à un worker : tu t’adresses au cluster, qui choisit où et comment.'],
          callout: { k: 'idea', t: 'Tu ne dis pas à Kubernetes comment faire. Tu décris l’état voulu, et il travaille en continu pour l’atteindre.' } },
        { s: 'API server', tag: 'concept', title: 'L’API server, la porte d’entrée', show: s2, hud: { cp: '1 / 4' }, set: { api: { pulse: true } },
          body: ['Tout passe par le **kube-apiserver** : kubectl, les autres composants, les nœuds. Il authentifie, vérifie les droits, valide, puis enregistre.', 'C’est une simple API REST. C’est aussi le seul composant qui lit et écrit dans la base du cluster.'],
          changed: ['+ kube-apiserver'] },
        { s: 'etcd', tag: 'concept', title: 'etcd, la mémoire du cluster', show: s3, hud: { cp: '2 / 4' },
          flows: [['lEtcd', 'req', 0, 0.7], ['lEtcd', 'res', 0.9, 0.7, true]],
          body: ['**etcd** est une base clé-valeur distribuée. Elle stocke tout l’état du cluster : chaque Pod, Service, Secret ou ConfigMap.', 'Les autres composants ne gardent rien d’important en mémoire. Si etcd est perdu sans sauvegarde, le cluster oublie tout.'],
          callout: { k: 'warn', t: 'En production, etcd tourne sur 3 ou 5 machines et utilise le consensus Raft : il reste disponible tant qu’une majorité répond.' },
          changed: ['+ etcd'] },
        { s: 'Scheduler', tag: 'concept', title: 'Le scheduler place les Pods', show: s4, hud: { cp: '3 / 4' },
          flows: [['lSched', 'evt', 0, 0.8], ['lSched', 'req', 1.1, 0.8]],
          body: ['Le **scheduler** surveille les Pods qui n’ont pas encore de nœud. Pour chacun, il élimine les nœuds qui ne conviennent pas (CPU, mémoire, contraintes), note les autres, et choisit le meilleur.', 'Il ne lance rien lui-même : il écrit seulement sa décision dans l’API.'],
          changed: ['+ scheduler'] },
        { s: 'Contrôleurs', tag: 'concept', title: 'Les contrôleurs réconcilient', show: s5, hud: { cp: '4 / 4' },
          flows: [['lCm', 'evt', 0, 0.8], ['lCm', 'req', 1.1, 0.8]],
          body: ['Le **controller-manager** fait tourner des dizaines de boucles de contrôle : Deployments, ReplicaSets, nœuds, Jobs… Chacune compare l’état voulu à l’état réel, et agit sur l’écart.'],
          callout: { k: 'idea', t: 'Observer → comparer → agir, en boucle. C’est la réconciliation, le cœur de Kubernetes.' },
          changed: ['+ controller-manager'] },
        { s: 'kubelet', tag: 'concept', title: 'Sur chaque nœud, un kubelet', show: s6,
          flows: [['lK1', 'evt', 0, 1], ['lK2', 'evt', 0.3, 1.2]],
          body: ['Le **kubelet** est l’agent de chaque worker. Il demande à l’API server quels Pods lui sont assignés, les fait démarrer, puis remonte leur état.', 'C’est le seul composant qui touche vraiment aux conteneurs.'],
          changed: ['+ kubelet × 2'] },
        { s: 'Runtime', tag: 'concept', title: 'Runtime et kube-proxy', show: s7, hud: { pods: '4' },
          body: ['Le **runtime** de conteneurs (containerd, CRI-O) télécharge les images et lance les conteneurs pour le kubelet.', '**kube-proxy** programme le réseau de chaque nœud pour qu’un Service atteigne les bons Pods, où qu’ils tournent.'],
          changed: ['+ kube-proxy × 2', '+ 4 Pods'] },
        { s: 'kubectl', tag: 'technique', title: 'kubectl parle à l’API', show: s8,
          flows: [['lDev', 'req', 0, 1], ['lEtcd', 'req', 1.05, 0.6], ['lEtcd', 'res', 1.75, 0.6, true], ['lDev', 'res', 2.45, 1, true]],
          body: ['`kubectl` n’est qu’un client HTTP. `kubectl get pods` devient un `GET /api/v1/namespaces/default/pods`.', 'L’API server lit la réponse dans etcd et te la renvoie. Aucun worker n’est consulté.'],
          changed: ['+ kubectl'] },
        { s: 'Récap', tag: 'recap', title: 'Récap : qui fait quoi', show: s8,
          flows: [['lDev', 'req', 0, 0.9], ['lEtcd', 'req', 0.95, 0.5], ['lSched', 'evt', 1.5, 0.7], ['lCm', 'evt', 1.5, 0.7], ['lK1', 'evt', 2.3, 0.9], ['lK2', 'evt', 2.3, 1.1]],
          body: ['Control plane : l’API server (la porte), etcd (la mémoire), le scheduler (le placement), les contrôleurs (la réconciliation).', 'Workers : le kubelet (l’agent), le runtime (les conteneurs), kube-proxy (le réseau). Tout le monde passe par l’API server.'] },
      ],
    };
  }

  // ───────────────────────── 4. La vie d'un Pod ─────────────────────────
  {
    const wf = [150, 94];
    const ents = {
      dev: DEV([-300, 70], { w: 70 }),
      you: P([-314, 150], 'toi', { icon: 'user' }),
      yaml: P([-300, -36], 'pod.yaml', { icon: 'file' }),
      api: B([-110, -14], 'blue', { icon: 'server', label: ['API', 'server'] }),
      lApply: K('dev', 'api', { via: [[-190, 108]] }),
      applyL: P([-164, 150], 'kubectl apply -f pod.yaml'),
      etcd: C([-250, -150], 'purple', { rx: 30, h: 34, icon: 'db' }),
      etcdL: P([-250, -188], 'etcd', { icon: 'db' }),
      lEtcd: K('api', 'etcd', { arrow: 'both', ta: 52 }),
      state: P([-110, -116], 'web : Pending', { tone: 'warn' }),
      sched: B([60, -140], 'yellow', { w: 40, d: 36, icon: 'target', label: ['sched'], fs: 10.5 }),
      lSched: K('sched', 'api', { style: 'dash' }),
      schedL: P([166, -160], 'nodeName: worker-2'),
      wF: F(wf, 120),
      wL: P([30, 176], 'worker-2', { icon: 'server' }),
      kubelet: B(on(io(...wf, -0.4, 0.9), 30), 'green', { w: 30, d: 28, icon: 'eye', isz: 15 }),
      kubeletL: P([30, 40], 'kubelet', { icon: 'eye' }),
      lKube: K('kubelet', 'api', { style: 'dash' }),
      pod: B(on(io(...wf, 0.8, -0.6), 30), 'blue', { w: 30, d: 30, icon: 'box', isz: 15, ghost: true }),
      podL: P([250, 6], 'pod web', { icon: 'box' }),
      lStart: K('kubelet', 'pod', { tb: 32 }),
      registry: C([356, -60], 'purple', { rx: 30, h: 34, icon: 'cloud' }),
      regL: P([356, -100], 'registry', { icon: 'cloud' }),
      lPull: K('registry', 'pod', { ta: 34 }),
      pullL: P([370, 40], 'nginx:1.27 · 4 couches'),
      ready: P([336, 132], 'readiness ✓  liveness ✓', { tone: 'ok', icon: 'pulse' }),
    };
    const s1 = ['dev', 'you', 'yaml'];
    const s2 = [...s1, 'api', 'lApply', 'applyL'];
    const s3 = [...s2, 'etcd', 'etcdL', 'lEtcd', 'state'];
    const s4 = [...s3, 'sched', 'lSched', 'schedL', 'wF', 'wL', 'pod', 'podL'];
    const s5 = [...s4, 'kubelet', 'kubeletL', 'lKube', 'lStart'];
    const s6 = [...s5, 'registry', 'regL', 'lPull', 'pullL'];
    LESSONS['pod-life'] = {
      title: 'La vie d’un Pod', time: '10 min', level: 'Débutant',
      subtitle: 'Suis un `kubectl apply` composant par composant — et découvre où passe le temps.',
      hud: [{ k: 'api', label: 'api', icon: 'server' }, { k: 'sched', label: 'planification', icon: 'target' }, { k: 'pull', label: 'pull image', icon: 'download' }, { k: 'start', label: 'démarrage', icon: 'zap' }, { k: 'total', label: 'total', icon: 'clock' }],
      legend: [['req', 'requête'], ['res', 'réponse'], ['evt', 'watch'], ['hs', 'sonde']],
      learn: [['Ce que fait l’API server d’une requête', 2], ['Pourquoi un Pod commence en Pending', 3], ['Comment le scheduler choisit un nœud', 4], ['Où passe le temps au démarrage', 6], ['Le rôle des sondes readiness et liveness', 8]],
      ents,
      steps: [
        { s: 'kubectl apply', tag: 'problem', title: 'Tu as écrit un fichier YAML', show: s1,
          body: ['Tu veux lancer un serveur web. Tu écris un petit `pod.yaml`, puis tu tapes `kubectl apply -f pod.yaml`. Quelques secondes plus tard, il tourne quelque part dans le cluster.', 'Entre les deux, une demi-douzaine de composants se passent le relais. Suivons-le.'],
          code: 'apiVersion: v1\nkind: Pod\nmetadata:\n  name: web\nspec:\n  containers:\n  - name: web\n    image: nginx:1.27',
          callout: { k: 'idea', t: 'Aucun composant ne donne d’ordre direct à un autre. Chacun observe l’API server et réagit aux changements.' } },
        { s: 'Validation', tag: 'technique', title: 'L’API server vérifie la demande', show: s2, hud: { api: '15 ms' },
          flows: [['lApply', 'req', 0, 1.1]],
          body: ['kubectl envoie le manifeste à l’**API server**. Il vérifie qui tu es (authentification) et si tu as le droit (**RBAC**).', 'La requête passe ensuite par les **contrôleurs d’admission**, qui peuvent la refuser ou la compléter : quotas, valeurs par défaut, politiques de sécurité.'],
          changed: ['+ API server · 15 ms'] },
        { s: 'etcd', tag: 'concept', title: 'Le Pod est écrit dans etcd', show: s3, hud: { api: '20 ms' },
          flows: [['lApply', 'req', 0, 1], ['lEtcd', 'req', 1.05, 0.6], ['lEtcd', 'res', 1.7, 0.6, true], ['lApply', 'res', 2.35, 1, true]],
          body: ['L’objet Pod est enregistré dans **etcd**. Pour l’instant ce n’est qu’une entrée dans une base : pas de nœud, pas de conteneur. Son statut est `Pending`.'],
          callout: { k: 'know', t: 'kubectl te répond « pod/web created » à ce moment-là, avant que quoi que ce soit ne tourne.' },
          changed: ['+ etcd', '+ statut : Pending'] },
        { s: 'Planification', tag: 'technique', title: 'Le scheduler choisit un nœud', show: s4, hud: { sched: '40 ms' },
          flows: [['lSched', 'evt', 0, 0.8], ['lSched', 'req', 1.2, 0.8]],
          body: ['Le **scheduler** voit passer un Pod sans nœud. Il filtre : quels nœuds ont assez de CPU et de mémoire libres ? lesquels respectent les contraintes ?', 'Il note ceux qui restent, puis écrit son choix dans l’API : `nodeName: worker-2`.'],
          changed: ['+ scheduler · 40 ms', '+ worker-2 choisi'] },
        { s: 'kubelet', tag: 'concept', title: 'Le kubelet prend le relais', show: s5, set: { state: { text: 'web : ContainerCreating' } },
          flows: [['lKube', 'evt', 0, 0.9], ['lStart', 'req', 1.1, 0.6]],
          body: ['Le **kubelet** de worker-2 surveille l’API server. Il voit un nouveau Pod qui lui est assigné et demande au runtime de conteneurs de le créer.', 'Le statut passe à `ContainerCreating`.'],
          changed: ['+ kubelet'] },
        { s: 'Pull image', tag: 'technique', title: 'Télécharger l’image', show: s6, hud: { pull: '3,2 s' }, set: { state: { text: 'web : ContainerCreating' } },
          flows: [['lPull', 'res', 0, 1.2], ['lPull', 'res', 0.3, 1.2], ['lPull', 'res', 0.6, 1.2], ['lPull', 'res', 0.9, 1.2]],
          body: ['Le runtime (containerd) cherche `nginx:1.27` sur le nœud. Elle n’y est pas : il télécharge ses couches depuis le **registry**.', 'C’est presque toujours l’étape la plus lente.'],
          callout: { k: 'know', t: 'Les couches déjà présentes sur le nœud ne sont pas retéléchargées. Une image légère démarre bien plus vite.' },
          changed: ['+ registry · 3,2 s'] },
        { s: 'Running', tag: 'concept', title: 'Le conteneur démarre', show: s6, hud: { start: '0,6 s', total: '3,9 s' },
          set: { state: { text: 'web : Running', tone: 'ok' }, pod: { ghost: false, c: 'green', pulse: true } },
          flows: [['lStart', 'req', 0, 0.7], ['lKube', 'req', 0.9, 0.9, true]],
          body: ['Le runtime crée le conteneur, le kubelet met à jour le statut : `Running`. Le Pod reçoit une IP du réseau du cluster.', 'Sur les 3,9 secondes, l’API, etcd et le scheduler n’en ont pris que 60 millisecondes.'],
          changed: ['+ statut : Running', '+ total : 3,9 s'] },
        { s: 'Sondes', tag: 'technique', title: 'Les sondes de santé', show: [...s6, 'ready'], set: { state: { text: 'web : Running · Ready', tone: 'ok' }, pod: { ghost: false, c: 'green' } },
          flows: [['lStart', 'hs', 0, 0.6], ['lStart', 'hs', 0.75, 0.6, true], ['lStart', 'hs', 1.8, 0.6], ['lStart', 'hs', 2.55, 0.6, true]],
          body: ['Le kubelet interroge régulièrement le conteneur. La **readiness probe** dit s’il peut recevoir du trafic. La **liveness probe** dit s’il est bloqué : si elle échoue, le kubelet le redémarre.'],
          callout: { k: 'warn', t: 'Sans readiness probe, un Pod reçoit du trafic dès son démarrage, même si l’appli n’est pas encore prête à répondre.' },
          changed: ['+ readiness et liveness'] },
        { s: 'Récap', tag: 'recap', title: 'Récap : la vie d’un Pod', show: [...s6, 'ready'], set: { state: { text: 'web : Running · Ready', tone: 'ok' }, pod: { ghost: false, c: 'green' } },
          flows: [['lApply', 'req', 0, 0.8], ['lEtcd', 'req', 0.85, 0.5], ['lSched', 'evt', 1.4, 0.6], ['lKube', 'evt', 2.05, 0.6], ['lPull', 'res', 2.7, 0.9], ['lStart', 'req', 3.65, 0.5]],
          body: ['kubectl → API server → etcd → scheduler → kubelet → runtime → registry → conteneur.', 'Chaque composant ne fait qu’une chose et ne parle qu’à l’API server. Pour démarrer plus vite, c’est sur l’image qu’il faut jouer.'] },
      ],
    };
  }

  // ───────────────────────── 5. Deployments & auto-réparation ─────────────────────────
  {
    const n1 = [80, -66], n2 = [190, 54];
    const pod = (p, o = {}) => B(on(p, 24), 'green', { w: 24, d: 24, icon: 'box', isz: 12, ...o });
    const ents = {
      n1F: F(n1, 104), n1L: P([18, 4], 'node-1', { icon: 'server' }),
      n2F: F(n2, 104), n2L: P([128, 124], 'node-2', { icon: 'server' }),
      p1: pod(io(...n1, -1.1, 0)), p2: pod(io(...n1, 0, -1.1)), p3: pod(io(...n2, -1.1, 0)),
      p4: pod(io(...n2, 0, -1.1)), p5: pod(io(...n1, 1.1, 0)), p6: pod(io(...n1, 0, -1.1)),
      p7: pod(io(...n2, 1.1, 0)),
      solo: P([80, -150], 'pod/web', { icon: 'box' }),
      dep: B([-300, -50], 'blue', { w: 52, d: 46, icon: 'layers', label: ['Deploy-', 'ment'], fs: 12 }),
      depL: P([-300, 40], 'replicas: 3', { tone: 'info' }),
      rs: B([-130, 30], 'purple', { w: 46, d: 42, icon: 'loop', label: ['Replica', 'Set'], fs: 11.5 }),
      lDep: K('dep', 'rs'),
      lR1: K('rs', 'p1', { style: 'dash' }), lR2: K('rs', 'p2', { style: 'dash' }), lR3: K('rs', 'p3', { style: 'dash' }),
      lR4: K('rs', 'p4', { style: 'dash' }), lR5: K('rs', 'p5', { style: 'dash' }), lR6: K('rs', 'p6', { style: 'dash' }), lR7: K('rs', 'p7', { style: 'dash' }),
      dead: P([176, -30], 'supprimé ✗', { tone: 'bad' }),
      down: P([300, 100], 'NotReady', { tone: 'bad', icon: 'warn' }),
      scale: P([-300, -136], 'kubectl scale --replicas=5', { icon: 'terminal' }),
    };
    const pods3 = ['p1', 'p2', 'p3', 'lR1', 'lR2', 'lR3'];
    const nodes = ['n1F', 'n1L', 'n2F', 'n2L'];
    const ctl = ['dep', 'depL', 'rs', 'lDep'];
    LESSONS.deployments = {
      title: 'Deployments & auto-réparation', time: '9 min', level: 'Intermédiaire',
      subtitle: 'Déclare combien de Pods tu veux, et regarde Kubernetes tenir parole quand tout casse.',
      hud: [{ k: 'want', label: 'voulu', icon: 'target' }, { k: 'ready', label: 'prêts', icon: 'check' }, { k: 'made', label: 'recréés', icon: 'loop' }],
      legend: [['req', 'création'], ['evt', 'watch'], ['bad', 'perte']],
      learn: [['Pourquoi un Pod seul ne suffit pas', 1], ['Ce que déclare un Deployment', 2], ['Le rôle du ReplicaSet', 3], ['Comment Kubernetes répare tout seul', 5], ['Ce qui se passe quand un nœud tombe', 7]],
      ents,
      steps: [
        { s: 'Pod seul', tag: 'problem', title: 'Un Pod seul est fragile', show: [...nodes, 'p1', 'solo'], hud: { want: '—', ready: '1', made: '0' },
          body: ['Un Pod lancé à la main est mortel : s’il est supprimé ou si son nœud tombe, personne ne le recrée.', 'Et pour en avoir trois, il faudrait trois fichiers et surveiller les trois soi-même.'] },
        { s: 'État voulu', tag: 'concept', title: 'Déclarer l’état voulu', show: [...nodes, 'p1', 'dep', 'depL'], hud: { want: '3' },
          body: ['Un **Deployment** décrit ce que tu veux : « 3 copies de ce Pod, avec cette image ». Tu ne crées plus les Pods toi-même.', 'Le modèle de Pod (`template`) porte un label, `app: web`, qui servira à les retrouver.'],
          code: 'kind: Deployment\nspec:\n  replicas: 3\n  selector:\n    matchLabels: { app: web }\n  template:\n    metadata:\n      labels: { app: web }\n    spec:\n      containers:\n      - name: web\n        image: web:1.0',
          changed: ['+ Deployment · replicas: 3'] },
        { s: 'ReplicaSet', tag: 'concept', title: 'Le ReplicaSet crée les Pods', show: [...nodes, ...ctl, ...pods3], hud: { ready: '3' },
          flows: [['lDep', 'req', 0, 0.7], ['lR1', 'req', 0.8, 0.8], ['lR2', 'req', 1, 0.8], ['lR3', 'req', 1.2, 0.8]],
          body: ['Le Deployment crée un **ReplicaSet**. Son seul travail : qu’il existe toujours le bon nombre de Pods portant le label `app: web`.', 'Il en crée 3, et le scheduler les répartit sur les deux nœuds.'],
          changed: ['+ ReplicaSet', '+ 3 Pods'] },
        { s: 'Un Pod disparaît', tag: 'problem', title: 'Un Pod disparaît', show: [...nodes, ...ctl, ...pods3, 'dead'], hud: { ready: '2' },
          set: { p2: { c: 'red', pulse: 'bad', ghost: true }, lR2: { style: 'bad' } },
          body: ['Le Pod p2 est évincé de son nœud (ou quelqu’un le supprime par erreur). Le ReplicaSet recompte : 2 Pods portent le label `app: web`, il en veut 3.'],
          changed: ['- 1 Pod'] },
        { s: 'Réconciliation', tag: 'technique', title: 'La réconciliation', show: [...nodes, ...ctl, 'p1', 'p3', 'lR1', 'lR3', 'p4', 'lR4'], hud: { ready: '3', made: '1' },
          set: { p4: { pulse: true } },
          flows: [['lR4', 'req', 0, 0.9]],
          body: ['Écart détecté : le ReplicaSet crée un nouveau Pod, avec un nouveau nom et une nouvelle IP. En quelques secondes, on est revenu à 3.'],
          callout: { k: 'idea', t: 'Kubernetes ne répare pas un Pod : il le remplace. Les Pods sont jetables, l’état voulu, lui, reste.' },
          changed: ['+ 1 Pod recréé'] },
        { s: 'Nœud perdu', tag: 'problem', title: 'Un nœud entier tombe', show: [...nodes, ...ctl, 'p1', 'p3', 'lR1', 'lR3', 'p4', 'lR4', 'down'], hud: { ready: '1' },
          set: { n2F: { c: 'grey', dim: true }, p3: { c: 'red', ghost: true }, p4: { c: 'red', ghost: true }, lR3: { style: 'bad' }, lR4: { style: 'bad' } },
          body: ['node-2 ne répond plus : panne matérielle, coupure réseau. Son kubelet n’envoie plus de nouvelles, le nœud passe `NotReady`.', 'Les Pods qui y tournaient sont perdus. Il n’en reste qu’un de prêt.'],
          callout: { k: 'know', t: 'Kubernetes attend environ 5 minutes avant d’évincer les Pods d’un nœud injoignable : ce pourrait être une coupure réseau passagère.' },
          changed: ['- node-2', '- 2 Pods'] },
        { s: 'Replanifiés', tag: 'technique', title: 'Les Pods repartent ailleurs', show: [...nodes, ...ctl, 'p1', 'lR1', 'p5', 'p6', 'lR5', 'lR6', 'down'], hud: { ready: '3', made: '3' },
          set: { n2F: { c: 'grey', dim: true } },
          flows: [['lR5', 'req', 0, 0.8], ['lR6', 'req', 0.25, 0.8]],
          body: ['Le ReplicaSet recrée les 2 Pods manquants. Le scheduler ne voit plus qu’un nœud sain et les place sur node-1.', 'Personne n’a été réveillé la nuit.'],
          changed: ['+ 2 Pods sur node-1'] },
        { s: 'Scale', tag: 'technique', title: 'Changer d’échelle d’une commande', show: [...nodes, ...ctl, 'p1', 'p5', 'p6', 'p3', 'p7', 'lR1', 'lR5', 'lR6', 'lR3', 'lR7', 'scale'], hud: { want: '5', ready: '5' },
          set: { depL: { text: 'replicas: 5' } },
          flows: [['lR3', 'req', 0, 0.8], ['lR7', 'req', 0.25, 0.8]],
          body: ['node-2 est revenu. `kubectl scale deployment/web --replicas=5` modifie l’état voulu. Le ReplicaSet voit l’écart (3 au lieu de 5) et crée 2 Pods.', 'Même mécanisme, dans l’autre sens : à 2 répliques, il en supprimerait 3.'],
          changed: ['+ replicas : 3 → 5'] },
        { s: 'Récap', tag: 'recap', title: 'Récap : l’état voulu gagne toujours', show: [...nodes, ...ctl, 'p1', 'p5', 'p6', 'p3', 'p7', 'lR1', 'lR5', 'lR6', 'lR3', 'lR7'], set: { depL: { text: 'replicas: 5' } },
          body: ['Deployment (ce que je veux) → ReplicaSet (combien) → Pods (les instances jetables).', 'Pod supprimé, conteneur tué, nœud perdu : le contrôleur voit l’écart et le comble. Tu modifies l’état voulu, jamais les Pods eux-mêmes.'] },
      ],
    };
  }

  // ───────────────────────── 6. Rolling updates ─────────────────────────
  {
    const nf = [130, -2];
    const slot = [0, 1, 2, 3, 4].map((k) => on([nf[0] + (k - 2) * 54, nf[1]], 24));
    const pod = (k, c, o = {}) => B(slot[k], c, { w: 24, d: 24, icon: 'box', isz: 12, ...o });
    const ents = {
      users: DEV([-330, 40], { w: 64 }),
      usersL: P([-330, 112], 'utilisateurs', { icon: 'user' }),
      svc: B([-140, 20], 'teal', { w: 46, d: 42, icon: 'network', label: ['Service'], fs: 12 }),
      lU: K('users', 'svc'),
      nF: F(nf, 170), nL: P([10, 70], 'cluster', { icon: 'server' }),
      a1: pod(0, 'blue'), a2: pod(1, 'blue'), a3: pod(2, 'blue'), a4: pod(3, 'blue'),
      b1: pod(4, 'green'), b2: pod(0, 'green'), b3: pod(1, 'green'), b4: pod(2, 'green'),
      c1: pod(3, 'red'),
      ...Object.fromEntries(['a1', 'a2', 'a3', 'a4', 'b1', 'b2', 'b3', 'b4'].map((p) => ['l' + p, K('svc', p, { style: 'dash', tb: 22 })])),
      img: P([-140, -110], 'web:1.0 → web:2.0', { icon: 'tag', tone: 'info' }),
      probe: P([292, 34], 'readiness…', { tone: 'warn', icon: 'pulse' }),
      v1L: P([36, -64], 'v1', { tone: 'info' }), v2L: P([82, -64], 'v2', { tone: 'ok' }),
      crash: P([226, 44], 'CrashLoopBackOff', { tone: 'bad', icon: 'warn' }),
      undo: P([-140, -110], 'kubectl rollout undo', { icon: 'terminal' }),
    };
    const base = ['users', 'usersL', 'svc', 'lU', 'nF', 'nL'];
    const A = (...ks) => ks.flatMap((k) => [k, 'l' + k]);
    const traffic = (ks) => [['lU', 'req', 0, 0.8], ...ks.map((k, i) => ['l' + k, 'req', 0.85 + i * 0.22, 0.7])];
    LESSONS['rolling-update'] = {
      title: 'Mises à jour sans coupure', time: '9 min', level: 'Intermédiaire',
      subtitle: 'Passe de la v1 à la v2 Pod par Pod, sans que personne ne voie de page d’erreur.',
      hud: [{ k: 'v1', label: 'pods v1', icon: 'box' }, { k: 'v2', label: 'pods v2', icon: 'box' }, { k: 'avail', label: 'disponibles', icon: 'check' }],
      legend: [['req', 'requête']],
      learn: [['Le principe du rolling update', 2], ['Le rôle de maxSurge et maxUnavailable', 3], ['Pourquoi la readiness probe protège la mise à jour', 4], ['Ce qui arrive quand une version plante', 7], ['Revenir en arrière avec rollout undo', 8]],
      ents,
      steps: [
        { s: 'Le problème', tag: 'problem', title: 'Mettre à jour sans couper le site', show: [...base, ...A('a1', 'a2', 'a3', 'a4'), 'v1L'], hud: { v1: '4', v2: '0', avail: '4 / 4' },
          flows: traffic(['a1', 'a2', 'a3', 'a4']),
          body: ['Ton appli tourne en v1 sur 4 Pods derrière un **Service**. Tu dois passer en v2.', 'Tout arrêter puis tout relancer couperait le site pendant le redémarrage. Il faut remplacer les Pods un par un.'] },
        { s: 'Nouvelle image', tag: 'technique', title: 'Changer l’image du Deployment', show: [...base, ...A('a1', 'a2', 'a3', 'a4'), 'v1L', 'img'],
          flows: traffic(['a1', 'a2', 'a3', 'a4']),
          body: ['`kubectl set image deployment/web web=web:2.0` modifie le modèle de Pod. Kubernetes crée un **nouveau ReplicaSet** pour la v2, puis déplace les Pods de l’ancien vers le nouveau, petit à petit.'],
          code: 'strategy:\n  type: RollingUpdate\n  rollingUpdate:\n    maxSurge: 1\n    maxUnavailable: 0',
          changed: ['+ ReplicaSet v2 (0 Pod)'] },
        { s: 'Surge', tag: 'technique', title: 'Un Pod v2 en plus', show: [...base, ...A('a1', 'a2', 'a3', 'a4'), 'b1', 'v1L', 'v2L', 'probe'], hud: { v2: '1' },
          set: { b1: { ghost: true } },
          flows: traffic(['a1', 'a2', 'a3', 'a4']),
          body: ['`maxSurge: 1` autorise un Pod de plus que prévu. Un Pod v2 démarre à côté des 4 v1.', 'Tant que sa **readiness probe** n’est pas au vert, il ne reçoit aucun trafic.'],
          changed: ['+ 1 Pod v2 (pas prêt)'] },
        { s: 'Échange', tag: 'technique', title: 'Prêt ? On retire un v1', show: [...base, ...A('a2', 'a3', 'a4', 'b1'), 'v1L', 'v2L'], hud: { v1: '3', v2: '1' },
          set: { b1: { pulse: true } },
          flows: traffic(['a2', 'a3', 'a4', 'b1']),
          body: ['Le Pod v2 est prêt : il rejoint les endpoints du Service. Un Pod v1 peut alors s’arrêter : il reçoit SIGTERM et finit ses requêtes en cours.', '`maxUnavailable: 0` garantit qu’on ne descend jamais sous 4 Pods prêts.'],
          callout: { k: 'know', t: 'Pendant la transition, v1 et v2 servent en même temps. Ton appli doit le supporter : schéma de base compatible, API rétrocompatible.' },
          changed: ['- 1 Pod v1', '+ v2 reçoit du trafic'] },
        { s: 'Et ainsi de suite', tag: 'technique', title: 'Pod après Pod', show: [...base, ...A('a4', 'b1', 'b2', 'b3'), 'v1L', 'v2L'], hud: { v1: '1', v2: '3' },
          flows: traffic(['a4', 'b1', 'b2', 'b3']),
          body: ['Le cycle se répète : un v2 démarre, devient prêt, un v1 s’arrête. Le Service envoie le trafic aux deux versions pendant ce temps.'],
          changed: ['- 2 Pods v1', '+ 2 Pods v2'] },
        { s: '100 % v2', tag: 'concept', title: 'Tout est en v2', show: [...base, ...A('b1', 'b2', 'b3', 'b4'), 'v2L'], hud: { v1: '0', v2: '4' },
          flows: traffic(['b1', 'b2', 'b3', 'b4']),
          body: ['Le dernier Pod v1 s’arrête. L’ancien ReplicaSet n’est pas supprimé : il reste là, à 0 réplique.', 'C’est lui qui permettra de revenir en arrière en quelques secondes.'],
          changed: ['- ReplicaSet v1 : 0 Pod'] },
        { s: 'v3 cassée', tag: 'pitfall', title: 'Une v3 qui plante', show: [...base, ...A('b1', 'b2', 'b3', 'b4'), 'c1', 'v2L', 'crash'], hud: { avail: '4 / 4' },
          set: { c1: { pulse: 'bad' } },
          flows: traffic(['b1', 'b2', 'b3', 'b4']),
          body: ['Tu déploies une v3 boguée. Son Pod redémarre en boucle (`CrashLoopBackOff`) et ne devient jamais prêt.', 'Comme `maxUnavailable: 0`, aucun Pod v2 n’est retiré : le site continue de tourner en v2.'],
          callout: { k: 'warn', t: 'Le déploiement est bloqué, pas annulé. Après progressDeadlineSeconds (10 minutes par défaut), il est marqué en échec — à toi d’agir.' },
          changed: ['+ 1 Pod v3 en échec'] },
        { s: 'Rollback', tag: 'technique', title: 'Revenir en arrière', show: [...base, ...A('b1', 'b2', 'b3', 'b4'), 'v2L', 'undo'],
          flows: traffic(['b1', 'b2', 'b3', 'b4']),
          body: ['`kubectl rollout undo deployment/web` repasse au ReplicaSet précédent. Le Pod v3 disparaît, la v2 reste en place.', '`kubectl rollout history` liste les révisions disponibles.'],
          changed: ['- Pod v3'] },
        { s: 'Récap', tag: 'recap', title: 'Récap : le rolling update', show: [...base, ...A('b1', 'b2', 'b3', 'b4'), 'v2L'],
          flows: traffic(['b1', 'b2', 'b3', 'b4']),
          body: ['Nouveau ReplicaSet, un Pod de plus (`maxSurge`), jamais moins de Pods prêts (`maxUnavailable`), et la readiness probe comme garde-fou.', 'Si ça casse, l’ancienne version est toujours là : `rollout undo`.'] },
      ],
    };
  }

  // ───────────────────────── 7. Services & Ingress ─────────────────────────
  {
    const pod = (at, c, o = {}) => B(at, c, { w: 24, d: 24, icon: 'box', isz: 12, ...o });
    const ents = {
      w1: pod([110, -50], 'green'), w2: pod([170, -80], 'green'), w3: pod([230, -110], 'green'), w4: pod([230, -110], 'green'),
      ip1: P([140, -20], '10.1.0.12', { tone: 'soft', align: 'start' }), ip2: P([200, -50], '10.1.3.7', { tone: 'soft', align: 'start' }), ip3: P([260, -80], '10.1.2.9', { tone: 'soft', align: 'start' }),
      a1: pod([110, 80], 'yellow', { w: 22, d: 22 }), a2: pod([170, 110], 'yellow', { w: 22, d: 22 }),
      svcW: B([-40, -40], 'teal', { w: 34, d: 34, icon: 'network', isz: 16 }),
      svcWL: P([-40, -82], 'svc web · 10.96.0.20', { tone: 'info' }),
      svcA: B([-40, 110], 'teal', { w: 30, d: 30, icon: 'network', isz: 15 }),
      svcAL: P([-40, 172], 'svc api', { tone: 'info' }),
      sel: P([120, -160], 'selector: app=web', { icon: 'tag' }),
      lW1: K('svcW', 'w1', { style: 'dash', tb: 22 }), lW2: K('svcW', 'w2', { style: 'dash', tb: 22 }), lW3: K('svcW', 'w3', { style: 'dash', tb: 22 }), lW4: K('svcW', 'w4', { style: 'dash', tb: 22 }),
      lA1: K('svcA', 'a1', { style: 'dash', tb: 20 }), lA2: K('svcA', 'a2', { style: 'dash', tb: 20 }),
      dns: B([-180, -150], 'yellow', { w: 34, d: 32, icon: 'globe', isz: 17 }),
      dnsL: P([-180, -196], 'CoreDNS', { icon: 'globe' }),
      lDns: K('w1', 'dns', { arrow: 'both', ta: 22 }),
      lCall: K('w1', 'svcA', { ta: 22 }),
      callL: P([48, 40], 'http://api', { tone: 'soft' }),
      user: DEV([-390, 70], { w: 62 }),
      userL: P([-390, 140], 'internet', { icon: 'globe' }),
      ing: B([-230, 40], 'orange', { w: 44, d: 42, icon: 'split', label: ['Ingress'], fs: 11 }),
      ingL: P([-236, -14], 'shop.example', { icon: 'lock' }),
      lUser: K('user', 'ing'),
      lIngW: K('ing', 'svcW'), lIngA: K('ing', 'svcA'),
      rW: P([-128, -6], '/ → web', { tone: 'soft' }), rA: P([-126, 128], '/api → api', { tone: 'soft' }),
    };
    const pods = ['w1', 'w2', 'w3'];
    const svcW = ['svcW', 'svcWL', 'lW1', 'lW2', 'lW3'];
    const apiSide = ['a1', 'a2', 'svcA', 'svcAL', 'lA1', 'lA2'];
    const ingress = ['user', 'userL', 'ing', 'ingL', 'lUser', 'lIngW', 'lIngA', 'rW', 'rA'];
    LESSONS.services = {
      title: 'Services & Ingress', time: '10 min', level: 'Intermédiaire',
      subtitle: 'Donne une adresse stable à des Pods qui vont et viennent, puis ouvre-les au monde.',
      hud: [{ k: 'pods', label: 'pods web', icon: 'box' }, { k: 'ep', label: 'endpoints', icon: 'network' }, { k: 'dns', label: 'dns', icon: 'globe' }],
      legend: [['req', 'requête'], ['res', 'réponse']],
      learn: [['Pourquoi on ne parle pas aux Pods par leur IP', 1], ['Comment un Service trouve ses Pods', 3], ['Comment le trafic est réparti', 4], ['La découverte par DNS', 5], ['Le rôle d’un Ingress', 6]],
      ents,
      steps: [
        { s: 'IP changeantes', tag: 'problem', title: 'Les Pods changent d’IP', show: [...pods, 'ip1', 'ip2', 'ip3'], hud: { pods: '3', ep: '—', dns: '—' },
          body: ['Chaque Pod reçoit sa propre IP, mais elle change à chaque fois qu’il est recréé : mise à jour, crash, nœud perdu.', 'Le front ne peut pas tenir à jour une liste d’IP à la main, et il ne devrait même pas savoir combien de Pods existent.'] },
        { s: 'Service', tag: 'concept', title: 'Le Service, une adresse stable', show: [...pods, 'svcW', 'svcWL'],
          body: ['Un **Service** donne un point d’entrée fixe à un groupe de Pods : une IP virtuelle (la **ClusterIP**) et un nom DNS.', 'Cette adresse ne change pas tant que le Service existe, même si tous les Pods derrière sont remplacés.'],
          changed: ['+ Service web · 10.96.0.20'] },
        { s: 'Sélecteur', tag: 'concept', title: 'Le sélecteur de labels', show: [...pods, ...svcW, 'sel'], hud: { ep: '3' },
          body: ['Le Service ne connaît pas les Pods par leur nom. Il sélectionne tous ceux qui portent le label `app: web`.', 'La liste de leurs IP, les **endpoints**, est mise à jour automatiquement quand un Pod arrive ou part.'],
          code: 'kind: Service\nmetadata:\n  name: web\nspec:\n  selector:\n    app: web\n  ports:\n  - port: 80\n    targetPort: 8080',
          changed: ['+ 3 endpoints'] },
        { s: 'Répartition', tag: 'technique', title: 'Répartir les connexions', show: [...pods, ...svcW],
          flows: [['lW1', 'req', 0, 0.8], ['lW2', 'req', 0.5, 0.8], ['lW3', 'req', 1, 0.8], ['lW2', 'req', 1.5, 0.8]],
          body: ['Une connexion vers l’IP du Service est redirigée vers l’un des Pods prêts.', 'Ce n’est pas un proxy qui tourne quelque part : **kube-proxy** écrit des règles iptables ou IPVS sur chaque nœud, et c’est le noyau qui redirige les paquets.'],
          callout: { k: 'know', t: 'La répartition se fait par connexion, pas par requête. Une connexion gRPC ou HTTP/2 qui dure reste collée au même Pod.' } },
        { s: 'DNS', tag: 'technique', title: 'Trouver un Service par son nom', show: [...pods, ...svcW, ...apiSide, 'dns', 'dnsL', 'lDns', 'lCall', 'callL'], hud: { dns: 'api.default.svc' },
          flows: [['lDns', 'req', 0, 0.7], ['lDns', 'res', 0.85, 0.7, true], ['lCall', 'req', 1.7, 0.9], ['lA1', 'req', 2.65, 0.6]],
          body: ['**CoreDNS** donne un nom à chaque Service : `api.default.svc.cluster.local`, ou simplement `api` depuis le même namespace.', 'Le code du front appelle `http://api`. Il ne voit jamais une IP de Pod.'],
          changed: ['+ CoreDNS', '+ Service api'] },
        { s: 'Ingress', tag: 'technique', title: 'Une seule entrée : l’Ingress', show: [...pods, ...svcW, ...apiSide, ...ingress], hud: { dns: 'shop.example' },
          flows: [['lUser', 'req', 0, 0.8], ['lIngW', 'req', 0.85, 0.8], ['lW2', 'req', 1.7, 0.6], ['lUser', 'req', 2, 0.8], ['lIngA', 'req', 2.85, 0.9], ['lA2', 'req', 3.8, 0.6]],
          body: ['Un **Ingress** décrit des règles HTTP : tel hôte et tel chemin vers tel Service. Un **Ingress controller** (NGINX, Traefik…) les applique.', 'Une seule IP publique pour toutes tes applis, et le certificat TLS géré au même endroit.'],
          callout: { k: 'know', t: 'La Gateway API est le successeur d’Ingress : plus expressive, avec des rôles séparés pour l’équipe infra et les équipes applicatives.' },
          changed: ['+ Ingress : / → web, /api → api'] },
        { s: 'Pod remplacé', tag: 'concept', title: 'Un Pod meurt, personne ne le voit', show: [...pods.filter((x) => x !== 'w3'), 'w4', ...svcW.filter((x) => x !== 'lW3'), 'lW4', ...apiSide, ...ingress],
          set: { w4: { pulse: true } },
          flows: [['lUser', 'req', 0, 0.8], ['lIngW', 'req', 0.85, 0.8], ['lW1', 'req', 1.7, 0.6], ['lUser', 'req', 2, 0.8], ['lIngW', 'req', 2.85, 0.8], ['lW4', 'req', 3.7, 0.6]],
          body: ['Un Pod web est remplacé. Il est retiré des endpoints dès qu’il s’arrête ; le nouveau y entre dès que sa readiness probe passe.', 'Le nom, l’IP du Service et les règles d’Ingress n’ont pas bougé.'],
          changed: ['- 1 endpoint', '+ 1 endpoint'] },
        { s: 'Récap', tag: 'recap', title: 'Récap : du nom au Pod', show: [...pods, ...svcW, ...apiSide, ...ingress],
          flows: [['lUser', 'req', 0, 0.8], ['lIngW', 'req', 0.85, 0.8], ['lW3', 'req', 1.7, 0.6], ['lUser', 'req', 2, 0.8], ['lIngA', 'req', 2.85, 0.9], ['lA1', 'req', 3.8, 0.6]],
          body: ['Ingress (HTTP, de l’extérieur) → Service (IP et nom stables) → endpoints (les Pods prêts, choisis par label).', 'Les Pods peuvent aller et venir : tout ce qui est au-dessus reste immobile.'] },
      ],
    };
  }

  // ───────────────────────── 8. Autoscaling ─────────────────────────
  {
    const n1 = [60, -70], n2 = [170, 40], n3 = [280, 150];
    const pod = (p, o = {}) => B(on(p, 24), 'green', { w: 24, d: 24, icon: 'box', isz: 12, ...o });
    const ents = {
      users: DEV([-360, 70], { w: 62 }),
      usersL: P([-360, 140], 'trafic × 3', { icon: 'user', tone: 'warn' }),
      svc: B([-200, 50], 'teal', { w: 40, d: 38, icon: 'network', label: ['svc'], fs: 11 }),
      lU: K('users', 'svc'),
      n1F: F(n1, 110), n1L: P([-30, -4], 'node-1', { icon: 'server' }),
      n2F: F(n2, 110), n2L: P([80, 106], 'node-2', { icon: 'server' }),
      n3F: F(n3, 110), n3L: P([196, 222], 'node-3 (nouveau)', { icon: 'server', tone: 'ok' }),
      p1: pod(io(...n1, -1.2, 0)), p2: pod(io(...n1, 0, -1.2)), p3: pod(io(...n2, -1.2, 0)),
      p4: pod(io(...n2, 0, -1.2)), p5: pod(io(...n3, 0, 0)),
      p5w: pod(io(...n2, 1.2, 0)),
      m1: P([60, -148], '', { meter: 92 }), m2: P([170, -36], '', { meter: 92 }),
      lP1: K('svc', 'p1', { style: 'dash', tb: 22 }), lP2: K('svc', 'p2', { style: 'dash', tb: 22 }), lP3: K('svc', 'p3', { style: 'dash', tb: 22 }),
      lP4: K('svc', 'p4', { style: 'dash', tb: 22 }), lP5: K('svc', 'p5', { style: 'dash', tb: 22 }),
      ms: B([-230, -110], 'green', { w: 30, d: 28, icon: 'gauge', isz: 15 }),
      msL: P([-230, -156], 'metrics-server', { icon: 'gauge' }),
      lMs1: K('ms', 'n1F', { style: 'muted', arrow: 'start', tb: 60 }), lMs2: K('ms', 'n2F', { style: 'muted', arrow: 'start', tb: 70 }),
      hpa: B([-60, -190], 'yellow', { w: 36, d: 34, icon: 'target', label: ['HPA'], fs: 11 }),
      hpaL: P([60, -220], 'cible : 60 % CPU', { icon: 'target' }),
      lHpa: K('hpa', 'ms', { style: 'dash' }),
      pend: P([334, -2], 'Pending : plus de place', { tone: 'bad', icon: 'warn' }),
      ca: P([414, 92], 'cluster autoscaler', { icon: 'cloud', tone: 'info' }),
      bye: P([390, 196], 'retiré dans ~10 min', { tone: 'soft' }),
    };
    const base = ['users', 'usersL', 'svc', 'lU', 'n1F', 'n1L', 'n2F', 'n2L', 'p1', 'p2', 'p3', 'lP1', 'lP2', 'lP3', 'm1', 'm2'];
    const metrics = ['ms', 'msL', 'lMs1', 'lMs2'];
    const hpa = ['hpa', 'hpaL', 'lHpa'];
    const t3 = [['lU', 'req', 0, 0.7], ['lU', 'req', 0.25, 0.7], ['lU', 'req', 0.5, 0.7], ['lP1', 'req', 0.8, 0.6], ['lP2', 'req', 1.05, 0.6], ['lP3', 'req', 1.3, 0.6]];
    const t5 = [...t3, ['lP4', 'req', 1.55, 0.6], ['lP5', 'req', 1.8, 0.7]];
    LESSONS.autoscaling = {
      title: 'Autoscaling', time: '10 min', level: 'Avancé',
      subtitle: 'Un pic de trafic, des Pods qui se multiplient, un nœud qui apparaît — puis tout redescend.',
      hud: [{ k: 'cpu', label: 'cpu moyen', icon: 'cpu' }, { k: 'rep', label: 'répliques', icon: 'box' }, { k: 'nodes', label: 'nœuds', icon: 'server' }],
      legend: [['req', 'requête'], ['evt', 'métriques']],
      learn: [['D’où viennent les métriques CPU', 2], ['La formule du HorizontalPodAutoscaler', 3], ['Pourquoi des Pods restent Pending', 4], ['Le rôle du Cluster Autoscaler', 5], ['Pourquoi la descente est lente', 7]],
      ents,
      steps: [
        { s: 'Le pic', tag: 'problem', title: 'Un pic de trafic', show: base, hud: { cpu: '92 %', rep: '3', nodes: '2' },
          flows: t3,
          body: ['Une campagne marketing démarre : le trafic triple. Les 3 Pods saturent, le CPU monte à 92 % et les temps de réponse explosent.', 'Ajouter des Pods à la main, à 3 h du matin, ce n’est pas tenable.'] },
        { s: 'Mesurer', tag: 'concept', title: 'Mesurer la charge', show: [...base, ...metrics],
          flows: [...t3, ['lMs1', 'evt', 0.4, 0.9, true], ['lMs2', 'evt', 0.6, 1, true]],
          body: ['**metrics-server** collecte régulièrement l’usage CPU et mémoire de chaque Pod, via les kubelets.', 'Le pourcentage est calculé par rapport aux **requests** déclarées : 92 % veut dire 230m utilisés sur 250m demandés.'],
          code: 'resources:\n  requests:\n    cpu: 250m\n    memory: 256Mi',
          changed: ['+ metrics-server'] },
        { s: 'HPA', tag: 'technique', title: 'Le HPA fait le calcul', show: [...base, ...metrics, ...hpa],
          flows: [...t3, ['lMs1', 'evt', 0.4, 0.9, true], ['lHpa', 'evt', 1.5, 0.7, true]],
          body: ['Le **HorizontalPodAutoscaler** lit ces métriques et applique une règle simple : répliques voulues = répliques × CPU actuel ÷ CPU cible.', 'Ici : 3 × 92 ÷ 60 ≈ 4,6. On arrondit au-dessus : 5 Pods.'],
          code: 'kind: HorizontalPodAutoscaler\nspec:\n  minReplicas: 3\n  maxReplicas: 10\n  metrics:\n  - type: Resource\n    resource:\n      name: cpu\n      target:\n        type: Utilization\n        averageUtilization: 60',
          changed: ['+ HPA · cible 60 %'] },
        { s: 'Pas de place', tag: 'problem', title: 'Plus de Pods… mais pas de place', show: [...base, ...metrics, ...hpa, 'p4', 'lP4', 'p5w', 'pend'], hud: { rep: '5', cpu: '78 %' },
          set: { p5w: { ghost: true, c: 'grey' }, m1: { meter: 78 }, m2: { meter: 78 } },
          flows: [...t3, ['lP4', 'req', 1.55, 0.6]],
          body: ['Le HPA passe le Deployment à 5 répliques. Le 4ᵉ Pod trouve de la place sur node-2.', 'Le 5ᵉ reste `Pending` : aucun nœud n’a assez de CPU libre pour sa request.'],
          changed: ['+ 2 répliques', '- 1 Pod en attente'] },
        { s: 'Nouveau nœud', tag: 'technique', title: 'Le Cluster Autoscaler ajoute un nœud', show: [...base, ...metrics, ...hpa, 'p4', 'lP4', 'p5w', 'pend', 'n3F', 'n3L', 'ca'], hud: { nodes: '3' },
          set: { p5w: { ghost: true, c: 'grey' }, m1: { meter: 78 }, m2: { meter: 78 }, n3F: { pulse: true } },
          flows: [...t3, ['lP4', 'req', 1.55, 0.6]],
          body: ['Le **Cluster Autoscaler** remarque un Pod `Pending` faute de ressources. Il demande une machine de plus au fournisseur cloud.', 'Une à deux minutes plus tard, node-3 rejoint le cluster.'],
          changed: ['+ node-3'] },
        { s: 'Ça respire', tag: 'concept', title: 'La charge se répartit', show: [...base, ...metrics, ...hpa, 'p4', 'lP4', 'n3F', 'n3L', 'p5', 'lP5'], hud: { cpu: '55 %' },
          set: { m1: { meter: 55 }, m2: { meter: 55 }, p5: { pulse: true } },
          flows: t5,
          body: ['Le scheduler place le Pod en attente sur node-3. La charge se répartit sur 5 Pods : le CPU moyen redescend à 55 %, juste sous la cible.', 'Les temps de réponse reviennent à la normale.'],
          changed: ['+ Pod sur node-3'] },
        { s: 'Redescendre', tag: 'technique', title: 'Quand le trafic retombe', show: [...base, ...metrics, ...hpa, 'n3F', 'n3L', 'bye'], hud: { cpu: '24 %', rep: '3' },
          set: { m1: { meter: 24 }, m2: { meter: 24 }, usersL: { text: 'trafic normal', tone: null }, n3F: { dim: true }, n3L: { text: 'node-3 (vide)', tone: null } },
          flows: [['lU', 'req', 0, 0.8], ['lP1', 'req', 0.85, 0.6], ['lP3', 'req', 1.2, 0.6]],
          body: ['Le soir, le CPU tombe à 24 %. Le HPA attend 5 minutes de calme (la **fenêtre de stabilisation**) avant de réduire, pour ne pas faire le yoyo à chaque creux.', 'Il revient à 3 répliques. node-3, devenu vide, est rendu au cloud après une dizaine de minutes.'],
          callout: { k: 'warn', t: 'Le HPA ne descend jamais sous minReplicas. Garde un minimum qui tient la charge normale, même si une zone tombe.' },
          changed: ['- 2 répliques', '- node-3 bientôt'] },
        { s: 'Récap', tag: 'recap', title: 'Récap : deux autoscalers', show: [...base, ...metrics, ...hpa, 'p4', 'lP4', 'n3F', 'n3L', 'p5', 'lP5'],
          set: { m1: { meter: 55 }, m2: { meter: 55 } },
          flows: [...t5, ['lMs1', 'evt', 0.4, 0.9, true], ['lHpa', 'evt', 1.5, 0.7, true]],
          body: ['Le **HPA** ajuste le nombre de Pods selon les métriques. Le **Cluster Autoscaler** ajuste le nombre de nœuds quand les Pods ne tiennent plus.', 'Sans requests CPU bien réglées, aucun des deux ne peut décider correctement.'] },
      ],
    };
  }

  window.COURSE = { MODULES, LESSONS };
})();
