<?php
/*
Trouver la liste de tous les utilisateurs uniques avec qui l'utilisateur connecté a déjà échangé au moins un message 
(soit comme expéditeur, soit comme destinataire). 
Utile pour créer la barre latérale des conversations ouvertes.
*/ 
require_once __DIR__ . '/../../config/cors.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

$my_id = $_SESSION['userId'];
$admin_role_id = 1; // ID du rôle Admin à exclure

try {
    $sql = "SELECT DISTINCT u.id_utilisateur, u.email 
            FROM Utilisateur u
            JOIN Message_Privee mp ON (u.id_utilisateur = mp.id_expediteur OR u.id_utilisateur = mp.id_destinataire)
            WHERE (mp.id_expediteur = ? OR mp.id_destinataire = ?) 
              AND u.id_utilisateur != ?
              AND u.id_role != ?
            ORDER BY u.email ASC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([$my_id, $my_id, $my_id, $admin_role_id]);
    
    $contacts = $stmt->fetchAll();

    echo json_encode(['success' => true, 'contacts' => $contacts]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Erreur SQL : ' . $e->getMessage()]);
}