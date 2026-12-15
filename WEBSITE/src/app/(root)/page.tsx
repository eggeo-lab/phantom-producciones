import { BASE_PATH } from "@/lib/env";

export default function Root() {
  return <noscript><p style={{ color: "#f4f3ef", fontFamily: "sans-serif" }}><a style={{ color: "inherit" }} href={`${BASE_PATH}/es/`}>Español</a> / <a style={{ color: "inherit" }} href={`${BASE_PATH}/en/`}>English</a></p></noscript>;
}
