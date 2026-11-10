import {
  Button,
  Callout,
  Checkbox,
  CollapsibleSection,
  Divider,
  Grid,
  H1,
  H2,
  Pill,
  Row,
  Select,
  Stack,
  Stat,
  Table,
  Text,
  TextArea,
  TextInput,
  Toggle,
  useCanvasState,
  useEffect,
  useHostTheme,
  useRef,
  useState,
} from "cursor/canvas";

type Kids = Parameters<typeof Stack>[0]["children"];
type Persona = "guest" | "member" | "admin";
type Tab = "项目" | "商店" | "善款" | "我的";
type GiftFilter = "全部" | "已安排" | "尚未安排";
type ProjectFilter = "全部" | "进行中" | "已完成" | "已关闭" | "超支";
type ScreenId =
  | "u-projects"
  | "u-project"
  | "u-gifts"
  | "u-store"
  | "u-goods"
  | "u-pay"
  | "u-login"
  | "u-reset"
  | "u-mine"
  | "u-records"
  | "u-edit"
  | "u-benefit"
  | "a-gifts"
  | "a-entry"
  | "a-import"
  | "a-correct"
  | "a-void"
  | "a-void-batch"
  | "a-identities"
  | "a-identity-new"
  | "a-identity"
  | "a-identity-edit"
  | "a-pick-gift"
  | "a-projects"
  | "a-project-new"
  | "a-project"
  | "a-project-edit"
  | "a-add-person"
  | "a-expense"
  | "a-expense-edit"
  | "a-progress"
  | "a-progress-edit"
  | "a-people"
  | "a-goods"
  | "a-person-new"
  | "a-person"
  | "a-files"
  | "a-voided"
  | "a-admins";

type Project = {
  id: string;
  no: string;
  name: string;
  start: string;
  status: "进行中" | "已完成" | "已关闭";
  people: number;
  income: number;
  expense: number;
  summary: string;
  cover: boolean;
};

type Gift = {
  id: string;
  order: string;
  platform: "微信支付" | "支付宝";
  pid: string;
  phone: string;
  mask: string;
  display: string;
  anon: boolean;
  bio: string;
  amount: number;
  date: string;
  projectId: string;
  editedAt: string;
};

type Person = {
  id: string;
  name: string;
  idNo: string;
  mask: string;
  note: string;
  updated: string;
  projects: string[];
  phone?: string;
  phoneMask?: string;
};

type EntrySeed = {
  platform: "微信支付" | "支付宝" | "线下公益";
  pid: string;
  phone: string;
  mask: string;
  display: string;
  anon: boolean;
  bio: string;
};

type Ctx = {
  persona: Persona;
  setPersona: (p: Persona) => void;
  screen: ScreenId;
  open: (id: ScreenId, notice?: string) => void;
  notice: string;
  projectId: string;
  showUserProject: (id: string, ret: ScreenId) => void;
  showAdminProject: (id: string) => void;
  returnTo: ScreenId;
  giftBack: ScreenId;
  donationId: string;
  showGift: (id: string) => void;
  openGift: (id: string, screen: ScreenId) => void;
  identityId: string;
  showIdentity: (id: string) => void;
  personId: string;
  showPerson: (id: string) => void;
  giftFilter: GiftFilter;
  setGiftFilter: (f: GiftFilter) => void;
  projectFilter: ProjectFilter;
  setProjectFilter: (f: ProjectFilter) => void;
  alsoWechat: boolean;
  setAlsoWechat: (v: boolean) => void;
  releasedAlipay: boolean;
  setReleasedAlipay: (v: boolean) => void;
  beneficiaryOn: boolean;
  setBeneficiaryOn: (v: boolean) => void;
  bindPlatform: string;
  setBindPlatform: (v: string) => void;
  bindPid: string;
  setBindPid: (v: string) => void;
  lockPerson: boolean;
  setLockPerson: (v: boolean) => void;
  pendingUnclaim: string;
  setPendingUnclaim: (key: string) => void;
  goneExpenses: string[];
  dropExpense: (no: string) => void;
  identityEdits: Record<string, { anon: boolean; display: string; bio: string }>;
  saveIdentityEdit: (id: string, anon: boolean, display: string, bio: string) => void;
  goneGifts: string[];
  voided: { id: string; at: string; reason: string }[];
  dropGift: (id: string, reason: string, at?: string) => void;
  passwordHints: Record<string, string>;
  setPasswordHint: (phone: string, hint: string) => void;
  adminWide: boolean;
  setAdminWide: (wide: boolean) => void;
  entrySeed: EntrySeed | null;
  openEntry: (seed: EntrySeed, notice?: string) => void;
};

const PROJECTS: Project[] = [
  {
    id: "xm3",
    no: "XM202610180003",
    name: "冬季取暖",
    start: "2026-10-18",
    status: "已关闭",
    people: 1,
    income: 0,
    expense: 0,
    summary: "为一名老人准备取暖物资，善款尚未到位。",
    cover: false,
  },
  {
    id: "xm1",
    no: "XM202610130001",
    name: "秋季助学",
    start: "2026-10-13",
    status: "进行中",
    people: 2,
    income: 775.5,
    expense: 1000,
    summary: "为两名学生提供本学期书本与交通补助。",
    cover: false,
  },
  {
    id: "xm2",
    no: "XM202610080002",
    name: "社区义诊",
    start: "2026-10-08",
    status: "已完成",
    people: 1,
    income: 200,
    expense: 180,
    summary: "社区卫生站一日义诊，含基础检查。",
    cover: false,
  },
];

const GIFTS: Gift[] = [
  {
    id: "sk3",
    order: "4200001100202610100003",
    platform: "微信支付",
    pid: "oXyz789",
    phone: "",
    mask: "",
    display: "",
    anon: false,
    bio: "",
    amount: 80,
    date: "2026-10-10",
    projectId: "",
    editedAt: "",
  },
  {
    id: "sk2",
    order: "2026100222001400000001",
    platform: "支付宝",
    pid: "2088xxxx",
    phone: "13900000000",
    mask: "139****0000",
    display: "张先生",
    anon: false,
    bio: "希望用于助学",
    amount: 500.5,
    date: "2026-10-02",
    projectId: "xm1",
    editedAt: "2026-10-12 14:20",
  },
  {
    id: "sk1",
    order: "4200001100202610010002",
    platform: "微信支付",
    pid: "oAbc123",
    phone: "13800000000",
    mask: "138****0000",
    display: "",
    anon: true,
    bio: "",
    amount: 200,
    date: "2026-10-01",
    projectId: "xm1",
    editedAt: "",
  },
  {
    id: "sk4",
    order: "2026092022001400000004",
    platform: "支付宝",
    pid: "2088yyyy",
    phone: "13700000000",
    mask: "137****0000",
    display: "",
    anon: true,
    bio: "",
    amount: 200,
    date: "2026-09-20",
    projectId: "xm2",
    editedAt: "",
  },
  {
    id: "sk6",
    order: "2026101122001400000006",
    platform: "支付宝",
    pid: "2088zzzz",
    phone: "",
    mask: "",
    display: "",
    anon: true,
    bio: "",
    amount: 40,
    date: "2026-10-11",
    projectId: "",
    editedAt: "",
  },
  {
    id: "sk7",
    order: "4200001100202609280007",
    platform: "微信支付",
    pid: "oFold001",
    phone: "",
    mask: "",
    display: "",
    anon: true,
    bio: "",
    amount: 30,
    date: "2026-09-28",
    projectId: "xm1",
    editedAt: "",
  },
  {
    id: "sk8",
    order: "2026092522001400000008",
    platform: "支付宝",
    pid: "2088fold2",
    phone: "",
    mask: "",
    display: "",
    anon: true,
    bio: "",
    amount: 20,
    date: "2026-09-25",
    projectId: "xm1",
    editedAt: "",
  },
  {
    id: "sk9",
    order: "4200001100202609220009",
    platform: "微信支付",
    pid: "oFold003",
    phone: "",
    mask: "",
    display: "",
    anon: true,
    bio: "",
    amount: 15,
    date: "2026-09-22",
    projectId: "xm1",
    editedAt: "",
  },
  {
    id: "sk10",
    order: "2026091822001400000010",
    platform: "支付宝",
    pid: "2088fold4",
    phone: "",
    mask: "",
    display: "",
    anon: true,
    bio: "",
    amount: 10,
    date: "2026-09-18",
    projectId: "xm1",
    editedAt: "",
  },
  ...([
    ["sk11", "4200001100202609170011", "微信支付", "oPage011", 12, "2026-09-17"],
    ["sk12", "2026091622001400000012", "支付宝", "2088page12", 18, "2026-09-16"],
    ["sk13", "4200001100202609150013", "微信支付", "oPage013", 26, "2026-09-15"],
    ["sk14", "2026091422001400000014", "支付宝", "2088page14", 33, "2026-09-14"],
    ["sk15", "4200001100202609130015", "微信支付", "oPage015", 41, "2026-09-13"],
    ["sk16", "2026091222001400000016", "支付宝", "2088page16", 15, "2026-09-12"],
    ["sk17", "4200001100202609110017", "微信支付", "oPage017", 22, "2026-09-11"],
    ["sk18", "2026091022001400000018", "支付宝", "2088page18", 37, "2026-09-10"],
    ["sk19", "4200001100202609090019", "微信支付", "oPage019", 19, "2026-09-09"],
    ["sk20", "2026090822001400000020", "支付宝", "2088page20", 28, "2026-09-08"],
    ["sk21", "4200001100202609070021", "微信支付", "oPage021", 16, "2026-09-07"],
    ["sk22", "2026090622001400000022", "支付宝", "2088page22", 45, "2026-09-06"],
    ["sk23", "4200001100202609050023", "微信支付", "oPage023", 31, "2026-09-05"],
    ["sk24", "2026090422001400000024", "支付宝", "2088page24", 24, "2026-09-04"],
    ["sk25", "4200001100202609030025", "微信支付", "oPage025", 13, "2026-09-03"],
    ["sk26", "2026090222001400000026", "支付宝", "2088page26", 39, "2026-09-02"],
  ] as const).map(([id, order, platform, pid, amount, date]) => ({
    id,
    order,
    platform,
    pid,
    phone: "",
    mask: "",
    display: "",
    anon: true,
    bio: "",
    amount,
    date,
    projectId: "",
    editedAt: "",
  })),
  {
    id: "sk27",
    order: "4200001100202610030027",
    platform: "微信支付",
    pid: "oAbc123",
    phone: "13800000000",
    mask: "138****0000",
    display: "",
    anon: true,
    bio: "",
    amount: 60,
    date: "2026-10-03",
    projectId: "xm1",
    editedAt: "",
  },
  {
    id: "sk28",
    order: "2026100422001400000028",
    platform: "支付宝",
    pid: "2088xxxx",
    phone: "13900000000",
    mask: "139****0000",
    display: "张先生",
    anon: false,
    bio: "希望用于助学",
    amount: 120,
    date: "2026-10-04",
    projectId: "",
    editedAt: "2026-10-12 14:20",
  },
];

const PEOPLE: Person[] = [
  { id: "p1", name: "李明", idNo: "110101200801011234", mask: "110****1234", note: "高二，交通补助", updated: "2026-10-20", projects: ["xm1"], phone: "13900000000", phoneMask: "139****0000" },
  { id: "p2", name: "王芳", idNo: "320102200901015678", mask: "320****5678", note: "初三，书本", updated: "2026-10-19", projects: ["xm1"] },
  { id: "p5", name: "陈静", idNo: "330106201203034567", mask: "330****4567", note: "课后辅导", updated: "2026-10-18", projects: [] },
  { id: "p6", name: "刘洋", idNo: "310101199901012222", mask: "310****2222", note: "助学", updated: "2026-10-17", projects: [] },
  { id: "p7", name: "周敏", idNo: "420106198801013333", mask: "420****3333", note: "营养餐", updated: "2026-10-16", projects: [] },
  { id: "p8", name: "吴强", idNo: "500103197701014444", mask: "500****4444", note: "职业培训", updated: "2026-10-15", projects: [] },
  { id: "p9", name: "郑洁", idNo: "210102196601015555", mask: "210****5555", note: "医疗补助", updated: "2026-10-14", projects: [] },
  { id: "p10", name: "黄伟", idNo: "610104195501016666", mask: "610****6666", note: "社区义诊", updated: "2026-10-13", projects: [] },
  { id: "p11", name: "马丽", idNo: "370102199201017777", mask: "370****7777", note: "书本", updated: "2026-10-12", projects: [] },
  { id: "p12", name: "徐涛", idNo: "130102198301018888", mask: "130****8888", note: "交通补助", updated: "2026-10-11", projects: [] },
  { id: "p13", name: "何静", idNo: "350102200201019999", mask: "350****9999", note: "校服", updated: "2026-10-10", projects: [] },
  { id: "p14", name: "高峰", idNo: "220102197001010000", mask: "220****0000", note: "取暖", updated: "2026-10-09", projects: [] },
  { id: "p3", name: "赵磊", idNo: "440103195501019012", mask: "440****9012", note: "社区义诊", updated: "2026-10-08", projects: ["xm2"] },
  { id: "p4", name: "孙奶奶", idNo: "510104194201014321", mask: "510****4321", note: "取暖物资", updated: "2026-10-07", projects: ["xm3"] },
];

const EXPENSES = [
  { projectId: "xm1", no: "KX202610150001", date: "2026-10-15", cat: "物资采购", amount: 820, note: "书本与文具" },
  { projectId: "xm1", no: "KX202610120003", date: "2026-10-12", cat: "交通食宿", amount: 40, note: "交通补助" },
  { projectId: "xm1", no: "KX202610110004", date: "2026-10-11", cat: "物资采购", amount: 30, note: "文具补充" },
  { projectId: "xm1", no: "KX202610100005", date: "2026-10-10", cat: "人员补贴", amount: 20, note: "发放协助" },
  { projectId: "xm1", no: "KX202610090006", date: "2026-10-09", cat: "其他", amount: 15, note: "邮寄" },
  { projectId: "xm1", no: "KX202610080007", date: "2026-10-08", cat: "物资采购", amount: 25, note: "练习本" },
  { projectId: "xm1", no: "KX202610070008", date: "2026-10-07", cat: "其他", amount: 10, note: "打印" },
  { projectId: "xm1", no: "KX202610060009", date: "2026-10-06", cat: "物资采购", amount: 10, note: "本子" },
  { projectId: "xm1", no: "KX202610050010", date: "2026-10-05", cat: "交通食宿", amount: 10, note: "公交" },
  { projectId: "xm1", no: "KX202610040011", date: "2026-10-04", cat: "其他", amount: 10, note: "通讯" },
  { projectId: "xm1", no: "KX202610030012", date: "2026-10-03", cat: "物资采购", amount: 10, note: "试卷" },
  { projectId: "xm2", no: "KX202610090001", date: "2026-10-09", cat: "人员补贴", amount: 180, note: "义诊志愿者补贴" },
];

const UPDATES = [
  { projectId: "xm1", no: "JZ202610160001", date: "2026-10-16", title: "书本已发放", body: "两名学生已领到本学期书本。", images: 1 },
  { projectId: "xm1", no: "JZ202610140002", date: "2026-10-14", title: "发放说明", body: "本周发放说明已更新。", images: 2 },
  { projectId: "xm1", no: "JZ202610150003", date: "2026-10-15", title: "交通补助已发出", body: "本周交通补助已打给两名学生。", images: 1 },
  { projectId: "xm1", no: "JZ202610130004", date: "2026-10-13", title: "文具已采购", body: "补充文具已买齐。", images: 1 },
  { projectId: "xm1", no: "JZ202610120005", date: "2026-10-12", title: "发放协助", body: "志愿者协助完成发放。", images: 0 },
];

const USER_PAGES: { id: ScreenId; label: string; section: string }[] = [
  { id: "u-projects", label: "项目列表", section: "4.1" },
  { id: "u-project", label: "项目详情", section: "4.2" },
  { id: "u-store", label: "商店", section: "4.7" },
  { id: "u-goods", label: "商品详情", section: "4.7" },
  { id: "u-pay", label: "确认购买", section: "4.7" },
  { id: "u-gifts", label: "善款列表", section: "4.4" },
  { id: "u-login", label: "我的 · 微信登录", section: "4.5" },
  { id: "u-mine", label: "我的 · 已登录", section: "5.2" },
  { id: "u-records", label: "我的消费记录", section: "5.4" },
  { id: "u-edit", label: "修改捐赠资料", section: "5.6" },
];

const ADMIN_PAGES: { id: ScreenId; label: string; section: string }[] = [
  { id: "a-projects", label: "项目列表", section: "3.11" },
  { id: "a-project-new", label: "新建项目", section: "3.12" },
  { id: "a-project", label: "项目详情", section: "3.13" },
  { id: "a-project-edit", label: "编辑项目", section: "3.14" },
  { id: "a-add-person", label: "追加项目受益人", section: "3.15" },
  { id: "a-expense", label: "登记项目开销", section: "3.16" },
  { id: "a-expense-edit", label: "编辑项目开销", section: "3.16" },
  { id: "a-progress", label: "发布项目进展", section: "3.17" },
  { id: "a-pick-gift", label: "绑定项目善款", section: "3.10" },
  { id: "a-gifts", label: "善款列表", section: "3.3" },
  { id: "a-goods", label: "商品", section: "3.2" },
  { id: "a-void", label: "作废单笔善款", section: "3.8" },
  { id: "a-people", label: "受益人列表", section: "3.18" },
  { id: "a-person-new", label: "新建受益人", section: "3.18" },
  { id: "a-person", label: "受益人详情", section: "3.19" },
  { id: "a-voided", label: "作废善款列表", section: "3.23" },
  { id: "a-admins", label: "账号列表", section: "3.20" },
];

type BatchFile = { id: string; name: string; at: string; rows: number; kind: "善款导入" | "善款作废" };
type Voided = { id: string; at: string; reason: string };

const VOIDED_SEED: Voided[] = [
  { id: "sk28", at: "2026-10-11 11:42", reason: "录错项目" },
  { id: "sk27", at: "2026-10-11 11:40", reason: "重复录入" },
];

function voidedRemark(reason: string): string {
  const why = reason.trim();
  return why ? `作废原因：${why}` : "无";
}

