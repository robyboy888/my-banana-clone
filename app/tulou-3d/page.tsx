import type { Metadata } from "next";
import Tulou3DClient, { type CardData } from "./Tulou3DClient";

export const metadata: Metadata = {
  title: "福建土楼 · 圆形建筑全剖面 3D 拆解 & Flow 动态壁纸 | Banana Clone",
  description:
    "Nano Banana 3 原生 RGBA 圆形建筑全剖拆层 × Google Flow Veo 3.1 动态壁纸联动：深入永定南靖客家土楼外环夯土竹筋、四层木构内回廊、中央祖堂与双古水井，搭配檐角铜风铃音效与五段科普长镜头。",
  alternates: {
    canonical: "/tulou-3d",
  },
  openGraph: {
    title: "福建土楼 · 圆形建筑全剖面 3D 拆解 & Flow 动态壁纸 | Banana Clone",
    description:
      "世界文化遗产圆形福建土楼 3D 立体纸雕全剖拆解与 Flow AI 动态壁纸科普长镜头。",
    url: "/tulou-3d",
  },
};

function pickStr(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

export default async function Tulou3DPage({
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

  return <Tulou3DClient initialCard={initialCard} />;
}
