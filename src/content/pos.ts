import { posItems } from "./build.ts";

type Row = readonly [sentence: string, rule: string, note: string];

const nouns2: Row[] = [
  ["Na kanapie śpi {kot}.", "pos-rzeczownik", "kto? kot"],
  ["Przed domem rośnie {drzewo}.", "pos-rzeczownik", "co? drzewo"],
  ["W parku bawi się {dziewczynka}.", "pos-rzeczownik", "kto? dziewczynka"],
  ["Na stole leży {książka}.", "pos-rzeczownik", "co? książka"],
  ["Nad miastem świeci {słońce}.", "pos-rzeczownik", "co? słońce"],
  ["Chorych leczy {lekarz}.", "pos-rzeczownik", "kto? lekarz"],
  ["Na drodze stoi {samochód}.", "pos-rzeczownik", "co? samochód"],
  ["W stawie pływa {ryba}.", "pos-rzeczownik", "co? ryba"],
];
const verbs2: Row[] = [
  ["Ola {czyta} bajkę.", "pos-czasownik", "co robi? czyta"],
  ["Pies {biega} po trawie.", "pos-czasownik", "co robi? biega"],
  ["Tata {gotuje} obiad.", "pos-czasownik", "co robi? gotuje"],
  ["Dzieci {śpiewają} piosenkę.", "pos-czasownik", "co robią? śpiewają"],
  ["Ja {rysuję} statek.", "pos-czasownik", "co robię? rysuję"],
  ["Ptak {leci} nad lasem.", "pos-czasownik", "co robi? leci"],
  ["Mama {pisze} list.", "pos-czasownik", "co robi? pisze"],
  ["Żaba {skacze} do wody.", "pos-czasownik", "co robi? skacze"],
];
const adjectives2: Row[] = [
  ["Mam {czerwony} balon.", "pos-przymiotnik", "jaki? czerwony"],
  ["To jest {wysoka} wieża.", "pos-przymiotnik", "jaka? wysoka"],
  ["Lubię {słodkie} jabłka.", "pos-przymiotnik", "jakie? słodkie"],
  ["Na dworze wieje {zimny} wiatr.", "pos-przymiotnik", "jaki? zimny"],
  ["W koszyku śpi {mały} szczeniak.", "pos-przymiotnik", "jaki? mały"],
  ["Babcia ma {wesołą} papugę.", "pos-przymiotnik", "jaką? wesołą"],
  ["Kupiłem {nowe} kredki.", "pos-przymiotnik", "jakie? nowe"],
  ["Jemy {gorącą} zupę.", "pos-przymiotnik", "jaką? gorącą"],
];

const nouns3: Row[] = [
  ["W klasie słychać {śmiech}.", "pos-rzeczownik-nazwy", "co? śmiech: nazwa czynności"],
  ["Prezent sprawił mi {radość}.", "pos-rzeczownik-nazwy", "co? radość: nazwa uczucia"],
  ["Za pracę dostał {nagrodę}.", "pos-rzeczownik", "co? nagrodę"],
  ["Żołnierz pokazał wielką {odwagę}.", "pos-rzeczownik-nazwy", "co? odwagę: nazwa cechy"],
  ["Po obiedzie idziemy na {spacer}.", "pos-rzeczownik-nazwy", "na co? na spacer"],
  ["W nocy miałem dziwny {sen}.", "pos-rzeczownik-nazwy", "co? sen"],
  ["Nasza {przyjaźń} trwa trzy lata.", "pos-rzeczownik-nazwy", "co? przyjaźń: nazwa uczucia"],
  ["W zadaniu był jeden {błąd}.", "pos-rzeczownik-nazwy", "co? błąd"],
];
const verbs3: Row[] = [
  ["Chcę {pływać} jak delfin.", "pos-bezokolicznik", "co robić? pływać"],
  ["Muszę {posprzątać} pokój.", "pos-bezokolicznik", "co zrobić? posprzątać"],
  ["Wczoraj {graliśmy} w piłkę.", "pos-czasownik-czas", "co robiliśmy? graliśmy"],
  ["Kasia {zgubiła} klucze.", "pos-czasownik-czas", "co zrobiła? zgubiła"],
  ["Jutro {pojedziemy} nad jezioro.", "pos-czasownik-czas", "co zrobimy? pojedziemy"],
  ["Śnieg {topnieje} wiosną.", "pos-czasownik", "co się z nim dzieje? topnieje"],
  ["Drzewa {zielenią się} w maju.", "pos-czasownik", "co się z nimi dzieje? zielenią się"],
  ["Wojtek {zapomniał} o zadaniu.", "pos-czasownik-czas", "co zrobił? zapomniał"],
];
const adjectives3: Row[] = [
  ["Kupiliśmy {drewniany} stół.", "pos-przymiotnik", "jaki? drewniany"],
  ["To była {odważna} decyzja.", "pos-przymiotnik", "jaka? odważna"],
  ["Mam {starszego} brata.", "pos-przymiotnik-formy", "jakiego? starszego"],
  ["Zjadłem {największe} ciastko.", "pos-przymiotnik-formy", "jakie? największe"],
  ["Lubię {letnie} wieczory.", "pos-przymiotnik", "jakie? letnie"],
  ["Mieszkam w {spokojnej} okolicy.", "pos-przymiotnik-formy", "w jakiej? w spokojnej"],
  ["Idziemy {leśną} ścieżką.", "pos-przymiotnik-formy", "jaką? leśną"],
  ["Dziadek opowiada {ciekawe} historie.", "pos-przymiotnik", "jakie? ciekawe"],
];

