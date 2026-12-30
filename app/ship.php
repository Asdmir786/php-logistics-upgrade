<?php heading('Domestic delivery','Rates & pickup');
$preferred=is_string($_GET['service']??null)&&isset(SERVICES[$_GET['service']])?$_GET['service']:'Road'; ?>
<section class="sheet" id="pickup">
<form class="details" id="shipping">
<h3>Shipment details</h3>
<div class="fields">
<label>From<select name="origin"><?php options('Karachi')?></select></label>
<label>To<select name="destination"><?php options('Lahore')?></select></label>
<label>Weight (kg)<input type="number" name="weight" min="0.1" max="30" step="0.1" required value="<?=$preferred==='Documents'?'0.5':'5'?>"></label>
<label>Service<select name="service">
<?php foreach(SERVICES as $key=>[$title,,, $desc,$max]):?>
<option value="<?=$key?>" data-note="<?=e($desc)?> Limit <?=$max?> kg." <?=$preferred===$key?'selected':''?>><?=$title?></option>
<?php endforeach?>
</select></label>
</div>
<p class="product-note" aria-live="polite"></p>
<button class="cta" type="submit">Calculate rate <?=icon('arrow-right')?></button>
<p role="status" id="problem"></p>
</form>
<div class="booking">
<h3>Pickup estimate</h3>
<p id="summary">Get a quote to reserve a branch collection window for tomorrow. Prices include handling.</p>
<div id="parcel" aria-hidden="true">
<svg viewBox="0 0 340 155">
<path d="M6 115L125 54 238 115 333 66M29 120H309" fill="none" stroke="#7994ad" stroke-dasharray="4 6"/>
<g id="box-art">
<path fill="#ffc294" d="M170 7l65 30-65 30-65-30Z"/>
<path fill="#ef7130" d="M105 37l65 30v76l-65-30Z"/>
<path fill="#b34b19" d="M170 67l65-30v76l-65 30Z"/>
<path fill="#ffe5ca" d="M130 25l17-8 65 30-17 8Z"/>
<path fill="#fba57b" d="M195 55v24l17-8V47Z"/>
<path fill="#fff" d="M113 72l35 16v25l-35-16Z"/>
<path d="M119 79v17m4-15v13m3-11v12m8-8v13m6-10v14" stroke="#0d2636" stroke-width="2"/>
</g></svg>
</div>
<form id="confirm" hidden>
<input type="hidden" name="key" value="<?=bin2hex(random_bytes(16))?>">
<label>Pickup · <?=date('D d M',strtotime('tomorrow'))?>, PKT<select name="slot"><option>09:00–12:00</option><option>12:00–15:00</option><option>15:00–18:00</option></select></label>
<p>This booking stays in your browser session. No courier will be sent.</p>
<button class="cta">Confirm pickup <?=icon('check')?></button>
</form>
</div></section>
<p>Prices are in PKR. Maximum parcel weight is 30 kg.</p>