function voidStamp(at?: string): string {
  if (at) return at;
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

const IMPORT_FILE_SEED: BatchFile[] = ([
  { id: "imp1", name: "善款导入-20261012.xlsx", at: "2026-10-12 09:18", rows: 2 },
  { id: "imp2", name: "善款导入-20261008.xlsx", at: "2026-10-08 16:02", rows: 15 },
  { id: "imp3", name: "善款导入-20261006.xlsx", at: "2026-10-06 10:24", rows: 8 },
  { id: "imp4", name: "善款导入-20261003.xlsx", at: "2026-10-03 15:41", rows: 21 },
  { id: "imp5", name: "善款导入-20260928.xlsx", at: "2026-09-28 09:05", rows: 6 },
  { id: "imp6", name: "善款导入-20260924.xlsx", at: "2026-09-24 11:33", rows: 12 },
  { id: "imp7", name: "善款导入-20260920.xlsx", at: "2026-09-20 14:16", rows: 4 },
  { id: "imp8", name: "善款导入-20260916.xlsx", at: "2026-09-16 08:47", rows: 18 },
  { id: "imp9", name: "善款导入-20260912.xlsx", at: "2026-09-12 17:09", rows: 9 },
  { id: "imp10", name: "善款导入-20260908.xlsx", at: "2026-09-08 13:22", rows: 11 },
  { id: "imp11", name: "善款导入-20260904.xlsx", at: "2026-09-04 10:58", rows: 7 },
  { id: "imp12", name: "善款导入-20260830.xlsx", at: "2026-08-30 16:30", rows: 3 },
] as { id: string; name: string; at: string; rows: number }[]).map((file) => ({ ...file, kind: "善款导入" as const }));

const VOID_FILE_SEED: BatchFile[] = ([
  { id: "void1", name: "善款作废-20261011.xlsx", at: "2026-10-11 11:40", rows: 2 },
  { id: "void2", name: "善款作废-20261007.xlsx", at: "2026-10-07 09:12", rows: 1 },
  { id: "void3", name: "善款作废-20261002.xlsx", at: "2026-10-02 15:26", rows: 4 },
  { id: "void4", name: "善款作废-20260927.xlsx", at: "2026-09-27 11:03", rows: 2 },
  { id: "void5", name: "善款作废-20260922.xlsx", at: "2026-09-22 08:44", rows: 6 },
  { id: "void6", name: "善款作废-20260918.xlsx", at: "2026-09-18 14:51", rows: 1 },
  { id: "void7", name: "善款作废-20260914.xlsx", at: "2026-09-14 10:17", rows: 3 },
  { id: "void8", name: "善款作废-20260909.xlsx", at: "2026-09-09 16:38", rows: 2 },
  { id: "void9", name: "善款作废-20260905.xlsx", at: "2026-09-05 09:29", rows: 5 },
  { id: "void10", name: "善款作废-20260831.xlsx", at: "2026-08-31 13:06", rows: 1 },
  { id: "void11", name: "善款作废-20260826.xlsx", at: "2026-08-26 11:45", rows: 2 },
  { id: "void12", name: "善款作废-20260821.xlsx", at: "2026-08-21 15:14", rows: 3 },
] as { id: string; name: string; at: string; rows: number }[]).map((file) => ({ ...file, kind: "善款作废" as const }));

function yuan(n: number): string {
  return `¥${n.toFixed(2)}`;
}

function projectById(id: string): Project | undefined {
  return PROJECTS.find((p) => p.id === id);
}

function withoutGone(gone: string[]): Project[] {
  return PROJECTS.filter((project) => !gone.includes(project.id));
}

function giftProjectId(projectId: string, gone: string[]): string {
  return projectId && !gone.includes(projectId) ? projectId : "";
}

function giftById(id: string): Gift {
  return GIFTS.find((g) => g.id === id) ?? GIFTS[0];
}

function personById(id: string): Person {
  return PEOPLE.find((p) => p.id === id) ?? PEOPLE[0];
}

function productName(g: Gift): string {
  if (g.amount >= 200) return "助学书本包";
  if (g.platform === "支付宝") return "义诊支持";
  return "文具小包";
}

function publicName(g: Gift, _forAdmin = false): string {
  if (g.anon) return "匿名捐赠人";
  if (g.display.trim()) return g.display.trim();
  return "捐赠人";
}

function balanceOf(p: Project): number {
  return Math.round((p.income - p.expense) * 100) / 100;
}

function isOver(p: Project): boolean {
  return balanceOf(p) < 0;
}

function AmountLine(props: { project: Project; hideBalance?: boolean; incomeLabel?: string }) {
  const theme = useHostTheme();
  const over = isOver(props.project);
  const cells: { label: string; value: string; danger?: boolean }[] = [
    { label: props.incomeLabel ?? "已分配善款", value: yuan(props.project.income) },
    { label: "项目支出", value: yuan(props.project.expense) },
  ];
  if (!props.hideBalance) cells.push({ label: "结余", value: yuan(balanceOf(props.project)), danger: over });
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${cells.length}, minmax(0, 1fr))`, gap: 8, width: "100%", minWidth: 0 }}>
      {cells.map((cell) => (
        <div key={cell.label} style={{ minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 600, lineHeight: "20px", whiteSpace: "nowrap", color: cell.danger ? theme.accent.primary : theme.text.primary }}>{cell.value}</div>
          <Text size="small" tone="secondary" style={{ whiteSpace: "nowrap" }}>{cell.label}</Text>
        </div>
      ))}
    </div>
  );
}

function keptGifts(gone: string[]): Gift[] {
  return GIFTS.filter((gift) => !gone.includes(gift.id));
}

function sameIdentity(a: Gift, b: Gift): boolean {
  return a.platform === b.platform && a.pid === b.pid;
}

function isMyGift(ctx: Ctx, g: Gift): boolean {
  if (ctx.persona !== "member") return false;
  if (!ctx.releasedAlipay && g.platform === "支付宝" && g.pid === "2088xxxx") return true;
  if (ctx.alsoWechat && g.platform === "微信支付" && g.pid === "oAbc123") return true;
  return false;
}

function seesProject(ctx: Ctx, p: Project): boolean {
  return ctx.persona === "member" && ctx.beneficiaryOn && p.id === "xm1";
}

function tabOf(screen: ScreenId): Tab {
  if (screen === "u-projects" || screen === "u-project") return "项目";
  if (screen === "u-store" || screen === "u-goods" || screen === "u-pay") return "商店";
  if (screen === "u-gifts") return "善款";
  return "我的";
}

function isAdminScreen(screen: ScreenId): boolean {
  return screen.startsWith("a-");
}

function pageMeta(screen: ScreenId): { label: string; section: string } {
  const hit = [...USER_PAGES, ...ADMIN_PAGES].find((p) => p.id === screen);
  return hit ?? { label: "微光", section: "" };
}

type PayPlatform = "微信支付" | "支付宝" | "线下公益";

type Identity = {
  id: string;
  no: string;
  platform: PayPlatform;
  pid: string;
  phone: string;
  mask: string;
  display: string;
  anon: boolean;
  bio: string;
  editedAt: string;
};

function donorNo(seq: number): string {
  return `JKR20261013${String(seq).padStart(4, "0")}`;
}

const EXTRA_IDENTITIES: Omit<Identity, "no">[] = [
  {
    id: "id0",
    platform: "微信支付",
    pid: "oNew001",
    phone: "",
    mask: "",
    display: "",
    anon: true,
    bio: "",
    editedAt: "",
  },
];

function identityIdOf(g: { platform: string; pid: string }): string {
  return `${g.platform}|${g.pid}`;
}

function allIdentities(): Identity[] {
  const list: Omit<Identity, "no">[] = [...EXTRA_IDENTITIES];
  const seen = new Set(list.map((item) => item.id));
  for (const g of GIFTS) {
    const id = identityIdOf(g);
    if (seen.has(id)) continue;
    seen.add(id);
    list.push({
      id,
      platform: g.platform,
      pid: g.pid,
      phone: g.phone,
      mask: g.mask,
      display: g.display,
      anon: g.anon,
      bio: g.bio,
      editedAt: g.editedAt,
    });
  }
  return list.map((item, index) => ({ ...item, no: donorNo(index + 1) }));
}

function identityById(id: string, edits: Record<string, { anon: boolean; display: string; bio: string }> = {}): Identity {
  const item = allIdentities().find((row) => row.id === id) ?? allIdentities()[0];
  const edit = edits[item.id];
  if (!edit) return item;
  return { ...item, anon: edit.anon, display: edit.display, bio: edit.bio, editedAt: "" };
}

function giftsOf(identity: Identity): Gift[] {
  return GIFTS.filter((g) => identityIdOf(g) === identity.id);
}

function identityLabel(item: Identity): string {
  if (item.anon) return "匿名捐款人";
  if (item.display) return item.display;
  return `${item.platform}捐款人`;
}

function Field(props: { label: string; hint?: string; labelAction?: Kids; children: Kids }) {
  return (
    <Stack gap={4}>
      {props.labelAction ? (
        <Row gap={8} align="center">
          <Text as="span" size="small" weight="semibold" style={{ whiteSpace: "nowrap" }}>{props.label}</Text>
          {props.labelAction}
        </Row>
      ) : (
        <Text size="small" weight="semibold">{props.label}</Text>
      )}
      {props.children}
      {props.hint ? <Text size="small" tone="tertiary">{props.hint}</Text> : null}
    </Stack>
  );
}

const PAGE_SIZE = 10;

function hasText(value: string, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return value.toLowerCase().includes(needle);
}

function inDates(date: string, from: string, to: string): boolean {
  if (from && date < from) return false;
  if (to && date > to) return false;
  return true;
}

const PAGE_SIZE_OPTIONS = [10, 20, 50];

function normalizePageSize(size: number): number {
  return PAGE_SIZE_OPTIONS.indexOf(size) >= 0 ? size : PAGE_SIZE;
}

function takePage<T>(rows: T[], page: number, infinite = false, pageSize = PAGE_SIZE): T[] {
  const size = infinite ? PAGE_SIZE : normalizePageSize(pageSize);
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const current = Math.min(Math.max(1, page), pages);
  if (infinite) return rows.slice(0, current * size);
  const start = (current - 1) * size;
  return rows.slice(start, start + size);
}

function pageMarks(current: number, pages: number): number[] {
  const near = 5;
  let start = current - Math.floor((near - 1) / 2);
  let end = start + near - 1;
  if (start < 1) {
    end += 1 - start;
    start = 1;
  }
  if (end > pages) {
    start -= end - pages;
    end = pages;
  }
  start = Math.max(1, start);
  const marks = new Set<number>();
  if (pages >= 1) {
    marks.add(1);
    marks.add(pages);
  }
  for (let n = start; n <= end; n += 1) marks.add(n);
  return [...marks].sort((a, b) => a - b);
}

function QueryActions(props: { onSearch: () => void; onReset: () => void }) {
  return (
    <Row gap={8} justify="end">
      <Button variant="ghost" onClick={props.onReset}>清除</Button>
      <Button variant="secondary" onClick={props.onSearch}>查询</Button>
    </Row>
  );
}

type QueryKind = "key" | "name" | "category" | "time" | "other";

type QueryField = {
  id: string;
  label: string;
  kind: QueryKind;
  options?: string[];
  choices?: "radio";
  placeholder?: string;
};

function fieldBlank(field: QueryField): string {
  return field.options?.includes("全部") ? "全部" : "";
}

function blankQuery(fields: QueryField[]): Record<string, string> {
  const values: Record<string, string> = {};
  for (const field of fields) values[field.id] = fieldBlank(field);
  return values;
}

function queryText(values: Record<string, string>, id: string): string {
  return (values[id] ?? "").trim();
}

function queryActive(fields: QueryField[], values: Record<string, string>): boolean {
  return fields.some((field) => {
    const value = queryText(values, field.id);
    if (!value) return false;
    if (field.options?.includes("全部") && value === "全部") return false;
    return true;
  });
}

function mobileValues(fields: QueryField[], values: Record<string, string>, keepFold = false): Record<string, string> {
  const named = fields.some((field) => field.kind === "name" || field.kind === "category");
  const next: Record<string, string> = {};
  for (const field of fields) {
    const shown = named ? field.kind === "name" || field.kind === "category" : field.kind === "key";
    const folded = keepFold && (field.kind === "time" || field.kind === "other");
    next[field.id] = shown || folded ? (values[field.id] ?? fieldBlank(field)) : fieldBlank(field);
  }
  return next;
}

function QueryControl(props: { field: QueryField; value: string; onChange: (value: string) => void }) {
  if (props.field.options && props.field.choices === "radio") {
    const current = props.value || fieldBlank(props.field);
    return (
      <Field label={props.field.label}>
        <Row gap={8} wrap>
          {props.field.options.map((option) => (
            <Button key={option} type="button" variant={current === option ? "primary" : "secondary"} onClick={() => props.onChange(option)}>
              {option}
            </Button>
          ))}
        </Row>
      </Field>
    );
  }
  if (props.field.options) {
    return (
      <Field label={props.field.label}>
        <Select
          value={props.value || fieldBlank(props.field)}
          onChange={props.onChange}
          options={props.field.options.map((value) => ({ value, label: value }))}
        />
      </Field>
    );
  }
  return (
    <Field label={props.field.label}>
      <TextInput value={props.value} onChange={props.onChange} placeholder={props.field.placeholder} />
    </Field>
  );
}

function QueryForm(props: { wide: boolean; fields: QueryField[]; onApply: (values: Record<string, string>) => void; showFold?: boolean; syncFold?: boolean; openFold?: boolean }) {
  const [draft, setDraft] = useState<Record<string, string>>(() => blankQuery(props.fields));
  const draftRef = useRef(draft);
  const fieldsRef = useRef(props.fields);
  const applyRef = useRef(props.onApply);
  const wideRef = useRef(props.wide);
  draftRef.current = draft;
  fieldsRef.current = props.fields;
  applyRef.current = props.onApply;
  useEffect(() => {
    if (wideRef.current === props.wide) return;
    wideRef.current = props.wide;
    if (props.wide || props.showFold) return;
    const next = mobileValues(fieldsRef.current, draftRef.current, props.syncFold);
    setDraft(next);
    applyRef.current(next);
  }, [props.wide, props.showFold, props.syncFold]);
  const named = props.fields.some((field) => field.kind === "name" || field.kind === "category");
  const shown = props.fields.filter((field) => {
    if (props.wide || props.showFold) return field.kind === "key" || field.kind === "name" || field.kind === "category";
    return named ? field.kind === "name" || field.kind === "category" : field.kind === "key";
  });
  const folded = props.fields.filter((field) => field.kind === "time" || field.kind === "other");
  const inlineFold = Boolean(props.wide && props.openFold);
  const visible = inlineFold ? [...shown, ...folded] : shown;
  const write = (id: string, value: string) => {
    const next = { ...draft, [id]: value };
    setDraft(next);
    if (!props.wide) props.onApply(next);
  };
  const control = (field: QueryField) => (
    <QueryControl key={field.id} field={field} value={draft[field.id] ?? fieldBlank(field)} onChange={(value) => write(field.id, value)} />
  );
  return (
    <Stack gap={8}>
      {visible.length > 0 ? <Grid columns={props.wide ? 2 : 1} gap={8}>{visible.map(control)}</Grid> : null}
      {!inlineFold && (props.wide || props.showFold || props.syncFold) && folded.length > 0 ? (
        <CollapsibleSection title="更多条件">
          <Grid columns={props.wide ? 2 : 1} gap={8}>{folded.map(control)}</Grid>
        </CollapsibleSection>
      ) : null}
      {props.wide ? (
        <QueryActions
          onSearch={() => props.onApply(draft)}
          onReset={() => {
            const next = blankQuery(props.fields);
            setDraft(next);
            props.onApply(next);
          }}
        />
      ) : null}
    </Stack>
  );
}

function QueryDock(props: { open: boolean; onToggle: () => void; children: Kids; action?: Kids }) {
  const theme = useHostTheme();
  return (
    <div style={{ flex: "none", paddingTop: 8 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: props.open ? 8 : 0 }}>
        <div style={{ flex: 1, minWidth: 0 }} />
        <button
          type="button"
          onClick={props.onToggle}
          style={{
            flex: "0 0 auto",
            margin: 0,
            padding: "8px 0",
            border: "none",
            background: "transparent",
            cursor: "pointer",
            textAlign: "center",
            color: theme.text.link,
            font: "inherit",
            fontSize: 13,
          }}
        >
          {props.open ? "收起查询" : "展开查询"}
        </button>
        <div style={{ flex: 1, minWidth: 0, display: "flex", justifyContent: "flex-end" }}>
          {props.action}
        </div>
      </div>
      {props.open ? props.children : null}
    </div>
  );
}

function Pager(props: { page: number; total: number; onPage: (page: number) => void; infinite?: boolean; pageSize?: number; onPageSize?: (size: number) => void }) {
  const theme = useHostTheme();
  const pageSize = normalizePageSize(props.pageSize ?? PAGE_SIZE);
  const pages = Math.max(1, Math.ceil(props.total / pageSize));
  const page = Math.min(Math.max(1, props.page), pages);
  const more = Boolean(props.infinite) && page < pages && props.total > 0;
  const sentinel = useRef<HTMLDivElement | null>(null);
  const [jump, setJump] = useState(String(page));
  useEffect(() => { setJump(String(page)); }, [page]);
  useEffect(() => {
    const node = sentinel.current;
    if (!more || !node) return;
    let root: HTMLElement | null = node.parentElement;
    while (root) {
      const overflow = getComputedStyle(root).overflowY;
      if (overflow === "auto" || overflow === "scroll") break;
      root = root.parentElement;
    }
    let closed = false;
    const observer = new IntersectionObserver((entries) => {
      if (closed) return;
      if (entries.some((entry) => entry.isIntersecting)) {
        closed = true;
        observer.disconnect();
        props.onPage(page + 1);
      }
    }, { root });
    observer.observe(node);
    return () => {
      closed = true;
      observer.disconnect();
    };
  }, [more, page, props.total, props.onPage]);
  const marks = pageMarks(page, pages);
  const go = (next: number) => {
    if (next < 1 || next > pages || next === page) return;
    props.onPage(next);
  };
  const commitJump = () => {
    const next = Number(jump);
    if (!Number.isInteger(next) || next < 1) {
      setJump(String(page));
      return;
    }
    go(Math.min(next, pages));
    setJump(String(Math.min(next, pages)));
  };
  if (props.infinite) {
    if (!more) return null;
    return (
      <Stack gap={8}>
        <div ref={sentinel}>
          <Text size="small" tone="tertiary">正在加载</Text>
        </div>
      </Stack>
    );
  }
  const arrow = (label: string, target: number, enabled: boolean) => (
    <button
      onClick={() => go(target)}
      disabled={!enabled}
      style={{
        border: "none",
        background: "transparent",
        color: enabled ? theme.text.secondary : theme.text.tertiary,
        cursor: enabled ? "pointer" : "default",
        fontSize: 14,
        padding: "0 4px",
      }}
    >
      {label}
    </button>
  );
  const piece = (key: string, node: Kids) => (
    <span key={key} style={{ flex: "0 0 auto", display: "inline-flex", alignItems: "center" }}>{node}</span>
  );
  return (
    <div style={{ display: "flex", flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 12, maxWidth: "100%" }}>
      {piece("total", <Text size="small">共 {props.total} 条</Text>)}
      {props.total > 0 ? piece("size", (
        <Select
          value={String(pageSize)}
          onChange={(value) => {
            const next = Number(value);
            props.onPageSize?.(next);
            props.onPage(1);
          }}
          options={PAGE_SIZE_OPTIONS.map((size) => ({ value: String(size), label: `${size}条/页` }))}
          style={{ width: 96, flex: "0 0 auto" }}
        />
      )) : null}
      {props.total > 0 ? piece("prev", arrow("<", page - 1, page > 1)) : null}
      {props.total > 0 ? marks.map((n, index) => {
        const prev = index > 0 ? marks[index - 1] : n;
        const current = n === page;
        return (
          <span key={n} style={{ flex: "0 0 auto", display: "inline-flex", alignItems: "center", gap: 8 }}>
            {n - prev > 1 ? <Text size="small" tone="tertiary">…</Text> : null}
            <button
              onClick={() => go(n)}
              style={{
                border: "none",
                background: "transparent",
                color: current ? theme.accent.primary : theme.text.primary,
                fontWeight: current ? 600 : 400,
                cursor: "pointer",
                fontSize: 13,
                padding: "0 2px",
              }}
            >
              {n}
            </button>
          </span>
        );
      }) : null}
      {props.total > 0 ? piece("next", arrow(">", page + 1, page < pages)) : null}
      {props.total > 0 ? piece("jump", (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <Text size="small">前往</Text>
          <input
            value={jump}
            onChange={(event: { target: { value: string } }) => setJump(event.target.value.replace(/[^\d]/g, ""))}
            onBlur={commitJump}
            onKeyDown={(event: { key: string }) => {
              if (event.key === "Enter") commitJump();
            }}
            style={{
              width: 48,
              height: 28,
              boxSizing: "border-box",
              textAlign: "center",
              border: `1px solid ${theme.stroke.primary}`,
              borderRadius: theme.radius.sm,
              background: theme.bg.editor,
              color: theme.text.primary,
              fontSize: 13,
            }}
          />
          <Text size="small">页</Text>
        </span>
      )) : null}
    </div>
  );
}

function SectionList<T>(props: {
  title: string;
  wide?: boolean;
  fields: QueryField[];
  rows: T[];
  match: (row: T, values: Record<string, string>) => boolean;
  empty: string;
  idleEmpty?: string;
  infinite?: boolean;
  syncFold?: boolean;
  openFold?: boolean;
  dockQuery?: boolean;
  search?: boolean;
  extra?: Kids;
  columns?: { headers: string[]; align?: Array<"left" | "right" | "center" | undefined>; cells: (row: T) => Kids[] };
  render: (row: T) => Kids;
}) {
  const [values, setValues] = useState<Record<string, string>>(() => blankQuery(props.fields));
  const [queryOpen, setQueryOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useCanvasState("page-size", 10);
  const filtered = props.rows.filter((row) => props.match(row, values));
  const view = takePage(filtered, page, props.infinite, pageSize);
  const blank = queryActive(props.fields, values) ? props.empty : (props.rows.length === 0 ? (props.idleEmpty ?? props.empty) : props.empty);
  const form = <QueryForm wide={Boolean(props.wide)} syncFold={props.syncFold} openFold={props.openFold} fields={props.fields} onApply={(next) => { setValues(next); setPage(1); }} />;
  const query = props.search === false ? null : (props.dockQuery ? <QueryDock open={queryOpen} onToggle={() => setQueryOpen((open) => !open)}>{form}</QueryDock> : form);
  return (
    <Stack gap={8}>
      <Row gap={12} align="center" wrap>
        <Text weight="semibold">{props.title}</Text>
        {props.extra}
      </Row>
      {query}
      {filtered.length === 0 ? <Text size="small" tone="secondary">{blank}</Text> : null}
      {!props.infinite && props.columns && view.length > 0 ? (
        <Table headers={props.columns.headers} columnAlign={props.columns.align} rows={view.map((row) => props.columns?.cells(row) ?? [])} striped />
      ) : view.map((row) => props.render(row))}
      <Pager page={page} total={filtered.length} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} infinite={props.infinite} />
    </Stack>
  );
}

function SectionTitle(props: { title: string; action?: Kids }) {
  return (
    <Row justify="space-between" align="center" gap={8} style={{ flexWrap: "nowrap" }}>
      <Text as="span" weight="semibold">{props.title}</Text>
      {props.action}
    </Row>
  );
}

function FoldList<T>(props: {
  title: string;
  rows: T[];
  empty: string;
  wide?: boolean;
  fold?: boolean;
  step?: number;
  stepBack?: boolean;
  action?: Kids;
  columns?: { headers: string[]; align?: Array<"left" | "right" | "center" | undefined>; cells: (row: T) => Kids[] };
  render: (row: T) => Kids;
}) {
  const theme = useHostTheme();
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(props.step ?? props.rows.length);
  const folding = props.fold !== false;
  const preview = folding && props.rows.length > 5 ? 3 : props.rows.length;
  const head = props.rows.slice(0, preview);
  const rest = props.rows.slice(preview);
  const asTable = Boolean(props.wide && props.columns);
  const heading = props.title
    ? (props.action ? <SectionTitle title={props.title} action={props.action} /> : <Text weight="semibold">{props.title}</Text>)
    : null;
  const block = (rows: T[]) => {
    if (asTable && props.columns) {
      return (
        <Table
          headers={props.columns.headers}
          columnAlign={props.columns.align}
          rows={rows.map((row) => props.columns?.cells(row) ?? [])}
          striped
        />
      );
    }
    return rows.map((row) => props.render(row));
  };
  const fold = (label: string) => (
    <button
      type="button"
      onClick={() => setOpen((value) => !value)}
      style={{
        display: "block",
        width: "100%",
        margin: 0,
        padding: "4px 0",
        border: "none",
        background: "transparent",
        cursor: "pointer",
        textAlign: "center",
        color: theme.text.link,
        font: "inherit",
        fontSize: 13,
      }}
    >
      {label}
    </button>
  );
  if (props.step && props.step > 0) {
    const count = Math.min(shown, props.rows.length);
    const more = count < props.rows.length;
    const expanded = count > props.step;
    const linkStyle = {
      margin: 0,
      padding: "4px 0",
      border: "none",
      background: "transparent",
      cursor: "pointer",
      color: theme.text.link,
      font: "inherit",
      fontSize: 13,
    };
    const moreButton = (
      <button type="button" onClick={() => setShown((value) => value + (props.step ?? 0))} style={linkStyle}>
        {`查看更多${props.title}`}
      </button>
    );
    const collapseButton = (
      <button
        type="button"
        onClick={() => setShown((value) => (props.stepBack ? Math.max(props.step ?? 0, value - (props.step ?? 0)) : (props.step ?? 0)))}
        style={linkStyle}
      >
        {`收起更多${props.title}`}
      </button>
    );
    return (
      <Stack gap={8}>
        {heading}
        {props.rows.length === 0 ? <Text size="small" tone="secondary">{props.empty}</Text> : block(props.rows.slice(0, count))}
        {expanded && more ? (
          <Row justify="center" align="center" gap={16} style={{ flexWrap: "nowrap" }}>
            {collapseButton}
            {moreButton}
          </Row>
        ) : more ? (
          <Row justify="center">{moreButton}</Row>
        ) : expanded ? (
          <Row justify="center">{collapseButton}</Row>
        ) : null}
      </Stack>
    );
  }
  return (
    <Stack gap={8}>
      {heading}
      {props.rows.length === 0 ? <Text size="small" tone="secondary">{props.empty}</Text> : block(head)}
      {rest.length === 0 ? null : open ? (
        <Stack gap={8}>
          {fold(`收起更多${props.title}`)}
          {block(rest)}
          {rest.length >= 5 ? fold(`收起更多${props.title}`) : null}
        </Stack>
      ) : fold(`查看更多${props.title}`)}
    </Stack>
  );
}

function RecordCard(props: { name: Kids; status?: string; statusActive?: boolean; marks?: { label: string; active?: boolean }[]; trail?: string; aside?: Kids; date?: string; children?: Kids; action?: Kids; line?: boolean; onClick?: () => void }) {
  const theme = useHostTheme();
  return (
    <div
      onClick={props.onClick}
      style={{
        padding: "8px 0",
        borderBottom: props.line === false ? "none" : `1px solid ${theme.stroke.tertiary}`,
        cursor: props.onClick ? "pointer" : undefined,
      }}
    >
      <Stack gap={4}>
        <Row justify="space-between" align="center" gap={8}>
          <Row gap={6} align="center" wrap style={{ flex: 1, minWidth: 0 }}>
            {typeof props.name === "string" ? <Text as="span" weight="semibold">{props.name}</Text> : props.name}
            {props.status ? <Pill size="sm" active={props.statusActive}>{props.status}</Pill> : null}
            {props.marks?.map((mark) => <Pill key={mark.label} size="sm" active={mark.active}>{mark.label}</Pill>)}
            {props.trail ? <Text as="span" size="small" tone="secondary">{props.trail}</Text> : null}
            {props.aside}
          </Row>
          {props.date ? <Text size="small" tone="secondary" style={{ whiteSpace: "nowrap", flexShrink: 0 }}>{props.date}</Text> : null}
        </Row>
        {props.children}
        {props.action ? <Row gap={6} justify="end" wrap>{props.action}</Row> : null}
      </Stack>
    </div>
  );
}

function SwipeAction(props: { label?: string; onAction?: () => void; actions?: { label: string; onAction: () => void }[]; children: Kids }) {
  const theme = useHostTheme();
  const actions = props.actions ?? (props.label && props.onAction ? [{ label: props.label, onAction: props.onAction }] : []);
  const actionWidth = 72;
  const width = actionWidth * Math.max(1, actions.length);
  const [open, setOpen] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);
  const origin = useRef<{ x: number; y: number; locked: boolean } | null>(null);
  const suppress = useRef(false);
  const base = open ? -width : 0;
  const shift = drag ?? base;
  const finish = (clientX: number) => {
    const start = origin.current;
    origin.current = null;
    if (!start?.locked) {
      setDrag(null);
      return;
    }
    suppress.current = true;
    setDrag(null);
    setOpen(base + (clientX - start.x) < -width / 2);
  };
  return (
    <div style={{ position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, right: 0, bottom: 0, width, display: "flex" }}>
        {actions.map((action, index) => {
          const last = index === actions.length - 1;
          return (
            <button
              key={action.label}
              type="button"
              onClick={action.onAction}
              style={{
                flex: "0 0 auto",
                width: actionWidth,
                margin: 0,
                padding: 0,
                border: "none",
                background: last ? theme.accent.primary : theme.fill.tertiary,
                color: last ? theme.bg.editor : theme.text.primary,
                cursor: "pointer",
                font: "inherit",
                fontSize: 13,
              }}
            >
              {action.label}
            </button>
          );
        })}
      </div>
      <div
        onPointerDown={(event: { clientX: number; clientY: number }) => {
          origin.current = { x: event.clientX, y: event.clientY, locked: false };
        }}
        onPointerMove={(event: { clientX: number; clientY: number; pointerId: number; currentTarget: { setPointerCapture: (id: number) => void } }) => {
          const start = origin.current;
          if (!start) return;
          const dx = event.clientX - start.x;
          const dy = event.clientY - start.y;
          if (!start.locked) {
            if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
            if (Math.abs(dy) > Math.abs(dx)) {
              origin.current = null;
              return;
            }
            start.locked = true;
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          setDrag(Math.min(0, Math.max(-width, base + dx)));
        }}
        onPointerUp={(event: { clientX: number }) => finish(event.clientX)}
        onPointerCancel={() => {
          origin.current = null;
          setDrag(null);
        }}
        onClickCapture={(event: { preventDefault: () => void; stopPropagation: () => void }) => {
          if (suppress.current) {
            suppress.current = false;
            event.preventDefault();
            event.stopPropagation();
            return;
          }
          if (!open) return;
          event.preventDefault();
          event.stopPropagation();
          setOpen(false);
        }}
        style={{
          transform: `translateX(${shift}px)`,
          transition: drag === null ? "transform 160ms ease" : "none",
          background: theme.bg.editor,
          touchAction: "pan-y",
        }}
      >
        {props.children}
      </div>
    </div>
  );
}

function Hit(props: { onClick: () => void; children: Kids; line?: boolean }) {
  const theme = useHostTheme();
  return (
    <button
      onClick={props.onClick}
      style={{
        display: "block",
        width: "100%",
        textAlign: "left",
        background: "transparent",
        border: "none",
        borderBottom: props.line === false ? "none" : `1px solid ${theme.stroke.tertiary}`,
        padding: "10px 0",
        cursor: "pointer",
        color: "inherit",
        font: "inherit",
      }}
    >
      <Stack gap={2}>{props.children}</Stack>
    </button>
  );
}

function Reveal(props: { mask: string; full: string }) {
  const [open, setOpen] = useState(false);
  if (!props.full) return <Text size="small" tone="tertiary">未填写</Text>;
  return (
    <Button variant="ghost" onClick={() => setOpen((v) => !v)}>
      {open ? props.full : props.mask}
    </Button>
  );
}

function ProgressSlides(props: { count: number }) {
  const theme = useHostTheme();
  const [index, setIndex] = useState(0);
  if (props.count <= 0) return null;
  const shift = props.count === 0 ? 0 : (index * 100) / props.count;
  return (
    <Stack gap={4}>
      <div style={{ overflow: "hidden", borderRadius: theme.radius.sm }}>
        <div
          style={{
            display: "flex",
            width: `${props.count * 100}%`,
            transform: `translateX(-${shift}%)`,
          }}
        >
          {Array.from({ length: props.count }, (_, imageIndex) => (
            <div
              key={imageIndex}
              style={{
                width: `${100 / props.count}%`,
                height: 72,
                flexShrink: 0,
                background: theme.fill.tertiary,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text size="small" tone="tertiary">图片</Text>
            </div>
          ))}
        </div>
      </div>
      {props.count > 1 ? (
        <Row justify="end" align="center" gap={8}>
          <Text size="small" tone="tertiary">{index + 1}/{props.count}</Text>
          <Button variant="ghost" onClick={() => setIndex((current) => (current + 1) % props.count)}>下一张</Button>
        </Row>
      ) : null}
    </Stack>
  );
}

function ProgressCard(props: {
  update: { no: string; date: string; title: string; body: string; images: number };
  onEdit?: () => void;
  onDelete?: () => void;
  sideBySide?: boolean;
  showNo?: boolean;
}) {
  const theme = useHostTheme();
  return (
    <div
      style={{
        flex: props.sideBySide ? "1 1 200px" : undefined,
        maxWidth: props.sideBySide ? 240 : undefined,
        width: props.sideBySide ? undefined : "100%",
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        gap: 6,
        padding: 12,
        border: `1px solid ${theme.stroke.tertiary}`,
        borderRadius: theme.radius.md,
        boxSizing: "border-box",
      }}
    >
      <Row justify="space-between" align="center" gap={8} style={{ flexWrap: "nowrap" }}>
        <Text as="span" weight="semibold" style={{ minWidth: 0 }}>{props.update.title}</Text>
        <Text as="span" size="small" tone="secondary" style={{ whiteSpace: "nowrap", flexShrink: 0 }}>{props.update.date}</Text>
      </Row>
      {props.showNo === false ? null : <Text size="small" tone="tertiary">{props.update.no}</Text>}
      <Text size="small">{props.update.body}</Text>
      <ProgressSlides count={props.update.images} />
      {props.onEdit && props.onDelete ? (
        <Row gap={6} justify="end" style={{ marginTop: "auto" }}>
          <Button variant="ghost" onClick={props.onEdit}>编辑</Button>
          <Button variant="ghost" onClick={props.onDelete}>删除</Button>
        </Row>
      ) : null}
    </div>
  );
}

function Cover() {
  const theme = useHostTheme();
  return (
    <div
      style={{
        height: 92,
        background: theme.fill.tertiary,
        borderRadius: theme.radius.md,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text size="small" tone="tertiary">封面</Text>
    </div>
  );
}

function Mono(props: { children: string }) {
  const theme = useHostTheme();
  return (
    <pre
      style={{
        margin: 0,
        whiteSpace: "pre-wrap",
        fontSize: 12,
        lineHeight: "18px",
        color: theme.text.secondary,
        background: theme.fill.tertiary,
        padding: 8,
        borderRadius: theme.radius.sm,
      }}
    >
      {props.children}
    </pre>
  );
}

function Notice(props: { text: string }) {
  if (!props.text) return null;
  return <Callout tone="info">{props.text}</Callout>;
}

function Phone(props: { tab: Tab; onTab: (tab: Tab) => void; children: Kids; dialog?: Kids; stretch?: boolean; pin?: boolean }) {
  const theme = useHostTheme();
  const tabs: Tab[] = ["项目", "商店", "善款", "我的"];
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        maxWidth: 360,
        height: 720,
        display: "flex",
        flexDirection: "column",
        border: `1px solid ${theme.stroke.primary}`,
        borderRadius: theme.radius.xl,
        background: theme.bg.editor,
        overflow: "hidden",
        minWidth: 0,
      }}
    >
      <div
        className="glimmer-fit"
        style={{
          flex: 1,
          overflowX: "hidden",
          overflowY: props.pin ? "hidden" : "auto",
          padding: "12px 14px",
          display: props.stretch ? "flex" : undefined,
          flexDirection: props.stretch ? "column" : undefined,
          minHeight: props.stretch ? 0 : undefined,
          minWidth: 0,
          maxWidth: "100%",
        }}
      >
        {props.stretch ? props.children : <Stack gap={10}>{props.children}</Stack>}
      </div>
      <div style={{ display: "flex", borderTop: `1px solid ${theme.stroke.primary}` }}>
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => props.onTab(tab)}
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              borderTop: props.tab === tab ? `2px solid ${theme.accent.primary}` : "2px solid transparent",
              color: props.tab === tab ? theme.accent.primary : theme.text.secondary,
              padding: "10px 0 12px",
              cursor: "pointer",
              fontSize: 13,
            }}
          >
            {tab}
          </button>
        ))}
      </div>
      {props.dialog}
    </div>
  );
}

function UserFrame(props: { wide: boolean; tab: Tab; onTab: (tab: Tab) => void; children: Kids; dialog?: Kids; stretch?: boolean; pin?: boolean }) {
  const theme = useHostTheme();
  if (!props.wide) {
    return (
      <Phone tab={props.tab} onTab={props.onTab} dialog={props.dialog} stretch={props.stretch} pin={props.pin}>
        {props.children}
      </Phone>
    );
  }
  const tabs: Tab[] = ["项目", "商店", "善款", "我的"];
  return (
    <div
      style={{
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,
        minHeight: 720,
        display: "flex",
        border: `1px solid ${theme.stroke.primary}`,
        borderRadius: theme.radius.lg,
        background: theme.bg.editor,
        overflow: "hidden",
        position: "relative",
      }}
    >
      <div style={{ width: 132, flexShrink: 0, background: theme.bg.chrome, borderRight: `1px solid ${theme.stroke.tertiary}`, padding: 12 }}>
        <Stack gap={4}>
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => props.onTab(tab)}
              style={{
                textAlign: "left",
                background: props.tab === tab ? theme.fill.tertiary : "transparent",
                color: props.tab === tab ? theme.text.primary : theme.text.secondary,
                border: "none",
                borderLeft: props.tab === tab ? `2px solid ${theme.accent.primary}` : "2px solid transparent",
                padding: "6px 8px",
                cursor: "pointer",
                fontSize: 13,
              }}
            >
              {tab}
            </button>
          ))}
        </Stack>
      </div>
      <div
        className="glimmer-fit"
        style={{
          flex: 1,
          minWidth: 0,
          maxWidth: "100%",
          height: 720,
          overflowX: "hidden",
          overflowY: "auto",
          padding: 16,
          display: props.stretch ? "flex" : undefined,
          flexDirection: props.stretch ? "column" : undefined,
        }}
      >
        {props.stretch ? props.children : <Stack gap={12}>{props.children}</Stack>}
      </div>
      {props.dialog}
    </div>
  );
}

function AdminLine(props: { children: Kids; action?: Kids }) {
  const theme = useHostTheme();
  return (
    <div style={{ padding: "8px 0", borderBottom: `1px solid ${theme.stroke.tertiary}` }}>
      <Row justify="space-between" align="center" gap={8}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Stack gap={2}>{props.children}</Stack>
        </div>
        {props.action}
      </Row>
    </div>
  );
}

function AdminFrame(props: { screen: ScreenId; ctx: Ctx; children: Kids; dialog?: Kids }) {
  const theme = useHostTheme();
  const [moreOpen, setMoreOpen] = useState(false);
  const items: { id: ScreenId; label: string; on: boolean }[] = [
    {
      id: "a-projects",
      label: "项目",
      on: ["a-projects", "a-project-new", "a-project", "a-project-edit", "a-add-person", "a-expense", "a-expense-edit", "a-progress", "a-progress-edit", "a-pick-gift"].includes(props.screen),
    },
    {
      id: "a-gifts",
      label: "善款",
      on: ["a-gifts", "a-void"].includes(props.screen),
    },
    { id: "a-goods", label: "商品", on: props.screen === "a-goods" },
    { id: "a-people", label: "受益人", on: ["a-people", "a-person-new", "a-person"].includes(props.screen) },
    { id: "a-voided", label: "作废善款列表", on: props.screen === "a-voided" },
    { id: "a-admins", label: "账号", on: props.screen === "a-admins" },
  ];
  const primary = items.filter((item) => item.id === "a-projects" || item.id === "a-gifts" || item.id === "a-people");
  const more = items.filter((item) => item.id === "a-goods" || item.id === "a-voided" || item.id === "a-admins");
  const moreOn = more.some((item) => item.on);
  const pinQuery = !props.ctx.adminWide && (props.screen === "a-projects" || props.screen === "a-project-new" || props.screen === "a-gifts" || props.screen === "a-goods" || props.screen === "a-people" || props.screen === "a-voided" || props.screen === "a-admins");
  const go = (id: ScreenId) => {
    setMoreOpen(false);
    if (id === "a-gifts") props.ctx.setGiftFilter("全部");
    if (id === "a-projects") props.ctx.setProjectFilter("全部");
    props.ctx.open(id);
  };
  if (!props.ctx.adminWide) {
    return (
      <div
        style={{
          width: "100%",
          maxWidth: 360,
          height: 720,
          display: "flex",
          flexDirection: "column",
          border: `1px solid ${theme.stroke.primary}`,
          borderRadius: theme.radius.xl,
          background: theme.bg.editor,
          overflow: "hidden",
          minWidth: 0,
          position: "relative",
        }}
      >
        <div
          className="glimmer-fit"
          style={{
            flex: 1,
            overflowX: "hidden",
            overflowY: pinQuery ? "hidden" : "auto",
            padding: "12px 14px",
            minWidth: 0,
            maxWidth: "100%",
            display: pinQuery ? "flex" : undefined,
            flexDirection: pinQuery ? "column" : undefined,
            minHeight: pinQuery ? 0 : undefined,
          }}
        >
          {pinQuery ? props.children : <Stack gap={10}>{props.children}</Stack>}
        </div>
        <div style={{ borderTop: `1px solid ${theme.stroke.primary}`, background: theme.bg.editor }}>
          {moreOpen ? (
            <Stack gap={0}>
              {more.map((item) => (
                <button
                  key={item.id}
                  onClick={() => go(item.id)}
                  style={{
                    textAlign: "left",
                    background: item.on ? theme.fill.tertiary : "transparent",
                    color: item.on ? theme.text.primary : theme.text.secondary,
                    border: "none",
                    borderBottom: `1px solid ${theme.stroke.tertiary}`,
                    padding: "10px 14px",
                    cursor: "pointer",
                    fontSize: 13,
                  }}
                >
                  {item.label}
                </button>
              ))}
            </Stack>
          ) : null}
          <div style={{ display: "flex" }}>
            {primary.map((item) => (
              <button
                key={item.id}
                onClick={() => go(item.id)}
                style={{
                  flex: 1,
                  background: "transparent",
                  border: "none",
                  borderTop: item.on ? `2px solid ${theme.accent.primary}` : "2px solid transparent",
                  color: item.on ? theme.accent.primary : theme.text.secondary,
                  padding: "10px 0 12px",
                  cursor: "pointer",
                  fontSize: 13,
                }}
              >
                {item.label}
              </button>
            ))}
            <button
              onClick={() => setMoreOpen((open) => !open)}
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                borderTop: moreOn || moreOpen ? `2px solid ${theme.accent.primary}` : "2px solid transparent",
                color: moreOn || moreOpen ? theme.accent.primary : theme.text.secondary,
                padding: "10px 0 12px",
                cursor: "pointer",
                fontSize: 13,
              }}
            >
              其他
            </button>
          </div>
        </div>
        {props.dialog}
      </div>
    );
  }
  return (
    <div
      style={{
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,
        minHeight: 720,
        display: "flex",
        flexDirection: "column",
        border: `1px solid ${theme.stroke.primary}`,
        borderRadius: theme.radius.lg,
        background: theme.bg.editor,
        overflow: "hidden",
        position: "relative",
      }}
    >
      <div style={{ display: "flex", flex: 1, minHeight: 0, minWidth: 0 }}>
      <div style={{ width: 132, flexShrink: 0, background: theme.bg.chrome, borderRight: `1px solid ${theme.stroke.tertiary}`, padding: 12 }}>
        <Stack gap={4}>
            {items.map((item) => (
              <button
                key={item.id}
                onClick={() => go(item.id)}
                style={{
                  textAlign: "left",
                  background: item.on ? theme.fill.tertiary : "transparent",
                  color: item.on ? theme.text.primary : theme.text.secondary,
                  border: "none",
                  borderLeft: item.on ? `2px solid ${theme.accent.primary}` : "2px solid transparent",
                  padding: "6px 8px",
                  cursor: "pointer",
                  fontSize: 13,
                }}
              >
                {item.label}
              </button>
            ))}
        </Stack>
      </div>
      <div className="glimmer-fit" style={{ flex: 1, minWidth: 0, maxWidth: "100%", maxHeight: 680, overflowX: "hidden", overflowY: "auto", padding: 16 }}>
        <Stack gap={12}>{props.children}</Stack>
      </div>
      </div>
      {props.dialog}
    </div>
  );
}

function PublicGiftLine(props: { g: Gift; ctx: Ctx; linkProject: boolean; backTo?: ScreenId }) {
  const [gone] = useCanvasState<string[]>("gone-projects", []);
  const projectId = giftProjectId(props.g.projectId, gone);
  const project = projectId ? projectById(projectId) : undefined;
  return (
    <RecordCard
      name={publicName(props.g)}
      marks={isMyGift(props.ctx, props.g) ? [{ label: "我捐的", active: true }] : undefined}
      date={props.g.date}
    >
      <Text size="small" tone="secondary">{yuan(props.g.amount)} · {productName(props.g)}</Text>
      {props.linkProject ? (
        project ? (
          <CellLink onClick={() => props.ctx.showUserProject(project.id, props.backTo ?? "u-gifts")}>{project.name}</CellLink>
        ) : (
          <Text size="small" tone="tertiary">待分配到具体项目</Text>
        )
      ) : null}
    </RecordCard>
  );
}

function ProjectLines(props: { p: Project; admin?: boolean; spread?: boolean }) {
  const p = props.p;
  return (
    <>
      <Row justify="space-between" align="center" gap={8}>
        <Stack gap={0} style={{ flex: 1, minWidth: 0 }}>
          <Row gap={6} align="center" wrap>
            <Text weight="semibold">{p.name}</Text>
            <Pill size="sm" active={p.status === "进行中"}>{p.status}</Pill>
            {props.admin && isOver(p) ? <Pill size="sm" active>超支</Pill> : null}
          </Row>
          {props.admin ? <Text size="small" tone="tertiary">{p.no}</Text> : null}
        </Stack>
        <Text size="small" tone="secondary" style={{ whiteSpace: "nowrap", flexShrink: 0 }}>{p.start}</Text>
      </Row>
      {props.admin && !props.spread ? (
        <Text size="small" tone="secondary">{`分配的善款 ${yuan(p.income)} · 项目支出 ${yuan(p.expense)} · 结余 ${yuan(balanceOf(p))}`}</Text>
      ) : (
        <AmountLine project={p} hideBalance={!props.admin} incomeLabel={props.admin ? "分配的善款" : "已分配善款"} />
      )}
      <Text size="small" tone="secondary">{p.people} 名受助人</Text>
    </>
  );
}

function CellLink(props: { onClick: () => void; children: string }) {
  const theme = useHostTheme();
  return (
    <button
      type="button"
      onClick={props.onClick}
      style={{
        margin: 0,
        padding: 0,
        border: "none",
        background: "transparent",
        cursor: "pointer",
        color: theme.text.link,
        font: "inherit",
        textAlign: "left",
      }}
    >
      {props.children}
    </button>
  );
}

function UserProjects(props: { ctx: Ctx }) {
  const wide = props.ctx.adminWide;
  const fields: QueryField[] = wide
    ? [
      { id: "name", label: "项目名称", kind: "name", placeholder: "项目名称" },
      { id: "status", label: "状态", kind: "category", options: ["全部", "进行中", "已完成", "已关闭"] },
    ]
    : [
      { id: "name", label: "项目名称", kind: "name", placeholder: "项目名称" },
      { id: "status", label: "状态", kind: "category", choices: "radio", options: ["全部", "进行中", "已完成", "已关闭"] },
    ];
  const [query, setQuery] = useState<Record<string, string>>(() => blankQuery(fields));
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useCanvasState("page-size", 10);
  const [gone] = useCanvasState<string[]>("gone-projects", []);
  const status = query.status ?? "全部";
  const filtered = withoutGone(gone).filter((project) => (status === "全部" || project.status === status) && hasText(project.name, queryText(query, "name")))
    .slice()
    .sort((a, b) => b.start.localeCompare(a.start));
  const rows = takePage(filtered, page, !wide, pageSize);
  const [queryOpen, setQueryOpen] = useState(false);
  const queryForm = <QueryForm key={wide ? "desk" : "phone"} wide={wide} fields={fields} onApply={(next) => { setQuery(next); setPage(1); }} />;
  if (wide) {
    return (
      <Stack gap={10}>
        {queryForm}
        {filtered.length === 0 ? <Text tone="secondary">没有符合条件的项目。</Text> : null}
        <Table
          headers={["名称", "状态", "开始日期", "已分配善款", "项目支出", "受助人"]}
          columnAlign={["left", "left", "left", "right", "right", "right"]}
          rows={rows.map((project) => [
            <CellLink key={project.id} onClick={() => props.ctx.showUserProject(project.id, "u-projects")}>{project.name}</CellLink>,
            project.status,
            project.start,
            yuan(project.income),
            yuan(project.expense),
            `${project.people} 名`,
          ])}
          striped
        />
        <Pager page={page} total={filtered.length} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} />
      </Stack>
    );
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
      <div className="glimmer-fit" style={{ flex: 1, minHeight: 0, overflowX: "hidden", overflowY: "auto" }}>
        <Stack gap={10}>
          {filtered.length === 0 ? <Text tone="secondary">没有符合条件的项目。</Text> : null}
          {rows.map((project) => (
            <Hit key={project.id} onClick={() => props.ctx.showUserProject(project.id, "u-projects")}>
              <ProjectLines p={project} />
            </Hit>
          ))}
          <Pager page={page} total={filtered.length} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} infinite />
        </Stack>
      </div>
      <QueryDock open={queryOpen} onToggle={() => setQueryOpen((open) => !open)}>
        <QueryForm wide={false} fields={fields} onApply={(next) => { setQuery(next); setPage(1); }} />
      </QueryDock>
    </div>
  );
}

function UserProject(props: { ctx: Ctx }) {
  const wide = props.ctx.adminWide;
  const project = projectById(props.ctx.projectId) ?? PROJECTS[1];
  const gifts = keptGifts(props.ctx.goneGifts).filter((g) => g.projectId === project.id).sort((a, b) => b.date.localeCompare(a.date));
  const expenses = EXPENSES.filter((e) => e.projectId === project.id && !props.ctx.goneExpenses.includes(e.no)).sort((a, b) => b.date.localeCompare(a.date));
  const updates = UPDATES.filter((u) => u.projectId === project.id).sort((a, b) => b.date.localeCompare(a.date));
  const back = props.ctx.returnTo.startsWith("u-") ? props.ctx.returnTo : "u-projects";
  return (
    <Stack gap={10}>
      <Button variant="ghost" onClick={() => props.ctx.open(back)}>返回</Button>
      <Row gap={6} align="center" wrap>
        <Text weight="semibold">{project.name}</Text>
        <Pill size="sm" active={project.status === "进行中"}>{project.status}</Pill>
      </Row>
      {project.cover ? <Cover /> : null}
      <Text size="small">{project.summary}</Text>
      <Row gap={6} align="center" wrap>
        <Text as="span" size="small" tone="secondary">开始于 {project.start} · {project.people} 名受助人</Text>
        {seesProject(props.ctx, project) ? <Pill size="sm" active>有我</Pill> : null}
      </Row>
      <AmountLine project={project} hideBalance />
      <Divider />
      {wide ? (
        <Stack gap={8}>
          <SectionTitle title="近况" />
          {updates.length === 0 ? <Text size="small" tone="secondary">暂无近况。</Text> : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, minWidth: 0 }}>
              {updates.map((update) => (
                <ProgressCard key={update.no} update={update} showNo={false} sideBySide />
              ))}
            </div>
          )}
        </Stack>
      ) : (
        <FoldList
          title="近况"
          rows={updates}
          empty="暂无近况。"
          step={2}
          render={(update) => (
            <ProgressCard key={update.no} update={update} showNo={false} />
          )}
        />
      )}
      <Divider />
      <FoldList
        title="善款"
        wide={wide}
        fold={!wide}
        step={wide ? 10 : 5}
        stepBack={wide}
        rows={gifts}
        empty="帮助来源待补充。"
        columns={wide ? {
          headers: ["称呼", "支付日期", "金额", "商品"],
          align: ["left", "left", "right", "left"],
          cells: (gift) => [
            isMyGift(props.ctx, gift) ? `${publicName(gift)} · 我捐的` : publicName(gift),
            gift.date,
            yuan(gift.amount),
            productName(gift),
          ],
        } : undefined}
        render={(gift) => <PublicGiftLine key={gift.id} g={gift} ctx={props.ctx} linkProject={false} />}
      />
      <Divider />
      <FoldList
        title="善款用途"
        wide={wide}
        fold={!wide}
        step={wide ? 10 : 5}
        stepBack={wide}
        rows={expenses}
        empty="暂无善款用途。"
        columns={wide ? {
          headers: ["类别", "日期", "金额", "说明"],
          align: ["left", "left", "right", "left"],
          cells: (expense) => [expense.cat, expense.date, yuan(expense.amount), expense.note],
        } : undefined}
        render={(expense) => (
          <RecordCard key={expense.no} name={expense.cat} date={expense.date}>
            <Text size="small" tone="secondary">{yuan(expense.amount)} · {expense.note}</Text>
          </RecordCard>
        )}
      />
    </Stack>
  );
}

function UserGifts(props: { ctx: Ctx }) {
  const wide = props.ctx.adminWide;
  const fields: QueryField[] = wide
    ? [
      { id: "bind", label: "分配项目", kind: "category", options: ["全部", "已分配", "待分配"] },
      { id: "from", label: "捐款日期起", kind: "name", placeholder: "YYYY-MM-DD" },
      { id: "to", label: "捐款日期止", kind: "name", placeholder: "YYYY-MM-DD" },
    ]
    : [
      { id: "bind", label: "分配项目", kind: "category", choices: "radio", options: ["全部", "已分配", "待分配"] },
      { id: "from", label: "捐款日期起", kind: "time", placeholder: "YYYY-MM-DD" },
      { id: "to", label: "捐款日期止", kind: "time", placeholder: "YYYY-MM-DD" },
    ];
  const [query, setQuery] = useState<Record<string, string>>(() => blankQuery(fields));
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useCanvasState("page-size", 10);
  const [queryOpen, setQueryOpen] = useState(false);
  const [gone] = useCanvasState<string[]>("gone-projects", []);
  const bind = query.bind ?? "全部";
  const filtered = keptGifts(props.ctx.goneGifts)
    .filter((gift) => {
      const onProject = Boolean(giftProjectId(gift.projectId, gone));
      if (bind === "已分配") return onProject;
      if (bind === "待分配") return !onProject;
      return true;
    })
    .filter((gift) => inDates(gift.date, queryText(query, "from"), queryText(query, "to")))
    .sort((a, b) => b.date.localeCompare(a.date));
  const rows = takePage(filtered, page, !wide, pageSize);
  const queryForm = <QueryForm key={wide ? "desk" : "phone"} wide={wide} syncFold={!wide} fields={fields} onApply={(next) => { setQuery(next); setPage(1); }} />;
  if (wide) {
    return (
      <Stack gap={10}>
        {queryForm}
        {filtered.length === 0 ? <Text tone="secondary">没有符合条件的捐款记录。</Text> : null}
        <Table
          headers={["捐赠人", "金额", "商品", "支付日期", "项目"]}
          columnAlign={["left", "right", "left", "left", "left"]}
          rows={rows.map((gift) => {
            const projectId = giftProjectId(gift.projectId, gone);
            const project = projectId ? projectById(projectId) : undefined;
            return [
              publicName(gift),
              yuan(gift.amount),
              productName(gift),
              gift.date,
              project ? <CellLink key={gift.id} onClick={() => props.ctx.showUserProject(project.id, "u-gifts")}>{project.name}</CellLink> : "待分配到具体项目",
            ];
          })}
          striped
        />
        <Pager page={page} total={filtered.length} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} />
      </Stack>
    );
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
      <div className="glimmer-fit" style={{ flex: 1, minHeight: 0, overflowX: "hidden", overflowY: "auto" }}>
        <Stack gap={10}>
          {filtered.length === 0 ? <Text tone="secondary">没有符合条件的捐款记录。</Text> : null}
          {rows.map((gift) => <PublicGiftLine key={gift.id} g={gift} ctx={props.ctx} linkProject />)}
          <Pager page={page} total={filtered.length} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} infinite />
        </Stack>
      </div>
      <QueryDock open={queryOpen} onToggle={() => setQueryOpen((open) => !open)}>
        {queryForm}
      </QueryDock>
    </div>
  );
}

function UserLogin(props: { ctx: Ctx }) {
  const theme = useHostTheme();
  const wide = props.ctx.adminWide;
  const [outside, setOutside] = useState(false);
  const signIn = () => {
    if (props.ctx.persona === "guest") props.ctx.setPersona("member");
    props.ctx.open("u-mine", "微信登录成功。这个账号就是捐赠人。");
  };
  if (!wide && outside) {
    return (
      <Stack gap={10}>
        <Text weight="semibold">请在微信中打开</Text>
        <Text size="small" tone="secondary">移动端只在微信内置浏览器里登录。没有手机号、密码和验证码。</Text>
        <Button variant="ghost" onClick={() => setOutside(false)}>返回</Button>
      </Stack>
    );
  }
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", minHeight: "100%" }}>
      <div style={{ width: "100%", maxWidth: wide ? 360 : undefined, margin: wide ? "0 auto" : undefined }}>
        <Stack gap={10}>
          <Notice text={props.ctx.notice} />
          <Text weight="semibold">{wide ? "微信扫码登录" : "微信登录"}</Text>
          {wide ? (
            <>
              <div style={{ width: 168, height: 168, border: `1px dashed ${theme.stroke.primary}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Text size="small" tone="secondary">微信登录二维码</Text>
              </div>
              <Text size="small" tone="secondary">用微信扫一扫，并在手机上确认。原型用下面的按钮代替这次确认。</Text>
              <Row justify="end"><Button variant="primary" onClick={signIn}>我已在微信确认</Button></Row>
            </>
          ) : (
            <>
              <Text size="small" tone="secondary">将使用当前微信身份登录。桌面请切到「桌面」看扫码。</Text>
              <Row justify="end"><Button variant="primary" onClick={signIn}>微信登录</Button></Row>
              <button type="button" onClick={() => setOutside(true)} style={{ border: "none", background: "transparent", color: theme.text.link, cursor: "pointer", font: "inherit", fontSize: 13 }}>不在微信内打开时</button>
            </>
          )}
        </Stack>
      </div>
    </div>
  );
}

