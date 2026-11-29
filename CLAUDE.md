@AGENTS.md

# GW2RP Nexus

Hub de jeu de rôle Guild Wars 2, en français. Next.js 16 (App Router) + Tailwind
v4 + shadcn/ui + MongoDB (Mongoose) + Better Auth. Déployé sur Vercel, base sur
Atlas, domaine `www.gw2rp.eu`.

## Ce qui ne se discute pas

- **Les jetons font foi.** Aucune couleur, taille de texte ou espacement ne
  s'écrit en dur : tout passe par `src/app/tokens.css`, exposé à Tailwind dans
  `globals.css`. `tokens.css` est une sortie du design system — on ne l'édite
  pas à la main.
- **Le trait plutôt que l'ombre.** Angles vifs partout (`--radius: 0`), aucune
  ombre portée, aucun dégradé décoratif. Seuls les portraits, pins et pastilles
  numérotées sont ronds.
- **Une action principale par écran.** Un seul bouton `crimson` par page.
- **Les capitales s'écrivent dans le contenu**, jamais avec `text-transform` :
  le lecteur d'écran doit lire ce qui est écrit. L'idiome du dépôt est
  `toLocaleUpperCase("fr-FR")` sur le texte rendu. Plus une seule classe
  `uppercase` ne subsiste, et rien ne doit en réintroduire : un texte capitalisé
  par CSS ne se voit pas en relisant le code, seulement en relevant le
  `text-transform` calculé.
- **Les styles de texte sont ceux de `tokens.css`** — `.body`, `.meta`,
  `.section-title`… — pas un `text-[Npx]` réinventé. L'échelle ne couvre pas
  tout : elle n'a qu'une taille par rôle, donc les titres qui se réduisent sur
  téléphone gardent leur rampe responsive, et quelques tailles de libellé
  (11, 13, 14 px) n'y figurent pas. Ces cas-là attendent une décision du design
  system ; ils ne se règlent pas en écrivant une taille de plus.
- **Rien d'inventé.** Une donnée absente affiche un placeholder explicite avec
  sa dimension attendue, jamais un faux contenu ni un faux chiffre.
- **Pas de texte d'explication.** Un état vide porte son titre et rien d'autre ;
  une section ne se présente pas, elle se montre. Si une phrase n'apprend rien
  que l'écran ne dise déjà, elle saute.
- **Les dates** : la date réelle en premier, la date tyrienne en second. Les
  heures sont celles du serveur de jeu (`Europe/Paris`) et sont affichées comme
  telles.
- **L'interface est en français**, contenu, libellés, messages d'erreur et
  commentaires de code compris.

## La carte

Les coordonnées sont des pixels de continent. L'échelle de `continent_dims`
est portée par le **zoom 7**, pas par le `max_zoom: 8` que l'API annonce :
`COORDINATE_ZOOM` dans `src/lib/map.ts` fait foi pour tout `project` /
`unproject`. Un emplacement se pose en cliquant la carte, jamais en tapant deux
nombres.

Un tracé se corrige de la même façon : ses sommets se glissent, et se déplacent
aux flèches une fois au clavier — d'une cellule de simulation, d'un dixième avec
`Maj`. Deux conséquences à ne pas défaire. Un sommet n'est **interactif que
lorsqu'il est saisissable** (`draggableVertices`) : inerte, il volerait à la
carte le clic qui pose le sommet suivant, et le tracé s'arrêterait dès qu'on
viserait près d'un sommet déjà posé. Et l'éditeur **cadre la carte sur le tracé**
qu'il ouvre (`initialFrame`) : à la vue par défaut, une zone posée ailleurs tombe
entièrement hors du cadre, et ses sommets ne sont ni visibles ni saisissables.

## Les plans d'un lieu

Un lieu porte **plusieurs plans** — le rez-de-chaussée, l'étage, la cave —, et
chacun nomme son onglet sur la fiche : un onglet sans nom ne dirait pas ce qu'il
montre. `floorPlan`, au singulier, est l'ancien champ : encore lu, jamais écrit,
la première modification le range dans la liste et l'efface — comme
`keeperCharacterId` avant lui.

**Un point se range en pourcentage de l'image**, jamais en pixels du fichier : le
plan se rend à la largeur de la colonne, donc un pixel du fichier ne désigne rien
à l'écran. Pour la même raison, l'image garde **sa proportion d'origine** au lieu
d'un rapport imposé : un recadrage en `cover` déplacerait tous les points.
`width` et `height` ne servent qu'à tenir le cadre avant qu'elle arrive.

**Le numéro d'un point est son rang dans la liste**, et il s'écrit au serveur :
le formulaire ne poste que l'ordre, donc deux points ne portent jamais le même
numéro, et en retirer un ne laisse pas de trou.

**L'image d'un plan est facultative** — les fiches d'avant la liste n'avaient que
des points, et la fiche les montre alors sur un placeholder plutôt que d'oublier
leurs légendes. Quand elle est là, elle vient du magasin (`isBlobUrl`) et porte
son alternative.

Un point se corrige comme un sommet de tracé : il se glisse, et se déplace aux
flèches une fois au clavier — d'un pourcent, d'un dixième avec `Maj`. Posé au
clavier, il tombe au milieu : un clic sans curseur (`detail` à zéro) n'a pas
d'endroit à lui.

## L'agenda : scènes privées, séries et groupes

**Une scène est publique ou privée, pas trois choses.** Une scène privée porte
toujours un code de partage ; les invités nommés et le groupe associé s'y
ajoutent. Un troisième état « réservée à un groupe » ne dirait rien de plus
qu'une liste d'invités vide.

On la voit par **cinq chemins, et cinq seulement** : on l'organise, on y est
invité nommément, on est du groupe qui lui est associé, on y est déjà inscrit,
ou on présente son code. `canSeeEvent` porte la règle, et l'inscription la
rejoue — une scène privée ne se rejoint pas en postant son identifiant.
L'administration lit une scène signalée par sa fiche, mais **pas** par l'agenda :
son agenda n'est pas celui de tout le monde.

