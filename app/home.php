<div class="route-film">
<section class="hero" aria-label="Delivery services">
<?php $slides=[
['hero','Pakistan','in motion.','Five kilos of cookbooks. One loose page Ali needs for Sunday dinner.','The journey','Karachi to Lahore'],
['arrival','Sunday is','coming.','Ali’s cooking for friends in his new flat. His mother’s recipe is still in Karachi.','The call','Lahore · Sunday evening'],
['origin','A favour','from home.','His sister Amna finds the page, folds it twice and tucks it into a cookbook.','The recipe','Karachi · Monday morning'],
['road','Will it get','there in time?','Follow Amna’s parcel through five cities to Ali’s door.','The promise','Karachi to Lahore']
];
foreach($slides as $i=>[$photo,$line1,$line2,$summary,$label]):?>
<div data-index="<?=$i?>" class="scene <?=$i===0?'current':''?>" aria-hidden="true">
<?php if($i===0):?>
<div class="drive">
  <div class="range"></div>
  <div class="barrier"></div>
  <div class="asphalt"></div>
  <div class="lorry">
    <div class="vehicle">
      <div class="bodywork"></div>
      <?php foreach ([80,217,287,612,679,743] as $hub):?>
        <i class="hub" style="--axis:<?=round($hub/8.5,3)?>%;--centre:<?=round(($hub-24)/8.02,3)?>%;"></i>
      <?php endforeach?>
      <div class="headlamp"></div>
    </div>
  </div>
  <div class="verge"></div>
</div>
<?php else:?>
<img src="/media/<?=$photo?>.webp" fetchpriority="low" alt="">
<?php endif?>
</div>
<?php endforeach?>
<div class="wrap hero-body">
<div class="feature">
<div aria-live="off" class="reel">
<?php foreach($slides as $i=>[$photo,$line1,$line2,$summary,$label,$chapter]):?>
<div class="copy" data-category="<?=e($label)?>" <?=$i?'hidden':''?>>
<a class="chapter-link" href="#journey"><i></i><?=$chapter?> <?=icon('arrow-down-right')?></a>
<<?=($i?'h2':'h1')?>><span><?=$line1?></span><span><?=$line2?></span></<?=($i?'h2':'h1')?>>
<p><?=$summary?></p>
</div>
<?php endforeach ?>
</div>
<?php trackForm('RW-104582')?>
</div>
<div class="rail">
<button data-dir="-1" aria-label="Previous service"><?=icon('arrow-left')?></button>
<button class="playback" aria-label="Pause story"><?=icon('pause')?><?=icon('play')?></button>
<button data-dir="1" aria-label="Next service"><?=icon('arrow-right')?></button>
<div class="chapters" role="group" aria-label="Parcel story">
<?php foreach($slides as $i=>$slide):?>
<button type="button" data-slide="<?=$i?>" aria-label="<?=e($slide[4])?>" title="<?=e($slide[4])?>"><span></span></button>
<?php endforeach?>
</div><span id="counter">01 / 04</span>
<span id="category">The journey</span>
<a href="#journey" class="route-tag" aria-label="Follow the parcel’s journey">Follow the parcel <?=icon('arrow-down')?></a>
</div>
</div>
</section>
<?php require __DIR__.'/journey.php'; ?>
<section class="sunday" aria-labelledby="table-title">
  <div class="table-scene">
    <img src="/media/sunday.webp" width="1672" height="941" alt="Ammi’s biryani on Ali’s table in Lahore" loading="lazy">
    <div class="wrap">
      <div class="table-copy">
        <p class="slate"><span>Lahore</span> Sun · 18:40</p>
        <h2 id="table-title">He used<br><em>all six.<svg viewBox="0 0 296 26" preserveAspectRatio="none" aria-hidden="true"><path d="M4 22 Q120 -2 291 9 Q205 10 165 19" pathLength="1"/></svg></em></h2>
        <p>When Amna calls to ask about the chillies, Ali’s friends are already back for seconds.</p>
        <a href="#delivery">Send a parcel of your own <?=icon('arrow-down')?></a>
      </div>
    </div>
  </div>
