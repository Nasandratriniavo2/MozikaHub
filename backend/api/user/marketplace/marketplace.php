<?php

/**
 * API : api/user/marketplace.php
 * Role : Recuperer toutes les annonces disponibles a la vente, pour la
 * page principale de la marketplace.
 * Methode HTTP attendue : POST
 * Donnees a envoyer : aucune
 * Donnees renvoyees :
 *   - success : true
 *   - annonce : la liste des annonces disponibles (peut etre vide)
 */

require_once __DIR__ . '/../../../config/cors.php';

// Cette API ne repond qu'aux requetes POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

try {
    $stmt = $pdo->query("SELECT * FROM Annonce WHERE statut_annonce = 'disponible'");
    $annonces = $stmt->fetchAll();

    http_response_code(200);
    echo json_encode(['success' => true, 'annonce' => $annonces]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
