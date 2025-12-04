<?php
require_once "db.php";

// Errors zichtbaar maken voor debugging
error_reporting(E_ALL);
ini_set('display_errors', 1);

$pdo = getPDO();
$method = $_SERVER["REQUEST_METHOD"];


// =====================================================
// GET – 3 modi
// =====================================================
if ($method === "GET") {

    // 1) Alle shifts van één bedrijf
    if (isset($_GET["company_id"])) {
        $cid = intval($_GET["company_id"]);

        // WEEK filter: /api/shifts.php?company_id=1&week=2025-W48
        if (isset($_GET["week"])) {
            $week = $_GET["week"]; // 2025-W48
            list($year, $weekNr) = explode("-W", $week);

            // Week start & einde berekenen
            $start = date("Y-m-d", strtotime($year . "W" . str_pad($weekNr, 2, "0", STR_PAD_LEFT)));
            $end   = date("Y-m-d", strtotime($start . " +6 days"));

            $stmt = $pdo->prepare("
                SELECT 
                    s.*,
                    u.name AS employee_name
                FROM shifts s
                LEFT JOIN users u ON s.user_id = u.id
                WHERE s.company_id = :cid
                AND s.shift_date BETWEEN :start AND :end
                ORDER BY s.shift_date, s.start_time
            ");

            $stmt->execute([
                ":cid"   => $cid,
                ":start" => $start,
                ":end"   => $end
            ]);

            json_response($stmt->fetchAll());
        }

        // GEEN week → alle shifts van bedrijf
        $stmt = $pdo->prepare("
            SELECT 
                s.*,
                u.name AS employee_name
            FROM shifts s
            LEFT JOIN users u ON s.user_id = u.id
            WHERE s.company_id = ?
            ORDER BY s.shift_date, s.start_time
        ");

        $stmt->execute([$cid]);
        json_response($stmt->fetchAll());
    }


    // 2) Shifts van één werknemer
    if (isset($_GET["user_id"])) {
        $uid = intval($_GET["user_id"]);

        $stmt = $pdo->prepare("
            SELECT 
                s.*, 
                u.name AS employee_name
            FROM shifts s
            LEFT JOIN users u ON s.user_id = u.id
            WHERE s.user_id = ?
            ORDER BY s.shift_date, s.start_time
        ");

        $stmt->execute([$uid]);
        json_response($stmt->fetchAll());
    }

    json_response(["error" => "Ongeldige GET parameters."], 400);
}



// =====================================================
// POST – Nieuwe shift opslaan
// =====================================================
if ($method === "POST") {
    $data = get_json_body();

    if (
        empty($data["company_id"]) ||
        empty($data["user_id"]) ||
        empty($data["shift_date"]) ||
        empty($data["start_time"]) ||
        empty($data["end_time"])
    ) {
        json_response(["error" => "Verplichte velden ontbreken."], 400);
    }

    $stmt = $pdo->prepare("
        INSERT INTO shifts (company_id, user_id, shift_date, start_time, end_time, role)
        VALUES (:cid, :uid, :date, :start, :end, :role)
    ");

    $stmt->execute([
        ":cid"   => $data["company_id"],
        ":uid"   => $data["user_id"],
        ":date"  => $data["shift_date"],
        ":start" => $data["start_time"],
        ":end"   => $data["end_time"],
        ":role"  => $data["role"] ?? null
    ]);

    json_response([
        "success"  => true,
        "shift_id" => $pdo->lastInsertId()
    ]);
}



// =====================================================
// PUT – Shift updaten
// =====================================================
if ($method === "PUT") {
    $data = get_json_body();

    if (empty($data["id"])) {
        json_response(["error" => "Shift ID ontbreekt."], 400);
    }

    $stmt = $pdo->prepare("
        UPDATE shifts
        SET 
            user_id    = :uid,
            shift_date = :date,
            start_time = :start,
            end_time   = :end,
            role       = :role
        WHERE id = :id
    ");

    $stmt->execute([
        ":id"    => $data["id"],
        ":uid"   => $data["user_id"],
        ":date"  => $data["shift_date"],
        ":start" => $data["start_time"],
        ":end"   => $data["end_time"],
        ":role"  => $data["role"] ?? null
    ]);

    json_response(["success" => true]);
}



// =====================================================
// DELETE – Shift verwijderen
// =====================================================
if ($method === "DELETE") {

    if (empty($_GET["id"])) {
        json_response(["error" => "ID ontbreekt."], 400);
    }

    $stmt = $pdo->prepare("DELETE FROM shifts WHERE id = ?");
    $stmt->execute([$_GET["id"]]);

    json_response(["success" => true]);
}



// fallback
json_response(["error" => "Ongeldige request methode."], 405);
?>
