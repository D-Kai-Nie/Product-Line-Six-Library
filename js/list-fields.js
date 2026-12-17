/* =========================================================
   list-fields.js — 按生产环境逐一对齐 114 + 5 个价格库物资页签的列表表头
   仅调整列表展示字段（名称/顺序/可见性），详情、编辑、查询与页面风格保持不变。
   ========================================================= */
(function (global) {
  'use strict';
  var D = global.ZLT && global.ZLT.data;
  if (!D) return;

  /* 109 个常规数据集（5 条特殊产品线价格库的 10 个页签已由 price-tabs.js 对齐）
     每项：[生产表头名称, 复用的现有字段 code 或 null（null 表示新建列表专用字段）] */
  var LIST_CONFIG = {"meeting_exhibition.resource":[["项目名称","projectName"],["所属二级单位","unitLevel2"],["中标额1",null],["备注","remark"],["招标名称","ext1"],["招标类型","ext2"],["参与单位","supplierName"],["参与单位联系人","contactName"],["参与单位联系方式","contactPhone"],["是否中标","ext3"],["中标额2",null],["是否专用资源","ext4"]],"meeting_exhibition.expert":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["项目名称","relatedProject"],["所属产品线","ext1"],["项目所在省市区","ext2"],["项目所在市/区",null],["员工编号",null],["专家岗位","expertPosition"],["专家姓名","expertName"],["职称","professionalTitle"],["联系方式","contactPhone"],["专家类型","expertCategory"],["深耕领域标签","domainTags"],["备注","remark"]],"meeting_exhibition.price":[["分部","q1"],["分项","q2"],["特征描述","featureDescription"],["工作内容","ext1"],["分包模式","subcontractMode"],["甲供材","employerSuppliedMaterial"],["计算规则","ext2"],["单位","measurementUnit"],["所属分公司","region"],["备注","remark"],["所属项目","q11"]],"meeting_exhibition.strategy":[["项目名称","relatedProject"],["策划阶段","planningCategory"],["策划编号","ext1"],["策划项名称","subject"],["策划内容简述","contentSummary"],["策划项目标产值","ext2"],["策划目标效益计算过程","ext3"],["策划目标效益","planningEffect"],["策划前合同收入","ext4"],["策划前成本",null],["策划前盈亏",null],["策化类别","q5"],["责任人","planningOwner"],["当前实施进度","planningStatus"],["计划策划确认时间","planDate"]],"meeting_exhibition.knowledge":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["主题","subject"],["项目名称","q4"],["知识类型","knowledgeType"],["关键词","keywords"],["内容摘要、核心经验/结论/数据","contentSummary"],["来源","source"],["发布日期，有效期",null],["附件ID","ext2"],["维护人","owner"],["联系方式",null],["知识类型参考","q10"],["备注","remark"],["附件",null]],"meeting_exhibition.template":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["内容标签","contentTags"],["内容分类","contentCategory"],["适用阶段","applicableStage"],["核心条款","keyClauses"],["版本号","version"],["附件ID","ext1"],["维护人","owner"],["联系方式","contactPhone"],["备注","remark"],["附件",null]],"airport.resource":[["主要区域","regionName"],["覆盖省份","q2"],["市区","q3"],["二级单位","unitLevel2"],["三级单位","unitLevel3"],["项目名称","projectName"],["项目所在省市区","q7"],["项目所在市/区",null],["资源稀缺性","resourceScarcity"],["是否属于民航专业","q9"],["资源标签","supplyContent"],["资源分类","resourceCategory"],["供应内容","q12"],["实际履约额（万元）","actualPerformanceAmountWan"],["分供商ID",null],["分供商名称","supplierName"],["联系人","contactName"],["联系方式","contactPhone"],["主营业务","q14"],["主营区域","q15"],["我方对接人员",null],["对接人联系方式",null],["合作履约年度","cooperationYear"],["是否内部投诉","q16"],["是否外部投诉","q17"],["备注","q18"]],"airport.expert":[["主要区域","ext1"],["覆盖省份","ext2"],["市区","q3"],["二级单位","unitLevel2"],["三级单位","unitLevel3"],["项目名称","relatedProject"],["项目所在省市区","q7"],["项目所在市/区","q8"],["专家ID",null],["专家岗位","expertPosition"],["专家姓名","expertName"],["职称","professionalTitle"],["联系方式","contactPhone"],["专家类型","expertCategory"],["深耕领域标签","domainTags"],["备注","remark"]],"airport.strategy":[["主要区域","ext1"],["覆盖省份","ext2"],["市区","ext3"],["项目名称","relatedProject"],["策划阶段","planningCategory"],["策划编号","ext4"],["策划项名称","subject"],["策划内容简述","contentSummary"],["策划项目标产值","ext5"],["策划目标效益计算过程",null],["策划目标效益","planningEffect"],["策划前合同收入",null],["策划前成本",null],["策划前盈亏",null],["策划状态","planningStatus"],["策划类别","q9"],["实施后业主确认值",null],["实施后实际成本",null],["直接效益",null],["策划效益",null],["责任人","planningOwner"],["当前实施进度",null]],"airport.knowledge":[["主要区域","ext1"],["覆盖省份","ext2"],["市区","q3"],["二级单位","unitLevel2"],["三级单位","unitLevel3"],["主题","subject"],["知识类型","knowledgeType"],["关键词","keywords"],["内容摘要","contentSummary"],["来源","source"],["发布日期","publicationDate"],["附件ID",null],["维护人","owner"],["联系方式",null],["备注","remark"],["附件",null]],"airport.template":[["区域","ext2"],["省份","ext3"],["市区","q3"],["二级单位","unitLevel2"],["三级单位","unitLevel3"],["内容标签","contentTags"],["内容分类","contentCategory"],["适用阶段","applicableStage"],["核心条款","keyClauses"],["版本号","version"],["附件ID","ext1"],["维护人","owner"],["联系方式",null],["备注","remark"],["附件",null]],"stadium.resource":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["项目","projectName"],["分供商名称","supplierName"],["联系人","contactName"],["联系方式","contactPhone"],["资源分类","resourceCategory"],["资源类型","q6"],["资质等级","ext1"],["供应内容","supplyContent"],["实际履约额","actualPerformanceAmountWan"],["主营区域","q9"],["我方对接人员",null],["对接人联系方式",null],["合作履约年度","cooperationYear"],["是否为生产厂家","q10"],["备注","remark"]],"stadium.expert":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["项目","relatedProject"],["专家姓名","expertName"],["联系方式","contactPhone"],["目前职务","expertPosition"],["从工作年限","q5"],["此专业工作履历","q6"],["注册证书","q7"],["职称","professionalTitle"],["专家类型","expertCategory"],["深耕领域标签","q10"],["备注","remark"]],"stadium.price":[["二级单位","ext1"],["三级单位","ext2"],["项目名称","costItemCategory"],["项目所在地","q4"],["分部工程","ext3"],["分项工程","ext4"],["项目特征描述","featureDescription"],["工作内容","q8"],["分包模式","subcontractMode"],["甲供材","q10"],["计算规则","q11"],["单位","measurementUnit"],["材料设备名称","q13"],["规格型号","q14"],["品牌","brand"]],"stadium.strategy":[["所属二级单位","unitLevel2"],["所属三级单位","unitLevel3"],["项目名称","relatedProject"],["策划类别","planningCategory"],["策划立项名称","subject"],["策划专业","ext1"],["策划内容","contentSummary"],["合同盈亏金额不含税（万元）",null],["策划后实际收入不含税（万元）","ext3"],["策划后实际成本不含税（万元）","ext4"],["策划后盈亏金额不含税（万元）","ext5"],["实际策划效益额不含税（万元）","planningEffect"]],"stadium.knowledge":[["二级单位","unitLevel2"],["知识名称","subject"],["知识类型","knowledgeType"],["内容摘要","contentSummary"],["版本号","ext1"],["附件ID","ext2"],["附件",null]],"stadium.template":[["二级单位","unitLevel2"],["模板类别","q2"],["模板类型","contentCategory"],["模板名称","subject"],["一级目录号","ext3"],["二级目录号","ext4"],["附件ID","ext1"],["附件",null]],"culture_tourism.resource":[["填报单位","unitLevel2"],["分供商名称","supplierName"],["分供商联系人","contactName"],["分供商联系方式","contactPhone"],["统一社会信用代码","ext1"],["企业地址",null],["资质证书名称",null],["注册资金",null],["资源分类","resourceCategory"],["资源一级标签","q6"],["资源二级标签","q7"],["供应内容",null],["实际履约额（万元）","actualPerformanceAmountWan"],["主营业务区域","supplyContent"],["所在省市","province"],["我方对接人",null],["我方对接人联系方式","q9"],["我方对接人职位","q10"],["合作履约年份","cooperationYear"],["项目","q12"],["资源稀缺性","resourceScarcity"],["资源评级","q14"],["是否内部投诉","q15"],["是否外部投诉","q16"],["备注","remark"]],"culture_tourism.expert":[["姓名","expertName"],["联系方式","contactPhone"],["局属二级单位","unitLevel2"],["局属三级单位","unitLevel3"],["部门/项目全称","ext1"],["所在省市","ext2"],["专家岗位","expertPosition"],["从业年限","workYears"],["擅长的文旅专业品类（一级品类）","q7"],["擅长的文旅专业品类（二级品类）","ext3"],["擅长的的专业领域","ext4"],["个人深耕领域","q10"],["文旅项目履历","q11"],["注册证书",null],["职业资格",null],["备注","remark"]],"culture_tourism.price":[["清单分类","ext2"],["分部名称","ext3"],["分项名称","costItemCategory"],["工作内容","ext4"],["计算规则","ext5"],["甲供材","employerSuppliedMaterial"],["单位","measurementUnit"],["物资品类","q8"],["价格包","q9"],["价格数量",null],["物资名称",null],["主要材质与内容",null],["规格型号",null],["备注（不含税单价）","q10"]],"culture_tourism.strategy":[["填报单位","unitLevel2"],["局属三级单位","unitLevel3"],["项目名称","relatedProject"],["策划类别","planningCategory"],["策划名称","subject"],["策划专业","ext1"],["策划内容","contentSummary"],["策划前收入（不含税：元）","ext2"],["策划前成本（不含税：元）","ext3"],["策划后收入（不含税：元）","ext4"],["策划后成本（不含税：元）","ext5"],["合同盈亏金额（不含税：元）",null],["策划后实际盈亏金额（不含税：元）",null],["实际策划效益额（不含税：元）","planningEffect"],["实际策划效益率","q8"]],"culture_tourism.knowledge":[["填报单位","unitLevel2"],["知识编号","q2"],["知识名称","subject"],["知识类型","knowledgeType"],["知识关键词","keywords"],["内容摘要","contentSummary"],["来源","source"],["实施日期","publicationDate"],["知识当前状态",null],["附件ID","ext2"],["维护人","owner"],["联系方式","contactPhone"],["备注","remark"],["附件",null]],"culture_tourism.template":[["填报单位","unitLevel2"],["适用分包类型","q2"],["内容分类","contentCategory"],["适用阶段","applicableStage"],["内容标签","contentTags"],["核心条款","keyClauses"],["维护人","owner"],["联系方式","contactPhone"],["备注","remark"],["附件",null]],"healthcare.resource":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["项目名称",null],["项目所在省市区","q3"],["项目所在市/区","q4"],["资源稀缺性","resourceScarcity"],["资源分类","resourceCategory"],["供应内容","supplyContent"],["分供商名称","supplierName"],["资质类型","q9"],["资质证书编号",null],["统一社会信用代码",null],["省份","q10"],["市","q11"],["企业规模","q12"],["企业法人",null],["注册资本",null],["实缴资本",null],["注册地址",null],["联系人","contactName"],["联系方式","contactPhone"],["主营业务",null],["主营区域","q13"],["是否内部投诉","q14"],["是否外部投诉","q15"],["备注","remark"]],"healthcare.expert":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["项目名称","relatedProject"],["所属产品线","ext1"],["项目所在省市区","q5"],["项目所在市/区","ext3"],["专家岗位","expertPosition"],["专家姓名","expertName"],["职称","professionalTitle"],["联系方式","contactPhone"],["专家类型","expertCategory"],["从业年限","workYears"],["备注","q10"]],"healthcare.strategy":[["牵头体系","ext1"],["策划品类","planningCategory"],["策划类别","ext2"],["策划立项名称","subject"],["应对措施","contentSummary"],["实施状态","planningStatus"]],"healthcare.knowledge":[["二级单位","unitLevel2"],["所属产品线","ext1"],["文件名称","subject"],["作者","owner"],["知识类型","knowledgeType"],["专利报人","q6"],["专利类型","ext3"],["维护人","ext4"],["联系电话","contactPhone"],["附件",null]],"healthcare.template":[["二级单位","unitLevel2"],["所属大类","ext1"],["所属板块","ext2"],["模板名称","subject"],["内容分类","contentCategory"],["适用阶段","applicableStage"],["适用层级","q7"],["附件",null]],"data_center.resource":[["分项工程","ext1"],["子系统","ext2"],["分供商名称","supplierName"],["分供类别","ext3"],["分供内容","supplyContent"],["所在国别","ext4"],["省级区域","ext5"],["城市",null],["资源性质",null],["品牌","ext6"],["品牌评级",null],["产品取得标准",null],["产品取得认证",null],["付款条件",null],["合作评级",null],["联系人","contactName"],["联系方式","contactPhone"],["合作单位",null],["三级单位","unitLevel3"],["备注","remark"]],"data_center.expert":[["专业类型","domainTags"],["深耕领域","ext1"],["专家姓名","expertName"],["所在机构","expertPosition"],["职务","ext2"],["职称","professionalTitle"],["联系方式","contactPhone"],["专家类型","expertCategory"],["执业资格证书","ext3"],["数据中心工作履历","ext4"],["经验区域","q5"],["二级单位","unitLevel2"],["三级单位","unitLevel3"],["是否核心专家",null]],"data_center.price":[["专业标签","ext1"],["材料名称","costItemCategory"],["标准","featureDescription"],["品牌","brand"],["型号规格/特征描述","ext2"],["单位","measurementUnit"],["价格类型","q5"],["国家","q6"],["省份","region"],["最新报价时间",null],["二级单位","q8"],["备注","remark"]],"data_center.strategy":[["策划类别","planningCategory"],["策略标签","subject"],["策划对象","ext1"],["策划实施内容","contentSummary"],["策划成效",null],["成果单位","ext2"],["三级单位","unitLevel3"],["备注","remark"]],"data_center.knowledge":[["知识类别","knowledgeType"],["知识名称","subject"],["内容摘要","contentSummary"],["文本链接","ext1"],["适用区域","applicableScope"],["共享单位","ext2"],["三级单位","unitLevel3"],["附件",null]],"data_center.template":[["模板类型","contentCategory"],["模板名称","subject"],["文本链接","ext1"],["适用区域","ext2"],["成果单位","ext3"],["三级单位","unitLevel3"],["备注","remark"],["附件",null]],"high_tech_plant.resource":[["二级单位","unitLevel2"],["项目名称","projectName"],["项目所在省市区","q3"],["项目所在市区","q4"],["分供商名称","supplierName"],["联系人","contactName"],["联系方式","contactPhone"],["资质等级","resourceCategory"],["供应内容","supplyContent"],["品牌","q8"],["主要业绩",null],["资源稀缺性","resourceScarcity"],["资源分类","q10"],["资源标签","q11"],["履约额","actualPerformanceAmountWan"],["主营区域","q12"],["我方对接人员",null],["对接人联系方式",null],["合作履约年度","cooperationYear"],["是否内部投诉","q13"],["是否外部投诉","q14"],["备注","remark"]],"high_tech_plant.expert":[["二级单位","unitLevel2"],["所属产品线","ext1"],["专家姓名","expertName"],["所在机构","expertPosition"],["项目所在省市区","q4"],["项目所在市/区","ext3"],["专家职务","ext4"],["职称","professionalTitle"],["联系方式","contactPhone"],["此专业工作履历","domainTags"],["专家类型","expertCategory"],["深耕领域标签","q9"],["资质证书名称","q10"],["备注","remark"]],"high_tech_plant.strategy":[["所属二级单位","unitLevel2"],["所属三级单位","unitLevel3"],["项目名称","relatedProject"],["项目承包模式","ext2"],["项目自施含税合同额（万元）","ext3"],["策划类别","planningCategory"],["策划立项名称","subject"],["策划专业","ext4"],["策划背景及策划内容","contentSummary"],["实施效果","planningEffect"],["推广建议",null],["备注","remark"]],"high_tech_plant.knowledge":[["二级单位","unitLevel2"],["所属产品线","ext1"],["知识编号","q3"],["知识名称","subject"],["知识类型","knowledgeType"],["内容摘要","contentSummary"],["来源","source"],["实施日期","publicationDate"],["知识当前状态","q9"],["附件ID","ext4"],["附件文件名",null],["维护人","owner"],["联系方式",null],["备注","remark"],["附件","ext2"]],"high_tech_plant.template":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["所属产品线","ext2"],["模板类型",null],["内容分类","contentCategory"],["适用阶段","applicableStage"],["核心条款","keyClauses"],["附件ID","ext3"],["附件文件名","ext4"],["备注","remark"],["附件",null]],"super_tall.resource":[["所属产品线","ext1"],["二级单位","unitLevel2"],["三级单位","unitLevel3"],["分供商名称","supplierName"],["联系人","contactName"],["联系方式","contactPhone"],["合作模式","resourceCategory"],["资质等级","ext2"],["主营业务","supplyContent"],["主营区域","ext3"],["合作项目","projectName"],["代表性业绩",null],["是否内部投诉","q10"],["是否外部投诉","q11"],["备注","remark"]],"super_tall.expert":[["所属产品线","ext1"],["局二级单位","unitLevel2"],["局三级单位","unitLevel3"],["部门/项目","relatedProject"],["所属省、市",null],["专家姓名","expertName"],["目前职务","expertPosition"],["从业年限","workYears"],["专业工作履历","domainTags"],["职称","professionalTitle"],["执业/职业证书","q8"],["专家类型","expertCategory"],["深耕领域标签","q10"],["联系方式","q11"],["备注","remark"]],"super_tall.price":[["分部分项","costItemCategory"],["分部名称","q2"],["特征描述","featureDescription"],["工作内容","ext1"],["计算规则","ext2"],["分包模式","subcontractMode"],["单位","measurementUnit"],["预计采购成本降低率","q8"],["备注","remark"]],"super_tall.strategy":[["所属二级单位","unitLevel2"],["所属三级单位","unitLevel3"],["项目名称","relatedProject"],["牵头体系",null],["策划类别","planningCategory"],["策划立项名称","subject"],["策划专业","ext1"],["策划内容","contentSummary"],["策划前收入（不含税:元）","ext2"],["策划前成本（不含税:元）","ext3"],["合同盈亏金额不含税（元）","ext4"],["策划后实际收入不含税（元）",null],["策划后实际成本不含税（元）",null],["策划后盈亏金额不含税（元）",null],["策划状态","planningStatus"],["实际策划效益额不含税（元）","q8"],["实际策划效益率","q9"]],"super_tall.knowledge":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["项目名称","ext1"],["主题","subject"],["知识类型","knowledgeType"],["关键词","keywords"],["内容摘要","contentSummary"],["来源","source"],["发布日期，有效期",null],["附件ID","q8"],["维护人","owner"],["联系方式","q10"],["备注","remark"],["附件",null]],"super_tall.template":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["省市","ext3"],["施工年份",null],["内容标签","contentTags"],["内容分类","contentCategory"],["适用阶段","applicableStage"],["核心条款","keyClauses"],["版本号","version"],["附件ID","q7"],["维护人","owner"],["联系方式","q9"],["备注","remark"],["附件",null]],"real_estate.resource":[["二级单位","q1"],["资源标签","ext2"],["合约包大类","resourceCategory"],["合约包子项","q4"],["分供商名称","supplierName"],["联系人","contactName"],["联系方式","contactPhone"],["主营业务","ext4"],["主营区域","ext5"],["是否纳入白名","q7"],["高端商品房","q8"],["普通商品房","q9"],["保障房","q10"],["资源类型","q11"],["备注",null]],"real_estate.expert":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["项目名称","relatedProject"],["所属产品线","ext1"],["项目所在省市区","ext2"],["项目所在市/区",null],["专家ID","q4"],["专家岗位","expertPosition"],["专家姓名","expertName"],["职称","professionalTitle"],["联系方式","contactPhone"],["专家类型","expertCategory"],["深耕领域标签","domainTags"],["备注","remark"]],"real_estate.price":[["分部分项","q1"],["特征描述",null],["工作内容","q3"],["分包模式",null],["计算规则",null],["合约包名称","ext1"],["清单项名称","costItemCategory"],["品牌","brand"],["部品部件","ext2"],["项目特征","featureDescription"],["单位","measurementUnit"],["其中：物资设备","ext3"],["其中：安装","ext4"],["备注","remark"],["备注2","ext5"]],"real_estate.strategy":[["归口类型","q1"],["合约包","subject"],["归口条线策略","ext1"],["采购策略","ext2"],["商务策略","ext3"],["其他策略","ext4"],["备注","remark"]],"real_estate.knowledge":[["合约包","ext1"],["主题","subject"],["知识类型","knowledgeType"],["关键词","keywords"],["内容摘要","contentSummary"],["来源","source"],["维护人","owner"],["联系方式","contactPhone"],["备注","remark"],["附件",null]],"real_estate.template":[["合约包名称","subject"],["内容标签","contentTags"],["内容分类","contentCategory"],["适用阶段","applicableStage"],["核心条款","keyClauses"],["版本号","version"],["附件ID","q7"],["维护人","owner"],["联系方式","contactPhone"],["附件","q10"],["附件",null]],"commercial_real_estate.resource":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["项目","projectName"],["分供商分类","q4"],["资源分类","q5"],["分供内容","supplyContent"],["分供商名称","q7"],["联系人","contactName"],["联系电话","contactPhone"],["履约额","actualPerformanceAmountWan"],["履约评级","ext3"],["备注","remark"]],"commercial_real_estate.expert":[["所属产品线","q1"],["局二级单位","unitLevel2"],["局三级单位","unitLevel3"],["部门/项目","relatedProject"],["专家姓名","expertName"],["联系方式","contactPhone"],["常用邮箱","ext1"],["目前职务","expertPosition"],["从业年限（年）","workYears"],["此专业工作履历","q9"],["执业资格证书","q10"],["职称","professionalTitle"],["专家类型","expertCategory"],["深耕领域","q13"],["备注","remark"]],"commercial_real_estate.strategy":[["所属二级单位","unitLevel2"],["所属三级单位","unitLevel3"],["项目名称","relatedProject"],["策划类别","planningCategory"],["策划立项名称","subject"],["策划专业","ext1"],["策划内容","contentSummary"],["合同盈亏金额不含税（元）","q8"],["策划后实际收入不含税（元）","q9"],["策划后实际成本不含税（元）","q10"],["策划后盈亏金额不含税（元）","q11"],["实际策划效益额不含税（元）","q12"],["品类","ext6"]],"commercial_real_estate.knowledge":[["二级单位","unitLevel2"],["知识库类型","knowledgeType"],["知识库名称","subject"],["备注","remark"],["附件",null]],"commercial_real_estate.template":[["二级单位","unitLevel2"],["模板类型","contentCategory"],["模板名称","subject"],["备注","remark"],["附件",null]],"railway.resource":[["主营业务","supplyContent"],["二级单位","unitLevel2"],["三级单位","unitLevel3"],["项目名称","projectName"],["项目所在省市区","q5"],["项目所在市/区","ext1"],["实际履约额","actualPerformanceAmountWan"],["分供商名称","supplierName"],["资源分类","resourceCategory"],["资源内容","ext2"],["联系人","contactName"],["联系方式","contactPhone"],["主营区域","q10"],["我方对接人员",null],["对接人联系方式",null],["分包资质","q11"]],"railway.expert":[["二级单位","unitLevel2"],["所属产品线","ext1"],["专家姓名","expertName"],["所在机构","expertPosition"],["专家职务","ext2"],["职称","professionalTitle"],["联系方式","contactPhone"],["此专业工作履历","q7"],["专家类型","expertCategory"],["深耕领域标签","ext3"],["备注","remark"]],"railway.strategy":[["二级单位","unitLevel2"],["策划类别","planningCategory"],["创新性","ext2"],["策划分类","ext3"],["策划名称","subject"],["策划内容","contentSummary"],["备注","remark"]],"railway.knowledge":[["二级单位","unitLevel2"],["主题","subject"],["知识类型","knowledgeType"],["主要内容","contentSummary"],["应对举措","ext2"],["备注","remark"],["附件",null]],"railway.template":[["分类","ext3"],["模板标签","contentTags"],["适用方面","applicableStage"],["附件","ext1"],["附件",null]],"highway.resource":[["二级单位",null],["三级单位",null],["合作范围","supplyContent"],["供应商名称","supplierName"],["联系人","contactName"],["联系方式","contactPhone"],["统一社会信用代码","ext1"],["主营类别","ext2"],["资质等级","resourceCategory"]],"highway.expert":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["所属产品线","ext1"],["专家姓名","expertName"],["专家品类","domainTags"],["所在机构","expertPosition"],["专家职务","ext2"],["职称","professionalTitle"],["联系方式","contactPhone"],["专业工作履历","ext3"],["专家类型","expertCategory"],["执业资格证书",null],["备注","remark"]],"highway.price":[["清单分类","ext2"],["分部名称","ext3"],["分项名称","costItemCategory"],["项目特征","featureDescription"],["工作内容","ext4"],["计算规则","ext5"],["甲供材","employerSuppliedMaterial"],["备注","remark"],["单位","measurementUnit"]],"highway.strategy":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["策划项目名称","relatedProject"],["策划类别","planningCategory"],["策划内容","contentSummary"],["采取的措施","ext1"],["牵头部门","q7"],["配合部门","q8"],["策划成效","q9"],["备注","remark"]],"highway.knowledge":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["知识名称","subject"],["知识类型","q4"],["内容摘要","contentSummary"],["适用场景","q6"],["附件上传","ext1"],["附件",null]],"highway.template":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["模板名称","subject"],["文件附件","ext1"],["备注","remark"],["附件",null]],"rail_transit.resource":[["填报单位","unitLevel2"],["施工类别","ext1"],["施工阶段","ext2"],["资源类别","resourceCategory"],["供应内容","supplyContent"],["分供商名称",null],["资源类型","ext4"],["设备保有量与型号","ext5"],["经营区域","ext3"],["注册资金","ext6"],["实缴资金",null],["纳税人类别",null],["资质等级",null],["历史业绩",null],["服务区域",null],["联系人","contactName"],["联系方式","contactPhone"],["地址",null],["备注",null]],"rail_transit.expert":[["专家姓名","expertName"],["性别","ext1"],["年龄","ext2"],["专家来源","ext3"],["任职机构","ext4"],["所任职务","ext5"],["联系方式","contactPhone"],["专家类型","expertCategory"],["从业资格","ext6"],["从业年限","workYears"],["深耕领域","domainTags"],["擅长专业","q9"],["主要业绩","q10"],["其他参考价值",null],["备注","remark"]],"rail_transit.price":[["施工阶段","ext1"],["资源类别","ext2"],["供应内容","ext3"],["分项名称/物资名称","q4"],["项目特征","featureDescription"],["工作内容/规格型号","q6"],["计量规则","ext5"],["甲供材料设备",null],["甲供材料及损耗",null],["主材设备含量",null],["单位","measurementUnit"],["工程量",null],["备注","remark"]],"rail_transit.strategy":[["策划工程分类","q1"],["策划产品名称","q2"],["策划关键项","q3"],["策划类型","q4"],["适用场景","q5"],["策划依据","q6"],["对应案例","q7"],["策划案例详情","q8"]],"rail_transit.knowledge":[["施工阶段","ext1"],["分类","knowledgeType"],["名称","subject"],["页码","ext2"],["附件",null]],"rail_transit.template":[["施工阶段","applicableStage"],["供应商类别","ext1"],["专业/物资类别","ext2"],["模板库内容",null],["备注","remark"],["附件",null]],"port.resource":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["项目名称","projectName"],["项目所在地","regionName"],["资源稀缺性","resourceScarcity"],["资源类别","resourceCategory"],["合作内容","supplyContent"],["履约额","actualPerformanceAmountWan"],["分供商名称","supplierName"],["统一社会信用代码",null],["联系人","contactName"],["联系电话","contactPhone"],["经营范围",null],["资质等级",null],["备注","remark"]],"port.expert":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["所属产品线","ext1"],["专家姓名","expertName"],["专家品类","domainTags"],["项目名称","relatedProject"],["项目所在地","ext2"],["专家职务","expertPosition"],["职称","professionalTitle"],["联系方式","contactPhone"],["此专业工作履历",null],["专家类型","expertCategory"],["深耕领域标签","q7"],["执业资格证书",null],["备注","remark"]],"port.price":[["二级单位","ext1"],["三级单位","ext2"],["价格类别","ext3"],["品类","costItemCategory"],["项目名称","ext4"],["项目所在地","region"],["材料设备名称","ext5"],["规格型号","featureDescription"],["单位","measurementUnit"]],"port.strategy":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["项目名称","relatedProject"],["策划类别","planningCategory"],["策划名称","subject"],["策划内容简述","contentSummary"]],"port.knowledge":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["知识名称","subject"],["知识类型","q4"],["内容摘要","contentSummary"],["适用场景","q6"],["附件",null]],"port.template":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["模板名称","subject"],["使用品类","contentTags"],["示范文本","ext1"],["备注","remark"],["附件",null]],"eco_environment.resource":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["项目","projectName"],["项目所在省市区","q4"],["项目所在市区","province"],["资源稀缺性","resourceScarcity"],["资源标签","supplyContent"],["资源分类","q6"],["供应内容","q7"],["实际履约额","actualPerformanceAmountWan"],["分供商ID",null],["分供商名称","supplierName"],["联系人","contactName"],["联系方式","contactPhone"],["主营业务","q9"],["主营区域","q10"],["资质","q11"],["注册资金","q12"],["我方对接人员",null],["对接人联系方式",null],["合作履约年度","cooperationYear"],["是否内部投诉",null],["是否外部投诉",null],["备注",null]],"eco_environment.expert":[["二级单位","unitLevel2"],["专家姓名","expertName"],["专家品类","domainTags"],["所在机构","expertPosition"],["专家职务","ext2"],["职称","professionalTitle"],["联系方式","contactPhone"],["此专业工作履历","ext3"],["专家类型","expertCategory"],["深耕领域标签","ext4"],["备注","remark"]],"eco_environment.price":[["二级单位","ext1"],["三级单位","ext2"],["品类","costItemCategory"],["分部分项","ext3"],["特征描述","featureDescription"],["工作内容","ext4"],["分包模式","subcontractMode"],["甲供材","employerSuppliedMaterial"],["计算规则","ext5"],["计量单位","measurementUnit"],["备注","q9"]],"eco_environment.strategy":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["实施项目名称","relatedProject"],["地理位置","ext1"],["项目业态","ext2"],["业主属性","ext3"],["合同签订时间","planDate"],["含税合同额（万元）",null],["策划品类","planningCategory"],["策划主题","subject"],["策划类型","q9"],["策划背景","contentSummary"],["策划内容及目标",null],["策划重点及风险提示",null],["实施路径",null],["本策划应用载体",null],["策划人","planningOwner"],["联系方式",null],["备注","remark"]],"eco_environment.knowledge":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["知识类别","knowledgeType"],["知识类型","ext1"],["内容摘要","contentSummary"],["知识编号","q6"],["知识名称","subject"],["维护人","owner"],["联系方式","contactPhone"],["备注","remark"],["附件",null]],"eco_environment.template":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["模板库类型","q3"],["编号","ext1"],["模板库名称","subject"],["分供模式","ext2"],["实施日期","ext3"],["模板当前状态",null],["维护人","owner"],["联系方式","contactPhone"],["备注","remark"],["附件",null]],"water_hydropower.resource":[["二级单位","unitLevel2"],["分供商名称","supplierName"],["资源分类","resourceCategory"],["资源标签","supplyContent"],["主营业务","ext1"],["主营区域","ext2"],["联系人",null],["联系方式",null],["合作项目名称","projectName"],["项目所在省市","province"],["我方对接人员",null],["我方联系方式",null],["资源类型","q7"],["合作履约年度","q8"]],"water_hydropower.expert":[["二级单位","unitLevel2"],["专家姓名","expertName"],["专家品类","domainTags"],["所在机构","expertPosition"],["专家岗位","ext1"],["职称","professionalTitle"],["联系方式","contactPhone"],["专家类型","expertCategory"],["深耕领域标签","ext2"],["从业年限","workYears"],["此专业工作履历","ext3"],["项目所在省市区","q10"],["项目所在市/区","q11"]],"water_hydropower.price":[["业态","q1"],["细分领域","q2"],["项目名称","costItemCategory"],["合同名称","q3"],["合同清单项","ext4"],["项目特征","featureDescription"],["工作内容","ext5"],["工程量计算规则","ext6"],["材料设备供应","subcontractMode"],["价格类型","q9"],["计量单位","measurementUnit"],["数据来源及所在地","region"],["备注","q11"]],"water_hydropower.strategy":[["二级单位","unitLevel2"],["业态","ext1"],["品类","ext2"],["策划类型","planningCategory"],["项目名称","relatedProject"],["策划名称","subject"],["策划背景","contentSummary"],["具体策划内容","q7"],["策划成效","planningEffect"],["策划负责人","planningOwner"],["负责人联系方式","contactPhone"]],"water_hydropower.knowledge":[["主题","subject"],["知识类型","knowledgeType"],["适用场景","applicableScope"],["关键词","keywords"],["内容摘要","contentSummary"],["来源","source"],["发布日期","publicationDate"],["附件","ext2"],["附件",null]],"water_hydropower.template":[["内容分类","contentCategory"],["内容标签","contentTags"],["适用阶段","applicableStage"],["核心条款或修订建议","keyClauses"],["核心附件或法院判例来源","ext1"],["备注","q5"],["附件",null]],"new_energy.resource":[["二级单位","unitLevel2"],["分供商名称","supplierName"],["资源分类","resourceCategory"],["资源标签","supplyContent"],["主营业务","ext2"],["主营区域","ext3"],["联系人","contactName"],["联系方式","contactPhone"],["项目名称",null],["项目所在省、市","province"],["我方对接人员",null],["我方联系方式",null],["合作履约年度","q7"]],"new_energy.expert":[["二级单位","unitLevel2"],["专家姓名","expertName"],["专家品类","domainTags"],["所在机构","expertPosition"],["专家岗位","ext1"],["职称","professionalTitle"],["联系方式","contactPhone"],["专家类型","expertCategory"],["深耕领域标签","ext2"],["从业年限","workYears"],["此专业工作履历","ext3"],["项目所在省市区","q10"]],"new_energy.price":[["工程类别","costItemCategory"],["清单名称","ext1"],["项目特征","featureDescription"],["工作内容","ext2"],["工程量计算规则","ext3"],["材料设备供应","subcontractMode"],["价格类型","q7"],["计量单位",null],["数据来源所在地","region"],["备注","remark"]],"new_energy.strategy":[["二级单位","unitLevel2"],["三级单位","unitLevel3"],["业态","q3"],["专业","q4"],["品类","ext3"],["策划类型","planningCategory"],["项目名称","relatedProject"],["策划名称","subject"],["策划背景","contentSummary"],["具体策划内容","ext4"],["策划成效","q10"],["策划负责人","planningOwner"],["负责人联系方式","contactPhone"]],"new_energy.knowledge":[["品类","ext1"],["主题","subject"],["知识类型","knowledgeType"],["适用场景","applicableScope"],["关键词","keywords"],["内容摘要","contentSummary"],["来源","source"],["发布日期或有效期",null],["核心附件","ext2"],["附件",null]],"new_energy.template":[["内容分类","contentCategory"],["适用阶段","applicableStage"],["内容标签","contentTags"],["核心条款或修订建议","keyClauses"],["核心附件或法院判例来源","ext1"],["备注","remark"],["附件",null]],"commercial_asset_operation.resource":[["二级单位","unitLevel2"],["三家单位","ext1"],["项目所在市区","q3"],["分供商名称","supplierName"],["资源品类","resourceCategory"],["资源分类","ext2"],["对接人联系方式","contactPhone"],["对接人","contactName"],["项目来源","ext3"]],"commercial_asset_operation.expert":[["专家类型","expertCategory"],["姓名","expertName"],["联系方式","contactPhone"],["年限","workYears"],["单位","ext1"],["专家领域","ext2"]],"commercial_asset_operation.price":[["内容","costItemCategory"],["单位","measurementUnit"],["数据来源","priceSource"],["备注","remark"]],"commercial_asset_operation.strategy":[["二级单位","unitLevel2"],["所属产品线","q2"],["策略库名称","q3"]],"commercial_asset_operation.knowledge":[["二级单位","unitLevel2"],["所属产品线","q2"],["知识名称","subject"],["编制部门","q4"],["附件",null]],"commercial_asset_operation.template":[["二级单位","unitLevel2"],["所属产品线","q2"],["所属板块","q3"],["模版名称",null],["适用阶段","applicableStage"],["附件",null]],"sports_venue_operation.resource":[["项目","q1"],["类别1","q2"],["单位全称","supplierName"],["对方业务经办人姓名","q4"],["对方业务经办人联系方式","q5"],["合作内容","supplyContent"],["类别","ext1"],["是否有过合作","ext3"],["备注说明","q9"]],"sports_venue_operation.expert":[["姓名","expertName"],["性别","ext1"],["任职信息","q3"],["相关从业年限","workYears"],["专家类型","expertCategory"],["专业领域","domainTags"],["服务内容","q7"],["地域覆盖","ext2"],["联系方式","contactPhone"]],"sports_venue_operation.price":[["成本内容","costItemCategory"],["项目名称","ext1"],["工作内容","ext2"],["单位","measurementUnit"],["税率","ext3"],["备注","remark"]],"sports_venue_operation.strategy":[["采购大类","q1"],["采购中类","q2"],["采购小类","q3"],["卡拉杰克模型","q4"]],"sports_venue_operation.knowledge":[["二级单位","q1"],["所属产品线","q2"],["知识名称",null],["编制部门","q4"],["附件",null]],"sports_venue_operation.template":[["二级单位","unitLevel2"],["所属产品线","q2"],["所属板块","q3"],["模版名称",null],["适用阶段","applicableStage"],["附件",null]]};

  var NAMES = ['张明远', '李慧敏', '王建国', '陈晓峰', '刘志强', '赵文博', '孙立新', '周海涛', '吴晓东', '郑凯文', '马思远', '胡雪梅', '林志远', '何俊杰', '高文静', '罗建华', '谢明哲', '韩晓峰', '唐国强', '冯思雨'];
  var PROVINCES = ['江苏省', '四川省', '广东省', '上海市', '浙江省', '山东省', '河南省', '湖北省', '湖南省', '福建省', '安徽省', '陕西省', '云南省', '贵州省', '辽宁省', '北京市'];
  var CITIES = ['南京市', '成都市', '深圳市', '浦东新区', '杭州市', '济南市', '郑州市', '武汉市', '长沙市', '福州市', '合肥市', '西安市', '昆明市', '贵阳市', '沈阳市', '朝阳区'];
  var REGIONS = ['华东区域', '华南区域', '华北区域', '华中区域', '西南区域', '西北区域', '东北区域'];
  var BRANDS = ['中建科工', '海尔', '格力', '西门子', '施耐德', '三棵树', '东方雨虹', '北新建材', '正泰', 'ABB', '远大', '亚士'];
  var SPECS = ['DN100×3.0', 'C30', 'Φ25×2.5', '2000×1200×50', 'M12×80', 'ZR-YJV-4×25+1×16', '80型', 'II级', '600×600', '1500×800×32', 'Q355B', '0.8mm厚'];
  var MEASURE_UNITS = ['m', '㎡', 'm³', 't', '台', '套', '个', '根', '樘', '项', '块', '组'];
  var COMPANIES = ['中建八局第一建设有限公司', '华东建筑安装工程有限公司', '城市建设集团有限公司', '中南机电安装工程有限公司', '北方建材供应有限公司', '华东装饰工程有限公司', '西南建设工程有限公司', '华南幕墙科技有限公司', '中建科工集团有限公司', '国泰设备租赁有限公司'];
  var PROJECTS = ['航站楼扩建工程', '医院综合楼工程', '商业综合体工程', '科创产业园工程', '轨道交通站房工程', '市政道路提升工程', '会展中心工程', '数据中心机房工程', '文化体育中心工程'];
  var TYPES = ['通用类', '专业类', '综合类', '专项类'];
  var MODES = ['标准模式', '专项模式', '综合模式', '辅助模式'];
  var LEVELS = ['一级', '二级', '三级', '四级'];
  var DEPTS = ['工程管理部', '商务管理部', '技术质量部', '采购管理部'];
  var DOMAINS = ['房建', '基础设施', '机电安装', '装饰装修'];
  var STATUSES = ['有效', '进行中', '待复核', '已完成'];
  var TAGS = ['重点推广', '常规应用', '示范项目', '储备资源'];
  var CERTS = ['国标', '行标', '美标', 'CE认证', '3C认证'];
  var PAYMENTS = ['月结30天', '货到付款', '预付30%', '验收后付款'];
  var PLAN_CATS = ['设计优化', '方案优化', '成本管控', '采购策划'];

  function pad(value, len) {
    var text = String(value);
    while (text.length < len) text = '0' + text;
    return text;
  }

  function str(value) {
    if (value == null) return '';
    if (Array.isArray(value)) return value.join('、');
    return String(value).trim();
  }

  function hashOf(text) {
    var h = 0;
    for (var i = 0; i < text.length; i += 1) h = (h * 31 + text.charCodeAt(i)) % 9973;
    return h;
  }

  function isPhoneLabel(label) {
    return /联系方式|电话|手机/.test(label);
  }

  function isDateLabel(label) {
    return /时间|日期/.test(label);
  }

  function isNumericLabel(label) {
    if (isDateLabel(label) || isPhoneLabel(label)) return false;
    return /金额|额$|额\d|中标额|收入|成本|产值|盈亏|效益|单价|价格$|数量|工程量|含量|注册资本|注册资金|实缴资本|实缴资金|降低率|效益率|率$|年限|年份/.test(label);
  }

  function isTextLabel(label) {
    return /履历|业绩|内容|说明|备注|建议|依据|案例|措施|目标|重点|路径|规则|描述|方案|详情|范围|简介|标准|场景|载体|风险|过程|支出|经营|服务|材质|条款|条款|要求|计划|经验|结论|应用/.test(label);
  }

  function inferType(label) {
    if (isPhoneLabel(label)) return 'string';
    if (isDateLabel(label)) return 'date';
    if (isTextLabel(label)) return 'text';
    if (isNumericLabel(label)) return 'decimal';
    return 'string';
  }

  function inferWidth(label) {
    if (isPhoneLabel(label)) return 120;
    if (isDateLabel(label)) return 112;
    if (/ID$|编号|编码|代码/.test(label)) return 130;
    if (isTextLabel(label)) return 240;
    if (isNumericLabel(label)) return 100;
    var len = Array.from(label).length;
    return Math.max(110, Math.min(260, len * 16 + 40));
  }

  function makeSyntheticField(label, code, order) {
    var type = inferType(label);
    return {
      code: code,
      name: label,
      type: type,
      widget: type === 'text' ? 'textarea' : (type === 'date' ? 'date' : 'text'),
      required: false,
      nullable: true,
      queryable: false,
      keywordSearchable: true,
      listVisible: true,
      detailVisible: false,
      sortable: false,
      width: inferWidth(label),
      group: '列表信息',
      maskRule: isPhoneLabel(label) ? 'phone' : 'none',
      unit: null,
      precision: null,
      options: null,
      editable: false,
      listPriority: 'normal',
      placeholder: '',
      queryMode: 'text',
      listOnly: true,
      listOrder: order,
      listLabel: label
    };
  }

  function baseProject(rec, lineName) {
    var fields = rec.fields || {};
    var keys = ['projectName', 'project', 'relatedProject', 'costItemCategory', 'subject', 'materialName', 'itemName'];
    for (var i = 0; i < keys.length; i += 1) {
      var value = str(fields[keys[i]]);
      if (value) return value;
    }
    return lineName + '项目';
  }

  function genValue(label, field, rec, idx, lineId, lineName, seed) {
    var fields = rec.fields || {};
    var n = idx + seed * 5 + hashOf(label);
    var project = baseProject(rec, lineName);

    if (label === '附件') {
      var atts = (rec.attachments || []).filter(function (att) { return att && att.attachmentStatus !== 'deleted'; });
      return atts.length ? (atts[0].fileName || '附件1份') : '';
    }
    if (label.indexOf('附件ID') === 0) return 'ATT-' + pad(idx + 1, 6);
    if (label === '附件文件名') return '附件资料（演示）.pdf';
    if (/统一社会信用代码/.test(label)) return '91310000MA1FL0' + pad(idx % 1000, 3) + 'X';
    if (/邮箱/.test(label)) return 'contact' + (idx + 1) + '@example.com';
    if (isPhoneLabel(label)) return '138' + String(10000000 + idx * 137 + seed * 13).slice(-8);
    if (/地址|住所/.test(label)) return CITIES[n % CITIES.length] + ['中山路', '人民路', '科技大道', '建设路'][n % 4] + (1 + n % 99) + '号';
    if (isDateLabel(label)) {
      if (label.indexOf('有效期') > -1 && label.indexOf('，') > -1) {
        return '2026-01-01 至 2027-12-31';
      }
      return '2026-' + pad(1 + ((idx * 3 + seed) % 12), 2) + '-' + pad(1 + ((idx * 7 + seed) % 28), 2);
    }
    if (/是否/.test(label)) return idx % 4 === 0 ? '是' : '否';
    if (/年度/.test(label)) return '202' + (3 + ((idx + seed) % 4)) + '年度';
    if (/年份/.test(label)) return '202' + (2 + ((idx + seed) % 5));

    if (/省市区|省、市|所属省市|项目所在省市/.test(label)) return PROVINCES[n % PROVINCES.length] + CITIES[(n * 3) % CITIES.length];
    if (/市\/区|市区|城市|^市$/.test(label)) return CITIES[n % CITIES.length];
    if (/省份|覆盖省份|^省$/.test(label)) return PROVINCES[n % PROVINCES.length];
    if (/国家|国别/.test(label)) return ['中国', '中国', '中国', '新加坡', '马来西亚'][n % 5];
    if (/区域|主营区域|服务区域|经验区域/.test(label)) return REGIONS[n % REGIONS.length];

    if (/品牌$/.test(label)) return BRANDS[n % BRANDS.length];
    if (/规格型号/.test(label)) return SPECS[n % SPECS.length];
    if (/计量单位|^单位$/.test(label)) return MEASURE_UNITS[n % MEASURE_UNITS.length];
    if (/纳税人/.test(label)) return ['一般纳税人', '小规模纳税人'][n % 2];
    if (/企业规模/.test(label)) return ['大型企业', '中型企业', '小型企业'][n % 3];
    if (/资质|分包资质/.test(label)) return ['一级', '二级', '三级', '甲级', '乙级'][n % 5];
    if (/认证|取得标准/.test(label)) return CERTS[n % CERTS.length];
    if (/付款条件/.test(label)) return PAYMENTS[n % PAYMENTS.length];
    if (/当前状态|模板当前状态|知识当前状态/.test(label)) return ['启用', '有效', '待更新', '归档'][n % 4];
    if (/实施进度|当前实施进度/.test(label)) return ['已完成', '实施中', '待启动', '验收中'][n % 4];
    if (/策划类别|策划类型|策化类别/.test(label)) return PLAN_CATS[n % PLAN_CATS.length];
    if (/品牌评级|合作评级|资源评级|履约评级/.test(label)) return LEVELS[n % LEVELS.length];
    if (/资源性质/.test(label)) return ['内部资源', '外部资源', '战略资源', '储备资源'][n % 4];
    if (/资源一级标签|资源二级标签|资源标签/.test(label)) return TAGS[n % TAGS.length];
    if (/模板类型|模板类别|模板库类型/.test(label)) return ['技术方案模板', '施工组织模板', '成本测算模板', '管理流程模板'][n % 4];
    if (/知识类型/.test(label)) return ['技术方案', '施工工艺', '质量控制', '安全管理'][n % 4];
    if (/是否为生产厂家/.test(label)) return n % 2 === 0 ? '是' : '否';

    if (/^专家ID$/.test(label)) return 'EXP-' + pad(idx + 1, 4);
    if (/^分供商ID$/.test(label)) return 'SUP-' + pad(idx + 1, 4);
    if (/员工编号/.test(label)) return 'EMP-' + pad(idx + 1, 4);
    if (/资质证书编号/.test(label)) return 'ZS-' + pad(idx + 1, 4) + '-' + (n % 3 + 1);
    if (/ID$|编号|编码|代码/.test(label)) return 'NO-' + pad(idx + 1, 4);

    if (/联系人|姓名|负责人|对接人|法人|维护人|作者|责任人/.test(label)) return NAMES[n % NAMES.length];
    if (/职务|职位|岗位|任职/.test(label)) return ['项目经理', '技术总工', '商务经理', '专业工程师'][n % 4];
    if (/单位$|公司$|合作单位|分供商名称/.test(label)) return COMPANIES[n % COMPANIES.length];

    if (isNumericLabel(label)) {
      if (/率$|降低率|效益率/.test(label)) return Math.round((5 + (n * 7) % 30) * 10) / 10;
      if (/注册资本|注册资金|实缴资本|实缴资金/.test(label)) return Math.round((500 + (n * 137) % 9500) * 100) / 100;
      if (/年限/.test(label)) return 3 + (n % 20);
      if (/数量|工程量|含量/.test(label)) return Math.round((10 + (n * 3.5) % 190) * 100) / 100;
      if (/万元/.test(label) === false && /（元）|\(元\)|：元|:元/.test(label)) return Math.round((10000 + (n * 7919) % 850000) * 100) / 100;
      if (/万元/.test(label)) return Math.round((20 + (n * 13.7) % 480) * 100) / 100;
      return Math.round((100 + (n * 27.3) % 900) * 100) / 100;
    }

    if (isTextLabel(label)) {
      if (/履历/.test(label)) return '参与' + project + '等' + (3 + n % 8) + '个项目的相关工作，具备完整实施经验（演示）';
      if (/业绩/.test(label)) return '近三年完成' + project + '等' + (5 + n % 10) + '项同类工程（演示）';
      if (/经营范围/.test(label)) return '建筑材料销售、工程施工、技术服务与咨询（演示）';
      if (/备注|说明/.test(label)) return '信息来源于项目填报，使用前请复核（演示）';
      if (/风险|重点/.test(label)) return '重点关注实施条件变化、材料价格波动与现场配合界面（演示）';
      if (/建议/.test(label)) return '建议结合项目实际工况推广应用，并持续补充案例数据（演示）';
      return '围绕' + project + '形成的' + label + '（演示示例' + (1 + n % 6) + '）';
    }

    if (/状态|进度|阶段/.test(label)) return STATUSES[n % STATUSES.length];
    if (/模式|方式|价包|条件/.test(label)) return MODES[n % MODES.length];
    if (/层级|级别|板块/.test(label)) return LEVELS[n % LEVELS.length];
    if (/部门|体系/.test(label)) return DEPTS[n % DEPTS.length];
    if (/类型|类别|分类|性质|规模|标准|来源|标签|领域|专业|方向|业态|领域/.test(label)) return TYPES[n % TYPES.length];
    if (/区域|地点|所在地/.test(label)) return PROVINCES[n % PROVINCES.length];
    return label + '示例' + (1 + n % 9);
  }

  function applyConfig(key, entries) {
    var schema = D.SCHEMAS[key];
    var dataset = D.DATASETS[key];
    if (!schema || !entries) return;
    var byCode = {};
    var used = {};
    schema.forEach(function (field) {
      byCode[field.code] = field;
      field.listVisible = false;
      delete field.listOrder;
      delete field.listLabel;
    });
    var synthetic = [];
    entries.forEach(function (entry, idx) {
      var label = entry[0];
      var reuseCode = entry[1];
      var field = reuseCode && byCode[reuseCode] && !used[reuseCode] ? byCode[reuseCode] : null;
      if (field) {
        used[reuseCode] = true;
      } else {
        var code = 'lf' + (synthetic.length + 1);
        while (byCode[code]) code += '_';
        field = makeSyntheticField(label, code, idx);
        schema.push(field);
        byCode[code] = field;
        used[code] = true;
        synthetic.push({ field: field, label: label });
      }
      field.listVisible = true;
      field.listOrder = idx;
      field.listLabel = label;
    });
    if (!dataset || !dataset.records || !synthetic.length) return;
    var lineId = key.split('.')[0];
    var lineName = lineId;
    (D.BUSINESS_LINES || []).some(function (bl) {
      if (bl.id === lineId) { lineName = bl.name; return true; }
      return false;
    });
    dataset.records.forEach(function (rec, recIdx) {
      synthetic.forEach(function (item, sIdx) {
        rec.fields[item.field.code] = genValue(item.label, item.field, rec, recIdx, lineId, lineName, sIdx + 1);
      });
    });
  }

  Object.keys(LIST_CONFIG).forEach(function (key) {
    applyConfig(key, LIST_CONFIG[key]);
  });
})(window);
