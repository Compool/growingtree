# 제품 요구사항 정의서 (PRD): 크는나무 어린이집 홈페이지

- **프로젝트명**: 크는나무 어린이집 공식 홈페이지 구축
- **문서 버전**: v1.0
- **작성일**: 2026-12-15
- **대상 기관**: 크는나무 어린이집 (Growing Tree Daycare)
- **문서 목적**: 3개 참조 어린이집 홈페이지의 강점을 결합하여, 크는나무 어린이집만의 브랜드 배경 디자인(필요 이미지·사진 명세 포함), 자료 업로드 기능(사진첩·동영상·방명록·자료실), 프론트엔드/백엔드 기술 아키텍처, 단계별 생성·배포 방법을 정의합니다.

---

## 1. 프로젝트 개요 및 벤치마킹 분석

### 1.1 프로젝트 비전 및 핵심 목표
**크는나무 어린이집** 홈페이지는 예비 학부모에게는 **따뜻하고 신뢰할 수 있는 자연 친화적 보육 환경**을 소개하고, 재원 학부모와 교직원에게는 **아이들의 성장 기록(사진·동영상)과 원내 행정 자료(가정통신문·식단표·자료실)를 안전하고 간편하게 공유**하는 소통 플랫폼을 목표로 합니다.

| 목표 영역 | 핵심 성공 지표 (KPI) |
| :--- | :--- |
| **예비 학부모 신뢰도** | 모바일·PC 첫 화면 3초 이내 로딩, 원 소개·보육철학·입학상담 2클릭 이내 접근 |
| **교직원 업로드 편의성** | 스마트폰/PC에서 사진 30장 일괄 업로드 및 게시글 작성 3분 이내 완료 |
| **영유아 개인정보 보호** | 미승인 방문자의 원아 사진·동영상 접근 차단율 100% (DB 레벨 권한 통제) |
| **운영·유지비 최적화** | 사진·문서 트래픽 증가에도 월 운영비 0~3만 원대 유지 |

### 1.2 참조 홈페이지 3곳 벤치마킹 분석
> **분석 참고**: 현재 실행 환경에서 Chrome 원격 디버깅 연결이 비활성화되어 실시간 브라우저 렌더링 캡처 대신 공개된 사이트 구조 및 플랫폼 정보 기반으로 분석했습니다. (필요 시 Chrome 원격 디버깅 활성화 후 픽셀 단위 시각 비교 보완 가능)

| 구분 | 다인창의스쿨어린이집 (`dainkids.kr`) | 청운어린이집 (`cwkids.co.kr`) | 한화여의도어린이집 (`hansol-hanwha.kidsnote.ac`) | **크는나무 어린이집 반영 전략** |
| :--- | :--- | :--- | :--- | :--- |
| **핵심 강점** | 체계적이고 상세한 교육과정 안내 (연령별 연간계획, 월간계획, 하루일과, 특성화, 지역연계/상담) | 숲 놀이·텃밭 등 자연 친화적 브랜드 스토리텔링과 리뉴얼된 깔끔한 프로그램/시설 소개 | 모바일 친화적 카드 UI, 명확한 5단 메뉴 구조, **공개 영역 vs 학부모 로그인 전용 영역**의 철저한 보안 분리 | **3곳의 장점 통합**: 청운의 자연 감성 + 다인의 체계적 보육정보 + 키즈노트형의 모던 반응형 UI & 철저한 학부모 권한 분리 |
| **주요 메뉴 특징** | 어린이집소개 / 교육과정 / 행사안내 / 우리반의 속삭임 / 학부모공간 / 커뮤니티 | 어린이집 소개 / 교육 프로그램(숲·텃밭·특성화) / 알림마당 / 입학안내 | 원 소개 / 프로그램 소개(반별 안내 포함) / 입학안내 / 원 생활(공지·앨범) / 커뮤니티(식단·행사·게시판·운영위) | 5개 핵심 대메뉴 + 별도 **관리자(CMS)** 구성으로 단순화 |
| **보안·소통 방식** | 회원가입 및 학부모 로그인 기반 전용 공간 운영 | 대외 홍보 + 학부모 전용 공간/외부 플랫폼 연계 | 키즈노트 계정 연동 기반 사진첩·식단·반 이야기 열람 제한 | 자체 **가입 승인제(RBAC)** 구현으로 외부 의존 없이 사진첩·동영상·반별 공간 완벽 통제 |

---

## 2. 정보 구조(IA) 및 권한 설계 (RBAC)

### 2.1 사이트맵 (Information Architecture)