**Le code est l'adresse** : `/invitation/K7M2-QW9D`. Le slug n'apparaît nulle
part, donc une annonce privée ne se devine pas en essayant des noms, et le
changer ferme l'ancien lien sans toucher aux inscriptions. Son index est
**partiel** (`shareCode: {$type: "string"}`), pas `sparse` : un index creux
ignore le champ absent mais indexe le `null`, et deux scènes redevenues
publiques se heurteraient.

**Rien ne s'écrit à la simple visite d'un lien.** La liste des invités reste
celle que l'organisateur a faite, pas celle des curieux qui ont ouvert le lien.

**L'agenda montre ce qui n'est pas fini, pas ce qui n'a pas commencé.** Le
repère est la **fin** de la scène (`pasEncoreFini`), jamais son début : une
veillée retirée de l'agenda à 21h01 disparaîtrait à l'heure précise où l'on
cherche le plus où elle se tient. Sans heure de fin annoncée, la scène est
réputée durer `DUREE_PAR_DEFAUT_MS`, et c'est la **même** durée qui la liste et
qui la décrit — séparées, l'agenda la retirerait pendant que sa ligne
s'afficherait encore « en cours ». Le compte d'un lieu suit la même définition,
sinon la fiche cesserait d'annoncer une scène à l'heure où elle y commence.

**Une série est une règle, et des séances matérialisées.** La règle vit dans
`EventSeries` ; chaque séance est une annonce entière — son adresse, ses
inscriptions, son pin, son lien de partage — sinon il faudrait refaire tout ce
qui s'accroche à un évènement. Une série sans fin écrit un **lot**
(`OCCURRENCES_PAR_LOT`) et se prolonge depuis sa page : cinquante-deux annonces
pour une veillée hebdomadaire rempliraient l'agenda d'un an de scènes que
personne n'a promises.

La règle se relit toujours sur **`anchorAt`**, jamais sur la dernière séance
écrite : `prochainesSeances` sépare l'ancre du point de reprise pour cela. Sans
cette séparation, « le dernier samedi » devient « le quatrième » dès qu'un mois
n'en compte que quatre.

**La pause se recopie sur chaque séance** (`seriesPausedAt`). L'agenda filtre
alors en une passe ; le charger série par série fausserait la limite de la
requête. Et **retirer une séance n'est pas la supprimer** : elle garde ses
inscrits et se rétablit — c'est pourquoi le mot est « retirer », le bouton
d'abandon d'une modale s'appelant déjà « annuler ».

**Modifier une annonce ne modifie que sa séance.** Propager le texte aux
suivantes emporterait les images des séances passées, qui partagent la même
description : `deleteOrphanedImages` compare l'avant et l'après d'un seul
document. La cadence, la pause et les séances se règlent sur `/seances`, et
d'un seul endroit.

**Une scène se tient dans un lieu du registre, ou ailleurs** (`locationMode`).
Dans le registre, elle en hérite le point et la région. Ailleurs, elle porte
**toujours un nom d'endroit**, point sur la carte ou non : un point seul ne dit
pas où se retrouver. Le champ de l'autre mode ne s'écrit pas. Le lieu et
l'organisateur se choisissent par une liste qui se cherche (`SearchSelect`) —
le registre en compte trop pour une liste déroulante —, et l'organisateur est
l'un des personnages de l'**auteur** de l'annonce, vérifié au serveur.

**Les heures se lisent et s'écrivent à l'heure du serveur de jeu.** Un champ
`datetime-local` envoie « 2026-10-17T21:00 » sans fuseau ; `new Date()` le
lirait en UTC sur Vercel, et la veillée tapée à 21h00 se tiendrait à 23h00.
`fromGameInput` et `toGameInput` font foi des deux côtés du formulaire. La
récurrence rend l'écart visible : une scène du samedi 23h00 deviendrait « le
troisième dimanche ».

**Pour un groupe, « public » dit qui le voit, pas qui peut y entrer** : dans les
deux cas, c'est le meneur qui ajoute les membres, par leur pseudo. Le meneur est
membre de droit — il compte, mais ne figure pas dans `memberIds`.
**Tout membre d'un groupe peut lui associer une scène privée**, pas seulement
son meneur : c'est le cercle qui joue. Le groupe déjà associé se garde à
l'enregistrement même quand celui qui corrige n'en est pas.

**Ce qui est privé ne sort jamais** : ni du plan du site, ni des compteurs
publics (`countUpcomingEvents`, le compte d'évènements d'un lieu), ni des
métadonnées, qui passent en `noIndex`. `groupIdsOf` ne passe pas par `remember` :
c'est une lecture d'accès, et elle ne se sert pas périmée.

## La météo

Elle est **simulée**, pas écrite : personne ne pose un bulletin à la main.
Un pas toutes les deux heures — douze par jour — sur une grille de 320 × 448
cellules de 256 px, avancée par `/api/meteo/avancer` que Vercel déclenche
**toutes les heures**. `src/lib/weather/engine.ts` est une **fonction pure** —
aucune base, et jamais `Math.random()` : le hasard sort d'une graine rangée dans
l'état, sinon la frise de prévision mentirait.

Les taux du moteur sont écrits **pour six heures** et convertis à la cadence
(`parPas`, `fractionParPas`, `decroissanceParPas`). Une grandeur qui se relaxe
passe par `relaxe`, qui conserve le point fixe : diviser la source suffirait à
faire disparaître les orages. Les seuils vivent dans `SEUILS`, jamais nus au
milieu d'une condition.

La maille se double ou se divise par deux, jamais entre les deux : 81 920 = 2¹⁴ × 5
et 114 688 = 2¹⁴ × 7, donc seules les puissances de deux tombent juste sur les
deux côtés du continent.

**La finesse de la maille ne change pas le temps qu'il fait.** Les grandeurs
spatiales — rayon et vitesse d'un système, gradient de pression, distance
franchie par un front, dénivelé entre voisines — sont écrites pour une maille de
référence et converties par `parMaille` / `fractionParMaille`, exactement comme
les taux le sont pour la cadence. Sans cela, diviser la maille par deux
rétrécirait les dépressions de moitié et ralentirait les fronts d'autant.

Ce que la finesse change, en revanche, c'est la **concentration** : à chaque
division de la maille, la surface qui précipite tombe de moitié et la pointe de
précipitation monte. Même eau, moins étalée — et la pluie fine comme la neige,
comptées par cellule, suivent cette surface. Ce n'est pas un défaut de calibrage.

