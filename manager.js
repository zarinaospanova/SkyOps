/* SkyOps — manager workspace: control room with the live network map, KPI scorecard with targets,
   revenue and profit, price simulator, competitors, seasonal demand, delays, loyalty and churn,
   satisfaction, product sales, CO2 and the audit log. Uses helpers from app.js and staff.js. */
TX({
  controlRoom: ['Control room', 'Центр управления', 'Басқару орталығы'], revenueP: ['Revenue', 'Доходы', 'Табыс'], whatif: ['Price simulator', 'Симулятор цен', 'Баға симуляторы'],
  compete: ['Competitors', 'Конкуренты', 'Бәсекелестер'], demand: ['Seasonal demand', 'Сезонный спрос', 'Маусымдық сұраныс'], delaysP: ['Delays', 'Задержки', 'Кешігулер'],
  loyalty: ['Loyalty & churn', 'Лояльность и отток', 'Адалдық және кету'], sat: ['Reviews', 'Отзывы', 'Пікірлер'], products: ['Sales & baskets', 'Продажи и корзины', 'Сатылым және себет'],
  co2P: ['CO₂', 'CO₂', 'CO₂'], audit: ['Audit log', 'Журнал действий', 'Әрекеттер журналы'], segPromo: ['Segments & promos', 'Сегменты и промо', 'Сегменттер мен промо'], forecasts: ['Forecasts', 'Прогнозы', 'Болжамдар'],
  inAir: ['In the air now', 'Сейчас в воздухе', 'Қазір әуеде'], flightsToday: ['Flights today', 'Рейсов сегодня', 'Бүгінгі рейстер'], lateToday: ['Late (15+ min)', 'С задержкой 15+ мин', '15+ мин кешіккен'],
  cancelled: ['Cancelled', 'Отменено', 'Тоқтатылды'], paxToday: ['Passengers today', 'Пассажиров сегодня', 'Бүгінгі жолаушылар'], liveFeed: ['Live events', 'События', 'Оқиғалар'],
  colourBy: ['Routes coloured by', 'Цвет маршрутов', 'Бағыт түсі'], byMargin: ['profit margin', 'маржа', 'маржа'], byTraffic: ['traffic', 'пассажиропоток', 'жолаушы ағыны'],
  loss: ['loss', 'убыток', 'шығын'], thin: ['0–8%', '0–8%', '0–8%'], good: ['8%+', '8%+', '8%+'],
  ev_sale: ['Ticket sold', 'Продажа билета', 'Билет сатылды'], ev_delay: ['Delay', 'Задержка', 'Кешігу'], ev_case: ['New case', 'Новое обращение', 'Жаңа өтініш'], ev_stock: ['Low stock', 'Мало на складе', 'Қоймада аз'],
  ev_status: ['Flight status', 'Статус рейса', 'Рейс күйі'], ev_gate: ['Gate change', 'Смена выхода', 'Шығу ауысты'], ev_bag_drop: ['Bag drop', 'Сдача багажа', 'Багаж тапсыру'], ev_crew: ['Crew change', 'Замена экипажа', 'Экипаж ауысты'],
  ev_fleet: ['Fleet', 'Парк', 'Парк'], ev_trolley: ['Trolley', 'Тележка', 'Арба'], ev_fare: ['Fare change', 'Изменение цены', 'Баға өзгерді'], ev_fare_change: ['Fare change', 'Изменение цены', 'Баға өзгерді'], ev_churn_offer: ['Win-back offer', 'Предложение для удержания', 'Ұстап қалу ұсынысы'],
  ev_promo: ['Promo', 'Промо', 'Промо'], ev_reorder: ['Reorder', 'Дозаказ', 'Қайта тапсырыс'], ev_receive: ['Delivery received', 'Поставка принята', 'Жеткізілім қабылданды'], ev_login: ['Login', 'Вход', 'Кіру'],
  scorecard: ['Targets', 'Цели', 'Мақсаттар'], target: ['target', 'цель', 'мақсат'], prevP: ['before', 'было', 'бұрын'],
  k_ontime: ['On-time departures', 'Вылеты вовремя', 'Уақытында ұшу'], k_lf: ['Load factor', 'Загрузка рейсов', 'Рейс толымдылығы'], k_margin: ['Operating margin', 'Операционная маржа', 'Операциялық маржа'],
  k_revenue: ['Revenue (all flights)', 'Выручка (все рейсы)', 'Түсім (барлық рейс)'], k_anc: ['Extras per online order', 'Допродажи на онлайн-заказ', 'Онлайн тапсырысқа қосымша'], k_rating: ['Passenger rating', 'Оценка пассажиров', 'Жолаушы бағасы'],
  k_complaints: ['Complaints per 100 pax', 'Жалоб на 100 пассажиров', '100 жолаушыға шағым'], k_co2: ['CO₂ per passenger', 'CO₂ на пассажира', 'Жолаушыға CO₂'],
  d_ontime: ['Add reserve crews and an aircraft on the evening Almaty wave', 'Добавить резервные экипажи и самолёт на вечернюю волну в Алматы', 'Алматыдағы кешкі толқынға резерв экипаж бен ұшақ қосу'],
  d_lf: ['Cut fares or frequency on weak routes, raise fares on full ones', 'Снизить цену или частоту на слабых маршрутах, поднять на полных', 'Әлсіз бағыттарда бағаны не жиілікті азайту, толықтарда көтеру'],
  d_margin: ['Decide which routes to grow and which to cut', 'Решить, какие маршруты развивать, а какие сокращать', 'Қай бағытты дамыту, қайсысын қысқарту керегін шешу'],
  d_revenue: ['Compared with the seasonal target: adjust promos and capacity', 'Сравнение с сезонной целью: поправить промо и ёмкость', 'Маусымдық мақсатпен салыстыру: промо мен сыйымдылықты түзету'],
  d_anc: ['Offer meals and duty-free together with the ticket', 'Предлагать еду и дьюти-фри вместе с билетом', 'Тамақ пен дьюти-фриді билетпен бірге ұсыну'],
  d_rating: ['Fix the most criticised topic first', 'Сначала исправить самую критикуемую тему', 'Алдымен ең көп сынға ұшыраған тақырыпты түзету'],
  d_complaints: ['Answer cases within 24 h and train ground staff', 'Отвечать на обращения за 24 ч и обучить наземный персонал', 'Өтініштерге 24 сағатта жауап беру, жер персоналын оқыту'],
  d_co2: ['Put the most efficient aircraft on the longest routes', 'Ставить самые экономичные самолёты на дальние маршруты', 'Ең үнемді ұшақтарды алыс бағыттарға қою'],
  open: ['Open', 'Открыть', 'Ашу'], byCountry: ['By country', 'По странам', 'Елдер бойынша'], topRoutes: ['Most profitable routes', 'Самые прибыльные маршруты', 'Ең пайдалы бағыттар'],
  worstRoutes: ['Loss-making routes', 'Убыточные маршруты', 'Шығынды бағыттар'], profitDay: ['Revenue and profit by day', 'Выручка и прибыль по дням', 'Күндер бойынша түсім мен пайда'],
  ancPax: ['Extras per online order', 'Допродажи на онлайн-заказ', 'Онлайн тапсырысқа қосымша'], buyShare: ['buy extras', 'покупают допы', 'қосымша алады'], fareMix: ['Fare mix', 'Тарифы', 'Тарифтер'],
  route: ['Route', 'Маршрут', 'Бағыт'], marginL: ['Margin', 'Маржа', 'Маржа'], paxL: ['Passengers', 'Пассажиры', 'Жолаушылар'], flightsL: ['Flights', 'Рейсы', 'Рейстер'],
  priceChange: ['Price change', 'Изменение цены', 'Бағаның өзгеруі'], next14: ['next 14 days', 'ближайшие 14 дней', 'алдағы 14 күн'], now2: ['Now', 'Сейчас', 'Қазір'], after: ['After', 'После', 'Кейін'],
  applyFare: ['Apply to these flights', 'Применить к этим рейсам', 'Осы рейстерге қолдану'], elastic: ['Price sensitivity', 'Чувствительность к цене', 'Бағаға сезімталдық'],
  ourFare: ['Our fare', 'Наша цена', 'Біздің баға'], gap: ['Gap to cheapest', 'Разница с дешёвым', 'Арзанмен айырма'], perWeek: ['flights/week', 'рейсов/нед', 'рейс/апта'],
  adv_lower: ['Lower the price', 'Снизить цену', 'Бағаны түсіру'], adv_raise: ['Raise the price', 'Поднять цену', 'Бағаны көтеру'], adv_hold: ['Hold', 'Оставить', 'Қалдыру'],
  history: ['History', 'История', 'Тарих'], forecastL: ['Forecast', 'Прогноз', 'Болжам'], extraCap: ['Extra capacity needed', 'Нужно доп. ёмкости', 'Қосымша сыйымдылық керек'],
  h_newyear: ['New Year', 'Новый год', 'Жаңа жыл'], h_nauryz: ['Nauryz', 'Наурыз', 'Наурыз'], h_summer: ['Summer holidays', 'Летние каникулы', 'Жазғы демалыс'],
  byReason: ['Delays by reason', 'Задержки по причинам', 'Себептер бойынша кешігулер'], worstFl: ['Flights with the longest delays', 'Рейсы с самыми большими задержками', 'Ең көп кешігетін рейстер'],
  byHour: ['Share late by departure hour', 'Доля задержек по часу вылета', 'Ұшу сағаты бойынша кешігу үлесі'], riskTom: ['AI: delay risk tomorrow', 'ИИ: риск задержки завтра', 'ЖИ: ертеңгі кешігу қаупі'],
  reserveCrew: ['Reserve crews to keep on standby', 'Резервные экипажи на дежурство', 'Кезекшілікке резерв экипаж'], expectedLate: ['expected late flights', 'ожидаемых задержек', 'күтілетін кешігу'],
  delayCost: ['Estimated cost of delays', 'Оценка потерь от задержек', 'Кешігу шығынының бағасы'], tiers: ['Loyalty tiers (miles in 12 months)', 'Уровни лояльности (мили за 12 мес.)', 'Адалдық деңгейлері (12 айдағы миль)'],
  tier_blue: ['Blue', 'Blue', 'Blue'], tier_silver: ['Silver', 'Silver', 'Silver'], tier_gold: ['Gold', 'Gold', 'Gold'], tier_platinum: ['Platinum', 'Platinum', 'Platinum'],
  liability: ['Miles not yet spent', 'Непотраченные мили', 'Жұмсалмаған мильдер'], churnT: ['AI: customers likely to leave', 'ИИ: клиенты, которые могут уйти', 'ЖИ: кетуі мүмкін клиенттер'],
  riskL: ['Risk', 'Риск', 'Қауіп'], whyL: ['Why', 'Почему', 'Неге'], offerL: ['Offer', 'Предложение', 'Ұсыныс'], sendOffers: ['Send offers to selected', 'Отправить предложения выбранным', 'Таңдалғандарға ұсыныс жіберу'],
  w_overdue: ['overdue for a trip', 'давно не летал', 'көптен ұшпады'], w_delays: ['long delays', 'долгие задержки', 'ұзақ кешігу'], w_complaint: ['complaint', 'жалоба', 'шағым'], w_low_rating: ['low rating', 'низкая оценка', 'төмен баға'],
  of_miles: ['3 000 miles', '3 000 миль', '3 000 миль'], of_discount: ['−15% next trip', '−15% на поездку', 'келесі сапарға −15%'], of_bag: ['Free extra bag', 'Бесплатное место багажа', 'Тегін багаж орны'], of_upgrade: ['Business upgrade', 'Повышение до бизнеса', 'Бизнеске көтеру'],
  repeaters: ['repeat customers', 'повторных клиентов', 'қайталама клиент'], highRisk: ['high risk', 'высокий риск', 'жоғары қауіп'], sentL: ['Sent', 'Отправлено', 'Жіберілді'],
  nps: ['Net promoter score', 'Индекс NPS', 'NPS индексі'], topicsT: ['AI: what reviews talk about', 'ИИ: о чём пишут в отзывах', 'ЖИ: пікірлер не туралы'], negShare: ['negative', 'негатив', 'жағымсыз'],
  tp_food: ['Food', 'Еда', 'Тамақ'], tp_delay: ['Delays', 'Задержки', 'Кешігу'], tp_crew: ['Crew', 'Экипаж', 'Экипаж'], tp_seat: ['Seats', 'Кресла', 'Орындықтар'], tp_baggage: ['Baggage', 'Багаж', 'Багаж'],
  tp_price: ['Price', 'Цена', 'Баға'], tp_clean: ['Cleanliness', 'Чистота', 'Тазалық'], tp_info: ['Information', 'Информирование', 'Ақпарат'], ratingByMonth: ['Rating by month', 'Оценка по месяцам', 'Айлар бойынша баға'],
  recentRev: ['Latest reviews', 'Последние отзывы', 'Соңғы пікірлер'], togetherT: ['AI: frequently bought together', 'ИИ: часто покупают вместе', 'ЖИ: жиі бірге алады'], confidence: ['of buyers also take', 'покупателей берут и', 'сатып алушы бірге алады'],
  salesT: ['Sales and margin', 'Продажи и маржа', 'Сатылым және маржа'], soldQ: ['Sold', 'Продано', 'Сатылды'], co2Type: ['Grams of CO₂ per passenger-km, by aircraft', 'Граммы CO₂ на пассажиро-км по типам', 'Ұшақ түрі бойынша жолаушы-км-ге CO₂ граммы'],
  co2Month: ['CO₂ by month', 'CO₂ по месяцам', 'Айлар бойынша CO₂'], tonnes: ['t', 'т', 'т'], whoL: ['Who', 'Кто', 'Кім'], whatL: ['What', 'Что', 'Не'], whenL: ['When', 'Когда', 'Қашан']
});
const GROUPS = {
  rev: [['/revenue', 'revenueP'], ['/whatif', 'whatif'], ['/compete', 'compete'], ['/demand', 'demand']],
  cust: [['/crm', 'segPromo'], ['/loyalty', 'loyalty'], ['/sat', 'sat'], ['/products', 'products']],
  ai: [['/ai', 'forecasts'], ['/delays', 'delaysP']]
};
const subnav = g => { const cur = '/' + (location.hash.split('/')[1] || ''); return `<div class="subnav">${GROUPS[g].map(([p, k]) => `<a href="#${p}" class="${p === cur ? 'on' : ''}">${t(k)}</a>`).join('')}</div>`; };
const pct = n => (n > 0 ? '+' : '') + n + '%';
const mcol = m => m < 0 ? 'var(--bad)' : m < 8 ? 'var(--warn)' : 'var(--ok)';
const daysSeg = (days, base) => `<div class="seg">${[7, 30, 90].map(n => `<button data-days="${n}" class="${n === days ? 'on' : ''}">${n} ${t('days')}</button>`).join('')}</div>`;
const bindDays = base => $$('[data-days]').forEach(b => b.onclick = () => location.hash = `#${base}/${b.dataset.days}`);
// simple line chart with up to three series (values already in display units)
function lineSVG(labels, series, h = 190, fmt = x => x, zero = true) {
  const W = 640, P = 34, all = series.flatMap(s => s.v).filter(x => x != null), mx0 = Math.max(...all, 1), mn0 = zero ? Math.min(0, ...all) : Math.min(...all);
  const pad = zero ? 0 : (mx0 - mn0) * .25 || .2, mx = mx0 + pad, mn = mn0 - pad;
  const x = i => P + i * (W - P - 8) / Math.max(1, labels.length - 1), y = v => 10 + (h - 34) * (1 - (v - mn) / (mx - mn || 1));
  const grid = [0, .5, 1].map(f => { const v = mn + (mx - mn) * f; return `<line x1="${P}" x2="${W}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${P - 6}" y="${y(v) + 4}" class="ax" text-anchor="end">${fmt(v)}</text>`; }).join('');
  const step = Math.ceil(labels.length / 8);
  const lab = labels.map((l, i) => i % step === 0 || i === labels.length - 1 ? `<text x="${x(i)}" y="${h - 6}" class="ax" text-anchor="middle">${l}</text>` : '').join('');
  const lines = series.map(s => { const pts = s.v.map((v, i) => v == null ? null : `${x(i).toFixed(1)},${y(v).toFixed(1)}`).filter(Boolean);
    return `<polyline points="${pts.join(' ')}" fill="none" stroke="${s.c}" stroke-width="2.2" ${s.dash ? 'stroke-dasharray="5 4"' : ''} stroke-linejoin="round"/>` + (s.area ? `<polygon points="${pts[0].split(',')[0]},${y(mn)} ${pts.join(' ')} ${pts[pts.length - 1].split(',')[0]},${y(mn)}" fill="${s.c}" opacity=".12"/>` : ''); }).join('');
  return `<svg viewBox="0 0 ${W} ${h}" class="chart">${grid}${lines}${lab}</svg>` + (series.length > 1 ? `<div class="legend">${series.map(s => `<span><i style="background:${s.c}"></i>${s.n}</span>`).join('')}</div>` : '');
}

