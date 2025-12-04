<?php
require_once "db.php";

$pdo = getPDO();
$data = get_json_body();

$token = bin2hex(random_bytes(32));

$stmt = $pdo->prepare("
    INSERT INTO invitations (company_id, email, role, token, expires_at)
    VALUES (:cid, :email, :role, :token, DATE_ADD(NOW(), INTERVAL 3 DAY))
");

$stmt->execute([
    ":cid" => $data["company_id"],
    ":email" => $data["email"],
    ":role" => $data["role"],
    ":token" => $token
]);

json_response([
    "success" => true,
    "invite_link" => "https://jouwdomein.nl/register.html?invite=" . $token
]);
?>
