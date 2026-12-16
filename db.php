<?php
require_once __DIR__ . '/config.php';
date_default_timezone_set(APP_TZ);

function db(): PDO {
    static $pdo = null;
    if ($pdo) return $pdo;
    if (DB_DRIVER === 'mysql') {
        $pdo = new PDO('mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4', DB_USER, DB_PASS);
        $pdo->exec("SET time_zone = '+05:00'");
    } else {
        if (!is_dir(dirname(SQLITE_FILE))) mkdir(dirname(SQLITE_FILE), 0775, true);
        $pdo = new PDO('sqlite:' . SQLITE_FILE);
        $pdo->exec('PRAGMA foreign_keys = ON');
        $pdo->exec('PRAGMA journal_mode = WAL');
    }
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    return $pdo;
}

function q(string $sql, array $p = []): PDOStatement {
    $st = db()->prepare($sql);
    $st->execute($p);
    return $st;
}
function rows(string $sql, array $p = []): array { return q($sql, $p)->fetchAll(); }
function row(string $sql, array $p = []): ?array { $r = q($sql, $p)->fetch(); return $r ?: null; }
function val(string $sql, array $p = []) { $r = q($sql, $p)->fetchColumn(); return $r === false ? null : $r; }
function now(): string { return date('Y-m-d H:i:s'); }

