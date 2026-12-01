/* The exam box's BlazerID rule and value table (js/exam.js). */
'use strict';
const { load, ok, summary } = require('./harness');
const MRI = load(['core', 'exam']);
const X = MRI.exam;

// The rule: a = 1 ... z = 26, digits at face value, last digit of the sum.
const cases = { mbolding: [76, 6], jsmith: [79, 9], kpatel: [65, 5], rgarcia: [57, 7], asmith2: [72, 2], zwang: [71, 1] };
for (const id of Object.keys(cases)) {
    const v = X.variantOf(id);
    ok(v && v.sum === cases[id][0] && v.variant === cases[id][1], id + ' gives sum ' + cases[id][0] + ', variant ' + cases[id][1] + ' (got ' + JSON.stringify(v) + ')');
}
// Spaces and capitals are forgiven; anything else is not a BlazerID.
ok(X.normalise('  MBolding ') === 'mbolding', 'trims and lower-cases');
for (const bad of ['', ' ', 'm', '1abc', 'm.bolding', 'mbolding@uab.edu', 'm bolding', 'a'.repeat(21), null, undefined]) {
    ok(X.normalise(bad) === null && X.valuesFor(bad) === null, 'rejects ' + JSON.stringify(bad));
}
// Every row has a value for every variant.
for (const r of X.EXAM.rows) ok(Array.isArray(r.values) && r.values.length === 10 && r.values.every(s => typeof s === 'string' && s.length > 0), 'row "' + r.label + '" has ten values');
const v = X.valuesFor('mbolding');
ok(v.rows.length === X.EXAM.rows.length && v.rows.every((r, i) => r.value === X.EXAM.rows[i].values[6]), 'valuesFor picks the variant\'s column');
ok(typeof X.active() === 'boolean', 'active() is a boolean');
// Rows with a link point at a file that exists, for every variant.
const fs = require('fs'), path = require('path');
for (let k = 0; k < 10; k++) {
    const id = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'][k] + 'test';   // sums 1..10 + 64, so variants differ
    const vals = X.valuesFor(id);
    for (const r of vals.rows) if (r.link) {
        ok(fs.existsSync(path.join(__dirname, '..', r.link)), 'variant ' + vals.variant + ': ' + r.link + ' exists');
        ok(r.link.indexOf(r.value) >= 0, 'variant ' + vals.variant + ': the link names the file shown');
    }
}
ok(X.valuesFor('mbolding').rows.some(r => r.link === 'exam/P4_variant_6_scale.png'), 'mbolding links to the variant 6 picture');
summary('exam');
