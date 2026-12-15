/* M&Ai web: navigace, mobilní menu, odhalení při scrollu, průvodce výběrem ocenění. */
const omezenyPohyb = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Navigace ztmavne po odjetí z vršku stránky. */
const nav = document.getElementById('nav');
if (nav) {
  const znacka = document.createElement('div');
  znacka.setAttribute('aria-hidden', 'true');
  znacka.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:40px;pointer-events:none;';
  document.body.prepend(znacka);
  new IntersectionObserver(([e]) => nav.classList.toggle('scrolled', !e.isIntersecting)).observe(znacka);

  const tl = nav.querySelector('.menu-tl');
  const zavri = () => { nav.classList.remove('otevreno'); tl && tl.setAttribute('aria-expanded', 'false'); };
  tl && tl.addEventListener('click', () => tl.setAttribute('aria-expanded', String(nav.classList.toggle('otevreno'))));
  nav.querySelectorAll('.menu a').forEach(a => a.addEventListener('click', zavri));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') zavri(); });
}

/* Odhalení při scrollu. */
const odhal = document.querySelectorAll('.reveal');
if (omezenyPohyb || !('IntersectionObserver' in window)) {
  odhal.forEach(el => el.classList.add('visible'));
} else {
  const io = new IntersectionObserver(zaznamy => {
    zaznamy.forEach((z, i) => {
      if (!z.isIntersecting) return;
      setTimeout(() => z.target.classList.add('visible'), i * 70);
      io.unobserve(z.target);
    });
  }, { threshold: 0.08 });
  odhal.forEach(el => io.observe(el));
}

/* Průvodce: účel + použití výsledku -> doporučená úroveň ocenění. */
const UROVNE = {
  online: {
    nazev: 'Online ocenění',
    cena: 'Orientační hodnota zdarma, zpráva v PDF 6 990 Kč',
    odkaz: 'valuace/', tlacitko: 'Spustit online ocenění',
  },
  zakladni: {
    nazev: 'Základní ocenění',
    cena: '10 000 Kč, do 5 pracovních dnů od podkladů a zaplacení',
    odkaz: '#kontakt', tlacitko: 'Objednat základní ocenění',
  },
  hloubkove: {
    nazev: 'Hloubkové ocenění',
    cena: 'Od 39 900 Kč, zhruba 3 týdny',
    odkaz: '#kontakt', tlacitko: 'Domluvit hloubkové ocenění',
  },
};

const PROC = {
  prodej: 'Při prodeji rozhoduje, jak hodnotu obhájíte před kupujícím. ',
  nakup: 'Při nákupu potřebujete vědět, co kupujete a kde jsou rizika, která srazí cenu. ',
  podil: 'U podílu záleží na společenské smlouvě, na tom, jestli jde o převod nebo vypořádání, a na velikosti podílu. ',
  investor: 'Investor bude chtít vidět, z čeho hodnota vychází a jak poroste. ',
  rodina: 'Při dědictví, rozvodu nebo předání nástupci je důležitá hodnota, na které se rodina shodne. ',
  prehled: 'Pro přehled o hodnotě a plánování nemusí jít o nejpodrobnější rozbor, rozhoduje, komu výsledek ukážete. ',
};

function doporuc(ucel, pouziti) {
  if (pouziti === 'urad') return 'zakladni';
  if (pouziti === 'sebe') return ['podil', 'rodina', 'nakup'].includes(ucel) ? 'zakladni' : 'online';
  if (pouziti === 'jednani') return ['prodej', 'nakup', 'investor'].includes(ucel) ? 'hloubkove' : 'zakladni';
  return ucel === 'prehled' ? 'zakladni' : 'hloubkove'; /* banka, investor, poradce */
}

const DOVETEK = {
  online: 'Kalkulačka vybere metodu podle vaší účetní závěrky a výsledek můžete kdykoli rozšířit.',
  zakladni: 'Vycházíme ze závěrek a krátkého dotazníku. Dostanete rozpětí hodnoty, zprávu a podklad pro jednání.',
  hloubkove: 'Projdeme interní čísla, probereme firmu s vedením a hlavní metodu ověříme dalšími přístupy. Zpráva má doložené předpoklady pro jednání s poradcem protistrany.',
};

const pruvodce = document.getElementById('pruvodce-volby');
if (pruvodce) {
  const stav = {};
  const vysl = document.getElementById('pruvodce-vysledek');
  pruvodce.querySelectorAll('.volby').forEach(skupina => {
    skupina.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      skupina.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      stav[skupina.dataset.otazka] = b.dataset.v;
      ukaz();
    });
  });
  pruvodce.querySelectorAll('.volby').forEach(sk => {
    const b = sk.querySelector('button[aria-pressed="true"]');
    if (b) stav[sk.dataset.otazka] = b.dataset.v;
  });
  function ukaz() {
    if (!stav.ucel || !stav.pouziti) return;
    const klic = doporuc(stav.ucel, stav.pouziti);
    const u = UROVNE[klic];
    vysl.querySelector('.v-prazdne').hidden = true;
    vysl.querySelector('.v-obsah').hidden = false;
    vysl.querySelector('h3').textContent = u.nazev;
    vysl.querySelector('.v-cena').textContent = u.cena;
    vysl.querySelector('.v-proc').textContent = (PROC[stav.ucel] + DOVETEK[klic]).replace(/(^|\s)([aiouvszkAIOUVSZK]) /g, '$1$2\u00a0');
    vysl.querySelector('.v-znalec').classList.toggle('ano', stav.pouziti === 'urad');
    const a = vysl.querySelector('.btn');
    const urad = stav.pouziti === 'urad';
    a.href = urad ? '#kontakt' : u.odkaz;
    a.querySelector('span').textContent = urad ? 'Domluvit konzultaci' : u.tlacitko;
  }
  ukaz();
}
