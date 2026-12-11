// Amer Karim pH and Indicators - strong acids and bases, dilution, buffers and neutralisation (no DOM)
(function (root) {
  'use strict';
  var KW = 1e-14;

  function pos(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    if (n <= 0) throw new Error('القيمة ' + name + ' لازم تكون أكبر من صفر');
    return n;
  }
  function real(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    return n;
  }

  function phFromH(h) { return -Math.log10(pos(h, 'تركيز H+')); }
  function hFromPh(ph) { return Math.pow(10, -real(ph, 'pH')); }
  function pohFromOh(oh) { return -Math.log10(pos(oh, 'تركيز OH-')); }
  function ohFromPoh(poh) { return Math.pow(10, -real(poh, 'pOH')); }

  // A strong monoprotic acid: [H+] is the concentration. A diprotic one gives twice as much.
  function strongAcidPh(conc, protons) {
    var n = protons === undefined ? 1 : pos(protons, 'عدد البروتونات');
    if (n !== 1 && n !== 2 && n !== 3) throw new Error('عدد البروتونات لازم يكون 1 أو 2 أو 3');
    return phFromH(pos(conc, 'التركيز') * n);
  }

  // A strong base: [OH-] is the concentration (times the hydroxide count), then pH = 14 - pOH
  function strongBasePh(conc, hydroxides) {
    var n = hydroxides === undefined ? 1 : pos(hydroxides, 'عدد مجموعات OH');
    if (n !== 1 && n !== 2) throw new Error('عدد مجموعات OH لازم يكون 1 أو 2');
    var poh = pohFromOh(pos(conc, 'التركيز') * n);
    return 14 - poh;
  }

  // Diluting by a factor moves the pH of an acid up by log10 of that factor
  function phAfterDilution(ph, factor) {
    var h = hFromPh(ph) / pos(factor, 'معامل التخفيف');
    return phFromH(h);
  }

  // Henderson-Hasselbalch for a buffer: pH = pKa + log([salt]/[acid])
  function bufferPh(pKa, saltConc, acidConc) {
    return real(pKa, 'pKa') + Math.log10(pos(saltConc, 'تركيز الملح') / pos(acidConc, 'تركيز الحمض'));
  }

  // Volume of base needed to neutralise an acid: cA VA / nA = cB VB / nB
  function neutralisationVolume(acidConc, acidVolume, acidProtons, baseConc, baseHydroxides) {
    var molesH = pos(acidConc, 'تركيز الحمض') * pos(acidVolume, 'حجم الحمض') * pos(acidProtons, 'بروتونات الحمض');
    var perLitreBase = pos(baseConc, 'تركيز القاعدة') * pos(baseHydroxides, 'مجموعات OH');
    return molesH / perLitreBase;
  }

  var INDICATORS = [
    { id: 'methylOrange', nameAr: 'ميثيل أورانج', low: 3.1, high: 4.4, acidColour: 'أحمر', baseColour: 'أصفر' },
    { id: 'bromothymol', nameAr: 'برومو ثيمول أزرق', low: 6.0, high: 7.6, acidColour: 'أصفر', baseColour: 'أزرق' },
    { id: 'phenolphthalein', nameAr: 'فينول فثالين', low: 8.3, high: 10.0, acidColour: 'عديم اللون', baseColour: 'وردي' }
  ];

  function indicatorAt(ph) {
    var p = real(ph, 'pH');
    var out = INDICATORS.map(function (ind) {
      var colour = p < ind.low ? ind.acidColour : (p > ind.high ? ind.baseColour : 'لون متوسط');
      return { id: ind.id, nameAr: ind.nameAr, colour: colour, changing: p >= ind.low && p <= ind.high };
    });
    return out;
  }

  // Which indicator suits a titration, from the pH at the equivalence point
  function suitableIndicator(equivalencePh) {
    var p = real(equivalencePh, 'pH');
    var best = INDICATORS.filter(function (ind) { return p >= ind.low && p <= ind.high; });
    if (!best.length) throw new Error('مفيش مؤشر في الجدول بيغطي pH = ' + p);
    return best.map(function (b) { return b.nameAr; });
  }

  function isAcidic(ph) { return real(ph, 'pH') < 7; }
  function classify(ph) {
    var p = real(ph, 'pH');
    if (Math.abs(p - 7) < 1e-9) return 'متعادل';
    return p < 7 ? 'حمضي' : 'قاعدي';
  }

  var api = {
    KW: KW,
    INDICATORS: INDICATORS,
    phFromH: phFromH,
    hFromPh: hFromPh,
    pohFromOh: pohFromOh,
    ohFromPoh: ohFromPoh,
    strongAcidPh: strongAcidPh,
    strongBasePh: strongBasePh,
    phAfterDilution: phAfterDilution,
    bufferPh: bufferPh,
    neutralisationVolume: neutralisationVolume,
    indicatorAt: indicatorAt,
    suitableIndicator: suitableIndicator,
    isAcidic: isAcidic,
    classify: classify
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.pH = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);