</section>
</div>
<div class="wrap actions" id="services-menu">
<?php foreach([['calculator','Calculate rates','/ship'],['package','Book a pickup','/ship#pickup'],['map-pin','Find a branch','/branches'],['route','Track shipment','/track']] as [$glyph,$label,$url]):?>
<a href="<?=$url?>"><?=icon($glyph)?><?=$label?><?=icon('arrow-up-right')?></a>
<?php endforeach ?>
</div>
<section id="delivery" class="wrap service reveal">
<div class="service-copy">
<p class="kicker">Domestic delivery</p>
<h2>What’s in<br>your box?</h2>
<p id="services">Amna chose road freight for the cookbooks. Pick a service for your parcel and check the rate between branches.</p>
<?php foreach(SERVICES as $key=>[$name,$glyph,$image,$desc,$max,,,$days]):?>
<details name="delivery" class="method" data-photo="<?=$image?>" <?=$key==='Merchant'?'open':''?>>
<summary><?=icon($glyph)?><?=$name?> <?=icon('chevron-down')?></summary>
<p><?=e($desc)?> Up to <?=$max?> kg · <?=$days?>–<?=$days+1?> working days.</p>
<a class="text-link" href="/ship?service=<?=$key?>">Get a quote <?=icon('arrow-right')?></a>
</details>
<?php endforeach?>
</div>
<figure class="method-photo">
<?php foreach(SERVICES as $key=>[$name,,$image]):?>
<img class="<?=$key==='Merchant'?'visible':''?>" data-media="<?=$image?>" loading="lazy" src="/media/<?=$key==='Merchant'?'dispatch-counter':$image?>.webp" alt="<?=$key==='Merchant'?'A shopkeeper handing a parcel to a Ravaan courier at her shop door':''?>">
<?php endforeach?>
<figcaption>
  <div class="service-label"><span>03 / 05</span><strong>Shop dispatch</strong></div>
  <div class="service-arrows">
    <button type="button" aria-label="Previous delivery service" data-shift="-1"><?=icon('arrow-left')?></button>
    <button type="button" aria-label="Next delivery service" data-shift="1"><?=icon('arrow-right')?></button>
  </div>
</figcaption>
</figure>
</section>

<section id="network" class="ports reveal">
<img loading="lazy" src="/media/network.webp" alt="The port of Karachi from above">
<div class="wrap">
<div class="service-copy"><p class="kicker">Branch network</p><h2>Where to next?</h2><p>Send a box from Karachi to Lahore like Amna did, or choose your own route.</p>
<form class="next-route" action="/ship" method="get">
  <label>From<select name="from" aria-label="Send from"><?php options('Karachi')?></select></label>
  <button type="button" aria-label="Reverse route"><?=icon('arrow-right')?></button>
  <label>To<select name="to" aria-label="Send to"><?php options('Lahore')?></select></label>
  <input type="hidden" name="service" value="Road">
  <button class="cta" type="submit">Get a rate <?=icon('arrow-up-right')?></button>
</form>
</div>
<div class="airmail" aria-hidden="true">
  <span>KHI</span>
  <svg viewBox="0 0 330 100" fill="none"><path d="M10 90 Q165 -70 320 90" pathLength="1"/><circle cx="10" cy="90" r="6"/><circle cx="320" cy="90" r="6"/>
    <g class="beacon" transform="translate(320,90)"><circle r="23"/><circle r="10"/></g></svg>
  <span>LHE</span>
</div>
<a class="directory" href="/branches">Explore locations <?=icon('arrow-up-right')?></a>
<div class="region-links">
<?php foreach(BRANCHES as $city=>$branch):?>
  <a data-code="<?=e($branch[0])?>" href="/branches?city=<?=urlencode($city)?>"><?=e($city)?> <?=icon('arrow-up-right')?></a>
<?php endforeach ?>
</div>
</div>
</section>
