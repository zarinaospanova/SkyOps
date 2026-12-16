/* SkyOps — staff workspace: departures board, flight card, gate and bag drop, cabin service,
   crews, fleet and maintenance, passenger cases. Uses the helpers defined in app.js. */
TX({
  board: ['Board', 'Табло', 'Табло'], gate: ['Gate & desk', 'Посадка', 'Отырғызу'], cabin: ['On board', 'Борт', 'Борт'], more: ['More', 'Ещё', 'Тағы'],
  departures: ['Departures', 'Вылет', 'Ұшу'], arrivals: ['Arrivals', 'Прилёт', 'Келу'], time: ['Time', 'Время', 'Уақыт'], dest: ['Destination', 'Направление', 'Бағыт'], origin: ['From', 'Откуда', 'Қайдан'],
  remarks: ['Status', 'Статус', 'Күйі'], giveRest: ['Give 2 days off', 'Дать отдых 2 дня', '2 күн демалыс беру'], handedOver: ['flights handed to reserve crew', 'рейсов передано резервным', 'рейс резервке берілді'],
  noReserve: ['without a free reserve', 'без свободного резерва', 'бос резервсіз'],
  restNote: ['Limit: 90 flight hours in 28 days. Hours over 85 are flagged. "Give 2 days off" takes the person off their flights for the next 48 hours; each flight goes to the free reserve of the same role and base with the fewest hours.', 'Лимит: 90 часов налёта за 28 дней, от 85 часов — предупреждение. «Дать отдых» снимает человека с рейсов на 48 часов; каждый рейс получает свободного резервного сотрудника той же должности и базы с наименьшим налётом.', 'Лимит: 28 күнде 90 ұшу сағаты, 85-тен бастап ескерту. «Демалыс беру» адамды 48 сағатқа рейстерден алады; әр рейске сол лауазым мен базадағы ең аз ұшқан бос резерв беріледі.'], awaitArr: ['Landing not confirmed', 'Прилёт не подтверждён', 'Келуі расталмады'], lateBy: ['late', 'задержка', 'кешігу'], aircraftL: ['Aircraft', 'Самолёт', 'Ұшақ'], all: ['All', 'Все', 'Барлығы'], inMin: ['in', 'через', ''], minS: ['min', 'мин', 'мин'],
  st_online: ['Online check-in', 'Онлайн-регистрация', 'Онлайн тіркеу'], st_desk: ['Desk check-in', 'Стойки регистрации', 'Тіркеу орны'], st_desk_close: ['Check-in closes', 'Регистрация закрыта', 'Тіркеу жабылды'],
  st_boarding: ['Boarding', 'Посадка', 'Отырғызу'], st_gate_close: ['Gate closes', 'Выход закрыт', 'Шығу жабылды'], st_departure: ['Departure', 'Вылет', 'Ұшу'], st_arrival: ['Arrival', 'Прилёт', 'Келу'],
  overview: ['Overview', 'Обзор', 'Шолу'], seatMap: ['Cabin', 'Салон', 'Салон'], catering: ['Meals & duty-free', 'Питание и дьюти-фри', 'Тамақ пен дьюти-фри'], crewT: ['Crew', 'Экипаж', 'Экипаж'],
  loadT: ['Weight & balance', 'Загрузка', 'Жүктеме'], control: ['Control', 'Управление', 'Басқару'], noShow: ['No-show', 'Не явились', 'Келмегендер'], bagsT: ['Bags', 'Багаж', 'Багаж'],
  waitingL: ['Not checked in', 'Не зарегистрированы', 'Тіркелмегендер'], specialMeals: ['Special meals', 'Спецпитание', 'Арнайы тағам'], std_hot: ['Standard hot meal (economy, included)', 'Стандартное горячее (эконом, входит)', 'Стандартты ыстық тағам (эконом, кіреді)'],
  std_snack: ['Standard snack (economy, included)', 'Стандартный перекус (эконом, входит)', 'Стандартты жеңіл тамақ (эконом, кіреді)'], std_biz: ['Business set menu', 'Сет бизнес-класса', 'Бизнес сеті'], std_drinks: ['Drinks service', 'Напитки', 'Сусындар'],
  preordered: ['Pre-ordered by passengers', 'Предзаказ пассажиров', 'Жолаушылардың алдын ала тапсырысы'], dfDeliver: ['Duty-free to deliver to seats', 'Дьюти-фри к местам', 'Орындарға дьюти-фри'],
  sm_halal: ['Halal', 'Халал', 'Халал'], sm_vegetarian: ['Vegetarian', 'Вегетарианское', 'Вегетариандық'], sm_child: ['Child meal', 'Детское', 'Балалар тағамы'], sm_gluten_free: ['Gluten-free', 'Без глютена', 'Глютенсіз'],
  r_captain: ['Captain', 'Командир', 'Командир'], r_first_officer: ['First officer', 'Второй пилот', 'Екінші ұшқыш'], r_purser: ['Purser', 'Старший бортпроводник', 'Аға бортсерік'], r_attendant: ['Flight attendant', 'Бортпроводник', 'Бортсерік'],
  hours28: ['h in 28 days', 'ч за 28 дней', 'сағ 28 күнде'], replace: ['Replace', 'Заменить', 'Ауыстыру'], overLimit: ['Close to the 90 h limit: plan rest', 'Близко к лимиту 90 ч: запланируйте отдых', '90 сағ лимитіне жақын: демалыс жоспарлаңыз'],
  oew: ['Empty aircraft', 'Пустой самолёт', 'Бос ұшақ'], paxKg: ['Passengers', 'Пассажиры', 'Жолаушылар'], cargoKg: ['Cargo', 'Груз', 'Жүк'], fuelKg: ['Fuel', 'Топливо', 'Отын'], tow: ['Take-off weight', 'Взлётный вес', 'Ұшу салмағы'], mtow: ['Max take-off weight', 'Макс. взлётный вес', 'Макс. ұшу салмағы'],
  wbOk: ['Within limits', 'В пределах нормы', 'Норма шегінде'], wbWarn: ['Close to the limit: check cargo', 'Близко к пределу: проверьте груз', 'Шекке жақын: жүкті тексеріңіз'],
  delayReason: ['Reason', 'Причина', 'Себебі'], dr_weather: ['Weather', 'Погода', 'Ауа райы'], dr_late_arrival: ['Late inbound aircraft', 'Поздний прилёт самолёта', 'Ұшақтың кеш келуі'], dr_technical: ['Technical', 'Техническая', 'Техникалық'],
  dr_atc: ['Air traffic control', 'Управление воздушным движением', 'Әуе қозғалысын басқару'], dr_airport: ['Airport', 'Аэропорт', 'Әуежай'], dr_crew: ['Crew', 'Экипаж', 'Экипаж'], dr_catering: ['Catering', 'Питание', 'Тамақ'],
  gateL: ['Gate', 'Выход', 'Шығу'], saveNotify: ['Save and notify passengers', 'Сохранить и уведомить пассажиров', 'Сақтау және жолаушыларға хабарлау'], notified: ['passengers notified', 'пассажиров уведомлено', 'жолаушыға хабарланды'],
  findPax: ['Booking code or surname', 'Код брони или фамилия', 'Брондау коды немесе тегі'], scanQR: ['Scan boarding pass', 'Сканировать талон', 'Талонды сканерлеу'], noCamera: ['The camera is not available here: type the booking code.', 'Камера здесь недоступна: введите код брони.', 'Мұнда камера қолжетімсіз: брондау кодын енгізіңіз.'],
  doCheckin: ['Check in', 'Зарегистрировать', 'Тіркеу'], doBoard: ['Board', 'Посадить', 'Отырғызу'], bagDrop: ['Bag drop', 'Сдача багажа', 'Багаж тапсыру'], weightKg: ['Weight, kg', 'Вес, кг', 'Салмағы, кг'],
  addBag: ['+ bag', '+ место', '+ орын'], dropBags: ['Drop bags and print tags', 'Сдать и напечатать бирки', 'Тапсыру және бирка басу'], allowance: ['Allowance', 'Норма', 'Норма'], fee: ['Fee', 'Доплата', 'Қосымша төлем'],
  onBoardOf: ['on board of', 'на борту из', 'бортта, барлығы'], fr_light: ['Light', 'Light', 'Light'], fr_standard: ['Standard', 'Standard', 'Standard'], fr_flex: ['Flex', 'Flex', 'Flex'], fr_business: ['Business', 'Business', 'Business'],
  pickFlight: ['Choose a flight', 'Выберите рейс', 'Рейсті таңдаңыз'], delivered: ['Delivered', 'Выдано', 'Берілді'], toDeliver: ['to deliver', 'выдать', 'беру керек'],
  trolley: ['Duty-free trolley', 'Тележка дьюти-фри', 'Дьюти-фри арбасы'], loadTrolley: ['Load from the warehouse', 'Загрузить со склада', 'Қоймадан жүктеу'], sellSeat: ['Sell to seat', 'Продать на место', 'Орынға сату'],
  returnStock: ['Return the rest to the warehouse', 'Вернуть остаток на склад', 'Қалғанын қоймаға қайтару'], loadedL: ['loaded', 'загружено', 'жүктелді'], soldL: ['sold', 'продано', 'сатылды'], returnedL: ['returned', 'возвращено', 'қайтарылды'],
  cases: ['Passenger cases', 'Обращения', 'Өтініштер'], fleet: ['Fleet & maintenance', 'Парк и ТО', 'Парк және ТҚ'], crew: ['Crews', 'Экипажи', 'Экипаждар'],
  c_open: ['Open', 'Новое', 'Жаңа'], c_in_progress: ['In progress', 'В работе', 'Жұмыста'], c_resolved: ['Resolved', 'Решено', 'Шешілді'],
  t_baggage_delayed: ['Bag did not arrive', 'Багаж не прилетел', 'Багаж келмеді'], t_baggage_damaged: ['Bag damaged', 'Багаж повреждён', 'Багаж зақымдалды'], t_refund: ['Refund', 'Возврат денег', 'Ақшаны қайтару'],
  t_delay_comp: ['Delay compensation', 'Компенсация за задержку', 'Кешігу өтемақысы'], t_service: ['Service on board', 'Обслуживание на борту', 'Бортта қызмет'], t_other: ['Other', 'Другое', 'Басқа'],
  answer: ['Answer to the passenger', 'Ответ пассажиру', 'Жолаушыға жауап'], giveMiles: ['Goodwill miles', 'Мили в компенсацию', 'Өтемақы милдері'], sendAnswer: ['Send', 'Отправить', 'Жіберу'],
  reg: ['Registration', 'Бортовой номер', 'Борт нөмірі'], typeL: ['Type', 'Тип', 'Түрі'], hoursT: ['Flight hours', 'Налёт, ч', 'Ұшу сағаты'], nextCheck: ['Next check in', 'До ТО', 'ТҚ дейін'], todayFl: ['Flights today', 'Рейсов сегодня', 'Бүгінгі рейстер'],
  toMaint: ['Send to maintenance', 'Отправить на ТО', 'ТҚ-ға жіберу'], backService: ['Back in service', 'Вернуть в строй', 'Қызметке қайтару'], a_active: ['In service', 'В строю', 'Қызметте'], a_maintenance: ['Maintenance', 'На ТО', 'ТҚ-да'],
  moved: ['flights moved to another aircraft', 'рейсов переданы другому борту', 'рейс басқа ұшаққа берілді'], built: ['Built', 'Год выпуска', 'Шыққан жылы'], baseL: ['Base', 'База', 'База'], roleL: ['Role', 'Должность', 'Лауазымы'],
  next7: ['Flights next 7 days', 'Рейсов на 7 дней', '7 күндегі рейстер'], profitT: ['Flight result', 'Результат рейса', 'Рейс нәтижесі'], revenueL: ['Revenue', 'Выручка', 'Түсім'], costL: ['Costs', 'Расходы', 'Шығындар'], profitL: ['Profit', 'Прибыль', 'Пайда'],
  fuelC: ['Fuel', 'Топливо', 'Отын'], crewC: ['Crew', 'Экипаж', 'Экипаж'], feesC: ['Airport fees', 'Аэропортовые сборы', 'Әуежай алымдары'], leaseC: ['Aircraft lease', 'Лизинг самолёта', 'Ұшақ лизингі'], otherC: ['Maintenance, handling, sales', 'ТО, наземное обслуживание, продажи', 'ТҚ, жердегі қызмет, сату'], co2: ['CO₂ per passenger', 'CO₂ на пассажира', 'Жолаушыға CO₂'],
  openCard: ['Open flight', 'Открыть рейс', 'Рейсті ашу'], bagsDropped: ['bags dropped', 'мест сдано', 'орын тапсырылды'], kg: ['kg', 'кг', 'кг'], children: ['children', 'детей', 'бала']
});
const FS_COLOR = { scheduled: '', checkin: 'ok', boarding: 'go', departed: 'mut', arrived: 'mut', delayed: 'warn', cancelled: 'bad' };
const roleOrder = ['captain', 'first_officer', 'purser', 'attendant'];
// all times are Almaty wall-clock strings; compare them against the server clock, not the browser's time zone
const tms = s => Date.parse(s.replace(' ', 'T') + 'Z');
const nowMs = () => Date.now() + (S.clk || 0);
const syncClock = now => { if (now) S.clk = tms(now) - Date.now(); };
const addMin = (s, m) => new Date(tms(s) + m * 6e4).toISOString().slice(0, 19).replace('T', ' ');
const mins = s => Math.round((tms(s) - nowMs()) / 60000);

