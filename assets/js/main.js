(function () {
    'use strict';

    var header = document.querySelector('.site-header');
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('nav');

    /* Menu mobile */
    function setMenu(open) {
        if (!header || !toggle) return;
        header.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    }
    if (toggle && nav) {
        toggle.addEventListener('click', function () {
            setMenu(toggle.getAttribute('aria-expanded') !== 'true');
        });
        nav.addEventListener('click', function (e) {
            if (e.target.closest('a')) setMenu(false);
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') setMenu(false);
        });
        window.addEventListener('resize', function () {
            if (window.innerWidth > 860) setMenu(false);
        });
    }

    /* Bordo dell'header dopo lo scroll */
    if (header) {
        var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
    }

    /* Ingresso degli elementi e voce di menu attiva */
    var reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-in');
                    io.unobserve(entry.target);
                }
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
        reveals.forEach(function (el) { io.observe(el); });

        var links = {};
        document.querySelectorAll('.nav a[href^="/#"], .nav a[href^="#"]').forEach(function (a) {
            links[a.getAttribute('href').split('#')[1]] = a;
        });
        var spy = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                var link = links[entry.target.id];
                if (link && entry.isIntersecting) {
                    Object.keys(links).forEach(function (k) { links[k].classList.remove('is-active'); });
                    link.classList.add('is-active');
                }
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        Object.keys(links).forEach(function (id) {
            var section = document.getElementById(id);
            if (section) spy.observe(section);
        });
    } else {
        reveals.forEach(function (el) { el.classList.add('is-in'); });
    }

    /* Link che precompilano il tipo di richiesta nel modulo */
    document.querySelectorAll('[data-prefill]').forEach(function (a) {
        a.addEventListener('click', function () {
            var select = document.getElementById('f-tipo');
            if (select) select.value = a.getAttribute('data-prefill');
        });
    });

    /* Modulo contatti: invio senza ricaricare la pagina, con ripiego via e-mail */
    var form = document.querySelector('[data-contact-form]');
    if (form && window.fetch) {
        var status = form.querySelector('.form-status');
        var button = form.querySelector('button[type="submit"]');
        var buttonText = button.textContent;

        var show = function (kind, html) {
            status.className = 'form-status ' + (kind ? 'is-' + kind : '');
            status.innerHTML = html;
        };

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var data = {};
            new FormData(form).forEach(function (value, key) { data[key] = value; });
            if (data._honey) return;
            delete data._next;

            button.disabled = true;
            button.textContent = 'Invio in corso…';
            show('', '');

            fetch(form.getAttribute('data-endpoint'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify(data)
            })
                .then(function (res) {
                    return res.json().catch(function () { return {}; }).then(function (json) {
                        if (!res.ok || String(json.success) !== 'true') throw new Error('invio non riuscito');
                    });
                })
                .then(function () {
                    form.reset();
                    show('ok', 'Messaggio inviato. Ti rispondiamo il prima possibile.');
                })
                .catch(function () {
                    var mail = form.getAttribute('data-mail');
                    var body = 'Nome: ' + (data.Nome || '') + '\nE-mail: ' + (data.email || '') +
                        '\nTipo di richiesta: ' + (data['Tipo di richiesta'] || '') + '\n\n' + (data.Messaggio || '');
                    var href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Richiesta dal sito SGPrecisionLab') +
                        '&body=' + encodeURIComponent(body);
                    show('err', 'Invio non riuscito. <a href="' + href + '">Scrivici via e-mail</a>: il messaggio è già pronto.');
                })
                .then(function () {
                    button.disabled = false;
                    button.textContent = buttonText;
                });
        });
    }
})();
