<?php

/**
 * API : api/chat/getcontacts.php
 * Role : Trouver tous les utilisateurs avec qui l'utilisateur connecte a deja
 * echange au moins un message prive (envoye ou recu). Sert a construire la
 * barre laterale des conversations ouvertes.
 * Methode HTTP attendue : GET
 * Donnees a envoyer : aucune (il faut etre connecte)
 * Donnees renvoyees :
 *   - success : true
 *   - contacts : la liste des utilisateurs avec qui une conversation existe
 */

require_once __DIR__ . '/../../config/cors.php';

// Cette API ne repond qu'aux requetes GET
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

// Il faut etre connecte pour voir ses contacts
if (empty($_SESSION['userId'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Non connecte']);
    exit;
}

$my_id = $_SESSION['userId'];
$admin_role_id = 1; // Identifiant du role administrateur, a exclure de la liste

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

    http_response_code(200);
    echo json_encode(['success' => true, 'contacts' => $contacts]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
