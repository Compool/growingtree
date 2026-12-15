# 크는나무 어린이집 디자인 에셋 가이드 (`/img`)

PRD(`PRD_크는나무_어린이집_홈페이지.md`)의 **"햇살 아래 자라나는 크는나무 (Warm Nature Storybook)"** 디자인 시스템에 맞춰 생성된 로고, 히어로 배경, 서브페이지 배너, 보타니컬·언덕 그래픽 에셋 초안입니다.

> **한눈에 보기**: 같은 폴더의 `preview.html` 파일을 브라우저로 열면 모든 로고·히어로·배너·배경 그래픽이 실제 홈페이지 레이아웃에 적용된 시안을 바로 확인할 수 있습니다.

---

## 1. 브랜드 로고 에셋 (4종)

| 파일명 | 형식 | 용도 | 비고 |
| :--- | :---: | :--- | :--- |
| `logo-emblem-concept.jpg` | JPG (1:1) | 브랜드 심볼 일러스트 시안 | 크는나무 심볼 + 새싹 + 햇살 + 언덕 (텍스트 없음, 인쇄물·OG·SNS 프로필 활용) |
| `logo-symbol.svg` | SVG | 웹 파비콘·모바일 앱 아이콘·심볼 마크 | 무한 확대 가능 벡터 |
| `logo-horizontal.svg` | SVG | 상단 헤더용 가로형 로고 (밝은 배경) | 심볼 + `크는나무 어린이집` + 영문 서브타이틀 |
| `logo-white.svg` | SVG | 하단 푸터용 화이트 반전 로고 (어두운 배경) | `#2F4F3B` Deep Forest 배경 최적화 |

---

## 2. 히어로 & 서브페이지 배경 이미지 (3종)

| 파일명 | 형식 | 용도 | 레이아웃 포인트 |
| :--- | :---: | :--- | :--- |
| `hero-main-storybook.jpg` | JPG (16:9) | 메인 히어로 슬라이드 1 (동화풍 일러스트) | 좌측 40% 여백 확보 → 좌측 정렬 슬로건·CTA 버튼 가독성 최적화 |
| `hero-classroom-sunlight.jpg` | JPG (16:9) | 메인 히어로 슬라이드 2 (자연광 원목 보육실) | 원아 얼굴 미노출(초상권 안전), 좌측 밝은 벽면 영역에 텍스트 배치 |
| `banner-subpage-nature.jpg` | JPG (16:9) | 서브페이지 상단 헤더 배너 | 중앙 여백이 넓어 페이지 제목(`어린이집 소개`, `사진첩` 등) 중앙 배치에 적합 |

---

## 3. 섹션용 보타니컬·언덕·텍스처 그래픽 에셋 (7종)

| 파일명 | 형식 | 용도 | 활용 팁 |
| :--- | :---: | :--- | :--- |
| `decor-botanical-watercolor-set.jpg` | JPG (16:9) | 수채화 보타니컬·언덕 모티프 7종 시트 | 새싹, 유칼립투스 잎, 햇살, 구름, 작은 새, 야생화, 나무 언덕 (배경 제거 후 PNG/WebP로 개별 분리 활용 가능) |
| `divider-hero-wave.svg` | SVG | 히어로 하단 유기적 곡선 구분선 | 히어로 하단에 `position: absolute; bottom: 0; width: 100%` 배치 |
| `divider-footer-hills.svg` | SVG | 푸터 상단 초록 언덕 & 크는나무 실루엣 | 푸터 배경색 `#2F4F3B`와 자연스럽게 이어지도록 설계 |
| `decor-botanical-leaves.svg` | SVG | 본문 섹션 코너용 나뭇잎 워터마크 | CSS `opacity: 0.12 ~ 0.25` 권장 (콘텐츠 가독성 유지) |
| `decor-clouds-sun.svg` | SVG | 본문·배너용 햇살 & 구름 데코 | 섹션 상단 우측 여백 장식 |
| `bg-paper-texture.svg` | SVG | 전체 페이지 미세 종이 질감 타일 | `background-image: url('/img/bg-paper-texture.svg'); background-repeat: repeat;` |
| `icons-growth-stages.svg` | SVG | 연령별 반 소개 아이콘 4종 세트 | 새싹반 · 잎새반 · 줄기반 · 열매반 |

---

## 4. 핵심 컬러 토큰 참고

- **Primary (Forest Leaf Green)**: `#4A7C59`
- **Primary Light (Soft Sprout)**: `#7FB069`
- **Accent (Sunshine Yellow)**: `#F4C95D`
- **Accent Warm (Warm Apricot)**: `#F2A65A`
- **Background Base (Warm Cream)**: `#FDFBF7`
- **Background Band (Soft Sage)**: `#F2F6F0`
- **Background Band (Warm Sand)**: `#F7F3EA`
- **Footer Dark (Deep Forest)**: `#2F4F3B`
- **Text Primary (Deep Earth)**: `#2F2A24`
