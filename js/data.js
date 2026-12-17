/* =========================================================
   data.js — 字典、schema、演示数据
   PRD v1.5 的字典与页面示例（含产品线分类/菜单名），已扩展为可交互 Mock。
   所有记录均标注“演示”，不代表真实业务数据或价格结论。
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

  const opts = (...labels) => labels.map(label => ({ value: label, label }));

  const FIELD_DEFAULTS = {
    widget: 'text',
    required: false,
    nullable: true,
    queryable: true,
    keywordSearchable: false,
    listVisible: true,
    detailVisible: true,
    sortable: false,
    width: 150,
    group: '基本信息',
    maskRule: 'none',
    unit: null,
    precision: null,
    options: null,
    editable: true,
    listPriority: 'normal',
    placeholder: ''
  };

  function field(code, name, type, extra) {
    const widgetMap = {
      string: 'text',
      text: 'textarea',
      enum: 'select',
      array: 'tags',
      integer: 'number',
      decimal: 'number',
      date: 'date',
      boolean: 'select'
    };
    const queryMode = type === 'enum' ? 'enum'
      : (type === 'integer' || type === 'decimal' || type === 'date') ? 'range'
        : type === 'boolean' ? 'bool' : 'text';
    return Object.assign({}, FIELD_DEFAULTS, {
      widget: widgetMap[type] || 'text',
      queryMode
    }, extra || {}, { code, name, type });
  }

  const UNIT_OPTIONS = opts('西南公司', '海外公司', '华东公司', '华南公司');
  const PROVINCE_OPTIONS = opts('四川省', '广东省', '上海市', '浙江省', '贵州省', '重庆市', '海南省', '江苏省', '云南省', '陕西省', '安徽省', '辽宁省', '北京市');

  const SCHEMAS = {
    resource: [
      field('unitLevel2', '二级单位', 'enum', { options: UNIT_OPTIONS, group: '单位与项目', width: 112 }),
      field('unitLevel3', '三级单位', 'string', { group: '单位与项目', listVisible: false, width: 120 }),
      field('projectName', '项目名称', 'string', { group: '单位与项目', keywordSearchable: true, required: true, width: 220, placeholder: '请输入项目名称' }),
      field('province', '所在省/直辖市', 'enum', { options: PROVINCE_OPTIONS, group: '单位与项目', listPriority: 'low', width: 126 }),
      field('cityDistrict', '所在市/区', 'string', { group: '单位与项目', listVisible: false, width: 110, placeholder: '请输入市/区' }),
      field('resourceScarcity', '资源稀缺性', 'enum', { options: opts('战略资源', '稀缺资源', '合格供方', '一般资源'), group: '资源属性', listPriority: 'low', width: 100 }),
      field('resourceCategory', '资源分类', 'enum', { options: opts('机电安装类', '设备供应类', '专业工程类', '分包服务类'), group: '资源属性', required: true, width: 108 }),
      field('supplyContent', '供应内容', 'text', { group: '资源属性', keywordSearchable: true, width: 310, placeholder: '请输入设备、服务或专业关键词' }),
      field('supplierName', '分供商名称', 'string', { group: '供应商与履约', keywordSearchable: true, required: true, width: 200, placeholder: '请输入分供商名称' }),
      field('actualPerformanceAmountWan', '实际履约额', 'decimal', { group: '供应商与履约', unit: '万元', precision: 2, sortable: true, width: 116, placeholder: '请输入金额（万元）', singleInput: true }),
      field('cooperationYear', '合作履约年度', 'integer', { group: '供应商与履约', unit: '年', precision: 0, listVisible: false, width: 90, placeholder: '请输入年度', singleInput: true }),
      field('contactName', '联系人', 'string', { group: '联系信息', listVisible: false, queryable: false, width: 90 }),
      field('contactPhone', '联系方式', 'string', { group: '联系信息', listVisible: false, queryable: false, keywordSearchable: false, maskRule: 'phone', width: 120, placeholder: '手机号' })
    ],
    expert: [
      field('expertName', '专家姓名', 'string', { group: '专家信息', keywordSearchable: true, required: true, width: 110 }),
      field('expertPosition', '专家岗位', 'enum', { options: opts('技术总工', '项目经理', '造价专家', '设计专家', '商务经理'), group: '专家信息', width: 110 }),
      field('professionalTitle', '职称', 'enum', { options: opts('正高级', '高级', '中级'), group: '专家信息', width: 90 }),
      field('expertCategory', '专家类型', 'enum', { options: opts('技术类', '商务类', '管理类'), group: '专家信息', width: 96 }),
      field('domainTags', '深耕领域标签', 'array', { group: '专业领域', keywordSearchable: true, width: 260, placeholder: '多个标签用逗号分隔' }),
      field('unitLevel2', '二级单位', 'enum', { options: UNIT_OPTIONS, group: '联系与单位', width: 112 }),
      field('contactPhone', '联系方式', 'string', { group: '联系与单位', listVisible: false, queryable: false, keywordSearchable: false, maskRule: 'phone', width: 120 })
    ],
    price: [
      field('costItemCategory', '分部分项/清单分类', 'string', { group: '价格对象', keywordSearchable: true, required: true, width: 190 }),
      field('featureDescription', '特征描述', 'text', { group: '价格对象', keywordSearchable: true, width: 320 }),
      field('subcontractMode', '分包模式', 'enum', { options: opts('清包工', '包工包料', '专业分包', '设备供应'), group: '价格对象', listPriority: 'low', width: 100 }),
      field('employerSuppliedMaterial', '甲供材', 'enum', { options: opts('是', '否', '待确认'), group: '价格对象', listPriority: 'low', width: 82 }),
      field('indicativeCostPrice', '指导价格', 'decimal', { group: '价格与口径', unit: '元', precision: 2, listVisible: false, detailVisible: true, queryable: false, maskRule: 'hidden', width: 110 }),
      field('measurementUnit', '计量单位', 'string', { group: '价格与口径', listPriority: 'low', width: 84 }),
      field('taxStatus', '税口径', 'enum', { options: opts('含税', '不含税', '不适用'), group: '价格与口径', listPriority: 'low', width: 86 }),
      field('priceSource', '价格来源', 'string', { group: '来源与时效', keywordSearchable: true, width: 190 }),
      field('priceDate', '价格基准日', 'date', { group: '来源与时效', sortable: true, width: 112 }),
      field('effectiveFrom', '适用开始日', 'date', { group: '来源与时效', listVisible: false, width: 112 }),
      field('effectiveTo', '适用结束日', 'date', { group: '来源与时效', listVisible: false, width: 112 })
    ],
    strategy: [
      field('category', '品类', 'string', { group: '策划主题', keywordSearchable: true, width: 110 }),
      field('subject', '主题', 'string', { group: '策划主题', keywordSearchable: true, required: true, width: 260 }),
      field('planningCategory', '策划类别', 'enum', { options: opts('施工策划', '技术策划', '商务策划', '投标策划'), group: '策划主题', listPriority: 'low', width: 100 }),
      field('applicableStage', '适用阶段', 'enum', { options: opts('投标阶段', '施工准备', '施工阶段', '竣工阶段'), group: '策划主题', listPriority: 'low', width: 100 }),
      field('keywords', '关键词', 'array', { group: '适用与内容', keywordSearchable: true, width: 200 }),
      field('contentSummary', '内容摘要/核心经验', 'text', { group: '适用与内容', keywordSearchable: true, width: 360 }),
      field('source', '来源', 'string', { group: '来源与时间', listPriority: 'low', width: 140 })
    ],
    knowledge: [
      field('subject', '主题', 'string', { group: '知识信息', keywordSearchable: true, required: true, width: 280 }),
      field('knowledgeType', '知识类型', 'enum', { options: opts('技术方案', '专利', '规范标准', '案例', '作业指引', '价格参考'), group: '知识信息', width: 100 }),
      field('keywords', '关键词', 'array', { group: '知识信息', keywordSearchable: true, listPriority: 'low', width: 220 }),
      field('contentSummary', '内容摘要', 'text', { group: '知识信息', keywordSearchable: true, width: 370 }),
      field('source', '来源', 'string', { group: '来源与时间', listPriority: 'low', width: 150 }),
      field('publicationDate', '发布日期', 'date', { group: '来源与时间', sortable: true, width: 112 })
    ],
    template: [
      field('subject', '模板名称', 'string', { group: '模板信息', keywordSearchable: true, required: true, width: 300 }),
      field('contentCategory', '内容分类', 'enum', { options: opts('合同文本', '招标文件', '验收表单', '作业指导书', '策划模板'), group: '模板信息', listPriority: 'low', width: 100 }),
      field('contentTags', '内容标签', 'array', { group: '模板信息', keywordSearchable: true, width: 220 }),
      field('applicableStage', '适用阶段', 'enum', { options: opts('投标阶段', '施工准备', '施工阶段', '竣工阶段'), group: '条款与版本', listPriority: 'low', width: 100 }),
      field('keyClauses', '核心条款', 'text', { group: '条款与版本', keywordSearchable: true, width: 350 }),
      field('version', '版本号', 'string', { group: '条款与版本', width: 82 })
    ]
  };

  /* ---------------- 记录构造 ---------------- */

  function makeRecord(id, fields, updatedAt, extra) {
    return Object.assign({
      recordId: id,
      recordVersion: 1,
      recordStatus: 'active',
      createdAt: '2026-06-18T09:00:00+08:00',
      createdBy: '系统初始化（演示）',
      updatedAt,
      updatedBy: '六库维护组（演示）',
      lastVerifiedAt: updatedAt,
      sourceVersion: '2026年第3期',
      lastBatchId: 'IMP-2026-0918-007',
      fields,
      attachments: []
    }, extra || {});
  }

  function attachment(id, fileName, mimeType, sizeBytes, version, status, uploadedAt, tags, localFile) {
    return {
      attachmentId: id,
      fileName,
      mimeType,
      sizeBytes,
      attachmentVersion: version,
      attachmentStatus: status,
      uploadedAt,
      uploadedBy: '维护人员（演示）',
      businessTags: tags,
      contentIndexStatus: 'not_enabled',
      checksum: 'sha256:mock-' + id.toLowerCase(),
      localFile: localFile || null
    };
  }

  const resourceKeys = ['unitLevel2', 'unitLevel3', 'projectName', 'province', 'cityDistrict', 'resourceScarcity', 'resourceCategory', 'supplyContent', 'supplierName', 'actualPerformanceAmountWan', 'cooperationYear', 'contactName', 'contactPhone'];
  const resourceRows = [
    ['西南公司', '中南分公司', '天府智算中心机电工程（演示）', '四川省', '成都市', '战略资源', '机电安装类', '强弱电、暖通及机电安装综合服务，具备大型机房总包经验', '中建安装集团西南公司', 3860.50, 2026, '张伟', '13800008000', '2026-09-20T16:30:00+08:00'],
    ['海外公司', '机电事业部', '海外数据中心机电配套（演示）', '广东省', '深圳市', '稀缺资源', '设备供应类', '机电设备成套供应及技术支持', '华为数字能源技术有限公司', 2450.00, 2026, '李敏', '13900002211', '2026-09-18T09:15:00+08:00'],
    ['华东公司', '安装分公司', '临港数据中心一期（演示）', '上海市', '浦东新区', '战略资源', '机电安装类', '机电总包、系统集成与联合调试', '上海建工安装集团', 5120.80, 2026, '王磊', '13700006633', '2026-09-16T14:05:00+08:00'],
    ['西南公司', '贵州分公司', '贵安数据中心项目（演示）', '贵州省', '贵阳市', '合格供方', '专业工程类', '机房空调机组供应及运维服务', '贵州航天电器股份有限公司', 980.00, 2025, '陈晨', '13600009090', '2026-09-12T11:20:00+08:00'],
    ['华南公司', '深圳分公司', '前海信息枢纽（演示）', '广东省', '深圳市', '稀缺资源', '设备供应类', '高低压供配电设备与机电配套', '施耐德电气（中国）有限公司', 3305.60, 2026, '赵敏', '13500001234', '2026-09-10T10:00:00+08:00'],
    ['华东公司', '浙江分公司', '长三角算力中心（演示）', '浙江省', '杭州市', '战略资源', '机电安装类', '机电安装、消防及智能化工程', '浙江省工业设备安装集团', 4490.20, 2026, '周涛', '13811112222', '2026-09-08T17:42:00+08:00'],
    ['西南公司', '重庆分公司', '重庆两江数据中心（演示）', '重庆市', '渝北区', '一般资源', '分包服务类', '机电劳务分包与现场配合', '重庆安装工程有限公司', 760.40, 2025, '刘洋', '13922223333', '2026-09-05T09:30:00+08:00'],
    ['海外公司', '中东事业部', '中东数据中心机电（演示）', '广东省', '广州市', '稀缺资源', '机电安装类', '机电深化设计、施工与调试', '中建中东公司机电部', 6280.00, 2026, '马强', '13733334444', '2026-09-02T15:10:00+08:00'],
    ['华南公司', '海南分公司', '海南自贸港数据中心（演示）', '海南省', '海口市', '合格供方', '设备供应类', 'UPS电源、机柜及配电产品', '维谛技术有限公司', 1860.90, 2025, '孙悦', '13644445555', '2026-08-29T13:25:00+08:00'],
    ['华东公司', '苏州分公司', '苏州工业园区机房（演示）', '江苏省', '苏州市', '一般资源', '专业工程类', '机房装修、防雷接地与机电改造', '苏州第一建筑集团', 640.30, 2025, '吴迪', '13555556666', '2026-08-25T10:45:00+08:00'],
    ['西南公司', '安装分公司', '成都超算中心（演示）', '四川省', '成都市', '战略资源', '机电安装类', '暖通、工艺冷却与机电安装', '中国电子系统工程第二建设公司', 2980.00, 2026, '郑凯', '13866667777', '2026-08-20T16:00:00+08:00'],
    ['华南公司', '广州分公司', '广州南沙数据中心（演示）', '广东省', '广州市', '合格供方', '设备供应类', '柴油发电机与机电配套设备', '康明斯（中国）投资有限公司', 1520.60, 2025, '冯雪', '13977778888', '2026-08-18T09:55:00+08:00'],
    ['华东公司', '南京分公司', '南京江北数据中心（演示）', '江苏省', '南京市', '稀缺资源', '机电安装类', '机电安装与智能化系统集成', '江苏省安装工程有限公司', 2760.00, 2026, '韩磊', '13788889999', '2026-08-12T14:20:00+08:00'],
    ['西南公司', '云南分公司', '昆明呈贡数据中心（演示）', '云南省', '昆明市', '一般资源', '分包服务类', '机电安装劳务与调试配合', '云南建投安装股份公司', 520.80, 2025, '曹阳', '13699990000', '2026-08-06T10:10:00+08:00'],
    ['海外公司', '南洋事业部', '东南亚数据中心项目（演示）', '广东省', '深圳市', '稀缺资源', '专业工程类', '海外机房机电专业分包', '中建南洋公司', 4180.00, 2026, '林峰', '13500001111', '2026-07-30T17:05:00+08:00'],
    ['华南公司', '科工机电', '深圳光明数据中心（演示）', '广东省', '深圳市', '战略资源', '机电安装类', '机电施工总承包与运维移交', '中建科工机电安装公司', 3670.20, 2026, '黄婷', '13822224444', '2026-07-24T11:35:00+08:00'],
    ['华东公司', '合肥分公司', '合肥先进计算中心（演示）', '安徽省', '合肥市', '合格供方', '设备供应类', '精密空调与冷通道设备', '安徽中科设备有限公司', 1120.50, 2025, '徐亮', '13933335555', '2026-07-18T15:50:00+08:00'],
    ['西南公司', '陕西分公司', '西安数据中心（演示）', '陕西省', '西安市', '一般资源', '专业工程类', '机房消防与机电改造', '陕西建工安装集团', 860.00, 2025, '高翔', '13744446666', '2026-07-11T09:40:00+08:00'],
    ['华南公司', '东莞分公司', '东莞松山湖机房（演示）', '广东省', '东莞市', '合格供方', '分包服务类', '机电安装分包及材料供应', '东莞建安机电公司', 430.70, 2025, '罗静', '13655557777', '2026-07-03T13:15:00+08:00'],
    ['华东公司', '无锡分公司', '无锡数据中心二期（演示）', '江苏省', '无锡市', '稀缺资源', '机电安装类', '机电安装、消防、智能化整体交付', '无锡安装工程有限公司', 2340.90, 2026, '谢军', '13566668888', '2026-06-26T16:45:00+08:00'],
    ['海外公司', '欧洲事业部', '欧洲数据中心机电（演示）', '广东省', '广州市', '稀缺资源', '设备供应类', '欧标机电设备供应与认证支持', '中建欧洲公司', 5460.00, 2026, '唐宁', '13877779999', '2026-06-20T10:35:00+08:00']
  ];

  const dcResourceRecords = resourceRows.map(function (row, i) {
    const fields = {};
    resourceKeys.forEach(function (key, index) { fields[key] = row[index]; });
    return makeRecord('REC-DC-RES-' + String(i + 1).padStart(4, '0'), fields, row[13]);
  });

  const meetingResourceRows = [
    ['华东公司', '会展分公司', '国家会展中心（上海）二期（演示）', '上海市', '青浦区', '战略资源', '机电安装类', '大跨度钢结构、金属屋面及机电安装综合服务', '上海建工集团股份有限公司', 6820.00, 2026, '沈杰', '13800008888', '2026-09-14T10:20:00+08:00'],
    ['华南公司', '深圳分公司', '深圳国际会展中心配套（演示）', '广东省', '深圳市', '稀缺资源', '专业工程类', '金属屋面、幕墙及会展工艺分包', '中建科工集团有限公司', 4380.60, 2026, '罗文', '13911117777', '2026-09-09T15:40:00+08:00'],
    ['华东公司', '杭州分公司', '杭州大会展中心（演示）', '浙江省', '杭州市', '战略资源', '设备供应类', '会展场馆机电设备成套供应', '浙江精工钢结构集团', 2650.00, 2025, '蒋敏', '13722226666', '2026-08-28T09:05:00+08:00'],
    ['西南公司', '成都分公司', '天府国际会议中心（演示）', '四川省', '成都市', '合格供方', '分包服务类', '会议中心机电安装劳务分包', '四川华西安装工程公司', 1280.30, 2025, '赖强', '13633335555', '2026-08-15T14:30:00+08:00'],
    ['华东公司', '南京分公司', '南京国际博览中心（演示）', '江苏省', '南京市', '一般资源', '专业工程类', '大跨空间结构检测与加固', '江苏省建筑科学研究院', 760.80, 2025, '许静', '13544444444', '2026-08-02T11:10:00+08:00'],
    ['华南公司', '广州分公司', '广州空港会展中心（演示）', '广东省', '广州市', '稀缺资源', '机电安装类', '会展场馆机电与智能化工程', '广东省工业设备安装公司', 3560.00, 2026, '何伟', '13855551234', '2026-07-22T16:25:00+08:00'],
    ['华北公司', '北京分公司', '北京国家会议中心二期（演示）', '北京市', '朝阳区', '战略资源', '机电安装类', '会议中心机电总承包与系统调试', '北京城建集团有限责任公司', 5980.00, 2026, '李强', '13812340001', '2026-09-12T09:10:00+08:00'],
    ['华东公司', '上海分公司', '上海新国际博览中心改造（演示）', '上海市', '浦东新区', '稀缺资源', '专业工程类', '展馆改造、金属屋面及机电配套', '上海宝冶集团有限公司', 4210.50, 2026, '王敏', '13812340002', '2026-09-06T14:20:00+08:00'],
    ['华南公司', '广州分公司', '广州琶洲会展中心四期（演示）', '广东省', '广州市', '战略资源', '机电安装类', '会展机电、智能化与联合调试', '广州市机电安装有限公司', 5120.00, 2026, '陈涛', '13812340003', '2026-08-30T11:05:00+08:00'],
    ['西南公司', '成都分公司', '成都中国西部国际博览城（演示）', '四川省', '成都市', '一般资源', '分包服务类', '博览城机电安装劳务分包', '四川安装工程有限公司', 980.40, 2025, '赵磊', '13812340004', '2026-08-24T16:35:00+08:00'],
    ['华中公司', '武汉分公司', '武汉国际博览中心（演示）', '湖北省', '武汉市', '合格供方', '专业工程类', '展馆结构检测与加固改造', '武汉建工集团股份有限公司', 860.70, 2025, '周琳', '13812340005', '2026-08-18T10:15:00+08:00'],
    ['西北公司', '西安分公司', '西安丝路国际会展中心（演示）', '陕西省', '西安市', '战略资源', '设备供应类', '会展暖通设备成套供应', '陕西鼓风机（集团）有限公司', 2380.00, 2026, '马超', '13812340006', '2026-08-11T09:45:00+08:00'],
    ['华东公司', '青岛分公司', '青岛国际会议中心（演示）', '山东省', '青岛市', '稀缺资源', '机电安装类', '会议中心机电改造与调试', '青建集团股份公司', 1960.20, 2025, '孙芳', '13812340007', '2026-08-04T15:20:00+08:00'],
    ['华南公司', '厦门分公司', '厦门国际会展中心（演示）', '福建省', '厦门市', '一般资源', '分包服务类', '会展机电安装劳务与调试', '厦门特房建设工程集团有限公司', 720.60, 2025, '林伟', '13812340008', '2026-07-28T13:10:00+08:00'],
    ['西南公司', '重庆分公司', '重庆国际博览中心（演示）', '重庆市', '渝北区', '合格供方', '专业工程类', '展馆消防与机电改造', '重庆建工集团股份有限公司', 1130.80, 2025, '何静', '13812340009', '2026-07-21T10:55:00+08:00'],
    ['华东公司', '苏州分公司', '苏州国际博览中心（演示）', '江苏省', '苏州市', '战略资源', '机电安装类', '会展机电与弱电系统集成', '苏州第一建筑集团有限公司', 2860.00, 2026, '吴昊', '13812340010', '2026-07-15T16:40:00+08:00'],
    ['华北公司', '天津分公司', '天津国家会展中心（演示）', '天津市', '津南区', '稀缺资源', '设备供应类', '会展配电与应急电源设备', '天津安装工程有限公司', 3470.90, 2026, '张磊', '13812340011', '2026-07-08T09:30:00+08:00'],
    ['华中公司', '郑州分公司', '郑州国际会展中心（演示）', '河南省', '郑州市', '一般资源', '分包服务类', '展馆机电维修改造', '河南安装工程有限公司', 640.20, 2025, '刘洋', '13812340012', '2026-07-01T14:05:00+08:00'],
    ['华中公司', '长沙分公司', '长沙国际会展中心（演示）', '湖南省', '长沙市', '合格供方', '专业工程类', '会展幕墙与金属屋面工程', '湖南建工集团有限公司', 1580.40, 2025, '彭敏', '13812340013', '2026-06-24T11:25:00+08:00'],
    ['西南公司', '昆明分公司', '昆明滇池国际会展中心（演示）', '云南省', '昆明市', '一般资源', '机电安装类', '会展机电安装与系统调试', '云南建投安装股份有限公司', 890.70, 2025, '杨帆', '13812340014', '2026-06-17T15:50:00+08:00'],
    ['华东公司', '合肥分公司', '合肥滨湖国际会展中心（演示）', '安徽省', '合肥市', '合格供方', '设备供应类', '会展空调与通风设备供应', '安徽建工集团股份有限公司', 1240.30, 2025, '徐亮', '13812340015', '2026-06-10T10:40:00+08:00'],
    ['华东公司', '宁波分公司', '宁波国际会议中心（演示）', '浙江省', '宁波市', '稀缺资源', '机电安装类', '会议中心机电总承包', '宁波建工工程集团有限公司', 3180.60, 2026, '郑凯', '13812340016', '2026-06-03T16:15:00+08:00'],
    ['华东公司', '无锡分公司', '无锡太湖国际博览中心（演示）', '江苏省', '无锡市', '一般资源', '专业工程类', '展馆结构加固与改造', '无锡市建设工程集团有限公司', 760.10, 2025, '谢军', '13812340017', '2026-05-27T09:05:00+08:00'],
    ['华南公司', '佛山分公司', '佛山潭洲国际会展中心（演示）', '广东省', '佛山市', '合格供方', '分包服务类', '会展机电劳务与调试配合', '佛山建工集团有限公司', 580.90, 2025, '罗静', '13812340018', '2026-05-20T13:35:00+08:00'],
    ['华南公司', '珠海分公司', '珠海国际会展中心（演示）', '广东省', '珠海市', '战略资源', '机电安装类', '会展机电与智能化工程', '珠海建工集团有限公司', 2690.50, 2026, '黄婷', '13812340019', '2026-05-13T11:00:00+08:00'],
    ['华东公司', '济南分公司', '济南山东国际会展中心（演示）', '山东省', '济南市', '稀缺资源', '设备供应类', '会展暖通与配电设备供应', '山东省工业设备安装集团有限公司', 2080.00, 2026, '高翔', '13812340020', '2026-05-06T15:30:00+08:00']
  ];

  const meetingResourceRecords = meetingResourceRows.map(function (row, i) {
    const fields = {};
    resourceKeys.forEach(function (key, index) { fields[key] = row[index]; });
    return makeRecord('REC-ME-RES-' + String(i + 1).padStart(4, '0'), fields, row[13]);
  });

  const expertKeys = ['expertName', 'expertPosition', 'professionalTitle', 'expertCategory', 'domainTags', 'unitLevel2', 'contactPhone'];
  const expertRows = [
    ['张明远', '技术总工', '正高级', '技术类', ['洁净工程', '机电', '数据中心'], '华东公司', '13800008001', '2026-09-12T09:20:00+08:00'],
    ['李慧', '造价专家', '高级', '商务类', ['机电', '成本指标', '数据中心'], '西南公司', '13900002212', '2026-08-27T14:10:00+08:00'],
    ['王建国', '项目经理', '高级', '管理类', ['数据中心', '机电安装', '海外项目'], '海外公司', '13700006634', '2026-08-16T10:00:00+08:00'],
    ['陈晓峰', '设计专家', '正高级', '技术类', ['暖通', '供配电', '节能'], '华南公司', '13600009091', '2026-07-30T15:35:00+08:00']
  ];

  const dcExpertRecords = expertRows.map(function (row, i) {
    const fields = {};
    expertKeys.forEach(function (key, index) { fields[key] = row[index]; });
    return makeRecord('REC-DC-EXP-' + String(i + 1).padStart(4, '0'), fields, row[7]);
  });

  const priceKeys = ['costItemCategory', 'featureDescription', 'subcontractMode', 'employerSuppliedMaterial', 'indicativeCostPrice', 'measurementUnit', 'taxStatus', 'priceSource', 'priceDate', 'effectiveFrom', 'effectiveTo'];
  const priceRows = [
    ['高低压配电柜', '含安装、调试及成套供货', '专业分包', '否', 12800.00, '元/台', '含税', '2026年数据中心机电指导价', '2026-07-01', '2026-07-01', '2026-12-31', '2026-09-06T10:30:00+08:00'],
    ['离心式冷水机组', '制冷量1200RT，含机房安装', '包工包料', '否', 980000.00, '元/台', '含税', '厂家询价', '2026-03-15', '2026-03-15', '2026-09-30', '2026-08-18T09:15:00+08:00'],
    ['机房精密空调', '风冷型，含安装调试', '专业分包', '否', 86000.00, '元/台', '含税', '区域集采价', '2026-08-01', '2026-08-01', '2027-01-31', '2026-08-09T16:42:00+08:00'],
    ['UPS电源', '500kVA，模块化', '设备供应', '是', 315000.00, '元/套', '含税', '待核验', null, null, null, '2026-07-18T11:05:00+08:00'],
    ['桥架及母线', '含支吊架及安装', '清包工', '是', 320.00, '元/米', '不含税', '2026年华东区域指导价', '2026-06-30', '2026-06-30', '2026-12-31', '2026-07-02T13:20:00+08:00']
  ];

  const dcPriceRecords = priceRows.map(function (row, i) {
    const fields = {};
    priceKeys.forEach(function (key, index) { fields[key] = row[index]; });
    return makeRecord('REC-DC-PRI-' + String(i + 1).padStart(4, '0'), fields, row[11]);
  });

  const newEnergyPriceRows = [
    ['光伏组件', '单晶硅双面组件 580Wp', '设备供应', '是', 0.78, '元/W', '含税', '2026年集团集采价', '2026-06-30', '2026-06-30', '2026-12-31', '2026-09-01T10:00:00+08:00'],
    ['陆上风电塔筒', '120m钢制塔筒，含运输', '专业分包', '否', 8600.00, '元/吨', '含税', '区域询价', '2026-05-15', '2026-05-15', '2026-11-30', '2026-08-21T15:18:00+08:00'],
    ['储能系统', '2h磷酸铁锂储能系统', '设备供应', '是', 1.12, '元/Wh', '含税', '待核验', null, null, null, '2026-08-05T09:45:00+08:00'],
    ['升压站安装', '110kV升压站电气安装', '专业分包', '否', 1850000.00, '元/座', '含税', '2026年新能源指导价', '2026-04-01', '2026-04-01', '2026-09-30', '2026-07-15T14:30:00+08:00'],
    ['风电基础施工', '陆上风机基础', '清包工', '是', 980.00, '元/m³', '不含税', '2026年区域指导价', '2026-03-10', '2026-03-10', '2026-12-31', '2026-06-28T11:12:00+08:00']
  ];

  const newEnergyPriceRecords = newEnergyPriceRows.map(function (row, i) {
    const fields = {};
    priceKeys.forEach(function (key, index) { fields[key] = row[index]; });
    return makeRecord('REC-NE-PRI-' + String(i + 1).padStart(4, '0'), fields, row[11]);
  });

  const strategyKeys = ['category', 'subject', 'planningCategory', 'applicableStage', 'keywords', 'contentSummary', 'source'];
  const strategyRows = [
    ['数据中心', '大型数据中心机电总承包策划', '施工策划', '施工准备', ['机电', '总承包', '数据中心'], '核心经验：机电与土建穿插施工、联合调试前置、机房分区移交；演示内容仅供页面展示。', '局工程管理部', '2026-08-22T09:40:00+08:00'],
    ['数据中心', '模块化机房快速建造方案', '技术策划', '施工阶段', ['模块化', '机房', '工期'], '采用预制模块与装配式机电，缩短机房建设周期；需结合项目条件复核。', '华东公司', '2026-07-19T14:15:00+08:00'],
    ['数据中心', '海外数据中心合规与交付策划', '商务策划', '投标阶段', ['海外', '合规', '交付'], '梳理当地规范、设备认证与交付界面，形成投标阶段风险清单。', '海外公司', '2026-06-30T11:20:00+08:00']
  ];

  const dcStrategyRecords = strategyRows.map(function (row, i) {
    const fields = {};
    strategyKeys.forEach(function (key, index) { fields[key] = row[index]; });
    return makeRecord('REC-DC-STR-' + String(i + 1).padStart(4, '0'), fields, row[7]);
  });

  const knowledgeKeys = ['subject', 'knowledgeType', 'keywords', 'contentSummary', 'source', 'publicationDate'];
  const dcKnowledgeRows = [
    ['数据中心机电安装质量控制要点（演示）', '技术方案', ['机电', '质量', '数据中心'], '围绕机房机电安装的深化设计、支吊架、接地与联合调试提出质量控制要点，以附件原文为准。', '局科技质量部', '2026-05-20', '2026-09-15T13:20:00+08:00'],
    ['数据中心制冷系统节能改造案例（演示）', '案例', ['制冷', '节能', '改造'], '既有数据中心冷源与末端改造案例，含节能测算口径与实施边界。', '华东公司', '2026-04-11', '2026-08-30T10:10:00+08:00'],
    ['机房供配电系统调试作业指引（演示）', '作业指引', ['供配电', '调试', '机电'], '供配电系统送电前检查、单机调试与系统联调作业步骤。', '安装公司', '2026-03-02', '2026-08-12T16:05:00+08:00'],
    ['数据中心项目交付标准（演示）', '规范标准', ['交付', '验收', '机房'], '项目交付前的机电、消防、智能化验收资料清单与移交标准。', '局工程管理部', '2026-01-15', '2026-07-26T09:50:00+08:00']
  ];

  const dcKnowledgeRecords = dcKnowledgeRows.map(function (row, i) {
    const fields = {};
    knowledgeKeys.forEach(function (key, index) { fields[key] = row[index]; });
    return makeRecord('REC-DC-KNW-' + String(i + 1).padStart(4, '0'), fields, row[6]);
  });

  dcKnowledgeRecords[0].attachments = [
    attachment('ATT-DC-KNW-0001', '数据中心机电安装质量控制要点（演示）.pdf', 'application/pdf', 524288, '1.0', 'active', '2026-09-15T13:20:00+08:00', ['机电', '质量'], 'assets/attachments/dc-mechanical-quality.pdf')
  ];
  dcKnowledgeRecords[2].attachments = [
    attachment('ATT-DC-KNW-0002', '机房供配电系统调试作业指引（演示）.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 312000, '1.1', 'pending_scan', '2026-08-12T16:05:00+08:00', ['供配电', '调试'], null)
  ];

  const templateKeys = ['subject', 'contentCategory', 'contentTags', 'applicableStage', 'keyClauses', 'version'];
  const templateRows = [
    ['数据中心机电总承包合同模板（演示）', '合同文本', ['机电', '总承包', '数据中心'], '施工阶段', '核心条款：承包范围、界面划分、工期节点、调试验收与质保责任。', 'V3.2', '2026-09-05T15:30:00+08:00'],
    ['数据中心设备采购招标文件模板（演示）', '招标文件', ['采购', '招标', '设备'], '投标阶段', '核心条款：技术规格书、评标办法、供货周期与质保要求。', 'V2.0', '2026-08-18T10:00:00+08:00'],
    ['机房移交验收表模板（演示）', '验收表单', ['验收', '机房', '移交'], '竣工阶段', '核心条款：移交条件、资料清单、缺陷整改闭环与签字栏。', 'V1.4', '2026-07-10T14:20:00+08:00']
  ];

  const dcTemplateRecords = templateRows.map(function (row, i) {
    const fields = {};
    templateKeys.forEach(function (key, index) { fields[key] = row[index]; });
    return makeRecord('REC-DC-TPL-' + String(i + 1).padStart(4, '0'), fields, row[6]);
  });

  dcTemplateRecords[0].attachments = [
    attachment('ATT-DC-TPL-0001', '数据中心机电总承包合同模板（演示）.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 286720, '3.2', 'active', '2026-09-05T15:30:00+08:00', ['机电', '总承包'], 'assets/attachments/dc-epc-contract.docx')
  ];

  const healthcareKnowledgeRows = [
    ['洁净手术部工程质量控制要点（演示）', '技术方案', ['洁净工程', '医疗卫生', '机电'], '洁净手术部围护、气流组织、机电安装和系统调试关注点；以经审核的附件原文为准。', '局科技质量部', '2026-06-12', '2026-09-15T13:20:00+08:00'],
    ['医院医用气体系统施工指引（演示）', '作业指引', ['医用气体', '机电', '医院'], '医用气体管道、终端与报警系统的施工与验收要点。', '安装公司', '2026-05-08', '2026-08-27T15:40:00+08:00'],
    ['医院项目机电安装常见问题清单（演示）', '案例', ['机电', '医院', '质量'], '汇总医院项目机电安装常见质量问题与整改建议。', '华东公司', '2026-03-20', '2026-08-03T10:25:00+08:00'],
    ['洁净手术室气流组织设计标准（演示）', '规范标准', ['洁净', '设计', '气流'], '洁净手术室气流组织、换气次数与压差控制的设计要求。', '局设计管理部', '2026-02-14', '2026-07-18T09:35:00+08:00'],
    ['医疗建筑分包价格参考（演示）', '价格参考', ['分包', '价格', '医院'], '医疗建筑机电与洁净工程分包价格参考，使用前需核验时效与口径。', '商务管理部', '2026-01-09', '2026-06-29T16:10:00+08:00']
  ];

  const hcKnowledgeRecords = healthcareKnowledgeRows.map(function (row, i) {
    const fields = {};
    knowledgeKeys.forEach(function (key, index) { fields[key] = row[index]; });
    return makeRecord('REC-HC-KNW-' + String(i + 1).padStart(4, '0'), fields, row[6]);
  });

  hcKnowledgeRecords[0].attachments = [
    attachment('ATT-HC-KNW-0001', '洁净手术部工程质量控制要点（演示）.pdf', 'application/pdf', 524288, '1.0', 'active', '2026-09-15T13:20:00+08:00', ['洁净工程', '医疗卫生'], 'assets/attachments/hc-cleanroom-quality.pdf'),
    attachment('ATT-HC-KNW-0002', '洁净手术部机电做法（演示）.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 198000, '1.0', 'pending_scan', '2026-09-16T09:10:00+08:00', ['机电', '洁净工程'], null),
    attachment('ATT-HC-KNW-0004', '洁净手术部检测报告（演示）.pdf', 'application/pdf', 286000, '0.9', 'scan_failed', '2026-09-17T08:40:00+08:00', ['检测', '洁净工程'], null)
  ];
  hcKnowledgeRecords[1].attachments = [
    attachment('ATT-HC-KNW-0003', '医院医用气体系统施工指引（演示）.pdf', 'application/pdf', 412000, '1.0', 'active', '2026-08-27T15:40:00+08:00', ['医用气体', '医院'], 'assets/attachments/hc-medical-gas.pdf')
  ];

  const DATASETS = {
    'data_center.resource': {
      schema: 'resource',
      datasetVersion: '2026.09.1',
      owner: '王工（演示）',
      publishedAt: '2026-09-20',
      records: dcResourceRecords
    },
    'data_center.expert': {
      schema: 'expert',
      datasetVersion: '2026.08.2',
      owner: '李工（演示）',
      publishedAt: '2026-09-12',
      records: dcExpertRecords
    },
    'data_center.price': {
      schema: 'price',
      datasetVersion: '2026.09.0',
      owner: '赵工（演示）',
      publishedAt: '2026-09-06',
      records: dcPriceRecords
    },
    'data_center.strategy': {
      schema: 'strategy',
      datasetVersion: '2026.08.1',
      owner: '周工（演示）',
      publishedAt: '2026-08-22',
      records: dcStrategyRecords
    },
    'data_center.knowledge': {
      schema: 'knowledge',
      datasetVersion: '2026.09.1',
      owner: '陈工（演示）',
      publishedAt: '2026-09-15',
      records: dcKnowledgeRecords
    },
    'data_center.template': {
      schema: 'template',
      datasetVersion: '2026.09.0',
      owner: '刘工（演示）',
      publishedAt: '2026-09-05',
      records: dcTemplateRecords
    },
    'healthcare.knowledge': {
      schema: 'knowledge',
      datasetVersion: '2026.08.3',
      owner: '孙工（演示）',
      publishedAt: '2026-09-15',
      records: hcKnowledgeRecords
    },
    'new_energy.price': {
      schema: 'price',
      datasetVersion: '2026.08.1',
      owner: '吴工（演示）',
      publishedAt: '2026-09-01',
      records: newEnergyPriceRecords
    },
    'meeting_exhibition.resource': {
      schema: 'resource',
      datasetVersion: '2026.08.0',
      owner: '郑工（演示）',
      publishedAt: '2026-09-14',
      records: meetingResourceRecords
    }
  };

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