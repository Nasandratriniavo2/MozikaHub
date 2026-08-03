<?php

/**
 * API : api/categories.php
 * Role : Renvoyer la liste de toutes les categories d'instruments disponibles.
 * Methode HTTP attendue : GET
 * Donnees a envoyer : aucune
 * Donnees renvoyees :
 *   - success : true
 *   - categories : la liste des categories (peut etre vide)
 */

require_once __DIR__ . '/../config/cors.php';

// Cette API ne repond qu'aux requetes GET
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

try {
    $stmt = $pdo->query('SELECT * FROM Categorie');
    $categories = $stmt->fetchAll();

    // Une liste vide n'est pas une erreur : on renvoie simplement un tableau vide
    http_response_code(200);
    echo json_encode([
        'success'    => true,
        'categories' => $categories,
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
