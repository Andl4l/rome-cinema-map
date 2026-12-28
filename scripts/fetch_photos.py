#!/usr/bin/env python3
"""Fetch audited photos for all 50 Rome cinema & route keys:
- For the 42 cinema locations: Slide #1 is a real film scene / BTS still (YouTube thumbnail
  matched from each location's ytSceneQuery, verified via HTTP HEAD), followed by 2-3 clean,
  modern real-world Rome photographs from Wikimedia/Wikipedia (no engravings, paintings,
  coins, scale models, 1930s parades, or unrelated images).
- For the 8 route-only landmarks (rt-*): 3 clean modern real-world Rome photos.
Outputs data/photos.js with { url, kind: 'scene'|'place', caption: { ru, en } }.
"""
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WIKI_UA = {'User-Agent': 'RomeCinemaMap/1.1 (https://github.com/Andl4l/rome-cinema-map; educational)'}
YT_UA = {'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'}

# Known real Wikimedia filming stills to include as bonus/primary scene shots where available
WIKI_SCENE_BONUS = {
    'ad-pantheon': {
        'url': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Angels%26DemonsPantheon.JPG/960px-Angels%26DemonsPantheon.JPG',
        'kind': 'scene',
        'caption': {
            'ru': 'Съёмки фильма «Ангелы и демоны» у Пантеона',
            'en': 'Filming Angels & Demons at the Pantheon',
        },
    },
    'rh-bocca': {
        'url': 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Audrey_Hepburn_and_Gregory_Peck_on_Vespa_in_Roman_Holiday_trailer.jpg/960px-Audrey_Hepburn_and_Gregory_Peck_on_Vespa_in_Roman_Holiday_trailer.jpg',
        'kind': 'scene',
        'caption': {
            'ru': 'Кадр из трейлера «Римские каникулы» (Одри Хепбёрн и Грегори Пек)',
            'en': 'Roman Holiday trailer still (Audrey Hepburn & Gregory Peck)',
        },
    },
}

