import React, { createContext, useContext, useState, useEffect } from 'react';

export interface SensitivityLevel {
  id: string;
  code: string;
  name: string;
  priority: number; // 1 = lowest, 4 = highest (or display order)
  feature: string;
  typicalData: string;
  controlTone: string;
  fieldCount: number;
  updatedAt: string;
}

export interface CategoryNode {
  id: string;
  name: string;
  code: string;
  parentId: string | null;
  ownerDept: string;
  description: string;
  children?: CategoryNode[];
}

export interface SensitiveWordRule {
  id: string;
  word: string;
  matchType: '关键词' | '正则表达式';
  targetScope: '字段英文名' | '字段中文名' | '业务数据' | '全范围';
  pattern: string;
  level: string;
  category: string;
  status: '已启用' | '已停用';
  hitCount: number;
  source: '自定义' | '国家标准库' | '行业规范库';
  updatedAt: string;
}

export interface ScanTask {
  id: string;
  name: string;
  partition: string;
  dataSource: string;
  wordCount: number;
  scanScope: '全库扫描' | '初次全库+周期增量' | '精准扫描';
  scheduleType: '手动执行' | '周期调度' | '失败自动重跑';
  cronExpr: string;
  status: '运行中' | '待执行' | '已冻结' | '已完成';
  lastRunAt: string;
  hitFields: number;
}

export interface ScanRunInstance {
  id: string;
  taskId: string;
  taskName: string;
  status: '成功' | '失败' | '运行中' | '已终止';
  startTime: string;
  endTime: string;
  duration: string;
  scannedTables: number;
  hitCount: number;
  progress: number;
}

export interface ScanRunHit {
  id: string;
  runId: string;
  partition: string;
  tableName: string;
  fieldName: string;
  fieldComment: string;
  sampleData: string;
  matchedWord: string;
  category: string;
  level: string;
  addedToDb: boolean;
}

export interface SensitiveAsset {
  id: string;
  dataSource: string;
  tableName: string;
  fieldName: string;
  fieldComment: string;
  sampleData: string;
  category: string;
  level: string;
  tags: string[];
  maskAlgo: string;
  owner: string;
  reviewStatus: '已确认' | '待复核';
  updatedAt: string;
}

export interface MaskRuleItem {
  id: string;
  algoType: 'char' | 'keyword' | 'round' | 'shift' | 'encrypt' | 'hash' | 'sql';
  name: string;
  level: string;
  isBuiltIn: boolean;
  configSummary: string;
  sampleInput: string;
  params: Record<string, string | number>;
  updatedAt: string;
}

export interface MaskTemplateItem {
  id: string;
  name: string;
  domain: string;
  matchType: '字段名+内容' | '分类分级驱动' | '正则特征';
  algorithmIds: string[];
  algorithmNames: string[];
  enabled: boolean;
  refCount: number;
  updatedAt: string;
}

export interface LiveAuditEntry {
  id: string;
  time: string;
  actor: string;
  role: string;
  module: string;
  action: string;
  target: string;
  result: '成功' | '拦截' | '告警';
}

