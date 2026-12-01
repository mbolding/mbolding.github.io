/* ui/exam.js: the Exam box in the page header.

   While MRI.exam.active() is true, the header gets an "Exam" button. A
   student types their BlazerID once, and a small panel lists their own value
   for every problem of the take-home exam. The BlazerID stays in this
   browser (localStorage), so a new tab shows the same values, and the button
   then shows the BlazerID, so a screenshot of the page says whose it is.
   Nothing is sent anywhere. */
(function (root) {
    'use strict';
    const MRI = root.MRI = root.MRI || {};
    MRI.ui = MRI.ui || {};
    const doc = root.document;

    function store(key, value) {
        try {
            if (!root.localStorage) return null;
            if (value === undefined) return root.localStorage.getItem(key);
            if (value === null) root.localStorage.removeItem(key); else root.localStorage.setItem(key, value);
        } catch (e) { /* storage blocked: the box still works for this page */ }
        return null;
    }

    function init() {
        const X = MRI.exam;
        if (!X || !X.active() || !doc) return;
        const tools = doc.querySelector('.header-tools');
        if (!tools || doc.getElementById('examBtn')) return;
        const el = MRI.util.el;

        const btnLabel = el('span', { class: 'exam-btn-label', text: 'Exam' });
        const btn = el('button', { type: 'button', class: 'btn btn-ghost exam-btn', id: 'examBtn',
            'aria-expanded': 'false', 'aria-controls': 'examPanel', title: 'Your values for the take-home exam' }, [btnLabel]);
        tools.insertBefore(btn, tools.firstChild);

        const input = el('input', { type: 'text', id: 'examId', class: 'exam-input', autocomplete: 'off',
            spellcheck: 'false', autocapitalize: 'off', maxlength: '20', placeholder: 'for example mbolding',
            'aria-describedby': 'examMsg' });
        const show = el('button', { type: 'submit', class: 'btn btn-primary' }, 'Show my values');
        const msg = el('p', { class: 'exam-msg', id: 'examMsg', role: 'status' });
        const result = el('div', { class: 'exam-result' });
        const close = el('button', { type: 'button', class: 'btn btn-ghost exam-close', 'aria-label': 'Close' }, '×');
        const form = el('form', { class: 'exam-form' }, [
            el('label', { for: 'examId', class: 'exam-label', text: 'Your BlazerID' }), el('div', { class: 'exam-row' }, [input, show])
        ]);
        const panel = el('div', { class: 'exam-panel', id: 'examPanel', role: 'dialog', 'aria-labelledby': 'examTitle', hidden: true }, [
            el('div', { class: 'exam-head' }, [el('h2', { id: 'examTitle', text: X.EXAM.title }), close]),
            el('p', { class: 'exam-intro', text: 'Type your BlazerID, the name you use to log in to UAB systems. ' +
                'Your own value for each problem appears below. It stays set in this browser, so new tabs show it too.' }),
            form, msg, result
        ]);
        doc.body.appendChild(panel);

        function render(id) {
            const v = id ? X.valuesFor(id) : null;
            result.textContent = '';
            if (!v) { btnLabel.textContent = 'Exam'; btn.classList.remove('exam-set'); return; }
            btnLabel.textContent = v.id;
            btn.classList.add('exam-set');
            btn.title = 'Exam values for ' + v.id;
            const rows = v.rows.map(function (r) {
                const value = r.link
                    ? el('td', { class: 'exam-value' }, [
                        el('a', { href: r.link, target: '_blank', rel: 'noopener', text: 'Open your picture' }),
                        el('span', { class: 'exam-file', text: r.value })
                    ])
                    : el('td', { class: 'exam-value', text: r.value });
                return el('tr', null, [el('td', { class: 'exam-num', text: String(r.problem) }), el('td', { text: r.label }), value]);
            });
            result.appendChild(el('p', { class: 'exam-who' }, [el('strong', { text: v.id }), ' (variant ' + v.variant + ')']));
            result.appendChild(el('table', { class: 'exam-table' }, [
                el('thead', null, el('tr', null, [el('th', { scope: 'col', text: 'Problem' }), el('th', { scope: 'col', text: 'Setting' }), el('th', { scope: 'col', text: 'Your value' })])),
                el('tbody', null, rows)
            ]));
            result.appendChild(el('p', { class: 'exam-note' }, [
                'Not your BlazerID? Type it again above, or ',
                el('button', { type: 'button', class: 'linklike', onclick: function () {
                    store(X.STORAGE_KEY, null); input.value = ''; msg.textContent = 'Cleared.'; render(null); input.focus();
                } }, 'clear it'), '.'
            ]));
        }

        function open(on) {
            panel.hidden = !on;
            btn.setAttribute('aria-expanded', on ? 'true' : 'false');
            if (on) { msg.textContent = ''; (input.value ? show : input).focus(); }
        }

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            const id = X.normalise(input.value);
            if (!id) {
                msg.textContent = input.value.trim() ? 'That is not a BlazerID: use letters and digits only, starting with a letter.' : 'Type your BlazerID first.';
                return;
            }
            input.value = id;
            store(X.STORAGE_KEY, id);
            msg.textContent = '';
            render(id);
        });
        btn.addEventListener('click', function () { open(panel.hidden); });
        close.addEventListener('click', function () { open(false); btn.focus(); });
        panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') { open(false); btn.focus(); } });

        const saved = X.normalise(store(X.STORAGE_KEY));
        if (saved) { input.value = saved; render(saved); }
    }

    MRI.ui.exam = { init: init };
})(typeof window !== 'undefined' ? window : globalThis);
