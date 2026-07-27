<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# My-Memo

**에이전틱 AI(Agentic AI) 교육 과정**에서 예시 프로젝트로 받은 앱입니다. Google AI Studio로 만들어진 로컬 저장 기반 메모(스티키 노트) 웹앱으로, 검색과 태그 필터링을 지원하는 간단한 개인용 메모장입니다.

> 직접 처음부터 만든 프로젝트가 아니라, 교육 과정에서 예제로 제공받아 구조를 살펴보기 위해 보관 중인 레포입니다.

## 주요 기능

- **메모 CRUD**: 제목, 본문, 콤마로 구분한 태그를 가진 메모 생성/수정/삭제
- **태그 사이드바**: 전체 메모에서 등장하는 태그를 빈도순으로 집계해 사이드바에 노출, 클릭 시 해당 태그로 필터링
- **검색**: 제목/본문/태그 텍스트를 대상으로 실시간 검색
- **로컬 저장**: 별도 백엔드 없이 `localStorage`(`mymemo.notes` 키)에 저장 — 브라우저를 벗어나면 데이터가 유지되지 않음
- **시드 데이터**: 최초 실행 시 예시 메모 3개(디자인 가이드, 독서 리스트, 프로젝트 아이디어)가 자동 생성됨

## 기술 스택

- React 19 + Vite 6 + TypeScript
- Framer Motion(`motion`) — 카드 애니메이션, 모달 트랜지션
- Lucide React — 아이콘
- `@google/genai`가 의존성에 있지만, `src/App.tsx`에서는 실제로 Gemini API를 호출하지 않음 (AI Studio 템플릿의 잔재로 추정, 순수 로컬 CRUD 앱)

## 구조

- `src/App.tsx` — 헤더(검색/새 메모 버튼), 사이드바(태그 목록), 메인 그리드(메모 카드), 메모 작성/수정 모달을 포함한 단일 파일 컴포넌트 (~15KB)

## 실행 방법

```bash
npm install
npm run dev
```

## dawn-coffee와의 관계

같은 에이전틱 AI 교육 과정에서 나온 레포입니다 — `dawn-coffee`는 직접 만든 실습 프로젝트, My-Memo는 그 과정에서 예시로 받은 참고용 프로젝트입니다. 둘 다 동일한 AI Studio 보일러플레이트(`.gitignore`, `index.html`, `tsconfig.json` 등)에서 출발했지만, 실제 구현 방향은 완전히 다릅니다 — dawn-coffee는 Gemini 기반 판단 에이전트, My-Memo는 순수 프론트엔드 메모 앱입니다.
