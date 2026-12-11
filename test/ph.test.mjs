import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const P = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("pH is minus the log of the hydrogen ion concentration", () => {
  close(P.phFromH(0.1), 1, 1e-12, "0.1 mol/L of H+");
  close(P.phFromH(1e-7), 7, 1e-12, "pure water");
  close(P.hFromPh(3), 1e-3, 1e-15, "and back");
  assert.throws(() => P.phFromH(0), /أكبر من صفر/);
});

test("pOH and the ionic product of water", () => {
  close(P.pohFromOh(0.01), 2, 1e-12, "0.01 mol/L of OH-");
  close(P.ohFromPoh(2), 0.01, 1e-15, "and back");
  close(P.phFromH(1e-12) + P.pohFromOh(0.01), 14, 1e-12, "a solution with [H+] = 1e-12 and [OH-] = 0.01 adds to 14");
});

test("a strong acid gives its own concentration of hydrogen ions", () => {
  close(P.strongAcidPh(0.1), 1, 1e-12, "0.1 M HCl");
  close(P.strongAcidPh(0.01), 2, 1e-12, "0.01 M HCl");
  close(P.strongAcidPh(0.1, 2), 1 - Math.log10(2), 1e-12, "sulphuric acid gives twice the hydrogen ions");
  assert.throws(() => P.strongAcidPh(0.1, 4), /1 أو 2 أو 3/);
});

test("a strong base gives pH 14 minus pOH", () => {
  close(P.strongBasePh(0.01), 12, 1e-12, "0.01 M NaOH");
  close(P.strongBasePh(0.1), 13, 1e-12, "0.1 M NaOH");
  close(P.strongBasePh(0.01, 2), 14 - (2 - Math.log10(2)), 1e-12, "barium hydroxide doubles the hydroxide, so the pH goes up, not down");
});

test("diluting an acid by ten raises the pH by one", () => {
  close(P.phAfterDilution(2, 10), 3, 1e-12, "ten times the water");
  close(P.phAfterDilution(2, 100), 4, 1e-12, "a hundred times");
  assert.throws(() => P.phAfterDilution(2, 0), /أكبر من صفر/);
});

test("a buffer follows pKa plus the log of the salt over the acid", () => {
  close(P.bufferPh(4.76, 1, 1), 4.76, 1e-12, "equal amounts give the pKa itself");
  close(P.bufferPh(4.76, 10, 1), 5.76, 1e-12, "ten times the salt adds one");
  assert.throws(() => P.bufferPh(4.76, 1, 0), /أكبر من صفر/);
});

test("the volume of base that neutralises an acid", () => {
  close(P.neutralisationVolume(0.1, 25, 1, 0.1, 1), 25, 1e-12, "equal strengths need equal volumes");
  close(P.neutralisationVolume(0.1, 25, 2, 0.1, 1), 50, 1e-12, "a diprotic acid needs twice the base");
  close(P.neutralisationVolume(0.1, 25, 1, 0.05, 1), 50, 1e-12, "half the strength needs twice the volume");
});

test("each indicator shows its acid or base colour at a given pH", () => {
  const at2 = P.indicatorAt(2);
  assert.equal(at2.find(i => i.id === 'methylOrange').colour, 'أحمر');
  assert.equal(at2.find(i => i.id === 'phenolphthalein').colour, 'عديم اللون');
  const at12 = P.indicatorAt(12);
  assert.equal(at12.find(i => i.id === 'phenolphthalein').colour, 'وردي');
  assert.equal(at12.find(i => i.id === 'methylOrange').colour, 'أصفر');
  const at7 = P.indicatorAt(7);
  assert.ok(at7.find(i => i.id === 'bromothymol').changing, "seven sits inside the bromothymol range");
});

test("the indicator that suits a titration, and the acid-base label", () => {
  assert.deepEqual(P.suitableIndicator(7), ['برومو ثيمول أزرق']);
  assert.deepEqual(P.suitableIndicator(9), ['فينول فثالين']);
  assert.throws(() => P.suitableIndicator(1), /مفيش مؤشر/);
  assert.equal(P.classify(3), 'حمضي');
  assert.equal(P.classify(7), 'متعادل');
  assert.equal(P.classify(11), 'قاعدي');
  assert.ok(P.isAcidic(6.9));
});