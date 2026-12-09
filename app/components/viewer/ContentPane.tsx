import { useEffect, useState } from "react";
import { Play, Image as ImageIcon, ChevronDown, ExternalLink } from "lucide-react";
import type { Item, Stage } from "../../lib/data.ts";
import { stageColor } from "../../lib/design.ts";
import { hi } from "../Hi.tsx";

const card = { background: "#fff", border: "1px solid var(--color-slate-100)", borderRadius: 14, boxShadow: "0 1px 2px rgba(15,23,42,.06)" } as const;

function IntroHead({ emoji, text }: { emoji: string; text: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
      <span style={{ fontSize: 16, lineHeight: 1 }} aria-hidden>{emoji}</span>
      <h3 style={{ margin: 0, fontSize: 14, fontWeight: 800, color: "var(--color-ink)", letterSpacing: "-.01em" }}>{text}</h3>
      <span style={{ height: 1, flex: 1, background: "var(--color-slate-100)" }} />
    </div>
  );
}

function Intro({ it, hl }: { it: Item; hl?: string }) {
  const q = it.core_question?.trim();
  const hasConcepts = it.concepts && it.concepts.length > 0;
  // 성취기준: 빌드 산출 standards(복수) 우선, 없으면 단일 code/text 폴백
  const standards = it.standards?.length
    ? it.standards
    : it.standard_text || it.standard_code
      ? [{ code: it.standard_code ?? "", text: it.standard_text ?? "" }]
      : [];
  // 소개문서: 단원의 목적 · 핵심 질문 · 성취기준 · 핵심 용어를 한 장의 문서로(에듀나비 안내문 형식)
  return (
    <div style={{ ...card, borderRadius: 16, padding: "32px 34px" }}>
      {it.core_idea && (
        <section style={{ marginBottom: 28 }}>
          <IntroHead emoji="📘" text="단원의 목적" />
          <p style={{ margin: 0, fontSize: 15, fontWeight: 600, lineHeight: 1.85, color: "var(--color-slate-700)" }}>{hi(it.core_idea, hl)}</p>
        </section>
      )}

      {q && (
        <section style={{ marginBottom: 28 }}>
          <IntroHead emoji="💡" text="핵심 질문" />
          <p style={{ margin: 0, fontSize: 15, fontWeight: 700, lineHeight: 1.7, color: "var(--color-brand-700)" }}>{hi(q, hl)}</p>
        </section>
      )}

      {standards.length > 0 && (
        <section style={{ marginBottom: hasConcepts ? 28 : 0 }}>
          <IntroHead emoji="🏁" text={standards.length > 1 ? `단원 성취기준 (${standards.length})` : "단원 성취기준"} />
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {standards.map((std, i) => (
              <div key={i} style={{ display: "flex", gap: 13, alignItems: "flex-start", padding: "14px 16px", background: "var(--color-brand-50)", border: "1px solid var(--color-brand-100)", borderRadius: 12 }}>
                {std.code && <span style={{ flexShrink: 0, padding: "4px 10px", borderRadius: 8, background: "#fff", fontSize: 11.5, fontWeight: 800, color: "var(--color-brand-700)", fontFamily: "var(--font-mono)" }}>{hi(std.code, hl)}</span>}
                {std.text && <p style={{ margin: 0, fontSize: 14, fontWeight: 600, lineHeight: 1.7, color: "var(--color-slate-700)" }}>{hi(std.text, hl)}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {hasConcepts && <ConceptTerms concepts={it.concepts!} defs={it.concept_defs} hl={hl} />}
    </div>
  );
}

// 단원 핵심 용어 — 설명이 있는 용어 칩은 탭하면 바로 아래 패널로 정의를 펼친다(한 번에 하나).
// "핵심 용어"는 intro 문서의 맨 아래 섹션이라 패널이 펼쳐져도 위 텍스트는 밀리지 않음.
function ConceptTerms({ concepts, defs, hl }: { concepts: string[]; defs?: { term: string; def: string }[]; hl?: string }) {
  const defMap = new Map((defs ?? []).map((d) => [d.term, d.def] as const));
  const [open, setOpen] = useState<string | null>(null);
  const openDef = open ? defMap.get(open) : undefined;

  // Esc로 패널 닫기
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const chip = (active: boolean, tappable: boolean) => ({
    display: "inline-flex", alignItems: "center", gap: 5, padding: "8px 14px", borderRadius: 9999,
    fontSize: 13.5, fontWeight: 700, border: "1px solid transparent", transition: "all .15s ease",
    background: active ? "var(--color-brand-600)" : "var(--color-brand-50)",
    color: active ? "#fff" : "var(--color-brand-700)",
    cursor: tappable ? "pointer" : "default",
  } as const);

  return (
    <section>
      <IntroHead emoji="🧭" text="단원 핵심 용어" />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {concepts.map((c) => {
          const tappable = defMap.has(c);
          const active = open === c;
          if (!tappable) return <span key={c} style={chip(false, false)}>{hi(c, hl)}</span>;
          return (
            <button key={c} type="button" aria-expanded={active} aria-controls="concept-def-panel"
              onClick={() => setOpen(active ? null : c)} style={chip(active, true)}>
              {hi(c, hl)}
              <ChevronDown size={13} style={{ transform: active ? "rotate(180deg)" : "none", transition: "transform .15s", opacity: 0.75 }} />
            </button>
          );
        })}
      </div>
      {openDef && (
        <div id="concept-def-panel" role="region" aria-live="polite"
          style={{ marginTop: 12, padding: "16px 18px", borderRadius: 13, background: "var(--color-brand-50)", border: "1px solid var(--color-brand-100)" }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: "var(--color-brand-700)", marginBottom: 5 }}>{open}</div>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 600, lineHeight: 1.7, color: "var(--color-slate-700)" }}>{hi(openDef, hl)}</p>
        </div>
      )}
    </section>
  );
}

// 영상 플레이어(파사드 + 영화관 모드) — 처음엔 썸네일+재생버튼, 클릭 시 iframe(autoplay).
// 스크롤 영역 좌우로 꽉 차는 검은 밴드. 너무 길어지면 높이 78vh로 캡(좌우 검은 여백).
export function VideoPlayer({ it }: { it: Item }) {
  const [playing, setPlaying] = useState(false);
  if (it.video_kind === "file") return <FileVideoPlayer it={it} />;
  // 업로더가 외부 삽입을 막은 영상 — iframe을 띄우면 학생에게 검은 오류 화면이 뜬다.
  // 재생 대신 안내 카드 + 유튜브 새 탭 링크(선생님이 열어 보여주는 용도).
  if (it.video_embed === false) return <VideoBlocked it={it} />;
  let src = `https://www.youtube-nocookie.com/embed/${it.video_id}?rel=0&modestbranding=1&autoplay=1`;
  if (it.start_sec) src += `&start=${it.start_sec}`;
  if (it.end_sec) src += `&end=${it.end_sec}`;
  // 처음부터 항상 존재하는 저해상도 썸네일(hqdefault)을 1회만 로드 — maxres 시도→폴백의 이중 로드 제거.
  return (
    <div style={{ width: "100%", background: "#000", display: "flex", justifyContent: "center" }}>
      <div style={{ position: "relative", width: "100%", maxWidth: "calc(68vh * 16 / 9)", aspectRatio: "16 / 9" }}>
        {playing ? (
          <iframe src={src} title={it.video_title || it.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }} />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} aria-label={`재생: ${it.video_title || it.title}`}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", padding: 0, border: 0, cursor: "pointer", background: "#000" }}>
            <img src={`https://i.ytimg.com/vi/${it.video_id}/hqdefault.jpg`} alt="" loading="lazy" decoding="async"
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
            <span aria-hidden style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,.18)" }}>
              <span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 72, height: 72, borderRadius: "50%", background: "rgba(220,38,38,.95)", boxShadow: "0 6px 20px rgba(0,0,0,.35)" }}>
                <Play size={32} fill="#fff" color="#fff" style={{ marginLeft: 4 }} />
              </span>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

// 파일 영상(mp4, 에듀나비 등 허용 호스트) — 브라우저 기본 플레이어. 추천 영상·댓글이 없다.
// 썸네일 파일이 없어 미디어 조각(#t=)으로 첫 장면을 보여 준다(preload=metadata — 누르기 전엔 앞부분만 받음).
// 구간(start·end)은 #t=시작,끝 으로 넘기고, 끝에서 멈추는 것은 브라우저가 처리한다.
function FileVideoPlayer({ it }: { it: Item }) {
  const start = it.start_sec ?? 0;
  const frag = it.end_sec ? `#t=${start},${it.end_sec}` : `#t=${Math.max(start, 0.5)}`;
  return (
    <div style={{ width: "100%", background: "#000", display: "flex", justifyContent: "center" }}>
      <div style={{ position: "relative", width: "100%", maxWidth: "calc(68vh * 16 / 9)", aspectRatio: "16 / 9" }}>
        <video key={it.id} src={`${it.video_src}${frag}`} controls playsInline preload="metadata" controlsList="nodownload"
          onContextMenu={(e) => e.preventDefault()} aria-label={it.video_title || it.title}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", background: "#000" }} />
      </div>
    </div>
  );
}

// 임베드 차단 영상 폴백 — 재생 버튼 대신 안내 + 유튜브 새 탭 링크.
// 플레이어와 같은 검은 밴드/16:9를 유지해 레이아웃이 흔들리지 않는다.
function VideoBlocked({ it }: { it: Item }) {
  let href = `https://www.youtube.com/watch?v=${it.video_id}`;
  if (it.start_sec) href += `&t=${it.start_sec}`;
  return (
    <div style={{ width: "100%", background: "#000", display: "flex", justifyContent: "center" }}>
      <div style={{ position: "relative", width: "100%", maxWidth: "calc(68vh * 16 / 9)", aspectRatio: "16 / 9" }}>
        <img src={`https://i.ytimg.com/vi/${it.video_id}/hqdefault.jpg`} alt="" loading="lazy" decoding="async"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "blur(3px) brightness(.45)" }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, padding: "0 20px", textAlign: "center", color: "#fff" }}>
          <ExternalLink size={34} strokeWidth={1.6} style={{ opacity: 0.9 }} aria-hidden />
          <div style={{ fontSize: 17, fontWeight: 800, letterSpacing: "-.01em" }}>여기서는 바로 재생할 수 없는 영상이에요</div>
          <div style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.6, opacity: 0.85, maxWidth: 420 }}>
            영상을 올린 곳에서 다른 사이트 재생을 막아 두었어요. 선생님이 유튜브에서 열어 주세요.
          </div>
          <a href={href} target="_blank" rel="noopener noreferrer"
            style={{ marginTop: 4, display: "inline-flex", alignItems: "center", gap: 7, padding: "10px 18px", borderRadius: 999, background: "rgba(220,38,38,.95)", color: "#fff", fontSize: 14, fontWeight: 700, textDecoration: "none", boxShadow: "0 6px 20px rgba(0,0,0,.35)" }}>
            <Play size={16} fill="#fff" color="#fff" aria-hidden />
            유튜브에서 열기
          </a>
        </div>
      </div>
    </div>
  );
}

