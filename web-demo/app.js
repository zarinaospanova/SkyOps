/* SkyOps · one web app for three roles. Every screen reads and writes the same database through api.php. */
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const S = { user: null, lang: localStorage.getItem('sk_lang') || 'en', airports: [], routes: [], cart: null, draft: null, basket: {}, ctx: '', shelf: 'all', rate: 457, timer: null, seen: new Set() };
try { S.cart = JSON.parse(localStorage.getItem('sk_cart3') || 'null'); } catch (e) { S.cart = null; }
const saveCart = () => { try { S.cart ? localStorage.setItem('sk_cart3', JSON.stringify(S.cart)) : localStorage.removeItem('sk_cart3'); } catch (e) {} if (typeof shell === 'function') shell(); };
const cartCount = () => S.cart ? 1 + Object.values(S.cart.items).reduce((a, q) => a + q, 0) : 0;

/* ---------------- texts ---------------- */
const T = {
  en: {
    search: 'Search', trips: 'My trips', profile: 'Profile', ops: 'Operations', warehouse: 'Warehouse', suppliers: 'Suppliers', customers: 'Customers',
    dash: 'Dashboard', supply: 'Supply chain', crm: 'CRM', ai: 'AI forecasts', login: 'Log in', logout: 'Log out', register: 'Create account',
    heroT: 'Where are you flying?', heroS: 'Book a seat, add a meal or extra bag, pay and follow your trip in one place.',
    from: 'From', to: 'To', date: 'Date', anywhere: 'Anywhere', find: 'Find flights', noFlights: 'No flights on these dates. Try another day or route.',
    seatsLeft: 'seats left', onTime: 'on time', choose: 'Choose', economy: 'Economy', business: 'Business', seat: 'Seat', chooseSeat: 'Choose your seat',
    free: 'Free', taken: 'Taken', selected: 'Selected', extras: 'Meals and extras', summary: 'Your order', ticket: 'Ticket', discount: 'Discount', total: 'Total',
    cont: 'Continue to payment', loginToBook: 'Log in to book', outStock: 'Out of stock', pay: 'Pay', testMode: 'TEST MODE', testNote: 'No real money is charged. The test gateway approves the payment at once.',
    paid: 'Paid! Your booking code is', toTrips: 'Go to my trips', checkin: 'Check in online', cancel: 'Cancel', boarding: 'Boarding pass', gate: 'Gate', flight: 'Flight',
    st_booked: 'Booked', st_paid: 'Paid', st_checked_in: 'Checked in', st_boarded: 'Boarded', st_completed: 'Completed', st_cancelled: 'Cancelled',
    fs_scheduled: 'Scheduled', fs_checkin: 'Check-in open', fs_boarding: 'Boarding', fs_departed: 'Departed', fs_arrived: 'Arrived', fs_delayed: 'Delayed', fs_cancelled: 'Cancelled',
    email: 'E-mail', password: 'Password', name: 'Full name', phone: 'Phone', travelAs: 'I usually travel as', seg_student: 'Student', seg_family: 'Family', seg_business: 'Business traveller', seg_regular: 'Regular',
    noAcc: 'No account yet?', haveAcc: 'Already have an account?', yourOffers: 'Offers for you', tier: 'Status', flown: 'flights flown',
    tier_basic: 'Basic', tier_silver: 'Silver', tier_gold: 'Gold',
    revenue: 'Revenue: app and website', tickets: 'Tickets sold in app and website', lf: 'Load factor', ontime: 'On-time departures', anc: 'Extras share of revenue', alerts: 'Stock alerts',
    vsPrev: 'vs previous period', days: 'days', live: 'Live', latest: 'Latest orders', byDay: 'Revenue by day', routesT: 'Routes: load and punctuality', segRev: 'Revenue by customer group',
    dRev: 'Decision: where to push sales. Falling revenue on a route means a price or promo review.', dLf: 'Decision: fares and capacity. Above 85% raise fares or add flights; below 65% cut fares or use a smaller plane.',
    dOn: 'Decision: schedule and crews. Evening flights from Almaty in winter are delayed most; move reserve crews there.', dAl: 'Decision: what to reorder today. Each alert has a ready purchase order in Supply chain.',
    dTk: 'Decision: marketing budget. Compare tickets with the same period before.', dAn: 'Decision: which extras to promote at checkout.',
    product: 'Product', stock: 'Stock', reorderLvl: 'Reorder level', perDay: 'Use per day', cover: 'Days left', suggest: 'Suggested order', supplier: 'Supplier', lead: 'Delivery', order: 'Order',
    orderBtn: 'Order', receive: 'Receive', openPO: 'Purchase orders', moves: 'Latest stock movements', eta: 'Arrives', qty: 'Qty', status: 'Status', ok: 'OK', low: 'Low', critical: 'Critical',
    pax: 'Passengers', checked: 'Checked in', boarded: 'Boarded', risk: 'Delay risk', delay: 'Delay, min', save: 'Save', next: 'Next step', passengers: 'Passenger list',
    segments: 'Customer groups', promos: 'Automatic promotions', active: 'Active', off: 'Off', reach: 'customers in group', uses: 'times used', given: 'discount given',
    newPromo: 'New promotion', group: 'Group', scope: 'Applies to', sc_domestic: 'Domestic flights', sc_international: 'International flights', sc_all: 'All flights',
    spent: 'Spent', orders: 'Orders', last: 'Last order', history: 'Order history', favRoute: 'Favourite route', favExtra: 'Favourite extra',
    model1: 'Delay risk model', model2: 'Load forecast', model3: 'Booking curve', recFare: 'Recommended fare', apply: 'Apply', forecast: 'Forecast load', booked: 'Booked now', curFare: 'Current fare',
    aiNote: 'The AI suggests, a manager decides: nothing changes until you press Apply.', byBand: 'Delays by time of day', morning: 'Morning', day: 'Day', evening: 'Evening',
    stockAI: 'Stock demand forecast', growth: 'Traffic next 7 days vs last 7 days', welcome: 'Welcome', demoHint: 'Demo accounts are listed in README.md.',
    signIn: 'Sign in to SkyOps', role_customer: 'Passenger', role_staff: 'Staff', role_manager: 'Manager', today: 'Today', updated: 'updated',
    paxCount: 'pax', w_sellout: 'will almost sell out', w_high: 'demand above normal', w_weak: 'weak demand: fill empty seats', w_low: 'demand below normal', w_usual: 'demand as usual', w_closing: 'leaves within 24 h: price fixed', g_meal: 'Meals and drinks', g_service: 'Services', g_dutyfree: 'Duty-free on board', none: 'Nothing here yet', close: 'Close', price: 'Price', addedTo: 'Booked', back: 'Back', cabin: 'Cabin',
    allSeats: 'seats on board', freeNow: 'free now', nose: 'Cockpit', tail: 'Tail', viewFrom: 'View from seat', bookSeat: 'Book seat', wantSpace: 'Want more space?', upgradeBiz: 'Upgrade to Business', backEco: 'Back to Economy', tapSeat: 'Tap any free seat to see the view from it', row: 'Row', window: 'Window', middle: 'Middle', aisleS: 'Aisle', overWing: 'over the wing', exitRow: 'exit row, extra legroom', nearFront: 'near the front: off the plane first', nearBack: 'at the back: quieter rows', v_window: 'Clear view out of the window', v_wing: 'The wing takes part of the view', v_middle: 'Window one seat away', v_aisle: 'Window two seats away, easy to stand up', t_night: 'night flight', t_dawn: 'sunrise', t_day: 'daytime', t_dusk: 'sunset', boards: 'Boards', gateL: 'Gate', from: 'From', to: 'To', passenger: 'Passenger', you: 'You', ch_mobile: 'app', ch_web: 'website', ch_agency: 'travel agency', ch_airport: 'airport desk', ch_callcenter: 'call centre', drag3d: 'Drag to turn the aircraft · tap a seat'
  },
  ru: {
    search: 'Поиск', trips: 'Мои поездки', profile: 'Профиль', ops: 'Операции', warehouse: 'Склад', suppliers: 'Поставщики', customers: 'Клиенты',
    dash: 'Дашборд', supply: 'Поставки', crm: 'CRM', ai: 'ИИ-прогнозы', login: 'Войти', logout: 'Выйти', register: 'Создать аккаунт',
    heroT: 'Куда летим?', heroS: 'Выберите место, добавьте питание или багаж, оплатите и следите за поездкой в одном месте.',
    from: 'Откуда', to: 'Куда', date: 'Дата', anywhere: 'Любой', find: 'Найти рейсы', noFlights: 'На эти даты рейсов нет. Попробуйте другой день или маршрут.',
    seatsLeft: 'мест осталось', onTime: 'вовремя', choose: 'Выбрать', economy: 'Эконом', business: 'Бизнес', seat: 'Место', chooseSeat: 'Выберите место',
    free: 'Свободно', taken: 'Занято', selected: 'Выбрано', extras: 'Питание и услуги', summary: 'Ваш заказ', ticket: 'Билет', discount: 'Скидка', total: 'Итого',
    cont: 'Перейти к оплате', loginToBook: 'Войдите, чтобы купить', outStock: 'Нет в наличии', pay: 'Оплатить', testMode: 'ТЕСТОВЫЙ РЕЖИМ', testNote: 'Реальные деньги не списываются. Тестовый шлюз сразу подтверждает оплату.',
    paid: 'Оплачено! Код бронирования', toTrips: 'К моим поездкам', checkin: 'Онлайн-регистрация', cancel: 'Отменить', boarding: 'Посадочный талон', gate: 'Выход', flight: 'Рейс',
    st_booked: 'Забронирован', st_paid: 'Оплачен', st_checked_in: 'Регистрация', st_boarded: 'Посадка', st_completed: 'Завершён', st_cancelled: 'Отменён',
    fs_scheduled: 'По расписанию', fs_checkin: 'Идёт регистрация', fs_boarding: 'Посадка', fs_departed: 'Вылетел', fs_arrived: 'Прибыл', fs_delayed: 'Задерживается', fs_cancelled: 'Отменён',
    email: 'E-mail', password: 'Пароль', name: 'Имя и фамилия', phone: 'Телефон', travelAs: 'Обычно я лечу как', seg_student: 'Студент', seg_family: 'Семья', seg_business: 'Бизнес-путешественник', seg_regular: 'Обычный пассажир',
    noAcc: 'Ещё нет аккаунта?', haveAcc: 'Уже есть аккаунт?', yourOffers: 'Предложения для вас', tier: 'Статус', flown: 'полётов',
    tier_basic: 'Базовый', tier_silver: 'Серебро', tier_gold: 'Золото',
    revenue: 'Выручка: приложение и сайт', tickets: 'Билеты через приложение и сайт', lf: 'Загрузка рейсов', ontime: 'Вылеты вовремя', anc: 'Доля доп. услуг в выручке', alerts: 'Оповещения склада',
    vsPrev: 'к прошлому периоду', days: 'дней', live: 'Онлайн', latest: 'Последние заказы', byDay: 'Выручка по дням', routesT: 'Маршруты: загрузка и пунктуальность', segRev: 'Выручка по группам клиентов',
    dRev: 'Решение: где усиливать продажи. Падение выручки на маршруте — повод пересмотреть цену или акцию.', dLf: 'Решение: цены и вместимость. Выше 85% — поднять цену или добавить рейс; ниже 65% — снизить цену или поставить меньший самолёт.',
    dOn: 'Решение: расписание и экипажи. Больше всего задержек у вечерних рейсов из Алматы зимой — туда резервные экипажи.', dAl: 'Решение: что дозаказать сегодня. Для каждого оповещения в «Поставках» есть готовый заказ.',
    dTk: 'Решение: маркетинговый бюджет. Сравните с прошлым периодом.', dAn: 'Решение: какие услуги предлагать при оформлении.',
    product: 'Товар', stock: 'Остаток', reorderLvl: 'Мин. остаток', perDay: 'Расход в день', cover: 'Хватит дней', suggest: 'Предлагаемый заказ', supplier: 'Поставщик', lead: 'Доставка', order: 'Заказ',
    orderBtn: 'Заказать', receive: 'Принять', openPO: 'Заказы поставщикам', moves: 'Последние движения склада', eta: 'Прибудет', qty: 'Кол-во', status: 'Статус', ok: 'Норма', low: 'Мало', critical: 'Критично',
    pax: 'Пассажиры', checked: 'Зарег.', boarded: 'На борту', risk: 'Риск задержки', delay: 'Задержка, мин', save: 'Сохранить', next: 'Следующий шаг', passengers: 'Список пассажиров',
    segments: 'Группы клиентов', promos: 'Автоматические акции', active: 'Активна', off: 'Выкл.', reach: 'клиентов в группе', uses: 'раз использована', given: 'скидок выдано',
    newPromo: 'Новая акция', group: 'Группа', scope: 'Действует на', sc_domestic: 'Внутренние рейсы', sc_international: 'Международные рейсы', sc_all: 'Все рейсы',
    spent: 'Потратил', orders: 'Заказы', last: 'Последний заказ', history: 'История заказов', favRoute: 'Любимый маршрут', favExtra: 'Любимая услуга',
    model1: 'Модель риска задержки', model2: 'Прогноз загрузки', model3: 'Кривая бронирований', recFare: 'Рекоменд. цена', apply: 'Применить', forecast: 'Прогноз загрузки', booked: 'Продано сейчас', curFare: 'Текущая цена',
    aiNote: 'ИИ предлагает, менеджер решает: ничего не меняется, пока вы не нажмёте «Применить».', byBand: 'Задержки по времени суток', morning: 'Утро', day: 'День', evening: 'Вечер',
    stockAI: 'Прогноз расхода склада', growth: 'Пассажиры на 7 дней вперёд к прошлым 7 дням', welcome: 'Добро пожаловать', demoHint: 'Демо-аккаунты указаны в README.md.',
    signIn: 'Вход в SkyOps', role_customer: 'Пассажир', role_staff: 'Сотрудник', role_manager: 'Менеджер', today: 'Сегодня', updated: 'обновлено',
    paxCount: 'пасс.', w_sellout: 'почти раскуплен', w_high: 'спрос выше нормы', w_weak: 'слабый спрос: заполнить места', w_low: 'спрос ниже нормы', w_usual: 'обычный спрос', w_closing: 'вылет в течение суток: цена не меняется', g_meal: 'Питание и напитки', g_service: 'Услуги', g_dutyfree: 'Duty-free на борту', none: 'Пока пусто', close: 'Закрыть', price: 'Цена', addedTo: 'Забронировано', back: 'Назад', cabin: 'Класс',
    allSeats: 'мест в самолёте', freeNow: 'свободно сейчас', nose: 'Кабина пилотов', tail: 'Хвост', viewFrom: 'Вид с места', bookSeat: 'Забронировать место', wantSpace: 'Хотите больше места?', upgradeBiz: 'Перейти в бизнес', backEco: 'Вернуться в эконом', tapSeat: 'Нажмите на свободное место, чтобы увидеть вид из него', row: 'Ряд', window: 'У окна', middle: 'Посередине', aisleS: 'У прохода', overWing: 'над крылом', exitRow: 'ряд у аварийного выхода, больше места для ног', nearFront: 'впереди: выход из самолёта первым', nearBack: 'сзади: более тихие ряды', v_window: 'Чистый вид в окно', v_wing: 'Крыло закрывает часть вида', v_middle: 'Окно через одно место', v_aisle: 'Окно через два места, легко встать', t_night: 'ночной рейс', t_dawn: 'рассвет', t_day: 'день', t_dusk: 'закат', boards: 'Посадка', gateL: 'Выход', from: 'Откуда', to: 'Куда', passenger: 'Пассажир', you: 'Вы', ch_mobile: 'приложение', ch_web: 'сайт', ch_agency: 'турагентство', ch_airport: 'касса аэропорта', ch_callcenter: 'колл-центр', drag3d: 'Потяните, чтобы повернуть самолёт · нажмите на место'
  },
  kk: {
    search: 'Іздеу', trips: 'Сапарларым', profile: 'Профиль', ops: 'Операциялар', warehouse: 'Қойма', suppliers: 'Жеткізушілер', customers: 'Клиенттер',
    dash: 'Дашборд', supply: 'Жеткізу тізбегі', crm: 'CRM', ai: 'ЖИ болжамдары', login: 'Кіру', logout: 'Шығу', register: 'Тіркелу',
    heroT: 'Қайда ұшамыз?', heroS: 'Орын таңдаңыз, тамақ не қосымша багаж қосыңыз, төлеңіз және сапарыңызды бір жерден бақылаңыз.',
    from: 'Қайдан', to: 'Қайда', date: 'Күні', anywhere: 'Кез келген', find: 'Рейс іздеу', noFlights: 'Бұл күндерге рейс жоқ. Басқа күнді не бағытты таңдап көріңіз.',
    seatsLeft: 'орын қалды', onTime: 'уақытында', choose: 'Таңдау', economy: 'Эконом', business: 'Бизнес', seat: 'Орын', chooseSeat: 'Орын таңдаңыз',
    free: 'Бос', taken: 'Бос емес', selected: 'Таңдалды', extras: 'Тамақ және қызметтер', summary: 'Тапсырысыңыз', ticket: 'Билет', discount: 'Жеңілдік', total: 'Барлығы',
    cont: 'Төлемге өту', loginToBook: 'Сатып алу үшін кіріңіз', outStock: 'Қоймада жоқ', pay: 'Төлеу', testMode: 'ТЕСТ РЕЖИМІ', testNote: 'Нақты ақша алынбайды. Тест шлюзі төлемді бірден растайды.',
    paid: 'Төленді! Брондау коды', toTrips: 'Сапарларыма өту', checkin: 'Онлайн тіркелу', cancel: 'Бас тарту', boarding: 'Отырғызу талоны', gate: 'Шығу', flight: 'Рейс',
    st_booked: 'Брондалды', st_paid: 'Төленді', st_checked_in: 'Тіркелді', st_boarded: 'Бортта', st_completed: 'Аяқталды', st_cancelled: 'Тоқтатылды',
    fs_scheduled: 'Кесте бойынша', fs_checkin: 'Тіркеу жүріп жатыр', fs_boarding: 'Отырғызу', fs_departed: 'Ұшып кетті', fs_arrived: 'Келді', fs_delayed: 'Кешігуде', fs_cancelled: 'Тоқтатылды',
    email: 'E-mail', password: 'Құпиясөз', name: 'Аты-жөні', phone: 'Телефон', travelAs: 'Әдетте мен ұшамын', seg_student: 'Студент', seg_family: 'Отбасы', seg_business: 'Іссапаршы', seg_regular: 'Тұрақты жолаушы',
    noAcc: 'Аккаунтыңыз жоқ па?', haveAcc: 'Аккаунтыңыз бар ма?', yourOffers: 'Сізге арналған ұсыныстар', tier: 'Мәртебе', flown: 'ұшу',
    tier_basic: 'Базалық', tier_silver: 'Күміс', tier_gold: 'Алтын',
    revenue: 'Түсім: қосымша және сайт', tickets: 'Қосымша мен сайттағы билеттер', lf: 'Рейстердің толуы', ontime: 'Уақытылы ұшу', anc: 'Қосымша қызметтердің түсімдегі үлесі', alerts: 'Қойма ескертулері',
    vsPrev: 'өткен кезеңмен салыстырғанда', days: 'күн', live: 'Онлайн', latest: 'Соңғы тапсырыстар', byDay: 'Күндер бойынша түсім', routesT: 'Бағыттар: толуы және уақытылығы', segRev: 'Клиент топтары бойынша түсім',
    dRev: 'Шешім: сатуды қай жерде күшейту керек. Бағыттағы түсім төмендесе, баға не акцияны қайта қарау қажет.', dLf: 'Шешім: баға және сыйымдылық. 85%-дан жоғары болса бағаны көтеру не рейс қосу; 65%-дан төмен болса бағаны түсіру не кішірек ұшақ қою.',
    dOn: 'Шешім: кесте және экипаждар. Қыста Алматыдан кешкі рейстер ең көп кешігеді, резервтегі экипаждарды сонда қою.', dAl: 'Шешім: бүгін не тапсырыс беру керек. Әр ескертуге «Жеткізу тізбегі» бөлімінде дайын тапсырыс бар.',
    dTk: 'Шешім: маркетинг бюджеті. Өткен кезеңмен салыстырыңыз.', dAn: 'Шешім: рәсімдеу кезінде қай қызметтерді ұсыну керек.',
    product: 'Тауар', stock: 'Қалдық', reorderLvl: 'Ең аз қалдық', perDay: 'Күніне шығын', cover: 'Жететін күн', suggest: 'Ұсынылған тапсырыс', supplier: 'Жеткізуші', lead: 'Жеткізу', order: 'Тапсырыс',
    orderBtn: 'Тапсырыс беру', receive: 'Қабылдау', openPO: 'Жеткізушілерге тапсырыстар', moves: 'Қойманың соңғы қозғалыстары', eta: 'Келеді', qty: 'Саны', status: 'Күйі', ok: 'Қалыпты', low: 'Аз', critical: 'Қауіпті',
    pax: 'Жолаушылар', checked: 'Тіркелді', boarded: 'Бортта', risk: 'Кешігу қаупі', delay: 'Кешігу, мин', save: 'Сақтау', next: 'Келесі қадам', passengers: 'Жолаушылар тізімі',
    segments: 'Клиент топтары', promos: 'Автоматты акциялар', active: 'Белсенді', off: 'Өшірулі', reach: 'топтағы клиент', uses: 'рет қолданылды', given: 'жеңілдік берілді',
    newPromo: 'Жаңа акция', group: 'Топ', scope: 'Қолданылады', sc_domestic: 'Ішкі рейстер', sc_international: 'Халықаралық рейстер', sc_all: 'Барлық рейстер',
    spent: 'Жұмсады', orders: 'Тапсырыстар', last: 'Соңғы тапсырыс', history: 'Тапсырыстар тарихы', favRoute: 'Сүйікті бағыт', favExtra: 'Сүйікті қызмет',
    model1: 'Кешігу қаупінің моделі', model2: 'Толу болжамы', model3: 'Брондау қисығы', recFare: 'Ұсынылған баға', apply: 'Қолдану', forecast: 'Толу болжамы', booked: 'Қазір сатылды', curFare: 'Қазіргі баға',
    aiNote: 'ЖИ ұсынады, менеджер шешеді: «Қолдану» батырмасын баспайынша ештеңе өзгермейді.', byBand: 'Тәулік уақыты бойынша кешігулер', morning: 'Таң', day: 'Күндіз', evening: 'Кеш',
    stockAI: 'Қойма шығынының болжамы', growth: 'Алдағы 7 күндегі жолаушылар өткен 7 күнмен салыстырғанда', welcome: 'Қош келдіңіз', demoHint: 'Демо аккаунттар README.md файлында көрсетілген.',
    signIn: 'Жүйеге кіру', role_customer: 'Жолаушы', role_staff: 'Қызметкер', role_manager: 'Менеджер', today: 'Бүгін', updated: 'жаңартылды',
    paxCount: 'жол.', w_sellout: 'толық сатылуға жақын', w_high: 'сұраныс қалыптан жоғары', w_weak: 'сұраныс әлсіз: бос орындарды толтыру', w_low: 'сұраныс қалыптан төмен', w_usual: 'сұраныс қалыпты', w_closing: 'бір тәулік ішінде ұшады: баға өзгермейді', g_meal: 'Тамақ және сусындар', g_service: 'Қызметтер', g_dutyfree: 'Бортта duty-free', none: 'Әзірге бос', close: 'Жабу', price: 'Баға', addedTo: 'Брондалды', back: 'Артқа', cabin: 'Класс',
    allSeats: 'ұшақтағы орын', freeNow: 'қазір бос', nose: 'Ұшқыштар кабинасы', tail: 'Құйрық', viewFrom: 'Орыннан көрініс', bookSeat: 'Орынды брондау', wantSpace: 'Кеңірек орын керек пе?', upgradeBiz: 'Бизнеске ауысу', backEco: 'Экономға қайту', tapSeat: 'Көріністі көру үшін бос орынды басыңыз', row: 'Қатар', window: 'Терезе жанында', middle: 'Ортада', aisleS: 'Өткел жанында', overWing: 'қанат үстінде', exitRow: 'авариялық шығу қатары, аяққа кеңірек', nearFront: 'алдыңғы жақта: ұшақтан бірінші шығасыз', nearBack: 'артқы жақта: тынышырақ қатарлар', v_window: 'Терезеден ашық көрініс', v_wing: 'Қанат көріністің бір бөлігін жабады', v_middle: 'Терезе бір орыннан кейін', v_aisle: 'Терезе екі орыннан кейін, тұру оңай', t_night: 'түнгі рейс', t_dawn: 'таң шапағы', t_day: 'күндіз', t_dusk: 'күн батуы', boards: 'Отырғызу', gateL: 'Шығу', passenger: 'Жолаушы', you: 'Сіз', ch_mobile: 'қосымша', ch_web: 'сайт', ch_agency: 'турагенттік', ch_airport: 'әуежай кассасы', ch_callcenter: 'байланыс орталығы', drag3d: 'Ұшақты бұру үшін сүйреңіз · орынды басыңыз'
  }
};

