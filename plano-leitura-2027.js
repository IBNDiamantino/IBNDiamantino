/**
 * Plano de Leitura Bíblica 2027 — IBN Diamantino
 * "Ano de Renovação" — do Gênesis ao Apocalipse em 1 ano
 * Dados baseados no folheto oficial da igreja.
 */
(function (global) {
  var ANO = 2027;
  var MESES = {"1": "Janeiro", "2": "Fevereiro", "3": "Março", "4": "Abril", "5": "Maio", "6": "Junho", "7": "Julho", "8": "Agosto", "9": "Setembro", "10": "Outubro", "11": "Novembro", "12": "Dezembro"};
  var PCT = {"1": "8,33%", "2": "16,66%", "3": "24,99%", "4": "33,33%", "5": "41,66%", "6": "49,99%", "7": "58,33%", "8": "66,66%", "9": "74,99%", "10": "83,33%", "11": "91,66%", "12": "100%"};
  var PLANO = {"1": {"1": "Gn 1-3", "2": "Gn 4-6", "3": "Gn 7-9", "4": "Gn 10-12", "5": "Gn 13-16", "6": "Gn 17-19", "7": "Gn 20-22", "8": "Gn 23-24", "9": "Gn 25-27", "10": "Gn 28-30", "11": "Gn 31-32", "12": "Gn 33-35", "13": "Gn 36-37", "14": "Gn 38-40", "15": "Gn 41-42", "16": "Gn 43-45", "17": "Gn 46-47", "18": "Gn 48-50", "19": "Ex 1-4", "20": "Ex 5-7", "21": "Ex 8-10", "22": "Ex 11-13", "23": "Ex 14-16", "24": "Ex 17-20", "25": "Ex 21-23", "26": "Ex 24-26", "27": "Ex 27-29", "28": "Ex 30-32", "29": "Ex 33-34", "30": "Ex 35-37", "31": "Ex 38-40"}, "2": {"1": "Lv 1-4", "2": "Lv 5-7", "3": "Lv 8-10", "4": "Lv 11-13", "5": "Lv 14-15", "6": "Lv 16-18", "7": "Lv 19-21", "8": "Lv 22-23", "9": "Lv 24-25", "10": "Lv 26-27", "11": "Nm 1-2", "12": "Nm 3-4", "13": "Nm 5-7", "14": "Nm 8-10", "15": "Nm 11-13", "16": "Nm 14-15", "17": "Nm 16-18", "18": "Nm 19-21", "19": "Nm 22-24", "20": "Nm 25-26", "21": "Nm 27-29", "22": "Nm 30-32", "23": "Nm 33-34", "24": "Nm 35-36", "25": "Dt 1-2", "26": "Dt 3-4", "27": "Dt 5-7", "28": "Dt 8-11"}, "3": {"1": "Dt 12-14", "2": "Dt 15-18", "3": "Dt 19-22", "4": "Dt 23-26", "5": "Dt 27-28", "6": "Dt 29-31", "7": "Dt 32-34", "8": "Js 1-4", "9": "Js 5-8", "10": "Js 9-11", "11": "Js 12-14", "12": "Js 15-16", "13": "Js 17-19", "14": "Js 20-22", "15": "Js 23-24", "16": "Jz 1-3", "17": "Jz 4-6", "18": "Jz 7-9", "19": "Jz 10-12", "20": "Jz 13-16", "21": "Jz 17-19", "22": "Jz 20-21", "23": "Rt 1-4", "24": "1Sm 1-3", "25": "1Sm 4-7", "26": "1Sm 8-10", "27": "1Sm 11-14", "28": "1Sm 15-17", "29": "1Sm 18-20", "30": "1Sm 21-24", "31": "1Sm 25-27"}, "4": {"1": "1Sm 28-31", "2": "2Sm 1-3", "3": "2Sm 4-7", "4": "2Sm 8-11", "5": "2Sm 12-14", "6": "2Sm 15-17", "7": "2Sm 18-19", "8": "2Sm 20-22", "9": "2Sm 23-24", "10": "1Re 1-2", "11": "1Re 3-5", "12": "1Re 6-7", "13": "1Re 8-9", "14": "1Re 10-11", "15": "1Re 12-14", "16": "1Re 15-17", "17": "1Re 18-20", "18": "1Re 21-22", "19": "2Re 1-4", "20": "2Re 5-7", "21": "2Re 8-10", "22": "2Re 11-14", "23": "2Re 15-17", "24": "2Re 18-19", "25": "2Re 20-23", "26": "2Re 24-25", "27": "1Cr 1-2", "28": "1Cr 3-5", "29": "1Cr 6", "30": "1Cr 7-8"}, "5": {"1": "1Cr 9-11", "2": "1Cr 12-15", "3": "1Cr 16-18", "4": "1Cr 19-22", "5": "1Cr 23-25", "6": "1Cr 26-29", "7": "2Cr 1-4", "8": "2Cr 5-7", "9": "2Cr 8-11", "10": "2Cr 12-15", "11": "2Cr 16-19", "12": "2Cr 20-23", "13": "2Cr 24-26", "14": "2Cr 27-29", "15": "2Cr 30-32", "16": "2Cr 33-36", "17": "Ed 1-2", "18": "Ed 3-6", "19": "Ed 7-10", "20": "Ne 1-4", "21": "Ne 5-7", "22": "Ne 8-10", "23": "Ne 11-13", "24": "Et 1-4", "25": "Et 5-10", "26": "Jó 1-2", "27": "Jó 3-5", "28": "Jó 6-8", "29": "Jó 9-11", "30": "Jó 12-15", "31": "Jó 16-20"}, "6": {"1": "Jó 21-25", "2": "Jó 26-28", "3": "Jó 29-31", "4": "Jó 32-34", "5": "Jó 35-37", "6": "Jó 38-40", "7": "Jó 41-42", "8": "Sl 1-7", "9": "Sl 8-14", "10": "Sl 15-18", "11": "Sl 19-23", "12": "Sl 24-29", "13": "Sl 30-34", "14": "Sl 35-37", "15": "Sl 38-42", "16": "Sl 43-48", "17": "Sl 49-53", "18": "Sl 54-59", "19": "Sl 60-66", "20": "Sl 67-69", "21": "Sl 70-73", "22": "Sl 74-78", "23": "Sl 79-83", "24": "Sl 84-89", "25": "Sl 90-94", "26": "Sl 95-102", "27": "Sl 103-105", "28": "Sl 106-107", "29": "Sl 108-113", "30": "Sl 114-118"}, "7": {"1": "Sl 119", "2": "Sl 120-130", "3": "Sl 131-136", "4": "Sl 137-143", "5": "Sl 144-148", "6": "Sl 149-150", "7": "Pv 1-3", "8": "Pv 4-6", "9": "Pv 7-9", "10": "Pv 10-12", "11": "Pv 13-15", "12": "Pv 16-18", "13": "Pv 19-21", "14": "Pv 22-24", "15": "Pv 25-27", "16": "Pv 28-31", "17": "Ec 1-4", "18": "Ec 5-8", "19": "Ec 9-12", "20": "Ct 1-5", "21": "Ct 6-8", "22": "Is 1-3", "23": "Is 4-7", "24": "Is 8-10", "25": "Is 11-14", "26": "Is 15-20", "27": "Is 21-24", "28": "Is 25-28", "29": "Is 29-32", "30": "Is 33-36", "31": "Is 37-40"}, "8": {"1": "Is 41-43", "2": "Is 44-47", "3": "Is 48-51", "4": "Is 52-57", "5": "Is 58-62", "6": "Is 63-66", "7": "Jr 1-3", "8": "Jr 4-6", "9": "Jr 7-9", "10": "Jr 10-13", "11": "Jr 14-17", "12": "Jr 18-22", "13": "Jr 23-25", "14": "Jr 26-29", "15": "Jr 30-32", "16": "Jr 33-36", "17": "Jr 37-40", "18": "Jr 41-44", "19": "Jr 45-48", "20": "Jr 49-50", "21": "Jr 51-52", "22": "Lm 1-3", "23": "Lm 4-5", "24": "Ez 1-4", "25": "Ez 5-8", "26": "Ez 9-12", "27": "Ez 13-16", "28": "Ez 17-20", "29": "Ez 21-23", "30": "Ez 24-27", "31": "Ez 28-30"}, "9": {"1": "Ez 31-33", "2": "Ez 34-36", "3": "Ez 37-39", "4": "Ez 40-42", "5": "Ez 43-45", "6": "Ez 46-48", "7": "Dn 1-3", "8": "Dn 4-6", "9": "Dn 7-9", "10": "Dn 10-12", "11": "Os 1-5", "12": "Os 6-10", "13": "Os 11-14", "14": "Jl 1-3", "15": "Am 1-5", "16": "Am 6-9", "17": "Ob 1", "18": "Jn 1-4", "19": "Mq 1-4", "20": "Mq 5-7", "21": "Na 1-3", "22": "Hc 1-3", "23": "Sf 1-3", "24": "Ag 1-2", "25": "Zc 1-6", "26": "Zc 7-11", "27": "Zc 12-14", "28": "Ml 1-4", "29": "Mt 1-4", "30": "Mt 5-7"}, "10": {"1": "Mt 8-11", "2": "Mt 12-13", "3": "Mt 14-15", "4": "Mt 16-18", "5": "Mt 19-21", "6": "Mt 22-23", "7": "Mt 24-25", "8": "Mt 26", "9": "Mt 27-28", "10": "Mc 1-2", "11": "Mc 3-4", "12": "Mc 5-6", "13": "Mc 7-8", "14": "Mc 9-10", "15": "Mc 11-12", "16": "Mc 13-14", "17": "Mc 15-16", "18": "Lc 1", "19": "Lc 2-3", "20": "Lc 4-5", "21": "Lc 6-7", "22": "Lc 8-9", "23": "Lc 10-11", "24": "Lc 12-13", "25": "Lc 14-16", "26": "Lc 17-18", "27": "Lc 19-20", "28": "Lc 21-22", "29": "Lc 23-24", "30": "Jo 1-2", "31": "Jo 3-4"}, "11": {"1": "Jo 5-6", "2": "Jo 7-8", "3": "Jo 9-10", "4": "Jo 11-12", "5": "Jo 13-15", "6": "Jo 16-18", "7": "Jo 19-21", "8": "At 1-2", "9": "At 3-5", "10": "At 6-7", "11": "At 8-9", "12": "At 10-11", "13": "At 12-13", "14": "At 14-16", "15": "At 17-19", "16": "At 20-21", "17": "At 22-24", "18": "At 25-28", "19": "Rm 1-3", "20": "Rm 4-7", "21": "Rm 8-9", "22": "Rm 10-12", "23": "Rm 13-16", "24": "1Co 1-4", "25": "1Co 5-7", "26": "1Co 8-10", "27": "1Co 11-13", "28": "1Co 14-16", "29": "2Co 1-4", "30": "2Co 5-8"}, "12": {"1": "2Co 9-13", "2": "Gl 1-3", "3": "Gl 4-6", "4": "Ef 1-4", "5": "Ef 5-6", "6": "Fp 1-4", "7": "Cl 1-4", "8": "1Ts 1-5", "9": "2Ts 1-3", "10": "1Tm 1-4", "11": "1Tm 5-6", "12": "2Tm 1-4", "13": "Tt 1-3", "14": "Fm 1", "15": "Hb 1-6", "16": "Hb 7-11", "17": "Hb 12-13", "18": "Tg 1-5", "19": "1Pe 1-3", "20": "1Pe 4-5", "21": "2Pe 1-3", "22": "1Jo 1-5", "23": "2Jo 1", "24": "3Jo 1", "25": "Jd 1", "26": "Ap 1-4", "27": "Ap 5-9", "28": "Ap 10-14", "29": "Ap 15-19", "30": "Ap 20-21", "31": "Ap 22"}};

  var MAP_AB = {
    'gn':'gn','gênesis':'gn','ex':'ex','êxodo':'ex','lv':'lv','levítico':'lv','nm':'nm','números':'nm',
    'dt':'dt','deuteronômio':'dt','js':'js','josué':'js','jz':'jz','juízes':'jz','rt':'rt','rute':'rt',
    '1sm':'1sm','1 samuel':'1sm','2sm':'2sm','2 samuel':'2sm','1re':'1rs','1rs':'1rs','1 reis':'1rs',
    '2re':'2rs','2rs':'2rs','2 reis':'2rs','1cr':'1cr','1 crônicas':'1cr','2cr':'2cr','2 crônicas':'2cr',
    'ed':'ed','esdras':'ed','ne':'ne','neemias':'ne','et':'et','ester':'et','jó':'jó','jo':'jó','job':'jó',
    'sl':'sl','salmos':'sl','pv':'pv','provérbios':'pv','ec':'ec','eclesiastes':'ec','ct':'ct','cânticos':'ct',
    'is':'is','isaías':'is','jr':'jr','jeremias':'jr','lm':'lm','lamentações':'lm','ez':'ez','ezequiel':'ez',
    'dn':'dn','daniel':'dn','os':'os','oséias':'os','jl':'jl','joel':'jl','am':'am','amós':'am','ob':'ob',
    'jn':'jn','jonas':'jn','mq':'mq','miquéias':'mq','na':'na','naum':'na','hc':'hc','habacuque':'hc',
    'sf':'sf','sofonias':'sf','ag':'ag','ageu':'ag','zc':'zc','zacarias':'zc','ml':'ml','malaquias':'ml',
    'mt':'mt','mateus':'mt','mc':'mc','marcos':'mc','lc':'lc','lucas':'lc','joão':'jo','jo':'jo',
    'at':'at','atos':'at','rm':'rm','romanos':'rm','1co':'1co','1 coríntios':'1co','2co':'2co',
    'gl':'gl','gálatas':'gl','ef':'ef','efésios':'ef','fp':'fp','filipenses':'fp','cl':'cl','colossenses':'cl',
    '1ts':'1ts','2ts':'2ts','1tm':'1tm','2tm':'2tm','tt':'tt','tito':'tt','fm':'fm','filemom':'fm',
    'hb':'hb','hebreus':'hb','tg':'tg','tiago':'tg','1pe':'1pe','2pe':'2pe','1jo':'1jo','2jo':'2jo','3jo':'3jo',
    'jd':'jd','judas':'jd','ap':'ap','apocalipse':'ap'
  };

  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function leituraDoDia(mes, dia) {
    var m = PLANO[String(mes)] || PLANO[mes];
    if (!m) return null;
    return m[String(dia)] || m[dia] || null;
  }

  function hoje() {
    var d = new Date();
    return { ano: d.getFullYear(), mes: d.getMonth() + 1, dia: d.getDate() };
  }

  /** Se não for 2027, ainda mostra o dia correspondente do plano (ciclo anual). */
  function leituraHoje() {
    var h = hoje();
    var ref = leituraDoDia(h.mes, h.dia);
    return {
      anoPlano: ANO,
      mes: h.mes,
      dia: h.dia,
      mesNome: MESES[String(h.mes)] || MESES[h.mes],
      leitura: ref,
      pctMes: PCT[String(h.mes)] || PCT[h.mes] || '',
      dataLabel: pad(h.dia) + '/' + pad(h.mes) + '/' + h.ano
    };
  }

  function diasDoMes(mes) {
    var m = PLANO[String(mes)] || {};
    return Object.keys(m).map(Number).sort(function (a, b) { return a - b; }).map(function (d) {
      return { dia: d, leitura: m[String(d)] || m[d] };
    });
  }

  /** "Gn 1-3" ou "1Sm 28-31" ou "Sl 119" → { ab, capIni, capFim } */
  function parseLeitura(txt) {
    txt = String(txt || '').trim();
    var m = txt.match(/^(\d\s*)?([A-Za-zÀ-ú]+)\s*(\d+)(?:\s*[-–]\s*(\d+))?$/i)
         || txt.match(/^(\d)?([A-Za-zÀ-ú]+)\s+(\d+)(?:-(\d+))?$/i);
    if (!m) {
      // try "1Sm 28-31"
      m = txt.match(/^(\d)\s*([A-Za-zÀ-ú]+)\s*(\d+)(?:\s*[-–]\s*(\d+))?$/i);
      if (m) {
        var ab0 = (m[1] + m[2]).toLowerCase().replace(/\s/g, '');
        return { ab: MAP_AB[ab0] || ab0, capIni: +m[3], capFim: m[4] ? +m[4] : +m[3], raw: txt };
      }
      return { ab: null, capIni: 1, capFim: 1, raw: txt };
    }
    var ab = ((m[1] || '') + m[2]).toLowerCase().replace(/\s/g, '');
    ab = MAP_AB[ab] || ab;
    return { ab: ab, capIni: +m[3], capFim: m[4] ? +m[4] : +m[3], raw: txt };
  }

  var KEY_PROG = 'ibn_plano_leitura_2027';
  function lerProgresso() {
    try { return JSON.parse(localStorage.getItem(KEY_PROG) || '{}'); } catch (e) { return {}; }
  }
  function salvarProgresso(p) {
    try { localStorage.setItem(KEY_PROG, JSON.stringify(p || {})); } catch (e) {}
  }
  function chaveDia(mes, dia) { return pad(mes) + '-' + pad(dia); }
  function marcado(mes, dia) {
    var p = lerProgresso();
    return !!p[chaveDia(mes, dia)];
  }
  function alternarMarca(mes, dia) {
    var p = lerProgresso();
    var k = chaveDia(mes, dia);
    if (p[k]) delete p[k]; else p[k] = new Date().toISOString();
    salvarProgresso(p);
    return !!p[k];
  }
  function totalMarcados() {
    return Object.keys(lerProgresso()).length;
  }

  global.IBNPlanoLeitura = {
    ANO: ANO,
    MESES: MESES,
    PCT: PCT,
    leituraHoje: leituraHoje,
    leituraDoDia: leituraDoDia,
    diasDoMes: diasDoMes,
    parseLeitura: parseLeitura,
    marcado: marcado,
    alternarMarca: alternarMarca,
    totalMarcados: totalMarcados
  };
})(window);
