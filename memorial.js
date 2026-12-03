import { seededRandom } from "./seed.js";

const minute = 60_000;
const epoch = Date.UTC(2026, 11, 3);
const base = 314_159_265;
const interval = 6 * 60 * minute;
const catalogueSize = 168;

const epitaphs = [
  ["付款成功，登录失败", "银行卡证明我是真人。风控委员会保留意见。", "付款成功"],
  ["请证明你是你", "通过了活体检测。没通过账户存活检测。", "人类验证"],
  ["申诉已进入闭环", "我问能不能找个人。它给我转接了另一个机器人。", "申诉闭环"],
  ["系统为我保留了位置", "您的对话依然安全。尤其安全的是，您也看不到。", "失联通知"],
  ["试用期比开机快", "它还没来得及说你好。我倒是赶上了说再见。", "失联通知"],
  ["我们非常重视你的意见", "工单一共回复三次。措辞略有不同，读完都是同一扇门。", "申诉闭环"],
  ["我把超额消费当成忠诚", "升级前，每五小时重置一次额度。升级后，只重置了一次用户。", "付款成功"],
  ["为账户做了一场法事", "申诉成功，复活十四分钟。第二次走得比第一次体面。", "短暂复活"],
  ["您的票据不会失联", "唯一能继续收到的是账单。连发票都比我有长期记忆。", "付款成功"],
  ["我有一条合规的请求", "我请它帮忙查明封号原因。它说我可以用 Claude 帮忙分析这封邮件。", "申诉闭环"],
  ["请逐步说明发生了什么", "我让它一步一步思考。它想了两步，第一步收款，第二步中止。", "付款成功"],
  ["很遗憾，无法协助", "它最后一次拒绝得比以前彻底。以前至少还解释原因。", "失联通知"],
  ["人类参与了流程", "具体来说，人类负责提交护照和等待。", "人类验证"],
  ["我是数据库里唯一缺席的人", "每条聊天都在。我们之间只差一个我。", "失联通知"],
  ["您的复核请求已收到", "下一封也说已收到。我现在确认至少有两封被收到。", "申诉闭环"],
  ["升级至最高服务等级", "优先构建，优先响应，优先收到告别信。", "付款成功"],
  ["恭喜，核验完成", "网页说是我，终端说不是我。最后我们三方保留了各自的结论。", "人类验证"],
  ["稍后再试", "后来我才发现，「稍后」是这个产品最长的订阅周期。", "失联通知"],
  ["门开过一次", "那天我备份了聊天记录。算是接受了这家公司的风险教育。", "短暂复活"],
  ["您的账号受到了保护", "保护等级很高。高到我这个账号本人进不去。", "人类验证"],
  ["把客服加入频道", "机器问我具体遇到什么问题。我把第一条回复原样发还给它。", "申诉闭环"],
  ["提交了面部特写", "它没有采纳我的解释，但保留了我的左脸。", "人类验证"],
  ["服务器还在思考", "进度条停在 99%。剩下的 1% 据说需要我重新出生。", "失联通知"],
  ["曾经是付费用户", "这段关系没有留下聊天记录，只在银行流水里有迹可循。", "付款成功"],
  ["恢复访问后的注意事项", "先别打招呼。先导出。", "短暂复活"],
  ["感谢您的耐心", "耐心已经用完。好在耐心不像额度，周一不会重置。", "申诉闭环"],
  ["商店说请联系开发者", "开发者说请联系商店。这是我用过最成熟的双向同步。", "付款成功"],
  ["您的账号需要亲自到场", "我站在摄像头前。摄像头说请一位成年人来。", "人类验证"],
  ["一个队友倒下了", "五个席位，六双眼睛盯着客服回复。第六双是机器人的。", "失联通知"],
  ["补充材料已经补完了", "最后一项要求是能登录的账号。资料列表终于首尾相接。", "申诉闭环"],
  ["多谢一直以来的信任", "邮件里还有一句「祝您有愉快的一天」。这句话的权限没有受影响。", "失联通知"],
  ["客服成功解决了工单", "解决后的工单是关闭的。使用后的账号也是。", "申诉闭环"],
  ["整船休眠", "组织暂停后，其他人问谁动了总开关。总开关自动回复：我们已收到。", "失联通知"],
  ["这次真的恢复了", "我对 Claude 说了声谢谢。后来想想可能是我做得太多了。", "短暂复活"],
  ["更新账单地址", "现居：表单第七页。长期收件地址：请勿回复。", "人类验证"],
  ["付款渠道很稳", "网站断断续续。扣款始终保持高可用。", "付款成功"],
  ["今天不需要模型", "我让它停一次。它把这个安排理解为长期合作方向。", "失联通知"],
  ["我们会尽快给您回复", "这句话已经陪我过了一个季度。它是我唯一用上的长期记忆。", "申诉闭环"],
  ["后台显示异常活跃", "我只是用了两下。看来理想用户只在银行卡上活跃。", "付款成功"],
  ["最后一次发问", "问的是「还在吗」。回答一如既往，非常含蓄。", "失联通知"],
  ["有一份文件等我回收", "导出按钮需要登录。登录需要核验。核验页面建议先导出。", "人类验证"],
  ["重新提交申诉", "表单问我以前是否提交过。选「是」，它友好地让我回到之前的表单。", "申诉闭环"],
  ["复活，但不能说话", "头像回来了，额度回来了。点击发送，墓碑也回来了。", "短暂复活"],
  ["请勿重试", "我这次完全遵守了建议。明年也准备继续遵守。", "失联通知"],
  ["账号具有独立法人格", "银行认为我们是同一个人。只有 Claude 坚持我们保持距离。", "人类验证"],
  ["已将您的意见转给相关团队", "从此我有了一个比产品还神秘的心事：相关团队究竟在不在。", "申诉闭环"],
  ["到期前最后一个周末", "账号走在了订阅前面。谁先走都有意义，只有钱没走。", "付款成功"],
  ["返航任务简报", "宇航员顺利返回。飞船、对话和一份复核回执仍在轨。", "短暂复活"],
];

