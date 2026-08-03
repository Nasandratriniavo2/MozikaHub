<?php

/**
 * Fichier : config/db.php
 * Role : Ouvrir une connexion vers la base de donnees MySQL avec PDO.
 * Ce fichier ne repond pas a une requete HTTP, il sert juste a preparer
 * la variable $pdo que les autres fichiers vont utiliser pour parler a la base.
 *
 * Ce fichier fournit :
 * - $pdo : l'objet de connexion a utiliser dans les autres fichiers.
 *
 * Si la connexion echoue, le script arrete tout et renvoie une erreur 500
 * au format JSON, pour rester coherent avec le reste de l'API.
 */

// Informations de connexion a la base de donnees
// A adapter selon l'environnement (local, serveur de test, production)
$host = 'localhost';
$db   = 'MozikaHub';
$user = 'root';
$pass = 'n';
$charset = 'utf8mb4';

// Chaine de connexion PDO (DSN)
$dsn = "mysql:host=$host;dbname=$db;charset=$charset";

// Options de PDO :
// - les erreurs deviennent des exceptions PHP (plus facile a gerer avec try/catch)
// - chaque ligne retournee est un tableau associatif (avec les noms de colonnes)
// - les vraies requetes preparees sont utilisees (plus sur contre les injections SQL)
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

// On essaie de se connecter a la base de donnees
try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (PDOException $e) {
    // Si la connexion echoue, on previent le client avec un code 500
    // et un message JSON, comme pour toutes les autres erreurs de l'API
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error'   => 'Connexion a la base de donnees echouee : ' . $e->getMessage(),
    ]);
    exit;
}
