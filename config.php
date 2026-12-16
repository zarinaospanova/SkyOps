<?php
// ---------------------------------------------------------------
// Database settings. For InfinityFree: set DB_DRIVER to 'mysql' and
// copy the four values from Control Panel -> MySQL Databases.
// For a quick local test keep 'sqlite' (no setup needed).
// ---------------------------------------------------------------
const DB_DRIVER = 'sqlite';          // 'mysql' or 'sqlite'

const DB_HOST = 'sql000.infinityfree.com';   // MySQL Hostname
const DB_NAME = 'if0_00000000_airastana';    // MySQL Database Name
const DB_USER = 'if0_00000000';              // MySQL Username
const DB_PASS = 'your_vpanel_password';      // MySQL Password

const SQLITE_FILE = __DIR__ . '/data/airastana.sqlite';

// Password that install.php asks for before it (re)creates the demo data.
const INSTALL_KEY = 'skyops2026';

const APP_TZ = 'Asia/Almaty';

// Prices are kept in tenge; international flights show them in US dollars at this rate
// (National Bank of Kazakhstan, December 2026: about 457 tenge per dollar).
const USD_KZT = 457;
