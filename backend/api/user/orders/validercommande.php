<?php

/**
 * API : api/user/commande/validercommande.php
 * Role : Transformer le panier de l'utilisateur connecte en une commande
 * officielle (paiement suppose deja effectue en amont).
 * Methode HTTP attendue : POST
 * Donnees a envoyer : aucune (utilise le panier deja enregistre en base)
 * Donnees renvoyees :
 *   - success : true si la commande a bien ete creee
 *   - id_commande : l'identifiant de la commande creee
 */

require_once __DIR__ . '/../../../config/cors.php';

// Cette API ne repond qu'aux requetes POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

// Il faut etre connecte pour valider une commande
if (empty($_SESSION['userId'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Non connecte']);
    exit;
}

$id_utilisateur = $_SESSION['userId'];

try {
    // 1. On recupere le panier pour calculer le montant total
    $sql_cart = 'SELECT p.id_annonce, a.prix
                 FROM Panier p
                 JOIN Annonce a ON p.id_annonce = a.id_annonce
                 WHERE p.id_utilisateur = ?';
    $stmt_cart = $pdo->prepare($sql_cart);
    $stmt_cart->execute([$id_utilisateur]);
    $articles = $stmt_cart->fetchAll();

    if (count($articles) === 0) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Votre panier est vide']);
        exit;
    }

    $montant_total = 0;
    foreach ($articles as $item) {
        $montant_total += floatval($item['prix']);
    }

    // --- Debut de la transaction SQL ---
    $pdo->beginTransaction();

    // 2. On cree l'en-tete de la commande (acheteur et montant total)
    $sql_order = 'INSERT INTO Commande (id_acheteur, montant) VALUES (?, ?)';
    $stmt_order = $pdo->prepare($sql_order);
    $stmt_order->execute([$id_utilisateur, $montant_total]);

    // On recupere l'identifiant auto-incremente genere pour cette commande
    $id_commande = $pdo->lastInsertId();

    // 3. On cree les lignes de detail dans Ligne_Commande
    $sql_line = 'INSERT INTO Ligne_Commande (id_commande, id_annonce, quantite) VALUES (?, ?, 1)';
    $stmt_line = $pdo->prepare($sql_line);

    foreach ($articles as $item) {
        $stmt_line->execute([$id_commande, $item['id_annonce']]);
    }

    // 4. On vide le panier de cet utilisateur puisqu'il vient d'acheter
    $sql_clear = 'DELETE FROM Panier WHERE id_utilisateur = ?';
    $pdo->prepare($sql_clear)->execute([$id_utilisateur]);

    // 5. On met a jour le statut des annonces achetees
    $sql_update = "UPDATE Annonce SET statut_annonce = 'reserve' WHERE id_annonce = ?";
    $stmt_update = $pdo->prepare($sql_update);
    foreach ($articles as $item) {
        $stmt_update->execute([$item['id_annonce']]);
    }

    // Tout s'est bien passe : on valide definitivement les changements en base
    $pdo->commit();

    http_response_code(201);
    echo json_encode([
        'success'     => true,
        'message'     => 'Commande validee avec succes !',
        'id_commande' => $id_commande,
    ]);
} catch (PDOException $e) {
    // En cas d'erreur, on annule toutes les etapes de la transaction pour eviter les corruptions
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur lors de la validation : ' . $e->getMessage()]);
}
