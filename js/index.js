(function () {
  'use strict';

  /* ---------------- toast ---------------- */
  var toast = document.getElementById('toast');
  var toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }

  /* ---------------- validation ---------------- */
  var form = document.getElementById('queryForm');
  var fields = {
    name: { el: document.getElementById('name'), box: document.getElementById('f-name'), label: '姓名' },
    idno: { el: document.getElementById('idno'), box: document.getElementById('f-id'), label: '证件号码' },
    exam: { el: document.getElementById('exam'), box: document.getElementById('f-exam'), label: '准考证号' }
  };

  function clearInvalid() {
    Object.keys(fields).forEach(function (k) { fields[k].box.classList.remove('invalid'); });
  }

  function markInvalid(key) {
    var f = fields[key];
    f.box.classList.add('invalid');
    f.el.focus();
    if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      f.box.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' },
         { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' },
         { transform: 'translateX(0)' }],
        { duration: 220, easing: 'ease-out' }
      );
    }
  }

  form.addEventListener('input', function (e) {
    var t = e.target;
    if (t && t.closest) {
      var box = t.closest('.field');
      if (box) box.classList.remove('invalid');
    }
  });

  var submitting = false;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (submitting) return;

    clearInvalid();
    var name = fields.name.el.value.trim();
    var idno = fields.idno.el.value.trim().replace(/\s+/g, '');
    var exam = fields.exam.el.value.trim().replace(/\s+/g, '');

    if (!name) { markInvalid('name'); showToast('请输入姓名'); return; }
    if (!idno) { markInvalid('idno'); showToast('请输入证件号码'); return; }
    if (!/^(\d{15}|\d{17}[\dXx])$/.test(idno)) {
      markInvalid('idno'); showToast('证件号码格式不正确，请核对后重试'); return;
    }
    if (!exam) { markInvalid('exam'); showToast('请输入准考证号'); return; }
    if (!/^\d{8,20}$/.test(exam)) {
      markInvalid('exam'); showToast('准考证号应为数字，请核对后重试'); return;
    }

    submitting = true;
    var btn = document.getElementById('submitBtn');
    btn.disabled = true;
    btn.textContent = '查询中…';
    showToast('正在查询成绩…');

    try {
      sessionStorage.setItem('query-profile', JSON.stringify({ name: name, exam: exam }));
    } catch (err) { /* storage may be unavailable */ }

    setTimeout(function () {
      window.location.href = 'query.html';
    }, 900);
  });

  /* ---------------- forgot exam number ---------------- */
  document.getElementById('forgotBtn').addEventListener('click', function () {
    showToast('可联系报考单位或在研招网「准考证下载」中找回准考证号');
  });
})();
