# Portfolio dynamique — budget 0 €
 
Portfolio personnel dynamique permettant de présenter un profil professionnel, des compétences, des expériences, des formations et des projets. Les contenus sont administrés depuis une interface protégée et alimentent le site public, le CV et, dans une phase ultérieure, un assistant RAG.
 
> **État :** conception validée, scaffold à créer. Le développement sera réalisé en ligne de commande depuis Visual Studio Code.
 
## Contrainte non négociable : 0 €
 
Le projet ne doit générer **aucune dépense obligatoire**, pendant le développement comme en production.
 
Cela signifie :
 
- aucun abonnement payant ;
- aucune API facturée à l’usage ;
- aucune carte bancaire requise pour faire fonctionner le projet ;
- aucune mise à niveau automatique vers une offre payante ;
- aucun nom de domaine acheté : utilisation d’un sous-domaine gratuit ;
- arrêt, limitation ou dégradation contrôlée d’une fonctionnalité lorsqu’un quota gratuit est atteint ;
- possibilité de remplacer un fournisseur qui supprime son offre gratuite.
 
Le budget de 0 € concerne les frais directement facturés par le projet. L’ordinateur, la connexion Internet et l’électricité déjà disponibles pour le développement ne sont pas comptabilisés comme des services du projet.
 
Les offres gratuites et leurs conditions peuvent évoluer. Elles seront vérifiées avant chaque déploiement. Le projet ne doit jamais dépendre d’un quota gratuit sans disposer d’un mode dégradé.
 
## Objectifs
 
- proposer un portfolio clair, moderne, professionnel, accessible et responsive ;
- administrer le profil, les compétences, les expériences et les projets sans modifier le code ;
- synchroniser les projets sélectionnés depuis GitHub ;
- produire un CV PDF depuis la même source de données que le portfolio ;
- recevoir des messages depuis un formulaire de contact sécurisé ;
- préparer une internationalisation français/anglais ;
- intégrer ultérieurement un assistant RAG sans API IA payante ;
- rester maintenable et scalable sans infrastructure prématurée.
 
## Priorités
 
Le projet sera livré par incréments afin d’éviter que l’administration avancée ou l’IA ne bloque la mise en ligne.
 
### MVP obligatoire
 
1. portfolio public en français ;
2. authentification d’un administrateur ;
3. gestion du profil, des compétences et des expériences ;
4. gestion et sélection des projets GitHub ;
5. CV téléchargeable et cohérent avec les données publiées ;
6. formulaire de contact stockant les messages dans l’administration ;
7. déploiement sur des offres gratuites.
 
### Évolutions après le MVP
 
- contenu anglais ;
- brouillons et prévisualisation avancée ;
- historique détaillé et journal d’audit ;
- automatisations supplémentaires ;
- assistant RAG local dans le navigateur ;
- extraction éventuelle de traitements asynchrones si un besoin réel apparaît.
 
## Décisions techniques
 
| Sujet | Décision | Justification |
|---|---|---|
| Architecture | Monolithe modulaire Next.js | Un seul déploiement et moins de complexité |
| Langage | TypeScript strict | Types partagés entre interface, serveur et domaine |
| Interface | React et Tailwind CSS | Écosystème libre et composants réutilisables |
| Validation | Zod | Validation commune au client et au serveur |
| ORM | Drizzle ORM | Léger, typé et proche de SQL |
| Base | PostgreSQL sur une offre gratuite compatible | Portable et compatible avec `pgvector` ultérieurement |
| Authentification | Offre gratuite du backend retenu ou Auth.js | Aucun service payant obligatoire |
| Fichiers | Stockage objet inclus dans une offre gratuite | Photos et CV dans les quotas gratuits |
| E-mail | Aucun fournisseur obligatoire | Les messages restent consultables dans l’administration |
| Déploiement | Offre gratuite adaptée à Next.js | Sous-domaine gratuit et aucun paiement automatique |
| Synchronisation | Action manuelle, webhook ou GitHub Actions | Aucun worker permanent |
| CV | Génération locale ou dans une fonction gratuite | Aucun service PDF externe |
| IA | Modèle ouvert exécuté côté navigateur | Aucun appel à une API IA payante |
| Langue initiale | Français | L’anglais ne bloque pas le MVP |
| Thème | Clair en priorité | Design professionnel demandé ; sombre reporté |
 
Les fournisseurs seront isolés derrière des adaptateurs. Leur choix final sera validé au moment du déploiement après vérification de leurs conditions gratuites.
 
## Ce qui est volontairement absent du MVP
 