```text
크는나무 어린이집 홈페이지
├── [홈 (Main)]
│   ├── 히어로 슬라이더 (브랜드 슬로건 + 입학상담/시설보기 CTA)
│   ├── 빠른 바로가기 카드 (이달의 식단 / 행사일정 / 사진첩 / 자료실 / 입학안내)
│   ├── 크는나무 교육철학 & 자연·성장 프로그램 요약
│   ├── 최신 공지사항 & 가정통신문 + 이번 주 식단 미리보기
│   ├── 최근 활동 앨범/동영상 미리보기 (비로그인 시 대표 공개 컷 또는 로그인 유도)
│   └── 오시는 길 요약 & 푸터 (기관정보, 연락처, 개인정보처리방침)
│
├── 1. 어린이집 소개 (전체 공개)
│   ├── 원장님 인사말
│   ├── 교육철학 및 비전 ("햇살 아래 스스로 자라는 크는나무")
│   ├── 교직원 소개
│   ├── 시설 둘러보기 (보육실, 유희실, 텃밭/놀이터, 급식실 갤러리)
│   └── 오시는 길 (카카오맵/네이버지도 API, 교통·주차 안내)
│
├── 2. 보육 프로그램 (전체 공개)
│   ├── 연령별 반 소개 (새싹반·잎새반·줄기반·열매반 등 나무 성장 테마)
│   ├── 하루일과표 (시간대별 타임라인 UI)
│   ├── 연간 / 월간 보육계획
│   └── 특성화·자연놀이 프로그램 (숲 체험, 텃밭 가꾸기, 오감·독서·신체활동)
│
├── 3. 크는나무 소식 (공개 / 일부 회원 전용)
│   ├── 공지사항 (전체 공개, 상단 고정 지원)
│   ├── 가정통신문 (전체 공개 또는 학부모 전용 선택 가능, 첨부파일 지원)
│   ├── 이달의 식단표 (월간 캘린더 + 일별 식단 사진 + 19종 알레르기 유발식품 표기)
│   └── 연간·월간 행사일정 (캘린더 뷰 + 리스트 뷰)
│
├── 4. 우리 아이들 — 미디어 공간 (★ 승인된 학부모·교직원 전용)
│   ├── 사진첩 (반별/행사별 필터, 다중 업로드, 라이트박스, 댓글·좋아요)
│   └── 동영상 갤러리 (행사·활동 영상 스트리밍/임베드, 반별 필터)
│
├── 5. 소통 & 자료실 (혼합 권한)
│   ├── 방명록 (예비·재원 학부모 소통/응원글, 비밀글·관리자 답글 지원)
│   ├── 자료실 (입학원서, 투약의뢰서, 귀가동의서, 교육계획안 등 문서 다운로드)
│   └── 입학 안내 및 상담 신청 (모집요강 + 온라인 상담 폼)
│
└── 6. 관리자 페이지 / Admin CMS (★ 원장·교사 전용)
    ├── 대시보드 (승인 대기 회원, 새 방명록/상담 알림, 스토리지 사용량)
    ├── 회원 및 원아/반 관리 (학부모 가입 승인, 담당 반 배정, 졸업생 비활성화)
    ├── 빠른 미디어 업로드 (모바일 최적화 사진첩·동영상 일괄 등록)
    ├── 게시판·식단표·일정·자료실 통합 관리
    └── 사이트 설정 (메인 배너 교체, 팝업 공지, 운영 정보 수정)
```

### 2.2 사용자 역할 및 접근 권한 매트릭스 (RBAC)

| 기능 / 메뉴 | 비회원 (예비 학부모) | 가입 대기 회원 | 승인 학부모 | 교사 (Staff) | 원장 (Admin) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| 원 소개 / 프로그램 / 입학안내 / 공지사항 | 열람 | 열람 | 열람 | 열람 / 작성 | 전체 관리 |
| 식단표 / 행사일정 / 자료실 (공개 문서) | 열람·다운로드 | 열람·다운로드 | 열람·다운로드 | 작성·수정 | 전체 관리 |
| **사진첩 / 동영상 (원아 얼굴 포함)** | **차단** (로그인 안내) | **차단** (승인 대기 안내) | 열람·댓글·좋아요 | 업로드·수정(담당반/전체) | 전체 관리·삭제 |
| **방명록** | 열람(공개글)·작성 | 열람(공개글)·작성 | 열람·작성 | 열람(비밀글 포함)·답글 | 전체 관리·숨김 |
| 입학 상담 신청 | 작성(비밀글) | 작성 | 작성 | 열람 | 열람·답변·상태변경 |
| 회원 승인 / 배너·설정 관리 | 차단 | 차단 | 차단 | 차단 | **전용 권한** |

---

## 3. 배경 디자인 시스템 및 필수 이미지·사진 에셋 가이드

### 3.1 디자인 콘셉트: "햇살 아래 자라나는 크는나무 (Warm Nature Storybook)"
어린이집 홈페이지는 **과도한 원색이나 번잡한 애니메이션을 피하고**, 학부모가 들어왔을 때 **"따뜻하고 깨끗하며 안심이 되는 자연 공간"**이라는 인상을 주어야 합니다. 종이 질감의 따뜻한 크림 배경 위에 부드러운 숲·새싹 컬러와 유기적인 곡선(Wave/Hill) 요소를 조합합니다.

### 3.2 컬러 팔레트 및 타이포그래피

| 용도 | 컬러명 | HEX 코드 | 적용 영역 |
| :--- | :--- | :--- | :--- |
| **Primary (브랜드 메인)** | Forest Leaf Green | `#4A7C59` | 주요 버튼, 활성 메뉴, 제목 강조, 로고 메인 |
| **Primary Light (보조)** | Soft Sprout | `#7FB069` | 배지, 아이콘 포인트, 호버 상태, 새싹 그래픽 |
| **Accent (따뜻한 포인트)** | Sunshine Yellow | `#F4C95D` | 하이라이트, 공지 태그, CTA 보조, 햇살 일러스트 |
| **Accent Warm (친근함)** | Warm Apricot | `#F2A65A` | 행사 뱃지, 방명록/소통 포인트 |
| **Background Base** | Warm Cream Paper | `#FDFBF7` | 전체 기본 페이지 배경 (눈부신 순백 `#FFFFFF` 지양) |
| **Background Band 1** | Soft Sage Mist | `#F2F6F0` | 교차 섹션 배경 (사진첩/프로그램 밴드) |
| **Background Band 2** | Warm Sand | `#F7F3EA` | 식단표/자료실/방명록 영역 카드 배경 |
| **Surface (카드)** | Pure White | `#FFFFFF` | 콘텐츠 카드 (은은한 그림자 + `16px~24px` 둥근 모서리) |
| **Text Primary / Sub** | Deep Earth / Muted Bark | `#2F2A24` / `#6B665F` | 본문 텍스트 / 부가 설명 (WCAG AA 명도비 4.5:1 이상 확보) |