Une invariance de maille ne se vérifie **pas sur une seule partie** : le hasard se
consomme cellule par cellule, donc deux mailles ne jouent jamais la même météo, et
d'une graine à l'autre la pluie passe de 1,4 à 14 % des cellules. On rejoue les
**mêmes graines** aux deux mailles et on compare graine par graine.

Un pas coûte 2,73 Mo à cette maille, quatre fois plus qu'à 512 px — et sous cette
forme seulement : les mêmes champs en tableaux BSON **ne se sérialisent plus**,
ils dépassent les 16 Mo d'un document. L'empaquetage n'est plus une économie,
c'est ce qui rend le pas stockable.

L'historique se limite donc à ce qui peut encore servir, c'est-à-dire au
**plafond de rattrapage** : `RETENTION_JOURS = RATTRAPAGE_JOURS`, trois jours,
98 Mo. Rien ne relit un pas ancien — on reprend le dernier écrit, la prévision se
rejoue en avant, et au-delà du plafond un pas ne peut même plus servir à
rattraper. Ce n'est plus une archive, c'est du poids mort.

Rejouer la frise coûte 1,75 s à cette maille, et `/meteo` est rendue à la
requête. Elle est donc **calculée une fois par pas**, et rangée dans le cache de
Next plutôt que dans l'instance : une instance fraîche ne la recalcule plus, et
le hub la paie une fois pour tout le monde. La frise ne dépend que du pas d'où
elle part et du nombre de pas demandés — le moteur est déterministe — donc ces
deux-là forment la clé et **rien ne l'invalide** : le pas suivant demande
simplement une autre clé. C'est aussi pourquoi `currentStepIndex` ne lit que le
numéro du pas : savoir où l'on en est ne demande pas de faire descendre
les 2,73 Mo du pas entier.

**Le pas dépaqueté vit dans l'instance** (`pasEnMemoire`), pas dans le cache
de Next : une entrée y est bornée à 2 Mo, le pas en fait 2,73 empaqueté et dix
fois plus ouvert. Une instance sert des requêtes concurrentes et survit d'un
appel à l'autre, donc la mémoire du module suffit, et le numéro en cache dit
si le pas en mémoire est encore le bon : on ne le redescend que s'il a changé.
Sans cela, chaque relevé de l'application bureau descendait le pas entier
d'Atlas. Le pas partagé ne se mute jamais : `advanceStep` rend un état neuf,
`readCell` ne fait que lire.

Un pas porte sa cadence **et sa maille** (`stepsPerDay`, `cellSize`). En changer
l'une ou l'autre rend les pas illisibles — la numérotation ne veut plus rien
dire, les champs sont empaquetés pour un autre nombre de cellules. Ils sont
**retirés** avant l'avancement, jamais repris, et la lecture filtre dessus :
entre un déploiement et le cron suivant, le dernier pas en base est illisible et
`unpackInt16` lèverait sur chaque page.

Deux règles de fuseau, à ne pas défaire :

- La route **ne lit jamais son heure de déclenchement**. Vercel évalue le cron en
  UTC et dérive d'une heure à l'heure d'été ; on lit l'horloge d'`Europe/Paris`
  et on rattrape les pas dus.
- La date d'un pas se lit sur son **jour civil parisien**
  (`civilDayOfStep`), jamais sur son instant : la tranche de nuit commence à
  22 h ou 23 h UTC la veille, et `toTyrianDate` calcule en UTC.

Le terrain se cuit depuis les zones à chaque avancement, jamais stocké cuit :
rien à invalider, donc rien qui puisse être périmé. Une cellule se juge par son
**centre** — une zone trop petite pour en couvrir un n'existe pas pour la
simulation. Ce n'est pas une approximation, c'est une contrainte de dessin :
mesuré, une bande droite plus étroite que la cellule ne réclame **aucune**
cellule quand elle passe entre deux centres, et une bande en biais ne forme un
trait continu qu'à partir d'environ 1,4 fois la maille. **Une rivière se dessine
donc au moins aussi large que la cellule** — 256 px, 362 px en biais — sans quoi
elle apparaît en pointillé, ou pas du tout. Diviser la maille par deux ne fait
que diviser par deux cette largeur minimale ; élargir le tracé coûte moins cher.

`/admin/terrains` montre la grille cuite pour que ça se voie, et un clic sonde
un point : la zone qui le couvre, et celle que la simulation retient pour sa
cellule. Les deux passent par `zoneAt`, celui de la cuisson, sinon le relevé
pourrait mentir. La grille descend à l'écran en **un caractère par cellule** — le
rang du terrain — et non en liste d'objets : à 143 360 cellules, c'est 140 Ko
contre 4 805.

Une fois là, elle se dessine **par suites de cellules**, pas cellule par cellule.
Ces rectangles n'ont pas de trait, donc deux voisines de même terrain ne se
distinguent déjà pas et les recoudre ne change pas un pixel — mesuré, l'image est
identique au bit près. Mais l'écran passe de 139 426 calques et 11,7 s à 1 040 et
2,2 s, et le clic de sonde de 261 à 26 ms. Un rectangle par cellule ne tient plus
à cette maille.

**L'ordre d'application des zones se modifie depuis l'administration**, et c'est
la dernière de la liste qui l'emporte. Un seul tri fait foi partout
(`ORDRE_DAPPLICATION`) : cuisson, liste et calque de carte — sinon l'écran et la
simulation raconteraient deux ordres différents. Un déplacement renumérote toute
la liste plutôt que de pousser un compteur, et le champ `rang` est facultatif
**sans valeur par défaut** : un défaut à zéro ferait gagner une zone sur ses
voisines sans rang au premier enregistrement du formulaire, sans que personne
l'ait demandé.

**L'ordre de `TERRAINS` est gravé** : le rang d'un terrain est l'entier écrit
dans les pas stockés. Un terrain nouveau s'ajoute à la fin, jamais au milieu.

Les champs de grille voyagent empaquetés en entiers 16 bits. Un tampon trop
court **lève** : relu en zéros, il donnerait un ciel dégagé partout, crédible et
faux.

