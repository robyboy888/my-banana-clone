import type { Metadata } from "next";
import BeijingMetroClient from "./BeijingMetroClient";

export const metadata: Metadata = {
  title: "北京地铁 1:1 实时全网 3D 仿真 · Beijing Metro 1:1 Simulator | Banana Clone",
  description:
    "浏览器可游玩的北京地铁 1:1 全网实时仿真：涵盖全部 27 条线路、411 座真实车站与专属车型，接入实时路网与首末车时刻表，支持 3D 线网监控、乘客上车、站台候车与司机室手动/ATO驾驶，配备照片级隧道站台光照与 Web Audio 真实地铁声效。",
  alternates: {
    canonical: "/beijing-metro",
  },
  openGraph: {
    title: "北京地铁 1:1 实时全网 3D 仿真 | Banana Clone",
    description:
      "全部 27 条线路 × 1:1 真实轨道与站台 × 乘客乘车与司机驾驶体验 × 真实地铁声效。",
    url: "/beijing-metro",
  },
};

export default function BeijingMetroPage() {
  return <BeijingMetroClient />;
}
