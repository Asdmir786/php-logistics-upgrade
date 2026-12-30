<?php
$ships=allShipments();
$source=scanRows();
$startHash=snapshot();
$legacy="Available";
try{readScans('RW-104582',true);}catch(Error $e){$legacy=$e->getMessage();}
$checks=[];
$count=0;
$matched=0;
foreach($ships as $r){
    $ref=$r['ref'];
    $rows=readScans($ref,false);
    $original=[];
    foreach($source as $row){
        if($row['ref']===$ref)$original[]=['stage'=>$row['stage'],'happened'=>$row['happened']];
    }
    $checks[$ref]=[
        'from'=>$r['origin'],'to'=>$r['destination'],'count'=>count($rows),
        'ok'=>$original===$rows && array_column($rows,'stage')===range(0,$r['stage'])
    ];
    $count+=count($rows);
    if ($checks[$ref]['ok']) $matched+=count($rows);
}
$endHash=snapshot();
heading('Operations · Runtime checks','Upgrade report'); ?>
<section class="sheet">
<div class="details"><h2>One shipment.<br>Two readers.</h2><p>Moving a PHP 7.4 tracking reader to PHP 8 breaks its call to <code>each()</code>. The new reader loops over the same scans using <code>foreach</code>.</p><p>Both readers run on PHP <?=PHP_VERSION?>. Switch versions on the tracking page to see the result.</p><?php actionLink('/track?id=RW-104582','Track RW-104582')?></div>
<div class="booking"><h3>Reader checks</h3>
<p>Legacy reader</p><code><?=e($legacy)?></code><p>Repaired reader</p><strong><?=$count?> scans across <?=count($ships)?> shipments</strong>
<p>Shipment and scan checksum · <?=hash_equals($startHash,$endHash)?'Unchanged':'Changed'?></p><small><?=substr($startHash,0,12)?> → <?=substr($endHash,0,12)?></small></div></section>
<section class="ledger">
<h3><?=$matched?> of <?=count($source)?> scans verified</h3>
<p>Each stage and timestamp returned by the new reader is checked against the stored events. Select a shipment to see its timeline.</p>
<?php foreach($checks as $ref=>$check): ?>
<a class="row" href="/track?id=<?=e($ref)?>"><b><?=e($ref)?></b><span><?=e($check['from'])?> to <?=e($check['to'])?></span><strong><?=$check['count']?> scans · <?=$check['ok']?'Match':'Review'?></strong><?=icon('arrow-right')?></a>
<?php endforeach ?>
</section>
<h3>Data protection</h3>
<p>These are checks of this running application. They do not certify a production environment.</p>
<?php foreach(['Session cookie'=>session_get_cookie_params()['httponly']?'HTTP-only · '.session_get_cookie_params()['samesite']:'Inspect settings',
'Form submissions'=>isset($_SESSION['csrf'])?'Session token required':'Token missing',
'Shipment records'=>'Scoped to this browser session',
'PHP error display'=>ini_get('display_errors')?'Enabled':'Disabled',
'SQLite integrity'=>run('PRAGMA quick_check')->fetchColumn(),
'Dispatcher access'=>!empty($_SESSION['staff'])?'Active · Can record scans':'Read-only · Start a shift to record scans'] as $label=>$result):?>
<div class="row"><b><?=$label?></b><span><?=e($result)?></span></div>
<?php endforeach ?>
<a href="/desk" class="text-link">Open dispatch desk <?=icon('arrow-right')?></a>
