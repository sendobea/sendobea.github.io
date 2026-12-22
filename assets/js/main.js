/* BE.CREARE — Portfólio da Paula Beatriz
   Três comportamentos: tema claro/escuro, entrada dos blocos ao rolar
   e filtro de projetos. */

(function () {
  'use strict';

  /* --------------------------------------------- tema claro / escuro --- */
  var botaoTema = document.getElementById('themeToggle');

  function temaAtual() {
    return document.documentElement.getAttribute('data-theme') || 'claro';
  }

  function aplicarTema(tema) {
    if (tema === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    try { localStorage.setItem('tema', tema); } catch (e) {}
  }

  if (botaoTema) {
    botaoTema.addEventListener('click', function () {
      aplicarTema(temaAtual() === 'dark' ? 'claro' : 'dark');
    });
  }

  /* ---------------------------------------------- entrada dos blocos ---
     Tudo que tem a classe .reveal no HTML entra deslizando quando aparece
     na tela. A animação em si está no CSS (bloco "movimento"); aqui só
     marcamos o elemento com .is-visible na hora certa. */

  var paradinho = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var blocos = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if (paradinho || !('IntersectionObserver' in window)) {
    // sem animação: mostra tudo de uma vez
    blocos.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var observador = new IntersectionObserver(function (entradas) {
      // os que entram juntos aparecem em cascata, um logo depois do outro
      var contador = 0;
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        var el = entrada.target;
        el.style.transitionDelay = Math.min(contador * 80, 320) + 'ms';
        el.classList.add('is-visible');
        contador++;
        observador.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    blocos.forEach(function (el) { observador.observe(el); });

    // o topo da página aparece já na abertura, sem esperar rolagem
    requestAnimationFrame(function () {
      document.querySelectorAll('.hero .reveal').forEach(function (el, i) {
        el.style.transitionDelay = (i * 120) + 'ms';
        el.classList.add('is-visible');
      });
    });
  }

  /* ------------------------------------------- filtro de projetos --- */
  var filtros = document.getElementById('filters');
  var grade = document.getElementById('projectsGrid');
  var aviso = document.getElementById('emptyNote');

  if (filtros && grade) {
    filtros.addEventListener('click', function (e) {
      var botao = e.target.closest('.filtro');
      if (!botao) return;

      var tipo = botao.dataset.filter;

      filtros.querySelectorAll('.filtro').forEach(function (b) {
        b.classList.toggle('ativo', b === botao);
      });

      var visiveis = 0;
      grade.querySelectorAll('.projeto').forEach(function (card) {
        // um card pode ter mais de uma categoria: data-cat="posts marcas"
        var cats = (card.dataset.cat || '').split(/\s+/);
        var mostrar = tipo === 'todos' || cats.indexOf(tipo) !== -1;
        card.hidden = !mostrar;
        if (mostrar) {
          // reaparece com o mesmo deslize, em cascata
          if (!paradinho) {
            card.classList.remove('is-visible');
            card.style.transitionDelay = Math.min(visiveis * 50, 250) + 'ms';
            requestAnimationFrame(function () { card.classList.add('is-visible'); });
          }
          visiveis++;
        }
      });

      if (aviso) aviso.hidden = visiveis > 0;
    });
  }

  /* ------------------------------------------------------- galeria ---
     Clicar num card abre as peças daquele cliente. As imagens já estão no
     HTML, dentro de .projeto__pecas (escondido); aqui a gente só copia
     para dentro do <dialog>. Assim a galeria se edita no HTML, sem mexer
     aqui no JavaScript. */

  var galeria = document.getElementById('galeria');

  if (galeria) {
    var gTitulo = galeria.querySelector('.galeria__titulo h3');
    var gTexto  = galeria.querySelector('.galeria__titulo p');
    var gGrade  = galeria.querySelector('.galeria__grade');

    // Dois donos: os cards de projetos.html (.projeto) e as pecas em
    // destaque da home (.mostra__item). A moldura e a mesma; so mudam os
    // nomes das classes de onde vem o titulo, o texto e as figuras.
    document.querySelectorAll('button.projeto__abrir, button.mostra__abrir')
            .forEach(function (botao) {
      botao.addEventListener('click', function () {
        var card  = botao.closest('.projeto, .mostra__item');
        if (!card) return;
        var pecas = card.querySelector('.projeto__pecas, .mostra__pecas');
        if (!pecas) return;

        gTitulo.textContent = card.querySelector('.projeto__h, .mostra__h').textContent;
        gTexto.textContent  = card.querySelector('.projeto__d, .mostra__d').textContent;
        gGrade.replaceChildren();
        Array.prototype.forEach.call(pecas.children, function (fig) {
          gGrade.appendChild(fig.cloneNode(true));
        });

        galeria.showModal();
      });
    });

    galeria.querySelector('.galeria__fechar')
           .addEventListener('click', function () { galeria.close(); });

    // clicar no fundo escuro, fora da caixa, também fecha
    galeria.addEventListener('click', function (e) {
      if (e.target === galeria) galeria.close();
    });

    // Ao fechar, só para o vídeo. Esvaziar aqui dava problema: o evento
    // 'close' chega depois do clique seguinte, entao apagava a galeria que
    // acabara de abrir. Quem limpa e a abertura, logo acima.
    galeria.addEventListener('close', function () {
      gGrade.querySelectorAll('video').forEach(function (v) { v.pause(); });
    });
  }

  /* ------------------------------------------------- ano no rodapé --- */
  document.querySelectorAll('.ano').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