LOCATION_WIKI_MAP = {
    # MI Dead Reckoning (6)
    'mi7-spanish-steps': ([('en', 'Spanish_Steps'), ('en', 'Piazza_di_Spagna'), ('it', 'Piazza_di_Spagna')], 'Испанская лестница и Piazza di Spagna', 'Spanish Steps & Piazza di Spagna'),
    'mi7-monti': ([('en', 'Monti_(rione_of_Rome)'), ('it', 'Monti_(rione_di_Roma)'), ('en', 'Via_Nazionale')], 'Район Монти и старый Рим', 'Monti district streets'),
    'mi7-funari': ([('en', 'Santa_Caterina_dei_Funari'), ('en', 'Sant%27Angelo_(rione_of_Rome)'), ('it', 'Piazza_Campitelli')], 'Церковь Santa Caterina dei Funari и Via dei Funari', 'Santa Caterina dei Funari & Via dei Funari'),
    'mi7-fori-imperiali': ([('en', 'Via_dei_Fori_Imperiali'), ('en', 'Roman_Forum')], 'Via dei Fori Imperiali и Римский форум', 'Via dei Fori Imperiali & Roman Forum'),
    'mi7-police-station': ([('en', 'Colosseum'), ('it', 'Colosseo'), ('en', 'Monti_(rione_of_Rome)')], 'Квартал у Колизея и Via Vittorino da Feltre', 'Quarter beside the Colosseum'),
    'mi7-piazza-venezia': ([('en', 'Piazza_Venezia'), ('en', 'Victor_Emmanuel_II_Monument')], 'Piazza Venezia и Алтарь Отечества', 'Piazza Venezia & Vittoriano'),
    # MI 3 (4)
    'mi3-viale-vaticano': ([('en', 'Vatican_Museums'), ('en', 'Vatican_City')], 'Стены Ватикана и Viale Vaticano', 'Vatican walls & Viale Vaticano'),
    'mi3-via-pilotta': ([('en', 'Palazzo_Colonna'), ('en', 'Trevi_(rione_of_Rome)')], 'Улица с арками Via della Pilotta', 'Via della Pilotta arches'),
    'mi3-tiber': ([('en', 'Ponte_Umberto_I'), ('en', 'Tiber')], 'Мост Умберто I и река Тибр', 'Ponte Umberto I & Tiber River'),
    'mi3-st-peters': ([('en', "St._Peter's_Square"), ('en', "St._Peter's_Basilica")], 'Площадь и собор Святого Петра', "St. Peter's Square & Basilica"),
    # Godfather 3 (2)
    'gf3-palazzo-giustizia': ([('en', 'Palace_of_Justice,_Rome'), ('it', 'Palazzo_di_Giustizia_(Roma)'), ('en', 'Ponte_Umberto_I')], 'Дворец правосудия (Il Palazzaccio)', 'Palace of Justice (Il Palazzaccio)'),
    'gf3-cinecitta': ([('en', 'Cinecittà'), ('it', 'Cinecittà')], 'Студия Cinecittà в Риме', 'Cinecittà Studios in Rome'),
    # Day of the Jackal (4)
    'jackal-san-silvestro': ([('it', 'Piazza_San_Silvestro'), ('en', 'San_Silvestro_in_Capite'), ('en', 'Via_del_Corso')], 'Площадь Сан-Сильвестро и главпочтамт', 'Piazza di San Silvestro post office'),
    'jackal-via-panico': ([('en', 'Ponte_(rione_of_Rome)'), ('it', 'Ponte_(rione_di_Roma)'), ('en', 'Via_dei_Coronari')], 'Исторический центр у Via di Panico', 'Old town around Via di Panico'),
    'jackal-trinita-monti': ([('en', 'Trinità_dei_Monti'), ('en', 'Spanish_Steps')], 'Площадь и церковь Тринита-дей-Монти', 'Trinità dei Monti church & terrace'),
    'jackal-gregoriana': ([('it', 'Via_Gregoriana'), ('en', 'Trinità_dei_Monti'), ('en', 'Piazza_di_Spagna')], 'Via Gregoriana в центре Рима', 'Via Gregoriana in central Rome'),
    # Hudson Hawk (3)
    'hawk-navona': ([('en', 'Piazza_Navona'), ('en', 'Palazzo_Pamphili')], 'Пьяцца Навона и Палаццо Памфили', 'Piazza Navona & Palazzo Pamphili'),
    'hawk-alicorni': ([('en', "St._Peter's_Square"), ('en', 'Via_della_Conciliazione')], 'Largo degli Alicorni у колоннады Ватикана', 'Largo degli Alicorni by the Vatican colonnade'),
    'hawk-velabro': ([('en', 'Arch_of_Janus'), ('en', 'Velabrum'), ('en', 'Santa_Maria_in_Cosmedin')], 'Арка Януса и Via del Velabro', 'Arch of Janus & Via del Velabro'),
    # Once Upon a Time in America (1)
    'america-cinecitta': ([('en', 'Cinecittà'), ('it', 'Cinecittà')], 'Павильоны Cinecittà', 'Cinecittà backlots & studios'),
    # Legend of 1900 (2)
    'piano-cinecitta-5': ([('en', 'Cinecittà'), ('it', 'Cinecittà')], 'Cinecittà — павильон Teatro 5', 'Cinecittà — Teatro 5'),
    'piano-mattatoio': ([('en', 'Testaccio'), ('it', 'Testaccio'), ('en', 'Pyramid_of_Cestius')], 'Ex Mattatoio в районе Тестаччо', 'Ex Mattatoio in Testaccio'),
    # Lamborghini (1)
    'lambo-cinecitta': ([('en', 'Cinecittà'), ('it', 'Cinecittà')], 'Cinecittà Studios и Рим', 'Cinecittà Studios & Rome'),
    # Unwatched iconic Rome films (19)
    'rh-bocca': ([('en', 'Bocca_della_Verità'), ('en', 'Santa_Maria_in_Cosmedin')], 'Уста Истины (Bocca della Verità)', 'Mouth of Truth (Bocca della Verità)'),
    'rh-margutta': ([('en', 'Via_Margutta'), ('it', 'Via_Margutta')], 'Улица художников Виа Маргутта', 'Via Margutta artists street'),
    'rh-trevi': ([('en', 'Trevi_Fountain'), ('it', 'Fontana_di_Trevi')], 'Фонтан Треви (Fontana di Trevi)', 'Trevi Fountain'),
    'dv-trevi': ([('en', 'Trevi_Fountain'), ('it', 'Fontana_di_Trevi')], 'Фонтан Треви ночью', 'Trevi Fountain at night'),
    'dv-veneto': ([('en', 'Via_Veneto'), ('it', 'Via_Vittorio_Veneto')], 'Виа Венето (Via Vittorio Veneto)', 'Via Veneto'),
    'ad-pantheon': ([('en', 'Pantheon,_Rome'), ('it', 'Pantheon_(Roma)')], 'Пантеон в Риме', 'The Pantheon in Rome'),
    'ad-popolo': ([('en', 'Piazza_del_Popolo'), ('en', 'Santa_Maria_del_Popolo')], 'Пьяцца дель Пополо', 'Piazza del Popolo'),
    'ad-navona': ([('en', 'Fontana_dei_Quattro_Fiumi'), ('en', 'Piazza_Navona')], 'Фонтан Четырёх Рек на Пьяцца Навона', 'Fountain of the Four Rivers'),
    'ad-sant-angelo': ([('en', "Castel_Sant'Angelo"), ('en', 'Passetto_di_Borgo')], 'Замок Святого Ангела и Пассетто', "Castel Sant'Angelo & Passetto"),
    'sp-lungotevere': ([('en', 'Ponte_Sisto'), ('en', 'Tiber')], 'Мост Систо и набережная Тибра', 'Ponte Sisto & Tiber embankment'),
    'sp-eur': ([('en', 'EUR,_Rome'), ('en', 'Palazzo_della_Civiltà_Italiana')], 'Квартал EUR в Риме', 'EUR district in Rome'),
    'jw2-caracalla': ([('en', 'Baths_of_Caracalla'), ('it', 'Terme_di_Caracalla')], 'Термы Каракаллы', 'Baths of Caracalla'),
    'jw2-continental': ([('en', 'Via_del_Corso'), ('en', 'Palazzo_Doria_Pamphilj')], 'Виа дель Корсо и отель Plaza', 'Via del Corso & Grand Hotel Plaza'),
    'jw2-gnam': ([('en', "Galleria_Nazionale_d'Arte_Moderna"), ('it', "Galleria_Nazionale_d'Arte_Moderna_e_Contemporanea")], 'Национальная галерея современного искусства', 'National Gallery of Modern Art'),
    'gb-gianicolo': ([('en', "Fontana_dell'Acqua_Paola"), ('en', 'Janiculum')], 'Фонтан Аква Паола на холме Яникул', "Fontana dell'Acqua Paola"),
    'gb-keyhole': ([('en', 'Aventine_Hill'), ('en', 'Santa_Sabina,_Rome')], 'Авентинский холм и замочная скважина', 'Aventine Hill & Knights of Malta'),
    'gb-colosseo': ([('en', 'Colosseum'), ('it', 'Colosseo')], 'Колизей и Piazza del Colosseo', 'Colosseum & Piazza del Colosseo'),
    'fx-sant-angelo': ([('en', "Ponte_Sant'Angelo"), ('en', "Castel_Sant'Angelo")], 'Мост и Замок Святого Ангела', "Ponte & Castel Sant'Angelo"),
    'fx-corso': ([('en', 'Via_del_Corso'), ('en', 'Piazza_Colonna')], 'Виа дель Корсо и Ларго Киджи', 'Via del Corso & Largo Chigi'),
    # Route-only landmarks (8)
    'rt-condotti': ([('en', 'Via_dei_Condotti'), ('it', 'Via_dei_Condotti')], 'Виа дей Кондотти', 'Via dei Condotti'),
    'rt-aranci': ([('it', 'Giardino_degli_Aranci'), ('en', 'Aventine_Hill')], 'Апельсиновый сад', 'Orange Garden (Giardino degli Aranci)'),
    'rt-tiberina': ([('en', 'Tiber_Island'), ('it', 'Isola_Tiberina')], 'Остров Тиберина', 'Tiber Island'),
    'rt-trastevere': ([('en', 'Santa_Maria_in_Trastevere'), ('en', 'Trastevere')], 'Санта-Мария-ин-Трастевере', 'Santa Maria in Trastevere'),
    'rt-forum': ([('en', 'Roman_Forum'), ('en', 'Palatine_Hill')], 'Римский форум и Палатин', 'Roman Forum & Palatine Hill'),
    'rt-campidoglio': ([('en', 'Piazza_del_Campidoglio'), ('en', 'Capitoline_Hill')], 'Капитолийская площадь', 'Piazza del Campidoglio'),
    'rt-marcello': ([('en', 'Theatre_of_Marcellus'), ('it', 'Teatro_di_Marcello')], 'Театр Марцелла', 'Theatre of Marcellus'),
    'rt-argentina': ([('en', 'Largo_di_Torre_Argentina'), ('it', 'Area_sacra_di_Largo_Argentina')], 'Ларго ди Торре Арджентина', 'Largo di Torre Argentina'),
}