/* ---------------- departures / arrivals board ---------------- */
async function vBoard(v, arg) {
  const parts = (arg || '').split('/');
  const ap = parts[0] === 'all' ? '' : parts[0] || 'ALA', dir = parts[1] || 'dep', nowGuess = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
  let date = parts[2] || nowGuess;
  const d = await api('board', { ap, dir, date });
  syncClock(d.now);
  const today = new Date(nowMs()).toISOString().slice(0, 10);
  if (!parts[2]) date = today;
  let early = false;
  const go = (a, b, c) => location.hash = `#/board/${a || 'all'}/${b}/${c}`;
  const draw = () => {
    const cut = nowMs() - 2 * 3600e3, list = date !== today || early ? d.flights : d.flights.filter(f => tms(dir === 'dep' ? f.dep_at : f.arr_at) + (+f.delay_min || 0) * 6e4 > cut || !['arrived', 'departed', 'cancelled'].includes(f.status));
    const hidden = d.flights.length - list.length;
    v.innerHTML = `<div class="row"><div><h1>${t('board')}</h1><p class="mut">${day(date + ' 00:00')} · ${d.flights.length} ${L('flights', 'рейсов', 'рейс')}</p></div><span class="sp"></span>
      <div class="seg mini"><button data-dir="dep" class="${dir === 'dep' ? 'on' : ''}">✈ ${t('departures')}</button><button data-dir="arr" class="${dir === 'arr' ? 'on' : ''}">⬇ ${t('arrivals')}</button></div>
      <div class="seg mini">${['ALA', 'NQZ', ''].map(a => `<button data-ap="${a}" class="${a === ap ? 'on' : ''}">${a || t('all')}</button>`).join('')}</div><input type="date" id="bd" value="${date}" style="width:auto"></div>
    <div class="fids"><div class="fh"><span>${t('time')}</span><span>${t('flight')}</span><span>${dir === 'dep' ? t('dest') : t('origin')}</span><span>${t('gateL')}</span><span>${t('remarks')}</span><span class="hide-m">${t('aircraftL')}</span></div>
    ${hidden ? `<button class="fr more-early" id="early">↑ ${L('Show', 'Показать', 'Көрсету')} ${hidden} ${L('earlier flights', 'ранних рейсов', 'ертерек рейс')}</button>` : ''}
    ${list.map(f => { const tt = dir === 'dep' ? f.dep_at : f.arr_at, m = mins(f.dep_at) + (+f.delay_min || 0), late = +f.delay_min >= 15, nt = late ? hm(addMin(tt, +f.delay_min)) : '';
      const landed = f.status === 'delayed' && tms(f.arr_at) + (+f.delay_min || 0) * 6e4 < nowMs();
      const rem = landed ? t('awaitArr') : ['scheduled', 'checkin'].includes(f.status) && m < 180 && m > 40 ? `${t('st_boarding')} ${t('inMin')} ${m - 40} ${t('minS')}`
        : t('fs_' + f.status) + (late && !['arrived', 'cancelled'].includes(f.status) ? ` · ${t('lateBy')} ${f.delay_min} ${t('minS')}` : '');
      return `<a class="fr ${FS_COLOR[f.status] || ''} ${late ? 'late' : ''}" href="#/fl/${f.id}"><span class="ft">${late ? nt + `<s>${hm(tt)}</s>` : hm(tt)}</span><span class="fn">${f.flight_no}</span>
        <span class="fc">${esc(dir === 'dep' ? f.dest_city : f.origin_city)} <i>${dir === 'dep' ? f.dest : f.origin}</i></span><span class="fg">${f.gate || '—'}</span><span class="fs">${rem}</span><span class="fa hide-m">${f.aircraft} · ${f.reg || ''}</span></a>`; }).join('')}</div>`;
    $$('[data-dir]').forEach(b => b.onclick = () => go(ap, b.dataset.dir, date));
    $$('[data-ap]').forEach(b => b.onclick = () => go(b.dataset.ap, dir, date));
    $('#bd').onchange = e => go(ap, dir, e.target.value);
    const eb = $('#early'); if (eb) eb.onclick = () => { early = true; draw(); };
  };
  draw();
  S.timer = setInterval(async () => { if (!document.hidden) { Object.assign(d, await api('board', { ap, dir, date })); draw(); } }, 30000);
}

