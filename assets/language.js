// Run before CSS to avoid a flash of the other language.
(() => {
  const root = document.documentElement;
  const requested = new URLSearchParams(location.search).get('lang');
  const valid = value => value === 'en' || value === 'zh';
  let saved;
  try { saved = localStorage.getItem('bt-language'); } catch {}
  const fallback = navigator.language.startsWith('zh') ? 'zh' : 'en';
  function show(lang) {
    root.dataset.lang = lang;
    root.lang = lang === 'zh' ? 'zh-CN' : 'en';
    const title = document.querySelector('title');
    if (title.dataset[lang]) document.title = title.dataset[lang];
  }
  show(valid(requested) ? requested : valid(saved) ? saved : fallback);
  function wire() {
    const button = document.querySelector('#language-toggle');
    const video = document.querySelector('video');
    const update = () => {
      const chinese = root.dataset.lang === 'zh';
      button.textContent = chinese ? 'EN' : '中文';
      button.lang = chinese ? 'en' : 'zh-CN';
      button.setAttribute('aria-label', chinese ? 'Switch to English' : '切换为中文');
      button.title = button.getAttribute('aria-label');
      for (const element of document.querySelectorAll('[data-label-zh]')) {
        element.setAttribute('aria-label', chinese ? element.dataset.labelZh : element.dataset.labelEn);
      }
      for (const a of document.querySelectorAll('a[data-page]')) {
        const url = new URL(a.getAttribute('href'), location.href);
        if (location.protocol === 'file:') {
          if (url.pathname.endsWith('/')) url.pathname += 'index.html';
          url.searchParams.set('lang', root.dataset.lang);
        } else if (valid(new URLSearchParams(location.search).get('lang'))) {
          url.searchParams.set('lang', root.dataset.lang);
        }
        a.href = url.href;
      }
    };
    button.hidden = false;
    button.addEventListener('click', () => {
      const next = root.dataset.lang === 'zh' ? 'en' : 'zh';
      show(next);
      try { localStorage.setItem('bt-language', next); } catch {}
      const url = new URL(location.href);
      url.searchParams.set('lang', next);
      try { history.replaceState(null, '', url); } catch {}
      update();
    });
    update();
    addEventListener('pageshow', e => {
      if (e.persisted) {
        try {
          const lang = localStorage.getItem('bt-language');
          if (valid(lang)) show(lang);
        } catch {}
        update();
      }
    });
    if (!video) return;
    const play = document.querySelector('.play');
    const start = async time => {
      play.hidden = true;
      video.controls = true;
      if (time != null) {
        if (video.readyState) video.currentTime = time;
        else video.addEventListener('loadedmetadata', () => { video.currentTime = time; }, { once:true });
      }
      try { await video.play(); } catch { video.focus(); }
    };
    if (video.paused && !video.error) {
      play.hidden = false;
      video.controls = false;
    }
    play.addEventListener('click', () => start());
    video.addEventListener('play', () => {
      play.hidden = true;
      video.controls = true;
    });
    video.addEventListener('error', () => {
      play.hidden = true;
      video.controls = true;
      document.querySelector('.transcript').open = true;
      document.querySelector('.media-error').hidden = false;
    });
    const cues = Array.from(document.querySelectorAll('[data-seconds]'));
    for (const cue of cues) {
      cue.hidden = false;
      cue.addEventListener('click', () => {
        start(Number(cue.dataset.seconds));
        video.scrollIntoView({ block: 'nearest' });
      });
    }
    video.addEventListener('timeupdate', () => {
      for (const cue of cues) {
        const active = video.currentTime >= Number(cue.dataset.seconds)
          && video.currentTime < Number(cue.dataset.end) && !video.ended;
        cue.parentElement.classList.toggle('active', active);
      }
    });
  }
  document.addEventListener('DOMContentLoaded', wire);
})();