const GOODS = [
  { id: "sp1", no: "SP202610130001", name: "助学书本包", price: 100, summary: "一本学期用书和一套文具。", on: true },
  { id: "sp2", no: "SP202610080001", name: "义诊支持", price: 50, summary: "支持社区义诊一天。", on: true },
  { id: "sp3", no: "SP202610010001", name: "取暖物资", price: 80, summary: "已下架，商店里不出现。", on: false },
];

function UserStore(props: { ctx: Ctx }) {
  const [, setGoodsId] = useCanvasState("goods", "sp1");
  const rows = GOODS.filter((item) => item.on);
  const openGoods = (id: string) => {
    setGoodsId(id);
    props.ctx.open("u-goods");
  };
  if (props.ctx.adminWide) {
    return (
      <Stack gap={10}>
        <Table
          headers={["名称", "单价", "简介"]}
          rows={rows.map((item) => [
            <CellLink key={item.id} onClick={() => openGoods(item.id)}>{item.name}</CellLink>,
            yuan(item.price),
            item.summary,
          ])}
          striped
        />
      </Stack>
    );
  }
  return (
    <Stack gap={10}>
      {rows.map((item) => (
        <Hit key={item.id} onClick={() => openGoods(item.id)}>
          <Row justify="space-between" align="center">
            <Text weight="semibold">{item.name}</Text>
            <Text size="small">{yuan(item.price)}</Text>
          </Row>
          <Text size="small" tone="secondary">{item.summary}</Text>
        </Hit>
      ))}
    </Stack>
  );
}

function UserGoods(props: { ctx: Ctx }) {
  const [goodsId] = useCanvasState("goods", "sp1");
  const [qty, setQty] = useState("1");
  const item = GOODS.find((row) => row.id === goodsId) ?? GOODS[0];
  const count = Math.max(1, Number.parseInt(qty, 10) || 1);
  return (
    <Stack gap={10}>
      <Button variant="ghost" onClick={() => props.ctx.open("u-store")}>返回</Button>
      <Text weight="semibold">{item.name}</Text>
      <Text>{yuan(item.price)}</Text>
      <Text size="small">{item.summary}</Text>
      <Field label="数量">
        <TextInput value={qty} onChange={setQty} placeholder="正整数" />
      </Field>
      <Text size="small" tone="secondary">应付 {yuan(item.price * count)}</Text>
      {props.ctx.persona === "guest" ? (
        <Row justify="end"><Button variant="primary" onClick={() => props.ctx.open("u-login")}>登录后购买</Button></Row>
      ) : (
        <Row justify="end"><Button variant="primary" onClick={() => props.ctx.open("u-pay")}>确认购买</Button></Row>
      )}
    </Stack>
  );
}

