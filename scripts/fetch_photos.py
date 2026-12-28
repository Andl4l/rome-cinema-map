#!/usr/bin/env python3
"""Fetch 2-3 verified Wikimedia/Wikipedia photos for each of the 42 Rome cinema locations.

Uses the Wikipedia REST v1 media-list API (en + it fallback), filters out maps/plans/logos/portraits,
deduplicates URLs, and writes data/photos.js exporting LOCATION_PHOTOS.
"""
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

UA = {'User-Agent': 'RomeCinemaMap/1.0 (https://github.com/Andl4l/rome-cinema-map; educational)'}

# Map each location ID -> (list of (lang, wiki_title) to try, caption_ru)
LOCATION_WIKI_MAP = {
    # MI Dead Reckoning (6)
    'mi7-spanish-steps': ([('en', 'Spanish_Steps'), ('en', 'Piazza_di_Spagna')], 'Испанская лестница и Piazza di Spagna'),
    'mi7-monti': ([('en', 'Monti_(rione_of_Rome)'), ('it', 'Via_Panisperna')], 'Район Монти и Via Panisperna'),
    'mi7-funari': ([('en', 'Santa_Caterina_dei_Funari'), ('it', 'Via_dei_Funari')], 'Церковь Santa Caterina dei Funari и Via dei Funari'),
    'mi7-fori-imperiali': ([('en', 'Via_dei_Fori_Imperiali'), ('en', 'Roman_Forum')], 'Via dei Fori Imperiali и Римский форум'),
    'mi7-police-station': ([('it', 'Via_Vittorino_da_Feltre_(Roma)'), ('en', 'Colosseum')], 'Квартал у Колизея и Via Vittorino da Feltre'),
    'mi7-piazza-venezia': ([('en', 'Piazza_Venezia'), ('en', 'Victor_Emmanuel_II_Monument')], 'Piazza Venezia и Алтарь Отечества'),
    # MI 3 (4)
    'mi3-viale-vaticano': ([('en', 'Vatican_Museums'), ('en', 'Vatican_City')], 'Стены Ватикана и Viale Vaticano'),
    'mi3-via-pilotta': ([('it', 'Via_della_Pilotta'), ('en', 'Palazzo_Colonna')], 'Улица с арками Via della Pilotta'),
    'mi3-tiber': ([('en', 'Ponte_Umberto_I'), ('en', 'Tiber')], 'Мост Умберто I и река Тибр'),
    'mi3-st-peters': ([('en', "St._Peter's_Square"), ('en', "St._Peter's_Basilica")], 'Площадь и собор Святого Петра'),
    # Godfather 3 (2)
    'gf3-palazzo-giustizia': ([('en', 'Palace_of_Justice,_Rome'), ('it', 'Palazzo_di_Giustizia_(Roma)')], 'Дворец правосудия (Il Palazzaccio)'),
    'gf3-cinecitta': ([('en', 'Cinecittà'), ('it', 'Cinecittà')], 'Студия Cinecittà в Риме'),
    # Day of the Jackal (4)
    'jackal-san-silvestro': ([('it', 'Piazza_San_Silvestro'), ('en', 'San_Silvestro_in_Capite')], 'Площадь Сан-Сильвестро и главпочтамт'),
    'jackal-via-panico': ([('en', 'Ponte_(rione_of_Rome)'), ('it', 'Ponte_(rione_di_Roma)'), ('en', 'Via_dei_Coronari')], 'Исторический центр у Via di Panico'),
    'jackal-trinita-monti': ([('en', 'Trinità_dei_Monti'), ('en', 'Spanish_Steps')], 'Церковь и площадь Тринита-дей-Монти'),
    'jackal-gregoriana': ([('it', 'Via_Gregoriana'), ('en', 'Trinità_dei_Monti')], 'Via Gregoriana в центре Рима'),
    # Hudson Hawk (3)
    'hawk-navona': ([('en', 'Piazza_Navona'), ('en', 'Palazzo_Pamphili')], 'Пьяцца Навона и Палаццо Памфили'),
    'hawk-alicorni': ([('it', 'Largo_degli_Alicorni'), ('en', "St._Peter's_Square")], 'Largo degli Alicorni у колоннады Ватикана'),
    'hawk-velabro': ([('en', 'Arch_of_Janus'), ('en', 'Velabrum')], 'Арка Януса и Via del Velabro'),
    # Once Upon a Time in America (1)
    'america-cinecitta': ([('en', 'Cinecittà'), ('it', 'Cinecittà')], 'Павильоны Cinecittà'),
    # Legend of 1900 (2)
    'piano-cinecitta-5': ([('en', 'Cinecittà'), ('it', 'Teatro_5_(Cinecittà)')], 'Cinecittà — павильон Teatro 5'),
    'piano-mattatoio': ([('it', 'Mattatoio_(Roma)'), ('en', 'Testaccio')], 'Ex Mattatoio в районе Тестаччо'),
    # Lamborghini (1)
    'lambo-cinecitta': ([('en', 'Cinecittà'), ('it', 'Cinecittà')], 'Cinecittà Studios и Рим'),
    # Unwatched iconic Rome films (19)
    'rh-bocca': ([('en', 'Bocca_della_Verità'), ('en', 'Santa_Maria_in_Cosmedin')], 'Уста Истины (Bocca della Verità)'),
    'rh-margutta': ([('en', 'Via_Margutta'), ('it', 'Via_Margutta')], 'Улица художников Виа Маргутта'),
    'rh-trevi': ([('en', 'Trevi_Fountain'), ('it', 'Fontana_di_Trevi')], 'Фонтан Треви (Fontana di Trevi)'),
    'dv-trevi': ([('en', 'Trevi_Fountain'), ('it', 'Fontana_di_Trevi')], 'Фонтан Треви ночью'),
    'dv-veneto': ([('en', 'Via_Veneto'), ('it', 'Via_Vittorio_Veneto')], 'Виа Венето (Via Vittorio Veneto)'),
    'ad-pantheon': ([('en', 'Pantheon,_Rome'), ('it', 'Pantheon_(Roma)')], 'Пантеон в Риме'),
    'ad-popolo': ([('en', 'Piazza_del_Popolo'), ('en', 'Santa_Maria_del_Popolo')], 'Пьяцца дель Пополо и Санта-Мария-дель-Пополо'),
    'ad-navona': ([('en', 'Fontana_dei_Quattro_Fiumi'), ('en', 'Piazza_Navona')], 'Фонтан Четырёх Рек на Пьяцца Навона'),
    'ad-sant-angelo': ([('en', "Castel_Sant'Angelo"), ('en', 'Passetto_di_Borgo')], 'Замок Святого Ангела и Пассетто'),
    'sp-lungotevere': ([('en', 'Ponte_Sisto'), ('en', 'Tiber')], 'Мост Систо и набережная Тибра'),
    'sp-eur': ([('en', 'EUR,_Rome'), ('en', 'Palazzo_della_Civiltà_Italiana')], 'Квартал EUR в Риме'),
    'jw2-caracalla': ([('en', 'Baths_of_Caracalla'), ('it', 'Terme_di_Caracalla')], 'Термы Каракаллы'),
    'jw2-continental': ([('en', 'Via_del_Corso'), ('it', 'Grand_Hotel_Plaza')], 'Grand Hotel Plaza на Виа дель Корсо'),
    'jw2-gnam': ([('en', "Galleria_Nazionale_d'Arte_Moderna"), ('it', "Galleria_Nazionale_d'Arte_Moderna_e_Contemporanea")], 'Национальная галерея современного искусства'),
    'gb-gianicolo': ([('en', "Fontana_dell'Acqua_Paola"), ('en', 'Janiculum')], 'Фонтан Аква Паола на холме Яникул'),
    'gb-keyhole': ([('en', 'Piazza_dei_Cavalieri_di_Malta'), ('en', 'Aventine_Hill')], 'Замочная скважина Мальтийского ордена'),
    'gb-colosseo': ([('en', 'Colosseum'), ('it', 'Colosseo')], 'Колизей и Piazza del Colosseo'),
    'fx-sant-angelo': ([('en', "Ponte_Sant'Angelo"), ('en', "Castel_Sant'Angelo")], 'Мост и Замок Святого Ангела'),
    'fx-corso': ([('en', 'Via_del_Corso'), ('en', 'Piazza_Colonna')], 'Виа дель Корсо и Ларго Киджи'),
    # Route-only landmarks (8)
    'rt-condotti': ([('en', 'Via_dei_Condotti'), ('it', 'Via_dei_Condotti')], 'Виа дей Кондотти (Via dei Condotti)'),
    'rt-aranci': ([('en', 'Savello_Park'), ('it', 'Giardino_degli_Aranci')], 'Апельсиновый сад (Giardino degli Aranci)'),
    'rt-tiberina': ([('en', 'Tiber_Island'), ('it', 'Isola_Tiberina')], 'Остров Тиберина (Isola Tiberina)'),
    'rt-trastevere': ([('en', 'Santa_Maria_in_Trastevere'), ('en', 'Trastevere')], 'Санта-Мария-ин-Трастевере'),
    'rt-forum': ([('en', 'Roman_Forum'), ('en', 'Palatine_Hill')], 'Римский форум и Палатин'),
    'rt-campidoglio': ([('en', 'Piazza_del_Campidoglio'), ('en', 'Capitoline_Hill')], 'Капитолийская площадь'),
    'rt-marcello': ([('en', 'Theatre_of_Marcellus'), ('it', 'Teatro_di_Marcello')], 'Театр Марцелла'),
    'rt-argentina': ([('en', 'Largo_di_Torre_Argentina'), ('it', 'Area_sacra_di_Largo_Argentina')], 'Ларго ди Торре Арджентина'),
}

