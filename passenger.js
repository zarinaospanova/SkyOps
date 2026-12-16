/* SkyOps — passenger features: home with destinations and price calendar, round trip and party size,
   fares, special meals, family seats, miles, notifications bell, boarding pass QR, live flight,
   refunds and changes, upgrade auction, flight rating, "bought together" and the chat assistant. */
TX({
  oneWay: ['One way', 'В одну сторону', 'Бір жаққа'], roundTrip: ['Round trip', 'Туда и обратно', 'Бару-қайту'], retDate: ['Return', 'Обратно', 'Қайту'], paxN: ['Passengers', 'Пассажиры', 'Жолаушылар'],
  adults: ['adults', 'взрослых', 'ересек'], kids: ['children 2–11', 'детей 2–11', 'бала 2–11'], outbound: ['Outbound', 'Туда', 'Бару'], inbound: ['Return', 'Обратно', 'Қайту'],
  t_all: ['Any time', 'Любое время', 'Кез келген уақыт'], t_morning: ['Morning', 'Утро', 'Таң'], t_day: ['Day', 'День', 'Күндіз'], t_evening: ['Evening & night', 'Вечер и ночь', 'Кеш және түн'],
  calT: ['Lowest fares by day', 'Самые низкие цены по дням', 'Күндер бойынша ең төмен баға'], whereTo: ['Where to fly from', 'Куда полететь из', 'Қайдан ұшу:'], fromP: ['from', 'от', 'бастап'],
  localTime: ['local time', 'местное время', 'жергілікті уақыт'], promosT: ['Offers', 'Акции', 'Акциялар'], forYou: ['for you', 'для вас', 'сізге'],
  sc_all: ['all flights', 'все рейсы', 'барлық рейстер'], sc_domestic: ['domestic', 'внутренние', 'ішкі'], sc_international: ['international', 'международные', 'халықаралық'],
  autoSeat: ['Pick a seat for me', 'Подобрать место', 'Орын таңдап беру'], ps_window: ['window', 'у окна', 'терезе жанында'], ps_aisle: ['aisle', 'у прохода', 'өтпе жанында'],
  famBook: ['Seats together', 'Места рядом', 'Қатар орындар'], fareT: ['Fare', 'Тариф', 'Тариф'], bagsN: ['checked bags', 'багаж', 'багаж'], noBag: ['hand luggage only', 'только ручная кладь', 'тек қол жүгі'],
  chgNo: ['no changes', 'без обмена', 'ауыстыруға болмайды'], chgFee: ['change', 'обмен', 'ауыстыру'], chgFree: ['free changes', 'обмен бесплатно', 'тегін ауыстыру'],
  refNo: ['taxes refunded only', 'возврат только сборов', 'тек алымдар қайтарылады'], refFee: ['refund with a fee', 'возврат со сбором', 'алыммен қайтару'], refFull: ['full refund', 'полный возврат', 'толық қайтару'],
  milesEarn: ['miles', 'миль', 'миль'], specialMeal: ['Special meal', 'Специальное питание', 'Арнайы тағам'], stdMeal: ['Standard', 'Стандартное', 'Стандартты'],
  specialNote: ['Free of charge, ordered with the ticket. Child meals come with toys and juice.', 'Бесплатно, заказывается вместе с билетом. Детское питание — с соком и игрушкой.', 'Тегін, билетпен бірге тапсырыс беріледі. Балалар тағамы шырын және ойыншықпен.'],
  destT: ['At your destination', 'В пункте назначения', 'Баратын жерде'], tempNow: ['usual this month', 'обычно в этом месяце', 'осы айда әдетте'], diffH: ['h from Almaty', 'ч от Алматы', 'сағ Алматыдан'],
  famT: ['Family and group booking', 'Семейное и групповое бронирование', 'Отбасылық және топтық брондау'], famNote: ['We seat you next to each other. Children never sit in an emergency exit row and get a child meal.', 'Посадим вас рядом. Дети не сидят в ряду аварийного выхода и получают детское питание.', 'Сіздерді қатар отырғызамыз. Балалар апаттық шығу қатарында отырмайды және балалар тағамын алады.'],
  findSeats: ['Find seats together', 'Найти места рядом', 'Қатар орын табу'], notTogether: ['No block of free seats left: these are the closest ones.', 'Свободного блока не осталось: это ближайшие места.', 'Бос блок қалмады: бұл ең жақын орындар.'],
  paxName: ['Full name as in passport', 'Имя и фамилия как в паспорте', 'Паспорттағыдай аты-жөні'], adult: ['Adult', 'Взрослый', 'Ересек'], child: ['Child', 'Ребёнок', 'Бала'],
  bookN: ['Book tickets', 'Забронировать билеты', 'Билеттерді брондау'], exitRow: ['exit row', 'ряд у выхода', 'шығу қатары'], payGroup: ['Pay for the group', 'Оплатить группу', 'Топ үшін төлеу'],
  payMiles: ['Pay with miles', 'Оплатить милями', 'Мильмен төлеу'], milesBal: ['balance', 'баланс', 'баланс'], milesL: ['miles', 'мили', 'миль'],
  togetherP: ['Often bought together', 'Часто покупают вместе', 'Жиі бірге алады'], becauseOf: ['with', 'вместе с', 'бірге'], addL: ['Add', 'Добавить', 'Қосу'],
  bell: ['Notifications', 'Уведомления', 'Хабарламалар'], noNotif: ['No notifications yet', 'Пока нет уведомлений', 'Әзірге хабарлама жоқ'],
  boardingPass: ['Boarding pass', 'Посадочный талон', 'Отырғызу талоны'], showQR: ['Show this code at the gate', 'Покажите этот код на посадке', 'Бұл кодты отырғызуда көрсетіңіз'],
  liveT: ['Live flight', 'Полёт сейчас', 'Қазіргі ұшу'], kmLeft: ['km to go', 'км осталось', 'км қалды'], refundB: ['Refund', 'Вернуть', 'Қайтару'], changeB: ['Change date', 'Поменять дату', 'Күнін ауыстыру'],
  refundQ: ['We will return', 'Вернём', 'Қайтарамыз'], feeL: ['fee', 'сбор', 'алым'], confirmRefund: ['Confirm refund', 'Подтвердить возврат', 'Қайтаруды растау'], refunded: ['Refunded', 'Возвращено', 'Қайтарылды'],
  noChange: ['Light fares cannot be changed.', 'Тариф Light нельзя поменять.', 'Light тарифін ауыстыруға болмайды.'], payDiff: ['to pay', 'доплата', 'қосымша төлем'], free2: ['free', 'бесплатно', 'тегін'],
  upgradeB: ['Bid for Business', 'Ставка на бизнес-класс', 'Бизнеске ұсыныс'], upgradeT: ['Upgrade auction', 'Аукцион повышения класса', 'Класты көтеру аукционы'],
  upgradeNote: ['Name your price for a Business seat. The AI decides at once from how full Business is, how soon you fly and your loyalty tier.', 'Назовите свою цену за место в бизнесе. ИИ решает сразу — по загрузке бизнеса, времени до вылета и вашему уровню.', 'Бизнес орны үшін бағаңызды айтыңыз. ЖИ бизнестің толуы, ұшуға дейінгі уақыт және деңгейіңіз бойынша бірден шешеді.'],
  sendBid: ['Send bid', 'Отправить ставку', 'Ұсыныс жіберу'], bidOk: ['Accepted! Your new seat', 'Принято! Ваше новое место', 'Қабылданды! Жаңа орныңыз'], bidLow: ['Not accepted yet. A bid from', 'Пока не принято. Ставка от', 'Әзірге қабылданбады. Ұсыныс'],
  bidFull: ['Business is full on this flight.', 'Бизнес-класс на этом рейсе заполнен.', 'Бұл рейсте бизнес толы.'], rateT: ['Rate the flight', 'Оцените полёт', 'Ұшуды бағалаңыз'], rateNote: ['+100 miles for a written review', '+100 миль за отзыв с комментарием', 'Пікір жазсаңыз +100 миль'],
  thanks: ['Thank you!', 'Спасибо!', 'Рахмет!'], yourRating: ['Your rating', 'Ваша оценка', 'Сіздің бағаңыз'], commentPh: ['What went well, what could be better?', 'Что понравилось, что улучшить?', 'Не ұнады, нені жақсарту керек?'],
  prefsT: ['Travel preferences', 'Предпочтения в поездке', 'Сапар қалаулары'], prefSeat: ['Seat', 'Место', 'Орын'], prefMeal: ['Meal', 'Питание', 'Тамақ'], noPref: ['No preference', 'Не важно', 'Маңызды емес'],
  savedPrefs: ['Preferences saved: we use them to pick seats and meals.', 'Сохранено: по этим настройкам подбираем место и питание.', 'Сақталды: орын мен тамақты осылар бойынша таңдаймыз.'],
  milesT: ['Miles', 'Мили', 'Мильдер'], toNext: ['to', 'до', 'дейін'], mr_flight: ['Flight', 'Полёт', 'Ұшу'], mr_redeem: ['Spent on extras', 'Оплата допов', 'Қосымшаларға жұмсалды'], mr_welcome: ['Welcome bonus', 'Приветственный бонус', 'Сәлемдесу бонусы'],
  mr_review: ['Review', 'Отзыв', 'Пікір'], mr_goodwill: ['Compensation', 'Компенсация', 'Өтемақы'], mr_refund: ['Returned', 'Возврат', 'Қайтарылды'], earnRule: ['3% of the ticket in Economy, 5% in Business; 1 mile = 1 ₸ for food, duty-free and services.', '3% от билета в экономе, 5% в бизнесе; 1 миля = 1 ₸ за еду, дьюти-фри и услуги.', 'Экономда билеттің 3%, бизнесте 5%; 1 миль = 1 ₸ тамаққа, дьюти-фриге, қызметтерге.'],
  chatT: ['SkyOps assistant', 'Помощник SkyOps', 'SkyOps көмекшісі'], chatPh: ['Ask about baggage, your flight, refunds…', 'Спросите о багаже, рейсе, возврате…', 'Багаж, рейс, қайтару туралы сұраңыз…'],
  chatHi: ['Hi! I answer from live flight data. Try:', 'Здравствуйте! Отвечаю по живым данным рейсов. Например:', 'Сәлеметсіз бе! Рейстердің нақты деректерімен жауап беремін. Мысалы:'],
  bagState_dropped: ['Dropped at check-in', 'Сдан на регистрации', 'Тіркеуде тапсырылды'], bagState_screened: ['Security screened', 'Прошёл досмотр', 'Тексеруден өтті'], bagState_loaded: ['Loaded on the aircraft', 'Загружен в самолёт', 'Ұшаққа тиелді'],
  bagState_in_flight: ['Flying with you', 'Летит с вами', 'Сізбен бірге ұшып барады'], bagState_belt: ['On belt', 'На ленте', 'Лентада'], bagState_collected: ['Collected', 'Получен', 'Алынды'],
  groupL: ['Group', 'Группа', 'Топ']
});
// ---------- helpers used by app.js too ----------
const FARE_BAGS = { light: 0, standard: 1, flex: 2 };
const fareAl = (al, ft) => ft && ft !== 'business' && al ? Object.assign({}, al, { bags: FARE_BAGS[ft] ?? 1 }) : al;
const partyOf = () => { const q = JSON.parse(sessionStorage.getItem('sk_q') || '{}'); const a = Math.max(1, +q.adults || 1), k = Math.max(0, +q.kids || 0); return { adults: a, kids: k, n: a + k }; };
function fareCards(d, c, I) {
  const info = { light: [t('noBag'), t('chgNo'), t('refNo')], standard: ['1 × 23 kg ' + t('bagsN'), `${t('chgFee')} ${cur(15000, I)}`, t('refFee')], flex: ['2 × 23 kg ' + t('bagsN'), t('chgFree'), t('refFull')] };
  return `<div class="card"><h2>${t('fareT')}</h2><div class="fares">${['light', 'standard', 'flex'].map(k => `<button class="fare ${c.fare === k ? 'on' : ''}" data-fare="${k}"><span class="fn">${t('fr_' + k)}</span><b>${cur(d.fares[k], I)}</b>
    <ul>${info[k].map(x => `<li>${x}</li>`).join('')}<li>+${Math.round(d.fares[k] * .03).toLocaleString('ru-RU')} ${t('milesEarn')}</li></ul></button>`).join('')}</div></div>`;
}
function destCard(x) {
  if (!x || !x.city) return '';
  const rate = x.currency === 'KZT' ? '' : x.currency === 'USD' ? `1 USD = ${x.usd_kzt} ₸` : `1 USD = ${x.per_usd} ${x.currency} · 1 ${x.currency} ≈ ${(x.usd_kzt / x.per_usd).toFixed(x.usd_kzt / x.per_usd < 10 ? 2 : 0)} ₸`;
  return `<div class="card dest"><h2>${t('destT')} · ${esc(x.city)}</h2><div class="dgrid"><div><span class="dbig">${x.temp > 0 ? '+' : ''}${x.temp}°</span><span class="small mut">${t('tempNow')}</span></div>
    <div><span class="dbig">${x.local}</span><span class="small mut">${t('localTime')}${x.diff_h ? ` · ${x.diff_h > 0 ? '+' : ''}${x.diff_h} ${t('diffH')}` : ''}</span></div><div><span class="dbig">${x.currency}</span><span class="small mut">${rate}</span></div></div></div>`;
}
async function famCard(d, f, c, party) {
  const box = $('#fam'); if (!box) return;
  const st = S.fam = S.fam && S.fam.fid === f.id && S.fam.n === party.n ? S.fam : { fid: f.id, n: party.n, seats: null, names: [], together: true };
  const I = +f.intl, ft = c.cabin === 'business' ? 'business' : c.fare;
  const price = type => Math.round((ft === 'business' ? d.fares.business : d.fares[ft]) * (type === 'child' ? .75 : 1) / 100) * 100;
  const types = [...Array(party.adults).fill('adult'), ...Array(party.kids).fill('child')];
  const total = types.reduce((a, ty) => a + price(ty), 0);
  box.innerHTML = `<h2>👨‍👩‍👧 ${t('famT')} · ${party.adults} ${t('adults')}${party.kids ? ', ' + party.kids + ' ' + t('kids') : ''}</h2><p class="small mut">${t('famNote')}</p>
    ${st.seats ? `${st.together ? '' : `<p class="small warn-t">${t('notTogether')}</p>`}<div class="fampax">${types.map((ty, i) => `<div class="fp"><span class="pc-seat sm"><small>${t('seat')}</small><b>${st.seats[i]}</b></span>
      <div class="sp"><input data-pn="${i}" placeholder="${t('paxName')}" value="${esc(st.names[i] || (i === 0 && S.user ? S.user.name : ''))}"><div class="small mut">${t(ty)} · ${cur(price(ty), I)}${ty === 'child' ? ' · 🍽 ' + t('sm_child') : ''}${d.exit_rows.includes(parseInt(st.seats[i])) ? ' · ' + t('exitRow') : ''}</div></div></div>`).join('')}</div>
      <div class="row" style="margin-top:12px"><b class="big2">${cur(total, I)}</b><span class="sp"></span><button class="btn line sm" id="famre">↻</button><button class="btn gold" id="fambook">${t('bookN')} · ${party.n}</button></div>`
    : `<button class="btn" id="famfind">${t('findSeats')}</button>`}`;
  const find = async () => { try { const r = await api('auto_seat', { flight_id: f.id, cabin: c.cabin, n: party.n, children: party.kids }); st.seats = r.seats; st.together = r.together; famCard(d, f, c, party); } catch (e) { toast(e.message, 1); } };
  const ff = $('#famfind'); if (ff) ff.onclick = find;
  const fr = $('#famre'); if (fr) fr.onclick = find;
  $$('[data-pn]', box).forEach(i => i.oninput = () => st.names[+i.dataset.pn] = i.value);
  const fb = $('#fambook'); if (fb) fb.onclick = async () => {
    if (!S.user || S.user.role !== 'customer') { sessionStorage.setItem('sk_after', location.hash.slice(1)); location.hash = '#/login'; return; }
    $$('[data-pn]', box).forEach(i => st.names[+i.dataset.pn] = i.value);
    fb.disabled = true;
    try { const r = await api('book_group', { flight_id: f.id, cabin: c.cabin, fare_type: ft, mobile: isMobile() ? 1 : 0, pax: types.map((ty, i) => ({ name: st.names[i] || (i === 0 ? S.user.name : ''), type: ty, seat: st.seats[i], meal: ty === 'child' ? 'child' : c.meal })) });
      S.fam = null; location.hash = '#/pay/G-' + r.group; } catch (e) { toast(e.message, 1); fb.disabled = false; }
  };
}
async function suggestBox(el, ids, add, I, remember) {
  if (!el || !ids.length) return;
  try {
    const r = await api('suggest', { ids }); if (!r.items.length || !el.isConnected) return;
    const nm = p => esc(L(p.name, p.name_ru, KK_NAMES[p.sku] || p.name_ru));
    el.innerHTML = `<div class="card"><h2>✨ ${t('togetherP')}</h2><div class="sugg">${r.items.map(x => `<div class="sg">${thumb(x.product)}<div class="sp"><b>${nm(x.product)}</b><div class="small mut">${t('becauseOf')} «${nm(x.because)}» · ${cur(x.product.price, I)}</div></div><button class="btn sm" data-sg="${x.product.id}">＋</button></div>`).join('')}</div></div>`;
    $$('[data-sg]', el).forEach(b => b.onclick = () => { const x = r.items.find(i => i.product.id == b.dataset.sg); remember(x.product); add(+b.dataset.sg); });
  } catch (e) {}
}

