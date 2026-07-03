<?php
// config/init.php

// 1. On gère la sécurité CORS
require_once __DIR__ . '/cors.php';

// 2. On connecte la base de données
require_once __DIR__ . '/db.php';

// 3. On charge notre gestionnaire de session MySQL
require_once __DIR__ . '/session_handler.php';