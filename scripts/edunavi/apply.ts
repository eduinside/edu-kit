// 에듀나비 정리본 → 꾸러미 반영 — npx tsx scripts/edunavi/apply.ts content/_sources/edunavi/<날짜>.yaml [--dry]
// 정리본의 to(주 배치)·also(함께 싣기)를 따라 content/kits/<id>.yaml 에 영상을 넣는다.
//   - 새 key 는 그 꾸러미에서 쓴 가장 큰 번호 다음(지운 key 재사용 안 함)
//   - 넣는 자리: 같은 단계의 마지막 영상 뒤(단계 안 화면 순서 = 목록 순서). 같은 단계가 없으면 앞 단계들의 마지막 뒤
//   - 이미 같은 mp4 가 그 꾸러미에 있으면 건너뜀(다시 돌려도 안전)
//   - 꾸러미 파일이 없는 id(새 창체 꾸러미 등)는 건너뛰고 알린다 — 꾸러미 머리(intro·stages)는 사람이 먼저 만든다
//   - channel·status 는 쓰지 않는다 → 반영 뒤 npm run videos -- <id들> 이 채운다(운영 규칙)
// 계획: docs/INTAKE_PLAN_edunavi.md §1 ⑤

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import YAML from "yaml";
import { KITS_DIR } from "../content.ts";

interface Src { id: string; ch: number; use?: Record<string, string> }
interface Video { hold?: string; src: string; sn: number; title: string; mp4: string; summary: string; to: [string, string]; also?: [string, string][]; use?: string }

const file = process.argv[2];
const dry = process.argv.includes("--dry");
if (!file) { console.error("사용: npx tsx scripts/edunavi/apply.ts <정리본.yaml> [--dry]"); process.exit(1); }
const data = YAML.parse(readFileSync(file, "utf8")) as { sources: (Src & { use_default?: string; use_activity?: string })[]; videos: Video[] };
const srcById = new Map(data.sources.map((s) => [s.id, s]));

// 꾸러미별로 넣을 것 모으기(정리본 순서 유지)
const plan = new Map<string, { v: Video; stage: string }[]>();
for (const v of data.videos) {
  if (v.hold) { console.log(`  · 보류 ${v.title} — ${v.hold}`); continue; }
  for (const [kit, stage] of [v.to, ...(v.also ?? [])]) (plan.get(kit) ?? plan.set(kit, []).get(kit)!).push({ v, stage });
}

const page = (v: Video) => `https://www.edunavi.kr/arc/ad/edunavi/arc/cc/selectChnnlCntntsVidoInfo.do?chnnlSn=${srcById.get(v.src)!.ch}&cntntsSn=${v.sn}`;
let added = 0, skipped = 0;
const missing: string[] = [];

for (const [kit, list] of plan) {
  const path = resolve(KITS_DIR, `${kit}.yaml`);
  if (!existsSync(path)) { missing.push(`${kit}(${list.length}편)`); continue; }
  const doc = YAML.parseDocument(readFileSync(path, "utf8"));
  const js = doc.toJS() as { flow: string; stages: (string | { name: string })[]; items: { key: string; stage: string; url: string }[] };
  const stageNames = js.stages.map((s) => (typeof s === "string" ? s : s.name));
  const items = doc.get("items") as YAML.YAMLSeq;
  items.flow = false; // items: [] 로 시작한 새 꾸러미도 블록 목록으로 쓴다
  let maxKey = Math.max(0, ...js.items.map((i) => Number(/^v(\d+)$/.exec(i.key)?.[1] ?? 0)));
  const urls = new Set(js.items.map((i) => i.url));
  const stageOf: string[] = js.items.map((i) => i.stage);

  for (const { v, stage } of list) {
    if (!stageNames.includes(stage)) { console.error(`✗ ${kit}: 단계 "${stage}" 없음 — ${v.title}`); process.exitCode = 1; continue; }
    if (urls.has(v.mp4)) { skipped++; continue; }
    const node: Record<string, unknown> = { key: `v${++maxKey}`, stage, title: v.title };
    const use = v.use ?? (js.flow === "flow" ? (srcById.get(v.src) as { use_default?: string }).use_default : undefined);
    if (use) node.use = use;
    node.url = v.mp4;
    node.desc = v.summary;
    node.source_page = page(v);
    // 자리: 같은 단계 마지막 뒤 → 없으면 순서상 앞 단계들의 마지막 뒤 → 그것도 없으면 맨 앞
    const si = stageNames.indexOf(stage);
    let at = -1;
    stageOf.forEach((s, i) => { if (stageNames.indexOf(s) <= si) at = i; });
    items.items.splice(at + 1, 0, doc.createNode(node));
    stageOf.splice(at + 1, 0, stage);
    urls.add(v.mp4);
    added++;
    console.log(`  + ${kit}/${node.key} [${stage}] ${v.title}`);
  }
  if (!dry) writeFileSync(path, doc.toString({ lineWidth: 0, minContentWidth: 0 }));
}

console.log(`\n추가 ${added} · 이미 있음 ${skipped}${dry ? " (--dry: 파일 안 씀)" : ""}`);
if (missing.length) console.log(`꾸러미 파일 없음(먼저 만들 것): ${missing.join(", ")}`);
console.log(`다음: npm run videos -- ${[...plan.keys()].join(" ")} → npm run check`);