/* ---------------- home and search ---------------- */
const dayL = d => day(d + ' 00:00');
async function vHome(v) {
  const q = Object.assign({ from: 'ALA', to: 'NQZ', trip: 'one', adults: 1, kids: 0, time: 'all' }, JSON.parse(sessionStorage.getItem('sk_q') || '{}'));
  const day0 = n => new Date(Date.now() + 5 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
  q.date = q.date && q.date >= day0(0) ? q.date : day0(1); if (!q.ret || q.ret < q.date) q.ret = new Date(Date.parse(q.date) + 5 * 864e5).toISOString().slice(0, 10);
  const opt = (sel, any) => (any ? `<option value="">${t('anywhere')}</option>` : '') + S.airports.map(a => `<option value="${a.code}" ${sel === a.code ? 'selected' : ''}>${esc(a.city)} (${a.code})</option>`).join('');
  const num = (id, val, min, max) => `<select id="${id}">${Array.from({ length: max - min + 1 }, (_, i) => `<option ${i + min === +val ? 'selected' : ''}>${i + min}</option>`).join('')}</select>`;
  v.innerHTML = `<section class="hero"><div class="row" style="gap:10px;flex-wrap:wrap"><h1 style="margin:0">${t('heroT')}</h1><span class="sp"></span>
      <div class="seg mini light"><button data-trip="one" class="${q.trip === 'one' ? 'on' : ''}">${t('oneWay')}</button><button data-trip="round" class="${q.trip === 'round' ? 'on' : ''}">${t('roundTrip')}</button></div></div><p>${t('heroS')}</p>
    <form class="search s2" id="sf">
      <div class="field"><label for="from">${t('from')}</label><select id="from">${opt(q.from)}</select></div>
      <div class="field"><label for="to">${t('to')}</label><select id="to">${opt(q.to, true)}</select></div>
      <div class="field"><label for="date">${t('date')}</label><input type="date" id="date" value="${q.date}" min="${day0(0)}"></div>
      <div class="field ${q.trip === 'round' ? '' : 'hide'}" id="retf"><label for="ret">${t('retDate')}</label><input type="date" id="ret" value="${q.ret}" min="${q.date}"></div>
      <div class="field pax"><label>${t('paxN')}</label><div class="row" style="gap:6px">${num('ad', q.adults, 1, 6)}<span class="small">${t('adults')}</span>${num('kd', q.kids, 0, 4)}<span class="small">${t('kids')}</span></div></div>
      <button class="btn gold">${t('find')}</button></form></section>
    <div class="chips" id="tchips">${['all', 'morning', 'day', 'evening'].map(k => `<button data-tm="${k}" class="${q.time === k ? 'on' : ''}">${t('t_' + k)}</button>`).join('')}</div>
    <div id="cal"></div><div id="res"></div><div id="home"></div>`;
  const save = () => { Object.assign(q, { from: $('#from').value, to: $('#to').value, date: $('#date').value || q.date, ret: $('#ret').value || q.ret, adults: +$('#ad').value, kids: Math.min(+$('#kd').value, 2 * +$('#ad').value) }); sessionStorage.setItem('sk_q', JSON.stringify(q)); };
  const band = f => { const h = +f.dep_at.slice(11, 13); return h < 12 && h >= 5 ? 'morning' : h < 18 && h >= 12 ? 'day' : 'evening'; };
  // flights of the chosen day only; when that day has none left, say so and offer the nearest days
  const list = (all, title, dsel) => { const tm = all.filter(f => q.time === 'all' || band(f) === q.time), same = tm.filter(f => f.dep_at.slice(0, 10) === dsel);
    const l = same.length ? same : tm;
    const note = !same.length && tm.length ? `<div class="card noday">${L('No more flights on', 'На', 'Бұл күні')} <b>${dsel ? dayL(dsel) : ''}</b>${L(': the nearest ones are below.', ' рейсов больше нет: ниже ближайшие.', ' рейс қалмады: төменде ең жақындары.')}</div>` : '';
    return (title ? `<h2 class="sec">${title}</h2>` : '') + note + (l.length ? l.map(f => `<a class="card fl" href="#/flight/${f.id}" style="display:grid;color:inherit">
      <div class="times"><div><b>${hm(f.dep_at)}</b><div class="small mut">${esc(f.origin_city)} ${f.origin}</div></div>
        <div class="dur">${Math.floor(f.duration_min / 60)}${L('h', ' ч', ' сағ')} ${f.duration_min % 60}${L('m', ' мин', ' мин')}</div>
        <div><b>${hm(f.arr_at)}</b><div class="small mut">${esc(f.dest_city)} ${f.dest}</div></div></div>
      <div class="meta small"><div><b>${f.flight_no}</b> · ${day(f.dep_at)} · ${f.aircraft}</div>
        <div class="row" style="margin-top:6px"><span class="badge ${f.seats_left < 15 ? 'b-warn' : 'b-mut'}">${f.seats_left} ${t('seatsLeft')}</span><span class="badge ${f.ontime < 70 ? 'b-warn' : 'b-ok'}">${f.ontime}% ${t('onTime')}</span>${f.promo_pct ? `<span class="badge b-gold">−${f.promo_pct}%</span>` : ''}</div></div>
      <div class="price"><span class="small mut">${t('fromP')}</span>${cur(Math.round(f.price * .85 / 100) * 100, f.intl)}${q.adults + q.kids > 1 ? `<span class="small mut">× ${q.adults + q.kids}</span>` : ''}</div></a>`).join('') : `<div class="card empty">${t('noFlights')}</div>`); };
  const run = async () => {
    save();
    const [a, b, cal] = await Promise.all([api('search', { from: q.from, to: q.to, date: q.date }), q.trip === 'round' && q.to ? api('search', { from: q.to, to: q.from, date: q.ret }) : null, q.to ? api('calendar', { from: q.from, to: q.to }) : null]);
    $('#res').innerHTML = b ? `<div class="grid g2 rt"><div>${list(a.flights, '✈ ' + t('outbound'), q.date)}</div><div>${list(b.flights, '↩ ' + t('inbound'), q.ret)}</div></div>` : list(a.flights, '', q.date);
    if (cal && cal.days.length) { const mn = Math.min(...cal.days.map(x => +x.fare)), mx = Math.max(...cal.days.map(x => +x.fare));
      $('#cal').innerHTML = `<div class="card calc"><h3>${t('calT')}</h3><div class="calstrip">${cal.days.map(x => `<button data-cd="${x.d}" class="${x.d === q.date ? 'on' : ''} ${+x.fare === mn ? 'low' : ''}"><span>${day(x.d + ' 00:00')}</span><b>${cur(Math.round(x.fare * .85 / 100) * 100, cal.intl)}</b><i style="height:${(8 + 22 * (x.fare - mn) / Math.max(1, mx - mn)).toFixed(0)}px"></i></button>`).join('')}</div></div>`;
      $$('[data-cd]').forEach(x => x.onclick = () => { $('#date').value = x.dataset.cd; run(); }); const on = $('.calstrip .on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' }); } else $('#cal').innerHTML = '';
  };
  $$('[data-trip]').forEach(b => b.onclick = () => { q.trip = b.dataset.trip; $$('[data-trip]').forEach(x => x.classList.toggle('on', x === b)); $('#retf').classList.toggle('hide', q.trip !== 'round'); run(); });
  $$('[data-tm]').forEach(b => b.onclick = () => { q.time = b.dataset.tm; $$('[data-tm]').forEach(x => x.classList.toggle('on', x === b)); run(); });
  $('#sf').onsubmit = e => { e.preventDefault(); run(); };
  ['from', 'to', 'ad', 'kd'].forEach(id => $('#' + id).onchange = run);
  // while a date is being typed the field is briefly empty: wait until it holds a whole date
  let dt; ['date', 'ret'].forEach(id => $('#' + id).onchange = $('#' + id).oninput = () => { clearTimeout(dt); dt = setTimeout(() => { if (/^\d{4}-\d{2}-\d{2}$/.test($('#' + id).value)) { if ($('#ret').value < $('#date').value) $('#ret').value = $('#date').value; $('#ret').min = $('#date').value; run(); } }, 400); });
  await run();
  homeBlock(q.from === 'NQZ' ? 'NQZ' : 'ALA', run);
}
async function homeBlock(from, run) {
  const h = await api('home', { from }); const el = $('#home'); if (!el) return;
  const hues = ['#1f5fbf', '#b8893a', '#11805a', '#7a4fb0', '#c0322b', '#0f7c8c'];
  el.innerHTML = `${h.promos.length ? `<h2 class="sec">${t('promosT')}</h2><div class="promos">${h.promos.map(p => `<div class="promo ${p.segment === h.segment ? 'mine' : ''}"><b>−${p.discount_pct}%</b><span>${esc(p.name)}</span><small>${t('seg_' + p.segment)} · ${t('sc_' + p.scope)}${p.segment === h.segment ? ' · ✓ ' + t('forYou') : ''}</small></div>`).join('')}</div>` : ''}
    <div class="row"><h2 class="sec">${t('whereTo')} ${from === 'ALA' ? L('Almaty', 'Алматы', 'Алматы') : L('Astana', 'Астаны', 'Астана')}</h2><span class="sp"></span><div class="seg mini"><button data-hf="ALA" class="${from === 'ALA' ? 'on' : ''}">ALA</button><button data-hf="NQZ" class="${from === 'NQZ' ? 'on' : ''}">NQZ</button></div></div>
    <div class="dests">${h.dest.map((x, i) => `<button class="dst" data-dto="${x.dest}" style="--h:${hues[i % hues.length]}"><span class="dc">${esc(x.country)}</span><b>${esc(x.city)}</b>
      <span class="dw">${x.temp > 0 ? '+' : ''}${x.temp}° · ${x.local}</span><span class="dp">${t('fromP')} <b>${cur(x.light, +x.intl)}</b></span></button>`).join('')}</div>`;
  $$('[data-hf]', el).forEach(b => b.onclick = () => homeBlock(b.dataset.hf, run));
  $$('[data-dto]', el).forEach(b => b.onclick = () => { $('#from').value = from; $('#to').value = b.dataset.dto; scrollTo({ top: 0, behavior: 'smooth' }); run(); });
}

