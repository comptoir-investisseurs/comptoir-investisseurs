-- =============================================================
-- Supabase SQL — Trois articles de départ pour la section Ressources
-- À exécuter APRÈS supabase-articles.sql, une seule fois.
--
-- Ils évitent d'ouvrir la section sur une page vide. Modifiez-les ou
-- supprimez-les depuis pharmaciens/admin.html comme n'importe quel article.
--
-- Le corps est en markdown allégé : ## et ### pour les titres, - pour les
-- listes, **gras**, *italique*, > citation, [texte](lien) pour les liens.
-- Les apostrophes sont typographiques (’), ce qui évite tout échappement SQL.
-- =============================================================

INSERT INTO articles (slug, titre, chapeau, contenu, categorie, image, temps_lecture,
                      publie, date_publication, meta_description, mots_cles)
VALUES

-- -------------------------------------------------------------------------
('fonds-ou-titres-ce-que-change-la-forme-de-la-cession',
 'Fonds de commerce ou titres de SEL : ce que change la forme de la cession',
 'Deux manières de vendre la même officine, deux fiscalités, et un écart sur le net vendeur qui se chiffre souvent en dizaines de milliers d’euros. La décision se prend avant la négociation, pas pendant.',
 '## Une même officine, deux opérations différentes

Vendre son officine recouvre deux opérations juridiquement distinctes. Soit vous cédez le **fonds de commerce** — la clientèle, le droit au bail, le matériel, le stock. Soit vous cédez les **parts ou actions de la société d’exercice** qui l’exploite, SELARL, SELAS ou SNC.

Pour l’acquéreur, les deux voies n’ont pas le même goût. Le rachat du fonds lui permet d’amortir ce qu’il achète et lui évite de reprendre le passif de la société. Le rachat des titres lui coûte moins de droits d’enregistrement mais l’oblige à hériter de l’histoire comptable de la structure. Dans la grande majorité des transactions, le repreneur préfère le fonds.

Pour vous, l’écart est fiscal, et il est rarement neutre.

## Ce qui change pour le vendeur

La cession du fonds dégage une **plus-value professionnelle**, imposée selon les règles applicables aux entreprises, avec ses régimes d’exonération propres : exonération en fonction de la valeur des éléments cédés, exonération en fonction des recettes, exonération au titre du départ à la retraite, abattement sur les immeubles d’exploitation.

La cession des titres dégage une **plus-value de cession de valeurs mobilières**, relevant du prélèvement forfaitaire unique ou, sur option globale, du barème progressif. S’y ajoute, sous conditions strictes, un abattement fixe au bénéfice du dirigeant qui part à la retraite.

> Le prix affiché n’a de sens qu’après avoir calculé le net vendeur dans chaque hypothèse.

Deux titulaires qui cèdent au même prix, la même année, peuvent encaisser des sommes très différentes selon la forme retenue, leur durée d’exercice et leur date de départ à la retraite.

## Les paramètres qui pèsent le plus

- la durée pendant laquelle vous avez exercé, et la date d’acquisition des titres ;
- la date effective de cessation des fonctions et de liquidation des droits à la retraite ;
- la valeur des éléments cédés, qui conditionne certains régimes d’exonération ;
- l’existence d’un compte courant d’associé à rembourser ;
- le sort des murs, détenus en direct ou par une société civile ;
- un apport préalable des titres à une holding, et son calendrier.

## Pourquoi cela se décide tôt

Plusieurs des leviers ci-dessus sont irréversibles une fois la promesse signée. L’apport de titres à une holding, par exemple, ne produit ses effets que s’il précède tout engagement de vente. De même, les régimes liés au départ à la retraite supposent une chronologie précise entre la cession, la cessation des fonctions et la liquidation des droits.

Le bon moment pour trancher se situe douze à vingt-quatre mois avant la signature. Le chiffrage se fait avec votre expert-comptable et votre avocat fiscaliste ; notre rôle est d’éclairer la décision par ce qu’elle produit ensuite, c’est-à-dire le capital que vous aurez réellement à placer.

*Les régimes évoqués ici sont décrits dans leur principe. Leurs seuils et leurs conditions évoluent à chaque loi de finances et doivent être vérifiés à la date de votre opération.*',
 'Fiscalité', 'ordonnance.jpg', 6,
 true, CURRENT_DATE - 21,
 'Céder le fonds de commerce ou les titres de sa SEL : deux fiscalités distinctes pour un pharmacien, et ce qui détermine le net vendeur.',
 'cession fonds de commerce pharmacie, cession parts SEL, plus-value professionnelle, net vendeur officine'),

