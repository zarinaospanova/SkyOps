<?php
// Generates the demo data. Everything is relative to "today", so the
// demo always has past flights (history) and upcoming flights to sell.
require_once __DIR__ . '/db.php';

// Collects rows and writes them 150 at a time: far fewer round trips to MySQL.
class Batch {
    private array $rows = [];
    public int $n = 0;
    public function __construct(private string $table, private array $cols, private ?Batch $parent = null) {}
    public function add(array $r): void { $this->rows[] = $r; $this->n++; if (count($this->rows) >= 150) $this->flush(); }
    public function flush(): void {
        if (!$this->rows) return;
        if ($this->parent) $this->parent->flush();
        $ph = '(' . implode(',', array_fill(0, count($this->cols), '?')) . ')';
        $sql = 'INSERT INTO ' . $this->table . ' (' . implode(',', $this->cols) . ') VALUES ' . implode(',', array_fill(0, count($this->rows), $ph));
        db()->prepare($sql)->execute(array_merge(...$this->rows));
        $this->rows = [];
    }
}

const SAMPLE = 0.012;   // share of seats bought in the app or on the website

function seed_all(): array {
    mt_srand(2026);
    $pdo = db();
    $today = new DateTimeImmutable('today');
    $start = $today->modify('-60 days');
    $end = $today->modify('+40 days');
    $nowTs = time();
    $count = [];

    // ---------- airports ----------
    // [code, city, country, lat, lon, UTC offset min, currency, per USD, mean Jan °C, mean Jul °C]
    $airports = [
        ['ALA', 'Almaty', 'Kazakhstan', 43.35, 77.04, 300, 'KZT', 457, -4, 24], ['NQZ', 'Astana', 'Kazakhstan', 51.02, 71.47, 300, 'KZT', 457, -14, 21],
        ['CIT', 'Shymkent', 'Kazakhstan', 42.36, 69.48, 300, 'KZT', 457, -1, 27], ['SCO', 'Aktau', 'Kazakhstan', 43.86, 51.09, 300, 'KZT', 457, 1, 27],
        ['GUW', 'Atyrau', 'Kazakhstan', 47.12, 51.82, 300, 'KZT', 457, -7, 26], ['AKX', 'Aktobe', 'Kazakhstan', 50.25, 57.21, 300, 'KZT', 457, -13, 22],
        ['UKK', 'Oskemen', 'Kazakhstan', 50.04, 82.49, 300, 'KZT', 457, -15, 21], ['KZO', 'Kyzylorda', 'Kazakhstan', 44.71, 65.59, 300, 'KZT', 457, -8, 27],
        ['KGF', 'Karaganda', 'Kazakhstan', 49.67, 73.33, 300, 'KZT', 457, -13, 20], ['PWQ', 'Pavlodar', 'Kazakhstan', 52.20, 77.07, 300, 'KZT', 457, -15, 21],
        ['KSN', 'Kostanay', 'Kazakhstan', 53.21, 63.55, 300, 'KZT', 457, -15, 20], ['URA', 'Oral', 'Kazakhstan', 51.15, 51.54, 300, 'KZT', 457, -11, 22],
        ['PLX', 'Semey', 'Kazakhstan', 50.35, 80.23, 300, 'KZT', 457, -15, 21], ['HSA', 'Turkistan', 'Kazakhstan', 43.31, 68.25, 300, 'KZT', 457, -2, 28],
        ['DMB', 'Taraz', 'Kazakhstan', 42.85, 71.30, 300, 'KZT', 457, -4, 25],
        ['DXB', 'Dubai', 'UAE', 25.25, 55.36, 240, 'AED', 3.67, 19, 36], ['IST', 'Istanbul', 'Turkey', 41.27, 28.75, 180, 'TRY', 42.5, 6, 24],
        ['AYT', 'Antalya', 'Turkey', 36.90, 30.80, 180, 'TRY', 42.5, 10, 28], ['TAS', 'Tashkent', 'Uzbekistan', 41.26, 69.28, 300, 'UZS', 12600, 2, 27],
        ['FRU', 'Bishkek', 'Kyrgyzstan', 43.06, 74.48, 360, 'KGS', 87.4, -3, 25], ['ICN', 'Seoul', 'South Korea', 37.46, 126.44, 540, 'KRW', 1390, -2, 26],
        ['BKK', 'Bangkok', 'Thailand', 13.69, 100.75, 420, 'THB', 33.1, 27, 29], ['HKT', 'Phuket', 'Thailand', 8.11, 98.31, 420, 'THB', 33.1, 27, 28],
        ['FRA', 'Frankfurt', 'Germany', 50.03, 8.57, 60, 'EUR', 0.86, 1, 19], ['LHR', 'London', 'United Kingdom', 51.47, -0.45, 0, 'GBP', 0.75, 5, 17],
        ['AMS', 'Amsterdam', 'Netherlands', 52.31, 4.76, 60, 'EUR', 0.86, 3, 17], ['CDG', 'Paris', 'France', 49.01, 2.55, 60, 'EUR', 0.86, 5, 20],
        ['PEK', 'Beijing', 'China', 40.08, 116.58, 480, 'CNY', 7.1, -4, 27], ['PVG', 'Shanghai', 'China', 31.14, 121.81, 480, 'CNY', 7.1, 5, 28],
        ['URC', 'Urumqi', 'China', 43.91, 87.47, 480, 'CNY', 7.1, -12, 24], ['CAN', 'Guangzhou', 'China', 23.39, 113.30, 480, 'CNY', 7.1, 14, 29],
        ['DEL', 'Delhi', 'India', 28.56, 77.10, 330, 'INR', 88.2, 14, 31], ['GOI', 'Goa', 'India', 15.38, 73.83, 330, 'INR', 88.2, 25, 27],
        ['TBS', 'Tbilisi', 'Georgia', 41.67, 44.95, 240, 'GEL', 2.7, 2, 24], ['GYD', 'Baku', 'Azerbaijan', 40.47, 50.05, 240, 'AZN', 1.7, 4, 26],
        ['DYU', 'Dushanbe', 'Tajikistan', 38.54, 68.83, 300, 'TJS', 9.5, 2, 28], ['MLE', 'Male', 'Maldives', 4.19, 73.53, 300, 'MVR', 15.4, 28, 28],
        ['JED', 'Jeddah', 'Saudi Arabia', 21.68, 39.16, 180, 'SAR', 3.75, 24, 33], ['SSH', 'Sharm el-Sheikh', 'Egypt', 27.98, 34.39, 120, 'EGP', 48.5, 17, 32],
        ['CXR', 'Nha Trang', 'Vietnam', 11.99, 109.22, 420, 'VND', 26100, 24, 29],
    ];
    $st = $pdo->prepare('INSERT INTO airports (code, city, country, lat, lon, tz_min, currency, per_usd, t_jan, t_jul) VALUES (?,?,?,?,?,?,?,?,?,?)');
    foreach ($airports as $a) $st->execute($a);
    $count['airports'] = count($airports);

    // ---------- routes: 56 city pairs flown both ways = 112 routes in 20 countries ----------
    // [hub, destination, minutes, base fare KZT, flights a week each way, departure hours from the hub, aircraft]
    $pairs = [
        ['ALA', 'NQZ', 100, 32000, 35, [7, 10, 13, 16, 19], 'A321neo'],
        ['ALA', 'CIT', 85, 27000, 14, [8, 18], 'A320neo'], ['ALA', 'SCO', 170, 46000, 7, [11], 'A320neo'], ['ALA', 'GUW', 165, 43000, 7, [14], 'A320neo'],
        ['ALA', 'AKX', 150, 39000, 4, [16], 'E190-E2'], ['ALA', 'UKK', 85, 29000, 7, [18], 'E190-E2'], ['ALA', 'KZO', 100, 30000, 3, [10], 'E190-E2'],
        ['ALA', 'KGF', 95, 30000, 7, [9], 'E190-E2'], ['ALA', 'PWQ', 105, 33000, 4, [12], 'E190-E2'], ['ALA', 'KSN', 150, 41000, 4, [15], 'E190-E2'],
        ['ALA', 'URA', 180, 47000, 3, [8], 'A320neo'], ['ALA', 'PLX', 85, 28000, 3, [17], 'E190-E2'], ['ALA', 'HSA', 90, 28000, 4, [13], 'A320neo'],
        ['NQZ', 'CIT', 120, 33000, 7, [12], 'A320neo'], ['NQZ', 'SCO', 165, 45000, 4, [15], 'A320neo'], ['NQZ', 'GUW', 140, 41000, 7, [9], 'A320neo'],
        ['NQZ', 'AKX', 115, 36000, 4, [11], 'E190-E2'], ['NQZ', 'UKK', 95, 30000, 7, [17], 'E190-E2'], ['NQZ', 'KZO', 115, 32000, 3, [14], 'E190-E2'],
        ['NQZ', 'URA', 140, 42000, 4, [8], 'E190-E2'], ['NQZ', 'HSA', 120, 33000, 3, [13], 'A320neo'], ['NQZ', 'DMB', 120, 33000, 3, [16], 'E190-E2'],
        ['ALA', 'DXB', 285, 145000, 7, [23], 'A321LR'], ['ALA', 'IST', 360, 168000, 7, [6], 'A321LR'], ['ALA', 'AYT', 345, 155000, 3, [5], 'A321LR'],
        ['ALA', 'TAS', 75, 56000, 7, [15], 'E190-E2'], ['ALA', 'FRU', 50, 42000, 7, [9], 'E190-E2'], ['ALA', 'ICN', 360, 189000, 4, [22], 'A321LR'],
        ['ALA', 'BKK', 420, 212000, 3, [21], 'B767'], ['ALA', 'HKT', 465, 225000, 3, [20], 'B767'], ['ALA', 'FRA', 420, 229000, 4, [8], 'B767'],
        ['ALA', 'LHR', 480, 259000, 3, [7], 'B767'], ['ALA', 'AMS', 450, 239000, 2, [9], 'A321LR'], ['ALA', 'CDG', 470, 249000, 2, [8], 'A321LR'],
        ['ALA', 'PEK', 260, 158000, 4, [10], 'A321LR'], ['ALA', 'PVG', 330, 172000, 3, [11], 'A321LR'], ['ALA', 'URC', 100, 68000, 4, [12], 'A320neo'],
        ['ALA', 'DEL', 210, 118000, 4, [1], 'A321LR'], ['ALA', 'GOI', 330, 159000, 2, [2], 'A321LR'], ['ALA', 'TBS', 270, 121000, 3, [12], 'A320neo'],
        ['ALA', 'GYD', 220, 108000, 3, [14], 'A320neo'], ['ALA', 'DYU', 105, 62000, 3, [16], 'E190-E2'], ['ALA', 'MLE', 420, 235000, 2, [4], 'B767'],
        ['ALA', 'JED', 390, 185000, 2, [3], 'A321LR'], ['ALA', 'SSH', 380, 172000, 2, [6], 'A321LR'], ['ALA', 'CXR', 420, 205000, 2, [23], 'A321LR'],
        ['NQZ', 'DXB', 300, 149000, 7, [2], 'A321LR'], ['NQZ', 'IST', 330, 165000, 4, [7], 'A321LR'], ['NQZ', 'FRA', 390, 222000, 7, [9], 'B767'],
        ['NQZ', 'LHR', 450, 252000, 3, [8], 'B767'], ['NQZ', 'PEK', 300, 165000, 4, [11], 'A321LR'], ['NQZ', 'ICN', 390, 195000, 3, [23], 'A321LR'],
        ['NQZ', 'TAS', 150, 66000, 4, [15], 'A320neo'], ['NQZ', 'TBS', 300, 129000, 2, [13], 'A320neo'], ['NQZ', 'JED', 400, 189000, 2, [4], 'A321LR'],
        ['NQZ', 'CAN', 360, 176000, 2, [10], 'A321LR'],
    ];
    $planes = ['A321neo' => [196, 16], 'A320neo' => [168, 16], 'E190-E2' => [108, 12], 'A321LR' => [166, 16], 'B767' => [223, 30]];
    $kz = array_column(array_filter($airports, fn($a) => $a[2] === 'Kazakhstan'), 0);
    $hubOf = [];
    $dayPlan = fn(int $n) => $n >= 7 ? [1, 2, 3, 4, 5, 6, 7] : array_slice([[1], [1, 5], [1, 3, 6], [1, 3, 5, 7], [1, 2, 4, 5, 7], [1, 2, 3, 5, 6, 7]][$n - 1], 0);
    $routes = [];
    foreach ($pairs as $pi => [$hub, $dst, $mins, $fare, $per, $hours, $plane]) {
        $days = array_map(fn($d) => (($d - 1 + $pi) % 7) + 1, $dayPlan(min(7, $per)));   // spread non-daily routes over the week
        $back = array_map(fn($h) => (int)(($h + ceil($mins / 60) + 1) % 24), $hours);
        $routes[] = [$hub, $dst, $mins, $fare, $hours, $days, $plane];
        $routes[] = [$dst, $hub, $mins, $fare, $back, $days, $plane];
    }
    $st = $pdo->prepare('INSERT INTO routes (origin, dest, duration_min, base_fare, intl) VALUES (?,?,?,?,?)');
    $routeRows = [];
    foreach ($routes as $i => $r) {
        $intl = in_array($r[0], $kz) && in_array($r[1], $kz) ? 0 : 1;
        $st->execute([$r[0], $r[1], $r[2], $r[3], $intl]);
        $routeRows[] = ['id' => (int)$pdo->lastInsertId(), 'r' => $r, 'intl' => $intl, 'pop' => 0.70 + mt_rand(0, 20) / 100];
    }
    $count['routes'] = count($routes);

    // ---------- fleet: registration, hours, maintenance ----------
    $fleetPlan = ['A321neo' => 10, 'A320neo' => 12, 'E190-E2' => 10, 'A321LR' => 12, 'B767' => 4];
    $fleet = []; $acId = 0;
    $stA = $pdo->prepare('INSERT INTO aircraft (reg, type, built_year, hours, since_check, check_every, status, base) VALUES (?,?,?,?,?,?,?,?)');
    foreach ($fleetPlan as $type => $n) {
        for ($k = 0; $k < $n; $k++) {
            $acId++;
            $every = $type === 'B767' ? 600 : 750;
            $since = mt_rand(40, $every - 40);
            if ($acId % 13 === 0) $since = $every - mt_rand(5, 25);   // a few close to their next check
            $status = $acId === 7 ? 'maintenance' : 'active';
            $stA->execute(['UP-' . ['A321neo' => 'A21', 'A320neo' => 'A20', 'E190-E2' => 'E19', 'A321LR' => 'A2L', 'B767' => 'B67'][$type] . str_pad((string)($k + 1), 2, '0', STR_PAD_LEFT),
                $type, $type === 'B767' ? mt_rand(2013, 2016) : mt_rand(2018, 2025), mt_rand(3000, 26000), $since, $every, $status, $k % 3 === 2 ? 'NQZ' : 'ALA']);
            $fleet[$type][] = $acId;
        }
    }
    $count['aircraft'] = $acId;
    $acCount = [];
    $reasonsPick = function (string $o, int $h, int $m) {
        $w = ['late_arrival' => 34, 'weather' => 14, 'technical' => 14, 'atc' => 12, 'airport' => 14, 'crew' => 7, 'catering' => 5];
        if ($o === 'ALA' && ($h >= 18 || $h < 3) && in_array($m, [11, 12, 1, 2])) $w['weather'] = 70;
        $r = mt_rand(1, array_sum($w));
        foreach ($w as $k => $v) { $r -= $v; if ($r <= 0) return $k; }
        return 'late_arrival';
    };

    // ---------- flights ----------
    $st = new Batch('flights', ['id', 'route_id', 'flight_no', 'dep_at', 'arr_at', 'aircraft', 'seats_total', 'biz_seats', 'seats_sold', 'fare', 'status', 'delay_min', 'delay_reason', 'gate', 'aircraft_id', 'cargo_kg']);
    $fid = 0;
    $flights = [];
    $fn = 101;
    foreach ($routeRows as $ri => $rr) {
        [$o, $d, $mins, $fare, $hours, $days, $plane] = $rr['r'];
        foreach ($hours as $hi => $h) {
            $no = 'KC' . str_pad((string)($fn++), 3, '0', STR_PAD_LEFT);
            for ($day = $start; $day <= $end; $day = $day->modify('+1 day')) {
                if (!in_array((int)$day->format('N'), $days)) continue;
                $dep = $day->setTime($h, [0, 10, 25, 35, 45, 50][($ri + $hi) % 6]);
                $arr = $dep->modify("+$mins minutes");
                [$seats, $biz] = $planes[$plane];
                $wd = (int)$dep->format('N');
                $lf = $rr['pop'] + ($wd == 5 || $wd == 7 ? 0.06 : 0) - ($wd == 2 || $wd == 3 ? 0.06 : 0) + (mt_rand(-8, 8) / 100);
                $lf = max(0.45, min(1.0, $lf));
                $finalSold = (int)round($seats * $lf);
                $isPast = $dep->getTimestamp() < $nowTs;
                $daysOut = max(0, ($dep->getTimestamp() - $nowTs) / 86400);
                $sold = $isPast ? $finalSold : (int)round($finalSold * exp(-$daysOut / 12) * (0.9 + mt_rand(0, 20) / 100));
                $sold = min($sold, $seats);
                // delays: evening, winter fog in Almaty, long-haul and random factors
                $m = (int)$dep->format('n');
                $p = 0.04 + ($h >= 18 || $h < 3 ? 0.17 : 0) + (in_array($m, [12, 1, 2]) ? 0.05 : 0) + ($o == 'ALA' && ($h >= 18 || $h < 3) && in_array($m, [11, 12, 1, 2]) ? 0.15 : 0) + ($rr['intl'] ? 0.03 : 0) + ($ri % 4 == 0 ? 0.14 : 0);
                $status = 'scheduled'; $delay = 0;
                if ($isPast) {
                    $status = 'arrived';
                    if (mt_rand(1, 1000) <= 8) { $status = 'cancelled'; }
                    elseif (mt_rand(1, 1000) <= $p * 1000) { $delay = 20 + (int)round(-log(mt_rand(1, 1000) / 1000) * 45); }
                    elseif (mt_rand(1, 100) <= 35) { $delay = mt_rand(0, 14); }
                    if ($status === 'arrived' && $arr->getTimestamp() + $delay * 60 > $nowTs) $status = 'departed';
                } else {
                    $hoursOut = ($dep->getTimestamp() - $nowTs) / 3600;
                    if ($hoursOut < 0.75) $status = 'boarding';
                    elseif ($hoursOut < 24) $status = 'checkin';
                }
                // fares move with the weekday, how soon the flight is and the New Year peak
                $wd = (int)$dep->format('N'); $md = $dep->format('md'); $out = ($dep->getTimestamp() - $nowTs) / 86400;
                $k = [1 => 1.0, 2 => 0.92, 3 => 0.92, 4 => 1.0, 5 => 1.12, 6 => 1.03, 7 => 1.12][$wd];
                if ($out >= 0 && $out < 3) $k *= 1.15; elseif ($out >= 0 && $out < 7) $k *= 1.07;
                if ($md >= '1224' || $md <= '0108') $k *= 1.18;
                $k *= 1 + mt_rand(-5, 5) / 100;
                $dynFare = (int)round($fare * $k / 500) * 500;
                $gate = ($rr['intl'] ? 'B' : 'A') . mt_rand(1, 12);
                $dk = $plane . $dep->format('Ymd');
                $acCount[$dk] = ($acCount[$dk] ?? 0) + 1;
                $pool = array_values(array_filter($fleet[$plane], fn($x) => $x !== 7));
                $acx = $pool[($acCount[$dk] + (int)$dep->format('z')) % count($pool)];
                $reason = $delay >= 15 ? $reasonsPick($o, $h, $m) : null;
                $cargo = ['A321neo' => 2200, 'A320neo' => 1800, 'E190-E2' => 900, 'A321LR' => 2600, 'B767' => 7000][$plane];
                $st->add([++$fid, $rr['id'], $no, $dep->format('Y-m-d H:i:s'), $arr->format('Y-m-d H:i:s'), $plane, $seats, $biz, $sold, $dynFare, $status, $delay, $reason, $gate, $acx, (int)round($cargo * (0.4 + mt_rand(0, 60) / 100))]);
                $flights[] = ['id' => $fid, 'dep' => $dep, 'arr' => $arr, 'mins' => $mins, 'sold' => $sold, 'fare' => $dynFare, 'intl' => $rr['intl'], 'status' => $status, 'seats' => $seats, 'biz' => $biz, 'past' => $isPast, 'delay' => $delay, 'o' => $o, 'plane' => $plane];
            }
        }
    }
    $count['flights'] = count($flights);

    // ---------- customers ----------
    $first = ['Aruzhan', 'Dana', 'Aigerim', 'Madina', 'Kamila', 'Dariga', 'Asel', 'Zhansaya', 'Tomiris', 'Aisulu', 'Saule', 'Gulnaz', 'Ainur', 'Laura', 'Diana', 'Alina', 'Nurlan', 'Daniyar', 'Arman', 'Yerlan', 'Timur', 'Askar', 'Bauyrzhan', 'Sanzhar', 'Alikhan', 'Nursultan', 'Dias', 'Miras', 'Adil', 'Ruslan', 'Yerassyl', 'Dauren', 'Aidos', 'Bekzat', 'Olzhas', 'Ilyas'];
    $last = ['Kairat', 'Sultan', 'Abenov', 'Mukhamed', 'Ospan', 'Nurlan', 'Zhaksylyk', 'Seitkali', 'Tulegen', 'Akhmet', 'Beken', 'Iskakov', 'Omarov', 'Sadyk', 'Temir', 'Yesen', 'Baimukhan', 'Kassym', 'Zhumabek', 'Serik'];
    $domains = ['gmail.com', 'mail.ru', 'icloud.com', 'outlook.com', 'yandex.kz'];
    $cities = ['Almaty', 'Almaty', 'Almaty', 'Astana', 'Astana', 'Shymkent', 'Karaganda', 'Aktau', 'Atyrau', 'Aktobe'];
    $segW = ['student' => 20, 'family' => 25, 'business' => 22, 'regular' => 33];
    $st->flush();
    $st = new Batch('customers', ['id', 'name', 'email', 'phone', 'city', 'segment', 'birth_year', 'pref_seat', 'pref_meal', 'created_at']);
    $customers = [];
    $used = [];
    $femX = ['Akbota', 'Moldir', 'Zarina', 'Dilnaz', 'Aida', 'Ayaulym', 'Malika', 'Inkar', 'Togzhan', 'Nazerke', 'Kristina', 'Elena', 'Anel', 'Sabina', 'Arailym', 'Zhuldyz', 'Meruyert', 'Gaukhar'];
    $malX = ['Yernar', 'Azamat', 'Kanat', 'Marat', 'Erzhan', 'Abylay', 'Temirlan', 'Amir', 'Daulet', 'Nurbol', 'Sergey', 'Andrey', 'Rustem', 'Zhandos', 'Galym', 'Beibit', 'Asylbek', 'Madi'];
    $last = array_merge($last, ['Abdrakhman', 'Kenzhe', 'Mukan', 'Sarsen', 'Toktar', 'Ermek', 'Dzhaksybek', 'Nurgali', 'Utegen', 'Aliyev', 'Kuanysh', 'Zhumagali', 'Shaikenov', 'Bekmukhamed', 'Ismail', 'Karim', 'Rakhim', 'Smagul', 'Tokhtar', 'Yessim']);
    $femAll = array_merge(array_slice($first, 0, 16), $femX); $malAll = array_merge(array_slice($first, 16), $malX);
    for ($i = 0; $i < 6000; $i++) {
        $fem = mt_rand(0, 1) === 1;
        $fnm = $fem ? $femAll[mt_rand(0, count($femAll) - 1)] : $malAll[mt_rand(0, count($malAll) - 1)];
        $lnm = $last[mt_rand(0, count($last) - 1)];
        $sur = $lnm . (str_ends_with($lnm, 'ov') || str_ends_with($lnm, 'ev') ? ($fem ? 'a' : '') : ($fem ? 'ova' : 'ov'));
        if ($i === 0) { $fnm = 'Aruzhan'; $sur = 'Kairatova'; }
        $email = strtolower($fnm . '.' . $sur);
        while (isset($used[$email])) $email .= mt_rand(1, 9);
        $used[$email] = 1;
        $email .= '@' . $domains[$i === 0 ? 0 : mt_rand(0, 4)];
        $r = mt_rand(1, 100); $seg = 'regular'; $acc = 0;
        foreach ($segW as $k => $w) { $acc += $w; if ($r <= $acc) { $seg = $k; break; } }
        if ($i === 0) $seg = 'student';
        $by = $seg === 'student' ? mt_rand(2003, 2007) : mt_rand(1965, 2001);
        $created = $start->modify('-' . mt_rand(0, 700) . ' days')->setTime(mt_rand(8, 22), mt_rand(0, 59));
        $phone = '+7 7' . mt_rand(0, 7) . mt_rand(0, 9) . ' ' . mt_rand(100, 999) . ' ' . mt_rand(10, 99) . ' ' . mt_rand(10, 99);
        $ps = $i === 0 ? 'window' : ['', '', 'window', 'aisle'][mt_rand(0, 3)]; $pm = $i === 0 ? '' : (mt_rand(1, 100) <= 8 ? ['halal', 'vegetarian', 'gluten_free'][mt_rand(0, 2)] : '');
        $st->add([$i + 1, $fnm . ' ' . $sur, $email, $phone, $i === 0 ? 'Almaty' : $cities[mt_rand(0, 9)], $seg, $by, $ps, $pm, $created->format('Y-m-d H:i:s')]);
        $w = $seg === 'business' ? 5 : ($seg === 'regular' ? 1 : 2);
        if ($i % 9 == 0) $w += 6; // frequent flyers
        if ($i === 0) $w = 0; // demo passenger: only the few trips below
        $customers[] = ['id' => $i + 1, 'seg' => $seg, 'w' => $w, 'name' => $fnm . ' ' . $sur, 'meal' => $pm];
    }
    $count['customers'] = count($customers);
    $cum = []; $acc = 0; foreach ($customers as $c) { $acc += $c['w']; $cum[] = $acc; }
    $pickCustomer = function () use ($customers, $cum, $acc) {
        $r = mt_rand(1, $acc); $lo = 0; $hi = count($cum) - 1;
        while ($lo < $hi) { $mid = ($lo + $hi) >> 1; if ($cum[$mid] >= $r) $hi = $mid; else $lo = $mid + 1; }
        return $customers[$lo];
    };

    // ---------- users ----------
    $st->flush();
    $st = $pdo->prepare('INSERT INTO users (email, pass_hash, role, name, customer_id) VALUES (?,?,?,?,?)');
    $hash = password_hash('demo2026', PASSWORD_DEFAULT);
    $st->execute(['aruzhan.kairatova@gmail.com', $hash, 'customer', 'Aruzhan Kairatova', $customers[0]['id']]);
    $st->execute(['daniyar.ops@outlook.com', $hash, 'staff', 'Daniyar Seitkali', null]);
    $st->execute(['madina.manager@icloud.com', $hash, 'manager', 'Madina Omarova', null]);
    $count['users'] = 3;

    // ---------- suppliers ----------
    $sups = [
        ['SkyChef Almaty', 'catering', 'Kazakhstan', 2, 92], ['Astana Inflight Foods', 'catering', 'Kazakhstan', 2, 88],
        ['Steppe Water Co.', 'drinks', 'Kazakhstan', 3, 95], ['Nomad Duty Free Supply', 'duty-free', 'UAE', 10, 81],
        ['Qazaq Gifts', 'souvenirs', 'Kazakhstan', 5, 90], ['EuroTravel Goods', 'duty-free', 'Turkey', 12, 78],
        ['Tengri Toys', 'kids', 'Kazakhstan', 6, 86], ['Dala Packaging', 'packaging', 'Kazakhstan', 4, 93],
        ['Seoul Beauty Trade', 'cosmetics', 'South Korea', 9, 89], ['Altyn Tech Distribution', 'electronics', 'Kazakhstan', 4, 91],
    ];
    $st = $pdo->prepare('INSERT INTO suppliers (name, category, country, lead_days, phone, email, on_time_pct) VALUES (?,?,?,?,?,?,?)');
    $supIds = [];
    foreach ($sups as $i => $s) {
        $mail = strtolower(preg_replace('/[^a-z]/i', '', $s[0])) . '@' . ['gmail.com', 'outlook.com', 'mail.ru'][$i % 3];
        $st->execute([$s[0], $s[1], $s[2], $s[3], '+7 727 ' . mt_rand(200, 399) . ' ' . mt_rand(10, 99) . ' ' . mt_rand(10, 99), $mail, $s[4]]);
        $supIds[] = (int)$pdo->lastInsertId();
    }
    $count['suppliers'] = count($sups);

    // ---------- products: [sku, name, name_ru, category, kind, icon, price, cost, stock, reorder, supplier idx, attach dom, attach intl] ----------
    // kind for meals: hot, snack, drink, kids, biz; for duty-free: the shop shelf
    $prods = [
        ['ML-PLOV', 'Beef plov hot meal', 'Плов с говядиной', 'meal', 'hot', 'plov', 4500, 1900, 260, 100, 0, 0.00, 0.14],
        ['ML-CHWRAP', 'Chicken wrap', 'Ролл с курицей', 'meal', 'snack', 'wrap', 2800, 1100, 121, 120, 0, 0.09, 0.05],
        ['ML-VEG', 'Vegetarian salad bowl', 'Вегетарианский салат', 'meal', 'snack', 'salad', 2600, 1000, 220, 80, 1, 0.04, 0.04],
        ['ML-KIDS', 'Kids meal box', 'Детский набор', 'meal', 'kids', 'kidsbox', 2400, 900, 150, 60, 1, 0.03, 0.04],
        ['ML-BREAK', 'Halal breakfast', 'Халал-завтрак', 'meal', 'hot', 'breakfast', 3200, 1300, 240, 100, 0, 0.05, 0.08],
        ['ML-BIZ', 'Business set menu', 'Сет бизнес-класса', 'meal', 'biz', 'bizset', 9500, 4200, 700, 330, 1, 0.01, 0.03],
        ['DR-WATER', 'Mineral water 0.5 L', 'Минеральная вода 0,5 л', 'meal', 'drink', 'water', 600, 150, 900, 300, 2, 0.12, 0.10],
        ['DR-COFFEE', 'Coffee to order', 'Кофе', 'meal', 'drink', 'coffee', 1200, 300, 500, 220, 2, 0.08, 0.08],
        ['DF-PERF', 'Women\'s perfume 50 ml', 'Женский парфюм 50 мл', 'dutyfree', 'beauty', 'perfume', 32000, 19000, 150, 70, 3, 0.00, 0.02],
        ['DF-CHOC', 'Kazakh chocolate gift box', 'Подарочный набор шоколада', 'dutyfree', 'sweets', 'chocbox', 6500, 3100, 18, 120, 4, 0.01, 0.05],
        ['DF-HEAD', 'Wireless earbuds', 'Беспроводные наушники', 'dutyfree', 'tech', 'earbuds', 24000, 14500, 70, 40, 9, 0.00, 0.01],
        ['DF-PILLOW', 'Travel neck pillow', 'Подушка для путешествий', 'dutyfree', 'travel', 'pillow', 5500, 2300, 330, 200, 5, 0.01, 0.03],
        ['DF-PLANE', 'Kids model plane', 'Модель самолёта', 'dutyfree', 'kids', 'plane', 4800, 2100, 9, 70, 6, 0.01, 0.02],
        ['DF-SOUV', 'Felt yurt souvenir', 'Сувенир «Юрта» из войлока', 'dutyfree', 'souvenir', 'yurt', 7200, 3500, 120, 50, 4, 0.00, 0.02],
        ['SV-BAG23', 'Extra bag 23 kg', 'Доп. багаж 23 кг', 'service', 'bag', 'bag', 12000, 0, null, null, null, 0.14, 0.20],
        ['SV-SPORT', 'Ski or golf equipment', 'Спортивное снаряжение', 'service', 'bag', 'ski', 15000, 0, null, null, null, 0.02, 0.03],
        ['SV-LEG', 'Extra legroom seat', 'Место с доп. пространством', 'service', 'seat', 'legroom', 8000, 0, null, null, null, 0.06, 0.10],
        ['SV-LOUNGE', 'Business lounge pass', 'Доступ в бизнес-зал', 'service', 'airport', 'lounge', 18000, 0, null, null, null, 0.01, 0.03],
        ['SV-PRIO', 'Priority boarding', 'Приоритетная посадка', 'service', 'airport', 'priority', 4000, 0, null, null, null, 0.04, 0.05],
        ['SV-PET', 'Pet in cabin', 'Животное в салоне', 'service', 'bag', 'pet', 20000, 0, null, null, null, 0.01, 0.01],
        // added: a fuller menu and the duty-free shelf
        ['ML-BESH', 'Beshbarmak', 'Бешбармак', 'meal', 'hot', 'besh', 5200, 2200, 300, 90, 0, 0.00, 0.06],
        ['ML-PASTA', 'Chicken pasta', 'Паста с курицей', 'meal', 'hot', 'pasta', 4200, 1700, 280, 90, 1, 0.00, 0.05],
        ['ML-SAND', 'Turkey sandwich', 'Сэндвич с индейкой', 'meal', 'snack', 'sandwich', 2200, 850, 320, 90, 1, 0.03, 0.02],
        ['ML-BAURS', 'Baursaks with honey', 'Баурсаки с мёдом', 'meal', 'snack', 'baursak', 1500, 450, 300, 80, 0, 0.03, 0.02],
        ['ML-CAKE', 'Honey cake', 'Медовик', 'meal', 'snack', 'cake', 1800, 600, 280, 80, 1, 0.02, 0.03],
        ['DR-TEA', 'Tea with milk', 'Чай с молоком', 'meal', 'drink', 'tea', 900, 150, 600, 150, 2, 0.04, 0.04],
        ['DR-JUICE', 'Apple juice', 'Яблочный сок', 'meal', 'drink', 'juice', 900, 250, 600, 150, 2, 0.03, 0.03],
        ['DF-PERF2', 'Men\'s eau de toilette 100 ml', 'Мужская туалетная вода 100 мл', 'dutyfree', 'beauty', 'cologne', 29000, 17500, 140, 40, 3, 0.00, 0.01],
        ['DF-CREAM', 'Face cream 50 ml', 'Крем для лица 50 мл', 'dutyfree', 'beauty', 'cream', 14000, 7000, 160, 40, 8, 0.00, 0.01],
        ['DF-MASKS', 'Korean sheet masks, 10 pcs', 'Корейские тканевые маски, 10 шт.', 'dutyfree', 'beauty', 'masks', 6500, 2800, 220, 50, 8, 0.00, 0.01],
        ['DF-LIP', 'Lipstick set', 'Набор помад', 'dutyfree', 'beauty', 'lipstick', 9500, 4500, 160, 40, 8, 0.00, 0.01],
        ['DF-CANDY', 'Assorted sweets tin', 'Конфеты ассорти в банке', 'dutyfree', 'sweets', 'tin', 4800, 2100, 260, 60, 4, 0.01, 0.02],
        ['DF-HONEY', 'Mountain honey 500 g', 'Горный мёд 500 г', 'dutyfree', 'sweets', 'honey', 5200, 2400, 200, 50, 4, 0.00, 0.01],
        ['DF-TEA', 'Tea gift set', 'Подарочный набор чая', 'dutyfree', 'sweets', 'teabox', 4500, 1900, 220, 50, 4, 0.00, 0.01],
        ['DF-POWER', 'Power bank 10 000 mAh', 'Пауэрбанк 10 000 мАч', 'dutyfree', 'tech', 'powerbank', 11000, 6200, 180, 40, 9, 0.00, 0.01],
        ['DF-ADAPT', 'Universal travel adapter', 'Универсальный адаптер', 'dutyfree', 'tech', 'adapter', 6500, 3000, 200, 40, 9, 0.00, 0.01],
        ['DF-SLEEP', 'Sleep mask and earplugs', 'Маска для сна и беруши', 'dutyfree', 'travel', 'sleepmask', 2500, 900, 300, 60, 5, 0.01, 0.02],
        ['DF-SUNG', 'Sunglasses', 'Солнцезащитные очки', 'dutyfree', 'fashion', 'sunglasses', 18000, 9000, 120, 30, 5, 0.00, 0.01],
        ['DF-WATCH', 'Classic wristwatch', 'Наручные часы', 'dutyfree', 'fashion', 'watch', 45000, 26000, 60, 15, 5, 0.00, 0.005],
        ['DF-SCARF', 'Silk scarf with Kazakh ornament', 'Шёлковый платок с казахским орнаментом', 'dutyfree', 'fashion', 'scarf', 15000, 7000, 140, 30, 4, 0.00, 0.01],
        ['DF-PLUSH', 'Snow leopard plush toy', 'Игрушка «Снежный барс»', 'dutyfree', 'kids', 'leopard', 6000, 2600, 200, 40, 6, 0.00, 0.01],
        ['DF-DOMBRA', 'Mini dombra souvenir', 'Сувенирная мини-домбра', 'dutyfree', 'souvenir', 'dombra', 9800, 4800, 120, 30, 4, 0.00, 0.01],
    ];
    $st = $pdo->prepare('INSERT INTO products (sku, name, name_ru, category, kind, icon, price, unit_cost, stock, reorder_level, supplier_id) VALUES (?,?,?,?,?,?,?,?,?,?,?)');
    $products = [];
    foreach ($prods as $p) {
        $st->execute([$p[0], $p[1], $p[2], $p[3], $p[4], $p[5], $p[6], $p[7], $p[8], $p[9], $p[10] === null ? null : $supIds[$p[10]]]);
        $products[] = ['id' => (int)$pdo->lastInsertId(), 'price' => $p[6], 'stocked' => $p[8] !== null, 'dom' => $p[11], 'intl' => $p[12], 'cat' => $p[3]];
    }
    $count['products'] = count($prods);

    // ---------- promos ----------
    $st = $pdo->prepare('INSERT INTO promos (name, segment, discount_pct, scope, active, created_at) VALUES (?,?,?,?,?,?)');
    $promoStart = $today->modify('-45 days');
    $st->execute(['Student fares: -15% on domestic flights', 'student', 15, 'domestic', 1, $promoStart->format('Y-m-d H:i:s')]);
    $studentPromo = (int)$pdo->lastInsertId();
    $st->execute(['Family weekend: -10% on all flights', 'family', 10, 'all', 0, $today->modify('-90 days')->format('Y-m-d H:i:s')]);
    $st->execute(['Business travellers: -5% international', 'business', 5, 'international', 0, $today->modify('-120 days')->format('Y-m-d H:i:s')]);
    $count['promos'] = 3;

    // ---------- orders ----------
    $stO = new Batch('orders', ['id', 'code', 'customer_id', 'flight_id', 'cabin', 'seat', 'ticket_amount', 'extras_amount', 'discount_amount', 'total', 'promo_id', 'status', 'created_at', 'paid_at', 'channel', 'fare_type', 'special_meal']);
    $done = [];
    $stI = new Batch('order_items', ['order_id', 'product_id', 'qty', 'price'], $stO);
    $stL = new Batch('order_status_log', ['order_id', 'status', 'happened_at', 'by_user'], $stO);
    $oid = 0;
    $codes = [];
    $letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    $nOrders = 0; $nItems = 0; $nLog = 0;
    $daySales = []; // product_id => date => qty
    $demoGiven = 0;
    foreach ($flights as $f) {
        if ($f['status'] === 'cancelled') continue;
        $n = (int)round($f['sold'] * SAMPLE);
        if ($n == 0 && $f['sold'] > 0 && mt_rand(1, 3) == 1) $n = 1;
        $seatsUsed = []; $layCache = $layCache ?? [];
        for ($k = 0; $k < $n; $k++) {
            $c = $pickCustomer();
            if ($demoGiven < 7 && $f['past'] && mt_rand(1, 150) == 1) { $c = $customers[0]; $demoGiven++; }
            $biz = mt_rand(1, 100) <= ($c['seg'] === 'business' ? 30 : 6);
            $cabin = $biz ? 'business' : 'economy';
            do {
                $lay = $layCache[$f['id']] ??= seat_layout(['biz_seats' => $f['biz'], 'seats_total' => $f['seats']])[0];
                $nb = intdiv($f['biz'], 4) * 4;
                $seat = $biz ? $lay[mt_rand(0, $nb - 1)] : $lay[mt_rand($nb, count($lay) - 1)];
            } while (isset($seatsUsed[$seat]));
            $seatsUsed[$seat] = 1;
            $daysOut = max(0, ($f['dep']->getTimestamp() - $nowTs) / 86400);
            $daysBefore = min(55, (int)ceil($daysOut) + (int)round(-log(mt_rand(1, 1000) / 1000) * 12));
            $created = $f['dep']->modify("-$daysBefore days")->setTime(mt_rand(7, 23), mt_rand(0, 59));
            if ($created->getTimestamp() > $nowTs) $created = (new DateTimeImmutable())->modify('-' . mt_rand(30, 900) . ' minutes');
            $ticket = (int)($f['fare'] * ($biz ? 2.6 : 1));
            $disc = 0; $promo = null;
            if ($c['seg'] === 'student' && !$f['intl'] && $created >= $promoStart) { $disc = (int)round($ticket * 0.15); $promo = $studentPromo; }
            $items = []; $extras = 0;
            foreach ($products as $p) {
                $prob = $f['intl'] ? $p['intl'] : $p['dom'];
                if ($p['cat'] === 'meal' && $biz) continue;
                if (mt_rand(1, 1000) <= $prob * 1000) { $q = ($p['cat'] === 'meal' && mt_rand(1, 5) == 1) ? 2 : 1; $items[] = [$p['id'], $q, $p['price']]; $extras += $q * $p['price']; }
            }
            if ($biz) { $items[] = [$products[5]['id'], 1, 0]; }
            $code = '';
            do { $code = ''; for ($j = 0; $j < 6; $j++) $code .= $letters[mt_rand(0, strlen($letters) - 1)]; } while (isset($codes[$code]));
            $codes[$code] = 1;
            if ($f['past']) $status = mt_rand(1, 100) <= 2 ? 'cancelled' : 'completed';
            else $status = ($f['status'] === 'checkin' || $f['status'] === 'boarding') && mt_rand(1, 2) == 1 ? 'checked_in' : 'paid';
            $total = $ticket - $disc + $extras;
            $ft = $biz ? 'business' : ['light', 'standard', 'standard', 'flex'][mt_rand(0, 3)];
            if ($ft === 'light') $ticket = (int)round($ticket * 0.85); elseif ($ft === 'flex') $ticket = (int)round($ticket * 1.3);
            $total = $ticket - $disc + $extras;
            $stO->add([++$oid, $code, $c['id'], $f['id'], $cabin, $seat, $ticket, $extras, $disc, $total, $promo, $status, $created->format('Y-m-d H:i:s'), $created->modify('+' . mt_rand(1, 9) . ' minutes')->format('Y-m-d H:i:s'), mt_rand(1, 100) <= 64 ? 'mobile' : 'web', $ft, $c['meal'] ?? '']);
            if ($status === 'completed') $done[] = [$oid, $c['id'], $f, $ticket, $biz];
            $nOrders++;
            foreach ($items as $it) {
                $stI->add([$oid, $it[0], $it[1], $it[2]]); $nItems++;
                $dkey = $f['dep']->format('Y-m-d');
                $daySales[$it[0]][$dkey] = ($daySales[$it[0]][$dkey] ?? 0) + $it[1];
            }
            if ($f['dep'] >= $today->modify('-10 days')) {
                $t = $created;
                $steps = ['booked', 'paid'];
                if ($status === 'checked_in') $steps[] = 'checked_in';
                if ($status === 'completed') array_push($steps, 'checked_in', 'boarded', 'completed');
                if ($status === 'cancelled') $steps[] = 'cancelled';
                foreach ($steps as $si => $s) {
                    if ($s === 'checked_in') $t = $f['dep']->modify('-' . mt_rand(2, 20) . ' hours');
                    if ($s === 'boarded') $t = $f['dep']->modify('-' . mt_rand(10, 35) . ' minutes');
                    if ($s === 'completed') $t = $f['dep']->modify('+' . mt_rand(80, 400) . ' minutes');
                    if ($s === 'paid') $t = $created->modify('+2 minutes');
                    $stL->add([$oid, $s, $t->format('Y-m-d H:i:s'), in_array($s, ['boarded', 'completed']) ? 'Daniyar Seitkali' : 'customer']);
                    $nLog++;
                }
            }
        }
    }
    $count['orders'] = $nOrders; $count['order_items'] = $nItems; $count['order_status_log'] = $nLog;
    $stO->flush(); $stI->flush(); $stL->flush();
    $count += seed_more($pdo, $flights, $done, $customers, $today, $nowTs);

    // ---------- stock history: airline-wide daily use (scaled up from our channel) and weekly deliveries ----------
    $stO->flush(); $stI->flush(); $stL->flush();
    $paxDay = array_sum(array_map(fn($f) => $f['past'] ? $f['sold'] : 0, $flights)) / 60;
    $useScale = 2600 / max(1, $paxDay);   // on-board stock is planned for the Almaty catering base only
    $stM = new Batch('stock_moves', ['product_id', 'qty', 'reason', 'ref', 'happened_at']);
    $nM = 0;
    foreach ($products as $p) {
        if (!$p['stocked']) continue;
        for ($day = $start; $day < $today; $day = $day->modify('+1 day')) {
            $k = $day->format('Y-m-d');
            $q = (int)round(($daySales[$p['id']][$k] ?? 0) / SAMPLE * 0.35 * $useScale);
            if ($q > 0) { $stM->add([$p['id'], -$q, 'sale', 'flights ' . $k, $k . ' 23:30:00']); $nM++; }
            if ((int)$day->format('N') == 1) { $stM->add([$p['id'], mt_rand(80, 200), 'receipt', 'weekly delivery', $k . ' 09:00:00']); $nM++; }
        }
    }
    $stM->flush();
    $count['stock_moves'] = $nM;

    // ---------- purchase orders history ----------
    $stP = $pdo->prepare('INSERT INTO purchase_orders (supplier_id, product_id, qty, status, created_at, eta, received_at, created_by) VALUES (?,?,?,?,?,?,?,?)');
    $nP = 0;
    foreach ($products as $i => $p) {
        if (!$p['stocked']) continue;
        $sid = (int)val('SELECT supplier_id FROM products WHERE id=?', [$p['id']]);
        $lead = (int)val('SELECT lead_days FROM suppliers WHERE id=?', [$sid]);
        for ($w = 0; $w < 2; $w++) {
            $cr = $today->modify('-' . (12 + $w * 20 + $i) . ' days')->setTime(10, 0);
            $stP->execute([$sid, $p['id'], mt_rand(60, 240), 'received', $cr->format('Y-m-d H:i:s'), $cr->modify("+$lead days")->format('Y-m-d'), $cr->modify("+$lead days")->setTime(15, 0)->format('Y-m-d H:i:s'), 'Madina Omarova']);
            $nP++;
        }
    }
    // one order already on the way
    $stP->execute([$supIds[0], $products[0]['id'], 150, 'ordered', $today->modify('-1 day')->format('Y-m-d 11:00:00'), $today->modify('+1 day')->format('Y-m-d'), null, 'Madina Omarova']);
    $nP++;
    $count['purchase_orders'] = $nP;
    return $count;
}


