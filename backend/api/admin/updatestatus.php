<?php

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';


// 1. Récupérer les données JSON envoyées par React
$data = json_decode(file_get_contents("php://input"), true);

$id_commande = $data['id_commande'] ?? null;
$nouveau_statut = $data['statut'] ?? null;

// 2. Validation basique des données
if (!$id_commande || !$nouveau_statut) {
    http_response_code(400);
    echo json_encode(["error" => "Données incomplètes."]);
    exit;
}

try {
    // 3. Mise à jour du statut dans la base de données
    $pdo->beginTransaction();
    $query = "UPDATE Commande SET statut = ? WHERE id_commande = ?";
    $stmt = $pdo->prepare($query);
    $stmt->execute([$nouveau_statut, $id_commande]);

    // 4. Déterminer le futur statut des annonces de cette commande
    $nouveauStatutAnnonce = $nouveau_statut === 'Livre' ? 'vendu' : 'disponible';
    
    if ($nouveauStatutAnnonce) {
        $queryAnnonces = "UPDATE Annonce a
                          JOIN Ligne_Commande lc ON a.id_annonce = lc.id_annonce
                          SET a.statut_annonce = ?
                          WHERE lc.id_commande = ?";
        $stmtAnnonces = $pdo->prepare($queryAnnonces);
        $stmtAnnonces->execute([$nouveauStatutAnnonce, $id_commande]);
    }
    $pdo->commit();
    http_response_code(200);
    echo json_encode(["message" => "Le statut de la commande a été mis à jour avec succès !"]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Erreur lors de la mise à jour : " . $e->getMessage()]);
}