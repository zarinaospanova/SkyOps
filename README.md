# SkyOps: information system for Air Astana

Final exam project, *Fundamentals of Business for Information Systems*, KBTU, 2026.

SkyOps is one working information system for Air Astana. Passengers book and pay on their phones, staff run the departures board, gate, bag drop, cabin service, crews and fleet, and managers watch a live network map, KPI targets, profit by route and AI forecasts. All parts share one database: a ticket bought on a phone immediately reduces free seats and on-board stock, can raise a low-stock alert and changes the manager's dashboard.

All customers, orders and stock in the system are made-up demo data. Payments run in test mode: no card is entered and no money is charged.

## Team Contributions List
| GitHub Username | Full Name | Role | My Contribution |
|---|---|---|---|
| zarinaospanova | Ospanova Zarina | Team Lead, BI & AI | Manager dashboard, KPI analytics, AI forecasting and documentation |
| OVERLORDEX | Zhakyp Amir | Customer Side | Passenger interface, 2D/3D seat selection, Three.js, WebGL, booking, payment and chat assistant |
| dauletRy | Ryskul Daulet | Database & ERP | Database architecture, 27 tables, data generation, booking transactions and deployment |
| bdaniyar | Boranov Daniyar | SCM, CRM & Staff | API, authentication, inventory management, CRM, staff workspace and testing |
| ullii04 | Elshibai Ulzhalgas | Business & Design | UI/UX design, responsive layout, business analysis, competitor research and presentation |

## Live demo

**https://sky-ops.site.je**

Anyone can open the link on a phone or laptop and sign in with one of the demo accounts below (password **demo2026**). No sign-up is needed. All visitors share one database, so a ticket bought by a passenger shows up for staff and the manager straight away.

| Role | Login |
|---|---|
| Passenger | aruzhan.kairatova@gmail.com |
| Staff | daniyar.ops@outlook.com |
| Manager | madina.manager@icloud.com |

## 1. How to install it yourself

### Online (InfinityFree, PHP + MySQL)

1. In the InfinityFree control panel open **MySQL Databases** and create a database. Note four values: *MySQL Hostname*, *Database Name*, *Username* and *Password* (the vPanel password).
2. Open `config.php`, set `DB_DRIVER` to `'mysql'` and paste the four values.
3. In **File Manager**, open `htdocs` and upload every file of this folder **directly into `htdocs`** (not into a subfolder): `index.html`, `style.css`, `app.js`, `staff.js`, `manager.js`, `passenger.js`, `art.js`, `cabin3d.js`, `three.module.min.js`, `worldmap.js`, `qrcode.js`, `jsqr.js`, `api.php`, `ai.php`, `ops.php`, `mgr.php`, `pax.php`, `db.php`, `seed.php`, `install.php`, `config.php`.
4. Open `https://YOUR-SITE/install.php?key=skyops2026` once. It creates 27 tables and loads the demo data (usually under a minute).
5. Open `https://YOUR-SITE/`.

To restore the demo data before the defense, open the install link again.

### On a laptop (no database server needed)

With PHP 8 installed, keep `DB_DRIVER = 'sqlite'` in `config.php` and run in this folder:

```
php install.php skyops2026
php -S localhost:8000
```

Then open http://localhost:8000. Phones on the same Wi-Fi can open `http://LAPTOP-IP:8000`.

## 2. Demo accounts

Password for all three: **demo2026**

| Role | E-mail | Sees |
|---|---|---|
| Customer (passenger) | aruzhan.kairatova@gmail.com | Destinations and price calendar, round trip and family search, 3D seat choice, Light/Standard/Flex fares, special meals, menu and duty-free, miles, test payment, boarding pass with QR, bag tracking, live flight, refund and date change, upgrade auction, flight rating, notifications, chat assistant |
| Staff (operations) | daniyar.ops@outlook.com | Departures/arrivals board, flight card (passengers, cabin map, catering, crew, weight and balance, delay with reason and gate), gate mode with QR scan, bag drop with tags and fees, on-board deliveries and duty-free trolley, crews and hour limits, fleet and maintenance, passenger cases, warehouse |
| Manager | madina.manager@icloud.com | Control room map with planes in the air and live events, KPI targets with traffic lights, revenue and profit by country and route, price simulator, competitors, seasonal demand, delays and tomorrow's risk, loyalty and churn, reviews, sales and baskets, CO₂, audit log, supply chain, CRM, AI forecasts |

