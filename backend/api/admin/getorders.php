<?php

require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';

try {
    $query = "SELECT 
                c.id_commande, 
                c.date_commande, 
                c.statut, 
                u.email
              FROM Commande c
              JOIN Utilisateur u ON c.id_acheteur = u.id_utilisateur
              ORDER BY c.date_commande DESC";
              
    $stmt = $pdo->prepare($query);
    $stmt->execute();
    $commandes = $stmt->fetchAll();

    http_response_code(200);
    echo json_encode($commandes);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Erreur SQL : " . $e->getMessage()]);
}