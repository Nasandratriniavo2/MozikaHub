<?php
// POST /api/user/commande/validercommande.php

require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

$id_utilisateur = $_SESSION['userId'];

try {
    // 1. Récupérer le panier pour calculer le montant global
    $sql_cart = 'SELECT p.id_annonce, a.prix 
                 FROM Panier p 
                 JOIN Annonce a ON p.id_annonce = a.id_annonce 
                 WHERE p.id_utilisateur = ?';
    $stmt_cart = $pdo->prepare($sql_cart);
    $stmt_cart->execute([$id_utilisateur]);
    $articles = $stmt_cart->fetchAll();

    if (count($articles) === 0) {
        http_response_code(400);
        echo json_encode(['error' => 'Votre panier est vide']);
        exit;
    }

    $montant_total = 0;
    foreach ($articles as $item) {
        $montant_total += floatval($item['prix']);
    }

    // --- DEBUT DE LA TRANSACTION SQL ---
    $pdo->beginTransaction();

    // 2. Créer l'en-tête de la commande (id_acheteur et montant)
    $sql_order = 'INSERT INTO Commande (id_acheteur, montant) VALUES (?, ?)';
    $stmt_order = $pdo->prepare($sql_order);
    $stmt_order->execute([$id_utilisateur, $montant_total]);
    
    // Récupérer l'ID auto-incrémenté généré pour cette commande
    $id_commande = $pdo->lastInsertId();

    // 3. Créer les lignes de détails dans Ligne_Commande
    $sql_line = 'INSERT INTO Ligne_Commande (id_commande, id_annonce, quantite) VALUES (?, ?, 1)';
    $stmt_line = $pdo->prepare($sql_line);

    foreach ($articles as $item) {
        $stmt_line->execute([$id_commande, $item['id_annonce']]);
    }

    // 4. Vider le panier de cet utilisateur puisqu'il a acheté
    $sql_clear = 'DELETE FROM Panier WHERE id_utilisateur = ?';
    $pdo->prepare($sql_clear)->execute([$id_utilisateur]);

    // 5. Modifier le status de l'annonce
    $sql_update = `UPDATE Annonce SET statut_annonce = 'reserve' WHERE id_annonce = ?`;
    $stmt_update = $pdo->prepare($sql_update);
    foreach ($articles as $item) {
        $stmt_update->execute([$item['id_annonce']]);
    }
    // Tout s'est bien passé -> On valide définitivement en BDD
    $pdo->commit();

    echo json_encode([
        'success' => true,
        'message' => 'Commande validée avec succès !',
        'id_commande' => $id_commande
    ]);

} catch (PDOException $e) {
    // En cas d'erreur, on annule toutes les étapes de la transaction pour éviter les corruptions
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(['error' => 'Erreur lors de la validation : ' . $e->getMessage()]);
}