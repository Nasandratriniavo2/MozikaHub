<?php
//écupérer le fil de discussion exclusif entre l'utilisateur A et l'utilisateur B.
require_once __DIR__ . '/../../config/init.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

$my_id = $_SESSION['userId'];
$other_id = $_GET['id_interlocuteur'] ?? null;

if (!$other_id) {
    http_response_code(400);
    echo json_encode(['error' => 'ID de l\'interlocuteur manquant']);
    exit;
}

try {
    // Récupère l'échange croisé entre moi et l'autre utilisateur
    $sql = "SELECT * FROM Message_Privee 
            WHERE (id_expediteur = ? AND id_destinataire = ?)
               OR (id_expediteur = ? AND id_destinataire = ?)
            ORDER BY date_envoi ASC";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$my_id, $other_id, $other_id, $my_id]);
    $conversation = $stmt->fetchAll(PDO::FETCH_ASSOC);

    //On passe les messages reçus à "est_lu = true" puisqu'on ouvre la discussion
    $updateRead = "UPDATE Message_Privee SET est_lu = TRUE WHERE id_expediteur = ? AND id_destinataire = ?";
    $stmtUpdate = $pdo->prepare($updateRead);
    $stmtUpdate->execute([$other_id, $my_id]);

    echo json_encode(['success' => true, 'messages' => $conversation]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Erreur SQL : ' . $e->getMessage()]);
}