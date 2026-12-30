<?php
heading('Shipment tracking','Where’s my parcel?');
trackForm($code);
$record=findShipment($code);
if (!$record): ?>
<div class="message" role="status"><h2>Shipment not found</h2><p>Check the number on your receipt or choose a recent shipment below.</p></div>
<?php else:
try {$events=readScans($code,$before);} catch(Error $err){
    if (!$before||!str_contains($err->getMessage(),'each()')) throw $err;
    http_response_code(500);
    $events=null;
}
?>
<section class="sheet">
<div class="details">
<p class="kicker"><?=e($code)?> · <?=$record['service']?> · <?=$record['weight']?> kg</p>
<h2><?=$record['origin']?> <?=icon('arrow-right')?> <?=$record['destination']?></h2>
<?php if ($events===null):?>
<div class="message" role="alert"><?=icon('circle-alert')?><h3>Tracking stopped after the PHP upgrade</h3><p>The shipment is saved. The old tracking reader calls <code>each()</code>, which PHP 8 removed. Switch to After to read these same scans.</p><button class="cta" data-version="after">Use repaired tracking <?=icon('arrow-right')?></button></div>
<?php else:?>
<p class="status"><?=icon('circle-dot')?> <?=STAGES[$record['stage']]?></p>
<?php if($record['slot']&&$record['stage']===0):?><p>Pickup window · <?=e($record['slot'])?> PKT</p><?php endif ?>
<ol class="timeline">
<?php foreach(array_reverse($events) as $event):?>
<li><?=STAGES[$event['stage']]?><span><?=date('d M · H:i',$event['happened'])?> PKT</span></li>
<?php endforeach ?></ol>
<?php endif ?>
<a class="text-link" href="/upgrade">View compatibility report <?=icon('arrow-up-right')?></a>
</div>
<div class="art"><?php if($events!==null)routeArt($record['origin'],$record['destination'],$record['stage']);else { ?><strong>Scan history unavailable</strong><?php } ?><p>Route diagram · Last recorded stage</p></div>
</section>
<?php endif ?>
<h3>Recent shipments</h3>
<?php foreach (allShipments() as $s):?>
<a class="row" href="/track?id=<?=$s['ref']?>"><b><?=$s['ref']?></b><span><?=$s['origin']?> to <?=$s['destination']?></span><?=icon('arrow-right')?></a>
<?php endforeach ?>
