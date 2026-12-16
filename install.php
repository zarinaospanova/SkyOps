<?php
// Creates the tables and loads the demo data. Open in the browser once:
//   https://your-site/install.php?key=skyops2026
require_once __DIR__ . '/seed.php';
header('Content-Type: text/html; charset=utf-8');
set_time_limit(300);

$key = $_GET['key'] ?? ($argv[1] ?? '');
if ($key !== INSTALL_KEY) {
    http_response_code(403);
    exit('<p style="font-family:sans-serif">Add <code>?key=...</code> (INSTALL_KEY from config.php) to the address.</p>');
}

$t0 = microtime(true);
try {
    $pdo = db();
    if (DB_DRIVER === 'mysql') $pdo->exec('SET FOREIGN_KEY_CHECKS=0');
    foreach (TABLES as $t) $pdo->exec("DROP TABLE IF EXISTS $t");
    if (DB_DRIVER === 'mysql') $pdo->exec('SET FOREIGN_KEY_CHECKS=1');
    foreach (schema_sql() as $s) $pdo->exec($s);
    $pdo->beginTransaction();
    $count = seed_all();
    $pdo->commit();
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) $pdo->rollBack();
    http_response_code(500);
    exit('<pre>Install failed: ' . htmlspecialchars($e->getMessage()) . '</pre>');
}
$sec = round(microtime(true) - $t0, 1);
echo "<div style='font-family:sans-serif;max-width:560px;margin:40px auto'><h2>SkyOps demo data loaded in {$sec} s</h2><table cellpadding=6>";
foreach ($count as $k => $v) echo "<tr><td>$k</td><td align=right><b>$v</b></td></tr>";
echo "</table><p><a href='./'>Open the system</a></p></div>";
