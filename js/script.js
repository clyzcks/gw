(function(){
  /* SECTION: constants —— 社团成立年份（创办年数 = 当前年份 − 该值，随年份自动增长） */
  var FOUNDING_YEAR = 2018;

  /* SECTION: images */
  document.querySelectorAll('img[data-image]').forEach(function(img){
    img.addEventListener('error', function(){
      var ph = img.closest('.ph');
      if (ph) { ph.classList.add('img-failed'); }
      img.style.display = 'none';
    });
    var isBadge = img.classList.contains('badge-school') || img.classList.contains('badge-club') || img.classList.contains('badge-fed');
    if (!img.hasAttribute('loading') && !isBadge) { img.loading = 'lazy'; }
    if (!img.hasAttribute('decoding')) { img.decoding = 'async'; }
    img.src = img.dataset.image;
  });
 
  /* SECTION: badge-animation */
  var stage = document.getElementById('badgeStage');
  if (stage) {
  var club = stage.querySelector('.badge-club');
  var school = stage.querySelector('.badge-school');
  var fed = stage.querySelector('.badge-fed');
  var xEl = stage.querySelector('.collab-x');
  var animToggle = document.getElementById('animToggle');
  var running = new Set();
  var paused = false;
  var bgPaused = false;
  function T(x){ return 'translateX(' + x + 'px)'; }
  function track(a){
    running.add(a);
    if (paused || bgPaused) { a.pause(); }
    return a;
  }
  function anim(el, frames, dur){
    var a = el.animate(frames, {duration:dur, easing:'cubic-bezier(0.4,0,0.2,1)', fill:'forwards'});
    track(a);
    return a.finished.then(function(){
      var last = frames[frames.length - 1];
      if (last.transform !== undefined) { el.style.transform = last.transform; }
      if (last.opacity !== undefined) { el.style.opacity = last.opacity; }
      running.delete(a);
      a.cancel();
    }, function(){});
  }
  function hold(ms){
    var a = stage.animate([{filter:'none'},{filter:'none'}], {duration:ms, fill:'forwards'});
    track(a);
    return a.finished.then(function(){
      running.delete(a);
      a.cancel();
    }, function(){});
  }
  function dist(){ return stage.clientWidth / 2 - club.offsetWidth / 2; }
  async function cycle(){
    var D = dist();
    await hold(1000); /* 校徽开场 */
    /* 动画1：校徽淡变为社联标识，社徽在完全被遮挡的底层出现 */
    club.style.zIndex = 1; school.style.zIndex = 2; fed.style.zIndex = 3;
    club.style.opacity = 1;
    await anim(fed, [{opacity:0},{opacity:1}], 600);
    school.style.opacity = 0;
    await hold(400);
    /* 动画2：社联标识左移、社徽右移，同时进行，× 淡入 */
    await Promise.all([
      anim(fed, [{transform:T(0)},{transform:T(-D)}], 800),
      anim(club, [{transform:T(0)},{transform:T(D)}], 800),
      anim(xEl, [{opacity:0},{opacity:1}], 500)
    ]);
    await hold(600);
    /* 动画3：左侧社联标识淡变为校徽 → 校徽 × 社徽 合影 */
    school.style.zIndex = 5;
    school.style.transform = T(-D);
    await anim(school, [{opacity:0},{opacity:1}], 600);
    fed.style.opacity = 0;
    await hold(800);
    /* 动画4：两枚标识平移合拢，校徽在前完全遮住社徽，× 淡出 */
    school.style.zIndex = 4; club.style.zIndex = 2;
    await Promise.all([
      anim(school, [{transform:T(-D)},{transform:T(0)}], 800),
      anim(club, [{transform:T(D)},{transform:T(0)}], 800),
      anim(xEl, [{opacity:1},{opacity:0}], 500)
    ]);
    club.style.opacity = 0;
    /* 合拢后校徽居中即为开场状态，直接进入下一周期 */
    club.style.transform = T(0);
    fed.style.transform = T(0);
  }
  async function loop(){
    await hold(1600); /* 等待入场动画结束 */
    while (true) { await cycle(); }
  }
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced && animToggle) { animToggle.style.display = 'none'; }

  /* SECTION: preload —— 首屏徽标图片(社徽/校徽/社联)加载完成后才解除黑屏、播放动画 */
  var preloader = document.getElementById('preloader');
  var readyDone = false;
  function markReady(){
    if (readyDone) { return; }
    readyDone = true;
    document.body.classList.add('ready');
    if (preloader) {
      preloader.classList.add('hidden');
      setTimeout(function(){ if (preloader && preloader.parentNode) { preloader.parentNode.removeChild(preloader); } }, 700);
    }
    if (!reduced) { loop(); }
  }
  function imgReady(img){
    return new Promise(function(res){
      if (img.complete) { return res(); }
      img.addEventListener('load', function(){ res(); }, {once:true});
      img.addEventListener('error', function(){ res(); }, {once:true});
    });
  }
  Promise.all([imgReady(club), imgReady(school), imgReady(fed)]).then(markReady);
  setTimeout(markReady, 6000); /* 兜底：网络异常时也不会永久黑屏 */
  if (animToggle) {
    animToggle.addEventListener('click', function(){
      paused = !paused;
      running.forEach(function(a){ paused ? a.pause() : a.play(); });
      animToggle.classList.toggle('paused', paused);
      animToggle.setAttribute('aria-pressed', paused ? 'true' : 'false');
      animToggle.setAttribute('aria-label', paused ? '播放动画' : '暂停动画');
    });
  }
  /* 切到后台标签页暂停所有 WAAPI 动画, 回前台再按是否手动暂停决定是否继续 */
  document.addEventListener('visibilitychange', function(){
    bgPaused = document.hidden;
    running.forEach(function(a){ if (bgPaused || paused) { a.pause(); } else { a.play(); } });
  });
 
  } else {
    var _p = document.getElementById('preloader');
    if (_p) { document.body.classList.add('ready'); _p.classList.add('hidden'); setTimeout(function(){ if (_p.parentNode) { _p.parentNode.removeChild(_p); } }, 700); }
  }

  /* SECTION: localnav-scroll */
  var nav = document.getElementById('localnav');
  var hero = document.getElementById('home');
  if (nav && hero) {
  function navState(){
    if (window.scrollY > hero.offsetHeight - 60) { nav.classList.add('over-light'); }
    else { nav.classList.remove('over-light'); }
  }
  window.addEventListener('scroll', navState, {passive:true});
  navState();
 
  }

  /* SECTION: mobile-drawer */
  var toggle = document.getElementById('navToggle');
  var mobileNav = document.getElementById('mobileNav');
  var overlay = document.getElementById('mobileNavOverlay');
  if (toggle && mobileNav && overlay && nav) {
  function closeMobileMenu(){
    nav.classList.remove('open');
    mobileNav.classList.remove('active');
    overlay.classList.remove('active');
    document.body.classList.remove('nav-open');
    toggle.setAttribute('aria-expanded','false');
  }
  toggle.addEventListener('click', function(){
    var open = !mobileNav.classList.contains('active');
    if (open) {
      nav.classList.add('open');
      mobileNav.classList.add('active');
      overlay.classList.add('active');
      document.body.classList.add('nav-open');
      toggle.setAttribute('aria-expanded','true');
    } else {
      closeMobileMenu();
    }
  });
  overlay.addEventListener('click', closeMobileMenu);
  mobileNav.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', closeMobileMenu);
  });
 
  }

  /* SECTION: placeholder-links —— 占位链接：点击底部弹出"敬请期待"小胶囊 */
  var phToast = document.getElementById('placeholderToast');
  var phToastTimer = null;
  function showPlaceholderToast(msg){
    if (!phToast) { return; }
    phToast.textContent = msg || '敬请期待';
    phToast.classList.add('show');
    if (phToastTimer) { clearTimeout(phToastTimer); }
    phToastTimer = setTimeout(function(){ phToast.classList.remove('show'); }, 1800);
  }
  document.querySelectorAll('a[href="#"]').forEach(function(a){
    a.addEventListener('click', function(e){
      e.preventDefault();
      showPlaceholderToast(this.getAttribute('data-placeholder'));
    });
  });

  /* SECTION: smooth-scroll */
  document.querySelectorAll('a[href^="#"]').forEach(function(anchor){
    anchor.addEventListener('click', function(e){
      var href = this.getAttribute('href');
      if (href === '#') { e.preventDefault(); return; }
      var target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({behavior:'smooth', block:'start'});
      }
    });
  });
 
  /* SECTION: reveal —— 含 IntersectionObserver 特性检测, 老浏览器直接显示终态 */
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {threshold:0.1, rootMargin:'0px 0px -50px 0px'});
    document.querySelectorAll('.reveal').forEach(function(el){ revealObserver.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function(el){ el.classList.add('visible'); });
  }
 
  /* SECTION: dynamic-founding-years —— 创办年数随年份自动增加 */
  (function(){
    var y = new Date().getFullYear() - FOUNDING_YEAR;
    document.querySelectorAll('.stat-num[data-dynamic="years"]').forEach(function(el){
      el.setAttribute('data-target', y);
      el.textContent = y;
    });
  })();

  /* SECTION: stats —— 含 IO 特性检测; 不支持时保留 HTML/dynamic 已写入的终态数字 */
  if ('IntersectionObserver' in window) {
  var statObserver = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if (entry.isIntersecting) {
        var el = entry.target;
        var isYears = el.getAttribute('data-dynamic') === 'years';
        var target;
        if (isYears) { target = new Date().getFullYear() - FOUNDING_YEAR; }
        else { target = parseInt(el.getAttribute('data-target'), 10); }
        el.textContent = '0';
        var current = 0;
        var increment = target / 60;
        var timer = setInterval(function(){
          current += increment;
          if (current >= target) {
            el.textContent = isYears ? String(target) : (target + '+');
            clearInterval(timer);
          } else {
            el.textContent = Math.floor(current);
          }
        }, 25);
        statObserver.unobserve(el);
      }
    });
  }, {threshold:0.5});
  document.querySelectorAll('.stat-num').forEach(function(el){ statObserver.observe(el); });
  }
 
  /* SECTION: equip-carousel */
  var scroller = document.getElementById('equipScroller');
  var prevBtn = document.getElementById('equipPrev');
  var nextBtn = document.getElementById('equipNext');
  if (scroller && prevBtn && nextBtn) {
    function equipStep(){
    var card = scroller.querySelector('.equip-card');
    return card.offsetWidth + 18;
  }
  function updateEquipNav(){
    prevBtn.disabled = scroller.scrollLeft <= 2;
    nextBtn.disabled = scroller.scrollLeft >= scroller.scrollWidth - scroller.clientWidth - 2;
  }
  prevBtn.addEventListener('click', function(){
    scroller.scrollBy({left:-equipStep(), behavior:'smooth'});
  });
  nextBtn.addEventListener('click', function(){
    scroller.scrollBy({left:equipStep(), behavior:'smooth'});
  });
  scroller.addEventListener('scroll', updateEquipNav, {passive:true});
  window.addEventListener('resize', updateEquipNav);
  updateEquipNav();

  }

  /* SECTION: copyright-year —— 页脚年份随系统年份自动更新 */
  var cy = document.getElementById('copyright-year');
  if (cy) { cy.textContent = new Date().getFullYear(); }

  /* SECTION: footer-accordion */
  /* 桌面端 button 视觉隐藏但仍可 Tab 聚焦; 置 tabindex=-1 移出焦点序列, 移动端恢复可聚焦 */
  var footerBtns = document.querySelectorAll('.footer-col button');
  var desktopMQ = window.matchMedia('(min-width: 835px)');
  function applyFooterTabindex(){
    var v = desktopMQ.matches ? '-1' : '0';
    footerBtns.forEach(function(b){ b.setAttribute('tabindex', v); });
  }
  applyFooterTabindex();
  if (desktopMQ.addEventListener) { desktopMQ.addEventListener('change', applyFooterTabindex); }
  else if (desktopMQ.addListener) { desktopMQ.addListener(applyFooterTabindex); }
  document.querySelectorAll('.footer-col button').forEach(function(btn){
    btn.addEventListener('click', function(){
      if (window.innerWidth > 834) { return; }
      var expanded = this.getAttribute('aria-expanded') === 'true';
      document.querySelectorAll('.footer-col button').forEach(function(b){
        b.setAttribute('aria-expanded','false');
      });
      if (!expanded) { this.setAttribute('aria-expanded','true'); }
    });
  });
})();


