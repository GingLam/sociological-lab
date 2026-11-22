(() => {
  'use strict';
  const SELECTOR = '.js-music-playlist';
  let libraryPromise;

  // Fetch the player only when the visitor approaches the playlist.
  const loadLibrary = container => {
    if (libraryPromise) return libraryPromise;
    const loadAsset = (tagName, url) => new Promise((resolve, reject) => {
      const asset = document.createElement(tagName);
      const timer = window.setTimeout(() => fail(), 15000);
      const fail = () => {
        window.clearTimeout(timer);
        asset.remove();
        reject(new Error('The music player could not be loaded.'));
      };
      asset.onload = () => { window.clearTimeout(timer); resolve(); };
      asset.onerror = fail;
      if (tagName === 'link') {
        asset.rel = 'stylesheet';
        asset.href = url;
      } else {
        asset.src = url;
        asset.async = true;
      }
      document.head.appendChild(asset);
    });
    const script = typeof window.APlayer === 'function'
      ? Promise.resolve()
      : loadAsset('script', container.dataset.playerJs);
    libraryPromise = Promise.all([
      script, loadAsset('link', container.dataset.playerCss)
    ]).catch(error => {
      libraryPromise = undefined;
      throw error;
    });
    return libraryPromise;
  };

  const initializePlayer = async container => {
    if (container.dataset.musicPlaylistInitialized || container.dataset.musicPlaylistLoading) return;
    container.dataset.musicPlaylistLoading = 'true';
    try {
      const dataElement = container.querySelector('.music-playlist-data');
      let audio = JSON.parse(dataElement.textContent);
      // Decode the outer JSON string emitted by older Hugo shortcode output.
      if (typeof audio === 'string') audio = JSON.parse(audio);
      if (!Array.isArray(audio) || audio.length === 0) throw new Error('The playlist has no tracks.');
      await loadLibrary(container);
      const requestedVolume = Number.parseFloat(container.dataset.volume);
      const requestedListHeight = Number.parseInt(container.dataset.listMaxHeight, 10);
      container.querySelector('.music-playlist-retry')?.remove();
      container.aplayer = new window.APlayer({
        container,
        audio,
        // Both automatic playback and background audio preloading are forbidden.
        autoplay: false,
        preload: 'none',
        listFolded: container.dataset.listFolded === 'true',
        listMaxHeight: Number.isFinite(requestedListHeight) ? requestedListHeight : 180,
        loop: container.dataset.loop || 'all',
        mutex: true,
        order: container.dataset.order || 'list',
        storageName: container.dataset.storageName || 'sociological-lab-playlist',
        theme: container.dataset.theme || '#448aff',
        volume: Number.isFinite(requestedVolume) ? Math.min(1, Math.max(0, requestedVolume)) : 0.5
      });
      container.dataset.musicPlaylistInitialized = 'true';
    } catch (error) {
      console.warn('Unable to initialize the music playlist.', error);
      let retry = container.querySelector('.music-playlist-retry');
      if (!retry) {
        retry = document.createElement('button');
        retry.type = 'button';
        retry.className = 'music-playlist-retry';
        retry.textContent = '点击加载音乐播放器';
        container.appendChild(retry);
      }
      retry.onclick = () => initializePlayer(container);
    } finally {
      delete container.dataset.musicPlaylistLoading;
    }
  };

  const observePlayers = () => {
    const containers = document.querySelectorAll(SELECTOR);
    if (!containers.length) return;
    if (!('IntersectionObserver' in window)) {
      containers.forEach(initializePlayer);
      return;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        initializePlayer(entry.target);
      });
    }, { rootMargin: '300px 0px' });
    containers.forEach(container => observer.observe(container));
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', observePlayers, { once: true });
  } else {
    observePlayers();
  }
})();
