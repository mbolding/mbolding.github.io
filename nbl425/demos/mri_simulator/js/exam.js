/* exam.js: the course's take-home exam values, keyed by BlazerID.

   A student types their BlazerID into the Exam box (js/ui/exam.js) and sees
   their own value for every problem, so nobody works out a variant number by
   hand. The variant is the BlazerID's letters (a = 1 ... z = 26) and digits
   added up, last digit of the total: "mbolding" gives 76, variant 6. The
   instructor's key uses the same rule.

   Only the inputs each student needs live here, plus the Problem 4
   pictures in exam/ (about 63 KB each); the answers do not. Set
   EXAM.active to false after the exam and the Exam box disappears.

   No DOM access at load, so the Node test harness can load this file. */
(function (root) {
    'use strict';
    const MRI = root.MRI = root.MRI || {};

    const EXAM = {
        active: true,
        title: 'NBL 425/625 Final Exam, Part 1: MRI',
        // One row per value a student needs; values[v] is the text shown for variant v.
        rows: [
            { problem: 1, label: 'Phase FOV Y',
              values: ['110 mm', '115 mm', '120 mm', '125 mm', '130 mm', '135 mm', '140 mm', '145 mm', '150 mm', '155 mm'] },
            { problem: 2, label: 'FLAIR TR',
              values: ['4000 ms', '4500 ms', '5000 ms', '5500 ms', '6000 ms', '6500 ms', '7000 ms', '7500 ms', '8000 ms', '8500 ms'] },
            { problem: 3, label: 'Averages NEX',
              values: ['2', '3', '4', '5', '6', '7', '8', '3', '5', '6'] },
            { problem: 3, label: 'Slice thickness S',
              values: ['8 mm', '3 mm', '10 mm', '2 mm', '7 mm', '4 mm', '9 mm', '6 mm', '8 mm', '3 mm'] },
            // The picture itself is served from exam/; the Exam box links to it.
            { problem: 4, label: 'Your picture',
              values: ['P4_variant_0_scale.png', 'P4_variant_1_scale.png', 'P4_variant_2_scale.png', 'P4_variant_3_scale.png',
                       'P4_variant_4_scale.png', 'P4_variant_5_scale.png', 'P4_variant_6_scale.png', 'P4_variant_7_scale.png',
                       'P4_variant_8_scale.png', 'P4_variant_9_scale.png'],
              link: 'exam/{value}' },
            { problem: 5, label: 'Gradient delay',
              values: ['7.0 µs', '4.5 µs', '8.0 µs', '5.0 µs', '6.5 µs', '7.5 µs', '6.0 µs', '9.0 µs', '8.5 µs', '5.5 µs'] },
            { problem: 6, label: 'Second CHESS flip F',
              values: ['80 deg', '85 deg', '90 deg', '95 deg', '105 deg', '110 deg', '115 deg', '125 deg', '135 deg', '150 deg'] }
        ]
    };

    /* A BlazerID is letters and digits. Spaces around it and capital letters
       are forgiven; anything else is not a BlazerID. */
    function normalise(text) {
        const id = String(text == null ? '' : text).trim().toLowerCase();
        return /^[a-z][a-z0-9]{1,19}$/.test(id) ? id : null;
    }

    // Letters a = 1 ... z = 26, digits at face value, summed: the last digit is the variant.
    function variantOf(text) {
        const id = normalise(text);
        if (!id) return null;
        let sum = 0;
        for (const c of id) sum += (c >= 'a' && c <= 'z') ? c.charCodeAt(0) - 96 : Number(c);
        return { id: id, sum: sum, variant: sum % 10 };
    }

    // Everything a student needs, or null for text that is not a BlazerID.
    function valuesFor(text) {
        const v = variantOf(text);
        if (!v) return null;
        return {
            id: v.id, sum: v.sum, variant: v.variant,
            rows: EXAM.rows.map(function (r) {
                const value = r.values[v.variant];
                return { problem: r.problem, label: r.label, value: value, link: r.link ? r.link.replace('{value}', value) : null };
            })
        };
    }

    MRI.exam = {
        EXAM: EXAM,
        STORAGE_KEY: 'mriSim.exam.blazerId',
        active: function () { return !!EXAM.active; },
        normalise: normalise,
        variantOf: variantOf,
        valuesFor: valuesFor
    };
})(typeof window !== 'undefined' ? window : globalThis);
