<?php
declare(strict_types=1);
define('RAVAAN_TEST_DIRECTORY', __DIR__.'/../.review/recovery-'.bin2hex(random_bytes(6)));
if (!is_dir(dirname(RAVAAN_TEST_DIRECTORY))) mkdir(dirname(RAVAAN_TEST_DIRECTORY),0700,true);
require __DIR__.'/../app/operations.php';
function verify(bool $valid,string $what): void {
    if (!$valid) throw new RuntimeException("Failed check: $what");
    echo "Passed · $what\n";
}
$beforeHash=snapshot();
$rows=scanRows();
$failed=false;
try { readScans('RW-104582',true); }
catch (Error $e) { $failed=str_contains($e->getMessage(),'each()'); }
verify($failed,'legacy reader reproduced the compatibility failure');
verify(snapshot()===$beforeHash,'legacy failure preserved shipment and scan contents');
foreach(SEEDED as [$ref, , , , , $stage]) {
    $expected=[];
    foreach($rows as $row) {
        if($row['ref']===$ref)$expected[]=['stage'=>$row['stage'],'happened'=>$row['happened']];
    }
    verify(readScans($ref,false)===$expected && count($expected)===$stage+1,"$ref timestamps and stages match");
}
verify(snapshot()===$beforeHash,'repaired reader preserved contents');
// Perform all writes in the unique test directory, never against the preview database.
$backup=RAVAAN_TEST_DIRECTORY.'/backup.sqlite';
$restore=RAVAAN_TEST_DIRECTORY.'/restored.sqlite';
$db->exec('VACUUM INTO '.$db->quote($backup));
run('UPDATE scans SET happened=happened+1 WHERE owner=?',[$owner]);
verify(snapshot()!==$beforeHash,'checksum caught a one-second drift');
$db=null;
verify(copy($backup,$restore),'restored the SQLite backup to a separate file');
$db=new PDO('sqlite:'.$restore,null,null,[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]);
verify(run('PRAGMA integrity_check')->fetchColumn()==='ok','restored database integrity');
verify(snapshot()===$beforeHash && scanRows()===$rows,'restored shipment and scan data match exactly');