Le calque de météo de `/carte` ne montre **pas la maille** : les cellules d'un
même phénomène sont recousues en une seule zone (`contours.ts`), qui porte son
symbole au milieu. Une grille dit « voici ma maille » ; un contour dit « il pleut
là », et c'est la seule chose que le lecteur ait à savoir. Une zone peut être
percée — un œil de ciel clair au milieu d'une averse — donc elle rend plusieurs
anneaux : le premier la cerne, les suivants la percent, et le symbole tombe
toujours sur une cellule de la tache, jamais dans un trou.

La légende ne liste que les phénomènes effectivement au ciel : pas d'entrée morte
un jour de beau temps. Vent fort et forte chaleur ne sont pas des conditions —
ils se cumulent à celle de la cellule.

**Un clic sur la carte relève le temps au point cliqué**, par
`/api/meteo/point` : la grille entière ne peut pas voyager jusqu'au navigateur,
un relevé si. C'est le comportement par défaut, sans interrupteur à armer — un
clic sur la carte a toujours voulu dire « qu'est-ce qu'il y a là ? ». La croix se
pose avant la réponse, et le relevé la rejoint.

Le même cartouche porte **ce qu'on peut poser là** : un lieu, une scène, une
rumeur. Les deux premiers emportent le point dans l'adresse (`?x=…&y=…`), que
`readPointParam` relit et que le formulaire ouvre avec sa carte déjà cadrée
dessus — sinon il faudrait repointer ce qu'on vient de pointer. Et à travers la
connexion : le chemin complet, coordonnées comprises, part dans `suite`. La
rumeur, elle, n'a pas de point à elle ; elle emporte la **région** du relevé
(`?ou=…`, distinct du `region` qui filtre la liste), qui est ce que le tableau
des rumeurs sait retenir d'un endroit.

Le point posé et le pin choisi se disputeraient le même coin de l'écran :
choisir l'un retire l'autre.

**Une rumeur peut porter un point, et c'est facultatif.** Son formulaire garde
donc sa carte repliée — la plupart des rumeurs courent la Tyrie sans endroit à
elles, et une carte dépliée d'office occuperait la colonne pour un champ que
personne n'a demandé. Elle s'ouvre d'elle-même quand la rumeur arrive de la
carte, avec son point déjà posé.

Ce point **ne se déduit pas du lieu d'écoute** : une rumeur entendue à la
taverne se trouve déjà par la taverne, et l'y recopier doublerait chaque pin de
lieu d'autant de rumeurs. Un évènement, lui, hérite bien du point de son lieu —
il n'y en a qu'un par scène.

Une rumeur épinglée n'a pas de fiche à elle : son pin la donne **en entier**
dans son panneau, borné en hauteur et déroulant, et renvoie au tableau par une
ancre (`/rumeurs#rumeur-<id>`) pour la reprendre ou la signaler. Ses pins se
retirent d'un interrupteur (`RUMEURS`) : elles ne sont ni un lieu du registre ni
une scène annoncée, et qui cherche une taverne n'a pas à les contourner. Elles
ne suivent ni la recherche ni le filtre de la colonne, qui portent sur les
lieux.

**Les bulletins de région ne sont plus sur la carte** : « Dégagé sur Kryte »
répété six fois occupait un tiers de l'écran pour dire ce que les taches disent
déjà en couleur. Le détail chiffré reste sur `/meteo`.

**Sous `lg`, rien ne se pose sur la carte** hors les interrupteurs : légende et
relevé descendent dans une bande sous la carte, qui occupe la moitié haute de
l'écran. Un panneau en surimpression calibré pour un écran large masque les deux
tiers d'un téléphone.

La colonne de gauche est la **liste**, pas ses commandes : les filtres de type
tiennent sur une seule ligne qui défile — empilés, les types prenaient trois
rangs — et le pied de colonne range le compte, la météo et la proposition sur
une ligne. Un bouton pleine largeur y valait la hauteur de trois lieux.

Le mobilier de Leaflet (attribution, zoom) est rebranché sur les jetons dans
`globals.css`. Ces règles-là sont **hors couche et volontairement spécifiques** :
`leaflet.css` est injectée après cette feuille, et sa variante `.leaflet-touch`
égale la spécificité naïve — donc reprend les angles vifs sur un téléphone.

**Un seuil se relève sur les cellules en région**, jamais sur le rectangle du
continent : la mer en couvre 96 %, et une moyenne prise là décrit un océan.
C'est cette confusion de population qui rendait l'orage, la forte chaleur et le
vent fort impossibles sur les terres du hub. Pour la même raison, le gradient de
température s'étale sur la **bande habitée** (`BANDE_NORD` / `BANDE_SUD`) et se
borne au-delà.

## L'application bureau

Le dépôt `overlay` (Tauri + React) pose la météo et les lieux à proximité
par-dessus le jeu. Le hub lui doit deux choses. **Le greffon `bearer`** de
Better Auth, avant `nextCookies` : sa vue web n'a pas le cookie du hub, donc la
connexion lui rend le jeton dans `set-auth-token` et il le représente en
`Authorization: Bearer` — sans cet en-tête, rien ne change pour le navigateur.
Et **`/api/lieux/proximite`**, publique comme le relevé de météo : elle ne
montre du registre que l'ordre des distances, et un lieu sans coordonnées n'y
figure pas. Le rayon et la limite sont bornés ; au-delà, ce n'est plus la
proximité, c'est le registre.

Les autres routes que l'overlay lit — fiche d'un lieu, ses scènes, scènes et
rumeurs autour d'un point, recherche — suivent la même règle : **publiques**,
donc lues sans lecteur (`viewer: null`) et rien de privé n'en sort ;
**écrites champ par champ** (`src/server/api-overlay.ts`), jamais en recopiant
une forme interne. La région d'un point se déduit par `zoneAt` sur les zones
de terrain, la règle de la météo, et un point hors région rend `region: null`
plutôt que toute la Tyrie.

**`/api/alentours` rend les lieux, les scènes et les rumeurs d'un point en une
lecture** : l'overlay les montre ensemble, et les demandait en trois appels.
Les quatre calculs vivent dans `src/server/alentours.ts`, partagés avec les
trois routes séparées, qui restent pour les versions installées — une seule
définition de « à proximité », sinon les deux chemins finiraient par dire deux
choses.