const INITIAL_LEVELS: SensitivityLevel[] = [
  {
    id: 'lvl-1',
    code: 'L1',
    name: 'L1 公开',
    priority: 1,
    feature: '可对外公开，泄露不造成损害',
    typicalData: '公开的部门介绍、人员简介、服务网点公告',
    controlTone: '常规记录',
    fieldCount: 1248,
    updatedAt: '2026-12-10 09:30',
  },
  {
    id: 'lvl-2',
    code: 'L2',
    name: 'L2 内部',
    priority: 2,
    feature: '限本单位使用，泄露造成轻微影响',
    typicalData: '排班计划、库存台账、一般运营统计指标',
    controlTone: '访问控制 + 操作留痕',
    fieldCount: 2860,
    updatedAt: '2026-12-12 14:15',
  },
  {
    id: 'lvl-3',
    code: 'L3',
    name: 'L3 敏感',
    priority: 3,
    feature: '涉及个人身份或业务办理信息，泄露造成较大影响',
    typicalData: '姓名、手机号、住址、业务办理记录、支付流水',
    controlTone: '脱敏 + 加密 + 严格授权',
    fieldCount: 1642,
    updatedAt: '2026-12-15 16:40',
  },
  {
    id: 'lvl-4',
    code: 'L4',
    name: 'L4 核心',
    priority: 4,
    feature: '涉及特殊类别个人信息或高敏业务，泄露造成严重后果',
    typicalData: '身份证号、银行账户、征信记录、生物特征、行踪轨迹',
    controlTone: '强脱敏 + 加密 + 双人授权 + 全程审计',
    fieldCount: 518,
    updatedAt: '2026-12-16 11:05',
  },
];

const INITIAL_CATEGORIES: CategoryNode[] = [
  {
    id: 'cat-1',
    name: '企业信息',
    code: 'ENT',
    parentId: null,
    ownerDept: '企业运营管理部',
    description: '企业主体登记、经营、财税及合作渠道基础信息域',
    children: [
      {
        id: 'cat-1-1',
        name: '经营信息',
        code: 'ENT-BIZ',
        parentId: 'cat-1',
        ownerDept: '业务发展部',
        description: '营业执照、合同履约台账、订单及客户业务办理记录',
      },
      {
        id: 'cat-1-2',
        name: '银行信息',
        code: 'ENT-BANK',
        parentId: 'cat-1',
        ownerDept: '财务结算中心',
        description: '对公结算账户、开户行联行号、资金流水与发票信息',
      },
      {
        id: 'cat-1-3',
        name: '供应链与合作方',
        code: 'ENT-SUP',
        parentId: 'cat-1',
        ownerDept: '采购供应部',
        description: '供应商资质、数据处理协议、外包驻场账号信息',
      },
    ],
  },
  {
    id: 'cat-2',
    name: '个人信息',
    code: 'PER',
    parentId: null,
    ownerDept: '数据安全管理部',
    description: '依据 GB/T 35273 与个保法划分的自然人身份及关联信息',
    children: [
      {
        id: 'cat-2-1',
        name: '个人身份标识',
        code: 'PER-ID',
        parentId: 'cat-2',
        ownerDept: '客户服务中心',
        description: '居民身份证号、护照号、港澳台通行证、工号与社会保障号',
      },
      {
        id: 'cat-2-2',
        name: '个人联系方式',
        code: 'PER-CONTACT',
        parentId: 'cat-2',
        ownerDept: '客户服务中心',
        description: '移动电话、固定电话、电子邮箱、通讯地址及紧急联系人',
      },
      {
        id: 'cat-2-3',
        name: '个人敏感财产与征信',
        code: 'PER-FIN',
        parentId: 'cat-2',
        ownerDept: '风控合规部',
        description: '个人银行卡号、交易密码密文、征信评分及收入证明',
      },
    ],
  },
  {
    id: 'cat-3',
    name: '系统与运维安全域',
    code: 'SYS',
    parentId: null,
    ownerDept: '信息中心运维部',
    description: '平台运行凭证、密钥索引、审计留痕与安全基线信息',
    children: [
      {
        id: 'cat-3-1',
        name: '凭证与密钥',
        code: 'SYS-KEY',
        parentId: 'cat-3',
        ownerDept: '信息安全处',
        description: 'API 访问令牌、SM4/AES 密钥索引、数据库连接口令',
      },
    ],
  },
];

