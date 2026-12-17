import type { Metadata } from "next";
import "./daily.css";

export const metadata: Metadata = {
  title: "每日貼文解析｜Zolacoco Tarot",
  description: "Zola 三個 IG 帳號每天的貼文都在這裡：心理測驗、感情溝通報、塔羅教學，完整解析直接免費看。",
};

export default function DailyLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