- **타이포그래피 (한글 웹폰트)**:
  - **제목/로고/배너**: `NanumSquareRound` (나눔스퀘어라운드) 또는 `Gowun Dodum` (고운돋움) — 둥글고 따뜻한 유아교육 감성
  - **본문/UI/표**: `Pretendard` — 모바일·PC 모두 뛰어난 가독성과 숫자 정렬(식단표·일정표)

### 3.3 섹션별 배경 디자인 구성 전략

```mermaid
flowchart TD
    A["1. Sticky Header: 반투명 크림 화이트, 크는나무 로고 및 5대 메뉴"] --> B["2. Hero Section: 풀와이드 자연광 사진, 좌측 그라데이션, 하단 Wave SVG"]
    B --> C["3. Quick Links & Philosophy: Warm Cream 종이 질감, 나뭇잎·구름 SVG 워터마크"]
    C --> D["4. Programs & Classes: Soft Sage 배경 밴드, 새싹·잎새·줄기·열매 성장 카드"]
    D --> E["5. News, Meal & Gallery: Warm Sand 배경, 화이트 라운드·폴라로이드 카드"]
    E --> F["6. Footer: 초록 언덕·나무 실루엣 SVG, Deep Forest 배경 및 기관 정보"]
```

1. **히어로(Hero) 배경**: 화면 최상단(PC 높이 `560~640px`, 모바일 `420px`)에 따뜻한 햇살이 비치는 원내 공간 또는 자연 속 나무/놀이터 사진을 풀와이드로 배치하고, 텍스트 가독성을 위해 좌측에서 우측으로 흐려지는 반투명 그라데이션(`rgba(47, 42, 36, 0.35)` → 투명)과 하단 **유기적 곡선(Wave SVG Divider)**을 적용합니다.
2. **본문 교차 배경 패턴**: 섹션마다 순백 대신 `#FDFBF7` → `#F2F6F0` → `#FDFBF7` → `#F7F3EA`로 리듬감을 주고, 빈 여백(좌우 끝)에는 **연한 파스텔 보타니컬 SVG**(나뭇잎, 작은 새, 구름, 물방울)를 `opacity: 0.08 ~ 0.14`로 고정 배치하여 콘텐츠 가독성을 해치지 않으면서 어린이집 특유의 포근함을 연출합니다.
3. **서브페이지 상단 헤더 배경**: 대메뉴 5개 각각에 맞는 파스텔 톤 배경 일러스트 배너(높이 `200~240px`)를 통일감 있게 적용합니다.
4. **푸터 배경**: 상단에 부드러운 초록색 언덕과 작은 크는나무 실루엣 SVG를 얹어 페이지가 자연스럽게 마무리되도록 구성합니다.

### 3.4 배경 및 페이지 구성에 필요한 이미지·사진 에셋 목록 (준비 체크리스트)

> **초상권 핵심 원칙**: 로그인 없이 누구나 볼 수 있는 **메인 히어로·시설·프로그램 소개 영역**에는 원아의 얼굴이 정면으로 식별되는 사진 대신 **① 공간·자연 풍경, ② 교구·책·미술 재료 클로즈업, ③ 아이들의 뒷모습·손·실루엣(사전 서면 동의 확보 시), ④ 따뜻한 동화풍 일러스트**를 사용하는 것을 강력히 권장합니다.

