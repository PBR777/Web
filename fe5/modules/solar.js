const CENTER = "_center";

export const G = (6.674184e-11 + 6.674484e-11) / 2;

/**
 * @param {number} near 
 * @param {number} far 
 * @param {number} mass 
 */
export const period = (near, far, mass) => 2 * Math.PI * ((near + far) ** 3 / (8 * G * mass)) ** 0.5;

/**@type {Map<string, {children: string[];} & solarTreeFormat>} */
const treeMap = new Map();

export class SkyObject {
  #rawData;

  /**
   * @param {string} id 
   */
  constructor(id) {
    const obj = treeMap.get(id);
    if(!obj) throw new Error(`Sky Object:${id} not found.`)
    this.#rawData = obj;
  }

  get children() {
    return this.#rawData.children
      .map(id => new SkyObject(id));
  }

  get hasChild() {
    return this.#rawData.children.length > 0;
  }

  /**
   * @returns {SkyObject | null}
   */
  get parent() {
    const id = this.#rawData.parent;
    if(!id) return null;
    return new SkyObject(id);
  }

  get mass() {
    return this.#rawData.mass;
  }

  /**近拱点 */
  get near() {
    return this.#rawData.near;
  }

  /**远拱点 */
  get far() {
    return this.#rawData.far;
  }

  /**半长轴 */
  get long() {
    return (this.far + this.near) / 2;
  }

  /**半短轴 */
  get short() {
    return Math.sqrt(this.far * this.near);
  }

  get id() {
    return this.#rawData.id;
  }

  get name() {
    return this.#rawData.name;
  }

  get rotationPeriod() {
    if(this.isTidalLocked) return this.orbitalPeriod
    return this.#rawData.rotationPeriod;
  }

  get isTidalLocked() {
    return this.#rawData.rotationPeriod === 0;
  }

  get isOrbitRetrograde() {
    return this.#rawData.isRetrograde ?? false;
  }

  get radius() {
    return this.#rawData.radius;
  }

  get orbitalPeriod() {
    const parent = this.parent;
    if(!parent) return null;

    if(parent.id === CENTER) {
      let mass;
      switch(this.id) {
        case "sun-1":
        mass = treeMap.get("sun-2").mass;
        break;

        case "sun-2": 
        mass = treeMap.get("sun-1").mass;
        break;
      }
      if(mass) return period(this.near, this.far, mass ** 3 / (this.mass + mass) ** 2);
    }

    return period(this.near, this.far, parent.mass + this.mass);
  }

  get orbitalEccentricity() {
    return (this.far - this.near) / (this.far + this.near);
  }

  get hillRadius() {
    const parent = this.parent;
    if(!parent) return null;
    return this.near * Math.cbrt(this.mass / (3 * parent.mass));
  }

  get raw() {
    return this.#rawData;
  }
}

function _SkyObject() {
  parent = null;
  children = [];
  mass = 0;
  near = 0;
  far = 0;
  rotationPeriod = 0;
  radius = 0;
}

