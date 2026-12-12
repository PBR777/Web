export const CENTER = "_center";

export const G = (6.674184e-11 + 6.674484e-11) / 2;

/**
 * @param {number} near 
 * @param {number} far 
 * @param {number} mass 
 */
export const period = (near, far, mass) => 2 * Math.PI * ((near + far) ** 3 / (8 * G * mass)) ** 0.5;

/**@type {Map<string, SkyObjectStructure>} */
const objMap = new Map();

const specialParentMass = obj => {
  if(obj.parentId !== CENTER) return null;

  let mass;
  switch(obj.id) {
    case "sun-1":
    mass = objMap.get("sun-2").mass;
    break;

    case "sun-2":
    mass = objMap.get("sun-1").mass;
    break;
  }

  if(mass) return mass ** 3 / (obj.mass + mass) ** 2;
  return null;
}

function SkyObject() {}
Object.defineProperties(SkyObject.prototype, {
  parent: {value: null},
  parentId: {value: null},
  children: {value: []},

  near: {value: 0},
  far: {value: 0},
  mass: {value: 0},
  radius: {value: 0},

  rotationPeriod: {value: 0},
  isRetrograde: {value: false},
  isTidalLocked: {value: false},

  _override: {
    value: function(name, value) {
      Object.defineProperty(this, name, { value });
      return value;
    }
  },

  long: {
    get() {
      return this._override("long", (this.far + this.near) / 2);
    }
  },
  short: {
    get() {
      return this._override("short", (this.far * this.near) ** 0.5);
    }
  },
  orbitalPeriod: {
    get() {
      if(!this.parent) return this._override("orbitalPeriod", null);

      const parentMass = specialParentMass(this);
      if(parentMass) return this._override("orbitalPeriod", period(this.near, this.far, parentMass));
      return this._override("orbitalPeriod", period(this.near, this.far, this.parent.mass + this.mass));
    }
  },
  orbitalEccentricity: {
    get() {
      const result = (this.far - this.near) / (this.far + this.near);
      return this._override("orbitalEccentricity", Number.isNaN(result) ? null : result);
    }
  },
  hillRadius: {
    get() {
      if(!this.parent) return this._override("hillRadius", null);

      const parentMass = specialParentMass(this) ?? this.parent.mass;
      return this._override("hillRadius", this.near * Math.cbrt(this.mass / (3 * parentMass)));
    }
  },

  $initPct: {value: 0}
});

(() => {
  const add = obj => {
    const raw = Object.create(SkyObject.prototype, Object.getOwnPropertyDescriptors(Object.freeze(obj)));
    Object.defineProperty(raw, "children", {value: []});
    objMap.set(obj.id, raw);
  };

  add({id:"sun-1",name:"主星",parentId:CENTER,mass:2215e27,near:24206227180.023556,far:26073082075.055454,rotationPeriod:1949184.2,radius:74682e4,$initPct:0.5});
  add({id:"sun-2",name:"序星",parentId:CENTER,mass:3318e26,near:16134e7,far:17431e7,rotationPeriod:203009.3,radius:36416e4});
  add({id:CENTER,name:"远征系重心",mass:objMap.get("sun-1").mass+objMap.get("sun-2").mass});
  add({id:"pbr-7",name:"PBR-7",parentId:"sun-2",mass:4416e20,near:12283e6,far:12986e6,isTidalLocked:true,isRetrograde:true,radius:2677100,$initPct:0.13927});
  add({id:"pbr-7-1",name:"PBR-7.1",parentId:"pbr-7",mass:4865e16,near:26391812,far:26399433,rotationPeriod:19314.9819,radius:186597.7,$initPct:0.04644});
  add({id:"pbr-7-2",name:"PBR-7.2",parentId:"pbr-7",mass:2113e16,near:41871732,far:41909023,rotationPeriod:30819.3789,radius:142100.1,$initPct:0.4707});
  add({id:"pbr-7-3",name:"PBR-7.3",parentId:"pbr-7",mass:5037e15,near:56354167,far:56391761,rotationPeriod:9522.756,radius:89073,$initPct:0.53175});
  add({id:"fe5",name:"Fe5",parentId:"sun-2",mass:7589e21,near:20214e6,far:21019e6,isTidalLocked:true,isRetrograde:true,radius:7082300});
  add({id:"lunar-1",name:"耀月",parentId:"fe5",mass:33016e18,near:101486324,far:102442426,rotationPeriod:148332.4961,radius:1210885.1,$initPct:0.56818});
  add({id:"lunar-2",name:"潜月",parentId:"fe5",mass:5104e19,near:341277810,far:348574107,rotationPeriod:148332.4961,radius:1406601.2,$initPct:0.09953});
  add({id:"electron",name:"系外电子",parentId:CENTER,mass:6451e21,near:31762e8,far:38631e8,rotationPeriod:2217917.7512,radius:5681300,$initPct:0.11334});
  add({id:"electron-1",name:"电子-α",parentId:"electron",mass:30356e18,near:551614936,far:597949376.7,rotationPeriod:1132289.1326,radius:1365103.5,$initPct:0.27631});
  add({id:"electron-2",name:"电子-β",parentId:"electron",mass:96855e17,near:1097025864.5,far:1126651905.8,rotationPeriod:2160140.0737,radius:810566.1,$initPct:0.60163});

  for(const data of objMap.values()) {
    if(data.parentId) {
      const parent = objMap.get(data.parentId);
      if(parent) {
        parent.children.push(data);
        Object.defineProperty(data, "parent", {value: parent});
      }
    }

    if(data.isTidalLocked) {
      Object.defineProperty(data, "rotationPeriod", {value: data.orbitalPeriod});
    }
  }

  for(const data of objMap.values()) {
    Object.freeze(data.children)
  }
})();

/**
 * @param {string} id 
 */
export const getSkyObject = id => objMap.get(id);

export default {
  G,
  period,
  getSkyObject
}
