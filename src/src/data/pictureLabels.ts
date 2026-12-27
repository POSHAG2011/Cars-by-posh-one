import type { ViewKey } from './imageViews';

/**
 * What each picture really shows, checked by eye.
 * One row per car: car id, one letter per picture in its list, and a check number of those links.
 * If the first pictures of a car are changed later, its row no longer fits and is ignored by itself.
 */
export const PICTURE_LABEL_ROWS = `
porsche-911-gt3-rs-996 FRSRII 13lwhiy
porsche-911-gt3-rs-4-0-997 FFRIII 68tv4m
porsche-911-gt3-rs-992 RFFRII jw57p3
porsche-carrera-gt FSRRI 1dqnpjl
porsche-cayenne-s-955 FFRIIFR ffjqw3
porsche-taycan-turbo-s FFRIIFF yqzyfb
porsche-911-gt3-rs-997-1 RFFFRRI 1b0zw7c
porsche-911-gt3-rs-997-2 FFRIIfRI xat825
porsche-911-gt3-rs-991-1 FFRFRII 10q0ioh
porsche-911-gt3-rs-991-2 FFFFRSRII ykq4mb
porsche-911-turbo-997-1 FRFFRRII 4e5nd
porsche-cayman-s-987 FSFFRRI 16xcivw
porsche-panamera-s-970 FFFRII 102iobj
porsche-918-spyder FFRRRRRII vdahse
porsche-macan-s-95b FFRRIB tje5ao
porsche-911-turbo-s-992 FFFRRFRI 13x17ng
porsche-911-gt3-touring-992 FFRRII qq0a5q
porsche-718-cayman-gt4-rs FFRRRFI 1iv12hz
porsche-911-st-992 FRFFRII 16plb4q
porsche-taycan-turbo-gt FFRIII 1sobbu3
porsche-macan-4-electric FFFRRII 13s49xp
mclaren-mp4-12c FFFDRFI 1t4lote
mclaren-720s FFFFRDI 2v4wnl
mclaren-750s FFRIIFRFRI 1d0d21j
mclaren-p1 FFFDRRI k7tmb
mclaren-senna FSFDSRI 1iddq21
mclaren-650s FFDRI su579k
mclaren-570s FSDRI 1edau1u
mclaren-675lt FFRFFI s7jcb4
mclaren-600lt FFDRRDI x11n9u
mclaren-speedtail FSDRRI 18rfncd
mclaren-gt FSRIIFDS mzsu5o
mclaren-765lt FFFRRDI t8jkl8
mclaren-elva FFFFRI 1p7oqky
mclaren-620r FFRDFRI t4pb8d
mclaren-artura FFRRI 1ko0595
mclaren-750s-spider FSRIIS 1o5piqs
mclaren-w1 FFFFRDI 16iap3x
mclaren-12c-spider FSRIIfrI 1743zvl
mclaren-650s-spider DFRIIR jgb98f
mclaren-675lt-spider FDRIIR 1dqliz2
mclaren-540c FRRIIfrDR 4t0er4
mclaren-570gt FFDIIFR 13jxhc7
mclaren-570s-spider FFRIIDRR 128l7sg
mclaren-600lt-spider FFRIIFFRII 1ph2obh
mclaren-720s-spider FRRIIrDI 1lmmyq
mclaren-765lt-spider FFRIIF 1cs1zri
mclaren-gts FRRIIFRII 154lib4
mclaren-artura-spider FSRIIF 7busa1
mclaren-sabre FFRIISFFX hyf7ia
koenigsegg-cc8s FFFRRI 1mnz8yp
koenigsegg-ccx FDFSRI 1kaapyz
koenigsegg-agera-r FDRIIrF 1nh6xzf
koenigsegg-regera DFFFRI 1aytbzu
koenigsegg-jesko DSFFRRI ch40s0
koenigsegg-ccr SFRRRFI h52lyk
koenigsegg-ccxr DRFRRXI 1obur84
koenigsegg-agera FDRIIfrFI 1hbdh1
koenigsegg-agera-s FFFRFI 959ctu
koenigsegg-agera-rs FFRIIrRI br5ajy
koenigsegg-one-1 DSRIIFFSRI ebkekh
koenigsegg-jesko-absolut FFRXRRFI sdbdo1
koenigsegg-cc850 FFFFFRII 1u5ze8e
koenigsegg-gemera DFFFXBIRB 1a8snqa
mercedes-slr-mclaren FDFRI 16dhn3q
mercedes-sls-amg DFRRI 5gwhgo
mercedes-amg-one FFDRRRRIIX 1tpp6li
mercedes-amg-gt-r FSRII 1b0zscl
mercedes-g63-amg-w463a FFFRII hmjyyf
mercedes-eqs-580-4matic FFIBR 1tud8qo
mercedes-clk-63-amg-black-series FSRIIrF 4nrhey
mercedes-c63-amg-w204 FFRFFRIII if0g2h
mercedes-sl-65-amg-black-series FFFRFI 1o2i3vm
mercedes-a45-amg-w176 FFFRRIB 1p9sk07
mercedes-amg-gt-s-c190 FFFRFRI 1jjiguc
mercedes-amg-gt-63-s-4-door-x290 FFRRFII pm6w1
mercedes-e63-s-w213 FFRII mb2hh5
mercedes-cla-45-s-c118 FFFSRII dnlow4
mercedes-amg-gt-black-series FFRIIr 12i8bgk
mercedes-sl-63-amg-r232 FFFRFI dhxqss
mercedes-eqe-53-amg FFFRII 1fnpdi2
mercedes-eqs-amg-53 FFRRII 551jwy
mercedes-c63-s-e-performance-w206 FFRII jwia2l
mercedes-g-580-eq FFFRRI 1wij8ke
bmw-m3-e46 FFFRII 16iwk5b
bmw-m3-e92 FFFRRII 1y2hoxl
bmw-m3-competition-g80 FFRRI 1kogrcs
bmw-i8 DDFRII ddbj78
bmw-ix-xdrive50 FFFRII 1vhv9b4
bmw-xm FFRIC 13cjrs4
bmw-m5-e60 FFFRIII 1pd0jw7
bmw-z4-m-e86 FFRII n8youj
bmw-1m-coupe-e82 FSRIIF 170hu9i
bmw-m3-f80 FFRIBFR 1m7jccp
bmw-m4-gts FFRRI 1srlkhe
bmw-m2-f87 FFFRRI 1ehw9o9
bmw-m5-competition-f90 FFFFFRI 1b53v28
bmw-m8-competition-f92 FFFFFIR 1mot4ed
bmw-m4-csl-g82 FFRIIII wgtb18
bmw-i4-m50 FFFFIRR 1eo3fqg
bmw-m2-g87 FFFFRII 1xqingh
bmw-m3-touring-g81 FFRFRII 2znohr
bmw-i7-m70 FFRIIFFRIBBB 1s6lq3n
bmw-x5-m-e70 FRFFRI 126jxno
ferrari-f430 FFRIIr 1597rgi
ferrari-458-italia FFFFFRRII buszny
ferrari-296-gtb FFFRRI v4aeyn
ferrari-enzo XFFFFFRXI 3v1jsb
ferrari-laferrari FFDFFRRI jaqgal
ferrari-purosangue FFRFRFRIIR 10mlwxw
ferrari-575m-maranello FFRFRII 13kaarq
ferrari-360-challenge-stradale FFRRII 1k860gk
ferrari-612-scaglietti FFFRIIB 1l4l68
ferrari-599-gtb-fiorano FFFFRII 1albsnu
ferrari-f430-scuderia FSRII 1egngy4
ferrari-california SFFRRRI 4xwvzi
ferrari-ff FFFRRXRI 1ks9mdy
ferrari-f12berlinetta FFFFSRRRI 1n6s8mj
ferrari-458-speciale FFFRFRI yoiz48
ferrari-488-gtb FFRFRI k8skw
ferrari-812-superfast FFFRRI 1yuxqt3
ferrari-gtc4lusso FFRIIF osglot
ferrari-488-pista FFFRFFRRI wuyp1j
ferrari-f8-tributo FFRRFFII 2nps9g
ferrari-sf90-stradale FFFFRRI 196mmqc
ferrari-roma FFFFRRII 191orpl
ferrari-daytona-sp3 FFFRRRFII 166iptx
ferrari-12cilindri FFRFRRII 1dqny3h
ferrari-f80 FFFFRRRXRDXII ao5wwt
audi-r8-v8-42 FFRIIrI 1bsczpo
audi-r8-v10-plus-4s FFFFRFRIII nbh365
audi-tt-rs-8j FFRIII 1rn2fyd
audi-rs6-avant-c8 FFRIIF 1i3qdnk
audi-rs-e-tron-gt FRRIBFR 7oozdh
audi-rs4-b7 FFFFFRI 1v28bdu
audi-rs6-avant-c6-v10 FFFFRI 9q4mo0
audi-rs6-avant-c7 FSRIIFR urpw8c
audi-rs7-sportback-4g FRFFRI 1o19syr
audi-rs3-8p FRRRI j3ghk2
audi-rs3-8v FFRFFRI b27ybu
audi-rs5-b8 FFFFRII gh0hdj
audi-rs-q3 FFFFRRI 2gixbw
audi-tt-rs-8s FFRIII 1dybfl
audi-rs-q8 FFFRRXRII 9pmbve
audi-e-tron-gt-quattro FFRIB 3u69ah
audi-rs3-8y FSRIIFR uatn3g
audi-rs-e-tron-gt-performance FFRIBRF k7oen6
byd-han-ev FFFFRBI 18fzeuj
byd-dolphin FFFRII 1kp52zd
byd-seal FFFRII 71580w
byd-yangwang-u9 FRRIII 172gxva
byd-qin FFFRIB zf7jw
byd-tang FFFRRBI yzeymu
byd-han-dm FFFRIXB 157n13x
byd-song-plus-dmi FFFSXRII 1vsnn5i
byd-qin-plus-dmi FFRRFI r1ue51
byd-seal-u-dmi FFFRRIBC 158xtd3
byd-denza-d9 FFXFRBIB ejv1nn
byd-leopard-5 FFFSRI tuaduy
byd-dolphin-mini FFFRRIB nnlnp1
byd-yangwang-u8 FFXFXDRIIB 1753a2z
byd-seal-06 FFRRI 146y150
byd-sealion-7 FFRIIFR 7bz3wb
byd-yangwang-u9-xtreme FSRIIFFRD 18emi6i
lamborghini-gallardo-lp-570-4-superleggera-2010 FFRFSRI 1atlxpn
lamborghini-huracan-lp-610-4-2014 FFSRRRXI bew8vg
lamborghini-huracan-lp-580-2-2016 FFFRRIII 1tn01ra
lamborghini-huracan-performante-2017 FFRFIII mt7clk
lamborghini-aventador-lp-750-4-superveloce-2015 FFRSRII 18c9gnr
lamborghini-aventador-s-2017 FFFDRRI 1uysifn
lamborghini-aventador-ultimae-2021 FFFRRII 1rbrst
lamborghini-sesto-elemento-2011 FFFFRRXRRII dkvgdt
lamborghini-veneno-2013 FFFRRFRXII 16r4oe8
lamborghini-centenario-2016 FFSRRII 12o30fe
lamborghini-fenomeno-2025 FFFRRII 5xx9fc
lamborghini-urus-s-2022 FSRIIFFF vhvlv7
lamborghini-urus-se-2024 FSRIIFFII 16y79yh
lamborghini-revuelto-2023 FFRIIFFFRDF 6ilge9
bugatti-centodieci-2022 FSRIIFFRI 2nrknc
aston-martin-db11-v12-2016 FFFRRI 1m93987
aston-martin-db11-amr-2018 FFFRII 1xbl7p2
rolls-royce-ghost-2010 FFRBBICD 14qcf24
rolls-royce-ghost-2020 FFRIBrCDB 1ndsrwg
rolls-royce-wraith-2013 FSRIBrCDFIB 1ajd9eh
rolls-royce-dawn-2016 FSRIIIXD pb73dd
rolls-royce-wraith-black-badge-2016 FFSRFIIICD i7c7z4
rolls-royce-phantom-viii-2017 FFRIICDF ybqx38
rolls-royce-cullinan-2018 FFRIICDFR gjigbo
rolls-royce-boat-tail-2021 FSRIIDFXI 12tei7v
rolls-royce-phantom-series-ii-2022 FFRBBBIBCD 1bvmwhb
rolls-royce-spectre-2023 FFFRIIIICD m7tjpy
rolls-royce-cullinan-series-ii-2024 FFRIBIBCD 3mihp2
rolls-royce-ghost-series-ii-2024 FDRIBCDrFIIB q31onm
land-rover-range-rover-velar-svautobiography-dynamic-2018 FSRIIrFFX 775nsa
apollo-gumpert-apollo FFRIIrFD tulhu5
apollo-gumpert-apollo-sport-2007 FFRIIFDF mljwvt
apollo-gumpert-apollo-hybrid-2008 FSRIIFSRF 1g90j9w
apollo-gumpert-apollo-speed-2009 FFDIIFR 1ms8oo2
apollo-gumpert-tornante-2011 FFRIFFR 1ymwmb0
apollo-gumpert-apollo-enraged-2012 FFRIIRR mo5nmn
apollo-gumpert-apollo-r-2012 FSRIIr 1sa4bpq
apollo-gumpert-explosion-2014 FFRIIFRFI 9qi7lr
apollo-n-2016 FFXIIXIRR 17jtuw5
apollo-arrow-2016 FFRIIrFRF 10n3d48
apollo-intensa-emozione-2019 FRRIIFDFR 1djs50t
apollo-g2j-2022 FFRIIRD 1hge6bn
apollo-evo-2026 FDRIIrrFFFRDIIIIR 5j0alf
`;