/* ---------------- control room ---------------- */
const proj = (lon, lat) => [(lon - WORLD.L0) * WORLD.k, (WORLD.A1 - lat) * WORLD.k * WORLD.sy];
function arc(a, b) { // gentle curve between two airports
  const [x1, y1] = proj(a.lon, a.lat), [x2, y2] = proj(b.lon, b.lat), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, bend = Math.min(60, l * .18);
  return { x1, y1, x2, y2, cx: mx + dy / l * bend, cy: my - dx / l * bend };
}
const onArc = (c, p) => { const q = 1 - p; return [q * q * c.x1 + 2 * q * p * c.cx + p * p * c.x2, q * q * c.y1 + 2 * q * p * c.cy + p * p * c.y2, Math.atan2(2 * q * (c.cy - c.y1) + 2 * p * (c.y2 - c.cy), 2 * q * (c.cx - c.x1) + 2 * p * (c.x2 - c.cx)) * 180 / Math.PI]; };
const PLANE = '<path d="M0,-9 L1.6,-3 L9,1.5 L9,3 L1.6,1.2 L1.2,6.5 L3.6,8.2 L3.6,9.4 L0,8.4 L-3.6,9.4 L-3.6,8.2 L-1.2,6.5 L-1.6,1.2 L-9,3 L-9,1.5 L-1.6,-3 Z"/>';
async function vControl(v) {
  const [d, k] = await Promise.all([api('control'), api('kpis', { days: 7 })]);
  syncClock(d.now);
  const A = Object.fromEntries(d.airports.map(a => [a.code, a]));
  let mode = 'margin';
  const maxPax = Math.max(...d.routes.map(r => r.pax), 1);
  const routeSVG = () => d.routes.map(r => { const c = arc(A[r.origin], A[r.dest]);
    const col = mode === 'margin' ? mcol(r.margin) : 'var(--gold)', w = mode === 'margin' ? 1.4 : 0.6 + 4 * r.pax / maxPax;
    return `<path d="M${c.x1},${c.y1} Q${c.cx},${c.cy} ${c.x2},${c.y2}" stroke="${col}" stroke-width="${w.toFixed(1)}" class="rt" data-rt="${r.origin}-${r.dest}"><title>${r.origin}→${r.dest} · ${r.margin}% · ${r.pax.toLocaleString('ru-RU')} ${t('paxL').toLowerCase()}</title></path>`; }).join('');
  const used = new Set(d.routes.flatMap(r => [r.origin, r.dest]));
  const apSVG = d.airports.filter(a => used.has(a.code)).map(a => { const [x, y] = proj(a.lon, a.lat), hub = a.code === 'ALA' || a.code === 'NQZ';
    return `<g class="ap ${hub ? 'hub' : ''}" transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><circle r="${hub ? 5 : 2.6}"/>${hub || a.country !== 'Kazakhstan' ? `<text x="6" y="-5">${hub ? a.city : a.code}</text>` : ''}</g>`; }).join('');
  const lt = k.kpis.slice(0, 4);
  v.innerHTML = `<div class="row"><div><h1>${t('controlRoom')}</h1><p class="mut"><span class="live">${t('live')}</span> · <span id="clk"></span></p></div><span class="sp"></span>
      <div class="seg mini"><button data-mode="margin" class="on">${t('byMargin')}</button><button data-mode="traffic">${t('byTraffic')}</button></div></div>
    <div class="ctrl"><div><div class="card mapcard"><svg viewBox="0 0 1000 525" class="wmap" id="wmap"><path d="${WORLD.d}" class="land"/><path d="${WORLD.kz}" class="kz"/><g id="rts">${routeSVG()}</g>${apSVG}<g id="planes"></g></svg>
        <div class="maplegend" id="mlg"></div><div class="mtip" id="mtip"></div></div>
      <div class="card"><h3>${t('inAir')} · ${d.live.length}</h3><div class="livel">${d.live.map((f, i) => `<a href="#/fl/${f.id}" class="lf" data-li="${i}"><b>${f.flight_no}</b><span class="small">${f.origin} → ${f.dest}</span><span class="t"><i style="width:${Math.round(f.p * 100)}%"></i></span><span class="small mut">ETA ${hm(f.eta)}${+f.delay_min >= 15 ? ` <b class="warn-t">+${f.delay_min}</b>` : ''}</span></a>`).join('')}</div></div></div>
      <div class="side"><div class="tiles t2">
        <div class="tile go"><b class="num">${d.live.length}</b><span>${t('inAir')}</span></div><div class="tile"><b class="num">${d.today.n}</b><span>${t('flightsToday')}</span></div>
        <div class="tile ${+d.today.late ? 'warn' : ''}"><b class="num">${d.today.late}</b><span>${t('lateToday')}</span></div><div class="tile ${+d.today.cx ? 'bad' : ''}"><b class="num">${d.today.cx}</b><span>${t('cancelled')}</span></div></div>
        <div class="card lights"><h3>${t('scorecard')} · 7 ${t('days')}</h3>${lt.map(x => `<a class="light" href="#/dash"><i class="l-${x.light}"></i><span>${t('k_' + x.key)}</span><b class="num">${kfmt(x.key, x.value)}</b></a>`).join('')}</div>
        <div class="card feed"><h3>${t('liveFeed')}</h3><div id="feed">${feedHTML(d.feed)}</div></div></div></div>`;
  const legend = () => $('#mlg').innerHTML = mode === 'margin' ? `<span><i style="background:var(--bad)"></i>${t('loss')}</span><span><i style="background:var(--warn)"></i>${t('thin')}</span><span><i style="background:var(--ok)"></i>${t('good')}</span><span class="mut">· ${t('marginL')}, 14 ${t('days')}</span>` : `<span class="mut">${t('byTraffic')}, 14 ${t('days')}</span>`;
  legend();
  $$('[data-mode]').forEach(b => b.onclick = () => { mode = b.dataset.mode; $$('[data-mode]').forEach(x => x.classList.toggle('on', x === b)); $('#rts').innerHTML = routeSVG(); legend(); });
  // planes move along their route from the real departure and arrival times
  const planes = d.live.map(f => ({ f, c: arc(A[f.origin], A[f.dest]), d0: tms(addMin(f.dep_at, +f.delay_min)), d1: tms(f.eta) }));
  const g = $('#planes');
  g.innerHTML = planes.map((p, i) => `<g class="pl" data-pl="${i}"><g class="pr">${PLANE}</g></g>`).join('');
  const tip = $('#mtip');
  $$('.pl', g).forEach(el => { el.onmouseenter = el.onclick = e => { const p = planes[+el.dataset.pl].f; tip.innerHTML = `<b>${p.flight_no}</b> ${A[p.origin].city} → ${A[p.dest].city}<br>${p.aircraft} · ${p.seats_sold} ${t('paxL').toLowerCase()} · ETA ${hm(p.eta)}${+p.delay_min >= 15 ? ` · <span class="bad-t">+${p.delay_min} ${t('minS')}</span>` : ''}`; tip.style.display = 'block'; };
    el.onmouseleave = () => tip.style.display = 'none'; });
  const tick = () => {
    if (!$('#wmap')) return;
    const now = nowMs();
    planes.forEach((p, i) => { const pr = Math.min(.995, Math.max(.005, (now - p.d0) / (p.d1 - p.d0))); const [x, y, ang] = onArc(p.c, pr);
      const bar = $(`[data-li="${i}"] .t i`); if (bar) bar.style.width = (pr * 100).toFixed(1) + '%';
      const el = g.children[i]; el.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)})`); el.firstChild.setAttribute('transform', `rotate(${(ang + 90).toFixed(0)}) scale(.95)`); });
    $('#clk').textContent = new Date(now).toISOString().slice(11, 19) + ' · ' + L('Almaty time', 'время Алматы', 'Алматы уақыты');
    requestAnimationFrame(() => setTimeout(tick, 1000));
  };
  tick();
  S.timer = setInterval(async () => { if (document.hidden || !$('#feed')) return; const r = await api('control'); $('#feed').innerHTML = feedHTML(r.feed); }, 20000);
}
const EVI = { sale: '🎫', delay: '⏱', case: '✉', stock: '📦', status: '✈', gate: '🚪', bag_drop: '🧳', crew: '👩‍✈️', fleet: '🔧', trolley: '🛒', fare_change: '💲', churn_offer: '🎁', promo: '🏷', reorder: '📦', receive: '📦' };
function feedHTML(list) {
  return list.map(e => `<div class="ev ev-${e.k}"><span class="evi">${EVI[e.k] || '•'}</span><div class="sp"><b>${t('ev_' + e.k) === 'ev_' + e.k ? esc(e.k) : t('ev_' + e.k)}</b> <span class="small">${esc(e.k === 'stock' ? L(e.d, e.d_ru, KK_NAMES[e.sku] || e.d_ru) + ' · ' + e.stock : e.k === 'case' ? t('t_' + e.d) : e.d)}${e.reason ? ' · ' + t('dr_' + e.reason) : ''}${e.amount ? ' · ' + money(e.amount) : ''}</span>
    <div class="small mut">${e.who ? esc(e.who) + ' · ' : ''}${day(e.t)} ${hm(e.t)}</div></div></div>`).join('');
}
const kfmt = (k, v) => ({ ontime: v + '%', lf: v + '%', margin: v + '%', revenue: big(v), anc: money(v), rating: (+v).toFixed(2) + ' ★', complaints: v, co2: v + ' ' + t('kg') })[k];

/* ---------------- dashboard with the KPI scorecard ---------------- */
const KLINK = { ontime: '/delays', lf: '/whatif', margin: '/revenue', revenue: '/demand', anc: '/products', rating: '/sat', complaints: '/cases', co2: '/co2' };
async function vDash2(v, days) {
  const k = await api('kpis', { days: +days === 7 ? 7 : 30 });
  S.scorecard = `<h2 class="sec">${t('scorecard')} <span class="small mut">· ${k.flights.toLocaleString('ru-RU')} ${t('flightsL').toLowerCase()} · ${k.pax.toLocaleString('ru-RU')} ${t('paxL').toLowerCase()}</span></h2><div class="score">${k.kpis.map(x => {
    const dif = x.prev ? Math.round((x.value - x.prev) / Math.abs(x.prev) * 1000) / 10 : 0, good = x.up ? dif >= 0 : dif <= 0;
    return `<a class="card sc sc-${x.light}" href="#${KLINK[x.key]}"><div class="row"><i class="l-${x.light}"></i><span class="lbl sp">${t('k_' + x.key)}</span></div>
      <div class="v num">${kfmt(x.key, x.value)}</div><div class="small"><span class="${good ? 'up' : 'down'}">${dif > 0 ? '▲' : dif < 0 ? '▼' : '•'} ${Math.abs(dif)}%</span> <span class="mut">· ${t('target')} ${x.up ? '≥' : '≤'} ${kfmt(x.key, x.target)}</span></div>
      <div class="dec">→ ${t('d_' + x.key)}</div></a>`; }).join('')}</div>`;
  await vDash(v, days);
}

/* ---------------- revenue and profit ---------------- */
async function vRevenue(v, days) {
  days = +days || 30;
  const d = await api('revenue', { days });
  const med = d.daily.map(x => x.rev).sort((a, b) => a - b)[d.daily.length >> 1] || 0; d.daily = d.daily.filter(x => x.rev > med * .5);
  const mx = Math.max(...d.countries.map(c => c.rev), 1), tot = d.countries.reduce((a, c) => a + c.rev, 0), prof = d.countries.reduce((a, c) => a + c.profit, 0);
  const loss = d.routes.filter(r => r.profit < 0).sort((a, b) => a.profit - b.profit);
  const rt = r => `<tr><td><b>${r.origin} → ${r.dest}</b><div class="small mut">${esc(r.city)} · ${r.flights} ${t('flightsL').toLowerCase()}</div></td><td class="r num">${big(r.rev)}</td><td class="r num"><b style="color:${mcol(r.margin)}">${big(r.profit)}</b></td><td class="r num">${r.margin}%</td><td class="r num">${r.lf}%</td><td><a class="btn sm line" href="#/whatif/${r.route_id}">${t('whatif')}</a></td></tr>`;
  const head = `<thead><tr><th>${t('route')}</th><th class="r">${t('revenueL')}</th><th class="r">${t('profitL')}</th><th class="r">${t('marginL')}</th><th class="r">${t('lf')}</th><th></th></tr></thead>`;
  const ftot = d.fares.reduce((a, f) => a + +f.n, 0);
  v.innerHTML = `${subnav('rev')}<div class="row"><div><h1>${t('revenueP')}</h1><p class="mut">${big(tot)} · ${t('profitL')} <b style="color:${mcol(prof / tot * 100)}">${big(prof)} (${(prof / tot * 100).toFixed(1)}%)</b></p></div><span class="sp"></span>${daysSeg(days)}</div>
    <div class="card"><h2>${t('profitDay')}</h2>${lineSVG(d.daily.map(x => x.d.slice(8, 10) + '.' + x.d.slice(5, 7)), [{ n: t('revenueL'), c: 'var(--pri)', v: d.daily.map(x => x.rev / 1e6), area: 1 }, { n: t('profitL'), c: 'var(--gold)', v: d.daily.map(x => x.profit / 1e6) }], 200, x => x.toFixed(0) + 'M')}</div>
    <div class="grid g2"><div class="card"><h2>${t('byCountry')}</h2>${d.countries.map(c => `<div class="hbar w"><span>${esc(c.country)}</span><span class="t"><i style="width:${(c.rev / mx * 100).toFixed(1)}%;background:${mcol(c.margin)}"></i></span><span class="num r">${big(c.rev)} · <b style="color:${mcol(c.margin)}">${c.margin}%</b></span></div>`).join('')}</div>
      <div class="card"><h2>${t('ancPax')}</h2>${d.ancillary.map(a => `<div class="row" style="margin:8px 0"><span class="sp"><b>${t(a.cabin)}</b><div class="small mut">${Math.round(a.buyers / a.n * 100)}% ${t('buyShare')}</div></span><b class="num big2">${money(a.x / a.n)}</b></div>`).join('')}
        <h3 style="margin-top:16px">${t('fareMix')}</h3><div class="stack">${d.fares.map(f => `<i style="flex:${f.n}" class="fm-${f.fare_type}" title="${t('fr_' + f.fare_type)}"></i>`).join('')}</div>
        <div class="legend">${d.fares.map(f => `<span><i class="fm-${f.fare_type}"></i>${t('fr_' + f.fare_type)} ${Math.round(f.n / ftot * 100)}%</span>`).join('')}</div></div></div>
    <div class="card"><h2>${t('topRoutes')}</h2><div class="scroll"><table>${head}<tbody>${d.routes.slice(0, 10).map(rt).join('')}</tbody></table></div></div>
    ${loss.length ? `<div class="card"><h2>${t('worstRoutes')} · ${loss.length}</h2><div class="scroll"><table>${head}<tbody>${loss.slice(0, 10).map(rt).join('')}</tbody></table></div></div>` : ''}`;
  bindDays('/revenue');
}

/* ---------------- price simulator ---------------- */
async function vWhatif(v, arg) {
  const rid = +arg || 0;
  const rv = await api('revenue', { days: 30 });
  const routes = rv.routes.slice().sort((a, b) => (a.origin + a.dest).localeCompare(b.origin + b.dest));
  const cur = rid || rv.routes[0].route_id;
  let p = 0;
  v.innerHTML = `${subnav('rev')}<h1>${t('whatif')}</h1><p class="mut">${L('Move the slider: the model shows how passengers, revenue and profit change for the next 14 days.', 'Двигайте ползунок: модель покажет, как изменятся пассажиры, выручка и прибыль на ближайшие 14 дней.', 'Жүгірткіні жылжытыңыз: модель алдағы 14 күнде жолаушы, түсім мен пайда қалай өзгеретінін көрсетеді.')}</p>
    <div class="card"><div class="grid g2"><div class="field"><label>${t('route')}</label><select id="wr">${routes.map(r => `<option value="${r.route_id}" ${r.route_id == cur ? 'selected' : ''}>${r.origin} → ${r.dest} · ${esc(r.city)}</option>`).join('')}</select></div>
      <div class="field"><label>${t('priceChange')}: <b id="wpv">0%</b></label><input type="range" id="wp" min="-30" max="30" step="5" value="0"></div></div></div><div id="wres"></div>`;
  const draw = async () => {
    const d = await api('whatif', { route_id: +$('#wr').value, pct: p });
    const b = d.base, n = d.new, cell = (lbl, a, c, f) => { const dif = a ? Math.round((c - a) / Math.abs(a) * 1000) / 10 : 0;
      return `<div class="card kpi"><div class="lbl">${lbl}</div><div class="v num">${f(c)}</div><div class="small"><span class="mut">${t('now2')}: ${f(a)}</span> ${p ? `<b class="${dif >= 0 ? 'up' : 'down'}">${pct(dif)}</b>` : ''}</div></div>`; };
    $('#wres').innerHTML = `<div class="grid g4">${cell(t('paxL'), b.pax, n.pax, x => x.toLocaleString('ru-RU'))}${cell(t('lf'), Math.round(b.pax / b.seats * 100), Math.round(n.pax / n.seats * 100), x => x + '%')}${cell(t('revenueL'), b.rev, n.rev, big)}${cell(t('profitL'), b.profit, n.profit, big)}</div>
      <div class="grid g2"><div class="card"><h2>${t('next14')} · ${d.flights.length} ${t('flightsL').toLowerCase()}</h2><div class="scroll" style="max-height:330px"><table><tbody>${d.flights.map(f => `<tr><td><b>${f.flight_no}</b><div class="small mut">${day(f.dep_at)} ${hm(f.dep_at)}</div></td><td class="r num">${money(f.fare)}${p ? `<div class="small"><b>${money(f.new_fare)}</b></div>` : ''}</td><td class="r num">${f.pax}/${f.seats}${p ? `<div class="small"><b>${f.new_pax}</b></div>` : ''}</td></tr>`).join('')}</tbody></table></div></div>
      <div class="card"><h2>${t('compete')}</h2>${d.comp.length ? d.comp.map(c => `<div class="row" style="margin:6px 0"><span class="sp"><b>${c.carrier}</b><div class="small mut">${c.flights_week} ${t('perWeek')}</div></span><b class="num">${money(c.price)}</b></div>`).join('') : `<p class="mut small">${L('No direct competitor on this route.', 'На этом маршруте нет прямого конкурента.', 'Бұл бағытта тікелей бәсекелес жоқ.')}</p>`}
        <p class="small mut">${t('elastic')}: ${d.elasticity} · ${L('a 10% higher price loses about', 'цена выше на 10% теряет около', 'баға 10% жоғары болса, шамамен')} ${Math.abs(d.elasticity * 10).toFixed(0)}% ${L('of passengers', 'пассажиров', 'жолаушы жоғалады')}</p>
        ${p ? `<button class="btn" id="wapply" style="width:100%;margin-top:8px">${t('applyFare')} (${pct(p)})</button>` : ''}</div></div>`;
    const ap = $('#wapply'); if (ap) ap.onclick = async () => { await api('whatif_apply', { route_id: +$('#wr').value, pct: p }); toast('✓ ' + t('applyFare')); p = 0; $('#wp').value = 0; $('#wpv').textContent = '0%'; draw(); };
  };
  let tmr; $('#wp').oninput = e => { p = +e.target.value; $('#wpv').textContent = pct(p); clearTimeout(tmr); tmr = setTimeout(draw, 150); };
  $('#wr').onchange = () => { history.replaceState(null, '', '#/whatif/' + $('#wr').value); draw(); };
  draw();
}

/* ---------------- competitors ---------------- */
async function vCompete(v) {
  const d = await api('compete');
  const share = [{ carrier: 'Air Astana', w: d.our_week }, ...d.share.map(s => ({ carrier: s.carrier, w: +s.w }))], tw = share.reduce((a, s) => a + s.w, 0);
  const cc = { 'Air Astana': 'var(--gold)', FlyArystan: '#e0457b', SCAT: '#3d8bfd' };
  v.innerHTML = `${subnav('rev')}<h1>${t('compete')}</h1>
    <div class="card"><h2>${L('Flights per week on shared routes', 'Рейсов в неделю на общих маршрутах', 'Ортақ бағыттардағы апталық рейстер')}</h2><div class="stack big">${share.map(s => `<i style="flex:${s.w};background:${cc[s.carrier]}">${Math.round(s.w / tw * 100)}%</i>`).join('')}</div>
      <div class="legend">${share.map(s => `<span><i style="background:${cc[s.carrier]}"></i>${s.carrier} · ${s.w}</span>`).join('')}</div>
      <p class="small mut">${L('FlyArystan is the low-cost airline of Air Astana Group: it competes on price for the same passengers, so the group decides fares for both together.', 'FlyArystan — лоукост группы Air Astana: он конкурирует ценой за тех же пассажиров, поэтому группа решает цены для обоих вместе.', 'FlyArystan — Air Astana тобының лоукосты: сол жолаушылар үшін бағамен бәсекелеседі, сондықтан топ екеуінің бағасын бірге шешеді.')}</p></div>
    <div class="card scroll"><table><thead><tr><th>${t('route')}</th><th class="r">${t('ourFare')}</th><th class="r">FlyArystan</th><th class="r">SCAT</th><th class="r">${t('gap')}</th><th class="r">${t('lf')}</th><th>${L('Advice', 'Совет', 'Кеңес')}</th></tr></thead><tbody>
    ${d.routes.map(r => { const c = Object.fromEntries(r.comp.map(x => [x.carrier, x])); return `<tr><td><b>${r.origin} → ${r.dest}</b><div class="small mut">${esc(r.city)} · ${r.week} ${t('perWeek')}</div></td><td class="r num"><b>${money(r.fare)}</b></td>
      ${['FlyArystan', 'SCAT'].map(k => `<td class="r num">${c[k] ? money(c[k].price) + `<div class="small mut">${c[k].flights_week}/${L('wk', 'нед', 'апта')}</div>` : '—'}</td>`).join('')}<td class="r num">${pct(r.gap)}</td><td class="r num">${r.lf}%</td>
      <td><a href="#/whatif/${r.id}" class="badge ${r.advice === 'lower' ? 'b-warn' : r.advice === 'raise' ? 'b-ok' : 'b-mut'}">${t('adv_' + r.advice)}</a></td></tr>`; }).join('')}</tbody></table></div>
    <p class="small mut">${L('Air Astana is a full-service airline (baggage, meal, seat choice included), so a premium over low-cost fares is normal. Advice compares the gap with how full our flights are.', 'Air Astana — полносервисная авиакомпания (багаж, питание, выбор места включены), поэтому премия к лоукосту нормальна. Совет сравнивает разницу в цене с загрузкой наших рейсов.', 'Air Astana — толық қызметті әуекомпания (багаж, тамақ, орын таңдау кіреді), сондықтан лоукосттан қымбаттау қалыпты. Кеңес баға айырмасын рейстердің толуымен салыстырады.')}</p>`;
}

/* ---------------- seasonal demand ---------------- */
async function vDemand(v) {
  const d = await api('demand');
  const labs = [...d.history.map(h => h.ym), ...d.forecast.map(f => f.ym)].map(ym => ym.slice(5) + '.' + ym.slice(2, 4));
  const hv = d.history.map(h => h.pax / 1000), fv = d.forecast.map(f => f.pax / 1000), nh = hv.length;
  v.innerHTML = `${subnav('rev')}<h1>${t('demand')}</h1><p class="mut">${L('Monthly passengers of the airline, seasonal model with', 'Пассажиры авиакомпании по месяцам, сезонная модель с', 'Әуекомпанияның айлық жолаушылары, маусымдық модель:')} ${L('growth', 'ростом', 'өсім')} ${pct(d.growth)} ${L('a year', 'в год', 'жылына')}</p>
    <div class="card">${lineSVG(labs, [{ n: t('history'), c: 'var(--pri)', v: [...hv, ...fv.map(() => null)], area: 1 }, { n: t('forecastL'), c: 'var(--gold)', v: [...hv.map((x, i) => i === nh - 1 ? x : null), ...fv], dash: 1 }], 230, x => Math.round(x) + 'k')}</div>
    <div class="card scroll"><table><thead><tr><th>${L('Month', 'Месяц', 'Ай')}</th><th class="r">${t('forecastL')}</th><th class="r">${L('Range', 'Диапазон', 'Аралық')}</th><th class="r">${t('revenueL')}</th><th>${L('Season', 'Сезон', 'Маусым')}</th><th>${t('extraCap')}</th></tr></thead><tbody>
    ${d.forecast.map(f => `<tr class="${f.holiday ? 'hl' : ''}"><td><b>${f.ym}</b></td><td class="r num"><b>${f.pax.toLocaleString('ru-RU')}</b></td><td class="r num small mut">${(f.low / 1000).toFixed(0)}–${(f.high / 1000).toFixed(0)}k</td><td class="r num">${big(f.revenue)}</td>
      <td>${f.holiday ? `<span class="badge b-gold">${t('h_' + f.holiday)}</span>` : ''} <span class="small mut">×${f.index}</span></td><td>${f.extra_pct ? `<b class="warn-t">+${f.extra_pct}%</b> <span class="small mut">≈ ${f.extra_flights_day} ${L('flights/day', 'рейсов/день', 'рейс/күн')}</span>` : '—'}</td></tr>`).join('')}</tbody></table></div>
    <p class="small mut">${L('Plan wet-lease or extra rotations and hire seasonal cabin crew 3 months before the summer peak.', 'Летний пик: за 3 месяца планировать аренду самолётов или доп. рейсы и набор сезонных бортпроводников.', 'Жазғы шыңға 3 ай бұрын ұшақ жалдау немесе қосымша рейс пен маусымдық бортсерік жалдауды жоспарлау.')}</p>`;
}

/* ---------------- delays ---------------- */
async function vDelays(v, days) {
  days = +days || 30;
  const d = await api('delays', { days });
  const mx = Math.max(...d.reasons.map(r => r.n), 1), hmx = Math.max(...d.hours.map(h => h.n ? h.late / h.n : 0), .01);
  v.innerHTML = `${subnav('ai')}<div class="row"><div><h1>${t('delaysP')}</h1><p class="mut">${d.total.late} / ${d.total.n} ${t('flightsL').toLowerCase()} · ${(d.total.late / d.total.n * 100).toFixed(1)}% · ${t('delayCost')}: <b>${big(d.cost)}</b></p></div><span class="sp"></span>${daysSeg(days)}</div>
    <div class="grid g2"><div class="card"><h2>${t('byReason')}</h2>${d.reasons.map(r => `<div class="hbar w"><span>${t('dr_' + r.reason)}</span><span class="t"><i style="width:${r.n / mx * 100}%;background:${r.reason === 'weather' || r.reason === 'atc' ? 'var(--mut)' : 'var(--warn)'}"></i></span><span class="num r">${r.n} · ${r.avg_min} ${t('minS')}</span></div>`).join('')}
      <p class="small mut">${L('Grey: outside our control. Orange: our processes (late aircraft, technical, crew, catering, airport handling).', 'Серым — вне нашего контроля. Оранжевым — наши процессы (поздний самолёт, техника, экипаж, питание, наземное обслуживание).', 'Сұр — бізге бағынбайды. Қызғылт сары — біздің процестер.')}</p></div>
      <div class="card"><h2>${t('byHour')}</h2><div class="hours">${d.hours.map(h => `<div title="${h.h}:00 · ${h.n ? Math.round(h.late / h.n * 100) : 0}%"><i style="height:${h.n ? (h.late / h.n / hmx * 100).toFixed(0) : 0}%;background:${h.n && h.late / h.n > .25 ? 'var(--bad)' : 'var(--pri)'}"></i><span>${h.h % 3 === 0 ? h.h : ''}</span></div>`).join('')}</div></div></div>
    <div class="grid g2"><div class="card"><h2>${t('riskTom')}</h2><table><tbody>${d.tomorrow.map(f => `<tr><td><b>${hm(f.dep_at)}</b> ${f.flight_no}<div class="small mut">${f.origin} → ${f.dest} · ${f.aircraft}</div></td><td style="width:45%"><div class="hrs"><span class="t"><i style="width:${f.risk}%" class="${f.risk > 30 ? 'bad' : f.risk > 18 ? 'warn' : ''}"></i></span><b class="small">${f.risk}%</b></div></td></tr>`).join('')}</tbody></table>
        <p class="small mut">${d.tomorrow_n} ${L('flights tomorrow; the model learns from route, hour, weekday, season and the inbound aircraft.', 'рейсов завтра; модель учится на маршруте, часе, дне недели, сезоне и прилёте самолёта.', 'ертеңгі рейс; модель бағыт, сағат, апта күні, маусым бойынша үйренеді.')}</p></div>
      <div class="card"><h2>${t('reserveCrew')}</h2>${d.reserve.map(r => `<div class="row" style="margin:10px 0"><span class="acreg sm">${r.base}</span><span class="sp small mut">${r.expected_late} ${t('expectedLate')}</span><b class="big2">${r.crews}</b><span class="small mut">${L('crews', 'экипажа', 'экипаж')}</span></div>`).join('')}
        <h3 style="margin-top:16px">${t('worstFl')}</h3>${d.worst.slice(0, 6).map(w => `<div class="row small" style="margin:5px 0"><b style="min-width:60px">${w.flight_no}</b><span class="sp">${w.origin} → ${w.dest}</span><span class="mut">${w.late}/${w.n}</span><b class="warn-t">${w.avg_min} ${t('minS')}</b></div>`).join('')}</div></div>`;
  bindDays('/delays');
}

/* ---------------- loyalty and churn ---------------- */
async function vLoyalty(v) {
  const d = await api('loyalty');
  const tc = { blue: '#5b8def', silver: '#a7b4c4', gold: 'var(--gold)', platinum: '#7c6cf0' };
  v.innerHTML = `${subnav('cust')}<h1>${t('loyalty')}</h1>
    <div class="grid g4">${['blue', 'silver', 'gold', 'platinum'].map(k => `<div class="card kpi tier-${k}"><div class="lbl"><i class="tdot" style="background:${tc[k]}"></i>${t('tier_' + k)}</div><div class="v num">${d.tiers[k].n.toLocaleString('ru-RU')}</div><div class="small mut">${Math.round(d.tiers[k].n / d.members * 100)}% · ${(d.tiers[k].miles / 1e6).toFixed(1)}M ${L('miles', 'миль', 'миль')}</div></div>`).join('')}</div>
    <p class="small mut">${t('tiers')}: Silver 8 000+, Gold 25 000+, Platinum 60 000+ · ${t('liability')}: <b>${(d.liability / 1e6).toFixed(1)}M</b> (≈ ${big(d.liability)})</p>
    <div class="card"><div class="row"><div><h2 style="margin:0">${t('churnT')}</h2><p class="small mut">${d.repeaters.toLocaleString('ru-RU')} ${t('repeaters')} · <b class="bad-t">${d.high_risk}</b> ${t('highRisk')}</p></div><span class="sp"></span>
      <select id="cof" style="width:auto">${['auto', 'miles', 'discount', 'bag', 'upgrade'].map(o => `<option value="${o}">${o === 'auto' ? L('Offer chosen by AI', 'Предложение от ИИ', 'ЖИ ұсынысы') : t('of_' + o)}</option>`).join('')}</select><button class="btn gold" id="csend">${t('sendOffers')}</button></div>
      <div class="scroll"><table><thead><tr><th><input type="checkbox" id="call"></th><th>${L('Customer', 'Клиент', 'Клиент')}</th><th>${t('riskL')}</th><th>${t('whyL')}</th><th class="r">${L('Trips', 'Поездок', 'Сапар')}</th><th class="r">${L('Last trip', 'Последний полёт', 'Соңғы ұшу')}</th><th>${t('offerL')}</th></tr></thead><tbody>
      ${d.at_risk.map(c => `<tr><td><input type="checkbox" data-cid="${c.id}" data-of="${c.offer}" ${c.risk >= 60 ? 'checked' : ''}></td><td><b>${esc(c.name)}</b><div class="small mut">${t('seg_' + c.segment)} · <span style="color:${tc[c.tier]}">${t('tier_' + c.tier)}</span></div></td>
        <td style="min-width:120px"><div class="hrs"><span class="t"><i style="width:${c.risk}%" class="${c.risk >= 60 ? 'bad' : c.risk >= 40 ? 'warn' : ''}"></i></span><b class="small">${c.risk}%</b></div></td>
        <td class="small">${c.why.map(w => t('w_' + w)).join(', ')}</td><td class="r num">${c.trips}</td><td class="r small">${c.days_since} ${t('days')}<div class="mut">${L('usually every', 'обычно раз в', 'әдетте')} ${c.usual_gap}</div></td><td><span class="badge b-gold">${t('of_' + c.offer)}</span></td></tr>`).join('')}</tbody></table></div>
      ${d.sent.length ? `<p class="small mut">${t('sentL')}: ${d.sent.map(s => `${s.detail} (${day(s.created_at)})`).join(' · ')}</p>` : ''}</div>
    <p class="small mut">${L('Risk = logistic model: time since the last trip compared with the customer\'s own rhythm, long delays they lived through, complaints and low ratings; frequent flyers are more loyal.', 'Риск — логистическая модель: время с последнего полёта относительно привычного ритма клиента, пережитые долгие задержки, жалобы и низкие оценки; частые пассажиры лояльнее.', 'Қауіп — логистикалық модель: соңғы ұшудан бергі уақыт клиенттің әдеттегі ырғағымен салыстырылады, ұзақ кешігулер, шағымдар мен төмен бағалар ескеріледі.')}</p>`;
  $('#call').onchange = e => $$('[data-cid]').forEach(c => c.checked = e.target.checked);
  $('#csend').onclick = async () => {
    const sel = $$('[data-cid]').filter(c => c.checked); if (!sel.length) return toast(L('Choose customers', 'Выберите клиентов', 'Клиенттерді таңдаңыз'), 1);
    const o = $('#cof').value, groups = {};
    sel.forEach(c => { const k = o === 'auto' ? c.dataset.of : o; (groups[k] = groups[k] || []).push(+c.dataset.cid); });
    let n = 0; for (const k in groups) n += (await api('churn_offer', { ids: groups[k], offer: k })).sent;
    toast(`✓ ${t('sentL')}: ${n}`); route();
  };
}

/* ---------------- satisfaction ---------------- */
async function vSat(v) {
  const d = await api('satisfaction');
  const dmx = Math.max(...d.dist.map(x => x.n), 1), avg = d.dist.reduce((a, x) => a + x.stars * x.n, 0) / d.total;
  v.innerHTML = `${subnav('cust')}<h1>${t('sat')}</h1>
    <div class="grid g3"><div class="card kpi"><div class="lbl">${t('k_rating')}</div><div class="v num">${avg.toFixed(2)} ★</div><div class="small mut">${d.total.toLocaleString('ru-RU')} ${L('reviews', 'отзывов', 'пікір')} · ${d.cabin.map(c => `${t(c.cabin)} ${c.avg}`).join(' · ')}</div></div>
      <div class="card kpi"><div class="lbl">${t('nps')}</div><div class="v num">${d.nps > 0 ? '+' : ''}${d.nps}</div><div class="small mut">${L('5★ minus 1–3★, share of all reviews', '5★ минус 1–3★, доля от всех отзывов', '5★ минус 1–3★, барлық пікірден үлес')}</div></div>
      <div class="card">${d.dist.map(x => `<div class="hbar s"><span>${'★'.repeat(x.stars)}</span><span class="t"><i style="width:${x.n / dmx * 100}%;background:${x.stars >= 4 ? 'var(--ok)' : x.stars === 3 ? 'var(--warn)' : 'var(--bad)'}"></i></span><span class="num r">${x.n}</span></div>`).join('')}</div></div>
    <div class="grid g2"><div class="card"><h2>${t('topicsT')}</h2>${d.topics.map(tp => `<div class="topic"><div class="row"><b class="sp">${t('tp_' + tp.topic)}</b><span class="small mut">${tp.n} · ${tp.avg} ★</span><span class="badge ${tp.neg_pct >= 50 ? 'b-bad' : tp.neg_pct >= 20 ? 'b-warn' : 'b-ok'}">${tp.neg_pct}% ${t('negShare')}</span></div>
        <div class="tbar"><i style="width:${100 - tp.neg_pct}%" class="pos"></i><i style="width:${tp.neg_pct}%" class="neg"></i></div>${tp.ex_neg ? `<div class="small mut q">“${esc(tp.ex_neg)}”</div>` : tp.ex_pos ? `<div class="small mut q">“${esc(tp.ex_pos)}”</div>` : ''}</div>`).join('')}
        <p class="small mut">${L('Each review is matched to topics with a keyword dictionary in English, Russian and Kazakh; ratings of 1–3★ count as negative.', 'Каждый отзыв относится к темам по словарю ключевых слов на английском, русском и казахском; оценки 1–3★ считаются негативом.', 'Әр пікір ағылшын, орыс және қазақ тілдеріндегі кілт сөздер сөздігі бойынша тақырыпқа жатқызылады; 1–3★ жағымсыз саналады.')}</p></div>
      <div class="card"><h2>${t('ratingByMonth')}</h2>${lineSVG(d.months.map(m => m.ym.slice(5) + '.' + m.ym.slice(2, 4)), [{ n: '★', c: 'var(--gold)', v: d.months.map(m => +m.avg), area: 1 }], 180, x => x.toFixed(2), false)}
        <h3 style="margin-top:14px">${t('recentRev')}</h3>${d.recent.slice(0, 7).map(r => `<div class="rev"><span class="st">${'★'.repeat(r.stars)}<i>${'★'.repeat(5 - r.stars)}</i></span> ${esc(r.comment)}<div class="small mut">${esc(r.name)} · ${r.flight_no} · ${day(r.created_at)}</div></div>`).join('')}</div></div>`;
}

/* ---------------- product sales and baskets ---------------- */
async function vProducts(v, days) {
  days = +days || 30;
  const d = await api('products', { days });
  const pr = d.products.filter(p => +p.qty > 0), mx = Math.max(...pr.map(p => +p.rev), 1);
  const nm = p => esc(L(p.name, p.name_ru, KK_NAMES[p.sku] || p.name_ru));
  v.innerHTML = `${subnav('cust')}<div class="row"><h1>${t('products')}</h1><span class="sp"></span>${daysSeg(days)}</div>
    <div class="card"><h2>${t('togetherT')}</h2><div class="pairs">${d.pairs.map(r => `<div class="pair">${thumbI(r.if.icon, r.if.kind)}<span class="plus">→</span>${thumbI(r.then.icon, r.then.kind)}<div><b>${nm(r.if)}</b> → <b>${nm(r.then)}</b><div class="small mut">${r.confidence}% ${t('confidence')} · lift ×${r.lift} · ${r.n} ${L('orders', 'заказов', 'тапсырыс')}</div></div></div>`).join('') || `<p class="mut">${t('none')}</p>`}</div>
      <p class="small mut">${L('Association rules over paid extras in the same order. Lift shows how many times more often the pair is bought than by chance; the passenger app uses these rules to suggest items.', 'Ассоциативные правила по платным допам в одном заказе. Lift показывает, во сколько раз чаще пару берут, чем случайно; приложение пассажира по этим правилам предлагает товары.', 'Бір тапсырыстағы ақылы қосымшалар бойынша ассоциативтік ережелер. Lift жұпты кездейсоқтан неше есе жиі алатынын көрсетеді.')}</p></div>
    <div class="card scroll"><h2>${t('salesT')}</h2><table><thead><tr><th>${t('product')}</th><th class="r">${t('soldQ')}</th><th>${t('revenueL')}</th><th class="r">${t('profitL')}</th><th class="r">${t('marginL')}</th></tr></thead><tbody>
    ${pr.map(p => `<tr><td><div class="row" style="gap:10px">${thumbI(p.icon, p.kind)}<div><b>${nm(p)}</b><div class="small mut">${p.category}${+p.free_qty ? ` · ${p.free_qty} ${t('included').toLowerCase()}` : ''}</div></div></div></td><td class="r num">${p.qty}</td>
      <td style="min-width:160px"><div class="hrs"><span class="t"><i style="width:${(+p.rev / mx * 100).toFixed(0)}%"></i></span><span class="small num">${big(+p.rev)}</span></div></td><td class="r num">${big(p.profit)}</td><td class="r num">${p.margin === null ? '—' : p.margin + '%'}</td></tr>`).join('')}</tbody></table></div>`;
  bindDays('/products');
}

/* ---------------- CO2 and audit ---------------- */
async function vCO2(v) {
  const d = await api('co2');
  const mx = Math.max(...d.types.map(x => x.g_pkm), 1);
  v.innerHTML = `<h1>CO₂</h1><div class="grid g2"><div class="card"><h2>${t('co2Type')}</h2>${d.types.map(x => `<div class="hbar w"><span>${x.type}</span><span class="t"><i style="width:${x.g_pkm / mx * 100}%;background:${x.g_pkm < 100 ? 'var(--ok)' : x.g_pkm < 125 ? 'var(--warn)' : 'var(--bad)'}"></i></span><span class="num r">${x.g_pkm} g · ${x.flights}</span></div>`).join('')}
      <p class="small mut">${L('3.16 kg of CO₂ per kg of jet fuel. New A320neo-family aircraft burn about 20% less than older types; regional E190-E2 jets are efficient per flight but not per seat on long sectors.', '3,16 кг CO₂ на 1 кг топлива. Новые A320neo расходуют примерно на 20% меньше старых типов; региональные E190-E2 экономичны на рейс, но не на место на длинных участках.', '1 кг отынға 3,16 кг CO₂. Жаңа A320neo ескі түрлерден шамамен 20% аз жағады.')}</p></div>
    <div class="card"><h2>${t('co2Month')}</h2>${d.months.map(m => `<div class="row" style="margin:8px 0"><b style="min-width:80px">${m.ym}</b><span class="sp num">${m.t.toLocaleString('ru-RU')} ${t('tonnes')}</span><span class="small mut">${m.pax.toLocaleString('ru-RU')} ${t('paxL').toLowerCase()}</span><b class="num">${m.g_pkm} g/pkm</b></div>`).join('')}</div></div>`;
}
async function vAudit(v) {
  const d = await api('audit');
  v.innerHTML = `<h1>${t('audit')}</h1><div class="card scroll"><table><thead><tr><th>${t('whenL')}</th><th>${t('whoL')}</th><th>${t('whatL')}</th><th></th></tr></thead><tbody>
    ${d.log.map(a => `<tr><td class="small">${day(a.created_at)} ${hm(a.created_at)}</td><td><b>${esc(a.who)}</b><div class="small mut">${t('role_' + a.role)}</div></td><td><span class="badge b-mut">${EVI[a.action] || ''} ${t('ev_' + a.action) === 'ev_' + a.action ? esc(a.action) : t('ev_' + a.action)}</span></td><td class="small">${esc(a.detail)}</td></tr>`).join('')}</tbody></table></div>`;
}
async function vMMore(v) {
  const items = [['/supply', 'supply', 'supply'], ['/ai', 'ai', 'ai'], ['/delays', 'delaysP', 'ops'], ['/co2', 'co2P', 'trips'], ['/audit', 'audit', 'ops'], ['/board', 'board', 'board'], ['/fleet', 'fleet', 'trips'], ['/crew', 'crew', 'customers'], ['/cases', 'cases', 'crm'], ['/warehouse', 'warehouse', 'warehouse']];
  v.innerHTML = `<h1>${t('more')}</h1><div class="pgrid">${items.map(([p, k, ic]) => `<a class="card morecard" href="#${p}"><svg viewBox="0 0 24 24" fill="currentColor">${ICON[ic]}</svg><b>${t(k)}</b></a>`).join('')}</div>`;
}

const withSub = (g, fn) => async (v, a) => { await fn(v, a); v.insertAdjacentHTML('afterbegin', subnav(g)); };
Object.assign(VIEWS, { '/control': vControl, '/dash': vDash2, '/revenue': vRevenue, '/whatif': vWhatif, '/compete': vCompete, '/demand': vDemand, '/delays': vDelays, '/loyalty': vLoyalty, '/sat': vSat,
  '/products': vProducts, '/co2': vCO2, '/audit': vAudit, '/mmore': vMMore, '/crm': withSub('cust', vCRM), '/ai': withSub('ai', vAI) });
['/control', '/revenue', '/whatif', '/compete', '/demand', '/delays', '/loyalty', '/sat', '/products', '/co2', '/audit', '/mmore'].forEach(p => GUARD[p] = ['manager']);
MENUS.manager = [['/control', 'controlRoom'], ['/dash', 'dash'], ['/revenue', 'revenueP'], ['/crm', 'crm'], ['/mmore', 'more'], ['/ai', 'ai']];
Object.assign(ICON, { controlRoom: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 6h-3a15 15 0 0 0-1.3-3.9A8 8 0 0 1 18.9 8zM12 4c.8 1.2 1.5 2.5 1.9 4h-3.8c.4-1.5 1.1-2.8 1.9-4zM4.3 14a8 8 0 0 1 0-4h3.4a16 16 0 0 0 0 4zm.8 2h3a15 15 0 0 0 1.3 3.9A8 8 0 0 1 5.1 16zm3-8h-3a8 8 0 0 1 4.3-3.9C8.9 5.3 8.4 6.6 8.1 8zM12 20c-.8-1.2-1.5-2.5-1.9-4h3.8c-.4 1.5-1.1 2.8-1.9 4zm2.3-6H9.7a14 14 0 0 1 0-4h4.6a14 14 0 0 1 0 4zm.3 5.9c.6-1.2 1-2.5 1.3-3.9h3a8 8 0 0 1-4.3 3.9zm1.7-5.9a16 16 0 0 0 0-4h3.4a8 8 0 0 1 0 4z"/>', revenueP: '<path d="M3 17l6-6 4 4 8-8v4h2V3h-8v2h4l-6 6-4-4-8 8z"/>' });
ICON.mmore = ICON.more;