// Table definitions in MySQL syntax; converted for SQLite automatically.
function schema_sql(): array {
    $t = [];
    $t[] = "CREATE TABLE customers (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(80) NOT NULL,
      email VARCHAR(120) NOT NULL,
      phone VARCHAR(30),
      city VARCHAR(40),
      segment VARCHAR(20) NOT NULL,
      birth_year INT,
      pref_seat VARCHAR(8) NOT NULL DEFAULT '',
      pref_meal VARCHAR(12) NOT NULL DEFAULT '',
      created_at DATETIME NOT NULL)";
    $t[] = "CREATE TABLE users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(120) NOT NULL UNIQUE,
      pass_hash VARCHAR(255) NOT NULL,
      role VARCHAR(12) NOT NULL,
      name VARCHAR(80) NOT NULL,
      customer_id INT NULL,
      FOREIGN KEY (customer_id) REFERENCES customers(id))";
    $t[] = "CREATE TABLE airports (
      code CHAR(3) PRIMARY KEY,
      city VARCHAR(40) NOT NULL,
      country VARCHAR(40) NOT NULL,
      lat DECIMAL(7,3) NOT NULL DEFAULT 0,
      lon DECIMAL(7,3) NOT NULL DEFAULT 0,
      tz_min INT NOT NULL DEFAULT 300,
      currency CHAR(3) NOT NULL DEFAULT 'KZT',
      per_usd DECIMAL(12,2) NOT NULL DEFAULT 1,
      t_jan INT NOT NULL DEFAULT 0,
      t_jul INT NOT NULL DEFAULT 20)";
    $t[] = "CREATE TABLE routes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      origin CHAR(3) NOT NULL,
      dest CHAR(3) NOT NULL,
      duration_min INT NOT NULL,
      base_fare INT NOT NULL,
      intl TINYINT NOT NULL DEFAULT 0,
      FOREIGN KEY (origin) REFERENCES airports(code),
      FOREIGN KEY (dest) REFERENCES airports(code))";
    $t[] = "CREATE TABLE flights (
      id INT AUTO_INCREMENT PRIMARY KEY,
      route_id INT NOT NULL,
      flight_no VARCHAR(10) NOT NULL,
      dep_at DATETIME NOT NULL,
      arr_at DATETIME NOT NULL,
      aircraft VARCHAR(20) NOT NULL,
      seats_total INT NOT NULL,
      biz_seats INT NOT NULL,
      seats_sold INT NOT NULL DEFAULT 0,
      fare INT NOT NULL,
      status VARCHAR(12) NOT NULL,
      delay_min INT NOT NULL DEFAULT 0,
      delay_reason VARCHAR(16) NULL,
      gate VARCHAR(4),
      aircraft_id INT NULL,
      cargo_kg INT NOT NULL DEFAULT 0,
      FOREIGN KEY (route_id) REFERENCES routes(id))";
    $t[] = "CREATE TABLE suppliers (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(80) NOT NULL,
      category VARCHAR(20) NOT NULL,
      country VARCHAR(40) NOT NULL,
      lead_days INT NOT NULL,
      phone VARCHAR(30),
      email VARCHAR(120),
      on_time_pct INT NOT NULL)";
    $t[] = "CREATE TABLE products (
      id INT AUTO_INCREMENT PRIMARY KEY,
      sku VARCHAR(20) NOT NULL UNIQUE,
      name VARCHAR(80) NOT NULL,
      name_ru VARCHAR(80) NOT NULL,
      category VARCHAR(20) NOT NULL,
      kind VARCHAR(20) NOT NULL DEFAULT '',
      icon VARCHAR(20) NOT NULL DEFAULT '',
      price INT NOT NULL,
      unit_cost INT NOT NULL,
      stock INT NULL,
      reorder_level INT NULL,
      supplier_id INT NULL,
      FOREIGN KEY (supplier_id) REFERENCES suppliers(id))";
    $t[] = "CREATE TABLE promos (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(80) NOT NULL,
      segment VARCHAR(20) NOT NULL,
      discount_pct INT NOT NULL,
      scope VARCHAR(20) NOT NULL,
      active TINYINT NOT NULL DEFAULT 1,
      created_at DATETIME NOT NULL)";
    $t[] = "CREATE TABLE orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      code VARCHAR(8) NOT NULL UNIQUE,
      customer_id INT NOT NULL,
      flight_id INT NOT NULL,
      cabin VARCHAR(10) NOT NULL,
      seat VARCHAR(4),
      ticket_amount INT NOT NULL,
      extras_amount INT NOT NULL,
      discount_amount INT NOT NULL,
      total INT NOT NULL,
      promo_id INT NULL,
      status VARCHAR(12) NOT NULL,
      created_at DATETIME NOT NULL,
      paid_at DATETIME NULL,
      channel VARCHAR(10) NOT NULL,
      fare_type VARCHAR(10) NOT NULL DEFAULT 'standard',
      special_meal VARCHAR(12) NOT NULL DEFAULT '',
      pax_name VARCHAR(80) NULL,
      pax_type VARCHAR(6) NOT NULL DEFAULT 'adult',
      group_code VARCHAR(8) NULL,
      miles_used INT NOT NULL DEFAULT 0,
      refund_amount INT NOT NULL DEFAULT 0,
      fee_amount INT NOT NULL DEFAULT 0,
      FOREIGN KEY (customer_id) REFERENCES customers(id),
      FOREIGN KEY (flight_id) REFERENCES flights(id),
      FOREIGN KEY (promo_id) REFERENCES promos(id))";
    $t[] = "CREATE TABLE order_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id INT NOT NULL,
      product_id INT NOT NULL,
      qty INT NOT NULL,
      price INT NOT NULL,
      delivered TINYINT NOT NULL DEFAULT 0,
      FOREIGN KEY (order_id) REFERENCES orders(id),
      FOREIGN KEY (product_id) REFERENCES products(id))";
    $t[] = "CREATE TABLE order_status_log (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id INT NOT NULL,
      status VARCHAR(12) NOT NULL,
      happened_at DATETIME NOT NULL,
      by_user VARCHAR(80),
      FOREIGN KEY (order_id) REFERENCES orders(id))";
    $t[] = "CREATE TABLE stock_moves (
      id INT AUTO_INCREMENT PRIMARY KEY,
      product_id INT NOT NULL,
      qty INT NOT NULL,
      reason VARCHAR(12) NOT NULL,
      ref VARCHAR(30),
      happened_at DATETIME NOT NULL,
      FOREIGN KEY (product_id) REFERENCES products(id))";
    $t[] = "CREATE TABLE purchase_orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      supplier_id INT NOT NULL,
      product_id INT NOT NULL,
      qty INT NOT NULL,
      status VARCHAR(12) NOT NULL,
      created_at DATETIME NOT NULL,
      eta DATE NOT NULL,
      received_at DATETIME NULL,
      created_by VARCHAR(80),
      FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
      FOREIGN KEY (product_id) REFERENCES products(id))";
    $t[] = "CREATE TABLE aircraft (
      id INT AUTO_INCREMENT PRIMARY KEY,
      reg VARCHAR(10) NOT NULL UNIQUE,
      type VARCHAR(12) NOT NULL,
      built_year INT NOT NULL,
      hours INT NOT NULL,
      since_check INT NOT NULL,
      check_every INT NOT NULL,
      status VARCHAR(12) NOT NULL,
      base CHAR(3) NOT NULL)";
    $t[] = "CREATE TABLE crew (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(80) NOT NULL,
      role VARCHAR(12) NOT NULL,
      base CHAR(3) NOT NULL)";
    $t[] = "CREATE TABLE flight_crew (
      id INT AUTO_INCREMENT PRIMARY KEY,
      flight_id INT NOT NULL,
      crew_id INT NOT NULL,
      role VARCHAR(12) NOT NULL,
      FOREIGN KEY (flight_id) REFERENCES flights(id),
      FOREIGN KEY (crew_id) REFERENCES crew(id))";
    $t[] = "CREATE TABLE bags (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id INT NOT NULL,
      tag VARCHAR(12) NOT NULL,
      weight INT NOT NULL,
      status VARCHAR(12) NOT NULL,
      belt INT NULL,
      created_at DATETIME NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id))";
    $t[] = "CREATE TABLE notifications (
      id INT AUTO_INCREMENT PRIMARY KEY,
      customer_id INT NOT NULL,
      order_id INT NULL,
      kind VARCHAR(16) NOT NULL,
      params VARCHAR(255) NOT NULL DEFAULT '',
      created_at DATETIME NOT NULL,
      seen TINYINT NOT NULL DEFAULT 0,
      FOREIGN KEY (customer_id) REFERENCES customers(id))";
    $t[] = "CREATE TABLE cases (
      id INT AUTO_INCREMENT PRIMARY KEY,
      customer_id INT NOT NULL,
      order_id INT NULL,
      topic VARCHAR(16) NOT NULL,
      message VARCHAR(500) NOT NULL,
      status VARCHAR(12) NOT NULL,
      answer VARCHAR(500) NULL,
      staff VARCHAR(80) NULL,
      created_at DATETIME NOT NULL,
      updated_at DATETIME NOT NULL,
      FOREIGN KEY (customer_id) REFERENCES customers(id))";
    $t[] = "CREATE TABLE reviews (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id INT NOT NULL,
      customer_id INT NOT NULL,
      stars INT NOT NULL,
      comment VARCHAR(400) NOT NULL DEFAULT '',
      created_at DATETIME NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id))";
    $t[] = "CREATE TABLE miles (
      id INT AUTO_INCREMENT PRIMARY KEY,
      customer_id INT NOT NULL,
      delta INT NOT NULL,
      reason VARCHAR(16) NOT NULL,
      ref VARCHAR(20) NULL,
      created_at DATETIME NOT NULL,
      FOREIGN KEY (customer_id) REFERENCES customers(id))";
    $t[] = "CREATE TABLE audit_log (
      id INT AUTO_INCREMENT PRIMARY KEY,
      who VARCHAR(80) NOT NULL,
      role VARCHAR(12) NOT NULL,
      action VARCHAR(24) NOT NULL,
      detail VARCHAR(255) NOT NULL,
      created_at DATETIME NOT NULL)";
    $t[] = "CREATE TABLE upgrades (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id INT NOT NULL,
      bid INT NOT NULL,
      status VARCHAR(12) NOT NULL,
      reason VARCHAR(255) NOT NULL DEFAULT '',
      created_at DATETIME NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id))";
    $t[] = "CREATE TABLE comp_prices (
      id INT AUTO_INCREMENT PRIMARY KEY,
      route_id INT NOT NULL,
      carrier VARCHAR(20) NOT NULL,
      price INT NOT NULL,
      flights_week INT NOT NULL,
      FOREIGN KEY (route_id) REFERENCES routes(id))";
    $t[] = "CREATE TABLE monthly_stats (
      ym CHAR(7) PRIMARY KEY,
      pax INT NOT NULL,
      revenue BIGINT NOT NULL)";
    $t[] = "CREATE TABLE trolley (
      id INT AUTO_INCREMENT PRIMARY KEY,
      flight_id INT NOT NULL,
      product_id INT NOT NULL,
      loaded INT NOT NULL,
      sold INT NOT NULL DEFAULT 0,
      returned INT NOT NULL DEFAULT 0,
      FOREIGN KEY (flight_id) REFERENCES flights(id),
      FOREIGN KEY (product_id) REFERENCES products(id))";
    $t[] = "CREATE INDEX ix_flights_dep ON flights(dep_at)";
    $t[] = "CREATE INDEX ix_fc_flight ON flight_crew(flight_id)";
    $t[] = "CREATE INDEX ix_fc_crew ON flight_crew(crew_id)";
    $t[] = "CREATE INDEX ix_bags_order ON bags(order_id)";
    $t[] = "CREATE INDEX ix_notes_cust ON notifications(customer_id)";
    $t[] = "CREATE INDEX ix_miles_cust ON miles(customer_id)";
    $t[] = "CREATE INDEX ix_reviews_order ON reviews(order_id)";
    $t[] = "CREATE INDEX ix_flights_ac ON flights(aircraft_id)";
    $t[] = "CREATE INDEX ix_orders_flight ON orders(flight_id)";
    $t[] = "CREATE INDEX ix_orders_customer ON orders(customer_id)";
    $t[] = "CREATE INDEX ix_items_order ON order_items(order_id)";
    if (DB_DRIVER === 'sqlite') {
        foreach ($t as &$s) $s = str_replace('INT AUTO_INCREMENT PRIMARY KEY', 'INTEGER PRIMARY KEY AUTOINCREMENT', $s);
    } else {
        foreach ($t as &$s) if (str_starts_with($s, 'CREATE TABLE')) $s .= ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4';
    }
    return $t;
}