const nouns4: Row[] = [
  ["Moje ulubione zajęcie to {pływanie}.", "pos-rzeczownik-nazwy", "co? pływanie: nazwa czynności"],
  ["Głośne {czytanie} ćwiczy pamięć.", "pos-rzeczownik-nazwy", "co? czytanie: nazwa czynności"],
  ["Rano zawodnik zaczął {bieg}.", "pos-rzeczownik-nazwy", "co? bieg: nazwa czynności"],
  ["Podziwiam jej {mądrość}.", "pos-rzeczownik-nazwy", "co? mądrość: nazwa cechy"],
  ["Obraz zachwyca swoim {pięknem}.", "pos-rzeczownik-nazwy", "czym? pięknem: nazwa cechy"],
  ["Wieczorem zapadła {cisza}.", "pos-rzeczownik-nazwy", "co? cisza"],
  ["Obiecał nam {pomoc}.", "pos-rzeczownik-nazwy", "co? pomoc"],
  ["Ogrodnik lubi {zieleń} trawnika.", "pos-rzeczownik-nazwy", "co? zieleń: nazwa cechy"],
];
const verbs4: Row[] = [
  [
    "Proszę cię, {pomóż} mi z tym zadaniem.",
    "pos-czasownik-czas",
    "co zrób? pomóż: prośba lub rozkaz",
  ],
  ["Chętnie {zagrałbym} w szachy.", "pos-czasownik-czas", "co zrobiłbym? zagrałbym"],
  ["Trudno {zrozumieć} tę mapę.", "pos-bezokolicznik", "co zrobić? zrozumieć"],
  ["Przed burzą nagle {pociemniało}.", "pos-czasownik-czas", "co się stało? pociemniało"],
  ["Mury zamku {pamiętają} dawnych królów.", "pos-czasownik", "co robią? pamiętają"],
  ["Turyści {odpoczywali} w schronisku.", "pos-czasownik-czas", "co robili? odpoczywali"],
  ["Lepiej {milczeć} niż kłamać.", "pos-bezokolicznik", "co robić? milczeć"],
  ["Ten kwiat szybko {więdnie}.", "pos-czasownik", "co się z nim dzieje? więdnie"],
];
const adjectives4: Row[] = [
  ["Rozmawiam z {uprzejmym} kierowcą.", "pos-przymiotnik-formy", "z jakim? z uprzejmym"],
  ["Nie mam {zielonego} flamastra.", "pos-przymiotnik-formy", "jakiego? zielonego"],
  ["Przyglądam się {kolorowym} motylom.", "pos-przymiotnik-formy", "jakim? kolorowym"],
  ["Ten szczyt jest {wyższy} od tamtego.", "pos-przymiotnik-formy", "jaki? wyższy"],
  ["Pijemy sok {pomarańczowy}.", "pos-przymiotnik", "jaki? pomarańczowy"],
  ["Szukam {szkolnego} plecaka.", "pos-przymiotnik-formy", "jakiego? szkolnego"],
  ["Opowiadał o {dalekich} krajach.", "pos-przymiotnik-formy", "o jakich? o dalekich"],
  ["Woda w jeziorze była {przejrzysta}.", "pos-przymiotnik", "jaka? przejrzysta"],
];

export const pos = [
  ...posItems(2, "rzeczownik", nouns2),
  ...posItems(2, "czasownik", verbs2),
  ...posItems(2, "przymiotnik", adjectives2),
  ...posItems(3, "rzeczownik", nouns3),
  ...posItems(3, "czasownik", verbs3),
  ...posItems(3, "przymiotnik", adjectives3),
  ...posItems(4, "rzeczownik", nouns4),
  ...posItems(4, "czasownik", verbs4),
  ...posItems(4, "przymiotnik", adjectives4),
];