const LETTERS: Record<string, ViewKey> = {
  F: 'front',
  S: 'side',
  R: 'rear',
  I: 'front-interior',
  B: 'rear-interior',
  f: 'front-side',
  r: 'rear-side',
  C: 'ceiling',
  D: 'doors',
  X: 'extra',
};

/** Short check number of a list of links. */
export function getLinksCheck(urls: readonly string[]): string {
  let h = 0x811c9dc5;
  for (const ch of urls.join('\n')) h = Math.imul(h ^ (ch.codePointAt(0) ?? 0), 0x01000193) >>> 0;
  return h.toString(36);
}

const ROWS = new Map(
  PICTURE_LABEL_ROWS.trim()
    .split('\n')
    .filter(Boolean)
    .map((row) => {
      const [id, letters, check] = row.split(' ');
      return [id, { letters, check }] as const;
    })
);

/** The checked names for this car's pictures, or null when there is no fitting row. */
export function getCheckedViews(
  carId: string,
  urls: readonly string[],
  current: readonly (ViewKey | null)[] = []
): (ViewKey | null)[] | null {
  const row = ROWS.get(carId);
  if (!row || urls.length < row.letters.length) return null;
  if (getLinksCheck(urls.slice(0, row.letters.length)) !== row.check) return null;
  return urls.map((_, i) => LETTERS[row.letters[i]] ?? current[i] ?? null);
}
