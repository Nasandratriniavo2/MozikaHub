<?php

/**
 * API : api/forum/getmessages.php
 * Role : Recuperer tous les messages de reponse d'un sujet du forum precis.
 * Methode HTTP attendue : GET
 * Parametres a envoyer (dans l'URL) :
 *   - id_topic : l'identifiant du sujet concerne
 * Donnees renvoyees :
 *   - success : true
 *   - messages : la liste des messages du sujet, du plus ancien au plus recent
 */

require_once __DIR__ . '/../../config/cors.php';

// Cette API ne repond qu'aux requetes GET
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

$id_topic = $_GET['id_topic'] ?? null;

if (!$id_topic) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Identifiant du sujet manquant']);
    exit;
}

try {
    // Jointure pour recuperer l'email de l'auteur de chaque message
    $sql = 'SELECT m.*, u.email
            FROM Message m
            JOIN Utilisateur u ON m.id_expediteur = u.id_utilisateur
            WHERE m.id_topic = ?
            ORDER BY m.date_envoi ASC';
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id_topic]);
    $messages = $stmt->fetchAll(PDO::FETCH_ASSOC);

    http_response_code(200);
    echo json_encode(['success' => true, 'messages' => $messages]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