const INITIAL_WORDS: SensitiveWordRule[] = [
  {
    id: 'sw-1',
    word: '中国居民身份证号',
    matchType: '正则表达式',
    targetScope: '全范围',
    pattern: '^[1-9]\\d{5}(19|20)\\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\\d|3[01])\\d{3}[\\dXx]$',
    level: 'L4 核心',
    category: '个人身份标识',
    status: '已启用',
    hitCount: 142,
    source: '国家标准库',
    updatedAt: '2026-12-15 10:20',
  },
  {
    id: 'sw-2',
    word: '中国大陆手机号',
    matchType: '正则表达式',
    targetScope: '业务数据',
    pattern: '^1[3-9]\\d{9}$',
    level: 'L3 敏感',
    category: '个人联系方式',
    status: '已启用',
    hitCount: 318,
    source: '国家标准库',
    updatedAt: '2026-12-15 10:25',
  },
  {
    id: 'sw-3',
    word: '银行卡号 / 对公账号',
    matchType: '正则表达式',
    targetScope: '全范围',
    pattern: '^[1-9]\\d{14,18}$',
    level: 'L4 核心',
    category: '银行信息',
    status: '已启用',
    hitCount: 89,
    source: '行业规范库',
    updatedAt: '2026-12-14 17:10',
  },
  {
    id: 'sw-4',
    word: '姓名字段关键词',
    matchType: '关键词',
    targetScope: '字段英文名',
    pattern: 'cust_name,user_name,real_name,姓名,联系人',
    level: 'L3 敏感',
    category: '个人身份标识',
    status: '已启用',
    hitCount: 274,
    source: '自定义',
    updatedAt: '2026-12-12 09:40',
  },
  {
    id: 'sw-5',
    word: '统一社会信用代码',
    matchType: '正则表达式',
    targetScope: '业务数据',
    pattern: '^[0-9A-HJ-NPQRTUWXY]{2}\\d{6}[0-9A-HJ-NPQRTUWXY]{10}$',
    level: 'L2 内部',
    category: '经营信息',
    status: '已启用',
    hitCount: 64,
    source: '国家标准库',
    updatedAt: '2026-12-11 16:05',
  },
  {
    id: 'sw-6',
    word: '电子邮箱地址',
    matchType: '正则表达式',
    targetScope: '全范围',
    pattern: '^[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}$',
    level: 'L3 敏感',
    category: '个人联系方式',
    status: '已启用',
    hitCount: 129,
    source: '国家标准库',
    updatedAt: '2026-12-10 11:30',
  },
];

const INITIAL_TASKS: ScanTask[] = [
  {
    id: 'TASK-2026-001',
    name: '核心交易库全量敏感字段普查',
    partition: '核心生产分区-A',
    dataSource: 'prod_core_mysql_01',
    wordCount: 42,
    scanScope: '全库扫描',
    scheduleType: '周期调度',
    cronExpr: '0 2 * * 1',
    status: '已完成',
    lastRunAt: '2026-12-17 02:00:00',
    hitFields: 186,
  },
  {
    id: 'TASK-2026-002',
    name: '财务结算库增量敏感识别',
    partition: '财务结算分区-B',
    dataSource: 'fin_settle_pg_02',
    wordCount: 28,
    scanScope: '初次全库+周期增量',
    scheduleType: '周期调度',
    cronExpr: '0 3 * * *',
    status: '运行中',
    lastRunAt: '2026-12-17 13:50:12',
    hitFields: 94,
  },
  {
    id: 'TASK-2026-003',
    name: '客户服务CRM表精准核查',
    partition: '业务分析分区-C',
    dataSource: 'crm_oracle_19c',
    wordCount: 35,
    scanScope: '精准扫描',
    scheduleType: '手动执行',
    cronExpr: '-',
    status: '待执行',
    lastRunAt: '2026-12-15 19:20:00',
    hitFields: 215,
  },
  {
    id: 'TASK-2026-004',
    name: '历史归档库达梦实例扫描',
    partition: '归档存储分区-D',
    dataSource: 'archive_dm8_01',
    wordCount: 19,
    scanScope: '全库扫描',
    scheduleType: '失败自动重跑',
    cronExpr: '0 4 * * 6',
    status: '已冻结',
    lastRunAt: '2026-12-10 04:00:00',
    hitFields: 47,
  },
];

