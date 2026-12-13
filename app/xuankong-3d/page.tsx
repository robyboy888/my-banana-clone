import type { Metadata } from "next";
import Xuankong3DClient, { type CardData } from "./Xuankong3DClient";

export const metadata: Metadata = {
  title: "恒山悬空寺 · 翠屏危崖力学奇观 3D 拆解 & Flow 动态壁纸 | Banana Clone",
  description:
    "Nano Banana 3 原生 RGBA 崖壁拆层 × Google Flow Veo 3.1 动态壁纸联动：探索北魏恒山悬空寺「半插飞梁」悬臂力学、二十七根铁杉木柱玄机、互动铜风铃音效与五段科普长镜头。",
  alternates: {
    canonical: "/xuankong-3d",
  },
  openGraph: {
    title: "恒山悬空寺 · 翠屏危崖力学奇观 3D 拆解 & Flow 动态壁纸 | Banana Clone",
    description:
      "历史建筑 3D 悬崖立体纸雕拆解、物理铜风铃与 Flow AI 动态壁纸科普长镜头。",
    url: "/xuankong-3d",
  },
};

function pickStr(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

export default async function Xuankong3DPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const hasCustom = Boolean(sp.to || sp.msg);
  const initialCard: Partial<CardData> | undefined = hasCustom
    ? {
        badge: pickStr(sp.badge),
        to: pickStr(sp.to),
        msg: pickStr(sp.msg),
        from: pickStr(sp.from),
        seal: pickStr(sp.seal),
      }
    : undefined;

  return <Xuankong3DClient initialCard={initialCard} />;
}