/* ---------------- pay: one ticket or a family group ---------------- */
async function vPay2(v, code) {
  if (!code.startsWith('G-')) return vPay(v, code);
  const g = code.slice(2), d = await api('my_orders');
  const list = d.orders.filter(o => o.group_code === g);
  if (!list.length) throw new Error('Order not found');
  const due = list.filter(o => o.status === 'booked'); if (!due.length) { location.hash = '#/trips'; return; }
  const o0 = list[0], I = +o0.intl, total = due.reduce((a, o) => a + +o.total, 0);
  v.innerHTML = `<div class="grid g2"><div class="card"><span class="testbadge">${t('testMode')}</span><h1 style="margin-top:10px">${t('pay')} ${cur(total, I)}</h1>
    <p class="mut">${esc(o0.origin_city)} → ${esc(o0.dest_city)} · ${o0.flight_no} · ${day(o0.dep_at)} ${hm(o0.dep_at)}</p>
    <div class="paycard"><div class="row"><b>SkyOps Pay</b><span class="sp"></span><span class="testbadge">TEST</span></div><div class="no num">4242 4242 4242 4242</div><div class="row small"><span>TEST CARD</span><span class="sp"></span><span>12/30</span></div></div>
    <p class="small mut">${t('testNote')}</p><button class="btn ok" id="pay" style="width:100%">${t('payGroup')} · ${cur(total, I)}</button></div>
    <div class="card"><h2>${t('groupL')} ${g}</h2>${due.map(o => `<div class="sumline"><span><b>${o.seat}</b> · ${esc(o.pax_name || '')} <span class="small mut">${t(o.pax_type)} · ${t('fr_' + o.fare_type)}</span></span><span>${cur(o.total, I)}</span></div>`).join('')}
      <div class="sumline tot"><span>${t('total')}</span><span>${curFull(total, I)}</span></div></div></div>`;
  $('#pay').onclick = async () => { $('#pay').disabled = true; await api('pay_group', { group: g });
    v.innerHTML = `<div class="card" style="text-align:center;padding:40px 20px"><div style="font-size:48px">✓</div><h1>${t('paid')}</h1><p class="mut">${due.map(o => `<b>${o.code}</b> · ${o.seat}`).join('<br>')}</p><a class="btn" href="#/trips">${t('toTrips')}</a></div>`; };
}

