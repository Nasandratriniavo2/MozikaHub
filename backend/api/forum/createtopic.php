<?php

/**
 * API : api/forum/createtopic.php
 * Role : Creer un nouveau sujet sur le forum.
 * Methode HTTP attendue : POST
 * Donnees (JSON) :
 *   - titre_topic  : obligatoire
 *   - id_categorie : optionnel
 */

require_once __DIR__ . '/../../config/cors.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

if (empty($_SESSION['userId'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Vous devez etre connecte pour creer un sujet']);
    exit;
}

$data         = json_decode(file_get_contents('php://input'), true);
$titre_topic  = trim($data['titre_topic'] ?? '');
$id_categorie = $data['id_categorie'] ?? null;
$id_createur  = $_SESSION['userId'];

if ($titre_topic === '') {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Le titre du sujet est obligatoire']);
    exit;
}

if ($id_categorie !== null && $id_categorie !== '' && !ctype_digit((string) $id_categorie)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Categorie invalide']);
    exit;
}

try {
    $sql = 'INSERT INTO Topic (titre_topic, id_createur, id_categorie, statut_topic)
            VALUES (?, ?, ?, \'actif\')';
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        $titre_topic,
        $id_createur,
        ($id_categorie !== null && $id_categorie !== '') ? (int) $id_categorie : null,
    ]);

    http_response_code(201);
    echo json_encode([
        'success'  => true,
        'message'  => 'Sujet cree avec succes !',
        'id_topic' => (int) $pdo->lastInsertId(),
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
