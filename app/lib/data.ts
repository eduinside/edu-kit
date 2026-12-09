// 꾸러미 메타(kits.json) — 홈·뷰어 공통, 가벼움. 무거운 items/stage_meta는 kit-content.ts로 분리.
import kits from "../../data/kits.json";
import type { Kit, Item, StageMeta, Stage, Grade, Semester, Subject } from "../../scripts/types.ts";

export type { Kit, Item, StageMeta, Stage, Grade, Semester, Subject };

export const KITS = kits as Kit[];

export function getKit(id: string): Kit | undefined {
  return KITS.find((k) => k.id === id);
}

/** 그 학년 화면에 보이는 꾸러미인가 — 창체는 grade~grade_to 학년 모두 */
export const coversGrade = (k: Kit, g: number) => g >= k.grade && g <= (k.grade_to ?? k.grade);

/** 위치 표시 한 줄 — "초등 4학년 · 1학기 · 사회" / 창체는 "초등 5~6학년 · 창의적 체험활동" */
export const kitCrumb = (k: Kit) =>
  k.subject === "창체"
    ? `초등 ${k.grade}${k.grade_to ? `~${k.grade_to}` : ""}학년 · 창의적 체험활동`
    : `초등 ${k.grade}학년 · ${k.sem} · ${k.subject}`;
