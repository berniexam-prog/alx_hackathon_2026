import { Redirect } from "expo-router";

// Native: the app opens on Home. The website shows its front page here instead (index.web.tsx, D54).
export default function Index() {
  return <Redirect href="/home" />;
}