| 번호 | 사용 위치 | 필요한 이미지 / 사진 내용 | 권장 해상도 & 비율 | 포맷 / 목표 용량 | 준비·촬영 가이드 |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | **메인 히어로 슬라이드 (3~4장)** | ① 햇살 들어오는 원목 보육실/창가<br>② 초록 잔디·나무가 있는 야외 놀이터/텃밭<br>③ 자연물·원목 교구 놀이 손 클로즈업<br>④ 계절별(봄·가을) 크는나무 외관 | `1920 × 900 px`<br>(모바일용 `800 × 900 px` 별도 크롭) | WebP / 장당 250KB 이하 | 오전 10~11시 자연광 촬영, 화면 좌측 1/3은 텍스트가 올라가므로 여백이 있는 구도로 촬영 |
| **2** | **서브페이지 상단 배너 (5장)** | ① 원 소개(외관/나무)<br>② 보육프로그램(원목 교구/그림책)<br>③ 소식(알림장/식판/달력)<br>④ 우리아이들(카메라/크레파스 일러스트)<br>⑤ 소통·자료실(편지/새싹 일러스트) | `1920 × 400 px`<br>(가로 와이드) | WebP 또는 SVG / 120KB 이하 | 파스텔 톤 워시 효과 또는 가벼운 블러 처리하여 흰/짙은 제목이 선명하게 보이도록 제작 |
| **3** | **배경 패턴 & 데코 일러스트 (6~8종)** | ① 미세 한지/도화지 텍스처(타일)<br>② 상·하단 웨이브/언덕 구분선<br>③ 크는나무 성장 단계 아이콘(씨앗·새싹·잎새·줄기·열매)<br>④ 플로팅 나뭇잎·구름·햇살·새 | 벡터(무제한 확장)<br>텍스처 `400 × 400 px` | SVG (인라인/파일) / 20KB 이하 | 선이 굵지 않은 수채화/플랫 벡터 스타일로 통일 (Freepik, Blush, 또는 AI 일러스트 생성 후 벡터화) |
| **4** | **브랜드 로고 & 파비콘** | 크는나무 심볼(나무+새싹) + 국문/영문 워드마크, 가로형/세로형, 화이트 반전형 | SVG 원본 + 파비콘 `512×512`, `32×32` | SVG, PNG, ICO | 푸터 어두운 배경용 흰색 버전 반드시 함께 준비 |
| **5** | **시설 둘러보기 사진 (8~12장)** | 원 외관/현관(보안문), 연령별 보육실, 유희실/도서영역, 조리실/급식 공간, 화장실(청결 강조), 실외 놀이터/텃밭 | `1200 × 900 px`<br>(4:3 비율) | WebP / 장당 150KB 이하 | 정리정돈된 상태에서 광각 렌즈로 수평 맞춰 촬영 (어린이집 신뢰도에 가장 큰 영향) |
| **6** | **프로그램 소개 컷 (4~6장)** | 숲 체험/자연관찰, 오감·미술활동, 동화/독서, 체육/신체놀이, 텃밭 수확 | `1000 × 750 px`<br>(4:3 비율) | WebP / 장당 120KB 이하 | 정면 얼굴 노출 최소화(손/뒷모습/활동 결과물 중심) |
| **7** | **교직원 & 원장님 프로필** | 원장님 인사말용 1컷 + 교직원 단체 또는 반별 프로필 | `600 × 600 px` (1:1) 또는 `800 × 1000 px` | WebP / 100KB 이하 | 밝은 단색 배경, 따뜻한 미소, 통일된 톤으로 보정 |
| **8** | **공유용 OG 이미지 & 기본 썸네일** | 카카오톡/문자 링크 공유 시 뜨는 대표 카드 이미지 + 사진 없는 게시글용 기본 썸네일 | OG: `1200 × 630 px`<br>기본 썸네일: `800 × 600 px` | PNG / WebP | OG 이미지에 "크는나무 어린이집" 로고와 한 줄 슬로건 포함 |

---

## 4. 핵심 기능 상세 명세 (자료 업로드 및 커뮤니티 중심)

### 4.1 사진첩 (Photo Album)
- **접근 권한**: 승인된 학부모·교직원 전용 (비로그인 시 블러 처리된 미리보기 또는 로그인 안내 페이지 노출)
- **업로드 UX (교사·원장 최적화)**:
  - PC 드래그 앤 드롭 및 **스마트폰 갤러리 다중 선택** 지원 (1회 최대 50장, 장당 원본 최대 15MB)
  - **클라이언트 사전 처리**: 업로드 전 브라우저에서 자동 리사이징(최대 폭 `1920px`, WebP 변환) 및 **EXIF 메타데이터(촬영 GPS 위치 등) 자동 제거**
  - 업로드 진행률(개별·전체 Progress Bar) 표시, 대표(커버) 사진 지정 및 드래그 순서 변경
  - 카테고리 선택: 연도 / 월 / 반별(전체, 새싹반, 잎새반, 줄기반, 열매반) / 행사 태그
- **열람 UX (학부모 최적화)**:
  - 반응형 Masonry 또는 4:3 카드 그리드 + 무한 스크롤/페이지네이션
  - **라이트박스 뷰어**: 좌우 스와이프(모바일 제스처), 핀치 줌, 슬라이드쇼
  - 상호작용: "좋아요(하트)" 및 학부모 댓글 작성(관리자·작성자 삭제 가능)
  - 초상권 보호 옵션: 우클릭 저장 방지(기본), 선택적 이미지 하단 원명 워터마크, 관리자가 허용한 앨범에 한해 개별/ZIP 다운로드 제공

### 4.2 동영상 갤러리 (Video Gallery)
- **대용량 영상 처리 전략 (핵심 설계)**:
  - 일반 웹서버나 단순 파일 스토리지에 MP4 원본을 그대로 올리면 모바일 데이터 폭증·버퍼링·트래픽 비용 문제가 발생합니다.
  - 따라서 **2가지 등록 모드를 모두 지원하는 하이브리드 구조**를 채택합니다:
    1. **직접 업로드 모드 (권장 — 완전 비공개 보안)**: Presigned URL로 **Cloudflare Stream**(또는 Mux)에 직접 업로드 → 자동 HLS 적응형 스트리밍(Adaptive Bitrate) 변환 + 썸네일 자동 추출 + 로그인 사용자에게만 만료시간이 있는 **Signed Playback Token** 발급.
    2. **외부 링크 임베드 모드 (비용 0원 옵션)**: 원 공식 YouTube 채널에 **"일부 공개(Unlisted)"**로 업로드 후 URL만 붙여넣기 → 썸네일 자동 파싱 및 보안 플레이어 임베드.
