<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/db.php';

$pdo = getPDO();

try {
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $body = get_json_body();
        $token = $body['token'] ?? null;
        $password = $body['password'] ?? null;

        if (!$token || !$password) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Token and password are required']);
            exit;
        }

        // Find invitation by token
        $stmt = $pdo->prepare('SELECT id, email, name, role, company_id, used FROM invitations WHERE token = :token');
        $stmt->execute([':token' => $token]);
        $invitation = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$invitation) {
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Invalid or expired invitation token']);
            exit;
        }

        if ($invitation['used']) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'This invitation has already been used']);
            exit;
        }

        // Create user
        $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
        $userStmt = $pdo->prepare('INSERT INTO users (company_id, name, email, role, password, created_at) VALUES (:company_id, :name, :email, :role, :password, datetime("now"))');
        $userStmt->execute([
            ':company_id' => $invitation['company_id'],
            ':name' => $invitation['name'],
            ':email' => $invitation['email'],
            ':role' => $invitation['role'],
            ':password' => $hashedPassword
        ]);

        // Mark invitation as used
        $useStmt = $pdo->prepare('UPDATE invitations SET used = 1, used_at = datetime("now") WHERE id = :id');
        $useStmt->execute([':id' => $invitation['id']]);

        http_response_code(201);
        echo json_encode([
            'success' => true,
            'message' => 'Registration successful',
            'user' => [
                'name' => $invitation['name'],
                'email' => $invitation['email'],
                'role' => $invitation['role']
            ]
        ]);
        exit;
    }

    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Server error', 'message' => $e->getMessage()]);
}

?>
