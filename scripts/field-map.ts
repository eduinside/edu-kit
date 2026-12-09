// 행 정규화 도우미(시트 시절부터 쓰던 변환 규칙 — 지금은 content.ts가 만든 행에 적용) + 헤더 별칭.
// 정본은 DATA_MODEL.md. 시트는 가급적 정본 컬럼명을 그대로 쓰되,
// 프로토타입 별칭(dae, ready, html …)도 받아들여 정규화한다.

export const HEADER_ALIASES: Record<string, string> = {
  // 공통
  dae: "unit",
  daeNo: "unit_no",
  ready: "published",
  order: "sort_order",
  // items
  imgLabel: "image_label",
  imgSub: "image_sub",
  html: "body",
  vTitle: "video_title",
  vDesc: "video_desc",
  videoId: "video_id",
  keyword: "title", // 흐름형 핵심용어는 title로 정규화(별도 컬럼 없음)
};

/** 한 행(헤더→값)을 정본 키로 정규화. 공백 트림, 빈 문자열은 제거. */
export function normalizeRow(row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [rawKey, rawVal] of Object.entries(row)) {
    const key = (HEADER_ALIASES[rawKey.trim()] ?? rawKey.trim());
    const val = typeof rawVal === "string" ? rawVal.trim() : rawVal;
    if (val === "" || val === null || val === undefined) continue;
    out[key] = val;
  }
  return out;
}

// 고정 단계(활동형·흐름형)는 공백 없는 정본. 흐름형 핵심 용어 stage는 공백을 보존해야 함.
const FIXED_STAGES = new Set(["단원안내", "생각열기", "탐구하기", "탐구하기1", "탐구하기2", "확장하기", "도입", "전개", "정리"]);

/** stage 라벨 정규화 — 고정 단계는 공백 제거('단원 안내'→'단원안내'),
 *  그 외(핵심 용어)는 내부 공백 보존('사막에 사는 동물' 유지, 양끝·중복 공백만 정리). */
export function normalizeStage(s: string): string {
  const trimmed = s.trim().replace(/\s+/g, " ");
  const collapsed = trimmed.replace(/\s+/g, "");
  return FIXED_STAGES.has(collapsed) ? collapsed : trimmed;
}

/** "구석기·신석기 ; 농경과 정착" → ["구석기·신석기", "농경과 정착"] */
export function splitConcepts(s: string | undefined): string[] | undefined {
  if (!s) return undefined;
  const arr = s
    .split(";")
    .map((x) => x.trim())
    .filter(Boolean);
  return arr.length ? arr : undefined;
}

/** boolean 셀 정규화: true/1/✓/공개/Y → true */
export function toBool(v: unknown): boolean {
  if (typeof v === "boolean") return v;
  const s = String(v ?? "").trim().toLowerCase();
  return ["true", "1", "✓", "y", "yes", "공개", "o"].includes(s);
}

/** 정수 셀 정규화 */
export function toInt(v: unknown): number | undefined {
  if (v === undefined || v === null || v === "") return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : undefined;
}

/** 전체 YouTube URL 또는 11자 id → 11자 video_id */
export function extractVideoId(urlOrId: string | undefined): string | undefined {
  if (!urlOrId) return undefined;
  const s = urlOrId.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  const m = s.match(
    /(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/
  );
  return m ? m[1] : undefined;
}

/** 파일 영상(mp4)을 받는 호스트 → 출처(채널) 이름. 여기 없는 호스트의 mp4는 받지 않는다(check 오류).
 *  vod.edunavi.kr: 에듀나비 원본 — 공개·CORS 허용·구간 요청 가능(docs/INTAKE_PLAN_edunavi.md §1-1) */
export const FILE_VIDEO_HOSTS: Record<string, string> = {
  "vod.edunavi.kr": "대구미래교육연구원",
};

/** 허용 호스트의 https mp4 주소면 { src, host, channel } */
export function fileVideo(url: string | undefined): { src: string; host: string; channel: string } | undefined {
  if (!url) return undefined;
  let u: URL;
  try { u = new URL(url.trim()); } catch { return undefined; }
  if (u.protocol !== "https:" || !/\.mp4$/i.test(u.pathname)) return undefined;
  const channel = FILE_VIDEO_HOSTS[u.hostname];
  return channel ? { src: u.toString(), host: u.hostname, channel } : undefined;
}

/** 영상 하나를 가리키는 키(같은 영상 찾기용) — 유튜브는 11자 id, 파일 영상은 "file:" + 주소 */
export function videoKey(url: string | undefined): string | undefined {
  const yt = extractVideoId(url);
  if (yt) return yt;
  const f = fileVideo(url);
  return f ? `file:${f.src}` : undefined;
}
