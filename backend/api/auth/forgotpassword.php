<?php

/**
 * API : api/auth/forgotpassword.php
 * Role : Demander une reinitialisation de mot de passe.
 * Genere un jeton unique valable 1 heure et l'associe au compte.
 * Methode HTTP attendue : POST
 * Donnees a envoyer (JSON) :
 *   - email : l'adresse email du compte
 * Donnees renvoyees :
 *   - success : true (toujours, pour ne pas reveler si l'email existe)
 *   - message : texte a afficher a l'utilisateur
 *
 * Note : l'envoi d'email reel depend de la configuration SMTP du serveur.
 * En developpement, le jeton est renvoye dans la cle "dev_token" uniquement
 * si la constante APP_DEBUG est definie a true dans ce fichier.
 */

require_once __DIR__ . '/../../config/cors.php';

// Mettre a true uniquement en developpement local (affiche le jeton dans la reponse)
define('APP_DEBUG', true);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Methode non autorisee']);
    exit;
}

$data  = json_decode(file_get_contents('php://input'), true);
$email = trim($data['email'] ?? '');

if (!$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Adresse email invalide']);
    exit;
}

// Message generique : on ne revele jamais si l'email existe ou non
$genericMessage = 'Si un compte est associe a cet email, un lien de reinitialisation a ete envoye.';

try {
    $stmt = $pdo->prepare('SELECT id_utilisateur, statut_compte FROM Utilisateur WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    // Compte inexistant ou non actif : reponse identique (securite)
    if (!$user || $user['statut_compte'] !== 'actif') {
        http_response_code(200);
        echo json_encode(['success' => true, 'message' => $genericMessage]);
        exit;
    }

    // Invalider les anciens jetons non utilises de cet utilisateur
    $stmtOld = $pdo->prepare('UPDATE Password_Reset SET utilise = 1 WHERE id_utilisateur = ? AND utilise = 0');
    $stmtOld->execute([$user['id_utilisateur']]);

    // Generer un jeton securise (expiration calculee par MySQL)
    $token = bin2hex(random_bytes(32));

    $stmtInsert = $pdo->prepare(
        'INSERT INTO Password_Reset (id_utilisateur, token, expire_le)
         VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 1 HOUR))'
    );
    $stmtInsert->execute([$user['id_utilisateur'], $token]);

    // --- Envoi d'email (a configurer selon l'environnement) ---
    $resetUrl = 'http://localhost:5173/reset-password?token=' . urlencode($token);
    $sujet    = 'MozikaHub — Reinitialisation de mot de passe';
    $corps    = "Bonjour,\n\n"
              . "Vous avez demande la reinitialisation de votre mot de passe MozikaHub.\n"
              . "Cliquez sur le lien suivant (valable 1 heure) :\n\n"
              . $resetUrl . "\n\n"
              . "Si vous n'etes pas a l'origine de cette demande, ignorez cet email.\n\n"
              . "— L'equipe MozikaHub";
    $headers  = 'From: noreply@mozikahub.local' . "\r\n"
              . 'Content-Type: text/plain; charset=UTF-8';

    // mail() peut echouer en local sans SMTP configure qui est le cas actuelement
    @mail($email, $sujet, $corps, $headers);

    $response = [
        'success' => true,
        'message' => $genericMessage,
    ];

    // En mode debug uniquement : exposer le jeton pour faciliter les tests locaux
    if (APP_DEBUG === true) {
        $response['dev_token'] = $token;
        $response['dev_url']   = $resetUrl;
    }

    http_response_code(200);
    echo json_encode($response);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur SQL : ' . $e->getMessage()]);
}