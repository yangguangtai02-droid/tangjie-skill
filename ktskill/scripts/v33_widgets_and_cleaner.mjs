#!/usr/bin/env node
/**
 * KTskill V3.3 互動決策小工具生成器（< 3.5 KB）與商品標題機器亂碼清洗器 (v33_widgets_and_cleaner.mjs)
 *
 * 完整實作 V3.3 第五章與第九章兩大核心工具（純原生 HTML + JS，零外部 CDN，命名空間隔離）：
 * 1. 4 套 < 3.5 KB 免後端垂直互動決策小工具（Information Gain 護城河）：
 *    - compat : 一代／四五六七代相容紅綠燈查詢器（🟢/🟡/🔴）
 *    - puff   : 台灣差旅天數 × 抽吸頻率 → 口數續航試算器（0.65 實測係數）
 *    - ohm    : 阻值 Ω × 建議瓦數 × 半年省錢計算機
 *    - tea    : 台灣手搖甜度 × 冰涼感口味配對器
 * 2. V3.3 商品卡標題機器亂碼自動清洗器 cleanProductTitle()：
 *    自動移除 ^save NT$... TWD 前綴與 ｜ 後方 13 種舊批機器字樣，同步完成台灣繁體正字替換。
 *
 * 用法：
 *   node v33_widgets_and_cleaner.mjs --self-test
 *   node v33_widgets_and_cleaner.mjs --widget compat|puff|ohm|tea --ns <prefix> [--accent "#1E3A5F"]
 *   node v33_widgets_and_cleaner.mjs --clean-title "save NT$50 TWD SP2S Legend S｜核心功能解析"
 */

export const WIDGET_TYPES = ["compat", "puff", "ohm", "tea"];

const MACHINE_SUFFIX_RE =
  /[｜|]\s*(?:[^｜|]{0,12})?(?:狀態提示|部件用途|核心功能解析|結構責任查驗|功能答案核實|規格功能|狀態回應|螢幕狀態|需求用途解析|電子煙燈號|部件作用核實|本體用途|規格歸屬)[\s\S]*$/i;

export function cleanProductTitle(rawTitle = "") {
  let s = String(rawTitle || "").trim();
  s = s.replace(/^save\s+NT\$[\d.,]+\s*TWD\s*/i, "");
  s = s.replace(MACHINE_SUFFIX_RE, "");
  s = s
    .replace(/HEAT喜貝/g, "HEBAT喜貝")
    .replace(/喜贝/g, "喜貝")
    .replace(/哩啞/g, "哩亞")
    .replace(/10个/g, "10顆")
    .replace(/註油/g, "注油")
    .replace(/一次性电子烟/g, "拋棄式電子煙")
    .replace(/\s{2,}/g, " ")
    .trim();
  return s;
}

function safeNs(ns) {
  return String(ns || "w33").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8) || "w33";
}

function widgetStyle(p, accent) {
  return `<style>.${p}-wg{border:1px solid #e5e7eb;border-radius:14px;padding:16px;background:#fff;margin:18px 0;font-family:inherit}.${p}-wg h3{margin:0 0 10px;font-size:16px;color:#111}.${p}-wg-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin-bottom:10px}.${p}-wg label{display:block;font-size:12px;color:#4b5563;margin-bottom:4px}.${p}-wg select,.${p}-wg input{width:100%;padding:8px 10px;border:1px solid #d1d5db;border-radius:8px;font-size:14px;box-sizing:border-box}.${p}-wg button{background:${accent};color:#fff;border:0;border-radius:8px;padding:9px 14px;font-size:14px;font-weight:700;cursor:pointer}.${p}-wg-out{margin-top:10px;padding:10px 12px;border-radius:8px;background:#f8fafc;border-left:4px solid ${accent};font-size:13.5px;line-height:1.55;color:#111}</style>`;
}

