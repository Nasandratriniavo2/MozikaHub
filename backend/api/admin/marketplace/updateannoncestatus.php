<?php

/**
 * API : api/admin/marketplace/updateannoncestatus.php
 * Role : Permettre a un administrateur de masquer ou de reactiver une
 * annonce de la marketplace, dans le cadre de la moderation.
 * Methode HTTP attendue : POST
 * Donnees a envoyer (en JSON) :
 *   - id_annonce     : identifiant de l'annonce a modifier
 *   - statut_annonce : nouveau statut ('disponible' ou 'masquee')
 * Donnees renvoyees :
 *   - success : true si la mise a jour a reussi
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

$data          = json_decode(file_get_contents('php://input'), true);
$idAnnonce     = $data['id_annonce'] ?? null;
$statutAnnonce = $data['statut_annonce'] ?? null;

// Seuls ces deux statuts peuvent etre appliques manuellement par un administrateur.
// Les statuts "reserve" et "vendu" restent geres automatiquement par le panier
// et la validation des commandes, et ne doivent pas etre modifies ici.
$statutsAutorises = ['disponible', 'masquee'];

if (!$idAnnonce || !ctype_digit((string) $idAnnonce)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Identifiant de l\'annonce manquant ou invalide']);
    exit;
}

if (!$statutAnnonce || !in_array($statutAnnonce, $statutsAutorises, true)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Statut invalide']);
    exit;
}

try {
    $stmtCheck = $pdo->prepare('SELECT id_annonce FROM Annonce WHERE id_annonce = ?');
    $stmtCheck->execute([$idAnnonce]);

    if (!$stmtCheck->fetch()) {
        http_response_code(404);
        echo json_encode(['success' => false, 'error' => 'Annonce introuvable']);
        exit;
    }

    $stmt = $pdo->prepare('UPDATE Annonce SET statut_annonce = ? WHERE id_annonce = ?');
    $stmt->execute([$statutAnnonce, $idAnnonce]);

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => $statutAnnonce === 'masquee'
            ? 'Annonce masquee avec succes'
            : 'Annonce reactivee avec succes',
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