const TABLES = ['trolley', 'monthly_stats', 'comp_prices', 'upgrades', 'audit_log', 'miles', 'reviews', 'cases', 'notifications', 'bags', 'flight_crew', 'crew', 'aircraft', 'order_status_log', 'order_items', 'stock_moves', 'purchase_orders', 'orders', 'promos', 'products', 'suppliers', 'flights', 'routes', 'airports', 'users', 'customers'];


// Seat map: business 2-2 (A C D F), economy 3-3 (A-F). The last economy row
// holds only the seats that remain, so the map has exactly seats_total seats.
function seat_layout(array $f): array {
    $bizRows = intdiv((int)$f['biz_seats'], 4);
    $eco = (int)$f['seats_total'] - $bizRows * 4;
    $ecoRows = (int)ceil($eco / 6);
    $all = [];
    for ($r = 1; $r <= $bizRows; $r++) foreach (['A', 'C', 'D', 'F'] as $l) $all[] = $r . $l;
    $order = ['A', 'F', 'C', 'D', 'B', 'E'];
    for ($k = 0; $k < $ecoRows; $k++) {
        $n = min(6, $eco - $k * 6);
        $row = array_slice($order, 0, $n); sort($row);
        foreach ($row as $l) $all[] = ($bizRows + 1 + $k) . $l;
    }
    return [$all, $bizRows, $ecoRows];
}
