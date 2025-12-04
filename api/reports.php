<?php
require_once "db.php";

$pdo = getPDO();
$method = $_SERVER["REQUEST_METHOD"];

switch ($method) {

    case "GET":
        $company_id = $_GET["company_id"];

        $stmt = $pdo->prepare("
            SELECT sr.*, u.name AS user_name
            FROM sick_reports sr
            LEFT JOIN users u ON sr.user_id = u.id
            WHERE sr.company_id = ?
        ");
        $stmt->execute([$company_id]);

        json_response($stmt->fetchAll());
        break;

    case "POST":
        $data = get_json_body();

        $stmt = $pdo->prepare("
            INSERT INTO sick_reports (user_id, company_id, shift_id, start_date, end_date, reason, notes)
            VALUES (:uid, :cid, :sid, :start, :end, :reason, :notes)
        ");

        $stmt->execute([
            ":uid" => $data["user_id"],
            ":cid" => $data["company_id"],
            ":sid" => $data["shift_id"],
            ":start" => $data["start_date"],
            ":end" => $data["end_date"],
            ":reason" => $data["reason"],
            ":notes" => $data["notes"]
        ]);

        json_response(["success" => true]);
        break;
}
?>
