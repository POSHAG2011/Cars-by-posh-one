export type BrandId =
  | 'porsche'
  | 'mclaren'
  | 'koenigsegg'
  | 'mercedes'
  | 'bmw'
  | 'ferrari'
  | 'audi'
  | 'byd'
  | 'lamborghini'
  | 'bugatti'
  | 'aston-martin'
  | 'rolls-royce'
  | 'land-rover'
  | 'apollo';

export type FuelType = 'Petrol' | 'Diesel' | 'Hybrid' | 'Plug-in Hybrid' | 'Electric';
export type BodyStyle = 'Sedan' | 'SUV' | 'Hatchback' | 'Convertible' | 'Coupe' | 'Wagon' | 'Hypercar';
export type SeatLayout = '2' | '2+2' | '4' | '5' | '7';
export type DriveType = 'RWD' | 'FWD' | 'AWD' | '4WD' | 'Not published';
export type GearboxArchitecture =
  | 'Manual'
  | 'DCT'
  | 'PDK'
  | 'Torque-Converter Automatic'
  | 'Single-Clutch Automated Manual'
  | 'Multi-Clutch'
  | 'EV Direct-Drive'
  | 'EV Two-Speed';

export interface Car {
  id: string;                 // `${brand}-${slug}`
  slug: string;               // kebab-case, unique within brand; also the image filename (no extension)
  brand: BrandId;
  subBrand: string;           // corner badge: '911','718','AMG','M','RS','R8','Hypercar','Ultimate','Blade EV','Yangwang'...
  model: string;              // 'GT3 RS'
  displayName: string;        // 'Porsche 911 GT3 RS (992)'
  generation: string;         // '992'
  trim: string;               // 'GT3 RS'
  generationCode?: string;    // short label for charts: '992', 'E46', '458'
  familyId?: string;          // groups lineages for Icons pages, e.g. '911-gt3-rs','bmw-m3','ferrari-v8-mid'
  familyLabel?: string;
  launchYear: number;         // 2001–2026, first public availability
  productionYears: string;    // '2022 – present'
  tagline: string;            // card subtitle, e.g. 'Rear-engine all-wheel-drive coupé'
  bodyStyle: BodyStyle;
  seats: SeatLayout;
  seatCount: number;
  price: { launchUSD: number; note: string; isEstimate: boolean };
  powertrain: {
    fuelType: FuelType;
    engineType: string | null;        // 'Twin-Turbo Flat-6', 'Naturally Aspirated V12', null for pure EV
    cylinders: number | null;
    aspiration: string | null;        // 'Naturally Aspirated' | 'Twin-Turbo' | 'Supercharged' ...
    displacementCc: number | null;    // primary store; litres are DERIVED (cc/1000)
    electric?: {
      motors: string;                 // '2 permanent-magnet synchronous motors'
      battery: {
        chemistry: string;            // 'LFP (BYD Blade)', 'NMC lithium-ion'
        architecture: string;         // '800V', 'Blade cell-to-body'
        usableKWh: number;            // primary store; Wh derived (kWh*1000)
        grossKWh?: number;
        nominalVoltageV: number;      // used to DERIVE mAh = Wh / V * 1000
      };
    };
  };
  output: {
    hp: number;
    torqueNm: number;
    powerRpm?: number;
    torqueRpm?: string;
    redlineRpm?: number;
    systemNote?: string;
  };
  performance: {
    zeroTo100KmhSec: number | null;
    topSpeedKmh: number | null;
    curbWeightKg: number | null;
  };
  drivetrain: {
    drive: DriveType;
    note?: string;
  };
  transmission: {
    mode: 'Automatic' | 'Manual';
    architecture: GearboxArchitecture;
    gears: number | null;
    label: string;                    // '7-speed PDK dual-clutch', '6-speed manual'
    manualOffered?: boolean;
  };
  lsd: {
    hasLSD: boolean;
    unpublished?: boolean;            // true = the maker never said; shown as 'Not published'
    type: string | null;
    location?: string;
    note?: string;
  };
  rangeEfficiency: {
    rangeKm: number;                  // miles DERIVED
    basis: 'WLTP' | 'EPA' | 'CLTC' | 'NEDC' | 'Estimated';
    lPer100km?: number;               // MPG (US) DERIVED
    whPerKm?: number;                 // MPGe + Wh/mi DERIVED
    electricRangeKm?: number;         // PHEVs
  };
  sunroof: {
    status: 'With Sunroof' | 'Panoramic Sunroof' | 'Without Sunroof';
    roofType: string;
    optional: boolean;
  };
  aero: {
    cd: number | null;
    downforce: string;
    activeAero: string[];
    notes?: string;
  };
  tires: {
    front: string;
    rear: string;
    oemModel: string;
    compound: string;
    skidpadG: number | null;
    skidpadNote?: string;
  };
  headlights: {
    signature: string;                // visual shape, e.g. 'Four-point LED DRL signature'
    housingGeometry: string;
    technology: string[];             // ['Matrix LED','Laserlight']
    drlSignature: string;
    highlights: string[];
    designNote: string;
  };
}

export interface BrandMeta {
  id: BrandId;
  name: string;
  shortName: string;
  country: string;
  tagline: string;
  kicker: string;
  folder: BrandId;
}

export interface IconFamily {
  familyId: string;
  familyLabel: string;
  brand: BrandId;
  cars: Car[]; // sorted chronologically or newest first as needed
}