# Strict exclusion list: kill engravings, paintings, historical photos, models, reliefs, low-res stubs
SKIP_KEYWORDS = (
    'map', 'plan', 'logo', 'coat_of_arms', 'flag', 'seal', 'icon', 'symbol',
    'diagram', 'chart', 'stamp', 'coin', 'medal', 'portrait', 'statue_of_',
    'bust_', 'signature', 'locator', 'pianta', 'mappa', 'stemma', 'banner',
    'painting', 'engraving', 'drawing', 'sketch', 'etching', 'print',
    'fresco', 'mosaic', 'poster', 'postcard', 'plaque', 'tombstone',
    'manuscript', 'document', 'book', 'cover', 'piranesi', 'carracci',
    'cranach', 'pannini', 'heemskerck', 'granet', 'falda', 'frith',
    'parata', 'mussolini', 'refugees', 'thumbnail.jpg', 'medieval',
    'old_st_peter', 'before_constr', 'ses_titus', 'fregio', 'gismondi',
    're-designed', 'targa', 'wga', '1822', '1898', '1946', 'anni_30',
    'newlyweds', 'in_flood', 'engr', 'anita_ekberg1', '1970_-_archivio',
    'spogliarello', 'd%c3%a9cor_pour_paris', 'southercircus', 'chiusino_a_forma',
    'mostra_associazione', 'met_dt', 'met_dp', 'met_', '250px-', '330px-',
    'cat', 'altar', 'casket', 'relief', 'relic', 'inscription', 'ceiling',
    'most_kolejowy', 'tom_cruise', 'coppola', 'keanu', 'scamarcio',
)

