<?php

/**
 * API : api/user/panier/getcart.php
 * Role : Recuperer tous les instruments que l'utilisateur connecte a mis
 * dans son panier.
 * Methode HTTP attendue : GET
 * Donnees a envoyer : aucune (il faut etre connecte)
 * Donnees renvoyees :
 *   - success : true
 *   - panier : la liste des articles presents dans le panier
 */

require_once __DIR__ . '/../../../config/cors.php';

// Cette API ne repond qu'aux requetes GET
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

// Il faut etre connecte pour voir son panier
if (empty($_SESSION['userId'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Non connecte']);
    exit;
}

$id_utilisateur = $_SESSION['userId'];

try {
    $sql = 'SELECT p.id_panier, a.id_annonce, a.titre, a.prix, a.image, a.description
            FROM Panier p
            JOIN Annonce a ON p.id_annonce = a.id_annonce
            WHERE p.id_utilisateur = ?';

    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id_utilisateur]);
    $liste_panier = $stmt->fetchAll();

    http_response_code(200);
    echo json_encode(['success' => true, 'panier' => $liste_panier]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur lors de la recuperation du panier : ' . $e->getMessage()]);
}
