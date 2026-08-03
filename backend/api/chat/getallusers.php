<?php

/**
 * API : api/chat/getallusers.php
 * Role : Chercher un membre pour demarrer une toute nouvelle conversation privee.
 * Renvoie tous les utilisateurs, sauf soi-meme et les administrateurs.
 * Methode HTTP attendue : GET
 * Donnees a envoyer : aucune (il faut etre connecte)
 * Donnees renvoyees :
 *   - success : true
 *   - users : la liste des utilisateurs disponibles pour discuter
 */

require_once __DIR__ . '/../../config/cors.php';

// Cette API ne repond qu'aux requetes GET
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

// Il faut etre connecte pour voir la liste des membres
if (empty($_SESSION['userId'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Non connecte']);
    exit;
}

$my_id = $_SESSION['userId'];
$admin_role_id = 1; // Identifiant du role administrateur, a exclure de la liste

try {
    // On selectionne les utilisateurs qui ne sont ni moi-meme, ni des administrateurs
    $sql = 'SELECT id_utilisateur, email
            FROM Utilisateur
            WHERE id_utilisateur != ? AND id_role != ?
            ORDER BY email ASC';

    $stmt = $pdo->prepare($sql);
    $stmt->execute([$my_id, $admin_role_id]);
    $users = $stmt->fetchAll(PDO::FETCH_ASSOC);

    http_response_code(200);
    echo json_encode(['success' => true, 'users' => $users]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