- **업로드/열람 기능**:
  - 파일 형식: MP4, MOV(아이폰 촬영본 대응), WebM / 최대 500MB(직접 업로드 기준)
  - 반별/행사별 필터, 재생시간 배지 표시, 모바일 전체화면/인라인 재생(`playsInline`), 댓글·좋아요

### 4.3 방명록 (Guestbook)
- **목적**: 예비 학부모의 간단한 문의, 재원 학부모의 응원 메시지, 졸업생 안부 등 가벼운 양방향 소통
- **작성 및 보안 정책**:
  - **로그인 사용자**: 이름/반 자동 입력, 본인 글 수정·삭제
  - **비회원(예비 학부모)**: 닉네임 + 4~8자리 비밀번호(수정/삭제·비밀글 열람용, 서버에서 해시 저장) 입력
  - **비밀글 기능**: 체크 시 작성자(비밀번호 확인)와 원장·교사만 열람 가능 (입학 문의·민감 질문 보호)
  - **스팸 방지**: Cloudflare Turnstile(무료 비침투형 봇 방지) + IP 기반 Rate Limit(분당 3건 제한) + 관리자 사전승인제 ON/OFF 스위치
- **관리 기능**: 원장/교사 공식 답글(뱃지 표시), 스팸/부적절 글 숨김 및 삭제

### 4.4 자료실 (Resource Room / Archives)
- **목적**: 입학원서, 투약의뢰서, 귀가동의서, 연간/월간 보육계획안, 운영위원회 회의록, 안전교육 자료 등 행정·교육 문서 제공
- **지원 파일 포맷**: **HWP, HWPX(국내 어린이집 필수)**, PDF, DOC/DOCX, XLS/XLSX, PPT/PPTX, ZIP, JPG/PNG
- **업로드 및 다운로드 스펙**:
  - 게시글당 최대 5개 파일 첨부, 파일당 최대 20MB
  - 카테고리 탭: `전체` / `입학·행정서식` / `보육계획안` / `가정통신문` / `운영위원회` / `안전·영양`
  - **PDF 브라우저 내 바로보기(미리보기)** 지원 (모바일에서 다운로드 없이 즉시 확인)
  - 다운로드 시 한글 파일명 깨짐 방지 (`Content-Disposition: attachment; filename*=UTF-8''...`)
  - 파일 확장자별 아이콘 자동 표시, 파일 용량·다운로드 수 표기, 제목/본문 통합 검색

### 4.5 어린이집 특화 부가 기능 (참조 사이트 반영)
- **이달의 식단표**: 주간/월간 뷰, 오전간식·점심·오후간식 메뉴, 오늘의 식판 실사 사진 1장 간편 업로드, 식약처 기준 19종 알레르기 유발식품 번호 안내
- **행사 일정 캘린더**: 월간 달력 뷰(휴원일, 견학, 생일잔치, 학부모참여수업 색상 구분)
- **메인 팝업/배너 관리**: 입학 모집 기간·긴급 휴원·감염병 안내 시 관리자에서 이미지/텍스트 팝업 ON/OFF ("오늘 하루 보지 않기" 지원)

---

## 5. 프론트엔드 & 백엔드 기술 아키텍처

### 5.1 기술 스택 선정 및 비교
어린이집 홈페이지는 **동시 접속자는 적지만(수십~수백 명), 사진·동영상 스토리지 비중이 높고 유지보수 인력이 제한적**입니다. 따라서 서버 관리 부담이 없는 **모던 풀스택(Next.js + Supabase + Cloudflare R2/Stream)** 구성을 1순위로 권장합니다.

| 계층 | **추천 스택 (1순위: 모던 서버리스 풀스택)** | 대안 (전통 자체 서버형) | 선정 이유 |
| :--- | :--- | :--- | :--- |
| **Frontend** | **Next.js 15 (App Router)** + TypeScript + **Tailwind CSS** + **shadcn/ui** | React(Vite) + 별도 백엔드 | SEO 최적화(원 홍보 노출), SSR/RSC 빠른 초기 로딩, 프론트·API 단일 레포 관리 |
| **UI / 상태 / 에디터** | TanStack Query, **Tiptap**(리치 에디터), React Dropzone, `browser-image-compression`, Yet Another React Lightbox | Quill / CKEditor | 모바일 업로드 UX·이미지 압축·라이트박스 구현이 가볍고 안정적 |
| **Backend / API** | **Next.js Route Handlers (Server Actions)** + Zod 유효성 검증 | NestJS / Spring Boot | 별도 백엔드 서버 운영 불필요, 타입 공유로 개발 속도 2배 이상 단축 |
| **Database & Auth** | **Supabase (PostgreSQL + Supabase Auth + RLS)** | AWS RDS + 자체 JWT | 행 단위 보안(RLS)으로 비승인 유저의 사진첩 조회를 DB 단계에서 원천 차단 |
| **파일/이미지 저장소** | **Cloudflare R2** (S3 호환 Object Storage) | AWS S3 | **데이터 전송(Egress) 비용 0원** — 학부모들이 사진을 아무리 많이 봐도 트래픽 요금 폭탄 없음 |
| **동영상 스트리밍** | **Cloudflare Stream** + YouTube 일부공개 임베드 병행 | AWS MediaConvert | 자동 HLS 인코딩 + Signed URL 비공개 스트리밍, 사용량 기반 저비용 |
| **호스팅 / CDN / 보안** | **Vercel** + Cloudflare DNS/Turnstile | AWS EC2 + Nginx | Git 푸시 자동 배포, 무료 SSL, 전 세계 CDN 기본 제공 |