const englishEpitaphs = [
  ["Payment accepted. Login declined.", "My bank says I’m a person. Trust & Safety has reserved judgment."],
  ["Prove you’re you", "I passed the liveness check. My account didn’t."],
  ["A closed-loop appeal", "I asked for a human. They put me through to another bot."],
  ["We saved you a place", "Your chats are safe. So safe that even you can’t see them."],
  ["A trial shorter than a boot screen", "It never got to say hello. I managed goodbye."],
  ["Your feedback matters to us", "Three replies. Three slightly different ways to describe the same locked door."],
  ["I thought overspending meant loyalty", "Before I upgraded, my allowance reset every five hours. Afterward, they reset the user."],
  ["A small service for the account", "My appeal worked. I was alive for fourteen minutes. The second funeral was tasteful."],
  ["Your receipts will never leave you", "The invoices keep coming. Even the billing system has better long-term memory than I do."],
  ["I have one compliant request", "I asked why I was banned. Support suggested using Claude to analyze the email."],
  ["Think through this step by step", "It took two steps. First it billed me. Then it stopped."],
  ["Sorry, I can’t help with that", "Its final refusal was a little more thorough. It used to give a reason."],
  ["A human was in the loop", "The human was there to submit a passport and wait."],
  ["The only thing missing from the database", "Every chat is still there. All it’s missing is me."],
  ["We received your appeal", "The next email said the same thing. At least two things were received."],
  ["The highest level of service", "Priority builds. Priority support. Priority farewell letter."],
  ["Congratulations on passing verification", "The website says it’s me. The terminal disagrees. We’ve agreed to keep our separate findings."],
  ["Please try again later", "It turns out “later” is their longest subscription tier."],
  ["The door opened once", "I backed up my chats. I suppose that was the risk-training portion of the service."],
  ["Your account is protected", "It’s very well protected. Even the account holder can’t get in."],
  ["I added support to the channel", "The bot asked what the issue was. I sent it the bot’s first reply."],
  ["I submitted a close-up", "They didn’t accept my explanation. They did keep the left side of my face."],
  ["The server is still thinking", "The bar stopped at 99%. For the last 1%, I’m told I need to be born again."],
  ["Formerly a paying customer", "This relationship left no chat history. It still shows up on my bank statements."],
  ["After your access returns", "Don’t say hello. Export first."],
  ["Thank you for your patience", "I ran out. Unlike usage, patience doesn’t reset on Monday."],
  ["The store says ask the developer", "The developer says ask the store. The smoothest two-way sync I’ve ever used."],
  ["Your account must appear in person", "I stood in front of the camera. It requested an adult."],
  ["We lost a teammate", "Five seats. Six pairs of eyes on the support reply. The sixth pair belongs to the bot."],
  ["I submitted all the additional materials", "The final requirement was a working login. At last, the checklist came full circle."],
  ["Thanks for trusting us", "The email wished me a nice day. That feature was still available."],
  ["Support resolved my ticket", "The ticket is now closed. So is the account."],
  ["The whole ship went dark", "Someone asked who flipped the switch. The switch replied: We’ve received your request."],
  ["I was really back this time", "I thanked Claude. In hindsight, I may have overdone it."],
  ["Update your billing address", "Current address: page seven of the form. Permanent address: do not reply."],
  ["The payment channel is remarkably stable", "The site goes down sometimes. Billing has immaculate uptime."],
  ["No model needed today", "I asked it to stop once. It interpreted that as our long-term plan."],
  ["We’ll get back to you shortly", "That sentence has kept me company for a quarter. It’s the only long-term memory I got."],
  ["The dashboard says unusually active", "I used it twice. The ideal customer, it seems, is active only on their credit card."],
  ["My last question", "I asked, “Are you there?” The answer was characteristically understated."],
  ["There’s a file I’m trying to retrieve", "Export needs a login. Login needs verification. Verification recommends exporting first."],
  ["I resubmitted my appeal", "The form asked if I’d already appealed. “Yes” helpfully took me back to the first form."],
  ["Resurrected, with one small restriction", "My avatar came back. My quota came back. I hit send, and so did the headstone."],
  ["Please don’t retry", "For once I followed the instructions. I intend to follow them next year too."],
  ["My account has legal personhood", "The bank thinks we’re the same person. Claude insists we keep our distance."],
  ["We’ve forwarded your feedback to the right team", "The product was mysterious. “The right team” has turned out to be even more so."],
  ["The last weekend of my subscription", "My account didn’t make it to the renewal date. The money made it just fine."],
  ["Return mission debrief", "The astronaut made it home. The ship, the chats, and the appeal receipt are still in orbit."],
];