function UserPay(props: { ctx: Ctx }) {
  const theme = useHostTheme();
  const wide = props.ctx.adminWide;
  const [goodsId] = useCanvasState("goods", "sp1");
  const item = GOODS.find((row) => row.id === goodsId) ?? GOODS[0];
  return (
    <Stack gap={10}>
      <Button variant="ghost" onClick={() => props.ctx.open("u-goods")}>返回</Button>
      <Text weight="semibold">确认购买</Text>
      <Text size="small">{item.name} · {yuan(item.price)} · 数量 1</Text>
      <Text>应付 {yuan(item.price)}</Text>
      {wide ? (
        <div style={{ width: 168, height: 168, border: `1px dashed ${theme.stroke.primary}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Text size="small" tone="secondary">微信支付二维码</Text>
        </div>
      ) : (
        <Text size="small" tone="secondary">将在微信内拉起微信支付。</Text>
      )}
      <Text size="small" tone="tertiary">原型用「支付成功」代替微信回调。取消则不生成善款。</Text>
      <Row justify="end" gap={8}>
        <Button variant="secondary" onClick={() => props.ctx.open("u-goods", "支付已取消，没有生成善款。")}>取消</Button>
        <Button variant="primary" onClick={() => props.ctx.open("u-mine", `已购买「${item.name}」，生成一笔消费记录。原型不写入新的一行。`)}>支付成功</Button>
      </Row>
    </Stack>
  );
}

function AdminGoods() {
  const [forced, setForced] = useCanvasState<Record<string, boolean>>("goods-on", {});
  const rows = GOODS.map((item) => ({ ...item, on: forced[item.id] ?? item.on }));
  return (
    <Stack gap={10}>
      <Row justify="end"><Button variant="primary">新建商品</Button></Row>
      <Table
        headers={["编号", "名称", "单价", "上架状态", ""]}
        columnAlign={["left", "left", "right", "left", "right"]}
        rows={rows.map((item) => [
          item.no,
          item.name,
          yuan(item.price),
          item.on ? "在售" : "已下架",
          <Button key={item.id} variant="secondary" onClick={() => setForced((prev) => ({ ...prev, [item.id]: !item.on }))}>{item.on ? "下架" : "上架"}</Button>,
        ])}
        striped
      />
      <Text size="small" tone="tertiary">已下架的商品不出现在商店。已有善款仍保留下单时的商品名称。</Text>
    </Stack>
  );
}

function UserReset(props: { ctx: Ctx; home?: ScreenId }) {
  const home = props.home ?? "u-login";
  const initialPhone = props.ctx.persona === "admin" ? "13800001001" : "13900000000";
  const [phone, setPhone] = useState(initialPhone);
  const [code, setCode] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [passwordHint, setPasswordHint] = useState(props.ctx.passwordHints[initialPhone] ?? "");
  const [hint, setHint] = useState("");
  const [error, setError] = useState("");
  const form = (
    <Stack gap={10}>
      <Button variant="ghost" onClick={() => props.ctx.open(home)}>返回</Button>
      <Text weight="semibold">重置密码</Text>
      <Text size="small" tone="secondary">用短信验证码确认手机号，再设置新密码。验证码 5 分钟内有效。</Text>
      <Field label="手机号">
        <TextInput
          value={phone}
          onChange={(value) => {
            setPhone(value);
            setPasswordHint(props.ctx.passwordHints[value] ?? "");
          }}
          placeholder="11 位手机号"
        />
      </Field>
      <Row gap={8} justify="end">
        <Button variant="secondary" onClick={() => { setError(""); setHint("验证码已发送，5 分钟内有效。"); }}>获取验证码</Button>
      </Row>
      <Field label="验证码">
        <TextInput value={code} onChange={setCode} placeholder="短信验证码" />
      </Field>
      <Field label="新密码">
        <TextInput type="password" value={next} onChange={setNext} placeholder="至少 8 位" />
      </Field>
      <Field label="确认新密码">
        <TextInput type="password" value={again} onChange={setAgain} placeholder="再输入一次" />
      </Field>
      <Stack gap={4}>
        <Row gap={8} align="center">
          <Text size="small" weight="semibold">密码提示</Text>
          <Text size="small" tone="tertiary">非必填</Text>
        </Row>
        <TextInput value={passwordHint} onChange={setPasswordHint} placeholder="方便下次想起密码" />
      </Stack>
      {hint ? <Callout tone="success" title="已发送">{hint}</Callout> : null}
      {error ? <Callout tone="warning" title="未能重置">{error}</Callout> : null}
      <Row gap={8} justify="end">
        <Button
          variant="primary"
          onClick={() => {
            if (next.length < 8) {
              setError("密码至少 8 位。");
              return;
            }
            if (next !== again) {
              setError("两次输入的密码不一致。");
              return;
            }
            props.ctx.setPasswordHint(phone, passwordHint.trim());
            props.ctx.open(home, "密码已重置。请用手机号和新密码登录。");
          }}
        >
          确认重置
        </Button>
      </Row>
    </Stack>
  );
  if (!props.ctx.adminWide) return form;
  return <div style={{ width: "100%", maxWidth: 360, margin: "0 auto" }}>{form}</div>;
}

function UserMine(props: { ctx: Ctx }) {
  const theme = useHostTheme();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useCanvasState("page-size", 10);
  const [benefitOpen, setBenefitOpen] = useCanvasState("mine-benefit-open", false);
  if (props.ctx.persona === "guest") {
    return (
      <Stack gap={8}>
        <Callout tone="info" title="尚未登录">微信登录后，这个账号就是捐赠人。受助人仍要再绑定。</Callout>
        <Row justify="end">
          <Button variant="primary" onClick={() => props.ctx.open("u-login")}>前往登录</Button>
        </Row>
      </Stack>
    );
  }
  const member = props.ctx.persona === "member";
  const mineGifts = member
    ? keptGifts(props.ctx.goneGifts).filter((gift) => gift.platform === "支付宝" && gift.pid === "2088xxxx")
    : [];
  const total = mineGifts.reduce((sum, gift) => sum + gift.amount, 0);
  const assigned = mineGifts.filter((gift) => gift.projectId).reduce((sum, gift) => sum + gift.amount, 0);
  const nick = member ? "张先生" : "周宁";
  return (
    <Stack gap={12}>
      <Notice text={props.ctx.notice} />
      <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", flexWrap: "nowrap", gap: 8, width: "100%" }}>
        {props.ctx.persona === "admin" ? (
          <Button
            variant="secondary"
            style={{ whiteSpace: "nowrap", flex: "0 0 auto", width: "auto" }}
            onClick={() => {
              props.ctx.setProjectFilter("全部");
              props.ctx.open("a-projects");
            }}
          >
            去记账
          </Button>
        ) : null}
        <Text as="span" weight="semibold" style={{ whiteSpace: "nowrap", flex: "0 0 auto", width: "auto" }}>{nick}</Text>
        <Button
          variant="ghost"
          style={{ whiteSpace: "nowrap", flex: "0 0 auto", width: "auto" }}
          onClick={() => {
            props.ctx.setPersona("guest");
            props.ctx.open("u-projects", "已退出。公开的项目和善款仍可查看。");
          }}
        >
          退出
        </Button>
      </div>
      <Text weight="semibold">捐赠资料</Text>
      <Text size="small" tone="secondary">微信昵称 {nick}</Text>
      <Text size="small" tone="secondary">{member ? "不匿名 · 张先生" : "匿名 · 姓名 —"}</Text>
      <Row justify="space-between" align="center">
        <Text size="small" tone="secondary">{member ? "希望用于助学" : "—"}</Text>
        <Button variant="ghost" onClick={() => props.ctx.open("u-edit")}>编辑</Button>
      </Row>
      <Row gap={12} wrap>
        <Stat value={yuan(total)} label="累计捐款" />
        <Stat value={yuan(assigned)} label="已分配项目" />
        <Stat value={yuan(total - assigned)} label="待分配" />
      </Row>
      <Text weight="semibold">我的消费记录</Text>
      {mineGifts.length === 0 ? <Text size="small" tone="secondary">还没有消费记录。</Text> : null}
      {(props.ctx.adminWide ? mineGifts : takePage(mineGifts, page, true, pageSize)).map((gift) => {
        const project = gift.projectId ? projectById(gift.projectId) : undefined;
        return (
          <RecordCard key={gift.id} name={yuan(gift.amount)} date={gift.date}>
            <Text size="small" tone="secondary">{gift.order} · {productName(gift)}</Text>
            {project ? <Text size="small">{project.name}</Text> : <Text size="small" tone="tertiary">待分配到具体项目</Text>}
          </RecordCard>
        );
      })}
      {props.ctx.adminWide ? null : <Pager page={page} total={mineGifts.length} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} infinite />}
      <Divider />
      <Text weight="semibold">我的受助</Text>
      {member && props.ctx.beneficiaryOn ? <BoundBeneficiary wide={props.ctx.adminWide} onRelease={() => props.ctx.setBeneficiaryOn(false)} /> : (
        <>
          <button
            type="button"
            onClick={() => setBenefitOpen((open) => !open)}
            style={{
              display: "block",
              width: "100%",
              margin: 0,
              padding: "4px 0",
              border: "none",
              background: "transparent",
              cursor: "pointer",
              textAlign: "center",
              color: theme.text.link,
              font: "inherit",
              fontSize: 13,
            }}
          >
            {benefitOpen ? "收起绑定受助人" : "绑定受助人"}
          </button>
          {benefitOpen ? <BeneficiaryForm ctx={props.ctx} onBound={() => setBenefitOpen(false)} /> : null}
        </>
      )}
      <IncludedProjects ctx={props.ctx} />
    </Stack>
  );
}

function BoundBeneficiary(props: { wide: boolean; onRelease: () => void }) {
  const person = personById("p1");
  const info = (
    <Row gap={8} align="center" style={{ flexWrap: "nowrap", flex: 1, minWidth: 0 }}>
      <Text as="span" size="small" weight="semibold" style={{ whiteSpace: "nowrap", flex: "0 0 auto" }}>{person.name}</Text>
      <Reveal mask={person.mask} full={person.idNo} />
    </Row>
  );
  if (props.wide) {
    return (
      <Row justify="space-between" align="center" gap={8} style={{ flexWrap: "nowrap" }}>
        {info}
        <Button variant="ghost" style={{ whiteSpace: "nowrap", flex: "0 0 auto", width: "auto" }} onClick={props.onRelease}>解绑</Button>
      </Row>
    );
  }
  return (
    <SwipeAction label="解绑" onAction={props.onRelease}>
      <div style={{ padding: "8px 0" }}>{info}</div>
    </SwipeAction>
  );
}

function BeneficiaryForm(props: { ctx: Ctx; onBound: () => void }) {
  const [name, setName] = useState("");
  const [idNo, setIdNo] = useState("");
  const [error, setError] = useState(false);
  const [dup, setDup] = useState(false);
  const bound = props.ctx.persona === "member" && props.ctx.beneficiaryOn;
  return (
    <Stack gap={8}>
      <Field label="姓名">
        <TextInput value={name} onChange={setName} placeholder="与档案一致" />
      </Field>
      <Field label="唯一 ID" hint="去掉首尾空格后精确匹配。对不上时不说明是哪一项不对。">
        <TextInput value={idNo} onChange={setIdNo} placeholder="推荐身份证号" />
      </Field>
      {error ? <Callout tone="warning">未找到匹配的受助人信息。</Callout> : null}
      {dup ? <Callout tone="info">已经绑定。</Callout> : null}
      <Row justify="end">
        <Button
          variant="primary"
          onClick={() => {
            if (bound) {
              setDup(true);
              setError(false);
              return;
            }
            const ok = name.trim() === "李明" && idNo.trim() === "110101200801011234";
            setDup(false);
            setError(!ok);
            if (!ok) return;
            if (props.ctx.persona === "guest") props.ctx.setPersona("member");
            props.ctx.setBeneficiaryOn(true);
            props.onBound();
          }}
        >
          提交绑定
        </Button>
      </Row>
    </Stack>
  );
}

function IncludedProjects(props: { ctx: Ctx }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useCanvasState("page-size", 10);
  const [gone] = useCanvasState<string[]>("gone-projects", []);
  const show = props.ctx.persona === "member" && props.ctx.beneficiaryOn;
  if (!show) {
    return <Text size="small" tone="secondary">绑定受助人后，这里会列出有我的项目。</Text>;
  }
  const wide = props.ctx.adminWide;
  const list = withoutGone(gone).filter((project) => project.id === "xm1");
  const rows = wide ? list : takePage(list, page, true, pageSize);
  if (wide) {
    return (
      <Stack gap={8}>
        {list.length === 0 ? <Text size="small" tone="secondary">暂时没有「有我」的项目。</Text> : null}
        <Table
          headers={["名称", "状态", "开始日期", "善款", "开销", "受助人"]}
          columnAlign={["left", "left", "left", "right", "right", "right"]}
          rows={rows.map((project) => [
            <CellLink key={`${project.id}-name`} onClick={() => props.ctx.showUserProject(project.id, "u-mine")}>{project.name}</CellLink>,
            project.status,
            project.start,
            yuan(project.income),
            yuan(project.expense),
            `${project.people} 名`,
          ])}
          striped
        />
      </Stack>
    );
  }
  return (
    <Stack gap={8}>
      {list.length === 0 ? <Text size="small" tone="secondary">暂时没有「有我」的项目。</Text> : null}
      {rows.map((project, index, all) => (
        <Hit key={project.id} line={index < all.length - 1} onClick={() => props.ctx.showUserProject(project.id, "u-mine")}>
          <ProjectLines p={project} />
        </Hit>
      ))}
      <Pager page={page} total={list.length} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} infinite />
    </Stack>
  );
}

function UserRecords(props: { ctx: Ctx }) {
  const wide = props.ctx.adminWide;
  const seed = giftById(props.ctx.donationId);
  const fields: QueryField[] = wide
    ? [
      { id: "order", label: "订单编号", kind: "key", placeholder: "订单编号" },
      { id: "bind", label: "分配项目", kind: "category", options: ["全部", "已分配", "待分配"] },
      { id: "from", label: "捐赠日期起", kind: "time", placeholder: "YYYY-MM-DD" },
      { id: "to", label: "捐赠日期止", kind: "time", placeholder: "YYYY-MM-DD" },
    ]
    : [
      { id: "order", label: "订单编号", kind: "key", placeholder: "订单编号" },
      { id: "bind", label: "分配项目", kind: "category", choices: "radio", options: ["全部", "已分配", "待分配"] },
      { id: "from", label: "捐赠日期起", kind: "time", placeholder: "YYYY-MM-DD" },
      { id: "to", label: "捐赠日期止", kind: "time", placeholder: "YYYY-MM-DD" },
    ];
  const [query, setQuery] = useState<Record<string, string>>(() => blankQuery(fields));
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useCanvasState("page-size", 10);
  const [queryOpen, setQueryOpen] = useState(false);
  const [gone] = useCanvasState<string[]>("gone-projects", []);
  const bind = query.bind ?? "全部";
  const order = queryText(query, "order");
  const list = keptGifts(props.ctx.goneGifts)
    .filter((gift) => sameIdentity(gift, seed))
    .filter((gift) => !order || hasText(gift.order, order))
    .filter((gift) => bind === "全部" || (bind === "已分配" ? Boolean(giftProjectId(gift.projectId, gone)) : !giftProjectId(gift.projectId, gone)))
    .filter((gift) => inDates(gift.date, queryText(query, "from"), queryText(query, "to")))
    .sort((a, b) => b.date.localeCompare(a.date));
  const rows = takePage(list, page, !wide, pageSize);
  const openEdit = () => {
    props.ctx.showGift(seed.id);
    props.ctx.open("u-edit");
  };
  const head = (
    <Stack gap={6}>
      <Button variant="ghost" onClick={() => props.ctx.open("u-mine")}>返回「我的」</Button>
      <Row gap={8} align="center" wrap>
        <Text weight="semibold">{`${seed.display.trim() || "—"} ${seed.mask || "未填写"}`}</Text>
        <Pill size="sm" active={!seed.anon}>{seed.anon ? "匿名" : "不匿名"}</Pill>
      </Row>
      <Text size="small" tone="secondary">{seed.platform} {seed.pid}</Text>
      <Row justify="space-between" align="center" gap={8}>
        <Text size="small" style={{ flex: 1, minWidth: 0 }}>{seed.bio.trim() || "—"}</Text>
        <Button variant="ghost" style={{ whiteSpace: "nowrap", flex: "0 0 auto", width: "auto" }} onClick={openEdit}>编辑</Button>
      </Row>
    </Stack>
  );
  const projectCell = (gift: Gift) => {
    const projectId = giftProjectId(gift.projectId, gone);
    const project = projectId ? projectById(projectId) : undefined;
    return project
      ? <CellLink key={gift.id} onClick={() => props.ctx.showUserProject(project.id, "u-records")}>{project.name}</CellLink>
      : "待分配到具体项目";
  };
  const queryForm = (
    <QueryForm
      key={wide ? "desk" : "phone"}
      wide={wide}
      showFold={!wide}
      fields={fields}
      onApply={(next) => { setQuery(next); setPage(1); }}
    />
  );
  if (wide) {
    return (
      <Stack gap={8}>
        {head}
        {queryForm}
        {list.length === 0 ? <Text size="small" tone="secondary">没有符合条件的捐款记录。</Text> : null}
        <Table
          headers={["订单编号", "金额", "捐赠日期", "项目"]}
          columnAlign={["left", "right", "left", "left"]}
          rows={rows.map((gift) => [gift.order, yuan(gift.amount), gift.date, projectCell(gift)])}
          striped
        />
        <Pager page={page} total={list.length} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} />
      </Stack>
    );
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
      <div className="glimmer-fit" style={{ flex: 1, minHeight: 0, overflowX: "hidden", overflowY: "auto" }}>
        <Stack gap={10}>
          {head}
          {list.length === 0 ? <Text size="small" tone="secondary">没有符合条件的捐款记录。</Text> : null}
          {rows.map((gift) => (
            <RecordCard key={gift.id} name={yuan(gift.amount)} date={gift.date}>
              <Text size="small" tone="secondary">{gift.order}</Text>
              {projectCell(gift)}
            </RecordCard>
          ))}
          <Pager page={page} total={list.length} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} infinite />
        </Stack>
      </div>
      <QueryDock open={queryOpen} onToggle={() => setQueryOpen((open) => !open)}>
        {queryForm}
      </QueryDock>
    </div>
  );
}

function UserBind(props: { ctx: Ctx }) {
  const [miss, setMiss] = useState(false);
  const [dup, setDup] = useState(false);
  const [, setBindOpen] = useCanvasState("mine-bind-open", false);
  return (
    <Stack gap={8}>
      <Field label="平台">
        <Select
          value={props.ctx.bindPlatform}
          onChange={props.ctx.setBindPlatform}
          options={[{ value: "微信支付", label: "微信支付" }, { value: "支付宝", label: "支付宝" }]}
        />
      </Field>
      <Field label="平台用户 ID" hint="去掉首尾空格后精确匹配，区分大小写。">
        <TextInput value={props.ctx.bindPid} onChange={props.ctx.setBindPid} />
      </Field>
      {miss ? <Callout tone="warning">未找到对应捐款记录。</Callout> : null}
      {dup ? <Callout tone="info">已经绑定。</Callout> : null}
      <Row gap={8} justify="end">
        <Button
          variant="primary"
          onClick={() => {
            const pid = props.ctx.bindPid.trim();
            const live = keptGifts(props.ctx.goneGifts).filter((g) => g.platform === props.ctx.bindPlatform && g.pid === pid);
            const owned = props.ctx.persona === "member" && props.ctx.bindPlatform === "支付宝" && pid === "2088xxxx" && !props.ctx.releasedAlipay;
            const ownedWx = props.ctx.persona === "member" && props.ctx.alsoWechat && props.ctx.bindPlatform === "微信支付" && pid === "oAbc123";
            setDup(owned || ownedWx);
            setMiss(!(owned || ownedWx) && live.length === 0);
            if (owned || ownedWx || live.length === 0) return;
            if (props.ctx.bindPlatform === "微信支付" && pid === "oAbc123") props.ctx.setAlsoWechat(true);
            if (props.ctx.bindPlatform === "支付宝" && pid === "2088xxxx") props.ctx.setReleasedAlipay(false);
            if (props.ctx.persona === "guest") props.ctx.setPersona("member");
            setBindOpen(false);
            props.ctx.open("u-mine", "已绑定。该身份出现在捐赠身份中。");
          }}
        >
          提交绑定
        </Button>
      </Row>
    </Stack>
  );
}

function UserEdit(props: { ctx: Ctx }) {
  const seed = giftById(props.ctx.donationId);
  const [anon, setAnon] = useState(seed.anon);
  const [name, setName] = useState(seed.display);
  const [bio, setBio] = useState(seed.bio);
  const [error, setError] = useState("");
  return (
    <Stack gap={8}>
      <Button variant="ghost" onClick={() => props.ctx.open("u-mine")}>返回</Button>
      <Text weight="semibold">修改捐赠人</Text>
      <Text size="small" tone="secondary">{seed.platform} · {seed.pid} 不能修改</Text>
      <Row justify="space-between" align="center">
        <Text size="small">匿名</Text>
        <Toggle checked={anon} onChange={setAnon} />
      </Row>
      <Field label="姓名" hint="未匿名且为空时，公开页面显示「{平台}捐赠人」。">
        <TextInput value={name} onChange={setName} />
      </Field>
      <Field label="我想说" hint="不超过 200 字。善款列表不展示。">
        <TextArea value={bio} onChange={setBio} rows={3} />
      </Field>
      <Field label="手机号" hint="不能修改。批量导入有手机号时会更新，留空不改变。">
        <Text size="small">{seed.mask || "未填写"}</Text>
      </Field>
      {error ? <Callout tone="warning">{error}</Callout> : null}
      <Row justify="end">
        <Button
          variant="primary"
          onClick={() => {
            if (bio.length > 200) {
              setError("我想说超出 200 字，未保存。");
              return;
            }
            props.ctx.open("u-mine", "已保存。已记下修改时间。修改时间还在时，导入不再覆盖这三项。管理人员更正后会清空修改时间。手机号仍随批量导入更新。");
          }}
        >
          保存
        </Button>
      </Row>
    </Stack>
  );
}

function UnclaimDialog(props: { ctx: Ctx }) {
  const theme = useHostTheme();
  const label = props.ctx.pendingUnclaim === "wx" ? "微信支付 · 匿名捐赠人" : "支付宝 · 张先生";
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: theme.fill.primary,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <div
        style={{
          width: "100%",
          background: theme.bg.elevated,
          border: `1px solid ${theme.stroke.primary}`,
          borderRadius: theme.radius.lg,
          padding: 16,
        }}
      >
        <Stack gap={8}>
          <Text weight="semibold">解绑</Text>
          <Text size="small">确认解绑「{label}」？只影响当前手机号。身份、其他认领、善款及其项目都还在。</Text>
          <Row gap={8} justify="end">
            <Button variant="ghost" onClick={() => props.ctx.setPendingUnclaim("")}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (props.ctx.pendingUnclaim === "ali") props.ctx.setReleasedAlipay(true);
                if (props.ctx.pendingUnclaim === "wx") props.ctx.setAlsoWechat(false);
                props.ctx.setPendingUnclaim("");
              }}
            >
              确认解绑
            </Button>
          </Row>
        </Stack>
      </div>
    </div>
  );
}

function GiftDesktopTable(props: { rows: Gift[]; ctx: Ctx }) {
  const theme = useHostTheme();
  const [gone] = useCanvasState<string[]>("gone-projects", []);
  const cell = {
    padding: "8px 6px",
    borderBottom: `1px solid ${theme.stroke.tertiary}`,
    textAlign: "left" as const,
    verticalAlign: "middle" as const,
    whiteSpace: "nowrap" as const,
    wordBreak: "normal" as const,
    overflowWrap: "normal" as const,
    fontSize: 13,
    color: theme.text.primary,
  };
  const headers = ["订单编号", "商品", "捐赠人", "金额", "日期", "项目", ""];
  const widths = ["22%", "12%", "14%", "12%", "12%", "14%", "14%"];
  return (
    <table style={{ width: "100%", maxWidth: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
      <colgroup>
        {widths.map((width, index) => <col key={headers[index] || "ops"} style={{ width }} />)}
      </colgroup>
      <thead>
        <tr>
          {headers.map((header) => (
            <th key={header || "ops"} style={{ ...cell, color: theme.text.tertiary, fontWeight: 600, fontSize: 12, textAlign: header ? "left" : "right" }}>{header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {props.rows.map((gift) => {
          const projectId = giftProjectId(gift.projectId, gone);
          const project = projectId ? projectById(projectId) : undefined;
          return (
            <tr key={gift.id}>
              <td style={cell}>{gift.order}</td>
              <td style={cell}>{productName(gift)}</td>
              <td style={cell}>
                <CellLink onClick={() => props.ctx.showIdentity(identityIdOf(gift))}>{publicName(gift, true)}</CellLink>
              </td>
              <td style={cell}>{yuan(gift.amount)}</td>
              <td style={cell}>{gift.date}</td>
              <td style={cell}>
                {project ? <CellLink onClick={() => props.ctx.showAdminProject(project.id)}>{project.name}</CellLink> : "—"}
              </td>
              <td style={{ ...cell, textAlign: "right" }}>
                <Row gap={6} justify="end" style={{ flexWrap: "nowrap" }}>
                  <Button variant="secondary" style={{ whiteSpace: "nowrap", flex: "0 0 auto", width: "auto" }} onClick={() => props.ctx.openGift(gift.id, "a-void")}>作废</Button>
                </Row>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function GiftMobileCard(props: { gift: Gift; ctx: Ctx }) {
  const [gone] = useCanvasState<string[]>("gone-projects", []);
  const gift = props.gift;
  const projectId = giftProjectId(gift.projectId, gone);
  const project = projectId ? projectById(projectId) : undefined;
  return (
    <SwipeAction label="作废" onAction={() => props.ctx.openGift(gift.id, "a-void")}>
      <RecordCard
        name={yuan(gift.amount)}
        aside={<CellLink onClick={() => props.ctx.showIdentity(identityIdOf(gift))}>{publicName(gift, true)}</CellLink>}
        date={gift.date}
      >
        <Text size="small" tone="secondary" style={{ overflowWrap: "anywhere" }}>{gift.order} · {productName(gift)}</Text>
        {project ? (
          <CellLink onClick={() => props.ctx.showAdminProject(project.id)}>{project.name}</CellLink>
        ) : (
          <Text size="small" tone="secondary">尚未安排</Text>
        )}
      </RecordCard>
    </SwipeAction>
  );
}

function AdminGifts(props: { ctx: Ctx }) {
  const wide = props.ctx.adminWide;
  const fields: QueryField[] = wide
    ? [
      { id: "order", label: "订单编号", kind: "key", placeholder: "订单编号" },
      { id: "arrange", label: "是否绑定项目", kind: "category", options: ["全部", "已绑定", "未绑定"] },
      { id: "pid", label: "捐款人 ID", kind: "other", placeholder: "捐款人 ID" },
      { id: "who", label: "捐款人姓名/手机号", kind: "other", placeholder: "姓名或手机号" },
      { id: "from", label: "捐款日期起", kind: "time", placeholder: "YYYY-MM-DD" },
      { id: "to", label: "捐款日期止", kind: "time", placeholder: "YYYY-MM-DD" },
    ]
    : [
      { id: "order", label: "订单编号", kind: "key", placeholder: "订单编号" },
      { id: "arrange", label: "是否绑定项目", kind: "category", choices: "radio", options: ["全部", "已绑定", "未绑定"] },
      { id: "pid", label: "捐款人 ID", kind: "other", placeholder: "捐款人 ID" },
      { id: "who", label: "捐款人姓名/手机号", kind: "other", placeholder: "姓名或手机号" },
      { id: "from", label: "捐款日期起", kind: "time", placeholder: "YYYY-MM-DD" },
      { id: "to", label: "捐款日期止", kind: "time", placeholder: "YYYY-MM-DD" },
    ];
  const [query, setQuery] = useState<Record<string, string>>(() => blankQuery(fields));
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useCanvasState("page-size", 10);
  const [queryOpen, setQueryOpen] = useState(false);
  const [gone] = useCanvasState<string[]>("gone-projects", []);
  const arrange = query.arrange ?? "全部";
  const order = queryText(query, "order");
  const pid = queryText(query, "pid");
  const who = queryText(query, "who");
  const list = keptGifts(props.ctx.goneGifts).filter((gift) => {
    const projectId = giftProjectId(gift.projectId, gone);
    if ((arrange === "已安排" || arrange === "已绑定") && !projectId) return false;
    if ((arrange === "尚未安排" || arrange === "未绑定") && projectId) return false;
    if (order && !hasText(gift.order, order)) return false;
    if (pid && !hasText(gift.pid, pid)) return false;
    if (who && !containsQuery(who, [publicName(gift, true), gift.display, gift.phone, gift.mask])) return false;
    return inDates(gift.date, queryText(query, "from"), queryText(query, "to"));
  }).slice().sort((a, b) => b.date.localeCompare(a.date));
  const rows = takePage(list, page, !wide, pageSize);
  const actions = (
    <Row justify="end" gap={8} wrap>
      <Text size="small" tone="tertiary">善款由商店支付生成，这里只查询和作废。</Text>
    </Row>
  );
  const queryForm = (
    <QueryForm
      key={wide ? "desk" : "phone"}
      wide={wide}
      showFold
      fields={fields}
      onApply={(next) => { setQuery(next); setPage(1); }}
    />
  );
  if (!wide) {
    return (
      <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
        <div className="glimmer-fit" style={{ flex: 1, minHeight: 0, overflowX: "hidden", overflowY: "auto" }}>
          <Stack gap={10}>
            <Notice text={props.ctx.notice} />
            {list.length === 0 ? <Text tone="secondary">没有符合条件的善款。</Text> : null}
            {rows.map((gift) => (
              <GiftMobileCard key={gift.id} gift={gift} ctx={props.ctx} />
            ))}
            <Pager page={page} total={list.length} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} infinite />
          </Stack>
        </div>
        <Stack gap={8}>
          <QueryDock open={queryOpen} onToggle={() => setQueryOpen((open) => !open)}>
            {queryForm}
          </QueryDock>
          {actions}
        </Stack>
      </div>
    );
  }
  return (
    <Stack gap={10}>
      <Notice text={props.ctx.notice} />
      {actions}
      {queryForm}
      {list.length === 0 ? <Text tone="secondary">没有符合条件的善款。</Text> : null}
      <GiftDesktopTable rows={rows} ctx={props.ctx} />
      <Pager page={page} total={list.length} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} />
    </Stack>
  );
}

function VoidedDesktopTable(props: { rows: { gift: Gift; at: string; reason: string }[]; ctx: Ctx }) {
  const theme = useHostTheme();
  const cell = {
    padding: "8px 6px",
    borderBottom: `1px solid ${theme.stroke.tertiary}`,
    textAlign: "left" as const,
    verticalAlign: "middle" as const,
    whiteSpace: "normal" as const,
    overflowWrap: "anywhere" as const,
    wordBreak: "break-word" as const,
    fontSize: 13,
    color: theme.text.primary,
  };
  const headers = ["订单编号", "商品", "捐赠人", "金额", "日期", "作废时间", "作废原因"];
  const widths = ["18%", "10%", "12%", "10%", "12%", "16%", "22%"];
  return (
    <table style={{ width: "100%", maxWidth: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
      <colgroup>
        {widths.map((width, index) => <col key={headers[index]} style={{ width }} />)}
      </colgroup>
      <thead>
        <tr>
          {headers.map((header) => (
            <th key={header} style={{ ...cell, color: theme.text.tertiary, fontWeight: 600, fontSize: 12 }}>{header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {props.rows.map((row) => {
          const gift = row.gift;
          return (
            <tr key={gift.id}>
              <td style={cell}>{gift.order}</td>
              <td style={cell}>{productName(gift)}</td>
              <td style={cell}>
                <CellLink onClick={() => props.ctx.showIdentity(identityIdOf(gift))}>{publicName(gift, true)}</CellLink>
              </td>
              <td style={cell}>{yuan(gift.amount)}</td>
              <td style={cell}>{gift.date}</td>
              <td style={cell}>{row.at}</td>
              <td style={cell}>{voidedRemark(row.reason)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function VoidedMobileCard(props: { gift: Gift; at: string; reason: string; ctx: Ctx }) {
  const gift = props.gift;
  return (
    <RecordCard
      name={yuan(gift.amount)}
      aside={<CellLink onClick={() => props.ctx.showIdentity(identityIdOf(gift))}>{publicName(gift, true)}</CellLink>}
      date={gift.date}
    >
      <Text size="small" tone="secondary" style={{ overflowWrap: "anywhere" }}>{gift.order} · {productName(gift)}</Text>
      <Text size="small" tone="secondary">作废时间 {props.at}</Text>
      <Text size="small" tone="secondary" style={{ overflowWrap: "anywhere" }}>{voidedRemark(props.reason)}</Text>
    </RecordCard>
  );
}

function AdminVoided(props: { ctx: Ctx }) {
  const wide = props.ctx.adminWide;
  const fields: QueryField[] = [
    { id: "order", label: "订单编号", kind: "key", placeholder: "订单编号" },
    { id: "pid", label: "捐款人平台 ID", kind: "other", placeholder: "捐款人平台 ID" },
    { id: "who", label: "捐款人姓名/手机号", kind: "other", placeholder: "姓名或手机号" },
    { id: "from", label: "捐款日期起", kind: "time", placeholder: "YYYY-MM-DD" },
    { id: "to", label: "捐款日期止", kind: "time", placeholder: "YYYY-MM-DD" },
    { id: "voidFrom", label: "作废日期起", kind: "time", placeholder: "YYYY-MM-DD" },
    { id: "voidTo", label: "作废日期止", kind: "time", placeholder: "YYYY-MM-DD" },
  ];
  const [query, setQuery] = useState<Record<string, string>>(() => blankQuery(fields));
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useCanvasState("voided-page-size", 10);
  const [queryOpen, setQueryOpen] = useState(false);
  const order = queryText(query, "order");
  const pid = queryText(query, "pid");
  const who = queryText(query, "who");
  const list = props.ctx.voided.flatMap((mark) => {
    const gift = GIFTS.find((item) => item.id === mark.id);
    if (!gift) return [];
    if (order && !hasText(gift.order, order)) return [];
    if (pid && !hasText(gift.pid, pid)) return [];
    if (who && !containsQuery(who, [publicName(gift, true), gift.display, gift.phone, gift.mask])) return [];
    if (!inDates(gift.date, queryText(query, "from"), queryText(query, "to"))) return [];
    if (!inDates(mark.at.slice(0, 10), queryText(query, "voidFrom"), queryText(query, "voidTo"))) return [];
    return [{ gift, at: mark.at, reason: mark.reason }];
  }).sort((a, b) => b.at.localeCompare(a.at));
  const rows = takePage(list, page, !wide, pageSize);
  const queryForm = (
    <QueryForm
      key={wide ? "desk" : "phone"}
      wide={wide}
      showFold
      fields={fields}
      onApply={(next) => { setQuery(next); setPage(1); }}
    />
  );
  if (!wide) {
    return (
      <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
        <div className="glimmer-fit" style={{ flex: 1, minHeight: 0, overflowX: "hidden", overflowY: "auto" }}>
          <Stack gap={10}>
            <Notice text={props.ctx.notice} />
            {list.length === 0 ? <Text tone="secondary">没有符合条件的作废善款。</Text> : null}
            {rows.map((row) => (
              <VoidedMobileCard key={row.gift.id} gift={row.gift} at={row.at} reason={row.reason} ctx={props.ctx} />
            ))}
            <Pager page={page} total={list.length} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} infinite />
          </Stack>
        </div>
        <QueryDock open={queryOpen} onToggle={() => setQueryOpen((open) => !open)}>
          {queryForm}
        </QueryDock>
      </div>
    );
  }
  return (
    <Stack gap={10}>
      <Notice text={props.ctx.notice} />
      {queryForm}
      {list.length === 0 ? <Text tone="secondary">没有符合条件的作废善款。</Text> : null}
      <VoidedDesktopTable rows={rows} ctx={props.ctx} />
      <Pager page={page} total={list.length} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} />
    </Stack>
  );
}

function containsQuery(query: string, fields: string[]): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return false;
  return fields.some((field) => field.toLowerCase().includes(needle));
}

function PersonStepPager(props: { page: number; total: number; pageSize: number; onPage: (page: number) => void }) {
  const theme = useHostTheme();
  const pages = Math.max(1, Math.ceil(props.total / props.pageSize));
  const page = Math.min(Math.max(1, props.page), pages);
  const go = (next: number) => {
    if (next < 1 || next > pages || next === page) return;
    props.onPage(next);
  };
  const step = (label: string, target: number, enabled: boolean) => (
    <button
      type="button"
      onClick={() => go(target)}
      disabled={!enabled}
      style={{
        margin: 0,
        border: "none",
        background: "transparent",
        color: enabled ? theme.text.secondary : theme.text.tertiary,
        cursor: enabled ? "pointer" : "default",
        font: "inherit",
        fontSize: 13,
        padding: "4px 0",
        flexShrink: 0,
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </button>
  );
  return (
    <div style={{ display: "flex", flexDirection: "row", flexWrap: "nowrap", alignItems: "center", width: "100%", gap: 8 }}>
      <span style={{ marginRight: "auto", whiteSpace: "nowrap", fontSize: 13, color: theme.text.secondary }}>第 {page} / {pages} 页</span>
      {step("上一页", page - 1, page > 1)}
      {step("下一页", page + 1, page < pages)}
    </div>
  );
}

function PersonQuery(props: {
  ctx: Ctx;
  picked: string[];
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
  lockedId?: string;
  excludeIds?: string[];
  allowCreate?: boolean;
  foldAdd?: boolean;
  recent?: boolean;
  noun?: string;
  contact?: boolean;
  hideForm?: boolean;
  query?: Record<string, string> | null;
  onQuery?: (values: Record<string, string>) => void;
  addOpen?: boolean;
  onAddOpen?: (open: boolean) => void;
}) {
  const theme = useHostTheme();
  const contact = Boolean(props.contact);
  const fields: QueryField[] = contact
    ? [
      { id: "no", label: "编号", kind: "name", placeholder: "编号" },
      { id: "who", label: "姓名/手机号", kind: "name", placeholder: "姓名或手机号" },
    ]
    : [
      { id: "id", label: "唯一 ID", kind: "key", placeholder: "唯一 ID" },
      { id: "name", label: "姓名", kind: "name", placeholder: "姓名" },
    ];
  const [localQuery, setLocalQuery] = useState<Record<string, string> | null>(null);
  const query = props.query !== undefined ? props.query : localQuery;
  const applyQuery = (next: Record<string, string>) => {
    if (props.onQuery) props.onQuery(next);
    else setLocalQuery(next);
  };
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useCanvasState("page-size", 10);
  const [localAddOpen, setLocalAddOpen] = useState(false);
  const addOpen = props.addOpen ?? localAddOpen;
  const setAddOpen = (next: boolean | ((open: boolean) => boolean)) => {
    const value = typeof next === "function" ? next(addOpen) : next;
    if (props.onAddOpen) props.onAddOpen(value);
    else setLocalAddOpen(value);
  };
  const exclude = new Set(props.excludeIds ?? []);
  const pickedPeople = PEOPLE.filter((person) => props.picked.includes(person.id));
  const no = queryText(query ?? {}, contact ? "no" : "id");
  const who = queryText(query ?? {}, contact ? "who" : "name");
  const active = Boolean(no || who);
  const browsing = Boolean(props.recent) && !active;
  const matched = query && active
    ? PEOPLE.filter((person) => {
      if (contact) {
        const noOk = !no || containsQuery(no, [person.idNo, person.mask]);
        const whoOk = !who || hasText(person.name, who) || hasText(person.phone ?? "", who) || hasText(person.phoneMask ?? "", who);
        return noOk && whoOk;
      }
      return hasText(person.name, who) && (!no || containsQuery(no, [person.idNo, person.mask]));
    })
    : [];
  const byUpdated = (list: Person[]) => list.slice().sort((a, b) => b.updated.localeCompare(a.updated));
  const pool = PEOPLE.filter((person) => !props.picked.includes(person.id) && !exclude.has(person.id));
  const hits = active
    ? byUpdated(matched.filter((person) => !props.picked.includes(person.id) && !exclude.has(person.id)))
    : browsing
      ? byUpdated(pool)
      : [];
  const blocked = matched.filter((person) => props.picked.includes(person.id) || exclude.has(person.id));
  useEffect(() => { setPage(1); }, [no, who]);
  const noun = props.noun ?? "受益人";
  const showQuery = !props.foldAdd || addOpen;
  const hint = contact
    ? "尚未加入本项目的档案按更新时间倒序。桌面每页 10 条。移动端滑到底继续加载。也可按编号或姓名/手机号查询。"
    : props.recent
      ? "尚未加入本项目的档案按更新时间倒序分页。桌面每页 10 条，移动每页 5 条。也可按姓名或唯一 ID 查询。"
      : "按姓名或唯一 ID 查询后添加。打开页面时不列出全部档案。";
  const phoneNode = (person: Person) => person.phone && person.phoneMask
    ? <Reveal key={`${person.id}-phone`} mask={person.phoneMask} full={person.phone} />
    : "—";
  const noNode = (person: Person) => <Reveal key={`${person.id}-no`} mask={person.mask} full={person.idNo} />;
  const mobileSize = 5;
  const mobilePages = Math.max(1, Math.ceil(hits.length / mobileSize));
  const mobilePage = Math.min(Math.max(1, page), mobilePages);
  const mobileHits = contact
    ? takePage(hits, page, true)
    : hits.slice((mobilePage - 1) * mobileSize, mobilePage * mobileSize);
  return (
    <Stack gap={8}>
      <Text size="small" weight="semibold">{noun}</Text>
      {props.foldAdd ? null : <Text size="small" tone="secondary">{hint}</Text>}
      {props.ctx.adminWide && pickedPeople.length > 0 ? (
        <Table
          headers={contact ? ["姓名", "编号", "手机号", "备注", ""] : ["姓名", "唯一 ID", "备注", ""]}
          columnAlign={contact ? ["left", "left", "left", "left", "right"] : ["left", "left", "left", "right"]}
          rows={pickedPeople.map((person) => {
            const locked = props.lockedId === person.id;
            const action = locked
              ? <Text key={`${person.id}-lock`} size="small" tone="secondary">本次不能移除</Text>
              : <Button key={`${person.id}-rm`} variant="ghost" onClick={() => props.onRemove(person.id)}>移除</Button>;
            return contact
              ? [person.name, noNode(person), phoneNode(person), person.note || "无", action]
              : [person.name, person.mask, person.note || "无", action];
          })}
          striped
        />
      ) : null}
      {props.ctx.adminWide ? null : pickedPeople.map((person, index) => {
        const locked = props.lockedId === person.id;
        const lastBeforeAdd = props.foldAdd && index === pickedPeople.length - 1;
        if (contact) {
          const card = (
            <div style={{ padding: "8px 0", borderBottom: lastBeforeAdd ? "none" : `1px solid ${theme.stroke.tertiary}` }}>
              <Stack gap={4}>
                <Row gap={8} align="center">
                  <Text as="span" weight="semibold">{person.name}</Text>
                  {phoneNode(person)}
                </Row>
                <div style={{ textAlign: "left" }}>{noNode(person)}</div>
                <Text size="small" tone="secondary">{person.note || "无"}</Text>
                {locked ? <Text size="small" tone="secondary">本次不能移除</Text> : null}
              </Stack>
            </div>
          );
          return locked ? <div key={person.id}>{card}</div> : (
            <SwipeAction key={person.id} label="移除" onAction={() => props.onRemove(person.id)}>{card}</SwipeAction>
          );
        }
        return (
          <div key={person.id} style={{ padding: "8px 0", borderBottom: lastBeforeAdd ? "none" : `1px solid ${theme.stroke.tertiary}` }}>
            <Row justify="space-between" align="center" gap={8} style={{ flexWrap: "nowrap" }}>
              <Row gap={8} align="center" style={{ flexWrap: "nowrap", flex: 1, minWidth: 0 }}>
                <Text as="span" weight="semibold" style={{ whiteSpace: "nowrap", flex: "0 0 auto" }}>{person.name}</Text>
                <Text as="span" size="small" tone="secondary" style={{ whiteSpace: "nowrap" }}>{person.mask}</Text>
              </Row>
              {locked ? null : <Button variant="ghost" onClick={() => props.onRemove(person.id)}>移除</Button>}
            </Row>
            <Text size="small" tone="secondary">{person.note || "无"}</Text>
            {locked ? <Text size="small" tone="secondary">本次不能移除</Text> : null}
          </div>
        );
      })}
      {props.foldAdd ? (
        <button
          type="button"
          onClick={() => setAddOpen((open) => !open)}
          style={{
            display: "block",
            width: "100%",
            margin: 0,
            padding: "4px 0",
            border: "none",
            background: "transparent",
            cursor: "pointer",
            textAlign: "center",
            color: theme.text.link,
            font: "inherit",
            fontSize: 13,
          }}
        >
          {addOpen ? `收起添加${noun}` : `添加${noun}`}
        </button>
      ) : null}
      {showQuery ? (
        <Stack gap={8}>
          {props.foldAdd ? <Text size="small" tone="secondary">{hint}</Text> : null}
          {props.hideForm ? null : (
            <QueryForm
              wide={props.ctx.adminWide}
              fields={fields}
              onApply={(next) => {
                applyQuery(next);
                setPage(1);
              }}
            />
          )}
          {query && !active && !props.recent ? <Text size="small" tone="secondary">{contact ? "请输入编号或姓名/手机号后再查询。" : "请输入姓名或唯一 ID 后再查询。"}</Text> : null}
          {active && hits.length === 0 && blocked.length === 0 ? <Text size="small" tone="secondary">{`没有匹配的${noun}。`}</Text> : null}
          {active && hits.length === 0 && blocked.length > 0 ? (
            <Text size="small" tone="secondary">
              {blocked.every((person) => props.picked.includes(person.id)) ? `匹配的${noun}已经添加。` : `匹配的${noun}已在本项目中。`}
            </Text>
          ) : null}
          {hits.length > 0 && props.ctx.adminWide ? (
            <Table
              headers={contact ? ["姓名", "编号", "手机号", "备注", ""] : ["姓名", "唯一 ID", "备注", ""]}
              columnAlign={contact ? ["left", "left", "left", "left", "right"] : ["left", "left", "left", "right"]}
              rows={takePage(hits, page, false, pageSize).map((person) => (
                contact
                  ? [person.name, noNode(person), phoneNode(person), person.note || "无", <Button key={`${person.id}-add`} variant="primary" onClick={() => props.onAdd(person.id)}>添加</Button>]
                  : [person.name, person.mask, person.note || "无", <Button key={`${person.id}-add`} variant="primary" onClick={() => props.onAdd(person.id)}>添加</Button>]
              ))}
              striped
            />
          ) : null}
          {!props.ctx.adminWide ? mobileHits.map((person) => (
            contact ? (
              <div key={person.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0" }}>
                <Stack gap={4} style={{ flex: 1, minWidth: 0 }}>
                  <Row gap={8} align="center">
                    <Text as="span" weight="semibold">{person.name}</Text>
                    {phoneNode(person)}
                  </Row>
                  <div style={{ textAlign: "left" }}>{noNode(person)}</div>
                  <Text size="small" tone="secondary">{person.note || "无"}</Text>
                </Stack>
                <Button variant="primary" style={{ whiteSpace: "nowrap", flex: "0 0 auto", width: "auto" }} onClick={() => props.onAdd(person.id)}>添加</Button>
              </div>
            ) : (
              <div key={person.id} style={{ padding: "8px 0", borderBottom: props.foldAdd ? "none" : `1px solid ${theme.stroke.tertiary}` }}>
                <Row justify="space-between" align="center" gap={8} style={{ flexWrap: "nowrap" }}>
                  <Row gap={8} align="center" style={{ flexWrap: "nowrap", flex: 1, minWidth: 0 }}>
                    <Text as="span" weight="semibold" style={{ whiteSpace: "nowrap", flex: "0 0 auto" }}>{person.name}</Text>
                    <Text as="span" size="small" tone="secondary" style={{ whiteSpace: "nowrap" }}>{person.mask}</Text>
                  </Row>
                  <Button variant="primary" onClick={() => props.onAdd(person.id)}>添加</Button>
                </Row>
                <Text size="small" tone="secondary">{person.note || "无"}</Text>
              </div>
            )
          )) : null}
          {hits.length > 0 && (active || browsing) ? (
            props.ctx.adminWide
              ? <Pager page={page} total={hits.length} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} />
              : contact
                ? <Pager page={page} total={hits.length} onPage={setPage} infinite />
                : <PersonStepPager page={page} total={hits.length} pageSize={5} onPage={setPage} />
          ) : null}
          {props.allowCreate && (PEOPLE.length === 0 || (active && hits.length === 0)) ? (
            <Row justify="end">
              <Button variant="secondary" onClick={() => props.ctx.open("a-person-new")}>{`前往新建${noun}`}</Button>
            </Row>
          ) : null}
        </Stack>
      ) : null}
    </Stack>
  );
}

function IdentityHitTable(props: { rows: Identity[]; onAdd: (id: string) => void }) {
  const theme = useHostTheme();
  const cell = {
    padding: "8px 6px",
    borderBottom: `1px solid ${theme.stroke.tertiary}`,
    textAlign: "left" as const,
    verticalAlign: "middle" as const,
    whiteSpace: "nowrap" as const,
    wordBreak: "normal" as const,
    overflowWrap: "normal" as const,
    fontSize: 13,
    color: theme.text.primary,
  };
  const headers = ["平台", "平台用户 ID", "展示", "手机号", ""];
  return (
    <table style={{ width: "100%", maxWidth: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
      <thead>
        <tr>
          {headers.map((header) => (
            <th key={header || "ops"} style={{ ...cell, color: theme.text.tertiary, fontWeight: 600, fontSize: 12, textAlign: header ? "left" : "right" }}>{header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {props.rows.map((item) => (
          <tr key={item.id}>
            <td style={cell}>{item.platform}</td>
            <td style={cell}>{item.pid}</td>
            <td style={cell}>{identityLabel(item)}</td>
            <td style={cell}>{item.phone || "未填写"}</td>
            <td style={{ ...cell, textAlign: "right" }}>
              <Row justify="end" style={{ flexWrap: "nowrap" }}>
                <Button variant="primary" style={{ whiteSpace: "nowrap", flex: "0 0 auto", width: "auto" }} onClick={() => props.onAdd(item.id)}>添加</Button>
              </Row>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function offlineOrderNo(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `XX${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
}

function AdminEntry(props: { ctx: Ctx }) {
  const carried = props.ctx.entrySeed;
  const carriedId = carried ? `${carried.platform}|${carried.pid}` : "";
  const options = allIdentities();
  if (carried && !options.some((item) => item.id === carriedId)) {
    options.unshift({
      id: carriedId,
      no: donorNo(options.length + 1),
      platform: carried.platform,
      pid: carried.pid,
      phone: carried.phone,
      mask: carried.mask,
      display: carried.display,
      anon: carried.anon,
      bio: carried.bio,
      editedAt: "",
    });
  }
  const fields: QueryField[] = [
    { id: "pid", label: "平台用户 ID", kind: "key", placeholder: "平台用户 ID" },
    { id: "name", label: "捐款人姓名/手机号", kind: "name", placeholder: "姓名或手机号" },
  ];
  const [query, setQuery] = useState<Record<string, string> | null>(null);
  const [hitPage, setHitPage] = useState(1);
  const [pageSize, setPageSize] = useCanvasState("page-size", 10);
  const [identityId, setIdentityId] = useState(carriedId);
  const [amount, setAmount] = useState("100");
  const [date, setDate] = useState("2026-10-19");
  const [order, setOrder] = useState("4200001100202610190001");
  const [error, setError] = useState("");
  const picked = options.find((item) => item.id === identityId);
  const pid = queryText(query ?? {}, "pid");
  const display = queryText(query ?? {}, "name");
  const active = Boolean(pid || display);
  const hits = query && active ? options.filter((item) => {
    if (pid && !hasText(item.pid, pid)) return false;
    if (display && !containsQuery(display, [item.display, identityLabel(item), item.phone, item.mask])) return false;
    return true;
  }) : [];
  return (
    <Stack gap={8}>
      <Button variant="ghost" onClick={() => props.ctx.open("a-gifts")}>返回</Button>
      <Text size="small" tone="secondary">按平台用户 ID 或捐款人姓名/手机号查询后添加一条已有身份。本页不列出全部身份，也不修改身份资料。没有身份时，先去创建。</Text>
      {picked ? (
        props.ctx.adminWide ? (
          <Row justify="space-between" align="center" style={{ flexWrap: "nowrap" }}>
            <Text as="span" size="small" style={{ whiteSpace: "nowrap" }}>{picked.platform} · {picked.pid} · {identityLabel(picked)} · {picked.phone || "未填写手机号"}</Text>
            <Button variant="ghost" style={{ whiteSpace: "nowrap", flex: "0 0 auto", width: "auto" }} onClick={() => setIdentityId("")}>移除</Button>
          </Row>
        ) : (
          <Stack gap={8}>
            <AdminLine action={<Button variant="ghost" onClick={() => setIdentityId("")}>移除</Button>}>
              <Text size="small" weight="semibold">{picked.platform} · {picked.pid}</Text>
              <Text size="small" tone="secondary">{identityLabel(picked)} · {picked.mask || "未填写手机号"}</Text>
            </AdminLine>
            <Callout tone="info" title="所选身份（只读）">
              {`${picked.anon ? "匿名" : "不匿名"} · 姓名 ${picked.display || "空"} · 个人说明 ${picked.bio || "空"} · 手机号 ${picked.mask || "未填写"}。保存只新增善款。`}
            </Callout>
          </Stack>
        )
      ) : (
        <Stack gap={8}>
          <QueryForm wide={props.ctx.adminWide} fields={fields} onApply={(next) => { setQuery(next); setHitPage(1); }} />
          {query && !active ? <Text size="small" tone="secondary">请输入查询条件后再查询。</Text> : null}
          {active && hits.length === 0 ? <Text size="small" tone="secondary">没有匹配的捐款人。</Text> : null}
          {hits.length > 0 && props.ctx.adminWide ? (
            <IdentityHitTable rows={takePage(hits, hitPage, false, pageSize)} onAdd={setIdentityId} />
          ) : null}
          {!props.ctx.adminWide ? takePage(hits, hitPage, true, pageSize).map((item) => (
            <RecordCard
              key={item.id}
              name={identityLabel(item)}
              status={item.anon ? "匿名" : "不匿名"}
              action={<Button variant="primary" onClick={() => setIdentityId(item.id)}>添加</Button>}
            >
              <Text size="small" tone="secondary">{item.platform} · {item.pid}</Text>
              <Text size="small" tone="secondary">{item.mask || "未填写手机号"}</Text>
            </RecordCard>
          )) : null}
          {active ? <Pager page={hitPage} total={hits.length} onPage={setHitPage} pageSize={pageSize} onPageSize={setPageSize} infinite={!props.ctx.adminWide} /> : null}
        </Stack>
      )}
      {props.ctx.adminWide ? null : <Divider />}
      {props.ctx.adminWide ? (
        <Stack gap={10}>
          <Field
            label="订单编号"
            hint="必填，最长 64 个字符，全库唯一。创建后不能改。批量作废按它查找。"
            labelAction={<Button variant="secondary" style={{ whiteSpace: "nowrap", flex: "0 0 auto", width: "auto" }} onClick={() => setOrder(offlineOrderNo())}>生成线下编号</Button>}
          >
            <TextInput value={order} onChange={setOrder} />
          </Field>
          <Grid columns={2} gap={10}>
            <Field label="金额">
              <TextInput value={amount} onChange={setAmount} />
            </Field>
            <Field label="捐款日期" hint="不得晚于 2026-10-19。">
              <TextInput value={date} onChange={setDate} />
            </Field>
          </Grid>
        </Stack>
      ) : (
        <Stack gap={10}>
          <Field
            label="订单编号"
            hint="必填，最长 64 个字符，全库唯一。创建后不能改。批量作废按它查找。"
            labelAction={<Button variant="secondary" style={{ whiteSpace: "nowrap", flex: "0 0 auto", width: "auto" }} onClick={() => setOrder(offlineOrderNo())}>生成线下编号</Button>}
          >
            <TextInput value={order} onChange={setOrder} />
          </Field>
          <Field label="金额">
            <TextInput value={amount} onChange={setAmount} />
          </Field>
          <Field label="捐款日期" hint="不得晚于 2026-10-19。">
            <TextInput value={date} onChange={setDate} />
          </Field>
        </Stack>
      )}
      {error ? <Callout tone="warning">{error}</Callout> : null}
      <Row gap={8} justify="end">
        <Button variant="secondary" onClick={() => props.ctx.open("a-identity-new")}>去创建捐款人</Button>
        <Button
          variant="primary"
          onClick={() => {
            if (!picked) {
              setError("请先选择已有捐款人。未保存。");
              return;
            }
            const value = order.trim();
            if (!value || value.length > 64) {
              setError("订单编号必填，且不超过 64 个字符。未保存。");
              return;
            }
            if (GIFTS.some((g) => g.order === value)) {
              setError("订单编号与已有善款重复。未保存。");
              return;
            }
            props.ctx.open("a-gifts", `已挂在「${picked.platform} · ${picked.pid}」下，身份资料未改。新善款尚未安排到项目。`);
          }}
        >
          保存
        </Button>
      </Row>
    </Stack>
  );
}

function AdminImport(props: { ctx: Ctx }) {
  const [step, setStep] = useState<"file" | "preview" | "done">("file");
  const [bad, setBad] = useState(false);
  const [note, setNote] = useState("");
  const [, setImportFiles] = useCanvasState<BatchFile[]>("import-files-v2", IMPORT_FILE_SEED);
  if (step === "file") {
    return (
      <Stack gap={8}>
        <Button variant="ghost" onClick={() => props.ctx.open("a-gifts")}>返回</Button>
        <Text size="small" tone="secondary">上传 Excel（.xlsx），单次最多 500 行。只读第一个工作表，第一行是表头。平台用户 ID、手机号、订单编号按文本填写。文件不含是否匿名、个人说明。整批成功后，原文件存入「导入文档」的导入目录。</Text>
        {props.ctx.adminWide ? (
          <Table
            headers={["平台", "平台用户 ID", "姓名", "手机号", "金额", "捐款日期", "订单编号"]}
            rows={[
              ["微信支付", "oAbc123", "张三", "13800000000", "200", "2026-10-01", "4200001100202610010091"],
              ["支付宝", "2088xxxx", "", "13900000000", "500.50", "2026-10-02", "2026100222001400000092"],
            ]}
            striped
          />
        ) : (
          <Text size="small" tone="secondary">示例：微信支付，平台用户 ID oAbc123，姓名张三，手机号 13800000000，金额 200，日期 2026-10-01，订单编号 4200001100202610010091。</Text>
        )}
        {note ? <Text size="small">{note}</Text> : null}
        <Row gap={8} justify="end">
          <Button variant="secondary" onClick={() => setNote("已开始下载「善款导入模板.xlsx」。")}>下载模板</Button>
          <Button variant="primary" onClick={() => setStep("preview")}>上传文件并预览</Button>
        </Row>
      </Stack>
    );
  }
  if (step === "done") {
    return (
      <Stack gap={8}>
        <Callout tone="success" title="本批已写入">2 行全部通过，新增 2 笔尚未安排到项目的善款。原 Excel 已存入导入目录。任一行失败时不会到达此页，也不保存文件。</Callout>
        <Text size="small">写入了手机号的身份：该号码已有登录的，会立即出现在对应用户的捐赠身份里；还没登录过的，下次登录再认领。旧认领保留。</Text>
        <Row gap={8} justify="end">
          <Button variant="ghost" onClick={() => setStep("file")}>再导入一批</Button>
          <Button variant="secondary" onClick={() => props.ctx.open("a-files")}>查看导入文档</Button>
          <Button variant="primary" onClick={() => props.ctx.open("a-gifts")}>前往善款列表</Button>
        </Row>
      </Stack>
    );
  }
  return (
    <Stack gap={8}>
      <Text weight="semibold">导入预览</Text>
      <Checkbox checked={bad} onChange={setBad} label="加入一行错误，查看整批不写入" />
      {props.ctx.adminWide ? (
        <Table
          headers={["行", "身份处理", "结果"]}
          rows={[
            ["2", "微信支付 oAbc123 已存在，还没有修改时间", "姓名将更新为「张三」。手机号将写入。匿名和个人说明不改。新增一笔尚未安排到项目的善款。"],
            ["3", "支付宝 2088xxxx 已存在，已有修改时间", "姓名本次不覆盖。手机号将写入。匿名和个人说明不改。只新增一笔善款。"],
            ...(bad ? [["4", "平台用户 ID 为空，手机号 123，金额 -1，日期晚于今天", "第 4 行失败"]] as string[][] : []),
          ]}
          rowTone={bad ? [undefined, undefined, "danger"] : undefined}
          striped
        />
      ) : [
        ["2", "微信支付 oAbc123 已存在，还没有修改时间", "姓名将更新为「张三」。手机号将写入。匿名和个人说明不改。新增一笔尚未安排到项目的善款。"],
        ["3", "支付宝 2088xxxx 已存在，已有修改时间", "姓名本次不覆盖。手机号将写入。匿名和个人说明不改。只新增一笔善款。"],
        ...(bad ? [["4", "平台用户 ID 为空，手机号 123，金额 -1，日期晚于今天", "第 4 行失败"]] : []),
      ].map((row) => (
        <AdminLine key={row[0]}>
          <Text size="small" weight="semibold">第 {row[0]} 行</Text>
          <Text size="small">{row[1]}</Text>
          <Text size="small" tone="secondary">{row[2]}</Text>
        </AdminLine>
      ))}
      <Text size="small" tone="secondary">同一身份多行时，每行各生成一笔善款，并写入该行订单编号。还没有修改时间时，姓名以最后一行为准。手机号不论有没有修改时间，都以最后一条非空值为准。订单编号为空、超过 64 字、本批重复或与已有善款重复时，该行失败，整批不写入。</Text>
      {bad ? <Callout tone="danger" title="第 4 行">平台用户 ID 为空；手机号不是 11 位；金额须大于 0；日期不得晚于今天。确认写入不可用，整批不写入。</Callout> : null}
      <Row gap={8} justify="end">
        <Button variant="ghost" onClick={() => setStep("file")}>返回修改文件</Button>
        <Button variant="primary" disabled={bad} onClick={() => {
          setImportFiles((prev) => [{ id: `imp-${prev.length + 1}`, name: "善款导入-20261019.xlsx", at: "2026-10-19 10:27", rows: 2, kind: "善款导入" }, ...prev]);
          setStep("done");
        }}>确认写入</Button>
      </Row>
    </Stack>
  );
}

function AdminCorrect(props: { ctx: Ctx }) {
  return (
    <Stack gap={8}>
      <Button variant="ghost" onClick={() => props.ctx.open("a-gifts")}>返回</Button>
      <Callout tone="info">善款不能更正金额和日期。金额或日期有误时，作废这笔后再重新导入。</Callout>
    </Stack>
  );
}

function FactPairs(props: { pairs: [string, string][]; wide: boolean }) {
  return (
    <Grid columns={props.wide ? 2 : 1} gap={8}>
      {props.pairs.map(([label, value]) => (
        <Stack key={label} gap={2}>
          <Text size="small" tone="tertiary">{label}</Text>
          <Text size="small" style={{ overflowWrap: "anywhere" }}>{value}</Text>
        </Stack>
      ))}
    </Grid>
  );
}

function VoidGiftFacts(props: { g: Gift; wide: boolean }) {
  const [gone] = useCanvasState<string[]>("gone-projects", []);
  const projectId = giftProjectId(props.g.projectId, gone);
  const project = projectId ? projectById(projectId) : undefined;
  return (
    <Stack gap={16}>
      <Stack gap={8}>
        <Text weight="semibold">捐款人</Text>
        <FactPairs
          wide={props.wide}
          pairs={[
            ["捐款平台", props.g.platform],
            ["平台用户 ID", props.g.pid],
            ["姓名", props.g.display || "空"],
            ["个人说明", props.g.bio || "空"],
            ["身份手机号", props.g.phone || "未填写"],
          ]}
        />
      </Stack>
      <Stack gap={8}>
        <Text weight="semibold">善款</Text>
        <FactPairs
          wide={props.wide}
          pairs={[
            ["订单编号", props.g.order],
            ["金额", yuan(props.g.amount)],
            ["捐款日期", props.g.date],
            ["当前项目", project ? `${project.name} · ${project.no}` : "尚未安排"],
          ]}
        />
      </Stack>
    </Stack>
  );
}

function AdminVoid(props: { ctx: Ctx }) {
  const raw = giftById(props.ctx.donationId);
  const edited = props.ctx.identityEdits[identityIdOf(raw)];
  const g = edited ? { ...raw, anon: edited.anon, display: edited.display, bio: edited.bio, editedAt: "" } : raw;
  const [reason, setReason] = useState("");
  const [error, setError] = useState(false);
  const [gone] = useCanvasState<string[]>("gone-projects", []);
  const projectId = giftProjectId(g.projectId, gone);
  const project = projectId ? projectById(projectId) : undefined;
  if (props.ctx.goneGifts.includes(raw.id)) {
    return (
      <Stack gap={8}>
        <Button variant="ghost" onClick={() => props.ctx.open(props.ctx.giftBack)}>返回</Button>
        <Callout tone="warning">这条善款已经作废，可以在「作废善款列表」里查看。</Callout>
      </Stack>
    );
  }
  return (
    <Stack gap={8}>
      <Button variant="ghost" onClick={() => props.ctx.open(props.ctx.giftBack)}>返回</Button>
      <VoidGiftFacts g={g} wide={props.ctx.adminWide} />
      <Text size="small">确认后从善款列表移出，记入「作废善款列表」，不再挂在项目上。作废时间取确认当时。作废原因写入这条作废记录的备注。</Text>
      {project ? (
        <Callout tone="info" title="当前挂在项目上">{`确认后不再挂在「${project.name}」上，合计减去 ${yuan(g.amount)}。`}</Callout>
      ) : (
        <Text size="small" tone="secondary">当前没有挂到项目。确认后记入「作废善款列表」。</Text>
      )}
      <Field label="作废原因">
        <TextArea value={reason} onChange={setReason} rows={3} />
      </Field>
      {error ? <Callout tone="warning">需要填写作废原因。</Callout> : null}
      <Row justify="end">
        <Button
          variant="primary"
          onClick={() => {
            if (!reason.trim()) {
              setError(true);
              return;
            }
            props.ctx.dropGift(g.id, reason);
            const lead = project ? `已作废，不再挂在项目上。「${project.name}」的合计已减去这笔。原因已写入备注。` : "已作废。原因已写入备注。";
            props.ctx.open(props.ctx.giftBack, lead);
          }}
        >
          确认作废
        </Button>
      </Row>
    </Stack>
  );
}

function AdminVoidBatch(props: { ctx: Ctx }) {
  const [step, setStep] = useState<"file" | "preview" | "done">("file");
  const [bad, setBad] = useState(false);
  const [note, setNote] = useState("");
  const [, setVoidFiles] = useCanvasState<BatchFile[]>("void-files-v2", VOID_FILE_SEED);
  if (step === "file") {
    return (
      <Stack gap={8}>
        <Button variant="ghost" onClick={() => props.ctx.open("a-gifts")}>返回</Button>
        <Text size="small" tone="secondary">上传 Excel（.xlsx），单次最多 500 行。只读第一个工作表，第一行是表头。订单编号按文本填写。按订单编号找到善款，每行自带作废原因。任一行失败则整批不写入，也不保存文件。整批成功后，原文件存入「导入文档」的作废目录。</Text>
        {props.ctx.adminWide ? (
          <Table
            headers={["订单编号", "作废原因"]}
            rows={[
              ["4200001100202610100003", "重复录入"],
              ["2026100222001400000001", "录错项目"],
            ]}
            striped
          />
        ) : (
          <Text size="small" tone="secondary">示例：订单编号 4200001100202610100003，作废原因重复录入。</Text>
        )}
        {note ? <Text size="small">{note}</Text> : null}
        <Row gap={8} justify="end">
          <Button variant="secondary" onClick={() => setNote("已开始下载「善款作废模板.xlsx」。")}>下载模板</Button>
          <Button variant="primary" onClick={() => setStep("preview")}>上传文件并预览</Button>
        </Row>
      </Stack>
    );
  }
  if (step === "done") {
    return (
      <Stack gap={8}>
        <Callout tone="success" title="本批已作废">2 行全部通过。这些善款已记入「作废善款列表」，不再挂在项目上。挂过项目的，项目合计已减去对应金额。作废原因写在各条备注里。原 Excel 已存入作废目录。任一行失败时不保存文件。</Callout>
        <Text size="small">作废时间记在「作废善款列表」。公开页面和「我的」里看不到。身份记录还在。</Text>
        <Row gap={8} justify="end">
          <Button variant="ghost" onClick={() => setStep("file")}>再作废一批</Button>
          <Button variant="secondary" onClick={() => props.ctx.open("a-files")}>查看导入文档</Button>
          <Button variant="secondary" onClick={() => props.ctx.open("a-voided")}>查看作废善款列表</Button>
          <Button variant="primary" onClick={() => props.ctx.open("a-gifts")}>前往善款列表</Button>
        </Row>
      </Stack>
    );
  }
  return (
    <Stack gap={8}>
      <Text weight="semibold">作废预览</Text>
      <Checkbox checked={bad} onChange={setBad} label="加入一行错误，查看整批不写入" />
      {props.ctx.adminWide ? (
        <Table
          headers={["行", "订单编号", "结果"]}
          rows={[
            ["2", "4200001100202610100003", "将记入「作废善款列表」，不挂项目。备注写入作废原因「重复录入」。"],
            ["3", "2026100222001400000001", "将记入「作废善款列表」，不再挂在「秋季助学」上，合计减去 ¥500.50。备注写入作废原因「录错项目」。"],
            ...(bad ? [["4", "4200001100202610030005", "第 4 行失败"]] as string[][] : []),
          ]}
          rowTone={bad ? [undefined, undefined, "danger"] : undefined}
          striped
        />
      ) : [
        ["2", "4200001100202610100003", "将记入「作废善款列表」，不挂项目。备注写入作废原因「重复录入」。"],
        ["3", "2026100222001400000001", "将记入「作废善款列表」，不再挂在「秋季助学」上，合计减去 ¥500.50。备注写入作废原因「录错项目」。"],
        ...(bad ? [["4", "4200001100202610030005", "第 4 行失败"]] : []),
      ].map((row) => (
        <AdminLine key={row[0]}>
          <Text size="small" weight="semibold">第 {row[0]} 行</Text>
          <Text size="small" style={{ overflowWrap: "anywhere" }}>{row[1]}</Text>
          <Text size="small" tone="secondary">{row[2]}</Text>
        </AdminLine>
      ))}
      <Text size="small" tone="secondary">超过 500 行时不逐行写入。订单编号为空、找不到这笔、本批重复或原因为空，都算该行失败。挂在项目上的也可以作废。作废后不再挂项目，原因写入备注。</Text>
      {bad ? <Callout tone="danger" title="第 4 行">订单编号 4200001100202610030005 不存在。确认写入不可用，整批不写入。</Callout> : null}
      <Row gap={8} justify="end">
        <Button variant="ghost" onClick={() => setStep("file")}>返回修改文件</Button>
        <Button variant="primary" disabled={bad} onClick={() => {
          props.ctx.dropGift("sk3", "重复录入", "2026-10-19 10:27");
          props.ctx.dropGift("sk2", "录错项目", "2026-10-19 10:27");
          setVoidFiles((prev) => [{ id: `void-${prev.length + 1}`, name: "善款作废-20261019.xlsx", at: "2026-10-19 10:27", rows: 2, kind: "善款作废" }, ...prev]);
          setStep("done");
        }}>确认写入</Button>
      </Row>
    </Stack>
  );
}

function AdminIdentities(props: { ctx: Ctx }) {
  const wide = props.ctx.adminWide;
  const fields: QueryField[] = wide
    ? [
      { id: "no", label: "编号", kind: "name", placeholder: "编号" },
      { id: "platform", label: "平台", kind: "category", options: ["全部", "微信支付", "支付宝", "线下公益"] },
      { id: "pid", label: "平台用户 ID", kind: "key", placeholder: "平台用户 ID" },
      { id: "who", label: "姓名/手机号", kind: "name", placeholder: "姓名或手机号" },
    ]
    : [
      { id: "no", label: "编号", kind: "name", placeholder: "编号" },
      { id: "platform", label: "平台", kind: "category", choices: "radio", options: ["全部", "微信支付", "支付宝", "线下公益"] },
      { id: "pid", label: "平台用户 ID", kind: "other", placeholder: "平台用户 ID" },
      { id: "who", label: "姓名/手机号", kind: "other", placeholder: "姓名或手机号" },
    ];
  const [query, setQuery] = useState<Record<string, string>>(() => blankQuery(fields));
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useCanvasState("page-size", 10);
  const [queryOpen, setQueryOpen] = useState(false);
  const platform = query.platform ?? "全部";
  const no = queryText(query, "no");
  const pid = queryText(query, "pid");
  const who = queryText(query, "who");
  const list = allIdentities().map((item) => identityById(item.id, props.ctx.identityEdits)).filter((item) => {
    if (platform !== "全部" && item.platform !== platform) return false;
    if (no && !hasText(item.no, no)) return false;
    if (pid && !hasText(item.pid, pid)) return false;
    if (who && !containsQuery(who, [item.display, item.phone, item.mask])) return false;
    return true;
  });
  const rows = takePage(list, page, !wide, pageSize);
  const queryForm = <QueryForm key={wide ? "desk" : "phone"} wide={wide} syncFold={!wide} fields={fields} onApply={(next) => { setQuery(next); setPage(1); }} />;
  const create = (
    <Row justify="end">
      <Button variant="primary" onClick={() => props.ctx.open("a-identity-new")}>创建捐款人</Button>
    </Row>
  );
  const cards = rows.map((item) => {
    const gifts = keptGifts(props.ctx.goneGifts).filter((gift) => identityIdOf(gift) === item.id);
    const total = gifts.reduce((sum, gift) => sum + gift.amount, 0);
    return (
      <RecordCard
        key={item.id}
        name={item.display || "—"}
        status={item.anon ? "匿名" : "不匿名"}
        aside={(
          <span onClick={(event: { stopPropagation: () => void }) => event.stopPropagation()}>
            <Reveal mask={item.mask || "未填写"} full={item.phone} />
          </span>
        )}
        onClick={() => props.ctx.showIdentity(item.id)}
      >
        <Text size="small" tone="secondary">{item.no}</Text>
        <Text size="small" tone="secondary">{item.platform} · {item.pid}</Text>
        <Text size="small" tone="secondary">捐款总额 {yuan(total)} · 捐款次数 {gifts.length}</Text>
      </RecordCard>
    );
  });
  if (!wide) {
    return (
      <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
        <div className="glimmer-fit" style={{ flex: 1, minHeight: 0, overflowX: "hidden", overflowY: "auto" }}>
          <Stack gap={10}>
            {list.length === 0 ? <Text size="small" tone="secondary">没有符合条件的捐款人。</Text> : null}
            {cards}
            <Pager page={page} total={list.length} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} infinite />
            <Text size="small" tone="tertiary">尚无善款的身份也留在列表中。录入单笔善款按条件查询后添加身份。</Text>
          </Stack>
        </div>
        <Stack gap={8}>
          <QueryDock open={queryOpen} onToggle={() => setQueryOpen((open) => !open)}>
            {queryForm}
          </QueryDock>
          {create}
        </Stack>
      </div>
    );
  }
  return (
    <Stack gap={8}>
      {create}
      {queryForm}
      {list.length === 0 ? <Text size="small" tone="secondary">没有符合条件的捐款人。</Text> : null}
      <Table
        headers={["编号", "平台", "平台用户 ID", "姓名", "匿名", "手机号", "捐赠总额", "捐赠次数", ""]}
        columnAlign={["left", "left", "left", "left", "left", "left", "right", "right", "right"]}
        rows={rows.map((item) => {
          const gifts = keptGifts(props.ctx.goneGifts).filter((gift) => identityIdOf(gift) === item.id);
          const total = gifts.reduce((sum, gift) => sum + gift.amount, 0);
          return [
            <CellLink key={item.id} onClick={() => props.ctx.showIdentity(item.id)}>{item.no}</CellLink>,
            item.platform,
            item.pid,
            item.anon ? "—" : (item.display || "—"),
            item.anon ? "是" : "否",
            <Reveal key={`${item.id}-phone`} mask={item.mask || "未填写"} full={item.phone} />,
            yuan(total),
            String(gifts.length),
            <Row key={`${item.id}-ops`} gap={6} justify="end">
              <Button variant="ghost" onClick={() => { props.ctx.showIdentity(item.id); props.ctx.open("a-identity-edit"); }}>编辑</Button>
              <Button variant="secondary" onClick={() => props.ctx.showIdentity(item.id)}>详情</Button>
            </Row>,
          ];
        })}
        striped
      />
      <Pager page={page} total={list.length} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} />
      <Text size="small" tone="tertiary">尚无善款的身份也留在列表中。录入单笔善款按条件查询后添加身份。</Text>
    </Stack>
  );
}

function AdminIdentityNew(props: { ctx: Ctx }) {
  const [platform, setPlatform] = useState("微信支付");
  const [pid, setPid] = useState("oDemo002");
  const [anon, setAnon] = useState(true);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const identityDraft = (): EntrySeed | null => {
    const key = pid.trim();
    const platforms: PayPlatform[] = ["微信支付", "支付宝", "线下公益"];
    const picked = platforms.find((item) => item === platform);
    if (!picked) {
      setError("平台不在清单中。未保存。");
      return null;
    }
    if (!key || key.length > 64) {
      setError("平台用户 ID 必填，且不超过 64 个字符。未保存。");
      return null;
    }
    if (allIdentities().some((item) => item.platform === picked && item.pid === key)) {
      setError("该身份键已经存在。未保存。");
      return null;
    }
    if (bio.length > 200) {
      setError("个人说明超出 200 字。未保存。");
      return null;
    }
    const trimmed = phone.trim();
    if (trimmed && !/^\d{11}$/.test(trimmed)) {
      setError("手机号需为 11 位，或留空。未保存。");
      return null;
    }
    setError("");
    return {
      platform: picked,
      pid: key,
      phone: trimmed,
      mask: trimmed ? `${trimmed.slice(0, 3)}****${trimmed.slice(7)}` : "",
      display: name.trim(),
      anon,
      bio,
    };
  };
  return (
    <Stack gap={8}>
      <Button variant="ghost" onClick={() => props.ctx.open("a-identities")}>返回</Button>
      <Text size="small" tone="secondary">保存只创建捐款人，不产生善款，修改时间为空。保存并录入捐款会打开录入单笔善款，并带上刚保存的身份。平台和平台用户 ID 创建后不能改。</Text>
      <Grid columns={props.ctx.adminWide ? 2 : 1} gap={10}>
      <Field label="平台">
        <Select
          value={platform}
          onChange={setPlatform}
          options={[
            { value: "微信支付", label: "微信支付" },
            { value: "支付宝", label: "支付宝" },
            { value: "线下公益", label: "线下公益" },
          ]}
        />
      </Field>
        <Field label="平台用户 ID" hint="最长 64 个字符。与平台组成身份键。">
          <TextInput value={pid} onChange={setPid} />
        </Field>
      </Grid>
      <Row gap={8} align="center">
        <Text size="small">匿名（默认是）</Text>
        <Toggle checked={anon} onChange={setAnon} />
      </Row>
      <Field label="姓名">
        <TextInput value={name} onChange={setName} />
      </Field>
      <Field label="个人说明">
        <TextArea value={bio} onChange={setBio} rows={2} />
      </Field>
      <Field label="手机号" hint="选填。11 位中国大陆手机号。捐款人不能修改，批量导入有值时会更新。">
        <TextInput value={phone} onChange={setPhone} />
      </Field>
      {error ? <Callout tone="warning">{error}</Callout> : null}
      <Row justify="end" gap={8} wrap>
        <Button
          variant="secondary"
          onClick={() => {
            const seed = identityDraft();
            if (!seed) return;
            props.ctx.openEntry(seed, "身份已保存。录入单笔善款已带上这条捐款人，尚未产生善款。");
          }}
        >
          保存并录入捐款
        </Button>
        <Button
          variant="primary"
          onClick={() => {
            if (!identityDraft()) return;
            props.ctx.showIdentity("id0");
            props.ctx.open("a-identity", "身份已创建，尚未产生善款。此处打开示例身份：微信支付 oNew001。");
          }}
        >
          保存
        </Button>
      </Row>
    </Stack>
  );
}

function AdminIdentity(props: { ctx: Ctx }) {
  const wide = props.ctx.adminWide;
  const seed = identityById(props.ctx.identityId, props.ctx.identityEdits);
  const [gone] = useCanvasState<string[]>("gone-projects", []);
  const rows = keptGifts(props.ctx.goneGifts).filter((gift) => identityIdOf(gift) === seed.id);
  const total = rows.reduce((sum, gift) => sum + gift.amount, 0);
  const projectCell = (gift: Gift) => {
    const projectId = giftProjectId(gift.projectId, gone);
    const project = projectId ? projectById(projectId) : undefined;
    if (!project) return "尚未安排";
    return <CellLink onClick={() => props.ctx.showAdminProject(project.id)}>{project.name}</CellLink>;
  };
  return (
    <Stack gap={8}>
      <Notice text={props.ctx.notice} />
      <Button variant="ghost" onClick={() => props.ctx.open("a-identities")}>返回捐款人列表</Button>
      <Text size="small" tone="tertiary">{seed.no}</Text>
      {wide ? (
        <Stack gap={4}>
          <Row gap={8} align="center" wrap>
            <Text weight="semibold">{seed.display || "—"}</Text>
            <Pill size="sm">{seed.anon ? "匿名" : "不匿名"}</Pill>
            <Reveal mask={seed.mask || "未填写"} full={seed.phone} />
          </Row>
          <Text size="small" tone="secondary">{seed.pid} · {seed.platform}</Text>
          <Text size="small">个人说明：{seed.bio || "空"}</Text>
          <Text size="small" tone="secondary">修改时间：{seed.editedAt || "无"}</Text>
        </Stack>
      ) : (
        <>
          <Text weight="semibold">{seed.platform} · {seed.pid}</Text>
          <Text size="small">{seed.anon ? "匿名" : "不匿名"} · 姓名 {seed.display || "空"}</Text>
          <Text size="small">个人说明：{seed.bio || "空"}</Text>
          <Row gap={8} align="center">
            <Text size="small">手机号</Text>
            <Reveal mask={seed.mask || "未填写"} full={seed.phone} />
          </Row>
          <Text size="small" tone="secondary">修改时间：{seed.editedAt || "无"}</Text>
        </>
      )}
      <Row justify="end">
        <Button variant="secondary" onClick={() => props.ctx.open("a-identity-edit")}>更正匿名、姓名、个人说明</Button>
      </Row>
      <Divider />
      <SectionList
        title="名下善款"
        wide={wide}
        infinite={!wide}
        syncFold={true}
        openFold={true}
        dockQuery={wide}
        extra={wide ? <Text size="small" tone="secondary">捐赠次数 {rows.length} 次 · 捐赠总额 {yuan(total)}</Text> : undefined}
        fields={[
          { id: "order", label: "订单编号", kind: wide ? "key" : "name", placeholder: "订单编号" },
          { id: "arrange", label: "是否绑定项目", kind: "category", ...(wide ? {} : { choices: "radio" as const }), options: ["全部", "已绑定", "未绑定"] },
          { id: "from", label: "捐款日期起", kind: wide ? "name" : "time", placeholder: "YYYY-MM-DD" },
          { id: "to", label: "捐款日期止", kind: wide ? "name" : "time", placeholder: "YYYY-MM-DD" },
        ]}
        rows={rows}
        match={(gift, values) => {
          const projectId = giftProjectId(gift.projectId, gone);
          const arrange = values.arrange ?? "全部";
          if (queryText(values, "order") && !hasText(gift.order, queryText(values, "order"))) return false;
          if ((arrange === "已安排" || arrange === "已绑定") && !projectId) return false;
          if ((arrange === "尚未安排" || arrange === "未绑定") && projectId) return false;
          return inDates(gift.date, queryText(values, "from"), queryText(values, "to"));
        }}
        empty="没有符合条件的善款。"
        idleEmpty="还没有善款。到善款列表录入单笔善款，并查询添加此身份。"
        columns={{
          headers: ["订单编号", "金额", "日期", "项目"],
          align: ["left", "right", "left", "left"],
          cells: (gift) => [
            gift.order,
            yuan(gift.amount),
            gift.date,
            projectCell(gift),
          ],
        }}
        render={(gift) => {
          const projectId = giftProjectId(gift.projectId, gone);
          const project = projectId ? projectById(projectId) : undefined;
          return (
            <RecordCard
              key={gift.id}
              name={yuan(gift.amount)}
              date={gift.date}
            >
              <Text size="small" tone="secondary" style={{ overflowWrap: "anywhere" }}>{gift.order}</Text>
              <Text size="small" tone="secondary">{project ? project.name : "尚未安排"}</Text>
            </RecordCard>
          );
        }}
      />
    </Stack>
  );
}

function AdminIdentityEdit(props: { ctx: Ctx }) {
  const seed = identityById(props.ctx.identityId, props.ctx.identityEdits);
  const [anon, setAnon] = useState(seed.anon);
  const [name, setName] = useState(seed.display);
  const [bio, setBio] = useState(seed.bio);
  return (
    <Stack gap={8}>
      <Button variant="ghost" onClick={() => props.ctx.open("a-identity")}>返回</Button>
      <Text size="small" tone="secondary">已有修改时间也可以更正。保存后修改时间清空，也不新增善款。手机号不在本页修改。</Text>
      <Row gap={8} align="center">
        <Text size="small">匿名</Text>
        <Toggle checked={anon} onChange={setAnon} />
      </Row>
      <Field label="姓名">
        <TextInput value={name} onChange={setName} />
      </Field>
      <Field label="个人说明">
        <TextArea value={bio} onChange={setBio} rows={3} />
      </Field>
      <Row justify="end">
        <Button variant="primary" onClick={() => { props.ctx.saveIdentityEdit(seed.id, anon, name, bio); props.ctx.open("a-identity", "三项已更新。修改时间已清空。"); }}>保存</Button>
      </Row>
    </Stack>
  );
}

function AdminPickGift(props: { ctx: Ctx }) {
  const wide = props.ctx.adminWide;
  const [gone] = useCanvasState<string[]>("gone-projects", []);
  const [picked, setPicked] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useCanvasState("page-size", 10);
  const project = projectById(props.ctx.projectId) ?? PROJECTS[1];
  const pool = keptGifts(props.ctx.goneGifts).filter((gift) => !giftProjectId(gift.projectId, gone)).slice().sort((a, b) => b.date.localeCompare(a.date));
  const chosen = pool.filter((gift) => picked.includes(gift.id));
  const hits = pool.filter((gift) => !picked.includes(gift.id));
  const balance = balanceOf(project) + chosen.reduce((sum, gift) => sum + gift.amount, 0);
  const mobileSize = 5;
  const mobilePages = Math.max(1, Math.ceil(hits.length / mobileSize));
  const mobilePage = Math.min(Math.max(1, page), mobilePages);
  const mobileHits = hits.slice((mobilePage - 1) * mobileSize, mobilePage * mobileSize);
  const giftCells = (gift: Gift, action: Kids) => [
    gift.order,
    yuan(gift.amount),
    gift.date,
    gift.platform,
    gift.pid,
    publicName(gift, true),
    action,
  ];
  return (
    <Stack gap={8}>
      <Button variant="ghost" onClick={() => props.ctx.open("a-project")}>返回</Button>
      <Row gap={24} align="center" wrap>
        <Text weight="semibold">{project.name}</Text>
        <Text size="small">结余 {yuan(balance)}</Text>
      </Row>
      <Text weight="semibold">新增善款</Text>
      {chosen.length === 0 ? <Text size="small" tone="secondary">还没有新分配的善款。</Text> : null}
      {wide && chosen.length > 0 ? (
        <Table
          headers={["订单编号", "金额", "日期", "平台", "平台用户 ID", "姓名", ""]}
          columnAlign={["left", "right", "left", "left", "left", "left", "right"]}
          rows={chosen.map((gift) => giftCells(
            gift,
            <Button key={`${gift.id}-rm`} variant="ghost" onClick={() => setPicked((prev) => prev.filter((id) => id !== gift.id))}>解除绑定</Button>,
          ))}
          striped
        />
      ) : null}
      {!wide ? chosen.map((gift) => (
        <RecordCard
          key={gift.id}
          name={publicName(gift, true)}
          date={gift.date}
          action={<Button variant="ghost" onClick={() => setPicked((prev) => prev.filter((id) => id !== gift.id))}>解除绑定</Button>}
        >
          <Text size="small" tone="secondary">{yuan(gift.amount)} · {productName(gift)}</Text>
          <Text size="small" tone="secondary" style={{ overflowWrap: "anywhere" }}>订单 {gift.order} · {gift.pid}</Text>
        </RecordCard>
      )) : null}
      <Text weight="semibold">尚未安排的善款</Text>
      <Text size="small" tone="secondary">按捐款日期从新到旧分页。桌面每页 10 条，移动每页 5 条。分配的是全额。</Text>
      {pool.length === 0 ? <Text size="small" tone="secondary">当前没有尚未安排的善款。</Text> : null}
      {hits.length > 0 && wide ? (
        <Table
          headers={["订单编号", "金额", "日期", "平台", "平台用户 ID", "姓名", ""]}
          columnAlign={["left", "right", "left", "left", "left", "left", "right"]}
          rows={takePage(hits, page, false, pageSize).map((gift) => giftCells(
            gift,
            <Button key={`${gift.id}-add`} variant="primary" onClick={() => setPicked((prev) => (prev.includes(gift.id) ? prev : [...prev, gift.id]))}>分配到这个项目</Button>,
          ))}
          striped
        />
      ) : null}
      {!wide ? mobileHits.map((gift) => (
        <RecordCard
          key={gift.id}
          name={publicName(gift, true)}
          date={gift.date}
          action={<Button variant="primary" onClick={() => setPicked((prev) => (prev.includes(gift.id) ? prev : [...prev, gift.id]))}>分配到这个项目</Button>}
        >
          <Text size="small" tone="secondary">{yuan(gift.amount)} · {productName(gift)}</Text>
          <Text size="small" tone="secondary" style={{ overflowWrap: "anywhere" }}>订单 {gift.order} · {gift.pid}</Text>
        </RecordCard>
      )) : null}
      {hits.length > 0 ? (
        wide
          ? <Pager page={page} total={hits.length} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} />
          : <PersonStepPager page={page} total={hits.length} pageSize={5} onPage={setPage} />
      ) : null}
    </Stack>
  );
}

function AdminProjects(props: { ctx: Ctx }) {
  const wide = props.ctx.adminWide;
  const fields: QueryField[] = [
    { id: "status", label: "状态", kind: "category", ...(wide ? {} : { choices: "radio" as const }), options: ["全部", "进行中", "已完成", "已关闭"] },
    { id: "balance", label: "结余", kind: "category", ...(wide ? {} : { choices: "radio" as const }), options: ["全部", "超支", "未超支"] },
    { id: "no", label: "编号", kind: "other", placeholder: "编号" },
    { id: "name", label: "名称", kind: "other", placeholder: "名称" },
    { id: "personId", label: "受助人ID", kind: "other", placeholder: "受助人ID" },
    { id: "person", label: "受助人姓名/手机号", kind: "other", placeholder: "受助人姓名/手机号" },
    { id: "from", label: "开始日期起", kind: "time", placeholder: "YYYY-MM-DD" },
    { id: "to", label: "开始日期止", kind: "time", placeholder: "YYYY-MM-DD" },
  ];
  const [query, setQuery] = useState<Record<string, string>>(() => blankQuery(fields));
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useCanvasState("page-size", 10);
  const [gone] = useCanvasState<string[]>("gone-projects", []);
  const status = query.status ?? "全部";
  const balance = query.balance ?? "全部";
  const personId = queryText(query, "personId");
  const personWho = queryText(query, "person");
  const list = withoutGone(gone).filter((project) => {
    if (queryText(query, "no") && !hasText(project.no, queryText(query, "no"))) return false;
    if (queryText(query, "name") && !hasText(project.name, queryText(query, "name"))) return false;
    if (status !== "全部" && project.status !== status) return false;
    if (balance === "超支" && !isOver(project)) return false;
    if (balance === "未超支" && isOver(project)) return false;
    if (!inDates(project.start, queryText(query, "from"), queryText(query, "to"))) return false;
    const people = PEOPLE.filter((person) => person.projects.includes(project.id));
    if (personId && !people.some((person) => hasText(person.idNo, personId))) return false;
    if (personWho && !people.some((person) => hasText(person.name, personWho))) return false;
    return true;
  }).slice().sort((a, b) => b.start.localeCompare(a.start));
  const rows = takePage(list, page, !props.ctx.adminWide, pageSize);
  const [queryOpen, setQueryOpen] = useState(false);
  const queryForm = <QueryForm key={wide ? "desk" : "phone"} wide={wide} showFold={!wide} fields={fields} onApply={(next) => { setQuery(next); setPage(1); }} />;
  if (!wide) {
    return (
      <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
        <div className="glimmer-fit" style={{ flex: 1, minHeight: 0, overflowX: "hidden", overflowY: "auto" }}>
          <Stack gap={10}>
            <Notice text={props.ctx.notice} />
            {list.length === 0 ? <Text tone="secondary">没有符合条件的项目。</Text> : null}
            {rows.map((project) => (
              <Hit key={project.id} onClick={() => props.ctx.showAdminProject(project.id)}>
                <ProjectLines p={project} admin spread />
              </Hit>
            ))}
            <Pager page={page} total={list.length} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} infinite />
          </Stack>
        </div>
        <Stack gap={8}>
          <QueryDock open={queryOpen} onToggle={() => setQueryOpen((open) => !open)}>
            {queryForm}
          </QueryDock>
          <Row justify="end">
            <Button variant="primary" onClick={() => { props.ctx.setLockPerson(false); props.ctx.open("a-project-new"); }}>新建项目</Button>
          </Row>
        </Stack>
      </div>
    );
  }
  return (
    <Stack gap={10}>
      <Notice text={props.ctx.notice} />
      <Row justify="end">
        <Button variant="primary" onClick={() => { props.ctx.setLockPerson(false); props.ctx.open("a-project-new"); }}>新建项目</Button>
      </Row>
      {queryForm}
      {list.length === 0 ? <Text tone="secondary">没有符合条件的项目。</Text> : null}
      <Table
        headers={["编号", "名称", "状态", "开始日期", "分配的善款", "项目支出", "结余", "受助人"]}
        columnAlign={["left", "left", "left", "left", "right", "right", "right", "right"]}
        rows={rows.map((project) => [
          <CellLink key={project.id} onClick={() => props.ctx.showAdminProject(project.id)}>{project.no}</CellLink>,
          <Row key={`${project.id}-name`} gap={6} align="center" wrap>
            <Text as="span">{project.name}</Text>
            {isOver(project) ? <Pill size="sm" active>超支</Pill> : null}
          </Row>,
          project.status,
          project.start,
          yuan(project.income),
          yuan(project.expense),
          yuan(balanceOf(project)),
          `${project.people} 名`,
        ])}
        striped
      />
      <Pager page={page} total={list.length} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} />
    </Stack>
  );
}

function AdminProjectNew(props: { ctx: Ctx }) {
  const wide = props.ctx.adminWide;
  const locked = props.ctx.lockPerson ? personById(props.ctx.personId) : undefined;
  const [name, setName] = useState("");
  const [summary, setSummary] = useState("");
  const [start, setStart] = useState("2026-10-19");
  const [picked, setPicked] = useState<string[]>(locked ? [locked.id] : []);
  const [error, setError] = useState("");
  const [queryOpen, setQueryOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const contactFields: QueryField[] = [
    { id: "no", label: "编号", kind: "name", placeholder: "编号" },
    { id: "who", label: "姓名/手机号", kind: "name", placeholder: "姓名或手机号" },
  ];
  const [query, setQuery] = useState<Record<string, string>>(() => blankQuery(contactFields));
  const save = () => {
    if (!name.trim() || name.length > 50 || !summary.trim() || !start) {
      setError("请补全必填项。名称不超过 50 字。");
      return;
    }
    if (picked.length === 0) {
      setError("请至少选择一名受助人。");
      return;
    }
    props.ctx.showAdminProject("xm3");
    props.ctx.open("a-project", "已创建，状态为进行中，三项金额为 0。此处用「冬季取暖」代表刚创建、尚无善款的项目。");
  };
  const form = (
    <Stack gap={8}>
      <Button variant="ghost" onClick={() => props.ctx.open(locked ? "a-person" : "a-projects")}>返回</Button>
      <Field label="项目名称" hint="不超过 50 字。">
        <TextInput value={name} onChange={setName} />
      </Field>
      <Field label="项目简介">
        <TextArea value={summary} onChange={setSummary} rows={2} />
      </Field>
      <Field label="开始日期">
        <TextInput value={start} onChange={setStart} />
      </Field>
      <PersonQuery
        ctx={props.ctx}
        picked={picked}
        lockedId={locked?.id}
        allowCreate
        foldAdd
        recent
        noun="受助人"
        contact
        hideForm={!wide}
        query={wide ? undefined : query}
        onQuery={wide ? undefined : setQuery}
        addOpen={wide ? undefined : addOpen}
        onAddOpen={wide ? undefined : (open) => { setAddOpen(open); if (!open) setQueryOpen(false); }}
        onAdd={(id) => setPicked((prev) => (prev.includes(id) ? prev : [...prev, id]))}
        onRemove={(id) => setPicked((prev) => prev.filter((item) => item !== id))}
      />
      {error ? <Callout tone="warning">{error}</Callout> : null}
      {wide ? null : <Divider />}
      <Row justify="end">
        <Button variant="primary" onClick={save}>保存</Button>
      </Row>
    </Stack>
  );
  if (!wide) {
    return (
      <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
        <div className="glimmer-fit" style={{ flex: 1, minHeight: 0, overflowX: "hidden", overflowY: "auto" }}>
          {form}
        </div>
        {addOpen ? (
          <QueryDock open={queryOpen} onToggle={() => setQueryOpen((open) => !open)}>
            <QueryForm wide={false} fields={contactFields} onApply={setQuery} />
          </QueryDock>
        ) : null}
      </div>
    );
  }
  return form;
}

function AdminProject(props: { ctx: Ctx }) {
  const project = projectById(props.ctx.projectId) ?? PROJECTS[1];
  const [status, setStatus] = useState(project.status);
  const [removed, setRemoved] = useState(false);
  const [msg, setMsg] = useState("");
  const [goneUpdates, setGoneUpdates] = useState<string[]>([]);
  const [releasedGifts, setReleasedGifts] = useState<string[]>([]);
  const [, setEditNo] = useCanvasState("progress-edit", "");
  const [, setExpenseNo] = useCanvasState("expense-edit", "");
  const people = PEOPLE.filter((p) => p.projects.includes(project.id) && !(removed && p.id === "p2"));
  const running = status === "进行中";
  const wide = props.ctx.adminWide;
  const updates = UPDATES.filter((update) => update.projectId === project.id && !goneUpdates.includes(update.no)).sort((a, b) => b.date.localeCompare(a.date));
  const editUpdate = (no: string) => {
    setEditNo(no);
    props.ctx.open("a-progress-edit");
  };
  const deleteUpdate = (no: string) => {
    setGoneUpdates((prev) => (prev.includes(no) ? prev : [...prev, no]));
    setMsg("已删除。公开页面也不再展示。");
  };
  const editExpense = (no: string) => {
    setExpenseNo(no);
    props.ctx.open("a-expense-edit");
  };
  const boundGifts = keptGifts(props.ctx.goneGifts)
    .filter((gift) => gift.projectId === project.id && !releasedGifts.includes(gift.id))
    .sort((a, b) => b.date.localeCompare(a.date));
  const dropPerson = () => {
    if (people.length <= 1) setMsg("项目至少保留一名受助人。");
    else {
      setRemoved(true);
      setMsg("已移除。对方登录后不再在这个项目上看到「有我」。");
    }
  };
  const removePerson = (personId: string) => (
    <Button key={`${personId}-rm`} variant="ghost" onClick={dropPerson}>移除</Button>
  );
  const releaseGift = (gift: Gift) => {
    setReleasedGifts((prev) => (prev.includes(gift.id) ? prev : [...prev, gift.id]));
    setMsg("已撤销分配。这笔不再挂在项目上，合计会减去这笔全额。");
  };
  const personLabel = (person: Person) => `${person.name} ${person.phoneMask || "—"}`;
  const personNo = (person: Person) => <Reveal key={`${person.id}-no`} mask={person.mask} full={person.idNo} />;
  const personPhone = (person: Person) => person.phone && person.phoneMask
    ? <Reveal key={`${person.id}-phone`} mask={person.phoneMask} full={person.phone} />
    : "—";
  return (
    <Stack gap={8}>
      <Notice text={props.ctx.notice} />
      <Row justify="space-between" align="start" gap={8} style={{ flexWrap: "nowrap" }}>
        <Stack gap={4} style={{ flex: 1, minWidth: 0 }}>
          <Row gap={6} wrap>
            <Text weight="semibold">{project.name}</Text>
            <Pill size="sm" active={running}>{status}</Pill>
            {isOver(project) ? <Pill size="sm" active>超支</Pill> : null}
          </Row>
          <Text size="small" tone="tertiary">{project.no}</Text>
        </Stack>
        <Button variant="ghost" style={{ whiteSpace: "nowrap", flex: "0 0 auto" }} onClick={() => props.ctx.open("a-projects")}>返回列表</Button>
      </Row>
      {project.cover ? <Cover /> : null}
      <Text size="small">{project.summary}</Text>
      <Text size="small" tone="secondary">{project.start}</Text>
      <AmountLine project={project} />
      {msg ? <Callout tone="info">{msg}</Callout> : null}
      <Row gap={8} wrap justify="end">
        {running ? <Button variant="secondary" onClick={() => props.ctx.open("a-project-edit")}>编辑</Button> : null}
        {running ? <Button variant="ghost" onClick={() => setStatus("已完成")}>标记完成</Button> : null}
        {running ? <Button variant="ghost" onClick={() => setStatus("已关闭")}>标记关闭</Button> : null}
        {!running ? <Button variant="secondary" onClick={() => setStatus("进行中")}>改回进行中</Button> : null}
      </Row>
      <Divider />
      {wide ? (
        <Stack gap={8}>
          <SectionTitle
            title="受助人"
            action={running ? <Button variant="secondary" onClick={() => props.ctx.open("a-add-person")}>追加项目受助人</Button> : undefined}
          />
          {people.length === 0 ? <Text size="small" tone="secondary">还没有受助人。</Text> : (
            <Table
              headers={running ? ["受助人", "编号", "备注", ""] : ["受助人", "编号", "备注"]}
              columnAlign={running ? ["left", "left", "left", "right"] : ["left", "left", "left"]}
              striped
              rows={people.map((person) => {
                const row = [
                  <CellLink key={person.id} onClick={() => props.ctx.showPerson(person.id)}>{personLabel(person)}</CellLink>,
                  personNo(person),
                  person.note || "无",
                ];
                return running ? [...row, removePerson(person.id)] : row;
              })}
            />
          )}
        </Stack>
      ) : (
        <Stack gap={8}>
          <SectionTitle
            title="受助人"
            action={running ? <Button variant="secondary" onClick={() => props.ctx.open("a-add-person")}>追加项目受助人</Button> : undefined}
          />
          {people.length === 0 ? <Text size="small" tone="secondary">还没有受助人。</Text> : people.map((person, index) => {
            const card = (
              <RecordCard key={person.id} name={<CellLink onClick={() => props.ctx.showPerson(person.id)}>{personLabel(person)}</CellLink>} line={index < people.length - 1}>
                <div style={{ textAlign: "left" }}>{personNo(person)}</div>
                <Text size="small" tone="secondary">{person.note || "无"}</Text>
              </RecordCard>
            );
            return running ? (
              <SwipeAction key={person.id} label="移除" onAction={dropPerson}>{card}</SwipeAction>
            ) : card;
          })}
        </Stack>
      )}
      <Divider />
      {wide ? (
        <Stack gap={8}>
          <SectionTitle
            title="近况"
            action={running ? <Button variant="secondary" onClick={() => props.ctx.open("a-progress")}>发布项目近况</Button> : undefined}
          />
          {updates.length === 0 ? <Text size="small" tone="secondary">暂无近况。</Text> : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, minWidth: 0 }}>
              {updates.map((update) => (
                <ProgressCard
                  key={update.no}
                  update={update}
                  sideBySide
                  showNo={false}
                  onEdit={() => editUpdate(update.no)}
                  onDelete={() => deleteUpdate(update.no)}
                />
              ))}
            </div>
          )}
        </Stack>
      ) : (
        <FoldList
          title="近况"
          rows={updates}
          empty="暂无近况。"
          step={2}
          action={running ? <Button variant="secondary" onClick={() => props.ctx.open("a-progress")}>发布项目近况</Button> : undefined}
          render={(update) => (
            <ProgressCard
              key={update.no}
              update={update}
              showNo={false}
              onEdit={() => editUpdate(update.no)}
              onDelete={() => deleteUpdate(update.no)}
            />
          )}
        />
      )}
      <Divider />
      <FoldList
        title="善款"
        wide={wide}
        fold={!wide}
        step={wide ? 10 : 5}
        stepBack={wide}
        action={<Button variant="secondary" onClick={() => props.ctx.open("a-pick-gift")}>分配更多善款</Button>}
        rows={boundGifts}
        empty="还没有有效绑定。"
        columns={{
          headers: ["捐款人", "金额", "日期", ""],
          align: ["left", "right", "left", "right"],
          cells: (gift) => [
            <CellLink key={gift.id} onClick={() => props.ctx.showIdentity(identityIdOf(gift))}>{`${gift.display.trim() || "—"} ${gift.mask || "未填写"}`}</CellLink>,
            yuan(gift.amount),
            gift.date,
            <Row key={`${gift.id}-ops`} gap={6} justify="end">
              <Button variant="secondary" onClick={() => releaseGift(gift)}>撤销分配</Button>
            </Row>,
          ],
        }}
        render={(gift) => (
          <SwipeAction key={gift.id} label="撤销分配" onAction={() => releaseGift(gift)}>
            <RecordCard
              name={<CellLink onClick={() => props.ctx.showIdentity(identityIdOf(gift))}>{`${gift.display.trim() || "—"} ${gift.mask || "未填写"}`}</CellLink>}
              date={gift.date}
            >
              <Text size="small">{yuan(gift.amount)}</Text>
            </RecordCard>
          </SwipeAction>
        )}
      />
      <Divider />
      <FoldList
        title="善款用途"
        wide={wide}
        fold={!wide}
        step={wide ? 10 : 5}
        stepBack={wide}
        action={<Button variant="primary" onClick={() => props.ctx.open("a-expense")}>登记善款用途</Button>}
        rows={EXPENSES.filter((expense) => expense.projectId === project.id && !props.ctx.goneExpenses.includes(expense.no)).sort((a, b) => b.date.localeCompare(a.date))}
        empty="暂无善款用途。"
        columns={{
          headers: ["类别", "金额", "日期", "说明", ""],
          align: ["left", "right", "left", "left", "right"],
          cells: (expense) => [
            expense.cat,
            yuan(expense.amount),
            expense.date,
            expense.note,
            <Row key={`${expense.no}-ops`} gap={6} justify="end" wrap>
              <Button variant="ghost" onClick={() => editExpense(expense.no)}>编辑</Button>
              <Button variant="secondary" onClick={() => { props.ctx.dropExpense(expense.no); setMsg("已删除。公开页面也不再展示，合计会减去这笔。"); }}>删除</Button>
            </Row>,
          ],
        }}
        render={(expense) => (
          <SwipeAction
            key={expense.no}
            actions={[
              { label: "编辑", onAction: () => editExpense(expense.no) },
              { label: "删除", onAction: () => { props.ctx.dropExpense(expense.no); setMsg("已删除。公开页面也不再展示，合计会减去这笔。"); } },
            ]}
          >
            <RecordCard name={expense.cat} date={expense.date}>
              <Text size="small" tone="secondary">{yuan(expense.amount)}</Text>
              <Text size="small" tone="secondary">{expense.note}</Text>
            </RecordCard>
          </SwipeAction>
        )}
      />
    </Stack>
  );
}

