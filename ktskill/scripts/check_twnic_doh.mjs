#!/usr/bin/env node
/**
 * KTskill V3.3 Gate 6 台灣 TWNIC RFC-8484 DoH 0% 封鎖原生檢測器 (check_twnic_doh.mjs)
 *
 * 純 Node.js v22 零外部依賴實作（自動相容直連與 Windows 系統代理環境）：
 * 1. 以標準 RFC-8484 DNS-over-HTTPS（wire-format application/dns-message）向台灣 TWNIC Quad101
 *    (https://dns.twnic.tw/dns-query) 查詢目標網域 A 記錄，並同步對照 Cloudflare DoH (https://cloudflare-dns.com/dns-query)。
 * 2. 若 Node.js 原生 fetch 因 Windows WinINET 代理受阻，自動降級改以 Windows 內建代理感知之 PowerShell WebClient 取得 RFC-8484 回應。
 * 3. 偵測台灣 RPZ／ISP 停止解析封鎖特徵：
 *    - RCODE=3 (NXDOMAIN) 或 RCODE=5 (REFUSED) 但全域 Cloudflare 可正常解析
 *    - 回傳黑洞 IP（0.0.0.0 / 127.0.0.1）或 TWNIC RPZ 告示導流（rpz.twnic.tw / 34.102.218.71 / 182.173.0.181）
 *
 * 用法：
 *   node check_twnic_doh.mjs voopoosp2.shoppaas.com spoilcraft.shoppaas.com ...
 *   node check_twnic_doh.mjs --handles voopoosp2,spoilcraft,relxteahub,iliapodlab,lanapufflab
 */

import { execFileSync } from "node:child_process";

const TWNIC_DOH = "https://dns.twnic.tw/dns-query";
const CF_DOH = "https://cloudflare-dns.com/dns-query";
const RPZ_SINKHOLE_IPS = new Set(["0.0.0.0", "127.0.0.1", "34.102.218.71", "182.173.0.181"]);

function buildDnsQueryA(domain) {
  const labels = String(domain || "")
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "")
    .replace(/\.$/, "")
    .split(".")
    .filter(Boolean);

  const qnameParts = [];
  for (const lab of labels) {
    const b = Buffer.from(lab, "ascii");
    qnameParts.push(Buffer.from([b.length]), b);
  }
  qnameParts.push(Buffer.from([0]));
  const qname = Buffer.concat(qnameParts);

  const header = Buffer.alloc(12);
  header.writeUInt16BE(0x1234, 0);
  header.writeUInt16BE(0x0100, 2); // Standard query, RD=1
  header.writeUInt16BE(1, 4);      // QDCOUNT = 1

  const questionTail = Buffer.alloc(4);
  questionTail.writeUInt16BE(1, 0); // QTYPE = A
  questionTail.writeUInt16BE(1, 2); // QCLASS = IN

  return Buffer.concat([header, qname, questionTail]);
}

