import type { ViewKey } from './imageViews';

/**
 * What each picture really shows, checked by eye.
 * One row per car: car id, one letter per picture in its list, and a check number of those links.
 * If the first pictures of a car are changed later, its row no longer fits and is ignored by itself.
 */
export const PICTURE_LABEL_ROWS = `
porsche-911-gt3-rs-996 FRSRIIT pv19jt
porsche-911-gt3-rs-4-0-997 FFRIIIT d3xt4y
porsche-911-gt3-rs-992 RFFRIIT 1xmwdwu
porsche-carrera-gt FSRRIT 1gx10x6
porsche-cayenne-s-955 FFRIIFRT ej1yxz
porsche-taycan-turbo-s FFRIIFFT z32cfb
porsche-911-gt3-rs-997-1 RFFFRRIT u242e9
porsche-911-gt3-rs-997-2 FFRIIfRIT 1fkhd8x
porsche-911-gt3-rs-991-1 FFRFRIIT 1czoaq2
porsche-911-gt3-rs-991-2 FFFFRSRII ykq4mb
porsche-911-turbo-997-1 FRFFRRIIT ujjch4
porsche-cayman-s-987 FSFFRRIT 16sv852
porsche-panamera-s-970 FFFRIIT 16yw0ll
porsche-918-spyder FFRRTRRII vdahse
porsche-macan-s-95b FFRRIBT 1ft0hmf
porsche-911-turbo-s-992 FFFRRFRIT z5njrq
porsche-911-gt3-touring-992 FFRRIIT oz6g2e
porsche-718-cayman-gt4-rs FFRRRFIT 1flclkq
porsche-911-st-992 FRFFRIIT v7tco9
porsche-taycan-turbo-gt FFRIIIFfSRrT 1856pls
porsche-macan-4-electric FFFRRIIT 1hjs0nq
mclaren-mp4-12c FFFDRFI 1t4lote
mclaren-720s FFFFRDIT v2dhiy
mclaren-750s FFRIIFRFRIT 1aagd33
mclaren-p1 FFFDRRIT ch32v1
mclaren-senna FSFDSRIT ssr6kb
mclaren-650s FFDRIT aq4w9a
mclaren-570s FSDRIT qgdh20
mclaren-675lt FFRFFIT iqkyxr
mclaren-600lt FFDRRDIT 1vzgomw
mclaren-speedtail FSDRRIT rs3pt0
mclaren-gt FSRIIFDST 3giv2a
mclaren-765lt FFFRRDIT hti69q
mclaren-elva FFFFRIT 18u20ey
mclaren-620r FFRDFRIT 1j7ytnf
mclaren-artura FFRRIT 3dquxo
mclaren-750s-spider FSRIIST 14f37ip
mclaren-w1 FFFFRDIFSrRTT 1c8n0a4
mclaren-12c-spider FSRIIfrIT nqjjx0
mclaren-650s-spider DFRIIRT q7r2ov
mclaren-675lt-spider FDRIIRT 1falawo
mclaren-540c FRRIIfrDR 4t0er4
mclaren-570gt FFDIIFRT 20q41v
mclaren-570s-spider FFRIIDRRT 19witjq
mclaren-600lt-spider FFRIIFFRIIT 1feaz6k
mclaren-720s-spider FRRIIrDIT 17991e5
mclaren-765lt-spider FFRIIFT 15h26y4
mclaren-gts FRRIIFRIIT 15ndw3
mclaren-artura-spider FSRIIFT 2qaopx
mclaren-sabre FFRIISFFXT 1cf4qjv
koenigsegg-cc8s FFFRRIT 1r76wic
koenigsegg-ccx FDFSRIT qxgz5g
koenigsegg-agera-r FDRIIrT 1nh6xzf
koenigsegg-regera DFFFRIT 1ek0qrs
koenigsegg-jesko DSFFRRIT 1oaw5fp
koenigsegg-ccr SFRRRFIT 9x346u
koenigsegg-ccxr DRFRRXI 1obur84
koenigsegg-agera FDRIIfrFIT 2ubilf
koenigsegg-agera-s FFTRFI 959ctu
koenigsegg-agera-rs FFRIIrRIT 3esddn
koenigsegg-one-1 DSRIIFFSRIT nb1xol
koenigsegg-jesko-absolut TFRXRRFI sdbdo1
koenigsegg-cc850 FFFFFRIIT 1fawmg7
koenigsegg-gemera DFFFXBIRBFffSrTTTE 1okmj5f
mercedes-slr-mclaren FDFRIT zrch27
mercedes-sls-amg DFRRIT b6rqb4
mercedes-amg-one FFDRRRRIIEFfrRST 1yqc7ex
mercedes-amg-gt-r FSRIIT 1ahyfs5
mercedes-g63-amg-w463a FFFRIIT 1vwgg0a
mercedes-eqs-580-4matic FFIBRT g45ane
mercedes-clk-63-amg-black-series FSRIIrFT ppgx0h
mercedes-c63-amg-w204 FFRFFRIII if0g2h
mercedes-sl-65-amg-black-series FFFRFIT 258c20
mercedes-a45-amg-w176 FFFRRIB 1p9sk07
mercedes-amg-gt-s-c190 FFFRFRI 1jjiguc
mercedes-amg-gt-63-s-4-door-x290 FFRRFIIT 129f2c4
mercedes-e63-s-w213 FFRIIT uu9rnh
mercedes-cla-45-s-c118 FFFSRII dnlow4
mercedes-amg-gt-black-series FFRIIrT sainqz
mercedes-sl-63-amg-r232 FFFRFIT 1g1zbba
mercedes-eqe-53-amg FFFRIIT bruqwe
mercedes-eqs-amg-53 FFRRIIT 1ujip4j
mercedes-c63-s-e-performance-w206 FFRII jwia2l
mercedes-g-580-eq FFFRRI 1wij8ke
bmw-m3-e46 FFFRIIT 1x32ysj
bmw-m3-e92 FFFRRIIT uo7wbv
bmw-m3-competition-g80 FFRRIT 13gjp0a
bmw-i8 DDFRIIT 1ffclbf
bmw-ix-xdrive50 FFFRII 1vhv9b4
bmw-xm FFRICT 1buncxz
bmw-m5-e60 FFFRIII 1pd0jw7
bmw-z4-m-e86 FFRII n8youj
bmw-1m-coupe-e82 FSRIIF 170hu9i
bmw-m3-f80 FFRIBFRT 1fm6a6
bmw-m4-gts FFRRI 1srlkhe
bmw-m2-f87 FFFRRIT 1ayoksq
bmw-m5-competition-f90 FFFFFRIT 11f9en0
bmw-m8-competition-f92 FFFFFIRT ypt1a6
bmw-m4-csl-g82 FFRIIIIT b8yin9
bmw-i4-m50 FFFFIRRT 1mr2h1c
bmw-m2-g87 FFFFRIIT 1qcro9r
bmw-m3-touring-g81 FFRFRIIT 1tj0d3f
bmw-i7-m70 FFRIIFFRIBBBFfSrfT 1gzlpk7
bmw-x5-m-e70 FRFFRI 126jxno
ferrari-f430 FFRIIrT hshia2
ferrari-458-italia FFFFFRIIrTS ipgroq
ferrari-296-gtb FFFRRIT 1dab9qx
ferrari-enzo XFFFFFRIrDTSE 16dzhzg
ferrari-laferrari FFDFFRRIT 7xmhhg
ferrari-purosangue FFRFRFRIIRT 1kuj5ry
ferrari-575m-maranello FFRFRII 13kaarq
ferrari-360-challenge-stradale FFRRIIT 1ank5kh
ferrari-612-scaglietti FFFRIIB 1l4l68
ferrari-599-gtb-fiorano FFFFRIIT rw9h73
ferrari-f430-scuderia FSRIIT v621p7
ferrari-california SFRRIfRTS 1dlyqbb
ferrari-ff FFFRRXRIT rw94b9
ferrari-f12berlinetta FFFFSRRRIT 1nbdcdl
ferrari-458-speciale FFFRFRIT wh64zt
ferrari-488-gtb FFRFRIT 1lvwan5
ferrari-812-superfast FFFRRIT e2h0fn
ferrari-gtc4lusso FFRIIFT 8px0yq
ferrari-488-pista FFFRFFRRIT rs8eod
ferrari-f8-tributo FFRRFFIIT 192y0py
ferrari-sf90-stradale FFFFRRIT 13rgdpk
ferrari-roma FFFFRRIIT 1ba2pqh
ferrari-daytona-sp3 FFFRRRFIIT k2ezg2
ferrari-12cilindri FFRFRRIIT 7g7q2q
ferrari-f80 FFFFRRRTRDEIITfS 1dyk2c2
audi-r8-v8-42 FFRIIrI 1bsczpo
audi-r8-v10-plus-4s FFFFRFRIIIT 1xa04ig
audi-tt-rs-8j FFRIIIT gpt66p
audi-rs6-avant-c8 FFRIIFT 1lk04f6
audi-rs-e-tron-gt FRRIBFR 7oozdh
audi-rs4-b7 FFFFFRI 1v28bdu
audi-rs6-avant-c6-v10 FFFFRIT w599pp
audi-rs6-avant-c7 FSRIIFR urpw8c
audi-rs7-sportback-4g FRFFRI 1o19syr
audi-rs3-8p FRRRI j3ghk2
audi-rs3-8v FFRFFRIT x2i0m2
audi-rs5-b8 FFFFRIIT 12x6qcg
audi-rs-q3 FFFFRRIT yg7xfw
audi-tt-rs-8s FFRIIIT qkzshr
audi-rs-q8 FFFRRXRII 9pmbve
audi-e-tron-gt-quattro FFRIBT iq29wk
audi-rs3-8y FSRIIFR uatn3g
audi-rs-e-tron-gt-performance FFRIBRFFSRT tiw1eg
byd-han-ev FFFFRBIT 7vzs3
byd-dolphin FFFRII 1kp52zd
byd-seal FFFRII 71580w
byd-yangwang-u9 FRRIIIT 18x8unf
byd-qin FFFRIBT jpfvyg
byd-tang FFFRRBIT 69ncaa
byd-han-dm FFFRIXB 157n13x
byd-song-plus-dmi FFFSTRII 1vsnn5i
byd-qin-plus-dmi FFRRFI r1ue51
byd-seal-u-dmi FFFRRIBCT 1pzcvij
byd-denza-d9 FFXFRBIB ejv1nn
byd-leopard-5 FFFSRI tuaduy
byd-dolphin-mini FFFRRIB nnlnp1
byd-yangwang-u8 FFXFTDRIIB 1753a2z
byd-seal-06 FFRRI 146y150
byd-sealion-7 FFRIIFRT 73fmoi
byd-yangwang-u9-xtreme FSRIIFFRDfRrT 1xcw9f2
lamborghini-gallardo-lp-570-4-superleggera-2010 FFRFSRI 1atlxpn
lamborghini-huracan-lp-610-4-2014 FFSRRRIrfT 14sn8ku
lamborghini-huracan-lp-580-2-2016 FFFRRIIIT 14vm8ep
lamborghini-huracan-performante-2017 FFRFIII mt7clk
lamborghini-aventador-lp-750-4-superveloce-2015 FFRSRIIT 1hzu5vj
lamborghini-aventador-s-2017 FFFDRRI 1uysifn
lamborghini-aventador-ultimae-2021 FFFRRIIT pmamq5
lamborghini-sesto-elemento-2011 FFFFRRTRRII dkvgdt
lamborghini-veneno-2013 FFFRRFRTII 16r4oe8
lamborghini-centenario-2016 FFSRRIIT 1fr2pqd
lamborghini-fenomeno-2025 FFFRRIIFSrTT 1iu50n2
lamborghini-urus-s-2022 FSRIIFFFT n6t40s
lamborghini-urus-se-2024 FSRIIFFIIT 1wt7h7o
lamborghini-revuelto-2023 FFRIIFFFRDFT 1ckbtjx
bugatti-centodieci-2022 FSRIIFFRIT 1808crf
aston-martin-db11-v12-2016 FFFRRIT 12n9xsf
aston-martin-db11-amr-2018 FFFRII 1xbl7p2
rolls-royce-ghost-2010 FFRBBICDT 124m9ww
rolls-royce-ghost-2020 FFRIBrCDBT 1j59s2m
rolls-royce-wraith-2013 FSRIBrCDFIBFfSTTE 1aavecb
rolls-royce-dawn-2016 FSRIIIXDT f4bbmk
rolls-royce-wraith-black-badge-2016 FFSRFIIICDT nkohb
rolls-royce-phantom-viii-2017 FFRIICDF ybqx38
rolls-royce-cullinan-2018 FFRIICDFRT 167yfzy
rolls-royce-boat-tail-2021 FSRIIDFXIT 12z8qrb
rolls-royce-phantom-series-ii-2022 FFRBBBIBCDT 3i0t8h
rolls-royce-spectre-2023 FFFRIIIICDT 1lzzdhl
rolls-royce-cullinan-series-ii-2024 FFRIBIBCD 3mihp2
rolls-royce-ghost-series-ii-2024 FDRIBCDrFIIBT mgm7qe
land-rover-range-rover-velar-svautobiography-dynamic-2018 FSRIIrFFXT 1q7bm9m
apollo-gumpert-apollo FFRIIrFD tulhu5
apollo-gumpert-apollo-sport-2007 FFRIIFDFT rnblnt
apollo-gumpert-apollo-hybrid-2008 FSRIIFSRF 1g90j9w
apollo-gumpert-apollo-speed-2009 FFDIIFR 1ms8oo2
apollo-gumpert-tornante-2011 FFRIFFRT 5cym5c
apollo-gumpert-apollo-enraged-2012 FFRIIRR mo5nmn
apollo-gumpert-apollo-r-2012 FSRIIr 1sa4bpq
apollo-gumpert-explosion-2014 FFRIIFRFI 9qi7lr
apollo-n-2016 FFXIIXIRR 17jtuw5
apollo-arrow-2016 FFRIIrFRFFrTf gssav1
apollo-intensa-emozione-2019 FRRIIFDFRT 1j7exlm
apollo-g2j-2022 FFRIIRD 1hge6bn
apollo-evo-2026 FDRIIrrFFFRDIIIIRTS vhuoxq
bugatti-tourbillon-2026 FRRRRIIFfSTTE 1uhrg2g
aston-martin-valkyrie-2021 FFFRRIEFfSRTr e9wsf0
land-rover-range-rover-sport-sv-2024 FFFRRFIIBFfSR 1pdjjdv
lamborghini-huracan-evo-2019 FRSRFRT 178u3dz
lamborghini-huracan-sto-2021 FFFFRT ust694
lamborghini-huracan-tecnica-2022 FFRFST 1729q7z
lamborghini-huracan-sterrato-2023 FFFFRT 157di1
lamborghini-aventador-lp-700-4-2011 FFFDRT nnte4u
lamborghini-aventador-svj-2018 FRRSRIT teqnx5
lamborghini-sian-fkp-37-2020 FFRXRT 1qtqto1
lamborghini-countach-lpi-800-4-2022 FSDRXT 1aql73h
lamborghini-urus-2018 FFRRR 16bl5tl
lamborghini-urus-performante-2022 FFFFRT 81kkx4
lamborghini-temerario-2024 FFSFTRRR sfdcr2
bugatti-veyron-16-4-super-sport-2010 FFSFRFFIT zvlvgy
bugatti-veyron-grand-sport-vitesse-2012 FFFIFRT 16zvd3i
bugatti-chiron-2016 FFFFXFF czhh8j
bugatti-chiron-sport-2018 FFRRFRRIIR sn4zw7
bugatti-chiron-pur-sport-2020 FFRFRRRFT 1qxv450
bugatti-chiron-super-sport-2021 FFFXFRIIFT 1jbqv12
bugatti-divo-2018 FFFRRSIT cbii3c
bugatti-la-voiture-noire-2019 FFFRRFT 1p9deaq
bugatti-mistral-2024 FFRRRFIIT g778ro
bugatti-bolide-2024 FFFFFRIIT 1ey96c8
aston-martin-one-77-2010 FFFFRT 1aokeca
aston-martin-rapide-2010 FSFRIRT 1vs3wmg
aston-martin-vantage-v12-vantage-s-2013 FFFFRFIT 9tjk91
aston-martin-rapide-s-2013 FFFFRIT 1enaltk
aston-martin-vanquish-2012 FFRFFIT 14p27ya
aston-martin-vulcan-2015 FFFRRFT 11d532p
aston-martin-db9-gt-2016 FRFFIR 1kyaoj5
aston-martin-vanquish-s-2017 FFRRFFIT veeaqj
aston-martin-vantage-2018 FRFFFIT 1al8484
aston-martin-dbs-superleggera-2018 FFFFFR 15es8tu
aston-martin-dbx-2020 FFIFSRIT xuc49a
aston-martin-valkyrie-lmh FFFFRT oumyn3
aston-martin-vantage-v12-vantage-2022 FFRFFRT 11x5gqz
aston-martin-dbx-707-2022 FFFFRI 92ie84
aston-martin-db12-2023 FFRFIT lvbld2
aston-martin-dbs-770-ultimate-2023 TFFRI hvzzho
aston-martin-vantage-2024 FRFFRIFT ww45bv
aston-martin-vanquish-2024 FRFFRIT u13db8
aston-martin-valhalla-2025 FFRFRIIT 1fdu57x
land-rover-range-rover-supercharged-l322-2010 FFFIRIT 88suk6
land-rover-range-rover-sport-supercharged-l320-2010 FFRIIIFIT mgo7j5
land-rover-range-rover-evoque-si4-l538-2011 FFFRIIIB 1vf85sq
land-rover-range-rover-supercharged-l405-2013 FFIRBIT 1ebxa02
land-rover-range-rover-sport-supercharged-l494-2013 FFRFI 1nxcexu
land-rover-discovery-sport-si4-2014 FFFFFI n3zk3u
land-rover-range-rover-sport-svr-2015 FFFFIFRB 1mwa9uw
land-rover-range-rover-velar-p380-r-dynamic-2017 FFFRIBIT 5pycpq
land-rover-discovery-supercharged-v6-l462-2017 FFRFRIBT 1121ndh
land-rover-range-rover-svautobiography-dynamic-l405-2018 FFFIB 15cu5dt
land-rover-range-rover-evoque-p250-l551-2019 FFFRIIT 1xsfjh4
land-rover-defender-110-p400-2020 FFRFRIIB 1t6klfy
land-rover-range-rover-p530-l460-2022 FFFIBT 923mcz
land-rover-range-rover-sport-p530-l461-2022 FFFIIBT 1nrd91c
land-rover-defender-110-v8-2022 FRFRRIB 1dv6bmu
land-rover-defender-octa-2024 FFRFFIBIT dgmkf7
porsche-911-gt3-996-2 FFFSRIIT usnq8b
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
  T: 'top',
  E: 'engine',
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