const INITIAL_RUNS: ScanRunInstance[] = [
  {
    id: 'RUN-20261217-01',
    taskId: 'TASK-2026-002',
    taskName: '财务结算库增量敏感识别',
    status: '运行中',
    startTime: '2026-12-17 13:50:12',
    endTime: '-',
    duration: '15m 48s',
    scannedTables: 48,
    hitCount: 94,
    progress: 72,
  },
  {
    id: 'RUN-20261217-02',
    taskId: 'TASK-2026-001',
    taskName: '核心交易库全量敏感字段普查',
    status: '成功',
    startTime: '2026-12-17 02:00:00',
    endTime: '2026-12-17 02:18:34',
    duration: '18m 34s',
    scannedTables: 164,
    hitCount: 186,
    progress: 100,
  },
  {
    id: 'RUN-20261216-09',
    taskId: 'TASK-2026-003',
    taskName: '客户服务CRM表精准核查',
    status: '成功',
    startTime: '2026-12-16 19:20:00',
    endTime: '2026-12-16 19:26:11',
    duration: '6m 11s',
    scannedTables: 32,
    hitCount: 215,
    progress: 100,
  },
  {
    id: 'RUN-20261214-04',
    taskId: 'TASK-2026-004',
    taskName: '历史归档库达梦实例扫描',
    status: '失败',
    startTime: '2026-12-14 04:00:00',
    endTime: '2026-12-14 04:01:19',
    duration: '1m 19s',
    scannedTables: 5,
    hitCount: 0,
    progress: 12,
  },
];

const INITIAL_HITS: ScanRunHit[] = [
  {
    id: 'HIT-1001',
    runId: 'RUN-20261217-02',
    partition: '核心生产分区-A',
    tableName: 't_customer_base',
    fieldName: 'id_card_no',
    fieldComment: '客户证件号码',
    sampleData: '11010119900315281X',
    matchedWord: '中国居民身份证号',
    category: '个人身份标识',
    level: 'L4 核心',
    addedToDb: true,
  },
  {
    id: 'HIT-1002',
    runId: 'RUN-20261217-02',
    partition: '核心生产分区-A',
    tableName: 't_customer_base',
    fieldName: 'mobile_phone',
    fieldComment: '绑定手机号',
    sampleData: '13810924567',
    matchedWord: '中国大陆手机号',
    category: '个人联系方式',
    level: 'L3 敏感',
    addedToDb: false,
  },
  {
    id: 'HIT-1003',
    runId: 'RUN-20261217-01',
    partition: '财务结算分区-B',
    tableName: 't_settle_account',
    fieldName: 'bank_card_num',
    fieldComment: '结算银行卡号',
    sampleData: '6222021001129876543',
    matchedWord: '银行卡号 / 对公账号',
    category: '银行信息',
    level: 'L4 核心',
    addedToDb: false,
  },
  {
    id: 'HIT-1004',
    runId: 'RUN-20261216-09',
    partition: '业务分析分区-C',
    tableName: 't_service_ticket',
    fieldName: 'contact_email',
    fieldComment: '回访邮箱',
    sampleData: 'zhangwei@enterprise.cn',
    matchedWord: '电子邮箱地址',
    category: '个人联系方式',
    level: 'L3 敏感',
    addedToDb: false,
  },
  {
    id: 'HIT-1005',
    runId: 'RUN-20261216-09',
    partition: '业务分析分区-C',
    tableName: 't_corp_registry',
    fieldName: 'uscc_code',
    fieldComment: '统一社会信用代码',
    sampleData: '91110108MA01ABCD12',
    matchedWord: '统一社会信用代码',
    category: '经营信息',
    level: 'L2 内部',
    addedToDb: true,
  },
];

