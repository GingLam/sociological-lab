/* 在 NexT 绑定事件前调整导航，保留主题的菜单、阅读进度和目录定位逻辑。 */
(() => {
  const utils = NexT.utils;

  // 直接切换可见面板，交给 CSS 过渡，连续点击也不会排队。
  utils.activateSidebarPanel = index => {
    const sidebar = document.querySelector('.sidebar-inner');
    const states = ['sidebar-toc-active', 'sidebar-overview-active'];
    if (!sidebar?.querySelector('.sidebar-nav-toc')) return;
    sidebar.classList.replace(states[1 - index], states[index]);
  };

  // 保留原生锚点、历史记录与滚动中断。滚动方式由系统动效偏好决定。
  utils.registerSidebarTOC = () => {
    const links = document.querySelectorAll('.post-toc li a');
    if (!links.length) {
      const sidebar = document.querySelector('.sidebar-inner');
      if (!sidebar || sidebar.querySelector('.sidebar-nav-overview-only')) return;
      sidebar.classList.remove('sidebar-nav-active', 'sidebar-toc-active');
      sidebar.classList.add('sidebar-overview-active');
      return;
    }
    utils.sections = Array.from(links, link =>
      document.getElementById(decodeURIComponent(link.hash.slice(1)))
    );

    // 只在当前章节移出目录可视区时滚动侧栏，避免反复居中。
    const panel = document.querySelector('.sidebar-panel-container');
    utils.activateNavByIndex = index => {
      const link = links[index];
      if (!link || link.classList.contains('active-current')) return;
      panel.querySelectorAll('.post-toc .active').forEach(item =>
        item.classList.remove('active', 'active-current')
      );
      link.classList.add('active', 'active-current');
      for (let item = link.closest('li'); item; item = item.parentElement.closest('li')) {
        item.classList.add('active');
      }
      if (!link.getClientRects().length) return;
      const bounds = panel.getBoundingClientRect();
      const current = link.getBoundingClientRect();
      if (current.top < bounds.top || current.bottom > bounds.bottom) {
        panel.scrollBy(0, current.top - bounds.top - (bounds.height - current.height) / 2);
      }
    };
  };

  utils.slidScrollBarAnime = id => {
    const target = id && document.getElementById(id);
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  };
})();