### 5.2 시스템 아키텍처 및 대용량 업로드 흐름

```mermaid
flowchart LR
    subgraph Client["사용자 및 교직원 브라우저"]
        UI["Next.js App Router UI - 이미지 압축 및 EXIF 제거"]
    end

    subgraph App["Vercel - Next.js Frontend 및 API"]
        API["API Route Handlers - 권한 검증 및 Presigned URL 발급"]
    end

    subgraph Data["Supabase - DB 및 인증"]
        AUTH["Auth 및 역할 관리 - 비회원·학부모·교사·원장"]
        DB["PostgreSQL 및 RLS - 게시글·메타데이터·식단·방명록"]
    end

    subgraph Storage["Cloudflare Media Layer"]
        R2["Cloudflare R2 - 사진 원본·썸네일·자료실 문서"]
        STREAM["Cloudflare Stream - 동영상 HLS 비공개 스트리밍"]
    end

    UI -->|"1. 로그인 및 권한 요청"| AUTH
    UI -->|"2. 업로드 URL 요청"| API
    API -->|"3. 교사·원장 권한 확인"| DB
    API -->|"4. Presigned URL 반환"| UI
    UI -->|"5. 파일 직접 업로드"| R2
    UI -->|"5-b. 영상 직접 업로드"| STREAM
    UI -->|"6. 게시글 및 메타데이터 저장"| API
    API -->|"7. DB Insert"| DB
    UI -->|"8. Signed URL로 안전 열람"| R2
```

> **왜 Presigned URL 직접 업로드인가?**
> Vercel 등 서버리스 환경은 API 요청 본문 크기 제한(약 4.5MB)이 있으며, 사진 30장이나 200MB 동영상을 웹서버를 거쳐 올리면 타임아웃과 메모리 초과가 발생합니다. 브라우저가 API에서 **임시 서명 URL(Presigned URL)**만 발급받아 Cloudflare R2/Stream으로 **직접 전송**하면 대용량 파일도 빠르고 안정적으로 업로드됩니다.

### 5.3 데이터베이스 핵심 스키마 (PostgreSQL / Supabase)

```mermaid
erDiagram
    CLASSES ||--o{ PROFILES : "has"
    PROFILES ||--o{ POSTS : "writes"
    CLASSES ||--o{ POSTS : "categorizes"
    POSTS ||--o{ MEDIA_ASSETS : "attaches"
    POSTS ||--o{ COMMENTS : "has"
    PROFILES ||--o{ COMMENTS : "writes"

    CLASSES {
        uuid id PK
        text name "새싹반, 잎새반 등"
        text age_group "만0세~만5세"
        int sort_order
        boolean is_active
    }

    PROFILES {
        uuid id PK "auth.users.id"
        text role "parent, teacher, admin"
        text approval_status "pending, approved, rejected"
        text full_name
        text child_name
        uuid class_id FK
        text phone
        timestamptz created_at
    }

    POSTS {
        uuid id PK
        text board_type "notice, newsletter, photo, video, resource"
        text visibility "public, parents_only, class_only"
        uuid class_id FK
        text category "행정서식, 보육계획안 등"
        text title
        text content
        boolean is_pinned
        int view_count
        uuid author_id FK
        timestamptz created_at
    }

    MEDIA_ASSETS {
        uuid id PK
        uuid post_id FK
        text asset_type "image, video_stream, video_embed, file"
        text storage_key "R2 object key"
        text thumbnail_key
        text external_url "Stream UID or YouTube URL"
        text original_name
        text mime_type
        bigint file_size
        int sort_order
        int download_count
    }

    COMMENTS {
        uuid id PK
        uuid post_id FK
        uuid author_id FK
        text content
        timestamptz created_at
    }

    GUESTBOOK_ENTRIES {
        uuid id PK
        uuid author_id FK "nullable for guest"
        text author_name
        text password_hash "nullable for logged-in"
        text content
        boolean is_secret
        boolean is_approved
        text reply_content
        timestamptz replied_at
        timestamptz created_at
    }

    MEAL_PLANS {
        uuid id PK
        date meal_date UK
        text morning_snack
        text lunch_menu
        text afternoon_snack
        text allergy_note
        text photo_key
    }

    EVENTS {
        uuid id PK
        text title
        date start_date
        date end_date
        text category "행사, 견학, 휴원, 생일"
        text description
    }
```

### 5.4 보안 및 개인정보 보호 설계 (어린이집 필수 요건)
1. **DB 레벨 접근 통제 (Supabase RLS)**:
   - `posts` 테이블에서 `visibility = 'parents_only'`인 행(사진첩·동영상)은 `profiles.approval_status = 'approved'`인 사용자만 `SELECT` 가능하도록 정책(Policy) 강제.
   - API 버그가 발생하더라도 미승인 사용자가 원아 사진 목록에 접근 불가.
2. **비공개 미디어 보호**:
   - 사진첩 R2 버킷은 **Private**으로 설정하고, 로그인·승인 검증을 통과한 요청에만 유효시간(예: 15~60분)이 있는 **Signed URL**을 발급 (URL이 외부로 유출되어도 자동 만료).
   - 원 소개·시설·배너용 공개 이미지는 별도 **Public 버킷(CDN 캐싱)**으로 분리하여 속도 극대화.