/* ---------------- trips ---------------- */
const BAGSTEPS = ['dropped', 'screened', 'loaded', 'in_flight', 'belt', 'collected'];
function realBags(o) {
  if (!o.bags || !o.bags.length) return bagBox(o);
  return `<div class="bags"><div class="row"><b>🧳 ${t('bagTrack')}</b><span class="sp"></span><span class="small mut">${o.bags.map(b => `<span class="tag">${b.tag} · ${b.weight} kg</span>`).join(' ')}</span></div>
    ${o.bags.slice(0, 1).map(b => { const k = BAGSTEPS.indexOf(b.state); return `<div class="btrack">${BAGSTEPS.map((s, i) => `<div class="bt ${i < k ? 'done' : i === k ? 'now' : ''}"><i></i><span>${t('bagState_' + s)}${s === 'belt' && b.belt ? ' ' + b.belt : ''}</span></div>`).join('')}</div>`; }).join('')}</div>`;
}
function qrSVG(text) { try { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) { return ''; } }
function liveMini(o) {
  const A = Object.fromEntries((S.airports || []).map(a => [a.code, a])); const a = A[o.origin], b = A[o.dest]; if (!a || !b || !window.WORLD) return '';
  const c = arc({ lon: +a.lon, lat: +a.lat }, { lon: +b.lon, lat: +b.lat });
  const d0 = tms(o.dep_at) + o.delay_min * 6e4, d1 = tms(o.arr_at) + o.delay_min * 6e4, p = Math.min(.99, Math.max(.01, (nowMs() - d0) / (d1 - d0)));
  const [x, y, ang] = onArc(c, p), pad = 60, x0 = Math.max(0, Math.min(c.x1, c.x2, c.cx) - pad), y0 = Math.max(0, Math.min(c.y1, c.y2, c.cy) - pad), w = Math.max(c.x1, c.x2, c.cx) + pad - x0, h = Math.max(c.y1, c.y2, c.cy) + pad - y0;
  const km = Math.round(6371 * Math.acos(Math.min(1, Math.sin(a.lat * Math.PI / 180) * Math.sin(b.lat * Math.PI / 180) + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.cos((b.lon - a.lon) * Math.PI / 180))));
  return `<div class="livemini"><div class="row small"><b>🛰 ${t('liveT')}</b><span class="sp"></span><span>${Math.round(km * (1 - p)).toLocaleString('ru-RU')} ${t('kmLeft')} · ETA ${hm(addMin(o.arr_at, +o.delay_min))}</span></div>
    <svg viewBox="${x0} ${y0} ${w} ${h}" class="wmap"><path d="${WORLD.d}" class="land"/><path d="${WORLD.kz}" class="kz"/><path d="M${c.x1},${c.y1} Q${c.cx},${c.cy} ${c.x2},${c.y2}" class="rt" stroke="#f2c14e" stroke-dasharray="4 4" stroke-width="1.4"/>
      <circle cx="${c.x1}" cy="${c.y1}" r="3" fill="#9fb3cf"/><circle cx="${c.x2}" cy="${c.y2}" r="3" fill="#f2c14e"/><g class="pl" transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><g transform="rotate(${(ang + 90).toFixed(0)}) scale(1.2)">${PLANE}</g></g></svg>
    <div class="ptrack"><i style="width:${(p * 100).toFixed(0)}%"></i></div></div>`;
}
async function vTrips2(v) {
  const d = await api('my_orders'); S.rate = d.rate || S.rate; syncClock(d.now);
  const flow = ['booked', 'paid', 'checked_in', 'boarded', 'completed'];
  const up = d.orders.filter(o => !['completed', 'cancelled'].includes(o.status));
  const dests = [...new Set(up.slice(0, 3).map(o => o.dest))]; const dinfo = {};
  await Promise.all(dests.map(async c => dinfo[c] = await api('dest', { code: c })));
  v.innerHTML = `<h1>${t('trips')}</h1><p class="mut">${esc(d.customer.name)} · <span class="badge b-gold">${t('tier_' + d.tier)}</span> · ✈ ${d.miles.toLocaleString('ru-RU')} ${t('milesL')} · ${d.flown} ${t('flown')} · <a href="#/profile">${t('profile')}</a></p>` +
    (d.orders.length ? d.orders.map(o => {
      const i = flow.indexOf(o.status), I = +o.intl, toDep = tms(o.dep_at) - nowMs();
      const canCheck = o.status === 'paid' && toDep < 30 * 3600e3;
      const canAdd = ['booked', 'paid', 'checked_in'].includes(o.status) && toDep > 3 * 3600e3;
      const live = ['paid', 'checked_in'].includes(o.status) && toDep > 3600e3;
      const goods = o.items.filter(x => x.category !== 'service' && x.sku !== 'ML-BIZ');
      const di = dinfo[o.dest] && !['completed', 'cancelled'].includes(o.status) ? dinfo[o.dest] : null;
      return `<div class="card trip" id="tr-${o.code}"><div class="row"><div><h2 style="margin:0">${esc(o.origin_city)} → ${esc(o.dest_city)}</h2><div class="small mut">${o.flight_no} · ${day(o.dep_at)} ${hm(o.dep_at)} · ${o.cabin === 'business' ? t('business') : t('fr_' + o.fare_type)} ${o.seat} · ${t('order')} ${o.code}${o.pax_name ? ' · ' + esc(o.pax_name) : ''}${o.group_code ? ` · ${t('groupL')} ${o.group_code}` : ''}</div></div><span class="sp"></span>${stBadge(o.status)}</div>
        ${o.status === 'cancelled' ? (o.refund_amount > 0 ? `<p class="small ok-t">${t('refunded')}: ${cur(o.refund_amount, I)}</p>` : '') : `<div class="steps">${flow.map((s, k) => `<div class="step ${k < i ? 'done' : k === i ? 'done now' : ''}">${t('st_' + s)}</div>`).join('')}</div>`}
        ${di ? `<div class="dline small"><span>🌡 ${di.temp > 0 ? '+' : ''}${di.temp}°</span><span>🕑 ${di.local} ${t('localTime')}</span><span>💱 ${di.currency}${di.currency !== 'KZT' ? ` · 1 USD = ${di.per_usd}` : ''}</span></div>` : ''}
        ${['checked_in', 'boarded'].includes(o.status) ? `<div class="tpass"><div class="tp-l"><div class="tp-h">${t('boardingPass')} · ${o.cabin === 'business' ? 'BUSINESS' : 'ECONOMY'}</div><div class="tp-r"><div><small>${o.origin}</small><b>${hm(o.dep_at)}</b></div><span>✈</span><div><small>${o.dest}</small><b>${hm(o.arr_at)}</b></div></div>
            <div class="tp-g"><div><small>${t('flight')}</small><b>${o.flight_no}</b></div><div><small>${t('gate')}</small><b>${o.gate || '—'}</b></div><div><small>${t('seat')}</small><b>${o.seat}</b></div><div><small>${t('boarding')}</small><b>${hm(addMin(o.dep_at, +o.delay_min - 40))}</b></div></div>
            <div class="small">${esc(o.pax_name || d.customer.name)}${o.special_meal ? ' · 🍽 ' + t('sm_' + o.special_meal) : ''}</div></div><div class="tp-q">${qrSVG(`SKYOPS|${o.flight_no}|${o.dep_at.slice(0, 10)}|${o.seat}|${o.code}`)}<small>${t('showQR')}</small></div></div>` : ''}
        ${o.flight_status === 'departed' && ['boarded', 'checked_in', 'completed'].includes(o.status) ? liveMini(o) : ''}
        ${goods.length ? `<div class="ordered"><span class="small mut">${t('ordered')}:</span>${goods.map(x => `<span class="chip">${thumb(x)}${esc(pname(x))} × ${x.qty}${x.price ? '' : ' · ' + t('included')}</span>`).join('')}</div>` : ''}
        ${o.status === 'cancelled' ? '' : realBags(o)}
        ${o.status === 'completed' ? (o.stars ? `<p class="small">${t('yourRating')}: <span class="gold-t">${'★'.repeat(o.stars)}</span></p>` : `<div class="rate" data-rt="${o.code}"><b>${t('rateT')}</b> <span class="stars">${[1, 2, 3, 4, 5].map(n => `<button data-st="${n}">★</button>`).join('')}</span><span class="small mut">${t('rateNote')}</span><div class="rbody hide"><textarea rows="2" placeholder="${t('commentPh')}"></textarea><button class="btn sm">${t('sendAnswer')}</button></div></div>`) : ''}
        <div class="row" style="margin-top:10px;flex-wrap:wrap;gap:6px"><span class="small mut">${fsBadge(o.flight_status)}${o.delay_min > 0 ? ` +${o.delay_min} min` : ''} · ${cur(o.total, I)}${+o.miles_used ? ` · ✈ −${o.miles_used}` : ''}</span><span class="sp"></span>
          ${canAdd ? `<a class="btn sm line" href="#/menu" data-ctx="${o.code}">＋ ${t('menu')}</a><a class="btn sm line" href="#/shop" data-ctx="${o.code}">＋ ${t('shop')}</a>` : ''}
          ${o.status === 'booked' ? `<a class="btn sm" href="#/pay/${o.group_code ? 'G-' + o.group_code : o.code}">${t('pay')}</a>` : ''}
          ${canCheck ? `<button class="btn sm ok" data-ci="${o.code}">${t('checkin')}</button>` : ''}
          ${live && o.cabin === 'economy' && toDep > 2 * 3600e3 ? `<button class="btn sm gold" data-up="${o.code}">👑 ${t('upgradeB')}</button>` : ''}
          ${live ? `<button class="btn sm line" data-ex="${o.code}">${t('changeB')}</button><button class="btn sm line" data-rf="${o.code}">${t('refundB')}</button>` : ''}
          ${o.status === 'booked' ? `<button class="btn sm line" data-cx="${o.code}">${t('cancel')}</button>` : ''}</div><div class="tx" id="tx-${o.code}"></div></div>`;
    }).join('') : `<div class="card empty">${t('none')}</div>`);
  $$('[data-ctx]').forEach(x => x.onclick = () => S.ctx = x.dataset.ctx);
  $$('[data-ci]').forEach(b => b.onclick = async () => { try { await api('checkin', { code: b.dataset.ci }); toast('✓ ' + t('st_checked_in')); route(); } catch (e) { toast(e.message, 1); } });
  $$('[data-cx]').forEach(b => b.onclick = async () => { if (!b.dataset.armed) { b.dataset.armed = 1; b.textContent = t('sure'); return; } await api('cancel', { code: b.dataset.cx }); route(); });
  const box = code => $('#tx-' + code);
  $$('[data-rf]').forEach(b => b.onclick = async () => { const code = b.dataset.rf, q = await api('refund_quote', { code }), o = d.orders.find(x => x.code === code), I = +o.intl;
    box(code).innerHTML = `<div class="txbox"><p>${t('refundQ')} <b>${cur(q.refund, I)}</b>${q.fee ? ` · ${t('feeL')} ${cur(q.fee, I)}` : ''}${q.miles_back ? ` · ✈ +${q.miles_back} ${t('milesL')}` : ''}<br><span class="small mut">${t('fr_' + q.fare_type)}: ${t(q.rule === 'full' ? 'refFull' : q.rule === 'fee' ? 'refFee' : 'refNo')}</span></p><button class="btn sm bad" id="rfok">${t('confirmRefund')}</button></div>`;
    $('#rfok').onclick = async () => { try { const r = await api('refund', { code }); toast(`✓ ${t('refunded')} ${cur(r.refund, I)}`); route(); } catch (e) { toast(e.message, 1); } }; });
  $$('[data-ex]').forEach(b => b.onclick = async () => { const code = b.dataset.ex, r = await api('exchange_options', { code }), o = d.orders.find(x => x.code === code), I = +o.intl;
    box(code).innerHTML = r.allowed ? `<div class="txbox"><div class="exl">${r.flights.map(f => `<button data-nf="${f.id}"><b>${day(f.dep_at)} ${hm(f.dep_at)}</b><span class="small">${f.flight_no}</span><span class="small ${f.pay ? 'warn-t' : 'ok-t'}">${f.pay ? t('payDiff') + ' ' + cur(f.pay, I) : t('free2')}</span></button>`).join('')}</div></div>` : `<p class="small warn-t">${t('noChange')}</p>`;
    $$('[data-nf]', box(code)).forEach(x => x.onclick = async () => { if (!x.dataset.armed) { $$('[data-nf]', box(code)).forEach(y => y.classList.remove('on')); x.dataset.armed = 1; x.classList.add('on'); return; }
      try { const r2 = await api('exchange', { code, flight_id: +x.dataset.nf }); toast(`✓ ${t('seat')} ${r2.seat}${r2.paid ? ' · ' + cur(r2.paid, I) : ''}`); route(); } catch (e) { toast(e.message, 1); } }); });
  $$('[data-up]').forEach(b => b.onclick = async () => { const code = b.dataset.up; try { const r = await api('upgrade_info', { code }), o = d.orders.find(x => x.code === code), I = +o.intl;
    const mid = Math.round((r.suggest[0] + r.suggest[1]) / 2 / 1000) * 1000;
    box(code).innerHTML = `<div class="txbox up"><b>👑 ${t('upgradeT')}</b><p class="small mut">${t('upgradeNote')}</p><div class="row"><input type="range" id="bid-${code}" min="5000" max="${Math.max(10000, Math.round(r.gap / 1000) * 1000)}" step="1000" value="${mid}"><b class="big2" id="bv-${code}">${cur(mid, I)}</b></div>
      <div class="row small mut"><span>${r.free} ${L('Business seats free', 'мест в бизнесе свободно', 'бизнесте бос орын')}</span><span class="sp"></span><button class="btn sm gold" id="bs-${code}">${t('sendBid')}</button></div><div id="br-${code}"></div></div>`;
    const rg = $('#bid-' + code); rg.oninput = () => $('#bv-' + code).textContent = cur(+rg.value, I);
    $('#bs-' + code).onclick = async () => { const res = await api('upgrade_bid', { code, bid: +rg.value });
      $('#br-' + code).innerHTML = res.status === 'accepted' ? `<p class="ok-t"><b>✓ ${t('bidOk')}: ${res.seat}</b></p>` : res.why === 'full' ? `<p class="warn-t">${t('bidFull')}</p>` : `<p class="warn-t">${t('bidLow')} ${cur(res.hint, I)}</p>`;
      if (res.status === 'accepted') setTimeout(route, 1800); }; } catch (e) { toast(e.message, 1); } });
  $$('[data-rt]').forEach(r => { let stars = 0; const body = $('.rbody', r);
    $$('[data-st]', r).forEach(b => b.onclick = () => { stars = +b.dataset.st; $$('[data-st]', r).forEach(x => x.classList.toggle('on', +x.dataset.st <= stars)); body.classList.remove('hide'); });
    $('.btn', body).onclick = async () => { const res = await api('review', { code: r.dataset.rt, stars, comment: $('textarea', body).value }); r.innerHTML = `<p class="ok-t">✓ ${t('thanks')}${res.miles ? ` +${res.miles} ${t('milesL')}` : ''}</p>`; }; });
}