/* ---------------- flight card ---------------- */
async function vFlightCard(v, arg) {
  const [id, tab0] = arg.split('/');
  let d = await api('flight_card', { id: +id });
  let tab = tab0 || 'overview';
  const f = () => d.flight;
  const mgr = S.user.role === 'manager';
  const tile = (n, l, cls = '') => `<div class="tile ${cls}"><b class="num">${n}</b><span>${l}</span></div>`;
  const draw = () => {
    const F = f(), c = d.counts, st = d.stages;
    const tabs = ['overview', 'passengers', 'seatMap', 'catering', 'crewT', 'loadT', 'control'];
    let body = '';
    if (tab === 'overview') body = `
      <div class="tiles">${tile(c.pax, t('pax'))}${tile(c.checked, t('checked'), 'ok')}${tile(c.boarded, t('boarded'), 'go')}${tile(c.pax - c.checked, t('waitingL'), 'warn')}${tile(c.no_show, t('noShow'), c.no_show ? 'bad' : '')}${tile(`${d.bags.n} · ${d.bags.kg} ${t('kg')}`, t('bagsT'))}</div>
      <div class="grid g2"><div class="card"><h2>${t('aircraftL')}</h2>${d.aircraft ? `<div class="acbox"><div class="acreg">${d.aircraft.reg}</div><div><b>${d.aircraft.type}</b> · ${t('built')} ${d.aircraft.built_year}<div class="small mut">${d.aircraft.hours.toLocaleString('ru-RU')} ${t('hoursT')} · ${t('nextCheck')} ${d.aircraft.check_every - d.aircraft.since_check} h</div></div></div>` : '—'}
        <h3 style="margin-top:14px">${t('crewT')}</h3>${d.crew.slice(0, 3).map(m => `<div class="row small"><span class="mut" style="min-width:150px">${t('r_' + m.role)}</span><b>${esc(m.name)}</b></div>`).join('')}<div class="small mut">+ ${d.crew.length - 3} ${t('r_attendant').toLowerCase()}</div></div>
      <div class="card"><h2>${t('profitT')}</h2>${econBox(d.econ)}</div></div>`;
    if (tab === 'passengers') body = `<div class="card"><input id="pq" placeholder="${t('findPax')}" style="margin-bottom:10px"><div class="scroll"><table><tbody id="pxb"></tbody></table></div></div>`;
    if (tab === 'seatMap') body = `<div class="card"><div class="legend"><span><i class="s-paid"></i>${t('st_paid')}</span><span><i class="s-checked_in"></i>${t('st_checked_in')}</span><span><i class="s-boarded"></i>${t('st_boarded')}</span><span><i></i>${t('free')}</span></div>${miniMap(d)}</div>`;
    if (tab === 'catering') body = `<div class="grid g2"><div class="card"><h2>${t('catering')}</h2>
        ${[['std_biz', d.std.biz, 'bizset', 'biz'], ['std_hot', d.std.hot, 'plov', 'hot'], ['std_snack', d.std.snack, 'wrap', 'snack'], ['std_drinks', d.std.drinks, 'tea', 'drink']].filter(x => x[1]).map(([k, n, ic, kd]) => `<div class="extra">${thumbI(ic, kd)}<div class="sp"><b>${t(k)}</b></div><b class="num big2">${n}</b></div>`).join('')}
        <h3 style="margin-top:12px">${t('preordered')}</h3>${d.meals.filter(m => m.sku !== 'ML-BIZ').map(m => `<div class="extra">${thumb(m)}<div class="sp"><b>${esc(pname(m))}</b></div><b class="num big2">${m.qty}</b></div>`).join('') || `<p class="mut small">${t('none')}</p>`}
        <h3 style="margin-top:12px">${t('specialMeals')}</h3>${d.special.map(s => `<span class="badge b-gold" style="margin:2px">${t('sm_' + s.k)} × ${s.n}</span>`).join('') || `<p class="mut small">${t('none')}</p>`}</div>
      <div class="card"><h2>${t('dfDeliver')}</h2>${d.dutyfree.map(x => `<div class="extra">${thumbI(x.icon, x.kind)}<div class="sp"><b>${x.seat}</b> · ${esc(x.name)}<div class="small mut">${esc(L(x.pname, x.name_ru, KK_NAMES[x.sku] || x.name_ru))} × ${x.qty}</div></div>${x.delivered ? `<span class="badge b-ok">${t('delivered')}</span>` : ''}</div>`).join('') || `<p class="mut small">${t('none')}</p>`}</div></div>`;
    if (tab === 'crewT') body = `<div class="card">${d.crew.map(m => `<div class="extra"><span class="av">${esc(m.name.split(' ').map(x => x[0]).join(''))}</span><div class="sp"><b>${esc(m.name)}</b><div class="small mut">${t('r_' + m.role)} · ${m.base}</div></div>
        <div class="hrs"><span class="t"><i style="width:${Math.min(100, m.hours / 90 * 100)}%" class="${m.over ? 'bad' : ''}"></i></span><span class="small ${m.over ? 'bad-t' : 'mut'}">${m.hours} ${t('hours28')}</span></div>
        <button class="btn sm line" data-sw="${m.id}">${t('replace')}</button></div>`).join('')}<p class="small mut">${L('Flight time limit: 90 hours in 28 days. Replacement picks the reserve with the fewest hours who is free that day.', 'Лимит налёта: 90 часов за 28 дней. Замена подбирает резервного сотрудника с наименьшим налётом, свободного в этот день.', 'Ұшу лимиті: 28 күнде 90 сағат. Ауыстыру сол күні бос, ең аз ұшқан резервті таңдайды.')}</p></div>`;
    if (tab === 'loadT') { const w = d.wb, seg = [['oew', w.oew, '#5f7189'], ['paxKg', w.pax_kg, '#1f5fbf'], ['bagsT', w.bags_kg, '#b8893a'], ['cargoKg', w.cargo_kg, '#7a4fb0'], ['fuelKg', w.fuel_kg, '#11805a']];
      body = `<div class="card"><h2>${t('loadT')}</h2><div class="wbbar">${seg.map(([k, n, col]) => `<i style="width:${n / w.mtow * 100}%;background:${col}" title="${t(k)}"></i>`).join('')}<b style="left:100%"></b></div>
        <div class="grid g3" style="margin-top:14px">${seg.map(([k, n, col]) => `<div class="row"><span class="dot" style="background:${col}"></span><span class="sp">${t(k)}</span><b class="num">${n.toLocaleString('ru-RU')} ${t('kg')}</b></div>`).join('')}
        <div class="row"><span class="sp"><b>${t('tow')}</b></span><b class="num">${w.tow.toLocaleString('ru-RU')} ${t('kg')}</b></div><div class="row"><span class="sp">${t('mtow')}</span><b class="num">${w.mtow.toLocaleString('ru-RU')} ${t('kg')}</b></div></div>
        <p class="${w.pct > 95 ? 'bad-t' : 'ok-t'}" style="font-weight:700;margin-top:12px">${w.pct}% · ${w.pct > 95 ? t('wbWarn') : t('wbOk')}</p>
        <p class="small mut">${L('Passengers 80 kg each with hand luggage (children 35 kg), real bag weights from bag drop plus an estimate for bags not yet dropped, trip fuel plus 45 minutes reserve.', 'Пассажир — 80 кг с ручной кладью (ребёнок — 35 кг), реальный вес сданного багажа плюс оценка ещё не сданного, топливо на рейс плюс резерв на 45 минут.', 'Жолаушы қол жүгімен 80 кг (бала 35 кг), тапсырылған багаждың нақты салмағы және әлі тапсырылмағанның бағасы, рейске отын және 45 минуттық резерв.')}</p></div>`; }
    if (tab === 'control') body = `<div class="card"><h2>${t('control')}</h2><div class="grid g3">
        <div class="field"><label>${t('status')}</label><select id="cs">${['scheduled', 'checkin', 'boarding', 'departed', 'arrived', 'delayed', 'cancelled'].map(s => `<option value="${s}" ${s === F.status ? 'selected' : ''}>${t('fs_' + s)}</option>`).join('')}</select></div>
        <div class="field"><label>${t('delay')}</label><input id="cd" type="number" min="0" step="5" value="${F.delay_min}"></div>
        <div class="field"><label>${t('delayReason')}</label><select id="cr"><option value="">—</option>${['weather', 'late_arrival', 'technical', 'atc', 'airport', 'crew', 'catering'].map(r => `<option value="${r}" ${r === F.delay_reason ? 'selected' : ''}>${t('dr_' + r)}</option>`).join('')}</select></div>
        <div class="field"><label>${t('gateL')}</label><input id="cg" value="${esc(F.gate || '')}" maxlength="4"></div></div>
        <button class="btn" id="csave" style="margin-top:14px">${t('saveNotify')}</button><p class="small mut">${d.notified} ${t('notified')}</p></div>`;
    const stIdx = st.now - 1;
    v.innerHTML = `<a href="#/board" class="small">← ${t('board')}</a>
      <div class="fhead"><div><div class="fno">${F.flight_no} <span class="badge ${['delayed', 'cancelled'].includes(F.status) || F.delay_min >= 15 ? 'b-warn' : 'b-ok'}">${t('fs_' + F.status)}${F.delay_min >= 15 ? ' +' + F.delay_min + ' ' + t('minS') : ''}</span></div>
        <h1>${esc(F.origin_city)} → ${esc(F.dest_city)}</h1><div class="mut">${day(F.dep_at)} · ${hm(F.dep_at)}–${hm(F.arr_at)} · ${t('gateL')} ${F.gate || '—'} · ${F.aircraft}${d.aircraft ? ' ' + d.aircraft.reg : ''}${F.delay_reason ? ' · ' + t('dr_' + F.delay_reason) : ''}</div></div></div>
      <div class="stages">${st.list.map((s, i) => `<div class="stg ${i < stIdx ? 'done' : i === stIdx ? 'now' : ''}"><i></i><b>${t('st_' + s.key)}</b><span>${hm(s.at)}</span></div>`).join('')}</div>
      <div class="tabs">${tabs.map(k => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${t(k === 'passengers' ? 'passengers' : k)}</button>`).join('')}</div>${body}`;
    $$('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; history.replaceState(null, '', `#/fl/${id}/${tab}`); draw(); });
    if (tab === 'passengers') paxTable();
    $$('[data-sw]').forEach(b => b.onclick = async () => { try { const r = await api('crew_swap', { flight_id: F.id, crew_id: +b.dataset.sw }); toast(`✓ ${r.new} · ${r.hours} h`); d = await api('flight_card', { id: F.id }); draw(); } catch (e) { toast(e.message, 1); } });
    const cs = $('#csave'); if (cs) cs.onclick = async () => {
      try { const r = await api('set_flight', { id: F.id, status: $('#cs').value, delay_min: +$('#cd').value, delay_reason: $('#cr').value, gate: $('#cg').value }); toast(`✓ ${r.notified} ${t('notified')}`); d = await api('flight_card', { id: F.id }); draw(); }
      catch (e) { toast(e.message, 1); } };
  };
  const paxTable = () => {
    const qv = ($('#pq') && $('#pq').value || '').toUpperCase();
    const flow = ['paid', 'checked_in', 'boarded'];
    $('#pxb').innerHTML = d.pax.filter(p => !qv || p.code.includes(qv) || p.name.toUpperCase().includes(qv) || (p.seat || '').includes(qv)).map(p => { const nx = flow[flow.indexOf(p.status) + 1];
      return `<tr><td><b>${p.seat}</b></td><td>${esc(p.name)}<div class="small mut">${p.code} · ${t('fr_' + p.fare_type)} · ${t('ch_' + p.channel)}${p.special_meal ? ' · 🍽 ' + t('sm_' + p.special_meal) : ''}${p.pax_type === 'child' ? ' · 👶' : ''}</div></td><td>${stBadge(p.status)}</td>
        <td class="r">${nx ? `<button class="btn sm" data-nx="${p.id}" data-to="${nx}">${nx === 'checked_in' ? t('doCheckin') : t('doBoard')}</button>` : ''}</td></tr>`; }).join('');
    $('#pq').oninput = paxTable;
    $$('[data-nx]').forEach(b => b.onclick = async () => { try { await api('set_order', { id: +b.dataset.nx, status: b.dataset.to }); const p = d.pax.find(x => x.id == b.dataset.nx); p.status = b.dataset.to; paxTable(); } catch (e) { toast(e.message, 1); } });
  };
  draw();
}
const thumbI = (icon, kind) => `<span class="th">${window.ART ? ART(icon, kind) : ''}</span>`;
function econBox(e) {
  const row2 = (k, n, neg) => `<div class="sumline small"><span>${t(k)}</span><span class="num">${neg ? '−' : ''}${money(n)}</span></div>`;
  return `${row2('revenueL', e.revenue)}${row2('fuelC', e.fuel, 1)}${row2('crewC', e.crew, 1)}${row2('feesC', e.fees, 1)}${row2('leaseC', e.lease, 1)}${row2('otherC', e.other, 1)}
    <div class="sumline tot"><span>${t('profitL')}</span><span class="${e.profit >= 0 ? 'ok-t' : 'bad-t'}">${e.profit >= 0 ? '' : '−'}${money(Math.abs(e.profit))} · ${e.margin}%</span></div>
    <div class="small mut">${t('co2')}: <b>${e.co2_pax} ${t('kg')}</b> · ${L('fuel at', 'топливо по', 'отын бағасы')} $0.92/${t('kg')}</div>`;
}
function miniMap(d) {
  // top view of the cabin: nose on the left, rows run left to right, seat letters from F (top) to A (bottom)
  const ss = d.seat_status, rows = {}; d.seats.forEach(s => (rows[parseInt(s)] = rows[parseInt(s)] || []).push(s));
  const nums = Object.keys(rows).map(Number).sort((a, b) => a - b);
  const letters = [...new Set(d.seats.map(s => s.replace(/\d+/, '')))].sort().reverse();
  const half = Math.ceil(letters.length / 2);
  const col = r => `<div class="hmc ${r <= d.biz_rows ? 'biz' : ''}"><span class="hmn">${r}</span>${letters.map((l, i) => (i === half ? '<span class="hma"></span>' : '') + (rows[r].includes(r + l) ? `<span class="mms s-${ss[r + l] || 'free'}" title="${r + l}"></span>` : '<span class="mms none"></span>')).join('')}</div>`;
  return `<div class="hmap"><div class="hmnose"></div><div class="hmlet"><span class="hmn"></span>${letters.map((l, i) => (i === half ? '<span class="hma"></span>' : '') + `<span>${l}</span>`).join('')}</div>${nums.map(col).join('')}<div class="hmtail"></div></div>`;
}
/* ---------------- gate and check-in desk ---------------- */
async function vGate(v) {
  v.innerHTML = `<h1>${t('gate')}</h1><p class="mut">${L('Find the passenger by booking code, surname or boarding-pass QR code.', 'Найдите пассажира по коду брони, фамилии или QR-коду посадочного талона.', 'Жолаушыны брондау коды, тегі немесе отырғызу талонының QR-коды бойынша табыңыз.')}</p>
    <div class="gatebox"><input id="gq" placeholder="${t('findPax')}" autocomplete="off" autofocus><button class="btn gold" id="gscan">▣ ${t('scanQR')}</button></div>
    <div id="cam"></div><div id="gres"></div>`;
  let timer = 0;
  const search = async qv => {
    const r = await api('pax_find', { q: qv });
    if (!$('#gres')) return;
    $('#gres').innerHTML = r.pax.map(p => `<div class="card paxcard">
      <div class="row"><div><div class="pc-name">${esc(p.name)}</div><div class="mut">${p.code} · ${p.flight_no} ${p.origin}→${p.dest} · ${hm(p.dep_at)} · ${t('gateL')} ${p.gate || '—'}</div></div><span class="sp"></span><div class="pc-seat"><small>${t('seat')}</small><b>${p.seat}</b></div></div>
      <div class="row" style="margin:10px 0">${stBadge(p.status)}<span class="badge b-mut">${t('fr_' + p.fare_type)}</span><span class="badge b-mut">${t('allowance')}: ${p.allow_pcs} × ${p.allow_kg} ${t('kg')}</span>${p.special_meal ? `<span class="badge b-gold">${t('sm_' + p.special_meal)}</span>` : ''}${p.bags ? `<span class="badge b-ok">🧳 ${p.bags}</span>` : ''}</div>
      <div class="row" style="gap:8px">${p.status === 'paid' ? `<button class="btn big ok" data-go="${p.id}" data-to="checked_in">✓ ${t('doCheckin')}</button>` : ''}${p.status === 'checked_in' ? `<button class="btn big go" data-go="${p.id}" data-to="boarded">✈ ${t('doBoard')}</button>` : ''}
        ${['paid', 'checked_in'].includes(p.status) ? `<button class="btn big line" data-bd="${p.id}" data-pcs="${p.allow_pcs}" data-kg="${p.allow_kg}">🧳 ${t('bagDrop')}</button>` : ''}<a class="btn line" href="#/fl/${p.flight_id}/passengers">${t('openCard')}</a></div><div class="bdz" id="bd${p.id}"></div></div>`).join('') || (qv ? `<div class="card empty">${t('none')}</div>` : '');
    $$('[data-go]').forEach(b => b.onclick = async () => { try { await api('set_order', { id: +b.dataset.go, status: b.dataset.to }); toast('✓ ' + t('st_' + b.dataset.to)); search(qv); } catch (e) { toast(e.message, 1); } });
    $$('[data-bd]').forEach(b => b.onclick = () => bagDrop(+b.dataset.bd, +b.dataset.pcs, +b.dataset.kg, () => search(qv)));
  };
  $('#gq').oninput = e => { clearTimeout(timer); const qv = e.target.value.trim(); timer = setTimeout(() => qv.length >= 2 ? search(qv) : ($('#gres').innerHTML = ''), 250); };
  $('#gscan').onclick = () => scanQR(code => { $('#gq').value = code; search(code); });
}
function bagDrop(oid, pcs, kg, done) {
  const z = $('#bd' + oid); let n = Math.max(1, pcs);
  const draw = () => {
    z.innerHTML = `<div class="bdrop"><div class="small mut">${t('allowance')}: ${pcs} × ${kg} ${t('kg')} · ${L('extra piece 12 000 ₸, each kg over 1 500 ₸, max 32 kg', 'доп. место 12 000 ₸, каждый кг сверх нормы 1 500 ₸, максимум 32 кг', 'қосымша орын 12 000 ₸, нормадан тыс әр кг 1 500 ₸, ең көбі 32 кг')}</div>
      <div class="row" style="gap:8px;margin:8px 0">${Array.from({ length: n }, (_, i) => `<label class="wt"><span>🧳 ${i + 1}</span><input type="number" min="1" max="32" data-w="${i}" placeholder="${t('weightKg')}"></label>`).join('')}<button class="btn sm line" id="ab${oid}">${t('addBag')}</button></div>
      <button class="btn" id="db${oid}">${t('dropBags')}</button><div id="tg${oid}"></div></div>`;
    $('#ab' + oid).onclick = () => { n++; draw(); };
    $('#db' + oid).onclick = async () => {
      const weights = $$('[data-w]', z).map(i => +i.value).filter(Boolean);
      try { const r = await api('bag_drop', { order_id: oid, weights });
        $('#tg' + oid).innerHTML = `<div class="tags">${r.tags.map((tg, i) => `<div class="btag"><small>SKYOPS · ${t('bagTag')}</small><b>${tg}</b><span>${weights[i]} ${t('kg')}</span><div class="bar"></div></div>`).join('')}</div>
          ${r.fee ? `<p class="bad-t"><b>${t('fee')}: ${money(r.fee)}</b> · ${r.notes.map(n => `🧳 ${n.bag}: ` + (n.k === 'extra' ? L('extra piece 12 000 ₸', 'доп. место 12 000 ₸', 'қосымша орын 12 000 ₸') : `+${n.kg} ${t('kg')} ${L('over the limit', 'сверх нормы', 'нормадан артық')}`)).join(' · ')}</p>` : `<p class="ok-t">✓ ${t('wbOk')}</p>`}`;
        setTimeout(() => $('#gres') && done(), 4000); } catch (e) { toast(e.message, 1); } };
  };
  draw();
}
// camera scanner for boarding-pass QR codes (works on the hosted site; falls back to typing)
async function scanQR(onCode) {
  const box = $('#cam');
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast(t('noCamera'), 1); return; }
  try {
    if (!window.jsQR) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'jsqr.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    box.innerHTML = '<div class="camwrap"><video playsinline muted></video><i></i><button class="btn sm line" id="camx">✕</button></div>';
    const vid = $('video', box); vid.srcObject = stream; await vid.play();
    const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
    let on = true; const stop = () => { on = false; stream.getTracks().forEach(tr => tr.stop()); box.innerHTML = ''; };
    $('#camx').onclick = stop;
    const tick = () => { if (!on) return; if (vid.readyState >= 2) { cv.width = vid.videoWidth; cv.height = vid.videoHeight; cx.drawImage(vid, 0, 0); const img = cx.getImageData(0, 0, cv.width, cv.height); const r = jsQR(img.data, img.width, img.height);
      if (r && r.data) { const m = r.data.match(/([A-Z0-9]{6})\s*$/); if (m) { stop(); onCode(m[1]); return; } } } requestAnimationFrame(tick); };
    tick();
  } catch (e) { box.innerHTML = ''; toast(t('noCamera'), 1); $('#gq') && $('#gq').focus(); }
}

