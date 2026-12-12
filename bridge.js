/* تلوين الصفحة قبل ما يتحمّل التطبيق: باش ما يبانش بياض فالثيم الليلي */
(function () {
  try {
    var raw = localStorage.getItem('rtn90:rtn90.theme.v1');
    var t = raw ? JSON.parse(raw) : null;
    var dark = t === 'dark' || (t !== 'light' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) {
      document.documentElement.style.background = '#0f1115';
      document.documentElement.style.colorScheme = 'dark';
      var m = document.querySelector('meta[name="theme-color"]');
      if (m) m.setAttribute('content', '#0f1115');
    }
  } catch (e) {}
})();
/* جسر التشغيل: يعطي التطبيق واجهة Instinct اللي كيتسنى، بلا ما يكون داخل عارض.
   التخزين كيمشي لـ localStorage ديال WebView (أصل https حقيقي) باش يبقى بعد ما تسد التطبيق. */
(function () {
  var live = {};
  function k(key) { return 'rtn90:' + key; }
  function readLocal(key) {
    var v = window.localStorage.getItem(k(key));
    return v === null ? { status: 'saved' } : { value: v, status: 'saved' };
  }
  function writeLocal(key, value) {
    window.localStorage.setItem(k(key), value);
    return { status: 'saved' };
  }
  var request = function (method, params) {
    params = params || {};
    try {
      if (method === 'local.read') return Promise.resolve(readLocal(params.key));
      if (method === 'local.write') return Promise.resolve(writeLocal(params.key, params.value));
      if (method === 'local.remove') { window.localStorage.removeItem(k(params.key)); return Promise.resolve({ status: 'saved' }); }
      if (method === 'live.read') {
        var v = live[params.key];
        return Promise.resolve(v === undefined ? { status: 'saved' } : { value: v, status: 'saved' });
      }
      if (method === 'live.write') { live[params.key] = params.value; return Promise.resolve({ status: 'saved' }); }
    } catch (e) {
      return Promise.resolve({ status: 'memory' });
    }
    return Promise.resolve({ status: 'memory' });
  };
  var noop = function () {};
  window.instinctFile = Object.freeze({
    initialRoute: '/',
    route: noop,
    asset: function (v) { return v; },
    request: request,
    live: {
      subscribe: function () { return noop; },
      hold: function () { return noop; },
      read: function () { return null; },
      get: function () { return null; },
      getData: function () { return null; }
    }
  });
})();