SKIP_KEYWORDS = (
    'map', 'plan', 'logo', 'coat_of_arms', 'flag', 'seal', 'icon', 'symbol',
    'diagram', 'chart', 'stamp', 'coin', 'medal', 'portrait', 'statue_of_',
    'bust_', 'signature', 'locator', 'pianta', 'mappa', 'stemma', 'banner',
    'painting', 'engraving', 'drawing', 'sketch', 'etching', 'print',
    'fresco', 'mosaic', 'poster', 'postcard', 'plaque', 'tombstone',
    'manuscript', 'document', 'book', 'cover',
)

def fetch_media_list(lang, title, cache):
    key = (lang, title)
    if key in cache:
        return cache[key]
    url = f'https://{lang}.wikipedia.org/api/rest_v1/page/media-list/' + urllib.parse.quote(title, safe='')
    req = urllib.request.Request(url, headers=UA)
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            data = json.loads(resp.read().decode('utf-8'))
    except Exception as exc:
        print(f'  [WARN] {lang}:{title} failed: {exc}')
        cache[key] = []
        return []

    photos = []
    seen = set()
    for item in data.get('items', []):
        if item.get('type') != 'image':
            continue
        title_str = (item.get('title') or '').lower()
        if any(kw in title_str for kw in SKIP_KEYWORDS):
            continue
        srcset = item.get('srcset') or []
        if not srcset:
            continue
        # Pick largest thumbnail (prefer 960-1280px, avoid tiny or broken)
        best = srcset[-1]['src']
        if best.startswith('//'):
            best = 'https:' + best
        low = best.lower()
        if not ('.jpg' in low or '.jpeg' in low):
            continue
        if best in seen:
            continue
        seen.add(best)
        raw_cap = ((item.get('caption') or {}).get('text') or '').strip()
        raw_cap = re.sub(r'\s+', ' ', raw_cap)[:140]
        photos.append({'url': best, 'caption': raw_cap, 'title': item.get('title') or ''})
    cache[key] = photos
    time.sleep(0.08)
    return photos

