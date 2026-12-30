<?php
function e(string|int $s):string{return htmlspecialchars((string)$s,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');}
function icon(string $name):string{
    return str_replace('<svg','<svg aria-hidden="true"',file_get_contents(__DIR__."/../public/icons/$name.svg"));
}
function logomark():string{
    return str_replace('fill="#ff681d"','fill="currentColor" aria-hidden="true"', file_get_contents(__DIR__.'/../public/mark.svg'));
}
function logo():void{ ?>
<a class="brand" href="/" aria-label="Ravaan Logistics home">
<?=logomark()?>
<span>Ravaan<small>Logistics</small></span></a>
<?php }
function trackForm(string $ref):void{ ?>
<form method="get" action="/track" class="tracker">
<label><?=icon('scan-line')?><input name="id" aria-label="Tracking number" placeholder="Enter tracking number" value="<?=e($ref)?>" maxlength="16" required spellcheck="false"></label>
<button>Track <?=icon('arrow-right')?></button>
</form>
<?php }
function options(string $current):void{
    foreach(BRANCHES as $city=>$branch) echo '<option '.($city===$current?'selected':'').'>'.$city.'</option>';
}
function routeArt(string $from,string $to,int $stage=4):void{
    $points=[];
    foreach(BRANCHES as $city=>$v) $points[$city]=[$v[2],$v[3]];
    $intermediate=($from==='Karachi'&&$to==='Lahore')?['Hyderabad','Sukkur','Multan']:[];
    $path='M'.implode(' L',array_map(fn($city)=>implode(',',$points[$city]),[$from,...$intermediate,$to]));
    ?>
<svg class="route-map" viewBox="0 -4 425 400" role="img" aria-label="Route diagram from <?=e($from)?> to <?=e($to)?>">
<defs>
<pattern id="dots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".85" fill="#9eb4cc" opacity=".35"/></pattern>
</defs>
<rect width="425" height="400" fill="url(#dots)"/>
<g fill="none" stroke="#7790b0" stroke-opacity=".35" stroke-width="1.25"><path d="M83 358L133 325L175 256L250 165L363 101L300 28L215 23M250 165L299 105L300 28M299 105L363 101M68 153L175 256M68 153L83 358"/></g>
<path d="<?=$path?>" fill="none" stroke="#fff" stroke-dasharray="3 6" stroke-width="2"/>
<path class="draw" d="<?=$path?>" fill="none" stroke="var(--hot)" stroke-width="3" pathLength="100" stroke-dasharray="100" style="--finish:<?=100-$stage*25?>"/>
<?php foreach($points as $city=>[$x,$y]):
$active=$city===$from||$city===$to; ?>
<g transform="translate(<?=$x?> <?=$y?>)" fill="<?=$active?'#fff':'#b5c6d8'?>">
<circle r="<?=$active?6:3?>" fill="<?=$active?'var(--hot)':'#829ab6'?>"/>
<?php if ($active):?><circle r="11" fill="none" stroke="var(--hot)"/><?php endif ?>
<text y="<?=$city==='Faisalabad'?21:-15?>" font-size="<?=$active?15:12?>" text-anchor="middle" font-weight="<?=$active?700:500?>"><?=e($city)?></text>
</g>
<?php endforeach ?>
<circle class="van" r="6" fill="white" stroke="var(--hot)" stroke-width="3"></circle></svg>
<?php }
function heading(string $caption,string $title):void{ ?>
<p class="kicker"><?=e($caption)?></p><h1><?=e($title)?></h1>
<?php }
function actionLink(string $href,string $label):void{ ?>
<a class="cta" href="<?=e($href)?>"><?=e($label)?> <?=icon('arrow-up-right')?></a>
<?php }