- Redis ;
- BullMQ ;
- worker actif en permanence ;
- microservices ;
- Kubernetes ;
- moteur de recherche externe ;
- API de génération IA payante ;
- service PDF payant ;
- notification e-mail indispensable ;
- domaine personnalisé payant.
 
Ces composants ne pourront être ajoutés que s’ils restent gratuits et répondent à un besoin mesuré.
 
## Architecture MVP
 
```mermaid
flowchart LR
    Visitor[Visiteur] --> Web[Application Next.js]
    Admin[Administrateur] --> Web
    Web --> DB[(PostgreSQL gratuit)]
    Web --> Storage[(Stockage gratuit)]
    GitHub[API GitHub] --> Web
    Actions[GitHub Actions / webhook] --> Web
    Web --> BrowserAI[IA locale dans le navigateur]
```
 
### Responsabilités
 
| Composant | Responsabilité | Mode dégradé sans quota |
|---|---|---|
| Next.js | Site public, administration, API et génération du CV | Pages publiques statiques ou mises en cache |
| PostgreSQL | Contenus, messages, états de synchronisation et audit minimal | Lecture du dernier contenu publié |
| Stockage objet | Images et versions du CV | Images optimisées et nombre de versions limité |
| GitHub API | Métadonnées des projets | Dernière synchronisation conservée en base |
| GitHub Actions/webhook | Synchronisation planifiée ou événementielle | Synchronisation manuelle depuis l’administration |
| IA navigateur | Réponse générative locale | Recherche classique avec extraits et sources |
 
## Source unique de vérité
 
PostgreSQL contient les données professionnelles publiées. Le site, le CV et l’index RAG utilisent cette même source afin d’éviter les divergences.
 
### LinkedIn
 
Le projet ne réalisera pas de scraping LinkedIn. Les compétences, expériences, formations et certifications seront gérées dans l’administration.
 
Un import manuel d’un export LinkedIn pourra être ajouté plus tard, avec validation avant publication. LinkedIn n’est jamais considéré comme une dépendance nécessaire au fonctionnement du portfolio.
 
### GitHub
 
Tous les dépôts ne seront pas automatiquement publiés. Un dépôt pourra être sélectionné par :
 
- le topic GitHub `portfolio` ;
- une liste autorisée ;
- une sélection dans l’administration.
 
Les champs GitHub et les champs éditoriaux seront séparés. Une synchronisation ne devra jamais écraser une description, une capture ou un ordre saisi manuellement.
 
La synchronisation sera idempotente et pourra être lancée :
 
1. manuellement depuis l’administration ;
2. par webhook lorsque cela est possible ;
3. périodiquement avec GitHub Actions dans les quotas gratuits.
 
Si l’automatisation n’est plus disponible gratuitement, le déclenchement manuel reste fonctionnel.
 
## Périmètre fonctionnel
 
### Site public
 
- accueil et présentation ;
- résumé professionnel ;
- expériences sous forme de parcours ;
- compétences regroupées par catégorie ;
- projets filtrables avec technologies et liens ;
- formations et certifications ;
- téléchargement du CV ;
- formulaire de contact ;
- métadonnées SEO et sociales ;
- interface accessible au clavier et responsive.
 
### Administration
 
- connexion d’un administrateur ;
- modification du nom, du titre, de la biographie, de la photo et des liens ;
- ajout, modification, ordre, visibilité et suppression des compétences ;
- gestion des catégories de compétences ;
- ajout et modification des expériences ;
- gestion des formations et certifications ;
- sélection et enrichissement des projets GitHub ;
- ajout d’un projet indépendant de GitHub ;
- publication ou masquage d’un contenu ;
- synchronisation GitHub manuelle ;
- génération du CV ;
- consultation et traitement des messages de contact ;
- affichage des erreurs de synchronisation et des quotas connus.
 
Les rôles multiples, workflows de validation complexes et journaux d’audit détaillés sont reportés, car le portfolio ne possède initialement qu’un administrateur.
 
## CV automatique sans service payant
 
Le CV est rendu depuis les données publiées. Deux implémentations gratuites seront évaluées pendant le scaffold :
 
1. génération PDF avec une bibliothèque libre dans l’application ;
2. génération dans le navigateur de l’administrateur au moment de la publication.
 
Flux cible :
 
```text
Publication d’un contenu
→ calcul de l’empreinte des données du CV
→ génération si le contenu a changé
→ stockage de la nouvelle version
→ téléchargement public de la dernière version valide
```
 
Si la génération automatique échoue ou rencontre un quota, la dernière version valide reste téléchargeable et l’administrateur peut relancer la génération manuellement.
 