// 영상 설명·캡션(영화관 밴드 아래 본문 영역에 표시)
export function VideoMeta({ it, hl }: { it: Item; hl?: string }) {
  if (!it.video_desc && !it.caption && !it.channel) return null;
  return (
    <div>
      {it.video_desc && (
        <div style={{ padding: "16px 18px", ...card, borderRadius: 13 }}>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 500, lineHeight: 1.75, color: "var(--color-slate-600)" }}>{hi(it.video_desc, hl)}</p>
        </div>
      )}
      {/* 출처 — 영상을 올린 곳(npm run videos가 기록). 교사가 자료의 신뢰를 판단하는 단서. 파일 영상은 원래 게시 화면 링크 */}
      {it.channel && (
        <p style={{ margin: "8px 4px 0", fontSize: 12.5, fontWeight: 500, color: "var(--color-slate-500)" }}>
          출처 · {it.channel} ({it.video_kind === "file" ? "에듀나비" : "YouTube"})
          {it.source_page && (
            <> · <a href={it.source_page} target="_blank" rel="noopener noreferrer" style={{ color: "inherit" }}>원래 화면에서 보기</a></>
          )}
        </p>
      )}
      {it.caption && <Caption text={it.caption} />}
    </div>
  );
}

function ImageBlock({ it, stage }: { it: Item; stage: Stage }) {
  const st = stageColor(stage);
  return (
    <div>
      {it.image_url ? (
        <img src={it.image_url} alt={it.image_label || it.title} loading="lazy" decoding="async" style={{ width: "100%", aspectRatio: "16 / 10", objectFit: "cover", borderRadius: 14, boxShadow: "0 8px 24px rgba(15,23,42,.1)", border: "1px solid var(--color-slate-100)" }} />
      ) : (
        <div style={{ width: "100%", aspectRatio: "16 / 10", borderRadius: 14, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: st.text, boxShadow: "0 8px 24px rgba(15,23,42,.1)", background: `linear-gradient(135deg, ${st.soft} 0%, #ffffff 120%)`, border: "1px solid var(--color-slate-100)" }}>
          <ImageIcon size={64} strokeWidth={1.3} style={{ opacity: 0.55 }} />
          <div style={{ fontSize: 19, fontWeight: 800, marginTop: 14 }}>{it.image_label}</div>
          {it.image_sub && <div style={{ fontSize: 13, fontWeight: 600, opacity: 0.8, marginTop: 5 }}>{it.image_sub}</div>}
        </div>
      )}
      {it.caption && <Caption text={it.caption} />}
    </div>
  );
}

