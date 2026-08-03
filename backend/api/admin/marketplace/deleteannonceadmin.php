<?php

/**
 * API : api/admin/marketplace/deleteannonceadmin.php
 * Role : Permettre a un administrateur de supprimer definitivement une
 * annonce non conforme de la marketplace.
 * Methode HTTP attendue : POST
 * Donnees a envoyer (en JSON) :
 *   - id_annonce : identifiant de l'annonce a supprimer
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

$data      = json_decode(file_get_contents('php://input'), true);
$idAnnonce = $data['id_annonce'] ?? null;

if (!$idAnnonce || !ctype_digit((string) $idAnnonce)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Identifiant de l\'annonce manquant ou invalide']);
    exit;
}

try {
    $pdo->beginTransaction();

    // On retire d'abord l'annonce des paniers en cours, pour respecter la
    // contrainte de cle etrangere entre Panier et Annonce.
    $stmtPanier = $pdo->prepare('DELETE FROM Panier WHERE id_annonce = ?');
    $stmtPanier->execute([$idAnnonce]);

    $stmtAnnonce = $pdo->prepare('DELETE FROM Annonce WHERE id_annonce = ?');
    $stmtAnnonce->execute([$idAnnonce]);

    if ($stmtAnnonce->rowCount() === 0) {
        $pdo->rollBack();
        http_response_code(404);
        echo json_encode(['success' => false, 'error' => 'Annonce introuvable']);
        exit;
    }

    $pdo->commit();

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Annonce supprimee definitivement',
    ]);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    // Code SQLSTATE 23000 : violation de contrainte de cle etrangere.
    // Cela signifie que l'annonce est liee a une commande existante
    // (Ligne_Commande) et qu'elle ne peut pas etre supprimee sans casser
    // l'historique des commandes.
    if ($e->getCode() === '23000') {
        http_response_code(409);
        echo json_encode([
            'success' => false,
            'error'   => 'Impossible de supprimer cette annonce : elle est liee a une commande existante. Masquez-la plutot.',
        ]);
        exit;
    }

    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