## Contact sans coût d’e-mail
 
Le formulaire ne dépend pas d’un fournisseur d’e-mail :
 
1. validation côté client et serveur ;
2. champ anti-bot invisible ;
3. limitation de débit dans les possibilités de l’hébergement gratuit ;
4. enregistrement du message dans PostgreSQL ;
5. consultation depuis l’administration ;
6. suppression selon une durée de conservation définie.
 
Une notification e-mail gratuite pourra être ajoutée comme confort, mais son indisponibilité ne doit jamais empêcher la réception des messages. Un lien `mailto:` restera disponible comme solution de secours.
 
## Assistant RAG à 0 €
 
Aucune clé OpenAI, Mistral, Anthropic ou autre API facturée ne sera nécessaire.
 
### Approche proposée
 
- index construit à partir des contenus publics uniquement ;
- recherche textuelle PostgreSQL en solution de base ;
- embeddings calculés avec un modèle ouvert lorsque cela est possible gratuitement ;
- petit modèle génératif exécuté dans le navigateur avec WebGPU ou WebAssembly ;
- réponses accompagnées de liens vers les expériences et projets utilisés ;
- téléchargement du modèle uniquement après consentement du visiteur ;
- cache navigateur pour éviter les téléchargements répétés.
 
### Mode dégradé obligatoire
 
Tous les appareils ne peuvent pas exécuter efficacement un modèle local. En l’absence de WebGPU, de mémoire suffisante ou si le modèle ne se charge pas, l’interface devient une recherche conversationnelle non générative : elle affiche les passages pertinents et leurs sources.
 
Cette contrainte garantit un coût serveur nul, au prix d’un téléchargement initial plus lourd et de performances variables selon l’appareil du visiteur.
 
## UI/UX
 
### Direction visuelle
 
- thème clair et lumineux ;
- fond blanc cassé ou gris très clair ;
- texte anthracite ;
- couleur d’accent bleue ou indigo ;
- typographie sans-serif moderne et libre ;
- bordures fines et ombres discrètes ;
- animations courtes respectant `prefers-reduced-motion` ;
- contrastes WCAG 2.2 AA ;
- aucun score artificiel de compétence en pourcentage.
 
### Wireframe public
 
```text
Navigation
├── Accueil
├── Parcours
├── Compétences
├── Projets
├── Formation
└── Contact
 
Accueil
├── Hero : identité, poste et disponibilité
├── Résumé professionnel
├── Compétences principales
├── Expériences récentes
├── Projets sélectionnés
├── Téléchargement du CV
└── Contact
```
 
### Wireframe administration
 
```text
Administration
├── Tableau de bord
├── Profil
├── Compétences
├── Expériences
├── Formations et certifications
├── Projets
├── CV
├── Messages
└── Paramètres
```
 
### Responsive
 
- mobile-first ;
- une colonne sur mobile ;
- grilles de deux colonnes sur tablette ;
- deux ou trois colonnes sur desktop ;
- largeur maximale contrôlée pour la lisibilité ;
- navigation et formulaires entièrement utilisables au clavier.
 
Le mode sombre est reporté après stabilisation du thème clair.
 
## Internationalisation
 
Le portfolio est publié en français dans le MVP, mais la structure permet d’ajouter l’anglais sans refonte.
 
### Routage cible
 
```text
/fr
/fr/projets
/fr/contact
/en
/en/projects
/en/contact
```
 
### Traductions
 
- textes de l’interface dans des fichiers de messages par langue ;
- contenus professionnels dans des tables de traduction ;
- français obligatoire et anglais facultatif ;
- aucune traduction générée automatiquement par une API payante.
 
Exemples d’entités :
 
```text
Profile → ProfileTranslation
Experience → ExperienceTranslation
Project → ProjectTranslation
```
 
## Modèle de données initial
 
- `AdminUser` : administrateur autorisé ;
- `Portfolio` : configuration et langue par défaut ;
- `Profile` et `ProfileTranslation` : identité et présentation ;
- `SkillCategory` et `Skill` : compétences et ordre ;
- `Experience` et `ExperienceTranslation` : parcours professionnel ;
- `Education` et `Certification` : formation ;
- `Project` et `ProjectTranslation` : contenu éditorial ;
- `GitHubRepository` : données synchronisées ;
- `SocialLink` : liens externes ;
- `CvVersion` : empreinte, emplacement et date ;
- `ContactMessage` : message, statut et dates de conservation ;
- `SyncRun` : état des synchronisations ;
- `ContentChunk` : futur fragment RAG ;
- `AuditLog` : trace minimale des actions sensibles.
 
