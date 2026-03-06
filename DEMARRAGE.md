# 🚀 Guide de Démarrage - BIBLIO Fullstack

## Prérequis
- Java 17+
- Maven 3.8+
- Node.js 18+
- Angular CLI 17 : `npm install -g @angular/cli`
- PostgreSQL 14+

---

## 1️⃣ Configurer la Base de Données PostgreSQL

```sql
-- Créer la base de données
CREATE DATABASE biblio_db;
```

Puis exécuter le script SQL du document de conception pour créer les tables :
```sql
CREATE TABLE roles ( id SERIAL PRIMARY KEY, nom VARCHAR(50) UNIQUE NOT NULL );
CREATE TABLE users ( id SERIAL PRIMARY KEY, nom VARCHAR(100) NOT NULL, email VARCHAR(120) UNIQUE NOT NULL, password VARCHAR(255) NOT NULL, date_inscription TIMESTAMP DEFAULT CURRENT_TIMESTAMP, role_id INT NOT NULL, CONSTRAINT fk_user_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE RESTRICT );
CREATE TABLE books ( id SERIAL PRIMARY KEY, titre VARCHAR(200) NOT NULL, auteur VARCHAR(150) NOT NULL, categorie VARCHAR(100), isbn VARCHAR(20) UNIQUE, description TEXT, quantite INT NOT NULL CHECK (quantite >= 0), disponible BOOLEAN DEFAULT TRUE, date_ajout TIMESTAMP DEFAULT CURRENT_TIMESTAMP );
CREATE TABLE borrows ( id SERIAL PRIMARY KEY, date_emprunt DATE NOT NULL, date_retour_prevue DATE NOT NULL, date_retour_reelle DATE, statut VARCHAR(50) NOT NULL, penalite DECIMAL(10,2) DEFAULT 0, user_id INT NOT NULL, book_id INT NOT NULL, CONSTRAINT fk_borrow_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE, CONSTRAINT fk_borrow_book FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE );
```

---

## 2️⃣ Démarrer le Backend Spring Boot

```bash
cd biblio-backend

# Modifier le mot de passe PostgreSQL dans :
# src/main/resources/application.properties
# Ligne : spring.datasource.password=yourpassword

mvn spring-boot:run
```

✅ Backend disponible sur **http://localhost:8080**
📖 Swagger UI : **http://localhost:8080/swagger-ui.html**

### Compte administrateur créé automatiquement :
| Email | Mot de passe |
|-------|-------------|
| admin@biblio.com | Admin@123 |

---

## 3️⃣ Démarrer le Frontend Angular

```bash
cd biblio-frontend

npm install
ng serve
```

✅ Frontend disponible sur **http://localhost:4200**

---

## 🔗 Connexion Backend ↔ Frontend

| Ce qui est configuré | Valeur |
|---------------------|--------|
| URL Backend (frontend) | `http://localhost:8080/api` |
| CORS autorisé (backend) | `http://localhost:4200` |
| Méthode d'auth | JWT Bearer Token |
| Stockage du token | localStorage (`biblio_user`) |

### Flux d'authentification :
1. L'utilisateur se connecte via `/auth/login`
2. Le backend renvoie un **token JWT**
3. Le token est stocké dans `localStorage`
4. Chaque requête HTTP inclut automatiquement `Authorization: Bearer <token>` (via JwtInterceptor)
5. Si le token expire (401), l'utilisateur est redirigé vers `/auth/login` (via ErrorInterceptor)

---

## 📋 Endpoints API principaux

| Méthode | Endpoint | Accès |
|---------|----------|-------|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/books | Public |
| GET | /api/books/search?keyword= | Public |
| POST | /api/books | ADMIN |
| PUT | /api/books/{id} | ADMIN |
| DELETE | /api/books/{id} | ADMIN |
| GET | /api/borrows/mes-emprunts | Authentifié |
| POST | /api/borrows | Authentifié |
| PUT | /api/borrows/{id}/retourner | Authentifié |
| PUT | /api/borrows/{id}/prolonger | Authentifié |
| GET | /api/borrows | ADMIN |
| GET | /api/borrows/retardataires | ADMIN |
| GET | /api/users/me | Authentifié |
| PUT | /api/users/me | Authentifié |
| GET | /api/users | ADMIN |
| DELETE | /api/users/{id} | ADMIN |
| GET | /api/dashboard | ADMIN |

---

## ⚠️ Problèmes courants

### "CORS error" dans la console Angular
→ Vérifier que le backend tourne sur le port **8080** et que CORS est configuré pour `http://localhost:4200`

### "401 Unauthorized" sur toutes les requêtes
→ Le token JWT a expiré. Se déconnecter et se reconnecter.

### "403 Forbidden" sur une action admin
→ L'utilisateur connecté n'a pas le rôle ADMIN.

### PostgreSQL connection refused
→ Vérifier que PostgreSQL tourne et que le mot de passe dans `application.properties` est correct.
