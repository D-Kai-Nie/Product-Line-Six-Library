/* =========================================================
   app.js — 壳层路由、主工作台、查询、详情、编辑、导入
   ========================================================= */

(function () {
  'use strict';

  const D = window.ZLT.data;
  const U = window.ZLT.utils;
  const $ = U.$;
  const $$ = U.$$;
  const PAGE_SIZE_OPTIONS = [10, 20, 30, 50, 100];
  let keywordFilterTimer = null;
  let keywordComposing = false;

  const state = {
    route: 'supply',
    variant: 'A',
    role: 'query_user',
    businessLine: 'meeting_exhibition',
    library: 'resource',
    priceTab: 'SUBCONTRACT',
    viewMode: 'browse',
    queryBarCollapsed: true,
    productBarExpanded: false,
    sidebarTreeOpen: false,
    sidebarExpandedGroup: 'building',
    columnPrefs: {},
    columnPanelOpen: false,
    columnTrigger: null,
    columnDragCode: null,
    suppressHeaderClickUntil: 0,
    layerTriggers: {},
    keyword: '',
    keywordExact: false,
    filters: [],
    page: 1,
    pageSize: 20,
    sortField: 'updatedAt',
    sortDirection: 'desc',
    explicitSort: false,
    hasQueried: false,
    loading: false,
    resultStatus: 'initial',
    rows: [],
    total: 0,
    totalPages: 1,
    relevanceMode: false,
    weakHint: false,
    lastQuery: null,
    selection: new Set(),
    transfer: null,
    detailContext: null,
    editing: null,
    deleteIds: [],
    importState: null,
    editMenuOpen: false,
    queryToken: 0,
    aiAllowed: true,
    toastTimer: null,
    tooltipTimer: null,
    tooltipHideTimer: null,
    tooltipId: null
  };

  const dom = {};

  const ICONS = {
    search: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="21" cy="21" r="12"></circle><path d="m30 30 8.5 8.5"></path><path d="M16 21h10M21 16v10"></path></svg>',
    database: '<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="12" rx="14" ry="5.5"></ellipse><path d="M10 12v10c0 3 6.3 5.5 14 5.5s14-2.5 14-5.5V12"></path><path d="M10 22v10c0 3 6.3 5.5 14 5.5s14-2.5 14-5.5V22"></path><path d="M8 40 40 8"></path></svg>',
    empty: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 16.5h12l3.2 4H40v17.5H8z"></path><path d="M8 16.5V10h11l3 4h12v2.5"></path><path d="M18 29h12M24 23v12"></path></svg>',
    shield: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 7 38 13v10c0 8.5-5.6 14.2-14 18-8.4-3.8-14-9.5-14-18V13z"></path><path d="m17 24 5 5 9-10"></path></svg>',
    alert: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="17"></circle><path d="M24 14v13"></path><circle cx="24" cy="33" r="1.6" fill="currentColor" stroke="none"></circle></svg>',
    file: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"></path><path d="M14 3v5h5"></path><path d="M9 12h6M9 16h6"></path></svg>',
    lock: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="7" width="9" height="6.5" rx="1"></rect><path d="M5.5 7V5.3a2.5 2.5 0 0 1 5 0V7"></path></svg>'
  };

  /* =========================================================
     初始化与路由
     ========================================================= */

  function initVariant() {
    let variant = 'A';
    try {
      const params = new URLSearchParams(window.location.search);
      if ((params.get('variant') || '').toUpperCase() === 'B') variant = 'B';
    } catch (err) { /* ignore */ }
    state.variant = variant;
    document.body.dataset.variant = variant;
    try {
      state.productBarExpanded = sessionStorage.getItem('zlt.productBar.expanded') === '1';
      const saved = JSON.parse(sessionStorage.getItem('zlt.sidebarTree') || 'null');
      if (saved) {
        // 方案二左侧产品线菜单默认折叠收起，仅恢复分组状态
        state.sidebarTreeOpen = false;
        if (saved.group === null || D.BUSINESS_LINE_CATEGORIES.some(function (cat) { return cat.key === saved.group; })) {
          state.sidebarExpandedGroup = saved.group;
        }
      }
      if (variant === 'B') {
        const lastLine = sessionStorage.getItem('zlt.lastLine');
        if (lastLine && D.getBusinessLine(lastLine)) {
          state.businessLine = lastLine;
          const lastBl = D.getBusinessLine(lastLine);
          if (state.sidebarExpandedGroup !== lastBl.category && !saved) {
            state.sidebarExpandedGroup = lastBl.category;
          }
        }
      }
    } catch (err) { /* ignore */ }
  }

  function persistLastLine(id) {
    try { sessionStorage.setItem('zlt.lastLine', id || ''); } catch (err) { /* ignore */ }
  }

  function persistSidebarTree() {
    try {
      sessionStorage.setItem('zlt.sidebarTree', JSON.stringify({ open: state.sidebarTreeOpen, group: state.sidebarExpandedGroup }));
    } catch (err) { /* ignore */ }
  }

  function switchVariant(variant) {
    const v = variant === 'B' ? 'B' : 'A';
    state.variant = v;
    document.body.dataset.variant = v;
    if (v === 'B') {
      const bl = D.getBusinessLine(state.businessLine);
      if (bl) {
        state.sidebarExpandedGroup = bl.category;
        state.sidebarTreeOpen = false;
        persistSidebarTree();
        persistLastLine(state.businessLine);
      }
    }
    const targetHash = v === 'B'
      ? '#/supply?line=' + encodeURIComponent(state.businessLine)
      : '#/supply';
    try {
      const params = new URLSearchParams(window.location.search);
      if (v === 'B') params.set('variant', 'B'); else params.delete('variant');
      const query = params.toString();
      history.replaceState(null, '', window.location.pathname + (query ? '?' + query : '') + targetHash);
    } catch (err) {
      if (window.location.hash !== targetHash) window.location.hash = targetHash;
    }
    handleRoute();
  }

  function init() {
    initVariant();
    cacheDom();
    bindGlobalEvents();
    bindWorkbenchEvents();
    bindQueryEvents();
    bindDetailEvents();
    bindEditEvents();
    bindDeleteEvents();
    bindImportEvents();
    bindHelpEvents();
    initBackToTop();

    renderProductChips();
    renderLibraryTabs();
    updateRoleUI();
    renderDatasetStrip();
    renderConditions();
    renderResultHead();
    renderResults();
    handleRoute();
    loadBrowseList();

    if (window.ZLT.ai && typeof window.ZLT.ai.init === 'function') {
      window.ZLT.ai.init();
    }

    window.ZLT.app = {
      state: state,
      toast: toast,
      openDetail: openDetail,
      applyTransfer: applyTransfer,
      switchDataset: switchDataset,
      goSupply: goSupply,
      getCurrentDataset: currentDataset,
      getCurrentSchema: currentSchema,
      refreshAfterExternalChange: function () {
        renderDatasetStrip();
        if (state.hasQueried) rerunCurrent();
      }
    };
  }

  function cacheDom() {
    const ids = [
      'viewSupply', 'viewAi', 'breadcrumb', 'breadcrumbPath', 'aiEntryBtn', 'aiEntryText', 'productTip',
      'transferBanner', 'transferText', 'clearTransfer', 'libraryTabs', 'priceSubtabs', 'maintainerActions',
      'editMenuWrap', 'editToggleBtn', 'newRecordBtn', 'importBtn', 'batchDeleteBtn',
      'sideZltBtn', 'sideZltBBtn', 'sideTree', 'sideCollapseBtn',
      'productSection', 'currentLineChip', 'currentLineCat', 'toggleProductPanel', 'productToggleText', 'productPanel',
      'lineHeader', 'lineHeaderName', 'lineHeaderCat', 'lineIntroBtn',
      'queryBar', 'queryContext', 'querySearch', 'globalSearch', 'clearKeyword', 'exactToggle', 'searchBtn',
      'querySummary', 'queryReset', 'queryExpand', 'filterBadge', 'queryPanel',
      'querySearchField', 'queryExactCheck', 'queryFieldsWrap', 'queryActions', 'conditionTags', 'queryFields', 'queryError', 'panelReset', 'panelSearch', 'panelCollapse',
      'columnPanel', 'columnReset', 'columnAvailCount', 'columnShowCount',
      'columnAvailList', 'columnShowList',
      'matchHint', 'tableWrap', 'tableHeadSticky', 'dataTableHead', 'tableHeadCols', 'tableBodyCols', 'tableBodyScroll',
      'tableXScroll', 'tableXSpacer',
      'dataTable', 'tableHead', 'tableBody', 'emptyState', 'pager', 'resultRegion',
      'detailDrawerMask', 'detailSub', 'detailBody', 'detailHint',
      'detailClose', 'detailCloseBtn', 'detailPdfBtn', 'detailPrintBtn', 'detailEditBtn',
      'editDrawerMask', 'editDrawerTitle', 'editSub', 'editBody', 'editClose', 'editCancel',
      'editSave', 'deleteModal', 'deleteTitle', 'deleteBody', 'confirmDelete', 'importModal',
      'importSub', 'importStepper', 'importBody', 'importFoot', 'helpModal',
      'toast', 'printRoot', 'backToTop'
    ];
    ids.forEach(function (id) {
      dom[id] = document.getElementById(id);
    });
  }

  function parseHashRoute() {
    const raw = (window.location.hash || '#/supply').replace(/^#/, '');
    const parts = raw.split('?');
    const path = parts[0] || '/supply';
    const params = new URLSearchParams(parts[1] || '');
    return { path: path, line: params.get('line') };
  }

  function handleRoute() {
    const r = parseHashRoute();
    const aiRequested = r.path === '/ai-ask';
    if (aiRequested && !state.aiAllowed) {
      toast('当前账号无 AI 问数权限（演示）', 'error');
      const denyTarget = state.variant === 'B'
        ? '#/supply?line=' + encodeURIComponent(state.businessLine)
        : '#/supply';
      if (window.location.hash !== denyTarget) window.location.hash = denyTarget;
      return;
    }
    const isAi = aiRequested;
    state.route = isAi ? 'ai' : 'supply';
    let lineSwitched = false;
    if (!isAi && r.line && D.getBusinessLine(r.line)) {
      const bl = D.getBusinessLine(r.line);
      lineSwitched = state.businessLine !== r.line;
      state.businessLine = r.line;
      state.sidebarExpandedGroup = bl.category;
      persistSidebarTree();
      persistLastLine(r.line);
      if (lineSwitched) resetContextState();
    }
    if (!isAi && state.variant === 'B') {
      const wantHash = '#/supply?line=' + encodeURIComponent(state.businessLine);
      if (window.location.hash !== wantHash) {
        try {
          history.replaceState(null, '', window.location.pathname + window.location.search + wantHash);
        } catch (err) { /* ignore */ }
      }
    }
    if (dom.viewSupply) dom.viewSupply.hidden = isAi;
    if (dom.viewAi) dom.viewAi.hidden = !isAi;
    document.body.dataset.app = state.route;
    renderBreadcrumb();
    renderProductChips();
    renderLibraryTabs();
    closeAllLayers();
    closeEditMenu();
    closeColumnPanel();
    closeProductPanel();
    hideTooltip();
    if (!isAi) {
      renderDatasetStrip();
      renderQueryBar();
      renderResultHead();
      renderResults();
      if (lineSwitched) loadBrowseList();
    }
    if (isAi) document.body.classList.remove('has-sticky-pager');
    window.scrollTo(0, 0);
    updateBackToTop();
    if (isAi && window.ZLT.ai && typeof window.ZLT.ai.onRoute === 'function') {
      window.ZLT.ai.onRoute(true);
    }
  }

  function renderBreadcrumb() {
    if (!dom.breadcrumbPath) return;
    const isAi = state.route === 'ai';
    const homeIcon = '<svg class="breadcrumb-home" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 9.2 10 3l7 6.2V17H3z"></path><path d="M7.8 17v-5h4.4v5"></path></svg>';
    const sep = '<span class="sep">&gt;</span>';
    let html = homeIcon + '<span>首页</span>' + sep + '<span>智慧运营</span>' + sep;
    if (isAi) {
      html += '<span>智链通</span>' + sep + '<strong>AI智能问答</strong>';
    } else if (state.variant === 'B') {
      const bl = D.getBusinessLine(state.businessLine);
      html += '<span>智链通</span>' + sep + '<span>' + U.escapeHtml(bl ? bl.categoryName : '') + '</span>' + sep +
        '<strong>' + U.escapeHtml(bl ? bl.name : '') + '</strong>';
    } else {
      html += '<strong>智链通</strong>';
    }
    dom.breadcrumbPath.innerHTML = html;
    if (dom.aiEntryBtn) {
      dom.aiEntryBtn.hidden = !state.aiAllowed;
      dom.aiEntryBtn.classList.toggle('is-back', isAi);
      if (dom.aiEntryText) dom.aiEntryText.textContent = isAi ? '返回主工作台' : 'AI智能问答';
      dom.aiEntryBtn.setAttribute('aria-label', isAi ? '返回主工作台' : 'AI智能问答');
    }
  }

  function goSupply() {
    const target = (state.variant === 'B' && state.businessLine)
      ? '#/supply?line=' + encodeURIComponent(state.businessLine)
      : '#/supply';
    if (window.location.hash === target || window.location.hash === '') {
      handleRoute();
      return;
    }
    if (state.variant === 'B' && window.location.hash === '#/supply') {
      try {
        history.replaceState(null, '', window.location.pathname + window.location.search + target);
      } catch (err) { /* ignore */ }
      handleRoute();
      return;
    }
    window.location.hash = target;
  }

  function goAi() {
    if (!state.aiAllowed) {
      toast('当前账号无 AI 问数权限（演示）', 'error');
      return;
    }
    if (window.location.hash !== '#/ai-ask') {
      window.location.hash = '#/ai-ask';
    } else {
      handleRoute();
    }
  }

  /* =========================================================
     角色与字典渲染
     ========================================================= */

  function updateRoleUI() {
    document.body.dataset.role = state.role;
    state.editMenuOpen = false;
    renderMaintainerActions();
  }

  function renderProductChips() {
    renderProductNav();
  }

  function applyProductPanelState() {
    if (!dom.productPanel) return;
    const expanded = !!state.productBarExpanded;
    dom.productPanel.hidden = !expanded;
    if (dom.toggleProductPanel) {
      dom.toggleProductPanel.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      dom.toggleProductPanel.classList.toggle('is-open', expanded);
    }
    if (expanded) renderProductPanel();
  }

  function renderProductPanel() {
    if (!dom.productPanel) return;
    dom.productPanel.innerHTML = D.BUSINESS_LINE_CATEGORIES.map(function (cat) {
      const items = D.getBusinessLinesByCategory(cat.key).map(function (bl) {
        const active = state.businessLine === bl.id;
        return '<button type="button" class="chip' + (active ? ' is-active' : '') +
          '" data-bl="' + U.escapeHtml(bl.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
          U.escapeHtml(bl.name) + '</button>';
      }).join('');
      return '<div class="product-group" data-cat="' + cat.key + '">' +
        '<div class="product-group__title">' + U.escapeHtml(cat.label) + ' (' + cat.count + ')</div>' +
        '<div class="chips">' + items + '</div></div>';
    }).join('');
  }

  function setProductBarExpanded(expanded) {
    state.productBarExpanded = !!expanded;
    try { sessionStorage.setItem('zlt.productBar.expanded', state.productBarExpanded ? '1' : '0'); } catch (err) { /* ignore */ }
    if (dom.productToggleText) dom.productToggleText.textContent = '全部产品线 (' + D.BUSINESS_LINES.length + ')';
    applyProductPanelState();
    if (state.productBarExpanded) {
      // 重新渲染时保持选中项状态
      renderProductPanel();
    }
  }

  function closeProductPanel() {
    if (!state.productBarExpanded) return;
    state.productBarExpanded = false;
    try { sessionStorage.setItem('zlt.productBar.expanded', '0'); } catch (err) { /* ignore */ }
    applyProductPanelState();
  }

  function updateSidebarVariantState() {
    const isB = state.variant === 'B';
    if (dom.sideZltBtn) {
      dom.sideZltBtn.classList.toggle('is-active', !isB);
      if (!isB) dom.sideZltBtn.setAttribute('aria-current', 'page');
      else dom.sideZltBtn.removeAttribute('aria-current');
    }
    if (dom.sideZltBBtn) {
      dom.sideZltBBtn.classList.toggle('is-active', isB);
      if (isB) dom.sideZltBBtn.setAttribute('aria-current', 'page');
      else dom.sideZltBBtn.removeAttribute('aria-current');
    }
  }

  function renderProductNav() {
    document.body.dataset.variant = state.variant;
    updateSidebarVariantState();
    const bl = D.getBusinessLine(state.businessLine);
    if (dom.aiEntryBtn) {
      const aiHost = state.variant === 'A'
        ? document.getElementById('productBar')
        : document.querySelector('.library-actions');
      if (aiHost && dom.aiEntryBtn.parentElement !== aiHost) aiHost.appendChild(dom.aiEntryBtn);
    }
    if (state.variant === 'B') {
      if (dom.productSection) dom.productSection.hidden = true;
      if (dom.lineHeader) dom.lineHeader.hidden = false;
      if (dom.lineHeaderName) {
        dom.lineHeaderName.textContent = bl ? bl.name : '';
        dom.lineHeaderName.dataset.bl = bl ? bl.id : '';
      }
      if (dom.lineHeaderCat) dom.lineHeaderCat.textContent = bl ? bl.categoryName : '';
      if (dom.lineIntroBtn) dom.lineIntroBtn.dataset.bl = bl ? bl.id : '';
      if (dom.sideTree) dom.sideTree.hidden = false;
      renderSideTree();
      return;
    }
    if (dom.productSection) dom.productSection.hidden = false;
    if (dom.lineHeader) dom.lineHeader.hidden = true;
    if (dom.currentLineChip) dom.currentLineChip.textContent = bl ? bl.name : '';
    if (dom.toggleProductPanel) dom.toggleProductPanel.dataset.bl = bl ? bl.id : '';
    applyProductPanelState();
    if (dom.sideTree) {
      dom.sideTree.hidden = true;
      dom.sideTree.innerHTML = '';
    }
    if (dom.sideZltBBtn) {
      dom.sideZltBBtn.setAttribute('aria-expanded', 'false');
      dom.sideZltBBtn.classList.remove('is-open');
    }
  }

  function renderSideTree() {
    if (state.variant !== 'B' || !dom.sideTree) return;
    const open = !!state.sidebarTreeOpen;
    dom.sideTree.hidden = !open;
    if (dom.sideZltBBtn) {
      dom.sideZltBBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      dom.sideZltBBtn.classList.toggle('is-open', open);
    }
    if (!open) {
      dom.sideTree.innerHTML = '';
      return;
    }
    let html = '';
    D.BUSINESS_LINE_CATEGORIES.forEach(function (cat) {
      const expanded = state.sidebarExpandedGroup === cat.key;
      html += '<div class="side-group' + (expanded ? ' is-open' : '') + '" data-group="' + cat.key + '">' +
        '<button type="button" class="side-group__btn" data-group-toggle="' + cat.key + '" aria-expanded="' + (expanded ? 'true' : 'false') + '">' +
        '<span class="side-group__label">' + U.escapeHtml(cat.label) + '</span>' +
        '<span class="side-group__caret" aria-hidden="true"></span></button>' +
        '<div class="side-group__items"' + (expanded ? '' : ' hidden') + '>';
      D.getBusinessLinesByCategory(cat.key).forEach(function (bl) {
        const active = state.route !== 'ai' && state.businessLine === bl.id;
        html += '<button type="button" class="side-leaf' + (active ? ' is-active' : '') + '" data-line="' + U.escapeHtml(bl.id) +
          '" aria-current="' + (active ? 'page' : 'false') + '" title="' + U.escapeHtml(bl.name) + '">' +
          U.escapeHtml(bl.name) + '</button>';
      });
      html += '</div></div>';
    });
    if (state.aiAllowed) {
      const aiActive = state.route === 'ai';
      html += '<button type="button" class="side-leaf side-leaf--ai' + (aiActive ? ' is-active' : '') +
        '" data-side-ai="1" aria-current="' + (aiActive ? 'page' : 'false') + '">AI智能问答</button>';
    }
    dom.sideTree.innerHTML = html;
  }

  function setSidebarCollapsed(collapsed) {
    document.body.classList.toggle('sidebar-collapsed', collapsed);
    if (dom.sideCollapseBtn) {
      const text = dom.sideCollapseBtn.querySelector('.side-collapse__text');
      if (text) text.textContent = collapsed ? '展开菜单' : '收起菜单';
      dom.sideCollapseBtn.title = collapsed ? '展开菜单' : '收起菜单';
    }
  }

  function renderLibraryTabs() {
    dom.libraryTabs.innerHTML = D.LIBRARIES.map(function (lib) {
      return '<button type="button" class="lib-tab' + (state.library === lib.id ? ' is-active' : '') +
        '" role="tab" aria-selected="' + (state.library === lib.id ? 'true' : 'false') +
        '" data-lib="' + U.escapeHtml(lib.id) + '">' + U.escapeHtml(lib.name) + '</button>';
    }).join('');
    renderPriceSubtabs();
  }

  function priceTabsConfig() {
    if (state.library !== 'price') return null;
    const key = state.businessLine + '.price';
    return D.PRICE_TABS && D.PRICE_TABS[key] ? D.PRICE_TABS[key] : null;
  }

  function isSpecialPriceTab() {
    if (state.library !== 'price') return false;
    const dataset = currentDataset();
    const cfg = priceTabsConfig();
    if (!dataset || !cfg || !cfg.schemaKeys) return false;
    return cfg.schemaKeys.SUBCONTRACT === dataset.schema || cfg.schemaKeys.MATERIAL === dataset.schema;
  }

  function renderPriceSubtabs() {
    if (!dom.priceSubtabs) return;
    const cfg = priceTabsConfig();
    if (!cfg) {
      dom.priceSubtabs.hidden = true;
      dom.priceSubtabs.innerHTML = '';
      return;
    }
    dom.priceSubtabs.hidden = false;
    dom.priceSubtabs.innerHTML = cfg.tabs.map(function (tab) {
      const active = state.priceTab === tab.id;
      return '<button type="button" class="price-subtab' + (active ? ' is-active' : '') +
        '" role="tab" aria-selected="' + (active ? 'true' : 'false') +
        '" data-price-tab="' + U.escapeHtml(tab.id) + '">' + U.escapeHtml(tab.label) + '</button>';
    }).join('');
  }

  function switchPriceTab(tabId) {
    if (!tabId || state.priceTab === tabId) return;
    const cfg = priceTabsConfig();
    if (!cfg || !cfg.tabs.some(function (tab) { return tab.id === tabId; })) return;
    state.priceTab = tabId;
    if (D.applyPriceTab) D.applyPriceTab(state.businessLine, tabId);
    resetContextState(false, true);
    renderLibraryTabs();
    renderDatasetStrip();
    renderConditions();
    renderResultHead();
    renderResults();
    closeAllLayers();
    loadBrowseList();
  }

  function renderMaintainerActions() {
    const isMaintainer = state.role === 'library_maintainer';
    if (!isMaintainer) {
      state.editMenuOpen = false;
      if (dom.editMenuWrap) dom.editMenuWrap.hidden = true;
      if (dom.maintainerActions) dom.maintainerActions.hidden = true;
      return;
    }
    if (dom.editMenuWrap) dom.editMenuWrap.hidden = false;
    if (dom.maintainerActions) dom.maintainerActions.hidden = !state.editMenuOpen;
    if (dom.editToggleBtn) {
      dom.editToggleBtn.classList.toggle('is-open', state.editMenuOpen);
      dom.editToggleBtn.setAttribute('aria-expanded', state.editMenuOpen ? 'true' : 'false');
    }
    const canWrite = canMaintainCurrent();
    dom.newRecordBtn.disabled = !canWrite;
    dom.importBtn.disabled = !canWrite;
    dom.batchDeleteBtn.disabled = !canWrite;
    dom.batchDeleteBtn.textContent = state.selection.size ? '批量删除（' + state.selection.size + '）' : '批量删除';
  }

  function closeEditMenu() {
    if (!state.editMenuOpen) return;
    state.editMenuOpen = false;
    if (dom.maintainerActions) dom.maintainerActions.hidden = true;
    if (dom.editToggleBtn) {
      dom.editToggleBtn.classList.remove('is-open');
      dom.editToggleBtn.setAttribute('aria-expanded', 'false');
    }
  }

  function canMaintainCurrent() {
    if (state.role !== 'library_maintainer' || !state.businessLine) return false;
    const dataset = currentDataset();
    return !!dataset && dataset.status === 'ready';
  }

  function currentDataset() {
    if (!state.businessLine) return null;
    return D.getDataset(state.businessLine, state.library);
  }

  function currentSchema() {
    const dataset = currentDataset();
    return dataset ? (D.SCHEMAS[dataset.schema] || []) : [];
  }

  function datasetLabel(dataset) {
    if (!dataset) return '';
    const bl = D.getBusinessLine(state.businessLine);
    const lib = D.getLibrary(state.library);
    return (bl ? bl.name : state.businessLine) + ' · ' + (lib ? lib.name : state.library);
  }

  function renderDatasetStrip() {
    // 数据集说明条已移除；此处同步维护动作与查询区状态。
    renderMaintainerActions();
    renderQueryBar();
  }

  /* =========================================================
     产品线气泡
     ========================================================= */

  function startTooltip(btn) {
    clearTimeout(state.tooltipTimer);
    state.tooltipTimer = setTimeout(function () {
      showTooltip(btn);
    }, 300);
  }

  function showTooltip(btn) {
    const id = btn.dataset.bl;
    const bl = D.getBusinessLine(id);
    if (!bl) return;
    state.tooltipId = id;
    document.getElementById('productTipName').textContent = bl.name;
    document.getElementById('productTipText').textContent = bl.intro;
    dom.productTip.hidden = false;
    dom.productTip.classList.remove('is-visible');
    const rect = btn.getBoundingClientRect();
    const tipRect = dom.productTip.getBoundingClientRect();
    let left = rect.left + rect.width / 2 - tipRect.width / 2;
    left = U.clamp(left, 10, window.innerWidth - tipRect.width - 10);
    let top = rect.bottom + 8;
    if (top + tipRect.height > window.innerHeight - 10) {
      top = rect.top - tipRect.height - 8;
    }
    dom.productTip.style.left = left + 'px';
    dom.productTip.style.top = top + 'px';
    requestAnimationFrame(function () {
      dom.productTip.classList.add('is-visible');
    });
  }

  function hideTooltip() {
    clearTimeout(state.tooltipTimer);
    clearTimeout(state.tooltipHideTimer);
    state.tooltipId = null;
    dom.productTip.classList.remove('is-visible');
    state.tooltipHideTimer = setTimeout(function () {
      if (!dom.productTip.classList.contains('is-visible')) dom.productTip.hidden = true;
    }, 150);
  }

  function selectBusinessLine(id, opts) {
    if (!id) return;
    const options = opts || {};
    const bl = D.getBusinessLine(id);
    if (!bl) return;
    if (state.businessLine === id) {
      if (state.variant === 'A' && options.fromPanel) {
        setTimeout(function () { closeProductPanel(); }, 150);
      }
      return;
    }
    state.businessLine = id;
    if (state.variant === 'B') {
      state.sidebarExpandedGroup = bl.category;
      state.sidebarTreeOpen = true;
      persistSidebarTree();
      persistLastLine(id);
      if (window.location.hash.indexOf('#/ai-ask') !== 0) {
        try {
          history.replaceState(null, '', window.location.pathname + window.location.search + '#/supply?line=' + encodeURIComponent(id));
        } catch (err) { /* ignore */ }
      }
    }
    const deferProductClose = state.variant === 'A' && !!options.fromPanel;
    resetContextState(deferProductClose);
    renderProductChips();
    renderLibraryTabs();
    renderBreadcrumb();
    renderDatasetStrip();
    renderConditions();
    renderResultHead();
    renderResults();
    closeAllLayers();
    loadBrowseList();
    if (deferProductClose) {
      setTimeout(function () { closeProductPanel(); }, 150);
    }
  }

  function switchLibrary(id) {
    if (!id || state.library === id) return;
    state.library = id;
    resetContextState();
    renderLibraryTabs();
    renderDatasetStrip();
    renderConditions();
    renderResultHead();
    renderResults();
    closeAllLayers();
    loadBrowseList();
  }

  function resetContextState(deferProductClose, keepPriceTab) {
    closeColumnPanel();
    if (!deferProductClose) closeProductPanel();
    if (!keepPriceTab) state.priceTab = 'SUBCONTRACT';
    if (D.applyPriceTab && state.businessLine) D.applyPriceTab(state.businessLine, state.priceTab);
    resetTableScroll();
    cancelKeywordFilterLive();
    keywordComposing = false;
    state.keyword = '';
    state.keywordExact = false;
    state.filters = [];
    state.page = 1;
    state.hasQueried = false;
    state.loading = false;
    state.viewMode = 'browse';
    state.queryBarCollapsed = true;
    state.rows = [];
    state.total = 0;
    state.totalPages = 1;
    state.relevanceMode = false;
    state.weakHint = false;
    state.lastQuery = null;
    state.selection = new Set();
    state.explicitSort = false;
    state.transfer = null;
    state.queryToken += 1;
    state.editMenuOpen = false;
    dom.transferBanner.hidden = true;
    dom.matchHint.hidden = true;
    clearQueryError();
    const dataset = currentDataset();
    state.resultStatus = dataset && dataset.status !== 'ready' ? 'dataset' : 'initial';
  }

  /**
   * 浏览态：选中就绪数据集后展示全部记录（无关键词/字段条件），
   * 摘要为“共 N 条 · 浏览全部”；条件查询需至少一个有效条件。
   */
  function loadBrowseList() {
    const dataset = currentDataset();
    if (!dataset || dataset.status !== 'ready') return false;
    const schema = currentSchema();
    const records = dataset.records.filter(function (r) { return r.recordStatus !== 'deleted'; });
    const result = U.queryRecords(records, schema, {
      keyword: '',
      exact: false,
      filters: [],
      sortField: state.sortField,
      sortDir: state.sortDirection,
      explicitSort: false,
      page: 1,
      pageSize: state.pageSize
    });
    applyQueryResult(result);
    state.hasQueried = true;
    state.loading = false;
    state.explicitSort = false;
    state.viewMode = 'browse';
    state.selection = new Set();
    state.editMenuOpen = false;
    state.lastQuery = {
      keyword: '',
      exact: false,
      filters: [],
      sortField: state.sortField,
      sortDir: state.sortDirection
    };
    state.resultStatus = result.total ? 'success' : 'empty';
    renderProductChips();
    renderMaintainerActions();
    renderQueryBar();
    renderResultHead();
    renderResults();
  }

  function switchDataset(businessLineId, libraryType) {
    if (!businessLineId) return;
    state.businessLine = businessLineId;
    state.library = libraryType || 'resource';
    if (state.variant === 'B') {
      const bl = D.getBusinessLine(businessLineId);
      if (bl) {
        state.sidebarExpandedGroup = bl.category;
        state.sidebarTreeOpen = true;
        persistSidebarTree();
      }
    }
    resetContextState();
    renderProductChips();
    renderLibraryTabs();
    renderBreadcrumb();
    renderDatasetStrip();
    renderConditions();
    renderResultHead();
    renderResults();
    loadBrowseList();
  }

  /* =========================================================
     查询与结果
     ========================================================= */

  function validateQuery() {
    if (!state.businessLine) {
      toast('请先选择产品线', 'error');
      return false;
    }
    clearQueryError();
    return true;
  }

  function executeQuery() {
    if (state.loading) return;
    resetTableScroll();
    const dataset = currentDataset();
    if (!state.businessLine || !dataset) {
      toast('请先选择产品线', 'error');
      return;
    }
    if (dataset.status !== 'ready') {
      state.resultStatus = 'dataset';
      state.hasQueried = false;
      renderResultHead();
      renderResults();
      return;
    }
    if (!validateQuery()) return;
    const keyword = String(state.keyword || '').trim();
    const exact = !!state.keywordExact;
    const filters = state.filters.slice();
    state.viewMode = (keyword || filters.length) ? 'query' : 'browse';
    state.hasQueried = true;
    state.loading = true;
    state.page = 1;
    const queryToken = ++state.queryToken;
    state.explicitSort = false;
    state.selection = new Set();
    state.resultStatus = 'loading';
    renderProductChips();
    renderMaintainerActions();
    renderResultHead();
    renderResults();
    const requestId = U.nextId('QRY');
    const pageSize = state.pageSize;

    setTimeout(function () {
      if (queryToken !== state.queryToken) return;
      const schema = currentSchema();
      const records = dataset.records.filter(function (r) { return r.recordStatus !== 'deleted'; });
      const result = U.queryRecords(records, schema, {
        keyword: keyword,
        exact: exact,
        filters: filters,
        sortField: state.sortField,
        sortDir: state.sortDirection,
        explicitSort: false,
        page: 1,
        pageSize: pageSize
      });
      applyQueryResult(result);
      state.lastQuery = {
        keyword: keyword,
        exact: exact,
        filters: filters,
        sortField: state.sortField,
        sortDir: state.sortDirection,
        requestId: requestId
      };
      state.loading = false;
      state.resultStatus = result.total ? 'success' : 'empty';
      renderProductChips();
      renderMaintainerActions();
      renderConditions();
      renderResultHead();
      renderResults();
      renderDatasetStrip();
    }, 420);
  }

  function applyQueryResult(result) {
    state.rows = result.rows;
    state.total = result.total;
    state.page = result.page;
    state.totalPages = result.totalPages;
    state.relevanceMode = result.relevanceMode;
    state.weakHint = result.weakHint;
  }

  function rerunCurrent(overrides) {
    if (!state.lastQuery || !state.businessLine) return;
    const dataset = currentDataset();
    if (!dataset || dataset.status !== 'ready') return;
    const schema = currentSchema();
    const records = dataset.records.filter(function (r) { return r.recordStatus !== 'deleted'; });
    const query = Object.assign({}, state.lastQuery, overrides || {}, {
      sortField: state.sortField,
      sortDir: state.sortDirection,
      page: state.page,
      pageSize: state.pageSize,
      explicitSort: state.explicitSort
    });
    const result = U.queryRecords(records, schema, query);
    applyQueryResult(result);
    state.viewMode = (String(query.keyword || '').trim() || (query.filters && query.filters.length)) ? 'query' : 'browse';
    state.resultStatus = result.total ? 'success' : 'empty';
    renderResultHead();
    renderResults();
  }

  function renderConditions() {
    const hasCondition = !!(String(state.keyword || '').trim() || state.filters.length);
    if (dom.queryReset) dom.queryReset.hidden = !hasCondition;
    if (dom.queryConditions) dom.queryConditions.hidden = true;
    if (dom.filterBadge) dom.filterBadge.hidden = true;
    syncQueryBarHeight();
  }

  function renderResultHead() {
    if (!dom.querySummary) return;
    let text = '';
    if (state.loading || state.resultStatus === 'loading') {
      text = '查询中…';
    } else if (state.resultStatus === 'success' || state.resultStatus === 'empty') {
      const last = state.lastQuery || {};
      let mode;
      if (state.viewMode === 'browse') mode = '浏览全部';
      else if (last.exact) mode = '精确匹配';
      else if (last.keyword) mode = '模糊匹配';
      else mode = '字段条件';
      text = '共 ' + state.total + ' 条 · ' + mode;
    } else if (state.resultStatus === 'dataset') {
      const dataset = currentDataset();
      const status = dataset ? D.STATUS_META[dataset.status] : null;
      text = status ? status.label : '数据集未就绪';
    }
    dom.querySummary.textContent = text;
  }

  function fieldName(code, schema) {
    if (code === 'updatedAt') return '数据更新时间';
    const field = schema.find(function (f) { return f.code === code; });
    return field ? field.name : code;
  }

  function renderResults() {
    dom.resultRegion.classList.toggle('is-empty-view', state.resultStatus !== 'success');
    if (state.loading || state.resultStatus === 'loading') {
      dom.tableWrap.hidden = true;
      dom.pager.hidden = true;
      dom.matchHint.hidden = true;
      dom.emptyState.hidden = false;
      dom.emptyState.innerHTML = '<div class="loading-state"><div class="loading-state__spinner"></div>' +
        '<div>正在查询 ' + U.escapeHtml(datasetLabel(currentDataset())) + '…</div>' +
        '<div style="font-size:11px;color:#9aa8b5;">校验字段白名单 · 计算匹配度 · 稳定排序</div></div>';
      return;
    }
    if (state.resultStatus === 'success') {
      dom.emptyState.hidden = true;
      dom.tableWrap.hidden = false;
      dom.matchHint.hidden = !(state.weakHint && state.relevanceMode);
      if (state.weakHint && state.relevanceMode) {
        dom.matchHint.innerHTML =
          '<span class="match-hint__icon">!</span>' +
          '<span>更多弱匹配记录，建议切换「精确搜索」或细化关键词。当前首屏高匹配占比 ' +
          Math.round((state.rows.filter(function (r) { return r.match && r.match.score >= 50; }).length / Math.max(1, state.rows.length)) * 100) +
          '%。</span>' +
          '<button type="button" class="btn btn--plain btn--sm" data-action="exact-on">切换为精确搜索</button>';
      }
      renderTable();
      renderPager();
      return;
    }
    dom.tableWrap.hidden = true;
    dom.pager.hidden = true;
    dom.matchHint.hidden = true;
    dom.emptyState.hidden = false;
    dom.emptyState.innerHTML = buildEmptyStateHtml();
  }

  function buildEmptyStateHtml() {
    if (state.resultStatus === 'dataset') {
      const dataset = currentDataset();
      const status = D.STATUS_META[dataset.status] || D.STATUS_META.unconfigured;
      const extra = dataset.status === 'disabled'
        ? '该数据集已暂停，重新启用须经数据责任人复核（G9）；页面不会用 0 条结果误导为“无数据”。'
        : dataset.status === 'empty_confirmed'
          ? '“业务确认无数据”与“查询无结果”是两种不同状态，当前不会被误读为漏数。'
          : '请联系数据集责任人确认交付/配置计划；你也可以先查看已完成的数据集示例。';
      return '<div class="empty-state__status-row"><span class="status-dot status-dot--' + status.dot + '"></span>' +
        '<span class="badge badge--' + status.tone + '">' + U.escapeHtml(status.label) + '</span>' +
        '<span style="font-size:11px;color:#9aa8b5;">' + U.escapeHtml(dataset.key) + '</span></div>' +
        '<div class="empty-state__icon">' + ICONS.database + '</div>' +
        '<div class="empty-state__title">' + U.escapeHtml(status.desc) + '</div>' +
        '<div class="empty-state__desc">' + U.escapeHtml(extra) + '</div>' +
        '<div class="dataset-state-card">' +
        '<div class="dataset-state-card__head"><span class="dataset-state-card__title">数据集准备信息</span></div>' +
        '<div class="dataset-state-card__facts">' +
        '<span>产品线：<strong>' + U.escapeHtml((D.getBusinessLine(state.businessLine) || {}).name || '—') + '</strong></span>' +
        '<span>库别：<strong>' + U.escapeHtml((D.getLibrary(state.library) || {}).name || '—') + '</strong></span>' +
        '<span>数据集代码：<strong>' + U.escapeHtml(dataset.key) + '</strong></span>' +
        '<span>schema：<strong>' + U.escapeHtml(dataset.datasetVersion || '—') + '</strong></span>' +
        '<span>数据责任人：<strong>' + U.escapeHtml(dataset.owner || '待指定') + '</strong></span>' +
        '<span>最近发布：<strong>' + U.escapeHtml(dataset.publishedAt || '—') + '</strong></span>' +
        '</div></div>' +
        '<div class="empty-state__actions"><button type="button" class="btn btn--primary" data-action="ready-demo">查看已就绪示例：数据中心 / 资源库</button>' +
        '<button type="button" class="btn btn--plain" data-action="refresh-status">刷新状态</button></div>';
    }
    if (state.resultStatus === 'empty') {
      const exact = !!(state.lastQuery && state.lastQuery.exact);
      if (exact) {
        return '<div class="empty-state__icon">' + ICONS.search + '</div>' +
          '<div class="empty-state__title">精确搜索未找到完全相等的记录</div>' +
          '<div class="empty-state__desc">当前关键词「' + U.escapeHtml(state.keyword) + '」没有命中任何字段值。可取消“精确搜索”，改为模糊匹配后重试。</div>' +
          '<div class="empty-state__actions"><button type="button" class="btn btn--primary" data-action="exact-off">取消精确搜索，改为模糊匹配</button>' +
          '<button type="button" class="btn btn--plain" data-action="focus-keyword">调整关键词</button></div>';
      }
      return '<div class="empty-state__icon">' + ICONS.empty + '</div>' +
        '<div class="empty-state__title">未找到匹配记录</div>' +
        '<div class="empty-state__desc">当前条件没有命中。请调整关键词或字段条件；若输入的是短词，可尝试更完整的词。</div>' +
        '<div class="empty-state__actions"><button type="button" class="btn btn--plain" data-action="focus-keyword">调整关键词</button>' +
        '<button type="button" class="btn btn--plain" data-action="reset-query">清空条件</button></div>';
    }
    if (state.resultStatus === 'error') {
      return '<div class="empty-state__icon">' + ICONS.alert + '</div>' +
        '<div class="empty-state__title">查询暂时失败</div>' +
        '<div class="empty-state__desc">已保留你的条件，可重试；不会产生任何数据变更。</div>' +
        '<div class="empty-state__actions"><button type="button" class="btn btn--primary" data-action="retry-query">重试查询</button></div>';
    }
    // initial
    if (!state.businessLine) {
      return '<div class="empty-state__icon">' + ICONS.search + '</div>' +
        '<div class="empty-state__title">请选择产品线</div>' +
        '<div class="empty-state__desc">选择产品线与数据库后，列表将自动展示全部记录。</div>' +
        '<div class="empty-state__actions"><button type="button" class="btn btn--plain" data-action="ready-demo">查看示例：数据中心 / 资源库</button></div>';
    }
    return '<div class="empty-state__icon">' + ICONS.search + '</div>' +
      '<div class="empty-state__title">已选择「' + U.escapeHtml(datasetLabel(currentDataset())) + '」</div>' +
      '<div class="empty-state__desc">列表将自动加载全部记录，可通过上方查询条件进行过滤。</div>';
  }

  /* =========================================================
     表格与分页
     ========================================================= */

  const COLUMN_DEFAULT_WIDTH = {
    unitLevel2: 104, unitLevel3: 118, projectName: 210, province: 110, cityDistrict: 110,
    resourceScarcity: 96, resourceCategory: 100, supplyContent: 290, supplierName: 190,
    actualPerformanceAmountWan: 172, cooperationYear: 100, contactName: 90, contactPhone: 120,
    updatedAt: 140, __priceStatus: 92,
    expertName: 110, expertPosition: 110, professionalTitle: 90, expertCategory: 96, domainTags: 240,
    costItemCategory: 180, featureDescription: 300, subcontractMode: 100,
    employerSuppliedMaterial: 84, measurementUnit: 84, taxStatus: 84,
    priceSource: 170, priceDate: 110,
    category: 100, subject: 220, planningCategory: 96, applicableStage: 96,
    keywords: 180, contentSummary: 280, source: 120,
    knowledgeType: 100, publicationDate: 100, contentTags: 160, keyClauses: 260, version: 70
  };

  function columnSchemaKey() {
    const dataset = currentDataset();
    return dataset ? dataset.schema : state.library;
  }

  function columnCatalog() {
    const schema = currentSchema();
    const list = [];
    const ordered = schema.map(function (field, index) { return { field: field, index: index }; });
    ordered.sort(function (a, b) {
      const ao = a.field.listOrder == null ? 9999 : a.field.listOrder;
      const bo = b.field.listOrder == null ? 9999 : b.field.listOrder;
      return ao === bo ? a.index - b.index : ao - bo;
    });
    ordered.forEach(function (entry) {
      const field = entry.field;
      // 仅查询专用且未用于列表展示的字段不进入表格列设置
      if (field.queryOnly && !field.listVisible) return;
      // 「已隐藏」类字段不进入可选列，避免新增无意义的空列
      if (field.maskRule === 'hidden') return;
      const displayName = field.listLabel || field.name;
      list.push({
        code: field.code,
        name: displayName,
        unit: field.listLabel ? '' : (field.unit || ''),
        type: field.type,
        maskRule: field.maskRule || 'none',
        listPriority: field.listPriority || 'normal',
        // 原型按字段类型通用排序；字段查询统一由「查询」面板完成
        sortable: true,
        queryable: !!field.queryable,
        keywordSearchable: !!field.keywordSearchable,
        defaultWidth: COLUMN_DEFAULT_WIDTH[field.code] || field.width || 140,
        defaultVisible: !!field.listVisible
      });
    });
    if (state.library === 'price') {
      list.push({
        code: '__priceStatus', name: '价格状态', type: 'status', unit: '',
        sortable: false, queryable: false, keywordSearchable: false,
        defaultWidth: COLUMN_DEFAULT_WIDTH.__priceStatus, defaultVisible: false
      });
    }
    list.push({
      code: 'updatedAt', name: '数据更新时间', type: 'datetime', unit: '',
      sortable: true, queryable: false, keywordSearchable: false,
      defaultWidth: COLUMN_DEFAULT_WIDTH.updatedAt, defaultVisible: false
    });
    return list;
  }

  function defaultColumnPrefs(catalog) {
    return {
      order: catalog.map(function (c) { return c.code; }),
      hidden: catalog.filter(function (c) { return !c.defaultVisible; }).map(function (c) { return c.code; }),
      widths: {}
    };
  }

  function getColumnPrefs(catalog) {
    const saved = state.columnPrefs[columnSchemaKey()];
    if (!saved) return defaultColumnPrefs(catalog);
    const codes = catalog.map(function (c) { return c.code; });
    const order = saved.order.filter(function (code) { return codes.indexOf(code) > -1; });
    codes.forEach(function (code) {
      if (order.indexOf(code) < 0) order.push(code);
    });
    return {
      order: order,
      hidden: saved.hidden.filter(function (code) { return codes.indexOf(code) > -1; }),
      widths: Object.assign({}, saved.widths)
    };
  }

  function saveColumnPrefs(prefs) {
    state.columnPrefs[columnSchemaKey()] = prefs;
  }

  function visibleColumnCodes(catalog, prefs) {
    return prefs.order.filter(function (code) { return prefs.hidden.indexOf(code) < 0; });
  }

  function tableColumns() {
    const catalog = columnCatalog();
    const prefs = getColumnPrefs(catalog);
    const byCode = {};
    catalog.forEach(function (c) { byCode[c.code] = c; });
    return visibleColumnCodes(catalog, prefs).map(function (code) {
      const c = byCode[code];
      return Object.assign({}, c, { width: prefs.widths[code] || c.defaultWidth });
    });
  }

  /* =========================================================
     列设置面板
     ========================================================= */

  function canConfigureColumns() {
    const dataset = currentDataset();
    return !!dataset && dataset.status === 'ready' && state.resultStatus === 'success';
  }

  function renderColumnPanel() {
    if (!dom.columnPanel || dom.columnPanel.hidden) return;
    const catalog = columnCatalog();
    const prefs = getColumnPrefs(catalog);
    const visible = visibleColumnCodes(catalog, prefs);
    const byCode = {};
    catalog.forEach(function (c) { byCode[c.code] = c; });
    dom.columnAvailCount.textContent = catalog.length;
    dom.columnShowCount.textContent = visible.length;
    dom.columnAvailList.innerHTML = catalog.map(function (c) {
      const checked = prefs.hidden.indexOf(c.code) < 0;
      return '<label class="column-check"><input type="checkbox" data-col="' + U.escapeHtml(c.code) + '"' +
        (checked ? ' checked' : '') + '>' + U.escapeHtml(c.name) + '</label>';
    }).join('');
    dom.columnShowList.innerHTML = visible.map(function (code) {
      const c = byCode[code];
      return '<div class="column-drag-item" draggable="true" tabindex="0" data-col="' + U.escapeHtml(code) + '">' +
        '<span class="column-drag-handle" aria-hidden="true">⠿</span>' +
        '<span class="column-drag-name">' + U.escapeHtml(c.name) + '</span></div>';
    }).join('');
  }

  function positionColumnPanel() {
    if (!dom.columnPanel || dom.columnPanel.hidden) return;
    const trigger = state.columnTrigger;
    if (!trigger || !document.contains(trigger)) return;
    const rect = trigger.getBoundingClientRect();
    const row = trigger.closest('tr');
    const anchorBottom = row ? Math.max(rect.bottom, row.getBoundingClientRect().bottom) : rect.bottom;
    const width = 520;
    let left = Math.max(12, Math.min(rect.left, window.innerWidth - width - 12));
    let top = anchorBottom + 6;
    let available = window.innerHeight - top - 12;
    if (available < 240) {
      top = Math.max(12, window.innerHeight - 240 - 12);
      available = window.innerHeight - top - 12;
    }
    const maxHeight = Math.max(240, Math.min(430, available));
    dom.columnPanel.style.left = left + 'px';
    dom.columnPanel.style.top = top + 'px';
    dom.columnPanel.style.maxHeight = maxHeight + 'px';
  }

  function openColumnPanel(trigger) {
    if (!canConfigureColumns()) return;
    state.columnPanelOpen = true;
    state.columnTrigger = trigger || null;
    dom.columnPanel.hidden = false;
    positionColumnPanel();
    if (trigger) {
      trigger.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
    }
    renderColumnPanel();
    setTimeout(function () {
      const first = dom.columnAvailList ? dom.columnAvailList.querySelector('input') : null;
      if (first) {
        try { first.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
      }
    }, 0);
  }

  function closeColumnPanel(focusTrigger) {
    if (!state.columnPanelOpen) return;
    state.columnPanelOpen = false;
    if (dom.columnPanel) dom.columnPanel.hidden = true;
    const trigger = state.columnTrigger;
    state.columnTrigger = null;
    if (trigger && document.contains(trigger)) {
      trigger.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
      if (focusTrigger) {
        try { trigger.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
      }
    }
  }

  function applyColumnVisibility(code, visible, input) {
    const catalog = columnCatalog();
    const prefs = getColumnPrefs(catalog);
    const visibleCodes = visibleColumnCodes(catalog, prefs);
    if (!visible && visibleCodes.length <= 1) {
      toast('至少保留一个字段', 'error');
      if (input) input.checked = true;
      return;
    }
    const idx = prefs.hidden.indexOf(code);
    if (visible && idx > -1) prefs.hidden.splice(idx, 1);
    if (!visible && idx < 0) prefs.hidden.push(code);
    saveColumnPrefs(prefs);
    renderColumnPanel();
    renderTable();
    const next = dom.columnAvailList ? dom.columnAvailList.querySelector('input[data-col="' + code + '"]') : null;
    if (next) next.focus();
    syncTableHeadScroll();
  }

  function moveColumn(dragCode, targetCode) {
    if (!dragCode || !targetCode || dragCode === targetCode) return;
    const catalog = columnCatalog();
    const prefs = getColumnPrefs(catalog);
    const visible = visibleColumnCodes(catalog, prefs);
    const from = visible.indexOf(dragCode);
    const to = visible.indexOf(targetCode);
    if (from < 0 || to < 0) return;
    visible.splice(from, 1);
    const insertAt = from < to ? to : to;
    visible.splice(insertAt, 0, dragCode);
    let vi = 0;
    prefs.order = prefs.order.map(function (code) {
      return prefs.hidden.indexOf(code) > -1 ? code : visible[vi++];
    });
    saveColumnPrefs(prefs);
    renderColumnPanel();
    renderTable();
    syncTableHeadScroll();
  }

  function resetColumnPrefs() {
    delete state.columnPrefs[columnSchemaKey()];
    renderColumnPanel();
    renderTable();
    syncTableHeadScroll();
    toast('列设置已恢复默认', 'success');
  }

  function renderTable() {
    const schema = currentSchema();
    const columns = tableColumns();
    const isMaintainer = state.role === 'library_maintainer';
    const primary = primaryField(schema);
    const keyword = state.lastQuery ? state.lastQuery.keyword : '';
    const exact = state.lastQuery ? state.lastQuery.exact : false;

    const colDefs = [];
    if (isMaintainer) colDefs.push({ code: '__check', width: 44 });
    colDefs.push({ code: '__seq', width: 50 });
    if (state.relevanceMode) colDefs.push({ code: '__match', width: 90 });
    columns.forEach(function (field) {
      colDefs.push({ code: field.code, width: field.width || 140 });
    });
    colDefs.push({ code: '__actions', width: isMaintainer ? 140 : 86 });
    const colHtml = colDefs.map(function (def) {
      return '<col data-col="' + U.escapeHtml(def.code) + '" style="width:' + def.width + 'px">';
    }).join('');
    const totalWidth = colDefs.reduce(function (sum, def) { return sum + def.width; }, 0);
    if (dom.tableHeadCols) dom.tableHeadCols.innerHTML = colHtml;
    if (dom.tableBodyCols) dom.tableBodyCols.innerHTML = colHtml;
    if (dom.dataTableHead) dom.dataTableHead.style.width = totalWidth + 'px';
    if (dom.dataTable) dom.dataTable.style.width = totalWidth + 'px';
    syncTableScrollbar();

    const headCells = [];
    if (isMaintainer) {
      headCells.push('<th class="col-check"><input type="checkbox" class="row-check" data-role="check-all" aria-label="全选当前页"></th>');
    }
    headCells.push('<th class="col-seq">' +
      '<button type="button" class="col-settings' + (state.columnPanelOpen ? ' is-open' : '') + '"' +
      ' aria-haspopup="dialog" aria-controls="columnPanel" aria-expanded="' + (state.columnPanelOpen ? 'true' : 'false') + '"' +
      ' title="列设置" aria-label="列设置">' +
      '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="1.5" width="5" height="5" rx="0.6"></rect><rect x="9.5" y="1.5" width="5" height="5" rx="0.6"></rect><rect x="1.5" y="9.5" width="5" height="5" rx="0.6"></rect><rect x="9.5" y="9.5" width="5" height="5" rx="0.6"></rect></svg>' +
      '<span class="col-settings__caret" aria-hidden="true"></span></button></th>');
    if (state.relevanceMode) {
      headCells.push('<th class="col-match">匹配度</th>');
    }
    columns.forEach(function (field) {
      const sortable = field.sortable || field.code === 'updatedAt';
      const sorted = state.sortField === field.code && state.explicitSort;
      const classes = [];
      classes.push('col-' + field.code);
      if (field.listPriority === 'low') classes.push('col-low');
      if (sortable) classes.push('is-sortable');
      if (sorted) classes.push('is-sorted', state.sortDirection === 'asc' ? 'is-asc' : 'is-desc');
      if (field.type === 'decimal' || field.type === 'integer') classes.push('is-amount');
      headCells.push('<th class="' + classes.join(' ') + '"' + (sortable ? ' data-sort="' + field.code + '"' : '') +
        (sorted ? ' aria-sort="' + (state.sortDirection === 'asc' ? 'ascending' : 'descending') + '"' : '') + '>' +
        U.escapeHtml(field.name) + (field.unit ? '（' + U.escapeHtml(field.unit) + '）' : '') +
        (sortable ? '<button type="button" class="col-sort' + (sorted ? ' is-active is-' + state.sortDirection : '') + '"' +
          ' data-sort-btn="' + field.code + '" aria-label="切换' + U.escapeHtml(field.name) + '正序/倒序" title="正序 / 倒序">' +
          '<span class="col-sort__asc" aria-hidden="true"></span><span class="col-sort__desc" aria-hidden="true"></span></button>' : '') +
        '<span class="col-resizer" data-resize="' + U.escapeHtml(field.code) + '" tabindex="0" role="separator" aria-orientation="vertical" aria-valuemin="60" aria-valuemax="600" aria-valuenow="' + Math.round(field.width || 140) + '" aria-label="调整' + U.escapeHtml(field.name) + '列宽"></span>' +
        '</th>');
    });
    headCells.push('<th class="col-actions">操作</th>');
    dom.tableHead.innerHTML = '<tr>' + headCells.join('') + '</tr>';

    const bodyRows = state.rows.map(function (row, index) {
      const record = row.record;
      const cells = [];
      if (isMaintainer) {
        const checked = state.selection.has(record.recordId);
        cells.push('<td class="col-check"><input type="checkbox" class="row-check row-select" data-id="' +
          U.escapeHtml(record.recordId) + '"' + (checked ? ' checked' : '') + ' aria-label="选择记录"></td>');
      }
      cells.push('<td class="col-seq">' + ((state.page - 1) * state.pageSize + index + 1) + '</td>');
      if (state.relevanceMode) {
        const match = row.match;
        const level = match ? match.level : { key: 'none', label: '—' };
        cells.push('<td><span class="match-pill match-pill--' + level.key + '">' + U.escapeHtml(level.label) + '</span></td>');
      }
      columns.forEach(function (field) {
        if (field.code === '__priceStatus') {
          const validity = U.priceValidity(record);
          cells.push('<td class="col-__priceStatus"><span class="badge badge--' + validity.tone + '" title="' + U.escapeHtml(validity.note) + '">' +
            U.escapeHtml(validity.label) + '</span></td>');
          return;
        }
        if (field.code === 'updatedAt') {
          cells.push('<td class="cell-time col-updatedAt">' + U.escapeHtml(U.formatDateTime(record.updatedAt)) + '</td>');
          return;
        }
        const info = U.fieldText(record, field);
        let html;
        if (info.hidden) {
          html = '<span class="cell-lock">' + ICONS.lock + '已隐藏</span>';
        } else if (!info.text) {
          html = '<span class="cell-empty">—</span>';
        } else {
          html = U.highlight(info.text, keyword, !!keyword && U.isSearchableField(field));
        }
        const classes = [];
        classes.push('col-' + field.code);
        if (field.listPriority === 'low') classes.push('col-low');
        if (field.type === 'text' || field.code === 'projectName' || field.code === 'subject' || field.code === 'expertName' || field.code === 'supplierName') classes.push('cell--wrap');
        if (field.code === (primary && primary.code)) classes.push('cell-main');
        if (field.type === 'decimal' || field.type === 'integer') classes.push('cell-amount');
        const title = info.hidden ? '该字段未完成敏感策略签核，暂不展示' : (info.text || '');
        cells.push('<td class="' + classes.join(' ') + '" title="' + U.escapeHtml(title) + '">' + html + '</td>');
      });
      const actions = [];
      actions.push('<button type="button" class="op-link" data-act="detail" data-id="' + U.escapeHtml(record.recordId) + '">详情</button>');
      const activeAttachments = (record.attachments || []).filter(function (att) { return att.attachmentStatus === 'active'; });
      if (activeAttachments.length) {
        actions.push('<button type="button" class="op-link" data-act="download" data-id="' + U.escapeHtml(record.recordId) + '">下载</button>');
      }
      if (isMaintainer) {
        actions.push('<button type="button" class="op-link" data-act="edit" data-id="' + U.escapeHtml(record.recordId) + '">编辑</button>');
        actions.push('<button type="button" class="op-link is-danger" data-act="delete" data-id="' + U.escapeHtml(record.recordId) + '">删除</button>');
      }
      cells.push('<td class="col-actions"><div class="row-actions">' + actions.join('') + '</div></td>');
      const selectedClass = state.selection.has(record.recordId) ? ' is-selected' : '';
      return '<tr data-id="' + U.escapeHtml(record.recordId) + '" class="' + selectedClass.trim() + '">' + cells.join('') + '</tr>';
    });

    dom.tableBody.innerHTML = bodyRows.join('');
    [dom.dataTable, dom.dataTableHead].forEach(function (table) {
      if (!table) return;
      table.classList.toggle('has-check', isMaintainer);
      table.classList.toggle('is-maintainer', isMaintainer);
    });
    syncTableHeadScroll();
    if (state.columnPanelOpen) {
      const newTrigger = dom.tableHead.querySelector('.col-settings');
      if (newTrigger) {
        state.columnTrigger = newTrigger;
        positionColumnPanel();
      }
    }
    const checkAll = dom.tableHead.querySelector('[data-role="check-all"]');
    if (checkAll) {
      const ids = state.rows.map(function (row) { return row.record.recordId; });
      const selected = ids.filter(function (id) { return state.selection.has(id); }).length;
      checkAll.checked = ids.length > 0 && selected === ids.length;
      checkAll.indeterminate = selected > 0 && selected < ids.length;
    }
  }

  function resetTableScroll() {
    if (dom.tableBodyScroll) dom.tableBodyScroll.scrollLeft = 0;
    if (dom.tableXScroll) dom.tableXScroll.scrollLeft = 0;
    syncTableHeadScroll();
  }

  function syncTableHeadScroll() {
    if (!dom.dataTableHead || !dom.tableBodyScroll) return;
    dom.dataTableHead.style.transform = 'translateX(' + (-dom.tableBodyScroll.scrollLeft) + 'px)';
    syncTableScrollbar();
  }

  function syncTableScrollbar() {
    if (!dom.tableBodyScroll || !dom.tableXScroll || !dom.tableXSpacer) return;
    const overflow = dom.tableBodyScroll.scrollWidth > dom.tableBodyScroll.clientWidth + 1;
    dom.tableXScroll.hidden = !overflow;
    if (!overflow) return;
    dom.tableXSpacer.style.width = dom.tableBodyScroll.scrollWidth + 'px';
    if (dom.tableXScroll.scrollLeft !== dom.tableBodyScroll.scrollLeft) {
      dom.tableXScroll.scrollLeft = dom.tableBodyScroll.scrollLeft;
    }
  }

  function applyColumnWidth(code, width) {
    [dom.tableHeadCols, dom.tableBodyCols].forEach(function (group) {
      if (!group) return;
      const col = group.querySelector('col[data-col="' + code + '"]');
      if (col) col.style.width = width + 'px';
    });
    updateTableWidth();
  }

  function updateTableWidth() {
    if (!dom.tableBodyCols) return;
    let sum = 0;
    Array.prototype.forEach.call(dom.tableBodyCols.querySelectorAll('col'), function (col) {
      sum += parseFloat(col.style.width) || 0;
    });
    if (!sum) return;
    if (dom.dataTable) dom.dataTable.style.width = sum + 'px';
    if (dom.dataTableHead) dom.dataTableHead.style.width = sum + 'px';
    syncTableHeadScroll();
  }

  function currentColumnWidth(code) {
    const col = dom.tableBodyCols ? dom.tableBodyCols.querySelector('col[data-col="' + code + '"]') : null;
    return col ? parseFloat(col.style.width) || 0 : 0;
  }

  function startColumnResize(event, code) {
    if (event.button !== 0) return;
    state.suppressHeaderClickUntil = Date.now() + 500;
    event.preventDefault();
    event.stopPropagation();
    const th = (event.target && event.target.closest ? event.target.closest('th') : null) ||
      (event.currentTarget && event.currentTarget.closest ? event.currentTarget.closest('th') : null);
    if (!th) return;
    const startX = event.clientX;
    const startWidth = currentColumnWidth(code) || th.getBoundingClientRect().width;
    let width = startWidth;
    th.classList.add('is-resizing');
    document.body.classList.add('is-col-resizing');

    function onMove(moveEvent) {
      width = Math.max(60, Math.min(600, startWidth + moveEvent.clientX - startX));
      applyColumnWidth(code, width);
    }

    function onUp() {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      th.classList.remove('is-resizing');
      document.body.classList.remove('is-col-resizing');
      const catalog = columnCatalog();
      const prefs = getColumnPrefs(catalog);
      prefs.widths[code] = Math.round(width);
      saveColumnPrefs(prefs);
      const handle = dom.tableHead.querySelector('[data-resize="' + code + '"]');
      if (handle) handle.setAttribute('aria-valuenow', Math.round(width));
    }

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }

  function resetColumnWidth(code) {
    const catalog = columnCatalog();
    const prefs = getColumnPrefs(catalog);
    delete prefs.widths[code];
    saveColumnPrefs(prefs);
    const def = catalog.find(function (c) { return c.code === code; });
    applyColumnWidth(code, def ? def.defaultWidth : 140);
  }

  function primaryField(schema) {
    const preferred = ['projectName', 'subject', 'expertName', 'costItemCategory'];
    for (let i = 0; i < preferred.length; i += 1) {
      const found = schema.find(function (f) { return f.code === preferred[i]; });
      if (found) return found;
    }
    return schema.find(function (f) { return f.listVisible; }) || schema[0];
  }

  function renderPager() {
    if (state.resultStatus !== 'success' || !state.total) {
      dom.pager.hidden = true;
      dom.pager.innerHTML = '';
      dom.pager.classList.remove('is-sticky');
      document.body.classList.remove('has-sticky-pager');
      return;
    }
    const totalPages = state.totalPages;
    const pages = pagerNumbers(state.page, totalPages);
    const pageButtons = pages.map(function (item) {
      if (item === '...') return '<span style="color:#a3afbb;padding:0 3px;">…</span>';
      return '<button type="button" class="pager__btn' + (item === state.page ? ' is-active' : '') +
        '" data-page="' + item + '">' + item + '</button>';
    }).join('');
    const startRow = (state.page - 1) * state.pageSize + 1;
    const endRow = Math.min(state.page * state.pageSize, state.total);
    const sizeOptions = PAGE_SIZE_OPTIONS.map(function (size) {
      const selected = state.pageSize === size;
      return '<button type="button" role="option" class="pager__size-option' + (selected ? ' is-selected' : '') +
        '" data-size="' + size + '" aria-selected="' + (selected ? 'true' : 'false') + '">' + size + ' 条/页</button>';
    }).join('');
    dom.pager.innerHTML =
      '<div class="pager__total">显示 <strong>' + startRow + '-' + endRow + '</strong> 共 <strong>' + state.total + '</strong> 条</div>' +
      '<div class="pager__controls">' +
      '<div class="pager__pages">' +
      '<button type="button" class="pager__btn pager__btn--nav" data-page="' + (state.page - 1) + '"' + (state.page <= 1 ? ' disabled' : '') +
      ' aria-label="上一页"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m10 3.5-4.5 4.5L10 12.5"></path></svg></button>' +
      pageButtons +
      '<button type="button" class="pager__btn pager__btn--nav" data-page="' + (state.page + 1) + '"' + (state.page >= totalPages ? ' disabled' : '') +
      ' aria-label="下一页"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5"></path></svg></button>' +
      '</div>' +
      '<span class="pager__jump">跳至<input type="number" id="pageJump" min="1" max="' + totalPages + '" value="' + state.page + '" aria-label="跳转页码">页</span>' +
      '<div class="pager__size" id="pageSizeControl">' +
      '<button type="button" class="pager__size-trigger" id="pageSizeTrigger" aria-haspopup="listbox" aria-expanded="false" aria-controls="pageSizeMenu" aria-label="每页条数，当前 ' + state.pageSize + ' 条/页">' +
      '<span>' + state.pageSize + ' 条/页</span>' +
      '<svg class="pager__size-caret" viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 6 4.5 4.5L12.5 6"></path></svg>' +
      '</button>' +
      '<div class="pager__size-menu" id="pageSizeMenu" role="listbox" aria-label="每页条数" hidden>' + sizeOptions + '</div>' +
      '</div>' +
      '</div>';
    dom.pager.hidden = false;
    const sticky = totalPages > 1;
    dom.pager.classList.toggle('is-sticky', sticky);
    document.body.classList.toggle('has-sticky-pager', sticky);
    if (sticky) {
      document.documentElement.style.setProperty('--pager-h', dom.pager.offsetHeight + 'px');
    }
  }

  function pagerNumbers(current, total) {
    if (total <= 7) {
      return Array.from({ length: total }, function (_, i) { return i + 1; });
    }
    const pages = [1];
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);
    if (start > 2) pages.push('...');
    for (let i = start; i <= end; i += 1) pages.push(i);
    if (end < total - 1) pages.push('...');
    pages.push(total);
    return pages;
  }

  function openPagerSizeMenu(wrap) {
    if (!wrap) return;
    const trigger = wrap.querySelector('#pageSizeTrigger');
    const menu = wrap.querySelector('.pager__size-menu');
    if (!trigger || !menu) return;
    wrap.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    menu.hidden = false;
    const selected = menu.querySelector('.pager__size-option.is-selected');
    const first = selected || menu.querySelector('.pager__size-option');
    if (first) first.focus();
  }

  function closePagerSizeMenu(returnFocus) {
    if (!dom.pager) return;
    const wrap = dom.pager.querySelector('.pager__size.is-open');
    if (!wrap) return;
    wrap.classList.remove('is-open');
    const trigger = wrap.querySelector('#pageSizeTrigger');
    const menu = wrap.querySelector('.pager__size-menu');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
    if (menu) menu.hidden = true;
    if (returnFocus && trigger) trigger.focus();
  }

  function changePage(page) {
    if (!state.lastQuery || state.resultStatus !== 'success') return;
    const next = U.clamp(Number(page) || 1, 1, state.totalPages);
    if (next === state.page) return;
    state.page = next;
    rerunCurrent();
  }

  function setPageSize(size) {
    if (!state.lastQuery) return;
    const next = Number(size);
    state.pageSize = PAGE_SIZE_OPTIONS.indexOf(next) > -1 ? next : 20;
    state.page = 1;
    rerunCurrent();
  }

  function sortBy(fieldCode) {
    if (!state.lastQuery) return;
    if (state.sortField === fieldCode) {
      state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      state.sortField = fieldCode;
      state.sortDirection = fieldCode === 'updatedAt' ? 'desc' : 'asc';
    }
    state.explicitSort = true;
    state.page = 1;
    rerunCurrent();
  }

  /* =========================================================
     固定查询区（收起态：全库搜索；展开态：条件 + 字段）
     ========================================================= */

  function syncQueryBarHeight() {
    if (!dom.queryBar) return;
    document.documentElement.style.setProperty('--query-bar-h', dom.queryBar.offsetHeight + 'px');
  }

  function updateExactToggle() {
    if (!dom.exactToggle) return;
    dom.exactToggle.checked = !!state.keywordExact;
  }

  function applyQueryPanelState() {
    const expanded = !state.queryBarCollapsed;
    if (dom.queryBar) dom.queryBar.classList.toggle('is-expanded', expanded);
    if (dom.queryPanel) dom.queryPanel.hidden = false;
    if (dom.queryExpand) {
      dom.queryExpand.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      dom.queryExpand.classList.toggle('is-open', expanded);
      const label = expanded ? '收起查询条件' : '展开查询条件';
      dom.queryExpand.setAttribute('aria-label', label);
      if (!dom.queryExpand.disabled) dom.queryExpand.title = label;
    }
  }

  function setQueryPanel(expanded, silent) {
    state.queryBarCollapsed = !expanded;
    applyQueryPanelState();
    if (!silent) syncQueryBarHeight();
    syncQueryBarHeight();
  }

  function renderQueryBar() {
    const dataset = currentDataset();
    const ready = !!dataset && dataset.status === 'ready';
    if (dom.globalSearch) {
      dom.globalSearch.value = state.keyword || '';
      dom.globalSearch.disabled = !ready;
      dom.globalSearch.title = ready ? '' : '该数据集尚未就绪，暂不能查询';
    }
    if (dom.clearKeyword) dom.clearKeyword.hidden = !String(state.keyword || '').trim();
    updateExactToggle();
    if (dom.searchBtn) dom.searchBtn.disabled = !ready;
    if (dom.panelReset) dom.panelReset.disabled = !ready;
    if (dom.panelSearch) dom.panelSearch.disabled = !ready;
    if (dom.exactToggle) dom.exactToggle.disabled = !ready;
    if (dom.queryExpand) {
      dom.queryExpand.disabled = !ready;
      dom.queryExpand.title = ready ? '' : '该数据集尚未就绪，暂不能查询';
    }
    if (!ready) state.queryBarCollapsed = true;
    applyQueryPanelState();
    if (dom.queryExpand && ready) {
      dom.queryExpand.title = state.queryBarCollapsed ? '展开查询条件' : '收起查询条件';
    }
    renderQueryFields();
    renderQueryConditions();
    syncQueryBarHeight();
  }

  function renderQueryConditions() {
    const hasCondition = !!(String(state.keyword || '').trim() || state.filters.length);
    if (dom.queryReset) dom.queryReset.hidden = !hasCondition;
    if (dom.queryConditions) dom.queryConditions.hidden = true;
    if (dom.filterBadge) dom.filterBadge.hidden = true;
  }

  function renderQueryFields() {
    if (!dom.queryFields) return;
    const dataset = currentDataset();
    if (!dataset || dataset.status !== 'ready') {
      dom.queryFields.innerHTML = '';
      return;
    }
    const schema = currentSchema();
    const queryFields = schema.filter(function (field) { return field.queryable; }).slice().sort(function (a, b) {
      const ao = a.queryOrder == null ? 9999 : a.queryOrder;
      const bo = b.queryOrder == null ? 9999 : b.queryOrder;
      return ao - bo;
    });
    const html = queryFields.map(function (field) {
      const filter = findFilter(field.code);
      const label = field.queryLabel || field.name;
      return '<div class="field-item field-item--stacked" data-code="' + U.escapeHtml(field.code) + '">' +
        '<label title="' + U.escapeHtml(label) + '">' + U.escapeHtml(label) + '</label>' +
        '<div class="field-item__control">' + renderQueryControl(field, filter) + '</div></div>';
    });
    dom.queryFields.innerHTML = html.join('');
    $$('.mselect', dom.queryFields).forEach(function (mselect) {
      updateMselectText(mselect);
    });
  }

  function findFilter(code) {
    return state.filters.find(function (filter) { return filter.fieldCode === code; }) || null;
  }

  function renderQueryControl(field, filter) {
    if (field.singleInput) {
      const value = filter && filter.op === 'equals' ? filter.value : '';
      const isDate = field.type === 'date';
      const placeholder = field.placeholder || ('请输入' + field.name);
      return '<input class="form-input" type="' + (isDate ? 'date' : 'text') + '" data-query="single" placeholder="' + U.escapeHtml(placeholder) + '" value="' + U.escapeHtml(value) + '">';
    }
    if (field.queryMode === 'enum') {
      const selected = filter && Array.isArray(filter.value) ? filter.value : [];
      const options = (field.queryOptions || field.options || []).map(function (option) {
        return '<label><input type="checkbox" value="' + U.escapeHtml(option.value) + '"' +
          (selected.indexOf(option.value) > -1 ? ' checked' : '') + '>' + U.escapeHtml(option.label) + '</label>';
      }).join('');
      return '<div class="mselect' + (selected.length ? ' has-value' : '') + '">' +
        '<button type="button" class="mselect__control"><span class="mselect__text">请选择</span></button>' +
        '<div class="mselect__panel" hidden>' + options + '</div></div>';
    }
    if (field.queryMode === 'bool') {
      const value = filter ? String(filter.value) : '';
      return '<select class="form-select" data-query="bool">' +
        '<option value="">不限</option>' +
        '<option value="true"' + (value === 'true' ? ' selected' : '') + '>是</option>' +
        '<option value="false"' + (value === 'false' ? ' selected' : '') + '>否</option>' +
        '</select>';
    }
    if (field.queryMode === 'range') {
      let min = '';
      let max = '';
      if (filter) {
        if (filter.op === 'between' && Array.isArray(filter.value)) {
          min = filter.value[0] == null ? '' : filter.value[0];
          max = filter.value[1] == null ? '' : filter.value[1];
        } else if (filter.op === 'gte') {
          min = filter.value;
        } else if (filter.op === 'lte') {
          max = filter.value;
        }
      }
      const type = field.type === 'date' ? 'date' : 'number';
      return '<div class="field-range">' +
        '<input class="form-input" type="' + type + '" data-range="min" placeholder="' + (type === 'date' ? '开始日期' : '最小值') + '" value="' + U.escapeHtml(min) + '">' +
        '<span>~</span>' +
        '<input class="form-input" type="' + type + '" data-range="max" placeholder="' + (type === 'date' ? '结束日期' : '最大值') + '" value="' + U.escapeHtml(max) + '">' +
        '</div>' + (field.unit ? '<div class="field-unit">单位：' + U.escapeHtml(field.unit) + '</div>' : '');
    }
    const value = filter && filter.op === 'contains' ? filter.value : '';
    return '<input class="form-input" type="text" data-query="text" placeholder="包含匹配" value="' + U.escapeHtml(value) + '">';
  }

  function updateMselectText(mselect) {
    const checks = $$('input[type="checkbox"]', mselect).filter(function (input) { return input.checked; });
    const text = mselect.querySelector('.mselect__text');
    if (!text) return;
    if (!checks.length) {
      text.textContent = '请选择';
      mselect.classList.remove('has-value');
      return;
    }
    mselect.classList.add('has-value');
    if (checks.length === 1) {
      text.textContent = checks[0].parentNode.textContent.trim();
    } else {
      text.textContent = '已选 ' + checks.length + ' 项';
    }
  }

  function collectQueryFilters() {
    const filters = [];
    let error = '';
    if (!dom.queryFields) return { filters: filters, error: error };
    $$('.field-item[data-code]', dom.queryFields).forEach(function (item) {
      const code = item.dataset.code;
      const field = currentSchema().find(function (f) { return f.code === code; });
      if (!field) return;
      if (field.singleInput) {
        const input = item.querySelector('[data-query="single"]');
        const value = input ? input.value.trim() : '';
        if (!value) return;
        if (field.type !== 'date' && !isFinite(Number(value))) {
          error = '「' + field.name + '」不是有效数字';
          return;
        }
        filters.push({ fieldCode: code, op: 'equals', value: value });
        return;
      }
      if (field.queryMode === 'enum') {
        const values = $$('.mselect input[type="checkbox"]:checked', item).map(function (input) { return input.value; });
        if (values.length) filters.push({ fieldCode: code, op: 'in', value: values });
        return;
      }
      if (field.queryMode === 'bool') {
        const select = item.querySelector('[data-query="bool"]');
        if (select && select.value) filters.push({ fieldCode: code, op: 'equals', value: select.value });
        return;
      }
      if (field.queryMode === 'range') {
        const minEl = item.querySelector('[data-range="min"]');
        const maxEl = item.querySelector('[data-range="max"]');
        const min = minEl ? minEl.value.trim() : '';
        const max = maxEl ? maxEl.value.trim() : '';
        if (!min && !max) return;
        let minValue = min;
        let maxValue = max;
        if (field.type !== 'date') {
          if (min && !isFinite(Number(min))) { error = '「' + field.name + '」的最小值不是有效数字'; return; }
          if (max && !isFinite(Number(max))) { error = '「' + field.name + '」的最大值不是有效数字'; return; }
          minValue = min ? Number(min) : null;
          maxValue = max ? Number(max) : null;
        }
        if (minValue != null && maxValue != null && minValue > maxValue) {
          error = '「' + field.name + '」的起始值不能大于结束值';
          return;
        }
        if (minValue != null && maxValue != null) {
          filters.push({ fieldCode: code, op: 'between', value: [minValue, maxValue] });
        } else if (minValue != null) {
          filters.push({ fieldCode: code, op: 'gte', value: minValue });
        } else {
          filters.push({ fieldCode: code, op: 'lte', value: maxValue });
        }
        return;
      }
      const input = item.querySelector('[data-query="text"]');
      const value = input ? input.value.trim() : '';
      if (value) filters.push({ fieldCode: code, op: 'contains', value: value });
    });
    return { filters: filters, error: error };
  }

  function syncQueryDraft() {
    const collected = collectQueryFilters();
    if (collected.error) return;
    state.filters = collected.filters;
    renderQueryConditions();
  }

  function showQueryError(message) {
    if (!dom.queryError) return;
    dom.queryError.textContent = message;
    dom.queryError.classList.add('is-error');
  }

  function clearQueryError() {
    if (!dom.queryError) return;
    dom.queryError.textContent = '';
    dom.queryError.classList.remove('is-error');
  }

  function submitQuery() {
    if (!dom || !dom.globalSearch) return;
    const dataset = currentDataset();
    if (!dataset || dataset.status !== 'ready') {
      toast('该数据集尚未就绪，暂不能查询', 'error');
      return;
    }
    cancelKeywordFilterLive();
    const keyword = String(dom.globalSearch.value || '').trim();
    const collected = collectQueryFilters();
    if (collected.error) {
      showQueryError(collected.error);
      setQueryPanel(true, true);
      return;
    }
    state.keyword = keyword;
    state.keywordExact = !!state.keywordExact;
    state.filters = collected.filters;
    clearQueryError();
    setQueryPanel(false, true);
    renderQueryConditions();
    syncQueryBarHeight();
    executeQuery();
  }

  function clearConditions() {
    cancelKeywordFilterLive();
    keywordComposing = false;
    state.keyword = '';
    state.keywordExact = false;
    state.filters = [];
    state.hasQueried = false;
    state.lastQuery = null;
    state.queryToken += 1;
    state.loading = false;
    state.viewMode = 'browse';
    state.rows = [];
    state.total = 0;
    state.totalPages = 1;
    state.page = 1;
    state.relevanceMode = false;
    state.weakHint = false;
    state.selection = new Set();
    state.editMenuOpen = false;
    state.transfer = null;
    state.queryBarCollapsed = true;
    state.explicitSort = false;
    dom.transferBanner.hidden = true;
    clearQueryError();
    const dataset = currentDataset();
    if (dataset && dataset.status === 'ready') {
      renderQueryBar();
      loadBrowseList();
      return;
    }
    state.resultStatus = dataset && dataset.status !== 'ready' ? 'dataset' : 'initial';
    renderQueryBar();
    renderResultHead();
    renderResults();
  }

  function cancelKeywordFilterLive() {
    if (keywordFilterTimer) {
      clearTimeout(keywordFilterTimer);
      keywordFilterTimer = null;
    }
  }

  function rerunAfterFilterChange() {
    if (!state.lastQuery) {
      const dataset = currentDataset();
      if (!dataset || dataset.status !== 'ready') return;
      state.lastQuery = {
        keyword: '',
        exact: false,
        filters: [],
        sortField: state.sortField,
        sortDir: state.sortDirection
      };
    }
    state.lastQuery.keyword = state.keyword;
    state.lastQuery.exact = state.keywordExact && !!state.keyword;
    state.lastQuery.filters = state.filters.slice();
    state.page = 1;
    state.viewMode = (String(state.keyword || '').trim() || state.filters.length) ? 'query' : 'browse';
    state.hasQueried = true;
    rerunCurrent();
  }

  function applyKeywordFilterLive() {
    cancelKeywordFilterLive();
    if (keywordComposing || state.loading) return;
    const dataset = currentDataset();
    if (!dataset || dataset.status !== 'ready') return;
    const input = dom.globalSearch ? String(dom.globalSearch.value || '') : String(state.keyword || '');
    state.keyword = input;
    clearQueryError();
    rerunAfterFilterChange();
    renderQueryConditions();
  }

  function scheduleKeywordFilterLive() {
    if (keywordComposing) return;
    cancelKeywordFilterLive();
    keywordFilterTimer = setTimeout(function () {
      keywordFilterTimer = null;
      applyKeywordFilterLive();
    }, 180);
  }

  function removeKeyword() {
    cancelKeywordFilterLive();
    state.keyword = '';
    state.keywordExact = false;
    if (dom.globalSearch) dom.globalSearch.value = '';
    if (dom.clearKeyword) dom.clearKeyword.hidden = true;
    updateExactToggle();
    if (state.lastQuery) {
      state.lastQuery.keyword = '';
      state.lastQuery.exact = false;
      rerunAfterFilterChange();
    }
    renderQueryConditions();
  }

  function removeFilter(index) {
    state.filters.splice(index, 1);
    renderQueryFields();
    if (state.lastQuery) {
      state.lastQuery.filters = state.filters.slice();
      rerunAfterFilterChange();
    }
    renderQueryConditions();
  }

  /* =========================================================
     详情
     ========================================================= */

  function openDetail(recordId, businessLineId, libraryType) {
    const blId = businessLineId || state.businessLine;
    const libId = libraryType || state.library;
    if (!blId) return;
    const dataset = D.getDataset(blId, libId);
    if (!dataset || dataset.status !== 'ready') {
      toast('该数据集尚未就绪，无法查看记录', 'error');
      return;
    }
    const record = dataset.records.find(function (r) {
      return r.recordId === recordId && r.recordStatus !== 'deleted';
    });
    if (!record) {
      toast('记录不存在或已被删除', 'error');
      return;
    }
    state.detailContext = { businessLineId: blId, libraryType: libId, recordId: recordId };
    const schema = D.SCHEMAS[dataset.schema] || [];
    const bl = D.getBusinessLine(blId);
    const lib = D.getLibrary(libId);
    const primary = primaryField(schema);
    const primaryInfo = primary ? U.fieldText(record, primary) : { text: record.recordId };
    const title = primaryInfo.hidden ? record.recordId : (primaryInfo.text || record.recordId);

    dom.detailSub.textContent = (bl ? bl.name : blId) + ' · ' + (lib ? lib.name : libId) + ' · schema ' + dataset.datasetVersion;
    const groups = [];
    schema.filter(function (field) { return field.detailVisible; }).forEach(function (field) {
      let group = groups.find(function (g) { return g.name === field.group; });
      if (!group) {
        group = { name: field.group, fields: [] };
        groups.push(group);
      }
      group.fields.push(field);
    });

    const sections = groups.map(function (group) {
      const items = group.fields.map(function (field) {
        const info = U.fieldText(record, field);
        let value;
        if (info.hidden) {
          value = '<span class="cell-lock">' + ICONS.lock + '已隐藏（未完成敏感策略签核）</span>';
        } else if (info.masked) {
          value = '<span class="is-masked" title="联系方式按统一安全策略掩码">' + U.escapeHtml(info.text) + '</span>';
        } else if (info.text) {
          value = U.escapeHtml(info.text) + (field.unit ? ' <span style="color:#9aa8b5;font-size:11px;">' + U.escapeHtml(field.unit) + '</span>' : '');
        } else {
          value = '<span style="color:#aab7c4;">—</span>';
        }
        const full = field.type === 'text' || (field.type === 'array' && info.text.length > 30);
        return '<div class="detail-item' + (full ? ' is-full' : '') + '">' +
          '<span class="detail-item__label">' + U.escapeHtml(field.name) + '</span>' +
          '<span class="detail-item__value' + (info.masked ? ' is-masked' : '') + (full ? ' is-long' : '') + '">' + value + '</span>' +
          '</div>';
      }).join('');
      return '<section class="detail-section"><div class="detail-section__title">' + U.escapeHtml(group.name) + '</div>' +
        '<div class="detail-grid">' + items + '</div></section>';
    }).join('');

    let priceSection = '';
    if (libId === 'price') {
      const validity = U.priceValidity(record);
      priceSection = '<section class="detail-section"><div class="detail-section__title">价格口径与时效</div>' +
        '<div class="detail-grid">' +
        detailItem('价格有效性', '<span class="badge badge--' + validity.tone + '">' + validity.label + '</span>') +
        detailItem('价格来源', U.escapeHtml(record.fields.priceSource || '—')) +
        detailItem('价格基准日', U.escapeHtml(U.formatDate(record.fields.priceDate))) +
        detailItem('税口径', U.escapeHtml(record.fields.taxStatus || '—')) +
        detailItem('计量单位', U.escapeHtml(record.fields.measurementUnit || '—')) +
        detailItem('适用期', U.escapeHtml((record.fields.effectiveFrom || '未填') + ' ~ ' + (record.fields.effectiveTo || '未填'))) +
        '</div><div class="detail-note">' + U.escapeHtml(validity.note) +
        ' 价格金额等 confidential 字段在未完成 G3 签核前统一隐藏，不进入列表、PDF 或 AI 摘要。</div></section>';
    }

    let attachments = '';
    if ((record.attachments || []).length) {
      attachments = '<section class="detail-section"><div class="detail-section__title">附件</div>' +
        attachmentListHtml(record.attachments, true) + '</section>';
    }

    const audit = '<section class="detail-section"><div class="detail-section__title">来源与审计</div>' +
      '<div class="detail-source">' +
      '来源版本：' + U.escapeHtml(record.sourceVersion || '—') +
      ' · 最近导入批次：' + U.escapeHtml(record.lastBatchId || '—') +
      ' · 创建：' + U.escapeHtml(record.createdBy || '—') + ' / ' + U.escapeHtml(U.formatDateTime(record.createdAt)) +
      ' · 更新：' + U.escapeHtml(record.updatedBy || '—') + ' / ' + U.escapeHtml(U.formatDateTime(record.updatedAt)) +
      (record.lastChangeReason ? ' · 最近变更说明：' + U.escapeHtml(record.lastChangeReason) : '') +
      '</div></section>';

    dom.detailBody.innerHTML =
      '<div class="detail-top">' +
      '<div class="detail-top__main">' +
      '<div class="detail-top__title">' + U.escapeHtml(title) + '</div>' +
      '<div class="detail-top__tags">' +
      '<span class="badge badge--blue">' + U.escapeHtml(bl ? bl.name : blId) + '</span>' +
      '<span class="badge badge--grey">' + U.escapeHtml(lib ? lib.name : libId) + '</span>' +
      '<span class="badge badge--green">有效</span>' +
      '<span style="font-size:10.5px;color:#9aa8b5;font-family:Consolas,monospace;">' + U.escapeHtml(record.recordId) + '</span>' +
      '</div>' +
      '<div class="detail-top__meta">数据更新时间：' + U.escapeHtml(U.formatDateTime(record.updatedAt)) +
      ' · 最近核验：' + U.escapeHtml(U.formatDateTime(record.lastVerifiedAt)) +
      ' · 记录版本：v' + record.recordVersion + '</div>' +
      '</div>' +
      '<span class="badge badge--green">已就绪</span>' +
      '</div>' +
      '<section class="detail-section"><div class="detail-grid">' +
      detailItem('产品线', U.escapeHtml(bl ? bl.name : blId)) +
      detailItem('库别', U.escapeHtml(lib ? lib.name : libId)) +
      detailItem('记录ID', U.escapeHtml(record.recordId)) +
      detailItem('记录状态', record.recordStatus === 'active' ? '<span class="badge badge--green">active</span>' : U.escapeHtml(record.recordStatus)) +
      detailItem('数据更新时间', U.escapeHtml(U.formatDateTime(record.updatedAt))) +
      detailItem('最近核验', U.escapeHtml(U.formatDateTime(record.lastVerifiedAt))) +
      '</div></section>' +
      sections + priceSection + attachments + audit;

    const canEdit = state.role === 'library_maintainer';
    dom.detailEditBtn.hidden = !canEdit;
    dom.detailHint.textContent = '联系方式按统一策略掩码；附件下载继承记录授权，已删除记录不可下载。';
    openLayer('detailDrawerMask');
  }

  function detailItem(label, value) {
    return '<div class="detail-item"><span class="detail-item__label">' + U.escapeHtml(label) +
      '</span><span class="detail-item__value">' + value + '</span></div>';
  }

  function attachmentStatusMeta(status) {
    const map = {
      active: { label: '已就绪', tone: 'green', note: '文件已通过安全检查，可下载。' },
      pending_scan: { label: '安全检查中', tone: 'amber', note: '安全检查完成前不可下载。' },
      pending_submit: { label: '上传未完成', tone: 'amber', note: '上传未完成，附件未计入记录；请重新上传，清理任务 T+1 回收。' },
      scan_failed: { label: '扫描失败', tone: 'red', note: '文件未通过安全检查，禁止下载。' },
      replaced: { label: '已替换', tone: 'grey', note: '历史版本，不作为当前下载文件。' },
      deleted: { label: '已删除', tone: 'grey', note: '文件已删除。' },
      expired: { label: '已过期', tone: 'grey', note: '下载短链已过期，请重新获取。' }
    };
    return map[status] || { label: status || '未知', tone: 'grey', note: '' };
  }

  function attachmentListHtml(attachments, allowDownload) {
    return '<div class="attachment-list">' + attachments.map(function (att) {
      const meta = attachmentStatusMeta(att.attachmentStatus);
      const isPdf = att.mimeType === 'application/pdf';
      const canDownload = allowDownload && att.attachmentStatus === 'active';
      return '<div class="attachment-row">' +
        '<div class="file-icon ' + (isPdf ? 'file-icon--pdf' : 'file-icon--doc') + '">' + (isPdf ? 'PDF' : 'DOC') + '</div>' +
        '<div class="attachment-row__main">' +
        '<div class="attachment-row__name" title="' + U.escapeHtml(att.fileName) + '">' + U.escapeHtml(att.fileName) + '</div>' +
        '<div class="attachment-row__meta">' + U.formatFileSize(att.sizeBytes) + ' · v' + U.escapeHtml(att.attachmentVersion) +
        ' · ' + U.escapeHtml(U.formatDateTime(att.uploadedAt)) + ' · 标签：' + U.escapeHtml((att.businessTags || []).join('、') || '—') + '</div>' +
        '</div>' +
        '<div class="attachment-row__status"><span class="badge badge--' + meta.tone + '" title="' + U.escapeHtml(meta.note) + '">' +
        U.escapeHtml(meta.label) + '</span></div>' +
        '<div class="attachment-row__action"><button type="button" class="btn btn--plain btn--sm" data-download-att="' +
        U.escapeHtml(att.attachmentId) + '"' + (canDownload ? '' : ' disabled') + '>下载原文</button></div>' +
        '</div>';
    }).join('') + '</div>';
  }

  function downloadAttachment(att) {
    if (!att) return;
    if (att.attachmentStatus !== 'active') {
      toast(attachmentStatusMeta(att.attachmentStatus).note || '附件当前不可下载', 'error');
      return;
    }
    if (att.localFile) {
      const a = document.createElement('a');
      a.href = att.localFile;
      a.download = att.fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast('已开始下载（演示文件）', 'success');
    } else {
      toast('演示环境：已通过下载鉴权，示例文件未内置', 'success');
    }
  }

  function findAttachment(attachmentId) {
    let found = null;
    Object.keys(D.DATASETS).forEach(function (key) {
      D.DATASETS[key].records.forEach(function (record) {
        (record.attachments || []).forEach(function (att) {
          if (att.attachmentId === attachmentId) found = att;
        });
      });
    });
    return found;
  }

  function downloadRecordAttachment(record, context) {
    const active = (record.attachments || []).filter(function (att) { return att.attachmentStatus === 'active'; });
    if (!active.length) {
      toast('该记录暂无已通过安全检查的附件', 'error');
      return;
    }
    if (active.length > 1) {
      openDetail(record.recordId, context ? context.businessLineId : null, context ? context.libraryType : null);
      toast('该记录有多个附件，请在详情中选择下载', 'success');
      return;
    }
    downloadAttachment(active[0]);
  }

  /* =========================================================
     编辑 / 新增
     ========================================================= */

  function openEdit(recordId, businessLineId, libraryType) {
    if (state.role !== 'library_maintainer') {
      toast('当前角色无维护权限', 'error');
      return;
    }
    const blId = businessLineId || state.businessLine;
    const libId = libraryType || state.library;
    if (!blId) {
      toast('请先选择产品线', 'error');
      return;
    }
    const dataset = D.getDataset(blId, libId);
    if (!dataset || dataset.status !== 'ready') {
      toast('该数据集尚未就绪，无法维护', 'error');
      return;
    }
    const schema = D.SCHEMAS[dataset.schema] || [];
    const record = recordId ? dataset.records.find(function (r) { return r.recordId === recordId && r.recordStatus !== 'deleted'; }) : null;
    if (recordId && !record) {
      toast('记录不存在或已被删除', 'error');
      return;
    }
    const values = {};
    schema.forEach(function (field) {
      if (!field.editable) return;
      const raw = record ? record.fields[field.code] : null;
      if (Array.isArray(raw)) values[field.code] = raw.join('，');
      else values[field.code] = raw == null ? '' : String(raw);
    });
    state.editing = {
      businessLineId: blId,
      libraryType: libId,
      recordId: record ? record.recordId : null,
      isNew: !record,
      recordVersion: record ? record.recordVersion : 0,
      values: values,
      errors: {},
      reason: '',
      attachments: record ? (record.attachments || []).map(function (att) { return Object.assign({}, att); }) : [],
      schema: schema
    };
    renderEditForm();
    openLayer('editDrawerMask');
  }

  function renderEditForm() {
    const editing = state.editing;
    if (!editing) return;
    const dataset = D.getDataset(editing.businessLineId, editing.libraryType);
    const bl = D.getBusinessLine(editing.businessLineId);
    const lib = D.getLibrary(editing.libraryType);
    const schema = editing.schema;
    dom.editDrawerTitle.textContent = editing.isNew ? '新增记录' : '编辑记录';
    dom.editSub.textContent = (bl ? bl.name : editing.businessLineId) + ' · ' + (lib ? lib.name : editing.libraryType) +
      (editing.recordId ? ' · ' + editing.recordId : ' · 系统将生成记录ID');

    const groups = [];
    schema.forEach(function (field) {
      if (!field.editable) return;
      let group = groups.find(function (g) { return g.name === field.group; });
      if (!group) {
        group = { name: field.group, fields: [] };
        groups.push(group);
      }
      group.fields.push(field);
    });

    const groupHtml = groups.map(function (group) {
      const items = group.fields.map(function (field) {
        const error = editing.errors[field.code];
        const full = field.type === 'text';
        const control = renderEditControl(field, editing.values[field.code], error);
        return '<div class="edit-item' + (full ? ' edit-item--full' : '') + '">' +
          '<label class="edit-label">' + U.escapeHtml(field.name) + (field.required ? '<span class="required-star">*</span>' : '') + '</label>' +
          '<div class="edit-control">' + control + '</div></div>';
      }).join('');
      return '<section class="edit-section"><div class="edit-section__title">' + U.escapeHtml(group.name) + '</div>' +
        '<div class="edit-grid">' + items + '</div></section>';
    }).join('');

    const attachmentHtml = (editing.libraryType === 'knowledge' || editing.libraryType === 'template')
      ? renderAttachmentManage() : '';

    dom.editBody.innerHTML =
      '<div class="edit-context">' +
      '<span>产品线：<strong>' + U.escapeHtml(bl ? bl.name : editing.businessLineId) + '</strong></span>' +
      '<span>库别：<strong>' + U.escapeHtml(lib ? lib.name : editing.libraryType) + '</strong></span>' +
      '<span>schema：<strong>' + U.escapeHtml(dataset.datasetVersion) + '</strong></span>' +
      '<span>记录版本：<strong>' + (editing.isNew ? '新增' : 'v' + editing.recordVersion) + '</strong></span>' +
      '</div>' +
      groupHtml + attachmentHtml +
      '<div class="edit-reason"><div class="edit-reason__title">变更说明' + (editing.isNew ? '' : '<span class="required-star">*</span>') + '</div>' +
      '<textarea id="changeReasonInput" placeholder="' + (editing.isNew ? '选填：说明新增原因或来源' : '必填：说明本次编辑的原因，写入审计') + '">' +
      U.escapeHtml(editing.reason || '') + '</textarea>' +
      (editing.errors.__reason ? '<div class="field-error">' + U.escapeHtml(editing.errors.__reason) + '</div>' : '') +
      '</div>';

    const firstError = dom.editBody.querySelector('.is-error');
    if (firstError) firstError.scrollIntoView({ block: 'center' });
  }

  function renderEditControl(field, value, error) {
    const errorHtml = error ? '<div class="field-error">' + U.escapeHtml(error) + '</div>' : '';
    const common = 'data-edit-code="' + U.escapeHtml(field.code) + '"' + (error ? ' aria-invalid="true"' : '');
    if (field.type === 'enum') {
      const options = ['<option value="">请选择</option>'].concat((field.options || []).map(function (option) {
        return '<option value="' + U.escapeHtml(option.value) + '"' + (String(value) === option.value ? ' selected' : '') + '>' +
          U.escapeHtml(option.label) + '</option>';
      })).join('');
      return '<select class="form-select' + (error ? ' is-error' : '') + '" ' + common + '>' + options + '</select>' + errorHtml;
    }
    if (field.type === 'text') {
      return '<textarea class="form-textarea' + (error ? ' is-error' : '') + '" ' + common + '>' + U.escapeHtml(value) + '</textarea>' + errorHtml;
    }
    if (field.type === 'integer' || field.type === 'decimal') {
      return '<input class="form-input' + (error ? ' is-error' : '') + '" type="number" step="' +
        (field.type === 'integer' ? '1' : '0.01') + '" ' + common + ' value="' + U.escapeHtml(value) + '" placeholder="' +
        U.escapeHtml(field.placeholder || '请输入数值') + '">' + errorHtml +
        (field.unit ? '<div class="edit-control__note">单位：' + U.escapeHtml(field.unit) + '</div>' : '');
    }
    if (field.type === 'date') {
      return '<input class="form-input' + (error ? ' is-error' : '') + '" type="date" ' + common + ' value="' + U.escapeHtml(value) + '">' + errorHtml;
    }
    if (field.type === 'array') {
      return '<input class="form-input' + (error ? ' is-error' : '') + '" type="text" ' + common + ' value="' + U.escapeHtml(value) +
        '" placeholder="多个标签用逗号分隔">' + errorHtml;
    }
    const maskNote = field.maskRule === 'hidden'
      ? '<div class="edit-control__note">confidential：仅维护角色可编辑；列表与详情仍按签核策略隐藏。</div>'
      : field.maskRule === 'phone'
        ? '<div class="edit-control__note">仅维护角色可见完整值；列表/详情/PDF/AI 统一掩码。</div>'
        : '';
    return '<input class="form-input' + (error ? ' is-error' : '') + '" type="text" ' + common + ' value="' + U.escapeHtml(value) +
      '" placeholder="' + U.escapeHtml(field.placeholder || '') + '">' + errorHtml + maskNote;
  }

  function renderAttachmentManage() {
    const editing = state.editing;
    const rows = editing.attachments.map(function (att) {
      const meta = attachmentStatusMeta(att.attachmentStatus);
      const isPdf = att.mimeType === 'application/pdf';
      return '<div class="attachment-row">' +
        '<div class="file-icon ' + (isPdf ? 'file-icon--pdf' : 'file-icon--doc') + '">' + (isPdf ? 'PDF' : 'DOC') + '</div>' +
        '<div class="attachment-row__main"><div class="attachment-row__name">' + U.escapeHtml(att.fileName) + '</div>' +
        '<div class="attachment-row__meta">' + U.formatFileSize(att.sizeBytes) + ' · v' + U.escapeHtml(att.attachmentVersion) +
        ' · 上传时间 ' + U.escapeHtml(U.formatDateTime(att.uploadedAt)) + '</div></div>' +
        '<div class="attachment-row__status"><span class="badge badge--' + meta.tone + '">' + U.escapeHtml(meta.label) + '</span></div>' +
        '<div class="attachment-row__action"><button type="button" class="attachment-remove" data-remove-att="' + U.escapeHtml(att.attachmentId) + '">移除</button></div>' +
        '</div>';
    }).join('');
    return '<section class="edit-section attachment-manage"><div class="edit-section__title">附件</div>' +
      '<div class="attachment-manage__head"><strong>已关联附件（' + editing.attachments.length + '）</strong>' +
      '<label class="btn btn--plain btn--sm" style="cursor:pointer;">上传附件<input type="file" id="editAttachInput" accept=".pdf,.doc,.docx" hidden></label></div>' +
      (editing.attachments.length ? '<div class="attachment-list">' + rows + '</div>' : '<div class="attachment-manage__empty">暂无附件。仅支持 PDF / DOC / DOCX，上传后进入安全检查。</div>') +
      '<div class="edit-control__note">上传后状态为“安全检查中”，完成前不可下载；替换/移除保留审计。</div></section>';
  }

  function syncEditValuesFromDom() {
    if (!state.editing) return;
    $$('[data-edit-code]', dom.editBody).forEach(function (control) {
      state.editing.values[control.dataset.editCode] = control.value;
    });
    const reason = document.getElementById('changeReasonInput');
    if (reason) state.editing.reason = reason.value;
  }

  function validateAndSaveEdit() {
    const editing = state.editing;
    if (!editing) return;
    syncEditValuesFromDom();
    const errors = {};
    const values = {};
    editing.schema.forEach(function (field) {
      if (!field.editable) return;
      const raw = editing.values[field.code];
      const text = String(raw == null ? '' : raw).trim();
      if (field.required && !text) {
        errors[field.code] = '请填写' + field.name;
      }
      if (field.type === 'array') {
        values[field.code] = U.parseTags(text);
      } else if (field.type === 'integer' || field.type === 'decimal') {
        if (!text) values[field.code] = null;
        else if (!isFinite(Number(text))) errors[field.code] = '请输入有效数值';
        else values[field.code] = Number(text);
      } else if (field.type === 'date') {
        values[field.code] = text || null;
      } else {
        values[field.code] = text;
      }
      if (field.maskRule === 'phone' && text && !/^\d{11}$/.test(text)) {
        errors[field.code] = '请输入 11 位手机号';
      }
    });
    if (!editing.isNew && !String(editing.reason || '').trim()) {
      errors.__reason = '编辑必须填写变更说明，写入审计';
    }
    editing.errors = errors;
    if (Object.keys(errors).length) {
      renderEditForm();
      toast('请修正表单中的 ' + Object.keys(errors).length + ' 处问题', 'error');
      return;
    }
    const dataset = D.getDataset(editing.businessLineId, editing.libraryType);
    const bl = D.getBusinessLine(editing.businessLineId);
    const lib = D.getLibrary(editing.libraryType);
    const now = U.DEMO_TODAY + 'T10:00:00+08:00';
    let record;
    if (editing.isNew) {
      record = {
        recordId: nextRecordId(dataset, editing.businessLineId, editing.libraryType),
        recordVersion: 1,
        recordStatus: 'active',
        createdAt: now,
        createdBy: '聂双错（演示）',
        updatedAt: now,
        updatedBy: '聂双错（演示）',
        lastVerifiedAt: now,
        sourceVersion: '手工维护',
        lastBatchId: null,
        fields: values,
        lastChangeReason: editing.reason.trim() || '新增记录（演示）',
        attachments: editing.attachments.slice()
      };
      dataset.records.unshift(record);
      toast('已新增记录 ' + record.recordId, 'success');
    } else {
      record = dataset.records.find(function (r) { return r.recordId === editing.recordId; });
      if (!record) {
        toast('记录已被删除或更新，请刷新后重试', 'error');
        return;
      }
      // 保留列表专用/查询专用等不可编辑字段的既有值，避免编辑后被清空
      record.fields = Object.assign({}, record.fields, values);
      record.recordVersion += 1;
      record.updatedAt = now;
      record.updatedBy = '聂双错（演示）';
      record.lastVerifiedAt = now;
      record.lastChangeReason = editing.reason.trim();
      record.attachments = editing.attachments.slice();
      toast('已保存 ' + record.recordId + '（变更说明已写入审计）', 'success');
    }
    closeLayer('editDrawerMask');
    state.editing = null;
    renderDatasetStrip();
    if (state.businessLine === editing.businessLineId && state.library === editing.libraryType && state.hasQueried) {
      rerunCurrent();
    } else {
      renderResultHead();
      renderResults();
    }
    if (state.detailContext && state.detailContext.recordId === record.recordId) {
      state.detailContext = null;
    }
  }

  function nextRecordId(dataset, blId, libId) {
    const shortMap = {
      data_center: 'DC',
      meeting_exhibition: 'ME',
      healthcare: 'HC',
      new_energy: 'NE',
      commercial_real_estate: 'CR',
      commercial_asset_operation: 'CA',
      sports_venue_operation: 'SV',
      high_tech_plant: 'HT',
      super_tall: 'ST',
      rail_transit: 'RT',
      culture_tourism: 'CT',
      eco_environment: 'EE',
      water_hydropower: 'WH'
    };
    const blShort = shortMap[blId] || blId.split('_').map(function (part) { return part.slice(0, 1).toUpperCase(); }).join('').slice(0, 3);
    const prefix = 'REC-' + blShort + '-' + libId.slice(0, 3).toUpperCase() + '-';
    let max = 0;
    dataset.records.forEach(function (record) {
      const match = String(record.recordId).match(/-(\d+)$/);
      if (match) max = Math.max(max, Number(match[1]));
    });
    return prefix + String(max + 1).padStart(4, '0');
  }

  function handleAttachmentUpload(file) {
    if (!file) return;
    const editing = state.editing;
    if (!editing) return;
    syncEditValuesFromDom();
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (['pdf', 'doc', 'docx'].indexOf(ext) < 0) {
      toast('仅支持 PDF / DOC / DOCX 文件', 'error');
      return;
    }
    if (file.size > 100 * 1024 * 1024) {
      toast('文件超过平台大小限制', 'error');
      return;
    }
    const now = U.DEMO_TODAY + 'T10:00:00+08:00';
    editing.attachments.push({
      attachmentId: U.nextId('ATT'),
      fileName: file.name,
      mimeType: ext === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      sizeBytes: file.size,
      attachmentVersion: '1.0',
      attachmentStatus: 'pending_scan',
      uploadedAt: now,
      uploadedBy: '聂双错（演示）',
      businessTags: ['待审核'],
      contentIndexStatus: 'not_enabled',
      checksum: 'sha256:local-' + Date.now(),
      localFile: null
    });
    renderEditForm();
    toast('附件已上传，安全检查中；完成前不可下载', 'success');
  }

  /* =========================================================
     删除
     ========================================================= */

  function openDelete(ids) {
    if (state.role !== 'library_maintainer') {
      toast('当前角色无删除权限', 'error');
      return;
    }
    const dataset = currentDataset();
    if (!dataset || dataset.status !== 'ready') {
      toast('该数据集尚未就绪，无法删除', 'error');
      return;
    }
    const records = dataset.records.filter(function (record) {
      return ids.indexOf(record.recordId) > -1 && record.recordStatus !== 'deleted';
    });
    if (!records.length) {
      toast('请先勾选需要删除的记录', 'error');
      return;
    }
    state.deleteIds = records.map(function (record) { return record.recordId; });
    dom.deleteTitle.textContent = records.length > 1 ? '批量删除（' + records.length + ' 条）' : '删除记录';
    dom.deleteBody.innerHTML =
      '<div class="delete-warning"><span class="delete-warning__icon">!</span><span>删除为<b>逻辑删除</b>：记录及附件将不再常规查询和下载，恢复须走受控管理流程并留痕。物理删除不在普通功能内。</span></div>' +
      '<div class="delete-context">' +
      '<div class="delete-context__row"><span>数据集</span><span>' + U.escapeHtml(datasetLabel(dataset)) + '</span></div>' +
      '<div class="delete-context__row"><span>记录数</span><span>' + records.length + ' 条</span></div>' +
      '<div class="delete-context__row"><span>记录ID</span><span style="font-weight:400;word-break:break-all;">' +
      U.escapeHtml(records.map(function (r) { return r.recordId; }).join('、')) + '</span></div>' +
      '</div>' +
      '<div class="form-label" style="margin-bottom:6px;color:#5e6d7e;font-size:12px;">变更说明<span class="required-star">*</span></div>' +
      '<textarea class="form-textarea" id="deleteReason" placeholder="必填：说明删除原因，写入审计" style="min-height:76px;"></textarea>' +
      '<div class="field-error" id="deleteError" hidden></div>';
    dom.confirmDelete.disabled = true;
    openLayer('deleteModal');
    setTimeout(function () {
      const input = document.getElementById('deleteReason');
      if (input) input.focus();
    }, 60);
  }

  function confirmDeleteRecords() {
    const reason = document.getElementById('deleteReason');
    const error = document.getElementById('deleteError');
    if (!reason || !reason.value.trim()) {
      if (error) {
        error.textContent = '请填写变更说明后再确认删除。';
        error.hidden = false;
      }
      return;
    }
    const dataset = currentDataset();
    if (!dataset) return;
    const now = U.DEMO_TODAY + 'T10:00:00+08:00';
    let count = 0;
    state.deleteIds.forEach(function (id) {
      const record = dataset.records.find(function (r) { return r.recordId === id; });
      if (record) {
        record.recordStatus = 'deleted';
        record.deletedAt = now;
        record.deletedBy = '聂双错（演示）';
        record.deleteReason = reason.value.trim();
        count += 1;
      }
    });
    state.selection = new Set();
    closeLayer('deleteModal');
    toast('已逻辑删除 ' + count + ' 条记录（变更说明已写入审计）', 'success');
    renderMaintainerActions();
    if (state.hasQueried) rerunCurrent();
    else {
      renderResultHead();
      renderResults();
    }
  }

  /* =========================================================
     批量导入
     ========================================================= */

  function openImport() {
    if (state.role !== 'library_maintainer') {
      toast('当前角色无导入权限', 'error');
      return;
    }
    const dataset = currentDataset();
    if (!dataset || dataset.status !== 'ready') {
      toast('该数据集尚未就绪，暂不能导入', 'error');
      return;
    }
    state.importState = {
      step: 1,
      file: null,
      error: '',
      reason: '',
      checked: false,
      batchId: null,
      applied: false
    };
    renderImport();
    openLayer('importModal');
  }

  function renderImport() {
    const st = state.importState;
    if (!st) return;
    const dataset = currentDataset();
    const schema = currentSchema();
    const bl = D.getBusinessLine(state.businessLine);
    const lib = D.getLibrary(state.library);
    dom.importSub.textContent = (bl ? bl.name : '') + ' · ' + (lib ? lib.name : '') + ' · schema ' + dataset.datasetVersion;
    dom.importStepper.innerHTML = [1, 2, 3].map(function (step, index) {
      const cls = st.step === step ? 'is-active' : (st.step > step ? 'is-done' : '');
      const label = step === 1 ? '选择文件' : step === 2 ? '预校验' : '确认结果';
      return '<div class="import-step ' + cls + '"><span class="import-step__num">' + (st.step > step ? '✓' : step) + '</span><span>' + label + '</span></div>' +
        (index < 2 ? '<span class="import-step__line"></span>' : '');
    }).join('');

    if (st.step === 1) {
      dom.importBody.innerHTML =
        '<div class="import-limit"><strong>容量限制</strong>：20,000 行 / 500,000 单元格 / 10 MB。超限文件在选择后立即拦截，不进入预校验。</div>' +
        '<div class="dropzone" id="importDropzone">' +
        '<input type="file" id="importFile" accept=".xlsx,.xls">' +
        '<div class="dropzone__icon">' + ICONS.file + '</div>' +
        '<div class="dropzone__title">选择或拖入当前数据集的导入文件</div>' +
        '<div class="dropzone__desc">仅支持 xlsx / xls；请先下载当前 schema 版本模板填写。</div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:8px;margin-top:10px;">' +
        '<button type="button" class="btn btn--plain btn--sm" data-import-demo="1">使用演示文件</button>' +
        '<button type="button" class="btn btn--plain btn--sm" data-import-template="1">下载模板（CSV 演示）</button>' +
        '<span style="color:#9aa8b5;font-size:10.5px;">模板下载与演示文件均为原型模拟</span></div>' +
        (st.file ? renderUploadResult(st) : '') +
        '<div class="modal-body__note" style="margin-top:12px;color:#8a9bab;font-size:11px;line-height:1.7;">' +
        '幂等键 = datasetCode + schemaVersion + fileHash。相同文件重复提交返回同一 batchId，不重复写入；预览阶段零写入。</div>';
      dom.importFoot.innerHTML =
        '<span class="modal-body__note" style="color:#8a9bab;font-size:11px;">模板版本：' + U.escapeHtml(dataset.datasetVersion) + '</span>' +
        '<div class="drawer-foot__actions"><button type="button" class="btn btn--plain" data-close="importModal">取消</button>' +
        '<button type="button" class="btn btn--primary" data-import-next="1"' + (st.file && !st.error ? '' : ' disabled') + '>下一步：预校验</button></div>';
      return;
    }

    if (st.step === 2) {
      const summary = importSummary(dataset);
      const errField = schema.find(function (field) { return field.code === 'resourceCategory'; }) || schema.find(function (field) { return field.type === 'enum'; }) || schema[0] || { name: '字段', code: 'field' };
      dom.importBody.innerHTML =
        '<div class="import-summary">' +
        '<div class="import-summary__item"><div class="import-summary__num">' + summary.sourceRowCount + '</div><div class="import-summary__label">源记录数</div></div>' +
        '<div class="import-summary__item is-valid"><div class="import-summary__num">' + summary.validRowCount + '</div><div class="import-summary__label">合法行</div></div>' +
        '<div class="import-summary__item is-error"><div class="import-summary__num">' + summary.rejectedRowCount + '</div><div class="import-summary__label">错误行</div></div>' +
        '<div class="import-summary__item is-dup"><div class="import-summary__num">' + summary.duplicateRowCount + '</div><div class="import-summary__label">重复行</div></div>' +
        '</div>' +
        '<div class="import-block-title">错误明细</div>' +
        '<table class="import-table"><thead><tr><th style="width:56px;">行号</th><th style="width:120px;">字段</th><th>原因</th><th style="width:180px;">原值</th></tr></thead><tbody>' +
        '<tr><td>4</td><td class="is-bad">' + U.escapeHtml(errField.name + ' / ' + errField.code) + '</td><td>该枚举值未在当前数据集已确认的枚举字典中</td><td>未确认枚举值（演示错误）</td></tr>' +
        '</tbody></table>' +
        '<div class="import-block-title">重复明细（自然键冲突）</div>' +
        '<table class="import-table"><thead><tr><th style="width:56px;">行号</th><th style="width:180px;">冲突记录</th><th>处理方式</th></tr></thead><tbody>' +
        '<tr><td>5</td><td>' + U.escapeHtml(dataset.records[0] ? dataset.records[0].recordId : '—') + '</td><td>确认后本行将跳过，不会覆盖现有记录；不支持静默覆盖。</td></tr>' +
        '</tbody></table>' +
        '<div class="import-confirm">' +
        '<label class="check check--strong" style="align-items:flex-start;white-space:normal;line-height:1.65;"><input type="checkbox" id="importConfirmCheck"' + (st.checked ? ' checked' : '') + '> ' +
        '我已确认：将写入 <b>' + summary.validRowCount + '</b> 条合法记录，跳过 <b>' + summary.rejectedRowCount + '</b> 条错误记录和 <b>' + summary.duplicateRowCount + '</b> 条重复记录。</label>' +
        '<div style="margin-top:10px;"><div style="margin-bottom:5px;color:#5e6d7e;font-size:12px;">变更说明<span class="required-star">*</span></div>' +
        '<textarea id="importReason" placeholder="必填：说明本批导入的来源与用途，写入批次审计">' + U.escapeHtml(st.reason) + '</textarea></div>' +
        '<div style="margin-top:9px;color:#8a9bab;font-size:10.5px;line-height:1.7;">合法行将作为一个原子批次提交；系统提交失败时整批回滚。提交前会再次校验 schema 版本与目标数据。</div>' +
        '</div>';
      dom.importFoot.innerHTML =
        '<span class="modal-body__note" style="color:#8a9bab;font-size:11px;">批次 ' + U.escapeHtml(st.batchId || '将在提交时生成') + '</span>' +
        '<div class="drawer-foot__actions"><button type="button" class="btn btn--plain" data-import-back="1">上一步</button>' +
        '<button type="button" class="btn btn--primary" data-import-submit="1"' + (st.checked && st.reason.trim() ? '' : ' disabled') + '>确认导入 ' + summary.validRowCount + ' 条</button></div>';
      return;
    }

    const summary = importSummary(dataset);
    dom.importBody.innerHTML =
      '<div class="import-result">' +
      '<div class="import-result__icon"><svg viewBox="0 0 24 24"><path d="m5 12 4.5 4.5L19 7"></path></svg></div>' +
      '<div class="import-result__title">导入成功</div>' +
      '<div class="import-result__desc">本批合法记录已事务提交；错误与重复行未写入，批次可追溯。</div>' +
      '<div class="import-result__grid">' +
      detailItem('批次编号', U.escapeHtml(st.batchId || '—')) +
      detailItem('批次状态', '<span class="badge badge--green">succeeded</span>') +
      detailItem('成功记录', summary.validRowCount + ' 条') +
      detailItem('跳过记录', (summary.rejectedRowCount + summary.duplicateRowCount) + ' 条') +
      detailItem('schema 版本', U.escapeHtml(dataset.datasetVersion)) +
      detailItem('幂等键', '<span style="font-size:10.5px;color:#8a9bab;">fileHash 已登记</span>') +
      '</div>' +
      '<p style="margin-top:12px;color:#8a9bab;font-size:11px;line-height:1.7;">相同文件重复提交将返回同一批次编号，不会重复新增。错误报告可下载。</p>' +
      '</div>';
    dom.importFoot.innerHTML =
      '<span class="modal-body__note" style="color:#8a9bab;font-size:11px;">演示数据，不代表真实业务记录</span>' +
      '<div class="drawer-foot__actions"><button type="button" class="btn btn--plain" data-download-errors="1">下载错误报告</button>' +
      '<button type="button" class="btn btn--primary" data-import-done="1">完成</button></div>';
  }

  function renderUploadResult(st) {
    if (st.error) {
      return '<div class="upload-result is-error"><div class="upload-result__icon">!</div><div class="upload-result__main">' +
        '<div class="upload-result__name">' + U.escapeHtml(st.file ? st.file.name : '文件') + '</div>' +
        '<div class="upload-result__meta">' + U.escapeHtml(st.error) + '</div></div></div>';
    }
    return '<div class="upload-result"><div class="upload-result__icon">XLS</div><div class="upload-result__main">' +
      '<div class="upload-result__name">' + U.escapeHtml(st.file.name) + '</div>' +
      '<div class="upload-result__meta">' + U.formatFileSize(st.file.size) + ' · 已通过容量校验 · 进入预校验前不会写入</div></div>' +
      '<span class="badge badge--green">可预校验</span></div>';
  }

  function importSummary(dataset) {
    return {
      sourceRowCount: 4,
      validRowCount: 2,
      rejectedRowCount: 1,
      duplicateRowCount: 1
    };
  }

  function handleImportFile(file) {
    const st = state.importState;
    if (!st || !file) return;
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    st.file = { name: file.name, size: file.size };
    st.error = '';
    if (['xlsx', 'xls'].indexOf(ext) < 0) {
      st.error = '文件格式不符：仅支持 xlsx / xls，请重新选择。';
    } else if (file.size > 10 * 1024 * 1024) {
      st.error = '文件超过导入限制（10 MB），请分片后上传；超限文件不会进入预校验。';
    }
    renderImport();
  }

  function importNext() {
    const st = state.importState;
    if (!st || !st.file || st.error) return;
    st.step = 2;
    if (!st.batchId) st.batchId = U.nextId('IMP');
    renderImport();
  }

  function applyImport() {
    const st = state.importState;
    if (!st || st.step !== 2) return;
    if (!st.checked) {
      toast('请勾选确认写入 / 跳过数量', 'error');
      return;
    }
    if (!st.reason.trim()) {
      toast('导入确认前必须填写变更说明', 'error');
      return;
    }
    const dataset = currentDataset();
    if (!dataset) return;
    if (!st.applied) {
      const records = buildImportDemoRecords(dataset);
      records.forEach(function (record) { dataset.records.unshift(record); });
      st.applied = true;
    }
    st.step = 3;
    renderImport();
    renderDatasetStrip();
    toast('导入成功，批次 ' + st.batchId, 'success');
  }

  function buildImportDemoRecords(dataset) {
    const now = U.DEMO_TODAY + 'T10:20:00+08:00';
    const base = {
      recordVersion: 1,
      recordStatus: 'active',
      createdAt: now,
      createdBy: '聂双错（演示）',
      updatedAt: now,
      updatedBy: '聂双错（演示）',
      lastVerifiedAt: now,
      sourceVersion: '导入批次 ' + (state.importState ? state.importState.batchId : ''),
      lastBatchId: state.importState ? state.importState.batchId : null,
      attachments: []
    };
    const fieldsList = [];
    if (state.library === 'resource' || dataset.schema === 'resource') {
      fieldsList.push({
        unitLevel2: '华东公司', unitLevel3: '安装分公司', projectName: '导入数据中心-A（演示）', province: '江苏省',
        cityDistrict: '南京市', resourceScarcity: '合格供方', resourceCategory: '机电安装类',
        supplyContent: '导入批次的机电安装资源（演示）', supplierName: '导入分供商A（演示）',
        actualPerformanceAmountWan: 1280.00, cooperationYear: 2026, contactName: '演示联系人', contactPhone: '13800001234'
      });
      fieldsList.push({
        unitLevel2: '华南公司', unitLevel3: '深圳分公司', projectName: '导入数据中心-B（演示）', province: '广东省',
        cityDistrict: '深圳市', resourceScarcity: '一般资源', resourceCategory: '设备供应类',
        supplyContent: '导入批次的设备供应资源（演示）', supplierName: '导入分供商B（演示）',
        actualPerformanceAmountWan: 560.50, cooperationYear: 2026, contactName: '演示联系人', contactPhone: '13900005678'
      });
    } else {
      const schema = D.SCHEMAS[dataset.schema] || [];
      [1, 2].forEach(function (index) {
        const fields = {};
        schema.forEach(function (field) {
          if (field.queryOnly || field.listOnly) return;
          if (field.code === 'subject' || field.code === 'projectName' || field.code === 'expertName') fields[field.code] = '导入记录' + (index === 1 ? 'A' : 'B') + '（演示）';
          else if (field.code === 'costItemCategory') fields[field.code] = '导入价格项' + (index === 1 ? 'A' : 'B') + '（演示）';
          else if (field.code === 'resourceCategory') fields[field.code] = '机电安装类';
          else if (field.code === 'expertPosition') fields[field.code] = '技术总工';
          else if (field.code === 'professionalTitle') fields[field.code] = '高级';
          else if (field.code === 'expertCategory') fields[field.code] = '技术类';
          else if (field.type === 'array') fields[field.code] = ['导入演示'];
          else if (field.type === 'enum') fields[field.code] = field.options && field.options[0] ? field.options[0].value : '';
          else if (field.type === 'date') fields[field.code] = '2026-12-01';
          else fields[field.code] = '';
        });
        fieldsList.push(fields);
      });
    }
    const firstId = nextRecordId(dataset, state.businessLine, state.library);
    const idMatch = firstId.match(/^(.*-)(\d+)$/);
    const idPrefix = idMatch ? idMatch[1] : firstId;
    const idStart = idMatch ? Number(idMatch[2]) : 1;
    return fieldsList.map(function (fields, index) {
      return Object.assign({}, base, {
        recordId: idPrefix + String(idStart + index).padStart(4, '0'),
        fields: fields
      });
    });
  }

  function downloadImportTemplate() {
    const schema = currentSchema().filter(function (field) { return !field.queryOnly && !field.listOnly; });
    const rows = [schema.map(function (field) { return field.name + '(' + field.code + ')'; })];
    rows.push(schema.map(function (field) {
      if (field.type === 'array') return '示例A、示例B';
      if (field.type === 'date') return U.DEMO_TODAY;
      if (field.type === 'decimal' || field.type === 'integer') return '100';
      if (field.type === 'enum' && field.options && field.options[0]) return field.options[0].value;
      return '示例';
    }));
    const bl = D.getBusinessLine(state.businessLine);
    const lib = D.getLibrary(state.library);
    U.downloadCsv((bl ? bl.name : '') + '-' + (lib ? lib.name : '') + '-导入模板（演示）.csv', rows);
    toast('已下载当前 schema 的导入模板（CSV 演示）', 'success');
  }

  function downloadImportErrors() {
    const st = state.importState;
    const dataset = currentDataset();
    U.downloadCsv('导入错误报告-' + (st && st.batchId ? st.batchId : 'demo') + '.csv', [
      ['行号', '字段', '错误码', '原因', '原值'],
      [4, 'resourceCategory', 'ENUM_NOT_ALLOWED', '该枚举值未在当前数据集已确认的枚举字典中', '机电工程类（演示错误）'],
      [5, 'projectName', 'DUPLICATE_NATURAL_KEY', '自然键重复；确认后跳过，不覆盖现有记录', dataset && dataset.records[0] ? dataset.records[0].recordId : '']
    ]);
    toast('错误报告已下载（演示）', 'success');
  }

  /* =========================================================
     图层 / 提示 / 帮助
     ========================================================= */

  function openLayer(id) {
    const layer = document.getElementById(id);
    if (!layer) return;
    closeColumnPanel();
    if (!layer.classList.contains('is-open')) {
      state.layerTriggers[id] = document.activeElement;
    }
    layer.classList.add('is-open');
    layer.setAttribute('aria-hidden', 'false');
    updateBodyLock();
  }

  function restoreLayerFocus(id) {
    const trigger = state.layerTriggers[id];
    delete state.layerTriggers[id];
    const isPageRoot = trigger === document.body || trigger === document.documentElement;
    if (!isPageRoot && trigger && document.contains(trigger) && trigger.getClientRects().length) {
      try {
        trigger.focus({ preventScroll: true });
        return;
      } catch (err) { /* ignore */ }
    }
  }

  function closeLayer(id, skipFocus) {
    const layer = document.getElementById(id);
    if (!layer) return;
    layer.classList.remove('is-open');
    layer.setAttribute('aria-hidden', 'true');
    updateBodyLock();
    if (skipFocus) {
      delete state.layerTriggers[id];
    } else {
      restoreLayerFocus(id);
    }
  }

  function closeAllLayers() {
    $$('.layer-mask.is-open').forEach(function (layer) {
      layer.classList.remove('is-open');
      layer.setAttribute('aria-hidden', 'true');
    });
    state.layerTriggers = {};
    updateBodyLock();
  }

  function updateBodyLock() {
    const anyOpen = !!document.querySelector('.layer-mask.is-open');
    document.body.style.overflow = anyOpen ? 'hidden' : '';
  }

  function toast(message, type) {
    if (!dom.toast) return;
    clearTimeout(state.toastTimer);
    const icon = type === 'error' ? '!' : type === 'success' ? '✓' : 'i';
    dom.toast.className = 'app-toast is-visible' + (type === 'error' ? ' is-error' : type === 'success' ? ' is-success' : '');
    dom.toast.innerHTML = '<span class="app-toast__icon">' + icon + '</span><span>' + U.escapeHtml(message) + '</span>';
    state.toastTimer = setTimeout(function () {
      dom.toast.classList.remove('is-visible');
    }, 2800);
  }

  function printDetail(mode) {
    if (!state.detailContext) return;
    const ctx = state.detailContext;
    const dataset = D.getDataset(ctx.businessLineId, ctx.libraryType);
    const record = dataset.records.find(function (r) { return r.recordId === ctx.recordId; });
    if (!record) return;
    const schema = D.SCHEMAS[dataset.schema] || [];
    const bl = D.getBusinessLine(ctx.businessLineId);
    const lib = D.getLibrary(ctx.libraryType);
    const primary = primaryField(schema);
    const title = primary ? U.fieldText(record, primary).text : record.recordId;
    const groups = [];
    schema.filter(function (field) { return field.detailVisible; }).forEach(function (field) {
      let group = groups.find(function (g) { return g.name === field.group; });
      if (!group) {
        group = { name: field.group, fields: [] };
        groups.push(group);
      }
      group.fields.push(field);
    });
    const groupHtml = groups.map(function (group) {
      const items = group.fields.map(function (field) {
        const info = U.fieldText(record, field);
        const text = info.hidden ? '已隐藏（未完成敏感策略签核）' : (info.text || '—');
        return '<div class="print-doc__item"><span>' + U.escapeHtml(field.name) + '：</span>' + U.escapeHtml(text) +
          (field.unit ? ' ' + U.escapeHtml(field.unit) : '') + '</div>';
      }).join('');
      return '<section class="print-doc__section"><h3>' + U.escapeHtml(group.name) + '</h3><div class="print-doc__grid">' + items + '</div></section>';
    }).join('');
    const attachments = (record.attachments || []).length
      ? '<section class="print-doc__section"><h3>附件清单（不嵌入附件文件）</h3>' +
      record.attachments.map(function (att) {
        return '<div class="print-doc__file">' + U.escapeHtml(att.fileName) + '（' + U.escapeHtml(att.mimeType) + '，' +
          U.escapeHtml(attachmentStatusMeta(att.attachmentStatus).label) + '）</div>';
      }).join('') + '</section>'
      : '';
    dom.printRoot.innerHTML = '<div class="print-doc">' +
      '<div class="print-doc__title">' + U.escapeHtml(title || record.recordId) + '</div>' +
      '<div class="print-doc__sub">智链通 · ' + U.escapeHtml(bl ? bl.name : '') + ' / ' + U.escapeHtml(lib ? lib.name : '') + ' · 单条详情</div>' +
      '<div class="print-doc__meta">' +
      '<div>记录ID：' + U.escapeHtml(record.recordId) + '</div><div>数据更新时间：' + U.escapeHtml(U.formatDateTime(record.updatedAt)) + '</div>' +
      '<div>来源版本：' + U.escapeHtml(record.sourceVersion || '—') + '</div><div>最近核验：' + U.escapeHtml(U.formatDateTime(record.lastVerifiedAt)) + '</div>' +
      '</div>' + groupHtml + attachments +
      '<div class="print-doc__foot">由智链通原型生成（演示）· ' + (mode === 'pdf' ? '导出 PDF' : '打印') + '时间：' + U.DEMO_TODAY + ' 10:00<br>' +
      '本文件仅包含当前用户可见字段；联系方式按统一策略掩码；不嵌入附件原文。</div>' +
      '</div>';
    if (mode === 'pdf') toast('已生成打印视图，可在打印窗口选择“另存为 PDF”（演示）', 'success');
    window.print();
    setTimeout(function () { dom.printRoot.innerHTML = ''; }, 400);
  }

  function openHelp() {
    const toggle = document.getElementById('aiPermissionToggle');
    if (toggle) toggle.checked = state.aiAllowed;
    openLayer('helpModal');
  }

  /* =========================================================
     事件绑定
     ========================================================= */

  function initBackToTop() {
    if (!dom.backToTop) return;
    dom.backToTop.addEventListener('click', function () {
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
    updateBackToTop();
  }

  function updateBackToTop() {
    if (!dom.backToTop) return;
    dom.backToTop.classList.toggle('is-visible', window.scrollY > 300);
  }

  function bindGlobalEvents() {
    window.addEventListener('hashchange', handleRoute);
    window.addEventListener('resize', hideTooltip);
    window.addEventListener('resize', U.debounce(function () { renderResultHead(); }, 180));
    window.addEventListener('resize', U.debounce(function () {
      syncTableHeadScroll();
      syncQueryBarHeight();
      if (state.columnPanelOpen) positionColumnPanel();
      if (dom.pager && !dom.pager.hidden) {
        document.documentElement.style.setProperty('--pager-h', dom.pager.offsetHeight + 'px');
      }
    }, 120));
    window.addEventListener('scroll', hideTooltip, { passive: true });
    window.addEventListener('scroll', function () {
      if (state.columnPanelOpen) closeColumnPanel();
    }, { passive: true });
    window.addEventListener('scroll', updateBackToTop, { passive: true });

    document.addEventListener('click', function (event) {
      const closeBtn = event.target.closest('[data-close]');
      if (closeBtn) {
        closeLayer(closeBtn.dataset.close);
        return;
      }
      if (event.target.classList && event.target.classList.contains('layer-mask')) {
        closeLayer(event.target.id);
        return;
      }
      if (!event.target.closest('.mselect')) {
        $$('.mselect.is-open').forEach(function (mselect) {
          mselect.classList.remove('is-open');
          const panel = mselect.querySelector('.mselect__panel');
          if (panel) panel.hidden = true;
        });
      }
      if (!event.target.closest('#editMenuWrap')) closeEditMenu();
      if (!event.target.closest('#columnPanel') && !event.target.closest('.col-settings')) closeColumnPanel();
      const clickPath = typeof event.composedPath === 'function' ? event.composedPath() : [];
      const insideProduct = (event.target.closest && event.target.closest('#productSection')) ||
        clickPath.some(function (node) { return node && node.id === 'productSection'; });
      if (!insideProduct) closeProductPanel();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        hideTooltip();
        if (state.columnPanelOpen) {
          closeColumnPanel(true);
          return;
        }
        if (state.editMenuOpen) {
          closeEditMenu();
          return;
        }
        const open = $$('.layer-mask.is-open');
        if (open.length) {
          const last = open[open.length - 1];
          closeLayer(last.id);
          return;
        }
        if (state.productBarExpanded) {
          closeProductPanel();
          if (dom.toggleProductPanel) dom.toggleProductPanel.focus();
          return;
        }
        if (!state.queryBarCollapsed) {
          setQueryPanel(false);
          if (dom.queryExpand) dom.queryExpand.focus();
        }
      }
    });
  }

  function bindProductTooltip(container) {
    if (!container) return;
    container.addEventListener('mouseover', function (event) {
      const btn = event.target.closest('[data-bl]');
      if (!btn) return;
      if (btn.contains(event.relatedTarget)) return;
      startTooltip(btn);
    });
    container.addEventListener('mouseout', function (event) {
      const btn = event.target.closest('[data-bl]');
      if (!btn) return;
      if (btn.contains(event.relatedTarget)) return;
      hideTooltip();
    });
    container.addEventListener('focusin', function (event) {
      const btn = event.target.closest('[data-bl]');
      if (btn) startTooltip(btn);
    });
    container.addEventListener('focusout', function (event) {
      const btn = event.target.closest('[data-bl]');
      if (btn) hideTooltip();
    });
  }

  function bindWorkbenchEvents() {
    if (dom.sideCollapseBtn) {
      dom.sideCollapseBtn.addEventListener('click', function () {
        setSidebarCollapsed(!document.body.classList.contains('sidebar-collapsed'));
      });
    }
    if (dom.sideZltBtn) {
      dom.sideZltBtn.addEventListener('click', function () {
        if (document.body.classList.contains('sidebar-collapsed')) setSidebarCollapsed(false);
        if (state.variant === 'A' && state.route !== 'ai') return;
        switchVariant('A');
      });
    }
    if (dom.sideZltBBtn) {
      dom.sideZltBBtn.addEventListener('click', function () {
        const wasCollapsed = document.body.classList.contains('sidebar-collapsed');
        if (wasCollapsed) setSidebarCollapsed(false);
        if (state.variant !== 'B') {
          switchVariant('B');
          return;
        }
        state.sidebarTreeOpen = wasCollapsed ? true : !state.sidebarTreeOpen;
        persistSidebarTree();
        renderSideTree();
      });
    }
    if (dom.sideTree) {
      dom.sideTree.addEventListener('click', function (event) {
        const aiBtn = event.target.closest('[data-side-ai]');
        if (aiBtn) { goAi(); return; }
        const lineBtn = event.target.closest('[data-line]');
        if (lineBtn) { selectBusinessLine(lineBtn.dataset.line); return; }
        const groupBtn = event.target.closest('[data-group-toggle]');
        if (groupBtn) {
          const key = groupBtn.dataset.groupToggle;
          state.sidebarExpandedGroup = state.sidebarExpandedGroup === key ? null : key;
          state.sidebarTreeOpen = true;
          persistSidebarTree();
          renderSideTree();
        }
      });
    }
    if (dom.aiEntryBtn) {
      dom.aiEntryBtn.addEventListener('click', function () {
        if (state.route === 'ai') goSupply(); else goAi();
      });
    }

    bindProductTooltip(dom.productSection);
    bindProductTooltip(dom.lineHeader);
    if (dom.productSection) {
      dom.productSection.addEventListener('click', function (event) {
        const toggle = event.target.closest('#toggleProductPanel');
        if (toggle) {
          setProductBarExpanded(!state.productBarExpanded);
          return;
        }
        const btn = event.target.closest('[data-bl]');
        if (!btn) return;
        const isTouch = window.matchMedia && window.matchMedia('(hover: none)').matches;
        if (isTouch && btn.dataset.tipShown !== '1') {
          btn.dataset.tipShown = '1';
          showTooltip(btn);
          return;
        }
        selectBusinessLine(btn.dataset.bl, { fromPanel: !!btn.closest('#productPanel') });
      });
    }
    if (dom.lineHeaderName) {
      dom.lineHeaderName.addEventListener('click', function () {
        showTooltip(dom.lineHeaderName);
        setTimeout(hideTooltip, 2600);
      });
    }
    if (dom.lineIntroBtn) {
      dom.lineIntroBtn.addEventListener('click', function () {
        showTooltip(dom.lineIntroBtn);
        setTimeout(hideTooltip, 2600);
      });
    }
    dom.libraryTabs.addEventListener('click', function (event) {
      const btn = event.target.closest('[data-lib]');
      if (btn) switchLibrary(btn.dataset.lib);
    });
    if (dom.priceSubtabs) {
      dom.priceSubtabs.addEventListener('click', function (event) {
        const btn = event.target.closest('[data-price-tab]');
        if (btn) switchPriceTab(btn.dataset.priceTab);
      });
    }

    if (dom.columnReset) {
      dom.columnReset.addEventListener('click', resetColumnPrefs);
    }
    if (dom.columnAvailList) {
      dom.columnAvailList.addEventListener('change', function (event) {
        const input = event.target.closest('input[data-col]');
        if (!input) return;
        applyColumnVisibility(input.dataset.col, input.checked, input);
      });
    }
    if (dom.columnShowList) {
      dom.columnShowList.addEventListener('dragstart', function (event) {
        const item = event.target.closest('.column-drag-item');
        if (!item) return;
        state.columnDragCode = item.dataset.col;
        item.classList.add('is-dragging');
        if (event.dataTransfer) {
          event.dataTransfer.effectAllowed = 'move';
          try { event.dataTransfer.setData('text/plain', item.dataset.col); } catch (err) { /* ignore */ }
        }
      });
      dom.columnShowList.addEventListener('dragover', function (event) {
        const item = event.target.closest('.column-drag-item');
        if (!item || !state.columnDragCode) return;
        event.preventDefault();
        if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
        $$('.column-drag-item.is-drop-target', dom.columnShowList).forEach(function (other) {
          other.classList.remove('is-drop-target');
        });
        if (item.dataset.col !== state.columnDragCode) item.classList.add('is-drop-target');
      });
      dom.columnShowList.addEventListener('dragleave', function (event) {
        const item = event.target.closest('.column-drag-item');
        if (item) item.classList.remove('is-drop-target');
      });
      dom.columnShowList.addEventListener('drop', function (event) {
        const item = event.target.closest('.column-drag-item');
        if (!item) return;
        event.preventDefault();
        const dragCode = state.columnDragCode;
        state.columnDragCode = null;
        moveColumn(dragCode, item.dataset.col);
      });
      dom.columnShowList.addEventListener('dragend', function () {
        state.columnDragCode = null;
        $$('.column-drag-item', dom.columnShowList).forEach(function (other) {
          other.classList.remove('is-dragging', 'is-drop-target');
        });
      });
      dom.columnShowList.addEventListener('keydown', function (event) {
        if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
        const item = event.target.closest('.column-drag-item');
        if (!item) return;
        event.preventDefault();
        const items = Array.from(dom.columnShowList.querySelectorAll('.column-drag-item'));
        const index = items.indexOf(item);
        const targetIndex = event.key === 'ArrowUp' ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= items.length) return;
        const code = item.dataset.col;
        moveColumn(code, items[targetIndex].dataset.col);
        const moved = dom.columnShowList.querySelector('.column-drag-item[data-col="' + code + '"]');
        if (moved) moved.focus();
      });
    }
    if (dom.tableBodyScroll) {
      dom.tableBodyScroll.addEventListener('scroll', function () {
        if (state.columnPanelOpen) closeColumnPanel();
        syncTableHeadScroll();
        if (dom.tableXScroll && Math.abs(dom.tableXScroll.scrollLeft - dom.tableBodyScroll.scrollLeft) > 1) {
          dom.tableXScroll.scrollLeft = dom.tableBodyScroll.scrollLeft;
        }
      }, { passive: true });
    }
    if (dom.tableXScroll) {
      dom.tableXScroll.addEventListener('scroll', function () {
        if (Math.abs(dom.tableBodyScroll.scrollLeft - dom.tableXScroll.scrollLeft) > 1) {
          dom.tableBodyScroll.scrollLeft = dom.tableXScroll.scrollLeft;
        }
      }, { passive: true });
    }
    dom.tableHead.addEventListener('pointerdown', function (event) {
      const resizer = event.target.closest('[data-resize]');
      if (resizer) startColumnResize(event, resizer.dataset.resize);
    });
    dom.tableHead.addEventListener('dblclick', function (event) {
      const resizer = event.target.closest('[data-resize]');
      if (resizer) resetColumnWidth(resizer.dataset.resize);
    });
    dom.tableHead.addEventListener('keydown', function (event) {
      const resizer = event.target.closest('[data-resize]');
      if (!resizer) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      event.stopPropagation();
      const code = resizer.dataset.resize;
      const current = currentColumnWidth(code) || 140;
      const step = event.shiftKey ? 48 : 16;
      const width = Math.max(60, Math.min(600, current + (event.key === 'ArrowRight' ? step : -step)));
      applyColumnWidth(code, width);
      resizer.setAttribute('aria-valuenow', Math.round(width));
      const catalog = columnCatalog();
      const prefs = getColumnPrefs(catalog);
      prefs.widths[code] = Math.round(width);
      saveColumnPrefs(prefs);
    });
    if (dom.editToggleBtn) {
      dom.editToggleBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        state.editMenuOpen = !state.editMenuOpen;
        renderMaintainerActions();
      });
    }

    dom.newRecordBtn.addEventListener('click', function () {
      closeEditMenu();
      if (!canMaintainCurrent()) {
        toast('请先选择已就绪的数据集', 'error');
        return;
      }
      openEdit(null);
    });
    dom.importBtn.addEventListener('click', function () {
      closeEditMenu();
      openImport();
    });
    dom.batchDeleteBtn.addEventListener('click', function () {
      closeEditMenu();
      if (!state.selection.size) {
        toast('请先勾选需要删除的记录', 'error');
        return;
      }
      openDelete(Array.from(state.selection));
    });

    if (dom.conditionTags) dom.conditionTags.addEventListener('click', function (event) {
      if (event.target.closest('[data-remove-keyword]')) {
        removeKeyword();
        return;
      }
      const filterBtn = event.target.closest('[data-remove-filter]');
      if (filterBtn) removeFilter(Number(filterBtn.dataset.removeFilter));
    });

    dom.clearTransfer.addEventListener('click', function () {
      clearConditions();
    });

    dom.emptyState.addEventListener('click', function (event) {
      const btn = event.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      if (action === 'ready-demo') {
        switchDataset('data_center', 'resource');
        toast('已切换至数据中心 · 资源库（演示数据）', 'success');
        return;
      }
      if (action === 'refresh-status') {
        renderDatasetStrip();
        toast('数据集状态已刷新（演示）', 'success');
        return;
      }
      if (action === 'demo-query') {
        state.keyword = '机电';
        if (dom.globalSearch) dom.globalSearch.value = '机电';
        if (dom.clearKeyword) dom.clearKeyword.hidden = false;
        state.queryBarCollapsed = true;
        applyQueryPanelState();
        renderConditions();
        syncQueryBarHeight();
        executeQuery();
        return;
      }
      if (action === 'open-field') {
        setQueryPanel(true);
        return;
      }
      if (action === 'exact-off') {
        state.keywordExact = false;
        updateExactToggle();
        if (state.lastQuery) state.lastQuery.exact = false;
        state.page = 1;
        rerunCurrent();
        renderConditions();
        return;
      }
      if (action === 'focus-keyword') {
        setQueryPanel(true);
        if (dom.globalSearch) dom.globalSearch.focus();
        return;
      }
      if (action === 'reset-query') {
        clearConditions();
        return;
      }
      if (action === 'retry-query') {
        executeQuery();
      }
    });

    dom.matchHint.addEventListener('click', function (event) {
      if (event.target.closest('[data-action="exact-on"]')) {
        state.keywordExact = true;
        updateExactToggle();
        if (state.lastQuery) state.lastQuery.exact = true;
        state.page = 1;
        rerunCurrent();
        renderConditions();
      }
    });

    dom.tableHead.addEventListener('click', function (event) {
      if (event.target.closest('.col-resizer')) return;
      if (Date.now() < state.suppressHeaderClickUntil) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      const settingsBtn = event.target.closest('.col-settings');
      if (settingsBtn) {
        event.preventDefault();
        event.stopPropagation();
        if (state.columnPanelOpen) closeColumnPanel(true);
        else openColumnPanel(settingsBtn);
        return;
      }
      const sortBtn = event.target.closest('[data-sort-btn]');
      if (sortBtn) {
        event.preventDefault();
        event.stopPropagation();
        sortBy(sortBtn.dataset.sortBtn);
        return;
      }
      const th = event.target.closest('th[data-sort]');
      if (th) sortBy(th.dataset.sort);
    });
    dom.tableHead.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      if (event.target.closest('button')) return;
      const th = event.target.closest('th[data-sort]');
      if (!th) return;
      event.preventDefault();
      sortBy(th.dataset.sort);
    });
    dom.tableHead.addEventListener('change', function (event) {
      if (event.target.matches('[data-role="check-all"]')) {
        const checked = event.target.checked;
        state.rows.forEach(function (row) {
          if (checked) state.selection.add(row.record.recordId);
          else state.selection.delete(row.record.recordId);
        });
        renderTable();
        renderMaintainerActions();
      }
    });
    dom.tableBody.addEventListener('change', function (event) {
      const checkbox = event.target.closest('.row-select');
      if (!checkbox) return;
      const id = checkbox.dataset.id;
      if (checkbox.checked) state.selection.add(id);
      else state.selection.delete(id);
      const tr = checkbox.closest('tr');
      if (tr) tr.classList.toggle('is-selected', checkbox.checked);
      const ids = state.rows.map(function (row) { return row.record.recordId; });
      const selected = ids.filter(function (rid) { return state.selection.has(rid); }).length;
      const checkAll = dom.tableHead.querySelector('[data-role="check-all"]');
      if (checkAll) {
        checkAll.checked = ids.length > 0 && selected === ids.length;
        checkAll.indeterminate = selected > 0 && selected < ids.length;
      }
      renderMaintainerActions();
    });
    dom.tableBody.addEventListener('click', function (event) {
      const btn = event.target.closest('button[data-act]');
      if (!btn) return;
      const id = btn.dataset.id;
      const record = findCurrentRecord(id);
      if (!record) return;
      const act = btn.dataset.act;
      if (act === 'detail') openDetail(id);
      else if (act === 'edit') openEdit(id);
      else if (act === 'delete') openDelete([id]);
      else if (act === 'download') downloadRecordAttachment(record, null);
    });

    dom.pager.addEventListener('click', function (event) {
      const sizeTrigger = event.target.closest('#pageSizeTrigger');
      if (sizeTrigger) {
        const wrap = sizeTrigger.closest('.pager__size');
        const wasOpen = wrap && wrap.classList.contains('is-open');
        closePagerSizeMenu();
        if (!wasOpen && wrap) openPagerSizeMenu(wrap);
        return;
      }
      const sizeOption = event.target.closest('.pager__size-option');
      if (sizeOption) {
        const wrap = sizeOption.closest('.pager__size');
        if (wrap) {
          wrap.classList.remove('is-open');
          const trigger = wrap.querySelector('#pageSizeTrigger');
          const menu = wrap.querySelector('.pager__size-menu');
          if (trigger) trigger.setAttribute('aria-expanded', 'false');
          if (menu) menu.hidden = true;
        }
        setPageSize(sizeOption.dataset.size);
        return;
      }
      const pageBtn = event.target.closest('[data-page]');
      if (pageBtn && !pageBtn.disabled) changePage(pageBtn.dataset.page);
    });
    dom.pager.addEventListener('keydown', function (event) {
      if (event.target.id === 'pageJump' && event.key === 'Enter') {
        changePage(event.target.value);
        return;
      }
      const trigger = event.target.closest('#pageSizeTrigger');
      if (trigger && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
        event.preventDefault();
        openPagerSizeMenu(trigger.closest('.pager__size'));
        return;
      }
      const option = event.target.closest('.pager__size-option');
      if (option) {
        const menu = option.closest('.pager__size-menu');
        const options = Array.prototype.slice.call(menu.querySelectorAll('.pager__size-option'));
        const index = options.indexOf(option);
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          const nextIndex = (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
          options[nextIndex].focus();
        } else if (event.key === 'Home' || event.key === 'End') {
          event.preventDefault();
          options[event.key === 'Home' ? 0 : options.length - 1].focus();
        } else if (event.key === 'Escape') {
          event.preventDefault();
          closePagerSizeMenu(true);
        }
      }
    });
    document.addEventListener('click', function (event) {
      if (!event.target.closest('.pager__size')) closePagerSizeMenu();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && dom.pager && dom.pager.querySelector('.pager__size.is-open')) {
        closePagerSizeMenu(true);
      }
    });
  }

  function findCurrentRecord(id) {
    const dataset = currentDataset();
    if (!dataset) return null;
    return dataset.records.find(function (record) { return record.recordId === id && record.recordStatus !== 'deleted'; }) || null;
  }

  function bindQueryEvents() {
    if (dom.globalSearch) {
      dom.globalSearch.addEventListener('input', function () {
        state.keyword = dom.globalSearch.value;
        if (dom.clearKeyword) dom.clearKeyword.hidden = !dom.globalSearch.value.trim();
        renderConditions();
        scheduleKeywordFilterLive();
      });
      dom.globalSearch.addEventListener('compositionstart', function () {
        keywordComposing = true;
        cancelKeywordFilterLive();
      });
      dom.globalSearch.addEventListener('compositionend', function () {
        keywordComposing = false;
        state.keyword = dom.globalSearch.value;
        if (dom.clearKeyword) dom.clearKeyword.hidden = !dom.globalSearch.value.trim();
        renderConditions();
        scheduleKeywordFilterLive();
      });
      dom.globalSearch.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
          event.preventDefault();
          submitQuery();
        }
      });
    }
    if (dom.clearKeyword) {
      dom.clearKeyword.addEventListener('click', function () {
        if (!dom.globalSearch) return;
        removeKeyword();
        dom.globalSearch.focus();
      });
    }
    if (dom.exactToggle) {
      dom.exactToggle.addEventListener('change', function () {
        state.keywordExact = !!dom.exactToggle.checked;
        updateExactToggle();
        renderConditions();
        if (String(state.keyword || '').trim()) applyKeywordFilterLive();
      });
    }
    if (dom.searchBtn) dom.searchBtn.addEventListener('click', submitQuery);
    if (dom.queryReset) dom.queryReset.addEventListener('click', clearConditions);
    if (dom.panelReset) dom.panelReset.addEventListener('click', clearConditions);
    if (dom.panelSearch) dom.panelSearch.addEventListener('click', submitQuery);
    if (dom.panelCollapse) {
      dom.panelCollapse.addEventListener('click', function () {
        setQueryPanel(false);
        if (dom.queryExpand) dom.queryExpand.focus();
      });
    }
    if (dom.queryExpand) {
      dom.queryExpand.addEventListener('click', function () {
        if (dom.queryExpand.disabled) return;
        setQueryPanel(state.queryBarCollapsed);
      });
    }
    if (dom.queryFields) {
      dom.queryFields.addEventListener('input', syncQueryDraft);
      dom.queryFields.addEventListener('change', function (event) {
        const checkbox = event.target.closest('.mselect input[type="checkbox"]');
        if (checkbox) updateMselectText(checkbox.closest('.mselect'));
        syncQueryDraft();
      });
      dom.queryFields.addEventListener('click', function (event) {
        const control = event.target.closest('.mselect__control');
        if (!control) return;
        const mselect = control.closest('.mselect');
        const panel = mselect.querySelector('.mselect__panel');
        const willOpen = panel.hidden;
        $$('.mselect.is-open', dom.queryFields).forEach(function (other) {
          other.classList.remove('is-open');
          const otherPanel = other.querySelector('.mselect__panel');
          if (otherPanel) otherPanel.hidden = true;
        });
        if (willOpen) {
          mselect.classList.add('is-open');
          panel.hidden = false;
        }
      });
    }
  }

  function bindDetailEvents() {
    dom.detailClose.addEventListener('click', function () { closeLayer('detailDrawerMask'); });
    dom.detailCloseBtn.addEventListener('click', function () { closeLayer('detailDrawerMask'); });
    dom.detailPdfBtn.addEventListener('click', function () { printDetail('pdf'); });
    dom.detailPrintBtn.addEventListener('click', function () { printDetail('print'); });
    dom.detailEditBtn.addEventListener('click', function () {
      if (!state.detailContext) return;
      const ctx = state.detailContext;
      closeLayer('detailDrawerMask');
      openEdit(ctx.recordId, ctx.businessLineId, ctx.libraryType);
    });
    dom.detailBody.addEventListener('click', function (event) {
      const btn = event.target.closest('[data-download-att]');
      if (!btn || btn.disabled) return;
      const att = findAttachment(btn.dataset.downloadAtt);
      if (att) downloadAttachment(att);
    });
  }

  function bindEditEvents() {
    dom.editClose.addEventListener('click', function () {
      state.editing = null;
      closeLayer('editDrawerMask');
    });
    dom.editCancel.addEventListener('click', function () {
      state.editing = null;
      closeLayer('editDrawerMask');
    });
    dom.editSave.addEventListener('click', validateAndSaveEdit);
    dom.editBody.addEventListener('change', function (event) {
      if (event.target.id === 'editAttachInput') {
        handleAttachmentUpload(event.target.files && event.target.files[0]);
      }
    });
    dom.editBody.addEventListener('click', function (event) {
      const removeBtn = event.target.closest('[data-remove-att]');
      if (!removeBtn || !state.editing) return;
      syncEditValuesFromDom();
      state.editing.attachments = state.editing.attachments.filter(function (att) {
        return att.attachmentId !== removeBtn.dataset.removeAtt;
      });
      renderEditForm();
      toast('附件已移除（保存后生效）', 'success');
    });
  }

  function bindDeleteEvents() {
    dom.deleteBody.addEventListener('input', function (event) {
      if (event.target.id === 'deleteReason') {
        dom.confirmDelete.disabled = !event.target.value.trim();
        const error = document.getElementById('deleteError');
        if (error) error.hidden = true;
      }
    });
    dom.confirmDelete.addEventListener('click', confirmDeleteRecords);
  }

  function bindImportEvents() {
    dom.importBody.addEventListener('change', function (event) {
      if (event.target.id === 'importFile') {
        handleImportFile(event.target.files && event.target.files[0]);
        return;
      }
      if (event.target.id === 'importConfirmCheck' && state.importState) {
        state.importState.checked = event.target.checked;
        renderImport();
        return;
      }
    });
    dom.importBody.addEventListener('input', function (event) {
      if (event.target.id === 'importReason' && state.importState) {
        state.importState.reason = event.target.value;
        const submit = dom.importFoot.querySelector('[data-import-submit]');
        if (submit) submit.disabled = !(state.importState.checked && state.importState.reason.trim());
      }
    });
    dom.importBody.addEventListener('click', function (event) {
      if (event.target.closest('[data-import-demo]')) {
        state.importState.file = { name: '数据中心-资源库导入示例.xlsx', size: 486 * 1024 };
        state.importState.error = '';
        renderImport();
        return;
      }
      if (event.target.closest('[data-import-template]')) {
        downloadImportTemplate();
      }
    });
    dom.importFoot.addEventListener('click', function (event) {
      if (event.target.closest('[data-import-next]')) {
        importNext();
        return;
      }
      if (event.target.closest('[data-import-back]')) {
        state.importState.step = 1;
        renderImport();
        return;
      }
      if (event.target.closest('[data-import-submit]')) {
        applyImport();
        return;
      }
      if (event.target.closest('[data-import-done]')) {
        closeLayer('importModal');
        if (state.importState && state.importState.applied) {
          state.importState = null;
          if (state.hasQueried) rerunCurrent();
          else {
            renderResultHead();
            renderResults();
          }
        }
        return;
      }
      if (event.target.closest('[data-download-errors]')) {
        downloadImportErrors();
      }
    });
  }

  function bindHelpEvents() {
    const toggle = document.getElementById('aiPermissionToggle');
    if (!toggle) return;
    toggle.addEventListener('change', function () {
      state.aiAllowed = toggle.checked;
      if (!state.aiAllowed) {
        toast('已关闭 AI 入口权限（演示）：AI 入口隐藏，直达 AI 页将被拒绝', 'success');
        if (window.location.hash === '#/ai-ask') goSupply();
        renderBreadcrumb();
        renderProductChips();
      } else {
        toast('已开启 AI 入口权限（演示）', 'success');
        renderBreadcrumb();
        renderProductChips();
      }
    });
  }

  /* =========================================================
     AI 转结构化
     ========================================================= */

  function applyTransfer(payload) {
    if (!payload || !payload.businessLineId) {
      toast('AI 计划中没有可带入的结构化条件', 'error');
      return;
    }
    state.businessLine = payload.businessLineId;
    state.library = payload.libraryType || 'resource';
    state.keyword = payload.keyword || '';
    state.keywordExact = false;
    const schema = currentSchema();
    state.filters = (payload.filters || []).filter(function (filter) {
      return schema.some(function (field) { return field.code === filter.fieldCode && field.queryable; });
    });
    if (state.variant === 'B') {
      const bl = D.getBusinessLine(state.businessLine);
      if (bl) {
        state.sidebarExpandedGroup = bl.category;
        state.sidebarTreeOpen = true;
        persistSidebarTree();
      }
    }
    state.hasQueried = false;
    state.loading = false;
    state.queryToken += 1;
    state.editMenuOpen = false;
    state.rows = [];
    state.total = 0;
    state.totalPages = 1;
    state.lastQuery = null;
    state.selection = new Set();
    state.relevanceMode = false;
    state.weakHint = false;
    state.queryBarCollapsed = false;
    state.resultStatus = (currentDataset() && currentDataset().status === 'ready') ? 'initial' : 'dataset';
    state.transfer = {
      sourceRequestId: payload.sourceRequestId || '',
      businessLineId: payload.businessLineId,
      libraryType: payload.libraryType || 'resource',
      keyword: state.keyword
    };
    const bl = D.getBusinessLine(state.businessLine);
    const lib = D.getLibrary(state.library);
    dom.transferText.textContent = '已从 AI 查询计划带入条件：' + (bl ? bl.name : state.businessLine) + ' / ' +
      (lib ? lib.name : state.library) + (state.keyword ? ' / 关键词「' + state.keyword + '」' : '') + '。';
    dom.transferBanner.hidden = false;
    renderProductChips();
    renderLibraryTabs();
    renderBreadcrumb();
    renderDatasetStrip();
    renderConditions();
    renderResultHead();
    renderResults();
    const targetHash = state.variant === 'B'
      ? '#/supply?line=' + encodeURIComponent(state.businessLine)
      : '#/supply';
    if (window.location.hash !== targetHash && window.location.hash !== '') {
      if (window.location.hash.indexOf('#/ai-ask') === 0) {
        window.location.hash = targetHash;
      }
    }
    setTimeout(function () {
      const board = document.querySelector('.app-board');
      if (board) board.scrollIntoView({ block: 'start' });
    }, 120);
    toast('已带入 AI 计划条件，可继续调整后查询', 'success');
  }

  document.addEventListener('DOMContentLoaded', init);
})();