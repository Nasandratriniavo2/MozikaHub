<?php

/**
 * API : api/user/panier/addtocart.php
 * Role : Ajouter un instrument dans le panier de l'utilisateur connecte et
 * modifier le statut de l'annonce pour eviter les conflits.
 * Methode HTTP attendue : POST
 * Donnees a envoyer (en JSON) :
 *   - id_annonce : l'identifiant de l'annonce a ajouter au panier
 * Donnees renvoyees :
 *   - success : true si l'article a bien ete ajoute
 */

require_once __DIR__ . '/../../../config/cors.php';

// Cette API ne repond qu'aux requetes POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

// Il faut etre connecte pour ajouter un article au panier
if (empty($_SESSION['userId'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Non connecte']);
    exit;
}

$id_utilisateur = $_SESSION['userId'];

// On lit le corps de la requete envoye par React
$body = json_decode(file_get_contents('php://input'), true);
$id_annonce = $body['id_annonce'] ?? null;

if (!$id_annonce) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => "L'identifiant de l'annonce est manquant"]);
    exit;
}

try {
    // --- Debut de la transaction pour securiser les actions simultanees ---
    $pdo->beginTransaction();

    // On met a jour le statut de l'annonce pour qu'elle ne soit plus visible sur la marketplace
    $sql_update = 'UPDATE Annonce SET statut_annonce = "reserve" WHERE id_annonce = ? AND statut_annonce = "disponible"';
    $stmt_update = $pdo->prepare($sql_update);
    $stmt_update->execute([$id_annonce]);

    // Si aucune ligne n'a ete modifiee, c'est que l'instrument n'est plus disponible
    if ($stmt_update->rowCount() === 0) {
        $pdo->rollBack();
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Cet instrument n\'est plus disponible']);
        exit;
    }

    // On insere l'article dans la table Panier
    $sql = 'INSERT INTO Panier (id_utilisateur, id_annonce) VALUES (?, ?)';
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id_utilisateur, $id_annonce]);

    // Tout s'est bien passe, on valide la transaction
    $pdo->commit();

    http_response_code(201);
    echo json_encode(['success' => true, 'message' => 'Article ajoute au panier avec succes']);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    
    // Code 23000 = contrainte UNIQUE violee (l'article est deja dans le panier)
    if ($e->getCode() == 23000) {
        http_response_code(409);
        echo json_encode(['success' => false, 'error' => 'Cet instrument est deja dans votre panier']);
    } else {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => "Erreur lors de l'ajout au panier : " . $e->getMessage()]);
    }
}