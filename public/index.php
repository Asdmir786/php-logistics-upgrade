<?php
require __DIR__.'/../app/operations.php';
require __DIR__.'/../app/ui.php';
$path=trim(parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH),'/');
$pages=[''=>'Parcel delivery across Pakistan','track'=>'Track a shipment','ship'=>'Book a pickup','branches'=>'Find a branch','desk'=>'Dispatch desk','upgrade'=>'Upgrade report','login'=>'Staff sign in'];
if ($path==='login' && !empty($_SESSION['staff'])) { header('Location: /desk',true,303); exit; }
if (!isset($pages[$path])) {http_response_code(404);$path='missing';}
$code=is_string($_GET['id']??null)?strtoupper(substr(trim($_GET['id']),0,16)):'RW-104582';
$nav=['/ship'=>'Rates','/branches'=>'Locations','/desk'=>'Dashboard'];
?>
<!doctype html>
<html lang="en" class="<?=$before?'before':'after'?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="csrf" content="<?=$_SESSION['csrf']?>">
<title><?=e($pages[$path]??'Page unavailable')?> | Ravaan Logistics</title>
<link rel="preload" href="/media/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
<?php if($path==='login' || $path==='desk'):?><link rel="stylesheet" href="/login.css"><?php endif?>
<?php if($path==='login'):?><script src="/login.js" defer></script><?php endif?>
<link rel="icon" href="/mark.svg">
<script src="/site.js" defer></script>
<?php if($path===''):?>
<link rel="preload" as="image" href="/media/pass.webp">
<link rel="preload" as="image" href="/media/rig.webp">
<link rel="stylesheet" href="/journey.css">
<link rel="stylesheet" href="/drive.css">
<link rel="stylesheet" href="/letter.css">
<script type="module" src="/journey.js"></script>
<?php endif?>
<link rel="stylesheet" href="/dispatch.css">
<link rel="stylesheet" href="/motion.css">
<?php if($path===''):?><link rel="stylesheet" href="/sunday.css"><?php endif?>
<script src="/dispatch.js" defer></script>
</head>
<body class="<?=$path===''?'home':'inner'?>">
<?php if ($path===''):?>
<script src="/departure.js"></script>
<div class="departure" aria-hidden="true"><div><?=logomark()?><b>Ravaan</b></div></div>
<?php endif?>
<header><div class="wrap bar">
<?php logo()?>
<nav id="nav">
<a href="/track" <?=$path==='track'?'aria-current="page"':''?>>Tracking</a>
<div class="product-menu">
  <button aria-controls="products" aria-expanded="false">Services <?=icon('chevron-down')?></button>
  <div id="products" hidden>
    <div class="products-photo"><img src="/media/hero.webp" alt=""><span>Road freight</span></div>
    <div class="product-rows">
      <?php foreach(SERVICES as $key=>[$title,$glyph,$image,$desc,$max]):?>
      <a href="/ship?service=<?=$key?>" data-preview="<?=$image?>"><?=icon($glyph)?><b><?=$title?></b><small><?=$max?> kg max</small><?=icon('arrow-up-right')?></a>
      <?php endforeach?>
      <a class="all-services" href="/#delivery">Compare services <?=icon('arrow-right')?></a>
    </div>
  </div>
</div>
<?php foreach($nav as $url=>$name):?><a href="<?=$url?>" <?=('/'.$path===$url?'aria-current="page"':'')?>><?=$url==='/desk'?icon('layout-dashboard'):''?><?=$name?></a><?php endforeach ?>
<a class="mobile" href="/ship#pickup">Book pickup</a><a class="mobile" href="/upgrade">Upgrade report</a>
</nav>
<div class="version-controls">
<a class="report-icon" href="/upgrade" aria-label="Upgrade report" title="Upgrade report"><?=icon('shield-check')?></a>
<div class="switch" aria-label="Tracking software version" role="group">
<?php foreach(['before','after'] as $version):?><button data-version="<?=$version?>" aria-pressed="<?=($before===($version==='before'))?'true':'false'?>"><?=ucfirst($version)?></button><?php endforeach ?>
</div></div>
<a class="book" href="/ship#pickup">Book pickup <?=icon('arrow-up-right')?></a>
<button class="mobile hamburger" aria-label="Menu" aria-controls="nav" aria-expanded="false"><?=icon('menu')?><?=icon('x')?></button>
</div></header>
<main>
<?php if ($path==='') require __DIR__.'/../app/home.php'; else { ?>
<div class="wrap interior">
<?php if ($path==='missing'){heading('404','This route is unavailable.');actionLink('/','Back home');}
else require __DIR__.'/../app/'.$path.'.php'; ?>
</div>
<?php } ?>
</main>
<footer><div class="wrap">
<?php logo()?>
<a href="/desk">Dispatch desk <?=icon('arrow-up-right')?></a>
<a href="/upgrade">PHP upgrade report <?=icon('arrow-up-right')?></a>
<small>Ravaan Logistics · Pakistan</small>
</div></footer>
<div class="wipe" aria-hidden="true"><span></span></div><div id="notice" role="alert"></div>
</body></html>
