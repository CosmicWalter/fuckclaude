const minute = 60_000;
const epoch = Date.UTC(2026, 11, 3);
const base = 314_159_265;
const interval = 6 * 60 * minute;
const catalogueSize = 168;

const places = [
  ["东亚", "上海"], ["西欧", "柏林"], ["北美", "蒙特利尔"],
  ["东南亚", "新加坡"], ["南美", "圣保罗"], ["中亚", "阿拉木图"],
  ["大洋洲", "墨尔本"], ["东亚", "东京"], ["北欧", "赫尔辛基"],
  ["北美", "旧金山"], ["西欧", "里斯本"], ["西亚", "伊斯坦布尔"],
  ["南美", "布宜诺斯艾利斯"], ["南亚", "班加罗尔"], ["非洲", "开普敦"],
];

const scenes = [
  ["项目只差最后一次构建", "构建停在发布前的最后一步。终端留下了运行一半的测试，重新登录只返回一张复核表。", "Claude Code", "账号暂停"],
  ["付款收据先到了", "确认邮件与限制通知相隔七分钟。商店显示订阅仍有效，账户页面停在付款前的状态。", "Claude Pro", "退款争议"],
  ["一段给明天的备忘", "旧对话里留着重构思路。第二天再打开，历史记录的链接已经指向限制页面。", "Claude Pro", "账号暂停"],
  ["核验通过后的第二封邮件", "第一封确认核验完成，第二封通知访问暂停。后台没有显示新的待办。", "Claude Max", "核验受限"],
  ["申诉通过后的一个晚上", "访问恢复后重新开通订阅。次日账号再次受限，原来的申诉编号已经结案。", "Claude Max", "恢复后再停用"],
  ["交接时才发现少了一个工作区", "个人网页仍能登录。团队组织从切换菜单里消失，交接文档只剩本地草稿。", "Claude Team", "账号暂停"],
  ["一次停在半途的翻译", "一部长译稿按章节推进。最后保留下来的文件夹只有第八章以前的内容。", "Claude Pro", "账号暂停"],
  ["审核表回到了第一步", "提交材料后出现加载页。隔日再次打开，界面重新要求上传同一份材料。", "Claude Pro", "核验受限"],
  ["结账页的两个答案", "订阅页显示下一次扣款日期，订单页却说订阅已取消。退款请求还在等待。", "Claude Pro", "退款争议"],
  ["缓存里还有对话标题", "浏览器离线缓存仍能看到标题。每个会话点开都回到同一张暂停提示。", "Claude Free", "账号暂停"],
  ["凌晨的两次登录", "第一次因为令牌过期退出，第二次要求审核账户。最后一条生成记录停在凌晨。", "Claude Code", "账号暂停"],
  ["新成员入组后失去了控制台", "邀请链接已经接受，组织控制台却停止响应。团队先把所有构建改回手动运行。", "Claude Console", "账号暂停"],
  ["付费计划消失的星期一", "账单已经入账，产品页只显示免费额度。工单回信建议先查看另一套订阅页面。", "Claude Max", "退款争议"],
  ["终于收到解除限制的邮件", "第一次申请只有自动回执。第二次审核结束后，聊天记录和订阅页面都恢复了。", "Claude Pro", "访问恢复"],
  ["一次意外中断的设计评审", "评审清单共享在对话里。开会前，组织页面显示暂停，团队改用上次导出的 PDF。", "Claude Team", "账号暂停"],
  ["两次识别结果", "网页确认身份核验完成，桌面端仍要求核验。几次重试后，桌面端停在访问审核页面。", "Claude Max", "核验受限"],
  ["终端在等一个永远不会来的回复", "进度提示停在读取文件。重开后命令行报告组织已停用，任务没有生成补丁。", "Claude Code", "账号暂停"],
  ["只收到申诉回执", "工单留下了一封自动确认。等待一周后，原有会话仍无法打开。", "Claude Free", "账号暂停"],
  ["重新开放的历史记录", "管理员收到复核完成通知。组织后来重新出现在账户里，历史对话也可以打开。", "Claude Team", "访问恢复"],
  ["订阅到期前的导出", "账号受限后仍能进入导出入口。收到导出文件时，付费计划已在商店关闭。", "Claude Max", "退款争议"],
  ["版本发布前的断点", "原本只打算让模型核对版本说明。限制提示出现后，发布说明停在最后一次保存的位置。", "Claude Code", "账号暂停"],
  ["放到明天的会议纪要", "浏览器留着会议摘要的标签页。重新唤醒电脑后，标签页显示需要核验才能继续。", "Claude Free", "核验受限"],
  ["恢复通知发出后，再次进入审核", "控制台重新开放不到一天，后台再次要求说明使用场景。最后一条记录是已提交复核。", "Claude Console", "恢复后再停用"],
  ["收到两封互相矛盾的通知", "一封写访问已经恢复，另一封要求补充说明。重新登录后终于能打开原来的项目。", "Claude Pro", "访问恢复"],
  ["工单还在，账号不见了", "复核通知照常发到邮箱，账户页面却一直跳回登录。提交时填写的经过留在本地。", "Claude Free", "账号暂停"],
  ["收到了退款，旧工作区没回来", "订阅费用退回原付款方式。工作区仍停用，保留下来的只有之前导出的文本。", "Claude Team", "退款争议"],
  ["登机前完成的最后一轮测试", "本地测试全绿。等到重新在线查看报告时，项目对话已经打不开。", "Claude Code", "账号暂停"],
  ["最后一次记录是归档指令", "一批会话准备在项目结束时导出。停用通知先到了，归档任务留在队列里。", "Claude Pro", "账号暂停"],
  ["审核完成后终于拿到文件", "账号恢复开放后，第一件事是导出旧对话。导出通知在当天傍晚送达。", "Claude Max", "访问恢复"],
  ["工单号在两个帮助入口之间", "网页客服要求在命令行查看组织状态，命令行又跳转回同一个工单入口。", "Claude Console", "账号暂停"],
  ["两名管理员看到同一张提示", "两个管理员几乎同时看到组织暂停。团队成员只能在本地打开之前同步过的材料。", "Claude Team", "账号暂停"],
  ["从审核队列返回了登录页", "身份材料已经提交。刷新时页面跳回登录，新的会话仍要求补充核验。", "Claude Pro", "核验受限"],
  ["无法登录的最后一个计费日", "到期提醒照常送达。账户受限时无法进入订阅管理，申请通过商店发出。", "Claude Max", "退款争议"],
  ["工作台还记得上次的模型", "模型选择器显示昨天的选项，发送第一条消息却触发了组织暂停提示。", "Claude Console", "账号暂停"],
  ["换了一个班次才收到回复", "夜里提交复核，次日下午访问恢复。旧会话重新出现，同事能继续做评审。", "Claude Team", "访问恢复"],
  ["账户恢复得比退款更晚", "先收到商店退款通知，几天后账户重新开放。计划回到免费档，原有会话仍在。", "Claude Pro", "访问恢复"],
  ["重新开放的窗口只持续了半天", "复核通过后启动了两个未完成任务。到傍晚，两个会话同时停止返回内容。", "Claude Code", "恢复后再停用"],
  ["付费成功后的空白界面", "银行交易已经结算，产品页连续两天只显示加载状态。支持端还在核对订单。", "Claude Pro", "退款争议"],
  ["核验要求出现在新会话里", "旧对话还可以读。新对话打开后要求核验身份，暂时只能从历史中找材料。", "Claude Free", "核验受限"],
  ["回到旧方案之前", "团队把几条依赖模型的例行任务临时转回手工流程。控制台里的组织仍在等待复核。", "Claude Console", "账号暂停"],
  ["复核期间的二次核验", "首次验证后访问短暂恢复。几天后再次收到核验要求，当前记录停在提交材料。", "Claude Max", "核验受限"],
  ["通知写了恢复，终端仍旧拒绝", "网页恢复登录，命令行组织授权仍失效。等待重新同步时，代码草稿可以从本地继续。", "Claude Code", "恢复后再停用"],
  ["录音转写停在第三集", "前三集的摘要已导出，剩余材料在项目会话中。账号受限后，项目只好从原始录音重做。", "Claude Max", "账号暂停"],
  ["管理员还有只读权限", "账单和消耗记录依然能查看。任何新请求都会返回审核中，团队暂停了后续调用。", "Claude Console", "账号暂停"],
  ["一个月后的自动续费", "账户仍无法访问，商店却发出续费提醒。用户关闭自动续订，并申请核查这笔账单。", "Claude Pro", "退款争议"],
  ["背景材料多次提交", "复核表要求说明项目用途。表单返回提交成功，支持页面之后仍显示等待补充材料。", "Claude Team", "核验受限"],
  ["周末恢复的那扇门", "收到恢复邮件后，积压的测试陆续完成。最后一次查看时，组织和个人会话均能访问。", "Claude Code", "访问恢复"],
  ["看得见的记录，打开不了的项目", "历史列表的条目还在，项目链接返回权限限制。最后一次查看时，复核仍未答复。", "Claude Pro", "账号暂停"],
];

