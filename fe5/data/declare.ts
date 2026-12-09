type bioFormat = {
  /** 别名/称呼*/
  altname?: string;

  /** 生日，一个时间戳对象，可以省略百分时（Hp）和秒（s）*/
  birthday?: roundTimestamp;

  /** 性别，0对应女，1对应男，null对应无性（通常是机器人），不可能出现“0.5”之类的*/
  sex?: 0 | 1 | null;

  /** 个性签名（口头禅）*/
  words?: string;
};


type mapDataFormat = {
  /**地点名称。 */
  name: string;

  /**地点超链接，即点击时跳转的链接。 */
  href?: string;

  /**地点坐标，可以为单点（一维数组）和多个点位（二维数组） */
  pos: [number, number] | [number, number][]
}[];


type SkyObjectStructure = {
  /**天体ID */
  id: string;
  /**天体名称 */
  name: string;
  /**父天体，即正在环绕的天体。 */
  parent: SkyObjectStructure | null;
  /**父天体ID */
  parentId: string | null;
  /**子天体 */
  children: SkyObjectStructure[];

  /**近拱点距离 */
  near: number;
  /**远拱点距离 */
  far: number;
  /**天体质量 */
  mass: number;
  /**赤道半径 */
  radius: number;

  /**自转周期 */
  rotationPeriod: number;
  /**轨道的顺行与逆行状态，false顺行，true逆行。 */
  isRetrograde: boolean;
  /**潮汐锁定，true为锁定，false为不锁定。 */
  isTidalLocked: boolean;

  starInfo?: {
    temperature: number; // In K
  }

  // $开头的属性为约化数据，等我有那个能力后再转写成更严谨的形式。
  /**指定0-00-00 00:000时，天体在轨道百分之几的位置。 */
  $initPct: number;
};


type timestamp = {
  Y?: number;
  D?: number;
  H?: number;
  Hp?: number;
  s?: number;
};

type roundTimestamp = {
  Y: number;
  D: number;
  H: number;
} & timestamp;

type fullTimestamp = {
  Hp: number;
  s: number;
} & roundTimestamp

type logsFormat = {
  /**时间 */
  t: fullTimestamp | number,

  title?: string;

  /**编写者 */
  writer?: string,

  /**内容，可以为HTML。*/
  content: string | string[]
}[];


type zoneCode = "E" | "O" | "P" | "M";

type idObj = {
  zoneCode: zoneCode;

  id: number;
}

type galleryFormat = {
  name: string;
  url?: string;
  description?: string;
}[];

type linkFormat = {
  path: string;
  name: string;
}