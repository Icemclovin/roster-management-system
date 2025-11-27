<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/db.php';

$pdo = getPDO();
$action = $_GET['action'] ?? 'list';

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        // List all users
        $stmt = $pdo->prepare('SELECT id, company_id, name, email, role, created_at FROM users ORDER BY name');
        $stmt->execute();
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(['data' => $rows]);
        exit;
    }

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        // Create new user
        $body = get_json_body();
        $name = $body['name'] ?? null;
        $email = $body['email'] ?? null;
        $password = $body['password'] ?? null;
        
        if (!$name || !$email || !$password) {
            http_response_code(400);
            echo json_encode(['error' => 'name, email, and password are required']);
            exit;
        }

        // Check if email already exists
        $check = $pdo->prepare('SELECT id FROM users WHERE email = :email');
        $check->execute([':email' => $email]);
        if ($check->fetch()) {
            http_response_code(400);
            echo json_encode(['error' => 'Email already exists']);
            exit;
        }

        $role = $body['role'] ?? 'Employee';
        $company_id = $body['company_id'] ?? null;
        $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

        $stmt = $pdo->prepare('INSERT INTO users (company_id, name, email, role, password, created_at) VALUES (:company_id, :name, :email, :role, :password, datetime("now"))');
        $stmt->execute([
            ':company_id' => $company_id,
            ':name' => $name,
            ':email' => $email,
            ':role' => $role,
            ':password' => $hashedPassword
        ]);

        $id = $pdo->lastInsertId();
        $stmt = $pdo->prepare('SELECT id, company_id, name, email, role, created_at FROM users WHERE id = :id');
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        http_response_code(201);
        echo json_encode(['data' => $row, 'message' => 'User created successfully']);
        exit;
    }

    // Method not allowed
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Server error', 'message' => $e->getMessage()]);
}

?>
