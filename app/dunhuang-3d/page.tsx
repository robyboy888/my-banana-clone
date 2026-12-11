import type { Metadata } from "next";
import Dunhuang3DClient, { type CardData } from "./Dunhuang3DClient";

export const metadata: Metadata = {
  title: "敦煌飞天 · 藻井盒 3D 立体纸雕机关盒 | Banana Clone",
  description:
    "Nano Banana 3 原生 RGBA 五层景深《敦煌飞天·藻井盒》，包含莫高九层楼、月牙泉、反弹琵琶飞天 360° 立体交互、敦煌四卷绘本、五声音阶丝路音效与 1920×1080 贺卡导出。",
  alternates: {
    canonical: "/dunhuang-3d",
  },
  openGraph: {
    title: "敦煌飞天 · 藻井盒 3D 立体纸雕机关盒 | Banana Clone",
    description:
      "丝路非遗数字立体绘本与定制电子贺卡，体验 Nano Banana 3 原生 RGBA 拆层艺术。",
    url: "/dunhuang-3d",
  },
};

function pickStr(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

export default async function Dunhuang3DPage({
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

  return <Dunhuang3DClient initialCard={initialCard} />;
}
