export function normTitle(title: string): string {
  return title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const parseKeyed = (list: string) =>
  new Set(
    list
      .split(",")
      .map((item) => normTitle(item).replace(/ (\d{4})$/, "|$1"))
      .filter(Boolean)
  );

const OSCAR = parseKeyed(`
  wings 1927, all quiet on the western front 1930, grand hotel 1932, it happened one night 1934,
  mutiny on the bounty 1935, the great ziegfeld 1936, you cant take it with you 1938,
  gone with the wind 1939, rebecca 1940, how green was my valley 1941, mrs miniver 1942,
  casablanca 1942, going my way 1944, the lost weekend 1945, the best years of our lives 1946,
  gentlemans agreement 1947, hamlet 1948, all the kings men 1949, all about eve 1950,
  an american in paris 1951, the greatest show on earth 1952, from here to eternity 1953,
  on the waterfront 1954, marty 1955, around the world in 80 days 1956, the bridge on the river kwai 1957,
  gigi 1958, ben hur 1959, the apartment 1960, west side story 1961, lawrence of arabia 1962,
  tom jones 1963, my fair lady 1964, the sound of music 1965, a man for all seasons 1966,
  in the heat of the night 1967, oliver 1968, midnight cowboy 1969, patton 1970,
  the french connection 1971, the godfather 1972, the sting 1973, the godfather part ii 1974,
  one flew over the cuckoos nest 1975, rocky 1976, annie hall 1977, the deer hunter 1978,
  kramer vs kramer 1979, ordinary people 1980, chariots of fire 1981, gandhi 1982,
  terms of endearment 1983, amadeus 1984, out of africa 1985, platoon 1986, the last emperor 1987,
  rain man 1988, driving miss daisy 1989, dances with wolves 1990, the silence of the lambs 1991,
  unforgiven 1992, schindlers list 1993, forrest gump 1994, braveheart 1995,
  the english patient 1996, titanic 1997, shakespeare in love 1998, american beauty 1999,
  gladiator 2000, a beautiful mind 2001, chicago 2002, the lord of the rings the return of the king 2003,
  million dollar baby 2004, crash 2005, the departed 2006, no country for old men 2007,
  slumdog millionaire 2008, the hurt locker 2009, the kings speech 2010, the artist 2011,
  argo 2012, 12 years a slave 2013, birdman 2014, spotlight 2015, moonlight 2016,
  la la land 2016, the shape of water 2017, get out 2017, lady bird 2017, three billboards outside ebbing missouri 2017,
  green book 2018, black panther 2018, roma 2018, the favourite 2018, a star is born 2018, bohemian rhapsody 2018,
  parasite 2019, little women 2019, joker 2019, marriage story 2019, the irishman 2019, once upon a time in hollywood 2019,
  nomadland 2020, the trial of the chicago 7 2020, minari 2020, promising young woman 2020, sound of metal 2020,
  coda 2021, the power of the dog 2021, dune 2021, licorice pizza 2021, belfast 2021, west side story 2021,
  everything everywhere all at once 2022, the banshees of inisherin 2022, tar 2022, the fabelmans 2022,
  all quiet on the western front 2022, top gun maverick 2022, elvis 2022, triangle of sadness 2022,
  oppenheimer 2023, poor things 2023, killers of the flower moon 2023, barbie 2023, the holdovers 2023,
  anatomy of a fall 2023, the zone of interest 2023, past lives 2023, maestro 2023, american fiction 2023,
  anora 2024, the brutalist 2024, conclave 2024, emilia perez 2024, wicked 2024, a complete unknown 2024,
  the substance 2024, nickel boys 2024, im still here 2024, dune part two 2024
`);

const FESTIVAL = parseKeyed(`
  parasite 2019, shoplifters 2018, the square 2017, i daniel blake 2016, dheepan 2015, winter sleep 2014,
  blue is the warmest color 2013, amour 2012, the tree of life 2011, uncle boonmee who can recall his past lives 2010,
  the white ribbon 2009, the class 2008, 4 months 3 weeks and 2 days 2007, the wind that shakes the barley 2006,
  lenfant 2005, fahrenheit 9 11 2004, elephant 2003, the pianist 2002, the son s room 2001, dancer in the dark 2000,
  rosetta 1999, eternity and a day 1998, taste of cherry 1997, secrets and lies 1996, underground 1995,
  pulp fiction 1994, the piano 1993, the best intentions 1992, barton fink 1991, wild at heart 1990,
  sex lies and videotape 1989, pelle the conqueror 1988, under the sun of satan 1987, the mission 1986,
  when father was away on business 1985, paris texas 1984, the ballad of narayama 1983, yol 1982, missing 1982,
  man of iron 1981, all that jazz 1980, kagemusha 1980, apocalypse now 1979, the tin drum 1979, taxi driver 1976,
  the conversation 1974, scarecrow 1973, the working class goes to heaven 1972, the go between 1971,
  mash 1970, if 1969, blow up 1967, the birds the bees and the italians 1966, the knack 1965, the umbrellas of cherbourg 1964,
  the leopard 1963, anatomy of a fall 2023, triangle of sadness 2022, titane 2021, anora 2024,
  portrait of a lady on fire 2019, the zone of interest 2023, poor things 2023, drive my car 2021,
  decision to leave 2022, close 2022, aftersun 2022, the worst person in the world 2021, another round 2020,
  corpus christi 2019, capernaum 2018, a fantastic woman 2017, toni erdmann 2016, mustang 2015, mommy 2014,
  blue valentine 2010, fish tank 2009, 4 months 3 weeks and 2 days 2007, the lives of others 2006,
  cache 2005, oldboy 2003, spirited away 2001, in the mood for love 2000, beau travail 1999,
  the celebration 1998, taste of cherry 1997, breaking the waves 1996, before sunrise 1995,
  chungking express 1994, three colors red 1994, the double life of veronique 1991, do the right thing 1989,
  women on the verge of a nervous breakdown 1988, wings of desire 1987, blue velvet 1986, brazil 1985,
  paris texas 1984, fanny and alexander 1982, raging bull 1980, days of heaven 1978, annie hall 1977,
  solaris 1972, the discreet charm of the bourgeoisie 1972, claire s knee 1970, the 400 blows 1959,
  rashomon 1950, rome open city 1945, the rules of the game 1939, persona 1966, wild strawberries 1957,
  8 1 2 1963, la dolce vita 1960, l avventura 1960, breathless 1960, cléo from 5 to 7 1962, cleo from 5 to 7 1962,
  vagabond 1985, news from home 1977, beau travail 1999, tropical malady 2004, uncle boonmee who can recall his past lives 2010,
  yi yi 2000, a brighter summer day 1991, in the mood for love 2000, close up 1990, taste of cherry 1997,
  the spirit of the beehive 1973, au hasard balthazar 1966, pickpocket 1959, ordet 1955, the passion of joan of arc 1928
`);

const ARTHOUSE = new Set(
  `
  agnes varda, chantal akerman, claire denis, celine sciamma, kelly reichardt, todd haynes,
  jim jarmusch, david lynch, andrei tarkovsky, ingmar bergman, federico fellini, michelangelo antonioni,
  jean luc godard, francois truffaut, eric rohmer, robert bresson, carl theodor dreyer, yasujiro ozu,
  kenji mizoguchi, mikio naruse, akira kurosawa, wong kar wai, hou hsiao hsien, edward yang,
  apichatpong weerasethakul, tsai ming liang, hong sang soo, lee chang dong, abbas kiarostami,
  jafar panahi, mohammad rasoulof, asghar farhadi, nuri bilge ceylan, michael haneke, bela tarr,
  krzysztof kieslowski, andrei zvyagintsev, pawel pawlikowski, rainer werner fassbinder, werner herzog,
  wim wenders, marguerite duras, alain resnais, chris marker, jacques rivette, luis bunuel,
  pier paolo pasolini, luchino visconti, roberto rossellini, vittorio de sica, satyajit ray,
  ritwik ghatak, pedro costa, miguel gomes, manoel de oliveira, lucrecia martel, lisandro alonso,
  carlos reygadas, alice rohrwacher, mia hansen love, olivier assayas, leos carax, bruno dumont,
  gaspar noe, sean baker, jonathan glazer, steve mcqueen, barry jenkins, charles burnett,
  julie dash, aki kaurismaki, roy andersson, yorgos lanthimos, sergei parajanov, theo angelopoulos,
  robert altman, terence malick, harmony korine, ryusuke hamaguchi, naomi kawase, bi gan,
  jia zhangke, lav diaz, hu bo, edward yang, hou hsiao hsien, claire denis, varda
`
    .split(",")
    .map((name) => normTitle(name))
    .filter(Boolean)
);

export function isOscarFilm(title: string, year: number | null): boolean {
  return listed(OSCAR, title, year);
}

export function isFestivalFilm(title: string, year: number | null): boolean {
  return listed(FESTIVAL, title, year);
}

export function isArthouseDirector(name: string): boolean {
  return ARTHOUSE.has(normTitle(name));
}

function listed(set: Set<string>, title: string, year: number | null): boolean {
  const norm = normTitle(title);
  if (year != null && set.has(`${norm}|${year}`)) return true;
  return set.has(norm);
}
