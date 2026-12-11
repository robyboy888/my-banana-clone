import type { Metadata } from "next";
import Gusu3DClient, { type CardData } from "./Gusu3DClient";

export const metadata: Metadata = {
  title: "冬至姑苏 · 3D 立体纸雕机关盒 | Banana Clone",
  description:
    "Nano Banana 3 原生 RGBA 五层景深立体纸雕机关盒，支持 360° 拆层透视、二十四节气立体绘本导览、五声音阶互动与定制电子贺卡导出。",
  alternates: {
    canonical: "/gusu-3d",
  },
  openGraph: {
    title: "冬至姑苏 · 3D 立体纸雕机关盒 | Banana Clone",
    description:
      "交互式 3D 立体纸雕绘本与定制电子贺卡，体验 Nano Banana 3 原生 RGBA 拆层艺术。",
    url: "/gusu-3d",
  },
};

function pickStr(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

export default async function Gusu3DPage({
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

  return <Gusu3DClient initialCard={initialCard} />;
}