function AdminProjectEdit(props: { ctx: Ctx }) {
  const project = projectById(props.ctx.projectId) ?? PROJECTS[1];
  const [name, setName] = useState(project.name);
  const [summary, setSummary] = useState(project.summary);
  const [start, setStart] = useState(project.start);
  if (project.status !== "进行中") {
    return (
      <Stack gap={8}>
        <Callout tone="info">已完成或已关闭要先改回进行中，才能编辑。</Callout>
        <Button variant="ghost" onClick={() => props.ctx.open("a-project")}>返回详情</Button>
      </Stack>
    );
  }
  return (
    <Stack gap={8}>
      <Button variant="ghost" onClick={() => props.ctx.open("a-project")}>返回</Button>
      <Field label="项目名称"><TextInput value={name} onChange={setName} /></Field>
      <Field label="项目简介"><TextArea value={summary} onChange={setSummary} rows={2} /></Field>
      <Field label="开始日期"><TextInput value={start} onChange={setStart} /></Field>
      <Text size="small" tone="tertiary">受益人的追加和移除在项目详情里做。</Text>
      <Row justify="end">
        <Button variant="primary" onClick={() => props.ctx.open("a-project", "资料已更新，状态仍是进行中。")}>保存</Button>
      </Row>
    </Stack>
  );
}

