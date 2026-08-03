<?php

/**
 * API : api/user/marketplace_filtre.php
 * Role : Recuperer uniquement les annonces disponibles d'une seule categorie, 
 * pour eviter d'afficher les articles deja reserves ou dans un panier.
 * Methode HTTP attendue : POST
 * Parametres a envoyer (dans l'URL) :
 *   - id_categorie : l'identifiant de la categorie a filtrer
 *     Exemple : /api/user/marketplace_filtre.php?id_categorie=2
 * Donnees renvoyees :
 *   - success : true
 *   - annonce : la liste des annonces disponibles de cette categorie (peut etre vide)
 */

require_once __DIR__ . '/../../../config/cors.php';

// Cette API ne repond qu'aux requetes POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

$idCategorie = $_GET['id_categorie'] ?? null;

// On verifie que l'identifiant de categorie est present et qu'il s'agit bien d'un nombre
if (!$idCategorie || !ctype_digit((string) $idCategorie)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'id_categorie manquant ou invalide']);
    exit;
}

try {
    // On recupere uniquement les annonces de la categorie qui sont disponibles
    $stmt = $pdo->prepare("SELECT * FROM Annonce WHERE id_categorie = ? AND statut_annonce = 'disponible'");
    $stmt->execute([$idCategorie]);
    $annonces = $stmt->fetchAll();

    http_response_code(200);
    echo json_encode(['success' => true, 'annonce' => $annonces]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}