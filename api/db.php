<?php
// =======================================
// db.php – Database + Schema + Helpers
// =======================================

header("Content-Type: application/json; charset=utf-8");

// ---- DATABASE CONFIG ----
define("DB_HOST", "localhost");
define("DB_NAME", "lm_planning");
define("DB_USER", "root");
define("DB_PASS", "");
define("DB_CHARSET", "utf8mb4");

// ---- PDO CONNECTIE ----
function getPDO() {
    static $pdo = null;

    if ($pdo !== null) {
        return $pdo;
    }

    $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;

    try {
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
        ]);

        init_schema($pdo);
        return $pdo;

    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode([
            "error" => "Database fout",
            "details" => $e->getMessage()
        ]);
        exit;
    }
}

// =======================================================
// DATABASE SCHEMA (TABELS MAKEN ALS ZE NOG NIET BESTAAN)
// =======================================================

function init_schema(PDO $pdo) {

    // --- COMPANIES ---
    // employees_count NIET als kolom → wordt altijd berekend in queries
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS companies (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(191) NOT NULL,
            admin_name VARCHAR(191) DEFAULT NULL,
            admin_email VARCHAR(191) DEFAULT NULL,
            status ENUM('active','inactive') NOT NULL DEFAULT 'active',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // --- USERS ---
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS users (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            company_id INT UNSIGNED DEFAULT NULL,
            name VARCHAR(191) NOT NULL,
            email VARCHAR(191) NOT NULL UNIQUE,
            role ENUM('developer','employer','employee') NOT NULL DEFAULT 'employee',
            password_hash VARCHAR(255) NOT NULL,
            status ENUM('active','inactive') NOT NULL DEFAULT 'active',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // --- SHIFTS ---
    // BELANGRIJK: user_id i.p.v. employee_id (sluit aan bij shifts.php)
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS shifts (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            company_id INT UNSIGNED NOT NULL,
            user_id INT UNSIGNED NOT NULL,
            shift_date DATE NOT NULL,
            start_time TIME NOT NULL,
            end_time TIME NOT NULL,
            role VARCHAR(191) DEFAULT NULL,
            notes TEXT DEFAULT NULL,
            status ENUM('planned','completed','cancelled') NOT NULL DEFAULT 'planned',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // --- SICK REPORTS ---
    // BELANGRIJK: velden moeten kloppen met sick_reports.php
    // API gebruikt: company_id, user_id, start_date, end_date, note, status ('sick', 'recovered')
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS sick_reports (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            user_id INT UNSIGNED NOT NULL,
            company_id INT UNSIGNED DEFAULT NULL,
            shift_id INT UNSIGNED DEFAULT NULL,
            start_date DATE NOT NULL,
            end_date DATE DEFAULT NULL,
            note TEXT DEFAULT NULL,
            status ENUM('sick','recovered') NOT NULL DEFAULT 'sick',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL,
            FOREIGN KEY (shift_id) REFERENCES shifts(id) ON DELETE SET NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // --- INVITATIONS ---
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS invitations (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            company_id INT UNSIGNED NOT NULL,
            email VARCHAR(191) NOT NULL,
            role ENUM('employer','employee') NOT NULL,
            token VARCHAR(64) NOT NULL UNIQUE,
            expires_at DATETIME DEFAULT NULL,
            used TINYINT(1) NOT NULL DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            used_at DATETIME DEFAULT NULL,
            FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    seed_default_data($pdo);
}

// =======================================================
// SEED DEMO ACCOUNT (1x uitvoeren)
// =======================================================

function seed_default_data(PDO $pdo) {
    // Als er al users zijn → niks doen
    $count = $pdo->query("SELECT COUNT(*) FROM users")->fetchColumn();
    if ($count > 0) return;

    // DEMO COMPANY
    $pdo->exec("
        INSERT INTO companies (name, admin_name, admin_email)
        VALUES ('Demo Company', 'Demo Employer', 'employer@mail.com')
    ");
    $companyId = $pdo->lastInsertId();

    // DEMO DEVELOPER
    $pdo->prepare("
        INSERT INTO users (name, email, role, password_hash)
        VALUES ('Demo Developer', 'developer@mail.com', 'developer', :hash)
    ")->execute([
        ':hash' => password_hash('demo123', PASSWORD_DEFAULT)
    ]);

    // DEMO EMPLOYER
    $pdo->prepare("
        INSERT INTO users (company_id, name, email, role, password_hash)
        VALUES (:cid, 'Demo Employer', 'employer@mail.com', 'employer', :hash)
    ")->execute([
        ':cid' => $companyId,
        ':hash' => password_hash('demo123', PASSWORD_DEFAULT)
    ]);

    // DEMO EMPLOYEE
    $pdo->prepare("
        INSERT INTO users (company_id, name, email, role, password_hash)
        VALUES (:cid, 'Demo Employee', 'employee@mail.com', 'employee', :hash)
    ")->execute([
        ':cid' => $companyId,
        ':hash' => password_hash('demo123', PASSWORD_DEFAULT)
    ]);
}

// =======================================================
// HELPER FUNCTIES VOOR ALLE API'S
// =======================================================

function get_json_body() {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function json_response($data, int $status = 200) {
    http_response_code($status);
    echo json_encode($data);
    exit;
}
