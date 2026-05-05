# MozikaHub — Backend PHP

## Structure des fichiers

```
backend/
├── config/
│   ├── db.php          ← Connexion PDO à MySQL
│   └── cors.php        ← Headers CORS + démarrage session
├── api/
│   ├── auth/
│   │   ├── signin.php  ← POST  /api/auth/signin.php
│   │   ├── signup.php  ← POST  /api/auth/signup.php
│   │   └── verify.php  ← GET   /api/auth/verify.php
│   ├── user/
│   │   ├── marketplace.php         ← POST /api/user/marketplace.php
│   │   ├── marketplace_filtre.php  ← POST /api/user/marketplace_filtre.php?id_categorie=X
│   │   └── addannonce.php          ← POST /api/user/addannonce.php  (multipart/form-data)
│   └── categories.php  ← GET   /api/categories.php
├── uploads/            ← Images uploadées (créé automatiquement)
└── .htaccess
```

## Installation

### 1. Placer les fichiers PHP
Copie le dossier `backend/` dans la racine de ton serveur Apache :
- **XAMPP** : `C:/xampp/htdocs/mozikahub/`
- **WAMP**  : `C:/wamp64/www/mozikahub/`
- **Linux** : `/var/www/html/mozikahub/`

### 2. Configurer la base de données
Modifie `config/db.php` avec tes identifiants MySQL.

### 3. Configurer le proxy Vite
Copie `frontend-updates/vite.config.ts` à la racine de ton projet React.
Adapte le `target` selon ton serveur :
- XAMPP par défaut : `http://localhost:80`
- Si tu utilises un port différent : `http://localhost:8080`

Le proxy fait en sorte que `/api/...` dans le front soit redirigé vers PHP
sans problème de CORS pendant le développement.

### 4. Mettre à jour les fichiers front
Remplace dans `src/` :
- `pages/SigninPage.tsx`  → avec `frontend-updates/SigninPage.tsx`
- `pages/SignupPage.tsx`  → avec `frontend-updates/SignupPage.tsx`
- `utils/ProtectedRoute.tsx` → avec `frontend-updates/ProtectedRoute.tsx`

## Changements vs Node.js

| Node.js (Express)                        | PHP                                      |
|------------------------------------------|------------------------------------------|
| `app.post('/api/auth/signin', ...)`      | `api/auth/signin.php`                    |
| `req.session.userId`                     | `$_SESSION['userId']`                    |
| `req.body`                               | `json_decode(file_get_contents('php://input'), true)` |
| `req.file.filename` (multer)             | `$_FILES['image']` + `move_uploaded_file()` |
| Route param `:id_categorie`              | Query string `?id_categorie=X`           |
| `credentials: 'include'` (fetch)         | Identique, cookie PHP géré par `session_start()` |

## Notes importantes

- Le filtre marketplace utilise un **query string** au lieu d'un paramètre de route :
  `POST /api/user/marketplace_filtre.php?id_categorie=2`
  → Adapte l'appel fetch dans ton `MarketplacePage.tsx` en conséquence.

- Les images uploadées sont dans le dossier `uploads/` à la racine du backend.
  L'URL dans `AnonceCard.tsx` reste `/uploads/nom_image` (géré par le proxy Vite).
