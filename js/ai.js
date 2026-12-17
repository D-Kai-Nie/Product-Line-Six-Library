/* =========================================================
   ai.js — AI智能问答 · 独立 AI 问数页
   只生成结构化查询计划；确认后执行只读查询。
   ========================================================= */

(function () {
  'use strict';

  const D = window.ZLT.data;
  const U = window.ZLT.utils;
  const $ = U.$;
  const $$ = U.$$;

  const ai = {
    initialized: false,
    pendingRender: false,
    stage: 'intro',
    question: '',
    plan: null,
    result: null,
    feedback: null,
    clarifySelection: { lines: [], libs: [] }
  };

  const dom = {};

  const KEYWORDS = [
    '机电安装', '医用气体', '洁净工程', '供配电', '暖通', '幕墙', '大跨度',
    '光伏', '风电', '储能', '升压站', '分包', '合同', '验收', '交付',
    '节能', '调试', '质量', '安全', '造价', '洁净', '机电'
  ];

  function init() {
    dom.viewAi = document.getElementById('viewAi');
    dom.aiQuestion = document.getElementById('aiQuestion');
    dom.aiSubmitBtn = document.getElementById('aiSubmitBtn');
    dom.aiSamples = document.getElementById('aiSamples');
    dom.aiStage = document.getElementById('aiStage');
    dom.aiBackBtn = document.getElementById('aiBackBtn');
    bind();
    ai.initialized = true;
    if (window.location.hash === '#/ai-ask' || ai.pendingRender) {
      render();
    }
  }

  function onRoute(isAi) {
    if (!isAi) return;
    if (!ai.initialized) {
      ai.pendingRender = true;
      return;
    }
    render();
  }

  function bind() {
    dom.aiSubmitBtn.addEventListener('click', submitQuestion);
    dom.aiQuestion.addEventListener('keydown', function (event) {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') submitQuestion();
    });
    dom.aiBackBtn.addEventListener('click', goSupply);
    dom.aiSamples.addEventListener('click', function (event) {
      const btn = event.target.closest('[data-q]');
      if (!btn) return;
      dom.aiQuestion.value = btn.dataset.q;
      submitQuestion();
    });
    dom.aiStage.addEventListener('click', function (event) {
      const lineChip = event.target.closest('[data-ai-line]');
      if (lineChip) {
        toggleClarifyChip(lineChip, 'line');
        return;
      }
      const libChip = event.target.closest('[data-ai-lib]');
      if (libChip) {
        toggleClarifyChip(libChip, 'lib');
        return;
      }
      const feedbackBtn = event.target.closest('[data-ai-fb]');
      if (feedbackBtn) {
        setFeedback(feedbackBtn.dataset.aiFb);
        return;
      }
      const viewRecord = event.target.closest('[data-view-record]');
      if (viewRecord) {
        if (window.ZLT.app) {
          window.ZLT.app.openDetail(viewRecord.dataset.recordId, viewRecord.dataset.bl, viewRecord.dataset.lib);
        }
        return;
      }
      const actionBtn = event.target.closest('[data-ai-act]');
      if (!actionBtn) return;
      const action = actionBtn.dataset.aiAct;
      if (action === 'confirm') executePlan();
      else if (action === 'edit') editPlan();
      else if (action === 'cancel') resetToIntro();
      else if (action === 'clarify-plan') buildManualPlan();
      else if (action === 'retry-failed') retryFailed();
      else if (action === 'to-structured') transferToStructured();
      else if (action === 'back-main') goSupply();
      else if (action === 'ask-again') {
        resetToIntro();
        dom.aiQuestion.value = '';
        dom.aiQuestion.focus();
      }
    });
  }

  function goSupply() {
    if (window.ZLT.app) window.ZLT.app.goSupply();
    else window.location.hash = '#/supply';
  }

  function render() {
    if (!dom.aiStage) return;
    dom.aiQuestion.value = ai.question || '';
    if (ai.stage === 'intro') dom.aiStage.innerHTML = introHtml();
    else if (ai.stage === 'busy') dom.aiStage.innerHTML = busyHtml();
    else if (ai.stage === 'plan') dom.aiStage.innerHTML = planHtml(ai.plan);
    else if (ai.stage === 'clarify') dom.aiStage.innerHTML = clarifyHtml(ai.plan);
    else if (ai.stage === 'partial') dom.aiStage.innerHTML = partialHtml(ai.result);
    else if (ai.stage === 'result') dom.aiStage.innerHTML = resultHtml(ai.result);
  }

  function scrollStage() {
    setTimeout(function () {
      if (!dom.aiStage) return;
      const rect = dom.aiStage.getBoundingClientRect();
      // 只在结果区完全在视口下方时才滚动，避免无谓地遮住面包屑与顶部上下文。
      if (rect.top > window.innerHeight - 140) {
        window.scrollTo({ top: window.scrollY + rect.top - 120, behavior: 'smooth' });
      }
    }, 30);
  }

  function toast(message, type) {
    if (window.ZLT.app) window.ZLT.app.toast(message, type);
  }

  /* ---------------------------------------------------------
     提问 → 查询计划
     --------------------------------------------------------- */

  function submitQuestion() {
    if (ai.stage === 'busy') return;
    const question = dom.aiQuestion.value.trim();
    if (!question) {
      toast('请输入你的问题后再生成查询计划', 'error');
      dom.aiQuestion.focus();
      return;
    }
    ai.question = question;
    ai.result = null;
    ai.feedback = null;
    const plan = buildPlan(question);
    ai.plan = plan;
    if (plan.type === 'clarification') {
      ai.stage = 'clarify';
      ai.clarifySelection = { lines: [], libs: [] };
    } else {
      ai.stage = 'plan';
    }
    render();
    scrollStage();
  }

  function buildPlan(question) {
    const q = question.replace(/\s+/g, '');
    const lines = detectItems(question, D.BUSINESS_LINES);
    const libs = detectItems(question, D.LIBRARIES);
    const keywords = detectKeywords(question);

    if (!lines.length && !libs.length) {
      return clarificationPlan('请补充产品线或信息库，并至少提供一个关键词或字段条件。', q);
    }
    if (!lines.length) {
      return clarificationPlan('已识别库别，但还缺少产品线。请至少选择一个产品线。', q);
    }
    if (!libs.length) {
      return clarificationPlan('已识别产品线，但还缺少信息库（资源 / 专家 / 价格 / 策划 / 知识 / 模板）。', q);
    }
    if (!keywords.length) {
      return clarificationPlan('查询范围偏宽。请补充一个关键词或更具体的条件，例如材料名称、分包模式或专业领域。', q);
    }

    const scopes = lines.map(function (lineId, index) {
      const libraryType = libs[index] || libs[0] || 'resource';
      const keyword = keywords[index] || keywords[0] || '';
      const filters = buildFilters(lineId, libraryType, q, keyword);
      return {
        businessLineId: lineId,
        libraryType: libraryType,
        keyword: keyword,
        exact: false,
        filters: filters
      };
    });

    const matchedDatasetIds = scopes.map(function (scope) {
      return scope.businessLineId + '.' + scope.libraryType;
    });
    const planSummary = buildPlanSummary(scopes);
    const requestId = U.nextId('AIQ');
    return {
      type: 'plan',
      requestId: requestId,
      question: question,
      scopes: scopes,
      businessLineIds: unique(scopes.map(function (s) { return s.businessLineId; })),
      libraryTypes: unique(scopes.map(function (s) { return s.libraryType; })),
      matchedDatasetIds: matchedDatasetIds,
      planSummary: planSummary,
      confidence: scopes.length > 1 ? 0.82 : 0.91,
      rowLimit: 50,
      simulatePartial: scopes.length > 1,
      partialReason: scopes.length > 1 ? '跨数据集查询可能遇到单个数据集不可用' : ''
    };
  }

  function clarificationPlan(message, q) {
    return {
      type: 'clarification',
      requestId: U.nextId('AIQ'),
      question: q,
      message: message,
      suggestedBusinessLineIds: ['data_center', 'healthcare', 'new_energy', 'meeting_exhibition', 'commercial_real_estate', 'railway'],
      suggestedLibraryTypes: D.LIBRARIES.map(function (lib) { return lib.id; })
    };
  }

  function detectItems(question, items) {
    const candidates = [];
    items.forEach(function (item) {
      const terms = [item.name].concat(item.aliases || []);
      terms.forEach(function (term) {
        const pos = question.indexOf(term);
        if (pos > -1) candidates.push({ id: item.id, term: term, pos: pos });
      });
    });
    candidates.sort(function (a, b) {
      return b.term.length - a.term.length || a.pos - b.pos;
    });
    const chosen = [];
    candidates.forEach(function (candidate) {
      if (chosen.some(function (item) { return item.id === candidate.id; })) return;
      if (chosen.some(function (item) {
        return item.term.indexOf(candidate.term) > -1 || candidate.term.indexOf(item.term) > -1;
      })) return;
      chosen.push(candidate);
    });
    chosen.sort(function (a, b) { return a.pos - b.pos; });
    return chosen.map(function (item) { return item.id; });
  }

  function detectKeywords(question) {
    const candidates = [];
    KEYWORDS.forEach(function (word) {
      const pos = question.indexOf(word);
      if (pos > -1) candidates.push({ word: word, pos: pos });
    });
    candidates.sort(function (a, b) {
      return b.word.length - a.word.length || a.pos - b.pos;
    });
    const chosen = [];
    candidates.forEach(function (candidate) {
      if (chosen.some(function (item) {
        return item.word.indexOf(candidate.word) > -1 || candidate.word.indexOf(item.word) > -1;
      })) return;
      chosen.push(candidate);
    });
    chosen.sort(function (a, b) { return a.pos - b.pos; });
    return chosen.map(function (item) { return item.word; });
  }

  function hasOption(field, value) {
    return !!(field && (field.options || []).some(function (option) { return option.value === value; }));
  }

  function buildFilters(businessLineId, libraryType, question, keyword) {
    const schema = D.getSchema(businessLineId, libraryType);
    const filters = [];
    if (libraryType === 'resource' && keyword.indexOf('机电') > -1) {
      const categoryField = schema.find(function (f) { return f.code === 'resourceCategory'; });
      if (hasOption(categoryField, '机电安装类')) {
        filters.push({ fieldCode: 'resourceCategory', op: 'in', value: ['机电安装类'] });
      }
    }
    if (libraryType === 'knowledge' && question.indexOf('技术方案') > -1) {
      const typeField = schema.find(function (f) { return f.code === 'knowledgeType'; });
      if (hasOption(typeField, '技术方案')) {
        filters.push({ fieldCode: 'knowledgeType', op: 'in', value: ['技术方案'] });
      }
    }
    return filters;
  }

  function buildPlanSummary(scopes) {
    const parts = scopes.map(function (scope) {
      const bl = D.getBusinessLine(scope.businessLineId);
      const lib = D.getLibrary(scope.libraryType);
      let part = (bl ? bl.name : scope.businessLineId) + ' · ' + (lib ? lib.name : scope.libraryType);
      if (scope.keyword) part += '：关键词「' + scope.keyword + '」';
      if (scope.filters.length) {
        const labels = scope.filters.map(function (filter) {
          const schema = D.getSchema(scope.businessLineId, scope.libraryType);
          return U.filterLabel(filter, schema);
        });
        part += '，' + labels.join(' 且 ');
      }
      return part;
    });
    return (scopes.length > 1 ? '跨数据集查询：' : '查询') + parts.join('；') +
      '。关键词与字段条件按 AND 执行；返回最多 50 条，结果均带来源记录。';
  }

  function unique(list) {
    return list.filter(function (item, index) { return list.indexOf(item) === index; });
  }

  /* ---------------------------------------------------------
     计划卡
     --------------------------------------------------------- */

  function introHtml() {
    return '<div class="ai-intro-grid">' +
      '<div class="ai-intro-card"><div class="ai-intro-card__num">1</div><div class="ai-intro-card__title">说清范围与条件</div>' +
      '<div class="ai-intro-card__desc">尽量带上产品线、库别和一个具体关键词；信息不足时 AI 会先追问，而不是猜。</div></div>' +
      '<div class="ai-intro-card"><div class="ai-intro-card__num">2</div><div class="ai-intro-card__title">先审计划再查数</div>' +
      '<div class="ai-intro-card__desc">计划会列出产品线、库别、字段条件、返回上限和置信度；确认前不读取数据。</div></div>' +
      '<div class="ai-intro-card"><div class="ai-intro-card__num">3</div><div class="ai-intro-card__title">每条结果可追溯</div>' +
      '<div class="ai-intro-card__desc">结果带产品线、库别、记录ID、更新时间与命中字段；摘要不生成无来源结论。</div></div>' +
      '</div>' +
      '<div class="ai-boundary">' +
      '<span><i></i>只读查询</span><span><i></i>字段白名单</span><span><i></i>结果最多 50 条</span>' +
      '<span><i></i>不保存跨会话历史</span><span><i></i>联系方式不参与检索</span>' +
      '</div>';
  }

  function busyHtml() {
    return '<div class="ai-card"><div class="ai-loading">' +
      '<div class="loading-state__spinner"></div>' +
      '<div>正在校验查询计划与数据权限…</div>' +
      '<div class="ai-loading__steps"><span class="is-on">校验权限</span><span>数据集状态</span><span>只读查询</span><span>来源与匹配</span></div>' +
      '</div></div>';
  }

  function planHtml(plan) {
    if (!plan) return introHtml();
    const scopeChips = plan.scopes.map(function (scope) {
      return '<span>' + U.escapeHtml((D.getBusinessLine(scope.businessLineId) || {}).name || scope.businessLineId) +
        ' / ' + U.escapeHtml((D.getLibrary(scope.libraryType) || {}).name || scope.libraryType) + '</span>';
    }).join('');
    const conditions = plan.scopes.map(function (scope) {
      const schema = D.getSchema(scope.businessLineId, scope.libraryType);
      const parts = [];
      if (scope.keyword) parts.push('关键词「' + scope.keyword + '」');
      scope.filters.forEach(function (filter) { parts.push(U.filterLabel(filter, schema)); });
      return parts.join(' 且 ');
    }).join('；');
    return '<section class="ai-card ai-card--plan">' +
      '<div class="ai-card__head"><div class="ai-card__title">' +
      '<span class="badge badge--blue">待确认</span>查询计划 <span class="ai-card__req">' + U.escapeHtml(plan.requestId) + '</span>' +
      '</div><div class="ai-confidence">置信度 <strong>' + Math.round(plan.confidence * 100) + '%</strong></div></div>' +
      '<div class="ai-summary"><strong>计划摘要</strong><br>' + U.escapeHtml(plan.planSummary) + '</div>' +
      '<div class="ai-plan-grid">' +
      '<div class="ai-plan-item"><div class="ai-plan-item__label">产品线 / 库别</div><div class="ai-plan-item__value"><div class="ai-plan-scope">' + scopeChips + '</div></div></div>' +
      '<div class="ai-plan-item"><div class="ai-plan-item__label">查询条件</div><div class="ai-plan-item__value">' + U.escapeHtml(conditions || '未设置关键词或字段条件') + '</div></div>' +
      '<div class="ai-plan-item"><div class="ai-plan-item__label">返回范围</div><div class="ai-plan-item__value">最多 ' + plan.rowLimit + ' 条；超过时明确截断并提示缩小条件</div></div>' +
      '<div class="ai-plan-item"><div class="ai-plan-item__label">安全校验</div><div class="ai-plan-item__value">只读 · 字段白名单 · 服务端二次校验</div></div>' +
      '</div>' +
      '<div class="ai-datasets">命中数据集：' + plan.matchedDatasetIds.map(function (id) { return '<code>' + U.escapeHtml(id) + '</code>'; }).join(' ') + '</div>' +
      (plan.simulatePartial ? '<div class="ai-datasets" style="color:#a8731e;">该计划跨 ' + plan.scopes.length + ' 个数据集。演示将展示“部分失败”恢复流程，你可在确认后重试失败数据集。</div>' : '') +
      '<div class="ai-card__foot">' +
      '<button type="button" class="btn btn--primary" data-ai-act="confirm">确认查询</button>' +
      '<button type="button" class="btn btn--plain" data-ai-act="edit">修改条件</button>' +
      '<button type="button" class="btn btn--plain" data-ai-act="cancel">取消</button>' +
      '<span class="ai-foot-note">确认前不会读取任何数据</span>' +
      '</div></section>';
  }

  /* ---------------------------------------------------------
     执行与结果
     --------------------------------------------------------- */

  function executePlan() {
    if (!ai.plan || ai.plan.type !== 'plan') return;
    ai.stage = 'busy';
    render();
    scrollStage();
    const plan = ai.plan;
    setTimeout(function () {
      const result = computePlanResult(plan);
      ai.result = result;
      ai.feedback = null;
      ai.stage = result.partial ? 'partial' : 'result';
      render();
      scrollStage();
    }, 680);
  }

  function datasetName(code) {
    const parts = String(code).split('.');
    const bl = D.getBusinessLine(parts[0]);
    const lib = D.getLibrary(parts[1]);
    return (bl ? bl.name : parts[0]) + ' / ' + (lib ? lib.name : parts[1]);
  }

  function computePlanResult(plan) {
    const items = [];
    const successDatasets = [];
    const failedDatasets = [];
    const failedIndex = plan.simulatePartial ? findFailedIndex(plan) : -1;
    plan.scopes.forEach(function (scope, index) {
      const code = scope.businessLineId + '.' + scope.libraryType;
      const dataset = D.getDataset(scope.businessLineId, scope.libraryType);
      if (index === failedIndex || !dataset || dataset.status !== 'ready') {
        failedDatasets.push(code);
        return;
      }
      const schema = D.SCHEMAS[dataset.schema] || [];
      const records = dataset.records.filter(function (record) { return record.recordStatus !== 'deleted'; });
      const query = U.queryRecords(records, schema, {
        keyword: scope.keyword,
        exact: false,
        filters: scope.filters,
        sortField: 'updatedAt',
        sortDir: 'desc',
        page: 1,
        pageSize: 50
      });
      successDatasets.push(code);
      query.rows.forEach(function (row) {
        items.push({ record: row.record, match: row.match, scope: scope });
      });
    });
    const partial = failedDatasets.length > 0;
    let summary;
    if (partial) {
      summary = '部分数据集暂不可用，当前结果不完整（演示状态）。成功：' + successDatasets.map(datasetName).join('、') +
        '；失败：' + failedDatasets.map(datasetName).join('、') + '。';
    } else if (items.length) {
      summary = '在 ' + successDatasets.map(datasetName).join('、') + ' 的演示数据中找到 ' + items.length + ' 条相关记录；结果均带来源，演示数据不作为业务结论。';
    } else {
      summary = '计划已执行，但当前条件下没有命中记录。可调整关键词或转结构化查询继续筛选。';
    }
    return {
      requestId: plan.requestId,
      plan: plan,
      items: items,
      total: items.length,
      successDatasets: successDatasets,
      failedDatasets: failedDatasets,
      partial: partial,
      summary: summary,
      feedback: null
    };
  }

  function findFailedIndex(plan) {
    const preferred = plan.scopes.findIndex(function (scope) {
      return scope.businessLineId === 'new_energy' && scope.libraryType === 'price';
    });
    return preferred > -1 ? preferred : 0;
  }

  function resultHtml(result) {
    if (!result) return introHtml();
    const items = renderResultItems(result.items);
    const feedback = result.feedback;
    return '<section class="ai-card ai-card--result">' +
      '<div class="ai-card__head"><div class="ai-card__title">' +
      '<span class="badge badge--green">已完成</span>查询结果 <span class="ai-card__req">' + U.escapeHtml(result.requestId) + '</span>' +
      (result.retriedFrom ? '<span class="badge badge--blue">重试请求 · parent ' + U.escapeHtml(result.retriedFrom) + '</span>' : '') +
      '</div><div class="ai-confidence">来源可追溯</div></div>' +
      '<div class="ai-result-summary"><span class="ai-result-summary__icon">✓</span><span>' + U.escapeHtml(result.summary) + '</span></div>' +
      items +
      '<div class="ai-feedback"><span>结果是否准确？</span>' +
      '<button type="button" class="ai-feedback__btn' + (feedback === 'accurate' ? ' is-selected' : '') + '" data-ai-fb="accurate">准确</button>' +
      '<button type="button" class="ai-feedback__btn' + (feedback === 'inaccurate' ? ' is-selected' : '') + '" data-ai-fb="inaccurate">不准确</button>' +
      (feedback ? '<span class="ai-feedback__done">已记录反馈 · ' + U.escapeHtml(result.requestId) + '</span>' : '<span style="color:#9aa8b5;font-size:10.5px;">反馈仅关联本次 requestId，不跨会话保存</span>') +
      '</div>' +
      '<div class="ai-card__foot">' +
      '<button type="button" class="btn btn--plain" data-ai-act="back-main">返回主工作台</button>' +
      '<button type="button" class="btn btn--plain" data-ai-act="ask-again">重新提问</button>' +
      '<span class="ai-foot-note">摘要仅基于以上可回溯记录</span>' +
      '</div></section>';
  }

  function renderResultItems(items) {
    if (!items || !items.length) {
      return '<div class="ai-result-summary" style="border-color:#f0e0c4;background:#fffbf3;color:#8f6620;">' +
        '<span class="ai-result-summary__icon" style="background:#f7e7c8;color:#a8731e;">!</span>' +
        '<span>没有命中记录。可以缩小/调整关键词，或转结构化查询继续筛选。</span></div>';
    }
    return '<div class="ai-result-list">' + items.map(function (item) {
      const dataset = D.getDataset(item.scope.businessLineId, item.scope.libraryType);
      const schema = D.SCHEMAS[dataset.schema] || [];
      const primary = primaryField(schema);
      const titleInfo = primary ? U.fieldText(item.record, primary) : { text: item.record.recordId };
      const bl = D.getBusinessLine(item.scope.businessLineId);
      const lib = D.getLibrary(item.scope.libraryType);
      const fieldCandidates = schema.filter(function (field) {
        return field.listVisible && (!primary || field.code !== primary.code);
      });
      fieldCandidates.sort(function (a, b) {
        return (b.keywordSearchable ? 1 : 0) - (a.keywordSearchable ? 1 : 0);
      });
      const fields = fieldCandidates.slice(0, 3).map(function (field) {
        const info = U.fieldText(item.record, field);
        return '<span>' + U.escapeHtml(field.name) + '：' + U.escapeHtml(info.hidden ? '已隐藏' : (info.text || '—')) + '</span>';
      }).join('');
      const matched = matchedFieldNames(item.record, schema, item.scope);
      return '<article class="ai-result-item">' +
        '<div class="ai-result-item__head"><div class="ai-result-item__title">' + U.escapeHtml(titleInfo.text || item.record.recordId) + '</div>' +
        '<div class="ai-source-tags"><span>' + U.escapeHtml(bl ? bl.name : item.scope.businessLineId) + '</span>' +
        '<span>' + U.escapeHtml(lib ? lib.name : item.scope.libraryType) + '</span>' +
        '<span class="is-id">' + U.escapeHtml(item.record.recordId) + '</span></div></div>' +
        '<div class="ai-result-item__fields">' + fields + '</div>' +
        '<div class="ai-result-item__foot">' +
        '<span>命中字段：<strong>' + U.escapeHtml(matched.length ? matched.join('、') : '见来源记录') + '</strong></span>' +
        '<span>数据更新时间：' + U.escapeHtml(U.formatDateTime(item.record.updatedAt)) + '</span>' +
        '<button type="button" class="link-btn" data-view-record="1" data-record-id="' + U.escapeHtml(item.record.recordId) +
        '" data-bl="' + U.escapeHtml(item.scope.businessLineId) + '" data-lib="' + U.escapeHtml(item.scope.libraryType) + '">查看记录</button>' +
        '</div></article>';
    }).join('') + '</div>';
  }

  function primaryField(schema) {
    const preferred = ['projectName', 'subject', 'expertName', 'costItemCategory'];
    for (let i = 0; i < preferred.length; i += 1) {
      const found = schema.find(function (field) { return field.code === preferred[i]; });
      if (found) return found;
    }
    return schema.find(function (field) { return field.listVisible; }) || schema[0];
  }

  function matchedFieldNames(record, schema, scope) {
    const names = [];
    if (scope.keyword) {
      schema.forEach(function (field) {
        if (!field.keywordSearchable || field.maskRule === 'phone' || field.maskRule === 'hidden') return;
        const raw = record.fields ? record.fields[field.code] : null;
        const values = Array.isArray(raw) ? raw : [raw];
        const hit = values.some(function (value) {
          return value != null && U.matchValue(value, scope.keyword, false) > 0;
        });
        if (hit) names.push(field.name);
      });
    }
    scope.filters.forEach(function (filter) {
      const def = schema.find(function (field) { return field.code === filter.fieldCode; });
      if (def && names.indexOf(def.name) < 0) names.push(def.name);
    });
    return names.slice(0, 3);
  }

  function partialHtml(result) {
    if (!result) return introHtml();
    return '<section class="ai-card ai-card--partial">' +
      '<div class="ai-card__head"><div class="ai-card__title">' +
      '<span class="badge badge--amber">部分失败</span>查询结果不完整 <span class="ai-card__req">' + U.escapeHtml(result.requestId) + '</span>' +
      '</div><div class="ai-confidence">partial</div></div>' +
      '<div class="ai-summary">' + U.escapeHtml(result.summary) + '</div>' +
      '<div class="ai-partial-lists">' +
      '<div class="ai-partial-box is-success"><div class="ai-partial-box__title">成功数据集</div><ul>' +
      (result.successDatasets.length ? result.successDatasets.map(function (code) {
        return '<li>' + U.escapeHtml(datasetName(code)) + ' <code>' + U.escapeHtml(code) + '</code></li>';
      }).join('') : '<li>无</li>') +
      '</ul></div>' +
      '<div class="ai-partial-box is-failed"><div class="ai-partial-box__title">失败 / 未可用数据集</div><ul>' +
      (result.failedDatasets.length ? result.failedDatasets.map(function (code) {
        return '<li>' + U.escapeHtml(datasetName(code)) + ' · 暂不可用 <code>' + U.escapeHtml(code) + '</code></li>';
      }).join('') : '<li>无</li>') +
      '</ul></div></div>' +
      renderResultItems(result.items) +
      '<div class="ai-datasets">原 requestId 保持 partial，不覆盖；重试会生成新 requestId，并以 parentRequestId 关联审计。</div>' +
      '<div class="ai-card__foot">' +
      '<button type="button" class="btn btn--primary" data-ai-act="retry-failed">重试失败数据集</button>' +
      '<button type="button" class="btn btn--plain" data-ai-act="to-structured">转结构化查询</button>' +
      '<button type="button" class="btn btn--plain" data-ai-act="cancel">取消</button>' +
      '<span class="ai-foot-note">当前结果不完整，不会伪装为全部结果</span>' +
      '</div></section>';
  }

  /* ---------------------------------------------------------
     Partial 重试 / 转结构化
     --------------------------------------------------------- */

  function retryFailed() {
    if (!ai.result || !ai.result.partial) return;
    const old = ai.result;
    ai.stage = 'busy';
    render();
    scrollStage();
    setTimeout(function () {
      const plan = old.plan;
      const newItems = old.items.slice();
      const stillFailed = [];
      old.failedDatasets.forEach(function (code) {
        const parts = code.split('.');
        const scope = plan.scopes.find(function (s) {
          return s.businessLineId === parts[0] && s.libraryType === parts[1];
        });
        const dataset = D.getDataset(parts[0], parts[1]);
        if (!scope || !dataset || dataset.status !== 'ready') {
          stillFailed.push(code);
          return;
        }
        const schema = D.SCHEMAS[dataset.schema] || [];
        const records = dataset.records.filter(function (record) { return record.recordStatus !== 'deleted'; });
        const query = U.queryRecords(records, schema, {
          keyword: scope.keyword,
          exact: false,
          filters: scope.filters,
          sortField: 'updatedAt',
          sortDir: 'desc',
          page: 1,
          pageSize: 50
        });
        query.rows.forEach(function (row) {
          newItems.push({ record: row.record, match: row.match, scope: scope });
        });
      });
      const newRequestId = U.nextId('AIQ');
      const partial = stillFailed.length > 0;
      ai.result = {
        requestId: newRequestId,
        plan: old.plan,
        items: newItems,
        total: newItems.length,
        successDatasets: old.successDatasets.concat(old.failedDatasets.filter(function (code) { return stillFailed.indexOf(code) < 0; })),
        failedDatasets: stillFailed,
        partial: partial,
        retriedFrom: old.requestId,
        feedback: null,
        summary: partial
          ? '重试后仍有数据集不可用，结果仍不完整。'
          : '重试完成，已补齐失败数据集；新 requestId ' + newRequestId + ' 关联原请求 ' + old.requestId + '。'
      };
      ai.feedback = null;
      ai.stage = partial ? 'partial' : 'result';
      render();
      scrollStage();
      toast(partial ? '仍有数据集不可用，请稍后重试' : '重试完成，已补齐失败数据集', partial ? 'error' : 'success');
    }, 820);
  }

  function transferToStructured() {
    const result = ai.result;
    const plan = ai.plan;
    if (!result || !plan) return;
    const success = result.successDatasets || [];
    let scope = null;
    for (let i = 0; i < success.length; i += 1) {
      const parts = success[i].split('.');
      scope = plan.scopes.find(function (s) {
        return s.businessLineId === parts[0] && s.libraryType === parts[1];
      });
      if (scope) break;
    }
    if (!scope) scope = plan.scopes[0];
    if (!scope) {
      toast('计划中没有可带入的结构化条件', 'error');
      return;
    }
    window.ZLT.app.applyTransfer({
      businessLineId: scope.businessLineId,
      libraryType: scope.libraryType,
      keyword: scope.keyword,
      filters: scope.filters,
      sourceRequestId: result.requestId
    });
  }

  /* ---------------------------------------------------------
     澄清
     --------------------------------------------------------- */

  function clarifyHtml(plan) {
    if (!plan) return introHtml();
    const lineChips = plan.suggestedBusinessLineIds.map(function (id) {
      const bl = D.getBusinessLine(id);
      return bl ? '<button type="button" class="ai-clarify-chip" data-ai-line="' + U.escapeHtml(id) + '">' + U.escapeHtml(bl.name) + '</button>' : '';
    }).join('');
    const libChips = plan.suggestedLibraryTypes.map(function (id) {
      const lib = D.getLibrary(id);
      return lib ? '<button type="button" class="ai-clarify-chip" data-ai-lib="' + U.escapeHtml(id) + '">' + U.escapeHtml(lib.name) + '</button>' : '';
    }).join('');
    return '<section class="ai-card ai-card--clarify">' +
      '<div class="ai-card__head"><div class="ai-card__title">' +
      '<span class="badge badge--amber">需要澄清</span>补充查询范围 <span class="ai-card__req">' + U.escapeHtml(plan.requestId) + '</span>' +
      '</div><div class="ai-confidence">未执行查询</div></div>' +
      '<div class="ai-clarify-msg"><span class="ai-clarify-msg__icon">!</span><span>' + U.escapeHtml(plan.message) + '</span></div>' +
      '<div class="ai-clarify-group"><div class="ai-clarify-group__label">产品线（可多选）</div><div class="ai-clarify-chips">' + lineChips + '</div></div>' +
      '<div class="ai-clarify-group"><div class="ai-clarify-group__label">信息库（本次选择一个）</div><div class="ai-clarify-chips">' + libChips + '</div></div>' +
      '<div class="ai-clarify-group"><div class="ai-clarify-group__label">补充关键词 / 条件</div>' +
      '<input type="text" class="ai-clarify-input" id="clarifyKeyword" placeholder="例如：机电安装、洁净工程、光伏组件"></div>' +
      '<div class="ai-card__foot">' +
      '<button type="button" class="btn btn--primary" data-ai-act="clarify-plan">按所选范围生成计划</button>' +
      '<button type="button" class="btn btn--plain" data-ai-act="cancel">取消</button>' +
      '<span class="ai-foot-note">仅在同一请求内澄清，不跨会话保存</span>' +
      '</div></section>';
  }

  function toggleClarifyChip(btn, type) {
    if (type === 'line') {
      const id = btn.dataset.aiLine;
      const index = ai.clarifySelection.lines.indexOf(id);
      if (index > -1) ai.clarifySelection.lines.splice(index, 1);
      else ai.clarifySelection.lines.push(id);
      btn.classList.toggle('is-selected');
    } else {
      const id = btn.dataset.aiLib;
      ai.clarifySelection.libs = [id];
      $$('[data-ai-lib]', dom.aiStage).forEach(function (chip) {
        chip.classList.toggle('is-selected', chip.dataset.aiLib === id);
      });
    }
  }

  function buildManualPlan() {
    const lines = ai.clarifySelection.lines.slice();
    const lib = ai.clarifySelection.libs[0];
    const keywordInput = document.getElementById('clarifyKeyword');
    const keyword = keywordInput ? keywordInput.value.trim() : '';
    if (!lines.length) {
      toast('请至少选择一个产品线', 'error');
      return;
    }
    if (!lib) {
      toast('请选择一个信息库', 'error');
      return;
    }
    if (!keyword) {
      toast('请补充一个关键词，例如“机电安装”', 'error');
      return;
    }
    const scopes = lines.map(function (lineId) {
      return {
        businessLineId: lineId,
        libraryType: lib,
        keyword: keyword,
        exact: false,
        filters: buildFilters(lineId, lib, keyword, keyword)
      };
    });
    const plan = {
      type: 'plan',
      requestId: U.nextId('AIQ'),
      question: ai.question,
      scopes: scopes,
      businessLineIds: unique(scopes.map(function (s) { return s.businessLineId; })),
      libraryTypes: [lib],
      matchedDatasetIds: scopes.map(function (s) { return s.businessLineId + '.' + s.libraryType; }),
      planSummary: buildPlanSummary(scopes),
      confidence: 0.86,
      rowLimit: 50,
      simulatePartial: false,
      partialReason: ''
    };
    ai.plan = plan;
    ai.stage = 'plan';
    render();
    scrollStage();
  }

  /* ---------------------------------------------------------
     反馈 / 重置
     --------------------------------------------------------- */

  function setFeedback(value) {
    if (!ai.result) return;
    ai.result.feedback = value;
    ai.feedback = value;
    $$('[data-ai-fb]', dom.aiStage).forEach(function (btn) {
      btn.classList.toggle('is-selected', btn.dataset.aiFb === value);
    });
    const feedbackBar = dom.aiStage.querySelector('.ai-feedback');
    if (feedbackBar && !feedbackBar.querySelector('.ai-feedback__done')) {
      const note = feedbackBar.querySelector('span:last-child');
      if (note) note.outerHTML = '<span class="ai-feedback__done">已记录反馈 · ' + U.escapeHtml(ai.result.requestId) + '</span>';
    }
    toast('已记录反馈（演示）', 'success');
  }

  function resetToIntro() {
    ai.stage = 'intro';
    ai.plan = null;
    ai.result = null;
    ai.feedback = null;
    render();
  }

  function editPlan() {
    if (!ai.plan) return;
    dom.aiQuestion.value = ai.question;
    dom.aiQuestion.focus();
    dom.aiQuestion.setSelectionRange(dom.aiQuestion.value.length, dom.aiQuestion.value.length);
    toast('已回到输入框：可补充或修改条件后重新生成计划（新 requestId）', 'success');
  }

  window.ZLT = window.ZLT || {};
  window.ZLT.ai = {
    init: init,
    onRoute: onRoute,
    render: render,
    getState: function () { return ai; }
  };
})();