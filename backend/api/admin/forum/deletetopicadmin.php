<?php

/**
 * API : api/admin/forum/deletetopicadmin.php
 * Role : Supprimer definitivement un sujet du forum non conforme, ainsi
 * que toutes les reponses (messages) qui lui sont associees.
 * Methode HTTP attendue : POST
 * Donnees a envoyer (en JSON) :
 *   - id_topic : identifiant du sujet a supprimer
 * Donnees renvoyees :
 *   - success : true si la suppression a reussi
 */

require_once __DIR__ . '/../../../config/cors.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

$ADMIN_ROLE_ID = 1;

if (empty($_SESSION['userId']) || ($_SESSION['role'] ?? null) != $ADMIN_ROLE_ID) {
    http_response_code(403);
    echo json_encode(['success' => false, 'error' => 'Acces reserve aux administrateurs']);
    exit;
}

$data    = json_decode(file_get_contents('php://input'), true);
$idTopic = $data['id_topic'] ?? null;

if (!$idTopic || !ctype_digit((string) $idTopic)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Identifiant du sujet manquant ou invalide']);
    exit;
}

try {
    $pdo->beginTransaction();

    // 1. Supprimer d'abord les reponses liees (contrainte de cle etrangere)
    $stmtMessages = $pdo->prepare('DELETE FROM Message WHERE id_topic = ?');
    $stmtMessages->execute([$idTopic]);

    // 2. Supprimer le sujet lui-meme
    $stmtTopic = $pdo->prepare('DELETE FROM Topic WHERE id_topic = ?');
    $stmtTopic->execute([$idTopic]);

    if ($stmtTopic->rowCount() === 0) {
        $pdo->rollBack();
        http_response_code(404);
        echo json_encode(['success' => false, 'error' => 'Sujet introuvable']);
        exit;
    }

    $pdo->commit();

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Sujet et reponses associees supprimes avec succes',
    ]);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
