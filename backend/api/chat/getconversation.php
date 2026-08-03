<?php

/**
 * API : api/chat/getconversation.php
 * Role : Recuperer le fil de discussion prive entre l'utilisateur connecte
 * et un autre utilisateur. Marque aussi les messages recus comme lus.
 * Methode HTTP attendue : GET
 * Parametres a envoyer (dans l'URL) :
 *   - id_interlocuteur : l'identifiant de l'autre utilisateur de la conversation
 * Donnees renvoyees :
 *   - success : true
 *   - messages : la liste des messages echanges, du plus ancien au plus recent
 */

require_once __DIR__ . '/../../config/cors.php';

// Cette API ne repond qu'aux requetes GET
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

// Il faut etre connecte pour voir une conversation
if (empty($_SESSION['userId'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Non connecte']);
    exit;
}

$my_id = $_SESSION['userId'];
$other_id = $_GET['id_interlocuteur'] ?? null;

if (!$other_id) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => "L'identifiant de l'interlocuteur est manquant"]);
    exit;
}

try {
    // On recupere l'echange dans les deux sens, entre moi et l'autre utilisateur
    $sql = 'SELECT * FROM Message_Privee
            WHERE (id_expediteur = ? AND id_destinataire = ?)
               OR (id_expediteur = ? AND id_destinataire = ?)
            ORDER BY date_envoi ASC';

    $stmt = $pdo->prepare($sql);
    $stmt->execute([$my_id, $other_id, $other_id, $my_id]);
    $conversation = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // On marque comme lus les messages que l'autre utilisateur m'a envoyes,
    // puisque je suis en train d'ouvrir la conversation
    $updateRead = 'UPDATE Message_Privee SET est_lu = TRUE WHERE id_expediteur = ? AND id_destinataire = ?';
    $stmtUpdate = $pdo->prepare($updateRead);
    $stmtUpdate->execute([$other_id, $my_id]);

    http_response_code(200);
    echo json_encode(['success' => true, 'messages' => $conversation]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