const INITIAL_ASSETS: SensitiveAsset[] = [
  {
    id: 'AST-001',
    dataSource: 'prod_core_mysql_01',
    tableName: 't_customer_base',
    fieldName: 'id_card_no',
    fieldComment: '客户证件号码',
    sampleData: '1101**********281X',
    category: '个人身份标识',
    level: 'L4 核心',
    tags: ['个人敏感信息', '强加密必选', '监管报送'],
    maskAlgo: '保留前4后2遮盖 / AES-256',
    owner: '李明 (客户中心)',
    reviewStatus: '已确认',
    updatedAt: '2026-12-17 09:10',
  },
  {
    id: 'AST-002',
    dataSource: 'prod_core_mysql_01',
    tableName: 't_customer_base',
    fieldName: 'cust_name',
    fieldComment: '客户姓名',
    sampleData: '张*',
    category: '个人身份标识',
    level: 'L3 敏感',
    tags: ['一般个人信息', '动态脱敏'],
    maskAlgo: '保留前1后0遮盖',
    owner: '李明 (客户中心)',
    reviewStatus: '已确认',
    updatedAt: '2026-12-16 15:20',
  },
  {
    id: 'AST-003',
    dataSource: 'fin_settle_pg_02',
    tableName: 't_pay_order',
    fieldName: 'payer_acct_no',
    fieldComment: '付款方银行账号',
    sampleData: '6222***********6543',
    category: '银行信息',
    level: 'L4 核心',
    tags: ['核心资金数据', '双人审批'],
    maskAlgo: '保留前4后4遮盖',
    owner: '王芳 (财务结算)',
    reviewStatus: '已确认',
    updatedAt: '2026-12-16 11:45',
  },
  {
    id: 'AST-004',
    dataSource: 'crm_oracle_19c',
    tableName: 't_corp_registry',
    fieldName: 'uscc_code',
    fieldComment: '统一社会信用代码',
    sampleData: '91110108MA01ABCD12',
    category: '经营信息',
    level: 'L2 内部',
    tags: ['企业主体'],
    maskAlgo: '暂不脱敏（内部留痕）',
    owner: '陈涛 (企业运营)',
    reviewStatus: '待复核',
    updatedAt: '2026-12-15 18:00',
  },
];