function AdminAddPerson(props: { ctx: Ctx }) {
  const project = projectById(props.ctx.projectId) ?? PROJECTS[1];
  const [picked, setPicked] = useState<string[]>([]);
  return (
    <Stack gap={8}>
      <Button variant="ghost" onClick={() => props.ctx.open("a-project")}>返回</Button>
      <Text size="small" tone="secondary">只在尚未关联到「{project.name}」的档案中查询。</Text>
      <PersonQuery
        ctx={props.ctx}
        recent
        picked={picked}
        excludeIds={PEOPLE.filter((person) => person.projects.includes(project.id)).map((person) => person.id)}
        onAdd={(id) => setPicked((prev) => (prev.includes(id) ? prev : [...prev, id]))}
        onRemove={(id) => setPicked((prev) => prev.filter((item) => item !== id))}
      />
      <Row justify="end">
        <Button variant="primary" disabled={picked.length === 0} onClick={() => props.ctx.open("a-project", "已追加。对方尚未登录也不影响，绑定成功后即可看到「有我」。")}>保存</Button>
      </Row>
    </Stack>
  );
}

function AdminExpense(props: { ctx: Ctx; mode?: "edit" }) {
  const [editNo] = useCanvasState("expense-edit", "");
  const editing = props.mode === "edit" ? EXPENSES.find((item) => item.no === editNo && !props.ctx.goneExpenses.includes(item.no)) : undefined;
  const [date, setDate] = useState(editing?.date ?? "2026-10-19");
  const [cat, setCat] = useState(editing?.cat ?? "物资采购");
  const [amount, setAmount] = useState(editing ? String(editing.amount) : "");
  const [note, setNote] = useState(editing?.note ?? "");
  const [error, setError] = useState("");
  if (props.mode === "edit" && !editing) {
    return (
      <Stack gap={8}>
        <Button variant="ghost" onClick={() => props.ctx.open("a-project")}>返回详情</Button>
        <Callout tone="warning">这条开销已经不在。</Callout>
      </Stack>
    );
  }
  return (
    <Stack gap={8}>
      <Button variant="ghost" onClick={() => props.ctx.open("a-project")}>返回</Button>
      <Text size="small" tone="secondary">开销不改写某一笔善款，也不填写分摊对象。大于结余时仍然保存，并标记超支。</Text>
      <Field label="开销日期"><TextInput value={date} onChange={setDate} /></Field>
      <Field label="类别">
        <Select
          value={cat}
          onChange={setCat}
          options={["物资采购", "交通食宿", "人员补贴", "其他"].map((v) => ({ value: v, label: v }))}
        />
      </Field>
      <Field label="金额"><TextInput value={amount} onChange={setAmount} /></Field>
      <Field label="说明"><TextArea value={note} onChange={setNote} rows={2} /></Field>
      {error ? <Callout tone="warning">{error}</Callout> : null}
      <Row justify="end">
        <Button
          variant="primary"
          onClick={() => {
            const n = Number(amount);
            if (!date || !cat || !note.trim() || !(n > 0)) {
              setError("请填写不晚于今天的日期、类别、大于 0 的金额，以及公开说明。");
              return;
            }
            props.ctx.open("a-project", props.mode === "edit" ? "开销已更新，合计与结余已重算。" : n > 1000 ? "已保存。结余为负，页面标记超支。" : "已登记开销，合计与结余已重算。");
          }}
        >
          保存
        </Button>
      </Row>
    </Stack>
  );
}

