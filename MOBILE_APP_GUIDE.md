# 크는나무 어린이집 모바일 하이브리드 앱 가이드

이 프로젝트는 **Next.js 풀스택(API Routes · 로그인 · 사진/동영상 업로드)** 기능을 그대로 유지하면서 모바일 앱으로 사용할 수 있도록 **2가지 방식(PWA + Capacitor 네이티브 하이브리드 앱)**을 모두 지원합니다.

---

## 방법 1. 별도 앱스토어 심사 없이 즉시 설치 (PWA — 가장 간편)

Vercel(HTTPS)로 배포된 주소에 스마트폰으로 접속하면 학부모 누구나 10초 만에 앱처럼 설치할 수 있습니다.

- **안드로이드 (Chrome / 삼성 인터넷)**:
  1. 홈페이지 접속 시 하단에 뜨는 **「크는나무 어린이집 앱 설치 → 앱 바로 설치」** 버튼 클릭
  2. 또는 브라우저 우측 상단 메뉴(`⋮`) → **홈 화면에 추가 / 앱 설치**
- **아이폰 (Safari)**:
  1. Safari 하단 **공유 버튼(□↑)** 탭
  2. **홈 화면에 추가** 선택 → 우측 상단 **추가**
- **포함된 모바일 앱 기능**:
  - 상단 주소창 없는 전체화면(Standalone) 실행 & 앱 아이콘(`public/icons/icon-192.png`, `512.png`, `apple-touch-icon.png`)
  - 모바일 하단 5단 탭 바(`홈 · 소식 · 사진첩 · 자료실 · 로그인/관리자`)
  - 아이폰 노치·하단 제스처 바 안전영역(`safe-area-inset`) 자동 대응
  - 오프라인 안내 페이지(`/offline.html`) 및 비공개 사진·API 캐시 제외(보안 유지)

---

## 방법 2. Google Play / App Store용 네이티브 앱 빌드 (Capacitor)

`capacitor.config.ts`와 `android/`, `ios/` 프로젝트가 이미 구성되어 있습니다.

### 1) 앱이 연결할 실제 서버 주소 설정
`capacitor.config.ts`는 환경변수 `CAPACITOR_SERVER_URL`을 사용합니다 (기본값: `https://growingtree.vercel.app`).

- **Vercel 배포 주소로 동기화 (PowerShell)**:
  ```powershell
  $env:CAPACITOR_SERVER_URL="https://본인의-vercel-주소.vercel.app"
  npm.cmd run cap:sync
  ```
- **같은 Wi-Fi의 로컬 PC 서버로 테스트할 때**:
  ```powershell
  $env:CAPACITOR_SERVER_URL="http://10.45.68.5:3000"
  npm.cmd run cap:sync
  ```
  *(주의: 로컬 IP는 PC 네트워크에 따라 달라질 수 있으므로 `ipconfig`로 확인하세요.)*

### 2) Android 앱 (APK / AAB) 생성
1. **Android Studio** 설치 (JDK 17+ 및 Android SDK 포함)
2. 프로젝트 폴더에서 실행:
   ```powershell
   npm.cmd run cap:android
   ```
3. Android Studio가 열리면 Gradle 동기화 완료 후:
   - 테스트용 APK: **Build → Build Bundle(s) / APK(s) → Build APK(s)**
   - 플레이스토어 출시용: **Build → Generate Signed App Bundle / APK → AAB**

### 3) iOS 앱 (IPA) 생성 (macOS 필요)
*(Windows 환경에서는 SwiftPM 심볼릭 링크 제한으로 `ios/` 프로젝트 생성을 macOS에서 실행하도록 구성했습니다.)*
1. Mac에서 GitHub 저장소 클론 후 실행:
   ```bash
   npm install
   npx cap add ios
   CAPACITOR_SERVER_URL="https://본인의-vercel-주소.vercel.app" npx cap sync ios
   npm run cap:ios
   ```
2. **Signing & Capabilities**에서 Apple Developer 팀을 선택하고 **Product → Archive**로 App Store Connect에 업로드합니다.

---

## 앱 기본 식별 정보 (`capacitor.config.ts`)
- **App ID**: `kr.growingtree.daycare`
- **App Name**: `크는나무 어린이집`
- **Web Fallback Dir**: `capacitor-web/`
