/* =========================================================
   data.js — 产品线/库别字典、角色与数据集状态兜底
   当前演示数据由后续数据配置脚本装配，不代表真实业务数据或价格结论。
   ========================================================= */

(function (global) {
  'use strict';

  const BUSINESS_LINE_CATEGORIES = [
    { key: 'building', label: '高端房建', count: 8 },
    { key: 'real_estate_development', label: '地产开发', count: 2 },
    { key: 'infrastructure', label: '基础设施', count: 7 },
    { key: 'city_operation', label: '城市运营', count: 2 }
  ];

  // 产品线标准显示名 + 领域分类（按《产品线分类》图：高端房建 8 / 地产开发 2 / 基础设施 7 / 城市运营 2）
  const BUSINESS_LINES = [
    { id: 'meeting_exhibition', name: '会议会展', menuLabel: '会议会展', category: 'building', categoryName: '高端房建', aliases: ['会展'], intro: '面向会议中心、会展场馆、博览建筑等项目的供应链资源、专家、价格与策划知识，重点覆盖大跨度钢结构、金属屋面与幕墙。' },
    { id: 'airport', name: '机场', menuLabel: '机场', category: 'building', categoryName: '高端房建', aliases: ['机场业务'], intro: '涵盖航站楼、飞行区及配套工程的分供资源、造价指标与施工策划，突出民航专业资质与不停航施工要求。' },
    { id: 'stadium', name: '体育场馆', menuLabel: '体育场馆', category: 'building', categoryName: '高端房建', aliases: [], intro: '面向体育场馆及赛事设施建设，汇总场馆类分供商、体育工艺专家、大跨空间结构价格与赛事标准做法。' },
    { id: 'culture_tourism', name: '文旅', menuLabel: '文旅', category: 'building', categoryName: '高端房建', aliases: [], intro: '覆盖文旅景区、古镇修缮、演艺及游乐设施等工程的专业资源、传统工艺与特色价格库。' },
    { id: 'healthcare', name: '医疗卫生', menuLabel: '医疗卫生', category: 'building', categoryName: '高端房建', aliases: ['医院', '医疗'], intro: '面向医院及洁净手术部等医疗建筑，汇聚洁净工程、医用气体与物流系统专家、分供商及分包价格。' },
    { id: 'data_center', name: '数据中心', menuLabel: '数据中心', category: 'building', categoryName: '高端房建', aliases: ['机房'], intro: '涵盖机房机电集成模块、暖通、供配电等资源与成本指标，服务数据中心建设与改造项目。' },
    { id: 'high_tech_plant', name: '高科技厂房', menuLabel: '高科技厂房', category: 'building', categoryName: '高端房建', aliases: ['厂房', '洁净厂房'], intro: '面向电子、半导体、生物医药等洁净厂房，收录工艺机电、超纯水与特种气体等专业资源。' },
    { id: 'super_tall', name: '超高层', menuLabel: '超高层', category: 'building', categoryName: '高端房建', aliases: [], intro: '聚焦超高层塔楼的核心筒、幕墙、机电竖向运输等专项资源、专家与成本指标。' },
    { id: 'real_estate', name: '地产', menuLabel: '地产', category: 'real_estate_development', categoryName: '地产开发', aliases: ['住宅'], intro: '涵盖住宅与综合开发项目的设计、营销、工程与运维合约包资源，是合约包类数据最丰富的产品线。' },
    { id: 'commercial_real_estate', name: '商业地产', menuLabel: '商业地产', category: 'real_estate_development', categoryName: '地产开发', aliases: ['商办酒店', '商办'], intro: '面向购物中心、商业综合体与商办物业，汇总招商运营、商户工程与机电运维资源。' },
    { id: 'railway', name: '铁路业务', menuLabel: '铁路业务', category: 'infrastructure', categoryName: '基础设施', aliases: ['铁路'], intro: '覆盖站场、路基、桥隧及四电工程的专业分供资源、物资价格与施工策划。' },
    { id: 'highway', name: '公路业务', menuLabel: '公路业务', category: 'infrastructure', categoryName: '基础设施', aliases: ['公路', '高速'], intro: '涵盖高速公路与市政道路新建改扩建，提供路面、交安、桥梁等专业资源与清单分类价格。' },
    { id: 'rail_transit', name: '轨交业务', menuLabel: '轨交业务', category: 'infrastructure', categoryName: '基础设施', aliases: ['轨道交通', '地铁'], intro: '覆盖地铁车站、盾构区间、铺轨与机电安装阶段的专业资源、设备租赁商与阶段价格。' },
    { id: 'port', name: '港口业务', menuLabel: '港口业务', category: 'infrastructure', categoryName: '基础设施', aliases: ['港口'], intro: '面向码头、堆场及港口配套设施，汇总水工、装卸设备与专业服务资源。' },
    { id: 'eco_environment', name: '生态环保', menuLabel: '生态环保', category: 'infrastructure', categoryName: '基础设施', aliases: ['环保'], intro: '涵盖固废处置、水生态治理、土壤修复及环境检测等项目的技术服务与设备材料资源。' },
    { id: 'water_hydropower', name: '水利水电业务', menuLabel: '水利水电业务', category: 'infrastructure', categoryName: '基础设施', aliases: ['水利水电', '水利', '水电'], intro: '覆盖水电、水利、水生态与水务工程，按产品线细分领域提供分包、物资与设备价格。' },
    { id: 'new_energy', name: '新能源业务', menuLabel: '新能源业务', category: 'infrastructure', categoryName: '基础设施', aliases: ['新能源', '光伏', '风电', '储能'], intro: '涵盖光伏、风电、储能及升压站工程，提供设备与安装成本价及采购策划。' },
    { id: 'commercial_asset_operation', name: '商业资产运营', menuLabel: '商业资产运营', category: 'city_operation', categoryName: '城市运营', aliases: ['商业资产'], intro: '面向商业资产招租、公寓与运营管理，汇总运营服务、维修改造与家电家具类资源。' },
    { id: 'sports_venue_operation', name: '文体场馆运营', menuLabel: '文体场馆运营', category: 'city_operation', categoryName: '城市运营', aliases: ['场馆运营'], intro: '覆盖场馆赛事演出统筹、设施设备运维与活动安全服务，提供运营类资源与价格信息。' }
  ];

  const LIBRARIES = [
    { id: 'resource', name: '资源库', aliases: ['资源'] },
    { id: 'expert', name: '专家库', aliases: ['专家'] },
    { id: 'price', name: '价格库', aliases: ['价格', '指导价'] },
    { id: 'strategy', name: '策划库', aliases: ['策略库', '策划'] },
    { id: 'knowledge', name: '知识库', aliases: ['知识', '资料', '方案'] },
    { id: 'template', name: '模板库', aliases: ['模板', '合同模板'] }
  ];

  const ROLES = {
    query_user: { id: 'query_user', name: '查询用户', canRead: true, canWrite: false, canImport: false, canDownload: true },
    library_maintainer: { id: 'library_maintainer', name: '六库维护人员', canRead: true, canWrite: true, canImport: true, canDownload: true }
  };

  // 字段配置脚本共用的演示词库（只读）。
  const MOCK_POOLS = {
    units: ["一公司","二公司","四公司","总承包公司","城市运营公司","海外公司","华东公司","华南公司","西南公司"],
    unit3: ["第一分公司","第二分公司","第三分公司","安装分公司","基础设施分公司","装饰分公司","华南分公司","华北分公司"],
    names: ["张明远","李慧敏","王建国","陈晓峰","刘志强","赵文博","孙立新","周海涛","吴晓东","郑凯文","马思远","胡雪梅","林志远","何俊杰","高文静","罗建华","谢明哲","韩晓峰","唐国强","冯思雨"],
    brands: ["中建科工","海尔","格力","西门子","施耐德","三棵树","东方雨虹","北新建材","正泰","ABB","远大","亚士"],
    specs: ["DN100×3.0","C30","Φ25×2.5","2000×1200×50","M12×80","ZR-YJV-4×25+1×16","80型","II级","600×600","1500×800×32","Q355B","0.8mm厚"],
    measureUnits: ["m","㎡","m³","t","台","套","个","根","樘","项","块","组"],
    suppliers: ["中建八局第一建设有限公司","华东建筑安装工程有限公司","城市建设集团有限公司","中南机电安装工程有限公司","北方建材供应有限公司","华东装饰工程有限公司","西南建设工程有限公司","华南幕墙科技有限公司","中建科工集团有限公司","国泰设备租赁有限公司"]
  };

  // 当前数据集由 data-lines.js 与 price-tabs.js 装配；此处仅保留状态兜底。
  const SCHEMAS = {};
  const DATASETS = {};

  const STATUS_OVERRIDES = {
    'airport.resource': 'not_delivered',
    'highway.resource': 'disabled',
    'meeting_exhibition.strategy': 'empty_confirmed'
  };

  const STATUS_META = {
    ready: { label: '已就绪', tone: 'green', dot: 'ready', desc: '数据集已完成 schema 与敏感策略签核，可查询。' },
    empty_confirmed: { label: '业务确认无数据', tone: 'grey', dot: 'grey', desc: '业务已确认该数据集当前无记录，不是查询无结果。' },
    not_delivered: { label: '未交付', tone: 'amber', dot: 'amber', desc: '该产品线/库别数据尚未交付或尚未开放。' },
    unconfigured: { label: '配置中', tone: 'amber', dot: 'amber', desc: '该数据集尚在 schema 配置中，暂不可查询。' },
    disabled: { label: '已暂停', tone: 'red', dot: 'red', desc: '该数据集已暂停，重新启用须经数据责任人复核（G9）。' }
  };

  function getDataset(businessLineId, libraryType) {
    const key = businessLineId + '.' + libraryType;
    if (DATASETS[key]) {
      return Object.assign({ key, status: 'ready' }, DATASETS[key]);
    }
    return {
      key,
      status: STATUS_OVERRIDES[key] || 'unconfigured',
      schema: libraryType,
      datasetVersion: '—',
      owner: '待指定',
      publishedAt: '—',
      records: []
    };
  }

  function getBusinessLine(id) {
    return BUSINESS_LINES.find(function (item) { return item.id === id; }) || null;
  }

  function getBusinessLinesByCategory(categoryKey) {
    return BUSINESS_LINES.filter(function (item) { return item.category === categoryKey; });
  }

  function getLibrary(id) {
    return LIBRARIES.find(function (item) { return item.id === id; }) || null;
  }

  function getSchema(businessLineId, libraryType) {
    const dataset = getDataset(businessLineId, libraryType);
    return SCHEMAS[dataset.schema] || [];
  }

  global.ZLT = global.ZLT || {};
  global.ZLT.data = {
    BUSINESS_LINES: BUSINESS_LINES,
    BUSINESS_LINE_CATEGORIES: BUSINESS_LINE_CATEGORIES,
    LIBRARIES: LIBRARIES,
    MOCK_POOLS: MOCK_POOLS,
    ROLES: ROLES,
    SCHEMAS: SCHEMAS,
    DATASETS: DATASETS,
    STATUS_OVERRIDES: STATUS_OVERRIDES,
    STATUS_META: STATUS_META,
    getDataset: getDataset,
    getBusinessLine: getBusinessLine,
    getBusinessLinesByCategory: getBusinessLinesByCategory,
    getLibrary: getLibrary,
    getSchema: getSchema
  };
})(window);