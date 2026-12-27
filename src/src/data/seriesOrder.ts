import type { BrandId } from '../types/car';
import { BRANDS } from './brands';

export interface SeriesGroup {
  series: string;
  ids: string[];
}

export const SERIES_ORDER: Record<BrandId, SeriesGroup[]> = {
  porsche: [
    {
      series: '911',
      ids: [
        'porsche-911-gt3-996-2',
        'porsche-911-gt3-rs-996',
        'porsche-911-turbo-997-1',
        'porsche-911-gt3-rs-997-1',
        'porsche-911-gt3-rs-997-2',
        'porsche-911-gt3-rs-4-0-997',
        'porsche-911-gt3-rs-991-1',
        'porsche-911-gt3-rs-991-2',
        'porsche-911-turbo-s-992',
        'porsche-911-gt3-rs-992',
        'porsche-911-gt3-touring-992',
        'porsche-911-st-992',
      ],
    },
    {
      series: '718 / Cayman',
      ids: ['porsche-cayman-s-987', 'porsche-718-cayman-gt4-rs'],
    },
    {
      series: 'Taycan',
      ids: ['porsche-taycan-turbo-s', 'porsche-taycan-turbo-gt'],
    },
    {
      series: 'Panamera',
      ids: ['porsche-panamera-s-970'],
    },
    {
      series: 'Cayenne',
      ids: ['porsche-cayenne-s-955'],
    },
    {
      series: 'Macan',
      ids: ['porsche-macan-s-95b', 'porsche-macan-4-electric'],
    },
    {
      series: 'Hypercar & Halo',
      ids: ['porsche-carrera-gt', 'porsche-918-spyder'],
    },
  ],
  mclaren: [
    {
      series: 'Ultimate Series',
      ids: [
        'mclaren-p1',
        'mclaren-senna',
        'mclaren-speedtail',
        'mclaren-elva',
        'mclaren-sabre',
        'mclaren-w1',
      ],
    },
    {
      series: 'Super Series',
      ids: [
        'mclaren-mp4-12c',
        'mclaren-12c-spider',
        'mclaren-650s',
        'mclaren-650s-spider',
        'mclaren-675lt',
        'mclaren-675lt-spider',
        'mclaren-720s',
        'mclaren-720s-spider',
        'mclaren-765lt',
        'mclaren-765lt-spider',
        'mclaren-750s',
        'mclaren-750s-spider',
      ],
    },
    {
      series: 'Sports Series',
      ids: [
        'mclaren-540c',
        'mclaren-570s',
        'mclaren-570gt',
        'mclaren-570s-spider',
        'mclaren-600lt',
        'mclaren-600lt-spider',
        'mclaren-620r',
      ],
    },
    {
      series: 'GT & Hybrid',
      ids: ['mclaren-gt', 'mclaren-artura', 'mclaren-gts', 'mclaren-artura-spider'],
    },
  ],
  koenigsegg: [
    {
      series: 'CC Series',
      ids: [
        'koenigsegg-cc8s',
        'koenigsegg-ccr',
        'koenigsegg-ccx',
        'koenigsegg-ccxr',
        'koenigsegg-cc850',
      ],
    },
    {
      series: 'Agera & One:1',
      ids: [
        'koenigsegg-agera',
        'koenigsegg-agera-r',
        'koenigsegg-agera-s',
        'koenigsegg-agera-rs',
        'koenigsegg-one-1',
      ],
    },
    {
      series: 'Regera',
      ids: ['koenigsegg-regera'],
    },
    {
      series: 'Jesko',
      ids: ['koenigsegg-jesko', 'koenigsegg-jesko-absolut'],
    },
    {
      series: 'Gemera',
      ids: ['koenigsegg-gemera'],
    },
  ],
  mercedes: [
    {
      series: 'AMG Halo Cars',
      ids: ['mercedes-slr-mclaren', 'mercedes-sls-amg', 'mercedes-amg-one'],
    },
    {
      series: 'CLK / CLA',
      ids: ['mercedes-clk-63-amg-black-series', 'mercedes-cla-45-s-c118'],
    },
    {
      series: 'C-Class',
      ids: ['mercedes-c63-amg-w204', 'mercedes-c63-s-e-performance-w206'],
    },
    {
      series: 'SL',
      ids: ['mercedes-sl-65-amg-black-series', 'mercedes-sl-63-amg-r232'],
    },
    {
      series: 'A-Class',
      ids: ['mercedes-a45-amg-w176'],
    },
    {
      series: 'AMG GT',
      ids: [
        'mercedes-amg-gt-s-c190',
        'mercedes-amg-gt-r',
        'mercedes-amg-gt-black-series',
        'mercedes-amg-gt-63-s-4-door-x290',
      ],
    },
    {
      series: 'E-Class',
      ids: ['mercedes-e63-s-w213'],
    },
    {
      series: 'G-Class',
      ids: ['mercedes-g63-amg-w463a', 'mercedes-g-580-eq'],
    },
    {
      series: 'EQ Electric',
      ids: ['mercedes-eqs-580-4matic', 'mercedes-eqe-53-amg', 'mercedes-eqs-amg-53'],
    },
  ],
  bmw: [
    {
      series: 'M2 / 1M',
      ids: ['bmw-1m-coupe-e82', 'bmw-m2-f87', 'bmw-m2-g87'],
    },
    {
      series: 'M3 / M4',
      ids: [
        'bmw-m3-e46',
        'bmw-m3-e92',
        'bmw-m3-f80',
        'bmw-m4-gts',
        'bmw-m3-competition-g80',
        'bmw-m4-csl-g82',
        'bmw-m3-touring-g81',
      ],
    },
    {
      series: 'M5 / M8',
      ids: ['bmw-m5-e60', 'bmw-m5-competition-f90', 'bmw-m8-competition-f92'],
    },
    {
      series: 'Z4 M',
      ids: ['bmw-z4-m-e86'],
    },
    {
      series: 'M SUVs',
      ids: ['bmw-x5-m-e70', 'bmw-xm'],
    },
    {
      series: 'i Electric',
      ids: ['bmw-i8', 'bmw-i4-m50', 'bmw-ix-xdrive50', 'bmw-i7-m70'],
    },
  ],
  ferrari: [
    {
      series: 'Mid-Engine V8 & V6',
      ids: [
        'ferrari-360-challenge-stradale',
        'ferrari-f430',
        'ferrari-f430-scuderia',
        'ferrari-458-italia',
        'ferrari-458-speciale',
        'ferrari-488-gtb',
        'ferrari-488-pista',
        'ferrari-f8-tributo',
        'ferrari-296-gtb',
      ],
    },
    {
      series: 'Front-Engine V12',
      ids: [
        'ferrari-575m-maranello',
        'ferrari-612-scaglietti',
        'ferrari-599-gtb-fiorano',
        'ferrari-ff',
        'ferrari-f12berlinetta',
        'ferrari-812-superfast',
        'ferrari-gtc4lusso',
        'ferrari-12cilindri',
      ],
    },
    {
      series: 'V8 GT & Convertible',
      ids: ['ferrari-california', 'ferrari-roma'],
    },
    {
      series: 'Purosangue SUV',
      ids: ['ferrari-purosangue'],
    },
    {
      series: 'Flagship & Icona',
      ids: [
        'ferrari-enzo',
        'ferrari-laferrari',
        'ferrari-sf90-stradale',
        'ferrari-daytona-sp3',
        'ferrari-f80',
      ],
    },
  ],
  audi: [
    {
      series: 'R8',
      ids: [
        'audi-r8-v8-42',
        'audi-r8-v10-plus-4s',
      ],
    },
    {
      series: 'TT RS',
      ids: ['audi-tt-rs-8j', 'audi-tt-rs-8s'],
    },
    {
      series: 'RS 3',
      ids: ['audi-rs3-8p', 'audi-rs3-8v', 'audi-rs3-8y'],
    },
    {
      series: 'RS 4 / RS 5',
      ids: ['audi-rs4-b7', 'audi-rs5-b8'],
    },
    {
      series: 'RS 6 / RS 7',
      ids: [
        'audi-rs6-avant-c6-v10',
        'audi-rs6-avant-c7',
        'audi-rs7-sportback-4g',
        'audi-rs6-avant-c8',
      ],
    },
    {
      series: 'RS SUVs',
      ids: ['audi-rs-q3', 'audi-rs-q8'],
    },
    {
      series: 'e-tron GT',
      ids: [
        'audi-e-tron-gt-quattro',
        'audi-rs-e-tron-gt',
        'audi-rs-e-tron-gt-performance',
      ],
    },
  ],
  byd: [
    {
      series: 'Dynasty & DM',
      ids: [
        'byd-qin',
        'byd-tang',
        'byd-han-dm',
        'byd-han-ev',
        'byd-song-plus-dmi',
        'byd-qin-plus-dmi',
        'byd-seal-u-dmi',
      ],
    },
    {
      series: 'Ocean & Blade EV',
      ids: [
        'byd-dolphin',
        'byd-dolphin-mini',
        'byd-seal',
        'byd-seal-06',
        'byd-sealion-7',
      ],
    },
    {
      series: 'Denza & Fangchengbao',
      ids: ['byd-denza-d9', 'byd-leopard-5'],
    },
    {
      series: 'Yangwang',
      ids: ['byd-yangwang-u8', 'byd-yangwang-u9', 'byd-yangwang-u9-xtreme'],
    },
  ],
  lamborghini: [
    {
      series: 'Gallardo',
      ids: ['lamborghini-gallardo-lp-570-4-superleggera-2010'],
    },
    {
      series: 'Huracán',
      ids: [
        'lamborghini-huracan-lp-610-4-2014',
        'lamborghini-huracan-lp-580-2-2016',
        'lamborghini-huracan-performante-2017',
        'lamborghini-huracan-evo-2019',
        'lamborghini-huracan-sto-2021',
        'lamborghini-huracan-tecnica-2022',
        'lamborghini-huracan-sterrato-2023',
      ],
    },
    {
      series: 'Aventador',
      ids: [
        'lamborghini-aventador-lp-700-4-2011',
        'lamborghini-aventador-lp-750-4-superveloce-2015',
        'lamborghini-aventador-s-2017',
        'lamborghini-aventador-svj-2018',
        'lamborghini-aventador-ultimae-2021',
      ],
    },
    {
      series: 'Hypercars & Specials',
      ids: [
        'lamborghini-sesto-elemento-2011',
        'lamborghini-veneno-2013',
        'lamborghini-centenario-2016',
        'lamborghini-sian-fkp-37-2020',
        'lamborghini-countach-lpi-800-4-2022',
        'lamborghini-fenomeno-2025',
      ],
    },
    {
      series: 'Urus',
      ids: [
        'lamborghini-urus-2018',
        'lamborghini-urus-performante-2022',
        'lamborghini-urus-s-2022',
        'lamborghini-urus-se-2024',
      ],
    },
    {
      series: 'Hybrid Era',
      ids: ['lamborghini-revuelto-2023', 'lamborghini-temerario-2024'],
    },
  ],
  bugatti: [
    {
      series: 'Veyron',
      ids: [
        'bugatti-veyron-16-4-super-sport-2010',
        'bugatti-veyron-grand-sport-vitesse-2012',
      ],
    },
    {
      series: 'Chiron',
      ids: [
        'bugatti-chiron-2016',
        'bugatti-chiron-sport-2018',
        'bugatti-chiron-pur-sport-2020',
        'bugatti-chiron-super-sport-2021',
      ],
    },
    {
      series: 'Coachbuilt & Limited',
      ids: [
        'bugatti-divo-2018',
        'bugatti-la-voiture-noire-2019',
        'bugatti-centodieci-2022',
        'bugatti-mistral-2024',
        'bugatti-bolide-2024',
      ],
    },
    {
      series: 'V16 Era',
      ids: ['bugatti-tourbillon-2026'],
    },
  ],
  'aston-martin': [
    {
      series: 'Hypercars & Specials',
      ids: [
        'aston-martin-one-77-2010',
        'aston-martin-vulcan-2015',
        'aston-martin-valkyrie-2021',
        'aston-martin-valhalla-2025',
        'aston-martin-valkyrie-lmh',
      ],
    },
    {
      series: 'Rapide / Vanquish',
      ids: [
        'aston-martin-rapide-2010',
        'aston-martin-vanquish-2012',
        'aston-martin-rapide-s-2013',
        'aston-martin-vanquish-s-2017',
        'aston-martin-vanquish-2024',
      ],
    },
    {
      series: 'Vantage',
      ids: [
        'aston-martin-vantage-v12-vantage-s-2013',
        'aston-martin-vantage-2018',
        'aston-martin-vantage-v12-vantage-2022',
        'aston-martin-vantage-2024',
      ],
    },
    {
      series: 'DB',
      ids: [
        'aston-martin-db9-gt-2016',
        'aston-martin-db11-v12-2016',
        'aston-martin-db11-amr-2018',
        'aston-martin-db12-2023',
      ],
    },
    {
      series: 'DBS',
      ids: ['aston-martin-dbs-superleggera-2018', 'aston-martin-dbs-770-ultimate-2023'],
    },
    {
      series: 'DBX',
      ids: ['aston-martin-dbx-2020', 'aston-martin-dbx-707-2022'],
    },
  ],
  'rolls-royce': [
    {
      series: 'Ghost',
      ids: [
        'rolls-royce-ghost-2010',
        'rolls-royce-ghost-2020',
        'rolls-royce-ghost-series-ii-2024',
      ],
    },
    {
      series: 'Wraith / Dawn',
      ids: [
        'rolls-royce-wraith-2013',
        'rolls-royce-dawn-2016',
        'rolls-royce-wraith-black-badge-2016',
      ],
    },
    {
      series: 'Phantom',
      ids: ['rolls-royce-phantom-viii-2017', 'rolls-royce-phantom-series-ii-2022'],
    },
    {
      series: 'Cullinan',
      ids: [
        'rolls-royce-cullinan-2018',
        'rolls-royce-cullinan-series-ii-2024',
      ],
    },
    {
      series: 'Coachbuilt',
      ids: ['rolls-royce-boat-tail-2021'],
    },
    {
      series: 'Spectre',
      ids: ['rolls-royce-spectre-2023'],
    },
  ],
  'land-rover': [
    {
      series: 'Range Rover',
      ids: [
        'land-rover-range-rover-supercharged-l322-2010',
        'land-rover-range-rover-supercharged-l405-2013',
        'land-rover-range-rover-svautobiography-dynamic-l405-2018',
        'land-rover-range-rover-p530-l460-2022',
      ],
    },
    {
      series: 'Range Rover Sport',
      ids: [
        'land-rover-range-rover-sport-supercharged-l320-2010',
        'land-rover-range-rover-sport-supercharged-l494-2013',
        'land-rover-range-rover-sport-svr-2015',
        'land-rover-range-rover-sport-p530-l461-2022',
        'land-rover-range-rover-sport-sv-2024',
      ],
    },
    {
      series: 'Evoque / Velar',
      ids: [
        'land-rover-range-rover-evoque-si4-l538-2011',
        'land-rover-range-rover-velar-p380-r-dynamic-2017',
        'land-rover-range-rover-velar-svautobiography-dynamic-2018',
        'land-rover-range-rover-evoque-p250-l551-2019',
      ],
    },
    {
      series: 'Discovery',
      ids: [
        'land-rover-discovery-sport-si4-2014',
        'land-rover-discovery-supercharged-v6-l462-2017',
      ],
    },
    {
      series: 'Defender',
      ids: [
        'land-rover-defender-110-p400-2020',
        'land-rover-defender-110-v8-2022',
        'land-rover-defender-octa-2024',
      ],
    },
  ],
  apollo: [
    {
      series: 'Gumpert Apollo',
      ids: [
        'apollo-gumpert-apollo',
        'apollo-gumpert-apollo-sport-2007',
        'apollo-gumpert-apollo-hybrid-2008',
        'apollo-gumpert-apollo-speed-2009',
        'apollo-gumpert-apollo-enraged-2012',
        'apollo-gumpert-apollo-r-2012',
        'apollo-n-2016',
      ],
    },
    {
      series: 'Gumpert Specials',
      ids: [
        'apollo-gumpert-tornante-2011',
        'apollo-gumpert-explosion-2014',
      ],
    },
    {
      series: 'Hypercars',
      ids: [
        'apollo-arrow-2016',
        'apollo-intensa-emozione-2019',
        'apollo-evo-2026',
      ],
    },
    {
      series: 'Electric Concepts',
      ids: [
        'apollo-g2j-2022',
      ],
    },
  ],
};

/** car id -> model line / series name. */
export const SERIES_BY_ID: Record<string, string> = {};
for (const groups of Object.values(SERIES_ORDER)) {
  for (const group of groups) {
    for (const id of group.ids) {
      SERIES_BY_ID[id] = group.series;
    }
  }
}

export function getSeriesGroupForCarId(carId: string): string | undefined {
  return SERIES_BY_ID[carId];
}

/** car id -> index of its series group inside its brand (0-based). */
export const SERIES_INDEX_BY_ID: Record<string, number> = {};
/** car id -> position of the car inside its series group (0-based, oldest first). */
export const POSITION_IN_SERIES_BY_ID: Record<string, number> = {};
for (const groups of Object.values(SERIES_ORDER)) {
  groups.forEach((group, gi) => {
    group.ids.forEach((id, pi) => {
      SERIES_INDEX_BY_ID[id] = gi;
      POSITION_IN_SERIES_BY_ID[id] = pi;
    });
  });
}

/** Cars of the same model line as carId, in series order (includes carId itself). */
export function getCarsInSameSeries(carId: string): string[] {
  for (const groups of Object.values(SERIES_ORDER)) {
    for (const group of groups) {
      if (group.ids.includes(carId)) return group.ids;
    }
  }
  return [];
}
