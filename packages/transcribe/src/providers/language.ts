/**
 * Engines report the spoken language in different forms: OpenAI and Groq
 * `verbose_json` give Whisper's English name ("english"), ElevenLabs an
 * ISO 639-3 code ("eng"), AssemblyAI a code with a region ("en_us"), and
 * Deepgram, Rev.ai and the Gemini prompt ISO 639-1 ("en"). `languageCode`
 * turns all of them into one form.
 */

/** Whisper's language names (openai/whisper tokenizer.py, LANGUAGES and its aliases) to their codes. */
const WHISPER_NAMES: Record<string, string> = {
  english: "en",
  chinese: "zh",
  german: "de",
  spanish: "es",
  russian: "ru",
  korean: "ko",
  french: "fr",
  japanese: "ja",
  portuguese: "pt",
  turkish: "tr",
  polish: "pl",
  catalan: "ca",
  dutch: "nl",
  arabic: "ar",
  swedish: "sv",
  italian: "it",
  indonesian: "id",
  hindi: "hi",
  finnish: "fi",
  vietnamese: "vi",
  hebrew: "he",
  ukrainian: "uk",
  greek: "el",
  malay: "ms",
  czech: "cs",
  romanian: "ro",
  danish: "da",
  hungarian: "hu",
  tamil: "ta",
  norwegian: "no",
  thai: "th",
  urdu: "ur",
  croatian: "hr",
  bulgarian: "bg",
  lithuanian: "lt",
  latin: "la",
  maori: "mi",
  malayalam: "ml",
  welsh: "cy",
  slovak: "sk",
  telugu: "te",
  persian: "fa",
  latvian: "lv",
  bengali: "bn",
  serbian: "sr",
  azerbaijani: "az",
  slovenian: "sl",
  kannada: "kn",
  estonian: "et",
  macedonian: "mk",
  breton: "br",
  basque: "eu",
  icelandic: "is",
  armenian: "hy",
  nepali: "ne",
  mongolian: "mn",
  bosnian: "bs",
  kazakh: "kk",
  albanian: "sq",
  swahili: "sw",
  galician: "gl",
  marathi: "mr",
  punjabi: "pa",
  sinhala: "si",
  khmer: "km",
  shona: "sn",
  yoruba: "yo",
  somali: "so",
  afrikaans: "af",
  occitan: "oc",
  georgian: "ka",
  belarusian: "be",
  tajik: "tg",
  sindhi: "sd",
  gujarati: "gu",
  amharic: "am",
  yiddish: "yi",
  lao: "lo",
  uzbek: "uz",
  faroese: "fo",
  "haitian creole": "ht",
  pashto: "ps",
  turkmen: "tk",
  nynorsk: "nn",
  maltese: "mt",
  sanskrit: "sa",
  luxembourgish: "lb",
  myanmar: "my",
  tibetan: "bo",
  tagalog: "tl",
  malagasy: "mg",
  assamese: "as",
  tatar: "tt",
  hawaiian: "haw",
  lingala: "ln",
  hausa: "ha",
  bashkir: "ba",
  javanese: "jv",
  sundanese: "su",
  cantonese: "yue",
  burmese: "my",
  valencian: "ca",
  flemish: "nl",
  haitian: "ht",
  letzeburgesch: "lb",
  pushto: "ps",
  panjabi: "pa",
  moldavian: "ro",
  moldovan: "ro",
  sinhalese: "si",
  castilian: "es",
  mandarin: "zh",
};

/** ISO 639-2/T, 639-2/B and 639-3 codes that have an ISO 639-1 code, as "aarAA" pairs. Generated from Debian's iso-codes. */
const THREE_TO_TWO_PAIRS =
  "aaraa abkab afraf akaak albsq amham araar argan armhy asmas avaav aveae aymay azeaz bakba bambm baqeu belbe " +
  "benbn bihbh bisbi bodbo bosbs brebr bulbg burmy catca cescs chach chece chizh chucu chvcv corkw cosco crecr " +
  "cymcy czecs danda deude divdv dutnl dzodz ellel engen epoeo estet euseu eweee faofo fasfa fijfj finfi frafr " +
  "frefr fryfy fulff geoka gerde glagd glega glggl glvgv greel grngn gujgu hatht hauha hbssh hebhe herhz hinhi " +
  "hmoho hrvhr hunhu hyehy iboig iceis idoio iiiii ikuiu ileie inaia indid ipkik islis itait javjv jpnja kalkl " +
  "kankn kasks katka kaukr kazkk khmkm kikki kinrw kirky komkv konkg korko kuakj kurku laolo latla lavlv limli " +
  "linln litlt ltzlb lublu luglg macmk mahmh malml maomi marmr mayms mkdmk mlgmg mltmt monmn mrimi msams myamy " +
  "nauna navnv nblnr ndend ndong nepne nldnl nnonn nobnb norno nyany ocioc ojioj orior ormom ossos panpa perfa " +
  "plipi polpl porpt pusps quequ rohrm ronro rumro runrn rusru sagsg sansa sinsi slksk slosk slvsl smese smosm " +
  "snasn sndsd somso sotst spaes sqisq srdsc srpsr sswss sunsu swasw swesv tahty tamta tattt telte tgktg tgltl " +
  "thath tibbo tirti tonto tsntn tsots tuktk turtr twitw uigug ukruk urdur uzbuz venve vievi volvo welcy wlnwa " +
  "wolwo xhoxh yidyi yoryo zhaza zhozh zulzu";

const THREE_TO_TWO = new Map(THREE_TO_TWO_PAIRS.split(" ").map((p) => [p.slice(0, 3), p.slice(3)] as const));
const TWO_LETTER = new Set(THREE_TO_TWO.values());

/** Retired ISO 639-1 codes some engines still send. Whisper writes Javanese as "jw". */
const RETIRED: Record<string, string> = { iw: "he", in: "id", ji: "yi", jw: "jv", mo: "ro" };

/** Languages an engine can report that have no ISO 639-1 code; their ISO 639-3 code is the standard form. */
const NO_TWO_LETTER = new Set(["ast", "ceb", "fil", "haw", "kea", "luo", "nso", "umb", "yue"]);

/**
 * The lowercase ISO 639-1 code for a language an engine reported ("english",
 * "eng", "en_us", "EN-us"), its ISO 639-3 code when the language has no
 * ISO 639-1 code ("yue"), or undefined when the value is missing or unknown.
 */
export function languageCode(value: string | null | undefined): string | undefined {
  if (typeof value !== "string") return undefined;
  const v = value.trim().toLowerCase();
  if (!v) return undefined;
  const named = WHISPER_NAMES[v];
  if (named) return named;
  const primary = v.split(/[-_]/)[0];
  const two = RETIRED[primary] ?? primary;
  if (TWO_LETTER.has(two)) return two;
  if (NO_TWO_LETTER.has(primary)) return primary;
  return THREE_TO_TWO.get(primary);
}
