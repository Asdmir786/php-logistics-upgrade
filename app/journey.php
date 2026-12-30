<?php
$chapters=[
    ['Karachi','Mon · 09:12','Packed with','a little extra.','Before sealing the box, Amna checks the recipe one last time. Six green chillies. Just as their mother wrote it.'],
    ['Hyderabad','Mon · 13:40','One label.','All the way.','At the sorting belt, a scan sends Amna’s parcel to the Lahore bay. The same barcode follows it through every handoff.'],
    ['Sukkur','Mon · 18:25','The night','shift takes over.','As the sun goes down, a new crew signs for the load. The truck heads north alongside the Indus.'],
    ['Multan','Tue · 06:15','One last','transfer.','Arrival at the Multan hub is logged at first light. A second scan clears the parcel for the morning run into Lahore.'],
    ['Lahore','Tue · 16:32','A taste','of home.','Ali signs for the parcel. Before Amna can check the tracking page, her phone rings. “Did she really mean six green chillies?”'],
];
?>
<section class="journey" id="journey" aria-label="Amna to Ali from Karachi to Lahore">
  <div class="story-tape" aria-hidden="true"><div><?php for ($repeat=0;$repeat<8;$repeat++):?> <b>Ravaan</b> <?=icon('move-right')?> KHI &nbsp; / &nbsp; LHE &nbsp; • &nbsp; ROAD &nbsp; / &nbsp; 5 KG <?php endfor?></div></div>
<div class="journey-hold">
<div class="journey-stage" data-chapter="0">
  <div class="recipe" aria-hidden="true">
    <div class="recipe-sheet">
      <span>Ammi’s biryani</span>
      <div>2 cups basmati rice</div>
      <div>3 onions, sliced thin</div>
      <div><em>6 green chillies<svg viewBox="0 0 210 50" preserveAspectRatio="none"><path pathLength="1" d="M180 7C125 -4 0 1 5 29S211 48 205 21Q202 6 150 5"/></svg></em></div>
      <div>Fresh mint, a handful</div>
    </div>
  </div>
  <div class="film" aria-hidden="true">
    <?php foreach([0=>'origin',2=>'road',4=>'arrival'] as $index=>$scene):?>
      <div data-frame="<?=$index?>" class="still <?=$index===0?'on':''?>"><img loading="lazy" src="/media/<?=$scene?>.webp" alt=""></div>
    <?php endforeach ?>
    <div class="still studio" data-frame="1">
      <div class="tower">LHE</div>
      <div class="model">
        <div class="carton">
          <div class="face lid"><div class="seal"></div></div>
          <div class="face front">
            <div class="seal"></div>
            <div class="waybill"><b>KHI <?=icon('arrow-right')?> LHE</b><em>DOMESTIC · ROAD</em><i></i><strong>LHE / BAY 04</strong></div>
            <div class="print"><img src="/mark.svg" alt="">Ravaan</div>
            <div class="handling">↑↑</div>
          </div>
          <div class="face side"><img src="/mark.svg" alt=""><div>RAVAAN LOGISTICS</div></div>
          <div class="beam"></div>
        </div>
      </div>
    </div>
    <div class="still chart" data-frame="3">
      <div class="tower">MUX</div>
      <div class="map-shell"><?php routeArt('Karachi','Lahore',0)?></div>
    </div>
  </div>
  <div class="wrap story">
    <div class="film-title"><span><?=icon('package')?> Amna to Ali</span><span><span class="journey-code">KHI <?=icon('move-right')?> LHE</span> <a href="#services-menu">Skip story <?=icon('arrow-down')?></a></span></div>
    <div class="captions" id="step-text" aria-live="off">
    <?php foreach($chapters as $i=>[$city,$time,$first,$second,$story]): ?>
      <article <?=$i?'hidden':''?>>
        <div class="slate"><span><?=$city?></span> <?=$time?></div>
        <h2><?=$first?><br><?=$second?></h2>
        <p><?=$story?></p>
      </article>
    <?php endforeach ?>
    </div>
    <div class="waypoints" role="group" aria-label="Journey chapters">
       <div class="line" aria-hidden="true"><span></span></div>
       <?php foreach($chapters as $i=>[$city]):?>
          <button data-stop="<?=$i?>" aria-label="<?=$city?> · <?=BRANCHES[$city][0]?>" aria-pressed="<?=$i===0?'true':'false'?>" aria-controls="step-text">
             <i></i><span><?=$city?></span><b><?=BRANCHES[$city][0]?></b>
          </button>
       <?php endforeach ?>
    </div>
  </div>
</div>
  </div>
</section>
