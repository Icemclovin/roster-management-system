<?php
require_once "db.php";

$pdo = getPDO();
$method = $_SERVER["REQUEST_METHOD"];

// ======================================================
// GET – ziekmeldingen ophalen
// Modes:
// 1) ?company_id=1          → employer
// 2) ?user_id=5             → employee eigen meldingen
// 3) ?company_id=1&status=sick   → alleen huidige zieken
// ======================================================
if ($method === "GET") {

    // 1) Ziekmeldingen per bedrijf
    if (isset($_GET["company_id"])) {
        $cid = intval($_GET["company_id"]);
        $statusFilter = $_GET["status"] ?? null;

        if ($statusFilter) {
            $stmt = $pdo->prepare("
                SELECT sr.*, u.name AS employee_name
                FROM sick_reports sr
                LEFT JOIN users u ON sr.user_id = u.id
                WHERE sr.company_id = :cid
                AND sr.status = :status
                ORDER BY sr.start_date DESC
            ");
            $stmt->execute([
                ":cid" => $cid,
                ":status" => $statusFilter
            ]);
        } else {
            $stmt = $pdo->prepare("
                SELECT sr.*, u.name AS employee_name
                FROM sick_reports sr
                LEFT JOIN users u ON sr.user_id = u.id
                WHERE sr.company_id = :cid
                ORDER BY sr.start_date DESC
            ");
            $stmt->execute([":cid" => $cid]);
        }

        json_response($stmt->fetchAll());
    }

    // 2) Ziekmeldingen per werknemer
    if (isset($_GET["user_id"])) {
        $uid = intval($_GET["user_id"]);

        $stmt = $pdo->prepare("
            SELECT sr.*, u.name AS employee_name
            FROM sick_reports sr
            LEFT JOIN users u ON sr.user_id = u.id
            WHERE sr.user_id = ?
            ORDER BY sr.start_date DESC
        ");
        $stmt->execute([$uid]);

        json_response($stmt->fetchAll());
    }

    json_response(["error" => "Ongeldige GET parameters."], 400);
}



// ======================================================
// POST – nieuwe ziekmelding
// employee / employer
// ======================================================
if ($method === "POST") {
    $data = get_json_body();

    if (
        empty($data["company_id"]) ||
        empty($data["user_id"]) ||
        empty($data["start_date"])
    ) {
        json_response(["error" => "Verplichte velden ontbreken."], 400);
    }

    $stmt = $pdo->prepare("
        INSERT INTO sick_reports (company_id, user_id, start_date, end_date, note, status)
        VALUES (:cid, :uid, :start, :end, :note, 'sick')
    ");

    $stmt->execute([
        ":cid" => $data["company_id"],
        ":uid" => $data["user_id"],
        ":start" => $data["start_date"],
        ":end" => $data["end_date"] ?? null,
        ":note" => $data["note"] ?? ""
    ]);

    json_response([
        "success" => true,
        "report_id" => $pdo->lastInsertId()
    ]);
}



// ======================================================
// PUT – ziekmelding bijwerken (bijv. 'recovered')
// ======================================================
if ($method === "PUT") {
    $data = get_json_body();

    if (empty($data["id"])) {
        json_response(["error" => "ID ontbreekt."], 400);
    }

    $stmt = $pdo->prepare("
        UPDATE sick_reports
        SET start_date = :start,
            end_date = :end,
            note = :note,
            status = :status
        WHERE id = :id
    ");

    $stmt->execute([
        ":id" => $data["id"],
        ":start" => $data["start_date"],
        ":end" => $data["end_date"],
        ":note" => $data["note"],
        ":status" => $data["status"]
    ]);

    json_response(["success" => true]);
}



// ======================================================
// DELETE – ziekmelding verwijderen
// employer / developer
// ======================================================
if ($method === "DELETE") {

    if (!isset($_GET["id"])) {
        json_response(["error" => "ID ontbreekt."], 400);
    }

    $stmt = $pdo->prepare("DELETE FROM sick_reports WHERE id = ?");
    $stmt->execute([$_GET["id"]]);

    json_response(["success" => true]);
}



// Default
json_response(["error" => "Ongeldige request-methode."], 405);
?>
