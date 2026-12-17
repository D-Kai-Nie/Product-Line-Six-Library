/* =========================================================
   price-tabs.js — 价格库「分包 / 物资」双页签（机场、医疗卫生、
   高科技厂房、商业地产、铁路业务）
   按生产环境价格库对应页签复核：表头字段与查询条件分别维护；
   仅作用于这 5 条产品线的价格库，其余数据集保持原样。
   ========================================================= */
(function (global) {
  'use strict';
  var D = global.ZLT && global.ZLT.data;
  if (!D) return;

  /* 每个页签：heads 为生产列表表头（不含“操作”），queries 为生产查询弹窗字段（不含全局搜索） */
  var TAB_DATA = {"airport.price":{"SUBCONTRACT":{"heads":["主要区域","覆盖省份","市区","所属分公司","项目名称","专业名称","分部分项工程名称","项目特征","工作内容","开标时间","工程量","单位","中标单位","联系人","电话","备注"],"queries":[{"label":"主要区域","type":"下拉","options":[{"value":"北京市","label":"北京市"},{"value":"上海市","label":"上海市"},{"value":"江苏省","label":"江苏省"},{"value":"安徽省","label":"安徽省"},{"value":"甘肃省","label":"甘肃省"},{"value":"湖南省","label":"湖南省"},{"value":"山西省","label":"山西省"},{"value":"青海省","label":"青海省"},{"value":"山东省","label":"山东省"},{"value":"新疆维吾尔自治区","label":"新疆维吾尔自治区"},{"value":"陕西省","label":"陕西省"},{"value":"内蒙古自治区","label":"内蒙古自治区"}]},{"label":"覆盖省份","type":"文本","options":[]},{"label":"市区","type":"文本","options":[]},{"label":"所属分公司","type":"文本","options":[]},{"label":"项目名称","type":"文本","options":[]},{"label":"专业名称","type":"文本","options":[]},{"label":"分部分项工程名称","type":"文本","options":[]},{"label":"项目特征","type":"文本","options":[]},{"label":"工作内容","type":"文本","options":[]}]},"MATERIAL":{"heads":["主要区域","覆盖省份","市区","所属分公司","项目名称","材料分类","物资名称","规格型号","单位","数量","中标单位","联系人","电话","备注"],"queries":[{"label":"主要区域","type":"下拉","options":[{"value":"北京市","label":"北京市"},{"value":"上海市","label":"上海市"},{"value":"江苏省","label":"江苏省"},{"value":"安徽省","label":"安徽省"},{"value":"甘肃省","label":"甘肃省"},{"value":"湖南省","label":"湖南省"},{"value":"山西省","label":"山西省"},{"value":"青海省","label":"青海省"},{"value":"山东省","label":"山东省"},{"value":"新疆维吾尔自治区","label":"新疆维吾尔自治区"},{"value":"陕西省","label":"陕西省"},{"value":"内蒙古自治区","label":"内蒙古自治区"}]},{"label":"覆盖省份","type":"文本","options":[]},{"label":"市区","type":"文本","options":[]},{"label":"所属分公司","type":"二级单位","options":[]},{"label":"项目名称","type":"文本","options":[]},{"label":"材料分类","type":"文本","options":[]},{"label":"物资名称","type":"文本","options":[]},{"label":"规格型号","type":"文本","options":[]},{"label":"单位","type":"文本","options":[]},{"label":"数量","type":"文本","options":[]},{"label":"中标单位","type":"文本","options":[]},{"label":"联系人","type":"文本","options":[]},{"label":"电话","type":"文本","options":[]},{"label":"备注","type":"文本","options":[]}]}},"healthcare.price":{"SUBCONTRACT":{"heads":["大类","专业工程类别","清单分类","分部名称","分项名称","项目特征","工作内容","计算规则","甲供材","备注","单位"],"queries":[{"label":"大类","type":"下拉","options":[{"value":"安装工程","label":"安装工程"},{"value":"土建工程","label":"土建工程"},{"value":"装饰工程","label":"装饰工程"}]},{"label":"专业工程类别","type":"文本","options":[]},{"label":"清单分类","type":"下拉","options":[{"value":"安装配套工程","label":"安装配套工程"},{"value":"保温工程","label":"保温工程"},{"value":"变形缝工程","label":"变形缝工程"},{"value":"标识标牌及道路画线","label":"标识标牌及道路画线"},{"value":"成品烟道及风帽","label":"成品烟道及风帽"},{"value":"地基基础与边坡支护","label":"地基基础与边坡支护"},{"value":"电气工程","label":"电气工程"},{"value":"二次结构及粗装修工程","label":"二次结构及粗装修工程"},{"value":"防水工程","label":"防水工程"},{"value":"给排水及采暖工程","label":"给排水及采暖工程"},{"value":"更新改造","label":"更新改造"},{"value":"机械租赁","label":"机械租赁"},{"value":"计日工","label":"计日工"},{"value":"降水工程","label":"降水工程"},{"value":"脚手架专业工程","label":"脚手架专业工程"},{"value":"精装修工程","label":"精装修工程"},{"value":"临建工程","label":"临建工程"},{"value":"临水临电工程","label":"临水临电工程"},{"value":"门窗工程","label":"门窗工程"},{"value":"木结构工程","label":"木结构工程"},{"value":"幕墙工程","label":"幕墙工程"},{"value":"轻质混凝土专业工程","label":"轻质混凝土专业工程"},{"value":"人防工程","label":"人防工程"},{"value":"室外安装工程","label":"室外安装工程"},{"value":"通风空调工程","label":"通风空调工程"},{"value":"土石方工程","label":"土石方工程"},{"value":"外墙工程","label":"外墙工程"},{"value":"屋面工程","label":"屋面工程"},{"value":"消防工程","label":"消防工程"},{"value":"修缮加固及拆除","label":"修缮加固及拆除"},{"value":"预应力工程","label":"预应力工程"},{"value":"园林绿化","label":"园林绿化"},{"value":"园林园建","label":"园林园建"},{"value":"智能化工程","label":"智能化工程"},{"value":"主体结构工程","label":"主体结构工程"},{"value":"专业地坪工程","label":"专业地坪工程"},{"value":"桩基工程","label":"桩基工程"},{"value":"装配式建筑工程","label":"装配式建筑工程"},{"value":"装饰工程","label":"装饰工程"}]},{"label":"分部名称","type":"文本","options":[]},{"label":"分项名称","type":"文本","options":[]},{"label":"项目特征","type":"文本","options":[]},{"label":"工作内容","type":"文本","options":[]},{"label":"计算规则","type":"文本","options":[]},{"label":"甲供材","type":"文本","options":[]},{"label":"备注","type":"文本","options":[]},{"label":"单位","type":"文本","options":[]}]},"MATERIAL":{"heads":["二级单位","三级单位","项目部","材料类型","物资品类","物资名称","规格型号","计量方式","供应商名称"],"queries":[{"label":"二级单位","type":"二级单位","options":[]},{"label":"三级单位","type":"文本","options":[]},{"label":"项目部","type":"文本","options":[]},{"label":"材料类型","type":"下拉","options":[{"value":"安装装饰材料","label":"安装装饰材料"},{"value":"土建材料","label":"土建材料"},{"value":"装饰材料","label":"装饰材料"},{"value":"其他","label":"其他"}]},{"label":"物资品类","type":"文本","options":[]},{"label":"物资名称","type":"文本","options":[]},{"label":"规格型号","type":"文本","options":[]},{"label":"计量方式","type":"文本","options":[]},{"label":"供应商名称","type":"文本","options":[]}]}},"high_tech_plant.price":{"SUBCONTRACT":{"heads":["二级单位","三级单位","项目名称","项目所在地","清单分类","分部名称","分项名称","项目特征","工作内容","计算规则","甲供材","单位","所属区域","备注"],"queries":[{"label":"二级单位","type":"二级单位","options":[]},{"label":"三级单位","type":"文本","options":[]},{"label":"项目名称","type":"文本","options":[]},{"label":"项目所在地","type":"文本","options":[]},{"label":"清单分类","type":"文本","options":[]},{"label":"分部名称","type":"文本","options":[]},{"label":"分项名称","type":"文本","options":[]},{"label":"项目特征","type":"文本","options":[]},{"label":"工作内容","type":"文本","options":[]},{"label":"计算规则","type":"文本","options":[]},{"label":"甲供材","type":"文本","options":[]},{"label":"单位","type":"文本","options":[]},{"label":"所属区域","type":"下拉","options":[{"value":"东北区域","label":"东北区域"},{"value":"华东区域","label":"华东区域"},{"value":"华北区域","label":"华北区域"},{"value":"华中区域","label":"华中区域"},{"value":"西北区域","label":"西北区域"},{"value":"西南区域","label":"西南区域"}]}]},"MATERIAL":{"heads":["二级单位","三级单位","项目名称","项目所在地","材料设备名称","规格型号","品牌","单位","所属区域","备注"],"queries":[{"label":"二级单位","type":"二级单位","options":[]},{"label":"三级单位","type":"文本","options":[]},{"label":"项目名称","type":"文本","options":[]},{"label":"材料设备名称","type":"文本","options":[]},{"label":"规格型号","type":"文本","options":[]},{"label":"品牌","type":"文本","options":[]},{"label":"单位","type":"文本","options":[]},{"label":"所属区域","type":"下拉","options":[{"value":"东北区域","label":"东北区域"},{"value":"华东区域","label":"华东区域"},{"value":"华北区域","label":"华北区域"},{"value":"华中区域","label":"华中区域"},{"value":"西北区域","label":"西北区域"},{"value":"西南区域","label":"西南区域"}]},{"label":"备注","type":"文本","options":[]}]}},"commercial_real_estate.price":{"SUBCONTRACT":{"heads":["二级单位","三级单位","项目名称","清单分类","分部名称","分项名称","项目特征","工作内容","计算规则","甲供材","单位","备注"],"queries":[{"label":"二级单位","type":"二级单位","options":[]},{"label":"三级单位","type":"文本","options":[]},{"label":"项目名称","type":"文本","options":[]},{"label":"清单分类","type":"文本","options":[]},{"label":"分部名称","type":"文本","options":[]},{"label":"分项名称","type":"文本","options":[]},{"label":"项目特征","type":"文本","options":[]},{"label":"工作内容","type":"文本","options":[]},{"label":"计算规则","type":"文本","options":[]},{"label":"甲供材","type":"文本","options":[]},{"label":"单位","type":"文本","options":[]},{"label":"备注","type":"文本","options":[]}]},"MATERIAL":{"heads":["二级单位","三级单位","项目名称","物资设备分项","物资品类","费用项名称","规格型号","品牌","单位","租赁时间","租赁数量","备注"],"queries":[{"label":"二级单位","type":"二级单位","options":[]},{"label":"三级单位","type":"文本","options":[]},{"label":"项目名称","type":"文本","options":[]},{"label":"物资设备分项","type":"文本","options":[]},{"label":"物资品类","type":"文本","options":[]},{"label":"费用项名称","type":"文本","options":[]},{"label":"规格型号","type":"文本","options":[]},{"label":"品牌","type":"文本","options":[]},{"label":"单位","type":"文本","options":[]},{"label":"租赁时间","type":"文本","options":[]},{"label":"租赁数量","type":"文本","options":[]},{"label":"备注","type":"文本","options":[]}]}},"railway.price":{"SUBCONTRACT":{"heads":["清单编码","清单分类","分部名称","分项名称","工作内容","计算规则","甲供材","备注","单位"],"queries":[{"label":"清单编码","type":"文本","options":[]},{"label":"清单分类","type":"文本","options":[]},{"label":"分部名称","type":"文本","options":[]},{"label":"分项名称","type":"文本","options":[]},{"label":"工作内容","type":"文本","options":[]},{"label":"计算规则","type":"文本","options":[]},{"label":"甲供材","type":"文本","options":[]},{"label":"备注","type":"文本","options":[]},{"label":"单位","type":"文本","options":[]}]},"MATERIAL":{"heads":["物资名称","规格型号","单位","备注"],"queries":[{"label":"物资名称","type":"文本","options":[]},{"label":"规格型号","type":"文本","options":[]},{"label":"单位","type":"文本","options":[]},{"label":"备注","type":"文本","options":[]}]}}};

  var LINE_META = {
    'airport.price': { id: 'airport', prefix: 'REC-AP-PRI-', unitName: '不含税单价' },
    'healthcare.price': { id: 'healthcare', prefix: 'REC-HC-PRI-', unitName: '综合单价（山东）' },
    'high_tech_plant.price': { id: 'high_tech_plant', prefix: 'REC-HP-PRI-', unitName: '综合单价（不含税）' },
    'commercial_real_estate.price': { id: 'commercial_real_estate', prefix: 'REC-CR-PRI-', unitName: '综合单价（山东）' },
    'railway.price': { id: 'railway', prefix: 'REC-RW-PRI-', unitName: '综合单价（华北区域）' }
  };

  var UNITS = ['一公司', '二公司', '四公司', '总承包公司', '城市运营公司', '海外公司', '华东公司', '华南公司', '西南公司'];
  var UNIT_OPTS = UNITS.map(function (v) { return { value: v, label: v }; });
  var UNIT3 = ['第一分公司', '第二分公司', '第三分公司', '安装分公司', '基础设施分公司', '装饰分公司', '华南分公司', '华北分公司'];
  var PROVINCES = ['四川省', '广东省', '上海市', '浙江省', '贵州省', '重庆市', '海南省', '江苏省', '云南省', '陕西省', '安徽省', '辽宁省', '北京市', '山东省', '河南省', '湖北省', '湖南省', '福建省'];
  var CITIES = ['成都市', '深圳市', '浦东新区', '杭州市', '贵阳市', '渝北区', '海口市', '南京市', '昆明市', '西安市', '合肥市', '沈阳市', '朝阳区', '济南市', '郑州市', '武汉市', '长沙市', '福州市'];
  var NAMES = ['张明远', '李慧敏', '王建国', '陈晓峰', '刘志强', '赵文博', '孙立新', '周海涛', '吴晓东', '郑凯文', '马思远', '胡雪梅', '林志远', '何俊杰', '高文静', '罗建华', '谢明哲', '韩晓峰', '唐国强', '冯思雨'];
  var SPECIALTIES = ['土建工程', '装饰装修工程', '机电安装工程', '消防工程', '幕墙工程', '智能化工程', '园林绿化工程', '钢结构工程', '防水工程', '暖通空调工程', '给排水工程', '电气工程'];
  var SUB_ITEMS = ['主体结构工程', '地基基础工程', '二次结构工程', '屋面工程', '外墙装饰工程', '室内精装修工程', '给排水安装工程', '电气安装工程', '通风空调工程', '消防喷淋工程', '幕墙安装工程', '智能化弱电工程', '电梯安装工程', '室外管网工程', '园林景观工程'];
  var ITEMS = ['钢筋工程', '模板工程', '混凝土工程', '砌体工程', '抹灰工程', '涂饰工程', '吊顶工程', '地面工程', '门窗工程', '给水管道安装', '电缆敷设', '风管制作安装', '喷淋管道安装', '幕墙龙骨安装', '防水卷材铺贴'];
  var SPECIALTY_CATEGORIES = ['专业分包', '劳务分包', '安装专业', '装饰专业', '市政配套', '智能化专业', '钢结构专业', '幕墙专业'];
  var LIST_CATEGORIES = ['主体结构工程', '地基基础工程', '装饰装修工程', '机电安装工程', '消防工程', '幕墙工程', '屋面工程', '防水工程', '保温工程', '门窗工程', '钢结构工程', '智能化工程', '园林绿化工程', '市政配套工程'];
  var SECTIONS = ['地基与基础', '主体结构', '建筑装饰装修', '建筑屋面', '建筑给水排水及供暖', '通风与空调', '建筑电气', '智能建筑', '建筑节能', '电梯', '室外工程'];
  var FEATURES = ['含深化设计、材料供应、安装调试及验收配合（演示）', '按施工图及现行规范完成施工，含辅材、损耗与成品保护（演示）', '包含施工准备、测量放线、工序交接与专项验收（演示）', '综合单价包含人工、机械、辅材及现场管理配合费用（演示）', '按项目实际工况调整，包含多次转运及夜间施工配合（演示）', '含样板制作、材料报验、检测试验及资料整理（演示）'];
  var WORK_CONTENT = ['含材料运输、安装施工、成品保护及现场清理（演示）', '含深化设计、构件加工、现场安装与调试配合（演示）', '含基层处理、主材安装、收口打胶及验收整改（演示）', '含设备就位、管线接驳、单机调试与联动试运行（演示）', '含施工放线、工序交接、隐蔽验收及资料归档（演示）'];
  var CALC_RULES = ['按设计图示尺寸以工程量计算（演示）', '按清单计量单位以实际完成工程量计算（演示）', '按建筑面积或延长米综合计算（演示）', '按合同约定的计量规则据实结算（演示）'];
  var REMARKS = ['已纳入产品线六库并完成二级单位复核（演示）', '信息来源于项目填报，使用前请复核（演示）', '按项目实际签约口径测算（演示）', '用于方案比选，不替代正式签约价（演示）', '数据经区域汇总整理，供成本测算参考（演示）'];
  var SPECS = ['DN100×3.0', 'C30', 'Φ25×2.5', '2000×1200×50', 'M12×80', 'ZR-YJV-4×25+1×16', '80型', 'II级', '600×600', '1500×800×32', 'Q355B', '0.8mm厚'];
  var MEASURE_UNITS = ['m', '㎡', 'm³', 't', '台', '套', '个', '根', '樘', '项', '块', '组'];
  var MEASURE_METHODS = ['按米计量', '按面积计量', '按体积计量', '按重量计量', '按台计量', '按套计量', '按实计量'];
  var MATERIAL_VARIETIES = ['钢材', '管材', '电缆', '设备', '板材', '涂料', '门窗', '五金', '保温材料', '防水材料'];
  var BRANDS = ['中建科工', '海尔', '格力', '西门子', '施耐德', '三棵树', '东方雨虹', '北新建材', '正泰', 'ABB', '远大', '亚士'];
  var MATERIAL_DEVICE_ITEMS = ['幕墙工程', '机电安装', '精装修工程', '消防工程', '电梯工程', '智能化工程', '暖通工程', '给排水工程'];
  var FEE_ITEMS = ['材料费', '设备费', '租赁费', '安装费', '运输费', '调试费'];
  var LEASE_DURATIONS = ['3个月', '6个月', '12个月', '18个月', '24个月', '按项目工期'];
  var SUPPLIERS = ['中建八局第一建设有限公司', '华东建筑安装工程有限公司', '城市建设集团有限公司', '中南机电安装工程有限公司', '北方建材供应有限公司', '华东装饰工程有限公司', '西南建设工程有限公司', '华南幕墙科技有限公司', '中建科工集团有限公司', '国泰设备租赁有限公司'];
  var PRICE_SOURCES = ['集团集采指导价（演示）', '区域市场询价（演示）', '历史结算价（演示）', '项目填报（演示）'];
  var TAX_OPTIONS = [{ value: '含税', label: '含税' }, { value: '不含税', label: '不含税' }, { value: '不适用', label: '不适用' }];

  var LINE_POOLS = {
    airport: {
      projects: ['航站楼扩建工程', '飞行区场道工程', '助航灯光工程', '航站楼机电安装工程', '旅客登机桥工程', '机场货运区工程', '空管配套工程', '停机坪道面工程', '航站区综合管网工程'],
      materials: ['幕墙铝板', '钢结构网架', '电缆桥架', '离心风机', '给水管道', '消防喷淋头', '空调机组', '低压配电柜', '登机桥液压系统', '屋面防水卷材']
    },
    healthcare: {
      projects: ['三甲医院综合楼工程', '洁净手术部工程', '住院楼机电安装工程', '医技楼装饰工程', '医院医用气体工程', '门诊综合楼工程', '传染病楼改扩建工程', '医院智能化工程', '消毒供应中心工程'],
      materials: ['医用洁净板', '手术室净化机组', '医用气体管道', 'PVC地板', '配电箱', '消防报警主机', '不锈钢给水管', '空调风管', '医用隔帘轨道', '洁净灯具']
    },
    high_tech_plant: {
      projects: ['半导体厂房工程', '液晶面板厂房工程', '新能源电池厂房工程', '精密制造车间工程', '电子洁净厂房工程', '医药GMP厂房工程', '智能仓储厂房工程', '数据中心机房工程', '高端装备制造基地'],
      materials: ['高效过滤器', '彩钢板', '环氧地坪', '洁净灯具', 'FFU风机过滤单元', '铝合金风管', '工艺管道', '母线槽', '自动化控制柜', '高架地板']
    },
    commercial_real_estate: {
      projects: ['商业综合体工程', '购物中心机电工程', '甲级写字楼工程', '酒店精装修工程', '商业街区改造工程', '城市综合体幕墙工程', '商业裙房工程', '地下商业空间工程', '公寓精装修工程'],
      materials: ['幕墙玻璃', '中央空调机组', '电梯设备', '石材幕墙', '不锈钢栏杆', 'LED灯具', '消防喷淋管', '通风管道', '铝单板', '地坪材料']
    },
    railway: {
      projects: ['高速铁路站房工程', '铁路枢纽改造工程', '铁路站前广场工程', '动车运用所工程', '铁路货运站工程', '铁路客运专线工程', '铁路站房机电工程', '铁路综合交通枢纽'],
      materials: ['钢轨扣件', '桥梁支座', '防水卷材', '接触网线材', '站房钢结构', '电缆桥架', '站台石材', '声屏障板', '道砟', '铁路信号电缆']
    }
  };

  var FIELD_META = {
    '主要区域': { code: 'belongArea', type: 'string', width: 110, group: '项目与区域' },
    '覆盖省份': { code: 'province', type: 'string', width: 100, group: '项目与区域' },
    '市区': { code: 'cityDistrict', type: 'string', width: 90, group: '项目与区域' },
    '所属分公司': { code: 'branchCompany', type: 'string', width: 130, group: '项目与区域' },
    '项目名称': { code: 'projectName', type: 'string', width: 210, group: '项目与区域' },
    '专业名称': { code: 'specialtyName', type: 'string', width: 140, group: '专业与清单' },
    '分部分项工程名称': { code: 'itemName', type: 'string', width: 200, group: '专业与清单' },
    '项目特征': { code: 'featureDescription', type: 'text', width: 280, group: '专业与清单' },
    '工作内容': { code: 'workContent', type: 'text', width: 260, group: '专业与清单' },
    '开标时间': { code: 'bidOpenDate', type: 'date', width: 110, group: '开标与补充' },
    '工程量': { code: 'workQuantity', type: 'string', width: 100, group: '数量与单位' },
    '单位': { code: 'measurementUnit', type: 'string', width: 80, group: '数量与单位' },
    '中标单位': { code: 'supplierName', type: 'string', width: 190, group: '单位与联系' },
    '联系人': { code: 'contactName', type: 'string', width: 90, group: '单位与联系' },
    '电话': { code: 'contactPhone', type: 'string', width: 120, group: '单位与联系', maskRule: 'phone' },
    '备注': { code: 'remark', type: 'string', width: 180, group: '补充信息' },
    '材料分类': { code: 'materialCategory', type: 'string', width: 140, group: '专业与清单' },
    '物资名称': { code: 'materialName', type: 'string', width: 170, group: '专业与清单' },
    '规格型号': { code: 'specModel', type: 'string', width: 170, group: '规格与品牌' },
    '数量': { code: 'quantity', type: 'string', width: 90, group: '数量与单位' },
    '大类': { code: 'majorCategory', type: 'string', width: 110, group: '专业与清单' },
    '专业工程类别': { code: 'specialtyCategory', type: 'string', width: 150, group: '专业与清单' },
    '清单分类': { code: 'listCategory', type: 'string', width: 160, group: '专业与清单' },
    '分部名称': { code: 'sectionName', type: 'string', width: 130, group: '专业与清单' },
    '分项名称': { code: 'itemName', type: 'string', width: 150, group: '专业与清单' },
    '计算规则': { code: 'calculationRule', type: 'text', width: 220, group: '专业与清单' },
    '甲供材': { code: 'isOurSupply', type: 'string', width: 80, group: '数量与单位' },
    '二级单位': { code: 'unitLevel2', type: 'string', width: 110, group: '项目与区域' },
    '三级单位': { code: 'unitLevel3', type: 'string', width: 120, group: '项目与区域' },
    '项目部': { code: 'projectDept', type: 'string', width: 190, group: '项目与区域' },
    '材料类型': { code: 'materialType', type: 'string', width: 120, group: '专业与清单' },
    '物资品类': { code: 'materialVariety', type: 'string', width: 120, group: '专业与清单' },
    '计量方式': { code: 'measurementUnit', type: 'string', width: 100, group: '数量与单位' },
    '供应商名称': { code: 'supplierName', type: 'string', width: 190, group: '单位与联系' },
    '项目所在地': { code: 'projectLocation', type: 'string', width: 150, group: '项目与区域' },
    '所属区域': { code: 'region', type: 'string', width: 110, group: '项目与区域' },
    '材料设备名称': { code: 'materialDeviceName', type: 'string', width: 190, group: '专业与清单' },
    '品牌': { code: 'brand', type: 'string', width: 100, group: '规格与品牌' },
    '物资设备分项': { code: 'materialDeviceItem', type: 'string', width: 150, group: '专业与清单' },
    '费用项名称': { code: 'feeItemName', type: 'string', width: 130, group: '费用与租赁' },
    '租赁时间': { code: 'leaseDuration', type: 'string', width: 100, group: '费用与租赁' },
    '租赁数量': { code: 'leaseQuantity', type: 'string', width: 90, group: '数量与单位' },
    '清单编码': { code: 'listCode', type: 'string', width: 140, group: '专业与清单' }
  };

  var CODE_OVERRIDES = {
    'healthcare.price|SUBCONTRACT|专业工程类别': 'costItemCategory',
    'healthcare.price|MATERIAL|物资名称': 'costItemCategory',
    'railway.price|SUBCONTRACT|分项名称': 'costItemCategory',
    'railway.price|MATERIAL|物资名称': 'costItemCategory'
  };

  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function uniqueOpts(list) {
    var seen = {};
    var out = [];
    (list || []).forEach(function (opt) {
      var value = opt && opt.value != null ? String(opt.value) : '';
      if (!value || seen[value]) return;
      seen[value] = true;
      out.push({ value: value, label: String(opt.label != null ? opt.label : value) });
    });
    return out;
  }

  function buildSchema(key, tabId, tabData) {
    var meta = LINE_META[key];
    var queryByLabel = {};
    (tabData.queries || []).forEach(function (q, idx) {
      if (!queryByLabel[q.label]) queryByLabel[q.label] = { q: q, order: idx };
    });
    var schema = [];
    var usedCodes = {};
    tabData.heads.forEach(function (label) {
      var def = FIELD_META[label] || { code: 'extField', type: 'string', width: 140, group: '其他信息' };
      var code = CODE_OVERRIDES[key + '|' + tabId + '|' + label] || def.code;
      if (usedCodes[code]) code = code + '_' + (schema.length + 1);
      usedCodes[code] = true;
      var hit = queryByLabel[label];
      var type = def.type || 'string';
      var field = {
        code: code,
        name: label,
        type: type,
        widget: type === 'text' ? 'textarea' : (type === 'enum' ? 'select' : (type === 'date' ? 'date' : 'text')),
        required: false,
        nullable: true,
        queryable: false,
        keywordSearchable: true,
        listVisible: true,
        detailVisible: true,
        sortable: false,
        width: def.width || 140,
        group: def.group || '基础信息',
        maskRule: def.maskRule || 'none',
        unit: null,
        precision: null,
        options: null,
        editable: true,
        listPriority: 'normal',
        placeholder: (type === 'text' || type === 'string') ? ('请输入' + label) : '',
        queryMode: 'text'
      };
      if (hit) {
        var q = hit.q;
        field.queryable = true;
        field.queryOrder = hit.order;
        field.queryLabel = label;
        if (q.type === '下拉') {
          var opts = uniqueOpts(q.options || []);
          field.type = 'enum';
          field.widget = 'select';
          field.options = opts;
          field.queryMode = 'enum';
          field.queryOptions = opts;
        } else if (q.type === '二级单位') {
          field.type = 'enum';
          field.widget = 'select';
          field.options = UNIT_OPTS.slice();
          field.queryMode = 'enum';
          field.queryOptions = UNIT_OPTS.slice();
        } else if (q.type === '文本域') {
          field.type = 'text';
          field.widget = 'textarea';
          field.queryMode = 'text';
        } else if (q.type === '日期') {
          field.type = 'date';
          field.widget = 'date';
          field.queryMode = 'range';
          field.singleInput = true;
        } else {
          field.queryMode = 'text';
        }
      }
      schema.push(field);
    });
    // 原型价格库治理字段：不进入默认表头，保留在列设置、详情与编辑中
    schema.push(
      { code: 'indicativeCostPrice', name: meta.unitName, type: 'decimal', widget: 'number', required: false, nullable: true, queryable: false, keywordSearchable: false, listVisible: false, detailVisible: true, sortable: false, width: 120, group: '价格与口径', maskRule: 'hidden', unit: '元', precision: 2, options: null, editable: true, listPriority: 'normal', placeholder: '请输入参考单价' },
      { code: 'effectiveFrom', name: '适用开始日', type: 'date', widget: 'date', required: false, nullable: true, queryable: false, keywordSearchable: false, listVisible: false, detailVisible: true, sortable: false, width: 112, group: '来源与时效', maskRule: 'none', unit: null, precision: null, options: null, editable: true, listPriority: 'normal', placeholder: '' },
      { code: 'effectiveTo', name: '适用结束日', type: 'date', widget: 'date', required: false, nullable: true, queryable: false, keywordSearchable: false, listVisible: false, detailVisible: true, sortable: false, width: 112, group: '来源与时效', maskRule: 'none', unit: null, precision: null, options: null, editable: true, listPriority: 'normal', placeholder: '' },
      { code: 'taxStatus', name: '税口径', type: 'enum', widget: 'select', required: false, nullable: true, queryable: false, keywordSearchable: false, listVisible: false, detailVisible: true, sortable: false, width: 84, group: '价格与口径', maskRule: 'none', unit: null, precision: null, options: TAX_OPTIONS.slice(), editable: true, listPriority: 'normal', placeholder: '' },
      { code: 'priceSource', name: '价格来源', type: 'string', widget: 'text', required: false, nullable: true, queryable: false, keywordSearchable: false, listVisible: false, detailVisible: true, sortable: false, width: 170, group: '来源与时效', maskRule: 'none', unit: null, precision: null, options: null, editable: true, listPriority: 'normal', placeholder: '请输入价格来源' },
      { code: 'priceDate', name: '价格基准日', type: 'date', widget: 'date', required: false, nullable: true, queryable: false, keywordSearchable: false, listVisible: false, detailVisible: true, sortable: false, width: 110, group: '来源与时效', maskRule: 'none', unit: null, precision: null, options: null, editable: true, listPriority: 'normal', placeholder: '' }
    );
    return schema;
  }

  function genValue(field, idx, lineId) {
    var opts = field.options || [];
    if (field.type === 'enum' && opts.length) {
      return opts[idx % opts.length].value;
    }
    var pool = LINE_POOLS[lineId] || { projects: ['示例项目'], materials: ['示例材料'] };
    var label = field.name;
    switch (label) {
      case '主要区域': return PROVINCES[idx % PROVINCES.length];
      case '覆盖省份': return PROVINCES[(idx * 3 + 1) % PROVINCES.length];
      case '市区': return CITIES[(idx * 5 + 2) % CITIES.length];
      case '所属分公司': return UNIT3[idx % UNIT3.length];
      case '项目名称': {
        var pn = pool.projects[idx % pool.projects.length];
        var round = Math.floor(idx / pool.projects.length) + 1;
        return pn + '（' + round + '期）';
      }
      case '专业名称': return SPECIALTIES[idx % SPECIALTIES.length];
      case '分部分项工程名称': return SUB_ITEMS[idx % SUB_ITEMS.length];
      case '分项名称': return ITEMS[idx % ITEMS.length];
      case '清单分类': return LIST_CATEGORIES[idx % LIST_CATEGORIES.length];
      case '专业工程类别': return SPECIALTY_CATEGORIES[idx % SPECIALTY_CATEGORIES.length];
      case '分部名称': return SECTIONS[idx % SECTIONS.length];
      case '计算规则': return CALC_RULES[idx % CALC_RULES.length];
      case '工作内容': return WORK_CONTENT[idx % WORK_CONTENT.length];
      case '项目特征': return FEATURES[idx % FEATURES.length];
      case '甲供材': return idx % 3 === 0 ? '是' : '否';
      case '材料分类': return ['航站楼装饰材料', '机电安装材料', '钢结构材料', '防水保温材料', '幕墙材料', '市政道路材料'][idx % 6];
      case '物资名称': return pool.materials[idx % pool.materials.length];
      case '材料设备名称': return pool.materials[idx % pool.materials.length];
      case '规格型号': return SPECS[(idx * 3) % SPECS.length];
      case '单位': return MEASURE_UNITS[idx % MEASURE_UNITS.length];
      case '计量方式': return MEASURE_METHODS[idx % MEASURE_METHODS.length];
      case '数量': return (12 + (idx * 7) % 180) + '.5';
      case '工程量': return (100 + idx * 13.6).toFixed(2);
      case '中标单位': return SUPPLIERS[idx % SUPPLIERS.length];
      case '供应商名称': return SUPPLIERS[(idx + 2) % SUPPLIERS.length];
      case '联系人': return NAMES[idx % NAMES.length];
      case '电话': return '138' + String(10000000 + idx * 137).slice(-8);
      case '开标时间': return '2026-' + pad2(1 + (idx * 3) % 11) + '-' + pad2(1 + (idx * 7) % 27);
      case '备注': return REMARKS[idx % REMARKS.length];
      case '二级单位': return UNITS[idx % UNITS.length];
      case '三级单位': return UNIT3[idx % UNIT3.length];
      case '项目部': return pool.projects[idx % pool.projects.length] + '项目部';
      case '材料类型': return ['安装装饰材料', '土建材料', '装饰材料', '其他'][idx % 4];
      case '物资品类': return MATERIAL_VARIETIES[idx % MATERIAL_VARIETIES.length];
      case '项目所在地': return PROVINCES[idx % PROVINCES.length] + CITIES[(idx * 3) % CITIES.length];
      case '所属区域': return ['东北区域', '华东区域', '华北区域', '华中区域', '西北区域', '西南区域'][idx % 6];
      case '品牌': return BRANDS[idx % BRANDS.length];
      case '物资设备分项': return MATERIAL_DEVICE_ITEMS[idx % MATERIAL_DEVICE_ITEMS.length];
      case '费用项名称': return FEE_ITEMS[idx % FEE_ITEMS.length];
      case '租赁时间': return LEASE_DURATIONS[idx % LEASE_DURATIONS.length];
      case '租赁数量': return String(2 + (idx * 5) % 48);
      case '清单编码': return '0101' + String(idx + 1).padStart(4, '0') + '001';
      default: return label + '示例' + (idx + 1);
    }
  }

  function govValue(code, idx) {
    var scenario = idx % 10;
    var source = PRICE_SOURCES[idx % PRICE_SOURCES.length];
    if (code === 'indicativeCostPrice') return Math.round((120 + idx * 7.31) * 100) / 100;
    if (code === 'taxStatus') return ['含税', '不含税', '不适用'][idx % 3];
    if (code === 'priceSource') return scenario === 9 ? '' : source;
    if (code === 'priceDate') {
      if (scenario === 9) return null;
      if (scenario === 6 || scenario === 7) return '2025-10-15';
      if (scenario === 8) return '2026-11-20';
      return '2026-' + pad2(1 + (idx % 9)) + '-01';
    }
    if (code === 'effectiveFrom') {
      if (scenario === 9) return '';
      if (scenario === 6 || scenario === 7) return '2025-10-01';
      if (scenario === 8) return '2027-01-01';
      return '2026-01-01';
    }
    if (code === 'effectiveTo') {
      if (scenario === 9) return '';
      if (scenario === 6 || scenario === 7) return '2026-06-30';
      if (scenario === 8) return '2027-12-31';
      return '2027-12-31';
    }
    return '';
  }

  function buildRecords(key, lineId, schema) {
    var meta = LINE_META[key];
    var current = D.DATASETS[key] || {};
    var publishedAt = current.publishedAt || '2026-12-01';
    var records = [];
    var govCodes = { indicativeCostPrice: 1, taxStatus: 1, priceSource: 1, priceDate: 1, effectiveFrom: 1, effectiveTo: 1 };
    for (var idx = 0; idx < 100; idx += 1) {
      var fields = {};
      schema.forEach(function (field) {
        fields[field.code] = govCodes[field.code] ? govValue(field.code, idx) : genValue(field, idx, lineId);
      });
      var month = idx % 5 === 0 ? 12 : 11;
      var day = month === 12 ? 1 + (idx % 8) : 12 + (idx % 18);
      var hh = 9 + (idx * 5) % 9;
      var mm = (idx * 17) % 60;
      var stamp = '2026-' + pad2(month) + '-' + pad2(day) + 'T' + pad2(hh) + ':' + pad2(mm) + ':00+08:00';
      records.push({
        recordId: meta.prefix + String(idx + 1).padStart(4, '0'),
        recordVersion: 1,
        recordStatus: 'active',
        createdAt: publishedAt + 'T08:30:00+08:00',
        createdBy: '系统初始化（演示）',
        updatedAt: stamp,
        updatedBy: '六库维护组（演示）',
        lastVerifiedAt: stamp,
        sourceVersion: '2026年第4期（演示）',
        lastBatchId: 'IMP-2026-1201-001',
        fields: fields,
        attachments: []
      });
    }
    return records;
  }

  var registry = {};

  Object.keys(TAB_DATA).forEach(function (key) {
    var meta = LINE_META[key];
    if (!meta || !D.DATASETS[key]) return;
    var lineData = TAB_DATA[key];
    var original = D.DATASETS[key];
    var tabs = [
      { id: 'SUBCONTRACT', label: '分包', schemaKey: key + '.subcontract', tab: lineData.SUBCONTRACT },
      { id: 'MATERIAL', label: '物资', schemaKey: key + '.material', tab: lineData.MATERIAL }
    ];
    var buckets = {};
    tabs.forEach(function (item) {
      var schema = buildSchema(key, item.id, item.tab);
      D.SCHEMAS[item.schemaKey] = schema;
      buckets[item.id] = {
        schemaKey: item.schemaKey,
        records: buildRecords(key, meta.id, schema),
        datasetVersion: original.datasetVersion,
        owner: original.owner,
        publishedAt: original.publishedAt
      };
    });
    delete D.SCHEMAS[key];
    D.PRICE_TABS = D.PRICE_TABS || {};
    D.PRICE_TABS[key] = {
      tabs: tabs.map(function (item) { return { id: item.id, label: item.label, schemaKey: item.schemaKey }; }),
      schemaKeys: { SUBCONTRACT: key + '.subcontract', MATERIAL: key + '.material' }
    };
    registry[key] = { buckets: buckets, target: original };
    // 默认页签：分包（与生产默认视图一致）
    original.schema = buckets.SUBCONTRACT.schemaKey;
    original.records = buckets.SUBCONTRACT.records;
  });

  function applyPriceTab(businessLineId, tabId) {
    var key = businessLineId + '.price';
    var entry = registry[key];
    if (!entry) return false;
    var id = tabId === 'MATERIAL' ? 'MATERIAL' : 'SUBCONTRACT';
    var bucket = entry.buckets[id];
    entry.target.schema = bucket.schemaKey;
    entry.target.records = bucket.records;
    return true;
  }

  D.applyPriceTab = applyPriceTab;
})(window);
