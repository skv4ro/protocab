(() => {
  // api/prodboard.ts
  var getProdboardInstance = () => {
    return window["prodboard"];
  };

  // common/utils/common.ts
  var Common = class _Common {
    static deepCopy(o) {
      if (o === null || typeof o !== "object")
        return o;
      if (Array.isArray(o))
        return o.map((item) => _Common.deepCopy(item));
      if (o instanceof Date)
        return new Date(o.getTime());
      if (o instanceof RegExp)
        return new RegExp(o.source, o.flags);
      const copy = {};
      for (const key in o) {
        if (o.hasOwnProperty(key)) {
          copy[key] = _Common.deepCopy(o[key]);
        }
      }
      return copy;
    }
  };

  // common/plan/Geometry.ts
  var Geometry = class _Geometry {
    static #utils;
    static initialize(utils) {
      _Geometry.#utils = utils;
    }
    static getNormals(front_vector) {
      const z = _Geometry.vector(front_vector);
      const y = _Geometry.vector(0, 1, 0);
      return {
        z,
        y,
        x: _Geometry.vector(0, 0, 0).crossVectors(y, z).normalize()
      };
    }
    static moveBox(box, move) {
      const normals = _Geometry.getNormals(box.center.normal);
      const new_box = Common.deepCopy(box);
      new_box.center.center = _Geometry.vector(new_box.center.center).addScaledVector(normals.x, move.x).addScaledVector(normals.y, move.y).addScaledVector(normals.z, move.z);
      return new_box;
    }
    static moveVector(vector, move) {
      const normals = _Geometry.getNormals(vector.normal);
      return _Geometry.vector(vector.center).addScaledVector(normals.x, move.x).addScaledVector(normals.y, move.y).addScaledVector(normals.z, move.z);
    }
    static get utils() {
      if (!_Geometry.#utils)
        throw new Error(_Geometry.constructor.name + " is not initialized");
      return _Geometry.#utils;
    }
    static vector(objOrX, y, z) {
      if (objOrX === void 0)
        return _Geometry.utils.vector();
      if (typeof objOrX === "number")
        return _Geometry.utils.vector(objOrX, y, z);
      return _Geometry.utils.vector(objOrX.x, objOrX.y, objOrX.z);
    }
  };

  // common/utils/LocalizationResources.ts
  var LocalizationResources = class _LocalizationResources {
    static resources = [];
    constructor(group) {
      setTimeout(() => _LocalizationResources.process(this, group));
    }
    static process(dictionary, group) {
      for (const key in dictionary) {
        if (Object.prototype.hasOwnProperty.call(dictionary, key)) {
          const value = dictionary[key];
          const resource = typeof value === "string" ? { inv: value } : value;
          resource.key = (group ? group + ":" : "") + (resource.key ?? key);
          const found = _LocalizationResources.resources.find((x) => x.key == resource.key);
          if (found) {
            if (found.inv !== resource.inv)
              throw new Error(`Duplicated resource found: ${resource.key}, ${found.inv}, ${resource.inv}`);
          } else {
            _LocalizationResources.resources.push(resource);
          }
          dictionary[key] = resource;
        }
      }
    }
    static trace() {
      console.log(_LocalizationResources.resources);
    }
  };

  // common/plan/localization.ts
  var PlanCommonLocalization = class extends LocalizationResources {
    constructor() {
      super("common");
    }
    Oven = "Oven";
    Fridge = "Fridge";
    Cooktop = "Cooktop";
    Sink = "Sink";
    Hood = "Hood";
    Dishwasher = "Dishwasher";
    Window = "Window";
    Door = "Door";
  };
  var localization = new PlanCommonLocalization();

  // common/plan/ModulePurpose.ts
  var ModulePurposes = {
    fridge: {
      icon: "fridge",
      name: localization.Fridge
    },
    cooktop: {
      icon: "gas-burner",
      name: localization.Cooktop
    },
    sink: {
      icon: "countertop",
      name: localization.Sink
    },
    hood: {
      icon: "",
      name: localization.Hood
    },
    dishwasher: {
      icon: "",
      name: localization.Dishwasher
    },
    oven: {
      icon: "toaster-oven",
      name: localization.Oven
    },
    window: {
      icon: "",
      name: localization.Window
    },
    door: {
      icon: "",
      name: localization.Door
    }
  };

  // common/utils/math.ts
  function round(number, decimalPlaces = 1) {
    const factor = Math.pow(10, decimalPlaces);
    return Math.round(number * factor) / factor;
  }

  // components/exports/ordx.ts
  var getClass = (code) => {
    return [
      {
        code: "Base",
        codes: ["B", "BR", "BTD", "BT1", "BT2", "BTB", "BFHT2", "BFH", "BFH1", "BFH2", "BFH3", "BGFH0", "BGFH1", "BGFH2", "BGFH3", "B1D", "B2D", "B3D", "B4D", "BO", "BO1", "BO2", "BO3", "BOV1", "BOV2", "BSPICE3", "BSPICE6", "BEP", "BEPDW", "BF", "BMW", "B3DUC", "BML", "SBTO", "SBTOR", "SBFF", "SBFFR", "SBAF", "SBAFR", "SBADA", "BCT", "BCTR", "BCTD", "BCBL", "BCBR", "BCLS36", "BCLS34", "BCKS34", "BCD34", "SBCTO42", "BD", "BDR", "BD2D", "BD3D", "BD2FD", "BD3FD", "BDPD", "BDKP", "BDPRO", "IB", "IBR", "IBTD", "IBT1", "IBT2", "IBTB", "IBFHT2", "IBFH", "IBFH1", "IBFH2", "IBFH3", "IB2D", "IB3D", "IB4D", "IBO1", "IBO2", "IBO3", "IBEP", "IBEPDW", "IBF", "IBBP", "SIBTO", "SIBTOR", "SIBFF", "SIBFFR", "SIBAF", "SIBAFR"]
      },
      {
        code: "Upper",
        codes: ["W", "W1S", "W2S", "W3S", "W4S", "WEP", "WF", "WRS", "WO", "WO1", "WO2", "WO3", "WO4", "WO1V", "WO2V", "WG", "WG1", "WG2", "WG3", "WG4", "WS", "WOFP4", "WOFP5", "WOFP6", "WMW", "WR", "WR1", "WRTD", "WC", "WC1", "WC2", "WC3", "WC4", "WCD", "WCD1", "WCD2", "WCD3", "WCD4", "WCG", "WCG1", "WCG2", "WCG3", "WCG4", "WCDG", "WCDG1", "WCDG2", "WCDG3", "WCDG4", "WLTD", "WLFD", "WLO"]
      },
      {
        code: "Tall",
        codes: ["TS", "T4DB", "T4RO", "TBR", "TSOT", "TSO", "TEP", "TF", "THP", "T1WO", "T1WOM", "T2WO", "T2WOM"]
      },
      {
        code: "Vanity",
        codes: ["VB", "VBR", "VBFH1", "VBFH2", "VB2D", "VB3D", "VB4D", "VBO1", "VBO2", "VB3HDD", "VB4HDD", "VBEP", "VBF", "SVBTO", "SVBTOR", "SVBFF", "SVBFFR", "SVB2D", "SVBADA"]
      }
    ].find((x) => x.codes.includes(code))?.code ?? "";
  };
  var getType = (code) => {
    return [
      {
        code: "Standard",
        codes: ["B", "BR", "BTD", "BT1", "BT2", "BTB", "BFHT2", "BFH", "BFH1", "BFH2", "BFH3", "BGFH0", "BGFH1", "BGFH2", "BGFH3", "B1D", "B2D", "B3D", "B4D", "BO", "BO1", "BO2", "BO3", "BOV1", "BOV2", "BSPICE3", "BSPICE6", "BEP", "BEPDW", "BMW", "B3DUC", "BML", "SBTO", "SBTOR", "SBFF", "SBFFR", "SBAF", "SBAFR", "SBADA", "BCT", "BCTR", "BCTD", "BD", "BDR", "BD2D", "BD3D", "BD2FD", "BD3FD", "BDPRO", "IB", "IBR", "IBTD", "IBT1", "IBT2", "IBTB", "IBFHT2", "IBFH", "IBFH1", "IBFH2", "IBFH3", "IB2D", "IB3D", "IB4D", "IBO1", "IBO2", "IBO3", "IBEP", "IBEPDW", "IBBP", "SIBTO", "SIBFF", "SIBAF", "VB", "VBR", "VBFH1", "VBFH2", "VB2D", "VB3D", "VB4D", "VBO1", "VBO2", "VB3HDD", "VB4HDD", "VBEP", "SVBTO", "SVBTOR", "SVBFF", "SVBFFR", "SVB2D", "SVBADA", "TS", "T4DB", "T4RO", "TBR", "TSOT", "TSO", "TEP", "THP", "T1WO", "T1WOM", "T2WO", "T2WOM", "W", "W1S", "W2S", "W3S", "W4S", "WEP", "WRS", "WO", "WO1", "WO2", "WO3", "WO4", "WO1V", "WO2V", "WG", "WG1", "WG2", "WG3", "WG4", "WS", "WOFP4", "WOFP5", "WOFP6", "WMW", "WR", "WR1", "WRTD", "WLTD", "WLFD", "WLO", "HR", "HH", "MSQ", "MSQCBL", "CTWOOD"]
      },
      {
        code: "Blind Left",
        codes: ["BCBL"]
      },
      {
        code: "Blind Right",
        codes: ["BCBR"]
      },
      {
        code: "45 Corner",
        codes: ["WALL", "WC", "WC1", "WC2", "WC3", "WC4", "WCD", "WCD1", "WCD2", "WCD3", "WCD4", "WCG", "WCG1", "WCG2", "WCG3", "WCG4", "WCDG", "WCDG1", "WCDG2", "WCDG3", "WCDG4", "BCLS36", "BCLS34", "BCD34", "SBCTO42"]
      },
      {
        code: "90 Corner",
        codes: ["BCKS34"]
      },
      {
        code: "Filler",
        codes: ["WF", "TF", "VBF", "IBF", "BF"]
      },
      {
        code: "Desk",
        codes: ["BDPD", "BDKP"]
      }
    ].find((x) => x.codes.includes(code))?.code ?? "";
  };
  async function export_ORD(api, config2) {
    await api.project.save();
    Geometry.initialize(api.utils);
    const doc = getXML(api, config2);
    if (doc) {
      const header = '<?xml version="1.0" encoding="UTF-8"?>';
      const result = header + new XMLSerializer().serializeToString(doc).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/<!--temporary string-->/g, "");
      return result;
    }
    return "";
  }
  function getXML(api, config2) {
    const doc = document.implementation.createDocument?.("", "", null);
    if (doc) {
      const root = document.createElementNS("", "Job");
      doc.appendChild(root);
      root.setAttribute("Created", getTimestamp());
      root.appendChild(fillNode("ProductVersion", config2.ProductVersion));
      root.appendChild(fillNode("Unit", config2.Unit));
      root.appendChild(getProperty1(api, config2));
      root.appendChild(getProperty2(api));
      root.appendChild(getRooms(api, config2));
      return doc;
    } else {
      alert("Your browser does not support this example");
      return;
    }
  }
  function getProperty1(api, config2) {
    const project = api.project.data;
    const id = project.guid;
    const customer = project.customer;
    const number = project.number;
    const url = `${config2.url}${id}`;
    project.customer;
    const client_info = customer ? {
      Name: customer.name,
      Phone: customer.phone,
      Email: customer.email,
      Comment: `${project.number}   ${url}`
    } : "";
    return fillNode("Properties", {
      Job: {
        Information: {
          Job: {
            Name: number,
            Description: url,
            PurchaseOrder: id
          }
        }
      },
      Customer: client_info,
      ShipTo: client_info
    });
  }
  function getProperty2(api) {
    const static_value = "<Room><Finishes><Finish><Interior>* White Melamine</Interior><Exterior>System Cadet Grey</Exterior></Finish></Finishes><Attributes><Parameter><Name>ApplyBead</Name><Description>Bead Doors?</Description><Type>B</Type><Value>0</Value><Style>Attribute</Style></Parameter><Parameter><Name>ROOM</Name><Type>I</Type><Value>1</Value></Parameter></Attributes></Room>";
    const properties = fillNode("Properties", static_value);
    properties.appendChild(getCabinet(api));
    return properties;
  }
  function getCabinet(api) {
    const cabinetValue = findValuesOutput(api.plan.data.items, "Cabinet");
    const cabinet = fillNode("Cabinet", cabinetValue);
    return cabinet;
  }
  function findValuesOutput(items, modificator) {
    return items.reduce((a, b) => {
      deepMerge(a, b.item.items.reduce((a2, b2) => {
        if (b2.code == "export" && b2.modificator == modificator)
          Object.assign(a2, b2.value);
        return a2;
      }, {}));
      deepMerge(a, findValuesOutput(b.item.inline, modificator));
      return a;
    }, {});
  }
  function deepMerge(target, source) {
    if (typeof target !== "object" || target === null) {
      return target;
    }
    for (const key in source) {
      if (source.hasOwnProperty(key)) {
        if (typeof source[key] === "object" && source[key] !== null) {
          if (!target[key]) {
            target[key] = Array.isArray(source[key]) ? [] : {};
          }
          deepMerge(target[key], source[key]);
        } else if (source[key]) {
          target[key] = source[key];
        }
      }
    }
    return target;
  }
  var WALL = class {
    #api;
    #segment;
    #normal;
    #number;
    #unit = "inches";
    #config;
    assemblies = [];
    constructor(api, x, index, config2) {
      this.#api = api;
      this.#segment = x;
      this.#number = index;
      this.#config = config2;
      this.#unit = config2.Unit;
      this.#normal = this.#getNormal(x);
    }
    #getNormal(x) {
      const start = Geometry.vector({ x: x.start.y, y: 0, z: x.start.x });
      const end = Geometry.vector({ x: x.end.y, y: 0, z: x.end.x });
      const normal = Geometry.vector(0, 0, 0).subVectors(end, start);
      normal.x = -normal.x;
      normal.normalize();
      return normal;
    }
    checkNormal(normal) {
      const item_normal = {
        x: round(normal.x),
        y: round(normal.y),
        z: round(normal.z)
      };
      const wall_normal = {
        x: round(this.#normal.x),
        y: round(this.#normal.y),
        z: round(this.#normal.z)
      };
      return item_normal.x === wall_normal.x && item_normal.y === wall_normal.y && item_normal.z === wall_normal.z;
    }
    registrationAssemblies(item, position) {
      const orientation = item.items.find((x) => x.code == "export" && x.modificator == "module_orientation")?.value ?? "";
      const module_name = item.items.find((x) => x.code == "export" && x.modificator == "name")?.value ?? item.code;
      const name = module_name + orientation;
      const description = item.items.find((x) => x.code == "export" && x.modificator == "description")?.value ?? name;
      const center = Geometry.vector(position.center);
      const toFront = Geometry.vector(position.normal);
      const toUp = Geometry.vector(0, 1, 0);
      const toRight = Geometry.vector(0, 0, 0).crossVectors(toUp, toFront).normalize();
      const start = center.addScaledVector(toFront, -item.dimensions.z / 2).addScaledVector(toUp, -item.dimensions.y / 2).addScaledVector(toRight, -item.dimensions.x / 2);
      const position_to_wall = this.#api.plan.toLocal({ center: start, cs: "WORLD", normal: position.normal }, `wall-${this.#segment.index}`);
      this.assemblies.push({
        Catalog: this.#config.catalog,
        Properties: {
          General: {
            Name: name,
            Description: description,
            Class: getClass(item.prototype.code),
            Type: getType(item.prototype.code),
            Size: {
              Width: this.#convertLength(item.dimensions.x),
              Height: this.#convertLength(item.dimensions.y),
              Depth: this.#convertLength(item.dimensions.z)
            }
          },
          Attributes: {}
        },
        Position: {
          X: this.#convertLength(position_to_wall.center.x),
          Y: this.#convertLength(position_to_wall.center.y),
          Z: this.#convertLength(position_to_wall.center.z)
        }
      });
    }
    #convertLength(value) {
      if (this.#unit == "inches")
        return round(value / 25.4, 2);
      return round(value, 0);
    }
    get #description() {
      return `Wall ${this.#number}`;
    }
    #signedAngle() {
      const front = Geometry.vector(1, 0, 0);
      const normal = this.#normal;
      const up = Geometry.vector(0, 1, 0);
      const angle = front.angleTo(normal) * (180 / Math.PI);
      if (angle === 180)
        return 180;
      const cross = Geometry.vector().crossVectors(front, normal);
      const sign = Math.sign(up.dot(cross));
      return angle * sign;
    }
    get #position() {
      const prev_wall_index = this.#number - 1;
      return {
        StartX: this.#convertLength(this.#segment.start.x),
        StartY: this.#convertLength(this.#segment.start.y),
        Angle: this.#signedAngle(),
        EndX: this.#convertLength(this.#segment.end.x),
        EndY: this.#convertLength(this.#segment.end.y),
        LeftWallNumber: prev_wall_index < 1 ? this.#api.plan.data.room.segments.length : prev_wall_index
      };
    }
    get #type() {
      return `Standard`;
    }
    get #dimensions() {
      const start = Geometry.vector({ ...this.#segment.start, z: 0 });
      const end = Geometry.vector({ ...this.#segment.end, z: 0 });
      start.distanceTo(end);
      return {
        Length: this.#convertLength(start.distanceTo(end)),
        Height: this.#convertLength(this.#api.plan.data.room.dimensions.y),
        Soffit: 4,
        Thick: 4.5,
        VaultHeight: 48
      };
    }
    get result() {
      return fillNode("Wall", {
        Number: this.#number,
        Description: this.#description,
        Position: this.#position,
        Type: this.#type,
        Dimensions: this.#dimensions,
        Assemblies: { Assembly: this.assemblies }
      });
    }
  };
  function getRooms(api, config2) {
    const rooms = fillNode("Rooms");
    const static_value = "<Room><General><Name>Room 1</Name><Description>Room</Description><Type>Room</Type><Material> Default</Material></General><Finishes><Finish><Exterior>System Floral White</Exterior></Finish></Finishes><Parameters><Parameter><Name>ApplyBead</Name><Description>Bead Doors?</Description><Type>B</Type><Value>0</Value><Style>Attribute</Style></Parameter><Parameter><Name>ROOM</Name><Type>I</Type><Value>1</Value></Parameter><Parameter><Name>REPDBID</Name><Type>I</Type><Value>1</Value></Parameter></Parameters></Room>";
    const room = fillNode("Room", { RoomProperties: static_value });
    rooms.appendChild(room);
    const wallsElement = fillNode("Walls");
    room.appendChild(wallsElement);
    const walls = api.plan.data.room.segments.map((x, i) => new WALL(api, x, i + 1, config2));
    for (const { item, position } of api.plan.data.items) {
      if (item.index) {
        const wall = walls.find((x) => x.checkNormal(position.world.normal));
        if (wall) {
          wall.registrationAssemblies(item, position.world);
        } else {
          console.error(`Wall for "${item.index}.${item.code}" not found`);
        }
      }
    }
    for (const wall of walls) {
      wallsElement.appendChild(wall.result);
      if (wall.assemblies.length) {
      }
    }
    return rooms;
  }
  function getTimestamp() {
    const dt = /* @__PURE__ */ new Date();
    const pad = (n) => n < 10 ? "0" + n : n;
    const day = pad(dt.getDate());
    const month = pad(dt.getMonth() + 1);
    const year = dt.getFullYear();
    const hours = pad(dt.getHours());
    const minutes = pad(dt.getMinutes());
    const seconds = pad(dt.getSeconds());
    return `${day}.${month}.${year} ${hours}:${minutes}:${seconds}`;
  }
  function fillNode(name, value, parent) {
    const nameNode = document.createElementNS("", name);
    if (typeof value == "string")
      nameNode.appendChild(document.createTextNode(value));
    else if (typeof value == "number")
      nameNode.appendChild(document.createTextNode("" + value));
    else if (Array.isArray(value)) {
      if (parent)
        for (const item of value) parent.appendChild(fillNode(name, item));
      return document.createComment("temporary string");
    } else if (typeof value == "object" && Object.keys(value).length)
      for (const key in value) nameNode.appendChild(fillNode(key, value[key], nameNode));
    else
      nameNode.appendChild(document.createTextNode(""));
    return nameNode;
  }

  // components/tools/exportGLB.ts
  function exportGLB(api) {
    api.utils.exporter("exportGLB", async () => {
      const result = await api.project.glb({ maxTextureSize: 1024 });
      return result.body;
    });
  }

  // components/tools/postMessageAccountChanged.ts
  function postMessageAccountChanged(api) {
    api.account.subscribe("account-changed", async () => {
      try {
        api.utils.send("account-changed", { account: api.account.data });
      } catch (error) {
        api.utils.send("account-changed", { account: null });
      }
    });
  }

  // customers/opc/opcSendProjectData.ts
  function opcSendProjectData(api, event) {
    return async () => {
      const message = api.project.data;
      api.utils.send(event, message);
    };
  }

  // customers/opc/index.ts
  var config = {
    ProductVersion: 2022,
    Unit: "mm",
    url: "https://planner.prodboard.com/opc/kitchen#",
    catalog: "OPC"
  };
  getProdboardInstance().plugin(
    "planExtensions",
    (api) => {
      postMessageAccountChanged(api);
      api.project.subscribe("project-changed", opcSendProjectData(api, "project-changed"));
      api.actions.add("send-project-data", {
        name: "Request price offer",
        icon: "cart",
        execute: opcSendProjectData(api, "send-project-data")
      });
      api.utils.handle("set-status", async (number) => {
        console.log(`handle`, "set-status");
        await api.project.status(number);
      });
      api.utils.handle("load-project", async (guid) => {
        console.log(`handle`, "load-project");
        await api.project.load(guid);
      });
      exportGLB(api);
      api.utils.exporter("export_to_ORDX", async (data) => {
        const result = await export_ORD(api, config);
        return result;
      });
    }
  );
})();