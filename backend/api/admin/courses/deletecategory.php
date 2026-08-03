<?php

/**
 * API : api/admin/deletecategory.php
 * Role : Supprimer une categorie de cours/instruments.
 * Refuse la suppression si des cours ou des annonces y sont encore rattaches.
 * Methode HTTP attendue : POST
 * Donnees a envoyer (JSON) :
 *   - id_categorie : identifiant de la categorie a supprimer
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
$id_categorie = $data['id_categorie'] ?? null;

if (!$id_categorie || !ctype_digit((string) $id_categorie)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Identifiant de categorie manquant ou invalide']);
    exit;
}

try {
    // Verifier qu'aucun cours n'utilise cette categorie
    $stmtCours = $pdo->prepare('SELECT COUNT(*) FROM Cours WHERE id_categorie = ?');
    $stmtCours->execute([$id_categorie]);
    $nbCours = (int) $stmtCours->fetchColumn();

    if ($nbCours > 0) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'error'   => "Impossible de supprimer : $nbCours cours encore rattache(s) a cette categorie",
        ]);
        exit;
    }

    // Verifier qu'aucune annonce n'utilise cette categorie
    $stmtAnnonces = $pdo->prepare('SELECT COUNT(*) FROM Annonce WHERE id_categorie = ?');
    $stmtAnnonces->execute([$id_categorie]);
    $nbAnnonces = (int) $stmtAnnonces->fetchColumn();

    if ($nbAnnonces > 0) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'error'   => "Impossible de supprimer : $nbAnnonces annonce(s) encore rattachee(s) a cette categorie",
        ]);
        exit;
    }

    $stmt = $pdo->prepare('DELETE FROM Categorie WHERE id_categorie = ?');
    $stmt->execute([$id_categorie]);

    if ($stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(['success' => false, 'error' => 'Categorie introuvable']);
        exit;
    }

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Categorie supprimee avec succes',
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