def parse_cinema_locations():
    text = (ROOT / 'data' / 'locations.js').read_text('utf-8')
    raw = text.split('const RAW_LOCATIONS = [')[1].split('export const LOCATIONS =')[0]
    pattern = re.compile(
        r"id:\s*'([^']+)'.*?ytSceneQuery:\s*'([^']+)'",
        re.S,
    )
    out = {}
    for lid, q in pattern.findall(raw):
        out[lid] = q
    return out

def head_ok(url, ua=WIKI_UA):
    try:
        req = urllib.request.Request(url, headers=ua, method='HEAD')
        with urllib.request.urlopen(req, timeout=8) as r:
            return r.status == 200 and 'image' in (r.headers.get('Content-Type') or '')
    except Exception:
        return False

def fetch_yt_scene_thumb(query):
    url = 'https://www.youtube.com/results?search_query=' + urllib.parse.quote(query)
    try:
        req = urllib.request.Request(url, headers=YT_UA)
        with urllib.request.urlopen(req, timeout=10) as r:
            html = r.read().decode('utf-8', errors='ignore')
        ids = list(dict.fromkeys(re.findall(r'"videoId":"([A-Za-z0-9_-]{11})"', html)))
    except Exception as exc:
        print(f'  [YT WARN] {query[:40]}: {exc}')
        return None
    for vid in ids[:3]:
        maxres = f'https://i.ytimg.com/vi/{vid}/maxresdefault.jpg'
        if head_ok(maxres, ua=YT_UA):
            return maxres, vid
        hq = f'https://i.ytimg.com/vi/{vid}/hqdefault.jpg'
        if head_ok(hq, ua=YT_UA):
            return hq, vid
    return None