New passengers can also register on the site. The role is stored in the `users` table and checked by the server on every request.

## 3. How to test the full story (about 3 minutes)

1. **Laptop:** log in as the manager and keep the **Dashboard** open. It refreshes every 5 seconds. Note *Tickets sold*, *Stock alerts* and *Latest orders*.
2. **Phone:** open the site, choose Almaty → Astana for tomorrow and open a flight.
3. Pick a seat on the live 3D aircraft (drag to turn it, ✈ shows the whole plane over the clouds; a 2D map is one tap away for slow phones): it shows how many seats are free in each class, the wing and the exit row. The selected seat shows the view out of the window from that seat and a boarding pass, with an upgrade to Business in one tap. Add **Chicken wrap × 2** and **Extra bag 23 kg**. Press *Log in to book* and log in as the passenger.
   The student promotion (−15% on domestic flights) is applied automatically because this passenger is in the *Student* group.
4. Press *Continue to payment*, then **Pay** (test mode). The booking code appears.
5. **Laptop:** within 5 seconds the new order is at the top of *Latest orders*, *Tickets sold* grows by one and *Stock alerts* goes from 2 to 3, because chicken wraps fell below their reorder level.
6. Open **Supply chain**: the alert has a suggested order quantity from the stock forecast. Press **Order**: a purchase order goes to SkyChef Almaty with an arrival date.
7. Log in as **staff** → **Warehouse** → **Receive**: the stock goes back up.
8. Staff → **Operations** → *Passenger list* of the flight: move the passenger *Checked in → Boarded*. Set the flight to *Arrived*: the order becomes *Completed*, and the passenger sees every step in *My trips*.
9. Manager → **AI forecasts**: delay risk and forecast load for the next 14 days. Press **Apply** on a recommended fare and the new price appears on the passenger's search page.
10. Manager → **CRM**: open any customer to see the order history; switch a promotion on or off or change its group.

### More to show (each takes under a minute)

- **Staff → Board → a flight → Control:** set a 40-minute delay with the reason *Weather* and press *Save and notify passengers*. The passenger sees it under the 🔔 bell, the manager sees it in the control room's live events, and it is written to the audit log.
- **Staff → Gate:** type a booking code (or scan the boarding-pass QR with the phone camera on the hosted site), drop a 27 kg bag: the system prints the tag, charges 4 kg over the limit and checks the passenger in.
- **Manager → Revenue → Price simulator:** move the slider for a route; passengers, load, revenue and profit for the next 14 days update at once. *Apply* changes the fares the passengers see.
- **Manager → CRM → Loyalty and churn:** the AI lists customers likely to leave and the offer for each; *Send offers* credits miles and notifies them.
- **Passenger → My trips:** *Bid for Business* (the AI accepts or names the minimum), *Change date* (fee by fare), *Refund* (amount by fare), rate a completed flight for +100 miles.
- **Passenger → 💬 assistant:** ask "where is my bag?", "cheapest ticket to Dubai" or "weather in Istanbul" in any of the three languages.

### Menu, duty-free and cart

- The ticket goes into the **cart** first. **Menu** and **Duty-free** are separate sections and open only when there is a ticket in the cart or a bought trip (pre-orders close 3 hours before departure).
- **Included in the ticket.** Economy: 1 × 23 kg bag, one drink, a snack on flights of 1.5–3 h, a hot meal on flights of 3 h and longer. Business: 2 × 32 kg, the whole menu, lounge and priority boarding. Included items show as "Included" and cost 0.
- Hot meals are served only on flights of 2 h and longer; breakfast only on morning departures.
- International flights show prices in US dollars at 457 ₸ per $1 (set in `config.php`); payment is in tenge.
- **My trips** shows what was ordered and where the checked bags are: dropped at the desk → screened → loaded → in flight → on the belt → collected.

## 4. What is inside

