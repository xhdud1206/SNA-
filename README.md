# 관계망 유형 분석 (Relationship Network Type)

사회연결망분석(SOCI248) 기말 프로젝트 진단 웹앱. https://sna-gilt.vercel.app/

- `index.html` : 앱 전체 (한/영, 홈 → 닉네임·동의 → 안내 카드 → 나이 → 사람 입력 → 유형 결과)
- `api/submit.js` : 응답 저장. 사람 이름은 보내지 않고 번호(P01…)와 관계 구조만 Vercel Blob `responses/`에 JSON으로 저장
- 유형 판정은 UCNets 청년 384명 LPA(3유형) 모형 값을 그대로 넣어 브라우저에서 계산

응답 저장을 켜려면 Vercel 프로젝트 → Storage → Create → Blob(Private) → 이 프로젝트에 Connect.
