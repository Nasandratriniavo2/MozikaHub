<?php

/**
 * Fichier : config/cors.php
 * Role : Preparer chaque requete API avant de l'executer.
 * Ce fichier ne repond pas directement a une requete metier, il est inclus
 * en premiere ligne par tous les fichiers du dossier api/.
 *
 * Ce que fait ce fichier, dans l'ordre :
 * 1. Autoriser le front-end (React) a appeler l'API depuis un autre port (CORS).
 * 2. Repondre tout de suite aux requetes de pre-verification du navigateur (OPTIONS).
 * 3. Se connecter a la base de donnees (via config/db.php).
 * 4. Brancher la gestion des sessions sur la base de donnees plutot que sur des
 *    fichiers, pour que la connexion utilisateur fonctionne correctement.
 * 5. Demarrer la session PHP de maniere securisee.
 * 6. Si une session est active, verifier que le compte est toujours actif
 *    (non suspendu / non banni) ; sinon invalider la session.
 */

// Adresse du front-end autorisee a appeler l'API pendant le developpement
$allowed_origin = 'http://localhost:5173';
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

// On autorise seulement l'origine attendue, pas n'importe quel site
if ($origin === $allowed_origin) {
    header("Access-Control-Allow-Origin: $allowed_origin");
}

header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=UTF-8');

// Le navigateur envoie une requete OPTIONS avant certaines requetes (preflight).
// On y repond tout de suite, avant de toucher a la session ou a la base de donnees.
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// On charge la connexion a la base de donnees (fournit la variable $pdo)
require_once __DIR__ . '/db.php';

// On charge la classe qui sait lire/ecrire les sessions dans la base de donnees
require_once __DIR__ . '/session_handler.php';

// On relie cette classe au systeme de session de PHP
$handler = new MySqlSessionHandler($pdo);
session_set_save_handler($handler, true);

// On force l'ecriture de la session en base avant la fin complete du script
register_shutdown_function('session_write_close');

// On demarre la session seulement si elle n'est pas deja active
if (session_status() === PHP_SESSION_NONE) {
    session_start([
        'cookie_lifetime' => 86400,
        'cookie_secure'   => false, // Mettre a true si le site tourne en HTTPS
        'cookie_httponly' => true,
        'cookie_samesite' => 'Lax',
    ]);
}

// Si une session utilisateur est presente, on verifie que le compte est actif.
// Un admin a pu suspendre ou bannir le compte pendant que la session etait ouverte.
// On invalide la session sans interrompre les routes publiques (categories, etc.).
if (!empty($_SESSION['userId'])) {
    try {
        $stmtStatut = $pdo->prepare('SELECT statut_compte, id_role FROM Utilisateur WHERE id_utilisateur = ?');
        $stmtStatut->execute([$_SESSION['userId']]);
        $rowStatut = $stmtStatut->fetch();

        if (!$rowStatut || $rowStatut['statut_compte'] !== 'actif') {
            // Vider les variables de session
            $_SESSION = [];

            // Effacer le cookie de session cote navigateur
            if (ini_get('session.use_cookies')) {
                $params = session_get_cookie_params();
                setcookie(
                    session_name(),
                    '',
                    time() - 42000,
                    $params['path'],
                    $params['domain'],
                    $params['secure'],
                    $params['httponly']
                );
            }

            // Detruire la session cote serveur
            session_destroy();

            // Redemarrer une session vide pour le reste de la requete
            if (session_status() === PHP_SESSION_NONE) {
                session_start([
                    'cookie_lifetime' => 86400,
                    'cookie_secure'   => false,
                    'cookie_httponly' => true,
                    'cookie_samesite' => 'Lax',
                ]);
            }
        } else {
            // Synchroniser le role (au cas ou un admin l'a change)
            $_SESSION['role'] = $rowStatut['id_role'];
        }
    } catch (PDOException $e) {
        // En cas d'erreur SQL, on laisse passer pour ne pas bloquer toute l'API
    }
}