**`/api/evenements/aujourdhui` rend les scènes publiques du jour**, sans
point : celles en cours, puis celles qui commencent avant minuit à l'heure du
serveur de jeu, dans l'ordre de l'agenda, avec le `total` du jour. « En cours »
est la règle de l'agenda (`pasEncoreFini`), pas le jour civil du début : une
veillée commencée la veille et pas finie en fait partie. Son délai de cache
s'arrête à minuit — la réponse de 23 h 59 ne doit pas annoncer la veille.

**Les scènes privées du jour passent par `/api/evenements/aujourdhui/pour-moi`**,
derrière le jeton : la même lecture (`src/server/aujourdhui.ts`), avec le
lecteur, donc tout ce que son agenda lui montre — l'administration n'y a pas
plus de passe-droit qu'à l'agenda. Une adresse à part, et non un en-tête sur la
publique : le CDN ressert une adresse sans savoir qui la demande, et une scène
privée resservie à un autre joueur serait sortie. Elle n'est **jamais mise en
cache**, et rend 401 sans session.

**Un lieu se déclare actif ou inactif**, avec un court message de son équipe
(`src/lib/place-activity.ts`) — « Soirée dansante jusqu'à 21h », « En vacances
jusqu'au 12/10 ». Actif, il **redevient inactif au bout de quatre heures**,
message gardé : l'échéance (`until`) s'écrit à l'activation et **se juge à la
lecture** (`activiteA`), jamais par un cron. Les lectures mémorisées rangent
donc le statut écrit, échéance comprise, et `listPlaces` / `listPlacesForMap`
le jugent à la sortie du cache — jugé avant d'y entrer, une taverne resterait
« active » tant qu'aucune écriture ne l'en retire. Corriger le message d'un
lieu déjà actif ne rallonge pas la soirée, et le statut ne touche pas la date
de modification de la fiche. **Un lieu inactif sans message n'affiche rien**
(`statutAffiche`) : la puce `INACTIF` ne se montre que pour porter un message
— « Ouverture à 19h » —, sinon elle ne dirait que le silence de la plupart des
lieux.

Une seule écriture (`ecrireActivite`, `src/server/place-activity.ts`), pour
l'interrupteur de la fiche et pour l'application bureau
(`POST /api/lieux/[slug]/activite`, derrière le jeton) : même règle d'accès
que la modification du lieu. L'overlay lit les lieux qu'on tient par
`GET /api/lieux/geres`, **jamais mise en cache** : les alentours sont publics
et resservis par le CDN, ils ne peuvent pas dire qui les lit. Avec les scènes
du jour `pour-moi` et la présence à un lieu (plus bas), ce sont les seules
routes de l'overlay qui demandent une session. L'administration modifie
tous les lieux sur le site, mais n'en tient aucun : `geres` ne lui en rend pas.