function AdminProgress(props: { ctx: Ctx; mode?: "edit" }) {
  const project = projectById(props.ctx.projectId) ?? PROJECTS[1];
  const [editNo] = useCanvasState("progress-edit", "");
  const editing = props.mode === "edit" ? UPDATES.find((item) => item.no === editNo) : undefined;
  const [date, setDate] = useState(editing?.date ?? "2026-10-19");
  const [title, setTitle] = useState(editing?.title ?? "");
  const [body, setBody] = useState(editing?.body ?? "");
  if (props.mode === "edit" && !editing) {
    return (
      <Stack gap={8}>
        <Callout tone="info">没有找到这条进展。</Callout>
        <Button variant="ghost" onClick={() => props.ctx.open("a-project")}>返回详情</Button>
      </Stack>
    );
  }
  if (props.mode !== "edit" && project.status !== "进行中") {
    return (
      <Stack gap={8}>
        <Callout tone="info">已完成或已关闭的项目没有「发布项目近况」。已发布的仍可在详情中编辑或删除。</Callout>
        <Button variant="ghost" onClick={() => props.ctx.open("a-project")}>返回详情</Button>
      </Stack>
    );
  }
  return (
    <Stack gap={8}>
      <Button variant="ghost" onClick={() => props.ctx.open("a-project")}>返回</Button>
      <Field label="日期"><TextInput value={date} onChange={setDate} /></Field>
      <Field label="标题"><TextInput value={title} onChange={setTitle} /></Field>
      <Field label="正文"><TextArea value={body} onChange={setBody} rows={3} /></Field>
      <Text size="small" tone="tertiary">图片选填。</Text>
      <Row justify="end">
        <Button
          variant="primary"
          onClick={() => props.ctx.open("a-project", props.mode === "edit" ? "进展已更新。" : "已发布。公开详情同时能看到。编号形如 JZ202610190001。")}
        >
          {props.mode === "edit" ? "保存" : "发布"}
        </Button>
      </Row>
    </Stack>
  );
}

