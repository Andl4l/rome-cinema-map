// Кураторские пешие маршруты и путеводители по Риму (включая новогодний).
// Все photoKey ссылаются на проверенные снимки в data/photos.js.

export const ROUTES = [
  {
    id: 'kfc-to-vatican-today',
    icon: '🧭',
    color: '#d97706',
    distanceKm: 7.7,
    durationMin: 210,
    bestTime: {
      ru: 'Прямо сейчас (14:00–19:30) — к 16:50 успеете на закат с Яникула',
      en: 'Afternoon to evening (14:00–19:30) — timed for ~16:50 Gianicolo sunset',
    },
    title: {
      ru: 'Сегодня из KFC: Ватикан и лучшие виды Рима',
      en: 'From KFC Trevi: Vatican & Rome’s Best Views',
    },
    subtitle: {
      ru: 'От KFC у Треви через Пинчо, Пантеон и Навону к Ватикану, закату на Яникуле и ужину в Трастевере',
      en: 'From KFC Trevi via Pincio, Pantheon & Navona to Vatican, Gianicolo sunset & Trastevere',
    },
    summary: {
      ru: 'Личный маршрут после утренней прогулки от Villa Bonelli через Колизей, пл. Венеции и Треви: две лучшие смотровые (Пинчо и Яникул), Пантеон, Навона, Замок и Собор Святого Петра, а финиш — в Трастевере, откуда 1 остановка электрички FL1 до Villa Bonelli.',
      en: 'Tailored afternoon route after Colosseum, Piazza Venezia & Trevi: two iconic viewpoints (Pincio & Gianicolo), Pantheon, Piazza Navona, Castel Sant’Angelo, St. Peter’s Square, finishing in Trastevere—one FL1 train stop back to Villa Bonelli.',
    },
    checkpoints: [
      {
        id: 'kfc-start',
        name: { ru: 'Старт: KFC Trevi (у Треви и пл. Венеции)', en: 'Start: KFC Trevi (near Trevi & Venezia)' },
        nameIt: 'KFC Trevi · Via della Stamperia, 64',
        address: 'Via della Stamperia, 64, 00187 Roma RM',
        lat: 41.9021,
        lng: 12.4841,
        photoKey: 'dv-trevi',
        tagline: { ru: 'Точка старта после обеда', en: 'Afternoon starting point' },
        story: {
          ru: 'Вы отлично начали день: от района Villa Bonelli дошли до Колизея, площади Венеции и фонтана Треви. Передохните, подзарядите телефоны и выходите отсюда в сторону самых красивых панорам и Ватикана.',
          en: 'Great morning leg from Villa Bonelli through the Colosseum, Piazza Venezia, and Trevi Fountain. Rest up, top up phones, and head out toward Rome’s best panoramas and the Vatican.',
        },
        tip: {
          ru: 'Если ноги уже устали после 3.5 часов утром, можно пропустить точки #2–#3 и пойти сразу в точку #4 (Пантеон) — сэкономишь ~2.2 км и 30 минут, при этом все главные красоты и Ватикан останутся.',
          en: 'If your legs are tired after 3.5 hours this morning, skip stops #2–#3 and walk straight to #4 (Pantheon) — saves ~2.2 km and 30 minutes while keeping the Vatican and main highlights.',
        },
      },
      {
        id: 'kfc-spanish-steps',
        name: { ru: 'Испанская лестница и балкон Тринита-дей-Монти', en: 'Spanish Steps & Trinità dei Monti Terrace' },
        nameIt: 'Piazza di Spagna · Trinità dei Monti',
        address: 'Piazza di Spagna, 00187 Roma RM',
        lat: 41.9058,
        lng: 12.4823,
        photoKey: 'jackal-trinita-monti',
        tagline: { ru: '550 м (7 мин) · первый вид на крыши Рима', en: '550 m (7 min) · first rooftop panorama' },
        story: {
          ru: 'Короткий переход от KFC к одной из самых известных площадей Рима. Поднимаемся наверх к церкви Тринита-дей-Монти — оттуда открывается первый шикарный вид на терракотовые крыши центра и купол Святого Петра.',
          en: 'A quick walk from KFC to one of Rome’s most iconic squares. Climb up to Trinità dei Monti for your first sweeping view over terracotta rooftops and St. Peter’s dome.',
        },
        tip: {
          ru: 'Не сидите на ступенях (штрафуют), а сверху сразу сворачивайте налево на ровную аллею Viale della Trinità dei Monti — без лишнего подъёма выйдете прямо к Пинчо.',
          en: 'Don’t sit on the steps (fined), and at the top head left along flat Viale della Trinità dei Monti straight to the Pincio Terrace with no extra climbing.',
        },
      },
      {
        id: 'kfc-pincio',
        name: { ru: 'Терраса Пинчо и Пьяцца дель Пополо', en: 'Pincio Terrace & Piazza del Popolo' },
        nameIt: 'Terrazza del Pincio',
        address: 'Terrazza del Pincio / Piazza del Popolo, 00187 Roma RM',
        lat: 41.9112,
        lng: 12.4780,
        photoKey: 'ad-popolo',
        tagline: { ru: '750 м · лучшая верхняя панорама на Ватикан', en: '750 m · iconic elevated Vatican vista' },
        story: {
          ru: 'Одна из лучших смотровых площадок Рима: прямо под вами идеально симметричная Пьяцца дель Пополо с древним египетским обелиском и новогодней ёлкой, а ровно по оси горизонта возвышается купол собора Святого Петра.',
          en: 'One of Rome’s finest viewpoints: directly below sits the symmetrical Piazza del Popolo with its ancient obelisk and holiday tree, lined up with St. Peter’s dome on the horizon.',
        },
        tip: {
          ru: 'Постойте 5 минут у балюстрады и спускайтесь по серпантину прямо на Пьяцца дель Пополо, чтобы заглянуть на площадь вблизи и двинуться к Пантеону.',
          en: 'Pause 5 minutes at the balustrade, then stroll down the ramp into Piazza del Popolo before heading south toward the Pantheon.',
        },
      },
      {
        id: 'kfc-pantheon',
        name: { ru: 'Пантеон (по пути через Храм Адриана)', en: 'Pantheon (via Temple of Hadrian)' },
        nameIt: 'Pantheon · Piazza di Pietra',
        address: 'Piazza della Rotonda, 00186 Roma RM',
        lat: 41.8986,
        lng: 12.4769,
        photoKey: 'ad-pantheon',
        tagline: { ru: '11 античных колонн и 9-метровый окулус', en: '11 ancient columns & 9-meter oculus' },
        story: {
          ru: 'Идём вниз по Via di Ripetta / Via del Corso и за 2 минуты до Пантеона обязательно заглядываем на Piazza di Pietra: там 11 гигантских колонн Храма Адриана встроены прямо в стену дворца. Сам Пантеон — лучше всего сохранившееся здание Древнего Рима с открытым отверстием в куполе и гробницей Рафаэля.',
          en: 'Walk down Via di Ripetta / Via del Corso and detour 2 minutes to Piazza di Pietra to see 11 colossal columns of Hadrian’s Temple embedded right into a palazzo wall. Then step to the Pantheon—Rome’s best-preserved ancient temple with its 9-meter open oculus and Raphael’s tomb.',
        },
        tip: {
          ru: 'Вход внутрь Пантеона — €5. А за углом можно взять легендарный римский эспрессо в La Casa del Caffè Tazza d’Oro или Sant’Eustachio Il Caffè.',
          en: 'Entry inside the Pantheon is €5. Grab a classic Roman espresso around the corner at Tazza d’Oro or Sant’Eustachio Il Caffè.',
        },
      },
      {
        id: 'kfc-navona',
        name: { ru: 'Пьяцца Навона и ярмарка Бефаны', en: 'Piazza Navona & Befana Market' },
        nameIt: 'Piazza Navona',
        address: 'Piazza Navona, 00186 Roma RM',
        lat: 41.8989,
        lng: 12.4731,
        photoKey: 'ad-navona',
        tagline: { ru: '400 м (5 мин) · Бернини и праздничная ярмарка', en: '400 m (5 min) · Bernini & holiday fair' },
        story: {
          ru: 'Одна из самых живых барочных площадей мира, построенная ровно на месте античного стадиона Домициана. В центре — фонтан Четырёх рек Бернини, а до 6 января здесь шумит новогодняя ярмарка Бефаны с каруселью и сладостями.',
          en: 'A dazzling Baroque square preserving the exact shape of the ancient Stadium of Domitian, crowned by Bernini’s Fountain of the Four Rivers and the lively Befana holiday market running through Jan 6.',
        },
        tip: {
          ru: 'Хорошее место на 10 минут перевести дух и взять горячий глинтвейн (vin brulé) или жареные каштаны перед переходом к Тибру.',
          en: 'A great 10-minute break spot for hot vin brulé or roasted chestnuts before walking toward the river.',
        },
      },
      {
        id: 'kfc-sant-angelo',
        name: { ru: 'Мост и Замок Святого Ангела (через Via dei Coronari)', en: 'Castel & Ponte Sant’Angelo (via Via dei Coronari)' },
        nameIt: "Ponte Sant'Angelo",
        address: "Ponte Sant'Angelo, 00186 Roma RM",
        lat: 41.9019,
        lng: 12.4664,
        photoKey: 'ad-sant-angelo',
        tagline: { ru: '800 м · самая красивая улочка и мост ангелов', en: '800 m · scenic lane & bridge of angels' },
        story: {
          ru: 'Идите не по широкой трассе, а через Via dei Coronari — узкую, тихую и невероятно фотогеничную улочку старого Рима с фонарями и плющом. Она выведет вас прямо к мосту Святого Ангела со статуями Бернини и мощному мавзолею Адриана.',
          en: 'Take Via dei Coronari instead of the main road—one of old Rome’s most photogenic narrow lanes—emerging straight onto Bernini’s angel-lined bridge facing Hadrian’s towering cylindrical fortress.',
        },
        tip: {
          ru: 'Обязательно сделайте фото с середины моста в сторону Ватикана и с набережной (Lungotevere) — особенно если уже включили подсветку.',
          en: 'Snap a shot from mid-bridge toward the Tiber bend and Castel Sant’Angelo—extra dramatic once the lights turn on.',
        },
      },
      {
        id: 'kfc-vatican',
        name: { ru: 'Ватикан: Площадь и Собор Святого Петра', en: 'Vatican: St. Peter’s Square & Basilica' },
        nameIt: 'Piazza San Pietro',
        address: 'Piazza San Pietro, 00120 Città del Vaticano',
        lat: 41.9022,
        lng: 12.4572,
        photoKey: 'mi3-st-peters',
        tagline: { ru: '950 м · главная цель, ель и вертеп', en: '950 m · main highlight, tree & Nativity' },
        story: {
          ru: 'Парадная Via della Conciliazione раскрывает собор во весь рост. В январе на площади между колоннадой Бернини и обелиском всё ещё стоят 25-метровая альпийская ель и огромный художественный вертеп. Внутри собора — «Пьета» Микеланджело и грандиозный балдахин Бернини.',
          en: 'Grand Via della Conciliazione frames St. Peter’s Basilica straight ahead. In early January the 25-meter Alpine tree and life-sized Nativity scene still stand inside Bernini’s colonnade, while inside await Michelangelo’s Pietà and Bernini’s soaring baldachin.',
        },
        tip: {
          ru: 'Вход в собор бесплатный (через досмотр, очередь быстрее справа у колоннады), открыт до 18:30. Подъём на купол до 17:00 — если успеете до 16:00, вид 360° просто крышесносный.',
          en: 'Basilica entry is free via security screening (open until 18:30). Dome climb stays open until 17:00 — if you arrive before 16:00, the 360° panorama is unforgettable.',
        },
      },
      {
        id: 'kfc-gianicolo',
        name: { ru: 'Смотровая холма Яникул и фонтан Аква Паола', en: 'Gianicolo Hill Panorama & Acqua Paola Fountain' },
        nameIt: 'Piazzale Giuseppe Garibaldi',
        address: 'Piazzale Giuseppe Garibaldi, 00165 Roma RM',
        lat: 41.8915,
        lng: 12.4614,
        photoKey: 'gb-gianicolo',
        tagline: { ru: 'Закат ~16:50 · весь Рим как на ладони', en: 'Sunset ~16:50 · sweeping skyline over all Rome' },
        story: {
          ru: 'Главный панорамный балкон всего Вечного города: внизу расстилаются сотни куполов, Пантеон, Алтарь Отечества и огни старого центра. Чуть ниже по склону — монументальный фонтан Аква Паола (Il Fontanone) из вступительной сцены «Великой красоты».',
          en: 'Rome’s grandest panoramic terrace: hundreds of domes, the Pantheon, and Altar of the Fatherland spread out below. Just down the hill stands the monumental Acqua Paola fountain from the opening of The Great Beauty.',
        },
        tip: {
          ru: 'Закат 2 января около 16:50 — даже если доберётесь уже в сумерках, вечерние огни Рима сверху и подсвеченный фонтан выглядят волшебно.',
          en: 'Sunset on Jan 2 is around 16:50 — even arriving after dusk, the illuminated city below and glowing fountain are magical.',
        },
      },
      {
        id: 'kfc-trastevere',
        name: { ru: 'Вечерний Трастевере (ужин + 1 остановка до дома)', en: 'Evening Trastevere (dinner + 1 train stop home)' },
        nameIt: 'Piazza di Santa Maria in Trastevere',
        address: 'Piazza di Santa Maria in Trastevere, 00153 Roma RM',
        lat: 41.8895,
        lng: 12.4701,
        photoKey: 'rt-trastevere',
        tagline: { ru: 'Финиш: ужин и электричка FL1 до Villa Bonelli', en: 'Finale: dinner & FL1 train back to Villa Bonelli' },
        story: {
          ru: '10 минут лёгкого спуска с Яникула выводят прямо в самое атмосферное вечернее место Рима: тёплый свет золотых мозаик базилики Санта-Мария-ин-Трастевере (XII век), гирлянды и десятки уютных тратторий.',
          en: 'A gentle 10-minute downhill stroll brings you straight to golden-lit Santa Maria in Trastevere (12th-century mosaics) and lively cobblestone lanes packed with cozy trattorias.',
        },
        tip: {
          ru: 'Поужинайте cacio e pepe, carbonara или supplì — а обратно не идите пешком: трамвай №8 (или 15 мин пешком) до станции Roma Trastevere, откуда электричка FL1 идёт ровно 1 остановку (4 мин) до Villa Bonelli прямо к дому!',
          en: 'Grab cacio e pepe, carbonara, or supplì — then skip the long walk home: take tram 8 (or 15 min walk) to Roma Trastevere station, where the FL1 train runs just 1 stop (4 min) straight to Villa Bonelli!',
        },
      },
    ],
  },
  {
    id: 'new-year-rome',
    icon: '🎄',
    color: '#c83e37',
    distanceKm: 4.2,
    durationMin: 150,
    bestTime: {
      ru: 'Вечер (17:00–21:00) — когда зажигается иллюминация',
      en: 'Evening (17:00–21:00) — when all holiday lights come on',
    },
    title: {
      ru: 'Новогодний Рим: огни, ёлки и магия зимы',
      en: 'New Year & Holiday Lights Walk',
    },
    subtitle: {
      ru: 'Главные ёлки, гирлянды Via dei Condotti, ярмарка Бефаны и вертеп Ватикана',
      en: 'Main Christmas trees, Via dei Condotti lights, Befana fair & Vatican Nativity',
    },
    summary: {
      ru: 'Праздничная прогулка по самому красивому зимнему Риму: от сияющей площади Пьяцца дель Пополо через роскошные бутики и фонтан Треви прямо к гигантской 25-метровой ели у собора Святого Петра.',
      en: 'A festive evening walk through winter Rome: from glittering Piazza del Popolo through glowing luxury streets and Trevi Fountain to the soaring 25-meter Christmas tree at St. Peter’s Square.',
    },
    checkpoints: [
      {
        id: 'ny-popolo',
        name: { ru: 'Пьяцца дель Пополо (Главная ёлка)', en: 'Piazza del Popolo (Main Tree)' },
        nameIt: 'Piazza del Popolo',
        address: 'Piazza del Popolo, 00187 Roma RM',
        lat: 41.9107,
        lng: 12.4764,
        photoKey: 'ad-popolo',
        tagline: { ru: 'Старт маршрута: огни и вид с Пинчо', en: 'Start here: lights & Pincio view' },
        story: {
          ru: 'Именно здесь в последние годы часто устанавливают главную городскую ёлку Рима высотой под 20 метров, а в декабре над площадью рассыпаются тысячи тёплых огоньков. Прямо отсюда удобно стартовать в сумерках, захватив вид сверху с террасы холма Пинчо.',
          en: 'In recent winters Rome has placed its soaring official Christmas tree right on Piazza del Popolo, glowing with thousands of warm lights. Starting at dusk lets you soak in the festive sparkle right from the start.',
        },
        tip: {
          ru: 'Поднимись на 5 минут по лестнице к террасе Пинчо — оттуда ёлка и купол Ватикана на закате попадают в один кадр.',
          en: 'Climb 5 minutes up to the Pincio Terrace for a single-frame view of the lit square and St. Peter’s dome at dusk.',
        },
      },
      {
        id: 'ny-condotti',
        name: { ru: 'Виа дель Корсо и Виа дей Кондотти', en: 'Via del Corso & Via dei Condotti' },
        nameIt: 'Via dei Condotti',
        address: 'Via dei Condotti, 00187 Roma RM',
        lat: 41.9052,
        lng: 12.4804,
        photoKey: 'rt-condotti',
        tagline: { ru: 'Световой коридор модных домов', en: 'Luxury street light canopy' },
        story: {
          ru: 'К Рождеству и Новому году Виа дей Кондотти превращается в один из самых нарядных коридоров Европы: Cartier, Bulgari и Prada соревнуются в световых инсталляциях, а над мостовой тянется сплошная арка из гирлянд, ведущая точно к Испанской лестнице.',
          en: 'Every holiday season Via dei Condotti becomes one of Europe’s most dazzling lanes: historic fashion houses compete with glowing displays beneath a canopy of lights pointing straight toward the Spanish Steps.',
        },
        tip: {
          ru: 'Загляни во внутренний дворик Antico Caffè Greco — старейшего кафе Рима (с 1760 года) за горячим шоколадом или эспрессо.',
          en: 'Peek into Antico Caffè Greco (opened in 1760) for a classic warming espresso or thick Italian hot chocolate.',
        },
      },
      {
        id: 'ny-spanish-steps',
        name: { ru: 'Испанская лестница', en: 'Spanish Steps' },
        nameIt: 'Piazza di Spagna',
        address: 'Piazza di Spagna, 00187 Roma RM',
        lat: 41.9058,
        lng: 12.4823,
        photoKey: 'mi7-spanish-steps',
        tagline: { ru: 'Жареные каштаны и праздничные витрины', en: 'Roasted chestnuts & festive glow' },
        story: {
          ru: 'Зимой здесь пахнет жареными каштанами (caldarroste), у подножия блестит отражение гирлянд в фонтане Баркачча, а сама лестница вечером сияет мягкой золотистой подсветкой.',
          en: 'Winter air fills with the aroma of roasted chestnuts (caldarroste), garland lights reflect in the Barcaccia fountain, and the marble steps glow softly in gold.',
        },
        tip: {
          ru: 'Садиться на сами ступени запрещено (можно поймать штраф), но фото с нижней площадки и с верхнего балкона Тринита-дей-Монти получаются огонь.',
          en: 'Sitting on the steps is prohibited, so snap your photos from the lower fountain plaza or the upper Trinità dei Monti balcony.',
        },
      },
      {
        id: 'ny-trevi',
        name: { ru: 'Фонтан Треви', en: 'Trevi Fountain' },
        nameIt: 'Fontana di Trevi',
        address: 'Piazza di Trevi, 00187 Roma RM',
        lat: 41.9009,
        lng: 12.4833,
        photoKey: 'dv-trevi',
        tagline: { ru: 'Монетка на удачу в новом году', en: 'New Year wish coin toss' },
        story: {
          ru: 'Вечерняя подсветка превращает барочный фасад в театральную декорацию. В новогодние дни сюда приходят загадать желание на следующий год и бросить монетку правой рукой через левое плечо — по традиции, чтобы обязательно вернуться в Рим.',
          en: 'Floodlights turn the towering Baroque sculpture into a winter theater stage. Toss a coin with your right hand over your left shoulder to wish for a happy New Year—and a guaranteed return to Rome.',
        },
        tip: {
          ru: 'После 22:00 толпа заметно редеет — зимой в это время реально поймать чистый кадр без десятков зонтов.',
          en: 'Crowds thin noticeably after 22:00, making late evening the best window for a calm photo.',
        },
      },
      {
        id: 'ny-navona',
        name: { ru: 'Пьяцца Навона (Ярмарка Бефаны)', en: 'Piazza Navona (Befana Market)' },
        nameIt: 'Piazza Navona',
        address: 'Piazza Navona, 00186 Roma RM',
        lat: 41.8989,
        lng: 12.4731,
        photoKey: 'hawk-navona',
        tagline: { ru: 'Карусель, сладости и добрая ведьма Бефана', en: 'Carousel, sweets & La Befana' },
        story: {
          ru: 'Традиционная римская рождественская ярмарка работает до 6 января — дня доброй старушки Бефаны. Винтажная карусель, деревянные домики с пряниками и фигурками для вертепов, глинтвейн и шумные уличные артисты создают самую сказочную атмосферу в городе.',
          en: 'Rome’s beloved holiday fair runs right through January 6 (Epiphany, celebrating the friendly witch La Befana). A vintage carousel, wooden stalls, artisanal nativity figurines, and roasted treats create pure festive charm.',
        },
        tip: {
          ru: 'Возьми на площади горячий vin brulé (глинтвейн) или канноли с рикоттой — идеально согревает по дороге к Ватикану.',
          en: 'Grab a cup of hot vin brulé (mulled wine) or fresh cannoli before strolling across the river.',
        },
      },
      {
        id: 'ny-vatican',
        name: { ru: 'Площадь Святого Петра (Ель и вертеп)', en: 'St. Peter’s Square (Tree & Nativity)' },
        nameIt: 'Piazza San Pietro',
        address: 'Piazza San Pietro, 00120 Città del Vaticano',
        lat: 41.9022,
        lng: 12.4572,
        photoKey: 'mi3-st-peters',
        tagline: { ru: 'Грандиозный финал у главной ели Ватикана', en: 'Grand finale beneath the Vatican tree' },
        story: {
          ru: 'Каждый декабрь в центре площади между обелиском и собором ставят гигантскую 25-метровую ель из Альп и огромный художественный вертеп (presepe). В вечерней тишине под арками Бернини это, пожалуй, самое впечатляющее новогоднее место в Европе.',
          en: 'Each December a towering 25-meter Alpine spruce and a life-sized artisanal Nativity scene rise beside the ancient obelisk. Framed by Bernini’s lit colonnade at night, it’s an unforgettable holiday finale.',
        },
        tip: {
          ru: 'По пути туда обязательно задержись на мосту Святого Ангела — подсветка замка и отражение в Тибре стоят отдельной остановки.',
          en: 'Pause on Ponte Sant’Angelo along the way for glittering reflections of the castle across the Tiber.',
        },
      },
    ],
  },
  {
    id: 'cinema-walk',
    icon: '🎬',
    color: '#2d6a8e',
    distanceKm: 5.5,
    durationMin: 180,
    bestTime: {
      ru: 'Утро или ранний вечер (меньше толп у точек)',
      en: 'Morning or early evening (lighter crowds)',
    },
    title: {
      ru: 'Киномаршрут: от Колизея до Ватикана',
      en: 'Classic Cinema Walk: Colosseum to Vatican',
    },
    subtitle: {
      ru: 'Том Круз, Том Хэнкс, Брюс Уиллис и «Форсаж» на одной пешей линии',
      en: 'Tom Cruise, Tom Hanks, Bruce Willis & Fast X in one seamless walk',
    },
    summary: {
      ru: 'Прогулка по главным съёмочным площадкам из твоей кинокарты: проходишь мимо Колизея, улочек погони в Монти, Пантеона, Пьяцца Навона, Замка Святого Ангела и финишируешь у стен Ватикана.',
      en: 'Connect the greatest filming spots from the cinema map: from the Colosseum through Monti’s chase alleys, Pantheon, Piazza Navona, and Castel Sant’Angelo to the Vatican walls.',
    },
    checkpoints: [
      {
        id: 'cw-fori',
        name: { ru: 'Колизей и Императорские форумы', en: 'Colosseum & Fori Imperiali' },
        nameIt: 'Via dei Fori Imperiali',
        address: 'Via dei Fori Imperiali, 00186 Roma RM',
        lat: 41.8932,
        lng: 12.4867,
        photoKey: 'mi7-fori-imperiali',
        tagline: { ru: 'Миссия невыполнима 7 и Великая красота', en: 'MI: Dead Reckoning & The Great Beauty' },
        story: {
          ru: 'С этого проспекта начинается масштабная погоня в «Смертельной расплате», а прямо напротив стоит дом с легендарной террасой из оскароносной «Великой красоты».',
          en: 'This sweeping avenue anchors the MI: Dead Reckoning pursuit, while the famous party rooftop from The Great Beauty looks right across the street.',
        },
        tip: {
          ru: 'Встань ближе к середине бульвара, чтобы поймать и Колизей, и античные арки на одном снимке.',
          en: 'Stand mid-boulevard to frame both the Colosseum and the imperial forum arches together.',
        },
      },
      {
        id: 'cw-monti',
        name: { ru: 'Район Монти (Via Panisperna)', en: 'Monti District (Via Panisperna)' },
        nameIt: 'Via Panisperna',
        address: 'Via Panisperna, 00184 Roma RM',
        lat: 41.8962,
        lng: 12.4908,
        photoKey: 'mi7-monti',
        tagline: { ru: 'Погоня в наручниках и дуэль Бонда', en: 'Handcuffed chase & 007 turf' },
        story: {
          ru: 'Узкий колоритный квартал, где Том Круз одной рукой дрифтил по брусчатке, скованный с Хейли Этвелл, а раньше здесь же гонял Джеймс Бонд в «Спектре».',
          en: 'Narrow cobbled lanes where Tom Cruise drifted one-handed while cuffed to Hayley Atwell—and where Daniel Craig’s Bond chased through earlier.',
        },
        tip: {
          ru: 'Идеальное место для паузы на джелато или панини: Монти — самый уютный «живой» район рядом с центром.',
          en: 'Great spot for a gelato or espresso pause—Monti feels wonderfully local just steps from the ruins.',
        },
      },
      {
        id: 'cw-pantheon',
        name: { ru: 'Пантеон', en: 'The Pantheon' },
        nameIt: 'Pantheon',
        address: 'Piazza della Rotonda, 00186 Roma RM',
        lat: 41.8986,
        lng: 12.4769,
        photoKey: 'ad-pantheon',
        tagline: { ru: '«Ангелы и демоны» и 2000-летний купол', en: 'Angels & Demons & 2,000-year dome' },
        story: {
          ru: 'Его бетонный купол без арматуры до сих пор остаётся крупнейшим в мире. Именно сюда бежал Том Хэнкс искать гробницу Рафаэля в «Ангелах и демонах».',
          en: 'Its unreinforced concrete dome remains the world’s largest. Tom Hanks sprinted straight here hunting Raphael’s tomb.',
        },
        tip: {
          ru: 'Чтобы зайти внутрь без длинной очереди, приходи до 09:30 утра (или заранее купи билет онлайн).',
          en: 'Arrive before 09:30 or book timed entry online to slip inside without waiting.',
        },
      },
      {
        id: 'cw-navona',
        name: { ru: 'Пьяцца Навона', en: 'Piazza Navona' },
        nameIt: 'Piazza Navona',
        address: 'Piazza Navona, 00186 Roma RM',
        lat: 41.8992,
        lng: 12.4731,
        photoKey: 'ad-navona',
        tagline: { ru: 'Брюс Уиллис и «Алтарь Воды»', en: 'Bruce Willis & Altar of Water' },
        story: {
          ru: 'Площадь в точности повторяет форму древнего стадиона Домициана. Здесь снимали и «Гудзонского ястреба» с Брюсом Уиллисом, и ночное спасение кардинала в «Ангелах и демонах».',
          en: 'Built directly atop Emperor Domitian’s ancient stadium—featured in both Hudson Hawk and Angels & Demons.',
        },
        tip: {
          ru: 'Лучший свет у фонтана Четырёх Рек — за полчаса до заката, когда фасад Сант-Аньезе становится золотым.',
          en: 'Catch golden hour when the Baroque facade behind Bernini’s fountain glows warm amber.',
        },
      },
      {
        id: 'cw-sant-angelo',
        name: { ru: 'Мост и Замок Святого Ангела', en: 'Castel & Ponte Sant’Angelo' },
        nameIt: "Castel Sant'Angelo",
        address: 'Lungotevere Castello, 50, 00193 Roma RM',
        lat: 41.9018,
        lng: 12.4664,
        photoKey: 'fx-sant-angelo',
        tagline: { ru: 'Форсаж 10, Миссия 3 и Ангелы и демоны', en: 'Fast X, MI:3 & Angels & Demons' },
        story: {
          ru: 'Наверное, самый «взрывной» мост Рима: под ним уходил катер из «Миссия: невыполнима 3», по нему катилась бомба в «Форсаж 10», а рядом уходит тайный коридор Пассетто.',
          en: 'Rome’s ultimate action bridge: MI:3 raced a speedboat below, Fast X rolled a flaming bomb across, and the secret Passetto links straight to the Vatican.',
        },
        tip: {
          ru: 'Пройди по мосту от правого берега к левому — получишь классический кадр со статуями ангелов.',
          en: 'Walk across slowly for classic close-ups of Bernini’s angels framing the fortress.',
        },
      },
      {
        id: 'cw-vatican',
        name: { ru: 'Площадь Святого Петра', en: 'St. Peter’s Square' },
        nameIt: 'Piazza San Pietro',
        address: 'Piazza San Pietro, 00120 Città del Vaticano',
        lat: 41.9022,
        lng: 12.4572,
        photoKey: 'mi3-viale-vaticano',
        tagline: { ru: 'Финиш: грандиозный фасад у границы государства', en: 'Finish line at the world’s smallest state' },
        story: {
          ru: 'Отсюда рукой подать и до Viale Vaticano из «Миссии 3», и до Largo degli Alicorni из «Гудзонского ястреба» — отличная финальная точка большого киномаршрута.',
          en: 'Steps away from both MI:3’s Viale Vaticano and Hudson Hawk’s Largo degli Alicorni—an epic finale.',
        },
        tip: {
          ru: 'На обратной дороге загляни в район Борго-Пио на ужин вдали от самых туристических улиц.',
          en: 'Slip into nearby Borgo Pio afterward for a cozy trattoria dinner.',
        },
      },
    ],
  },
  {
    id: 'sunset-trastevere',
    icon: '🌅',
    color: '#c96f1b',
    distanceKm: 4.0,
    durationMin: 150,
    bestTime: {
      ru: 'За 1,5 часа до заката + ужин в Трастевере',
      en: '90 min before sunset + dinner in Trastevere',
    },
    title: {
      ru: 'Закатный Рим и Трастевере',
      en: 'Sunset Views & Trastevere',
    },
    subtitle: {
      ru: 'Апельсиновый сад, замочная скважина, остров на Тибре и лучшие смотровые',
      en: 'Orange Garden, secret keyhole, Tiber Island & glowing laneways',
    },
    summary: {
      ru: 'Самый романтичный маршрут по Риму: почти без толп, с двумя лучшими панорамами города, тихим Авентинским холмом, колоритным Трастевере и финалом у фонтана «Великой красоты».',
      en: 'Rome’s most romantic stroll: quiet Aventine Hill vistas, the famous keyhole, Tiber Island, lantern-lit Trastevere, and sunset over Acqua Paola.',
    },
    checkpoints: [
      {
        id: 'st-aranci',
        name: { ru: 'Апельсиновый сад (Giardino degli Aranci)', en: 'Orange Garden' },
        nameIt: 'Giardino degli Aranci (Parco Savello)',
        address: 'Piazza Pietro d’Illiria, 00153 Roma RM',
        lat: 41.8851,
        lng: 12.4801,
        photoKey: 'rt-aranci',
        tagline: { ru: 'Лучшая тихая панорама на Тибр и купол', en: 'Quiet overlook over Tiber & dome' },
        story: {
          ru: 'Крошечный парк на Авентинском холме, засаженный горькими апельсиновыми деревьями в память о святом Доминике. Центральная аллея выводит на террасу с одним из самых нежных видов на весь Рим.',
          en: 'A serene hilltop garden lined with bitter orange trees framing one of the most poetic panoramic balconies over the Tiber and St. Peter’s dome.',
        },
        tip: {
          ru: 'Зимой и весной на деревьях висят ярко-оранжевые плоды, но они горькие — только для фото!',
          en: 'The bright oranges look irresistible in winter photos, though they’re bitter—admire, don’t eat.',
        },
      },
      {
        id: 'st-keyhole',
        name: { ru: 'Замочная скважина Мальтийского ордена', en: 'Aventine Keyhole' },
        nameIt: 'Piazza dei Cavalieri di Malta',
        address: 'Piazza dei Cavalieri di Malta, 4, 00153 Roma RM',
        lat: 41.8830,
        lng: 12.4785,
        photoKey: 'gb-keyhole',
        tagline: { ru: 'Три государства в одном взгляде', en: 'Three states in one keyhole' },
        story: {
          ru: 'В неприметной зелёной двери прячется самый известный оптический сюрприз города: живая изгородь идеально обрамляет купол собора Святого Петра прямо по центру.',
          en: 'Peek through a modest green door to see trimmed hedges perfectly framing St. Peter’s dome across Italy, the Order of Malta, and Vatican City.',
        },
        tip: {
          ru: 'Камера телефона отлично снимает сквозь скважину, если плотно прижать объектив к отверстию.',
          en: 'Hold your phone lens flush against the keyhole for a surprisingly sharp framed shot.',
        },
      },
      {
        id: 'st-bocca',
        name: { ru: 'Уста Истины', en: 'Mouth of Truth' },
        nameIt: 'Bocca della Verità',
        address: 'Piazza della Bocca della Verità, 18, 00186 Roma RM',
        lat: 41.8882,
        lng: 12.4815,
        photoKey: 'rh-bocca',
        tagline: { ru: 'Легендарный тест на честность', en: 'Ancient lie-detector legend' },
        story: {
          ru: 'Средневековая легенда гласит, что мраморная маска откусит руку любому лжецу. Одри Хепбёрн и Грегори Пек сделали её бессмертной в «Римских каникулах».',
          en: 'Medieval legend warns the stone face bites off the hand of liars—immortalized by Audrey Hepburn and Gregory Peck.',
        },
        tip: {
          ru: 'Посмотри и на маленькие античные храмы напротив площади — Храм Портуна и Храм Геркулеса великолепно подсвечиваются на закате.',
          en: 'Look across the street at the tiny ancient Temples of Portunus and Hercules glowing at dusk.',
        },
      },
      {
        id: 'st-tiberina',
        name: { ru: 'Остров Тиберина', en: 'Tiber Island' },
        nameIt: 'Isola Tiberina',
        address: 'Isola Tiberina, 00186 Roma RM',
        lat: 41.8906,
        lng: 12.4776,
        photoKey: 'rt-tiberina',
        tagline: { ru: 'Крошечный остров в форме корабля', en: 'Tiny boat-shaped island' },
        story: {
          ru: 'Самый маленький обитаемый остров Тибра, ещё в античности посвящённый богу врачевания Эскулапу — с тех пор здесь непрерывно работает больница. Мост Фабричо, ведущий сюда, стоит с 62 года до н.э.!',
          en: 'Shaped like an ancient ship and tied to healing since antiquity; Ponte Fabricio leading onto it still stands from 62 BC.',
        },
        tip: {
          ru: 'Спустись на нижнюю каменную набережную острова послушать шум воды — там почти всегда тихо.',
          en: 'Step down to the stone embankment at water level for a peaceful riverside break.',
        },
      },
      {
        id: 'st-trastevere',
        name: { ru: 'Трастевере (Санта-Мария-ин-Трастевере)', en: 'Trastevere Square' },
        nameIt: 'Piazza di Santa Maria in Trastevere',
        address: 'Piazza di Santa Maria in Trastevere, 00153 Roma RM',
        lat: 41.8894,
        lng: 12.4701,
        photoKey: 'rt-trastevere',
        tagline: { ru: 'Уютные траттории и золотая мозаика XII века', en: 'Trattorias & 12th-century gold mosaics' },
        story: {
          ru: 'Сердце самого живого района старого Рима: плющ на охристых фасадах, бельё на верёвках, уличные музыканты и одна из старейших церквей города с сияющей золотой мозаикой на фасаде.',
          en: 'Ivy-draped ochre facades, street musicians, and one of Rome’s oldest churches shimmering with golden 12th-century mosaics.',
        },
        tip: {
          ru: 'Отличная точка для настоящего римского ужина: закажи качо-э-пепе, карбонару или римские артишоки.',
          en: 'Perfect dinner stop—order cacio e pepe, carbonara, or crispy Roman-style artichokes.',
        },
      },
      {
        id: 'st-gianicolo',
        name: { ru: 'Фонтан Аква Паола (холм Яникул)', en: 'Acqua Paola Fountain (Janiculum)' },
        nameIt: "Fontana dell'Acqua Paola",
        address: 'Via Garibaldi, 00153 Roma RM',
        lat: 41.8888,
        lng: 12.4643,
        photoKey: 'gb-gianicolo',
        tagline: { ru: 'Финал под открывающим кадром «Великой красоты»', en: 'Grand finale above the city lights' },
        story: {
          ru: 'Короткий, но бодрый подъём вверх из Трастевере вознаграждается монументальным «Большим фонтаном» и панорамой ночного Рима, который зажигается прямо под тобой.',
          en: 'A brisk climb out of Trastevere rewards you with Il Fontanone and glittering night views stretching across the entire skyline.',
        },
        tip: {
          ru: 'Если не хочется идти в гору пешком, от подножия ходит автобус 115.',
          en: 'Skip the uphill climb by hopping on local bus 115 if your legs are tired.',
        },
      },
    ],
  },
  {
    id: 'ancient-rome',
    icon: '🏛️',
    color: '#4a6b53',
    distanceKm: 3.8,
    durationMin: 150,
    bestTime: {
      ru: 'Раннее утро (до 10:00), пока прохладно и мало людей',
      en: 'Early morning (before 10:00) for calm streets',
    },
    title: {
      ru: 'Античный Рим за полдня',
      en: 'Ancient Rome Highlights',
    },
    subtitle: {
      ru: 'Колизей, Форум, Капитолий, театр Марцелла, кошки на месте убийства Цезаря и Пантеон',
      en: 'Colosseum, Forum, Capitoline, Theatre of Marcellus, Caesar’s cats & Pantheon',
    },
    summary: {
      ru: 'Две тысячи лет истории в компактной прогулке меньше 4 км: все главные руины империи плюс необычные детали, мимо которых туристы часто проходят не замечая.',
      en: 'Two thousand years of empire in under 4 km—covering the icons plus quirky corners most visitors walk right past.',
    },
    checkpoints: [
      {
        id: 'ar-colosseo',
        name: { ru: 'Колизей', en: 'Colosseum' },
        nameIt: 'Colosseo',
        address: 'Piazza del Colosseo, 1, 00184 Roma RM',
        lat: 41.8902,
        lng: 12.4922,
        photoKey: 'gb-colosseo',
        tagline: { ru: 'Амфитеатр Флавиев на 50 000 зрителей', en: 'Flavian Amphitheatre for 50,000' },
        story: {
          ru: 'Построенный всего за 8 лет (72–80 гг. н.э.), Колизей вмещал толпу целого современного стадиона, а под ареной скрывался целый лабиринт лифтов и люков для зверей и декораций.',
          en: 'Built in just 8 years (AD 72–80), the arena packed 50,000 spectators above an intricate maze of underground lifts and trapdoors.',
        },
        tip: {
          ru: 'Обогни арену со стороны парка Colle Oppio — оттуда классный ракурс без строительных ограждений.',
          en: 'Walk slightly up toward Colle Oppio park for an unobstructed elevated angle.',
        },
      },
      {
        id: 'ar-forum',
        name: { ru: 'Римский форум и Палатин', en: 'Roman Forum & Palatine Hill' },
        nameIt: 'Foro Romano & Palatino',
        address: 'Via della Salara Vecchia, 5/6, 00186 Roma RM',
        lat: 41.8925,
        lng: 12.4853,
        photoKey: 'rt-forum',
        tagline: { ru: 'Политический и торговый центр империи', en: 'Political heart of the empire' },
        story: {
          ru: 'Тысячу лет здесь принимали законы, судили, праздновали триумфы и решали судьбы Средиземноморья. Даже если не заходить внутрь, бесплатные виды с холма Капитолий захватывают дух.',
          en: 'For a millennium this valley hosted Rome’s Senate, triumphs, and trials. Even from above on Capitoline Hill, the vista is breathtaking.',
        },
        tip: {
          ru: 'Бесплатный вид на весь Форум открывается с угла Via Monte Tarpeo за площадью Капитолия.',
          en: 'Grab a stunning free overview from the corner of Via Monte Tarpeo behind Piazza del Campidoglio.',
        },
      },
      {
        id: 'ar-campidoglio',
        name: { ru: 'Капитолийская площадь', en: 'Piazza del Campidoglio' },
        nameIt: 'Piazza del Campidoglio',
        address: 'Piazza del Campidoglio, 00186 Roma RM',
        lat: 41.8933,
        lng: 12.4829,
        photoKey: 'rt-campidoglio',
        tagline: { ru: 'Геометрический шедевр Микеланджело', en: 'Michelangelo’s geometric jewel' },
        story: {
          ru: 'Микеланджело спроектировал площадь и эффектную лестницу Кордоната с таким расчётом, чтобы пространство казалось шире, а конная статуя Марка Аврелия стояла точно в оптическом центре.',
          en: 'Michelangelo designed the trapezoidal square and famous star pavement to frame Marcus Aurelius’s equestrian statue with theatrical precision.',
        },
        tip: {
          ru: 'Пройди направо и налево за дворцы — оба боковых выхода дают шикарные открыточные панорамы Форума.',
          en: 'Step past either side of the Senators’ Palace for sweeping free balconies over the Forum.',
        },
      },
      {
        id: 'ar-marcello',
        name: { ru: 'Театр Марцелла и Еврейский квартал', en: 'Theatre of Marcellus & Ghetto' },
        nameIt: 'Teatro di Marcello',
        address: 'Via del Teatro di Marcello, 00186 Roma RM',
        lat: 41.8919,
        lng: 12.4799,
        photoKey: 'rt-marcello',
        tagline: { ru: '«Старший брат» Колизея с жилыми квартирами', en: 'Older sibling of the Colosseum' },
        story: {
          ru: 'Этот античный театр построили почти на век раньше Колизея — и в нём до сих пор живут люди! В XVI веке прямо поверх римских арок надстроили элитные ренессансные квартиры.',
          en: 'Completed nearly a century before the Colosseum—and people still live inside the Renaissance apartments built right atop its ancient arches.',
        },
        tip: {
          ru: 'Сразу за театром начинается старый Еврейский квартал: обязательно попробуй жареный артишок по-римски (carciofo alla giudia).',
          en: 'Step into the adjacent Jewish Ghetto to try crispy fried artichoke (carciofo alla giudia).',
        },
      },
      {
        id: 'ar-argentina',
        name: { ru: 'Ларго ди Торре Арджентина', en: 'Largo di Torre Argentina' },
        nameIt: 'Largo di Torre Argentina',
        address: 'Largo di Torre Argentina, 00186 Roma RM',
        lat: 41.8955,
        lng: 12.4770,
        photoKey: 'rt-argentina',
        tagline: { ru: 'Место убийства Цезаря и приют для кошек', en: 'Julius Caesar site & cat sanctuary' },
        story: {
          ru: 'Среди руин четырёх республиканских храмов сохранились остатки театра Помпея, где в 44 году до н.э. убили Юлия Цезаря. А прямо в руинах работает знаменитый добровольный приют для римских кошек.',
          en: 'Amid four Republican temples lie the remains of Pompey’s Theatre where Julius Caesar was assassinated in 44 BC—now peacefully guarded by a beloved cat sanctuary.',
        },
        tip: {
          ru: 'Загляни вниз с перил площади: почти всегда на тёплых античных колоннах дремлет пара-тройка упитанных котов.',
          en: 'Peer over the railing—you’ll almost always spot resident cats sunning themselves on marble columns.',
        },
      },
      {
        id: 'ar-pantheon',
        name: { ru: 'Пантеон', en: 'The Pantheon' },
        nameIt: 'Pantheon',
        address: 'Piazza della Rotonda, 00186 Roma RM',
        lat: 41.8986,
        lng: 12.4769,
        photoKey: 'ad-pantheon',
        tagline: { ru: 'Храм всех богов и гробница Рафаэля', en: 'Temple of all gods & Raphael’s tomb' },
        story: {
          ru: 'Самое хорошо сохранившееся здание Древнего Рима. Открытое отверстие в куполе (окулус) диаметром 9 метров — единственный источник света и дождя внутри храма.',
          en: 'The best-preserved monument of ancient Rome, lit solely through a 9-meter open oculus at the apex of its soaring dome.',
        },
        tip: {
          ru: 'После прогулки выпей кофе на углу в Sant’Eustachio Il Caffè — культовая обжарка прямо за площадью.',
          en: 'Wrap up your walk at Sant’Eustachio Il Caffè right behind the square for legendary Roman espresso.',
        },
      },
    ],
  },
];

export function buildGoogleMapsRouteUrl(checkpoints) {
  if (!checkpoints.length) return 'https://www.google.com/maps';
  const origin = `${checkpoints[0].lat},${checkpoints[0].lng}`;
  const destination = `${checkpoints[checkpoints.length - 1].lat},${checkpoints[checkpoints.length - 1].lng}`;
  const waypoints = checkpoints
    .slice(1, -1)
    .map((cp) => `${cp.lat},${cp.lng}`)
    .join('|');
  const params = new URLSearchParams({
    api: '1',
    travelmode: 'walking',
    origin,
    destination,
  });
  if (waypoints) params.set('waypoints', waypoints);
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
