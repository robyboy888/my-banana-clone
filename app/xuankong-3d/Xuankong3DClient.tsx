"use client";

import PapercutShadowbox, {
  type CardData,
  type ShadowboxConfig,
} from "@/components/PapercutShadowbox";

export type { CardData };

const XUANKONG_CONFIG: ShadowboxConfig = {
  themeId: "xuankong",
  sealBadge: "悬空",
  title: "《恒山悬空寺 · 危崖奇构》古建悬壁拆解 & Flow 动态壁纸",
  subtitle: "北魏太和十五年（491）· 半插飞梁悬臂力学长镜头 & 崖风铜铃交互",
  techBadge: "NB3 5层崖壁半剖 RGBA + Veo 3.1 Flow 动态视频",
  hintBanner:
    "360° 拖拽俯瞰翠屏峰危岩 · 点击「⛰️ 3D 悬崖拆层拆解」看飞梁入岩 · 切换「🎬 动态壁纸长镜头」体验 NB3 × Flow 视频联动",
  soundOnLabel: "铃瀑声",
  lanternGroupLabel: "殿灯",
  ambientToggleLabel: "🌫️ 峡谷云岚",
  ambientKind: "canyon-mist",
  petalKind: "ginkgo",
  moodLabels: ["暮霞映壁", "月涌金龙"],
  defaultMood: 42,
  defaultShowPlaque: false,
  tourButtonLabel: "📖 科普长镜头",
  supportsAutoTour: true,
  explodedBtnLabel: "⛰️ 3D 悬崖拆层拆解",
  lanternBurstToast: "祈愿明灯越过金龙峡飞檐而上",
  explodedToast: "已拉出 Z3 悬空殿阁与立柱，裸露 Z2 翠屏崖洞「半插飞梁」剖面！",
  exportFilename: "xuankong-temple-cliff-3d-wallpaper.png",
  drawerTitle: "✉️ 定制恒山悬空寺手记 / 明信片",
  presetSectionLabel: "古建科普 / 礼赠主题预设",
  badgeFieldLabel: "古建签题",
  badgeDefault: "恒山 · 悬空奇构",
  inspectorModalTitle: "Nano Banana 3 · 恒山悬空寺 5 层崖壁力学 RGBA 原图对照",
  seriesLinks: [
    { href: "/tulou-3d", label: "福建土楼" },
    { href: "/yingxian-3d", label: "应县木塔" },
    { href: "/gusu-3d", label: "姑苏冬雪" },
    { href: "/dunhuang-3d", label: "敦煌飞天" },
    { href: "/diy-lightbox", label: "恐龙木雕灯" },
  ],
  flowVideo: {
    src: "/xuankong-3d/flow_wallpaper.mp4",
    poster: "/xuankong-3d/master.jpg",
    label: "Flow 动态壁纸",
    badgeTitle: "Flow Veo 3.1 × NB3 · 8s 恒山金龙峡动态壁纸长镜头",
  },
  layers: [
    {
      src: "/xuankong-3d/layer5_sky_moon.jpg",
      alt: "恒山暮夜苍穹新月与金箔浮云山鹰底板",
      tag: "Z0 · 金龙峡暮霞星月、祥云与双鹰",
      zBase: -140,
      zExploded: -260,
      isBack: true,
    },
    {
      src: "/xuankong-3d/layer4_canyon.png",
      alt: "金龙峡东岸砂岩绝壁与古石拱桥远景",
      tag: "Z1 · 对岸赤壁岩阶、古石桥与远山雾岚",
      zBase: -70,
      zExploded: -135,
    },
    {
      src: "/xuankong-3d/layer3_cliff_waterfall.png",
      alt: "翠屏峰凹壁赭石悬崖、半插飞梁方孔与金龙峡飞瀑",
      tag: "Z2 · 翠屏峰凸岩避雨崖顶、半插飞梁剖面与飞瀑",
      zBase: -10,
      zExploded: -10,
    },
    {
      src: "/xuankong-3d/layer2_temple.png",
      alt: "悬空寺四十间朱漆楼阁、凌空栈道与二十七根铁杉立柱",
      tag: "Z3 · 三教殿楼阁栈道与二十七根纤细立柱",
      zBase: 45,
      zExploded: 118,
    },
    {
      src: "/xuankong-3d/layer1_frame.png",
      alt: "紫檀鎏金雕窗框、四枚悬铃与崖畔古松盆景",
      tag: "Z4 · 雕花框、四隅铜风铃与崖松前景",
      zBase: 100,
      zExploded: 235,
    },
  ],
  windBells: [
    {
      left: "9.8%",
      top: "19.5%",
      zDepth: "z4",
      tip: "西崖铜风铃 · 宫音",
      pitchHz: 523.25,
      toast: "铜铃轻响，金龙峡暮风掠过崖壁长廊与苍松",
    },
    {
      left: "16.8%",
      top: "17.5%",
      zDepth: "z4",
      tip: "悬壁铁马铃 · 商音",
      pitchHz: 587.33,
      toast: "风铎清鸣，仿佛唤醒二十七根铁杉木立柱共鸣",
    },
    {
      left: "83.0%",
      top: "17.5%",
      zDepth: "z4",
      tip: "峡东角风铃 · 角音",
      pitchHz: 659.25,
      toast: "清脆铃声穿透峡谷云岚，惊起新月下双鹰",
    },
    {
      left: "90.1%",
      top: "20.0%",
      zDepth: "z4",
      tip: "东框金叶铃 · 徵音",
      pitchHz: 783.99,
      toast: "铜叶铃尾随风轻叩，如诵太和年间建寺古碑记",
    },
  ],
  lanterns: [
    {
      left: "25.5%",
      top: "52.5%",
      tip: "下院砖台门楼宫灯",
      litToast: "下院砖砌石台明灯点亮（全寺唯一下段依托基岩筑台，稳固重心）",
      unlitToast: "下院宫灯暂熄，独留赭石壁画夜色",
    },
    {
      left: "37.4%",
      top: "41.5%",
      tip: "三教殿左檐宫灯",
      litToast: "三教殿西檐琥珀灯暖亮",
      unlitToast: "三教殿西檐明灯已熄",
    },
    {
      left: "42.2%",
      top: "43.5%",
      tip: "三教殿正檐琉璃灯",
      litToast: "佛道儒三教一室同明，千年香火不断",
      unlitToast: "三教殿正檐灯熄",
    },
    {
      left: "48.8%",
      top: "42.0%",
      tip: "悬空栈道东阁灯",
      litToast: "东阁栈道串灯循峭壁曲线亮起",
      unlitToast: "东阁栈道灯已熄",
    },
    {
      left: "55.5%",
      top: "45.5%",
      tip: "南楼高阁凌空灯",
      litToast: "高悬数十丈之飞檐灯火如星浮空",
      unlitToast: "高阁夜灯渐敛",
    },
  ],
  extraHotspots: [
    {
      left: "33.5%",
      top: "29.5%",
      zDepth: "z2",
      tip: "半插飞梁 · 2/3 入崖杠杆原理",
      action: {
        type: "anatomy",
        chordHz: [293.66, 440, 587.33],
        toast:
          "【力学核心】特制铁杉木横梁浸泡桐油防虫腐，打入翠屏峰方形石孔 2/3 深度以上，靠亿万吨整块岩体压住梁尾形成超强悬臂杠杆！",
      },
    },
    {
      left: "44.2%",
      top: "49.5%",
      zDepth: "z3",
      tip: "三教殿 · 儒释道三教合一",
      action: {
        type: "anatomy",
        chordHz: [329.63, 493.88, 659.25],
        launchLanterns: 3,
        toast:
          "【人文奇观】悬空寺最高处三教殿内并祀释迦牟尼、老子与孔子造像，堪称中国石窟建筑中三教融合孤例。",
      },
    },
    {
      left: "45.8%",
      top: "63.5%",
      zDepth: "z3",
      tip: "二十七根木立柱 · 虚实借力",
      action: {
        type: "anatomy",
        chordHz: [261.63, 392, 523.25],
        toast:
          "【结构玄机】纤细木柱最初并非全部死撑受力，而是借地势与岩石咬合；当阁楼受力下压或震动时，立柱迅速锁紧共担载荷！",
      },
    },
    {
      left: "49.0%",
      top: "18.5%",
      zDepth: "z2",
      tip: "上载危岩 · 天然避雨巨伞",
      action: {
        type: "bell",
        fireworkX: 0.49,
        fireworkY: 0.22,
        toast:
          "【天险选址】翠屏峰顶巨大砂岩凸出悬檐如伞，千百年间为下方脆弱木构挡下暴雨冲刷、暴晒与上方落石。",
      },
    },
    {
      left: "52.8%",
      top: "51.5%",
      zDepth: "z3",
      tip: "凌空木栈道 · 四十阁一线贯通",
      action: {
        type: "petals",
        side: "left",
        freq: 523.25,
        ox: 0.52,
        oy: 0.48,
        toast:
          "全寺殿阁贴崖错落排布，借凌空狭廊与陡梯串联，行于其上步步临渊。",
      },
    },
    {
      left: "80.2%",
      top: "74.0%",
      zDepth: "z2",
      tip: "金龙峡飞瀑 · 泄洪绝不淹寺",
      action: {
        type: "boat",
        toast:
          "【选址智慧】寺身立于金龙峡半壁凹岩之上，纵有山洪汇流峡谷，亦只随东侧飞瀑下泄潭底，绝不伤及木构分毫。",
      },
    },
    {
      left: "70.5%",
      top: "73.5%",
      zDepth: "z1",
      tip: "金龙峡古石桥 · 观李白「壮观」",
      action: {
        type: "lakeLanterns",
        toast:
          "相传李白游恒山经此桥仰望悬壁琼楼，惊叹之余于崖石挥毫题下「壮观」二字。",
      },
    },
    {
      left: "75.5%",
      top: "21.0%",
      zDepth: "z1",
      tip: "恒山新月 · 峡风双雕",
      action: {
        type: "petals",
        side: "right",
        freq: 659.25,
        ox: 0.76,
        oy: 0.24,
        toast:
          "恒山东西双峰夹峙如天门，新月出谷时，山鹰正顺崖壁热气流翱翔。",
      },
    },
  ],
  chapters: [
    {
      pill: "序章 · 公元491年",
      title: "「北魏天师道令，把庙修在半空」",
      poem: "翠屏百丈壁如削，四十琼楼悬半空。",
      body: "公元 491 年，北魏天师道长寇谦之弟子遵其遗训「以静立身、以高绝尘」，在山西浑源金龙峡翠屏峰西侧半崖凿洞筑阁，初名玄空阁。正视 3D 纸雕可见整座寺庙既「上载危岩」挡风避雨，又「下临深谷」远离洪涛。",
      rotX: 3,
      rotY: -5,
      exploded: false,
      cue: "lanterns",
    },
    {
      pill: "镜头一 · 崖壁听风",
      title: "「崖风一过，铜铃声穿二十七柱」",
      poem: "上载危岩遮雨雪，下临深谷响风铎。",
      body: "四隅紫檀框顶悬垂四枚铜质铁马风铃。金龙峡呈南北狭管地形，高空穿堂风激荡悬铃微鸣，下方的金龙峡飞瀑亦水声潺潺，古刹因此得以「高而不枯、风而不蚀」。",
      rotX: 5,
      rotY: 11,
      exploded: false,
      cue: "windbell",
    },
    {
      pill: "镜头二 · 崖壁拉层剖解",
      title: "「外楼抽离，揭开 27 根立柱虚实」",
      poem: "朱阁移前看细柱，方知真力在山骨。",
      body: "系统自动进入【3D 悬崖拆层模式】：Z3 悬空殿阁连同 27 根纤细木立柱整体向观测者前移 128px。其实早期仅靠立柱无法拖住千吨楼阁——它们多数起辅助防倾与心理安稳作用，真正将庙「钓」在峭壁上的，是背后岩石。",
      rotX: 9,
      rotY: -22,
      exploded: true,
      cue: "boat",
    },
    {
      pill: "镜头三 · 半插飞梁力学",
      title: "「2/3 入崖的桐油铁杉木悬臂」",
      poem: "铁杉入岩三分二，一梁敢挑千钧阁。",
      body: "向右斜视暴露出来的 Z2 翠屏崖面与上方凿孔圆梁：古匠先在坚硬砂岩凿出 2 至 3 米深方孔，再将桐油浸泡过的百年铁杉木梁「楔死」入崖三分之二以上，外露一端挑出楼阁，相当于用整座北岳恒山作为配重端！",
      rotX: 12,
      rotY: 20,
      exploded: true,
      cue: "bell",
    },
    {
      pill: "镜头四 · 三教与长镜头",
      title: "「三教合一，切入 Flow 8s 动态壁纸」",
      poem: "佛道儒共一殿春，且看峡云漫飞廊。",
      body: "最高处三教殿把佛教、道教、儒家供奉一堂；殿前峡谷云岚日日升腾。点击顶栏「🎬 动态壁纸长镜头」，即可无缝切换 Google Flow Veo 3.1 生成的 8 秒恒山金龙峡动态壁纸——水瀑倾泻、云岚流转、风铃摇曳一镜到底。",
      rotX: 6,
      rotY: -4,
      exploded: false,
      cue: "petals",
    },
  ],
  templates: [
    {
      key: "xuankong_physics",
      buttonLabel: "⛰️ 半插飞梁手记",
      card: {
        badge: "恒山 · 悬空奇构",
        to: "见字如面 · 观危崖奇巧：",
        msg: "北魏至今一千五百年！莫只看那二十七根细木柱，真正令悬空寺立而不倒的，是打入翠屏峰岩石三分之二的桐油铁杉飞梁——借整座恒山作杠杆配重。",
        from: "浑源金龙峡夜泊",
        seal: "悬空",
      },
    },
    {
      key: "libai_zhuangguan",
      buttonLabel: "📜 李白「壮观」",
      card: {
        badge: "北岳 · 诗仙遗墨",
        to: "同行万里友：",
        msg: "过金龙峡石桥仰望半壁琼楼，方知李白当年为何要在悬崖上大书「壮观」二字，还在「壮」旁多添一点——天地险处，木石亦成诗。",
        from: "金龙峡古石桥",
        seal: "壮观",
      },
    },
    {
      key: "sanjiao_harmony",
      buttonLabel: "🪷 三教合一祈愿",
      card: {
        badge: "三教殿 · 和而不同",
        to: "予心怀山水之友人：",
        msg: "登高至悬空寺绝顶三教殿，释迦、老子、孔子共坐一室；原是天地虽险、门庭却宽，愿你心中常存山川清风与兼容之度。",
        from: "翠屏山巅敬颂",
        seal: "三教",
      },
    },
    {
      key: "flow_wallpaper",
      buttonLabel: "🎬 Flow 壁纸收藏签",
      card: {
        badge: "NB3 × Flow Veo 3.1",
        to: "古建数字标本收藏：",
        msg: "以 Nano Banana 3 一键剥离 Z4 悬铃、Z3 殿阁栈道、Z2 飞梁崖洞与 Z1 金龙峡石桥五重原生 RGBA，联动 Veo 3.1 化作掌上恒山立体活壁纸。",
        from: "数字营造社 · 晋北辑",
        seal: "营造",
      },
    },
  ],
  inspectorItems: [
    { src: "/xuankong-3d/master.jpg", title: "Master 原图", badge: "16:9 母版" },
    { src: "/xuankong-3d/layer1_frame.png", title: "Z4 框铃崖松", badge: "RGBA +235px" },
    { src: "/xuankong-3d/layer2_temple.png", title: "Z3 悬阁木柱", badge: "RGBA +118px" },
    { src: "/xuankong-3d/layer3_cliff_waterfall.png", title: "Z2 崖洞飞梁瀑", badge: "核心底座" },
    { src: "/xuankong-3d/layer4_canyon.png", title: "Z1 金龙峡石桥", badge: "RGBA -135px" },
    { src: "/xuankong-3d/layer5_sky_moon.jpg", title: "Z0 恒山暮月", badge: "RGB -260px" },
  ],
};

export default function Xuankong3DClient({
  initialCard,
}: {
  initialCard?: Partial<CardData>;
}) {
  return <PapercutShadowbox config={XUANKONG_CONFIG} initialCard={initialCard} />;
}
