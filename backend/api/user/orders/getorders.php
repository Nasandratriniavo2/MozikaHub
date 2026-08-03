<?php

/**
 * API : api/user/commande/getorders.php
 * Role : Recuperer toutes les commandes passees par l'utilisateur connecte.
 * Utilise pour le tableau de bord utilisateur.
 * Methode HTTP attendue : GET
 * Donnees a envoyer : aucune (il faut etre connecte)
 * Donnees renvoyees :
 *   - success : true
 *   - commandes : la liste des commandes de l'utilisateur, de la plus recente
 *     a la plus ancienne
 */

require_once __DIR__ . '/../../../config/cors.php';

// Cette API ne repond qu'aux requetes GET
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

// Il faut etre connecte pour voir ses commandes
if (empty($_SESSION['userId'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Non connecte']);
    exit;
}

$id_utilisateur = $_SESSION['userId'];

try {
    $sql = 'SELECT id_commande, date_commande, montant AS total, statut
            FROM Commande
            WHERE id_acheteur = ?
            ORDER BY date_commande DESC';

    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id_utilisateur]);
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