/* ---------------- profile: miles, preferences, notifications ---------------- */
async function vProfile2(v) {
  const [d, m, n] = await Promise.all([api('my_orders'), api('miles'), api('notifs')]);
  const c = d.customer, nextAt = { blue: 8000, silver: 25000, gold: 60000 }[m.tier];
  v.innerHTML = `<h1>${t('profile')}</h1><div class="grid g2">
    <div class="card"><h2>${esc(c.name)}</h2><p class="mut">${esc(c.email)}<br>${esc(c.phone || '')} · ${esc(c.city || '')}</p><p>${t('travelAs')}: <b>${t('seg_' + c.segment)}</b> · ${d.flown} ${t('flown')}</p>
      <h3>${t('prefsT')}</h3><div class="grid g2"><div class="field"><label>${t('prefSeat')}</label><select id="pseat"><option value="">${t('noPref')}</option>${['window', 'aisle'].map(x => `<option value="${x}" ${c.pref_seat === x ? 'selected' : ''}>${t('ps_' + x)}</option>`).join('')}</select></div>
        <div class="field"><label>${t('prefMeal')}</label><select id="pmeal"><option value="">${t('stdMeal')}</option>${['halal', 'vegetarian', 'child', 'gluten_free'].map(x => `<option value="${x}" ${c.pref_meal === x ? 'selected' : ''}>${t('sm_' + x)}</option>`).join('')}</select></div></div>
      ${d.promos.length ? `<h3>${t('yourOffers')}</h3>${d.promos.map(p => `<div class="row" style="padding:4px 0"><span class="badge b-gold">−${p.discount_pct}%</span><b>${esc(p.name)}</b></div>`).join('')}` : ''}</div>
    <div class="card mcard tier-${m.tier}"><div class="row"><h2 style="margin:0">✈ ${t('milesT')}</h2><span class="sp"></span><span class="badge b-gold">${t('tier_' + m.tier)}</span></div>
      <div class="mbal num">${m.balance.toLocaleString('ru-RU')}</div>${m.next ? `<div class="ptrack"><i style="width:${Math.min(100, m.earned12 / nextAt * 100).toFixed(0)}%"></i></div><p class="small mut">${m.next.need.toLocaleString('ru-RU')} ${t('milesL')} ${t('toNext')} ${t('tier_' + m.next.tier)} · ${m.earned12.toLocaleString('ru-RU')} / ${nextAt.toLocaleString('ru-RU')}</p>` : ''}
      <p class="small mut">${t('earnRule')}</p><div class="mhist">${m.history.slice(0, 8).map(h => `<div class="row small"><span class="sp">${t('mr_' + h.reason) === 'mr_' + h.reason ? esc(h.reason) : t('mr_' + h.reason)} <span class="mut">· ${day(h.created_at)}</span></span><b class="${h.delta > 0 ? 'ok-t' : 'bad-t'}">${h.delta > 0 ? '+' : ''}${(+h.delta).toLocaleString('ru-RU')}</b></div>`).join('')}</div></div></div>
    <div class="card"><h2>🔔 ${t('bell')}</h2>${n.list.length ? n.list.map(x => notifRow(x)).join('') : `<p class="mut">${t('noNotif')}</p>`}</div>`;
  const savePrefs = async () => { await api('prefs', { pref_seat: $('#pseat').value, pref_meal: $('#pmeal').value }); toast('✓ ' + t('savedPrefs')); };
  $('#pseat').onchange = $('#pmeal').onchange = savePrefs;
}

