import type { CapacitorConfig } from "@capacitor/cli";

/**
 * 크는나무 어린이집 하이브리드 앱(Android / iOS) Capacitor 설정
 *
 * Next.js API Routes(로그인, 사진첩/동영상 업로드, 비공개 미디어 스트리밍)를
 * 그대로 유지하기 위해 배포된 HTTPS 서버(Vercel) URL을 로드합니다.
 *
 * 사용 예시:
 *   $env:CAPACITOR_SERVER_URL="https://growingtree-xxx.vercel.app"
 *   npx cap sync
 */
const serverUrl =
  process.env.CAPACITOR_SERVER_URL || "https://growingtree.vercel.app";

const config: CapacitorConfig = {
  appId: "kr.growingtree.daycare",
  appName: "크는나무 어린이집",
  webDir: "capacitor-web",
  server: {
    url: serverUrl,
    cleartext: serverUrl.startsWith("http://"),
    androidScheme: "https",
    iosScheme: "https",
  },
  android: {
    backgroundColor: "#FDFBF7",
    allowMixedContent: false,
  },
  ios: {
    backgroundColor: "#FDFBF7",
    contentInset: "automatic",
  },
};

export default config;
