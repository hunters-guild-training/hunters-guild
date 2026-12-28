# Fiche de décision : votre job de qualité

Vous allez obtenir un fichier de pipeline (un `.yml` pour GitHub Actions). Sa syntaxe est très particulière : **une IA l'écrira**. Votre travail est ailleurs : **décider** ce que le job doit faire, puis **vérifier** ce que l'IA a produit.

Le squelette fourni contient cinq blancs (`???`). Pour chacun, voici les possibilités. Choisissez, et **notez pourquoi**.

---

## 1. Quand le job se lance-t-il ? (`on:`)

| Possibilité | Ce que ça fait | À se demander |
|---|---|---|
| `pull_request` | À chaque PR vers `main` | On est prévenu **avant** la fusion. Combien de minutes à chaque push ? |
| `push` sur `main` | Après chaque fusion | Trop tard pour bloquer. Utile pour garder une trace |
| `workflow_dispatch` | Au clic, à la main | Personne ne le lance par oubli |
| `schedule` (cron) | À heure fixe, la nuit par exemple | Adapté aux contrôles longs, pas à un retour rapide |

Les possibilités se combinent. Les PR venant d'un **fork** n'ont pas accès aux secrets (voir le choix 4).

## 2. Quelle version de Java ?

- La lire dans le `pom.xml` (propriété `java.version`). **Ne la devinez pas.**
- Une version différente de celle du projet peut faire échouer le build en CI alors qu'il passe chez vous.

## 3. Quelle commande ?

| Possibilité | Ce que ça vérifie |
|---|---|
| `./mvnw -B compile` | Le code compile |
| `./mvnw -B verify` | Il compile **et** les tests unitaires passent |
| `./mvnw -B verify` suivi de l'analyse Sonar | Les tests, puis l'analyse statique |

**Règle d'or : la commande doit d'abord réussir chez vous**, dans Git Bash. Si elle échoue en local, elle échouera en CI.

## 4. Où est le mot de passe d'administration de Sonar ?

- **Jamais dans le fichier.** Un fichier de pipeline est public sur un dépôt public.
- Mots de passe et jetons vont dans les secrets du dépôt (*Settings → Secrets and variables → Actions*). Le fichier ne contient que le **nom** du secret. Ici, le job génère lui-même son jeton Sonar : le secret à créer s'appelle `SONAR_ADMIN_PASSWORD` (12 caractères minimum).

## 5. Que se passe-t-il si le gate est rouge ?

| Possibilité | Effet |
|---|---|
| Le job **échoue** | La PR est marquée en échec : le gate bloque |
| Le job **avertit** seulement | Le job reste vert, le rouge se voit dans le rapport |

À vous de justifier : qui est gêné ? que se passe-t-il si on bloque trop, ou trop peu ?

---

## Demander le `.yml` à l'IA

Un bon prompt contient :
1. **Le contexte** : projet Spring Boot, Maven (wrapper `./mvnw`), dépôt GitHub.
2. **L'objectif** : un workflow qui construit le projet, lance les tests et l'analyse Sonar.
3. **Vos cinq décisions**, chiffrées (déclencheur, version de Java, commande, nom du secret, comportement si le gate est rouge).
4. **Les contraintes** : aucun secret en clair, un seul fichier, un commentaire sur chaque ligne.
5. **Le squelette**, à compléter.
6. **Une demande d'explication** de chaque étape.

## Vérifier avant d'envoyer

- [ ] Je sais expliquer **chaque ligne**.
- [ ] La version de Java est celle du `pom.xml`.
- [ ] La commande réussit **en local**.
- [ ] Les actions utilisées existent bien, dans une version qui existe.
- [ ] Aucun jeton ni mot de passe dans le fichier.
- [ ] Rien ne **masque un échec** (`continue-on-error`, une étape commentée…).
