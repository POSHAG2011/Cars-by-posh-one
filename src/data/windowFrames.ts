/**
 * Door windows for every car: is there a frame around the side glass when the door is open?
 * frameless = bare glass edge; framed = the door has a frame around the glass; none = the car has no side windows.
 * Every car id must appear exactly once. To correct a car, move its id to another list.
 * All values were written from general knowledge and still have to be fact-checked by the owner.
 */
export type WindowFrame = 'frameless' | 'framed' | 'none' | 'unknown';

export const WINDOW_FRAME_LABELS: Record<WindowFrame, string> = {
  frameless: 'Frameless',
  framed: 'With frame',
  none: 'No side windows',
  unknown: '—',
};

/** Options of the "Door windows" filter (cars with an unknown value match none of them). */
export const WINDOW_FRAME_OPTIONS = ['Frameless', 'With frame', 'No side windows'] as const;

const IDS: Record<WindowFrame, string[]> = {
  frameless: [
    'porsche-911-gt3-rs-996', 'porsche-911-gt3-rs-4-0-997', 'porsche-911-gt3-rs-992', 'porsche-carrera-gt',
    'porsche-taycan-turbo-s', 'porsche-911-gt3-996-2', 'porsche-911-gt3-rs-997-1', 'porsche-911-gt3-rs-997-2',
    'porsche-911-gt3-rs-991-1', 'porsche-911-gt3-rs-991-2', 'porsche-911-turbo-997-1', 'porsche-cayman-s-987',
    'porsche-panamera-s-970', 'porsche-918-spyder', 'porsche-911-turbo-s-992', 'porsche-911-gt3-touring-992',
    'porsche-718-cayman-gt4-rs', 'porsche-911-st-992', 'porsche-taycan-turbo-gt', 'porsche-macan-4-electric',
    'mclaren-mp4-12c', 'mclaren-720s', 'mclaren-750s', 'mclaren-p1', 'mclaren-650s', 'mclaren-570s', 'mclaren-675lt',
    'mclaren-600lt', 'mclaren-speedtail', 'mclaren-gt', 'mclaren-765lt', 'mclaren-620r', 'mclaren-artura',
    'mclaren-750s-spider', 'mclaren-w1', 'mclaren-12c-spider', 'mclaren-650s-spider', 'mclaren-675lt-spider',
    'mclaren-540c', 'mclaren-570gt', 'mclaren-570s-spider', 'mclaren-600lt-spider', 'mclaren-720s-spider',
    'mclaren-765lt-spider', 'mclaren-gts', 'mclaren-artura-spider', 'koenigsegg-cc8s', 'koenigsegg-ccx',
    'koenigsegg-agera-r', 'koenigsegg-regera', 'koenigsegg-jesko', 'koenigsegg-ccr', 'koenigsegg-ccxr',
    'koenigsegg-agera', 'koenigsegg-agera-s', 'koenigsegg-agera-rs', 'koenigsegg-one-1', 'koenigsegg-jesko-absolut',
    'koenigsegg-cc850', 'koenigsegg-gemera', 'mercedes-slr-mclaren', 'mercedes-amg-gt-r', 'mercedes-eqs-580-4matic',
    'mercedes-clk-63-amg-black-series', 'mercedes-sl-65-amg-black-series', 'mercedes-amg-gt-s-c190',
    'mercedes-amg-gt-63-s-4-door-x290', 'mercedes-cla-45-s-c118', 'mercedes-amg-gt-black-series',
    'mercedes-sl-63-amg-r232', 'mercedes-eqe-53-amg', 'mercedes-eqs-amg-53', 'bmw-m3-e46', 'bmw-m3-e92', 'bmw-i8',
    'bmw-ix-xdrive50', 'bmw-z4-m-e86', 'bmw-1m-coupe-e82', 'bmw-m4-gts', 'bmw-m2-f87', 'bmw-m8-competition-f92',
    'bmw-m4-csl-g82', 'bmw-i4-m50', 'bmw-m2-g87', 'ferrari-f430', 'ferrari-458-italia', 'ferrari-296-gtb',
    'ferrari-enzo', 'ferrari-laferrari', 'ferrari-purosangue', 'ferrari-575m-maranello',
    'ferrari-360-challenge-stradale', 'ferrari-612-scaglietti', 'ferrari-599-gtb-fiorano', 'ferrari-f430-scuderia',
    'ferrari-california', 'ferrari-ff', 'ferrari-f12berlinetta', 'ferrari-458-speciale', 'ferrari-488-gtb',
    'ferrari-812-superfast', 'ferrari-gtc4lusso', 'ferrari-488-pista', 'ferrari-f8-tributo', 'ferrari-sf90-stradale',
    'ferrari-roma', 'ferrari-daytona-sp3', 'ferrari-12cilindri', 'ferrari-f80', 'audi-r8-v8-42',
    'audi-r8-v10-plus-4s', 'audi-tt-rs-8j', 'audi-rs-e-tron-gt', 'audi-rs7-sportback-4g', 'audi-rs5-b8',
    'audi-tt-rs-8s', 'audi-rs-q8', 'audi-e-tron-gt-quattro', 'audi-rs-e-tron-gt-performance', 'byd-seal',
    'byd-yangwang-u9', 'byd-yangwang-u9-xtreme', 'lamborghini-gallardo-lp-570-4-superleggera-2010',
    'lamborghini-huracan-lp-610-4-2014', 'lamborghini-huracan-lp-580-2-2016', 'lamborghini-huracan-performante-2017',
    'lamborghini-huracan-evo-2019', 'lamborghini-huracan-sto-2021', 'lamborghini-huracan-tecnica-2022',
    'lamborghini-huracan-sterrato-2023', 'lamborghini-aventador-lp-700-4-2011',
    'lamborghini-aventador-lp-750-4-superveloce-2015', 'lamborghini-aventador-s-2017',
    'lamborghini-aventador-svj-2018', 'lamborghini-aventador-ultimae-2021', 'lamborghini-sesto-elemento-2011',
    'lamborghini-veneno-2013', 'lamborghini-centenario-2016', 'lamborghini-sian-fkp-37-2020',
    'lamborghini-countach-lpi-800-4-2022', 'lamborghini-fenomeno-2025', 'lamborghini-urus-2018',
    'lamborghini-urus-performante-2022', 'lamborghini-urus-s-2022', 'lamborghini-urus-se-2024',
    'lamborghini-revuelto-2023', 'lamborghini-temerario-2024', 'bugatti-veyron-16-4-super-sport-2010',
    'bugatti-veyron-grand-sport-vitesse-2012', 'bugatti-chiron-2016', 'bugatti-chiron-sport-2018',
    'bugatti-chiron-pur-sport-2020', 'bugatti-chiron-super-sport-2021', 'bugatti-divo-2018',
    'bugatti-la-voiture-noire-2019', 'bugatti-centodieci-2022', 'bugatti-mistral-2024', 'bugatti-tourbillon-2026',
    'aston-martin-one-77-2010', 'aston-martin-rapide-2010', 'aston-martin-vantage-v12-vantage-s-2013',
    'aston-martin-rapide-s-2013', 'aston-martin-vanquish-2012', 'aston-martin-db9-gt-2016',
    'aston-martin-db11-v12-2016', 'aston-martin-vanquish-s-2017', 'aston-martin-vantage-2018',
    'aston-martin-db11-amr-2018', 'aston-martin-dbs-superleggera-2018', 'aston-martin-dbx-2020',
    'aston-martin-vantage-v12-vantage-2022', 'aston-martin-dbx-707-2022', 'aston-martin-db12-2023',
    'aston-martin-dbs-770-ultimate-2023', 'aston-martin-vantage-2024', 'aston-martin-vanquish-2024',
    'aston-martin-valhalla-2025', 'rolls-royce-wraith-2013', 'rolls-royce-dawn-2016',
    'rolls-royce-wraith-black-badge-2016', 'rolls-royce-boat-tail-2021', 'rolls-royce-spectre-2023',
  ],
  framed: [
    'porsche-cayenne-s-955', 'porsche-macan-s-95b', 'mercedes-sls-amg', 'mercedes-amg-one', 'mercedes-g63-amg-w463a',
    'mercedes-c63-amg-w204', 'mercedes-a45-amg-w176', 'mercedes-e63-s-w213', 'mercedes-c63-s-e-performance-w206',
    'mercedes-g-580-eq', 'bmw-m3-competition-g80', 'bmw-xm', 'bmw-m5-e60', 'bmw-m3-f80', 'bmw-m5-competition-f90',
    'bmw-m3-touring-g81', 'bmw-i7-m70', 'bmw-x5-m-e70', 'audi-rs6-avant-c8', 'audi-rs4-b7', 'audi-rs6-avant-c6-v10',
    'audi-rs6-avant-c7', 'audi-rs3-8p', 'audi-rs3-8v', 'audi-rs-q3', 'audi-rs3-8y', 'byd-han-ev', 'byd-dolphin',
    'byd-qin', 'byd-tang', 'byd-han-dm', 'byd-song-plus-dmi', 'byd-qin-plus-dmi', 'byd-seal-u-dmi', 'byd-denza-d9',
    'byd-leopard-5', 'byd-dolphin-mini', 'byd-yangwang-u8', 'byd-seal-06', 'byd-sealion-7', 'bugatti-bolide-2024',
    'aston-martin-vulcan-2015', 'aston-martin-valkyrie-2021', 'aston-martin-valkyrie-lmh', 'rolls-royce-ghost-2010',
    'rolls-royce-ghost-2020', 'rolls-royce-phantom-viii-2017', 'rolls-royce-cullinan-2018',
    'rolls-royce-phantom-series-ii-2022', 'rolls-royce-cullinan-series-ii-2024', 'rolls-royce-ghost-series-ii-2024',
    'mclaren-senna', 'mclaren-sabre', 'land-rover-range-rover-supercharged-l322-2010',
    'land-rover-range-rover-sport-supercharged-l320-2010', 'land-rover-range-rover-evoque-si4-l538-2011',
    'land-rover-range-rover-supercharged-l405-2013', 'land-rover-range-rover-sport-supercharged-l494-2013',
    'land-rover-discovery-sport-si4-2014', 'land-rover-range-rover-sport-svr-2015',
    'land-rover-range-rover-velar-p380-r-dynamic-2017', 'land-rover-discovery-supercharged-v6-l462-2017',
    'land-rover-range-rover-velar-svautobiography-dynamic-2018',
    'land-rover-range-rover-svautobiography-dynamic-l405-2018', 'land-rover-range-rover-evoque-p250-l551-2019',
    'land-rover-defender-110-p400-2020', 'land-rover-range-rover-p530-l460-2022',
    'land-rover-range-rover-sport-p530-l461-2022', 'land-rover-defender-110-v8-2022',
    'land-rover-range-rover-sport-sv-2024', 'land-rover-defender-octa-2024', 'apollo-gumpert-apollo',
    'apollo-gumpert-apollo-sport-2007', 'apollo-gumpert-apollo-hybrid-2008',
    'apollo-gumpert-apollo-speed-2009', 'apollo-gumpert-apollo-enraged-2012',
    'apollo-gumpert-apollo-r-2012', 'apollo-n-2016', 'apollo-gumpert-tornante-2011', 'apollo-intensa-emozione-2019',
  ],
  none: [
    'mclaren-elva',
  ],
  unknown: [
    'apollo-gumpert-explosion-2014', 'apollo-arrow-2016',
    'apollo-g2j-2022', 'apollo-evo-2026',
  ],
};

