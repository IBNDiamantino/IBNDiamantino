/**
 * IBN Diamantino — Push + Badge (fase 1: gestão)
 * - Permissão de notificação + notificação local
 * - Badge no ícone (PWA / Android / alguns desktop)
 * - Token FCM no Firestore (se VAPID configurada)
 * - Fila pushFila (envio remoto exige Cloud Function depois)
 *
 * Firebase Console → Project Settings → Cloud Messaging → Web Push certificates
 * Cole a chave pública em IBN_PUSH_VAPID_KEY
 */
(function (global) {
  'use strict';

  var IBN_PUSH_VAPID_KEY = ''; // cole a VAPID pública aqui quando tiver

  var ROLE_GESTAO = 'gestao';
  var COL_TOKENS = 'pushTokens';
  var COL_FILA = 'pushFila';

  function isStandalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      (window.navigator.standalone === true);
  }

  function canNotify() {
    return typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator;
  }

  function deviceId() {
    try {
      var k = 'ibn_device_id';
      var id = localStorage.getItem(k);
      if (!id) {
        id = 'd_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
        localStorage.setItem(k, id);
      }
      return id;
    } catch (e) {
      return 'd_anon';
    }
  }

  function setIconBadge(n) {
    n = Math.max(0, Number(n) || 0);
    try {
      if (navigator.setAppBadge) {
        if (n > 0) navigator.setAppBadge(n);
        else if (navigator.clearAppBadge) navigator.clearAppBadge();
      }
    } catch (e) {}
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      try {
        navigator.serviceWorker.controller.postMessage({ type: 'SET_BADGE', count: n });
      } catch (e2) {}
    }
  }

  function clearIconBadge() {
    setIconBadge(0);
  }

  function notifyLocal(title, body, opts) {
    opts = opts || {};
    if (!canNotify()) return Promise.resolve(false);
    if (Notification.permission !== 'granted') return Promise.resolve(false);

    var options = {
      body: body || '',
      icon: opts.icon || './icon-192.png',
      badge: './icon-192.png',
      tag: opts.tag || ('ibn-' + Date.now()),
      renotify: true,
      data: { url: opts.url || './adminpainel.html', id: opts.id || '' }
    };

    return navigator.serviceWorker.getRegistration().then(function (reg) {
      if (reg && reg.showNotification) {
        return reg.showNotification(title || 'IBN Diamantino', options).then(function () {
          if (opts.badge != null) setIconBadge(opts.badge);
          return true;
        });
      }
      try {
        new Notification(title || 'IBN Diamantino', options);
        if (opts.badge != null) setIconBadge(opts.badge);
        return true;
      } catch (e) {
        return false;
      }
    }).catch(function () { return false; });
  }

  function ensureSw() {
    if (!('serviceWorker' in navigator)) return Promise.reject(new Error('Sem Service Worker'));
    return navigator.serviceWorker.register('./sw.js').then(function (reg) {
      return reg.update().then(function () { return reg; }).catch(function () { return reg; });
    });
  }

  function getDb() {
    try {
      if (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length) {
        return firebase.firestore();
      }
    } catch (e) {}
    return null;
  }

  function salvarTokenLocal(role, extra, token) {
    try {
      localStorage.setItem('ibn_push_role', role);
      localStorage.setItem('ibn_push_meta', JSON.stringify({
        role: role,
        nome: (extra && extra.nome) || '',
        token: token || '',
        em: new Date().toISOString()
      }));
    } catch (e) {}
  }

  function salvarTokenNuvem(role, extra, token) {
    salvarTokenLocal(role, extra, token);
    var db = getDb();
    if (!db || !token) return Promise.resolve();
    var id = role + '_' + deviceId();
    var doc = {
      role: role,
      token: token,
      deviceId: deviceId(),
      nome: (extra && extra.nome) || '',
      userAgent: (navigator.userAgent || '').slice(0, 180),
      standalone: isStandalone(),
      atualizadoEm: new Date().toISOString(),
      ativo: true
    };
    return db.collection(COL_TOKENS).doc(id).set(doc, { merge: true }).catch(function (err) {
      console.warn('salvar pushToken', err);
    });
  }

  function ativarPush(role, extra) {
    role = role || ROLE_GESTAO;
    extra = extra || {};

    if (!canNotify()) {
      return Promise.resolve({ ok: false, motivo: 'navegador_sem_suporte' });
    }

    var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (isIOS && !isStandalone()) {
      return Promise.resolve({
        ok: false,
        motivo: 'ios_precisa_instalar',
        mensagem: 'No iPhone: Compartilhar → Adicionar à Tela de Início, abra pelo ícone e ative de novo.'
      });
    }

    return ensureSw().then(function (reg) {
      return Notification.requestPermission().then(function (perm) {
        if (perm !== 'granted') {
          return { ok: false, motivo: 'permissao_negada' };
        }

        if (!IBN_PUSH_VAPID_KEY || IBN_PUSH_VAPID_KEY.length < 20) {
          salvarTokenLocal(role, extra, '');
          notifyLocal('Notificações ativas', 'Avisos da gestão neste aparelho.', {
            url: './adminpainel.html',
            tag: 'ibn-ativado'
          });
          return {
            ok: true,
            modo: 'local',
            mensagem: 'Ativo neste aparelho (notificação local). Para push remoto, configure a chave VAPID no Firebase.'
          };
        }

        // FCM se messaging estiver carregado
        try {
          if (typeof firebase === 'undefined' || !firebase.messaging) {
            salvarTokenLocal(role, extra, '');
            return {
              ok: true,
              modo: 'local',
              mensagem: 'Permissão ok. Biblioteca Messaging não carregou — só local por enquanto.'
            };
          }
          var messaging = firebase.messaging();
          return messaging.getToken({
            vapidKey: IBN_PUSH_VAPID_KEY,
            serviceWorkerRegistration: reg
          }).then(function (token) {
            return salvarTokenNuvem(role, extra, token).then(function () {
              notifyLocal('Notificações ativas', 'Este aparelho receberá avisos da gestão.', {
                url: './adminpainel.html',
                tag: 'ibn-ativado'
              });
              return { ok: true, modo: 'fcm', mensagem: 'Ativo neste aparelho (push remoto).' };
            });
          }).catch(function (err) {
            salvarTokenLocal(role, extra, '');
            return {
              ok: true,
              modo: 'local',
              mensagem: 'Local ativo. FCM: ' + ((err && err.message) || 'falhou')
            };
          });
        } catch (e) {
          salvarTokenLocal(role, extra, '');
          return { ok: true, modo: 'local', mensagem: 'Local ativo neste aparelho.' };
        }
      });
    }).catch(function (err) {
      return { ok: false, motivo: 'erro', mensagem: (err && err.message) || String(err) };
    });
  }

  function enfileirarPush(opts) {
    opts = opts || {};
    var destino = opts.destino || ROLE_GESTAO;
    var titulo = opts.titulo || 'IBN Diamantino';
    var body = opts.body || opts.detalhe || '';
    var url = opts.url || './adminpainel.html';
    var badge = opts.badge != null ? opts.badge : 1;
    var tipo = opts.tipo || 'gestao';
    var id = opts.id || ('p' + Date.now());

    var roleLocal = '';
    try { roleLocal = localStorage.getItem('ibn_push_role') || ''; } catch (e) {}
    if (destino === 'todos' || destino === roleLocal || destino === ROLE_GESTAO) {
      // notifica se este aparelho for de gestão ou destino genérico
      if (roleLocal === ROLE_GESTAO || destino === roleLocal || destino === 'todos') {
        notifyLocal(titulo, body, { url: url, tag: id, badge: badge, id: id });
      }
    }

    var db = getDb();
    if (!db) return Promise.resolve({ ok: false, motivo: 'sem_firestore' });

    var item = {
      id: id,
      destino: destino,
      title: titulo,
      body: body,
      url: url,
      tipo: tipo,
      badge: badge,
      criadoEm: new Date().toISOString(),
      status: 'pendente'
    };

    return db.collection(COL_FILA).doc(id).set(item).then(function () {
      return { ok: true, id: id };
    }).catch(function (err) {
      console.warn('pushFila', err);
      return { ok: false, motivo: (err && err.message) || 'erro_fila' };
    });
  }

  function syncBadgeFromNotifGestao() {
    try {
      if (window.NotifGestao && typeof NotifGestao.naoLidas === 'function') {
        setIconBadge(NotifGestao.naoLidas());
      }
    } catch (e) {}
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', function (event) {
      var d = event.data || {};
      if (d.type === 'IBN_NOTIF_CLICK' && d.url) {
        try { window.location.href = d.url; } catch (e) {}
      }
    });
  }

  global.IBNPush = {
    ativar: ativarPush,
    enfileirar: enfileirarPush,
    notifyLocal: notifyLocal,
    setBadge: setIconBadge,
    clearBadge: clearIconBadge,
    syncBadgeFromNotifGestao: syncBadgeFromNotifGestao,
    isStandalone: isStandalone,
    canNotify: canNotify,
    ROLE_GESTAO: ROLE_GESTAO,
    setVapidKey: function (key) {
      if (key && String(key).length > 20) IBN_PUSH_VAPID_KEY = String(key);
    }
  };
})(window);
