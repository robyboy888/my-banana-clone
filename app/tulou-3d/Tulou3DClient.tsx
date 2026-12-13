"use client";

import PapercutShadowbox, {
  type CardData,
  type ShadowboxConfig,
} from "@/components/PapercutShadowbox";

export type { CardData };

const TULOU_CONFIG: ShadowboxConfig = {
  themeId: "tulou",
  sealBadge: "土楼",
  title: "《福建土楼 · 圆形全剖面》客家生土城堡拆解 & Flow 动态壁纸",
  subtitle: "天圆地方东方生态城堡 · 半剖夯土外环 × 四层内木回廊长镜头 & 铜风铃交互",
  techBadge: "NB3 5层圆形建筑全剖 RGBA + Veo 3.1 Flow 动态视频",
  hintBanner:
    "360° 拖拽俯瞰圆形全剖剖面 · 点击「🏠 3D 圆形全剖拆解」拉开外墙探秘回廊 · 切换「🎬 动态壁纸长镜头」看 Flow 视频",
  soundOnLabel: "铃灯声",
  lanternGroupLabel: "廊灯",
  ambientToggleLabel: "✨ 茶谷流萤",
  ambientKind: "gold-dust",
  petalKind: "ginkgo",
  moodLabels: ["暮烟茶田", "月圆土楼"],
  defaultMood: 40,
  defaultShowPlaque: false,
  tourButtonLabel: "📖 科普长镜头",
  supportsAutoTour: true,
  explodedBtnLabel: "🏠 3D 圆形全剖拆解",
  lanternBurstToast: "万家团圆明灯已飞出圆形天井",
  explodedToast: "已拉出 Z3 外环半剖夯土壳与前门楼，完整裸露 Z2 四层朱漆内回廊与中央祖堂！",
  exportFilename: "fujian-tulou-cutaway-3d-wallpaper.png",
  drawerTitle: "✉️ 定制福建土楼手记 / 明信片",
  presetSectionLabel: "世遗科普 / 团圆礼赠预设",
  badgeFieldLabel: "土楼签题",
  badgeDefault: "闽西 · 天圆地方",
  inspectorModalTitle: "Nano Banana 3 · 福建土楼圆形全剖面 5 层 RGBA 原图对照",
  seriesLinks: [
    { href: "/xuankong-3d", label: "恒山悬空寺" },
    { href: "/yingxian-3d", label: "应县木塔" },
    { href: "/gusu-3d", label: "姑苏冬雪" },
    { href: "/dunhuang-3d", label: "敦煌飞天" },
    { href: "/diy-lightbox", label: "恐龙木雕灯" },
  ],
  flowVideo: {
    src: "/tulou-3d/flow_wallpaper.mp4",
    poster: "/tulou-3d/master.jpg",
    label: "Flow 动态壁纸",
    badgeTitle: "Flow Veo 3.1 × NB3 · 8s 福建土楼暮色动态壁纸长镜头",
  },
  layers: [
    {
      src: "/tulou-3d/layer5_sky_moon.jpg",
      alt: "闽西暮色星空新月、金箔云纹与白鹭底板",
      tag: "Z0 · 闽西暮空新月、祥云与三只白鹭",
      zBase: -140,
      zExploded: -260,
      isBack: true,
    },
    {
      src: "/tulou-3d/layer4_tea_hills.png",
      alt: "闽西永定南靖层叠茶山梯田与竹林山谷",
      tag: "Z1 · 高山梯田茶园、青竹坡与石阶广场",
      zBase: -70,
      zExploded: -135,
    },
    {
      src: "/tulou-3d/layer3_interior_hall.png",
      alt: "四层朱漆木构内回廊、中央燕尾脊祖堂、双古井与溪畔石桥",
      tag: "Z2 · 四层朱漆回廊、中央祖堂、双井与溪桥核心",
      zBase: -10,
      zExploded: -10,
    },
    {
      src: "/tulou-3d/layer2_outer_shell.png",
      alt: "前部鹅卵石半高围墙门楼与两侧四层竹筋夯土剖面外翼",
      tag: "Z3 · 半剖夯土防震外墙、竹筋房剖与大门石阶",
      zBase: 48,
      zExploded: 122,
    },
    {
      src: "/tulou-3d/layer1_frame.png",
      alt: "酸枝木回纹窗格框、四枚铜风铃与翠竹芭蕉前景",
      tag: "Z4 · 雕花木棂框、四隅铜风铃与芭蕉翠竹",
      zBase: 102,
      zExploded: 238,
    },
  ],
  windBells: [
    {
      left: "10.2%",
      top: "21.8%",
      zDepth: "z4",
      tip: "西棂铜风铃 · 宫音",
      pitchHz: 523.25,
      toast: "山谷暮风轻摇西檐风铃，吹拂青竹与芭蕉叶影",
    },
    {
      left: "15.5%",
      top: "19.5%",
      zDepth: "z4",
      tip: "内轩风铎 · 商音",
      pitchHz: 587.33,
      toast: "铜铃微鸣，传回几百间木构回廊的客家夜话",
    },
    {
      left: "84.6%",
      top: "19.5%",
      zDepth: "z4",
      tip: "东廊风铎 · 角音",
      pitchHz: 659.25,
      toast: "铃声荡过高山茶梯，月色正映楼前清溪",
    },
    {
      left: "89.8%",
      top: "21.8%",
      zDepth: "z4",
      tip: "东框金叶铃 · 徵音",
      pitchHz: 783.99,
      toast: "金叶铃尾轻振，宛若客家游子归楼叩门之音",
    },
  ],
  lanterns: [
    {
      left: "37.8%",
      top: "37.2%",
      tip: "西翼三楼木回廊灯",
      litToast: "西翼回廊红灯亮起，映红整圈雕花木栏干",
      unlitToast: "西翼回廊灯暂歇，独见木榫结构剪影",
    },
    {
      left: "49.8%",
      top: "35.5%",
      tip: "四楼高廊天顶灯",
      litToast: "最顶层四楼通廊红灯成串点亮如地上银河",
      unlitToast: "四楼顶廊红灯收敛",
    },
    {
      left: "61.8%",
      top: "37.2%",
      tip: "东翼三楼木回廊灯",
      litToast: "东翼回廊暖灯迎客，茶香散入天井",
      unlitToast: "东翼廊灯暂熄",
    },
    {
      left: "48.2%",
      top: "63.2%",
      tip: "中央祖堂左柱宫灯",
      litToast: "中轴祖堂左灯明照，祈愿阖族安康兴旺",
      unlitToast: "祖堂左灯熄",
    },
    {
      left: "51.6%",
      top: "63.2%",
      tip: "中央祖堂右柱宫灯",
      litToast: "祖堂双灯辉映燕尾飞檐，凝聚百户人心",
      unlitToast: "祖堂右灯熄",
    },
  ],
  extraHotspots: [
    {
      left: "30.0%",
      top: "52.8%",
      zDepth: "z3",
      tip: "竹筋夯土墙 · 千年抗震秘密",
      action: {
        type: "anatomy",
        chordHz: [261.63, 392.0, 523.25],
        toast:
          "【材料奇迹】以本地粘性生土混拌石灰、红糖水与蛋清浆层层夯实，剖面可见横埋杉木竹片拉结作「古代钢筋」！底层厚达 1.5 米、冬暖夏凉且能扛强震。",
      },
    },
    {
      left: "32.5%",
      top: "67.8%",
      zDepth: "z3",
      tip: "四层功能剖面 · 一厨二仓三四居",
      action: {
        type: "anatomy",
        chordHz: [293.66, 440.0, 587.33],
        toast:
          "【立体分工】剖面房间井然有序：一楼设厨房灶台、二楼全封闭仅作防潮谷仓囤粮数年、三四楼面向天井采光作起居卧室，一座大圆楼可住数百人。",
      },
    },
    {
      left: "49.8%",
      top: "81.5%",
      zDepth: "z3",
      tip: "鹅卵石基座 · 防洪防潮花岗门",
      action: {
        type: "bell",
        fireworkX: 0.5,
        fireworkY: 0.25,
        toast:
          "【坚固外防】底部用溪中鹅卵石叠砌数尺防洪水掏蚀；正门门框以花岗岩条石砌成并镶铁皮，门顶暗设灌水消防槽防敌火攻！",
      },
    },
    {
      left: "49.8%",
      top: "58.2%",
      zDepth: "z2",
      tip: "中央祖堂 · 同心圆平等共居",
      action: {
        type: "anatomy",
        chordHz: [329.63, 493.88, 659.25],
        launchLanterns: 4,
        toast:
          "【空间伦理】建筑圆心立燕尾脊祖堂，整座大圆楼百余开间大小均等、朝向齐聚圆心——既体现客家人尊祖敬宗，又实现邻里平权共享。",
      },
    },
    {
      left: "41.5%",
      top: "74.0%",
      zDepth: "z2",
      tip: "天井双古井 · 阴阳活水自给",
      action: {
        type: "boat",
        toast:
          "【微缩城邦】内院石板地上左右对称凿有两口古石井，一井清冽饮用、一井洗濯防火；旁置竹筛晾晒茶青红椒，闭门亦可自给数月。",
      },
    },
    {
      left: "18.5%",
      top: "85.5%",
      zDepth: "z2",
      tip: "溪畔石拱桥 · 抱水聚财布局",
      action: {
        type: "lakeLanterns",
        toast:
          "土楼循传统「负阴抱阳、背山面水」格局选址，门前溪水与石桥既成自然护城河，又作日常浣洗灌溉与泄洪通道。",
      },
    },
    {
      left: "9.5%",
      top: "52.0%",
      zDepth: "z1",
      tip: "闽西茶山梯田 · 「四菜一汤」",
      action: {
        type: "petals",
        side: "left",
        freq: 523.25,
        ox: 0.14,
        oy: 0.54,
        toast:
          "层层乌龙茶梯与翠竹环抱圆楼；从高空俯瞰这些泥土圆楼，常如绿海间飘香的「四菜一汤」。",
      },
    },
    {
      left: "65.5%",
      top: "17.5%",
      zDepth: "z1",
      tip: "暮月白鹭 · 客家万家灯火",
      action: {
        type: "petals",
        side: "right",
        freq: 659.25,
        ox: 0.65,
        oy: 0.22,
        toast:
          "三只白鹭掠过新月金云，正是一天农忙归巢、圆楼千灯齐亮之时。",
      },
    },
  ],
  chapters: [
    {
      pill: "序章 · 天圆地方",
      title: "「把整座宗族村庄搬进一个同心圆」",
      poem: "山坳一轮明月坠，生土筑作万家城。",
      body: "中原客家人南迁闽西山区，为防虎狼山寇兼顾聚族互助，就地取材创造出圆形「福建土楼」（代表如承启楼、振成楼）。全楼外闭内敞、仅开一门，从外望是固若金汤的黄色生土堡垒，走入却是四层通廊的温暖木构村庄。",
      rotX: 4,
      rotY: -5,
      exploded: false,
      cue: "lanterns",
    },
    {
      pill: "镜头一 · 夯土竹筋",
      title: "「底层米半夯土，横埋杉竹作古代钢筋」",
      poem: "鹅卵垫基挡山洪，竹筋生土抗千钧。",
      body: "看左右两侧垂直切开的剖面：外墙用当地生红土掺入石灰、砂砾、红糖水甚至糯米浆逐版夯实，墙芯每隔数层横插老竹条牵拉——犹如现代钢筋混凝土！墙体越往上越薄，重心沉在鹅卵石基座上，历千年强震仍巍然屹立。",
      rotX: 8,
      rotY: -18,
      exploded: false,
      cue: "windbell",
    },
    {
      pill: "镜头二 · 3D 拉开外环",
      title: "「Z3 夯土壳移前，看清四层功能分层」",
      poem: "外层生土闭冷风，内里朱廊挂满红。",
      body: "点击进入【3D 圆形全剖拆解】：整个前端鹅卵石矮墙、正门与外环夯土壳体（Z3）整体向前抽离 122px！可见土楼内部截然不同的两副面孔：外墙厚实少窗防寒防盗，内部 Z2 则完全用杉木穿斗建成轻盈开敞的四层环形通廊。",
      rotX: 9,
      rotY: 20,
      exploded: true,
      cue: "boat",
    },
    {
      pill: "镜头三 · 天井祖堂",
      title: "「百户平权同居，绕着中央祖堂晒秋」",
      poem: "一灶二仓三四寝，阴阳双井照祖堂。",
      body: "在 Z2 核心内院正中央，燕尾翘脊的中央祖堂（祭祀、议事、婚丧喜庆中心）左右对称守着两口古石井，旁有族人晒茶叶、烘山货的竹匾。每一家各占一个从一楼直通四楼的「垂直扇面单元」，户户到圆心祖堂的距离完全相等。",
      rotX: 11,
      rotY: -15,
      exploded: true,
      cue: "bell",
    },
    {
      pill: "镜头四 · Flow 长镜头",
      title: "「白鹭归巢、万灯微明，切入 Flow 活壁纸」",
      poem: "白鹭掠月归竹海，千盏红灯梦客乡。",
      body: "点击顶栏「🎬 动态壁纸长镜头」，无缝切入 Google Flow Veo 3.1 生成的 8 秒福建土楼动态壁纸：茶山薄雾缓缓流过竹坡，溪水自古石桥下流淌，四层木廊红灯轻曳微闪，三只白鹭正越过弯月飞向天际。",
      rotX: 5,
      rotY: 0,
      exploded: false,
      cue: "petals",
    },
  ],
  templates: [
    {
      key: "tulou_architecture",
      buttonLabel: "🏠 生土城堡手记",
      card: {
        badge: "闽西 · 天圆地方",
        to: "寄爱营造之美者：",
        msg: "把泥土与竹条夯成抵御外敌的圆形堡垒，却在圆心种下燕尾祖堂、双井活水与百盏红灯——外柔内刚的东方共同体美学，莫过于福建土楼。",
        from: "永定初溪茶谷夜宿",
        seal: "土楼",
      },
    },
    {
      key: "hakka_family",
      buttonLabel: "🏮 客家团圆家书",
      card: {
        badge: "合家 · 灯火可亲",
        to: "致千里归家之人：",
        msg: "任外界风雨高低，圆楼大门常有一盏廊灯为你留着；天井清泉甘冽，灶下余温犹暖，但愿四时常安、阖家圆满。",
        from: "南靖云水谣谨寄",
        seal: "团圆",
      },
    },
    {
      key: "tea_valley",
      buttonLabel: "🍵 茶山秋晒手札",
      card: {
        badge: "高山茶韵 · 闽西",
        to: "与品茗知音：",
        msg: "晨起听四檐风铃伴溪桥水响，看族人在石板天井铺开竹筛焙茶；待夕阳西下，半山青绿茶梯便映着满楼红灯入梦。",
        from: "梅林古桥畔手书",
        seal: "茶山",
      },
    },
    {
      key: "nb3_cutaway",
      buttonLabel: "🎬 Flow 壁纸典藏签",
      card: {
        badge: "NB3 × Flow Veo 3.1",
        to: "世遗数字建筑切片：",
        msg: "以 Nano Banana 3 一键拆离 Z4 窗棂风铃、Z3 夯土剖面外壳、Z2 四层朱漆内回廊与祖堂双井，联动 Veo 3.1 定格会呼吸的土楼夜色。",
        from: "数字营造社 · 闽西辑",
        seal: "营造",
      },
    },
  ],
  inspectorItems: [
    { src: "/tulou-3d/master.jpg", title: "Master 原图", badge: "16:9 母版" },
    { src: "/tulou-3d/layer1_frame.png", title: "Z4 框铃竹蕉", badge: "RGBA +238px" },
    { src: "/tulou-3d/layer2_outer_shell.png", title: "Z3 夯土外墙剖", badge: "RGBA +122px" },
    { src: "/tulou-3d/layer3_interior_hall.png", title: "Z2 四廊祖堂井", badge: "核心内院" },
    { src: "/tulou-3d/layer4_tea_hills.png", title: "Z1 茶梯山谷", badge: "RGBA -135px" },
    { src: "/tulou-3d/layer5_sky_moon.jpg", title: "Z0 暮月白鹭", badge: "RGB -260px" },
  ],
};

export default function Tulou3DClient({
  initialCard,
}: {
  initialCard?: Partial<CardData>;
}) {
  return <PapercutShadowbox config={TULOU_CONFIG} initialCard={initialCard} />;
}
