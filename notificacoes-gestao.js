/**
 * Central de avisos da gestão IBN (fase 1)
 * Tipos: novo_cadastro | alteracao_cadastro | pendente_alocacao
 */
(function (global) {
  'use strict';

  var KEY = 'ibn_notificacoes_gestao';

  var TIPOS = {
    novo_cadastro: { cor: 'bg-orange-500', label: 'Novo cadastro', icone: 'fa-user-plus' },
    alteracao_cadastro: { cor: 'bg-red-600', label: 'Alteração de cadastro', icone: 'fa-pencil' },
    pendente_alocacao: { cor: 'bg-yellow-500', label: 'Pendente alocação', icone: 'fa-map-marker' }
  };

  function ler() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); }
    catch (e) { return []; }
  }

  function salvar(lista) {
    localStorage.setItem(KEY, JSON.stringify(lista.slice(0, 200)));
    atualizarBadge();
  }

  function naoLidas() {
    return ler().filter(function (x) { return !x.lida; }).length;
  }

  function atualizarBadge() {
    var n = naoLidas();
    document.querySelectorAll('[data-notif-badge]').forEach(function (el) {
      if (n > 0) {
        el.textContent = n > 99 ? '99+' : String(n);
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    });
    try {
      if (window.IBNPush) IBNPush.setBadge(n);
    } catch (e) {}
  }

  function add(tipo, titulo, detalhe, meta) {
    if (!TIPOS[tipo]) tipo = 'novo_cadastro';
    var lista = ler();
    var item = {
      id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6),
      tipo: tipo,
      titulo: titulo || TIPOS[tipo].label,
      detalhe: detalhe || '',
      meta: meta || {},
      lida: false,
      em: new Date().toISOString()
    };
    lista.unshift(item);
    salvar(lista);

    try {
      if (window.IBNPush) {
        var nBadge = lista.filter(function (x) { return !x.lida; }).length;
        IBNPush.setBadge(nBadge);
        IBNPush.enfileirar({
          destino: 'gestao',
          titulo: item.titulo,
          body: item.detalhe || TIPOS[item.tipo].label,
          url: './gestao-membros.html',
          tipo: item.tipo,
          id: item.id,
          badge: nBadge
        });
      }
    } catch (e) {}
    return item;
  }

  function marcarLida(id) {
    var lista = ler().map(function (x) {
      if (String(x.id) === String(id)) x.lida = true;
      return x;
    });
    salvar(lista);
  }

  function marcarTodasLidas() {
    var lista = ler().map(function (x) { x.lida = true; return x; });
    salvar(lista);
  }

  function limparTodas() {
    salvar([]);
  }

  function renderLista(containerId) {
    var el = document.getElementById(containerId);
    if (!el) return;
    var lista = ler();
    if (!lista.length) {
      el.innerHTML = '<p class="text-sm text-gray-400 p-3">Nenhum aviso ainda.</p>';
      return;
    }
    el.innerHTML = lista.slice(0, 40).map(function (n) {
      var t = TIPOS[n.tipo] || TIPOS.novo_cadastro;
      var op = n.lida ? 'opacity-50' : '';
      var quando = '';
      try {
        quando = new Date(n.em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
      } catch (e) {}
      return (
        '<button type="button" data-nid="' + n.id + '" class="w-full text-left px-3 py-2 hover:bg-gray-50 flex gap-2 items-start ' + op + '">' +
        '<span class="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ' + t.cor + '"></span>' +
        '<span class="min-w-0 flex-1">' +
        '<span class="block text-sm font-semibold text-primary truncate">' + (n.titulo || '') + '</span>' +
        '<span class="block text-xs text-gray-500 truncate">' + (n.detalhe || '') + '</span>' +
        '<span class="block text-[10px] text-gray-400 mt-0.5">' + quando + ' · ' + t.label + '</span>' +
        '</span></button>'
      );
    }).join('');

    el.querySelectorAll('[data-nid]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-nid');
        marcarLida(id);
        renderLista(containerId);
        try {
          var item = ler().find(function (x) { return String(x.id) === String(id); });
          if (item && item.meta && item.meta.membroId) {
            location.href = 'gestao-membros.html#membro-' + item.meta.membroId;
          } else {
            location.href = 'gestao-membros.html';
          }
        } catch (e) {
          location.href = 'gestao-membros.html';
        }
      });
    });
  }

  /** Gera avisos a partir dos membros locais (pendentes / alterações) */
  function syncDeMembros() {
    var membros = [];
    try {
      if (typeof lerMembros === 'function') membros = lerMembros() || [];
      else membros = JSON.parse(localStorage.getItem('ibn_membros') || '[]');
    } catch (e) { membros = []; }

    var existentes = ler();

    membros.forEach(function (m) {
      if (!m || !m.id) return;
      var st = String(m.status || '').toLowerCase();
      if (st === 'pendente' || st === 'aguardando') {
        var ja = existentes.some(function (n) {
          return n.tipo === 'novo_cadastro' && n.meta && String(n.meta.membroId) === String(m.id) && !n.lida;
        });
        if (!ja) {
          add('novo_cadastro', 'Novo cadastro: ' + (m.nome || 'Membro'),
            (m.telefone || '') + (m.email ? ' · ' + m.email : ''),
            { membroId: m.id });
        }
      }
      try {
        var alt = m.alteracoesPendentesGestao;
        if (alt && Array.isArray(alt.resumo) && alt.resumo.length) {
          var jaA = existentes.some(function (n) {
            return n.tipo === 'alteracao_cadastro' && n.meta && String(n.meta.membroId) === String(m.id) && !n.lida;
          });
          if (!jaA) {
            add('alteracao_cadastro', 'Alteração: ' + (m.nome || 'Membro'),
              alt.resumo.slice(0, 3).join(' · '),
              { membroId: m.id });
          }
        }
      } catch (e2) {}
    });
  }

  global.NotifGestao = {
    TIPOS: TIPOS,
    add: add,
    ler: ler,
    marcarLida: marcarLida,
    marcarTodasLidas: marcarTodasLidas,
    limparTodas: limparTodas,
    naoLidas: naoLidas,
    renderLista: renderLista,
    atualizarBadge: atualizarBadge,
    syncDeMembros: syncDeMembros
  };

  document.addEventListener('DOMContentLoaded', function () {
    try { syncDeMembros(); } catch (e) {}
    try { atualizarBadge(); } catch (e2) {}
  });
})(window);