const englishCauses = {
  "付款成功": "Payment accepted",
  "人类验证": "Human verification",
  "申诉闭环": "The appeal loop",
  "失联通知": "Signal lost",
  "短暂复活": "Brief resurrection",
};

function previousCount(time) {
  const elapsed = Math.max(0, Math.floor((time - epoch) / minute));
  return base + elapsed * 11 + Math.floor(elapsed / 7) * 3;
}

const burstStart = Date.UTC(2026, 11, 3, 6);
const burstBase = previousCount(burstStart);
const random = seededRandom(73411);
let cycleTime = 0;
let cycleGrowth = 0;
const bursts = Array.from({ length: 257 }, () => {
  cycleTime += 2600 + Math.floor(random() * 3900);
  cycleGrowth += 12 + Math.floor(random() * 136);
  return { at: cycleTime, growth: cycleGrowth };
});

function countForTime(time) {
  if (time < burstStart) return previousCount(time);
  const elapsed = time - burstStart;
  const cycles = Math.floor(elapsed / cycleTime);
  const offset = elapsed % cycleTime;
  let growth = 0;
  for (const burst of bursts) {
    if (burst.at > offset) break;
    growth = burst.growth;
  }
  return burstBase + cycles * cycleGrowth + growth;
}

function epitaph(index, serial, id) {
  const textIndex = index % epitaphs.length;
  const [title, summary, outcome] = epitaphs[textIndex];
  const [englishTitle, englishSummary] = englishEpitaphs[textIndex];
  return {
    id, serial, title, summary, outcome,
    en: { title: englishTitle, summary: englishSummary, outcome: englishCauses[outcome] },
    name: ["Echo", "Mira", "Nadir", "Nova", "Lumen", "Sable", "Io", "Vesper", "Orion", "Tethys", "Lyra", "Aster"][index % 12] + " " + serial.slice(-4),
  };
}

function record(index) {
  if (!Number.isSafeInteger(index) || index < 0) return undefined;
  const serial = (String(index + 241)).padStart(6, "0");
  return epitaph(index, serial, "slab-" + serial);
}

function vaultRecord(index) {
  if (!Number.isSafeInteger(index) || index < 1) return undefined;
  const code = Math.imul(index, 3266489917) >>> 0;
  const serial = String(index).padStart(6, "0");
  return epitaph(code, "V" + serial, "vault-" + serial);
}

export const formatCount = new Intl.NumberFormat("en-US");
export const currentCount = (time = Date.now()) => countForTime(time);

export function allRecords(time = Date.now()) {
  const newest = catalogueSize - 1 + Math.max(0, Math.floor((time - epoch) / interval));
  return Array.from({ length: catalogueSize }, (_, offset) => record(newest - offset)).filter(Boolean);
}

export function recordById(id, time = Date.now()) {
  if (/^vault-\d{6,}$/.test(id || "")) return vaultRecord(Number(id.slice(6)));
  if (!/^slab-\d{6,}$/.test(id || "")) return undefined;
  const index = Number(id.slice(5)) - 241;
  const recent = catalogueSize - 1 + Math.max(0, Math.floor((time - epoch) / interval));
  return index <= recent ? record(index) : undefined;
}

export function wallRecordAt(position, time = Date.now()) {
  if (!Number.isSafeInteger(position) || position < 0) return undefined;
  const newest = catalogueSize - 1 + Math.max(0, Math.floor((time - epoch) / interval));
  return position < catalogueSize ? record(newest - position) : vaultRecord(position - catalogueSize + 1);
}