## Structure prévue
 
```text
.
├── src/
│   ├── app/
│   │   ├── [locale]/         # Portfolio public
│   │   ├── admin/            # Interface protégée
│   │   └── api/              # Webhooks et routes serveur
│   ├── components/           # Composants d’interface
│   ├── modules/
│   │   ├── profile/
│   │   ├── skills/
│   │   ├── experiences/
│   │   ├── projects/
│   │   ├── cv/
│   │   ├── contact/
│   │   └── rag/
│   ├── database/             # Schéma Drizzle et requêtes
│   ├── integrations/         # GitHub, stockage et adaptateurs
│   ├── i18n/                 # Routage et messages
│   └── styles/
├── public/
├── tests/
│   ├── integration/
│   └── e2e/
├── .env.example
├── drizzle.config.ts
├── package.json
└── README.md
```
 
Un monorepo et une application worker ne seront introduits que si le projet grandit réellement.
 
## Scalabilité compatible avec 0 €
 
Dans ce projet, être scalable signifie pouvoir évoluer sans réécriture majeure, pas payer une infrastructure inutilisée.
 
- pages publiques statiques ou mises en cache ;
- invalidation ciblée après publication ;
- images compressées et chargées à la demande ;
- pagination des projets et messages ;
- requêtes indexées ;
- synchronisations idempotentes ;
- adaptateurs pour remplacer les fournisseurs ;
- tâches coûteuses déclenchées seulement à la demande ;
- quotas visibles dans l’administration lorsque l’information est disponible ;
- fonctionnalités non essentielles désactivables ;
- export des données pour éviter l’enfermement fournisseur.
 
Lorsque la limite d’une offre gratuite est atteinte, le projet préfère suspendre une automatisation plutôt que générer un coût.
 
## Sécurité
 
- authentification obligatoire pour `/admin` ;
- autorisations vérifiées côté serveur ;
- validation de toutes les entrées ;
- protection CSRF pour les opérations sensibles ;
- cookies sécurisés et `HttpOnly` lorsque applicables ;
- limitation de débit du contact, de la connexion et du futur chat ;
- secrets uniquement dans l’environnement ;
- aucune donnée privée dans le CV ou l’index RAG ;
- règles d’accès PostgreSQL restrictives ;
- sauvegarde/export manuel régulier compatible avec le budget nul ;
- aucune carte bancaire enregistrée auprès d’un fournisseur pour ce projet.
 
## Stratégie de tests
 
### Tests unitaires — Vitest
 
- règles de publication ;
- validation des expériences ;
- fusion GitHub et enrichissements manuels ;
- sélection des données du CV ;
- limites et modes dégradés.
 
### Tests d’intégration
 
- opérations PostgreSQL ;
- authentification et autorisations ;
- CRUD de l’administration ;
- synchronisation GitHub idempotente ;
- formulaire de contact ;
- génération du CV.
 
### Tests end-to-end — Playwright
 
1. connexion à l’administration ;
2. ajout et publication d’une compétence ;
3. affichage de la modification sur le site ;
4. synchronisation d’un projet ;
5. téléchargement du CV ;
6. envoi et consultation d’un message.
 
Pipeline cible :
 
```text
format → lint → typecheck → tests unitaires → build
```
 
Les tests sont exécutés localement et, dans la limite des quotas gratuits, avec GitHub Actions.
 
## Lancer le projet en local

