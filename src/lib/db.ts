import fs from "fs/promises";
import os from "os";
import path from "path";
import { hashPassword, getSessionUserId, toPublicUser } from "./auth";
import type { DatabaseSchema, PublicUser, User } from "./types";

const RUNTIME_ROOT = process.env.VERCEL
  ? path.join(os.tmpdir(), "keuneun-namu-daycare")
  : process.cwd();
const DATA_DIR = path.join(RUNTIME_ROOT, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const PUBLIC_UPLOADS_DIR = path.join(RUNTIME_ROOT, "uploads", "public");

let writeQueue: Promise<unknown> = Promise.resolve();

function buildSeedData(): DatabaseSchema {
  const demoPass = hashPassword("tree1234!");
  const guestSecretPass = hashPassword("1234");

  return {
    classes: [
      {
        id: "cls-sprout",
        name: "새싹반",
        ageGroup: "만 0~1세",
        tagline: "따뜻한 애착과 오감으로 세상을 처음 만나는 시간",
        description:
          "안정적인 애착 형성을 바탕으로 원목 교구 탐색, 촉감·오감 놀이, 산책 등 영아의 발달 속도에 맞춘 세심한 돌봄을 제공합니다.",
        teacherName: "이초록 · 김다온 선생님",
        capacity: 10,
        accentColor: "#7FB069",
        sortOrder: 1,
      },
      {
        id: "cls-leaf",
        name: "잎새반",
        ageGroup: "만 2세",
        tagline: "스스로 해보는 즐거움과 말문이 트이는 놀이 일상",
        description:
          "기본 생활 습관을 자연스럽게 익히고 그림책 읽기, 텃밭 물주기, 신체 표현 활동을 통해 자율성과 언어 표현력을 키웁니다.",
        teacherName: "박서윤 선생님",
        capacity: 14,
        accentColor: "#4A7C59",
        sortOrder: 2,
      },
      {
        id: "cls-stem",
        name: "줄기반",
        ageGroup: "만 3세",
        tagline: "친구와 함께 숲과 자연을 탐구하는 호기심 가득한 하루",
        description:
          "누리과정 기반의 숲 체험, 자연물 조형 미술, 협동 놀이를 통해 배려와 소통 능력을 자연스럽게 길러갑니다.",
        teacherName: "정하은 선생님",
        capacity: 16,
        accentColor: "#6B8E4E",
        sortOrder: 3,
      },
      {
        id: "cls-fruit",
        name: "열매반",
        ageGroup: "만 4~5세",
        tagline: "생각을 나누고 스스로 프로젝트를 완성하는 단단한 성장",
        description:
          "생태 프로젝트, 동화 확장 활동, 기초 문해·수리 놀이와 초등 연계 생활 습관으로 자신감 있는 성장을 돕습니다.",
        teacherName: "최유진 선생님",
        capacity: 18,
        accentColor: "#F2A65A",
        sortOrder: 4,
      },
    ],
    users: [
      {
        id: "usr-admin",
        email: "admin@growingtree.kr",
        passwordHash: demoPass,
        role: "admin",
        approvalStatus: "approved",
        fullName: "김나무 원장",
        phone: "02-1234-5678",
        createdAt: "2026-03-01T09:00:00.000Z",
      },
      {
        id: "usr-teacher",
        email: "teacher@growingtree.kr",
        passwordHash: demoPass,
        role: "teacher",
        approvalStatus: "approved",
        fullName: "이초록 선생님",
        classId: "cls-sprout",
        phone: "010-2345-6789",
        createdAt: "2026-03-02T09:00:00.000Z",
      },
      {
        id: "usr-parent",
        email: "parent@growingtree.kr",
        passwordHash: demoPass,
        role: "parent",
        approvalStatus: "approved",
        fullName: "박하늘 어머님",
        childName: "박도윤",
        classId: "cls-leaf",
        phone: "010-3456-7890",
        createdAt: "2026-03-05T10:30:00.000Z",
      },
      {
        id: "usr-pending",
        email: "pending@growingtree.kr",
        passwordHash: demoPass,
        role: "parent",
        approvalStatus: "pending",
        fullName: "최민지 어머님",
        childName: "최서아",
        classId: "cls-stem",
        phone: "010-9876-5432",
        createdAt: "2026-12-14T11:20:00.000Z",
      },
    ],
    posts: [
      {
        id: "post-notice-1",
        boardType: "notice",
        visibility: "public",
        category: "입학안내",
        title: "[공지] 2027학년도 크는나무 어린이집 신입 원아 모집 및 입학설명회 안내",
        content:
          "안녕하세요, 크는나무 어린이집입니다.\n\n2027학년도 신입 원아 모집과 함께 예비 학부모님을 위한 원내 투어 및 입학설명회를 진행합니다.\n\n• 일시: 2026년 12월 26일(토) 오전 10:30 ~ 12:00\n• 장소: 크는나무 어린이집 2층 유희실\n• 내용: 자연·숲 보육철학 안내, 반별 교실 투어, 질의응답\n\n참석을 희망하시는 학부모님께서는 [소통 & 자료실 > 입학상담] 메뉴에서 사전 신청해 주시기 바랍니다.",
        isPinned: true,
        viewCount: 142,
        likes: ["usr-parent"],
        authorId: "usr-admin",
        authorName: "김나무 원장",
        media: [],
        comments: [],
        createdAt: "2026-12-10T01:00:00.000Z",
        updatedAt: "2026-12-10T01:00:00.000Z",
      },
      {
        id: "post-notice-2",
        boardType: "notice",
        visibility: "public",
        category: "안전·위생",
        title: "동절기 실내 공기질 점검 및 원내 소독 완료 안내",
        content:
          "학부모님 안녕하세요.\n\n우리 아이들이 쾌적하고 건강한 환경에서 생활할 수 있도록 전문 방역업체를 통해 전 보육실, 유희실, 급식실 및 교구류 살균 소독과 공기청정기 필터 교체를 완료하였습니다.\n\n앞으로도 매일 아침·오후 자연 환기와 위생 관리를 철저히 이어가겠습니다.",
        isPinned: false,
        viewCount: 89,
        likes: [],
        authorId: "usr-admin",
        authorName: "김나무 원장",
        media: [],
        comments: [],
        createdAt: "2026-12-12T04:10:00.000Z",
        updatedAt: "2026-12-12T04:10:00.000Z",
      },
      {
        id: "post-news-1",
        boardType: "newsletter",
        visibility: "public",
        category: "가정통신문",
        title: "12월 3주차 가정통신문 — 겨울 숲 산책 및 작은 음악회 준비 안내",
        content:
          "따뜻한 겨울 햇살이 반가운 12월 셋째 주입니다.\n\n이번 주 목요일에는 원 인근 생태공원에서 겨울 나무 관찰 산책이 예정되어 있습니다. 아이들이 따뜻하게 활동할 수 있도록 장갑과 목도리를 이름표와 함께 등원 가방에 챙겨 보내주세요.\n\n또한 12월 23일(수)에는 한 해를 마무리하는 '크는나무 작은 음악회'가 열립니다. 자세한 일정은 첨부된 안내문을 확인해 주세요.",
        isPinned: true,
        viewCount: 118,
        likes: ["usr-parent"],
        authorId: "usr-teacher",
        authorName: "이초록 선생님",
        media: [
          {
            id: "med-news-1",
            assetType: "file",
            url: "/api/media/public/sample-newsletter-dec.txt",
            originalName: "2026년_12월_3주차_가정통신문.txt",
            mimeType: "text/plain; charset=utf-8",
            fileSize: 642,
            isPrivate: false,
            sortOrder: 0,
            downloadCount: 24,
          },
        ],
        comments: [],
        createdAt: "2026-12-14T00:30:00.000Z",
        updatedAt: "2026-12-14T00:30:00.000Z",
      },
      {
        id: "post-album-1",
        boardType: "photo",
        visibility: "parents_only",
        classId: "cls-leaf",
        category: "자연놀이",
        title: "[잎새반] 햇살 정원 텃밭 가꾸기와 솔방울 오감 놀이",
        content:
          "따스한 오전 햇살 아래 잎새반 친구들이 텃밭에 물을 주고, 정원에서 주운 솔방울과 나뭇잎으로 나만의 작은 숲을 꾸며보았어요. 고사리 같은 손으로 정성껏 흙을 만지는 모습이 참 대견했습니다.",
        isPinned: false,
        viewCount: 64,
        likes: ["usr-parent", "usr-teacher"],
        authorId: "usr-teacher",
        authorName: "이초록 선생님",
        media: [
          {
            id: "med-alb-1a",
            assetType: "image",
            url: "/img/hero-main-storybook.jpg",
            thumbnailUrl: "/img/hero-main-storybook.jpg",
            originalName: "sunlit-garden-play.jpg",
            mimeType: "image/jpeg",
            fileSize: 673017,
            isPrivate: false,
            sortOrder: 0,
            downloadCount: 0,
          },
          {
            id: "med-alb-1b",
            assetType: "image",
            url: "/img/decor-botanical-watercolor-set.jpg",
            thumbnailUrl: "/img/decor-botanical-watercolor-set.jpg",
            originalName: "nature-materials-collection.jpg",
            mimeType: "image/jpeg",
            fileSize: 422447,
            isPrivate: false,
            sortOrder: 1,
            downloadCount: 0,
          },
        ],
        comments: [
          {
            id: "cmt-1",
            authorId: "usr-parent",
            authorName: "박하늘 어머님",
            authorRole: "parent",
            content: "도윤이가 집에 와서 솔방울 이야기만 한참 했어요! 예쁜 사진 감사합니다 선생님 :)",
            createdAt: "2026-12-14T08:15:00.000Z",
          },
        ],
        createdAt: "2026-12-13T05:20:00.000Z",
        updatedAt: "2026-12-13T05:20:00.000Z",
      },
      {
        id: "post-album-2",
        boardType: "photo",
        visibility: "parents_only",
        classId: "cls-sprout",
        category: "교실활동",
        title: "[새싹반] 원목 블록 쌓기와 그림책 도서관 시간",
        content:
          "햇살이 잘 드는 보육실 창가에서 원목 블록으로 높은 탑을 쌓고, 포근한 독서 코너에서 선생님이 들려주는 동물 그림책을 함께 보았습니다.",
        isPinned: false,
        viewCount: 51,
        likes: ["usr-admin"],
        authorId: "usr-teacher",
        authorName: "이초록 선생님",
        media: [
          {
            id: "med-alb-2a",
            assetType: "image",
            url: "/img/hero-classroom-sunlight.jpg",
            thumbnailUrl: "/img/hero-classroom-sunlight.jpg",
            originalName: "wooden-classroom-play.jpg",
            mimeType: "image/jpeg",
            fileSize: 689537,
            isPrivate: false,
            sortOrder: 0,
            downloadCount: 0,
          },
          {
            id: "med-alb-2b",
            assetType: "image",
            url: "/img/banner-subpage-nature.jpg",
            thumbnailUrl: "/img/banner-subpage-nature.jpg",
            originalName: "watercolor-art-time.jpg",
            mimeType: "image/jpeg",
            fileSize: 570102,
            isPrivate: false,
            sortOrder: 1,
            downloadCount: 0,
          },
        ],
        comments: [],
        createdAt: "2026-12-11T06:00:00.000Z",
        updatedAt: "2026-12-11T06:00:00.000Z",
      },
      {
        id: "post-video-1",
        boardType: "video",
        visibility: "parents_only",
        classId: "cls-stem",
        category: "원내행사",
        title: "[전체] 크는나무 가을 숲 음악회 & 율동 스케치 영상",
        content:
          "아이들이 즐겁게 연습한 숲속 동요 합창과 율동 무대 하이라이트입니다. 가정에서도 아이들과 함께 보며 따뜻한 칭찬 많이 해주세요! (YouTube 일부공개 연동 예시이며, 관리자/교사 계정에서 MP4·MOV 직접 업로드도 가능합니다.)",
        isPinned: true,
        viewCount: 77,
        likes: ["usr-parent"],
        authorId: "usr-admin",
        authorName: "김나무 원장",
        media: [
          {
            id: "med-vid-1",
            assetType: "video_embed",
            url: "https://www.youtube.com/embed/ScMzIvxBSi4",
            externalUrl: "https://www.youtube.com/watch?v=ScMzIvxBSi4",
            thumbnailUrl: "/img/hero-main-storybook.jpg",
            originalName: "가을 숲 음악회 하이라이트 (YouTube)",
            mimeType: "text/html",
            fileSize: 0,
            isPrivate: false,
            sortOrder: 0,
            downloadCount: 0,
          },
        ],
        comments: [
          {
            id: "cmt-v1",
            authorId: "usr-parent",
            authorName: "박하늘 어머님",
            authorRole: "parent",
            content: "아이들이 너무 즐거워 보여서 몇 번이나 돌려봤네요! 감사드립니다.",
            createdAt: "2026-12-12T12:00:00.000Z",
          },
        ],
        createdAt: "2026-12-09T03:00:00.000Z",
        updatedAt: "2026-12-09T03:00:00.000Z",
      },
      {
        id: "post-res-1",
        boardType: "resource",
        visibility: "public",
        category: "입학·행정서식",
        title: "2027학년도 입학원서 및 영유아 투약의뢰서 · 귀가동의서 서식 모음",
        content:
          "입학 및 재원 중 자주 사용하시는 필수 행정 서식을 한곳에 모아두었습니다. 필요하신 양식을 내려받아 작성 후 담임선생님께 제출해 주세요. (자료실에서 HWP/HWPX/PDF/Office 파일을 자유롭게 추가 업로드할 수 있습니다.)",
        isPinned: true,
        viewCount: 215,
        likes: [],
        authorId: "usr-admin",
        authorName: "김나무 원장",
        media: [
          {
            id: "med-res-1a",
            assetType: "file",
            url: "/api/media/public/sample-admission-form.txt",
            originalName: "크는나무_입학원서_및_투약의뢰서_양식.txt",
            mimeType: "text/plain; charset=utf-8",
            fileSize: 896,
            isPrivate: false,
            sortOrder: 0,
            downloadCount: 58,
          },
          {
            id: "med-res-1b",
            assetType: "file",
            url: "/api/media/public/sample-annual-plan.txt",
            originalName: "2027_연간보육계획안_요약.txt",
            mimeType: "text/plain; charset=utf-8",
            fileSize: 734,
            isPrivate: false,
            sortOrder: 1,
            downloadCount: 41,
          },
        ],
        comments: [],
        createdAt: "2026-12-05T02:00:00.000Z",
        updatedAt: "2026-12-05T02:00:00.000Z",
      },
      {
        id: "post-res-2",
        boardType: "resource",
        visibility: "public",
        category: "안전·영양",
        title: "영유아 식품 알레르기 안내 및 감염병 등원 중지 기준표",
        content:
          "식약처 지정 19종 알레르기 유발식품 표시 기준과 법정 감염병별 등원 중지 기간 안내 자료입니다. 가정 내 건강 관리에 참고해 주세요.",
        isPinned: false,
        viewCount: 93,
        likes: [],
        authorId: "usr-admin",
        authorName: "김나무 원장",
        media: [
          {
            id: "med-res-2a",
            assetType: "file",
            url: "/api/media/public/sample-safety-guide.txt",
            originalName: "영유아_알레르기_및_안전교육_가이드.txt",
            mimeType: "text/plain; charset=utf-8",
            fileSize: 615,
            isPrivate: false,
            sortOrder: 0,
            downloadCount: 33,
          },
        ],
        comments: [],
        createdAt: "2026-12-08T05:00:00.000Z",
        updatedAt: "2026-12-08T05:00:00.000Z",
      },
    ],
    guestbook: [
      {
        id: "gb-1",
        authorId: "usr-parent",
        authorName: "박하늘 어머님",
        content:
          "매일 아침 등원할 때마다 선생님들이 환하게 맞아주셔서 아이가 어린이집 가는 시간을 정말 좋아해요. 새로 단장한 홈페이지도 따뜻하고 보기 편하네요!",
        isSecret: false,
        isApproved: true,
        replyContent:
          "따뜻한 응원 감사합니다 어머님! 도윤이가 매일 즐겁게 웃으며 자랄 수 있도록 늘 정성껏 보살피겠습니다.",
        replyAuthor: "김나무 원장",
        repliedAt: "2026-12-13T04:00:00.000Z",
        createdAt: "2026-12-12T07:30:00.000Z",
      },
      {
        id: "gb-2",
        authorName: "예비학부모 지수맘",
        passwordHash: guestSecretPass,
        content:
          "안녕하세요, 내년 3월 만 2세(잎새반) 입학을 고민 중인 예비 학부모입니다. 텃밭 활동과 급식 식단이 너무 좋아 보여서 원내 방문 상담을 받고 싶습니다. (테스트 비밀번호: 1234)",
        isSecret: true,
        isApproved: true,
        replyContent:
          "안녕하세요 지수 어머님! 평일 오전 10시 30분 또는 오후 4시에 방문 투어가 가능합니다. 편하신 시간에 원(02-1234-5678)으로 연락 주시거나 입학상담 메뉴에 남겨주시면 자세히 안내드리겠습니다.",
        replyAuthor: "김나무 원장",
        repliedAt: "2026-12-14T02:10:00.000Z",
        createdAt: "2026-12-14T01:05:00.000Z",
      },
      {
        id: "gb-3",
        authorName: "졸업생 민준이 아빠",
        content:
          "작년에 열매반 졸업하고 초등학교에 잘 적응해 다니고 있습니다. 아직도 크는나무 텃밭에서 딴 방울토마토 이야기를 가끔 해요. 선생님들 모두 건강하세요!",
        isSecret: false,
        isApproved: true,
        createdAt: "2026-12-14T09:00:00.000Z",
      },
    ],
    mealPlans: [
      {
        id: "meal-1",
        mealDate: "2026-12-14",
        morningSnack: "단호박 찐빵 · 유기농 우유 (2.5.6)",
        lunchMenu: "기장밥, 소고기미역국(5.6.16), 두부조림(5.6), 시금치나물, 백김치",
        afternoonSnack: "제철 사과 · 고구마 스틱",
        allergyNote: "2:우유, 5:대두, 6:밀, 16:쇠고기",
      },
      {
        id: "meal-2",
        mealDate: "2026-12-15",
        morningSnack: "오트밀 바나나 머핀 · 보리차 (1.2.5.6)",
        lunchMenu: "발아현미밥, 들깨무국, 닭안심채소볶음(5.6.15), 애호박전(1.6), 배추김치(9)",
        afternoonSnack: "배숙 · 떡볶이(순한 간장맛)(5.6)",
        allergyNote: "1:난류, 2:우유, 5:대두, 6:밀, 9:새우, 15:닭고기",
      },
      {
        id: "meal-3",
        mealDate: "2026-12-16",
        morningSnack: "요거트 · 블루베리 · 건포도 (2)",
        lunchMenu: "차조밥, 순두부맑은국(5), 삼치구이(5.6), 콩나물무침(5), 깍두기(9)",
        afternoonSnack: "감자채전 · 귤 (6)",
        allergyNote: "2:우유, 5:대두, 6:밀, 9:새우",
      },
      {
        id: "meal-4",
        mealDate: "2026-12-17",
        morningSnack: "야채죽 · 유기농 주스",
        lunchMenu: "보리밥, 된장국(5.6), 돼지고기불고기(5.6.10), 브로콜리숙회, 백김치",
        afternoonSnack: "우리밀 식빵 샌드위치 · 우유 (1.2.5.6)",
        allergyNote: "1:난류, 2:우유, 5:대두, 6:밀, 10:돼지고기",
      },
      {
        id: "meal-5",
        mealDate: "2026-12-18",
        morningSnack: "삶은 달걀 · 방울토마토 (1)",
        lunchMenu: "현미밥, 어묵국(1.5.6), 계란말이(1), 연근조림(5.6), 배추김치(9)",
        afternoonSnack: "단팥 호빵 · 따뜻한 보리차 (5.6)",
        allergyNote: "1:난류, 5:대두, 6:밀, 9:새우",
      },
    ],
    events: [
      {
        id: "evt-1",
        title: "12월 생일잔치 (크는나무 축하의 날)",
        startDate: "2026-12-18",
        endDate: "2026-12-18",
        category: "생일",
        description: "12월에 태어난 친구들을 함께 축하하고 떡케이크를 나눕니다.",
      },
      {
        id: "evt-2",
        title: "겨울 숲 생태 관찰 산책",
        startDate: "2026-12-17",
        endDate: "2026-12-17",
        category: "견학",
        description: "인근 생태공원에서 겨울눈과 솔방울을 관찰하는 자연 활동입니다.",
      },
      {
        id: "evt-3",
        title: "크는나무 작은 음악회 & 작품 전시회",
        startDate: "2026-12-23",
        endDate: "2026-12-23",
        category: "행사",
        description: "반별 동요 합창과 한 해 동안 만든 자연물 작품을 전시합니다.",
      },
      {
        id: "evt-4",
        title: "성탄절 휴원",
        startDate: "2026-12-25",
        endDate: "2026-12-25",
        category: "휴원",
        description: "법정 공휴일로 휴원합니다. 가족과 행복한 성탄절 보내세요.",
      },
      {
        id: "evt-5",
        title: "2027학년도 신입생 입학설명회",
        startDate: "2026-12-26",
        endDate: "2026-12-26",
        category: "학부모",
        description: "예비 학부모 대상 보육철학 안내 및 교실 투어(오전 10:30).",
      },
    ],
    inquiries: [
      {
        id: "inq-1",
        parentName: "한서연 어머님",
        phone: "010-5555-1234",
        childAge: "만 2세 (2024년생)",
        desiredDate: "2027-03-02",
        message: "2027년 3월 잎새반 입학 상담과 원내 투어를 희망합니다.",
        status: "new",
        createdAt: "2026-12-14T06:40:00.000Z",
      },
    ],
    settings: {
      daycareName: "크는나무 어린이집",
      slogan: "햇살 아래 스스로 자라는 자연 친화 보육공간",
      directorName: "김나무",
      directorGreeting:
        "사랑하는 학부모님, 안녕하세요. 크는나무 어린이집 원장 김나무입니다.\n\n작은 씨앗이 따뜻한 햇살과 바람, 정성 어린 보살핌 속에서 단단한 나무로 자라나듯, 우리 아이들도 자신만의 속도와 빛깔로 건강하게 성장할 힘을 가지고 있습니다.\n\n크는나무 어린이집은 자연과 함께하는 숲·텃밭 놀이, 안전하고 청결한 보육 환경, 그리고 학부모님과의 투명한 소통을 최우선으로 삼아 아이들이 매일 아침 설레며 등원하는 행복한 배움터를 만들어가겠습니다.",
      address: "서울특별시 양천구 목동동로 123 크는나무 빌딩 1~2층 (자연생태공원 옆)",
      phone: "02-1234-5678",
      operatingHours: "평일 07:30 ~ 19:30 (연장보육 19:30까지 운영)",
      email: "hello@growingtree.kr",
      popupEnabled: true,
      popupTitle: "2027학년도 신입 원아 모집 및 입학설명회 안내",
      popupContent:
        "일시: 2026년 12월 26일(토) 오전 10:30\n장소: 크는나무 어린이집 2층 유희실\n예비 학부모님께서는 [입학상담] 메뉴에서 사전 예약해 주세요.",
      guestbookRequireApproval: false,
    },
  };
}

async function ensureSampleFiles(): Promise<void> {
  await fs.mkdir(PUBLIC_UPLOADS_DIR, { recursive: true });
  const samples: Record<string, string> = {
    "sample-newsletter-dec.txt":
      "[크는나무 어린이집] 2026년 12월 3주차 가정통신문\n\n1. 겨울 숲 생태 산책 (12/17 목): 장갑·목도리·따뜻한 외투 준비\n2. 12월 생일잔치 (12/18 금): 12월 생일 친구 축하\n3. 크는나무 작은 음악회 (12/23 수): 오후 3시 유희실\n\n문의: 02-1234-5678",
    "sample-admission-form.txt":
      "[크는나무 어린이집] 입학원서 및 투약의뢰서 / 귀가동의서 서식 안내\n\n- 원아 성명 / 생년월일 / 주소\n- 보호자 성명 / 연락처 / 비상연락망\n- 알레르기 및 특이사항 기재\n- 영유아 초상권 및 개인정보 수집·이용 동의서\n\n* 작성 후 담임선생님께 제출해 주세요.",
    "sample-annual-plan.txt":
      "[크는나무 어린이집] 2027학년도 연간 보육계획안 요약\n\n- 봄(3~5월): 적응 및 씨앗 심기, 봄 숲 나들이\n- 여름(6~8월): 물놀이 오감 체험, 텃밭 수확\n- 가을(9~11월): 가을 숲 음악회, 부모 참여 수업\n- 겨울(12~2월): 작은 음악회, 작품 전시회, 수료식",
    "sample-safety-guide.txt":
      "[크는나무 어린이집] 영유아 식품 알레르기(19종) 및 안전교육 가이드\n\n1.난류 2.우유 3.메밀 4.땅콩 5.대두 6.밀 7.고등어 8.게 9.새우 10.돼지고기\n11.복숭아 12.토마토 13.아황산류 14.호두 15.닭고기 16.쇠고기 17.오징어 18.조개류 19.잣",
  };

  for (const [name, content] of Object.entries(samples)) {
    const filePath = path.join(PUBLIC_UPLOADS_DIR, name);
    try {
      await fs.access(filePath);
    } catch {
      await fs.writeFile(filePath, content, "utf8");
    }
  }
}

async function ensureDbFile(): Promise<DatabaseSchema> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await ensureSampleFiles();
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    return JSON.parse(raw) as DatabaseSchema;
  } catch {
    const seed = buildSeedData();
    await fs.writeFile(DB_FILE, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
}

export async function readDb(): Promise<DatabaseSchema> {
  return ensureDbFile();
}

export async function updateDb<T>(
  updater: (db: DatabaseSchema) => T | Promise<T>
): Promise<T> {
  const run = async (): Promise<T> => {
    const db = await ensureDbFile();
    const result = await updater(db);
    const tmpFile = `${DB_FILE}.tmp`;
    await fs.writeFile(tmpFile, JSON.stringify(db, null, 2), "utf8");
    await fs.rename(tmpFile, DB_FILE);
    return result;
  };

  const task = writeQueue.then(run, run);
  writeQueue = task.catch(() => undefined);
  return task;
}

export async function getCurrentUser(): Promise<PublicUser | null> {
  const userId = await getSessionUserId();
  if (!userId) return null;
  const db = await readDb();
  const user: User | undefined = db.users.find((u) => u.id === userId);
  return user ? toPublicUser(user) : null;
}
