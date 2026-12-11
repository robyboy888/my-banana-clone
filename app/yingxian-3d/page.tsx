import type { Metadata } from "next";
import Yingxian3DClient, { type CardData } from "./Yingxian3DClient";

export const metadata: Metadata = {
  title: "应县木塔 · 千年榫卯 3D 古建拆解 & Flow 动态壁纸 | Banana Clone",
  description:
    "Nano Banana 3 原生 RGBA 半剖建筑拆解 × Google Flow Veo 3.1 动态壁纸联动：探索辽代应县木塔（佛宫寺释迦塔）五明四暗斗拱内槽、互动檐角铜风铃音效与五段科普长镜头。",
  alternates: {
    canonical: "/yingxian-3d",
  },
  openGraph: {
    title: "应县木塔 · 千年榫卯 3D 古建拆解 & Flow 动态壁纸 | Banana Clone",
    description:
      "历史建筑 3D 立体纸雕拆解、物理铜风铃与 Flow AI 动态壁纸科普长镜头。",
    url: "/yingxian-3d",
  },
};

function pickStr(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

export default async function Yingxian3DPage({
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

  return <Yingxian3DClient initialCard={initialCard} />;
}