def fetch_media_list(lang, title, cache):
    key = (lang, title)
    if key in cache:
        return cache[key]
    url = f'https://{lang}.wikipedia.org/api/rest_v1/page/media-list/' + urllib.parse.quote(title, safe='')
    req = urllib.request.Request(url, headers=WIKI_UA)
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            data = json.loads(resp.read().decode('utf-8'))
    except Exception:
        cache[key] = []
        return []

    photos = []
    seen = set()
    for item in data.get('items', []):
        if item.get('type') != 'image':
            continue
        title_str = (item.get('title') or '').lower()
        srcset = item.get('srcset') or []
        if not srcset:
            continue
        best = srcset[-1]['src']
        if best.startswith('//'):
            best = 'https:' + best
        low = (title_str + ' ' + best).lower()
        if any(kw in low for kw in SKIP_KEYWORDS):
            continue
        if not ('.jpg' in low or '.jpeg' in low):
            continue
        # Ensure we ask for decent width when thumb url
        if best in seen:
            continue
        seen.add(best)
        raw_cap = ((item.get('caption') or {}).get('text') or '').strip()
        raw_cap = re.sub(r'\s+', ' ', raw_cap)[:130]
        photos.append({'url': best, 'raw_cap': raw_cap})
    cache[key] = photos
    time.sleep(0.06)
    return photos

def main():
    cinema_queries = parse_cinema_locations()
    print(f'Loaded {len(cinema_queries)} cinema locations with ytSceneQuery\n')

    cache = {}
    used_globally = set()
    result = {}

    for loc_id, (sources, cap_ru, cap_en) in LOCATION_WIKI_MAP.items():
        picked = []

        # 1. If cinema location: prepend movie scene / BTS still(s) FIRST
        if loc_id in cinema_queries:
            q = cinema_queries[loc_id]
            yt_res = fetch_yt_scene_thumb(q)
            if yt_res:
                thumb_url, _ = yt_res
                picked.append({
                    'url': thumb_url,
                    'kind': 'scene',
                    'caption': {
                        'ru': f'Кадр из сцены: {cap_ru}',
                        'en': f'Movie scene still: {cap_en}',
                    },
                })
            if loc_id in WIKI_SCENE_BONUS:
                bonus = WIKI_SCENE_BONUS[loc_id]
                if head_ok(bonus['url']):
                    picked.append(bonus)
            time.sleep(0.06)

        # 2. Fetch clean modern real-world Rome photographs (target: 2-3 place photos)
        pool = []
        for lang, title in sources:
            pool.extend(fetch_media_list(lang, title, cache))

        target_place_count = 3 if loc_id.startswith('rt-') else 2
        if loc_id not in cinema_queries:
            target_place_count = 3
        # Allow 3 place photos if no scene bonus was added and pool is rich
        desired_total = 3 if not picked else min(4, len(picked) + 2)
        if loc_id in cinema_queries and len(picked) == 1:
            desired_total = 3  # 1 scene + 2 real modern place photos (clean & snappy)

        seen_local = {p['url'] for p in picked}
        # First pass: globally unused modern photos
        for ph in pool:
            if len(picked) >= desired_total:
                break
            if ph['url'] in seen_local or ph['url'] in used_globally:
                continue
            seen_local.add(ph['url'])
            used_globally.add(ph['url'])
            picked.append({
                'url': ph['url'],
                'kind': 'place',
                'caption': {
                    'ru': f'{cap_ru} (реальное место)',
                    'en': f'{cap_en} (real location)',
                },
            })
        # Second pass: reuse clean modern photos if needed (e.g. Cinecittà / Trevi)
        if len(picked) < desired_total:
            for ph in pool:
                if len(picked) >= desired_total:
                    break
                if ph['url'] in seen_local:
                    continue
                seen_local.add(ph['url'])
                picked.append({
                    'url': ph['url'],
                    'kind': 'place',
                    'caption': {
                        'ru': f'{cap_ru} (реальное место)',
                        'en': f'{cap_en} (real location)',
                    },
                })

        result[loc_id] = picked
        kinds = ','.join(p['kind'][0].upper() for p in picked)
        names = ' | '.join(p['url'].split('/')[-1].split('?')[0][:32] for p in picked)
        print(f'{loc_id:22s} [{kinds:7s}] {names}')

    out_path = ROOT / 'data' / 'photos.js'
    body = (
        '// Автоматически сгенерировано scripts/fetch_photos.py.\n'
        '// Для кинолокаций первым слайдом идёт реальный кадр из сцены/съёмок (kind: "scene"),\n'
        '// далее — современные фотографии реального места из Wikimedia Commons (kind: "place").\n\n'
        'export const LOCATION_PHOTOS = '
        + json.dumps(result, ensure_ascii=False, indent=2)
        + ';\n'
    )
    out_path.write_text(body, encoding='utf-8')
    print(f'\nWrote {out_path} ({len(result)} locations, {sum(len(v) for v in result.values())} total photos)')

if __name__ == '__main__':
    main()
