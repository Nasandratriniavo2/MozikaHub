<?php

/**
 * API : api/admin/updatestatus.php
 * Role : Permettre a un administrateur de changer le statut d'une commande
 * (par exemple la marquer comme expediee ou annulee), et mettre a jour
 * automatiquement le statut des annonces liees a cette commande.
 * Methode HTTP attendue : POST
 * Donnees a envoyer (en JSON) :
 *   - id_commande : l'identifiant de la commande a modifier
 *   - statut      : le nouveau statut ('Expedie' ou 'Annule')
 * Donnees renvoyees :
 *   - success : true si la mise a jour a reussi
 */

require_once __DIR__ . '/../../../config/cors.php';

// Cette API ne repond qu'aux requetes POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

// Identifiant du role administrateur dans la table Utilisateur
$ADMIN_ROLE_ID = 1;

// Seul un administrateur connecte peut changer le statut d'une commande
if (empty($_SESSION['userId']) || ($_SESSION['role'] ?? null) != $ADMIN_ROLE_ID) {
    http_response_code(403);
    echo json_encode(['success' => false, 'error' => 'Acces reserve aux administrateurs']);
    exit;
}

// On lit les donnees envoyees par le front-end
$data = json_decode(file_get_contents('php://input'), true);
$id_commande = $data['id_commande'] ?? null;
$nouveau_statut = $data['statut'] ?? null; // Attendu : 'Expedie' ou 'Annule'

if (!$id_commande || !$nouveau_statut) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Donnees incompletes.']);
    exit;
}

try {
    $pdo->beginTransaction();

    // 1. Mise a jour du statut de la commande
    $query = 'UPDATE Commande SET statut = ? WHERE id_commande = ?';
    $stmt = $pdo->prepare($query);
    $stmt->execute([$nouveau_statut, $id_commande]);

    // 2. On aligne le statut des annonces liees a cette commande
    // 'Expedie' -> l'annonce devient 'vendu', 'Annule' -> l'annonce redevient 'disponible'
    $nouveauStatutAnnonce = null;
    if ($nouveau_statut === 'Expedie') {
        $nouveauStatutAnnonce = 'vendu';
    } elseif ($nouveau_statut === 'Annule') {
        $nouveauStatutAnnonce = 'disponible';
    }

    if ($nouveauStatutAnnonce) {
        $queryAnnonces = 'UPDATE Annonce a
                          JOIN Ligne_Commande lc ON a.id_annonce = lc.id_annonce
                          SET a.statut_annonce = ?
                          WHERE lc.id_commande = ?';
        $stmtAnnonces = $pdo->prepare($queryAnnonces);
        $stmtAnnonces->execute([$nouveauStatutAnnonce, $id_commande]);
    }

    $pdo->commit();

    http_response_code(200);
    echo json_encode(['success' => true, 'message' => 'Statut mis a jour avec succes !']);
} catch (PDOException $e) {
    $pdo->rollBack();
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
