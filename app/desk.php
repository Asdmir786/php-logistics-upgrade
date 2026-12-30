<?php
$shipments=allShipments();
$groups=['all'=>'All shipments','pickup'=>'Awaiting pickup','moving'=>'On the move','done'=>'Delivered'];
$counts=array_fill_keys(array_keys($groups),0);
$counts['all']=count($shipments);
function stateGroup(int $stage): string { return $stage===0?'pickup':($stage===4?'done':'moving'); }
foreach($shipments as $r) $counts[stateGroup($r['stage'])]++;
$member=!empty($_SESSION['staff']);
?>
<div class="desk-head">
<div><?php heading('Ravaan operations','Dispatch dashboard'); ?>
<p><?=$member?'Dispatcher '.PRACTICE_ID.' · Record the next scan to update tracking.':'Read-only access · Sign in to record parcel scans.'?></p></div>
<div>
<?php if (!$member): ?>
<a class="cta" href="/login">Staff sign in <?=icon('arrow-right')?></a>
<?php else:?>
<button class="cta" data-role="exit">Sign out <?=icon('log-out')?></button>
<?php endif?>
</div>
</div>
<div class="filters" aria-label="Shipment status filters" role="group">
<?php foreach($groups as $key=>$label):?>
<button data-filter="<?=$key?>" aria-pressed="<?=$key==='all'?'true':'false'?>"><?=$label?><strong><?=$counts[$key]?></strong></button>
<?php endforeach ?>
</div>
<div class="queue">
<div class="tools"><h3>Dispatch queue</h3>
<label class="lookup"><?=icon('search')?><input type="search" placeholder="Number, route or service" aria-label="Find a shipment" id="lookup"></label></div>
<p id="none" hidden role="status">No shipments match. Select another status or clear your search.</p>
<?php foreach ($shipments as $r): ?>
<div class="row dispatch" data-group="<?=stateGroup($r['stage'])?>">
<a href="/track?id=<?=$r['ref']?>"><b><?=$r['ref']?> <?=icon('arrow-up-right')?></b><small><?=$r['origin']?> to <?=$r['destination']?> · <?=$r['service']?> · <?=$r['weight']?> kg</small></a>
<span><?=STAGES[$r['stage']]?><?php if(!$r['stage']):?><small><?=$r['slot']?></small><?php endif ?></span>
<?php if (!$member):?><a class="text-link" href="/track?id=<?=$r['ref']?>">Track parcel</a>
<?php elseif ($r['stage']<4):?><button class="cta" data-ref="<?=$r['ref']?>" data-stage="<?=$r['stage']?>">Mark <?=strtolower(STAGES[$r['stage']+1])?> <?=icon('arrow-right')?></button><?php else:?><b>Complete</b><?php endif ?>
</div>
<?php endforeach ?>
</div>
<div class="tools"><a href="/upgrade" class="text-link"><?=icon('shield-check')?> Upgrade report</a><a class="text-link" href="/ship">New pickup <?=icon('arrow-up-right')?></a></div>
<section class="ledger">
<h3>Latest scans</h3>
<p>Last eight events in this session · Pakistan time</p>
<?php foreach(run('SELECT ref,stage,happened FROM scans WHERE owner=? ORDER BY happened DESC,rowid DESC LIMIT 8',[$owner])->fetchAll() as $scan): ?>
<a class="row" href="/track?id=<?=$scan['ref']?>"><b><?=$scan['ref']?></b><span><?=STAGES[$scan['stage']]?></span><time datetime="<?=date('c',$scan['happened'])?>"><?=date('d M · H:i:s',$scan['happened'])?></time></a>
<?php endforeach?>
</section>