function Caption({ text }: { text: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 9, marginTop: 14, padding: "11px 15px", ...card, borderRadius: 11 }}>
      <Play size={14} style={{ color: "var(--color-brand-500)", flexShrink: 0 }} />
      <span style={{ fontSize: 12.5, fontWeight: 600, color: "var(--color-slate-500)" }}>{text}</span>
    </div>
  );
}

function Text({ it }: { it: Item }) {
  // body는 빌드 타임 새니타이즈 완료(scripts/sanitize.ts). P3에서 클라 DOMPurify 추가 예정(§9.1).
  return (
    <div style={{ ...card, borderRadius: 16, padding: "30px 34px" }}>
      <div className="sk-rich" dangerouslySetInnerHTML={{ __html: it.body ?? "" }} />
    </div>
  );
}

export default function ContentPane({ item, stage, hl }: { item: Item | null; stage: Stage; hl?: string }) {
  if (!item) {
    return (
      <div style={{ textAlign: "center", padding: "80px 20px" }}>
        <div style={{ fontSize: 32, marginBottom: 10 }}>📦</div>
        <div style={{ fontSize: 15, fontWeight: 800, color: "var(--color-slate-600)" }}>이 수업꾸러미는 콘텐츠가 준비 중입니다</div>
      </div>
    );
  }
  if (item.type === "intro") return <Intro it={item} hl={hl} />;
  // 영상은 ViewerPage가 영화관 모드(풀폭)로 직접 렌더 — 여기서는 폴백만
  if (item.type === "video") return <div key={item.id}><VideoPlayer it={item} /><div style={{ marginTop: 14 }}><VideoMeta it={item} hl={hl} /></div></div>;
  if (item.type === "image") return <ImageBlock it={item} stage={stage} />;
  return <Text it={item} />;
}