/** The least certain values: fact-check these first. */
export const WINDOW_FRAME_CHECK_FIRST: string[] = [
    'porsche-macan-4-electric', 'mclaren-p1', 'mclaren-senna', 'mclaren-speedtail', 'mclaren-w1', 'mclaren-sabre',
    'koenigsegg-gemera', 'mercedes-sls-amg', 'mercedes-amg-one', 'mercedes-eqe-53-amg', 'ferrari-enzo',
    'ferrari-laferrari', 'ferrari-purosangue', 'ferrari-daytona-sp3', 'ferrari-f80', 'byd-seal', 'byd-yangwang-u9',
    'byd-seal-06', 'byd-sealion-7', 'byd-yangwang-u9-xtreme', 'lamborghini-sesto-elemento-2011',
    'lamborghini-veneno-2013', 'bugatti-bolide-2024', 'aston-martin-vulcan-2015', 'aston-martin-valkyrie-2021',
    'aston-martin-valkyrie-lmh', 'aston-martin-valhalla-2025', 'apollo-gumpert-apollo',
    'apollo-gumpert-apollo-sport-2007', 'apollo-gumpert-apollo-hybrid-2008',
    'apollo-gumpert-apollo-speed-2009', 'apollo-gumpert-tornante-2011',
    'apollo-gumpert-apollo-enraged-2012', 'apollo-gumpert-apollo-r-2012', 'apollo-gumpert-explosion-2014',
    'apollo-n-2016', 'apollo-arrow-2016', 'apollo-intensa-emozione-2019',
    'apollo-g2j-2022', 'apollo-evo-2026',
];

const FRAME_BY_ID: Record<string, WindowFrame> = {};
for (const frame of Object.keys(IDS) as WindowFrame[]) {
  for (const id of IDS[frame]) FRAME_BY_ID[id] = frame;
}

export function getWindowFrame(carId: string): WindowFrame {
  return FRAME_BY_ID[carId] ?? 'unknown';
}

export function getWindowFrameLabel(carId: string): string {
  return WINDOW_FRAME_LABELS[getWindowFrame(carId)];
}

/** Used by the test: every id with the number of times it is listed. */
export const WINDOW_FRAME_IDS: string[] = Object.values(IDS).flat();
