<?php
declare(strict_types=1);

const BRANCHES = [
    'Karachi' => ['KHI', 'SITE Industrial Area', 83, 358],
    'Hyderabad' => ['HDD','Auto Bhan Road', 133, 325],
    'Sukkur' => ['SKZ','Airport Road', 175, 256],
    'Multan' => ['MUX','Industrial Estate', 250, 165],
    'Lahore' => ['LHE','Kot Lakhpat', 363, 101],
    'Faisalabad' => ['LYP','Jaranwala Road', 299, 105],
    'Islamabad' => ['ISB','I-9 Industrial Area', 300, 28],
    'Peshawar' => ['PEW','Hayatabad', 215, 23],
    'Quetta' => ['UET','Airport Road', 68, 153],
];
const STAGES = ['Pickup booked', 'Collected', 'In transit', 'Out for delivery', 'Delivered'];
// Deliberately public. This practice shift is confined to the current visitor's own records.
const PRACTICE_ID = 'KHI-07';
const PRACTICE_PIN = '4826';
// Prices in PKR. Each service defines its own handling fee, half-kilo rate and weight ceiling.
const SERVICES = [
    'Road'=>['Road freight','truck','hero','Everyday parcels and packed cartons between branches.',30,0,55,2],
    'Express'=>['Priority express','clock','road','Next working day on short routes, two on longer ones.',15,260,100,1],
    'Merchant'=>['Shop dispatch','building-2','merchant','Send prepaid online orders with an individual tracking number per box.',10,65,45,2],
    'Return'=>['Customer returns','package-check','cargo','Collect a return from the customer’s branch and send it back to your store.',10,100,50,2],
    'Documents'=>['Document pouch','layers','origin','Protect signed papers in a sealed envelope with priority handling.',1,35,30,1],
];
const SEEDED = [
    ['RW-104582', 'Karachi', 'Lahore', 5.0, 'Road', 2],
    ['RW-104583', 'Islamabad', 'Peshawar', 1.5, 'Express', 1],
    ['RW-104584', 'Multan', 'Karachi', 7.0, 'Road', 4],
];
date_default_timezone_set('Asia/Karachi');
ini_set('display_errors', '0');
ini_set('session.use_strict_mode', '1');
session_name('ravaan_id');
session_set_cookie_params(['httponly'=>true, 'secure'=>isset($_SERVER['HTTPS']), 'samesite'=>'Lax']);
session_start();
header('Cache-Control: private, no-store');
header('X-Content-Type-Options: nosniff');
header("Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
$dir = (PHP_SAPI==='cli' && defined('RAVAAN_TEST_DIRECTORY')) ? RAVAAN_TEST_DIRECTORY : __DIR__.'/../var';
if (!is_dir($dir)) mkdir($dir,0700,true);
$db = new PDO("sqlite:$dir/shipments.sqlite",null,null,[PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
$db->exec("PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS shipments(
    owner TEXT, ref TEXT, origin TEXT, destination TEXT, weight REAL, service TEXT,
    stage INTEGER, booked INTEGER, slot TEXT, PRIMARY KEY(owner,ref));
    CREATE TABLE IF NOT EXISTS scans(
    owner TEXT, ref TEXT, stage INTEGER, happened INTEGER, PRIMARY KEY(owner,ref,stage))");
function run(string $sql, array $args = []): PDOStatement {
    global $db;
    $stmt = $db->prepare($sql);
    $stmt->execute($args);
    return $stmt;
}
if (!isset($_SESSION['owner'])) {
    $owner=bin2hex(random_bytes(16));
    $db->beginTransaction();
    foreach(SEEDED as [$ref,$from,$to,$kg,$service,$stage]) {
        $start=time()-($stage+1)*10800;
        run('INSERT INTO shipments VALUES(?,?,?,?,?,?,?,?,?)',[$owner,$ref,$from,$to,$kg,$service,$stage,$start,'']);
        for ($i=0;$i<=$stage;$i++) run('INSERT INTO scans VALUES(?,?,?,?)',[$owner,$ref,$i,$start+$i*10800]);
    }
    $db->commit();
    $_SESSION['owner']=$owner;
    $_SESSION['csrf']=bin2hex(random_bytes(24));
}
$owner=$_SESSION['owner'];
$before=$_SESSION['before']??false;

function allShipments(): array {
    return run('SELECT ref,origin,destination,service,stage,booked,weight,slot FROM shipments WHERE owner=? ORDER BY booked DESC, rowid DESC',[$_SESSION['owner']])->fetchAll();
}
function findShipment(string $ref): array|false {
    return run('SELECT ref,origin,destination,service,stage,booked,weight,slot FROM shipments WHERE owner=? AND ref=?',[$_SESSION['owner'],$ref])->fetch();
}
function readScans(string $ref, bool $legacy): array {
    $rows=run('SELECT stage,happened FROM scans WHERE owner=? AND ref=? ORDER BY stage',[$_SESSION['owner'],$ref])->fetchAll();
    return formatRows($rows,$legacy);
}
function scanRows(): array {
    return run('SELECT ref,stage,happened FROM scans WHERE owner=? ORDER BY ref,stage',[$_SESSION['owner']])->fetchAll();
}
function snapshot(): string {
    return hash('sha256', json_encode([allShipments(),scanRows()],JSON_THROW_ON_ERROR));
}
function formatRows(array $rows, bool $legacy): array {
    // Reproduce the original PHP 7.4 iteration on the upgrade target.
    $out=[];
    if ($legacy) {
        while ($pair=each($rows)) $out[]=$pair['value'];
    } else {
        foreach ($rows as $row) $out[]=$row;
    }
    return $out;
}
function estimate(string $from,string $to,float $kg,string $service,bool $legacy): array {
    if (!isset(BRANCHES[$from],BRANCHES[$to]) || $from===$to) throw new DomainException('Choose two different service cities.');
    if (!is_finite($kg)||$kg<0.1||$kg>30) throw new DomainException('Enter a weight from 0.1 to 30 kg.');
    if (!isset(SERVICES[$service])) throw new DomainException('Choose a service.');
    [$label,,,,$maximum,$fee,$rate,$days]=SERVICES[$service];
    if ($kg>$maximum) throw new DomainException("$label accepts up to $maximum kg. Reduce the weight or use road freight.");
    $lanes=formatRows(BRANCHES,$legacy);
    $a=$lanes[array_search($from,array_keys(BRANCHES),true)];
    $b=$lanes[array_search($to,array_keys(BRANCHES),true)];
    $long=hypot($a[2]-$b[2],$a[3]-$b[3])>220;
    return ['amount'=>($long?290:190)+(int)ceil($kg*2)*$rate+$fee,'days'=>$days+(int)$long];
}
function jsonReply(array $data,int $status=200): never {
    http_response_code($status);
    header('Content-Type: application/json');
    echo json_encode($data,JSON_THROW_ON_ERROR);
    exit;
}
function value(string $name):string {
    $s=$_POST[$name]??'';
    return is_string($s)?trim($s):'';
}
if (($_SERVER['REQUEST_METHOD']??'GET')==='POST') {
    if (!hash_equals($_SESSION['csrf'],value('csrf'))) jsonReply(['message'=>'Your session expired. Reload the page.'],403);
    $action=value('action');
    try {
        if ($action==='switch') {
            $_SESSION['before']=value('version')==='before';
            jsonReply(['ok'=>true]);
        }
        if ($action==='staff') {
            $role=value('role');
            if (!in_array($role,['dispatch','exit'],true)) jsonReply(['message'=>'Choose a valid role.'],422);
            if ($role==='dispatch' && (strtoupper(value('staffId'))!==PRACTICE_ID || value('pin')!==PRACTICE_PIN)) {
                jsonReply(['message'=>'The staff ID or PIN doesn’t match. Use the shift credentials above.'],401);
            }
            session_regenerate_id(true);
            $_SESSION['csrf']=bin2hex(random_bytes(24));
            $_SESSION['staff']=$role==='dispatch';
            jsonReply(['ok'=>true]);
        }
        if ($action==='advance') {
            if (empty($_SESSION['staff'])) jsonReply(['message'=>'Sign in to the dispatch desk first.'],403);
            $record=findShipment(value('ref'));
            if (!$record||$record['stage']>=4||strval($record['stage'])!==value('stage')) jsonReply(['message'=>'Shipment changed. Refresh to see the latest status.'],409);
            $n=$record['stage']+1;
            $db->beginTransaction();
            run('UPDATE shipments SET stage=? WHERE owner=? AND ref=?',[$n,$owner,$record['ref']]);
            run('INSERT INTO scans VALUES(?,?,?,?)',[$owner,$record['ref'],$n,time()]);
            $db->commit();
            jsonReply(['status'=>STAGES[$n]]);
        }
        if ($action==='estimate'||$action==='book') {
            $from=value('origin');$to=value('destination');$kg=filter_var(value('weight'),FILTER_VALIDATE_FLOAT);$service=value('service');
            $quote=estimate($from,$to,$kg===false?0.0:$kg,$service,$before);
            if ($action==='estimate') jsonReply($quote);
            $slot=value('slot');
            if (!in_array($slot,['09:00–12:00','12:00–15:00','15:00–18:00'],true)) throw new DomainException('Select a pickup window.');
            if (count(allShipments())>=53) throw new DomainException('This session has reached its pickup limit.');
            $key=value('key');
            if (!preg_match('/^[a-f0-9]{32}$/D',$key)) throw new DomainException('Reload the page to book.');
            if (isset($_SESSION['keys'][$key])) jsonReply(['ref'=>$_SESSION['keys'][$key]]);
            $ref='RW-'.strtoupper(bin2hex(random_bytes(4)));
            $db->beginTransaction();
            run('INSERT INTO shipments VALUES(?,?,?,?,?,?,?,?,?)',[$owner,$ref,$from,$to,$kg,$service,0,time(),date('d M',strtotime('tomorrow')).' · '.$slot]);
            run('INSERT INTO scans VALUES(?,?,?,?)',[$owner,$ref,0,time()]);
            $db->commit();
            $_SESSION['keys'][$key]=$ref;
            jsonReply(['ref'=>$ref],201);
        }
        jsonReply(['message'=>'Unknown action.'],400);
    } catch (DomainException $e) {
        jsonReply(['message'=>$e->getMessage()],422);
    } catch (Error $e) {
        if ($before && str_contains($e->getMessage(),'each()')) jsonReply(['message'=>'Rate lookup stopped. The old rate table uses each(), removed in PHP 8. Switch to After to calculate the same shipment.'],500);
        throw $e;
    }
}