/* ============================================================
   SECTION: members-logo（负责人页 logo 点击）—— 已并入共用脚本
   独立 IIFE，仅在存在 #homeRefresh 的成员页生效，首页无该元素不受影响
   ============================================================ */
/* logo「首岩创客社」点击：不在顶部→平滑回顶；已在顶部→回到首页 index.html */
(function(){
  var home = document.getElementById('homeRefresh');
  if (home) {
    home.addEventListener('click', function(e){
      e.preventDefault();
      if (window.pageYOffset > 5) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        window.location.href = 'index.html';
      }
    });
  }
})();


/* ============================================================
   SECTION: video-modal —— 第二个「观看影片」按钮：弹窗内嵌 B 站官方播放器
   ============================================================ */
(function(){
  /* ★ 影片 BV 号：弹窗播放器与「跳转哔哩哔哩观看」按钮共用 */
  var MOVIE_BVID = 'BV1FvS5zJEBr';
  /* 官方嵌入所需 aid / cid：换视频时需连同 BV 号一起，从 B 站「嵌入代码」里取 */
  var MOVIE_AID  = '117849976741305';
  var MOVIE_CID  = '44782846298';

  var btn    = document.getElementById('openMovieModal');
  var modal  = document.getElementById('videoModal');
  var frame  = document.getElementById('videoFrame');
  var jump   = document.getElementById('videoJump');
  if (!btn || !modal || !frame) { return; }

  function openModal(){
    var isPlaceholder = !/^BV[0-9A-Za-z]+$/.test(MOVIE_BVID);
    if (isPlaceholder) {
      /* 还没填 BV 号时给出提示，不加载错误播放器 */
      var toast = document.getElementById('placeholderToast');
      if (toast) {
        toast.textContent = '请先在 script.js 里填写视频 BV 号';
        toast.classList.add('show');
        setTimeout(function(){ toast.classList.remove('show'); }, 2000);
      }
      return;
    }
    /* B 站官方嵌入接口：isOutside/aid/bvid/cid/p 取自官方「嵌入代码」，缺一不可 */
    frame.src = 'https://player.bilibili.com/player.html?isOutside=true' +
                '&aid=' + MOVIE_AID + '&bvid=' + MOVIE_BVID + '&cid=' + MOVIE_CID + '&p=1' +
                '&autoplay=1&high_quality=1&danmaku=0';
    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    document.body.classList.add('video-modal-open');
  }

  function closeModal(){
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden','true');
    document.body.classList.remove('video-modal-open');
    frame.src = 'about:blank';   /* 关闭即停止播放，避免后台继续播 */
    hideAppFallbackTip();
  }

  btn.addEventListener('click', openModal);

  /* 关闭方式：点视频与按钮以外的遮罩 / 空白区域，或按 Esc（已无打叉按钮） */
  modal.querySelectorAll('[data-close-video]').forEach(function(el){
    el.addEventListener('click', function(e){
      /* panel 是透明容器：只有点在它自身空白处才关闭，不误伤视频和按钮 */
      if (el.classList.contains('video-modal-panel') && e.target !== el) { return; }
      closeModal();
    });
  });


  /* ---- 白色弹丸按钮：直接唤起「哔哩哔哩」App 播放该视频 ----
     手机/平板走 bilibili:// 官方 scheme 拉起客户端；
     5 秒内未被拉起（未装 App 等）自动兜底打开网页版；
     电脑端没有客户端，直接新标签页打开网页版。 */
  var APP_LAUNCH_TIMEOUT = 3000; /* 未装 App 时等待拉起的最长时间 */
  var appFallbackTimer = null;
  function showAppFallbackTip(seconds){
    var tip = document.getElementById('appFallbackTip');
    var num = document.getElementById('appFallbackCount');
    if (!tip) { return; }
    var left = seconds;
    if (num) { num.textContent = left; }
    tip.style.display = 'flex';
    if (appFallbackTimer) { clearInterval(appFallbackTimer); }
    appFallbackTimer = setInterval(function(){
      left = left - 1;
      if (left <= 0) {
        clearInterval(appFallbackTimer); appFallbackTimer = null; tip.style.display = 'none';
      } else if (num) { num.textContent = left; }
    }, 1000);
  }
  function hideAppFallbackTip(){
    if (appFallbackTimer) { clearInterval(appFallbackTimer); appFallbackTimer = null; }
    var tip = document.getElementById('appFallbackTip');
    if (tip) { tip.style.display = 'none'; }
  }
  function biliAppOrWeb(){
    if (!/^BV[0-9A-Za-z]+$/.test(MOVIE_BVID)) { return; }
    var webUrl   = 'https://www.bilibili.com/video/' + MOVIE_BVID + '/';
    var appUrl   = 'bilibili://video/' + MOVIE_BVID;
    var isMobile = /Android|HarmonyOS|OpenHarmony|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');

    if (!isMobile) {
      window.open(webUrl, '_blank', 'noopener');
      return;
    }

    var t0 = Date.now();
    window.location.href = appUrl;
    showAppFallbackTip(APP_LAUNCH_TIMEOUT / 1000);
    setTimeout(function(){
      hideAppFallbackTip();
      if (!document.hidden) { window.location.href = webUrl; }
    }, APP_LAUNCH_TIMEOUT);
  }

  if (jump) { jump.addEventListener('click', biliAppOrWeb); }

  /* Esc 关闭 + 焦点管理 */
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape' && modal.classList.contains('open')) { closeModal(); }
  });
})();