const INITIAL_MASK_RULES: MaskRuleItem[] = [
  {
    id: 'mr-char-1',
    algoType: 'char',
    name: '身份证保留前4后2遮盖',
    level: 'L4 核心',
    isBuiltIn: true,
    configSummary: '保留前 4 位，后 2 位，中间以 * 填充',
    sampleInput: '110101199001011234',
    params: { keepHead: 4, keepTail: 2, maskChar: '*' },
    updatedAt: '2026-12-10 10:00',
  },
  {
    id: 'mr-char-2',
    algoType: 'char',
    name: '手机号保留前3后4遮盖',
    level: 'L3 敏感',
    isBuiltIn: true,
    configSummary: '保留前 3 位，后 4 位，中间以 * 填充',
    sampleInput: '13812345678',
    params: { keepHead: 3, keepTail: 4, maskChar: '*' },
    updatedAt: '2026-12-10 10:00',
  },
  {
    id: 'mr-kw-1',
    algoType: 'keyword',
    name: '行政区随机码替换',
    level: 'L3 敏感',
    isBuiltIn: true,
    configSummary: '按行政区划词典映射为标准脱敏地域码',
    sampleInput: '北京市海淀区中关村南大街5号',
    params: { dictName: '行政区随机码表' },
    updatedAt: '2026-12-11 14:20',
  },
  {
    id: 'mr-kw-2',
    algoType: 'keyword',
    name: 'Bin码随机码表',
    level: 'L4 核心',
    isBuiltIn: true,
    configSummary: '银行卡前6位发卡行标识映射为仿真Bin码',
    sampleInput: '6222021001123456789',
    params: { dictName: 'Bin码随机码表' },
    updatedAt: '2026-12-11 14:22',
  },
  {
    id: 'mr-round-1',
    algoType: 'round',
    name: '金额保留整百取整',
    level: 'L2 内部',
    isBuiltIn: true,
    configSummary: '连续数值按百位向下取整，隐去零头精度',
    sampleInput: '98765.43',
    params: { mode: 'number-hundred', precision: 2 },
    updatedAt: '2026-12-12 09:00',
  },
  {
    id: 'mr-round-2',
    algoType: 'round',
    name: '时间戳保留至分钟',
    level: 'L2 内部',
    isBuiltIn: true,
    configSummary: '日期时间精确度降至分钟级（秒置00）',
    sampleInput: '2026-12-17 14:35:29',
    params: { mode: 'date-minute', precision: 0 },
    updatedAt: '2026-12-12 09:05',
  },
  {
    id: 'mr-shift-1',
    algoType: 'shift',
    name: '业务单号左移3位',
    level: 'L3 敏感',
    isBuiltIn: true,
    configSummary: '循环向左移位 3 个字符，支持逆向还原',
    sampleInput: 'ORD202612170089',
    params: { direction: 'left', steps: 3 },
    updatedAt: '2026-12-13 11:10',
  },
  {
    id: 'mr-enc-1',
    algoType: 'encrypt',
    name: 'AES-256 可溯源对称加密',
    level: 'L4 核心',
    isBuiltIn: true,
    configSummary: 'AES-256 密钥托管加密，授权后可解密溯源',
    sampleInput: '110101199001011234',
    params: { algorithm: 'AES-256', secretKey: 'SDP-KMS-2026-PROD' },
    updatedAt: '2026-12-14 15:00',
  },
  {
    id: 'mr-enc-2',
    algoType: 'encrypt',
    name: 'SM4 国密分组加密',
    level: 'L4 核心',
    isBuiltIn: true,
    configSummary: '国家商密 SM4 算法，密钥与密文分离托管',
    sampleInput: '6222021001129876543',
    params: { algorithm: 'SM4', secretKey: 'GM-SM4-ROOT-01' },
    updatedAt: '2026-12-14 15:10',
  },
  {
    id: 'mr-hash-1',
    algoType: 'hash',
    name: 'SHA-256 不可逆匿名哈希',
    level: 'L4 核心',
    isBuiltIn: true,
    configSummary: '输出 64 位十六进制摘要，自动匹配目标字段长度',
    sampleInput: '110101199001011234',
    params: { algo: 'SHA-256', targetLength: 64 },
    updatedAt: '2026-12-14 16:00',
  },
  {
    id: 'mr-sql-1',
    algoType: 'sql',
    name: '身份证号仿真转换',
    level: 'L4 核心',
    isBuiltIn: true,
    configSummary: '保留行政区划前6位，出生日期及顺序码仿真重构',
    sampleInput: '11010119900315281X',
    params: { sqlExpr: "REGEXP_REPLACE(col, '(\\\\d{6})\\\\d{8}(\\\\d{3}[\\\\dX])', '$119900101$2')" },
    updatedAt: '2026-12-15 09:30',
  },
  {
    id: 'mr-sql-2',
    algoType: 'sql',
    name: '座机仿真遮盖',
    level: 'L3 敏感',
    isBuiltIn: false,
    configSummary: '保留区号与末两位，中间号段替换为星号',
    sampleInput: '010-82654321',
    params: { sqlExpr: "CONCAT(SUBSTR(col,1,4), '****', SUBSTR(col,-2))" },
    updatedAt: '2026-12-15 10:15',
  },
];

