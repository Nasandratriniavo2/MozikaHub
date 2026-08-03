<?php

/**
 * API : api/forum/sendmessage.php
 * Role : Publier une reponse dans un sujet du forum.
 * Refuse si le sujet est verrouille.
 * Methode HTTP attendue : POST
 * Donnees (JSON) : id_topic, contenu
 */

require_once __DIR__ . '/../../config/cors.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

if (empty($_SESSION['userId'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Vous devez etre connecte pour repondre']);
    exit;
}

$data          = json_decode(file_get_contents('php://input'), true);
$id_topic      = $data['id_topic'] ?? null;
$contenu       = trim($data['contenu'] ?? '');
$id_expediteur = $_SESSION['userId'];

if (!$id_topic || $contenu === '') {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Donnees incompletes']);
    exit;
}

try {
    // Verifier que le sujet existe et n'est pas verrouille
    $stmtTopic = $pdo->prepare('SELECT id_topic, statut_topic FROM Topic WHERE id_topic = ?');
    $stmtTopic->execute([$id_topic]);
    $topic = $stmtTopic->fetch();

    if (!$topic) {
        http_response_code(404);
        echo json_encode(['success' => false, 'error' => 'Sujet introuvable']);
        exit;
    }

    if ($topic['statut_topic'] === 'verrouille') {
        http_response_code(403);
        echo json_encode([
            'success' => false,
            'error'   => 'Ce sujet est verrouille. Les nouvelles reponses ne sont plus acceptees.',
        ]);
        exit;
    }

    $sql = 'INSERT INTO Message (id_topic, id_expediteur, contenu) VALUES (?, ?, ?)';
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id_topic, $id_expediteur, $contenu]);

    http_response_code(201);
    echo json_encode(['success' => true, 'message' => 'Message publie sur le forum !']);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
