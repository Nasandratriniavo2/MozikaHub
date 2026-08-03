# MozikaHub — Backend PHP

## Structure des fichiers

```
backend/
├── config/
│   ├── db.php              ← Connexion PDO à MySQL
│   ├── cors.php            ← Headers CORS + démarrage session
│   └── session_handler.php ← Sessions stockées en base MySQL
├── api/
│   ├── auth/
│   │   ├── signin.php
│   │   ├── signup.php
│   │   ├── logout.php
│   │   ├── verify.php
│   │   ├── forgotpassword.php
│   │   └── resetpassword.php
│   ├── admin/
│   │   ├── orders/
│   │   │   ├── getorders.php
│   │   │   └── updatestatus.php
│   │   ├── users/
│   │   │   ├── getusers.php
│   │   │   ├── getroles.php
│   │   │   ├── updateuserstatus.php
│   │   │   ├── updateuserrole.php
│   │   │   └── resetuserpassword.php
│   │   ├── courses/
│   │   │   ├── getcoursesadmin.php
│   │   │   ├── deletecourse.php
│   │   │   └── deletecategory.php
│   │   ├── marketplace/
│   │   │   ├── getannoncesadmin.php
│   │   │   ├── updateannoncestatus.php
│   │   │   └── deleteannonceadmin.php
│   │   └── forum/
│   │       ├── gettopicsadmin.php
│   │       ├── updatetopicstatus.php
│   │       ├── deletetopicadmin.php
│   │       ├── getsignalements.php
│   │       └── traitersignalement.php
│   ├── user/
│   │   ├── marketplace/
│   │   │   ├── marketplace.php
│   │   │   ├── marketplace_filtre.php
│   │   │   └── addannonce.php
│   │   ├── cart/
│   │   │   ├── getcart.php
│   │   │   ├── addtocart.php
│   │   │   └── removefromcart.php
│   │   └── orders/
│   │       ├── getorders.php
│   │       ├── validercommande.php
│   │       └── confirm_delivery.php
│   ├── forum/
│   │   ├── gettopics.php
│   │   ├── createtopic.php
│   │   ├── getmessages.php
│   │   ├── sendmessage.php
│   │   └── signalermessage.php
│   ├── chat/
│   │   ├── getcontacts.php
│   │   ├── getallusers.php
│   │   ├── getconversation.php
│   │   └── sendprivate.php
│   ├── learning/
│   │   ├── getcourses.php
│   │   ├── getprofile.php
│   │   └── validatecourse.php
│   └── categories.php
├── uploads/                ← Images uploadées (créé automatiquement)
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

### 3. Proxy Vite
Dans `vite.config.js` (ou `.ts`), configure le proxy vers ton serveur PHP pour que les appels `/api/...` soient redirigés sans CORS en développement.

### 4. Frontend
Le frontend est en JavaScript (`.jsx` / `.js`). Les appels `fetch` pointent vers les chemins ci-dessus.
