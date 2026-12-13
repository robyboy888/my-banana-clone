"use client";

import PapercutShadowbox, {
  type CardData,
  type ShadowboxConfig,
} from "@/components/PapercutShadowbox";

export type { CardData };

const GUSU_CONFIG: ShadowboxConfig = {
  themeId: "gusu",
  sealBadge: "冬至",
  title: "《姑苏冬雪 · 寒梅映雪》立体纸雕机关盒",
  subtitle: "二十四节气文旅立体绘本 & 可定制电子贺卡",
  techBadge: "Nano Banana 3 · 5 层 3D 景深 · 原生 RGBA",
  hintBanner:
    "按住画面可 360° 拖拽旋转 · 滚轮缩放 · 点击宫灯 / 乌篷画舫 / 寒山古塔 / 红梅触发节气声景",
  soundOnLabel: "古乐开",
  lanternGroupLabel: "宫灯",
  ambientToggleLabel: "❄️ 瑞雪飘落",
  ambientKind: "snow",
  petalKind: "plum",
  moodLabels: ["暮色", "深夜"],
  defaultMood: 48,
  lanternBurstToast: "祈愿孔明灯已从姑苏楼阁背后升空",
  explodedToast: "已展开 5 层 3D 立体纸雕透视视角",
  exportFilename: "gusu-winter-solstice-card.png",
  drawerTitle: "✉️ 定制节气电子贺卡",
  presetSectionLabel: "节气 / 文旅主题预设",
  badgeFieldLabel: "节气题签",
  badgeDefault: "冬至 · 岁朝清供",
  inspectorModalTitle: "Nano Banana 3 · 原生 RGBA 拆层透视对照",
  seriesLinks: [
    { href: "/tulou-3d", label: "福建土楼" },
    { href: "/xuankong-3d", label: "恒山悬空寺" },
    { href: "/dunhuang-3d", label: "敦煌飞天" },
    { href: "/yingxian-3d", label: "应县木塔" },
  ],
  layers: [
    {
      src: "/gusu-3d/layer5_sky_moon.jpg",
      alt: "夜空明月层",
      tag: "Z0 · 冬夜星月与卷云底板",
      zBase: -140,
      zExploded: -260,
      isBack: true,
    },
    {
      src: "/gusu-3d/layer4_pagoda_hills.png",
      alt: "寒山古塔与雪岭层",
      tag: "Z1 · 寒山古塔与覆雪远山",
      zBase: -70,
      zExploded: -130,
    },
    {
      src: "/gusu-3d/layer3_pavilions.png",
      alt: "姑苏粉墙黛瓦亭台层",
      tag: "Z2 · 姑苏亭台楼阁与水巷",
      zBase: -10,
      zExploded: -10,
    },
    {
      src: "/gusu-3d/layer2_bridge_boat.png",
      alt: "雪桥与乌篷画舫层",
      tag: "Z3 · 江南雪桥与暖灯画舫",
      zBase: 45,
      zExploded: 110,
    },
    {
      src: "/gusu-3d/layer1_frame.png",
      alt: "朱红花窗与冬梅宫灯层",
      tag: "Z4 · 朱红雕花窗与冬梅宫灯",
      zBase: 100,
      zExploded: 230,
    },
  ],
  lanterns: [
    {
      left: "16.5%",
      top: "30%",
      tip: "拂动宫灯 · 宫音",
      litToast: "点亮宫灯，清磬余音绕梁",
      unlitToast: "轻拂宫灯，暂歇灯影",
    },
    {
      left: "26%",
      top: "21.5%",
      tip: "拂动宫灯 · 商音",
      litToast: "点亮宫灯，清磬余音绕梁",
      unlitToast: "轻拂宫灯，暂歇灯影",
    },
    {
      left: "74%",
      top: "21.5%",
      tip: "拂动宫灯 · 徵音",
      litToast: "点亮宫灯，清磬余音绕梁",
      unlitToast: "轻拂宫灯，暂歇灯影",
    },
    {
      left: "83.5%",
      top: "30%",
      tip: "拂动宫灯 · 羽音",
      litToast: "点亮宫灯，清磬余音绕梁",
      unlitToast: "轻拂宫灯，暂歇灯影",
    },
  ],
  extraHotspots: [
    {
      left: "12%",
      top: "15%",
      tip: "轻摇寒梅 · 落瓣",
      action: { type: "petals", side: "left", freq: 659.25, toast: "踏雪寻梅，暗香随瓣落" },
    },
    {
      left: "88%",
      top: "15%",
      tip: "轻摇寒梅 · 落瓣",
      action: { type: "petals", side: "right", freq: 783.99, toast: "踏雪寻梅，暗香随瓣落" },
    },
    {
      left: "63.5%",
      top: "69%",
      tip: "点按画舫 · 奏姑苏古琴",
      action: { type: "boat", toast: "画舫摇橹，一曲《姑苏夜泊》随波远" },
    },
    {
      left: "41.5%",
      top: "38%",
      tip: "寒山古塔 · 听夜半钟声",
      action: {
        type: "bell",
        fireworkX: 0.415,
        fireworkY: 0.24,
        toast: "姑苏城外寒山寺，夜半钟声穿云起",
      },
    },
  ],
  chapters: [
    {
      pill: "序章 · 冬至物候",
      title: "一候蚯蚓结 · 姑苏初雪夜",
      poem: "「天时人事日相催，冬至阳生春又来。」—— 杜甫",
      body: "冬至是一年中黑夜最长、阳气初萌的节气。轻推盒盖，五层宣纸剪影在靛青夜色中渐次拉开，姑苏水巷正悄悄积起一层银雪。",
      rotX: 4,
      rotY: -6,
      exploded: false,
      cue: "lanterns",
    },
    {
      pill: "卷一 · 朱窗梅雪",
      title: "二候麋角解 · 宫灯映红梅",
      poem: "「墙角数枝梅，凌寒独自开。」—— 王安石",
      body: "最前景（Z4）由朱红雕花窗框、积雪红梅与四盏宫灯守望。冬至寒意虽深，梅蕊已含春信，暖光正从窗棂向外漫溢。",
      rotX: 9,
      rotY: 22,
      exploded: true,
      cue: "petals",
    },
    {
      pill: "卷二 · 水巷画舫",
      title: "三候水泉动 · 乌篷载月归",
      poem: "「绿蚁新醅酒，红泥小火炉。」—— 白居易",
      body: "穿行至中近景（Z3–Z2），石拱雪桥横卧清波，一叶暖灯画舫泊于两岸白墙黛瓦之间，窗内围炉夜话，水面金波微漾。",
      rotX: 12,
      rotY: -26,
      exploded: true,
      cue: "boat",
    },
    {
      pill: "卷三 · 寒山夜钟",
      title: "冬至大如年 · 万家灯火明",
      poem: "「姑苏城外寒山寺，夜半钟声到客船。」—— 张继",
      body: "远眺最深层（Z1–Z0），古塔金辉与满月卷云遥相呼应。愿岁暮烟火与孔明灯穿层升空，为你和远方故友送去冬日暖意。",
      rotX: 5,
      rotY: 0,
      exploded: false,
      cue: "bell",
    },
  ],
  templates: [
    {
      key: "winter",
      buttonLabel: "冬至 · 阳生春来",
      card: {
        badge: "冬至 · 岁朝清供",
        to: "敬呈 · 远方故友：",
        msg: "冬至大如年，人间小团圆。\n愿君岁暮添暖，万事胜意，如姑苏梅雪，清欢常伴。",
        from: "冬至良夜 谨贺",
        seal: "姑苏雅集",
      },
    },
    {
      key: "newyear",
      buttonLabel: "岁暮 · 踏雪迎新",
      card: {
        badge: "岁暮 · 踏雪迎新",
        to: "致 · 亲爱的家人：",
        msg: "旧岁千般皆如意，新年万事尽可期。\n愿灯火可亲，山河无恙，岁岁常相见。",
        from: "丙午岁首 叩贺",
        seal: "岁岁平安",
      },
    },
    {
      key: "lantern",
      buttonLabel: "元夕 · 花灯如昼",
      card: {
        badge: "元夕 · 花灯如昼",
        to: "寄 · 吾友见字如面：",
        msg: "东风夜放花千树，良宵月色照归途。\n愿君前程似锦，所愿皆如孔明灯升空顺遂。",
        from: "上元灯下 寄语",
        seal: "灯火长明",
      },
    },
    {
      key: "suzhou",
      buttonLabel: "雅集 · 姑苏访友",
      card: {
        badge: "文旅 · 姑苏访古",
        to: "邀 · 江南同行客：",
        msg: "君到姑苏见，人家尽枕河。\n此夜寒山雪霁，画舫已备清茶，待君共赏梅梢月。",
        from: "姑苏文旅 敬邀",
        seal: "君到姑苏",
      },
    },
  ],
  inspectorItems: [
    { src: "/gusu-3d/master.jpg", title: "基准原画 · 姑苏冬雪", badge: "NB3 2K 锚定原画" },
    { src: "/gusu-3d/layer1_frame.png", title: "Z4 · 朱红花窗与冬梅宫灯", badge: "原生 RGBA 透明底" },
    { src: "/gusu-3d/layer2_bridge_boat.png", title: "Z3 · 雪桥与暖灯乌篷画舫", badge: "原生 RGBA 透明底" },
    { src: "/gusu-3d/layer3_pavilions.png", title: "Z2 · 姑苏粉墙黛瓦亭台", badge: "原生 RGBA 透明底" },
    { src: "/gusu-3d/layer4_pagoda_hills.png", title: "Z1 · 寒山古塔与雪岭松影", badge: "原生 RGBA 透明底" },
    { src: "/gusu-3d/layer5_sky_moon.jpg", title: "Z0 · 冬夜满月与金边卷云", badge: "深靛宣纸底板" },
  ],
};

export default function Gusu3DClient({
  initialCard,
}: {
  initialCard?: Partial<CardData>;
}) {
  return <PapercutShadowbox config={GUSU_CONFIG} initialCard={initialCard} />;
}
