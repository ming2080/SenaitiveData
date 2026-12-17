import { FeatureItem } from './featureRegistry';

export interface DomainColumn {
  key: string;
  label: string;
  kind?: 'text' | 'mono' | 'level' | 'status' | 'number';
}

export interface DomainRow {
  id: string;
  [key: string]: string;
}

export interface DomainBlueprint {
  entityTitle: string;
  primaryButtonLabel: string;
  secondaryButtonLabel: string;
  columns: DomainColumn[];
  rows: DomainRow[];
  kpis: Array<{ label: string; value: string; hint: string }>;
  chartBars: Array<{ label: string; value: number; pct: number }>;
  diffPairs: Array<{ object: string; leftVal: string; rightVal: string; matched: boolean; note: string }>;
  wizardSteps: Array<{ title: string; summary: string }>;
  treeNodes: Array<{ id: string; name: string; code: string; desc: string; children?: Array<{ id: string; name: string; code: string; desc: string }> }>;
  testPlaceholder: string;
}

interface DomainProfile {
  entity: string;
  columns: DomainColumn[];
  samples: Array<Record<string, string>>;
  kpis: Array<{ label: string; value: string; hint: string }>;
  testPlaceholder: string;
}

const DOMAIN_PROFILES: Record<string, DomainProfile> = {
  '敏感数据识别': {
    entity: '识别对象与策略',
    columns: [
      { key: 'name', label: '数据源 / 规则对象' },
      { key: 'target', label: '库表范围 / 匹配特征', kind: 'mono' },
      { key: 'level', label: '敏感级别', kind: 'level' },
      { key: 'metric', label: '扫描覆盖 / 命中率', kind: 'mono' },
      { key: 'owner', label: '责任部门' },
      { key: 'status', label: '执行状态', kind: 'status' },
    ],
    samples: [
      { name: '核心交易库 MySQL-01', target: 'prod_core.* (164表)', level: 'L4 核心', metric: '96.4%', owner: '信息中心', status: '已纳管' },
      { name: '财务结算库 PG-02', target: 'fin_settle.* (88表)', level: 'L4 核心', metric: '94.1%', owner: '财务结算部', status: '运行中' },
      { name: '客户CRM库 Oracle-19c', target: 'crm_prod.t_cust_*', level: 'L3 敏感', metric: '91.8%', owner: '客户服务中心', status: '已确认' },
      { name: '附件对象存储 MinIO', target: 'bucket/contracts/*', level: 'L3 敏感', metric: '88.5%', owner: '档案管理处', status: '待复核' },
      { name: '历史归档库 DM8', target: 'arch_2024.* (46表)', level: 'L2 内部', metric: '99.0%', owner: '数据治理组', status: '已完成' },
    ],
    kpis: [
      { label: '已纳管数据源', value: '28 个', hint: '纳管率 96.5% (目标≥95%)' },
      { label: '字段识别覆盖率', value: '94.6%', hint: '已覆盖 14,820 / 15,660 字段' },
      { label: '机器识别准确率', value: '93.2%', hint: '经人工复核校准' },
      { label: '待复核命中项', value: '42 条', hint: '10个工作日内闭环' },
    ],
    testPlaceholder: '11010119900315281X 或 字段名 mobile_phone',
  },
  '分类分级管理': {
    entity: '分类分级条目',
    columns: [
      { key: 'name', label: '数据项 / 表名', kind: 'mono' },
      { key: 'target', label: '所属业务域与系统' },
      { key: 'level', label: '当前分级', kind: 'level' },
      { key: 'metric', label: '判定依据 / 标准对照' },
      { key: 'owner', label: '数据Owner' },
      { key: 'status', label: '审批状态', kind: 'status' },
    ],
    samples: [
      { name: 't_cust_base.id_card', target: '个人信息域 / 核心交易', level: 'L4 核心', metric: 'GB/T 35273 核心个人身份', owner: '李明', status: '已确认' },
      { name: 't_pay_flow.acct_no', target: '财务结算域 / 支付平台', level: 'L4 核心', metric: '数据安全分级高敏资金类', owner: '王芳', status: '已审批' },
      { name: 't_order.recv_phone', target: '履约交付域 / 订单中心', level: 'L3 敏感', metric: '联系方式特征命中', owner: '陈涛', status: '审批中' },
      { name: 't_staff.shift_plan', target: '行政运营域 / OA系统', level: 'L2 内部', metric: '内部排班运营数据', owner: '刘洋', status: '已确认' },
      { name: 't_dept.public_intro', target: '公开信息域 / 门户库', level: 'L1 公开', metric: '对外公示资料', owner: '周敏', status: '已确认' },
    ],
    kpis: [
      { label: '分级完成率', value: '96.1%', hint: '目标 ≥95%' },
      { label: '核心/敏感字段', value: '2,160 项', hint: 'L4: 518 / L3: 1,642' },
      { label: '跨系统一致率', value: '97.8%', hint: '规则冲突 3 项待裁定' },
      { label: '同步下游策略', value: '100%', hint: '脱敏/权限实时联动' },
    ],
    testPlaceholder: '输入字段名或业务含义预览自动定级（如：银行卡号、备注）',
  },
  '脱敏任务管理': {
    entity: '脱敏执行任务',
    columns: [
      { key: 'name', label: '任务名称' },
      { key: 'target', label: '源库 → 目标库', kind: 'mono' },
      { key: 'level', label: '涉及最高级别', kind: 'level' },
      { key: 'metric', label: '处理吞吐 / 进度', kind: 'mono' },
      { key: 'owner', label: '执行策略 / 责任人' },
      { key: 'status', label: '任务状态', kind: 'status' },
    ],
    samples: [
      { name: 'UAT测试环境客户库抽取脱敏', target: 'prod_core → uat_core', level: 'L4 核心', metric: '24万行/分 · 100%', owner: '定时 02:00 / 张伟', status: '成功' },
      { name: '科研分析沙箱增量脱敏同步', target: 'fin_pg → sandbox_pg', level: 'L3 敏感', metric: '18万行/分 · 68%', owner: '增量位点 / 李明', status: '运行中' },
      { name: '外发合规数据回写任务', target: 'crm_ora → export_tmp', level: 'L4 核心', metric: '21万行/分 · 100%', owner: '依赖触发 / 王芳', status: '已完成' },
      { name: '历史备份库批量静态脱敏', target: 'arch_dm → arch_safe', level: 'L3 敏感', metric: '15万行/分 · 暂停', owner: '限流2并发 / 陈涛', status: '暂停' },
      { name: '开发联调库脱敏质量抽检', target: 'dev_db_03', level: 'L2 内部', metric: '抽样 5,000 行', owner: '自动校验 / 赵敏', status: '合格' },
    ],
    kpis: [
      { label: '静态脱敏吞吐', value: '24.2 万行/分', hint: '规范要求 ≥20万行/分' },
      { label: '任务成功率', value: '98.7%', hint: '连续失败自动转人工' },
      { label: '当前并发限流', value: '4 / 8 通道', hint: '低峰时段自动调度' },
      { label: '结果抽检合格率', value: '99.6%', hint: '无原文漏脱敏' },
    ],
    testPlaceholder: '输入任务编号或目标表进行比对/调度模拟',
  },
  '动态脱敏': {
    entity: '动态代理与策略',
    columns: [
      { key: 'name', label: '代理实例 / 策略名' },
      { key: 'target', label: '监听端口 / 作用库表', kind: 'mono' },
      { key: 'level', label: '管控分级', kind: 'level' },
      { key: 'metric', label: 'P95时延 / QPS', kind: 'mono' },
      { key: 'owner', label: '访问身份 / 应用账号' },
      { key: 'status', label: '运行状态', kind: 'status' },
    ],
    samples: [
      { name: '核心交易查询实时脱敏代理', target: '10.12.8.21:3307 → prod_core', level: 'L4 核心', metric: '28ms / 1,420 QPS', owner: 'crm_app_ro', status: '在线' },
      { name: '客服工单证件号动态遮盖', target: 't_ticket.id_card', level: 'L4 核心', metric: '19ms / 680 QPS', owner: 'cs_portal_svc', status: '生效' },
      { name: '结算对账白名单临时放行', target: 't_settle_detail.*', level: 'L3 敏感', metric: '到期 2026-12-31', owner: 'fin_audit_user', status: '已审批' },
      { name: 'BI自助查询SQL改写策略', target: 'SELECT * 全表改写', level: 'L3 敏感', metric: '拦截 14 次/日', owner: 'bi_query_ro', status: '生效' },
      { name: '双机热备备节点代理', target: '10.12.8.22:3307 (Standby)', level: 'L4 核心', metric: '心跳 2ms', owner: '自动故障切换', status: '正常' },
    ],
    kpis: [
      { label: '动态脱敏附加时延', value: '28.4 ms', hint: 'P95指标 ≤50 ms' },
      { label: '实时拦截/改写率', value: '100%', hint: '双机主备透明接管' },
      { label: '已绑定应用账号', value: '36 个', hint: '未绑定连接默认拒绝' },
      { label: '生效白名单', value: '5 项', hint: '均设有效期并全程留痕' },
    ],
    testPlaceholder: 'SELECT id_card_no, mobile_phone FROM t_customer_base LIMIT 20;',
  },
  '数据加密与密钥管理': {
    entity: '密钥与加密策略',
    columns: [
      { key: 'name', label: '密钥 / 加密对象' },
      { key: 'target', label: '算法套件 / 关联字段', kind: 'mono' },
      { key: 'level', label: '保护等级', kind: 'level' },
      { key: 'metric', label: '轮换周期 / 耗时', kind: 'mono' },
      { key: 'owner', label: '托管角色（三权分立）' },
      { key: 'status', label: '密钥状态', kind: 'status' },
    ],
    samples: [
      { name: 'KMS-SM4-CORE-01', target: 'SM4-CBC / t_cust.id_card', level: 'L4 核心', metric: '90天 / 0.4ms', owner: '密钥管理员(双人)', status: '已启用' },
      { name: 'KMS-AES256-FIN-02', target: 'AES-256-GCM / t_pay.acct', level: 'L4 核心', metric: '90天 / 0.3ms', owner: '安全审批员', status: '已启用' },
      { name: 'TLS1.3-API-GATEWAY', target: '双向证书 / 开放接口链路', level: 'L3 敏感', metric: '证书剩余 182 天', owner: '运维管理员', status: '正常' },
      { name: 'FPE-PHONE-INDEX-01', target: '保留格式加密 / 密文检索列', level: 'L3 敏感', metric: '180天 / 0.8ms', owner: '密钥管理员', status: '生效' },
      { name: 'KMS-OLD-2025Q4', target: 'AES-256 (历史存量解密)', level: 'L4 核心', metric: '已轮换替代', owner: '审计员监督', status: '已停用' },
    ],
    kpis: [
      { label: '托管加密密钥', value: '18 把', hint: '密钥与密文物理分离' },
      { label: '核心字段加密率', value: '100%', hint: 'L4字段全量密文落盘' },
      { label: '加解密平均耗时', value: '0.42 ms', hint: '吞吐满足高并发要求' },
      { label: '三权分立复核', value: '100%', hint: '申请/审批/使用分离' },
    ],
    testPlaceholder: '输入字段明文或密钥标识验证 SM4 / AES 密文检索与核查',
  },
  '访问控制与权限': {
    entity: '数据访问授权规则',
    columns: [
      { key: 'name', label: '权限策略 / 申请主体' },
      { key: 'target', label: '行列权限范围', kind: 'mono' },
      { key: 'level', label: '涉及数据分级', kind: 'level' },
      { key: 'metric', label: '授权期限 / 复核周期' },
      { key: 'owner', label: '审批与担保人' },
      { key: 'status', label: '权限状态', kind: 'status' },
    ],
    samples: [
      { name: '财务部行级数据隔离规则', target: 'dept_id = CURRENT_DEPT', level: 'L4 核心', metric: '长期 · 季度复核', owner: '王芳 / 张伟', status: '生效' },
      { name: '高敏证件号列级遮盖授权', target: 'id_card → 脱敏可见', level: 'L4 核心', metric: '30天临时授权', owner: '李明', status: '待复核' },
      { name: '离职调岗权限自动回收任务', target: 'HR同步 · 离职账号3个', level: 'L3 敏感', metric: '5分钟内同步', owner: '系统自动', status: '已完成' },
      { name: '办公网直连越权访问拦截', target: '拦截 192.168.50.x 批量拉取', level: 'L4 核心', metric: '实时阻断', owner: '安全中心', status: '拦截' },
      { name: '年度最小权限收敛清单', target: '长期未使用高敏权限 11 项', level: 'L3 敏感', metric: '建议收回', owner: '部门负责人', status: '待处理' },
    ],
    kpis: [
      { label: '权限复核完成率', value: '97.4%', hint: '未确认默认收紧' },
      { label: '过期未回收授权', value: '0 条', hint: '到期自动失效' },
      { label: '越权拦截次数', value: '27 次', hint: '本周实时阻断并留痕' },
      { label: '最小权限收敛率', value: '92.8%', hint: '消除共享与超权账号' },
    ],
    testPlaceholder: '输入用户账号或部门验证行级/列级可见字段模拟结果',
  },
  '审计与合规': {
    entity: '审计日志与合规项',
    columns: [
      { key: 'name', label: '审计事件 / 合规条款' },
      { key: 'target', label: '操作对象 / 适用法规', kind: 'mono' },
      { key: 'level', label: '风险 / 敏感等级', kind: 'level' },
      { key: 'metric', label: '留存 / 符合度', kind: 'mono' },
      { key: 'owner', label: '操作人 / 责任方' },
      { key: 'status', label: '核查状态', kind: 'status' },
    ],
    samples: [
      { name: '数据安全法-分类分级义务核查', target: 'DSL-Art.21 / 全平台资产', level: 'L4 核心', metric: '符合度 98%', owner: '数据安全部', status: '合格' },
      { name: '非工作时段大批量查询审计', target: 't_customer_base (12,000行)', level: 'L4 核心', metric: '留存 18 个月', owner: 'user_ops_09', status: '告警' },
      { name: '敏感字段导出行为交叉抽样', target: '导出台账 vs 业务日志', level: 'L3 敏感', metric: '一致率 100%', owner: '赵敏(审计员)', status: '已确认' },
      { name: '个保法-敏感个人信息告知评估', target: 'PIPL-Art.29 / 身份生物特征', level: 'L4 核心', metric: '1 项待补充材料', owner: '法务合规处', status: '需整改' },
      { name: '第三方外审只读临时账号', target: 'ext_audit_2026Q4', level: 'L2 内部', metric: '剩余 12 天', owner: '内审部', status: '生效' },
    ],
    kpis: [
      { label: '审计日志覆盖率', value: '100%', hint: '不可篡改留存 ≥12个月' },
      { label: '合规自查达标率', value: '96.5%', hint: '覆盖网安法/数安法/个保法' },
      { label: '事件定位耗时', value: '38 分钟', hint: '目标 ≤2小时完成初判' },
      { label: '审计整改闭环率', value: '95.2%', hint: '逾期自动升级督办' },
    ],
    testPlaceholder: '输入操作人、表名或法规条款编号检索完整操作链',
  },
  '数据外发管控': {
    entity: '数据外发申请与台账',
    columns: [
      { key: 'name', label: '外发事项 / 接收单位' },
      { key: 'target', label: '数据范围与外发渠道', kind: 'mono' },
      { key: 'level', label: '最高分级', kind: 'level' },
      { key: 'metric', label: '脱敏与水印 / 有效期' },
      { key: 'owner', label: '申请人 / 审批人' },
      { key: 'status', label: '外发状态', kind: 'status' },
    ],
    samples: [
      { name: 'OUT-2026-089 · 银联对账明细外发', target: '专线加密通道 · 18,400条', level: 'L4 核心', metric: '已脱敏+明暗水印 · 30天', owner: '李明 / 张伟', status: '已审批' },
      { name: 'OUT-2026-092 · 监管季度报送数据包', target: '加密光盘介质 · 4,200条', level: 'L4 核心', metric: '双水印+校验码 · 90天', owner: '王芳 / 负责人', status: '待审批' },
      { name: 'OUT-2026-081 · 合作律所争议核验资料', target: '加密邮件 · 320条', level: 'L3 敏感', metric: '已到期 · 需确认回收', owner: '陈涛', status: '超期' },
      { name: '未登记U盘拷贝拦截记录', target: '终端DLP上报 · PC-FIN-14', level: 'L4 核心', metric: '已阻断并留存指纹', owner: '终端探针', status: '拦截' },
    ],
    kpis: [
      { label: '外发登记与水印率', value: '100%', hint: '强制登记与双水印绑定' },
      { label: '按期回收率', value: '96.8%', hint: '目标 ≥95%' },
      { label: '协议签署完备率', value: '100%', hint: '无保密协议禁止外发' },
      { label: '绕过外传拦截', value: '4 起', hint: '终端联动阻断转调查' },
    ],
    testPlaceholder: '输入外发单号或接收方名称核验协议、水印及回收状态',
  },
  '告警与事件处置': {
    entity: '安全告警与处置单',
    columns: [
      { key: 'name', label: '告警事件 / 规则名称' },
      { key: 'target', label: '触发来源与涉及对象', kind: 'mono' },
      { key: 'level', label: '告警级别', kind: 'level' },
      { key: 'metric', label: '响应时限 / 聚合降噪', kind: 'mono' },
      { key: 'owner', label: '当前值班处置人' },
      { key: 'status', label: '处置状态', kind: 'status' },
    ],
    samples: [
      { name: '短时间高频导出核心证件字段', target: '10.12.4.88 → t_cust_base', level: 'L4 核心', metric: '30分钟内 (剩余14分)', owner: '张伟 (主班)', status: '处理中' },
      { name: '未登记数据库实例探测发现', target: '10.15.22.19:3306 (MySQL 8)', level: 'L3 敏感', metric: '2小时内', owner: '运维值班组', status: '待确认' },
      { name: '多次登录失败后异地成功登录', target: 'account: fin_export_02', level: 'L3 敏感', metric: '降噪合并 12→1 条', owner: '赵敏', status: '已复核' },
      { name: '跨域传输通道数据量突增 300%', target: 'CH-BRANCH-EAST', level: 'L2 内部', metric: '已核实业务对账', owner: '李明', status: '已完成' },
    ],
    kpis: [
      { label: '告警处置及时率', value: '98.2%', hint: 'L4 30分钟 / L3 2小时' },
      { label: '告警降噪压缩比', value: '74.5%', hint: '抑制重复无效提醒' },
      { label: '平均响应时长', value: '11.3 分钟', hint: '支持值班表自动升级' },
      { label: '处置复核通过率', value: '99.1%', hint: '必须填写具体措施方闭环' },
    ],
    testPlaceholder: '输入告警表达式或阈值条件进行试运行降噪测试',
  },
  '数据安全策略中心': {
    entity: '统一安全策略规则',
    columns: [
      { key: 'name', label: '策略名称 / 适用场景' },
      { key: 'target', label: '作用对象与范围', kind: 'mono' },
      { key: 'level', label: '关联分级', kind: 'level' },
      { key: 'metric', label: '灰度进度 / 命中次数', kind: 'mono' },
      { key: 'owner', label: '策略版本 / 责任人' },
      { key: 'status', label: '生命周期状态', kind: 'status' },
    ],
    samples: [
      { name: 'L4核心身份字段全链路强防护策略', target: '全系统 · 证件/银行卡字段', level: 'L4 核心', metric: '100%下发 · 48,210次', owner: 'v2.4 / 张伟', status: '生效' },
      { name: '研发测试供数自动脱敏策略模板', target: '测试环境抽取 · 14张宽表', level: 'L3 敏感', metric: '灰度 30% · 1,240次', owner: 'v1.8 / 李明', status: '试运行' },
      { name: '科研脱敏沙箱例外豁免申请', target: '仅限匿名化统计视图', level: 'L3 敏感', metric: '有效期 14 天', owner: 'v1.0 / 王芳', status: '审批中' },
      { name: '新旧策略优先级冲突检测项', target: '允许明文 vs 强制遮盖', level: 'L4 核心', metric: '按严格优先裁定', owner: '策略引擎', status: '待处理' },
    ],
    kpis: [
      { label: '敏感字段策略覆盖率', value: '94.8%', hint: '目标 ≥90%' },
      { label: '执行端下发同步率', value: '100%', hint: '代理/权限/终端版本一致' },
      { label: '发布前仿真通过率', value: '100%', hint: '未仿真禁止生产发布' },
      { label: '有效期内豁免项', value: '2 项', hint: '到期自动恢复原策略' },
    ],
    testPlaceholder: '输入字段分级与访问场景预览策略冲突判定与影响范围',
  },
  '数据销毁与生命周期': {
    entity: '数据留存与销毁任务',
    columns: [
      { key: 'name', label: '数据对象 / 销毁批次' },
      { key: 'target', label: '存放位置与副本范围', kind: 'mono' },
      { key: 'level', label: '数据分级', kind: 'level' },
      { key: 'metric', label: '留存期 / 清理进度', kind: 'mono' },
      { key: 'owner', label: '执行人 & 监督人' },
      { key: 'status', label: '生命周期状态', kind: 'status' },
    ],
    samples: [
      { name: '2023年临时测试脱敏数据集清理', target: 'uat_db.* + 备份快照', level: 'L3 敏感', metric: '已到期 · 覆写3次', owner: '张伟 / 赵敏(双人)', status: '已清理' },
      { name: '历史交易日志冷存储归档任务', target: 'obs_cold_archive/2021', level: 'L2 内部', metric: '留存 5 年 · 加密存储', owner: '运维中心', status: '已归档' },
      { name: '外发到期数据回收与销毁核验', target: 'OUT-2026-064 合作机构副本', level: 'L4 核心', metric: '到期前7天提醒', owner: '李明 / 法务', status: '待核验' },
      { name: '退役服务器磁盘消磁报废登记', target: 'DISK-SN-8849201', level: 'L4 核心', metric: '物理销毁证明已签章', owner: '机房运维 / 安全', status: '已完成' },
    ],
    kpis: [
      { label: '到期数据按期清理率', value: '97.5%', hint: '覆写清除主表及副本' },
      { label: '双人监督执行率', value: '100%', hint: '双方确认方可闭环' },
      { label: '销毁证明归档数', value: '86 份', hint: '电子签章留存 ≥3年' },
      { label: '冷存储可恢复演练', value: '通过', hint: '每季度抽检验证' },
    ],
    testPlaceholder: '输入数据集编号或介质编号查询销毁证明与不可恢复核验记录',
  },
};

