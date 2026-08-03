<?php

/**
 * API : api/user/commande/confirm_delivery.php
 * Role : Permettre a un utilisateur connecte de confirmer qu'il a bien
 * recu une commande qui lui a ete expediee.
 * Methode HTTP attendue : POST
 * Donnees a envoyer (en JSON) :
 *   - id_commande : l'identifiant de la commande a confirmer
 * Donnees renvoyees :
 *   - success : true si la reception a bien ete confirmee
 */

require_once __DIR__ . '/../../../config/cors.php';

// Cette API ne repond qu'aux requetes POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

// Il faut etre connecte pour confirmer la reception d'une commande
if (empty($_SESSION['userId'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Non connecte']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$id_commande = $data['id_commande'] ?? null;
$id_utilisateur = $_SESSION['userId'];

if (!$id_commande) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Identifiant de commande manquant.']);
    exit;
}

try {
    // Remarque : le statut 'Expedie' doit s'ecrire exactement comme dans
    // api/admin/updatestatus.php, sinon la commande ne sera jamais trouvee
    $sql = "UPDATE Commande
            SET statut = 'Livre'
            WHERE id_commande = ? AND id_acheteur = ? AND statut = 'Expedie'";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id_commande, $id_utilisateur]);

    if ($stmt->rowCount() > 0) {
        http_response_code(200);
        echo json_encode(['success' => true, 'message' => 'Reception confirmee avec succes !']);
    } else {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'error'   => 'Impossible de confirmer cette commande (statut inadequat ou non proprietaire).',
        ]);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