const INITIAL_TEMPLATES: MaskTemplateItem[] = [
  {
    id: 'tpl-1',
    name: '登记域法人敏感信息模板',
    domain: '企业信息域',
    matchType: '分类分级驱动',
    algorithmIds: ['mr-char-1', 'mr-char-2', 'mr-kw-1', 'mr-enc-1', 'mr-sql-1'],
    algorithmNames: ['身份证保留前4后2', '手机号保留前3后4', '行政区随机码', 'AES-256加密', '身份证号仿真'],
    enabled: true,
    refCount: 14,
    updatedAt: '2026-12-16 10:30',
  },
  {
    id: 'tpl-2',
    name: '财务资金结算标准脱敏集',
    domain: '财务结算域',
    matchType: '字段名+内容',
    algorithmIds: ['mr-kw-2', 'mr-round-1', 'mr-enc-2'],
    algorithmNames: ['Bin码随机码表', '金额保留整百取整', 'SM4国密加密'],
    enabled: true,
    refCount: 9,
    updatedAt: '2026-12-15 14:10',
  },
  {
    id: 'tpl-3',
    name: '研发测试库全匿名发布模板',
    domain: '测试交付域',
    matchType: '正则特征',
    algorithmIds: ['mr-hash-1', 'mr-char-2', 'mr-round-2'],
    algorithmNames: ['SHA-256匿名哈希', '手机号保留前3后4', '时间戳保留至分钟'],
    enabled: false,
    refCount: 3,
    updatedAt: '2026-12-11 09:00',
  },
];

const INITIAL_AUDITS: LiveAuditEntry[] = [
  {
    id: 'AUD-9001',
    time: '2026-12-17 13:52:10',
    actor: '张伟',
    role: '数据安全管理员',
    module: '敏感识别任务管理',
    action: '触发扫描任务',
    target: '财务结算库增量敏感识别 (TASK-2026-002)',
    result: '成功',
  },
  {
    id: 'AUD-9002',
    time: '2026-12-17 11:24:05',
    actor: '李明',
    role: '数据Owner',
    module: '数据外发管控',
    action: '外发申请双人复核',
    target: 'OUT-2026-089 (合作机构季度对账明细)',
    result: '成功',
  },
  {
    id: 'AUD-9003',
    time: '2026-12-17 09:41:33',
    actor: 'bi_export_svc',
    role: '业务人员',
    module: '动态脱敏',
    action: '拦截非授权明文导出',
    target: 't_customer_base.id_card_no (50,000行)',
    result: '拦截',
  },
];

interface PlatformContextType {
  isAuthenticated: boolean;
  currentUser: { name: string; account: string; dept: string };
  currentRole: string;
  setCurrentRole: (role: string) => void;
  login: (account: string) => void;
  logout: () => void;

  levels: SensitivityLevel[];
  setLevels: React.Dispatch<React.SetStateAction<SensitivityLevel[]>>;
  categories: CategoryNode[];
  setCategories: React.Dispatch<React.SetStateAction<CategoryNode[]>>;
  sensitiveWords: SensitiveWordRule[];
  setSensitiveWords: React.Dispatch<React.SetStateAction<SensitiveWordRule[]>>;
  scanTasks: ScanTask[];
  setScanTasks: React.Dispatch<React.SetStateAction<ScanTask[]>>;
  scanRuns: ScanRunInstance[];
  setScanRuns: React.Dispatch<React.SetStateAction<ScanRunInstance[]>>;
  scanHits: ScanRunHit[];
  setScanHits: React.Dispatch<React.SetStateAction<ScanRunHit[]>>;
  sensitiveAssets: SensitiveAsset[];
  setSensitiveAssets: React.Dispatch<React.SetStateAction<SensitiveAsset[]>>;
  maskRules: MaskRuleItem[];
  setMaskRules: React.Dispatch<React.SetStateAction<MaskRuleItem[]>>;
  maskTemplates: MaskTemplateItem[];
  setMaskTemplates: React.Dispatch<React.SetStateAction<MaskTemplateItem[]>>;
  auditLogs: LiveAuditEntry[];
  recordAudit: (module: string, action: string, target: string, result?: '成功' | '拦截' | '告警') => void;
}