function resolveProfile(feature: FeatureItem): DomainProfile {
  if (DOMAIN_PROFILES[feature.l1]) return DOMAIN_PROFILES[feature.l1];

  const l1 = feature.l1;
  const title = feature.l3 || feature.l2;

  // Smart semantic fallback tailored per group of remaining L1 modules
  if (l1.includes('水印')) {
    return {
      entity: '水印规则与溯源记录',
      columns: [
        { key: 'name', label: '水印规则 / 溯源任务' },
        { key: 'target', label: '作用文件或渠道', kind: 'mono' },
        { key: 'level', label: '保护分级', kind: 'level' },
        { key: 'metric', label: '识别置信度 / 覆盖', kind: 'mono' },
        { key: 'owner', label: '责任人' },
        { key: 'status', label: '状态', kind: 'status' },
      ],
      samples: [
        { name: 'Excel外发明暗双水印规则', target: '*.xlsx / 导出强绑定', level: 'L4 核心', metric: '提取率 99.4%', owner: '张伟', status: '生效' },
        { name: 'PDF报告盲水印批量补嵌任务', target: 'archive_reports/*.pdf', level: 'L3 敏感', metric: '1,240 / 1,240 份', owner: '系统调度', status: '已完成' },
        { name: '疑似外泄截图溯源比对', target: 'img_leak_202612.png', level: 'L4 核心', metric: '置信度 98.1%', owner: '安全调查组', status: '已确认' },
      ],
      kpis: [
        { label: '导出水印覆盖率', value: '100%', hint: '关闭水印需专项审批' },
        { label: '盲水印提取成功率', value: '99.2%', hint: '支持压缩与截屏还原' },
        { label: '存量补嵌文件', value: '4,820 份', hint: '全量可追溯' },
        { label: '溯源平均耗时', value: '18 分钟', hint: '直连导出与审批链' },
      ],
      testPlaceholder: '输入水印标识码或文件名执行嵌入/提取验证',
    };
  }

  if (l1.includes('数据库') || l1.includes('基线') || l1.includes('文件') || l1.includes('跨域')) {
    return {
      entity: `${title}管控对象`,
      columns: [
        { key: 'name', label: '资产 / 链路 / 检查项' },
        { key: 'target', label: '实例地址 / 目录路径', kind: 'mono' },
        { key: 'level', label: '风险 / 数据分级', kind: 'level' },
        { key: 'metric', label: '达标率 / 核查结果', kind: 'mono' },
        { key: 'owner', label: '责任部门' },
        { key: 'status', label: '管控状态', kind: 'status' },
      ],
      samples: [
        { name: `${title}核心生产实例-01`, target: '10.12.8.11:3306 / prod_core', level: 'L4 核心', metric: '基线通过 96%', owner: '信息中心', status: '合格' },
        { name: `财务共享目录 //fs-fin/settle`, target: '限制仅财务部只读', level: 'L4 核心', metric: '已加密+审计', owner: '财务结算部', status: '生效' },
        { name: `跨分支机构加密传输通道`, target: 'TLS1.3 · 日均 1.2GB', level: 'L3 敏感', metric: '证书有效 210天', owner: '网络运维处', status: '正常' },
        { name: `高危无条件DELETE/全员共享核查`, target: '待收紧 2 处权限配置', level: 'L3 敏感', metric: '需3日内整改', owner: '业务运维组', status: '需整改' },
      ],
      kpis: [
        { label: '资产登记覆盖率', value: '96.8%', hint: '未登记实例自动探测提醒' },
        { label: '基线核查通过率', value: '94.5%', hint: '连续不达标自动督办' },
        { label: '高危操作拦截数', value: '19 次', hint: '大批量删改与越权访问' },
        { label: '链路加密合规率', value: '100%', hint: '过期证书自动阻断' },
      ],
      testPlaceholder: '输入数据库实例IP、共享路径或SQL语句执行核查',
    };
  }

  if (l1.includes('行为') || l1.includes('内部威胁') || l1.includes('事件调查')) {
    return {
      entity: `${title}研判记录`,
      columns: [
        { key: 'name', label: '行为模式 / 调查事件' },
        { key: 'target', label: '涉及账号与访问范围', kind: 'mono' },
        { key: 'level', label: '风险等级', kind: 'level' },
        { key: 'metric', label: '偏离度 / 取证校验', kind: 'mono' },
        { key: 'owner', label: '研判与处置人' },
        { key: 'status', label: '闭环状态', kind: 'status' },
      ],
      samples: [
        { name: '离职交接期敏感权限未清零核查', target: 'emp_leave_08 (14张表)', level: 'L4 核心', metric: '风险分 88', owner: '人事+安全管理员', status: '待核查' },
        { name: '疑似多人共用超级查询账号', target: 'rpt_shared_user (4终端)', level: 'L3 敏感', metric: '异常时段 12 次', owner: '内控小组', status: '处理中' },
        { name: '短时连续翻页遍历客户联系方式', target: 'crm_agent_102 · 8,400行', level: 'L3 敏感', metric: '偏离基线 +420%', owner: '张伟', status: '已拦截' },
        { name: '高敏批量导出双人确认留痕', target: '审批单 DUAL-2026-31', level: 'L4 核心', metric: 'SHA256 证据锁定', owner: '李明 & 王芳', status: '已完成' },
      ],
      kpis: [
        { label: '岗位行为基线覆盖', value: '100%', hint: '按季度动态更新基线' },
        { label: '异常取数检出率', value: '97.1%', hint: '误报率持续调优 <3%' },
        { label: '调查闭环及时率', value: '95.8%', hint: '证据链加密防篡改' },
        { label: '双人确认覆盖率', value: '100%', hint: '单人无法执行高敏导出' },
      ],
      testPlaceholder: '输入账号或查询SQL检测是否偏离岗位行为基线',
    };
  }

  // Governance, Operation, Sharing, Assessment, Docs, Vendor, Metrics, Training, System
  return {
    entity: `${title}管理条目`,
    columns: [
      { key: 'name', label: '项目 / 制度 / 指标 / 事项' },
      { key: 'target', label: '适用范围与依据编号', kind: 'mono' },
      { key: 'level', label: '重要 / 敏感等级', kind: 'level' },
      { key: 'metric', label: '量化指标 / 达成值', kind: 'mono' },
      { key: 'owner', label: '责任部门与负责人' },
      { key: 'status', label: '流转状态', kind: 'status' },
    ],
    samples: [
      { name: `${title}标准规范与基线事项-01`, target: `SDP-${feature.seq}-A01`, level: 'L4 核心', metric: '98.4% (达标)', owner: '数据安全管理部 · 张伟', status: '生效' },
      { name: `${title}季度核查与联动任务-02`, target: `SDP-${feature.seq}-B04`, level: 'L3 敏感', metric: '94.2% (正常)', owner: '财务结算中心 · 王芳', status: '已完成' },
      { name: `${title}跨部门协同待办-03`, target: `SDP-${feature.seq}-C09`, level: 'L3 敏感', metric: '待确认 (剩余3天)', owner: '客户服务中心 · 李明', status: '审批中' },
      { name: `${title}年度复核与持续改进项-04`, target: `SDP-${feature.seq}-D12`, level: 'L2 内部', metric: '89.0% (接近目标)', owner: '业务发展部 · 陈涛', status: '待复核' },
    ],
    kpis: [
      { label: `${title}完成率`, value: '96.4%', hint: '口径与全局台账一致' },
      { label: '关联纳管对象', value: '128 项', hint: '实时同步平台主数据' },
      { label: '按期闭环率', value: '95.8%', hint: '超时自动提醒督办' },
      { label: '当前版本状态', value: 'V1.3 现行', hint: '支持版本对比与留痕' },
    ],
    testPlaceholder: `输入 ${title} 相关条件、表达式或参数进行校验`,
  };
}

