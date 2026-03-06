# BIBLIO Frontend - Angular 17

## Application web de gestion de bibliothèque en ligne

### Stack Technique
- **Framework** : Angular 17 (Standalone Components)
- **Styles** : CSS pur avec variables CSS (dark theme)
- **Auth** : JWT avec intercepteur HTTP
- **Fonts** : Playfair Display + DM Sans

---

## Structure du projet

```
src/app/
├── core/
│   ├── guards/
│   │   └── auth.guard.ts        # authGuard + adminGuard
│   ├── interceptors/
│   │   └── jwt.interceptor.ts   # Injection token JWT
│   └── services/
│       ├── auth.service.ts      # Login, Register, Logout
│       ├── book.service.ts      # CRUD livres
│       ├── borrow.service.ts    # Gestion emprunts
│       ├── user.service.ts      # Gestion membres
│       └── dashboard.service.ts # Statistiques
├── shared/
│   ├── components/
│   │   └── navbar/              # Barre de navigation responsive
│   └── models/
│       └── models.ts            # Interfaces TypeScript
└── features/
    ├── auth/
    │   ├── login/               # Page de connexion
    │   └── register/            # Page d'inscription
    ├── books/
    │   ├── list/                # Catalogue avec recherche
    │   ├── detail/              # Détail + formulaire d'emprunt
    │   └── form/                # Ajout / Modification (Admin)
    ├── borrows/
    │   ├── my-borrows.component # Mes emprunts (Membre)
    │   └── all-borrows.component# Tous les emprunts (Admin)
    ├── dashboard/               # Tableau de bord (Admin)
    ├── profile/                 # Mon profil
    └── admin/                   # Gestion des membres (Admin)
```

---

## Installation & Démarrage

### Prérequis
- Node.js >= 18
- Angular CLI >= 17

```bash
# Installer Angular CLI
npm install -g @angular/cli

# Installer les dépendances
npm install

# Lancer en développement
ng serve
```

L'application sera accessible sur : **http://localhost:4200**

---

## Fonctionnalités par rôle

### Membre
| Route | Description |
|-------|-------------|
| `/books` | Parcourir le catalogue, rechercher |
| `/books/:id` | Voir le détail d'un livre, emprunter |
| `/borrows` | Voir ses emprunts, retourner, prolonger |
| `/profile` | Modifier son profil |

### Admin (Bibliothécaire)
| Route | Description |
|-------|-------------|
| `/dashboard` | Statistiques globales, retardataires |
| `/books/new` | Ajouter un livre |
| `/books/:id/edit` | Modifier un livre |
| `/borrows/all` | Voir et gérer tous les emprunts |
| `/admin/users` | Gérer les membres |

---

## Configuration API

L'URL de l'API Spring Boot est définie dans chaque service :
```
http://localhost:8080
```

Pour changer l'URL, modifier les services dans `src/app/core/services/`.

---

## Design

- **Thème** : Dark mode professionnel (fond #0f1117)
- **Couleur accent** : Bleu royal (#4f7ef8)
- **Police principale** : DM Sans
- **Police titres** : Playfair Display (serif élégant)
- **Responsive** : Mobile-first, grilles adaptatives
