// 에듀나비(edunavi.kr) 영상 목록 수집 — 브라우저 콘솔용(Claude in Chrome javascript_tool로 에듀나비 탭에서 실행).
// 에듀나비는 서버 스크립트(curl)로는 SSO 안내 페이지로 넘어가 열리지 않는다. 그래서 www.edunavi.kr 탭 안에서 같은 출처로 읽는다.
// 흐름: 목록·꾸러미 페이지 → 영상 상세(cntntsSn) → 상세의 syncno → vod.edunavi.kr/player/stream.html(CORS 허용) → mp4 주소.
// 결과: window.__edunavi = { collectedAt, sources:[{ label, listUrl, rows:[…] }] } — 이것을 content/_sources/edunavi/<묶음>.json 으로 저장.
// 계획: docs/INTAKE_PLAN_edunavi.md
//
// 사용: SOURCES 배열만 바꿔서 붙여 넣는다. filter는 목록에 다른 영상이 섞인 채널(예: 기획영상)에서 제목으로 거를 때.

const SOURCES = [
  { label: "AI 윤리교육", url: "/arc/ad/edunavi/arc/cc/selectChnnlCntntsVidoList.do?chnnlSn=166", filter: /AI 윤리교육/ },
  { label: "참 좋은 우리 대구(2024)", url: "/arc/ad/edunavi/arc/cp/selectChnnlPackageInfo.do?chnnlSn=172&packageSn=1627" },
  { label: "참 좋은 우리 대구(추가)", url: "/arc/ad/edunavi/arc/cp/selectChnnlPackageInfo.do?chnnlSn=445&packageSn=1977" },
];

(async () => {
  const P = new DOMParser();
  // vod.edunavi.kr는 Access-Control-Allow-Origin: * 이라 쿠키를 붙이면(include) 막힌다 → 다른 출처는 omit
  const get = async (u) => (await fetch(u, { credentials: u.startsWith("http") ? "omit" : "include" })).text();
  const clean = (s) => (s || "").replace(/\s+/g, " ").trim();

  async function detail(r) {
    const html = await get(`/arc/ad/edunavi/arc/cc/selectChnnlCntntsVidoInfo.do?chnnlSn=${r.chnnlSn}&cntntsSn=${r.cntntsSn}`);
    const d = P.parseFromString(html, "text/html");
    const txt = d.body.innerText;
    r.date = (txt.match(/등록일\s*(\d{4})\.(\d{2})\.(\d{2})/) || []).slice(1).join("-") || null;
    r.code = (txt.match(/고유코드\s*(E\d+)/) || [])[1] || null;
    r.attachments = Number((txt.match(/첨부파일\s*(\d+)개/) || [])[1] || 0);
    // 영상 설명 상자: "재생목록 저장" 다음 ~ "첨부파일 안내" 앞
    const i = txt.indexOf("재생목록 저장"), j = txt.indexOf("첨부파일 안내");
    r.desc_raw = i > 0 && j > i ? txt.slice(i + 7, j).replace(/^\s*구독\s*/gm, "").trim() : null;
    const sync = (html.match(/stream\.html\?syncno=([^&"']+)/) || [])[1];
    if (sync) {
      const s = await get(`https://vod.edunavi.kr/player/stream.html?syncno=${sync}&mode=pc&scr=1280x720&vsize_x=800&vsize_y=450&tm=`);
      r.mp4 = (s.match(/https?:\/\/vod\.edunavi\.kr\/vod\/[^"'\s\\]+\.mp4/) || [])[0] || null;
    } else r.mp4 = null;
    return r;
  }

  async function list(src) {
    const d = P.parseFromString(await get(src.url), "text/html");
    const rows = new Map();
    for (const a of d.querySelectorAll("a")) {
      const h = a.getAttribute("href") || "";
      const sn = (h.match(/cntntsSn=(\d+)/) || [])[1];
      if (!sn) continue;
      const r = rows.get(sn) || { cntntsSn: sn, chnnlSn: (h.match(/chnnlSn=(\d+)/) || [])[1] };
      const t = clean(a.innerText);
      if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(t)) r.duration = t;
      else if (t && !r.title) r.title = t;
      rows.set(sn, r);
    }
    const out = [...rows.values()].filter((r) => r.title && (!src.filter || src.filter.test(r.title)));
    for (const r of out) {
      r.page = `https://www.edunavi.kr/arc/ad/edunavi/arc/cc/selectChnnlCntntsVidoInfo.do?chnnlSn=${r.chnnlSn}&cntntsSn=${r.cntntsSn}`;
      await detail(r);
    }
    return { label: src.label, listUrl: "https://www.edunavi.kr" + src.url, rows: out };
  }

  const sources = [];
  for (const s of SOURCES) sources.push(await list(s));
  window.__edunavi = { collectedAt: new Date().toISOString(), sources };
  return sources.map((s) => `${s.label}: ${s.rows.length}편, mp4 없음 ${s.rows.filter((r) => !r.mp4).length}`).join(" / ");
})();