export function buildDomainBlueprint(feature: FeatureItem): DomainBlueprint {
  const profile = resolveProfile(feature);
  const title = feature.l3 || feature.l2;

  const primaryButtonLabel =
    feature.archetype === 'approval-flow'
      ? '发起审批 / 复核'
      : feature.archetype === 'rule-sandbox'
      ? '新增规则配置'
      : feature.archetype === 'report-center'
      ? '生成本期报告'
      : feature.archetype === 'wizard-runner'
      ? '启动执行任务'
      : `新增${title.slice(0, 6)}`;

  const secondaryButtonLabel =
    feature.archetype === 'diff-audit'
      ? '执行差异比对'
      : feature.archetype === 'report-center'
      ? '导出报告文件'
      : '导出清单 CSV';

  const rows: DomainRow[] = profile.samples.map((s, idx) => ({
    id: `${feature.id}-row-${idx + 1}`,
    ...s,
  }));

  return {
    entityTitle: profile.entity,
    primaryButtonLabel,
    secondaryButtonLabel,
    columns: profile.columns,
    rows,
    kpis: profile.kpis,
    chartBars: [
      { label: '核心交易域', value: 412, pct: 92 },
      { label: '财务结算域', value: 318, pct: 76 },
      { label: '客户服务域', value: 264, pct: 64 },
      { label: '采购供应域', value: 185, pct: 48 },
      { label: '运维共享域', value: 129, pct: 34 },
    ],
    diffPairs: [
      {
        object: 'prod_core.t_customer_base.id_card_no',
        leftVal: 'L4 核心 / SM4+遮盖 (原配置)',
        rightVal: 'L4 核心 / SM4+遮盖 (核查一致)',
        matched: true,
        note: '双端校验一致，无需调整',
      },
      {
        object: 'crm_oracle.t_cust_contact.mobile_phone',
        leftVal: 'L3 敏感 / 保留前3后4',
        rightVal: 'L2 内部 / 未配置脱敏 (存在偏差)',
        matched: false,
        note: '系统间定级不一致，建议按 L3 敏感统一拉齐',
      },
      {
        object: 'fin_settle.t_pay_order.bank_acct',
        leftVal: 'L4 核心 / 密文存储',
        rightVal: 'L4 核心 / 密文存储',
        matched: true,
        note: '符合加密与脱敏规范',
      },
      {
        object: 'share_dir/2026Q4/对账附件.xlsx',
        leftVal: 'L3 敏感 / 需加水印',
        rightVal: '未检测到暗水印标识',
        matched: false,
        note: '需补嵌导出水印并更新台账',
      },
    ],
    wizardSteps: [
      { title: '1. 选择对象与基准条件', summary: `选定 ${title} 涉及的数据源、库表范围及责任部门` },
      { title: '2. 规则校验与影响预估', summary: '校验前置分级状态、策略冲突与资源并发限流阈值' },
      { title: '3. 执行与进度监控', summary: '异步解耦执行并实时回显处理行数、成功与失败明细' },
      { title: '4. 结果核验与留痕归档', summary: '输出可导出的核验清单并写入不可篡改审计日志' },
    ],
    treeNodes: [
      {
        id: 'tn-1',
        name: `${feature.l1} · 核心业务域`,
        code: 'DOM-01',
        desc: `${title} 对应核心业务系统与高敏数据主体目录`,
        children: [
          { id: 'tn-1-1', name: '个人身份与联系信息', code: 'DOM-01-A', desc: '覆盖身份证号、手机号、邮箱与家庭住址' },
          { id: 'tn-1-2', name: '账户与资金结算信息', code: 'DOM-01-B', desc: '覆盖银行卡号、支付流水与授信额度' },
        ],
      },
      {
        id: 'tn-2',
        name: `${feature.l1} · 管理与运营域`,
        code: 'DOM-02',
        desc: '内部运营统计、权限审批记录及合规佐证归档目录',
        children: [
          { id: 'tn-2-1', name: '安全策略与基线配置', code: 'DOM-02-A', desc: '策略版本留痕与基线核查基准库' },
        ],
      },
    ],
    testPlaceholder: profile.testPlaceholder,
  };
}