(() => {
  const TREE = [{id:CENTER,name:"远征系重心",isCenter:true,near:0,far:0,radius:0},{id:"sun-1",name:"主星",parent:CENTER,mass:2.215e+30,near:24206227180.023556,far:26073082075.055454,rotationPeriod:1949184.2,radius:746820000,$initPct:0.5},{id:"sun-2",name:"序星",parent:CENTER,mass:3.318e+29,near:161340000000,far:174310000000,rotationPeriod:203009.3,radius:364160000},{id:"pbr-7",name:"PBR-7",parent:"sun-2",mass:4.416e+23,near:12283000000,far:12986000000,rotationPeriod:0,isRetrograde:true,radius:2677100,$initPct:0.13927},{id:"pbr-7-1",name:"PBR-7.1",parent:"pbr-7",mass:48650000000000000000,near:26391812,far:26399433,rotationPeriod:19314.9819,radius:186597.7,$initPct:0.04644},{id:"pbr-7-2",name:"PBR-7.2",parent:"pbr-7",mass:21130000000000000000,near:41871732,far:41909023,rotationPeriod:30819.3789,radius:142100.1,$initPct:0.4707},{id:"pbr-7-3",name:"PBR-7.3",parent:"pbr-7",mass:5037000000000000000,near:56354167,far:56391761,rotationPeriod:9522.756,radius:89073,$initPct:0.53175},{id:"fe5",name:"Fe5",parent:"sun-2",mass:7.589e+24,near:20214000000,far:21019000000,rotationPeriod:0,isRetrograde:true,radius:7082300},{id:"lunar-1",name:"耀月",parent:"fe5",mass:3.3016e+22,near:101486324,far:102442426,rotationPeriod:148332.4961,radius:1210885.1,$initPct:0.56818},{id:"lunar-2",name:"潜月",parent:"fe5",mass:5.104e+22,near:341277810,far:348574107,rotationPeriod:148332.4961,radius:1406601.2,$initPct:0.09953},{id:"electron",name:"系外电子",parent:CENTER,mass:6.451e+24,near:3176200000000,far:3863100000000,rotationPeriod:2217917.7512,radius:5681300,$initPct:0.11334},{id:"electron-1",name:"电子-α",parent:"electron",mass:3.0356e+22,near:551614936,far:597949376.7,rotationPeriod:1132289.1326,radius:1365103.5,$initPct:0.27631},{id:"electron-2",name:"电子-β",parent:"electron",mass:9.6855e+21,near:1097025864.5,far:1126651905.8,rotationPeriod:2160140.0737,radius:810566.1,$initPct:0.60163}];


  for(const data of TREE) {
    const obj = Object.defineProperty(data, "children", {
      enumerable: true,
      value: [],
    });

    treeMap.set(obj.id, obj);
  }

  for(const [id, data] of treeMap) {
    if(!data.parent) continue;

    treeMap.get(data.parent).children.push(id);
  }

  treeMap.get(CENTER).mass = treeMap.get("sun-1").mass + treeMap.get("sun-2").mass;


  /**@type {Map<string, any>} */
  const rawMap = new Map();

  function add(obj) {
    const raw = Object.create(_SkyObject.prototype, Object.getOwnPropertyDescriptors(obj));
    Object.freeze(raw);
    rawMap.set(obj.id, raw);
  }

  add({id:"sun-1",name:"主星",parent:CENTER,mass:2.215e+30,near:24206227180.023556,far:26073082075.055454,rotationPeriod:1949184.2,radius:746820000,$initPct:0.5});
  add({id:"sun-2",name:"序星",parent:CENTER,mass:3.318e+29,near:161340000000,far:174310000000,rotationPeriod:203009.3,radius:364160000});
  add({id:CENTER,name:"远征系重心",near:0,far:0,radius:0,rotationPeriod:0,mass:rawMap.get("sun-1").mass+rawMap.get("sun-2").mass});
  add({id:"pbr-7",name:"PBR-7",parent:"sun-2",mass:4.416e+23,near:12283000000,far:12986000000,rotationPeriod:0,isRetrograde:true,radius:2677100,$initPct:0.13927});
  add({id:"pbr-7-1",name:"PBR-7.1",parent:"pbr-7",mass:48650000000000000000,near:26391812,far:26399433,rotationPeriod:19314.9819,radius:186597.7,$initPct:0.04644});
  add({id:"pbr-7-2",name:"PBR-7.2",parent:"pbr-7",mass:21130000000000000000,near:41871732,far:41909023,rotationPeriod:30819.3789,radius:142100.1,$initPct:0.4707});
  add({id:"pbr-7-3",name:"PBR-7.3",parent:"pbr-7",mass:5037000000000000000,near:56354167,far:56391761,rotationPeriod:9522.756,radius:89073,$initPct:0.53175});
  add({id:"fe5",name:"Fe5",parent:"sun-2",mass:7.589e+24,near:20214000000,far:21019000000,rotationPeriod:0,isRetrograde:true,radius:7082300});
  add({id:"lunar-1",name:"耀月",parent:"fe5",mass:3.3016e+22,near:101486324,far:102442426,rotationPeriod:148332.4961,radius:1210885.1,$initPct:0.56818});
  add({id:"lunar-2",name:"潜月",parent:"fe5",mass:5.104e+22,near:341277810,far:348574107,rotationPeriod:148332.4961,radius:1406601.2,$initPct:0.09953});
  add({id:"electron",name:"系外电子",parent:CENTER,mass:6.451e+24,near:3176200000000,far:3863100000000,rotationPeriod:2217917.7512,radius:5681300,$initPct:0.11334});
  add({id:"electron-1",name:"电子-α",parent:"electron",mass:3.0356e+22,near:551614936,far:597949376.7,rotationPeriod:1132289.1326,radius:1365103.5,$initPct:0.27631});
  add({id:"electron-2",name:"电子-β",parent:"electron",mass:9.6855e+21,near:1097025864.5,far:1126651905.8,rotationPeriod:2160140.0737,radius:810566.1,$initPct:0.60163});

  for(const data of rawMap.values()) {
    if(data.parent) {
      const parent = rawMap.get(data.parent);
      if(parent) parent.children.push(data);
    }
  }
})();

/**
 * @param {string} id 
 */
export const getSkyObject = id => new SkyObject(id);

export default {
  G,
  period,
  getSkyObject
}