/* ---------------- on board: deliveries and trolley ---------------- */
async function vCabin(v, id) {
  if (!id) {
    const d = await api('cabin', {});
    v.innerHTML = `<h1>${t('cabin')}</h1><p class="mut">${t('pickFlight')}</p><div class="pgrid fl-pick">${d.flights.map(f => `<a class="card pickf" href="#/cabin/${f.id}"><b>${f.flight_no}</b><span>${f.origin} → ${f.dest}</span><span class="small mut">${hm(f.dep_at)} · ${t('fs_' + f.status)} · ${f.aircraft}</span></a>`).join('')}</div>`;
    return;
  }
  const d = await api('cabin', { id: +id });
  const F = d.flight, bySeat = {};
  d.items.forEach(x => (bySeat[x.seat] = bySeat[x.seat] || []).push(x));
  const sp = {}; d.special.forEach(x => sp[x.seat] = x);
  Object.keys(sp).forEach(s => bySeat[s] = bySeat[s] || []);
  const seatsSorted = Object.keys(bySeat).sort((a, b) => parseInt(a) - parseInt(b) || a.localeCompare(b));
  const left = d.items.filter(x => !+x.delivered).length;
  v.innerHTML = `<a href="#/cabin" class="small">← ${t('cabin')}</a><div class="row"><div><h1>${F.flight_no} · ${F.origin} → ${F.dest}</h1><p class="mut">${hm(F.dep_at)} · ${left} ${t('toDeliver')}</p></div></div>
    <div class="grid" style="grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)" id="cbg"><div class="card"><h2>${L('By seat', 'По местам', 'Орын бойынша')}</h2>
      ${seatsSorted.map(s => `<div class="seatrow2"><div class="sr-seat">${s}</div><div class="sp">${sp[s] ? `<span class="badge b-gold">🍽 ${t('sm_' + sp[s].special_meal)}</span> ` : ''}<span class="small mut">${esc((bySeat[s][0] || sp[s]).name)}</span>
        ${bySeat[s].map(x => `<label class="dl ${+x.delivered ? 'done' : ''}"><input type="checkbox" data-dv="${x.id}" ${+x.delivered ? 'checked' : ''}>${thumbI(x.icon, x.kind)}<span>${esc(L(x.pname, x.name_ru, KK_NAMES[x.sku] || x.name_ru))} × ${x.qty}${+x.price ? '' : ' · ' + t('included')}</span></label>`).join('')}</div></div>`).join('') || `<p class="mut">${t('none')}</p>`}</div>
    <div class="card"><h2>${t('trolley')}</h2>${d.trolley.length ? `<p class="small mut">${d.trolley.reduce((a, x) => a + x.sold, 0)} ${t('soldL')} · ${money(d.trolley.reduce((a, x) => a + x.sold * x.price, 0))}</p><div class="trol">${d.trolley.map(x => { const left = x.loaded - x.sold - x.returned;
        return `<div class="tri ${left ? '' : 'off'}">${thumbI(x.icon, x.kind)}<b>${esc(pname(x))}</b><span class="small mut">${money(x.price)}</span><span class="small"><b>${left}</b> / ${x.loaded}${x.sold ? ` · ${t('soldL')} ${x.sold}` : ''}</span>${left ? `<button class="btn sm" data-sell="${x.product_id}">${t('sellSeat')}</button>` : ''}</div>`; }).join('')}</div>
        <button class="btn line" id="tret" style="margin-top:10px;width:100%">↩ ${t('returnStock')}</button>` : `<p class="mut small">${L('Load a set of duty-free items for sale on board. What is not sold goes back to the warehouse after the flight.', 'Загрузите набор дьюти-фри для продажи на борту. Непроданное после рейса вернётся на склад.', 'Бортта сату үшін дьюти-фри жиынтығын жүктеңіз. Сатылмағаны рейстен кейін қоймаға қайтады.')}</p><button class="btn" id="tload" style="width:100%">${t('loadTrolley')}</button>`}</div></div>`;
  if (isMobile()) $('#cbg').style.gridTemplateColumns = '1fr';
  $$('[data-dv]').forEach(c => c.onchange = async () => { await api('deliver', { id: +c.dataset.dv }); c.closest('.dl').classList.toggle('done', c.checked); });
  const tl = $('#tload'); if (tl) tl.onclick = async () => { try { await api('trolley', { flight_id: F.id, op: 'load' }); route(); } catch (e) { toast(e.message, 1); } };
  const tr = $('#tret'); if (tr) tr.onclick = async () => { try { await api('trolley', { flight_id: F.id, op: 'return' }); toast('✓ ' + t('returnStock')); route(); } catch (e) { toast(e.message, 1); } };
  $$('[data-sell]').forEach(b => b.onclick = () => {
    b.outerHTML = `<span class="row" style="gap:4px"><input id="ss" placeholder="12A" style="width:70px" maxlength="4"><button class="btn sm ok" id="sok">✓</button></span>`;
    $('#ss').focus(); $('#sok').onclick = async () => { try { await api('trolley', { flight_id: F.id, op: 'sell', product_id: +b.dataset.sell, seat: $('#ss').value }); toast('✓'); route(); } catch (e) { toast(e.message, 1); } };
  });
}

