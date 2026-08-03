<?php
/**
 * API : api/user/panier/removefromcart.php
 * Role : Retirer un instrument du panier et rendre l'annonce de nouveau disponible.
 * Methode HTTP attendue : POST
 * Donnees a envoyer (en JSON) :
 *   - id_panier : l'identifiant de la ligne de panier a supprimer
 * Donnees renvoyees :
 *   - success : true si l'article a bien ete retire
 */

require_once __DIR__ . '/../../../config/cors.php';

// Cette API ne repond qu'aux requetes POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

// Il faut etre connecte pour retirer un article de son panier
if (empty($_SESSION['userId'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Non connecte']);
    exit;
}

$body = json_decode(file_get_contents('php://input'), true);
$id_panier = $body['id_panier'] ?? null;

if (!$id_panier) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Identifiant du panier manquant']);
    exit;
}

$id_utilisateur = $_SESSION['userId'];

try {
    // --- Debut de la transaction ---
    $pdo->beginTransaction();

    // 1. On recupere l'id_annonce associe a cette ligne de panier pour l'utilisateur
    $sql_get = 'SELECT id_annonce FROM Panier WHERE id_panier = ? AND id_utilisateur = ?';
    $stmt_get = $pdo->prepare($sql_get);
    $stmt_get->execute([$id_panier, $id_utilisateur]);
    $item = $stmt_get->fetch();

    if (!$item) {
        $pdo->rollBack();
        http_response_code(404);
        echo json_encode(['success' => false, 'error' => 'Article introuvable dans votre panier']);
        exit;
    }

    $id_annonce = $item['id_annonce'];

    // 2. On supprime la ligne du panier
    $sql_delete = 'DELETE FROM Panier WHERE id_panier = ? AND id_utilisateur = ?';
    $stmt_delete = $pdo->prepare($sql_delete);
    $stmt_delete->execute([$id_panier, $id_utilisateur]);

    // 3. On remet le statut de l'annonce a "disponible" sur la marketplace
    $sql_update = 'UPDATE Annonce SET statut_annonce = "disponible" WHERE id_annonce = ?';
    $stmt_update = $pdo->prepare($sql_update);
    $stmt_update->execute([$id_annonce]);

    // Validation de la transaction
    $pdo->commit();

    http_response_code(200);
    echo json_encode(['success' => true, 'message' => 'Article retire du panier et annonce de nouveau disponible']);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur lors de la suppression : ' . $e->getMessage()]);
}