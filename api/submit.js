// 응답 저장: 이름 없이 '관계 구조'만 Vercel Blob(responses/ 폴더)에 JSON 한 개로 저장해요.
// Vercel 프로젝트 → Storage → Blob 스토어를 연결하면 BLOB_READ_WRITE_TOKEN이 자동으로 생겨요.
import { put } from "@vercel/blob";

const REL = ["friend", "partner", "senior", "teacher", "coworker", "other"];
const WHY = ["env", "drift", "conflict", "other", ""];
const PER = ["el", "mi", "hi", "un", "wk"];
const int = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : null);

function clean(b) {
  const ties = (Array.isArray(b.ties) ? b.ties : []).slice(0, 300).map((t, i) => ({
    id: "P" + String(i + 1).padStart(2, "0"),          // 이름 대신 번호만
    per: PER.includes(t.per) ? t.per : null,
    rel: REL.includes(t.rel) ? t.rel : null,
    relo: t.rel === "other" ? String(t.relo || "").slice(0, 20) : "",   // 기타 관계 (직접 입력)
    st: int(t.st, 0, 2), cl: int(t.cl, 1, 5),
    s: int(t.s, 1930, 2100), e: int(t.e, 1930, 2100), r: int(t.r, 1930, 2100),
    why: WHY.includes(t.why) ? t.why : "",
    whyo: t.why === "other" ? String(t.whyo || "").slice(0, 30) : "",   // 기타 이유 (직접 입력)
    grp: (Array.isArray(t.grp) ? t.grp : []).filter((g) => /^G\d{1,3}$/.test(g)).slice(0, 10),
  }));
  const periods = (Array.isArray(b.periods) ? b.periods : []).slice(0, 5).map((p) => ({
    k: PER.includes(p.k) ? p.k : null, s: int(p.s, 1930, 2100), e: int(p.e, 1930, 2100), on: !!p.on,
  }));
  const r = b.result || {};
  return {
    v: 1,
    nick: String(b.nick || "").slice(0, 30),
    birth: int(b.birth, 1930, 2025), entry: int(b.entry, 1930, 2100),
    lang: b.lang === "en" ? "en" : "ko",
    consent: { collect: !!b.consent?.collect, research: !!b.consent?.research },
    periods, ties,
    result: {
      type: ["stable", "churn", "deep"].includes(r.type) ? r.type : null,
      avg: (Array.isArray(r.avg) ? r.avg : []).slice(0, 3).map(Number),
      windows: (Array.isArray(r.windows) ? r.windows : []).slice(0, 80).map((w) => ({
        t: int(w.t, 1930, 2100), n: int(w.n, 0, 300),
        x: (w.x || []).slice(0, 5).map(Number), p: (w.p || []).slice(0, 3).map(Number),
      })),
    },
    at: new Date().toISOString(),
  };
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID) return res.status(503).json({ ok: false, reason: "no_store" });
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    if (!body?.consent?.collect || !body?.consent?.research) return res.status(400).json({ ok: false, reason: "no_consent" });
    const data = JSON.stringify(clean(body));
    if (data.length > 200000) return res.status(413).json({ ok: false });
    const path = `responses/${new Date().toISOString().slice(0, 10)}-${Math.random().toString(36).slice(2, 10)}.json`;
    const opt = { contentType: "application/json", addRandomSuffix: true };
    try { await put(path, data, { ...opt, access: "private" }); }
    catch { await put(path, data, { ...opt, access: "public" }); }   // 공개형 스토어여도 저장되게
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(500).json({ ok: false });
  }
}
