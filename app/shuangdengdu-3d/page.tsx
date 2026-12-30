import type { Metadata } from "next";

const title = "双灯渡 · 十章同行 | Banana Clone";
const description = "和赤兔、青兔一起乘纸船穿过灯市，走进雨夜茶楼，乘纸鸢飞越长安，再潜入海上浮城，点亮潮安城的灯市。十章 3D 合作冒险，支持电脑键盘单人游玩和本地双人。";
const path = "/shuangdengdu-3d";

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: path },
  icons: { icon: path + "/lantern.svg" },
  openGraph: {
    title, description, url: path,
    images: ["https://my-banana-clone.vercel.app/shuangdengdu-3d/scene1.jpg"],
  },
};

export default function ShuangdengduPage() {
  return (
    <iframe
      title="双灯渡 · 十章同行"
      src="/shuangdengdu-3d/index.html"
      allow="autoplay; fullscreen"
      allowFullScreen
      className="fixed inset-0 h-dvh w-full border-0 bg-[#08151f]"
    />
  );
}
