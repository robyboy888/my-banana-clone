import type { Metadata } from "next";
import DiyLightboxClient from "./DiyLightboxClient";

export const metadata: Metadata = {
  title: "恐龙树屋 · 激光切割木雕光影灯 DIY 原型工具 | Banana Clone",
  description:
    "专为小学生手作玩具与实体文创纸雕灯/木雕亚克力插片盒打造：支持 3mm 椴木/卡纸/亚克力材质模拟、LED 夜灯调色、分步插槽拼装演示，以及真实轮廓激光切割 SVG 图纸与 A4 手工剪纸模板导出。",
  alternates: {
    canonical: "/diy-lightbox",
  },
  openGraph: {
    title: "恐龙树屋 · 激光切割木雕光影灯 DIY 原型工具 | Banana Clone",
    description:
      "Nano Banana 3 分层导出 SVG 激光刀路 + A4 小学生手工模板 + 3D 拼装演示。",
    url: "/diy-lightbox",
  },
};

function pickStr(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

export default async function DiyLightboxPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  return (
    <DiyLightboxClient
      initialMaker={pickStr(sp.maker)}
      initialTitle={pickStr(sp.title)}
    />
  );
}