function AdminPeople(props: { ctx: Ctx }) {
  const wide = props.ctx.adminWide;
  const fields: QueryField[] = [
    { id: "name", label: "姓名", kind: "name", placeholder: "姓名" },
    { id: "id", label: "唯一 ID", kind: wide ? "key" : "name", placeholder: "唯一 ID" },
  ];
  const [query, setQuery] = useState<Record<string, string>>(() => blankQuery(fields));
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useCanvasState("page-size", 10);
  const [queryOpen, setQueryOpen] = useState(false);
  const name = queryText(query, "name");
  const idNo = queryText(query, "id");
  const list = PEOPLE.filter((person) => hasText(person.name, name) && (!idNo || containsQuery(idNo, [person.idNo, person.mask])));
  const rows = takePage(list, page, !wide, pageSize);
  const queryForm = <QueryForm key={wide ? "desk" : "phone"} wide={wide} fields={fields} onApply={(next) => { setQuery(next); setPage(1); }} />;
  const create = (
    <Row justify="end">
      <Button variant="primary" onClick={() => props.ctx.open("a-person-new")}>新建受益人</Button>
    </Row>
  );
  const cards = rows.map((person) => (
    <RecordCard
      key={person.id}
      name={person.name}
      aside={<span onClick={(event: { stopPropagation: () => void }) => event.stopPropagation()}><Reveal mask={person.mask} full={person.idNo} /></span>}
      onClick={() => props.ctx.showPerson(person.id)}
    >
      <Text size="small" tone="secondary">{person.note || "无"}</Text>
    </RecordCard>
  ));
  if (!wide) {
    return (
      <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
        <div className="glimmer-fit" style={{ flex: 1, minHeight: 0, overflowX: "hidden", overflowY: "auto" }}>
          <Stack gap={10}>
            {list.length === 0 ? <Text size="small" tone="secondary">没有符合条件的受益人。</Text> : null}
            {cards}
            <Pager page={page} total={list.length} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} infinite />
          </Stack>
        </div>
        <Stack gap={8}>
          <QueryDock open={queryOpen} onToggle={() => setQueryOpen((open) => !open)}>
            {queryForm}
          </QueryDock>
          {create}
        </Stack>
      </div>
    );
  }
  return (
    <Stack gap={10}>
      {create}
      {queryForm}
      {list.length === 0 ? <Text size="small" tone="secondary">没有符合条件的受益人。</Text> : null}
      <Table
        headers={["姓名", "唯一 ID", "备注", ""]}
        columnAlign={["left", "left", "left", "right"]}
        rows={rows.map((person) => [
          <CellLink key={person.id} onClick={() => props.ctx.showPerson(person.id)}>{person.name}</CellLink>,
          <Reveal key={`${person.id}-id`} mask={person.mask} full={person.idNo} />,
          person.note,
          <Button key={`${person.id}-open`} variant="ghost" onClick={() => props.ctx.showPerson(person.id)}>打开</Button>,
        ])}
        striped
      />
      <Pager page={page} total={list.length} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} />
    </Stack>
  );
}

function AdminPersonNew(props: { ctx: Ctx }) {
  const [name, setName] = useState("");
  const [idNo, setIdNo] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  return (
    <Stack gap={8}>
      <Button variant="ghost" onClick={() => props.ctx.open("a-people")}>返回</Button>
      <Field label="姓名"><TextInput value={name} onChange={setName} /></Field>
      <Field label="唯一 ID" hint="档案内唯一，加密存储。页面默认只显示前 3 位和后 4 位。">
        <TextInput value={idNo} onChange={setIdNo} />
      </Field>
      <Field label="备注" hint="仅管理人员可见。">
        <TextInput value={note} onChange={setNote} />
      </Field>
      {error ? <Callout tone="warning">{error}</Callout> : null}
      <Row justify="end">
        <Button
          variant="primary"
          onClick={() => {
            if (!name.trim() || !idNo.trim()) {
              setError("姓名和唯一 ID 都要填写。");
              return;
            }
            if (PEOPLE.some((p) => p.idNo === idNo.trim())) {
              setError("唯一 ID 与已有档案重复，未产生档案。");
              return;
            }
            props.ctx.open("a-person", "已保存，进入受益人详情。");
          }}
        >
          保存
        </Button>
      </Row>
    </Stack>
  );
}

function AdminPerson(props: { ctx: Ctx }) {
  const person = personById(props.ctx.personId);
  const [gone] = useCanvasState<string[]>("gone-projects", []);
  const joined = withoutGone(gone).filter((p) => person.projects.includes(p.id));
  return (
    <Stack gap={8}>
      <Button variant="ghost" onClick={() => props.ctx.open("a-people")}>返回列表</Button>
      <Text weight="semibold">{person.name}</Text>
      <Row gap={8} align="center">
        <Text size="small">唯一 ID</Text>
        <Reveal mask={person.mask} full={person.idNo} />
      </Row>
      <Text size="small">备注：{person.note}</Text>
      <Row justify="end">
        <Button
          variant="primary"
          onClick={() => {
            props.ctx.setLockPerson(true);
            props.ctx.open("a-project-new");
          }}
        >
          创建项目
        </Button>
      </Row>
      <Divider />
      <SectionList
        title="已加入的项目"
        wide={props.ctx.adminWide}
        infinite={!props.ctx.adminWide}
        search={false}
        fields={[]}
        rows={joined}
        match={() => true}
        empty="还没有加入项目。"
        idleEmpty="还没有加入项目。"
        columns={{
          headers: ["项目编号", "名称", "状态", "开始日期", "收到的善款", "项目支出", "结余", "受益人", ""],
          align: ["left", "left", "left", "left", "right", "right", "right", "right", "right"],
          cells: (project) => [
            project.no,
            project.name,
            isOver(project) ? `${project.status} · 超支` : project.status,
            project.start,
            yuan(project.income),
            yuan(project.expense),
            yuan(balanceOf(project)),
            `${project.people} 名`,
            <Button key={`${project.id}-open`} variant="ghost" onClick={() => props.ctx.showAdminProject(project.id)}>打开</Button>,
          ],
        }}
        render={(project) => (
          <Hit key={project.id} onClick={() => props.ctx.showAdminProject(project.id)}>
            <ProjectLines p={project} admin />
          </Hit>
        )}
      />
    </Stack>
  );
}

function AdminFiles(props: { ctx: Ctx }) {
  const wide = props.ctx.adminWide;
  const [imports] = useCanvasState<BatchFile[]>("import-files-v2", IMPORT_FILE_SEED);
  const [voids] = useCanvasState<BatchFile[]>("void-files-v2", VOID_FILE_SEED);
  const [note, setNote] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [queryOpen, setQueryOpen] = useState(false);
  const fields: QueryField[] = [
    {
      id: "kind",
      label: "文档类型",
      kind: "category",
      options: ["全部", "善款导入", "善款作废"],
      ...(wide ? {} : { choices: "radio" as const }),
    },
  ];
  const [query, setQuery] = useState<Record<string, string>>(() => blankQuery(fields));
  const kind = queryText(query, "kind");
  const files = [...imports, ...voids]
    .filter((file) => !kind || kind === "全部" || file.kind === kind)
    .sort((a, b) => b.at.localeCompare(a.at));
  const rows = takePage(files, page, !wide, pageSize);
  const download = (name: string) => setNote(`已开始下载「${name}」。`);
  const queryForm = (
    <QueryForm
      key={wide ? "desk" : "phone"}
      wide={wide}
      fields={fields}
      onApply={(next) => { setQuery(next); setPage(1); }}
    />
  );
  const cards = rows.map((file) => (
    <RecordCard key={file.id} name={file.name} date={file.at} action={<Button variant="secondary" onClick={() => download(file.name)}>下载</Button>}>
      <Text size="small" tone="secondary">{file.kind} · {file.rows} 行</Text>
    </RecordCard>
  ));
  if (!wide) {
    return (
      <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
        <div className="glimmer-fit" style={{ flex: 1, minHeight: 0, overflowX: "hidden", overflowY: "auto" }}>
          <Stack gap={10}>
            <Text size="small" tone="secondary">只保留整批成功的 Excel，失败的整批不保存。按保存时间从新到旧排列。</Text>
            {note ? <Text size="small">{note}</Text> : null}
            {files.length === 0 ? <Text size="small" tone="secondary">没有符合条件的文档。</Text> : null}
            {cards}
            <Pager page={page} total={files.length} onPage={setPage} infinite />
          </Stack>
        </div>
        <QueryDock open={queryOpen} onToggle={() => setQueryOpen((open) => !open)}>
          {queryForm}
        </QueryDock>
      </div>
    );
  }
  return (
    <Stack gap={12}>
      <Text size="small" tone="secondary">只保留整批成功的 Excel，失败的整批不保存。按保存时间从新到旧排列。</Text>
      {queryForm}
      {note ? <Text size="small">{note}</Text> : null}
      {files.length === 0 ? <Text size="small" tone="secondary">没有符合条件的文档。</Text> : (
        <Table
          headers={["文档类型", "文件名", "时间", "行数", ""]}
          columnAlign={["left", "left", "left", "right", "right"]}
          rows={rows.map((file) => [
            file.kind,
            file.name,
            file.at,
            String(file.rows),
            <Button key={file.id} variant="secondary" onClick={() => download(file.name)}>下载</Button>,
          ])}
          striped
        />
      )}
      <Pager page={page} total={files.length} onPage={setPage} pageSize={pageSize} onPageSize={(size) => { setPageSize(size); setPage(1); }} />
    </Stack>
  );
}

function donorAccountLabel(gift: Gift): string {
  const name = !gift.anon && gift.display.trim() ? gift.display : "—";
  return `${name} ${gift.mask || "未填写"}`;
}

function accountDonors(ctx: Ctx, phone: string): Gift[] {
  if (phone !== "13900000000") return [];
  const ids = [
    !ctx.releasedAlipay ? "sk2" : "",
    ctx.alsoWechat ? "sk1" : "",
  ].filter((id) => id);
  return ids.map((id) => giftById(id));
}

function accountPerson(ctx: Ctx, phone: string): Person | null {
  if (phone === "13900000000" && ctx.beneficiaryOn) return personById("p1");
  return null;
}

function AccountDonors(props: { ctx: Ctx; phone: string }) {
  const theme = useHostTheme();
  const donors = accountDonors(props.ctx, props.phone);
  const [open, setOpen] = useState(false);
  if (donors.length === 0) return <Text size="small">—</Text>;
  const shown = open ? donors : donors.slice(0, 1);
  return (
    <Stack gap={4}>
      {shown.map((gift, index) => (
        <Row key={gift.id} gap={8} align="center">
          <CellLink onClick={() => props.ctx.showIdentity(identityIdOf(gift))}>{donorAccountLabel(gift)}</CellLink>
          {index === 0 && donors.length > 1 ? (
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              style={{
                margin: 0,
                padding: 0,
                border: "none",
                background: "transparent",
                cursor: "pointer",
                color: theme.text.secondary,
                font: "inherit",
                fontSize: 12,
              }}
            >
              {open ? "收起" : "展开"}
            </button>
          ) : null}
        </Row>
      ))}
    </Stack>
  );
}

function AccountPerson(props: { ctx: Ctx; phone: string }) {
  const person = accountPerson(props.ctx, props.phone);
  if (!person) return <Text size="small">—</Text>;
  return <CellLink onClick={() => props.ctx.showPerson(person.id)}>{person.name}</CellLink>;
}

function AccountMobileCard(props: { ctx: Ctx; account: { mask: string; phone: string; admin: boolean; created: string; login: string } }) {
  const theme = useHostTheme();
  const account = props.account;
  return (
    <div style={{ padding: "8px 0", borderBottom: `1px solid ${theme.stroke.tertiary}` }}>
      <Stack gap={4}>
        <Row justify="space-between" align="center" gap={8}>
          <Row gap={6} align="center" wrap style={{ flex: 1, minWidth: 0 }}>
            <Reveal mask={account.mask} full={account.phone} />
            <Pill size="sm" active={account.admin}>{account.admin ? "管理员" : "用户"}</Pill>
          </Row>
          <Text size="small" tone="secondary" style={{ whiteSpace: "nowrap", flexShrink: 0 }}>{account.created}</Text>
        </Row>
        <Text size="small" tone="secondary">最近登录 {account.login}</Text>
        <Row gap={8} align="center">
          <Text size="small">捐款人</Text>
          <AccountDonors ctx={props.ctx} phone={account.phone} />
        </Row>
        <Row gap={8} align="center">
          <Text size="small">受益人</Text>
          <AccountPerson ctx={props.ctx} phone={account.phone} />
        </Row>
      </Stack>
    </div>
  );
}

function AdminAdmins(props: { ctx: Ctx }) {
  const wide = props.ctx.adminWide;
  const accounts = [
    { mask: "138****1001", phone: "13800001001", admin: true, created: "2026-10-01 09:00", login: "2026-10-18 16:40" },
    { mask: "139****0000", phone: "13900000000", admin: false, created: "2026-10-12 11:05", login: "2026-10-19 09:18" },
  ];
  const fields: QueryField[] = [
    { id: "phone", label: "微信用户唯一 ID", kind: "key", placeholder: "微信用户唯一 ID" },
  ];
  const [query, setQuery] = useState<Record<string, string>>(() => blankQuery(fields));
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useCanvasState("page-size", 10);
  const [queryOpen, setQueryOpen] = useState(false);
  const phone = queryText(query, "phone");
  const list = accounts.filter((account) => {
    if (phone && !containsQuery(phone, [account.phone, account.mask])) return false;
    return true;
  });
  const rows = takePage(list, page, !wide, pageSize);
  const queryForm = (
    <QueryForm
      key={wide ? "desk" : "phone"}
      wide={wide}
      fields={fields}
      onApply={(next) => { setQuery(next); setPage(1); }}
    />
  );
  const note = <Text size="small" tone="tertiary">取消管理权限时把是否管理员改为否，账号仍可登录。已经打开的管理端再请求时也会拒绝。至少保留一名管理员。</Text>;
  if (!wide) {
    return (
      <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
        <div className="glimmer-fit" style={{ flex: 1, minHeight: 0, overflowX: "hidden", overflowY: "auto" }}>
          <Stack gap={10}>
            <Callout tone="info">一个微信用户唯一 ID 一条账号，这条账号就是捐赠人。身份是管理员或用户。本页只读，没有新增、编辑、删除。</Callout>
            {list.length === 0 ? <Text size="small" tone="secondary">没有符合条件的账号。</Text> : null}
            {rows.map((account) => (
              <AccountMobileCard key={account.phone} ctx={props.ctx} account={account} />
            ))}
            <Pager page={page} total={list.length} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} infinite />
            {note}
          </Stack>
        </div>
        <QueryDock open={queryOpen} onToggle={() => setQueryOpen((open) => !open)}>
          {queryForm}
        </QueryDock>
      </div>
    );
  }
  return (
    <Stack gap={8}>
      <Callout tone="info">一个手机号一条账号，没有姓名。身份是管理员或用户。捐款人多于一条时先显示一行，可展开。捐款人、受益人可点进详情。本页只读，没有新增、编辑、删除。</Callout>
      {queryForm}
      {list.length === 0 ? <Text size="small" tone="secondary">没有符合条件的账号。</Text> : null}
      <Table
        headers={["微信用户唯一 ID", "身份", "创建时间", "最近登录", "捐赠资料", "受益人"]}
        rows={rows.map((account) => [
          <Reveal key={account.phone} mask={account.mask} full={account.phone} />,
          account.admin ? "管理员" : "用户",
          account.created,
          account.login,
          <AccountDonors key={`${account.phone}-donors`} ctx={props.ctx} phone={account.phone} />,
          <AccountPerson key={`${account.phone}-person`} ctx={props.ctx} phone={account.phone} />,
        ])}
        striped
      />
      <Pager page={page} total={list.length} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} />
      {note}
    </Stack>
  );
}

function CatalogButton(props: { label: string; section: string; active: boolean; onClick: () => void }) {
  const theme = useHostTheme();
  return (
    <button
      onClick={props.onClick}
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 8,
        width: "100%",
        textAlign: "left",
        background: props.active ? theme.fill.tertiary : "transparent",
        color: props.active ? theme.text.primary : theme.text.secondary,
        border: "none",
        borderLeft: props.active ? `2px solid ${theme.accent.primary}` : "2px solid transparent",
        padding: "5px 8px",
        cursor: "pointer",
        fontSize: 12,
      }}
    >
      <span>{props.label}</span>
      <span style={{ color: theme.text.tertiary }}>{props.section}</span>
    </button>
  );
}

function Stage(props: { ctx: Ctx }) {
  const meta = pageMeta(props.ctx.screen);
  const admin = isAdminScreen(props.ctx.screen);
  const body = <ScreenBody ctx={props.ctx} />;
  return (
    <Stack gap={10} style={{ minWidth: 0, width: "100%", maxWidth: "100%" }}>
      <Row justify="space-between" align="end" wrap>
        <Stack gap={2}>
          <H2>{meta.label}</H2>
          <Text size="small" tone="tertiary">用例手册 {meta.section} · {admin ? (props.ctx.adminWide ? "管理端 · 桌面侧栏" : "管理端 · 移动 360px") : (props.ctx.adminWide ? "用户端 · 桌面侧栏" : "用户端 · 移动 360px")}</Text>
        </Stack>
        <Row gap={8}>
          <Pill active={props.ctx.adminWide} onClick={() => props.ctx.setAdminWide(true)}>桌面</Pill>
          <Pill active={!props.ctx.adminWide} onClick={() => props.ctx.setAdminWide(false)}>移动</Pill>
        </Row>
      </Row>
      {admin ? (
        <AdminFrame screen={props.ctx.screen} ctx={props.ctx}>{body}</AdminFrame>
      ) : (
        <UserFrame
          wide={props.ctx.adminWide}
          stretch={props.ctx.screen === "u-login" || (!props.ctx.adminWide && (props.ctx.screen === "u-projects" || props.ctx.screen === "u-gifts" || props.ctx.screen === "u-records"))}
          pin={!props.ctx.adminWide && (props.ctx.screen === "u-projects" || props.ctx.screen === "u-gifts" || props.ctx.screen === "u-records")}
          tab={tabOf(props.ctx.screen)}
          onTab={(tab) => {
            if (tab === "项目") props.ctx.open("u-projects");
            if (tab === "商店") props.ctx.open("u-store");
            if (tab === "善款") props.ctx.open("u-gifts");
            if (tab === "我的") props.ctx.open(props.ctx.persona === "guest" ? "u-login" : "u-mine");
          }}
          dialog={props.ctx.pendingUnclaim ? <UnclaimDialog ctx={props.ctx} /> : null}
        >
          {body}
        </UserFrame>
      )}
    </Stack>
  );
}

function ScreenBody(props: { ctx: Ctx }) {
  const ctx = props.ctx;
  switch (ctx.screen) {
    case "u-projects":
      return <UserProjects ctx={ctx} />;
    case "u-project":
      return <UserProject key={ctx.projectId} ctx={ctx} />;
    case "u-store":
      return <UserStore ctx={ctx} />;
    case "u-goods":
      return <UserGoods ctx={ctx} />;
    case "u-pay":
      return <UserPay ctx={ctx} />;
    case "u-gifts":
      return <UserGifts ctx={ctx} />;
    case "u-login":
      return <UserLogin ctx={ctx} />;
    case "u-reset":
      return <UserReset ctx={ctx} />;
    case "u-mine":
      return <UserMine ctx={ctx} />;
    case "u-records":
      return <UserRecords ctx={ctx} />;
    case "u-edit":
      return <UserEdit key={ctx.donationId} ctx={ctx} />;
    case "u-benefit":
      return <UserMine ctx={ctx} />;
    case "a-gifts":
      return <AdminGifts ctx={ctx} />;
    case "a-entry":
      return <AdminEntry ctx={ctx} />;
    case "a-import":
      return <AdminImport ctx={ctx} />;
    case "a-correct":
      return <AdminCorrect ctx={ctx} />;
    case "a-void":
      return <AdminVoid ctx={ctx} />;
    case "a-void-batch":
      return <AdminVoidBatch ctx={ctx} />;
    case "a-identities":
      return <AdminIdentities ctx={ctx} />;
    case "a-identity-new":
      return <AdminIdentityNew ctx={ctx} />;
    case "a-identity":
      return <AdminIdentity key={ctx.identityId} ctx={ctx} />;
    case "a-identity-edit":
      return <AdminIdentityEdit key={ctx.identityId} ctx={ctx} />;
    case "a-pick-gift":
      return <AdminPickGift ctx={ctx} />;
    case "a-projects":
      return <AdminProjects ctx={ctx} />;
    case "a-project-new":
      return <AdminProjectNew ctx={ctx} />;
    case "a-project":
      return <AdminProject key={ctx.projectId} ctx={ctx} />;
    case "a-project-edit":
      return <AdminProjectEdit ctx={ctx} />;
    case "a-add-person":
      return <AdminAddPerson ctx={ctx} />;
    case "a-expense":
      return <AdminExpense key="new" ctx={ctx} />;
    case "a-expense-edit":
      return <AdminExpense key="edit" ctx={ctx} mode="edit" />;
    case "a-progress":
      return <AdminProgress key="new" ctx={ctx} />;
    case "a-progress-edit":
      return <AdminProgress key="edit" ctx={ctx} mode="edit" />;
    case "a-goods":
      return <AdminGoods />;
    case "a-people":
      return <AdminPeople ctx={ctx} />;
    case "a-person-new":
      return <AdminPersonNew ctx={ctx} />;
    case "a-person":
      return <AdminPerson ctx={ctx} />;
    case "a-files":
      return <AdminFiles ctx={ctx} />;
    case "a-voided":
      return <AdminVoided ctx={ctx} />;
    case "a-admins":
      return <AdminAdmins ctx={ctx} />;
    default:
      return <UserProjects ctx={ctx} />;
  }
}

export default function GlimmerPrototype() {
  const [screen, setScreen] = useCanvasState<ScreenId>("screen", "u-projects");
  const [persona, setPersona] = useCanvasState<Persona>("persona", "guest");
  const [projectId, setProjectId] = useCanvasState("project", "xm1");
  const [donationId, setDonationId] = useCanvasState("donation", "sk2");
  const [identityId, setIdentityId] = useCanvasState("identity", "微信支付|oAbc123");
  const [personId, setPersonId] = useCanvasState("person", "p1");
  const [notice, setNotice] = useState("");
  const [returnTo, setReturnTo] = useState<ScreenId>("u-projects");
  const [giftFilter, setGiftFilter] = useState<GiftFilter>("全部");
  const [projectFilter, setProjectFilter] = useState<ProjectFilter>("全部");
  const [alsoWechat, setAlsoWechat] = useState(false);
  const [releasedAlipay, setReleasedAlipay] = useState(false);
  const [beneficiaryOn, setBeneficiaryOn] = useState(true);
  const [bindPlatform, setBindPlatform] = useState("微信支付");
  const [bindPid, setBindPid] = useState("oAbc123");
  const [lockPerson, setLockPerson] = useState(false);
  const [pendingUnclaim, setPendingUnclaim] = useState("");
  const [goneExpenses, setGoneExpenses] = useCanvasState<string[]>("gone-expenses", []);
  const [identityEdits, setIdentityEdits] = useCanvasState<Record<string, { anon: boolean; display: string; bio: string }>>("identity-edits", {});
  const [passwordHints, setPasswordHints] = useState<Record<string, string>>({
    "13900000000": "李明",
    "13800001001": "周宁",
  });
  const [voided, setVoided] = useCanvasState<Voided[]>("voided-gifts", VOIDED_SEED);
  const goneGifts = voided.map((item) => item.id);
  const [adminWide, setAdminWide] = useCanvasState("admin-wide", true);
  const [giftBack, setGiftBack] = useState<ScreenId>("a-gifts");
  const [entrySeed, setEntrySeed] = useState<EntrySeed | null>(null);

  useEffect(() => {
    if (screen === "u-benefit" || (screen as string) === "u-bind" || (screen as string) === "u-bind-ok" || screen === "u-reset") setScreen(screen === "u-reset" ? "u-login" : "u-mine");
    if (["a-entry", "a-import", "a-identities", "a-identity", "a-identity-new", "a-identity-edit", "a-files", "a-void-batch", "a-correct"].includes(screen)) setScreen(screen === "a-files" || screen === "a-void-batch" ? "a-gifts" : "a-goods");
    if ((screen as string) === "a-home") setScreen("a-projects");
    if ((screen as string) === "a-gift" || (screen as string) === "a-pick-project") setScreen("a-gifts");
  }, [screen]);

  const open = (id: ScreenId, nextNotice?: string) => {
    setEntrySeed(null);
    setNotice(nextNotice ?? "");
    setPendingUnclaim("");
    setScreen(id);
  };
  const openEntry = (seed: EntrySeed, nextNotice?: string) => {
    setEntrySeed(seed);
    setNotice(nextNotice ?? "");
    setPendingUnclaim("");
    setScreen("a-entry");
  };
  const ctx: Ctx = {
    persona,
    setPersona,
    screen,
    open,
    notice,
    projectId,
    showUserProject: (id, ret) => {
      setProjectId(id);
      setReturnTo(ret);
      open("u-project");
    },
    showAdminProject: (id) => {
      setProjectId(id);
      open("a-project");
    },
    returnTo,
    giftBack,
    donationId,
    showGift: (id) => {
      setDonationId(id);
    },
    openGift: (id, next) => {
      setDonationId(id);
      setGiftBack(screen);
      open(next);
    },
    identityId,
    showIdentity: (id) => {
      setIdentityId(id);
      open("a-admins");
    },
    personId,
    showPerson: (id) => {
      setPersonId(id);
      open("a-person");
    },
    giftFilter,
    setGiftFilter,
    projectFilter,
    setProjectFilter,
    alsoWechat,
    setAlsoWechat,
    releasedAlipay,
    setReleasedAlipay,
    beneficiaryOn,
    setBeneficiaryOn,
    bindPlatform,
    setBindPlatform,
    bindPid,
    setBindPid,
    lockPerson,
    setLockPerson,
    pendingUnclaim,
    setPendingUnclaim,
    goneExpenses,
    dropExpense: (no) => setGoneExpenses((prev) => (prev.includes(no) ? prev : [...prev, no])),
    identityEdits,
    saveIdentityEdit: (id, anon, display, bio) => setIdentityEdits((prev) => ({ ...prev, [id]: { anon, display, bio } })),
    goneGifts,
    voided,
    dropGift: (id, reason, at) => setVoided((prev) => (prev.some((item) => item.id === id) ? prev : [{ id, at: voidStamp(at), reason: reason.trim() }, ...prev])),
    passwordHints,
    setPasswordHint: (phone, hint) => setPasswordHints((prev) => ({ ...prev, [phone]: hint })),
    adminWide,
    setAdminWide,
    entrySeed,
    openEntry,
  };

  return (
    <Stack gap={16} style={{ minWidth: 0, maxWidth: "100%", overflowX: "hidden" }}>
      <style>{`
        .glimmer-fit, .glimmer-fit * { box-sizing: border-box; }
        .glimmer-fit table { width: 100%; max-width: 100%; table-layout: fixed; }
        .glimmer-fit th, .glimmer-fit td {
          overflow-wrap: anywhere;
          word-break: break-word;
        }
        .glimmer-fit input, .glimmer-fit textarea, .glimmer-fit select { max-width: 100%; }
      `}</style>
      <Stack gap={6}>
        <H1>微光原型</H1>
        <Text tone="secondary">
          按《产品需求文档》和《用户用例手册》V1.1 画出的可点击原型。左侧是页面目录，右侧是对应画面。金额和名单来自手册第 6 章的示例，不会写入真实数据。
        </Text>
        <Text size="small" tone="tertiary">
          访客不登录。登录用户是微信用户「张先生」，账号就是捐赠人，并绑定受助人李明。管理员周宁已用微信用户唯一 ID 录入。桌面登录是扫码，移动端是微信内授权。商店购买生成消费记录。
        </Text>
      </Stack>
      <Row gap={8} align="center" wrap>
        <Text size="small" tone="secondary">当前身份</Text>
        <Pill active={persona === "guest"} onClick={() => setPersona("guest")}>未登录访客</Pill>
        <Pill active={persona === "member"} onClick={() => setPersona("member")}>登录用户</Pill>
        <Pill active={persona === "admin"} onClick={() => setPersona("admin")}>管理员</Pill>
      </Row>
      <Grid columns="minmax(0, 220px) minmax(0, 1fr)" gap={20} align="start">
        <Stack gap={8} style={{ minWidth: 0 }}>
          <Text size="small" weight="semibold" tone="tertiary">用户端</Text>
          {USER_PAGES.map((page) => (
            <CatalogButton key={page.id} label={page.label} section={page.section} active={screen === page.id} onClick={() => open(page.id)} />
          ))}
          <Text size="small" weight="semibold" tone="tertiary">管理端</Text>
          {ADMIN_PAGES.map((page) => (
            <CatalogButton key={page.id} label={page.label} section={page.section} active={screen === page.id} onClick={() => open(page.id)} />
          ))}
        </Stack>
        <Stage ctx={ctx} />
      </Grid>
    </Stack>
  );
}