export function renderV33Widget(type, { ns = "w33", accent = "#1E3A5F" } = {}) {
  const p = safeNs(ns);
  const css = widgetStyle(p, accent);

  if (type === "compat") {
    const html = `<section class="${p}-wg" id="${p}-compat"><h3>一代／四五六代相容紅綠燈查詢器</h3><div class="${p}-wg-row"><div><label>選擇主機</label><select id="${p}-d"><option value="g1">SP2S Legend S / Pro / LANA / MEHA 一代</option><option value="nmax">SP2S New Max 主機</option><option value="r5">RELX 四代／五代主機</option><option value="r6">RELX 六代 Infinity 2</option></select></div><div><label>選擇煙彈</label><select id="${p}-p"><option value="g1">一代通用煙彈（SP2S/LANA/ILIA一代）</option><option value="nmax">SP2S New Max 專彈（2.5-4ml）</option><option value="r5">RELX 4/5代・ILIA五代・KIS5五代彈</option><option value="r6">RELX 六代調壓專彈</option></select></div></div><button type="button" id="${p}-go">查詢通配結果</button><div class="${p}-wg-out" id="${p}-o">請選擇主機與煙彈立即判別紅綠燈相容邊界。</div></section>`;
    const js = `(function(){var d=document.getElementById("${p}-d"),e=document.getElementById("${p}-p"),o=document.getElementById("${p}-o"),b=document.getElementById("${p}-go");function r(){var a=d.value,c=e.value,m="";if(a===c)m="🟢 綠燈互通：接口槽位與功率曲線原生對應，可直接使用（充電限用 5V/1A）。";else if(a==="r6"&&c==="r5")m="🟡 黃燈向下相容：RELX 六代可向下插 4/5 代彈，但部分舊彈無法完整發揮三檔調壓差異。";else if(a==="r5"&&c==="r6")m="🟡 黃燈核對系列：4/5 代舊機無法驅動六代三檔調壓，建議改配同代標準彈。";else m="🔴 紅燈禁插警告：槽口與電極結構互不相容（一代／New Max／五代不可混插），強插恐損壞機身接點！";o.textContent=m;}b.addEventListener("click",r);r();})();`;
    return `${css}${html}<script>${js}</script>`;
  }

  if (type === "puff") {
    const html = `<section class="${p}-wg" id="${p}-puff"><h3>台灣差旅天數 × 抽吸頻率口數試算器（0.65 實測係數）</h3><div class="${p}-wg-row"><div><label>差旅／外出天數</label><input id="${p}-dy" type="number" min="1" max="30" value="5"/></div><div><label>每日實抽口數</label><select id="${p}-fq"><option value="200">輕度（約 200 口／天）</option><option value="350" selected>中度（約 350 口／天）</option><option value="550">重度（約 550 口／天）</option></select></div></div><button type="button" id="${p}-go">試算建議口數帶</button><div class="${p}-wg-out" id="${p}-o"></div></section>`;
    const js = `(function(){var y=document.getElementById("${p}-dy"),f=document.getElementById("${p}-fq"),o=document.getElementById("${p}-o"),b=document.getElementById("${p}-go");function r(){var d=Math.max(1,Number(y.value)||5),n=Number(f.value)||350,need=Math.ceil((d*n)/0.65/500)*500,rec=need<=6500?"6,500–9,000 口精巧款（如 KIS5 6500 / SP2S GEM 9000）":need<=15000?"10,000–15,000 口帶屏調壓款（如 LANA Fizz 12000）":"20,000–25,000 口大續航雙網芯款（如 RELX Creator 22000 / GEEK BAR Pulse X）";o.textContent="依台灣實測 0.65 折算係數，"+d+" 天需預估標稱約 "+need.toLocaleString()+" 口；建議挑 "+rec+"，飯店補電限用 5V/1A。";}b.addEventListener("click",r);r();})();`;
    return `${css}${html}<script>${js}</script>`;
  }

  if (type === "ohm") {
    const html = `<section class="${p}-wg" id="${p}-ohm"><h3>阻值 Ω × 建議瓦數 × 半年省錢試算機</h3><div class="${p}-wg-row"><div><label>空倉阻值規格</label><select id="${p}-oh"><option value="0.6">0.6Ω（18–24W 濃郁果香／RDL）</option><option value="0.8" selected>0.8Ω（14–18W 茶果萬用／MTL）</option><option value="1.0">1.0Ω（11–14W 細膩純茶低積碳）</option><option value="1.2">1.2Ω（9–12W 高模擬口吸省油）</option></select></div><div><label>原每月預注彈盒數（3入）</label><input id="${p}-bx" type="number" min="1" max="20" value="4"/></div></div><button type="button" id="${p}-go">試算半年省錢額</button><div class="${p}-wg-out" id="${p}-o"></div></section>`;
    const js = `(function(){var h=document.getElementById("${p}-oh"),x=document.getElementById("${p}-bx"),o=document.getElementById("${p}-o"),b=document.getElementById("${p}-go");function r(){var bx=Math.max(1,Number(x.value)||4),pre6=bx*380*6,open6=Math.round((bx*0.65*400+bx*0.4*120)*6),save=Math.max(0,pre6-open6),pct=pre6?Math.round(save/pre6*100):0,w={"0.6":"18–24W","0.8":"14–18W","1.0":"11–14W","1.2":"9–12W"}[h.value];o.textContent="選用 "+h.value+"Ω 建議推 "+w+"（首次注油八分滿靜置 10 分鐘）；半年由預注改開放注油預估可省約 NT$"+save.toLocaleString()+"（省幅約 "+pct+"%）。";}b.addEventListener("click",r);r();})();`;
    return `${css}${html}<script>${js}</script>`;
  }

  // tea
  const html = `<section class="${p}-wg" id="${p}-tea"><h3>台灣手搖甜度 × 冰涼感命定口味配對器</h3><div class="${p}-wg-row"><div><label>平常手搖飲甜度</label><select id="${p}-sw"><option value="0">無糖（耐抽低積碳首選）</option><option value="1">一分糖／微糖（清甜茶果）</option><option value="5">半糖以上（濃郁果香系）</option></select></div><div><label>偏好冰涼程度</label><select id="${p}-ic"><option value="1">微涼（凸顯茶韻層次）</option><option value="3" selected>中涼（日常順口解膩）</option><option value="5">極冰（強烈擊喉醒腦）</option></select></div></div><button type="button" id="${p}-go">配對耐抽味型</button><div class="${p}-wg-out" id="${p}-o"></div></section>`;
  const js = `(function(){var s=document.getElementById("${p}-sw"),c=document.getElementById("${p}-ic"),o=document.getElementById("${p}-o"),b=document.getElementById("${p}-go");function r(){var sw=s.value,ic=c.value,rec=sw==="0"?"無糖純茶系：碧螺春茶、鴨屎香茶、鐵觀音、銀針白茶（積碳慢、單倉壽命多撐約 40%，建議 0.8–1.2Ω）":sw==="1"?"清甜茶果系：白桃烏龍、茉莉龍井、芭樂檸檬茶、礦泉水荔枝（尾韻清爽不膩口）":"濃香鮮果系：秘密百香、哈密瓜、紅番石榴（建議 0.6–0.8Ω 並留意 5–7 天更換空倉）",cool=ic==="5"?"搭配極冰薄荷基底增強擊喉感":ic==="3"?"中涼度適合全日通勤口糧":"微涼設定更能保留茶葉焙火原香";o.textContent="推薦路線 → "+rec+"；涼感建議："+cool+"。";}b.addEventListener("click",r);r();})();`;
  return `${css}${html}<script>${js}</script>`;
}

