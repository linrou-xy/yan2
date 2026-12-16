(function () {
  'use strict';

  /* ---------------- captcha ---------------- */
  var canvas = document.getElementById('captcha');
  var ctx = canvas.getContext('2d');
  var code = '';

  function randomCode(n) {
    var s = '';
    for (var i = 0; i < n; i++) s += Math.floor(Math.random() * 10);
    return s;
  }

  function drawCaptcha() {
    code = randomCode(4);
    var W = canvas.width, H = canvas.height;   // 315 x 108（3 倍图，CSS 显示 105 x 36）
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#fbfbde';
    ctx.fillRect(0, 0, W, H);

    // speckles
    for (var i = 0; i < 75; i++) {
      var x = Math.random() * W, y = Math.random() * H;
      var r = Math.random() * 1.8 + 0.5;
      ctx.fillStyle = Math.random() > 0.45 ? 'rgba(60,60,60,.55)' : 'rgba(120,120,120,.45)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // faint interference lines
    ctx.strokeStyle = 'rgba(120,120,120,.18)';
    ctx.lineWidth = 1;
    for (var j = 0; j < 1; j++) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * W * 0.2, Math.random() * H);
      ctx.bezierCurveTo(W * 0.3, Math.random() * H, W * 0.6, Math.random() * H, W * (0.8 + Math.random() * 0.2), Math.random() * H);
      ctx.stroke();
    }

    // digits
    var chars = code.split('');
    for (var k = 0; k < chars.length; k++) {
      var cx = W * (0.13 + k * 0.225);
      var cy = H * 0.6;
      var rot = (Math.random() - 0.5) * 0.28;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.font = '700 ' + (H * 0.86) + 'px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#0d0d0d';
      ctx.fillText(chars[k], 0, 0);
      ctx.restore();
    }
  }

  drawCaptcha();
  // 每次刷新 / 从历史记录返回都换一张新的验证码
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) drawCaptcha();
  });
  canvas.addEventListener('click', drawCaptcha);
  canvas.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); drawCaptcha(); }
  });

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
    exam: { el: document.getElementById('exam'), box: document.getElementById('f-exam'), label: '准考证号' },
    code: { el: document.getElementById('code'), box: document.getElementById('f-code'), label: '验证码' }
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
    var codeVal = fields.code.el.value.trim();

    if (!name) { markInvalid('name'); showToast('请输入姓名'); return; }
    if (!idno) { markInvalid('idno'); showToast('请输入证件号码'); return; }
    if (!/^(\d{15}|\d{17}[\dXx])$/.test(idno)) {
      markInvalid('idno'); showToast('证件号码格式不正确，请核对后重试'); return;
    }
    if (!exam) { markInvalid('exam'); showToast('请输入准考证号'); return; }
    if (!/^\d{8,20}$/.test(exam)) {
      markInvalid('exam'); showToast('准考证号应为数字，请核对后重试'); return;
    }
    if (!codeVal) { markInvalid('code'); showToast('请输入验证码'); return; }
    if (codeVal.toLowerCase() !== code.toLowerCase()) {
      drawCaptcha();
      fields.code.el.value = '';
      markInvalid('code');
      showToast('验证码不正确，已为您刷新');
      return;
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
