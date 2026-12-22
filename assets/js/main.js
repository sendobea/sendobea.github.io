/* BE.CREARE — Portfólio da Paula Beatriz
   Tema claro/escuro, entrada dos blocos ao rolar, filtro de projetos,
   galeria (com endereço próprio por projeto), imagem inteira e copiar e-mail. */

(function () {
  'use strict';

  /* ------------------------------------------------ endereço limpo ---
     No ar, o GitHub abre portfolio.html também como /portfolio. Aqui os links
     e a barra de endereço perdem o ".html". No computador, abrindo o arquivo
     com dois cliques, o ".html" é necessário e fica como está. */
  if (/\.github\.io$/.test(location.hostname)) {
    var semHtml = function (u) { return u.replace(/^(\/?)(portfolio|projetos)\.html(?=$|[?#])/, '$1$2'); };
    document.querySelectorAll('a[href]').forEach(function (a) {
      a.setAttribute('href', semHtml(a.getAttribute('href')));
    });
    var limpo = semHtml(location.pathname);
    if (limpo !== location.pathname) history.replaceState(history.state, '', limpo + location.search + location.hash);
  }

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

  /* ------------------------------------------------ nova tentativa ---
     Internet de celular oscila. Se uma imagem falhar, o site tenta de novo
     sozinho até 3 vezes, e outra vez quando a conexão voltar. */
  var falhou = function (img) { return img.getAttribute('src') && img.complete && !img.naturalWidth; };

  function tentarDeNovo(img) {
    var vez = +(img.dataset.vez || 0) + 1;
    var src = img.getAttribute('src');
    if (!src || vez > 3) return;
    img.dataset.vez = vez;
    setTimeout(function () {
      if (img.getAttribute('src') !== src) return;   // já trocaram a imagem
      var limpo = src.replace(/[?&]vez=\d+$/, '');
      img.src = limpo + (limpo.indexOf('?') < 0 ? '?' : '&') + 'vez=' + vez;
    }, 700 * vez);
  }

  document.addEventListener('error', function (e) {
    if (e.target.tagName === 'IMG') tentarDeNovo(e.target);
  }, true);
  document.querySelectorAll('img').forEach(function (img) { if (falhou(img)) tentarDeNovo(img); });
  window.addEventListener('online', function () {
    document.querySelectorAll('img').forEach(function (img) {
      if (falhou(img)) { img.dataset.vez = 0; tentarDeNovo(img); }
    });
  });

  /* ---------------------------------------------- entrada dos blocos ---
     Tudo que tem a classe .reveal no HTML entra deslizando quando aparece
     na tela. A animação em si está no CSS (bloco "movimento"); aqui só
     marcamos o elemento com .is-visible na hora certa. */

  var paradinho = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var celular = window.matchMedia('(max-width: 720px)').matches;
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
        // sem isto o atraso da entrada ficava valendo tambem para o hover
        setTimeout(function () { el.style.transitionDelay = ''; }, 1000);
        contador++;
        observador.unobserve(el);
      });
    }, celular
      // no celular o dedo rola rápido: o bloco se prepara antes de entrar na tela
      ? { threshold: 0, rootMargin: '0px 0px 35% 0px' }
      : { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    blocos.forEach(function (el) { observador.observe(el); });

    // o topo da página aparece já na abertura, sem esperar rolagem
    requestAnimationFrame(function () {
      document.querySelectorAll('.hero .reveal').forEach(function (el, i) {
        el.style.transitionDelay = (i * 120) + 'ms';
        el.classList.add('is-visible');
      });
    });
  }

  /* ------------------------------------------- filtro de projetos ---
     Vale para as duas grades: clientes e conceituais. O tipo escolhido vai
     para o endereço (projetos.html?filtro=marcas), então dá para mandar um
     link já filtrado. */
  var filtros = document.getElementById('filters');
  var grades = Array.prototype.slice.call(document.querySelectorAll('.grade'));
  var vazio = document.getElementById('emptyNote');
  var avisoFiltro = document.getElementById('filtroAviso');

  function doTipo(card, tipo) {
    // um card pode ter mais de uma categoria: data-cat="posts marcas"
    return tipo === 'todos' || (card.dataset.cat || '').split(/\s+/).indexOf(tipo) !== -1;
  }

  function filtrar(botao) {
    var tipo = botao.dataset.filter;
    var total = 0;

    filtros.querySelectorAll('.filtro').forEach(function (b) {
      b.classList.toggle('ativo', b === botao);
      b.setAttribute('aria-pressed', String(b === botao));
    });

    grades.forEach(function (grade) {
      var naGrade = 0;
      grade.classList.toggle('grade--filtrada', tipo !== 'todos');
      grade.querySelectorAll('.projeto').forEach(function (card) {
        card.hidden = !doTipo(card, tipo);
        if (card.hidden) return;
        naGrade++;
        card.classList.add('is-visible');
      });
      total += naGrade;
      // a seção de conceituais some inteira se não tiver nada daquele tipo
      if (grade.id !== 'projectsGrid') grade.closest('.secao').hidden = naGrade === 0;
    });

    if (vazio) vazio.hidden = total > 0;
    return total;
  }

  if (filtros) {
    filtros.querySelectorAll('.filtro').forEach(function (b) {
      var n = document.querySelectorAll('.grade .projeto').length;
      if (b.dataset.filter !== 'todos') {
        n = Array.prototype.filter.call(document.querySelectorAll('.grade .projeto'), function (c) {
          return doTipo(c, b.dataset.filter);
        }).length;
      }
      var conta = document.createElement('small');
      conta.textContent = n;
      b.appendChild(conta);
    });

    filtros.addEventListener('click', function (e) {
      var botao = e.target.closest('.filtro');
      if (!botao) return;
      var total = filtrar(botao);
      if (avisoFiltro) avisoFiltro.textContent = total + (total === 1 ? ' projeto' : ' projetos');
      var tipo = botao.dataset.filter;
      history.replaceState(history.state, '', location.pathname + (tipo === 'todos' ? '' : '?filtro=' + tipo));
    });

    var pedido = new URLSearchParams(location.search).get('filtro');
    filtros.querySelectorAll('.filtro').forEach(function (b) {
      if (b.dataset.filter === pedido) filtrar(b);
    });
  }

  /* ------------------------------------------------------- galeria ---
     Clicar num card abre as peças daquele cliente. As imagens já estão no
     HTML, dentro de .projeto__pecas (escondido); aqui a gente só copia
     para dentro do <dialog>. Assim a galeria se edita no HTML, sem mexer
     aqui no JavaScript.

     Dois donos: os cards de projetos.html (.projeto) e as peças em destaque
     da home (.mostra__item). A moldura é a mesma.

     Card com id tem endereço: projetos.html#tilinda abre direto. E o botão
     "voltar" do celular fecha a galeria em vez de sair da página. */

  /* Vídeo com data-play: em vez dos controles, a capa aparece com um botão de
     play grande. Clicou, o botão some e o vídeo toca ali mesmo, com os
     controles. Sem JavaScript, ficam os controles normais do navegador. */
  var porPlay = function (raiz) {
    raiz.querySelectorAll('video[data-play]').forEach(function (video) {
      var caixa = document.createElement('div');
      caixa.className = 'tocar';
      video.replaceWith(caixa);
      caixa.appendChild(video);
      video.controls = false;

      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tocar__botao';
      b.setAttribute('aria-label', 'Reproduzir: ' + (video.getAttribute('aria-label') || 'vídeo'));
      b.innerHTML = '<svg viewBox="0 0 68 48" aria-hidden="true"><rect width="68" height="48" rx="14"/><path d="M27 14v20l18-10z"/></svg>';
      b.addEventListener('click', function () {
        b.remove();
        video.controls = true;
        video.focus();
        var tocando = video.play();
        if (tocando) tocando.catch(function () {});
      });
      caixa.appendChild(b);
    });
  };

  document.querySelectorAll('.caso').forEach(porPlay);

  var galeria = document.getElementById('galeria');

  if (galeria) {
    var gTitulo = galeria.querySelector('.galeria__titulo h3');
    var gTexto  = galeria.querySelector('.galeria__titulo p');
    var gGrade  = galeria.querySelector('.galeria__grade');
    var lupa    = criarLupa();

    var gPe = document.createElement('div');
    gPe.className = 'galeria__pe';
    galeria.appendChild(gPe);

    var pecasDe = function (card) { return card.querySelector('.projeto__pecas, .mostra__pecas'); };

    var montar = function (card) {
      gTitulo.textContent = card.querySelector('.projeto__h, .mostra__h').textContent;
      gTexto.textContent  = card.querySelector('.projeto__d, .mostra__d').textContent;
      gGrade.replaceChildren();
      Array.prototype.forEach.call(pecasDe(card).children, function (fig) {
        gGrade.appendChild(fig.cloneNode(true));
      });

      porPlay(gGrade);

      // cada imagem vira um botão que abre a peça inteira
      var imagens = Array.prototype.slice.call(gGrade.querySelectorAll('figure > img'));
      imagens.forEach(function (img, i) {
        // abriu o projeto, então vai ver as peças: baixa já, sem esperar a rolagem
        // (as duas primeiras na frente, que são as que ela vê ao abrir)
        img.fetchPriority = i < 2 ? 'high' : 'low';
        img.loading = 'eager';
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'peca__abrir';
        b.setAttribute('aria-label', 'Ampliar: ' + img.alt);
        img.replaceWith(b);
        b.appendChild(img);
        b.addEventListener('click', function () { lupa(imagens, i); });
      });

      // "próximo projeto", só na página de projetos e só entre os visíveis
      gPe.replaceChildren();
      if (card.id) {
        var irmaos = Array.prototype.filter.call(document.querySelectorAll('.projeto[id]'), function (c) {
          return !c.hidden && !c.closest('[hidden]') && pecasDe(c);
        });
        var prox = irmaos[(irmaos.indexOf(card) + 1) % irmaos.length];
        if (prox && prox !== card) {
          var bp = document.createElement('button');
          bp.type = 'button';
          bp.className = 'btn btn--vazado';
          bp.textContent = 'Próximo: ' + prox.querySelector('.projeto__h').textContent;
          bp.addEventListener('click', function () {
            history.replaceState(history.state, '', location.pathname + location.search + '#' + prox.id);
            montar(prox);
            galeria.querySelector('.galeria__fechar').focus();
          });
          gPe.appendChild(bp);
        }
      }
      if (!galeria.open) galeria.showModal();
      galeria.scrollTop = 0;
    };

    document.querySelectorAll('button.projeto__abrir, button.mostra__abrir').forEach(function (botao) {
      var card = botao.closest('.projeto, .mostra__item');
      if (!card || !pecasDe(card)) return;
      botao.addEventListener('click', function () {
        history.pushState({ galeria: true }, '',
          card.id ? location.pathname + location.search + '#' + card.id : location.href);
        montar(card);
      });
    });

    var doEndereco = function () {
      var card = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
      return card && card.matches('.projeto') && pecasDe(card) ? card : null;
    };

    galeria.querySelector('.galeria__fechar')
           .addEventListener('click', function () { galeria.close(); });

    // clicar no fundo escuro, fora da caixa, também fecha
    galeria.addEventListener('click', function (e) {
      if (e.target === galeria) galeria.close();
    });

    // Ao fechar, só para o vídeo e arruma o endereço. Esvaziar aqui dava
    // problema: o evento 'close' chega depois do clique seguinte, entao
    // apagava a galeria que acabara de abrir. Quem limpa e a abertura.
    galeria.addEventListener('close', function () {
      gGrade.querySelectorAll('video').forEach(function (v) { v.pause(); });
      if (history.state && history.state.galeria) history.back();
      else if (doEndereco()) history.replaceState(null, '', location.pathname + location.search);
    });

    // voltar / avançar do navegador
    window.addEventListener('popstate', function () {
      var card = doEndereco();
      if (card) montar(card);
      else {
        document.querySelectorAll('dialog[open]').forEach(function (d) { d.close(); });
      }
    });

    // chegou por um link como projetos.html#rd-station
    if (doEndereco()) montar(doEndereco());
  }

  /* ------------------------------------------------ imagem inteira ---
     Devolve uma função: lupa(imagens, qual). A moldura é criada aqui para
     não ter que repetir o mesmo HTML nas duas páginas. */
  function criarLupa() {
    var d = document.createElement('dialog');
    d.className = 'lupa';
    d.setAttribute('aria-label', 'Peça ampliada');
    d.innerHTML =
      '<div class="lupa__palco"><img alt=""></div>' +
      '<p class="lupa__espera" role="status"></p>' +
      '<div class="lupa__pe" aria-live="polite"><p class="lupa__leg"></p><p class="lupa__conta"></p></div>' +
      '<button class="lupa__btn lupa__btn--antes" type="button" aria-label="Peça anterior">&#8592;</button>' +
      '<button class="lupa__btn lupa__btn--depois" type="button" aria-label="Próxima peça">&#8594;</button>' +
      '<button class="lupa__btn lupa__btn--fechar" type="button" aria-label="Fechar a imagem">&times;</button>';
    document.body.appendChild(d);

    var palco = d.querySelector('.lupa__palco');
    var antes = d.querySelector('.lupa__btn--antes');
    var depois = d.querySelector('.lupa__btn--depois');
    var foto = palco.querySelector('img');
    var espera = d.querySelector('.lupa__espera');
    var lista = [], atual = 0;
    var pedido = 0;   // muda a cada troca: o que chegar atrasado é ignorado

    // Mostra na hora a versão pequena, que a galeria já baixou, e troca pela
    // grande quando ela chegar. Se nem a pequena chegou, aparece "Carregando…".
    // Antes ficava na tela a peça anterior, com a legenda da nova.
    function mostrar(i) {
      atual = (i + lista.length) % lista.length;
      var img = lista[atual];
      var leg = img.closest('figure').querySelector('figcaption');
      var este = ++pedido;
      var src = img.getAttribute('src').replace(/[?&]vez=\d+$/, '');
      var larg = +img.getAttribute('width'), alt = +img.getAttribute('height');
      var previa = img.complete && img.naturalWidth > 0;

      palco.classList.remove('is-grande');
      palco.scrollTo(0, 0);
      foto.alt = img.alt;
      foto.width = larg;
      foto.height = alt;
      d.classList.toggle('is-esperando', !previa);
      espera.textContent = previa ? '' : 'Carregando…';
      if (previa) {
        // a pequena ocupa o mesmo espaço que a grande vai ocupar
        var est = getComputedStyle(palco);
        var cabe = Math.min(1,
          (palco.clientWidth - parseFloat(est.paddingLeft) - parseFloat(est.paddingRight)) / larg,
          (palco.clientHeight - parseFloat(est.paddingTop) - parseFloat(est.paddingBottom)) / alt);
        foto.style.width = larg * cabe + 'px';
        foto.style.height = alt * cabe + 'px';
        foto.src = img.currentSrc || src;
      }

      var baixar = function (vez) {
        var grande = new Image();
        grande.onload = function () {
          if (este !== pedido) return;
          foto.src = grande.src;
          foto.style.width = foto.style.height = 'auto';
          d.classList.remove('is-esperando');
          espera.textContent = '';
          // adianta as vizinhas, para as setas responderem na hora
          [atual + 1, atual - 1].forEach(function (n) {
            new Image().src = lista[(n + lista.length) % lista.length].getAttribute('src');
          });
        };
        grande.onerror = function () {
          if (este !== pedido) return;
          if (vez < 3) setTimeout(function () { if (este === pedido) baixar(vez + 1); }, 700 * (vez + 1));
          else if (!previa) espera.textContent = 'A imagem não carregou. Confira a internet e tente de novo.';
        };
        grande.src = vez ? src + (src.indexOf('?') < 0 ? '?' : '&') + 'vez=' + vez : src;
      };
      baixar(0);

      d.querySelector('.lupa__leg').textContent = leg ? leg.textContent : img.alt;
      d.querySelector('.lupa__conta').textContent = lista.length > 1 ? (atual + 1) + ' de ' + lista.length : '';
      antes.hidden = depois.hidden = lista.length < 2;
    }

    antes.addEventListener('click', function () { mostrar(atual - 1); });
    depois.addEventListener('click', function () { mostrar(atual + 1); });
    d.querySelector('.lupa__btn--fechar').addEventListener('click', function () { d.close(); });
    palco.addEventListener('click', function (e) {
      if (e.target === foto) palco.classList.toggle('is-grande');
      else d.close();
    });
    d.addEventListener('keydown', function (e) {
      if (lista.length < 2 || palco.classList.contains('is-grande')) return;
      if (e.key === 'ArrowLeft') mostrar(atual - 1);
      if (e.key === 'ArrowRight') mostrar(atual + 1);
    });

    // deslizar o dedo para o lado, menos quando a imagem está ampliada
    var x0 = null, y0 = 0;
    palco.addEventListener('touchstart', function (e) {
      x0 = e.touches.length === 1 && !palco.classList.contains('is-grande') ? e.touches[0].clientX : null;
      y0 = e.touches[0].clientY;
    }, { passive: true });
    palco.addEventListener('touchend', function (e) {
      if (x0 === null || lista.length < 2) return;
      var dx = e.changedTouches[0].clientX - x0;
      var dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) mostrar(atual + (dx < 0 ? 1 : -1));
      x0 = null;
    });

    return function (imagens, i) {
      lista = imagens;
      d.showModal();   // abre antes: mostrar() mede o espaço disponível
      mostrar(i);
    };
  }

  /* ------------------------------------------------- copiar e-mail ---
     Para quem não tem programa de e-mail no computador. O botão nasce
     escondido e só aparece se o navegador souber copiar. */
  document.querySelectorAll('[data-copiar]').forEach(function (b) {
    if (!navigator.clipboard) return;
    b.hidden = false;
    var texto = b.querySelector('span');
    var original = texto.textContent;
    b.addEventListener('click', function () {
      navigator.clipboard.writeText(b.dataset.copiar).then(function () {
        texto.textContent = 'Copiado!';
      }, function () {
        texto.textContent = 'Não deu para copiar';
      }).then(function () {
        setTimeout(function () { texto.textContent = original; }, 2000);
      });
    });
  });

  /* ------------------------------------------------- ano no rodapé --- */
  document.querySelectorAll('.ano').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