/* ---------------- notifications ---------------- */
function notifText(x) {
  const p = x.params || {};
  const T3 = {
    delay: [`${p.flight} is delayed by ${p.min} min${p.reason ? ' (' + t('dr_' + p.reason) + ')' : ''}. New departure ${p.dep || ''}.`, `Рейс ${p.flight} задерживается на ${p.min} мин${p.reason ? ' (' + t('dr_' + p.reason) + ')' : ''}. Новое время вылета ${p.dep || ''}.`, `${p.flight} рейсі ${p.min} минутқа кешігеді${p.reason ? ' (' + t('dr_' + p.reason) + ')' : ''}. Жаңа ұшу уақыты ${p.dep || ''}.`],
    gate: [`${p.flight}: boarding gate changed to ${p.gate}.`, `${p.flight}: выход на посадку изменён — ${p.gate}.`, `${p.flight}: отырғызу шығуы өзгерді — ${p.gate}.`],
    boarding: [`${p.flight}: boarding has started at gate ${p.gate}.`, `${p.flight}: началась посадка, выход ${p.gate}.`, `${p.flight}: отырғызу басталды, шығу ${p.gate}.`],
    cancelled: [`${p.flight} is cancelled. Choose another flight or a full refund in My trips.`, `Рейс ${p.flight} отменён. Выберите другой рейс или полный возврат в «Мои поездки».`, `${p.flight} рейсі тоқтатылды. «Сапарларым» бөлімінде басқа рейс немесе толық қайтаруды таңдаңыз.`],
    arrived: [`Welcome to ${p.city}! Your bags arrive on belt ${p.belt}.`, `Добро пожаловать в ${p.city}! Багаж на ленте ${p.belt}.`, `${p.city} қаласына қош келдіңіз! Багаж ${p.belt}-лентада.`],
    bag: [`Bags dropped: ${p.tags}.${p.fee ? ' Fee ' + money(p.fee) + '.' : ''}`, `Багаж сдан: ${p.tags}.${p.fee ? ' Доплата ' + money(p.fee) + '.' : ''}`, `Багаж тапсырылды: ${p.tags}.${p.fee ? ' Қосымша төлем ' + money(p.fee) + '.' : ''}`],
    case: [`Your case #${p.id} is now: ${t('c_' + p.status)}.`, `Ваше обращение №${p.id}: ${t('c_' + p.status)}.`, `№${p.id} өтінішіңіз: ${t('c_' + p.status)}.`],
    offer: [`A gift for you: ${t('of_' + p.offer)}. We would love to see you on board again.`, `Подарок для вас: ${t('of_' + p.offer)}. Будем рады видеть вас снова на борту.`, `Сізге сыйлық: ${t('of_' + p.offer)}. Сізді бортта қайта күтеміз.`],
    miles: [`+${p.n} miles credited.`, `Начислено ${p.n} миль.`, `${p.n} миль есептелді.`],
    promo: [`New offer: −${p.pct}% on your next booking.`, `Новая акция: −${p.pct}% на следующее бронирование.`, `Жаңа акция: келесі брондауға −${p.pct}%.`],
    refund: [`Refund for ${p.code}: ${money(p.amount)} back to your card.`, `Возврат по ${p.code}: ${money(p.amount)} вернётся на карту.`, `${p.code} бойынша қайтару: ${money(p.amount)} картаға қайтады.`],
    exchange: [`Changed to ${p.flight} on ${p.dep ? day(p.dep) + ' ' + hm(p.dep) : ''}, seat ${p.seat}.`, `Билет переоформлен на ${p.flight}, ${p.dep ? day(p.dep) + ' ' + hm(p.dep) : ''}, место ${p.seat}.`, `Билет ${p.flight} рейсіне ауыстырылды, ${p.dep ? day(p.dep) + ' ' + hm(p.dep) : ''}, орын ${p.seat}.`],
    upgrade: [`Upgrade accepted! You fly Business, seat ${p.seat}.`, `Повышение принято! Вы летите бизнесом, место ${p.seat}.`, `Класс көтерілді! Бизнеспен ұшасыз, орын ${p.seat}.`]
  }[x.kind];
  return T3 ? L(...T3) : x.kind;
}
const NI = { delay: '⏱', gate: '🚪', boarding: '🛫', cancelled: '⚠', arrived: '🛬', bag: '🧳', case: '✉', offer: '🎁', miles: '✈', promo: '🏷', refund: '💳', exchange: '🔁', upgrade: '👑' };
const notifRow = x => `<div class="nrow ${+x.seen ? '' : 'new'}"><span class="evi">${NI[x.kind] || '•'}</span><div class="sp"><div>${esc(notifText(x))}</div><div class="small mut">${day(x.created_at)} ${hm(x.created_at)}${x.code ? ' · ' + x.code : ''}</div></div></div>`;
async function bellInit() {
  const w = $('#who'); if (!w || !S.user || S.user.role !== 'customer' || $('#bell')) return;
  w.insertAdjacentHTML('afterbegin', `<button id="bell" class="theme-btn" aria-label="${t('bell')}"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2zm6-6V11a6 6 0 0 0-5-5.9V4a1 1 0 0 0-2 0v1.1A6 6 0 0 0 6 11v5l-2 2v1h16v-1z"/></svg><i id="bellN"></i></button>`);
  const n = await api('notifs').catch(() => null); if (!n) return;
  const b = $('#bellN'); if (b) { b.textContent = n.unread || ''; b.style.display = n.unread ? 'flex' : 'none'; }
  $('#bell').onclick = async () => {
    const old = $('#npanel'); if (old) { old.remove(); return; }
    const r = await api('notifs');
    document.body.insertAdjacentHTML('beforeend', `<div id="npanel" class="npanel"><div class="row"><b>🔔 ${t('bell')}</b><span class="sp"></span><button class="btn sm line" id="nx">✕</button></div>${r.list.length ? r.list.slice(0, 12).map(notifRow).join('') : `<p class="mut">${t('noNotif')}</p>`}</div>`);
    $('#nx').onclick = () => $('#npanel').remove();
    if (r.unread) { await api('notifs_seen'); $('#bellN').style.display = 'none'; }
  };
}

