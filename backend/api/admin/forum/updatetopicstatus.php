<?php

/**
 * API : api/admin/forum/updatetopicstatus.php
 * Role : Permettre a un administrateur de changer le statut de moderation
 * d'un sujet du forum (verrouiller, deverrouiller, epingler, desepingler).
 * Methode HTTP attendue : POST
 * Donnees a envoyer (en JSON) :
 *   - id_topic     : identifiant du sujet a modifier
 *   - statut_topic : nouveau statut ('actif', 'epingle' ou 'verrouille')
 * Donnees renvoyees :
 *   - success : true si la mise a jour a reussi
 */

require_once __DIR__ . '/../../../config/cors.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

$ADMIN_ROLE_ID = 1;

if (empty($_SESSION['userId']) || ($_SESSION['role'] ?? null) != $ADMIN_ROLE_ID) {
    http_response_code(403);
    echo json_encode(['success' => false, 'error' => 'Acces reserve aux administrateurs']);
    exit;
}

$data        = json_decode(file_get_contents('php://input'), true);
$idTopic     = $data['id_topic'] ?? null;
$statutTopic = $data['statut_topic'] ?? null;

// Le statut est un champ unique : "epingle" et "verrouille" sont mutuellement
// exclusifs. Un sujet epingle peut etre verrouille (et inversement), l'un
// remplace simplement l'autre. "actif" est l'etat neutre par defaut.
$statutsAutorises = ['actif', 'epingle', 'verrouille'];

if (!$idTopic || !ctype_digit((string) $idTopic)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Identifiant du sujet manquant ou invalide']);
    exit;
}

if (!$statutTopic || !in_array($statutTopic, $statutsAutorises, true)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Statut invalide']);
    exit;
}

try {
    $stmtCheck = $pdo->prepare('SELECT id_topic FROM Topic WHERE id_topic = ?');
    $stmtCheck->execute([$idTopic]);

    if (!$stmtCheck->fetch()) {
        http_response_code(404);
        echo json_encode(['success' => false, 'error' => 'Sujet introuvable']);
        exit;
    }

    $stmt = $pdo->prepare('UPDATE Topic SET statut_topic = ? WHERE id_topic = ?');
    $stmt->execute([$statutTopic, $idTopic]);

    $messages = [
        'actif'      => 'Sujet remis en etat actif',
        'epingle'    => 'Sujet epingle avec succes',
        'verrouille' => 'Sujet verrouille avec succes',
    ];

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => $messages[$statutTopic],
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}
