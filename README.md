# Amer Karim - pH and Indicators

The acids and bases chapter of the Thanawiya chemistry course as a working page: the pH of a strong acid
or base, what dilution does to it, the pH of a buffer, the volume of base a titration needs, and the
colour each indicator shows at a given pH.

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the
tests cannot drift apart.

## What it does

- **pH and pOH** from the concentration, with `pH + pOH = 14` at 25 degrees.
- **A strong acid or base**: monoprotic, diprotic and triprotic acids; one or two hydroxide groups on a
  base. Sulphuric acid at 0.1 mol/L comes out at pH 0.70 because it gives twice the hydrogen ions.
- **Dilution**: ten times the water raises the pH of an acid by one.
- **A buffer**: `pH = pKa + log([salt]/[acid])`, so equal amounts give the pKa itself.
- **Titration volume**: the volume of base that neutralises a given acid, from the moles of hydrogen
  ions against the moles of hydroxide.
- **Indicators**: methyl orange, bromothymol blue and phenolphthalein, the colour each shows at a pH,
  whether that pH is inside its change range, and which indicator suits an equivalence pH.
- Refusals: a zero concentration, a proton count the tool cannot handle and text that is not a number
  all raise a clear message instead of a made-up answer.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`.

## Files

- `lib.js` - every calculation and the indicator table, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/ph.test.mjs` - the suite.

## License

MIT, Amer Karim.