3. **업로드 파일 보안 검증**:
   - 서버(Presigned URL 발급 시)와 클라이언트 이중으로 확장자·MIME 화이트리스트 검증 (`.exe`, `.sh`, `.html`, `.svg` 사용자 업로드 차단 → XSS/악성파일 방지).
   - 사진 업로드 시 브라우저 단계에서 **EXIF GPS 위치 메타데이터 자동 삭제**.
4. **검색엔진 노출 차단**:
   - `robots.txt` 및 메타태그(`noindex, nofollow`)로 `/albums`, `/videos`, `/admin`, `/guestbook` 비밀글 영역의 포털 색인 원천 차단.
5. **법적 문서 구비**:
   - 푸터에 **개인정보처리방침**, **영상정보처리기기 운영·관리 방침**, 회원가입 시 **개인정보 수집·이용 및 영유아 초상권 활용 동의** 체크박스 필수 포함.

---

## 6. 단계별 홈페이지 생성 및 구축 방법 (Execution Guide)

### Phase 0. 사전 준비 및 기획 확정 (1주차)
1. **도메인 확보**: 가비아/후이즈/Cloudflare Registrar에서 도메인 구매 (예: `growingtreekids.kr`, `knnamukids.co.kr` — 연 1.5~2.5만 원)
2. **클라우드 계정 생성 (모두 무료 티어 시작 가능)**:
   - GitHub (소스코드 저장소)
   - Vercel (Next.js 배포)
   - Supabase (DB + 인증)
   - Cloudflare (DNS + R2 스토리지 + Stream + Turnstile)
   - 카카오 개발자 센터 (오시는 길 지도 API 키 발급)
3. **브랜드·사진 에셋 수집**: 3.4절 체크리스트에 따라 로고, 히어로 사진 3~4장, 시설 사진 8~12장, 원장님 인사말/연간일정/식단표 샘플 확보

### Phase 1. 프로젝트 생성 및 배경 디자인 시스템 구현 (1~2주차)
1. **프로젝트 초기화 명령어**:
   ```bash
   npx create-next-app@latest keuneun-namu-daycare --typescript --tailwind --eslint --app --src-dir
   cd keuneun-namu-daycare
   npx shadcn@latest init
   npm install @supabase/supabase-js @supabase/ssr @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
   npm install @tanstack/react-query zod react-dropzone browser-image-compression lucide-react
   npm install @tiptap/react @tiptap/starter-kit yet-another-react-lightbox
   ```
2. **권장 폴더 구조**:
   ```text
   src/
   ├── app/
   │   ├── (public)/          # 메인, 원 소개, 프로그램, 오시는 길, 공지, 식단표, 자료실, 방명록
   │   ├── (protected)/       # 사진첩(/albums), 동영상(/videos) — 승인 학부모 전용
   │   ├── admin/             # 원장/교사 CMS 대시보드, 회원 승인, 일괄 업로드
   │   ├── auth/              # 로그인, 회원가입(원아명·반 입력), 승인 대기 화면
   │   └── api/
   │       ├── uploads/presign/   # R2 Presigned URL 발급 API
   │       ├── media/signed-url/  # 비공개 사진 Signed URL 발급 API
   │       ├── videos/            # Cloudflare Stream 업로드 URL / 임베드 처리
   │       └── guestbook/         # 방명록 CRUD + 비밀번호/Turnstile 검증
   ├── components/
   │   ├── layout/            # Header, Footer(언덕 SVG), SubpageBanner, BackgroundDecor
   │   ├── uploads/           # MultiPhotoUploader, VideoUploader, FileAttachmentUploader
   │   └── boards/            # AlbumGrid, LightboxViewer, ResourceTable, GuestbookList
   └── lib/
       ├── supabase/          # client.ts, server.ts, middleware.ts
       ├── r2.ts              # Cloudflare R2 S3Client & Presign 유틸
       └── image-compress.ts  # 브라우저 WebP 압축 & EXIF 제거 유틸
   ```
3. **디자인 토큰 및 배경 컴포넌트 구현**:
   - `globals.css` / `tailwind.config.ts`에 크는나무 컬러 토큰(`forest`, `sprout`, `sunshine`, `cream`, `sage`, `sand`)과 `Pretendard` + `NanumSquareRound` 폰트 설정
   - 공통 레이아웃: 반응형 헤더(모바일 햄버거 메뉴), Wave SVG 구분선, 은은한 나뭇잎·구름 배경 워터마크, 푸터 언덕 실루엣 구현

### Phase 2. 데이터베이스, 인증(RBAC) 및 공개 페이지 구축 (2~3주차)
1. **Supabase SQL 마이그레이션**: 5.3절의 8개 테이블 생성 및 RLS 정책 적용 (`profiles`, `posts`, `media_assets`, `guestbook_entries` 등)
2. **회원가입 및 승인 플로우 구현**:
   - 학부모 회원가입 시 `이름 / 연락처 / 자녀 이름 / 소속 반` 입력 → 초기 상태 `pending`
   - 원장이 관리자 페이지에서 원아 명부 대조 후 원클릭 `approved` 승인 → 즉시 사진첩·동영상 열람 가능
3. **대외 공개 페이지 완성**: 메인 페이지, 어린이집 소개(시설 갤러리 + 카카오맵), 보육 프로그램(반 소개·하루일과 타임라인), 공지사항, 이달의 식단표, 행사 캘린더

