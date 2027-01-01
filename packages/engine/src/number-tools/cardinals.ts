// Explicit entry points let the bundler discard ordinal and currency converters.
import { toCardinal as amET } from 'n2words/am-ET';
import { toCardinal as amLatnET } from 'n2words/am-Latn-ET';
import { toCardinal as arSA } from 'n2words/ar-SA';
import { toCardinal as azAZ } from 'n2words/az-AZ';
import { toCardinal as csCZ } from 'n2words/cs-CZ';
import { toCardinal as daDK } from 'n2words/da-DK';
import { toCardinal as deDE } from 'n2words/de-DE';
import { toCardinal as elGR } from 'n2words/el-GR';
import { toCardinal as enAU } from 'n2words/en-AU';
import { toCardinal as enBD } from 'n2words/en-BD';
import { toCardinal as enCA } from 'n2words/en-CA';
import { toCardinal as enGB } from 'n2words/en-GB';
import { toCardinal as enGH } from 'n2words/en-GH';
import { toCardinal as enIE } from 'n2words/en-IE';
import { toCardinal as enKE } from 'n2words/en-KE';
import { toCardinal as enMY } from 'n2words/en-MY';
import { toCardinal as enNG } from 'n2words/en-NG';
import { toCardinal as enNZ } from 'n2words/en-NZ';
import { toCardinal as enPH } from 'n2words/en-PH';
import { toCardinal as enPK } from 'n2words/en-PK';
import { toCardinal as enSG } from 'n2words/en-SG';
import { toCardinal as enZA } from 'n2words/en-ZA';
import { toCardinal as esES } from 'n2words/es-ES';
import { toCardinal as esMX } from 'n2words/es-MX';
import { toCardinal as esUS } from 'n2words/es-US';
import { toCardinal as euES } from 'n2words/eu-ES';
import { toCardinal as faIR } from 'n2words/fa-IR';
import { toCardinal as fiFI } from 'n2words/fi-FI';
import { toCardinal as filPH } from 'n2words/fil-PH';
import { toCardinal as frBE } from 'n2words/fr-BE';
import { toCardinal as frFR } from 'n2words/fr-FR';
import { toCardinal as guIN } from 'n2words/gu-IN';
import { toCardinal as haNG } from 'n2words/ha-NG';
import { toCardinal as hboIL } from 'n2words/hbo-IL';
import { toCardinal as heIL } from 'n2words/he-IL';
import { toCardinal as hiIN } from 'n2words/hi-IN';
import { toCardinal as hrHR } from 'n2words/hr-HR';
import { toCardinal as huHU } from 'n2words/hu-HU';
import { toCardinal as idID } from 'n2words/id-ID';
import { toCardinal as itIT } from 'n2words/it-IT';
import { toCardinal as jaJP } from 'n2words/ja-JP';
import { toCardinal as kaGE } from 'n2words/ka-GE';
import { toCardinal as kkKZ } from 'n2words/kk-KZ';
import { toCardinal as knIN } from 'n2words/kn-IN';
import { toCardinal as koKR } from 'n2words/ko-KR';
import { toCardinal as ltLT } from 'n2words/lt-LT';
import { toCardinal as lvLV } from 'n2words/lv-LV';
import { toCardinal as mrIN } from 'n2words/mr-IN';
import { toCardinal as msMY } from 'n2words/ms-MY';
import { toCardinal as nbNO } from 'n2words/nb-NO';
import { toCardinal as nlNL } from 'n2words/nl-NL';
import { toCardinal as paIN } from 'n2words/pa-IN';
import { toCardinal as plPL } from 'n2words/pl-PL';
import { toCardinal as ptBR } from 'n2words/pt-BR';
import { toCardinal as ptPT } from 'n2words/pt-PT';
import { toCardinal as roMD } from 'n2words/ro-MD';
import { toCardinal as roRO } from 'n2words/ro-RO';
import { toCardinal as ruRU } from 'n2words/ru-RU';
import { toCardinal as srCyrlRS } from 'n2words/sr-Cyrl-RS';
import { toCardinal as srLatnRS } from 'n2words/sr-Latn-RS';
import { toCardinal as svSE } from 'n2words/sv-SE';
import { toCardinal as swKE } from 'n2words/sw-KE';
import { toCardinal as taIN } from 'n2words/ta-IN';
import { toCardinal as teIN } from 'n2words/te-IN';
import { toCardinal as thTH } from 'n2words/th-TH';
import { toCardinal as trTR } from 'n2words/tr-TR';
import { toCardinal as ukUA } from 'n2words/uk-UA';
import { toCardinal as urPK } from 'n2words/ur-PK';
import { toCardinal as viVN } from 'n2words/vi-VN';
import { toCardinal as yoNG } from 'n2words/yo-NG';
import { toCardinal as zhHansCN } from 'n2words/zh-Hans-CN';
import { toCardinal as zhHantTW } from 'n2words/zh-Hant-TW';

export const cardinals: Record<string, (value: string) => string> = {
  'am-ET': amET,
  'am-Latn-ET': amLatnET,
  'ar-SA': arSA,
  'az-AZ': azAZ,
  'cs-CZ': csCZ,
  'da-DK': daDK,
  'de-DE': deDE,
  'el-GR': elGR,
  'en-AU': enAU,
  'en-BD': enBD,
  'en-CA': enCA,
  'en-GB': enGB,
  'en-GH': enGH,
  'en-IE': enIE,
  'en-KE': enKE,
  'en-MY': enMY,
  'en-NG': enNG,
  'en-NZ': enNZ,
  'en-PH': enPH,
  'en-PK': enPK,
  'en-SG': enSG,
  'en-ZA': enZA,
  'es-ES': esES,
  'es-MX': esMX,
  'es-US': esUS,
  'eu-ES': euES,
  'fa-IR': faIR,
  'fi-FI': fiFI,
  'fil-PH': filPH,
  'fr-BE': frBE,
  'fr-FR': frFR,
  'gu-IN': guIN,
  'ha-NG': haNG,
  'hbo-IL': hboIL,
  'he-IL': heIL,
  'hi-IN': hiIN,
  'hr-HR': hrHR,
  'hu-HU': huHU,
  'id-ID': idID,
  'it-IT': itIT,
  'ja-JP': jaJP,
  'ka-GE': kaGE,
  'kk-KZ': kkKZ,
  'kn-IN': knIN,
  'ko-KR': koKR,
  'lt-LT': ltLT,
  'lv-LV': lvLV,
  'mr-IN': mrIN,
  'ms-MY': msMY,
  'nb-NO': nbNO,
  'nl-NL': nlNL,
  'pa-IN': paIN,
  'pl-PL': plPL,
  'pt-BR': ptBR,
  'pt-PT': ptPT,
  'ro-MD': roMD,
  'ro-RO': roRO,
  'ru-RU': ruRU,
  'sr-Cyrl-RS': srCyrlRS,
  'sr-Latn-RS': srLatnRS,
  'sv-SE': svSE,
  'sw-KE': swKE,
  'ta-IN': taIN,
  'te-IN': teIN,
  'th-TH': thTH,
  'tr-TR': trTR,
  'uk-UA': ukUA,
  'ur-PK': urPK,
  'vi-VN': viVN,
  'yo-NG': yoNG,
  'zh-Hans-CN': zhHansCN,
  'zh-Hant-TW': zhHantTW,
};
