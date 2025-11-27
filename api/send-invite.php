<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/db.php';

$pdo = getPDO();

try {
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $body = get_json_body();
        $email = $body['email'] ?? null;
        $name = $body['name'] ?? null;
        $role = $body['role'] ?? 'Employee';
        $company_id = $body['company_id'] ?? null;

        if (!$email || !$name) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Email and name are required']);
            exit;
        }

        // Check if user already exists
        $check = $pdo->prepare('SELECT id FROM users WHERE email = :email');
        $check->execute([':email' => $email]);
        if ($check->fetch()) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'User already exists']);
            exit;
        }

        // Generate unique token
        $token = bin2hex(random_bytes(32));

        // Store invitation
        $stmt = $pdo->prepare('INSERT INTO invitations (token, email, name, role, company_id, created_at) VALUES (:token, :email, :name, :role, :company_id, datetime("now"))');
        $stmt->execute([
            ':token' => $token,
            ':email' => $email,
            ':name' => $name,
            ':role' => $role,
            ':company_id' => $company_id
        ]);

        // Generate registration link
        $registrationLink = 'http://localhost:8000/register.html?token=' . urlencode($token);

        // Send email (log to file for local testing)
        $emailContent = "Hallo $name,\n\n";
        $emailContent .= "Je bent uitgenodigd om deel te nemen aan ons rooster management systeem!\n\n";
        $emailContent .= "Klik op deze link om je account aan te maken:\n";
        $emailContent .= "$registrationLink\n\n";
        $emailContent .= "Deze link verloopt over 7 dagen.\n\n";
        $emailContent .= "Groeten,\nRoster Manager Team";

        // Log email to file
        $logsDir = __DIR__ . '/../data/emails';
        if (!is_dir($logsDir)) {
            mkdir($logsDir, 0755, true);
        }
        $filename = $logsDir . '/' . date('Y-m-d_H-i-s') . '_' . preg_replace('/[^a-z0-9]/i', '_', $email) . '.txt';
        file_put_contents($filename, "TO: $email\nSUBJECT: Uitnodiging Roster Manager\n\n" . $emailContent);

        // Try to send real email (optional)
        $subject = 'Uitnodiging: Roster Manager Account';
        $headers = "From: noreply@roster-manager.local\r\nContent-Type: text/plain; charset=UTF-8";
        @mail($email, $subject, $emailContent, $headers);

        http_response_code(201);
        echo json_encode([
            'success' => true,
            'message' => 'Invitation sent successfully',
            'data' => [
                'email' => $email,
                'name' => $name,
                'token' => substr($token, 0, 8) . '...',
                'link' => $registrationLink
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