const T2 = {
  en: { menu: 'Menu', shop: 'Duty-free', cart: 'Cart', addToCart: 'Add ticket to cart', cartEmpty: 'Your cart is empty', cartEmptyS: 'Find a flight, choose a seat and add the ticket. Then you can add meals and duty-free.',
    checkout: 'Checkout and pay', included: 'Included', inTicket: 'Included in your ticket', handBag: 'Hand luggage 8 kg', checkedBag: 'checked baggage', drink1: 'One drink of your choice', menuAll: 'The whole menu and drinks',
    hotFree: 'Hot meal of your choice', snackFree: 'Snack of your choice', loungeFree: 'Business lounge and priority boarding', seatChoice: 'Seat choice', services: 'Baggage and services',
    lockedT: 'Choose a flight first', lockedS: 'Meals and duty-free are ordered for a ticket. Add a ticket to your cart, or log in to order for a trip you already have.', findFlight: 'Find a flight',
    orderFor: 'Order for', cartTicket: 'ticket in cart', menuNote: 'Brought to your seat. Pre-orders close 3 hours before departure.', shopNote: 'Pay now and the item is brought to your seat on board. Prices without tax.',
    notServed: 'Not served on this flight', k_hot: 'Hot meals', k_snack: 'Snacks and desserts', k_drink: 'Drinks', k_kids: 'For children', k_all: 'All', k_beauty: 'Beauty', k_sweets: 'Sweets and gifts',
    k_tech: 'Electronics', k_travel: 'Travel comfort', k_fashion: 'Accessories', k_souvenir: 'Kazakh souvenirs', add: 'Add', addedOk: 'Ordered! It will be brought to your seat.',
    rateNote: 'Prices in US dollars. You pay in tenge at', bagTrack: 'Where is my baggage', bagTag: 'Bag tag', b_wait: 'Not checked in yet', b_drop: 'Dropped at the check-in desk', b_sec: 'Security screening passed',
    b_load: 'Loaded on the aircraft', b_air: 'Flying with you', b_belt: 'Arrived, belt', b_done: 'Collected', noBags: 'No checked baggage on this ticket', ordered: 'Ordered for this flight',
    orderMenu: 'Order meals', replaced: 'The previous ticket in your cart was replaced', sure: 'Tap again to confirm', changeSeat: 'Change seat', toCart: 'Go to cart', items: 'items', basket: 'Your order' },
  ru: { menu: 'Меню', shop: 'Дьюти-фри', cart: 'Корзина', addToCart: 'Добавить билет в корзину', cartEmpty: 'Корзина пуста', cartEmptyS: 'Найдите рейс, выберите место и добавьте билет. После этого можно добавить еду и дьюти-фри.',
    checkout: 'Оформить и оплатить', included: 'Входит', inTicket: 'Входит в стоимость билета', handBag: 'Ручная кладь 8 кг', checkedBag: 'багаж', drink1: 'Один напиток на выбор', menuAll: 'Всё меню и напитки',
    hotFree: 'Горячее блюдо на выбор', snackFree: 'Перекус на выбор', loungeFree: 'Бизнес-зал и приоритетная посадка', seatChoice: 'Выбор места', services: 'Багаж и услуги',
    lockedT: 'Сначала выберите билет', lockedS: 'Еду и дьюти-фри заказывают к билету. Добавьте билет в корзину или войдите, чтобы заказать к уже купленной поездке.', findFlight: 'Найти рейс',
    orderFor: 'Заказ для', cartTicket: 'билет в корзине', menuNote: 'Принесут прямо к месту. Предзаказ закрывается за 3 часа до вылета.', shopNote: 'Оплатите сейчас — товар принесут к вашему месту на борту. Цены без налогов.',
    notServed: 'Не подаётся на этом рейсе', k_hot: 'Горячие блюда', k_snack: 'Закуски и десерты', k_drink: 'Напитки', k_kids: 'Детям', k_all: 'Все', k_beauty: 'Красота', k_sweets: 'Сладости и подарки',
    k_tech: 'Электроника', k_travel: 'Комфорт в пути', k_fashion: 'Аксессуары', k_souvenir: 'Казахские сувениры', add: 'Добавить', addedOk: 'Заказано! Принесут к вашему месту.',
    rateNote: 'Цены в долларах США. Оплата в тенге по курсу', bagTrack: 'Где мой багаж', bagTag: 'Бирка', b_wait: 'Ещё не сдан', b_drop: 'Сдан на стойке регистрации', b_sec: 'Прошёл досмотр',
    b_load: 'Загружен в самолёт', b_air: 'Летит вместе с вами', b_belt: 'Прибыл, лента', b_done: 'Получен', noBags: 'В этом билете нет сдаваемого багажа', ordered: 'Заказано на рейс',
    orderMenu: 'Заказать еду', replaced: 'Билет в корзине заменён', sure: 'Нажмите ещё раз для подтверждения', changeSeat: 'Сменить место', toCart: 'Перейти в корзину', items: 'поз.', basket: 'Ваш заказ' },
  kk: { menu: 'Мәзір', shop: 'Дьюти-фри', cart: 'Себет', addToCart: 'Билетті себетке қосу', cartEmpty: 'Себет бос', cartEmptyS: 'Рейс тауып, орын таңдап, билетті қосыңыз. Содан кейін тамақ пен дьюти-фри қосуға болады.',
    checkout: 'Рәсімдеу және төлеу', included: 'Кіреді', inTicket: 'Билет құнына кіреді', handBag: 'Қол жүгі 8 кг', checkedBag: 'багаж', drink1: 'Таңдауыңыз бойынша бір сусын', menuAll: 'Барлық мәзір мен сусындар',
    hotFree: 'Таңдауыңыз бойынша ыстық тағам', snackFree: 'Таңдауыңыз бойынша жеңіл тамақ', loungeFree: 'Бизнес-зал және басым отырғызу', seatChoice: 'Орын таңдау', services: 'Багаж және қызметтер',
    lockedT: 'Алдымен билет таңдаңыз', lockedS: 'Тамақ пен дьюти-фриге билетке тапсырыс беріледі. Билетті себетке қосыңыз немесе бұрын сатып алған сапарға тапсырыс беру үшін кіріңіз.', findFlight: 'Рейс табу',
    orderFor: 'Тапсырыс', cartTicket: 'себеттегі билет', menuNote: 'Орныңызға әкеледі. Алдын ала тапсырыс ұшуға 3 сағат қалғанда жабылады.', shopNote: 'Қазір төлеңіз, тауарды бортта орныңызға әкеледі. Бағалар салықсыз.',
    notServed: 'Бұл рейсте берілмейді', k_hot: 'Ыстық тағамдар', k_snack: 'Тіскебасар мен десерттер', k_drink: 'Сусындар', k_kids: 'Балаларға', k_all: 'Барлығы', k_beauty: 'Сұлулық', k_sweets: 'Тәттілер мен сыйлықтар',
    k_tech: 'Электроника', k_travel: 'Жолдағы жайлылық', k_fashion: 'Аксессуарлар', k_souvenir: 'Қазақ кәдесыйлары', add: 'Қосу', addedOk: 'Тапсырыс берілді! Орныңызға әкеледі.',
    rateNote: 'Бағалар АҚШ долларымен. Төлем теңгемен, бағамы', bagTrack: 'Багажым қайда', bagTag: 'Бирка', b_wait: 'Әлі тапсырылмаған', b_drop: 'Тіркеу орнында тапсырылды', b_sec: 'Тексеруден өтті',
    b_load: 'Ұшаққа тиелді', b_air: 'Сізбен бірге ұшып барады', b_belt: 'Келді, лента', b_done: 'Алынды', noBags: 'Бұл билетте тапсырылатын багаж жоқ', ordered: 'Рейске тапсырыс берілді',
    orderMenu: 'Тамақ тапсырыс беру', replaced: 'Себеттегі билет ауыстырылды', sure: 'Растау үшін тағы басыңыз', changeSeat: 'Орынды ауыстыру', toCart: 'Себетке өту', items: 'дана', basket: 'Тапсырысыңыз' }
};
for (const l in T2) Object.assign(T[l], T2[l]);
const t = k => (T[S.lang] && T[S.lang][k]) || T.en[k] || k;
const L = (en, ru, kk) => S.lang === 'kk' ? kk : S.lang === 'ru' ? ru : en;
const KK_NAMES = { 'ML-PLOV': 'Сиыр етінен палау', 'ML-CHWRAP': 'Тауық етімен ролл', 'ML-VEG': 'Вегетариандық салат', 'ML-KIDS': 'Балалар жиынтығы', 'ML-BREAK': 'Халал таңғы ас', 'ML-BIZ': 'Бизнес-класс сеті',
  'DR-WATER': 'Минералды су 0,5 л', 'DR-COFFEE': 'Кофе', 'DF-PERF': 'Әтір 50 мл', 'DF-CHOC': 'Шоколад сыйлық жиынтығы', 'DF-HEAD': 'Сымсыз құлаққап', 'DF-PILLOW': 'Саяхат жастығы',
  'DF-PLANE': 'Ұшақ моделі', 'DF-SOUV': 'Киізден кәдесыйлар', 'SV-BAG23': 'Қосымша багаж 23 кг', 'SV-SPORT': 'Спорт жабдығы', 'SV-LEG': 'Аяққа кең орын', 'SV-LOUNGE': 'Бизнес-залға кіру',
  'SV-PRIO': 'Басым отырғызу', 'SV-PET': 'Салондағы жануар',
  'ML-BESH': 'Бешбармақ', 'ML-PASTA': 'Тауық етімен паста', 'ML-SAND': 'Күркетауық сэндвичі', 'ML-BAURS': 'Бал қосылған бауырсақ', 'ML-CAKE': 'Бал торты', 'DR-TEA': 'Сүтті шай', 'DR-JUICE': 'Алма шырыны',
  'DF-PERF2': 'Ерлер иіссуы 100 мл', 'DF-CREAM': 'Бет кремі 50 мл', 'DF-MASKS': 'Корей маскалары, 10 дана', 'DF-LIP': 'Ерін далабы жиынтығы', 'DF-CANDY': 'Құтыдағы кәмпиттер', 'DF-HONEY': 'Тау балы 500 г',
  'DF-TEA': 'Шай сыйлық жиынтығы', 'DF-POWER': 'Пауэрбанк 10 000 мАч', 'DF-ADAPT': 'Әмбебап адаптер', 'DF-SLEEP': 'Ұйқы маскасы мен құлақ тығыны', 'DF-SUNG': 'Күннен қорғайтын көзілдірік', 'DF-WATCH': 'Қол сағаты',
  'DF-SCARF': 'Қазақ оюы бар жібек орамал', 'DF-PLUSH': 'Ілбіс ойыншығы', 'DF-DOMBRA': 'Кәдесый шағын домбыра', 'DF-SOUV': 'Киізден жасалған «Киіз үй» кәдесыйы', 'DF-PERF': 'Әйелдер әтірі 50 мл' };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => Math.round(n).toLocaleString('ru-RU').replace(/,/g, ' ') + ' ₸';
