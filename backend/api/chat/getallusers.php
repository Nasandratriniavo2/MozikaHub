<?php
// sert à rechercher un membre pour démarrer une toute nouvelle conversation.
require_once __DIR__ . '/../../config/cors.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

if (!isset($_SESSION['userId'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Non connecté']);
    exit;
}

$my_id = $_SESSION['userId'];
$admin_role_id = 1; 

try {
    // Sélectionne les utilisateurs qui ne sont ni moi-même, ni des administrateurs
    $sql = "SELECT id_utilisateur, email 
            FROM Utilisateur 
            WHERE id_utilisateur != ? AND id_role != ? 
            ORDER BY email ASC";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$my_id, $admin_role_id]);
    $users = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(['success' => true, 'users' => $users]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Erreur SQL : ' . $e->getMessage()]);
}