La présence à un lieu passe par trois routes derrière le jeton, **jamais
mises en cache** : `POST /api/lieux/[slug]/presence` (le nom en jeu, pour un
quart d'heure), `GET /api/presence` (la sienne, d'où qu'elle vienne) et
`POST /api/presence/quitter`. `GET /api/personnages/miens` rend les
personnages du compte, champ par champ : l'overlay y retrouve la fiche du
personnage joué pour sa présence Discord. Les alentours portent le compte des
présents, resservi deux minutes comme le statut.

**Le relevé de météo et les alentours portent `Cache-Control: public,
s-maxage`** (`reponsePublique`). C'est le seul cache du hub que l'horloge
gouverne et qu'aucune étiquette ne retire : le CDN ne connaît pas les
étiquettes, donc le délai est court — deux minutes pour les alentours, la fin
du pas servi et au plus cinq minutes pour la météo, plus une minute de réponse
périmée le temps que la suivante se calcule. Il ne vaut que parce que
l'overlay **arrondit les points qu'il demande** au centre d'une cellule ou
d'une case de grille : deux joueurs au même endroit demandent la même adresse,
et le CDN la ressert sans rappeler la fonction. Une erreur ne porte jamais cet
en-tête.

## La fréquentation des lieux

**« Je suis à ce lieu »** : un compte déclare qu'il s'y tient, sous l'un de
ses personnages (`PlacePresence`, `src/server/place-presence.ts`). **Un
compte, un lieu à la fois** : se déclarer ailleurs déplace la présence, et
la redéclarer au même lieu renouvelle l'échéance sans toucher l'heure
d'arrivée. Sur la fiche, on lit **qui** est là — les noms des personnages,
liés à leur fiche quand ils en ont une : le jeu de rôle est public, et c'est
ce qui donne envie de rejoindre.

Deux sources, deux durées (`src/lib/place-presence.ts`). Depuis **la fiche**,
on choisit l'un de ses personnages, pour **deux heures**, renouvelables :
personne ne la confirme, elle doit tomber d'elle-même. Depuis
**l'application bureau**, qui la propose quand le personnage passe près du
lieu, un **quart d'heure**, qu'elle renouvelle tant qu'il y reste : le
personnage s'y désigne par son nom en jeu, relié à la fiche du compte qui
porte le même, et affiché tel quel sinon — c'est le nom que les autres
joueurs lisent au-dessus de sa tête.

L'échéance (`until`) **se juge à la lecture**, comme le statut d'un lieu ;
l'index d'expiration ne fait que le ménage, à son heure à lui. Et **rien ne
passe par `remember`** : la fréquentation change à chaque arrivée, une
étiquette retirée à chaque geste ne servirait jamais son entrée. Le compte
des présents (`presentCount`) se joint aux listes **à la sortie** de leur
cache (`avecPresents`), en une agrégation sur une collection qui ne compte
que les présents. Le registre ouvre sur « En ce moment », les lieux les plus
fréquentés d'abord, et ne montre rien quand personne n'est nulle part.

## Les panneaux d'affichage

Un **groupe** en porte plusieurs, chacun public ou réservé à ses membres ; un
**lieu** en porte un seul, public, que son équipe ouvre et ferme. Pour un
panneau de groupe comme pour le groupe lui-même, « public » dit qui le **lit**,
pas qui y écrit : ce sont toujours les membres. Et jamais plus que son groupe —
le panneau public d'un groupe privé reste introuvable pour qui n'en est pas.
`canSeeBoard`, `canWriteBoard` et `canModifyBoardItem` portent la règle. Sur un
panneau de groupe, le plan est commun : chacun range ce que les autres ont posé.
Sur celui d'un lieu, où écrit tout compte, on ne touche qu'à ce qu'on a posé, et
l'équipe du lieu fait le ménage.

**L'éditeur n'enregistre pas le panneau, il envoie des gestes.** Chaque
opération (`BoardOperation`) s'applique d'abord à l'écran, puis part seule au
serveur, qui ne touche que l'élément qu'elle nomme : deux membres qui déplacent
chacun leur note ne s'écrasent pas. Enregistrer le panneau entier ferait
disparaître la note posée par l'autre entre-temps. L'identifiant d'un élément
naît donc dans l'éditeur (`newItemId`) — il existe à l'écran avant d'exister en
base, et garde le même nom ensuite. En cas de refus, le serveur renvoie le
panneau tel qu'il est, et l'éditeur s'y range.

Ce qui change en continu — une frappe, le glissé d'un nuancier, un déplacement à
la souris — s'applique tout de suite et ne part **qu'à l'arrêt**, en un seul
geste d'historique. Sans cela, une note écrite ferait un aller-retour par lettre.

**Retirer n'est pas effacer.** Ce qu'on supprime part à une corbeille bornée
(`removed`), et « annuler » l'en **rétablit** avec son auteur. Le reposer
l'attribuerait à celui qui annule — et sur le panneau d'un lieu, lui en
donnerait les droits.

Les lectures d'un panneau ne passent **pas** par `remember` : chaque déplacement
d'une note est une écriture, et une étiquette retirée à chaque geste ne servirait
jamais son entrée. Pour la même raison, un geste ne revalide aucun chemin — la
page est déjà à jour chez celui qui l'a fait.

Le texte d'une note est du **markdown**, écrit dans l'éditeur des fiches réduit à
ce qu'un panneau porte : titre, gras, italique, barré, lien, listes, citation.
Pas de souligné — il n'existe pas en markdown — ni d'image. Sa **taille** se
choisit sur l'échelle de `tokens.css` (`TEXT_SIZES`), jamais librement.

**Ce texte s'écrit dans l'élément même**, pas dans l'inspecteur : un seul
éditeur (`BoardTextSession`), dont le champ se pose dans la note
(`BoardTextContent`) et la barre de mise en forme dans l'inspecteur — deux
champs pour un texte se disputeraient le curseur. Le premier clic saisit
l'élément, le second pose le curseur au point cliqué ; `Entrée` y entre au
clavier, `Échap` en ressort. Tant qu'on n'y écrit pas, le texte laisse passer le
pointeur, sinon une note ne se glisserait plus ; une fois dedans, il le garde,
et un glissé y sélectionne au lieu de déplacer.

Une couleur se donne par **teinte du système** (encre, or, carmin ; vélin, ocre)
ou **librement**. Une teinte suit le thème ; une couleur libre, non. Un élément
au fond libre porte donc le thème de son fond (`themeForFill`) : clair sur un
fond clair, sombre sur un fond sombre. Sans cela, un fond vert pâle garderait son
vert au thème sombre, et l'encre, passée au clair, y disparaîtrait. L'inspecteur
signale un contraste sous 4,5:1.

Un élément se corrige comme un sommet de tracé : il se glisse, et se déplace aux
flèches une fois au clavier — d'un pas de grille (`GRID`), d'un dixième avec
`Maj`. `Alt` redimensionne. Une flèche relie deux éléments et suit leur contour ;
elle n'a pas de coordonnées à elle.

**Une image est un élément**, pas un morceau de note : le markdown d'une note
reste sans image. Elle se pose par son outil, ou se **colle** depuis le
presse-papier — téléversée et posée sans détour, c'est le geste d'après une
capture d'écran —, et tombe au milieu de la vue à sa proportion d'origine
(`imageSize`). Son alternative est son `text`, **facultative** ici : une image
collée arrive sans elle, et l'inspecteur la donne ensuite — un élément se
corrige à la souris, contrairement au markdown. Sa **légende** (`caption`),
facultative elle aussi, s'affiche sous elle, dans son cadre : l'alternative dit
ce qu'on voit, la légende ce qu'on en dit, et l'une ne remplace pas l'autre.
Son adresse `src` ne change plus. Elle se range sous **celui qui la téléverse**
(`panneaux/<id>/…`), pas sous l'auteur du panneau, et c'est à lui qu'elle
compte. Le serveur n'accepte qu'une image de ce dossier-là, ou une adresse
déjà portée par ce panneau — c'est ce que « dupliquer » envoie.

Une image se partage donc entre éléments, et **elle ne quitte le magasin que
quand plus aucun panneau ne la porte**, corbeille comprise
(`releaseBoardImages`) : à la fermeture d'un panneau ou de son groupe ou lieu
(`deleteBoards`), à la suppression de modération, et quand un élément sort de
la corbeille par le fond. Retirer un élément ne l'efface pas — « annuler »
doit pouvoir le rétablir avec son image.

**Une aide de jeu se prépare en privé.** Un élément est partagé ou privé
(`visibility`, absent = partagé) : privé, il n'arrive qu'à son auteur — ni au
meneur, ni à l'équipe du lieu, ni à l'administration, et personne d'autre ne le
signale. Tout ce qui écrit sur le panneau peut en poser, c'est le MJ de la
scène, pas un rôle. `canSeeBoardItem` porte la règle, et `serializeContent` la
joue **pour un lecteur** : une flèche dont un bout lui est caché ne lui arrive
pas, sinon elle trahirait l'aide de jeu. Au serveur, un geste qui vise un
élément invisible reçoit la réponse d'un élément disparu. Seul l'auteur le
partage ou le reprend (`canRevealBoardItem`), même sur un panneau de groupe où
chacun range tout. Comme personne d'autre ne peut les retirer, les aides de
jeu ne comptent pas au plafond du panneau (`ELEMENTS_MAX`, les flèches de
même) : elles ont le leur, par auteur et pour tout le panneau, sinon un compte
remplirait d'invisibles une taverne que son équipe ne pourrait plus vider. Un
geste qui ne touche qu'elles n'avance pas `updatedAt` (`timestamps: false`) :
« modifié le » s'affiche à tous. Et un élément **signalé** ne passe pas privé :
il quitterait la page que suit le modérateur. La visibilité est une liste et non un booléen : les
prochains outils de MJ — un joueur choisi, le cercle d'une scène — n'auront
qu'à y ajouter leur audience et à dire, dans `canSeeBoardItem`, qui la lit.

**Le panneau se suit en temps réel.** Chaque geste que tout le monde voit
avance la `revision` du panneau (`$inc` dans l'écriture, et dans les gestes de
modération) ; l'éditeur relit `/api/panneaux/<id>?depuis=<révision>` toutes les
deux secondes, onglet visible, et ne redescend le contenu que si elle a bougé.
Un geste qui ne touche qu'une aide de jeu privée ne l'avance pas, pour la même
raison qu'il ne touche pas `updatedAt`. Les droits se jouent **avant** la
réponse « rien n'a bougé » (`loadBoardAccess`, sans les éléments) : sans quoi
elle trahirait l'existence d'un panneau réservé, et un accès retiré ne se
verrait pas. Ce qui arrive des autres remplace le
contenu **sans toucher à l'historique ni à la corbeille** — chaque geste y nomme
son élément —, et jamais par-dessus un geste à soi encore en route : une
relecture partie avant un geste local (`localEpoch`) arrive sans lui et
l'effacerait le temps d'un aller-retour. La relecture est une route et non une
action serveur : Next sérialise les actions, et la relecture attendrait derrière
les gestes.

Un élément se signale depuis son panneau (`element-panneau`). Il n'a pas
d'adresse à lui : le signalement range celle de son panneau, qui l'ouvre
sélectionné (`?element=`).

## L'activité Discord

Le hub se lance en **activité Discord** : un salon regarde et remplit le même
panneau. Discord sert `/discord` (le `proxy.ts` y réécrit la racine quand la
requête porte `frame_id`) depuis `<application>.discordsays.com`, derrière son
proxy et une CSP qui refuse tout autre hôte. Le hub y est joint par des adresses
relatives ; les images du magasin et leur envoi passent par les correspondances
du portail (`/stockage`, `/vercel-blob`, `/tuiles`), que `patchUrlMappings` applique.

**Le cookie du site n'existe pas dans l'activité.** L'entrée
(`/api/discord/connexion`) échange le code du SDK, vérifie auprès de Discord —
par le jeton du bot — que le compte est **dans l'instance**, et rend un
**laissez-passer** signé (`x-activite`), valable un quart d'heure et renouvelé
en rejouant la présence (`/api/discord/renouveler`) ; si le compte Discord est
lié au hub, une session aussi — une seule par compte, la précédente révoquée —,
représentée en `Authorization: Bearer` comme l'overlay. Les
deux en-têtes partent sur chaque requête vers le hub, actions serveur comprises
(`allowedOrigins`, restreint au sous-domaine de **notre** application), jamais
vers un autre hôte.

**L'instance accorde la lecture, pas l'écriture.** Le panneau qu'elle montre
(`ActivityInstance`) se lit par tout participant, compte du hub ou non — c'est
celui que le salon regarde —, tant que celui qui l'a posé **peut** encore le
lire : l'accord se rejoue à chaque lecture (`activityGrantsBoard`), jamais servi
périmé. Les aides de
jeu privées restent à leur auteur. Écrire suit les règles du site. Changer le
panneau demande une session et de pouvoir le lire soi-même, et Discord confirme
de nouveau la présence dans l'instance.

**L'activité a quatre onglets** — panneau, agenda, carte, météo —, chacun une
page sous `/discord`, sous une mise en page qui tient la connexion : changer
d'onglet ne la refait pas. L'agenda et la carte sont ceux du site, rendus pour le
même lecteur (la session arrive en `Bearer`) ; la météo est celle de `/meteo`. Les tuiles passent par la
correspondance `/tuiles` (`TileUrlContext`) : posées d'abord sur leur hôte, la
CSP les refuserait, et Leaflet garde cachée une tuile qui a échoué une fois.
**Un lien vers le reste du hub ne s'ouvre pas dans l'activité** — le site n'y
aurait ni session ni laissez-passer — : Discord l'ouvre dans le navigateur
(`openExternalLink`), pris avant Next — sauf vers une page qu'un onglet montre
déjà (`/evenements`, `/carte`, `/meteo`), qui change d'onglet, et sauf dans une
note en cours d'écriture, où un clic pose le curseur. Rien de ce qui passe par
une correspondance n'emporte le laissez-passer ni la session.

Discord ne sert qu'à **lier** un compte existant, depuis « Mon compte » : il
n'ouvre pas de compte (`disableSignUp`) et ne se lie jamais sur la foi d'une
adresse (`disableImplicitLinking`) — le hub ne vérifie pas les siennes.

## Les images

Une image téléversée vit dans Vercel Blob, pas en base. Elle est rangée sous son
auteur : `<dossier>/<id de l'auteur>/<fichier>`. La route de téléversement refuse
tout autre chemin, et `deleteUploadedImages` refuse de supprimer une adresse
rangée sous quelqu'un d'autre — sans quoi il suffirait de recopier l'adresse
d'autrui dans un champ image pour la faire effacer.

Tout chemin qui retire une image d'un contenu — suppression de la fiche,
remplacement, suppression de modération — passe par `deleteUploadedImages`. Il ne
touche jamais une adresse étrangère au magasin, et ne fait jamais échouer son
appelant.

**Un texte long porte ses propres images**, pas seulement sa bannière : l'éditeur
en téléverse par le même chemin, et le markdown enregistré les écrit
`![alternative](adresse)`. Elles comptent donc dans le ménage —
`collectMarkdownImages` les relit, et `deleteOrphanedImages` compare ce que le
contenu portait à ce qu'il porte encore. Comparer les deux listes plutôt que
supprimer l'ancienne évite d'emporter une image seulement déplacée d'un
paragraphe à l'autre.

**Un compte héberge 250 Mo d'images au plus** (`IMAGE_QUOTA_BYTES`), tout
usage confondu, et c'est **celui qui téléverse** qui paie, pas le propriétaire
du dossier : l'image qu'un co-gérant pose sur un lieu se range sous l'auteur du
lieu — c'est ce qui rend le ménage sûr — mais compte au co-gérant. Le registre
`UploadedImage` ne tient que ces cas-là, une ligne par fichier rangé chez un
autre, écrite **à l'émission du jeton** : le chemin est alors déjà celui du
fichier (`addRandomSuffix: false`, le navigateur y met un tirage), donc rien
n'attend un rappel du magasin. Un chemin déjà servi ne s'enregistre pas — la
ligne donnerait le fichier d'un autre à qui la pose.

Le magasin fait foi pour le reste : `listImagesOf` (`src/server/images.ts`) lit
les dossiers du compte, en retire ce que le registre donne à d'autres, et y
ajoute ce que le registre lui donne ailleurs. Une ligne sans fichier ne s'efface
qu'une fois passé deux fois la vie d'un jeton (`UPLOAD_TOKEN_MS`) : avant, le
transfert peut être en cours, et l'effacer donnerait l'image à l'auteur du
dossier à son arrivée. `imageUsage` additionne
cet inventaire : la page de compte, la route et le quota lisent la même chose.

Le quota se tient **au jeton** : la route n'autorise que ce qui reste
(`maximumSizeInBytes`), et le magasin refuse le fichier qui dépasse. Un jeton
vit cinq minutes, parce qu'il réserve sans le dire la place qu'il autorise. Un jeton
refusé n'arrive au navigateur que comme un échec sans phrase, donc
`uploadImage` demande d'abord ce qui reste (`GET /api/televersement`) pour dire
pourquoi.

**Une image orpheline est une image qu'aucun contenu ne montre** : un
formulaire abandonné après le téléversement en laisse derrière lui, et le quota
les compte. `/mon-compte/images` les liste, filtre `orphelines`, et
`/admin/utilisateurs/<id>/images` montre le même inventaire à l'administration.
`findImageUses` cherche l'adresse dans les contenus **entiers** de l'auteur du
dossier — une adresse vit aussi bien dans une bannière que dans un plan ou au
milieu d'un texte — et sur tous les panneaux, corbeille comprise. « Tout supprimer » n'emporte que les adresses que la page montrait, jamais
une image arrivée depuis dans un formulaire encore ouvert. **Seule une
orpheline se supprime d'ici** : une image qui sert se retire de son contenu,
qui l'emporte au magasin, sinon la fiche montrerait un cadre vide.

**À la lecture, une image ne s'affiche que si elle vient du magasin**
(`isBlobUrl`). Une adresse quelconque collée dans un champ ferait du texte d'un
membre une requête vers le serveur d'un autre — pixel de suivi compris — et rien
ne garantirait qu'elle réponde encore demain.

**L'alternative se saisit avant le fichier** dans un formulaire, et le bouton
reste fermé tant qu'elle manque (les panneaux font exception, voir plus haut) : une image posée sans elle ne dit plus rien à qui ne la voit pas,
et il faudrait la retirer pour la reposer — le markdown ne se corrige pas à la
souris.

## Les lectures et leur cache

**Ce n'est pas la page qui est cachée, ce sont ses données.** Toute page du hub
lit la session — ne serait-ce que par l'en-tête — donc elle est rendue à la
requête, et Vercel la sert en `x-vercel-cache: MISS` quoi qu'on fasse. Ce
qu'elle lit, en revanche, est le même pour tout le monde : le registre des
personnages ne dépend pas de qui le regarde. Les lectures passent donc par
`remember` (`src/server/queries/cache.ts`), qui les range dans le cache de Next.
Sans lui, cliquer un filtre refaisait le trajet complet jusqu'à Atlas pour
recomposer une liste identique à un champ près.

**Rien n'expire par l'horloge**, sauf ce qui dépend de l'heure plutôt que de ce
qui est écrit : la fenêtre « cette saison » du registre, le compte des
évènements à venir, et les lectures de météo dont l'étiquette pourrait être
oubliée par un avancement. Tout le reste attend une écriture.

**Une écriture retire l'étiquette de sa famille**, à côté du `revalidatePath`
qui vidait déjà le cache de route : `invalidate(TAGS.…)` dans les actions,
`revalidateTag` dans les routes — `updateTag` n'existe que dans une action
serveur. Les deux vont ensemble : le chemin pour la page, l'étiquette pour les
données. Une liste qui embarque le compte d'une autre famille porte les deux
étiquettes — `listPlaces` affiche « 2 évènements à venir », donc annoncer une
scène doit la retirer aussi.

**Une fonction cachée ne lit ni `cookies()` ni `headers()`.** C'est pour cela
que les listes portant un état de lecteur — inscription à une scène, reprise
d'une rumeur — n'y passent pas.

## Les pages de registre

**La page ne suspend pas, seule sa liste le fait.** Une page dont le corps
commence par `await` ne peut rien rendre avant d'avoir sa réponse : elle suspend
en entier, et le `loading.tsx` du groupe remplaçait alors tout l'écran — en-tête,
recherche et filtres compris, c'est-à-dire la puce qu'on venait de cliquer. Les
registres passent donc leur `searchParams` **sans l'attendre** à un composant
enfermé dans un `Suspense`, et la session de même. Mesuré : la coquille part au
bout de 100 ms là où la liste en demande encore quinze fois plus.

Pendant qu'une liste arrive, la précédente reste lisible et s'estompe
(`PendingResults`) : on voit ce qu'on quitte, pas un rectangle gris. Et la puce
cliquée s'allume avant la réponse du serveur (`useOptimistic`) — un choix se
voit au moment où on le fait. Les contrôles et la liste partagent une seule
transition, tenue par `UrlFilters` ; sans elle, chacun aurait la sienne et aucun
ne saurait ce que font les autres.

## Frontières

- `src/server/**` ne s'importe jamais depuis un composant client. L'état de
  formulaire partagé vit dans `src/lib/action-state.ts`.
- Les requêtes (`src/server/queries`) renvoient des objets simples sérialisés,
  jamais des documents Mongoose.
- Les écritures passent par des actions serveur validées par Zod
  (`src/server/actions`), qui vérifient le rôle avant d'écrire.
- Une page qui lit la session est rendue à la requête. Ne jamais lui adjoindre
  `generateStaticParams` ni `revalidate` : la route se met en contradiction avec
  elle-même et échoue en `DYNAMIC_SERVER_USAGE`.

## Avant de pousser

```bash
npm run typecheck && npm run lint && npm run build
```