| Exam requirement | Where it is |
|---|---|
| Core data and ERP | 27 tables in one database (`db.php`): flights, fleet, crews, bags, orders, stock, miles, reviews, cases and more. Booking runs in one transaction: order, order items, seats sold, stock, stock movement |
| Main business process | Order statuses `booked → paid → checked_in → boarded → completed`, with a log of who changed what and when (`order_status_log`). The server allows only one step at a time |
| Supply chain | Low-stock alerts, suggested reorder quantity (daily use × traffic forecast × (delivery days + 7) + reorder level), supplier list with delivery times and on-time rate, purchase orders and receiving |
| CRM | Customer groups, loyalty tiers by miles (Blue, Silver, Gold, Platinum), order history, automatic promotions, churn-risk list with win-back offers, reviews and passenger cases with answers |
| Customer screens | Mobile-first web pages: search, top view of the cabin with free seats and the view from each seat, extras, cart, test payment, trip tracking, online check-in |
| Dashboard | Revenue, tickets sold, load factor, on-time departures, extras share and stock alerts, each compared with the previous period and with the decision it supports |
| AI feature | Delay-risk model, load forecast with recommended fare, stock demand forecast (each tested on the last 14 days against a simple baseline); plus "bought together" rules, review topics, churn risk, upgrade auction and a chat assistant |
| Users and roles | Login for customer, staff and manager; each role has its own screens and the server checks the role on every action |

### Tables and record counts after install

| Table | Records |
|---|---|
| airports | 40 in 20 countries, with coordinates, time zone, currency and climate |
| routes | 112 (56 city pairs, both ways) |
| aircraft | 48 (A321neo, A320neo, A321LR, E190-E2, Boeing 767) |
| flights | about 7 700, 70–86 a day (60 days of history and 40 days ahead) |
| crew, flight_crew | about 760 crew members, 15 000 assignments |
| customers | 6 000 |
| orders | about 9 000 bought in the app and website, plus every other passenger (agencies, airport desk, call centre) written into each flight when it is opened |
| order_items, order_status_log | about 11 000 and 10 000 |
| bags | about 460, more as bags are dropped |
| miles, reviews, cases | about 7 000, 2 700 and 150 |
| products, suppliers, stock_moves, purchase_orders | 42, 10, about 1 900, 73 |
| comp_prices, monthly_stats | FlyArystan and SCAT prices on shared routes; monthly traffic since 2023 |
| promos, notifications, upgrades, trolley, audit_log, users | filled as the system is used |

### Files

| File | What it does |
|---|---|
| `index.html`, `style.css`, `app.js` | The web app shell, search, flight, cart, menu and duty-free (English, Russian and Kazakh) |
| `staff.js`, `manager.js`, `passenger.js` | The staff workspace, the manager workspace and the newer passenger screens |
| `art.js`, `worldmap.js` | Drawn product pictures; world map outline (Natural Earth, public domain) |
| `cabin3d.js`, `three.module.min.js` | Live 3D aircraft and the view from each seat (three.js, MIT licence) |
| `qrcode.js`, `jsqr.js` | Boarding-pass QR codes and the camera scanner (MIT and Apache licences) |
| `api.php` | JSON API: login, search, booking, payment, statuses, stock, CRM, dashboard |
| `ops.php`, `mgr.php`, `pax.php` | Operations, manager analytics, passenger features |
| `ai.php` | Delay risk, load forecast and stock models |
| `db.php`, `config.php` | Database connection and table definitions (MySQL or SQLite) |
| `seed.php`, `install.php` | Demo data generator and installer |

## 5. The AI models in plain words

- **Delay risk.** For every route, time of day (morning, day, evening) and month, the model counts how often past flights left 15+ minutes late, smoothing small samples toward the route average. Trained on data up to 14 days ago and tested on the last 14 days, the flights it marks as the riskiest 20% were delayed about twice as often as an average flight.
- **Load forecast and fare.** It combines the usual load of the route on that weekday with the booking pace so far (the share of tickets usually sold *d* days before departure is learned from past orders). Above 85% forecast load it suggests a higher fare, below 65% a lower one. Fares never change by themselves: a manager presses *Apply*. Flights leaving within 24 hours keep their fare.
- **Bought together.** Association rules over paid extras in the same order: how often B is bought when A is (confidence) and how much more often than by chance (lift). The cart suggests the strongest ones.
- **Review topics.** A keyword dictionary in three languages sorts every review into food, delays, crew, seats, baggage, price, cleanliness and information; 1–3 stars count as negative.
- **Churn risk.** A logistic score from the time since the last trip compared with the customer's own rhythm, long delays they lived through, complaints and low ratings.
- **Upgrade auction.** The lowest accepted bid falls as Business is emptier and the flight is closer, with a discount for loyal tiers.
- **Stock demand.** Average daily use over the last 14 days, scaled by the passenger forecast for the next 7 days, gives the days of stock left and the order quantity.

## 6. Team

See `Team contribution.docx`.
