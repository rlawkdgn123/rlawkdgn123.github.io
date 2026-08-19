# rlawkdgn123.github.io

김장후(KimJangHu) 포트폴리오 사이트 — <https://rlawkdgn123.github.io>

빌드 과정이 없는 정적 사이트입니다. 파일을 수정하고 푸시하면 GitHub Pages가 그대로 배포합니다.

## 구조

```
index.html              페이지 뼈대 (해시 라우팅 단일 페이지)
data/projects.json      프로필 + 프로젝트 전체 데이터 (한국어/영어)
assets/css/style.css    스타일 (다크 기본, 라이트 자동 대응)
assets/js/i18n.js       UI 라벨 사전
assets/js/main.js       렌더링 · 언어 토글 · 필터 · 라우팅
assets/img/             프로필 사진 + 프로젝트 스크린샷 (노션에서 가져온 14장)
```

## 내용 수정하기

거의 모든 내용은 `data/projects.json` 한 파일에 있습니다. HTML을 건드릴 일은 없습니다.

- **프로젝트 내용 채우기** — 해당 프로젝트의 `sections` 배열에 항목을 추가하고, `needsContent` 를 지우면 "정리 중" 안내가 사라집니다.
- **새 프로젝트 추가** — `projects` 배열에 객체를 하나 추가합니다. `id` 는 URL(`#/project/<id>`)이 되므로 영문 소문자와 하이픈만 사용하세요.
- **목록에서 감추기** — `"hidden": true` 를 넣습니다.
- **이미지 추가** — 파일을 `assets/img/` 에 넣고 `"images": ["assets/img/파일명.jpg"]` 배열에 경로를 씁니다. 첫 번째 이미지가 카드 썸네일로도 쓰입니다.

### About Me 글 수정

`profile.history` 배열이 About Me 페이지(`#/about-me`)의 본문입니다. 항목마다 `heading` 과 `prose` 가 있고, `prose` 안에서 빈 줄(`

`)을 넣으면 문단이 나뉩니다.

`profile.photo` 를 지우면 사진 대신 이니셜(KJH) 블록이 표시됩니다.
- **상단 고정** — `"featured": true`, 순서는 `order` 숫자로 조정합니다.

번역 가능한 값은 모두 `{ "ko": "...", "en": "..." }` 형태입니다. `en` 이 없으면 한국어로 자동 대체됩니다.

### 섹션 작성 형식

```json
{
  "heading": { "ko": "담당 역할 및 성과", "en": "Role & Achievements" },
  "prose":   { "ko": "문단으로 쓸 내용", "en": "..." },
  "items": [
    {
      "ko": "항목",
      "en": "Item",
      "children": [ { "ko": "하위 항목", "en": "Sub-item" } ]
    }
  ]
}
```

`prose` 는 문단, `items` 는 불릿, `children` 은 한 단계 들여쓴 불릿입니다. 셋 다 선택 사항입니다.

## 로컬에서 확인

```bash
python -m http.server 8000
```

<http://localhost:8000> 으로 접속합니다. `file://` 로 직접 열면 `fetch` 가 막혀 데이터가 로드되지 않습니다.

## 원본

내용의 원본은 노션 「포트폴리오 및 제작 연혁」 페이지입니다.

## 이미지 관리

노션에 있던 이미지 14장을 받아 `assets/img/` 에 넣어두었습니다. 웹용으로 리사이즈(최대 가로 1600px)했고, 사진성 이미지는 JPEG, UI·다이어그램처럼 글자가 있는 이미지는 PNG로 저장했습니다. 전체 1.5MB.

새 이미지를 넣을 때도 같은 기준을 권합니다 — 가로 1600px 이하, 스크린샷은 PNG, 렌더샷·사진은 JPEG.
