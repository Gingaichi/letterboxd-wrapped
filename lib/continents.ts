export const CONTINENTS = [
  "Africa",
  "Asia",
  "Europe",
  "North America",
  "Oceania",
  "South America",
] as const;

export type Continent = (typeof CONTINENTS)[number];

const GROUPS: Record<Continent, string> = {
  Africa:
    "DZ AO BJ BW BF BI CV CM CF TD KM CG CD CI DJ EG GQ ER SZ ET GA GM GH GN GW KE LS LR LY MG MW ML MR MU YT MA MZ NA NE NG RW ST SN SC SL SO ZA SS SD TZ TG TN UG EH ZM ZW RE",
  Asia:
    "AF AM AZ BH BD BT BN KH CN GE HK IN ID IR IQ IL JP JO KZ KW KG LA LB MO MY MV MN MM NP KP OM PK PS PH QA SA SG KR LK SY TW TJ TH TL TR TM AE UZ VN YE",
  Europe:
    "AL AD AT BY BE BA BG HR CY CZ DK EE FI FR DE GR HU IS IE IT XK LV LI LT LU MT MD MC ME NL MK NO PL PT RO RU SM RS SK SI ES SE CH UA GB VA GI",
  "North America":
    "AG BS BB BZ CA CR CU DM DO SV GD GT HT HN JM MX NI PA KN LC VC TT US PR VI GU AS UM BM KY AI MS AW CW SX BQ GP MQ BL MF PM GL",
  Oceania: "AU NZ FJ PG SB VU NC PF WF WS TO KI FM MH NR PW TV CK NU TK PN",
  "South America": "AR BO BR CL CO EC GY PY PE SR UY VE FK GF",
};

const COUNTRY_CONTINENT = new Map<string, Continent>();
for (const continent of CONTINENTS) {
  for (const code of GROUPS[continent].split(" ")) {
    COUNTRY_CONTINENT.set(code, continent);
  }
}

export function continentOf(code: string | null | undefined): Continent | null {
  if (!code) return null;
  return COUNTRY_CONTINENT.get(code.trim().toUpperCase()) ?? null;
}

export interface ContinentShare {
  continent: Continent;
  count: number;
  pct: number;
}

export interface ContinentSummary {
  total: number;
  shares: ContinentShare[];
  leaders: Continent[];
  unplaced: number;
}

export function summarizeContinents(codes: Array<string | null>): ContinentSummary {
  const counts = new Map<Continent, number>(CONTINENTS.map((continent) => [continent, 0]));
  let unplaced = 0;

  for (const code of codes) {
    const continent = continentOf(code);
    if (!continent) {
      unplaced += 1;
      continue;
    }
    counts.set(continent, (counts.get(continent) ?? 0) + 1);
  }

  const total = codes.length;
  const shares = CONTINENTS.map((continent) => {
    const count = counts.get(continent) ?? 0;
    return {
      continent,
      count,
      pct: total === 0 ? 0 : Math.round((count / total) * 100),
    };
  }).sort((a, b) => b.count - a.count || a.continent.localeCompare(b.continent));

  const top = shares[0]?.count ?? 0;
  const leaders = top === 0 ? [] : shares.filter((share) => share.count === top).map((share) => share.continent);

  return { total, shares, leaders, unplaced };
}