Prérequis : Node.js, [pnpm](https://pnpm.io) et Docker (pour PostgreSQL).

### Premier lancement

```bash
pnpm install
cp .env.example .env      # puis renseigner DATABASE_URL, AUTH_SECRET, etc.
pnpm db:start              # démarre PostgreSQL via docker-compose
pnpm db:migrate            # applique le schéma Drizzle
pnpm dev
```

Le site est ensuite disponible sur **http://localhost:3000**.

> ⚠️ `docker-compose.yml` expose PostgreSQL sur le port hôte **5433** (`"5433:5432"`). `DATABASE_URL` doit donc pointer vers `localhost:5433`, et non `5432` comme indiqué par erreur dans `.env.example`.

### Lancements suivants

La base de données tourne dans un conteneur Docker persistant (volume `pgdata`) : si elle est déjà démarrée, il suffit de relancer le serveur de dev.

```bash
pnpm db:start   # si le conteneur n'est pas déjà actif
pnpm dev
```

Arrêt : `Ctrl+C` pour le serveur, `pnpm db:stop` pour arrêter la base (facultatif).

### Commandes disponibles

```bash
pnpm dev          # serveur de développement (Next.js + Turbopack)
pnpm build        # build de production
pnpm start        # lance le build de production
pnpm lint         # ESLint (avec correction automatique)
pnpm typecheck    # vérification TypeScript
pnpm test         # tests unitaires (Vitest)
pnpm test:e2e     # tests end-to-end (Playwright)
pnpm db:generate  # génère une migration Drizzle à partir du schéma
pnpm db:migrate   # applique les migrations
pnpm db:push      # pousse le schéma directement (sans migration)
pnpm db:studio    # interface Drizzle Studio
pnpm db:start     # démarre PostgreSQL (docker compose up -d postgres)
pnpm db:stop      # arrête les conteneurs (docker compose down)
pnpm db:seed      # peuple la base avec des données de départ
```

 
## Variables d’environnement prévues
 
```dotenv
DATABASE_URL=
AUTH_SECRET=
APP_URL=http://localhost:3000
 
GITHUB_TOKEN=
GITHUB_WEBHOOK_SECRET=
 
STORAGE_URL=
STORAGE_BUCKET=
STORAGE_PUBLIC_KEY=
STORAGE_SERVICE_KEY=
```
 
Aucune clé d’API IA payante ou clé d’e-mail n’est obligatoire. Aucun secret réel ne doit être commité.
 
## Feuille de route
 
### Phase 0 — Fondation
 
- [x] Définir la vision
- [x] Fixer le budget maximal à 0 €
- [x] Réduire l’architecture au nécessaire
- [x] Documenter UI, i18n, coûts et tests
- [ ] Initialiser Next.js et TypeScript
- [ ] Ajouter Drizzle et PostgreSQL local
- [ ] Créer le schéma initial
 
### Phase 1 — Portfolio et administration
 
- [ ] Construire le design system clair
- [ ] Créer les pages publiques françaises
- [ ] Ajouter l’authentification administrateur
- [ ] Gérer profil, compétences et expériences
- [ ] Ajouter publication et masquage
 
### Phase 2 — Projets, CV et contact
 
- [ ] Intégrer GitHub
- [ ] Ajouter la synchronisation manuelle et automatique gratuite
- [ ] Générer le CV sans service externe payant
- [ ] Ajouter le téléchargement du CV
- [ ] Enregistrer et administrer les messages de contact
 
### Phase 3 — Mise en production gratuite
 
- [ ] Vérifier les conditions des offres gratuites retenues
- [ ] Déployer avec un sous-domaine gratuit
- [ ] Configurer les plafonds et modes dégradés
- [ ] Auditer sécurité, accessibilité et performance
- [ ] Documenter export, sauvegarde et restauration
 
### Phase 4 — Évolutions
 
- [ ] Ajouter le contenu anglais
- [ ] Ajouter les brouillons avancés si nécessaires
- [ ] Construire la recherche RAG
- [ ] Intégrer un modèle local côté navigateur
- [ ] Tester le fallback non génératif
 
## Risques et limites du budget nul
 
- pause ou suppression possible d’une base gratuite inactive ;
- quotas de stockage, bande passante et exécution limités ;
- absence de garantie de disponibilité contractuelle ;
- synchronisations planifiées moins fréquentes ;
- notifications e-mail non garanties ;
- sous-domaine imposé par l’hébergeur ;
- performances de l’IA dépendantes de l’appareil du visiteur ;
- nécessité de migrer si un fournisseur modifie son offre gratuite.
 
Ces limites sont acceptées. Elles doivent être visibles, testées et compensées par des sauvegardes, des déclenchements manuels et des adaptateurs remplaçables.
 
## Critères d’acceptation du budget
 
Avant chaque mise en production :
 
- [ ] aucun moyen de paiement n’est requis ;
- [ ] aucun abonnement payant n’est actif ;
- [ ] aucune API facturée n’est appelée ;
- [ ] les quotas gratuits sont documentés ;
- [ ] aucune mise à niveau automatique n’est possible ;
- [ ] un mode dégradé existe pour chaque service externe ;
- [ ] les données peuvent être exportées ;
- [ ] le coût mensuel direct attendu est exactement de **0 €**.
 
## Hors périmètre
 
- scraping LinkedIn ;
- domaine personnalisé payant ;
- infrastructure avec serveur actif payant ;
- microservices prématurés ;
- API IA payante ;
- service de génération PDF payant ;
- transformation immédiate en SaaS multi-client.
 
## Licence
 
La licence sera choisie avant la publication du dépôt. En attendant, aucun droit de réutilisation externe n’est accordé implicitement.
 