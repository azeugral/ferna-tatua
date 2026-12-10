(function () {
  var d = document, WA = '5521994756947';
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero: do papel à pele ----------
     Duas folhas com margem de fita crepe: à esquerda o desenho, o estêncil ou a
     tattoo antiga; à direita a peça pronta na pele. Entram ~1,3 s, e a cada 5 s
     saem para cima e o próximo par é colado (primeiro o papel, depois a pele).
     Toque troca na hora. Só transform/opacity. */
  var hero = d.getElementById('inicio');
  var OBRAS_H = [{"n": "cigana", "etapa": "Desenho", "desc": "Aquarela em papel de café", "tit": "Ciganinha", "tipo": "Flash da coleção", "ae": "Desenho da ciganinha pintado em aquarela, na mesa ao lado de uma xícara de café", "ad": "Ciganinha tatuada na panturrilha"}, {"n": "escaravelho", "etapa": "Linha", "desc": "O traço na barriga", "tit": "Escaravelho", "tipo": "Personalizada", "ae": "Contorno do escaravelho tatuado na barriga, ainda sem cor", "ad": "Escaravelho colorido de asas verdes tatuado na barriga"}, {"n": "chamas", "etapa": "Desenho", "desc": "O projeto da cobertura", "tit": "Mulher em chamas", "tipo": "Cobertura", "ae": "Desenho colorido da mulher em chamas para cobrir uma tattoo antiga", "ad": "Mulher em chamas tatuada no antebraço, cobrindo uma tattoo antiga"}, {"n": "chave", "etapa": "Flash", "desc": "Folha de chaves aladas", "tit": "Chave de asas", "tipo": "Flash da coleção", "ae": "Folha de flashes com sete chaves de asas em preto", "ad": "Chave com asas de borboleta azul tatuada no antebraço"}, {"n": "pet", "etapa": "Estêncil", "desc": "O desenho do vira-lata", "tit": "Vira-lata entre flores", "tipo": "Homenagem a pet", "ae": "Estêncil do retrato do cachorro sendo aplicado no antebraço", "ad": "Retrato do cachorro tatuado entre flores no antebraço"}, {"n": "cristais", "etapa": "Antes", "desc": "A tattoo antiga no punho", "tit": "Cristais", "tipo": "Cobertura", "ae": "Tatuagem antiga pequena no antebraço antes da cobertura", "ad": "Cristais verdes e roxos tatuados cobrindo a tattoo antiga"}, {"n": "cogumelos", "etapa": "Estêncil", "desc": "Cogumelos no traço", "tit": "Cogumelos e cristais", "tipo": "Flash da coleção", "ae": "Estêncil roxo de cogumelos e cristais sendo tatuado", "ad": "Cogumelos vermelhos e cristais tatuados na perna"}, {"n": "corvo", "etapa": "Estêncil", "desc": "Por cima da tattoo antiga", "tit": "Corvo", "tipo": "Cobertura", "ae": "Estêncil do corvo desenhado por cima de uma tatuagem antiga", "ad": "Corvo preto com flores laranja cobrindo a tattoo antiga"}];
  var CICLO = 5000, N = OBRAS_H.length, pos = 0;
  var mesa = d.getElementById('mesa'), fichas = d.getElementById('fichas');
  var hE = d.getElementById('hE'), hD = d.getElementById('hD');
  var fE1 = d.getElementById('fE1'), fE2 = d.getElementById('fE2'), fD1 = d.getElementById('fD1'), fD2 = d.getElementById('fD2');
  OBRAS_H.forEach(function (o) {
    o.e = new Image(); o.e.src = 'img/h/' + o.n + '-e.webp';
    o.d = new Image(); o.d.src = 'img/h/' + o.n + '-d.webp';
  });
  function pronto(o) {
    var p = [o.e, o.d].map(function (im) { return im.decode ? im.decode().catch(function () {}) : Promise.resolve(); });
    return Promise.race([Promise.all(p), new Promise(function (ok) { setTimeout(ok, 1500); })]);
  }
  function montar(o) {
    hE.src = o.e.src; hE.alt = o.ae; hD.src = o.d.src; hD.alt = o.ad;
    fE1.textContent = o.etapa; fE2.textContent = o.desc; fD1.textContent = o.tit; fD2.textContent = o.tipo;
  }

  var trocando = false;
  function proximo() {
    if (trocando) return; trocando = true;
    var o = OBRAS_H[(pos + 1) % N];
    pronto(o).then(function () {
      mesa.classList.add('fora'); fichas.classList.add('troca');
      setTimeout(function () {
        pos = (pos + 1) % N; montar(o);
        requestAnimationFrame(function () { mesa.classList.remove('fora'); fichas.classList.remove('troca'); });
        setTimeout(function () { trocando = false; }, reduz ? 0 : 900);
      }, reduz ? 0 : 400);
    });
  }

  /* entrada: as duas folhas descem assim que as fotos estão prontas */
  requestAnimationFrame(function () { setTimeout(function () { hero.classList.add('pronto'); }, 30); });
  Promise.race([pronto(OBRAS_H[0]), new Promise(function (ok) { setTimeout(ok, 600); })]).then(function () {
    requestAnimationFrame(function () { mesa.classList.remove('fora'); });
  });

  var relogio, vis = true;
  function tocar() { clearInterval(relogio); if (reduz) return; relogio = setInterval(function () { if (!vis || d.hidden) return; proximo(); }, CICLO); }
  new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(mesa);
  mesa.addEventListener('click', function () { proximo(); tocar(); });
  mesa.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); proximo(); tocar(); } });
  setTimeout(tocar, 1400);

  /* ---------- topo e gaveta ---------- */
  var topo = d.getElementById('topo'), gav = d.getElementById('gaveta'), burger = d.getElementById('burger');
  function rolar() { topo.classList.toggle('solido', scrollY > 30); }
  addEventListener('scroll', rolar, { passive: true }); rolar();
  function gaveta(a) { gav.hidden = !a; burger.setAttribute('aria-expanded', a); burger.setAttribute('aria-label', a ? 'Fechar menu' : 'Abrir menu'); d.body.style.overflow = a ? 'hidden' : ''; }
  burger.addEventListener('click', function () { gaveta(gav.hidden); });
  gav.addEventListener('click', function (e) { if (e.target.closest('a')) gaveta(false); });

  /* ---------- entrada ao rolar ---------- */
  var io = new IntersectionObserver(function (es) {
    var meio = innerWidth / 2; es.forEach(function (e) { if (!e.isIntersecting) return; var r = e.boundingClientRect, dist = Math.abs(r.left + r.width / 2 - meio) / meio; e.target.style.transitionDelay = Math.round(Math.min(1, dist) * 240) + 'ms'; e.target.classList.add('vis'); io.unobserve(e.target); });
  }, { rootMargin: '0px 0px -6% 0px' });
  function observar() { d.querySelectorAll('.rev:not(.vis),.item:not(.vis)').forEach(function (el) { io.observe(el); }); }

  /* ---------- portfólio ---------- */
  var grade = d.getElementById('grade'), mais = d.getElementById('mais'), filtro = 'todos';
  var passoN = matchMedia('(max-width:640px)').matches ? 12 : 24, limite = passoN;
  OBRAS.forEach(function (p, i) {
    var f = d.createElement('figure'); f.className = 'item'; f.tabIndex = 0; f.dataset.i = i;
    f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Ampliar: ' + p.t);
    f.innerHTML = '<div class="fr"><img src="img/p/' + p.c + '.webp" alt="' + p.t + ', tatuagem de Ferna Tatua" width="720" height="900"></div>';
    grade.appendChild(f);
  });
  var itens = [].slice.call(grade.children);
  function visiveis() { return itens.filter(function (el) { return filtro === 'todos' || OBRAS[el.dataset.i].f === filtro; }); }
  function aplicar() {
    var v = visiveis();
    itens.forEach(function (el) { el.classList.add('sai'); });
    v.forEach(function (el, k) { if (k < limite) el.classList.remove('sai'); });
    mais.hidden = v.length <= limite;
    observar();
  }
  aplicar(); observar();
  mais.addEventListener('click', function () { limite += passoN; aplicar(); });

  /* lightbox */
  var lb = d.getElementById('lb'), lbImg = d.getElementById('lbImg'), lbCap = d.getElementById('lbCap'), at = 0, lista = [];
  function abrirLb(i) { lista = visiveis().map(function (el) { return +el.dataset.i; }); at = Math.max(0, lista.indexOf(i)); mostrar(); lb.hidden = false; d.body.style.overflow = 'hidden'; }
  function mostrar() { var p = OBRAS[lista[at]]; lbImg.src = 'img/g/' + p.c + '.webp'; lbImg.alt = p.t + ', tatuagem de Ferna Tatua'; lbCap.textContent = p.t; }
  function passo(n) { at = (at + n + lista.length) % lista.length; mostrar(); }
  function fechar() { lb.hidden = true; d.body.style.overflow = ''; }
  grade.addEventListener('click', function (e) { var f = e.target.closest('.item'); if (f) abrirLb(+f.dataset.i); });
  grade.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var f = e.target.closest('.item'); if (f) { e.preventDefault(); abrirLb(+f.dataset.i); } } });
  d.getElementById('lbX').onclick = fechar;
  d.getElementById('lbP').onclick = function () { passo(-1); };
  d.getElementById('lbS').onclick = function () { passo(1); };
  lb.addEventListener('click', function (e) { if (e.target === lb) fechar(); });
  addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') fechar(); if (e.key === 'ArrowLeft') passo(-1); if (e.key === 'ArrowRight') passo(1);
  });
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 45) passo(dx < 0 ? 1 : -1); tx = null; });

  /* "Quero uma assim": preenche a ideia e leva ao formulário */
  var form = d.getElementById('form'), erro = d.getElementById('erro'), ideia = d.getElementById('ideia');
  d.getElementById('lbQuero').addEventListener('click', function () {
    var p = OBRAS[lista[at]];
    ideia.value = 'Quero uma tatuagem parecida com "' + p.t + '", que vi no seu portfólio. ';
    var mapa = {"fan": "Fantasia colorida", "trad": "Tradicional", "pet": "Pet", "cob": "Ainda não sei"};
    var r = form.querySelector('input[name=estilo][value="' + mapa[p.f] + '"]'); if (r) r.checked = true;
    fechar();
    form.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { form.nome.focus({ preventScroll: true }); }, 700);
  });

  d.querySelectorAll('[data-quero]').forEach(function (b) {
    b.addEventListener('click', function () {
      ideia.value = b.getAttribute('data-quero') + ' ';
      var v = b.getAttribute('data-estilo'); if (v) { var r = form.querySelector('input[name=estilo][value="' + v + '"]'); if (r) r.checked = true; }
      form.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
      setTimeout(function () { form.nome.focus({ preventScroll: true }); }, 700);
    });
  });

  /* ---------- pedido pelo WhatsApp ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form), nome = (f.get('nome') || '').trim();
    if (!nome) { erro.hidden = false; form.nome.focus(); return; }
    erro.hidden = true;
    var l = ['Olá, Ferna! Sou *' + nome + '* e quero um orçamento.', '',
      '*Estilo:* ' + f.get('estilo'),
      '*Cobertura:* ' + f.get('cob'),
      '*Local:* ' + ((f.get('local') || '').trim() || 'a definir'),
      '*Tamanho:* ' + f.get('tamanho'),
      '*Disponibilidade:* ' + f.get('quando')];
    var txt = (f.get('ideia') || '').trim();
    if (txt) l.push('', '*Ideia:* ' + txt);
    l.push('', '(pedido enviado pelo site)');
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(l.join('\n')), '_blank', 'noopener');
  });
})();
