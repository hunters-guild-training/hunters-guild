# La Guilde des Traqueurs

Application Angular de gestion de guilde médiévale dark fantasy, inspirée de l'univers de The Witcher.

## Vue d'ensemble

Cette application permet de gérer une guilde d'aventuriers avec les fonctionnalités suivantes :
- Gestion des aventuriers (création, modification, suppression)
- Gestion des quêtes
- Assignation de quêtes aux aventuriers
- Système d'authentification avec rôles USER/ADMIN
- Interface dark fantasy immersive

## Architecture technique

### Stack technologique
- **Framework** : Angular 21 (Standalone Components)
- **Langage** : TypeScript
- **Styling** : CSS custom avec thème dark fantasy
- **Backend** : Spring Boot REST API (à connecter)

### Structure du projet

```
src/
├── components/          # Composants de l'application
│   ├── admin/          # Page d'administration
│   ├── dashboard/      # Tableau de bord
│   ├── hunters/        # Gestion des aventuriers
│   ├── layout/         # Layout principal avec sidebar
│   ├── login/          # Page de connexion
│   └── quests/         # Gestion des quêtes
├── guards/             # Guards de routing (auth, admin)
├── interceptors/       # HTTP interceptors (auth)
├── models/             # Interfaces TypeScript
├── services/           # Services Angular (API calls)
├── app.routes.ts       # Configuration du routing
└── main.ts             # Point d'entrée de l'application
```

## Configuration du backend

L'application est configurée pour se connecter à une API Spring Boot sur `http://localhost:8080`.

### Endpoints attendus

**Authentication**
- `POST /api/auth/login` - Connexion utilisateur

**Hunters**
- `GET /api/hunters` - Liste tous les aventuriers
- `GET /api/hunters/{id}` - Détail d'un aventurier
- `POST /api/hunters` - Créer un aventurier
- `PUT /api/hunters/{id}` - Mettre à jour un aventurier
- `DELETE /api/hunters/{id}` - Supprimer un aventurier (Admin uniquement)
- `POST /api/hunters/{hunterId}/assign-quest/{questId}` - Assigner une quête
- `POST /api/hunters/{hunterId}/unassign-quest` - Retirer une quête

**Quests**
- `GET /api/quests` - Liste toutes les quêtes
- `GET /api/quests/available` - Liste les quêtes disponibles
- `GET /api/quests/{id}` - Détail d'une quête
- `POST /api/quests` - Créer une quête
- `PUT /api/quests/{id}` - Mettre à jour une quête
- `DELETE /api/quests/{id}` - Supprimer une quête

### Format des données

**Hunter**
```json
{
  "id": 1,
  "name": "Geralt de Riv",
  "hunterClass": "WARRIOR",
  "level": 10,
  "status": "AVAILABLE",
  "stats": {
    "strength": 85,
    "agility": 70,
    "intelligence": 60,
    "mana": 40
  },
  "currentQuestId": null
}
```

**Quest**
```json
{
  "id": 1,
  "title": "Chasse au Griffon",
  "description": "Éliminer le griffon qui terrorise les villages",
  "difficulty": "HARD",
  "reward": 500,
  "assignedHunterId": null
}
```

**Login Response**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "username": "geralt",
  "role": "USER"
}
```

## Gestion des rôles

### USER
- Consultation de tous les aventuriers et quêtes
- Création et modification d'aventuriers
- Assignation de quêtes aux aventuriers

### ADMIN
- Toutes les permissions USER
- Suppression d'aventuriers
- Accès à la page d'administration

## Design et thème

### Palette de couleurs
- **Background** : Noir / Gris anthracite
- **Accent** : Rouge sombre (#8b0000)
- **Highlights** : Or vieilli (#d4af37)
- **Texte** : Gris clair / Blanc cassé

### Typographie
- **Titres** : Cinzel (serif médiéval)
- **Corps de texte** : System fonts (sans-serif moderne)

### Ambiance visuelle
L'interface évoque une guilde de mercenaires médiévale avec :
- Tableaux de contrats stylisés
- Cartes d'aventuriers au design sobre
- Icônes thématiques (épées, grimoires, parchemins)
- Animations subtiles au survol

## Développement

### Installation
```bash
npm install
```

### Développement local
```bash
npm run start
```
L'application sera accessible sur `http://localhost:4200`

### Build de production
```bash
npm run build
```
Les fichiers compilés seront dans le dossier `dist/demo`

## Points d'attention pour l'intégration

1. **CORS** : Assurez-vous que votre backend Spring Boot autorise les requêtes depuis `http://localhost:4200`

2. **JWT** : Le token JWT est automatiquement ajouté aux headers de toutes les requêtes HTTP via l'interceptor

3. **Statuts des aventuriers** :
   - `AVAILABLE` : Disponible pour une quête
   - `BUSY` : En mission
   - `INJURED` : Au repos

4. **Classes d'aventuriers** :
   - `WARRIOR` : Guerrier
   - `MAGE` : Mage
   - `ROGUE` : Voleur
   - `RANGER` : Rôdeur

5. **Difficultés des quêtes** :
   - `EASY` : Facile
   - `MEDIUM` : Moyenne
   - `HARD` : Difficile
   - `LEGENDARY` : Légendaire

## Interface utilisateur

### Pages principales

1. **Login** : Page d'authentification avec formulaire sobre
2. **Dashboard** : Vue d'ensemble avec statistiques de la guilde
3. **Aventuriers** : Liste et gestion des membres de la guilde
4. **Quêtes** : Tableau des contrats disponibles
5. **Administration** : Espace réservé aux admins

### Fonctionnalités clés

- Navigation fluide avec sidebar fixe
- Filtrage par statut et classe
- Assignation de quêtes en modal
- Fiches détaillées des aventuriers
- Formulaires de création/édition intuitifs
- Confirmations pour les actions critiques

## Bonnes pratiques

- L'application utilise des **Standalone Components** (Angular moderne)
- Architecture modulaire avec séparation claire des responsabilités
- Services injectables pour la logique métier
- Guards pour la sécurisation des routes
- Signals Angular pour la réactivité
- TypeScript strict pour la sécurité du typage

## Support et documentation

Pour toute question sur l'intégration avec votre backend Spring Boot, référez-vous à la structure des modèles dans `src/models/`.

L'application est prête à être connectée à votre API REST Spring Boot. Assurez-vous simplement que les endpoints correspondent aux URLs configurées dans les services.
