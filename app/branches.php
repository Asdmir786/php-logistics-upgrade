<?php heading('Locations','Find a branch');
$selected=is_string($_GET['city']??null)&&isset(BRANCHES[$_GET['city']])?$_GET['city']:'Karachi'; ?>
<section class="sheet">
<div class="details">
<label>Search by city or branch code<input type="search" id="filter" placeholder="City or code"></label>
<p id="no-result" hidden>No branches found. Try a different city or code.</p>
<?php foreach([$selected=>BRANCHES[$selected]]+BRANCHES as $city=>[$code,$area]): ?>
<details class="branch" <?=$city===$selected?'open':''?>><summary><?=e($city)?> · <?=$code?> <?=icon('chevron-down')?></summary>
<p><?=e($area)?>, <?=e($city)?><br>Monday to Saturday · 09:00–18:00 PKT</p>
<a class="text-link" href="/ship?from=<?=urlencode($city)?>">Ship from here <?=icon('arrow-right')?></a></details>
<?php endforeach?>
</div>
<div class="art"><?php routeArt('Karachi','Lahore')?><p>Road network · Karachi to Lahore</p></div>
</section>