// Fleet crews, baggage, reviews, cases, miles, notifications, competitors, monthly history, audit log.
function seed_more(PDO $pdo, array $flights, array $done, array $customers, DateTimeImmutable $today, int $nowTs): array {
    $c = [];
    $fem = ['Aigerim', 'Dana', 'Madina', 'Kamila', 'Asel', 'Zhansaya', 'Aisulu', 'Saule', 'Ainur', 'Laura', 'Diana', 'Alina', 'Akbota', 'Moldir', 'Dilnaz', 'Aida', 'Malika', 'Inkar', 'Togzhan', 'Nazerke'];
    $mal = ['Nurlan', 'Yerlan', 'Askar', 'Bauyrzhan', 'Dauren', 'Timur', 'Arman', 'Ruslan', 'Serik', 'Olzhas', 'Azamat', 'Kanat', 'Marat', 'Erzhan', 'Abylay', 'Temirlan', 'Amir', 'Daulet', 'Nurbol', 'Rustem'];
    $sur = ['Abenov', 'Akhmetov', 'Baimukhanov', 'Dzhaksybekov', 'Yesenov', 'Zhakupov', 'Ibraev', 'Kassymov', 'Mukanov', 'Nurlanov', 'Omarov', 'Sadykov', 'Tulegenov', 'Utemisov', 'Seitkali', 'Zhumabekov', 'Bekov', 'Sarsenov', 'Kenzhebayev', 'Tokhtarov'];
    $name = function (bool $f) use ($fem, $mal, $sur) { $s = $sur[mt_rand(0, count($sur) - 1)]; return $f ? $fem[mt_rand(0, 19)] . ' ' . $s . 'a' : $mal[mt_rand(0, 19)] . ' ' . $s; };
    // crew pools per base
    $stC = $pdo->prepare('INSERT INTO crew (name, role, base) VALUES (?,?,?)');
    $pool = [];
    foreach (['ALA' => 1, 'NQZ' => 0.6] as $base => $k) foreach (['captain' => 78, 'first_officer' => 78, 'purser' => 78, 'attendant' => 240] as $role => $n) {
        for ($i = 0; $i < (int)round($n * $k); $i++) { $stC->execute([$name($role === 'attendant' || $role === 'purser' ? mt_rand(1, 10) <= 8 : mt_rand(1, 10) <= 1), $role, $base]); $pool[$base][$role][] = (int)$pdo->lastInsertId(); }
    }
    $c['crew'] = (int)val('SELECT COUNT(*) FROM crew');
    // assign crews to flights from 27 days back to 7 days ahead, least-hours first
    $fc = new Batch('flight_crew', ['flight_id', 'crew_id', 'role']);
    $hours = []; $n = 0;
    $from = $today->modify('-27 days')->getTimestamp(); $to = $today->modify('+8 days')->getTimestamp();
    $win = array_filter($flights, fn($f) => $f['dep']->getTimestamp() >= $from && $f['dep']->getTimestamp() < $to);
    usort($win, fn($a, $b) => $a['dep'] <=> $b['dep']);
    foreach ($win as $f) {
        $base = $f['o'] === 'NQZ' ? 'NQZ' : 'ALA';
        $need = ['captain' => 1, 'first_officer' => 1, 'purser' => 1, 'attendant' => $f['plane'] === 'B767' ? 5 : ($f['plane'] === 'E190-E2' ? 1 : 3)];
        foreach ($need as $role => $k) {
            $cand = $pool[$base][$role];
            usort($cand, fn($a, $b) => ($hours[$a] ?? 0) + ($a % 7) * 1.6 - ($a % 41 == 0 ? 9 : 0) <=> ($hours[$b] ?? 0) + ($b % 7) * 1.6 - ($b % 41 == 0 ? 9 : 0));
            foreach (array_slice($cand, 0, $k) as $cid) { $fc->add([$f['id'], $cid, $role]); $hours[$cid] = ($hours[$cid] ?? 0) + $f['mins'] / 60; $n++; }
        }
    }
    $fc->flush(); $c['flight_crew'] = $n;
    // baggage for checked-in and recent completed orders of our channel
    $bg = new Batch('bags', ['order_id', 'tag', 'weight', 'status', 'belt', 'created_at']); $nb = 0;
    foreach (rows("SELECT o.id, o.cabin, o.fare_type, o.status, f.dep_at, f.arr_at, f.id fid FROM orders o JOIN flights f ON f.id=o.flight_id WHERE o.status IN ('checked_in','completed') AND f.dep_at >= ?", [$today->modify('-3 days')->format('Y-m-d')]) as $o) {
        $k = $o['cabin'] === 'business' ? 2 : ($o['fare_type'] === 'light' ? 0 : ($o['fare_type'] === 'flex' ? 2 : 1));
        if ($o['status'] === 'checked_in' && strtotime($o['dep_at']) - $nowTs > 3 * 3600) continue;
        for ($i = 0; $i < $k; $i++) { if (mt_rand(1, 100) > 85) continue;
            $bg->add([$o['id'], 'KC' . str_pad((string)(($o['id'] * 7 + $i * 13) % 1000000), 6, '0', STR_PAD_LEFT), mt_rand(9, 23), $o['status'] === 'completed' ? 'collected' : 'loaded', 1 + $o['fid'] % 6, date('Y-m-d H:i:s', strtotime($o['dep_at']) - mt_rand(60, 170) * 60)]); $nb++; }
    }
    $bg->flush(); $c['bags'] = $nb;
    // reviews after completed flights: stars follow what happened (delays, random service issues)
    $tpl = [
        'delay' => ['Рейс задержали на :d минут, никто толком не объяснил причину', 'Flight was :d minutes late and the info at the gate was poor', 'Задержка :d минут, пересадку почти пропустил', 'Рейс :d минут кешікті, ақпарат аз болды'],
        'baggage' => ['Багаж пришёл последним, ждали у ленты 50 минут', 'My suitcase arrived damaged, handle broken', 'Сумку повредили при перевозке', 'Багажды ұзақ күттік'],
        'food' => ['Горячее было холодным, мало выбора', 'The meal was tasty, especially the plov', 'Бешбармак на борту — отлично, очень вкусно', 'Тамақ дәмді болды, рахмет'],
        'staff' => ['Экипаж очень вежливый и внимательный', 'Cabin crew were friendly and helpful', 'Бортпроводники помогли с ребёнком, спасибо', 'Стюардесса грубо ответила на вопрос'],
        'comfort' => ['Мало места для ног, кресло не откидывалось', 'Seat was comfortable and clean', 'Новый самолёт, удобные кресла и розетки', 'Орындық жайлы, ұшақ таза'],
        'price' => ['Дорого для внутреннего рейса', 'Good value for the price', 'Цена выросла за неделю почти вдвое', 'Билет қымбат болды'],
        'checkin' => ['Онлайн-регистрация удобная, всё быстро', 'Long queue at the check-in desk', 'Очередь на регистрации 40 минут', 'Тіркеу тез өтті'],
    ];
    $rv = new Batch('reviews', ['order_id', 'customer_id', 'stars', 'comment', 'created_at']); $nr = 0;
    $miles = new Batch('miles', ['customer_id', 'delta', 'reason', 'ref', 'created_at']); $nm = 0;
    foreach ($done as [$oid, $cid, $f, $ticket, $biz]) {
        $earn = (int)round($ticket * ($biz ? 0.05 : 0.03));
        $miles->add([$cid, $earn, 'flight', 'order ' . $oid, $f['arr']->format('Y-m-d H:i:s')]); $nm++;
        if (mt_rand(1, 100) > 38) continue;
        if ($f['delay'] >= 45 && mt_rand(1, 100) <= 65) { $topic = 'delay'; $stars = mt_rand(1, 3); }
        else { $topic = array_keys($tpl)[mt_rand(1, 6)]; $stars = mt_rand(1, 100) <= 10 ? mt_rand(1, 3) : [4, 5, 5][mt_rand(0, 2)]; }
        $list = $tpl[$topic];
        $good = $stars >= 4;
        $pick = $list[$good ? [1, 1, 2, 3][mt_rand(0, 3)] : [0, 0, 3, 2][mt_rand(0, 3)]];
        if (in_array($topic, ['food', 'staff', 'comfort', 'price', 'checkin'])) { $pos = [1, 2]; $neg = [0, 3]; if (in_array($topic, ['food', 'comfort', 'checkin'])) { $pos = [1, 2, 3]; $neg = [0]; } if ($topic === 'checkin') { $pos = [0, 3]; $neg = [1, 2]; } if ($topic === 'staff') { $pos = [0, 1, 2]; $neg = [3]; } if ($topic === 'price') { $pos = [1]; $neg = [0, 2, 3]; }
            $set = $good ? $pos : $neg; $pick = $list[$set[mt_rand(0, count($set) - 1)]]; }
        $rv->add([$oid, $cid, $stars, str_replace(':d', (string)max(20, $f['delay']), $pick), $f['arr']->modify('+' . mt_rand(2, 30) . ' hours')->format('Y-m-d H:i:s')]); $nr++;
    }
    $rv->flush(); $c['reviews'] = $nr;
    // demo passenger: welcome bonus and one redemption
    $miles->add([1, 5000, 'welcome', 'club', $today->modify('-90 days')->format('Y-m-d 10:00:00')]);
    $miles->add([1, -1200, 'redeem', 'menu', $today->modify('-20 days')->format('Y-m-d 10:00:00')]); $nm += 2;
    $miles->flush(); $c['miles'] = $nm;
    // passenger cases
    $caseTpl = [
        'baggage_delayed' => ['Мой чемодан не прилетел, бирка :t', 'My bag did not arrive, tag :t', 'Багажым келмеді, бирка :t'],
        'baggage_damaged' => ['Повредили колесо чемодана', 'Suitcase handle is broken after the flight'],
        'refund' => ['Прошу вернуть деньги за отменённый рейс', 'Please refund my cancelled flight'],
        'delay_comp' => ['Рейс задержали на 3 часа, положена ли компенсация?', 'Flight delayed 3 hours, am I entitled to compensation?'],
        'service' => ['Не выдали заказанное питание', 'Ordered meal was not served on board', 'Тапсырыс берген тамақ берілмеді'],
    ];
    $ans = ['baggage_delayed' => 'Багаж найден в Алматы, доставим по адресу завтра до 18:00.', 'baggage_damaged' => 'Приносим извинения. Компенсация 25 000 ₸ отправлена на карту.',
        'refund' => 'Возврат оформлен, деньги придут в течение 5 рабочих дней.', 'delay_comp' => 'Начислили 10 000 миль в качестве компенсации.', 'service' => 'Вернули стоимость питания и начислили 2 000 миль.'];
    $ord = rows("SELECT o.id, o.customer_id FROM orders o WHERE o.status='completed' ORDER BY o.id DESC LIMIT 1500");
    $stK = $pdo->prepare('INSERT INTO cases (customer_id, order_id, topic, message, status, answer, staff, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?)');
    for ($i = 0; $i < 150; $i++) {
        $o = $ord[mt_rand(0, count($ord) - 1)]; $topic = array_keys($caseTpl)[[0, 0, 0, 1, 1, 2, 3, 3, 4][mt_rand(0, 8)]];
        $msg = str_replace(':t', 'KC' . str_pad((string)mt_rand(1000, 999999), 6, '0', STR_PAD_LEFT), $caseTpl[$topic][mt_rand(0, count($caseTpl[$topic]) - 1)]);
        $age = mt_rand(0, 75); $st = $age < 2 ? 'open' : ($age < 5 ? ['open', 'in_progress'][mt_rand(0, 1)] : 'resolved');
        $cr = $today->modify("-$age days")->setTime(mt_rand(8, 22), mt_rand(0, 59));
        $stK->execute([$o['customer_id'], $o['id'], $topic, $msg, $st, $st === 'resolved' ? $ans[$topic] : null, $st === 'open' ? null : 'Daniyar Seitkali', $cr->format('Y-m-d H:i:s'), $cr->modify('+' . mt_rand(1, 48) . ' hours')->format('Y-m-d H:i:s')]);
    }
    $c['cases'] = 150;
    // notifications for the demo passenger
    $stN = $pdo->prepare('INSERT INTO notifications (customer_id, order_id, kind, params, created_at, seen) VALUES (?,?,?,?,?,?)');
    $stN->execute([1, null, 'miles', '{"n":5000}', $today->modify('-90 days')->format('Y-m-d 10:00:00'), 1]);
    $stN->execute([1, null, 'promo', '{"pct":15}', $today->modify('-2 days')->format('Y-m-d 12:00:00'), 0]);
    // competitors on the same city pairs (made-up prices)
    $stP = $pdo->prepare('INSERT INTO comp_prices (route_id, carrier, price, flights_week) VALUES (?,?,?,?)'); $np = 0;
    foreach (rows('SELECT r.id, r.origin, r.dest, r.base_fare, r.intl FROM routes r') as $r) {
        $big = in_array($r['origin'], ['ALA', 'NQZ', 'CIT']) || in_array($r['dest'], ['ALA', 'NQZ', 'CIT']);
        if (!$r['intl'] || in_array($r['dest'], ['DXB', 'TAS', 'FRU', 'IST', 'TBS', 'GYD', 'DYU']) || in_array($r['origin'], ['DXB', 'TAS', 'FRU', 'IST', 'TBS', 'GYD', 'DYU'])) {
            $stP->execute([$r['id'], 'FlyArystan', (int)round($r['base_fare'] * (0.62 + mt_rand(0, 14) / 100) / 100) * 100, $big ? mt_rand(7, 21) : mt_rand(2, 6)]); $np++;
        }
        if ($big && mt_rand(1, 100) <= 70) { $stP->execute([$r['id'], 'SCAT', (int)round($r['base_fare'] * (0.78 + mt_rand(0, 18) / 100) / 100) * 100, mt_rand(2, 10)]); $np++; }
    }
    $c['comp_prices'] = $np;
    // monthly history for the holiday demand model (group-level, made up, with season and growth)
    $season = [1 => 0.92, 2 => 0.78, 3 => 0.95, 4 => 0.93, 5 => 1.0, 6 => 1.12, 7 => 1.28, 8 => 1.3, 9 => 1.06, 10 => 0.98, 11 => 0.88, 12 => 1.05];
    $stM = $pdo->prepare('INSERT INTO monthly_stats (ym, pax, revenue) VALUES (?,?,?)');
    for ($y = 2023; $y <= 2026; $y++) for ($m = 1; $m <= 12; $m++) {
        if ($y == 2026 && $m > 11) break;
        $pax = (int)round(560000 * pow(1.1, $y - 2023 + ($m - 1) / 12) * $season[$m] * (0.97 + mt_rand(0, 6) / 100) * ($m == 3 ? 1.04 : 1));
        $stM->execute([sprintf('%04d-%02d', $y, $m), $pax, (int)round($pax * (61000 + ($y - 2023) * 2500) * ($season[$m] > 1.1 ? 1.08 : 1))]);
    }
    // audit log
    $stL = $pdo->prepare('INSERT INTO audit_log (who, role, action, detail, created_at) VALUES (?,?,?,?,?)');
    foreach ([['Madina Omarova', 'manager', 'promo', 'Student fares: -15% on domestic flights switched on', '-12 days'], ['Daniyar Seitkali', 'staff', 'receive', 'Received 150 × Beef plov hot meal', '-6 days'],
              ['Madina Omarova', 'manager', 'fare', 'KC155 fare changed to 158 500', '-3 days'], ['Daniyar Seitkali', 'staff', 'delay', 'KC104 delayed 35 min: weather', '-1 days']] as $e)
        $stL->execute([$e[0], $e[1], $e[2], $e[3], $today->modify($e[4])->format('Y-m-d 1' . mt_rand(0, 9) . ':' . mt_rand(10, 59) . ':00')]);
    return $c;
}