### Phase 3. 핵심 자료 업로드 기능 구현 (3~5주차)
1. **공통 업로드 파이프라인 (Cloudflare R2)**:
   - Cloudflare R2 버킷 2개 생성 (`daycare-public`, `daycare-private`) 및 CORS 설정
   - `POST /api/uploads/presign`: 교사/원장 세션 검증 → 확장자·용량 검증 → `PUT`용 Presigned URL 반환
2. **사진첩 구축**:
   - `MultiPhotoUploader`: 드래그&드롭 → `browser-image-compression`으로 `1920px` WebP(본문용) + `480px` WebP(썸네일용) 2종 생성(EXIF 제거) → R2 병렬 업로드 → `posts` + `media_assets` 저장
   - 상세 화면: Signed URL 발급 + `yet-another-react-lightbox` 확대 뷰어 + 댓글/좋아요
3. **동영상 갤러리 구축**:
   - Cloudflare Stream Direct Creator Upload API 연동(비공개 영상) + YouTube Unlisted URL 파싱 탭 제공
4. **자료실 & 방명록 구축**:
   - 자료실: HWP/HWPX/PDF/Office 파일 업로드, 다운로드 API(`Content-Disposition` UTF-8 헤더 + 다운로드 카운트 증가), PDF 모달 미리보기
   - 방명록: Cloudflare Turnstile 적용, 비회원 비밀번호 bcrypt 해시, 비밀글 토글, 관리자 답글 UI

### Phase 4. 관리자 CMS, QA 테스트 및 배포 (5~6주차)
1. **관리자(원장·교사) 모바일 최적화 점검**:
   - 실제 스마트폰(iOS Safari / Android Chrome)으로 교실 사진 20~30장 연속 업로드 테스트
   - 권한별 교차 검증: 비로그인·승인대기·승인학부모·교사·원장 5개 계정으로 모든 URL 직접 접근 테스트
2. **성능 및 접근성 점검**:
   - Google Lighthouse 기준 모바일 Performance 90+, Accessibility 95+, SEO 95+ 달성
   - `next/image` 적용 및 지연 로딩(Lazy Loading)
3. **배포 및 운영 전환**:
   - Vercel 프로덕션 배포 + 커스텀 도메인 연결(HTTPS 자동 적용)
   - Supabase 자동 일일 백업 확인 및 교직원용 1페이지 업로드 매뉴얼(PDF) 제작

---

## 7. 예상 월간 운영 비용 (원아 50~150명 기준)

| 서비스 | 사용 범위 | 예상 월 비용 | 비고 |
| :--- | :--- | :---: | :--- |
| **도메인 (`.kr` / `.co.kr`)** | 연 1회 갱신 | 약 1,500~2,000원/월 환산 | 연 약 2만 원 |
| **Vercel (프론트/API 호스팅)** | Hobby (초기) 또는 Pro | 무료 ~ $20/월 | 상업/기관 안정 운영 시 Pro 권장 |
| **Supabase (DB + Auth)** | Free (500MB DB) 또는 Pro | 무료 ~ $25/월 | 일일 자동백업·슬립 방지 시 Pro 권장 |
| **Cloudflare R2 (사진·자료실)** | 무료 10GB + Egress 무료 | **0원 ~ 약 2,000원/월** | 100GB 저장해도 월 약 $1.5 수준 |
| **Cloudflare Stream (동영상)** | YouTube 일부공개 병행 시 무료 / 자체 스트리밍 시 종량제 | **0원 ~ 약 7,000원/월** | 1,000분 저장당 $5, 1,000분 시청당 $1 |
| **합계** | **실속형(무료 티어+YouTube) ~ 안정형(Pro+자체스트리밍)** | **월 약 2,000원 ~ 6만 원대** | 트래픽 과금 폭탄 없는 예측 가능한 구조 |

---

## 8. 리스크 및 대응 방안

| 리스크 항목 | 영향도 | 대응 방안 |
| :--- | :---: | :--- |
| **영유아 사진 무단 유출 / 초상권 민원** | 높음 | 가입 승인제(RLS 강제) + R2 Private 버킷(Signed URL 만료) + 검색엔진 차단 + 입학 시 초상권 동의서 수령 |
| **교사의 사진·영상 업로드 번거로움** | 높음 | 모바일 웹 최적화 일괄 업로드, 자동 리사이징/압축으로 별도 편집 프로그램 없이 3분 내 게시 가능하게 설계 |
| **방명록 스팸·광고 도배** | 중간 | Cloudflare Turnstile + IP Rate Limit + 필요 시 관리자 사전 승인 모드 즉시 활성화 |
| **HWP 한글 파일 모바일 열람 불편** | 중간 | 공지·가정통신문·보육계획안 업로드 시 교직원에게 **PDF 병행 업로드 권장 안내 문구** 표시 (PDF 즉시 미리보기 지원) |

---

## 9. 향후 확장 로드맵 (Phase 2 이후)
- **알림 연동**: 공지사항·사진첩 새 글 등록 시 카카오 알림톡 또는 웹 푸시(PWA) 알림 발송
- **온라인 입소 대기/상담 관리**: 입학 신청서 온라인 제출 및 대기 순번 안내
- **AI 사진 자동 분류(선택)**: 반별 태그 추천 및 행사 앨범 자동 요약 문구 생성 지원