const PlatformContext = createContext<PlatformContextType | null>(null);

export const usePlatform = () => {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
};

export const PlatformProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('sdp_auth') === 'logged_in';
  });
  const [currentUser, setCurrentUser] = useState({
    name: '张伟',
    account: 'sec_admin',
    dept: '数据安全管理部',
  });
  const [currentRole, setCurrentRole] = useState('数据安全管理员');

  const [levels, setLevels] = useState<SensitivityLevel[]>(INITIAL_LEVELS);
  const [categories, setCategories] = useState<CategoryNode[]>(INITIAL_CATEGORIES);
  const [sensitiveWords, setSensitiveWords] = useState<SensitiveWordRule[]>(INITIAL_WORDS);
  const [scanTasks, setScanTasks] = useState<ScanTask[]>(INITIAL_TASKS);
  const [scanRuns, setScanRuns] = useState<ScanRunInstance[]>(INITIAL_RUNS);
  const [scanHits, setScanHits] = useState<ScanRunHit[]>(INITIAL_HITS);
  const [sensitiveAssets, setSensitiveAssets] = useState<SensitiveAsset[]>(INITIAL_ASSETS);
  const [maskRules, setMaskRules] = useState<MaskRuleItem[]>(INITIAL_MASK_RULES);
  const [maskTemplates, setMaskTemplates] = useState<MaskTemplateItem[]>(INITIAL_TEMPLATES);
  const [auditLogs, setAuditLogs] = useState<LiveAuditEntry[]>(INITIAL_AUDITS);

  const recordAudit = (
    module: string,
    action: string,
    target: string,
    result: '成功' | '拦截' | '告警' = '成功'
  ) => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const ts = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(
      now.getHours()
    )}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    setAuditLogs((prev) => [
      {
        id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
        time: ts,
        actor: currentUser.name,
        role: currentRole,
        module,
        action,
        target,
        result,
      },
      ...prev.slice(0, 99),
    ]);
  };

  const login = (account: string) => {
    localStorage.setItem('sdp_auth', 'logged_in');
    const isAuditor = account === 'auditor';
    const isOwner = account === 'data_owner';
    setCurrentUser({
      name: isAuditor ? '赵敏' : isOwner ? '李明' : '张伟',
      account,
      dept: isAuditor ? '内审合规部' : isOwner ? '财务结算中心' : '数据安全管理部',
    });
    setCurrentRole(
      isAuditor ? '审计员' : isOwner ? '数据Owner' : '数据安全管理员'
    );
    setIsAuthenticated(true);
    recordAudit('登录认证', '统一身份认证登录', `账号 ${account} 完成校验进入平台`, '成功');
  };

  const logout = () => {
    localStorage.setItem('sdp_auth', 'logged_out');
    setIsAuthenticated(false);
  };

  useEffect(() => {
    // Sync role title with user when role changes
    if (currentRole === '审计员') {
      setCurrentUser((u) => ({ ...u, dept: '内审合规部' }));
    } else if (currentRole === '数据Owner') {
      setCurrentUser((u) => ({ ...u, dept: '核心业务部门' }));
    } else {
      setCurrentUser((u) => ({ ...u, dept: '数据安全管理部' }));
    }
  }, [currentRole]);

  return (
    <PlatformContext.Provider
      value={{
        isAuthenticated,
        currentUser,
        currentRole,
        setCurrentRole,
        login,
        logout,
        levels,
        setLevels,
        categories,
        setCategories,
        sensitiveWords,
        setSensitiveWords,
        scanTasks,
        setScanTasks,
        scanRuns,
        setScanRuns,
        scanHits,
        setScanHits,
        sensitiveAssets,
        setSensitiveAssets,
        maskRules,
        setMaskRules,
        maskTemplates,
        setMaskTemplates,
        auditLogs,
        recordAudit,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
};