/* ---------------- chat assistant ---------------- */
function chatReply(r) {
  const p = r.p || {};
  const bagLine = { light: L('Light: hand luggage 8 kg only; a 23 kg bag can be added in Services.', 'Light: только ручная кладь 8 кг; багаж 23 кг можно докупить в «Услугах».', 'Light: тек қол жүгі 8 кг; 23 кг багажды «Қызметтерден» қосуға болады.'),
    standard: L('Standard: 1 bag × 23 kg + hand luggage 8 kg.', 'Standard: 1 место × 23 кг + ручная кладь 8 кг.', 'Standard: 1 орын × 23 кг + қол жүгі 8 кг.'), flex: L('Flex: 2 bags × 23 kg + hand luggage 8 kg.', 'Flex: 2 места × 23 кг + ручная кладь 8 кг.', 'Flex: 2 орын × 23 кг + қол жүгі 8 кг.'),
    business: L('Business: 2 bags × 32 kg + hand luggage 2 × 8 kg.', 'Бизнес: 2 места × 32 кг + ручная кладь 2 × 8 кг.', 'Бизнес: 2 орын × 32 кг + қол жүгі 2 × 8 кг.') };
  switch (r.intent) {
    case 'baggage': return (p.fare || p.cabin ? L('Your ticket — ', 'Ваш билет — ', 'Сіздің билет — ') + bagLine[p.cabin === 'business' ? 'business' : p.fare] : Object.values(bagLine).join('\n')) + '\n' + L('Each extra kg is 1 500 ₸, an extra bag 12 000 ₸ (max 32 kg). Track your bags in My trips.', 'Каждый лишний кг — 1 500 ₸, доп. место — 12 000 ₸ (не больше 32 кг). Отслеживайте багаж в «Мои поездки».', 'Әр артық кг — 1 500 ₸, қосымша орын — 12 000 ₸ (32 кг-нан аспауы керек). Багажды «Сапарларымда» бақылаңыз.');
    case 'flight': return `${p.flight_no} ${p.origin} → ${p.dest} (${p.city}) · ${day(p.dep_at)} ${hm(p.dep_at)} · ${t('gate')} ${p.gate || '—'} · ${t('seat')} ${p.seat}\n` + (+p.delay_min >= 15 ? L(`Delayed by ${p.delay_min} min.`, `Задержка ${p.delay_min} мин.`, `${p.delay_min} мин кешігу.`) : L('On time.', 'По расписанию.', 'Кесте бойынша.')) + ' ' + t('fs_' + p.fs);
    case 'noflight': return L('You have no upcoming flights. Shall we find one?', 'У вас нет предстоящих рейсов. Найти рейс?', 'Алдағы рейстеріңіз жоқ. Рейс іздейік пе?');
    case 'refund': return L('Refund and change rules:', 'Правила возврата и обмена:', 'Қайтару және ауыстыру ережелері:') + `\n• Light — ${t('refNo')}, ${t('chgNo')}\n• Standard — ${t('refFee')} (20 000 ₸), ${t('chgFee')} 15 000 ₸\n• Flex / Business — ${t('refFull')}, ${t('chgFree')}` + (p.fare ? '\n' + L('Your ticket: ', 'Ваш билет: ', 'Сіздің билет: ') + t('fr_' + p.fare) : '');
    case 'miles': return L(`You have ${p.balance.toLocaleString('ru-RU')} miles, tier ${t('tier_' + p.tier)}. 1 mile = 1 ₸ for meals, duty-free and services.`, `У вас ${p.balance.toLocaleString('ru-RU')} миль, уровень ${t('tier_' + p.tier)}. 1 миля = 1 ₸ за еду, дьюти-фри и услуги.`, `Сізде ${p.balance.toLocaleString('ru-RU')} миль, деңгей ${t('tier_' + p.tier)}. 1 миль = 1 ₸ тамаққа, дьюти-фриге және қызметтерге.`);
    case 'login': return L('Log in to see your miles.', 'Войдите, чтобы увидеть мили.', 'Мильдерді көру үшін кіріңіз.');
    case 'menu': return L('Hot meals on flights of 2 h+, breakfast on morning flights. Halal, vegetarian, child and gluten-free meals are free with the ticket. Pre-order closes 3 h before departure.', 'Горячее — на рейсах от 2 ч, завтраки — на утренних. Халал, вегетарианское, детское и без глютена — бесплатно с билетом. Предзаказ закрывается за 3 ч до вылета.', 'Ыстық тамақ — 2 сағаттан ұзақ рейстерде, таңғы ас — таңертеңгі рейстерде. Халал, вегетариандық, балалар және глютенсіз тағам — билетпен тегін. Алдын ала тапсырыс ұшуға 3 сағат қалғанда жабылады.');
    case 'shop': return L('Duty-free: perfume, cosmetics, chocolate, Kazakh souvenirs and more — ordered to your seat. Open with a ticket.', 'Дьюти-фри: парфюм, косметика, шоколад, казахские сувениры и другое — доставим к месту. Доступно с билетом.', 'Дьюти-фри: парфюм, косметика, шоколад, қазақ кәдесыйлары және т.б. — орныңызға жеткіземіз. Билетпен қолжетімді.');
    case 'checkin': return L('Online check-in opens 30 h and closes 50 min before departure', 'Онлайн-регистрация открывается за 30 ч и закрывается за 50 мин до вылета', 'Онлайн тіркеу ұшуға 30 сағат қалғанда ашылып, 50 минут қалғанда жабылады') + (p.code ? ` · ${t('order')} ${p.code}` : '') + '.';
    case 'weather': return `${p.city}: ${p.temp > 0 ? '+' : ''}${p.temp}° ${t('tempNow')} · ${p.local} ${t('localTime')} · ${p.currency}${p.currency !== 'KZT' ? ` (1 USD = ${p.per_usd} ${p.currency})` : ''}`;
    case 'which_city': return L('Which city? For example: “ticket to Dubai” or “weather in Istanbul”.', 'Какой город? Например: «билет в Дубай» или «погода в Стамбуле».', 'Қай қала? Мысалы: «Дубайға билет» немесе «Стамбұлдағы ауа райы».');
    case 'cheapest': return L(`Cheapest to ${p.city}: ${p.flight_no} on ${day(p.dep_at)} ${hm(p.dep_at)} from ${p.origin}, from `, `Дешевле всего в ${p.city}: ${p.flight_no}, ${day(p.dep_at)} ${hm(p.dep_at)} из ${p.origin}, от `, `${p.city} қаласына ең арзаны: ${p.flight_no}, ${day(p.dep_at)} ${hm(p.dep_at)}, ${p.origin}-дан, `) + cur(Math.round(p.fare * .85 / 100) * 100, +p.intl) + L('.', '.', ' бастап.');
    case 'noroute': return L(`No flights to ${p.city} soon.`, `В ближайшее время рейсов в ${p.city} нет.`, `Жақын арада ${p.city} қаласына рейс жоқ.`);
    case 'hello': return L('Hello! How can I help?', 'Здравствуйте! Чем помочь?', 'Сәлеметсіз бе! Қалай көмектесейін?');
    case 'human': return L('I will pass you to an agent: write to support@skyops.demo or open a case in My trips.', 'Передам оператору: напишите на support@skyops.demo или оставьте обращение в «Мои поездки».', 'Операторға жіберемін: support@skyops.demo поштасына жазыңыз.');
    default: return L('I did not get that. I can help with baggage, your flight, refunds, miles, meals, duty-free, weather and cheap tickets.', 'Не понял вопрос. Могу помочь с багажом, рейсом, возвратом, милями, питанием, дьюти-фри, погодой и дешёвыми билетами.', 'Түсінбедім. Багаж, рейс, қайтару, миль, тамақ, дьюти-фри, ауа райы және арзан билеттер бойынша көмектесемін.');
  }
}
function chatInit() {
  if ($('#chatb') || (S.user && S.user.role !== 'customer')) { if (S.user && S.user.role !== 'customer' && $('#chatb')) { $('#chatb').remove(); const p = $('#chatp'); if (p) p.remove(); } return; }
  document.body.insertAdjacentHTML('beforeend', `<button id="chatb" aria-label="${t('chatT')}"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2zm3 6v2h2v-2zm4 0v2h2v-2zm4 0v2h2v-2z"/></svg></button>`);
  $('#chatb').onclick = () => {
    const old = $('#chatp'); if (old) { old.remove(); return; }
    const ex = [L('Where is my bag?', 'Где мой багаж?', 'Багажым қайда?'), L('Is my flight on time?', 'Мой рейс по расписанию?', 'Рейсім уақытында ма?'), L('Cheapest ticket to Dubai', 'Дешёвый билет в Дубай', 'Дубайға арзан билет'), L('Weather in Istanbul', 'Погода в Стамбуле', 'Стамбұлдағы ауа райы')];
    document.body.insertAdjacentHTML('beforeend', `<div id="chatp" class="chatp"><div class="ch-h"><b>✦ ${t('chatT')}</b><span class="sp"></span><button id="chx">✕</button></div><div class="ch-b" id="chb"><div class="msg bot">${t('chatHi')}<div class="chips">${ex.map(x => `<button data-ex="${esc(x)}">${esc(x)}</button>`).join('')}</div></div></div>
      <form class="ch-f" id="chf"><input id="chi" placeholder="${t('chatPh')}" autocomplete="off"><button class="btn sm">➤</button></form></div>`);
    $('#chx').onclick = () => $('#chatp').remove();
    const send = async txt => { if (!txt.trim()) return; const b = $('#chb'); b.insertAdjacentHTML('beforeend', `<div class="msg me">${esc(txt)}</div><div class="msg bot typing">…</div>`); b.scrollTop = 1e6;
      const r = await api('chat', { text: txt }); const last = $('.typing', b); last.classList.remove('typing');
      last.innerHTML = esc(chatReply(r)).replace(/\n/g, '<br>') + (r.links.length ? `<div class="row" style="gap:6px;margin-top:6px">${r.links.map(([h, k]) => `<a class="btn sm line" href="${h}">${t(k)}</a>`).join('')}</div>` : ''); b.scrollTop = 1e6; };
    $$('[data-ex]').forEach(x => x.onclick = () => send(x.dataset.ex));
    $('#chf').onsubmit = e => { e.preventDefault(); const i = $('#chi'); send(i.value); i.value = ''; };
    $('#chi').focus();
  };
}

Object.assign(VIEWS, { '/': vHome, '/trips': vTrips2, '/profile': vProfile2, '/pay': vPay2 });
// header bell and chat button after every screen change
window.addEventListener('hashchange', () => setTimeout(() => { bellInit(); chatInit(); }, 60));
setTimeout(() => { bellInit(); chatInit(); }, 600);