/* ---------------- more: cases, fleet, crews ---------------- */
async function vMore(v) {
  const items = [['/cases', 'cases', 'crm'], ['/fleet', 'fleet', 'trips'], ['/crew', 'crew', 'customers'], ['/warehouse', 'warehouse', 'warehouse'], ['/customers', 'customers', 'customers'], ['/ops', 'ops', 'ops']];
  v.innerHTML = `<h1>${t('more')}</h1><div class="pgrid">${items.map(([p, k, ic]) => `<a class="card morecard" href="#${p}"><svg viewBox="0 0 24 24" fill="currentColor">${ICON[ic]}</svg><b>${t(k)}</b></a>`).join('')}</div>`;
}
async function vCases(v, st) {
  const d = await api('cases', { status: st || '' });
  const sum = Object.fromEntries(d.summary.map(x => [x.status, x.n]));
  v.innerHTML = `<h1>${t('cases')}</h1><div class="chips">${['', 'open', 'in_progress', 'resolved'].map(s => `<button data-cs="${s}" class="${(st || '') === s ? 'on' : ''}">${s ? t('c_' + s) : t('all')}${s ? ' · ' + (sum[s] || 0) : ''}</button>`).join('')}</div>
    ${d.cases.map(k => `<div class="card case"><div class="row"><span class="badge ${k.status === 'open' ? 'b-bad' : k.status === 'in_progress' ? 'b-warn' : 'b-ok'}">${t('c_' + k.status)}</span><b>${t('t_' + k.topic)}</b><span class="sp"></span><span class="small mut">#${k.id} · ${day(k.created_at)} ${hm(k.created_at)}</span></div>
      <p style="margin:8px 0">“${esc(k.message)}”</p><div class="small mut">${esc(k.name)} · ${esc(k.email)}${k.code ? ` · ${k.code} · ${k.flight_no}` : ''}</div>
      ${k.answer ? `<div class="ans">↪ ${esc(k.answer)}<div class="small mut">${esc(k.staff || '')}</div></div>` : ''}
      ${k.status !== 'resolved' ? `<div class="reply"><textarea data-ans="${k.id}" rows="2" placeholder="${t('answer')}"></textarea><div class="row"><label class="small">${t('giveMiles')} <input type="number" data-mi="${k.id}" min="0" step="500" value="0" style="width:100px"></label><span class="sp"></span>
        <button class="btn sm line" data-rp="${k.id}" data-st="in_progress">${t('c_in_progress')}</button><button class="btn sm ok" data-rp="${k.id}" data-st="resolved">✓ ${t('c_resolved')}</button></div></div>` : ''}</div>`).join('')}`;
  $$('[data-cs]').forEach(b => b.onclick = () => location.hash = '#/cases/' + b.dataset.cs);
  $$('[data-rp]').forEach(b => b.onclick = async () => { const id = b.dataset.rp; try { await api('case_reply', { id: +id, status: b.dataset.st, answer: $(`[data-ans="${id}"]`).value, miles: +$(`[data-mi="${id}"]`).value }); toast('✓ ' + t('sendAnswer')); route(); } catch (e) { toast(e.message, 1); } });
}
async function vFleet(v) {
  const d = await api('fleet', {});
  const types = [...new Set(d.fleet.map(a => a.type))];
  v.innerHTML = `<h1>${t('fleet')}</h1><div class="tiles">${types.map(tp => { const l = d.fleet.filter(a => a.type === tp); return `<div class="tile"><b class="num">${l.length}</b><span>${tp}</span></div>`; }).join('')}<div class="tile warn"><b class="num">${d.fleet.filter(a => a.status === 'maintenance').length}</b><span>${t('a_maintenance')}</span></div></div>
    <div class="card scroll"><table><thead><tr><th>${t('reg')}</th><th>${t('typeL')}</th><th class="r">${t('hoursT')}</th><th>${t('nextCheck')}</th><th class="r">${t('todayFl')}</th><th>${t('status')}</th><th></th></tr></thead><tbody>
    ${d.fleet.map(a => `<tr><td><b class="acreg sm">${a.reg}</b></td><td>${a.type}<div class="small mut">${t('built')} ${a.built_year} · ${a.base}</div></td><td class="r num">${(+a.hours).toLocaleString('ru-RU')}</td>
      <td style="min-width:150px"><div class="hrs"><span class="t"><i style="width:${Math.min(100, a.pct)}%" class="${a.pct > 95 ? 'bad' : a.pct > 85 ? 'warn' : ''}"></i></span><span class="small ${a.pct > 95 ? 'bad-t' : 'mut'}">${Math.max(0, a.left)} h</span></div></td>
      <td class="r num">${a.today}</td><td><span class="badge ${a.status === 'active' ? 'b-ok' : 'b-warn'}">${t('a_' + a.status)}</span></td>
      <td>${a.status === 'active' ? `<button class="btn sm line" data-mt="${a.id}">${t('toMaint')}</button>` : `<button class="btn sm ok" data-ac="${a.id}">${t('backService')}</button>`}</td></tr>`).join('')}</tbody></table></div>
    <p class="small mut">${L('A-check every 750 flight hours (Boeing 767: 600). When an aircraft goes to maintenance, its flights for the next 48 hours move to the least busy aircraft of the same type.', 'A-check каждые 750 часов налёта (Boeing 767 — 600). Когда борт уходит на ТО, его рейсы на 48 часов передаются наименее загруженному самолёту того же типа.', 'A-check әр 750 ұшу сағатында (Boeing 767 — 600). Ұшақ ТҚ-ға кеткенде, оның 48 сағаттық рейстері сол түрдегі ең бос ұшаққа беріледі.')}</p>`;
  $$('[data-mt]').forEach(b => b.onclick = async () => { const r = await api('fleet_set', { id: +b.dataset.mt, status: 'maintenance' }); toast(`✓ ${r.moved.length} ${t('moved')}${r.moved.length ? ': ' + r.moved.join(', ') : ''}`); route(); });
  $$('[data-ac]').forEach(b => b.onclick = async () => { await api('fleet_set', { id: +b.dataset.ac, status: 'active' }); toast('✓ ' + t('a_active')); route(); });
}
async function vCrew(v, arg) {
  const [role = '', base = ''] = (arg || '').split('/');
  const d = await api('crew', { role, base });
  const over = d.crew.filter(c => c.over);
  v.innerHTML = `<h1>${t('crew')}</h1><div class="chips">${['', ...roleOrder].map(r => `<button data-rl="${r}" class="${r === role ? 'on' : ''}">${r ? t('r_' + r) : t('all')}</button>`).join('')}${['', 'ALA', 'NQZ'].map(b => `<button data-bs="${b}" class="${b === base ? 'on' : ''}">${b || t('baseL')}</button>`).join('')}</div>
    ${over.length ? `<div class="card warnbox">⚠ ${over.length} · ${t('overLimit')}: ${over.slice(0, 6).map(c => esc(c.name)).join(', ')}</div>` : ''}
    <div class="card scroll"><table><thead><tr><th>${L('Name', 'Имя', 'Аты')}</th><th>${t('roleL')}</th><th>${t('baseL')}</th><th style="min-width:180px">${t('hours28')}</th><th class="r">${t('next7')}</th><th></th></tr></thead><tbody>
    ${d.crew.slice(0, 120).map(c => `<tr><td><b>${esc(c.name)}</b></td><td class="small">${t('r_' + c.role)}</td><td>${c.base}</td><td><div class="hrs"><span class="t"><i style="width:${Math.min(100, c.hours / d.limit * 100)}%" class="${c.over ? 'bad' : ''}"></i></span><span class="small ${c.over ? 'bad-t' : 'mut'}">${c.hours} / ${d.limit}</span></div></td><td class="r num">${c.next7}</td><td>${c.next7 ? `<button class="btn sm ${c.over ? 'gold' : 'line'}" data-rest="${c.id}">😴 ${t('giveRest')}</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
    <p class="small mut">${t('restNote')}</p>`;
  $$('[data-rl]').forEach(b => b.onclick = () => location.hash = `#/crew/${b.dataset.rl}/${base}`);
  $$('[data-rest]').forEach(b => b.onclick = async () => { const r = await api('crew_rest', { crew_id: +b.dataset.rest, days: 2 }); toast(`😴 ${r.moved.length} ${t('handedOver')}${r.left.length ? ' · ' + r.left.length + ' ' + t('noReserve') : ''}`); route(); });
  $$('[data-bs]').forEach(b => b.onclick = () => location.hash = `#/crew/${role}/${b.dataset.bs}`);
}

Object.assign(VIEWS, { '/board': vBoard, '/fl': vFlightCard, '/gate': vGate, '/cabin': vCabin, '/more': vMore, '/cases': vCases, '/fleet': vFleet, '/crew': vCrew });
Object.assign(GUARD, { '/board': ['staff', 'manager'], '/fl': ['staff', 'manager'], '/gate': ['staff', 'manager'], '/cabin': ['staff', 'manager'], '/more': ['staff', 'manager'], '/cases': ['staff', 'manager'], '/fleet': ['staff', 'manager'], '/crew': ['staff', 'manager'] });
MENUS.staff = [['/board', 'board'], ['/gate', 'gate'], ['/cabin', 'cabin'], ['/warehouse', 'warehouse'], ['/more', 'more']];
Object.assign(ICON, {
  board: '<path d="M3 4h18v12H3zm2 2v8h14V6zm-1 12h16v2H4z"/>', gate: '<path d="M4 4h4v16H4zm6 0h10v2H10zm0 14h10v2H10zm2-8h6l-2-2 1.4-1.4L21.8 11l-4.4 4.4L16 14l2-2h-6z"/>',
  cabin: '<path d="M7 3h3v9h6l3 9h-3l-2-6H8a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2z"/>', more: '<path d="M5 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>'
});