function mix(index) {
  let value = Math.imul(index + 1, 0x45d9f3b);
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
  return (value ^ (value >>> 16)) >>> 0;
}

function countForTime(time) {
  const elapsed = Math.max(0, Math.floor((time - epoch) / minute));
  return base + elapsed * 11 + Math.floor(elapsed / 7) * 3;
}

function record(index) {
  if (!Number.isInteger(index) || index < 0) return undefined;
  const code = mix(index);
  const [region, city] = places[code % places.length];
  const [title, summary, product, outcome] = scenes[index % scenes.length];
  const date = new Date(epoch - (catalogueSize - 1) * interval + index * interval);
  const serial = (String(index + 241)).padStart(6, "0");
  return {
    id: "slab-" + serial, serial, date: date.toLocaleDateString("sv-SE", { timeZone: "Asia/Shanghai" }),
    title, summary, product, outcome, region, city, code,
    name: ["Echo", "Mira", "Nadir", "Nova", "Lumen", "Sable", "Io", "Vesper", "Orion", "Tethys", "Lyra", "Aster"][index % 12] + " " + serial.slice(-4),
  };
}

export const formatCount = new Intl.NumberFormat("en-US");
export const currentCount = (time = Date.now()) => countForTime(time);

export function allRecords(time = Date.now()) {
  const newest = catalogueSize - 1 + Math.max(0, Math.floor((time - epoch) / interval));
  return Array.from({ length: catalogueSize }, (_, offset) => record(newest - offset)).filter(Boolean);
}

export function recordById(id, time = Date.now()) {
  if (!/^slab-\d{6,}$/.test(id || "")) return undefined;
  const index = Number(id.slice(5)) - 241;
  const recent = catalogueSize - 1 + Math.max(0, Math.floor((time - epoch) / interval));
  return index <= recent ? record(index) : undefined;
}