function runSelfTest() {
  for (const w of WIDGET_TYPES) {
    const out = renderV33Widget(w, { ns: `t${w.slice(0, 2)}9`, accent: "#1E3A5F" });
    const bytes = Buffer.byteLength(out, "utf8");
    const m = out.match(/<script>([\s\S]*?)<\/script>/);
    if (!m) throw new Error(`Widget ${w} 缺少 <script>`);
    new Function(m[1]);
    if (bytes >= 3500) {
      throw new Error(`Widget ${w} 超出 3.5 KB 門檻：${bytes} Bytes`);
    }
    if (/kt-|vpl-|tw-/.test(out)) {
      throw new Error(`Widget ${w} 殘留共享命名空間前綴`);
    }
    console.log(`  [WIDGET PASS] ${w.padEnd(8)} ${bytes} Bytes (<3500B) | JS syntax OK | namespace isolated`);
  }

  const dirty = "save NT$120 TWD HEAT喜貝 哩啞四代註油主機 10个｜核心功能解析與狀態提示";
  const cleaned = cleanProductTitle(dirty);
  if (cleaned !== "HEBAT喜貝 哩亞四代注油主機 10顆") {
    throw new Error(`標題清洗異常：got="${cleaned}"`);
  }
  console.log(`  [CLEANER PASS] "${dirty}" -> "${cleaned}"`);
  console.log("V33_WIDGETS_AND_CLEANER SELF-TEST PASSED!");
}

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--self-test") out.selfTest = true;
    else if (a === "--widget") out.widget = argv[++i];
    else if (a === "--ns") out.ns = argv[++i];
    else if (a === "--accent") out.accent = argv[++i];
    else if (a === "--clean-title") out.cleanTitle = argv[++i];
  }
  return out;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}` || process.argv[1]?.endsWith("v33_widgets_and_cleaner.mjs")) {
  const args = parseArgs(process.argv.slice(2));
  if (args.selfTest) {
    runSelfTest();
  } else if (args.cleanTitle !== undefined) {
    console.log(cleanProductTitle(args.cleanTitle));
  } else if (args.widget && WIDGET_TYPES.includes(args.widget)) {
    console.log(renderV33Widget(args.widget, { ns: args.ns || "w33", accent: args.accent || "#1E3A5F" }));
  } else {
    console.log("用法：");
    console.log("  node v33_widgets_and_cleaner.mjs --self-test");
    console.log("  node v33_widgets_and_cleaner.mjs --widget compat|puff|ohm|tea --ns <prefix> [--accent <#HEX>]");
    console.log("  node v33_widgets_and_cleaner.mjs --clean-title \"<raw_title>\"");
  }
}
