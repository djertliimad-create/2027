// التصميم المختار قبل رسم الصفحة، حتى لا يومض التصميم الأصلي. يكتبه src/lib/look.ts
try {
  var o = JSON.parse(localStorage.getItem('majal:look'))
  if (o) {
    var m = o.mode || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light'), r = document.documentElement, s = document.createElement('style')
    s.id = 'look'; s.textContent = o[m][0]; r.dataset.theme = m; r.dataset.look = o.id; r.dataset.paper = o.paper; document.head.append(s)
    document.querySelectorAll('meta[name=theme-color]').forEach(function (x) { x.content = o[m][1] })
  }
} catch (e) { /* لا تخزين: يظهر التصميم بعد تحميل التطبيق */ }
