"use client";

import PapercutShadowbox, {
  type CardData,
  type ShadowboxConfig,
} from "@/components/PapercutShadowbox";

export type { CardData };

const DUNHUANG_CONFIG: ShadowboxConfig = {
  themeId: "dunhuang",
  sealBadge: "敦煌",
  title: "《敦煌飞天 · 藻井盒》丝路立体纸雕机关盒",
  subtitle: "丝路非遗数字立体绘本 & 可定制电子贺卡",
  techBadge: "Nano Banana 3 · 5 层 3D 景深 · 原生 RGBA",
  hintBanner:
    "按住画面可 360° 拖拽旋转 · 滚轮缩放 · 点击琉璃宫灯 / 反弹琵琶飞天 / 莫高九层楼 / 月牙泉触发丝路声景",
  soundOnLabel: "梵乐开",
  lanternGroupLabel: "琉璃灯",
  ambientToggleLabel: "✨ 金沙星尘",
  ambientKind: "gold-dust",
  petalKind: "lotus",
  moodLabels: ["暮霞", "星夜"],
  defaultMood: 42,
  lanternBurstToast: "祈愿孔明灯已从月牙清泉畔缓缓升空",
  explodedToast: "已展开敦煌藻井 5 层 3D 立体纸雕透视视角",
  exportFilename: "dunhuang-feitian-shadowbox-card.png",
  drawerTitle: "✉️ 定制敦煌丝路电子贺卡",
  presetSectionLabel: "丝路 · 敦煌主题预设",
  badgeFieldLabel: "敦煌题签",
  badgeDefault: "敦煌 · 飞天献瑞",
  inspectorModalTitle: "Nano Banana 3 · 敦煌原生 RGBA 拆层透视对照",
  seriesLinks: [
    { href: "/tulou-3d", label: "福建土楼" },
    { href: "/xuankong-3d", label: "恒山悬空寺" },
    { href: "/gusu-3d", label: "姑苏冬雪" },
    { href: "/yingxian-3d", label: "应县木塔" },
  ],
  layers: [
    {
      src: "/dunhuang-3d/layer5_sky_moon.jpg",
      alt: "大漠夜空与满月星海层",
      tag: "Z0 · 丝路青金石夜空与佛光满月",
      zBase: -140,
      zExploded: -260,
      isBack: true,
    },
    {
      src: "/dunhuang-3d/layer4_dunes.png",
      alt: "鸣沙金丘与唐风卷云层",
      tag: "Z1 · 鸣沙金丘与敦煌缭绕祥云",
      zBase: -70,
      zExploded: -130,
    },
    {
      src: "/dunhuang-3d/layer3_mogao_lake.png",
      alt: "莫高窟九层楼与月牙泉绿洲层",
      tag: "Z2 · 莫高九层楼与月牙清泉",
      zBase: -10,
      zExploded: -10,
    },
    {
      src: "/dunhuang-3d/layer2_apsaras.png",
      alt: "飞天反弹琵琶与箜篌长绸层",
      tag: "Z3 · 反弹琵琶与箜篌双飞天",
      zBase: 45,
      zExploded: 110,
    },
    {
      src: "/dunhuang-3d/layer1_frame.png",
      alt: "敦煌藻井莲花雕框与琉璃宫灯层",
      tag: "Z4 · 藻井莲花雕框与纱幔琉璃灯",
      zBase: 100,
      zExploded: 230,
    },
  ],
  lanterns: [
    {
      left: "16.5%",
      top: "24%",
      tip: "点拨琉璃灯 · 宫音",
      litToast: "琉璃宝灯长明，丝路驼铃清越回响",
      unlitToast: "轻掩宫灯，暂留沙海孤星微光",
    },
    {
      left: "34.5%",
      top: "21%",
      tip: "点拨琉璃灯 · 商音",
      litToast: "莲花藻井映暖光，石青金箔生辉",
      unlitToast: "轻掩宫灯，仰望天宫月华如练",
    },
    {
      left: "65.5%",
      top: "21%",
      tip: "点拨琉璃灯 · 徵音",
      litToast: "长寿灯影摇红，愿吉庆随云而至",
      unlitToast: "轻掩宫灯，听鸣沙细风低吟",
    },
    {
      left: "83.5%",
      top: "24%",
      tip: "点拨琉璃灯 · 羽音",
      litToast: "玉关暮色凝金，万里丝路同辉",
      unlitToast: "轻掩宫灯，静赏月牙泉水澄明",
    },
  ],
  extraHotspots: [
    {
      left: "26.5%",
      top: "73.5%",
      tip: "左厢飞天 · 奏反弹琵琶",
      action: {
        type: "pipa",
        side: "left",
        ox: 0.265,
        oy: 0.68,
        toast: "飞天反弹琵琶轮指清响，宝莲瓣随风起舞",
      },
    },
    {
      left: "79.5%",
      top: "63%",
      tip: "右厢飞天 · 抚箜篌散花",
      action: {
        type: "konghou",
        side: "right",
        ox: 0.795,
        oy: 0.6,
        toast: "箜篌仙音破云而出，祈愿明灯自星海升起",
      },
    },
    {
      left: "29%",
      top: "40%",
      tip: "莫高九层楼 · 听石窟梵钟",
      action: {
        type: "bell",
        fireworkX: 0.34,
        fireworkY: 0.24,
        toast: "莫高窟九层楼古钟长鸣，千窟金辉照丝路",
      },
    },
    {
      left: "59.5%",
      top: "66%",
      tip: "月牙泉 · 放灯祈岁安",
      action: {
        type: "lakeLanterns",
        toast: "鸣沙山抱月牙泉，祈愿孔明灯载梦升空",
      },
    },
  ],
  chapters: [
    {
      pill: "序章 · 藻井天宫",
      title: "华盖垂幔 · 莲花藻井入梦来",
      poem: "「敦煌莫高窟，飞天舞云端。」—— 丝路题壁",
      body: "轻推鎏金纸雕盒盖，最前景（Z4）由唐风莲花藻井、垂丝锦幔与四盏琉璃宝灯围合，宛如掀开莫高石窟尘封千年的重帷。",
      rotX: 4,
      rotY: -6,
      exploded: false,
      cue: "lanterns",
    },
    {
      pill: "卷一 · 飞天乐舞",
      title: "反弹琵琶 · 不鼓自鸣落宝莲",
      poem: "「素手把芙蓉，虚步蹑太清。」—— 李白",
      body: "中前景（Z3）双飞天凌空翔舞：左厢手抱曲项琵琶反身拨弦，右厢轻抚二十三弦凤首箜篌，五色飘带乘风，漫天花雨缤纷而落。",
      rotX: 9,
      rotY: 22,
      exploded: true,
      cue: "pipa",
    },
    {
      pill: "卷二 · 莫高月牙",
      title: "九层飞阁 · 千年泉水映沙丘",
      poem: "「大漠孤烟直，长河落日圆。」—— 王维",
      body: "深入中景（Z2），赭红丹崖间倚立着标志性的莫高窟九层楼，右侧则是鸣沙山怀抱中的碧色月牙泉，沙漠奇观与佛国胜境同框。",
      rotX: 12,
      rotY: -26,
      exploded: true,
      cue: "konghou",
    },
    {
      pill: "卷三 · 丝路星河",
      title: "长风万里 · 金沙漫天祈岁安",
      poem: "「劝君更尽一杯酒，西出阳关无故人。」—— 王维",
      body: "远望后景（Z1–Z0），层峦沙丘与青金石夜空下的圆月遥相映照。愿这一盏丝路明灯越过山海，为你和远方故人带去长久庇佑。",
      rotX: 5,
      rotY: 0,
      exploded: false,
      cue: "bell",
    },
  ],
  templates: [
    {
      key: "feitian",
      buttonLabel: "飞天 · 霓裳献瑞",
      card: {
        badge: "敦煌 · 飞天献瑞",
        to: "敬呈 · 远方挚友：",
        msg: "飞天散花处，万物皆生辉。\n愿君所行皆坦途，心中常有清泉照月、好风相从。",
        from: "丝路良夜 谨贺",
        seal: "敦煌雅集",
      },
    },
    {
      key: "silkroad",
      buttonLabel: "丝路 · 长风万里",
      card: {
        badge: "丝路 · 长风万里",
        to: "致 · 同行逐梦人：",
        msg: "大漠金沙照前路，驼铃声里见星辰。\n愿君怀赤子之心，奔赴下一场山海阔。",
        from: "阳关月下 寄语",
        seal: "长风万里",
      },
    },
    {
      key: "crescent",
      buttonLabel: "月牙 · 清泉照心",
      card: {
        badge: "月牙 · 沙泉共生",
        to: "寄 · 见字如面：",
        msg: "流沙千年不掩清泉，喧嚣百代不移初心。\n愿岁岁静好，万事从容如月牙清波。",
        from: "鸣沙山畔 遥寄",
        seal: "清泉照心",
      },
    },
    {
      key: "mogao",
      buttonLabel: "莫高 · 万象常青",
      card: {
        badge: "莫高 · 石青鎏金",
        to: "祝 · 阖家嘉礼：",
        msg: "九层飞阁迎紫气，四盏琉璃映长明。\n愿家人安康常乐，福寿如敦煌藻井圆满华美。",
        from: "敦煌文旅 敬贺",
        seal: "万象常青",
      },
    },
  ],
  inspectorItems: [
    { src: "/dunhuang-3d/master.jpg", title: "基准原画 · 敦煌飞天", badge: "NB3 2K 锚定原画" },
    { src: "/dunhuang-3d/layer1_frame.png", title: "Z4 · 藻井莲花框与琉璃灯", badge: "原生 RGBA 透明底" },
    { src: "/dunhuang-3d/layer2_apsaras.png", title: "Z3 · 反弹琵琶与箜篌飞天", badge: "原生 RGBA 透明底" },
    { src: "/dunhuang-3d/layer3_mogao_lake.png", title: "Z2 · 莫高九层楼与月牙泉", badge: "原生 RGBA 透明底" },
    { src: "/dunhuang-3d/layer4_dunes.png", title: "Z1 · 鸣沙金丘与唐风卷云", badge: "原生 RGBA 透明底" },
    { src: "/dunhuang-3d/layer5_sky_moon.jpg", title: "Z0 · 青金夜空与佛光满月", badge: "石青宣纸底板" },
  ],
};

export default function Dunhuang3DClient({
  initialCard,
}: {
  initialCard?: Partial<CardData>;
}) {
  return <PapercutShadowbox config={DUNHUANG_CONFIG} initialCard={initialCard} />;
}
