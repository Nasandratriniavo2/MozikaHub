<?php

/**
 * API : api/admin/getorders.php
 * Role : Permettre a un administrateur de voir la liste de toutes les
 * commandes passees sur le site, tous utilisateurs confondus.
 * Methode HTTP attendue : GET
 * Donnees a envoyer : aucune (il faut etre connecte en tant qu'administrateur)
 * Donnees renvoyees :
 *   - success : true
 *   - commandes : la liste de toutes les commandes avec l'email de l'acheteur
 */

require_once __DIR__ . '/../../../config/cors.php';

// Cette API ne repond qu'aux requetes GET
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

// Identifiant du role administrateur dans la table Utilisateur
$ADMIN_ROLE_ID = 1;

// Seul un administrateur connecte peut consulter toutes les commandes
if (empty($_SESSION['userId']) || ($_SESSION['role'] ?? null) != $ADMIN_ROLE_ID) {
    http_response_code(403);
    echo json_encode(['success' => false, 'error' => 'Acces reserve aux administrateurs']);
    exit;
}

try {
    $query = 'SELECT
                c.id_commande,
                c.date_commande,
                c.statut,
                u.email
              FROM Commande c
              JOIN Utilisateur u ON c.id_acheteur = u.id_utilisateur
              ORDER BY c.date_commande DESC';

    $stmt = $pdo->prepare($query);
    $stmt->execute();
    $commandes = $stmt->fetchAll();

    http_response_code(200);
    echo json_encode([
        'success'   => true,
        'commandes' => $commandes,
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