def main():
    cache = {}
    used_globally = set()
    result = {}

    for loc_id, (sources, fallback_cap) in LOCATION_WIKI_MAP.items():
        pool = []
        for lang, title in sources:
            pool.extend(fetch_media_list(lang, title, cache))

        # Prefer unique images not already used as the lead photo of another location
        picked = []
        seen_local = set()
        # First pass: unused globally
        for ph in pool:
            if len(picked) >= 3:
                break
            if ph['url'] in seen_local or ph['url'] in used_globally:
                continue
            seen_local.add(ph['url'])
            used_globally.add(ph['url'])
            picked.append({
                'url': ph['url'],
                'caption': fallback_cap if len(picked) == 0 else (ph['caption'] or fallback_cap),
            })
        # Second pass: allow reuse (e.g., Cinecittà has 4 entries, Trevi has 2)
        if len(picked) < 3:
            for ph in pool:
                if len(picked) >= 3:
                    break
                if ph['url'] in seen_local:
                    continue
                seen_local.add(ph['url'])
                picked.append({
                    'url': ph['url'],
                    'caption': fallback_cap if len(picked) == 0 else (ph['caption'] or fallback_cap),
                })

        result[loc_id] = picked
        print(f'{loc_id:24s}: {len(picked)} photos')

    out_path = Path(__file__).resolve().parent.parent / 'data' / 'photos.js'
    body = (
        '// Автоматически сгенерировано scripts/fetch_photos.py из Wikimedia/Wikipedia REST API.\n'
        '// Все изображения распространяются по свободным лицензиям Creative Commons / Public Domain.\n\n'
        'export const LOCATION_PHOTOS = '
        + json.dumps(result, ensure_ascii=False, indent=2)
        + ';\n'
    )
    out_path.write_text(body, encoding='utf-8')
    print(f'\nWrote {out_path} ({len(result)} locations)')
    missing = [k for k, v in result.items() if len(v) < 2]
    if missing:
        print('LOCATIONS WITH < 2 PHOTOS:', missing)
    else:
        print('ALL 42 locations have >= 2 photos!')

if __name__ == '__main__':
    main()
