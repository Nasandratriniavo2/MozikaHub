<?php

/**
 * API : api/admin/deletecourse.php
 * Role : Supprimer un cours et toutes ses lecons associees.
 * Methode HTTP attendue : POST
 * Donnees a envoyer (JSON) :
 *   - id_cours : identifiant du cours a supprimer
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

$data = json_decode(file_get_contents('php://input'), true);
$id_cours = $data['id_cours'] ?? null;

if (!$id_cours || !ctype_digit((string) $id_cours)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Identifiant du cours manquant ou invalide']);
    exit;
}

try {
    $pdo->beginTransaction();

    // 1. Supprimer d'abord les lecons liees (contrainte de cle etrangere)
    $stmtLecons = $pdo->prepare('DELETE FROM Lecon WHERE id_cours = ?');
    $stmtLecons->execute([$id_cours]);

    // 2. Supprimer le cours
    $stmtCours = $pdo->prepare('DELETE FROM Cours WHERE id_cours = ?');
    $stmtCours->execute([$id_cours]);

    if ($stmtCours->rowCount() === 0) {
        $pdo->rollBack();
        http_response_code(404);
        echo json_encode(['success' => false, 'error' => 'Cours introuvable']);
        exit;
    }

    $pdo->commit();

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Cours et lecons associees supprimes avec succes',
    ]);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