function toBase64Url(buf) {
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function readName(buf, offset) {
  const labels = [];
  let pos = offset;
  let jumped = false;
  let nextOffset = offset;
  let guard = 0;

  while (pos < buf.length && guard++ < 64) {
    const len = buf[pos];
    if (len === 0) {
      if (!jumped) nextOffset = pos + 1;
      break;
    }
    if ((len & 0xc0) === 0xc0) {
      const ptr = ((len & 0x3f) << 8) | buf[pos + 1];
      if (!jumped) nextOffset = pos + 2;
      pos = ptr;
      jumped = true;
      continue;
    }
    labels.push(buf.subarray(pos + 1, pos + 1 + len).toString("ascii"));
    pos += 1 + len;
    if (!jumped) nextOffset = pos;
  }
  return { name: labels.join("."), nextOffset };
}

function parseDnsResponse(buf) {
  if (!buf || buf.length < 12) return { rcode: -1, ips: [], cnames: [] };
  const flags = buf.readUInt16BE(2);
  const rcode = flags & 0x0f;
  const qdcount = buf.readUInt16BE(4);
  const ancount = buf.readUInt16BE(6);

  let pos = 12;
  for (let i = 0; i < qdcount; i++) {
    const rn = readName(buf, pos);
    pos = rn.nextOffset + 4;
  }

  const ips = [];
  const cnames = [];
  for (let i = 0; i < ancount && pos < buf.length; i++) {
    const rn = readName(buf, pos);
    pos = rn.nextOffset;
    if (pos + 10 > buf.length) break;
    const type = buf.readUInt16BE(pos);
    const rdlength = buf.readUInt16BE(pos + 8);
    const rdataStart = pos + 10;
    if (type === 1 && rdlength === 4 && rdataStart + 4 <= buf.length) {
      ips.push(`${buf[rdataStart]}.${buf[rdataStart + 1]}.${buf[rdataStart + 2]}.${buf[rdataStart + 3]}`);
    } else if (type === 5) {
      cnames.push(readName(buf, rdataStart).name.toLowerCase());
    }
    pos = rdataStart + rdlength;
  }
  return { rcode, ips, cnames };
}

function queryDohViaWindowsProxy(endpoint, wire) {
  const url = `${endpoint}?dns=${toBase64Url(wire)}`;
  const psScript = [
    "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12",
    "$wc = New-Object System.Net.WebClient",
    "$wc.Headers.Add('Accept','application/dns-message')",
    `$bytes = $wc.DownloadData('${url}')`,
    "[Convert]::ToBase64String($bytes)",
  ].join("; ");

  const b64 = execFileSync(
    "powershell.exe",
    ["-NoProfile", "-NonInteractive", "-Command", psScript],
    { encoding: "utf8", timeout: 15000, windowsHide: true }
  ).trim();
  return parseDnsResponse(Buffer.from(b64, "base64"));
}

async function queryDoh(endpoint, domain) {
  const wire = buildDnsQueryA(domain);
  try {
    const resp = await fetch(`${endpoint}?dns=${toBase64Url(wire)}`, {
      method: "GET",
      headers: { Accept: "application/dns-message" },
      signal: AbortSignal.timeout(8000),
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const ab = await resp.arrayBuffer();
    return parseDnsResponse(Buffer.from(ab));
  } catch (err) {
    if (process.platform === "win32") {
      return queryDohViaWindowsProxy(endpoint, wire);
    }
    throw err;
  }
}

export async function checkDomainTwnic(domain) {
  const clean = String(domain || "")
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "");

  const [tw, cf] = await Promise.all([queryDoh(TWNIC_DOH, clean), queryDoh(CF_DOH, clean)]);
  const rpzCnameHit = tw.cnames.some((c) => c.includes("rpz") || c.includes("twnic") || c.includes("blocked"));
  const sinkholeHit = tw.ips.some((ip) => RPZ_SINKHOLE_IPS.has(ip));
  const nxOnlyInTw = (tw.rcode === 3 || tw.rcode === 5 || tw.ips.length === 0) && cf.rcode === 0 && cf.ips.length > 0;
  const blocked = rpzCnameHit || sinkholeHit || nxOnlyInTw;
  const ok = !blocked && tw.rcode === 0 && tw.ips.length > 0;

  return {
    domain: clean,
    status: blocked ? "BLOCKED" : ok ? "PASS" : "DNS_ERROR",
    twnicRcode: tw.rcode,
    twnicIps: tw.ips,
    twnicCnames: tw.cnames,
    cfIps: cf.ips,
    blocked,
  };
}

function parseArgs(argv) {
  const domains = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--handles") {
      const hs = String(argv[++i] || "")
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
      hs.forEach((h) => domains.push(h.includes(".") ? h : `${h}.shoppaas.com`));
    } else if (!a.startsWith("-")) {
      domains.push(a.includes(".") ? a : `${a}.shoppaas.com`);
    }
  }
  return domains;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}` || process.argv[1]?.endsWith("check_twnic_doh.mjs")) {
  const domains = parseArgs(process.argv.slice(2));
  if (domains.length === 0) {
    console.log("用法：node check_twnic_doh.mjs <domain1> [domain2 ...] | --handles h1,h2,h3");
    process.exit(1);
  }
  let blockedCount = 0;
  let errCount = 0;
  for (const d of domains) {
    try {
      const r = await checkDomainTwnic(d);
      if (r.blocked) blockedCount++;
      else if (r.status !== "PASS") errCount++;
      console.log(
        `[TWNIC DoH] ${r.domain.padEnd(32)} status=${r.status.padEnd(9)} twnicRcode=${r.twnicRcode} ips=${r.twnicIps.join(",") || "NONE"}`
      );
    } catch (e) {
      errCount++;
      console.log(`[TWNIC DoH] ${d.padEnd(32)} status=ERROR     msg=${e.message}`);
    }
  }
  const blockPct = domains.length ? (blockedCount / domains.length) * 100 : 0;
  const pass = blockedCount === 0 && errCount === 0;
  console.log(`\nGATE6 TWNIC DoH SUMMARY: checked=${domains.length} | blocked=${blockedCount} (${blockPct.toFixed(1)}%) | errors=${errCount} | ${pass ? "PASS (0% 封鎖)" : "FAIL"}`);
  process.exit(pass ? 0 : 1);
}