/* ---- QQ 相关链接：手机优先唤起「QQ」App，3 秒未被拉起则兜底打开网页版 ----
   加群链接走 QQ 官方加群 scheme（mqqopensdkapi://），其余走 mqq:// 拉起客户端；
   QQ 不显示倒计时提示；电脑端保持原有新标签页打开网页版的行为。 */
(function(){
  var QQ_APP_TIMEOUT = 3000; /* QQ 未被拉起时等待的最长时间 */

  function qqSchemeFor(link){
    var joinKey = link.getAttribute('data-qq-join');
    if (joinKey) {
      /* 加群：套一层 qm.qq.com 加群页，直接落到加群确认界面 */
      return 'mqqopensdkapi://bizAgent/qm/qr?url=' +
             encodeURIComponent('https://qm.qq.com/cgi-bin/qm/qr?k=' + joinKey + '&jump_from=weburl');
    }
    /* 空间动态 / 图片 / 加群短链：通用 scheme 拉起 QQ 客户端 */
    return 'mqq://';
  }

  function bindQQLinks(){
    var links = document.querySelectorAll('a[data-qq-app]');
    Array.prototype.forEach.call(links, function(link){
      if (link.getAttribute('data-qq-bound') === '1') { return; }
      link.setAttribute('data-qq-bound', '1');

      link.addEventListener('click', function(e){
        var webUrl = link.getAttribute('href') || '';
        if (!webUrl) { return; }
        var isMobile = /Android|HarmonyOS|OpenHarmony|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');

        /* 电脑端没有 QQ 客户端 scheme，保持浏览器原样打开网页版 */
        if (!isMobile) { return; }

        e.preventDefault();
        var t0 = Date.now();
        window.location.href = qqSchemeFor(link);

        setTimeout(function(){
          /* 3 秒后仍停留在本页（未被 App 接管）才兜底打开原网页链接 */
          if (!document.hidden && Date.now() - t0 < QQ_APP_TIMEOUT + 200) {
            window.location.href = webUrl;
          }
        }, QQ_APP_TIMEOUT);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindQQLinks);
  } else {
    bindQQLinks();
  }
})();