-- -------------------------------------------------------------------------
('les-six-premiers-mois-apres-la-vente',
 'Les six premiers mois après la vente : l’ordre dans lequel décider',
 'Le capital est encaissé. Ce qui se joue maintenant n’est pas le choix d’un placement, mais l’ordre dans lequel prendre quatre décisions dont certaines se referment vite.',
 '## Le moment où rien ne presse, sauf ce qui presse

Une fois le prix encaissé, la tentation est double : ne rien faire, ou tout placer immédiatement. Les deux coûtent cher. Ne rien faire laisse dormir des sommes importantes pendant que l’inflation les grignote. Tout placer tout de suite conduit à construire une allocation avant d’avoir arrêté la structure de détention — et à la défaire ensuite, avec des frais à chaque étape.

Entre les deux, il existe un ordre.

## 1. Sécuriser, sans s’engager

La première étape prend quelques jours. Le capital va sur des supports liquides et sans risque de valorisation : comptes à terme échelonnés sur trois, six, douze et vingt-quatre mois, fonds monétaires, fonds en euros. Le rendement n’est pas l’objectif ; la disponibilité et l’absence de perte le sont.

Dans le même temps, on vérifie les délais encore ouverts : régimes d’exonération conditionnés à une date de liquidation de la retraite, obligation de remploi en cas d’apport-cession, option entre prélèvement forfaitaire et barème à la prochaine déclaration.

## 2. Établir le bilan patrimonial

C’est le document qui fonde tout le reste : patrimoine privé, société éventuelle, murs de l’officine, crédits en cours, régime matrimonial, situation des enfants, et surtout le **revenu net dont vous avez besoin chaque année**, impôts compris.

Sans ce chiffre, aucune allocation n’a de sens. Avec lui, la plupart des arbitrages se simplifient.

## 3. Arrêter la structure de détention

Détenir en direct, via une société à l’impôt sur les sociétés, au sein d’un contrat d’assurance-vie ou de capitalisation : ce choix détermine la fiscalité de vos revenus, votre liquidité et le coût de la transmission. Il se fait **avant** d’investir, parce qu’il est coûteux à défaire.

## 4. Déployer par poches

- une poche de **sécurité**, couvrant plusieurs années de dépenses ;
- une poche de **revenus**, qui remplace mois après mois celui de l’officine ;
- une poche de **croissance**, qui protège le capital de l’inflation sur dix ans et plus ;
- une poche **longue**, minoritaire et illiquide, pour une prime de rendement.

Chaque poche a son horizon, sa fiscalité et son enveloppe. L’allocation découle de cette répartition, et non l’inverse.

## Et la transmission ?

Elle vient ensuite, mais pas trop tard. Les abattements se reconstituent par périodes, la décote de la nue-propriété est d’autant plus forte que le donateur est jeune, et l’assurance-vie distingue les versements selon l’âge. Organiser la transmission à soixante ans ne coûte pas la même chose qu’à soixante-quinze.

> Un capital de cession ne se place pas comme une épargne mensuelle : il n’y aura pas de versement suivant pour corriger une erreur de départ.',
 'Cession', 'capitalisation.jpg', 5,
 true, CURRENT_DATE - 10,
 'Que faire dans les six mois qui suivent la vente de son officine : sécuriser, établir le bilan, choisir la structure, déployer par poches.',
 'après la vente de sa pharmacie, placer le produit de la cession, allocation par poches, bilan patrimonial pharmacien'),

-- -------------------------------------------------------------------------
('faut-il-conserver-les-murs-de-son-officine',
 'Faut-il conserver les murs de son officine ?',
 'Garder les murs procure un revenu indexé et un lien avec l’officine. Cela concentre aussi le patrimoine sur un seul bien, un seul locataire et une seule commune — au moment précis où la cession venait de le libérer.',
 '## Un bon actif, et un risque de concentration

Les murs d’une officine se défendent : emplacement commercial, locataire exerçant une activité réglementée, bail commercial indexé. Beaucoup de titulaires les conservent après avoir vendu le fonds, par attachement autant que par prudence.

Le raisonnement a ses limites. Ce bien représente souvent une part majeure des actifs. Son revenu dépend d’un locataire unique, dont la santé économique conditionne le loyer. Et sa valeur suit le sort de l’officine qu’il abrite : en cas de difficulté du repreneur, le revenu et la valeur baissent ensemble.

## La fiscalité des loyers n’est pas neutre

Perçus par une personne physique ou par une société civile à l’impôt sur le revenu, les loyers s’ajoutent à votre revenu imposable et supportent les prélèvements sociaux — souvent l’année même où votre tranche marginale est la plus élevée.

La détention par une société à l’impôt sur les sociétés change l’équation : elle permet d’amortir le bien et de capitaliser. Mais la plus-value de cession future se calcule alors sur une valeur nette comptable diminuée des amortissements, et la sortie des liquidités vers votre patrimoine privé est fiscalisée.

## Quatre scénarios, à chiffrer plutôt qu’à ressentir

### Conserver et louer au repreneur
Un revenu indexé, une valeur patrimoniale, un lien conservé. En contrepartie : concentration, fiscalité des loyers, gestion locative.

### Vendre en même temps que le fonds
Liquidité immédiate, diversification, négociation simplifiée pour le repreneur qui finance l’ensemble. En contrepartie : une plus-value immobilière, atténuée par les abattements pour durée de détention.

### Vendre plus tard
Le temps de trouver un acquéreur au bon prix, avec un revenu dans l’intervalle. Mais le marché est plus étroit qu’au moment de la cession du fonds.

### Démembrer ou transmettre
Une transmission à coût fiscal réduit, le maintien des revenus si vous conservez l’usufruit. Une opération irréversible, à préparer avec le notaire.

## Ce qu’il faut relire dans le bail

- la durée résiduelle et les échéances triennales ;
- l’indice de révision retenu et son historique ;
- la répartition des charges et des travaux ;
- les clauses de destination, de cession et de sous-location ;
- la solidité financière du repreneur et les garanties obtenues ;
- l’existence d’un droit de préférence au profit du locataire.

> Conserver les murs est une décision patrimoniale, pas un réflexe : elle doit se comparer, chiffres en main, au réinvestissement du produit de leur vente.',
 'Immobilier', 'facade-officine.jpg', 5,
 true, CURRENT_DATE - 3,
 'Conserver, vendre ou démembrer les murs de son officine après la cession du fonds : quatre scénarios et leur fiscalité.',
 'murs de pharmacie, vendre les murs officine, SCI murs commerciaux, bail commercial pharmacie')

ON CONFLICT (slug) DO NOTHING;