const usd = n => '$' + Math.max(1, Math.round(n / (S.rate || 457))).toLocaleString('en-US');
const cur = (n, intl) => n === 0 ? t('included') : intl ? usd(n) : money(n);
const curFull = (n, intl) => intl && n ? `${usd(n)} <span class="mut small">≈ ${money(n)}</span>` : cur(n, intl);
const big = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + ' M ₸' : money(n);
const hm = d => d.slice(11, 16);
const boardAt = d => { const x = new Date(d.replace(' ', 'T')); x.setMinutes(x.getMinutes() - 40); return String(x.getHours()).padStart(2, '0') + ':' + String(x.getMinutes()).padStart(2, '0'); };
const day = d => { const x = new Date(d.replace(' ', 'T'));
  if (S.lang === 'kk') return ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб'][x.getDay()] + ', ' + x.getDate() + ' ' + ['қаң', 'ақп', 'нау', 'сәу', 'мам', 'мау', 'шіл', 'там', 'қыр', 'қаз', 'қар', 'жел'][x.getMonth()];
  return x.toLocaleDateString(S.lang === 'ru' ? 'ru-RU' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
const pname = p => S.lang === 'kk' ? (KK_NAMES[p.sku] || p.name_ru || p.name) : S.lang === 'ru' && p.name_ru ? p.name_ru : p.name;
const city = c => (S.airports.find(a => a.code === c) || {}).city || c;
const isMobile = () => matchMedia('(max-width:640px)').matches;
const delta = (a, b, unit = '%', inv = false) => {
  if (!b) return '';
  const d = unit === '%' ? (a - b) / b * 100 : a - b;
  const good = inv ? d < 0 : d >= 0;
  return `<span class="d ${good ? 'up' : 'down'}">${d >= 0 ? '▲' : '▼'} ${Math.abs(d).toFixed(1)}${unit === '%' ? '%' : ' pp'}</span> <span class="small mut">${t('vsPrev')}</span>`;
};
const stBadge = s => `<span class="badge ${{ completed: 'b-ok', checked_in: 'b-ok', boarded: 'b-ok', paid: '', booked: 'b-warn', cancelled: 'b-bad' }[s] ?? ''}">${t('st_' + s)}</span>`;
const fsBadge = s => `<span class="badge ${{ arrived: 'b-ok', departed: 'b-ok', boarding: 'b-warn', checkin: '', delayed: 'b-bad', cancelled: 'b-bad', scheduled: 'b-mut' }[s] ?? ''}">${t('fs_' + s)}</span>`;
const riskBadge = r => `<span class="badge ${r >= 35 ? 'b-bad' : r >= 20 ? 'b-warn' : 'b-ok'}">${r}%</span>`;
const lvlBadge = l => `<span class="badge ${{ ok: 'b-ok', low: 'b-warn', critical: 'b-bad' }[l]}">${t(l)}</span>`;

function toast(msg, err) { const el = $('#toast'); el.textContent = msg; el.className = 'on' + (err ? ' err' : ''); clearTimeout(el._t); el._t = setTimeout(() => el.className = '', 3200); }

async function api(a, data = {}) {
  // In this hosted version the system runs fully in the browser (demo-api.js + demo-ext.js): same API, same SQLite database.
  return window.DemoAPI.call(a, data);
}

/* ---------------- shell ---------------- */
const ICON = {
  search: '<path d="M10 4a6 6 0 1 0 3.9 10.6l4.8 4.8 1.4-1.4-4.8-4.8A6 6 0 0 0 10 4zm0 2a4 4 0 1 1 0 8 4 4 0 0 1 0-8z"/>',
  trips: '<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/>',
  profile: '<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-4 0-8 2-8 5v1h16v-1c0-3-4-5-8-5z"/>',
  dash: '<path d="M4 13h6V4H4zm0 7h6v-5H4zm8 0h8v-9h-8zm0-16v5h8V4z"/>',
  ops: '<path d="M3 5h18v2H3zm0 6h18v2H3zm0 6h18v2H3z"/>',
  warehouse: '<path d="M12 3 2 8v13h6v-7h8v7h6V8z"/>',
  ai: '<path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z"/>',
  crm: '<path d="M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm-8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm0 2c-2.7 0-8 1.3-8 4v2h16v-2c0-2.7-5.3-4-8-4zm8 0c-.3 0-.7 0-1.1.1A4 4 0 0 1 17 17v2h7v-2c0-2.7-5.3-4-8-4z"/>',
  supply: '<path d="M3 4h11v10H3zm12 4h3l3 3v3h-6zM6.5 18a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm11 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"/>',
  customers: '<path d="M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm-8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm0 2c-2.7 0-8 1.3-8 4v2h16v-2c0-2.7-5.3-4-8-4z"/>',
  menu: '<path d="M7 2v8a3 3 0 0 0 2 2.8V22h2V12.8A3 3 0 0 0 13 10V2h-1.5v7h-1V2H9v7H8V2zm9 0c-1.7 0-3 2.2-3 5v6h2v9h2V2z"/>',
  shop: '<path d="M6 7V6a6 6 0 0 1 12 0v1h3l-1 15H4L3 7zm2 0h8V6a4 4 0 0 0-8 0zm-1 4h2V9H7zm8 0h2V9h-2z"/>',
  cart: '<path d="M3 3h2.6l2.3 11.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 1.9-1.4L22 7H7.2L6.6 4zM10 22a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm8 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/>'
};
const MENUS = {
  guest: [['/', 'search'], ['/menu', 'menu'], ['/shop', 'shop'], ['/cart', 'cart'], ['/login', 'profile']],
  customer: [['/', 'search'], ['/menu', 'menu'], ['/shop', 'shop'], ['/cart', 'cart'], ['/trips', 'trips']],
  staff: [['/ops', 'ops'], ['/warehouse', 'warehouse'], ['/customers', 'customers']],
  manager: [['/dash', 'dash'], ['/supply', 'supply'], ['/crm', 'crm'], ['/ai', 'ai'], ['/ops', 'ops']]
};
function shell() {
  const role = S.user ? S.user.role : 'guest';
  const cur = location.hash.slice(1) || '/';
  const items = MENUS[role];
  const label = (p, k) => k === 'profile' && !S.user ? t('login') : k === 'cart' && cartCount() ? `${t(k)} <i class="cnt">${cartCount()}</i>` : t(k);
  $('#nav').innerHTML = items.map(([p, k]) => `<a href="#${p}" class="${cur === p || (p !== '/' && cur.startsWith(p)) ? 'on' : ''}">${label(p, k)}</a>`).join('');
  $('#tabbar').innerHTML = items.slice(0, 5).map(([p, k]) => `<a href="#${p}" class="${cur === p || (p !== '/' && cur.startsWith(p)) ? 'on' : ''}"><svg viewBox="0 0 24 24" fill="currentColor">${ICON[k] || ICON.search}</svg>${label(p, k)}</a>`).join('');
  $('#who').innerHTML = S.user ? `<span class="role">${t('role_' + S.user.role)}</span>${S.user.role === 'customer' ? `<a class="nm" href="#/profile">${esc(S.user.name)}</a>` : `<span class="nm">${esc(S.user.name)}</span>`}<button id="out">${t('logout')}</button>` : '';
  if (S.user) $('#out').onclick = async () => { await api('logout'); S.user = null; location.hash = '#/login'; };
  $$('.lang button').forEach(b => b.classList.toggle('on', b.dataset.lang === S.lang));
  document.documentElement.lang = S.lang;
  document.body.className = 'role-' + role;
  if (typeof bellInit === 'function') setTimeout(() => { bellInit(); chatInit(); });
  const dark = document.documentElement.dataset.theme === 'dark';
  $('#themeBtn').innerHTML = dark ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0-5 1 3h-2zm0 20-1-3h2zM2 12l3-1v2zm20 0-3 1v-2zM4.9 4.9l2.8 1.4-1.4 1.4zm14.2 14.2-2.8-1.4 1.4-1.4zM4.9 19.1l1.4-2.8 1.4 1.4zM19.1 4.9l-1.4 2.8-1.4-1.4z"/></svg>' : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 15.3A8.5 8.5 0 0 1 8.7 4a8.5 8.5 0 1 0 11.3 11.3z"/></svg>';
}
$('#themeBtn').onclick = () => { const d = document.documentElement; d.dataset.theme = d.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('sk_theme', d.dataset.theme); } catch (e) {} shell(); };
const splashOff = () => { const s = $('#splash'); if (s && !s.classList.contains('gone')) setTimeout(() => s.classList.add('gone'), 350); };
$$('.lang button').forEach(b => b.onclick = () => { S.lang = b.dataset.lang; localStorage.setItem('sk_lang', S.lang); route(); });

/* ---------------- router ---------------- */
// screens from staff.js, manager.js and passenger.js register themselves here
const VIEWS = {};
const TX = o => { for (const k in o) { const [en, ru, kk] = o[k]; T.en[k] = en; T.ru[k] = ru; T.kk[k] = kk; } };
const home = () => !S.user ? '/' : { customer: '/', staff: '/board', manager: '/control' }[S.user.role];
const GUARD = { '/trips': ['customer'], '/profile': ['customer'], '/pay': ['customer'], '/ops': ['staff', 'manager'], '/warehouse': ['staff', 'manager'], '/customers': ['staff', 'manager'], '/dash': ['manager'], '/supply': ['manager'], '/crm': ['manager'], '/ai': ['manager'] };
async function route() {
  clearInterval(S.timer);
  let h = location.hash.slice(1) || '/';
  if (h === '/' && S.user && S.user.role !== 'customer') { location.hash = '#' + home(); return; }
  const [, base, arg] = h.match(/^(\/[a-z0-9]*)\/?(.*)$/) || [, '/', ''];
  const g = GUARD[base];
  if (g && (!S.user || !g.includes(S.user.role))) { if (!S.user) { sessionStorage.setItem('sk_after', h); location.hash = '#/login'; } else location.hash = '#' + home(); return; }
  shell();
  const v = $('#view');
  v.innerHTML = '<div class="skel"><i class="h"></i><i class="b"></i><i></i><i style="width:70%"></i><i class="b"></i></div>';
  try {
    await (VIEWS[base] || { '/': vSearch, '/flight': vFlight, '/pay': vPay, '/trips': vTrips, '/profile': vProfile, '/login': vLogin, '/register': vRegister, '/cart': vCart, '/menu': vMenu, '/shop': vShop,
      '/ops': vOps, '/warehouse': vWarehouse, '/customers': vCustomers, '/dash': vDash, '/supply': vSupply, '/crm': vCRM, '/ai': vAI }[base] || vSearch)(v, decodeURIComponent(arg));
  } catch (e) {
    if (e.code === 401) { S.user = null; location.hash = '#/login'; return; }
    v.innerHTML = `<div class="card empty">${esc(e.message)}</div>`;
  }
  splashOff();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

/* ---------------- customer: search ---------------- */
async function vSearch(v) {
  const q = JSON.parse(sessionStorage.getItem('sk_q') || '{}');
  const tomorrow = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
  const opt = (sel, any) => (any ? `<option value="">${t('anywhere')}</option>` : '') + S.airports.map(a => `<option value="${a.code}" ${sel === a.code ? 'selected' : ''}>${esc(a.city)} (${a.code})</option>`).join('');
  v.innerHTML = `<section class="hero"><h1>${t('heroT')}</h1><p>${t('heroS')}</p>
    <form class="search" id="sf">
      <div class="field"><label for="from">${t('from')}</label><select id="from">${opt(q.from || 'ALA')}</select></div>
      <div class="field"><label for="to">${t('to')}</label><select id="to">${opt(q.to ?? 'NQZ', true)}</select></div>
      <div class="field"><label for="date">${t('date')}</label><input type="date" id="date" value="${q.date || tomorrow}" min="${new Date().toISOString().slice(0, 10)}"></div>
      <button class="btn">${t('find')}</button></form></section><div id="res"></div>`;
  const run = async () => {
    const p = { from: $('#from').value, to: $('#to').value, date: $('#date').value };
    sessionStorage.setItem('sk_q', JSON.stringify(p));
    const { flights } = await api('search', p);
    $('#res').innerHTML = flights.length ? flights.map(f => `<a class="card fl" href="#/flight/${f.id}" style="display:grid;color:inherit">
      <div class="times"><div><b>${hm(f.dep_at)}</b><div class="small mut">${esc(f.origin_city)} ${f.origin}</div></div>
        <div class="dur">${Math.floor(f.duration_min / 60)}${L('h', ' ч', ' сағ')} ${f.duration_min % 60}${L('m', ' мин', ' мин')}</div>
        <div><b>${hm(f.arr_at)}</b><div class="small mut">${esc(f.dest_city)} ${f.dest}</div></div></div>
      <div class="meta small"><div><b>${f.flight_no}</b> · ${day(f.dep_at)} · ${f.aircraft}</div>
        <div class="row" style="margin-top:6px"><span class="badge ${f.seats_left < 15 ? 'b-warn' : 'b-mut'}">${f.seats_left} ${t('seatsLeft')}</span><span class="badge ${f.ontime < 70 ? 'b-warn' : 'b-ok'}">${f.ontime}% ${t('onTime')}</span>${f.promo_pct ? `<span class="badge b-gold">−${f.promo_pct}%</span>` : ''}</div></div>
      <div class="price">${f.promo_pct ? `<s>${cur(f.fare, f.intl)}</s>` : ''}${cur(f.price, f.intl)}</div></a>`).join('') : `<div class="card empty">${t('noFlights')}</div>`;
  };
  $('#sf').onsubmit = e => { e.preventDefault(); run(); };
  await run();
}

/* ---------------- customer: flight, seat, extras ---------------- */
// what a ticket includes, and the price of each line after the allowance (same rules as api.php)
const keyOf = p => p.category === 'meal' ? p.kind : p.kind === 'airport' ? 'airport' : '';
function priceLines(items, prod, al, used = {}) {
  const lines = []; let extras = 0; used = Object.assign({}, used);
  for (const [id, q] of Object.entries(items)) {
    const p = prod[id]; if (!p || !q) continue;
    const k = keyOf(p); let free = 0;
    if (k && al && al[k] !== undefined) { free = Math.min(q, Math.max(0, al[k] - (used[k] || 0))); used[k] = (used[k] || 0) + free; }
    if (free) lines.push({ p, qty: free, price: 0 });
    if (q - free) { lines.push({ p, qty: q - free, price: p.price }); extras += (q - free) * p.price; }
  }
  return { lines, extras, used };
}
const incList = al => [`${al.bags} × ${al.bag_kg} kg — ${t('checkedBag')}`, t('handBag'), al.menu_free ? t('menuAll') : t('drink1'), !al.menu_free && al.hot ? t('hotFree') : '',
  !al.menu_free && al.snack ? t('snackFree') : '', al.airport ? t('loungeFree') : '', t('seatChoice')].filter(Boolean);
const menuOk = (p, dur, dep) => p.category !== 'meal' || (p.kind !== 'biz' && (p.kind !== 'hot' || dur >= 120) && (p.sku !== 'ML-BREAK' || +dep.slice(11, 13) < 12));
const thumb = p => `<span class="th">${window.ART ? ART(p.icon, p.kind) : ''}</span>`;

async function vFlight(v, id) {
  const d = await api('flight', { id });
  const f = d.flight; S.rate = d.rate || S.rate;
  const I = +f.intl;
  if (!S.draft || S.draft.flight !== f.id) {
    const inCart = S.cart && S.cart.fid === f.id;
    S.draft = { flight: f.id, cabin: inCart ? S.cart.cabin : 'economy', seat: inCart ? S.cart.seat : '', items: {}, fare: inCart && S.cart.fare_type && S.cart.fare_type !== 'business' ? S.cart.fare_type : 'standard', meal: inCart ? S.cart.meal || '' : (d.prefs && d.prefs.pref_meal) || '' };
    if (inCart) for (const [k, q] of Object.entries(S.cart.items)) if ((S.cart.prod[k] || {}).category === 'service') S.draft.items[k] = q;
    S.planeTop = 0;
  }
  const c = S.draft;
  const taken = new Set(d.taken);
  const services = d.extras.filter(p => p.category === 'service'), sprod = Object.fromEntries(services.map(p => [p.id, p]));
  const draw = () => {
    const fare = c.cabin === 'business' ? d.fares.business : d.fares[c.fare];
    const disc = d.promo ? Math.round(fare * d.promo.discount_pct / 100) : 0;
    const al = fareAl(d.allowance[c.cabin], c.cabin === 'business' ? 'business' : c.fare);
    const party = partyOf();
    const { lines, extras } = priceLines(c.items, sprod, al);
    const total = fare - disc + extras;
    const cab = cabinView(d, f, c, taken);
    v.innerHTML = `<a href="#/" class="small">← ${t('back')}</a>
    <div class="row" style="margin:8px 0 16px"><div><h1>${esc(f.origin_city)} → ${esc(f.dest_city)}</h1><div class="mut">${f.flight_no} · ${day(f.dep_at)} · ${hm(f.dep_at)}–${hm(f.arr_at)} · ${f.aircraft}</div></div><span class="sp"></span><span class="badge ${d.ontime < 70 ? 'b-warn' : 'b-ok'}">${d.ontime}% ${t('onTime')}</span></div>
    <div class="grid" style="grid-template-columns:minmax(0,2.3fr) minmax(0,1fr)" id="fg">
      <div>
        <div class="card"><h2>${t('chooseSeat')}</h2>
          <div class="seg" style="max-width:360px;margin-bottom:12px"><button data-c="economy" class="${c.cabin === 'economy' ? 'on' : ''}">${t('economy')} · ${cur(f.fare, I)}</button><button data-c="business" class="${c.cabin === 'business' ? 'on' : ''}">${t('business')} · ${cur(Math.round(f.fare * 2.6), I)}</button></div>
          ${cab}<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap"><button class="btn sm line" id="autoseat">✨ ${t('autoSeat')}${d.prefs && d.prefs.pref_seat ? ' · ' + t('ps_' + d.prefs.pref_seat) : ''}</button>${party.n > 1 ? `<a class="btn sm gold" id="tofam">👨‍👩‍👧 ${t('famBook')} · ${party.n}</a>` : ''}</div></div>
        ${c.cabin === 'economy' ? fareCards(d, c, I) : ''}
        ${party.n > 1 ? `<div class="card" id="fam"></div>` : ''}
        <div class="card"><h2>${t('inTicket')} · ${t(c.cabin === 'business' ? 'business' : 'fr_' + c.fare)}</h2><ul class="inc">${incList(al).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          <p class="small mut" style="margin:8px 0 0">${t('menuNote')}</p></div>
        <div class="card"><h2>${t('specialMeal')}</h2><div class="chips">${['', 'halal', 'vegetarian', 'child', 'gluten_free'].map(m => `<button data-meal="${m}" class="${c.meal === m ? 'on' : ''}">${m ? t('sm_' + m) : t('stdMeal')}</button>`).join('')}</div><p class="small mut" style="margin:0">${t('specialNote')}</p></div>
        ${destCard(d.dest)}
        <div class="card"><h2>${t('services')}</h2>${services.map(p => { const fr = al.airport && p.kind === 'airport';
            return `<div class="extra">${thumb(p)}<div class="sp"><b>${esc(pname(p))}</b><div class="small mut">${fr ? t('included') : cur(p.price, I)}</div></div>
          ${fr ? `<span class="badge b-ok">${t('included')}</span>` : `<div class="qty"><button data-m="${p.id}" aria-label="−">−</button><span class="num" style="min-width:18px;text-align:center">${c.items[p.id] || 0}</span><button data-p="${p.id}" aria-label="+">+</button></div>`}</div>`; }).join('')}</div>
      </div>
      <div><div class="card sum"><h2>${t('summary')}</h2>
        <div class="sumline"><span>${t('ticket')} · ${c.cabin === 'business' ? t('business') : t('fr_' + c.fare)}${c.seat ? ' · ' + c.seat : ''}</span><span>${cur(fare, I)}</span></div>
        ${disc ? `<div class="sumline" style="color:var(--ok)"><span>${esc(d.promo.name)}</span><span>−${cur(disc, I)}</span></div>` : ''}
        ${c.meal ? `<div class="sumline small"><span>🍽 ${t('sm_' + c.meal)}</span><span>${t('included')}</span></div>` : ''}
        ${lines.map(l => `<div class="sumline small"><span>${esc(pname(l.p))} × ${l.qty}</span><span>${cur(l.price * l.qty, I)}</span></div>`).join('')}
        <div class="sumline tot"><span>${t('total')}</span><span>${curFull(total, I)}</span></div>
        ${I ? `<p class="small mut" style="margin:4px 0 0">${t('rateNote')} ${S.rate} ₸</p>` : ''}
        <button class="btn" id="go" style="width:100%;margin-top:12px" ${c.seat ? '' : 'disabled'}>${t('addToCart')}</button>
        ${c.seat ? '' : `<p class="small mut" style="margin:8px 0 0">${t('chooseSeat')}</p>`}</div></div></div>
    <div class="mbar"><div><b>${cur(total, I)}</b><div class="small mut">${c.seat ? t('seat') + ' ' + c.seat : t('chooseSeat')}</div></div><button class="btn" id="go2" ${c.seat ? '' : 'disabled'}>${t('addToCart')}</button></div>`;
    if (isMobile()) $('#fg').style.gridTemplateColumns = '1fr';
    $$('[data-c]').forEach(b => b.onclick = () => { c.cabin = b.dataset.c; c.seat = ''; const y = scrollY; draw(); scrollTo(0, y); });
    const keep = fn => () => { const y = scrollY; fn(); draw(); scrollTo(0, y); };
    $$('[data-fare]').forEach(b => b.onclick = keep(() => c.fare = b.dataset.fare));
    $$('[data-meal]').forEach(b => b.onclick = keep(() => c.meal = b.dataset.meal));
    $('#autoseat').onclick = async () => { try { const r = await api('auto_seat', { flight_id: f.id, cabin: c.cabin }); c.seat = r.seats[0]; c.cabin = parseInt(c.seat) <= d.biz_rows ? 'business' : 'economy'; const y = scrollY; draw(); scrollTo(0, y); toast('✓ ' + t('seat') + ' ' + c.seat); } catch (e) { toast(e.message, 1); } };
    if (party.n > 1) { famCard(d, f, c, party); $('#tofam').onclick = () => $('#fam').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    const pw = $('.planewrap'); if (pw) { pw.scrollTop = S.planeTop || 0; const sg = c.seat && $(`.pst[data-s="${c.seat}"]`, pw);
      if (sg) { const r = sg.getBoundingClientRect(), w = pw.getBoundingClientRect(); if (r.top < w.top + 30 || r.bottom > w.bottom - 30) pw.scrollTop += r.top - w.top - w.height / 2; }
      S.planeTop = pw.scrollTop; pw.onscroll = () => S.planeTop = pw.scrollTop; }
    const pick = s => { c.seat = s; c.cabin = parseInt(s) <= d.biz_rows ? 'business' : 'economy'; const y = scrollY; draw(); scrollTo(0, y); };
    $$('.pst[data-s]:not(.tk)').forEach(b => { b.onclick = () => pick(b.dataset.s); b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(b.dataset.s); } }; });
    $$('[data-up]').forEach(b => b.onclick = () => pick(b.dataset.up));
    const bk = $('#bookseat'); if (bk) bk.onclick = () => $('#go').click();
    $$('[data-v]').forEach(b => b.onclick = () => { S.view2d = b.dataset.v === '2d'; const y = scrollY; draw(); scrollTo(0, y); });
    mount3d(d, f, c, taken, pick, draw);
    $$('[data-p]').forEach(b => b.onclick = () => { c.items[b.dataset.p] = Math.min(5, (c.items[b.dataset.p] || 0) + 1); const y = scrollY; draw(); scrollTo(0, y); });
    $$('[data-m]').forEach(b => b.onclick = () => { c.items[b.dataset.m] = Math.max(0, (c.items[b.dataset.m] || 0) - 1); const y = scrollY; draw(); scrollTo(0, y); });
    $('#go2').onclick = () => $('#go').click();
    $('#go').onclick = () => {
      const same = S.cart && S.cart.fid === f.id;
      if (S.cart && !same) toast(t('replaced'));
      const keep = same ? Object.fromEntries(Object.entries(S.cart.items).filter(([k]) => (S.cart.prod[k] || {}).category !== 'service')) : {};
      const svc = Object.fromEntries(Object.entries(c.items).filter(([, q]) => q));
      S.cart = { fid: f.id, f: { id: f.id, flight_no: f.flight_no, dep_at: f.dep_at, arr_at: f.arr_at, origin: f.origin, dest: f.dest, origin_city: f.origin_city, dest_city: f.dest_city, intl: I, duration_min: +f.duration_min, fare: f.fare, aircraft: f.aircraft },
        cabin: c.cabin, seat: c.seat, promo: d.promo ? { name: d.promo.name, pct: d.promo.discount_pct } : null, al: d.allowance, fares: d.fares, fare_type: c.cabin === 'business' ? 'business' : c.fare, meal: c.meal,
        items: Object.assign(keep, svc), prod: Object.assign(same ? S.cart.prod : {}, sprod) };
      saveCart(); location.hash = '#/cart';
    };
  };
  draw();
}

/* ---------------- customer: cart, menu, duty-free ---------------- */
async function vCart(v) {
  const c = S.cart;
  if (!c) { v.innerHTML = `<div class="card empty-big"><div class="eb-art">${window.ART ? ART('bag', 'bag') : ''}</div><h1>${t('cartEmpty')}</h1><p class="mut">${t('cartEmptyS')}</p><a class="btn" href="#/">${t('findFlight')}</a></div>`; return; }
  const I = c.f.intl, ft = c.fare_type || (c.cabin === 'business' ? 'business' : 'standard'), al = fareAl(c.al[c.cabin], ft);
  const fare = c.fares ? c.fares[ft] : c.cabin === 'business' ? Math.round(c.f.fare * 2.6) : c.f.fare, disc = c.promo ? Math.round(fare * c.promo.pct / 100) : 0;
  if (S.user && S.user.role === 'customer' && S.milesBal === undefined) { api('miles').then(m => { S.milesBal = m.balance; vCart(v); }).catch(() => {}); }
  const { lines, extras } = priceLines(c.items, c.prod, al);
  const group = cat => lines.filter(l => l.p.category === cat);
  const row = l => `<div class="extra">${thumb(l.p)}<div class="sp"><b>${esc(pname(l.p))}</b><div class="small mut">${l.price ? cur(l.p.price, I) + ' × ' + l.qty : t('included')}</div></div>
    <div class="qty"><button data-cm="${l.p.id}" aria-label="−">−</button><span class="num" style="min-width:18px;text-align:center">${c.items[l.p.id]}</span><button data-cp="${l.p.id}" aria-label="+">+</button></div></div>`;
  const sec = (cat, title) => group(cat).length ? `<h3 class="grp">${title}</h3>${group(cat).map(row).join('')}` : '';
  const mu = S.useMiles && S.milesBal ? Math.min(S.milesBal, extras) : 0;
  const total = fare - disc + extras - mu;
  v.innerHTML = `<h1>${t('cart')}</h1>
  <div class="grid" style="grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)" id="cg">
    <div>
      <div class="card tk"><div class="tk-h"><span>✈ ${c.f.flight_no}</span><span>${t(c.cabin).toUpperCase()}</span></div>
        <div class="tk-b"><div><b class="iata">${c.f.origin}</b><span>${esc(c.f.origin_city)}<br><b>${hm(c.f.dep_at)}</b></span></div><div class="tk-mid">${day(c.f.dep_at)}<br>✈</div><div class="r"><b class="iata">${c.f.dest}</b><span>${esc(c.f.dest_city)}<br><b>${hm(c.f.arr_at)}</b></span></div><div class="tk-seat"><small>${t('seat')}</small><b>${c.seat}</b></div></div>
        <div class="row" style="padding:0 16px 14px"><a href="#/flight/${c.fid}" class="small">${t('changeSeat')}</a><span class="sp"></span><button class="btn sm line" id="rm">${t('cancel')}</button></div></div>
      <div class="card"><h2>${t('inTicket')}</h2><ul class="inc">${incList(al).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div class="card">${sec('service', t('services'))}${sec('meal', t('menu'))}${sec('dutyfree', t('shop'))}
        <div class="row" style="gap:8px;margin-top:12px;flex-wrap:wrap"><a class="btn line" href="#/menu">＋ ${t('menu')}</a><a class="btn line" href="#/shop">＋ ${t('shop')}</a></div></div>
      <div id="sugg"></div>
    </div>
    <div><div class="card sum"><h2>${t('summary')}</h2>
      <div class="sumline"><span>${t('ticket')} · ${ft === 'business' ? t('business') : t('fr_' + ft)} · ${c.seat}</span><span>${cur(fare, I)}</span></div>
      ${c.meal ? `<div class="sumline small"><span>🍽 ${t('sm_' + c.meal)}</span><span>${t('included')}</span></div>` : ''}
      ${disc ? `<div class="sumline" style="color:var(--ok)"><span>${esc(c.promo.name)}</span><span>−${cur(disc, I)}</span></div>` : ''}
      ${lines.map(l => `<div class="sumline small"><span>${esc(pname(l.p))} × ${l.qty}</span><span>${cur(l.price * l.qty, I)}</span></div>`).join('')}
      ${S.milesBal && extras ? `<label class="milesbox"><input type="checkbox" id="usem" ${S.useMiles ? 'checked' : ''}> ${t('payMiles')} <b>−${cur(Math.min(S.milesBal, extras), I)}</b><span class="small mut">${t('milesBal')}: ${S.milesBal.toLocaleString('ru-RU')}</span></label>` : ''}
      ${mu ? `<div class="sumline small" style="color:var(--gold)"><span>✈ ${t('milesL')}</span><span>−${cur(mu, I)}</span></div>` : ''}
      <div class="sumline tot"><span>${t('total')}</span><span>${curFull(total, I)}</span></div>
      ${I ? `<p class="small mut" style="margin:4px 0 0">${t('rateNote')} ${S.rate} ₸</p>` : ''}
      <button class="btn" id="co" style="width:100%;margin-top:12px">${S.user && S.user.role === 'customer' ? t('checkout') : t('loginToBook')}</button></div></div></div>
  <div class="mbar"><div><b>${cur(total, I)}</b><div class="small mut">${c.f.origin} → ${c.f.dest} · ${c.seat}</div></div><button class="btn" id="co2">${S.user && S.user.role === 'customer' ? t('pay') : t('loginToBook')}</button></div>`;
  if (isMobile()) $('#cg').style.gridTemplateColumns = '1fr';
  $$('[data-cp]').forEach(b => b.onclick = () => { c.items[b.dataset.cp] = Math.min(5, (c.items[b.dataset.cp] || 0) + 1); saveCart(); vCart(v); });
  $$('[data-cm]').forEach(b => b.onclick = () => { const k = b.dataset.cm; c.items[k] = Math.max(0, (c.items[k] || 0) - 1); if (!c.items[k]) delete c.items[k]; saveCart(); vCart(v); });
  $('#rm').onclick = e => { if (!e.target.dataset.armed) { e.target.dataset.armed = 1; e.target.textContent = t('sure'); return; } S.cart = null; S.draft = null; saveCart(); vCart(v); };
  $('#co2').onclick = () => $('#co').click();
  const um = $('#usem'); if (um) um.onchange = () => { S.useMiles = um.checked; vCart(v); };
  suggestBox($('#sugg'), Object.keys(c.items).map(Number), id => { c.items[id] = (c.items[id] || 0) + 1; saveCart(); vCart(v); }, I, p => { c.prod[p.id] = p; });
  $('#co').onclick = async () => {
    if (!S.user || S.user.role !== 'customer') { sessionStorage.setItem('sk_after', '/cart'); location.hash = '#/login'; return; }
    $('#co').disabled = true;
    try {
      const r = await api('book', { flight_id: c.fid, cabin: c.cabin, seat: c.seat, fare_type: ft, special_meal: c.meal || '', miles: S.useMiles ? 1 : 0, items: Object.entries(c.items).filter(([, q]) => q).map(([id, qty]) => ({ id: +id, qty })), mobile: isMobile() ? 1 : 0 });
      S.milesBal = undefined; S.useMiles = false;
      S.cart = null; S.draft = null; saveCart(); location.hash = '#/pay/' + r.code;
    } catch (e) { toast(e.message, 1); $('#co').disabled = false; }
  };
}

async function shopPage(v, cat) {
  const d = await api('catalog'); S.rate = d.rate || S.rate;
  const ctxs = [];
  if (S.cart) ctxs.push({ key: 'cart', label: `${S.cart.f.origin} → ${S.cart.f.dest} · ${day(S.cart.f.dep_at)} · ${t('cartTicket')}`, intl: S.cart.f.intl, al: S.cart.al[S.cart.cabin], ok: p => menuOk(p, S.cart.f.duration_min, S.cart.f.dep_at) });
  for (const tr of d.trips) ctxs.push({ key: tr.code, label: `${tr.origin} → ${tr.dest} · ${day(tr.dep_at)} · ${tr.code}`, intl: +tr.intl, al: tr.allowance, ok: p => p.category !== 'meal' || tr.menu.includes(+p.id) });
  const head = `<div class="shop-h ${cat}"><div><h1>${t(cat === 'meal' ? 'menu' : 'shop')}</h1><p>${t(cat === 'meal' ? 'menuNote' : 'shopNote')}</p></div><div class="shop-art">${window.ART ? ART(cat === 'meal' ? 'plov' : 'perfume', cat === 'meal' ? 'hot' : 'beauty') : ''}</div></div>`;
  if (!ctxs.length) {
    v.innerHTML = head + `<div class="card empty-big"><h2>🔒 ${t('lockedT')}</h2><p class="mut">${t('lockedS')}</p><div class="row" style="justify-content:center;gap:8px"><a class="btn" href="#/">${t('findFlight')}</a>${S.user ? '' : `<a class="btn line" href="#/login">${t('login')}</a>`}</div></div>
      <div class="pgrid locked">${d.items.filter(p => p.category === cat).slice(0, 8).map(p => `<div class="pcard">${thumb(p)}<b>${esc(pname(p))}</b></div>`).join('')}</div>`;
    return;
  }
  if (!ctxs.find(x => x.key === S.ctx)) S.ctx = ctxs[0].key;
  const cx = ctxs.find(x => x.key === S.ctx), I = cx.intl;
  const bag = cx.key === 'cart' ? S.cart.items : (S.basket[cx.key] = S.basket[cx.key] || {});
  const prod = Object.fromEntries(d.items.map(p => [p.id, p]));
  const all = d.items.filter(p => p.category === cat);
  const shelves = cat === 'meal' ? ['hot', 'snack', 'drink', 'kids'] : ['all', 'beauty', 'sweets', 'tech', 'travel', 'fashion', 'kids', 'souvenir'];
  const used = cx.key === 'cart' ? priceLines(Object.fromEntries(Object.entries(S.cart.items).filter(([k]) => !prod[k] || prod[k].category !== cat)), Object.assign({}, S.cart.prod, prod), cx.al).used : {};
  const left = k => cx.al && cx.al[k] !== undefined ? Math.max(0, cx.al[k] - (used[k] || 0) - all.filter(p => keyOf(p) === k).reduce((a, p) => a + (bag[p.id] || 0), 0)) : 0;
  const card = p => { const ok = cx.ok(p) && p.available, k = keyOf(p), inc = ok && k && left(k) > 0;
    return `<div class="pcard ${ok ? '' : 'off'}">${thumb(p)}<b>${esc(pname(p))}</b>
      <div class="pp">${inc ? `<span class="badge b-ok">${t('included')}</span>` : `<span class="price-s">${cur(p.price, I)}</span>`}</div>
      ${ok ? `<div class="qty"><button data-sm="${p.id}" aria-label="−">−</button><span class="num">${bag[p.id] || 0}</span><button data-sp="${p.id}" aria-label="+">+</button></div>` : `<div class="small mut">${p.available ? t('notServed') : t('outStock')}</div>`}</div>`; };
  const body = cat === 'meal' ? shelves.map(s => { const l = all.filter(p => p.kind === s); return l.length ? `<h3 class="grp">${t('k_' + s)}</h3><div class="pgrid">${l.map(card).join('')}</div>` : ''; }).join('')
    : `<div class="chips">${shelves.map(s => `<button data-sh="${s}" class="${S.shelf === s ? 'on' : ''}">${t('k_' + s)}</button>`).join('')}</div><div class="pgrid">${all.filter(p => S.shelf === 'all' || p.kind === S.shelf).map(card).join('')}</div>`;
  const mine = Object.fromEntries(Object.entries(bag).filter(([k, q]) => q && prod[k] && prod[k].category === cat));
  const pl = priceLines(cx.key === 'cart' ? bag : mine, Object.assign({}, cx.key === 'cart' ? S.cart.prod : {}, prod), cx.al, cx.key === 'cart' ? {} : {});
  const n = cx.key === 'cart' ? Object.entries(S.cart.items).filter(([k]) => (S.cart.prod[k] || prod[k] || {}).category !== 'service').reduce((a, [, q]) => a + q, 0) : Object.values(mine).reduce((a, q) => a + q, 0);
  v.innerHTML = head + `<div class="ctxbar"><span class="small mut">${t('orderFor')}:</span>${ctxs.map(x => `<button data-cx="${x.key}" class="${x.key === S.ctx ? 'on' : ''}">${esc(x.label)}</button>`).join('')}</div>
    ${I ? `<p class="small mut">${t('rateNote')} ${S.rate} ₸</p>` : ''}${body}
    <div class="shopbar ${n ? 'show' : ''}"><div><b>${n} ${t('items')}</b><div class="small">${curFull(pl.extras, I)}</div></div>
      ${cx.key !== 'cart' && S.user && pl.extras ? `<label class="small" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="usem2" style="width:18px;min-height:0"> ${t('payMiles')}</label>` : ''}
      ${cx.key === 'cart' ? `<a class="btn" href="#/cart">${t('toCart')}</a>` : `<button class="btn ok" id="payadd">${t('pay')} ${cur(pl.extras, I) === t('included') ? '' : cur(pl.extras, I)}</button>`}</div>`;
  const redraw = () => { const y = scrollY; shopPage(v, cat).then(() => scrollTo(0, y)); };
  $$('[data-cx]').forEach(b => b.onclick = () => { S.ctx = b.dataset.cx; redraw(); });
  $$('[data-sh]').forEach(b => b.onclick = () => { S.shelf = b.dataset.sh; redraw(); });
  $$('[data-sp]').forEach(b => b.onclick = () => { const k = b.dataset.sp; bag[k] = Math.min(5, (bag[k] || 0) + 1); if (cx.key === 'cart') { S.cart.prod[k] = prod[k]; saveCart(); } redraw(); });
  $$('[data-sm]').forEach(b => b.onclick = () => { const k = b.dataset.sm; bag[k] = Math.max(0, (bag[k] || 0) - 1); if (!bag[k]) delete bag[k]; if (cx.key === 'cart') saveCart(); redraw(); });
  const pa = $('#payadd'); if (pa) pa.onclick = async () => {
    pa.disabled = true;
    try { const r = await api('addon', { code: cx.key, miles: $('#usem2') && $('#usem2').checked ? 1 : 0, items: Object.entries(mine).map(([id, qty]) => ({ id: +id, qty })) }); if (r.miles_used) toast('✈ −' + r.miles_used + ' ' + t('milesL')); for (const k of Object.keys(mine)) delete bag[k]; toast('✓ ' + t('addedOk')); redraw(); }
    catch (e) { toast(e.message, 1); pa.disabled = false; }
  };
}
const vMenu = v => shopPage(v, 'meal');
const vShop = v => shopPage(v, 'dutyfree');

/* ---------------- 3D: aircraft and window view (cabin3d.js, three.js) ---------------- */
async function mount3d(d, f, c, taken, pick, redraw) {
  const slot = $('#c3slot'), wslot = $('#w3slot');
  if (!slot && !wslot) return;
  try {
    S.T3 = S.T3 || await import('./cabin3d.js');
    if (!S.cab || S.cab.fid !== f.id) {
      if (S.cab) S.cab.dispose();
      const si = seatInfo(d, (d.biz_rows + 1) + 'A');
      S.cab = S.T3.createCabin({ seats: d.seats, bizRows: d.biz_rows, ecoRows: d.eco_rows, w1: si.w1, hint: t('drag3d'), hour: +f.dep_at.slice(11, 13), defaultSeat: d.seats.find(x => parseInt(x) === d.biz_rows + 3 && /A$/.test(x)) || d.seats[0], onPick: s => S.cabPick && S.cabPick(s),
        labelOf: (s, chosen) => { const i = seatInfo(d, s); return `<small>${t(i.biz ? 'business' : 'economy').toUpperCase()} · ${t('row').toUpperCase()} ${i.r}</small><b>${t('seat')} ${s}</b><em>${cur(i.biz ? Math.round(f.fare * 2.6) : f.fare, +f.intl)}</em><i>● ${chosen ? t('selected') : t('free')}</i>`; } });
      S.cab.fid = f.id;
    }
    S.cab.onPickRef = pick;
  } catch (e) { console.warn('3D is not available here, showing 2D', e); S.no3d = true; redraw(); return; }
  const s2 = $('#c3slot'), w2 = $('#w3slot');
  if (s2) { s2.innerHTML = ''; s2.appendChild(S.cab.el); S.cab.update({ taken, selected: c.seat }); }
  S.cabPick = pick;
  if (w2) { w2.innerHTML = ''; w2.appendChild(S.cab.eyeEl); }
}

/* ---------------- seat map: top view of the cabin, seat card, view from the seat ---------------- */
function seatInfo(d, s) {
  const r = parseInt(s), l = s.slice(-1), biz = r <= d.biz_rows;
  const pos = biz ? (l === 'A' || l === 'F' ? 'window' : 'aisle') : (l === 'A' || l === 'F' ? 'window' : l === 'C' || l === 'D' ? 'aisle' : 'middle');
  const e = d.eco_rows, w1 = d.biz_rows + Math.max(1, Math.round(e * 0.38)), w2 = d.biz_rows + Math.round(e * 0.62);
  return { r, l, biz, pos, wing: !biz && r >= w1 && r <= w2, exit: !biz && r === w1, left: 'ABC'.includes(l), w1, w2 };
}
function cabinView(d, f, c, taken) {
  const all = d.seats, total = all.length, free = all.filter(s => !taken.has(s)).length;
  const bizAll = all.filter(s => parseInt(s) <= d.biz_rows), bizFree = bizAll.filter(s => !taken.has(s)).length;
  const stats = `<div class="seatstats"><div><b class="num">${total}</b><span>${t('allSeats')}</span></div><div><b class="num" style="color:var(--ok)">${free}</b><span>${t('freeNow')}</span></div><div><b class="num">${bizFree}/${bizAll.length}</b><span>${t('business')}</span></div><div><b class="num">${free - bizFree}/${total - bizAll.length}</b><span>${t('economy')}</span></div></div>`;
  const legend = `<div class="legend"><span><i class="lg-biz"></i>${t('business')}</span><span><i></i>${t('free')}</span><span><i class="lg-tk"></i>${t('taken')}</span><span><i class="lg-sel"></i>${t('selected')}</span></div>`;
  const use3d = !S.no3d && !S.view2d;
  const viewBox = use3d ? '<div class="w3slot" id="w3slot"></div>' : viewSVG(seatInfo(d, c.seat || (d.biz_rows + 3) + 'A'), f.dep_at);
  const side = c.seat ? seatScene(d, f, c, taken, viewBox) : `<div class="scene">${viewBox}<div class="scene-hint">${t('tapSeat')}</div></div>`;
  const toggle = S.no3d ? '' : `<div class="seg mini" style="margin-left:auto"><button data-v="3d" class="${use3d ? 'on' : ''}">3D</button><button data-v="2d" class="${use3d ? '' : 'on'}">2D</button></div>`;
  const left = use3d ? '<div class="c3slot" id="c3slot"><div class="c3-load">✈</div></div>' : `<div class="planewrap">${planeSVG(d, f, c, taken)}</div>`;
  return stats + `<div class="row" style="margin:-4px 0 8px">${legend}${toggle}</div><div class="seatarea"><div>${left}</div><div class="seatside">${side}</div></div>`;
}
// The aircraft seen from above over the clouds, with the roof cut away: every seat is a button
function planeSVG(d, f, c, taken) {
  const W = 500, cx = 250, hw = 116, br = d.biz_rows, er = d.eco_rows;
  const y0 = 170, yb = y0 + 30, ye = yb + br * 46 + 46, yt = ye + er * 32 + 10, H = yt + 250;
  const si1 = seatInfo(d, (br + 1) + 'A'), yw1 = ye + (si1.w1 - br - 1) * 32, yw2 = ye + (si1.w2 - br - 1) * 32;
  const fus = `M${cx - hw},${y0} C${cx - hw},70 ${cx - 46},4 ${cx},4 C${cx + 46},4 ${cx + hw},70 ${cx + hw},${y0} L${cx + hw},${yt} C${cx + hw},${yt + 130} ${cx + 26},${H - 30} ${cx},${H - 12} C${cx - 26},${H - 30} ${cx - hw},${yt + 130} ${cx - hw},${yt} Z`;
  const wing = s => { const r = cx + s * hw, tip = cx + s * (hw + 128);
    return `<path d="M${r},${yw1 - 30} L${tip},${yw1 + 150} L${tip},${yw1 + 196} L${r},${yw2 + 90} Z" fill="url(#pgW)" stroke="#c3ccd6"/>
      <path d="M${r + s * 4},${yw2 + 70} L${tip - s * 4},${yw1 + 188}" stroke="#b9c3ce" stroke-width="2"/>
      <g transform="translate(${cx + s * (hw + 52)},${yw1 + 40})"><rect x="-17" y="-30" width="34" height="96" rx="16" fill="url(#pgE)"/><ellipse cx="0" cy="-28" rx="15" ry="5" fill="#59636e"/></g>`; };
  const stab = s => `<path d="M${cx + s * 24},${H - 150} L${cx + s * 120},${H - 82} L${cx + s * 120},${H - 60} L${cx + s * 22},${H - 88} Z" fill="url(#pgW)" stroke="#c3ccd6"/>`;
  const clouds = [];
  for (let k = 0; k < Math.ceil(H / 150); k++) { const y = k * 150 + 40; clouds.push(`<ellipse cx="${(k * 137) % 460 + 20}" cy="${y}" rx="${110 + (k * 37) % 80}" ry="${40 + (k * 13) % 30}"/>`, `<ellipse cx="${(k * 251 + 300) % 520}" cy="${y + 70}" rx="${90 + (k * 53) % 70}" ry="${34 + (k * 7) % 22}"/>`); }
  const fare = biz => cur(biz ? Math.round(f.fare * 2.6) : f.fare, +f.intl);
  let seats = '', wins = '', lbl = '';
  const seatG = (s, x, y, w, h, biz) => {
    const tk = taken.has(s), sel = c.seat === s, si = seatInfo(d, s);
    const cls = sel ? 'sel' : tk ? 'tk' : biz ? 'bz' : 'fr';
    const tip = `${t(biz ? 'business' : 'economy')} · ${t('seat')} ${s} · ${t(si.pos === 'aisle' ? 'aisleS' : si.pos)} · ${tk ? t('taken') : fare(biz)}`;
    if (sel) { const lx = x + w / 2 > cx ? x - 182 : x + w + 10; lbl = `<g class="plabel" transform="translate(${Math.max(4, Math.min(W - 176, lx))},${y - 8})"><rect width="172" height="56" rx="10"/><text x="12" y="16" class="pl1">${t(biz ? 'business' : 'economy').toUpperCase()} · ${t('row').toUpperCase()} ${si.r}</text><text x="12" y="38" class="pl2">${t('seat')} ${s}</text><text x="160" y="38" text-anchor="end" class="pl3">${fare(biz)}</text><text x="12" y="50" class="pl4">● ${t('selected')}</text></g>`; }
    return `<g class="pst ${cls}" data-s="${s}" ${tk ? '' : 'tabindex="0" role="button"'} aria-label="${tip}"><title>${tip}</title>
      <rect class="sb" x="${x}" y="${y}" width="${w}" height="${h}" rx="${biz ? 8 : 6}"/><rect class="sk" x="${x + 2}" y="${y + h - (biz ? 11 : 8)}" width="${w - 4}" height="${biz ? 9 : 6}" rx="3"/>
      <rect class="sa" x="${x - 1}" y="${y + 4}" width="3" height="${h - 8}" rx="1.5"/><rect class="sa" x="${x + w - 2}" y="${y + 4}" width="3" height="${h - 8}" rx="1.5"/></g>`;
  };
  for (let r = 1; r <= br; r++) { const y = yb + (r - 1) * 46; [['A', cx - 96], ['C', cx - 54], ['D', cx + 16], ['F', cx + 58]].forEach(([l, x]) => { if (d.seats.includes(r + l)) seats += seatG(r + l, x, y, 38, 38, true); }); wins += `<rect x="${cx - hw + 3}" y="${y + 12}" width="5" height="14" rx="2.5"/><rect x="${cx + hw - 8}" y="${y + 12}" width="5" height="14" rx="2.5"/>`; }
  for (let k = 0; k < er; k++) { const r = br + 1 + k, y = ye + k * 32; [['A', cx - 98], ['B', cx - 68], ['C', cx - 38], ['D', cx + 12], ['E', cx + 42], ['F', cx + 72]].forEach(([l, x]) => { if (d.seats.includes(r + l)) seats += seatG(r + l, x, y, 26, 26, false); }); wins += `<rect x="${cx - hw + 3}" y="${y + 8}" width="5" height="11" rx="2.5"/><rect x="${cx + hw - 8}" y="${y + 8}" width="5" height="11" rx="2.5"/>`; }
  const rowsTxt = Array.from({ length: br + er }, (_, i) => { const r = i + 1, y = r <= br ? yb + (r - 1) * 46 + 23 : ye + (r - br - 1) * 32 + 17; return `<text x="${cx}" y="${y}" class="rn">${r}</text>`; }).join('');
  const exitY = ye + (si1.w1 - br - 1) * 32 - 4;
  return `<svg class="planesvg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="group" aria-label="${t('chooseSeat')}"><defs>
    <linearGradient id="pgS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fa6e0"/><stop offset="1" stop-color="#a9cdf2"/></linearGradient>
    <linearGradient id="pgF" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9d1da"/><stop offset=".12" stop-color="#f8f9fb"/><stop offset=".88" stop-color="#f8f9fb"/><stop offset="1" stop-color="#c9d1da"/></linearGradient>
    <linearGradient id="pgW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f9"/><stop offset="1" stop-color="#d9e0e8"/></linearGradient>
    <linearGradient id="pgE" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#aab4bf"/><stop offset=".5" stop-color="#eef1f4"/><stop offset="1" stop-color="#a3aeba"/></linearGradient>
    <linearGradient id="pgC" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e2d3b6"/><stop offset=".5" stop-color="#f1e7d3"/><stop offset="1" stop-color="#e2d3b6"/></linearGradient>
    <filter id="pgB" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
    <filter id="pgSh" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation="10"/></filter>
    <filter id="pgG" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter></defs>
    <rect width="${W}" height="${H}" fill="url(#pgS)"/><g fill="#fff" opacity=".85" filter="url(#pgB)">${clouds.join('')}</g>
    <g transform="translate(26,34)" opacity=".22" filter="url(#pgSh)" fill="#1d3557"><path d="${fus}"/>${wing(-1).replace(/fill="[^"]*"/g, '')}${wing(1).replace(/fill="[^"]*"/g, '')}</g>
    ${wing(-1)}${wing(1)}${stab(-1)}${stab(1)}
    <path d="${fus}" fill="url(#pgF)" stroke="#b8c2cd" stroke-width="1.5"/>
    <path d="M${cx - 30},52 Q${cx},34 ${cx + 30},52 L${cx + 26},66 Q${cx},56 ${cx - 26},66 Z" fill="#33475e"/>
    <rect x="${cx - hw + 12}" y="${y0 - 14}" width="${2 * hw - 24}" height="${yt - y0 + 34}" rx="18" fill="url(#pgC)" stroke="#d3c3a3"/>
    <g fill="#5c87b8" opacity=".75">${wins}</g>
    <rect x="${cx - 70}" y="${y0 - 6}" width="140" height="22" rx="5" fill="#d8c8a8"/><text x="${cx}" y="${y0 + 9}" class="zn">${t('business').toUpperCase()}</text>
    <rect x="${cx - hw + 20}" y="${ye - 40}" width="${2 * hw - 40}" height="26" rx="5" fill="#d8c8a8"/><text x="${cx}" y="${ye - 23}" class="zn">${t('economy').toUpperCase()}</text>
    <rect x="${cx - hw + 20}" y="${yt - 2}" width="${2 * hw - 40}" height="20" rx="5" fill="#d8c8a8"/>
    <g class="exit"><path d="M${cx - hw + 14},${exitY} h22 M${cx + hw - 36},${exitY} h22" stroke="#2f9e6a" stroke-width="3" stroke-linecap="round"/></g>
    ${rowsTxt}${seats}${lbl}</svg>`;
}
// Window view with the boarding pass laid over it, like a real cabin
function seatScene(d, f, c, taken, viewBox) {
  const si = seatInfo(d, c.seat), fare = si.biz ? Math.round(f.fare * 2.6) : f.fare;
  const hour = +f.dep_at.slice(11, 13), tod = hour < 5 || hour >= 22 ? 't_night' : hour < 8 ? 't_dawn' : hour >= 18 ? 't_dusk' : 't_day';
  const notes = [t(si.pos === 'aisle' ? 'aisleS' : si.pos)];
  if (si.wing) notes.push(t('overWing')); if (si.exit) notes.push(t('exitRow'));
  if (si.r <= d.biz_rows + 3) notes.push(t('nearFront')); else if (si.r >= d.biz_rows + d.eco_rows - 3) notes.push(t('nearBack'));
  const vnote = si.pos === 'window' ? t(si.wing ? 'v_wing' : 'v_window') : t(si.pos === 'middle' ? 'v_middle' : 'v_aisle');
  const want = si.biz ? null : (si.pos === 'window' ? (si.left ? 'A' : 'F') : (si.left ? 'C' : 'D'));
  const bizFree = d.seats.filter(s => parseInt(s) <= d.biz_rows && !taken.has(s));
  const up = si.biz ? null : (bizFree.find(s => s.endsWith(want)) || bizFree[0]);
  const ecoBack = si.biz ? d.seats.find(s => parseInt(s) > d.biz_rows + 2 && /[AF]$/.test(s) && !taken.has(s)) : null;
  const who = S.user && S.user.role === 'customer' ? esc(S.user.name.split(' ')[0]) : t('you');
  return `<div class="scene">${viewBox || viewSVG(si, f.dep_at)}
    <div class="vcap"><b>${t('viewFrom')} ${c.seat}</b> · ${vnote} · ${t(tod)}</div>
    <div class="bpass ${si.biz ? 'bz' : ''}">
      <div class="bp-h"><span>✈ BOARDING PASS</span><span>${t(si.biz ? 'business' : 'economy').toUpperCase()}</span><span class="bp-fn">${t('flight').toUpperCase()} ${f.flight_no}</span></div>
      <div class="bp-b"><div class="bp-main">
          <div class="bp-r"><div><b class="iata">${f.origin}</b><span>${esc(f.origin_city)}<br><b>${hm(f.dep_at)}</b></span></div><div class="bp-line"><span>✈</span></div><div class="r"><b class="iata">${f.dest}</b><span>${esc(f.dest_city)}<br><b>${hm(f.arr_at)}</b></span></div></div>
          <div class="bp-f"><div><span>${t('passenger')}</span><b>${who}</b></div><div><span>${t('seat')}</span><b class="acc">${c.seat}</b></div><div><span>${t('gateL')}</span><b>${f.gate || '—'}</b></div><div><span>${t('boards')}</span><b>${boardAt(f.dep_at)}</b></div></div></div>
        <div class="bp-stub"><span>${t('seat')}</span><b class="big">${c.seat}</b><span class="ok-dot">● ${t('free')}</span><div class="bar"></div><b class="num">${money(fare)}</b></div></div>
    </div>
    <div class="pillbar"><button class="pill-o" id="bookseat">${t('bookSeat')} ${c.seat}</button>
      ${up ? `<span class="pill-q">${t('wantSpace').toUpperCase()}</span><button class="pill-l" data-up="${up}">${t('upgradeBiz')} +${cur(Math.round(f.fare * 1.6), +f.intl)} →</button>` : ''}
      ${ecoBack ? `<button class="pill-l" data-up="${ecoBack}">${t('backEco')} −${cur(Math.round(f.fare * 1.6), +f.intl)}</button>` : ''}</div>
    <div class="scene-note">${t('row')} ${si.r} · ${notes.join(' · ')}</div></div>`;
}
// Drawn view from the seat: cabin wall, window with the shade up, sky by time of day, clouds, the wing over the wing rows, seat backs for middle and aisle seats
function viewSVG(si, dep) {
  const hour = +dep.slice(11, 13), night = hour < 5 || hour >= 22, warm = !night && (hour < 8 || hour >= 18);
  const sky = night ? ['#081028', '#16274f', '#2c4374'] : warm ? ['#2d4a86', '#e58a6e', '#ffd39a'] : ['#1f6fd1', '#6fb2ef', '#e4f2fd'];
  const wall = si.biz ? ['#efe3cf', '#c9b08a'] : ['#f1ede6', '#cfc8bd'];
  const sc = si.pos === 'window' ? 1 : si.pos === 'middle' ? 0.74 : 0.56;
  const wx = 200 + (si.left ? -1 : 1) * (si.pos === 'window' ? 0 : si.pos === 'middle' ? 60 : 110);
  const id = 'v' + Math.random().toString(36).slice(2, 7);
  const sgn = si.left ? 1 : -1;
  const wing = si.wing ? `<g transform="scale(${sgn},1)"><path d="M-120,215 L120,150 L120,176 L-120,262 Z" fill="url(#${id}g)"/><path d="M-120,215 L120,150 L120,154 L-120,222 Z" fill="#fff"/><path d="M-120,250 L120,170" stroke="#93a1b0" stroke-width="2"/><path d="M60,165 L60,178 M10,180 L10,194 M-40,195 L-40,210" stroke="#a7b3c0" stroke-width="1.5"/></g>` : '';
  const cl = night ? '#4b5b82' : warm ? '#ffe2c4' : '#ffffff';
  const clouds = `<g filter="url(#${id}b)" fill="${cl}"><ellipse cx="-60" cy="225" rx="120" ry="34"/><ellipse cx="70" cy="240" rx="140" ry="40"/><ellipse cx="0" cy="275" rx="200" ry="40"/><ellipse cx="40" cy="110" rx="46" ry="10" opacity=".7"/><ellipse cx="-50" cy="80" rx="34" ry="8" opacity=".55"/></g>`;
  const sun = night ? `<circle cx="40" cy="60" r="12" fill="#f5f1dc"/><g fill="#fff"><circle cx="-40" cy="40" r="1.4"/><circle cx="-15" cy="95" r="1.1"/><circle cx="60" cy="120" r="1.2"/><circle cx="-60" cy="130" r="1"/></g>` : warm ? `<circle cx="-30" cy="190" r="60" fill="#ffd38a" opacity=".45" filter="url(#${id}b)"/><circle cx="-30" cy="190" r="20" fill="#fff1c9"/>` : `<circle cx="45" cy="55" r="40" fill="#fff" opacity=".35" filter="url(#${id}b)"/><circle cx="45" cy="55" r="12" fill="#fffbe8"/>`;
  const seatEdge = si.pos === 'window' ? `<path d="M${si.left ? 340 : 60},320 C${si.left ? 340 : 60},200 ${si.left ? 352 : 48},170 ${si.left ? 400 : 0},162 L${si.left ? 400 : 0},320 Z" fill="url(#${id}l)"/>`
    : `<g><path d="M${si.left ? 210 : 10},300 L${si.left ? 214 : 14},150 Q${si.left ? 220 : 20},120 ${si.left ? 260 : 60},118 L${si.left ? 340 : 140},118 Q${si.left ? 380 : 180},120 ${si.left ? 386 : 186},150 L${si.left ? 390 : 190},300 Z" fill="url(#${id}l)"/><rect x="${si.left ? 236 : 36}" y="128" width="128" height="34" rx="12" fill="${si.biz ? '#e9dcc4' : '#e8ecf0'}" opacity=".9"/>
       <path d="M${si.left ? -10 : 290},300 L${si.left ? -6 : 294},180 Q${si.left ? 0 : 300},160 ${si.left ? 30 : 330},158 L${si.left ? 120 : 410},158 L${si.left ? 120 : 410},300 Z" fill="url(#${id}l)" opacity=".95"/></g>`;
  return `<svg viewBox="0 0 400 320" role="img" aria-label="${t('viewFrom')}"><defs>
    <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset=".62" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient>
    <linearGradient id="${id}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${wall[0]}"/><stop offset="1" stop-color="${wall[1]}"/></linearGradient>
    <radialGradient id="${id}r" cx=".5" cy=".5" r=".6"><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
    <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3f6f9"/><stop offset="1" stop-color="#b9c5d1"/></linearGradient>
    <linearGradient id="${id}l" x1="0" y1="0" x2="1" y2="0">${si.biz ? '<stop offset="0" stop-color="#6b4a2b"/><stop offset=".5" stop-color="#9a7046"/><stop offset="1" stop-color="#5a3c22"/>' : '<stop offset="0" stop-color="#2d3540"/><stop offset=".5" stop-color="#4a5562"/><stop offset="1" stop-color="#262d36"/>'}</linearGradient>
    <filter id="${id}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
    <clipPath id="${id}c"><rect x="-72" y="-108" width="144" height="216" rx="66"/></clipPath></defs>
    <rect width="400" height="320" fill="url(#${id}w)"/><path d="M0,40 H400 M0,282 H400" stroke="#000" stroke-opacity=".05"/>
    <g transform="translate(${wx},${si.pos === 'window' ? 170 : 150}) scale(${sc})">
      <rect x="-98" y="-134" width="196" height="268" rx="92" fill="#000" opacity=".08" filter="url(#${id}b)"/>
      <rect x="-92" y="-128" width="184" height="256" rx="86" fill="${wall[0]}" stroke="${wall[1]}"/>
      <rect x="-80" y="-116" width="160" height="232" rx="74" fill="#fbfaf7"/>
      <g clip-path="url(#${id}c)"><rect x="-80" y="-120" width="160" height="240" fill="url(#${id}s)"/><g transform="translate(0,-130)">${sun}${clouds}</g><g transform="translate(0,-205)">${wing}</g><rect x="-80" y="-120" width="160" height="240" fill="url(#${id}r)"/></g>
      <rect x="-72" y="-108" width="144" height="216" rx="66" fill="none" stroke="#d6d0c6" stroke-width="5"/>
      <path d="M-58,-100 Q0,-122 58,-100 L58,-86 Q0,-100 -58,-86 Z" fill="#e7e2da"/></g>${seatEdge}</svg>`;
}

/* ---------------- customer: test payment ---------------- */
async function vPay(v, code) {
  const d = await api('my_orders'); S.rate = d.rate || S.rate;
  const o = d.orders.find(x => x.code === code);
  if (!o) throw new Error('Order not found');
  if (o.status !== 'booked') { location.hash = '#/trips'; return; }
  const I = +o.intl;
  v.innerHTML = `<div class="grid g2"><div class="card"><span class="testbadge">${t('testMode')}</span><h1 style="margin-top:10px">${t('pay')} ${cur(o.total, I)}</h1>
    <p class="mut">${esc(o.origin_city)} → ${esc(o.dest_city)} · ${o.flight_no} · ${day(o.dep_at)} ${hm(o.dep_at)} · ${t('seat')} ${o.seat}</p>
    <div class="paycard"><div class="row"><b>SkyOps Pay</b><span class="sp"></span><span class="testbadge">TEST</span></div><div class="no num">4242 4242 4242 4242</div><div class="row small"><span>TEST CARD</span><span class="sp"></span><span>12/30</span></div></div>
    <p class="small mut">${t('testNote')}${I ? ' ' + t('rateNote') + ' ' + S.rate + ' ₸: ' + money(o.total) + '.' : ''}</p><button class="btn ok" id="pay" style="width:100%">${t('pay')} ${cur(o.total, I)}</button></div>
    <div class="card"><h2>${t('summary')}</h2><div class="sumline"><span>${t('ticket')} · ${t(o.cabin)}</span><span>${cur(o.ticket_amount, I)}</span></div>
    ${o.discount_amount > 0 ? `<div class="sumline" style="color:var(--ok)"><span>${t('discount')}</span><span>−${cur(o.discount_amount, I)}</span></div>` : ''}
    ${o.items.map(i => `<div class="sumline small"><span>${esc(pname(i))} × ${i.qty}</span><span>${cur(i.price * i.qty, I)}</span></div>`).join('')}
    <div class="sumline tot"><span>${t('total')}</span><span>${curFull(o.total, I)}</span></div></div></div>`;
  $('#pay').onclick = async () => {
    $('#pay').disabled = true;
    await api('pay', { code });
    v.innerHTML = `<div class="card" style="text-align:center;padding:40px 20px"><div style="font-size:48px">✓</div><h1>${t('paid')}</h1><p style="font-size:30px;font-weight:800;letter-spacing:.15em">${code}</p>
      <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap"><a class="btn" href="#/trips">${t('toTrips')}</a><a class="btn line" href="#/menu" data-ctx="${code}">＋ ${t('menu')}</a><a class="btn line" href="#/shop" data-ctx="${code}">＋ ${t('shop')}</a></div></div>`;
    $$('[data-ctx]').forEach(x => x.onclick = () => S.ctx = x.dataset.ctx);
  };
}

/* ---------------- customer: trips, with what was ordered and where the bags are ---------------- */
const tsOf = s => new Date(s.replace(' ', 'T')).getTime();
function bagStage(o) {
  const now = Date.now(), dep = tsOf(o.dep_at), arr = tsOf(o.arr_at) + (o.delay_min || 0) * 6e4;
  if (o.flight_status === 'arrived' || o.status === 'completed') return now > arr + 45 * 6e4 ? 6 : 5;
  if (o.flight_status === 'departed') return 4;
  if (['checked_in', 'boarded'].includes(o.status) || o.flight_status === 'boarding') {
    if (o.status === 'boarded' || o.flight_status === 'boarding' || now > dep - 40 * 6e4) return 3;
    if (now > dep - 100 * 6e4) return 2;
    if (now > dep - 3 * 3600e3) return 1;
  }
  return 0;
}
function bagBox(o) {
  const extra = o.items.filter(i => ['SV-BAG23', 'SV-SPORT'].includes(i.sku)).reduce((a, i) => a + i.qty, 0);
  const n = (o.allowance ? o.allowance.bags : 1) + extra;
  if (!n) return `<p class="small mut">${t('noBags')}</p>`;
  const st = bagStage(o), belt = 1 + (o.flight_id % 6);
  const steps = ['b_wait', 'b_drop', 'b_sec', 'b_load', 'b_air', 'b_belt', 'b_done'];
  const tags = Array.from({ length: n }, (_, k) => 'KC ' + String((o.id * 7 + k * 13) % 1000000).padStart(6, '0'));
  return `<div class="bags"><div class="row"><b>🧳 ${t('bagTrack')}</b><span class="sp"></span><span class="small mut">${n} × · ${tags.map(x => `<span class="tag">${x}</span>`).join(' ')}</span></div>
    <div class="btrack">${steps.slice(1).map((s, k) => `<div class="bt ${k + 1 < st ? 'done' : k + 1 === st ? 'now' : ''}"><i></i><span>${t(s)}${s === 'b_belt' ? ' ' + belt : ''}</span></div>`).join('')}</div>
    ${st === 0 ? `<p class="small mut" style="margin:6px 0 0">${t('b_wait')}</p>` : ''}</div>`;
}
async function vTrips(v) {
  const d = await api('my_orders'); S.rate = d.rate || S.rate;
  const flow = ['booked', 'paid', 'checked_in', 'boarded', 'completed'];
  v.innerHTML = `<h1>${t('trips')}</h1><p class="mut">${esc(d.customer.name)} · <span class="badge b-gold">${t('tier_' + d.tier)}</span> · ${d.flown} ${t('flown')} · <a href="#/profile">${t('profile')}</a></p>` +
    (d.orders.length ? d.orders.map(o => {
      const i = flow.indexOf(o.status), I = +o.intl;
      const canCheck = o.status === 'paid' && (tsOf(o.dep_at) - Date.now()) < 30 * 3600e3;
      const canAdd = ['booked', 'paid', 'checked_in'].includes(o.status) && tsOf(o.dep_at) - Date.now() > 3 * 3600e3;
      const goods = o.items.filter(x => x.category !== 'service' && x.sku !== 'ML-BIZ');
      return `<div class="card"><div class="row"><div><h2 style="margin:0">${esc(o.origin_city)} → ${esc(o.dest_city)}</h2><div class="small mut">${o.flight_no} · ${day(o.dep_at)} ${hm(o.dep_at)} · ${t(o.cabin)} ${o.seat} · ${t('order')} ${o.code}</div></div><span class="sp"></span>${stBadge(o.status)}</div>
        ${o.status === 'cancelled' ? '' : `<div class="steps">${flow.map((s, k) => `<div class="step ${k < i ? 'done' : k === i ? 'done now' : ''}">${t('st_' + s)}</div>`).join('')}</div>`}
        ${['checked_in', 'boarded'].includes(o.status) ? `<div class="pass"><div><span class="small mut">${t('flight')}</span><b>${o.flight_no}</b></div><div><span class="small mut">${t('seat')}</span><b>${o.seat}</b></div><div><span class="small mut">${t('gate')}</span><b>${o.gate || '—'}</b></div><div><span class="small mut">${t('boarding')}</span><b>${boardAt(o.dep_at)}</b></div></div>` : ''}
        ${goods.length ? `<div class="ordered"><span class="small mut">${t('ordered')}:</span>${goods.map(x => `<span class="chip">${thumb(x)}${esc(pname(x))} × ${x.qty}${x.price ? '' : ' · ' + t('included')}</span>`).join('')}</div>` : ''}
        ${o.status === 'cancelled' ? '' : bagBox(o)}
        <div class="row" style="margin-top:10px;flex-wrap:wrap;gap:6px"><span class="small mut">${fsBadge(o.flight_status)}${o.delay_min > 0 ? ` +${o.delay_min} min` : ''} · ${cur(o.total, I)}</span><span class="sp"></span>
          ${canAdd ? `<a class="btn sm line" href="#/menu" data-ctx="${o.code}">＋ ${t('menu')}</a><a class="btn sm line" href="#/shop" data-ctx="${o.code}">＋ ${t('shop')}</a>` : ''}
          ${o.status === 'booked' ? `<a class="btn sm" href="#/pay/${o.code}">${t('pay')}</a>` : ''}
          ${canCheck ? `<button class="btn sm ok" data-ci="${o.code}">${t('checkin')}</button>` : ''}
          ${['booked', 'paid'].includes(o.status) ? `<button class="btn sm line" data-cx="${o.code}">${t('cancel')}</button>` : ''}</div></div>`;
    }).join('') : `<div class="card empty">${t('none')}</div>`);
  $$('[data-ctx]').forEach(x => x.onclick = () => S.ctx = x.dataset.ctx);
  $$('[data-ci]').forEach(b => b.onclick = async () => { try { await api('checkin', { code: b.dataset.ci }); toast('✓ ' + t('st_checked_in')); route(); } catch (e) { toast(e.message, 1); } });
  $$('[data-cx]').forEach(b => b.onclick = async () => { if (!b.dataset.armed) { b.dataset.armed = 1; b.textContent = t('sure'); return; } await api('cancel', { code: b.dataset.cx }); route(); });
}

async function vProfile(v) {
  const d = await api('my_orders');
  const c = d.customer;
  v.innerHTML = `<h1>${t('profile')}</h1><div class="grid g2"><div class="card"><h2>${esc(c.name)}</h2><p class="mut">${esc(c.email)}<br>${esc(c.phone || '')} · ${esc(c.city || '')}</p>
    <p>${t('travelAs')}: <b>${t('seg_' + c.segment)}</b></p><p>${t('tier')}: <span class="badge b-gold">${t('tier_' + d.tier)}</span> · ${d.flown} ${t('flown')}</p></div>
    <div class="card"><h2>${t('yourOffers')}</h2>${d.promos.length ? d.promos.map(p => `<div class="row" style="padding:8px 0"><span class="badge b-gold">−${p.discount_pct}%</span><b>${esc(p.name)}</b></div><p class="small mut" style="margin:0">${t('sc_' + p.scope)} · ${L('applied automatically at checkout', 'применяется автоматически при оплате', 'төлеу кезінде автоматты түрде қолданылады')}</p>`).join('') : `<p class="mut">${t('none')}</p>`}</div></div>`;
}

/* ---------------- login / register ---------------- */
async function vLogin(v) {
  if (S.user) { location.hash = '#' + home(); return; }
  v.innerHTML = `<div class="card login"><h1>${t('signIn')}</h1><div class="quick">${[['customer', 'aruzhan.kairatova@gmail.com'], ['staff', 'daniyar.ops@outlook.com'], ['manager', 'madina.manager@icloud.com']].map(([r, e]) => `<button type="button" class="btn line sm" data-q="${e}">${t('role_' + r)}</button>`).join('')}</div><p class="mut small">${L('Tap a role to fill in its demo account, password demo2026.', 'Нажмите на роль, чтобы подставить демо-аккаунт, пароль demo2026.', 'Демо аккаунтты толтыру үшін рөлді басыңыз, құпиясөз demo2026.')}</p>
    <form id="lf" class="grid"><div class="field"><label for="em">${t('email')}</label><input id="em" type="email" autocomplete="username" required></div>
    <div class="field"><label for="pw">${t('password')}</label><input id="pw" type="password" autocomplete="current-password" required></div>
    <button class="btn">${t('login')}</button></form><p class="small" style="margin-top:14px">${t('noAcc')} <a href="#/register">${t('register')}</a></p></div>`;
  $$('[data-q]').forEach(b => b.onclick = () => { $('#em').value = b.dataset.q; $('#pw').value = 'demo2026'; $('#lf').requestSubmit ? $('#lf').requestSubmit() : $('#lf button.btn').click(); });
  $('#lf').onsubmit = async e => {
    e.preventDefault();
    try { S.user = (await api('login', { email: $('#em').value, password: $('#pw').value })).user; afterLogin(); } catch (er) { toast(er.message, 1); }
  };
}
function afterLogin() {
  const next = sessionStorage.getItem('sk_after'); sessionStorage.removeItem('sk_after');
  toast(t('welcome') + ', ' + S.user.name.split(' ')[0]);
  location.hash = '#' + (next && (S.user.role === 'customer' || !next.startsWith('/flight')) ? next : home());
}
async function vRegister(v) {
  v.innerHTML = `<div class="card login"><h1>${t('register')}</h1><form id="rf" class="grid">
    <div class="field"><label for="nm">${t('name')}</label><input id="nm" required autocomplete="name"></div>
    <div class="field"><label for="em">${t('email')}</label><input id="em" type="email" required autocomplete="email"></div>
    <div class="field"><label for="ph">${t('phone')}</label><input id="ph" type="tel" autocomplete="tel"></div>
    <div class="field"><label for="sg">${t('travelAs')}</label><select id="sg">${['regular', 'student', 'family', 'business'].map(s => `<option value="${s}">${t('seg_' + s)}</option>`).join('')}</select></div>
    <div class="field"><label for="pw">${t('password')}</label><input id="pw" type="password" minlength="6" required autocomplete="new-password"></div>
    <button class="btn">${t('register')}</button></form><p class="small" style="margin-top:14px">${t('haveAcc')} <a href="#/login">${t('login')}</a></p></div>`;
  $('#rf').onsubmit = async e => {
    e.preventDefault();
    try { S.user = (await api('register', { name: $('#nm').value, email: $('#em').value, phone: $('#ph').value, segment: $('#sg').value, password: $('#pw').value })).user; afterLogin(); } catch (er) { toast(er.message, 1); }
  };
}

/* ---------------- staff: operations ---------------- */
async function vOps(v, date) {
  date = date || new Date().toISOString().slice(0, 10);
  const { flights } = await api('ops_flights', { date });
  const sts = ['scheduled', 'checkin', 'boarding', 'delayed', 'departed', 'arrived', 'cancelled'];
  v.innerHTML = `<div class="row"><div><h1>${t('ops')}</h1><p class="mut">${day(date + ' 00:00')} · ${flights.length} ${L('flights', 'рейсов', 'рейс')}</p></div><span class="sp"></span>
    <input type="date" id="od" value="${date}" style="width:auto"></div>
    <div class="card scroll"><table><thead><tr><th>${t('flight')}</th><th></th><th class="r">${t('pax')}</th><th class="r">${t('checked')}</th><th class="r">${t('boarded')}</th><th>${t('risk')}</th><th>${t('status')}</th><th>${t('delay')}</th><th></th></tr></thead><tbody>
    ${flights.map(f => `<tr><td><b>${hm(f.dep_at)}</b> ${f.flight_no}<div class="small mut">${f.origin} → ${f.dest} · ${f.gate}</div></td><td class="small mut">${f.seats_sold}/${f.seats_total}</td>
      <td class="r num">${f.pax}</td><td class="r num">${f.checked}</td><td class="r num">${f.boarded}</td><td>${riskBadge(f.risk)}</td>
      <td><select data-st="${f.id}" style="min-width:150px">${sts.map(s => `<option value="${s}" ${s === f.status ? 'selected' : ''}>${t('fs_' + s)}</option>`).join('')}</select></td>
      <td><input data-dl="${f.id}" type="number" min="0" value="${f.delay_min}" style="width:80px"></td>
      <td><button class="btn sm line" data-px="${f.id}">${t('passengers')}</button></td></tr>`).join('')}</tbody></table></div><div id="pxw"></div>`;
  $('#od').onchange = e => location.hash = '#/ops/' + e.target.value;
  const save = async id => { try { await api('set_flight', { id, status: $(`[data-st="${id}"]`).value, delay_min: +$(`[data-dl="${id}"]`).value }); toast('✓ ' + t('save')); } catch (e) { toast(e.message, 1); } };
  $$('[data-st]').forEach(s => s.onchange = () => save(s.dataset.st));
  $$('[data-dl]').forEach(s => s.onchange = () => save(s.dataset.dl));
  $$('[data-px]').forEach(b => b.onclick = () => paxDrawer(flights.find(f => f.id == b.dataset.px)));
}
async function paxDrawer(f) {
  const flow = ['booked', 'paid', 'checked_in', 'boarded', 'completed'];
  const w = document.createElement('div'); w.className = 'drawer';
  const draw = async () => {
    const { pax } = await api('flight_pax', { id: f.id });
    w.innerHTML = `<div><div class="row"><h2 style="margin:0">${f.flight_no} · ${f.origin} → ${f.dest} · ${hm(f.dep_at)}</h2><span class="sp"></span><button class="btn sm line" id="xc">${t('close')}</button></div>
      <p class="mut small">${pax.length} ${t('paxCount')}</p><div class="card scroll" style="padding:6px"><table><tbody>${pax.map(p => {
        const nx = flow[flow.indexOf(p.status) + 1];
        return `<tr><td><b>${p.seat}</b></td><td>${esc(p.name)}<div class="small mut">${p.code} · ${t('ch_' + p.channel)} · ${t(p.cabin)}${p.meals ? ' · 🍽 ' + p.meals : ''}${p.bags ? ' · 🧳 ' + p.bags : ''}</div></td><td>${stBadge(p.status)}</td>
        <td class="r">${nx && p.status !== 'cancelled' && nx !== 'completed' ? `<button class="btn sm" data-nx="${p.id}" data-to="${nx}">→ ${t('st_' + nx)}</button>` : ''}</td></tr>`;
      }).join('')}</tbody></table></div></div>`;
    $('#xc', w).onclick = () => { w.remove(); route(); };
    $$('[data-nx]', w).forEach(b => b.onclick = async () => { try { await api('set_order', { id: +b.dataset.nx, status: b.dataset.to }); draw(); } catch (e) { toast(e.message, 1); } });
  };
  w.onclick = e => { if (e.target === w) { w.remove(); route(); } };
  document.body.appendChild(w);
  await draw();
}

/* ---------------- staff: warehouse ---------------- */
function stockTable(items, withOrder) {
  return `<div class="scroll"><table><thead><tr><th>${t('product')}</th><th class="r">${t('stock')}</th><th class="r">${t('reorderLvl')}</th><th class="r">${t('perDay')}</th><th class="r">${t('cover')}</th><th>${t('status')}</th><th>${t('supplier')}</th>${withOrder ? `<th class="r">${t('suggest')}</th><th></th>` : ''}</tr></thead><tbody>
    ${items.map(i => `<tr><td><b>${esc(pname(i))}</b><div class="small mut">${i.sku}${i.on_order ? ` · ${L('on order', 'в пути', 'жолда')} ${i.on_order}` : ''}</div></td><td class="r num"><b>${i.stock}</b></td><td class="r num mut">${i.reorder_level}</td>
      <td class="r num">${i.daily}</td><td class="r num">${i.cover_days}</td><td>${lvlBadge(i.level)}</td><td class="small">${esc(i.supplier)}<div class="mut">${i.lead_days} ${t('days')}</div></td>
      ${withOrder ? `<td class="r">${i.alert ? `<input type="number" min="10" step="10" value="${i.suggest}" data-q="${i.id}" style="width:90px">` : ''}</td><td>${i.alert ? `<button class="btn sm" data-ro="${i.id}">${t('orderBtn')}</button>` : ''}</td>` : ''}</tr>`).join('')}</tbody></table></div>`;
}
function poTable(pos, canReceive) {
  return `<div class="scroll"><table><thead><tr><th>#</th><th>${t('product')}</th><th>${t('supplier')}</th><th class="r">${t('qty')}</th><th>${t('eta')}</th><th>${t('status')}</th><th></th></tr></thead><tbody>
    ${pos.map(p => `<tr><td class="mut">PO-${p.id}</td><td>${esc(pname(p))}</td><td class="small">${esc(p.supplier)}</td><td class="r num">${p.qty}</td><td class="small">${p.eta}</td>
      <td><span class="badge ${p.status === 'ordered' ? 'b-warn' : 'b-ok'}">${p.status === 'ordered' ? (L('On the way', 'В пути', 'Жолда')) : (L('Received', 'Принят', 'Қабылданды'))}</span></td>
      <td>${p.status === 'ordered' && canReceive ? `<button class="btn sm ok" data-rc="${p.id}">${t('receive')}</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
}
async function vWarehouse(v) {
  const d = await api('stock');
  v.innerHTML = `<h1>${t('warehouse')}</h1><p class="mut">${L('In-flight catering and duty-free store, Almaty', 'Склад бортового питания и duty-free, Алматы', 'Борттағы тамақ және duty-free қоймасы, Алматы')}</p>
    <div class="card"><h2>${t('openPO')}</h2>${poTable(d.pos, true)}</div><div class="card"><h2>${t('stock')}</h2>${stockTable(d.plan.items, false)}</div>
    <div class="card"><h2>${t('moves')}</h2><div class="scroll"><table><tbody>${d.moves.map(m => `<tr><td class="small mut">${m.at.slice(0, 16)}</td><td>${esc(pname(m))}</td><td class="r num ${m.qty < 0 ? 'down' : 'up'}"><b>${m.qty > 0 ? '+' : ''}${m.qty}</b></td><td class="small mut">${esc(m.ref || '')}</td></tr>`).join('')}</tbody></table></div></div>`;
  $$('[data-rc]').forEach(b => b.onclick = async () => { await api('receive_po', { id: +b.dataset.rc }); toast('✓ ' + t('receive')); route(); });
}

/* ---------------- CRM shared ---------------- */
async function customerDrawer(id) {
  const d = await api('customer', { id });
  const c = d.customer;
  const w = document.createElement('div'); w.className = 'drawer';
  w.innerHTML = `<div><div class="row"><h2 style="margin:0">${esc(c.name)}</h2><span class="sp"></span><button class="btn sm line" id="xc">${t('close')}</button></div>
    <p class="mut small">${esc(c.email)} · ${esc(c.phone || '')} · ${esc(c.city || '')}</p>
    <div class="grid g2"><div class="card kpi"><div class="lbl">${t('group')}</div><div class="v" style="font-size:20px">${t('seg_' + c.segment)}</div><span class="badge b-gold">${t('tier_' + d.tier)}</span></div>
    <div class="card kpi"><div class="lbl">${t('spent')}</div><div class="v" style="font-size:20px">${money(d.spent)}</div><span class="small mut">${d.flown} ${t('flown')}</span></div></div>
    <p class="small">${d.favourite_route ? `${t('favRoute')}: <b>${city(d.favourite_route.origin)} → ${city(d.favourite_route.dest)}</b> (${d.favourite_route.n})` : ''}${d.favourite_extra ? ` · ${t('favExtra')}: <b>${esc(pname(d.favourite_extra))}</b>` : ''}</p>
    <div class="card scroll" style="padding:6px"><h3 style="padding:8px">${t('history')}</h3><table><tbody>${d.orders.map(o => `<tr><td class="small">${o.dep_at.slice(0, 10)}<div class="mut">${o.flight_no}</div></td><td>${o.origin} → ${o.dest}<div class="small mut">${o.code} · ${t(o.cabin)} ${o.seat} · ${t('ch_' + o.channel)}</div></td><td class="r num">${money(o.total)}${o.discount_amount > 0 ? `<div class="small up">−${money(o.discount_amount)}</div>` : ''}</td><td>${stBadge(o.status)}</td></tr>`).join('')}</tbody></table></div></div>`;
  w.onclick = e => { if (e.target === w) w.remove(); };
  document.body.appendChild(w);
  $('#xc', w).onclick = () => w.remove();
}
function customerTable(list) {
  return `<div class="scroll"><table><thead><tr><th>${t('name')}</th><th>${t('group')}</th><th>${t('tier')}</th><th class="r">${t('orders')}</th><th class="r">${t('spent')}</th><th>${t('last')}</th></tr></thead><tbody>
    ${list.map(c => `<tr class="click" data-cu="${c.id}"><td><b>${esc(c.name)}</b><div class="small mut">${esc(c.email)}</div></td><td>${t('seg_' + c.segment)}</td><td><span class="badge b-gold">${t('tier_' + c.tier)}</span></td><td class="r num">${c.orders}</td><td class="r num">${money(c.spent)}</td><td class="small mut">${(c.last_order || '').slice(0, 10)}</td></tr>`).join('')}</tbody></table></div>`;
}
async function vCustomers(v) {
  const d = await api('crm');
  v.innerHTML = `<h1>${t('customers')}</h1><div class="card"><input id="cs" placeholder="${t('search')}…" style="margin-bottom:10px"><div id="ct">${customerTable(d.customers)}</div></div>`;
  const bind = () => $$('[data-cu]').forEach(r => r.onclick = () => customerDrawer(+r.dataset.cu));
  bind();
  let tm; $('#cs').oninput = e => { clearTimeout(tm); tm = setTimeout(async () => { $('#ct').innerHTML = customerTable((await api('crm', { search: e.target.value })).customers); bind(); }, 250); };
}

/* ---------------- manager: dashboard ---------------- */
async function vDash(v, days) {
  days = +days || 30;
  const draw = async (first) => {
    const d = await api('dashboard', { days });
    const k = d.kpi;
    const maxD = Math.max(...d.daily.map(x => +x.revenue), 1);
    const maxS = Math.max(...d.segments.map(x => +x.revenue), 1);
    const kc = (cls, lbl, val, dl, note) => `<div class="card kpi ${cls}"><div class="lbl">${lbl}</div><div class="v num">${val}</div>${dl}<div class="note">${note}</div></div>`;
    v.innerHTML = `<div class="row"><div><h1>${t('dash')}</h1><p class="mut"><span class="live">${t('live')}</span> · ${t('updated')} ${d.server_time.slice(11, 19)} · ${t('today')}: ${k.today_orders} · ${money(k.today_revenue)}</p></div><span class="sp"></span>
      <div class="seg">${[7, 30, 60].map(n => `<button data-d="${n}" class="${n === days ? 'on' : ''}">${n} ${t('days')}</button>`).join('')}</div></div>
      ${S.scorecard || `<div class="grid g3">
        ${kc('', t('revenue'), big(k.revenue), delta(k.revenue, k.revenue_prev), t('dRev'))}
        ${kc('', t('tickets'), k.tickets.toLocaleString('ru-RU'), delta(k.tickets, k.tickets_prev), t('dTk'))}
        ${kc('', t('lf'), k.load_factor + '%', delta(k.load_factor, k.load_factor_prev, 'pp'), t('dLf'))}
        ${kc('', t('ontime'), k.ontime + '%', delta(k.ontime, k.ontime_prev, 'pp'), t('dOn'))}
        ${kc('', t('anc'), k.ancillary_share + '%', '', t('dAn'))}
        ${kc(k.alerts ? 'alert' : '', t('alerts'), k.alerts, k.alerts ? `<a href="#/supply" class="small">${t('supply')} →</a>` : '', t('dAl'))}
      </div>`}
      <div class="grid g2"><div class="card"><h2>${t('byDay')}</h2><div class="bars" role="img" aria-label="${t('byDay')}">${d.daily.map(x => `<div style="height:${(+x.revenue / maxD * 100).toFixed(1)}%" title="${x.d}: ${money(+x.revenue)}"></div>`).join('')}</div>
        <div class="row small mut"><span>${d.daily[0] ? d.daily[0].d : ''}</span><span class="sp"></span><span>${t('today')}</span></div></div>
        <div class="card"><h2>${t('latest')}</h2><table><tbody>${d.latest.map(o => `<tr class="${S.seen.size && !S.seen.has(o.code) ? 'new' : ''}"><td><b>${o.code}</b><div class="small mut">${o.created_at.slice(5, 16)} · ${o.channel === 'mobile' ? '📱' : '💻'}</div></td><td class="small">${esc(o.name)}<div class="mut">${o.flight_no} ${o.origin}→${o.dest}</div></td><td class="r num">${money(o.total)}</td><td>${stBadge(o.status)}</td></tr>`).join('')}</tbody></table></div></div>
      <div class="grid g2"><div class="card"><h2>${t('routesT')}</h2>${d.routes.slice(0, 10).map(r => `<div class="hbar"><span>${r.origin} → ${r.dest}</span><span class="t"><i style="width:${(r.lf * 100).toFixed(0)}%;background:${r.lf > .85 ? 'var(--ok)' : r.lf < .65 ? 'var(--warn)' : 'var(--pri)'}"></i></span><span class="num r">${(r.lf * 100).toFixed(0)}% · <span class="${r.ontime < .75 ? 'down' : ''}">${(r.ontime * 100).toFixed(0)}%</span></span></div>`).join('')}
        <p class="small mut">${t('lf')} · ${t('ontime')}</p></div>
        <div class="card"><h2>${t('segRev')}</h2>${d.segments.map(s => `<div class="hbar"><span>${t('seg_' + s.segment)}</span><span class="t"><i style="width:${(s.revenue / maxS * 100).toFixed(0)}%"></i></span><span class="num r">${big(+s.revenue)}</span></div>`).join('')}
        ${d.alerts.length ? `<h3 style="margin-top:18px">${t('alerts')}</h3>${d.alerts.map(a => `<div class="row" style="padding:4px 0">${lvlBadge(a.level)}<span>${esc(pname(a))}: <b>${a.stock}</b> / ${a.reorder_level}</span></div>`).join('')}` : ''}</div></div>`;
    d.latest.forEach(o => S.seen.add(o.code));
    $$('[data-d]').forEach(b => b.onclick = () => location.hash = '#/dash/' + b.dataset.d);
  };
  await draw(true);
  S.timer = setInterval(() => { if (location.hash.startsWith('#/dash')) draw(); }, 5000);
}

/* ---------------- manager: supply chain ---------------- */
async function vSupply(v) {
  const [d, s] = await Promise.all([api('stock'), api('suppliers')]);
  const alerts = d.plan.items.filter(i => i.alert);
  v.innerHTML = `<h1>${t('supply')}</h1><p class="mut">${t('growth')}: <b>×${d.plan.growth}</b> (${d.plan.pax_next7.toLocaleString('ru-RU')} / ${d.plan.pax_last7.toLocaleString('ru-RU')} ${t('paxCount')})</p>
    <div class="card" ${alerts.length ? 'style="box-shadow:0 0 0 2px var(--bad) inset"' : ''}><h2>${t('alerts')} (${alerts.length})</h2>${alerts.length ? stockTable(alerts, true) : `<p class="mut">${t('none')}</p>`}</div>
    <div class="card"><h2>${t('openPO')}</h2>${poTable(d.pos, true)}</div>
    <div class="card"><h2>${t('stock')}</h2>${stockTable(d.plan.items, false)}</div>
    <div class="card"><h2>${t('suppliers')}</h2><div class="scroll"><table><thead><tr><th>${t('supplier')}</th><th></th><th class="r">${t('lead')}</th><th class="r">${L('On time', 'Вовремя', 'Уақытында')}</th><th class="r">${t('product')}</th><th></th></tr></thead><tbody>
    ${s.suppliers.map(x => `<tr><td><b>${esc(x.name)}</b><div class="small mut">${esc(x.email)} · ${esc(x.phone)}</div></td><td class="small">${esc(x.category)} · ${esc(x.country)}</td><td class="r num">${x.lead_days} ${t('days')}</td><td class="r num">${x.on_time_pct}%</td><td class="r num">${x.products}</td><td>${x.open_pos ? `<span class="badge b-warn">${x.open_pos} PO</span>` : ''}</td></tr>`).join('')}</tbody></table></div></div>`;
  $$('[data-ro]').forEach(b => b.onclick = async () => {
    const id = +b.dataset.ro;
    const r = await api('reorder', { product_id: id, qty: +$(`[data-q="${id}"]`).value });
    toast(`✓ ${t('order')} · ${t('eta')} ${r.eta}`); route();
  });
  $$('[data-rc]').forEach(b => b.onclick = async () => { await api('receive_po', { id: +b.dataset.rc }); toast('✓ ' + t('receive')); route(); });
}

/* ---------------- manager: CRM ---------------- */
async function vCRM(v) {
  const d = await api('crm');
  const segs = ['student', 'family', 'business', 'regular'];
  v.innerHTML = `<h1>${t('crm')}</h1>
    <div class="grid g4">${d.segments.map(s => `<div class="card kpi"><div class="lbl">${t('seg_' + s.segment)}</div><div class="v num">${s.customers}</div><div class="small mut">${s.orders} ${t('orders').toLowerCase()} · ${big(+s.revenue)}</div></div>`).join('')}</div>
    <div class="card"><h2>${t('promos')}</h2><p class="small mut">${L('The discount is applied by itself when a customer from the group pays for a matching flight.', 'Скидка применяется сама, когда клиент из группы оплачивает подходящий рейс.', 'Топтағы клиент сәйкес рейсті төлегенде жеңілдік өзі қолданылады.')}</p>
      <div class="scroll"><table><thead><tr><th></th><th>${t('group')}</th><th>%</th><th>${t('scope')}</th><th class="r">${t('reach')}</th><th class="r">${t('uses')}</th><th class="r">${t('given')}</th><th>${t('status')}</th><th></th></tr></thead><tbody>
      ${d.promos.map(p => `<tr><td><b>${esc(p.name)}</b></td><td><select data-pg="${p.id}">${segs.map(s => `<option value="${s}" ${s === p.segment ? 'selected' : ''}>${t('seg_' + s)}</option>`).join('')}</select></td>
        <td><input data-pp="${p.id}" type="number" min="1" max="50" value="${p.discount_pct}" style="width:70px"></td>
        <td><select data-ps="${p.id}">${['domestic', 'international', 'all'].map(s => `<option value="${s}" ${s === p.scope ? 'selected' : ''}>${t('sc_' + s)}</option>`).join('')}</select></td>
        <td class="r num">${p.reach}</td><td class="r num">${p.uses}</td><td class="r num">${money(p.given)}</td>
        <td><button class="chip ${+p.active ? 'on' : ''}" data-pa="${p.id}">${+p.active ? t('active') : t('off')}</button></td><td><button class="btn sm" data-sv="${p.id}">${t('save')}</button></td></tr>`).join('')}</tbody></table></div>
      <button class="btn ghost sm" id="np" style="margin-top:10px">+ ${t('newPromo')}</button></div>
    <div class="card"><div class="row" style="margin-bottom:10px"><h2 style="margin:0">${t('customers')}</h2><span class="sp"></span>
      <select id="sf" style="width:auto"><option value="">${t('anywhere')}</option>${segs.map(s => `<option value="${s}">${t('seg_' + s)}</option>`).join('')}</select><input id="cs" placeholder="${t('search')}…" style="width:220px"></div><div id="ct">${customerTable(d.customers)}</div></div>`;
  const bind = () => $$('[data-cu]').forEach(r => r.onclick = () => customerDrawer(+r.dataset.cu));
  bind();
  const reload = async () => { $('#ct').innerHTML = customerTable((await api('crm', { search: $('#cs').value, segment: $('#sf').value })).customers); bind(); };
  let tm; $('#cs').oninput = () => { clearTimeout(tm); tm = setTimeout(reload, 250); }; $('#sf').onchange = reload;
  const save = async (id, active) => {
    const p = d.promos.find(x => x.id == id);
    await api('promo_save', { id, name: p.name, segment: $(`[data-pg="${id}"]`).value, discount_pct: +$(`[data-pp="${id}"]`).value, scope: $(`[data-ps="${id}"]`).value, active: active ?? +p.active });
    toast('✓ ' + t('save')); route();
  };
  $$('[data-sv]').forEach(b => b.onclick = () => save(b.dataset.sv));
  $$('[data-pa]').forEach(b => b.onclick = () => save(b.dataset.pa, +b.classList.contains('on') ? 0 : 1));
  $('#np').onclick = async () => { await api('promo_save', { segment: 'family', discount_pct: 10, scope: 'all' }); route(); };
}

/* ---------------- manager: AI ---------------- */
async function vAI(v) {
  const d = await api('ai');
  const de = d.delay_eval, le = d.load_eval;
  const maxB = Math.max(...d.bands.map(b => b.rate), 1);
  v.innerHTML = `<h1>${t('ai')}</h1><p class="mut">${t('aiNote')}</p>
    <div class="grid g3">
      <div class="card kpi"><div class="lbl">${t('model1')}</div><div class="v">×${de.lift}</div><div class="small">${L(`Flights the model marked riskiest (top 20%) were delayed ${de.lift}× more often than average: ${de.top20_rate}% vs ${de.delay_rate}%.`, `Рейсы, которые модель отметила как самые рискованные (топ-20%), задерживались в ${de.lift} раза чаще среднего: ${de.top20_rate}% против ${de.delay_rate}%.`, `Модель ең қауіпті деп белгілеген рейстер (топ-20%) орташадан ${de.lift} есе жиі кешікті: ${de.top20_rate}% және ${de.delay_rate}%.`)}</div>
        <div class="note">${L('Tested on the last 14 days', 'Проверка на последних 14 днях', 'Соңғы 14 күнде тексерілді')} (${de.test_flights} ${L('flights', 'рейсов', 'рейс')}) · Brier ${de.brier} vs ${de.brier_base} (−${de.improvement}%)</div></div>
      <div class="card kpi"><div class="lbl">${t('model2')}</div><div class="v">${le.mae} pp</div><div class="small">${L(`Average error of the load forecast. A flat average is off by ${le.mae_base} pp; the model is ${le.improvement}% more accurate.`, `Средняя ошибка прогноза загрузки. Простое среднее ошибается на ${le.mae_base} pp, модель точнее на ${le.improvement}%.`, `Толу болжамының орташа қатесі. Қарапайым орташа ${le.mae_base} pp қателеседі, модель ${le.improvement}% дәлірек.`)}</div>
        <div class="note">${L('Route × weekday + booking pace', 'Маршрут × день недели + темп бронирований', 'Бағыт × апта күні + брондау қарқыны')}</div></div>
      <div class="card kpi"><div class="lbl">${t('model3')}</div><div class="v">${d.curve[7]}%</div><div class="small">${L('of tickets are usually sold 7 days before departure', 'билетов обычно продано за 7 дней до вылета', 'билет әдетте ұшуға 7 күн қалғанда сатылады')}</div>
        <div class="note">30 ${t('days')}: ${d.curve[30]}% · 14: ${d.curve[14]}% · 3: ${d.curve[3]}%</div></div></div>
    <div class="card"><h2>${L('Next 14 days: forecast, delay risk and fare', 'Рейсы на 14 дней: прогноз, риск задержки и цена', '14 күндік рейстер: болжам, кешігу қаупі және баға')}</h2><div class="scroll"><table><thead><tr><th>${t('flight')}</th><th class="r">${t('booked')}</th><th class="r">${t('forecast')}</th><th>${t('risk')}</th><th class="r">${t('curFare')}</th><th class="r">${t('recFare')}</th><th></th></tr></thead><tbody>
      ${d.flights.map(f => `<tr><td><b>${f.flight_no}</b> ${f.origin}→${f.dest}<div class="small mut">${day(f.dep_at)} ${hm(f.dep_at)}</div></td><td class="r num">${Math.round(f.seats_sold / f.seats_total * 100)}%</td>
        <td class="r"><b class="num">${f.lf}%</b><div class="small mut">${t('w_' + f.why)}</div></td><td>${riskBadge(f.risk)}</td><td class="r num">${money(f.fare)}</td>
        <td class="r num"><b class="${f.change > 0 ? 'up' : f.change < 0 ? 'down' : ''}">${money(f.rec_fare)}</b><div class="small mut">${f.rec_fare !== +f.fare ? (f.change > 0 ? '+' : '') + f.change + '%' : ''}</div></td>
        <td>${f.rec_fare !== +f.fare ? `<button class="btn sm" data-ap="${f.id}" data-f="${f.rec_fare}">${t('apply')}</button>` : '✓'}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="grid g2"><div class="card"><h2>${t('byBand')}</h2>${d.bands.map(b => `<div class="hbar"><span>${t(b.band)}</span><span class="t"><i style="width:${(b.rate / maxB * 100).toFixed(0)}%;background:${b.band === 'evening' ? 'var(--bad)' : 'var(--pri)'}"></i></span><span class="num r">${b.rate}%</span></div>`).join('')}
      <p class="small mut">${L('Share of flights 15+ minutes late. Evening flights are the main source of delays.', 'Доля рейсов с задержкой 15+ минут. Вечерние рейсы — главный источник задержек.', '15+ минутқа кешіккен рейстердің үлесі. Кешкі рейстер кешігудің басты көзі.')}</p></div>
      <div class="card"><h2>${t('stockAI')}</h2>${d.stock.items.filter(i => i.alert || i.cover_days < 5).slice(0, 7).map(i => `<div class="row" style="padding:5px 0">${lvlBadge(i.level)}<span class="sp">${esc(pname(i))}</span><span class="small mut">${i.daily}/${L('day', 'день', 'күн')} · ${i.cover_days} ${t('days')}</span></div>`).join('')}
      <p class="small mut">${t('growth')}: ×${d.stock.growth}</p></div></div>`;
  $$('[data-ap]').forEach(b => b.onclick = async () => { await api('set_fare', { id: +b.dataset.ap, fare: +b.dataset.f }); b.outerHTML = '✓'; toast('✓ ' + t('apply')); });
}

/* ---------------- start ---------------- */
(async function start() {
  try {
    const [me, ap] = await Promise.all([api('me'), api('airports')]);
    S.user = me.user; S.airports = ap.airports; S.routes = ap.routes;
  } catch (e) { $('#view').innerHTML = `<div class="card empty">${esc(e.message)}. Open install.php first.</div>`; return; }
  // the staff, manager and passenger screens come in later scripts: wait until all of them have run
  if (document.readyState === 'loading') await new Promise(r => document.addEventListener('DOMContentLoaded', r, { once: true }));
  route();
})();
