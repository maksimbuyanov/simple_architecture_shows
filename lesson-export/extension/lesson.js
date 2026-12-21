(() => {
  // node_modules/mediabunny/dist/modules/src/misc.js
  function assert(x) {
    if (!x) {
      throw new Error("Assertion failed.");
    }
  }
  var DEG_TO_RAD = Math.PI / 180;
  var RAD_TO_DEG = 180 / Math.PI;
  var normalizeRotation = (rotation) => {
    const mappedRotation = (rotation % 360 + 360) % 360;
    if (mappedRotation === 0 || mappedRotation === 90 || mappedRotation === 180 || mappedRotation === 270) {
      return mappedRotation;
    } else {
      throw new Error(`Invalid rotation ${rotation}.`);
    }
  };
  var IDENTITY_MATRIX = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  var centeredTransformationMatrix = (linear, width, height) => {
    const [a, b, , c, d] = linear;
    const transformedWidth = Math.abs(a) * width + Math.abs(c) * height;
    const transformedHeight = Math.abs(b) * width + Math.abs(d) * height;
    return multiplyMatrices(multiplyMatrices(translationMatrix(-width / 2, -height / 2), linear), translationMatrix(transformedWidth / 2, transformedHeight / 2));
  };
  var extractRotationFromMatrix = (matrix) => {
    const [a, b] = matrix;
    const radians = Math.atan2(b, matrixIsFlipped(matrix) ? -a : a);
    return normalizeRotation(roundToMultiple(radians * RAD_TO_DEG, 90));
  };
  var matrixIsFlipped = (matrix) => {
    const [a, b, , c, d] = matrix;
    const det = a * d - b * c;
    return det < 0;
  };
  var rotationMatrix = (rotationInDegrees) => {
    const theta = rotationInDegrees * DEG_TO_RAD;
    const cosTheta = Math.round(Math.cos(theta));
    const sinTheta = Math.round(Math.sin(theta));
    return [
      cosTheta,
      sinTheta,
      0,
      -sinTheta,
      cosTheta,
      0,
      0,
      0,
      1
    ];
  };
  var translationMatrix = (x, y) => {
    return [
      1,
      0,
      0,
      0,
      1,
      0,
      x,
      y,
      1
    ];
  };
  var scaleMatrix = (x, y) => {
    return [
      x,
      0,
      0,
      0,
      y,
      0,
      0,
      0,
      1
    ];
  };
  var multiplyMatrices = (a, b) => {
    const result = new Array(9);
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        result[3 * i + j] = a[3 * i] * b[j] + a[3 * i + 1] * b[3 + j] + a[3 * i + 2] * b[6 + j];
      }
    }
    return result;
  };
  var last = (arr) => {
    return arr && arr[arr.length - 1];
  };
  var readExpGolomb = (bitstream) => {
    let leadingZeroBits = 0;
    while (bitstream.readBits(1) === 0 && leadingZeroBits < 32) {
      leadingZeroBits++;
    }
    if (leadingZeroBits >= 32) {
      throw new Error("Invalid exponential-Golomb code.");
    }
    const result = 2 ** leadingZeroBits - 1 + bitstream.readBits(leadingZeroBits);
    return result;
  };
  var readSignedExpGolomb = (bitstream) => {
    const codeNum = readExpGolomb(bitstream);
    return codeNum % 2 === 0 ? -(codeNum / 2) : (codeNum + 1) / 2;
  };
  var toUint8Array = (source) => {
    if (source.constructor === Uint8Array) {
      return source;
    } else if (ArrayBuffer.isView(source)) {
      return new Uint8Array(source.buffer, source.byteOffset, source.byteLength);
    } else {
      return new Uint8Array(source);
    }
  };
  var toDataView = (source) => {
    if (source.constructor === DataView) {
      return source;
    } else if (ArrayBuffer.isView(source)) {
      return new DataView(source.buffer, source.byteOffset, source.byteLength);
    } else {
      return new DataView(source);
    }
  };
  var TextEncoder = /* @__PURE__ */ (() => typeof globalThis.TextEncoder !== "undefined" ? globalThis.TextEncoder : class TextEncoder {
    constructor() {
      this.encoding = "utf-8";
    }
    encode(input = "") {
      const bytes = new Uint8Array(3 * input.length);
      let n = 0;
      for (let i = 0; i < input.length; i++) {
        let c = input.charCodeAt(i);
        if (c < 128) {
          bytes[n++] = c;
        } else if (c < 2048) {
          bytes[n++] = 192 | c >> 6;
          bytes[n++] = 128 | c & 63;
        } else if (c < 55296 || c > 57343) {
          bytes[n++] = 224 | c >> 12;
          bytes[n++] = 128 | c >> 6 & 63;
          bytes[n++] = 128 | c & 63;
        } else {
          const next = i + 1 < input.length ? input.charCodeAt(i + 1) : 0;
          if (c < 56320 && next >= 56320 && next <= 57343) {
            c = 65536 + (c - 55296 << 10) + (next - 56320);
            i++;
            bytes[n++] = 240 | c >> 18;
            bytes[n++] = 128 | c >> 12 & 63;
            bytes[n++] = 128 | c >> 6 & 63;
            bytes[n++] = 128 | c & 63;
          } else {
            bytes[n++] = 239;
            bytes[n++] = 191;
            bytes[n++] = 189;
          }
        }
      }
      return bytes.slice(0, n);
    }
  })();
  var TextDecoder = /* @__PURE__ */ (() => typeof globalThis.TextDecoder !== "undefined" ? globalThis.TextDecoder : class TextDecoder {
    constructor(label = "utf-8") {
      const normalized = label.trim().toLowerCase();
      if (normalized === "utf-8" || normalized === "utf8" || normalized === "unicode-1-1-utf-8") {
        this.encoding = "utf-8";
      } else if (normalized === "utf-16le" || normalized === "utf-16") {
        this.encoding = "utf-16le";
      } else if (normalized === "utf-16be") {
        this.encoding = "utf-16be";
      } else {
        throw new RangeError(`The encoding label provided ('${label}') is invalid.`);
      }
    }
    decode(input) {
      const bytes = input ? toUint8Array(input) : new Uint8Array(0);
      const units = [];
      if (this.encoding === "utf-8") {
        let i = bytes.length >= 3 && bytes[0] === 239 && bytes[1] === 187 && bytes[2] === 191 ? 3 : 0;
        while (i < bytes.length) {
          const lead = bytes[i];
          if (lead < 128) {
            units.push(lead);
            i++;
            continue;
          }
          let continuationCount;
          let codePoint;
          if (lead >= 194 && lead < 224) {
            continuationCount = 1;
            codePoint = lead & 31;
          } else if (lead >= 224 && lead < 240) {
            continuationCount = 2;
            codePoint = lead & 15;
          } else if (lead >= 240 && lead < 245) {
            continuationCount = 3;
            codePoint = lead & 7;
          } else {
            units.push(65533);
            i++;
            continue;
          }
          let lowerBound = lead === 224 ? 160 : lead === 240 ? 144 : 128;
          let upperBound = lead === 237 ? 159 : lead === 244 ? 143 : 191;
          let j = 1;
          for (; j <= continuationCount; j++) {
            const byte = i + j < bytes.length ? bytes[i + j] : 0;
            if (byte < lowerBound || byte > upperBound) {
              break;
            }
            codePoint = codePoint << 6 | byte & 63;
            lowerBound = 128;
            upperBound = 191;
          }
          i += j;
          if (j <= continuationCount) {
            units.push(65533);
          } else if (codePoint >= 65536) {
            codePoint -= 65536;
            units.push(55296 | codePoint >> 10, 56320 | codePoint & 1023);
          } else {
            units.push(codePoint);
          }
        }
      } else {
        const littleEndian = this.encoding === "utf-16le";
        const bomLow = littleEndian ? 255 : 254;
        const bomHigh = littleEndian ? 254 : 255;
        let i = bytes.length >= 2 && bytes[0] === bomLow && bytes[1] === bomHigh ? 2 : 0;
        while (i + 1 < bytes.length) {
          const unit = littleEndian ? bytes[i] | bytes[i + 1] << 8 : bytes[i] << 8 | bytes[i + 1];
          i += 2;
          if (unit >= 55296 && unit <= 56319) {
            const next = i + 1 < bytes.length ? littleEndian ? bytes[i] | bytes[i + 1] << 8 : bytes[i] << 8 | bytes[i + 1] : -1;
            if (next >= 56320 && next <= 57343) {
              units.push(unit, next);
              i += 2;
            } else {
              units.push(65533);
              if (i + 1 === bytes.length) {
                i++;
              }
            }
          } else if (unit >= 56320 && unit <= 57343) {
            units.push(65533);
          } else {
            units.push(unit);
          }
        }
        if (i < bytes.length) {
          units.push(65533);
        }
      }
      let result = "";
      for (let i = 0; i < units.length; i += 8192) {
        result += String.fromCharCode(...units.slice(i, i + 8192));
      }
      return result;
    }
  })();
  var textDecoder = /* @__PURE__ */ new TextDecoder();
  var textEncoder = /* @__PURE__ */ new TextEncoder();
  var invertObject = (object) => {
    return Object.fromEntries(Object.entries(object).map(([key, value]) => [value, key]));
  };
  var COLOR_PRIMARIES_MAP = {
    bt709: 1,
    // ITU-R BT.709
    bt470bg: 5,
    // ITU-R BT.470BG
    smpte170m: 6,
    // ITU-R BT.601 525 - SMPTE 170M
    bt2020: 9,
    // ITU-R BT.202
    smpte432: 12
    // SMPTE EG 432-1
  };
  var COLOR_PRIMARIES_MAP_INVERSE = /* @__PURE__ */ invertObject(COLOR_PRIMARIES_MAP);
  var TRANSFER_CHARACTERISTICS_MAP = {
    "bt709": 1,
    // ITU-R BT.709
    "smpte170m": 6,
    // SMPTE 170M
    "linear": 8,
    // Linear transfer characteristics
    "iec61966-2-1": 13,
    // IEC 61966-2-1
    "pq": 16,
    // Rec. ITU-R BT.2100-2 perceptual quantization (PQ) system
    "hlg": 18
    // Rec. ITU-R BT.2100-2 hybrid loggamma (HLG) system
  };
  var TRANSFER_CHARACTERISTICS_MAP_INVERSE = /* @__PURE__ */ invertObject(TRANSFER_CHARACTERISTICS_MAP);
  var MATRIX_COEFFICIENTS_MAP = {
    "rgb": 0,
    // Identity
    "bt709": 1,
    // ITU-R BT.709
    "bt470bg": 5,
    // ITU-R BT.470BG
    "smpte170m": 6,
    // SMPTE 170M
    "bt2020-ncl": 9
    // ITU-R BT.2020-2 (non-constant luminance)
  };
  var MATRIX_COEFFICIENTS_MAP_INVERSE = /* @__PURE__ */ invertObject(MATRIX_COEFFICIENTS_MAP);
  var colorSpaceIsComplete = (colorSpace) => {
    return !!colorSpace && !!colorSpace.primaries && !!colorSpace.transfer && !!colorSpace.matrix && colorSpace.fullRange != null;
  };
  var colorSpaceIsEmpty = (colorSpace) => {
    return !colorSpace || colorSpace.primaries == null && colorSpace.transfer == null && colorSpace.matrix == null && colorSpace.fullRange == null;
  };
  var EMPTY_COLOR_SPACE = {
    primaries: void 0,
    transfer: void 0,
    matrix: void 0,
    fullRange: void 0
  };
  var isAllowSharedBufferSource = (x) => {
    return x instanceof ArrayBuffer || typeof SharedArrayBuffer !== "undefined" && x instanceof SharedArrayBuffer || ArrayBuffer.isView(x);
  };
  var AsyncMutex = class {
    constructor() {
      this.currentPromise = Promise.resolve();
      this.pending = 0;
    }
    async acquire() {
      let resolver;
      const nextPromise = new Promise((resolve) => {
        let resolved = false;
        resolver = () => {
          if (resolved) {
            return;
          }
          resolve();
          this.pending--;
          resolved = true;
        };
      });
      const currentPromiseAlias = this.currentPromise;
      this.currentPromise = nextPromise;
      this.pending++;
      await currentPromiseAlias;
      return resolver;
    }
  };
  var HEX_STRING_REGEX = /^[0-9a-fA-F]+$/;
  var bytesToHexString = (bytes) => {
    return [...bytes].map((x) => x.toString(16).padStart(2, "0")).join("");
  };
  var hexStringToBytes = (hexString) => {
    assert(hexString.length % 2 === 0);
    const bytes = new Uint8Array(hexString.length / 2);
    for (let i = 0; i < hexString.length; i += 2) {
      bytes[i / 2] = parseInt(hexString.slice(i, i + 2), 16);
    }
    return bytes;
  };
  var reverseBitsU32 = (x) => {
    x = x >> 1 & 1431655765 | (x & 1431655765) << 1;
    x = x >> 2 & 858993459 | (x & 858993459) << 2;
    x = x >> 4 & 252645135 | (x & 252645135) << 4;
    x = x >> 8 & 16711935 | (x & 16711935) << 8;
    x = x >> 16 & 65535 | (x & 65535) << 16;
    return x >>> 0;
  };
  var binarySearchExact = (arr, key, valueGetter) => {
    let low = 0;
    let high = arr.length - 1;
    let ans = -1;
    while (low <= high) {
      const mid = low + high >> 1;
      const midVal = valueGetter(arr[mid]);
      if (midVal === key) {
        ans = mid;
        high = mid - 1;
      } else if (midVal < key) {
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    return ans;
  };
  var binarySearchLessOrEqual = (arr, key, valueGetter) => {
    let low = 0;
    let high = arr.length - 1;
    let ans = -1;
    while (low <= high) {
      const mid = low + (high - low + 1) / 2 | 0;
      const midVal = valueGetter(arr[mid]);
      if (midVal <= key) {
        ans = mid;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    return ans;
  };
  var promiseWithResolvers = () => {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => {
      resolve = res;
      reject = rej;
    });
    return { promise, resolve, reject };
  };
  var removeItem = (arr, item) => {
    const index = arr.indexOf(item);
    if (index !== -1) {
      arr.splice(index, 1);
    }
  };
  var findLastIndex = (arr, predicate) => {
    for (let i = arr.length - 1; i >= 0; i--) {
      if (predicate(arr[i])) {
        return i;
      }
    }
    return -1;
  };
  var assertNever = (x) => {
    throw new Error(`Unexpected value: ${x}`);
  };
  var getUint24 = (view, byteOffset, littleEndian) => {
    const byte1 = view.getUint8(byteOffset);
    const byte2 = view.getUint8(byteOffset + 1);
    const byte3 = view.getUint8(byteOffset + 2);
    if (littleEndian) {
      return byte1 | byte2 << 8 | byte3 << 16;
    } else {
      return byte1 << 16 | byte2 << 8 | byte3;
    }
  };
  var clamp = (value, min, max) => {
    return Math.max(min, Math.min(max, value));
  };
  var UNDETERMINED_LANGUAGE = "und";
  var roundIfAlmostInteger = (value) => {
    const rounded = Math.round(value);
    if (Math.abs(value / rounded - 1) < 10 * Number.EPSILON) {
      return rounded;
    } else {
      return value;
    }
  };
  var roundToMultiple = (value, multiple) => {
    return Math.round(value / multiple) * multiple;
  };
  var roundToDivisor = (value, multiple) => {
    return Math.round(value * multiple) / multiple;
  };
  var ilog = (x) => {
    let ret = 0;
    while (x) {
      ret++;
      x >>= 1;
    }
    return ret;
  };
  var popcount = (value) => {
    let count = 0;
    while (value !== 0) {
      value &= value - 1;
      count++;
    }
    return count;
  };
  var ISO_639_2_REGEX = /^[a-z]{3}$/;
  var isIso639Dash2LanguageCode = (x) => {
    return ISO_639_2_REGEX.test(x);
  };
  var SECOND_TO_MICROSECOND_FACTOR = 1e6 * (1 + Number.EPSILON);
  var isWebKitCache = null;
  var isWebKit = () => {
    if (isWebKitCache !== null) {
      return isWebKitCache;
    }
    return isWebKitCache = !!(typeof navigator !== "undefined" && // eslint-disable-next-line @typescript-eslint/no-deprecated
    (navigator.vendor?.match(/apple/i) || /AppleWebKit/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent) || /\b(iPad|iPhone|iPod)\b/.test(navigator.userAgent)));
  };
  var isChromiumCache = null;
  var isChromium = () => {
    if (isChromiumCache !== null) {
      return isChromiumCache;
    }
    return isChromiumCache = !!(typeof navigator !== "undefined" && (navigator.vendor?.includes("Google Inc") || /Chrome/.test(navigator.userAgent)));
  };
  var NativePromiseConstructor = /* @__PURE__ */ (() => (async () => {
  })().constructor)();
  var isThenable = (value) => {
    if (value instanceof NativePromiseConstructor || value instanceof Promise) {
      return true;
    }
    return typeof value?.then === "function";
  };
  var closedIntervalsOverlap = (startA, endA, startB, endB) => {
    return startA <= endB && startB <= endA;
  };
  var keyValueIterator = function* (object) {
    for (const key in object) {
      const value = object[key];
      if (value === void 0) {
        continue;
      }
      yield { key, value };
    }
  };
  var imageMimeTypeToExtension = (mimeType) => {
    switch (mimeType.toLowerCase()) {
      case "image/jpeg":
      case "image/jpg":
        return ".jpg";
      case "image/png":
        return ".png";
      case "image/gif":
        return ".gif";
      case "image/webp":
        return ".webp";
      case "image/bmp":
        return ".bmp";
      case "image/svg+xml":
        return ".svg";
      case "image/tiff":
        return ".tiff";
      case "image/avif":
        return ".avif";
      case "image/x-icon":
      case "image/vnd.microsoft.icon":
        return ".ico";
      default:
        return null;
    }
  };
  var uint8ArraysAreEqual = (a, b) => {
    if (a.length !== b.length) {
      return false;
    }
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) {
        return false;
      }
    }
    return true;
  };
  var polyfillSymbolDispose = () => {
    Symbol.dispose ??= /* @__PURE__ */ Symbol("Symbol.dispose");
  };
  var isNumber = (x) => {
    return typeof x === "number" && !Number.isNaN(x);
  };
  var arrayCount = (array, predicate) => {
    let count = 0;
    for (let i = 0; i < array.length; i++) {
      if (predicate(array[i])) {
        count++;
      }
    }
    return count;
  };
  var arrayArgmin = (array, getValue) => {
    let minIndex = -1;
    let minValue = Infinity;
    for (let i = 0; i < array.length; i++) {
      const value = getValue(array[i]);
      if (minIndex === -1 || value < minValue) {
        minValue = value;
        minIndex = i;
      }
    }
    return minIndex;
  };
  var simplifyRational = (rational) => {
    assert(Number.isInteger(rational.num));
    assert(Number.isInteger(rational.den));
    assert(rational.den !== 0);
    let a = Math.abs(rational.num);
    let b = Math.abs(rational.den);
    while (b !== 0) {
      const t = a % b;
      a = b;
      b = t;
    }
    const gcd = a || 1;
    return {
      num: rational.num / gcd,
      den: rational.den / gcd
    };
  };
  var toArray = (x) => {
    if (Array.isArray(x)) {
      return x;
    } else {
      return [x];
    }
  };
  var EventEmitter = class {
    constructor() {
      this._listeners = /* @__PURE__ */ new Map();
    }
    /** Registers a listener for the given event. Returns a function that, when called, removes the listener again. */
    on(event, listener, options) {
      if (!this._listeners.has(event)) {
        this._listeners.set(event, /* @__PURE__ */ new Set());
      }
      const entry = { fn: listener, once: options?.once ?? false };
      this._listeners.get(event).add(entry);
      return () => {
        this._listeners.get(event)?.delete(entry);
      };
    }
    /** @internal */
    _emit(...args) {
      const [event, data] = args;
      const listeners = this._listeners.get(event);
      if (!listeners) {
        return;
      }
      for (const entry of [...listeners]) {
        if (!listeners.has(entry)) {
          continue;
        }
        if (entry.once) {
          listeners.delete(entry);
        }
        try {
          entry.fn(data);
        } catch (error) {
          console.error(error);
        }
      }
    }
  };
  var isRecordStringString = (value) => {
    return value !== null && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype && Object.values(value).every((x) => typeof x === "string");
  };
  var ISO_SUFFIX_REGEX = /^(\d{4})(?:-(\d{2})(?:-(\d{2})(?:[T ](\d{2})(?::(\d{2})(?::(\d{2})(?:\.(\d+))?)?)?)?)?)?(?:Z|([+-])(\d{2})(?::?(\d{2}))?)?$/;
  var parseIsoSuffix = (text) => {
    const match = ISO_SUFFIX_REGEX.exec(text);
    if (!match) {
      return null;
    }
    const [, year, month = "01", day = "01", hours = "00", minutes = "00", seconds = "00", fraction = "", offsetSign = "+", offsetHours = "00", offsetMinutes = "00"] = match;
    const isoString = `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
    const date = /* @__PURE__ */ new Date(`${isoString}.${fraction.padEnd(3, "0").slice(0, 3)}Z`);
    if (Number.isNaN(date.getTime()) || !date.toISOString().startsWith(isoString) || Number(offsetHours) > 23 || Number(offsetMinutes) > 59) {
      return null;
    }
    const offsetInMinutes = (offsetSign === "-" ? -1 : 1) * (60 * Number(offsetHours) + Number(offsetMinutes));
    date.setTime(date.getTime() - 6e4 * offsetInMinutes);
    return date;
  };

  // node_modules/mediabunny/dist/modules/src/logging.js
  var LogLevel;
  (function(LogLevel2) {
    LogLevel2[LogLevel2["Silent"] = 0] = "Silent";
    LogLevel2[LogLevel2["Errors"] = 1] = "Errors";
    LogLevel2[LogLevel2["Warnings"] = 2] = "Warnings";
    LogLevel2[LogLevel2["Info"] = 3] = "Info";
  })(LogLevel || (LogLevel = {}));
  var Logging = class _Logging {
    constructor() {
    }
    /** The current log level. Defaults to {@link LogLevel.Info}. */
    static get level() {
      return _Logging._level;
    }
    static set level(value) {
      if (value !== LogLevel.Silent && value !== LogLevel.Errors && value !== LogLevel.Warnings && value !== LogLevel.Info) {
        throw new TypeError("Invalid log level. Use one of the values of the LogLevel enum.");
      }
      _Logging._level = value;
    }
    /** @internal */
    static get _emitter() {
      return _Logging._emitterInstance ??= new EventEmitter();
    }
    /** Registers a listener for a log event. Returns a function that, when called, removes the listener again. */
    static on(event, listener, options) {
      return _Logging._emitter.on(event, listener, options);
    }
    /** @internal */
    static _error(...args) {
      _Logging._emitter._emit("error", args);
      if (_Logging._level >= LogLevel.Errors) {
        console.error(...args);
      }
    }
    /** @internal */
    static _warn(...args) {
      _Logging._emitter._emit("warn", args);
      if (_Logging._level >= LogLevel.Warnings) {
        console.warn(...args);
      }
    }
    /** @internal */
    static _info(...args) {
      _Logging._emitter._emit("info", args);
      if (_Logging._level >= LogLevel.Info) {
        console.info(...args);
      }
    }
  };
  Logging._level = LogLevel.Info;
  Logging._emitterInstance = null;

  // node_modules/mediabunny/dist/modules/src/metadata.js
  var RichImageData = class {
    /** Creates a new {@link RichImageData}. */
    constructor(data, mimeType) {
      this.data = data;
      this.mimeType = mimeType;
      if (!(data instanceof Uint8Array)) {
        throw new TypeError("data must be a Uint8Array.");
      }
      if (typeof mimeType !== "string") {
        throw new TypeError("mimeType must be a string.");
      }
    }
  };
  var AttachedFile = class {
    /** Creates a new {@link AttachedFile}. */
    constructor(data, mimeType, name, description) {
      this.data = data;
      this.mimeType = mimeType;
      this.name = name;
      this.description = description;
      if (!(data instanceof Uint8Array)) {
        throw new TypeError("data must be a Uint8Array.");
      }
      if (mimeType !== void 0 && typeof mimeType !== "string") {
        throw new TypeError("mimeType, when provided, must be a string.");
      }
      if (name !== void 0 && typeof name !== "string") {
        throw new TypeError("name, when provided, must be a string.");
      }
      if (description !== void 0 && typeof description !== "string") {
        throw new TypeError("description, when provided, must be a string.");
      }
    }
  };
  var validateMetadataTags = (tags) => {
    if (!tags || typeof tags !== "object") {
      throw new TypeError("tags must be an object.");
    }
    if (tags.title !== void 0 && typeof tags.title !== "string") {
      throw new TypeError("tags.title, when provided, must be a string.");
    }
    if (tags.description !== void 0 && typeof tags.description !== "string") {
      throw new TypeError("tags.description, when provided, must be a string.");
    }
    if (tags.artist !== void 0 && typeof tags.artist !== "string") {
      throw new TypeError("tags.artist, when provided, must be a string.");
    }
    if (tags.album !== void 0 && typeof tags.album !== "string") {
      throw new TypeError("tags.album, when provided, must be a string.");
    }
    if (tags.albumArtist !== void 0 && typeof tags.albumArtist !== "string") {
      throw new TypeError("tags.albumArtist, when provided, must be a string.");
    }
    if (tags.trackNumber !== void 0 && (!Number.isInteger(tags.trackNumber) || tags.trackNumber <= 0)) {
      throw new TypeError("tags.trackNumber, when provided, must be a positive integer.");
    }
    if (tags.tracksTotal !== void 0 && (!Number.isInteger(tags.tracksTotal) || tags.tracksTotal <= 0)) {
      throw new TypeError("tags.tracksTotal, when provided, must be a positive integer.");
    }
    if (tags.discNumber !== void 0 && (!Number.isInteger(tags.discNumber) || tags.discNumber <= 0)) {
      throw new TypeError("tags.discNumber, when provided, must be a positive integer.");
    }
    if (tags.discsTotal !== void 0 && (!Number.isInteger(tags.discsTotal) || tags.discsTotal <= 0)) {
      throw new TypeError("tags.discsTotal, when provided, must be a positive integer.");
    }
    if (tags.genre !== void 0 && typeof tags.genre !== "string") {
      throw new TypeError("tags.genre, when provided, must be a string.");
    }
    if (tags.date !== void 0 && (!(tags.date instanceof Date) || Number.isNaN(tags.date.getTime()))) {
      throw new TypeError("tags.date, when provided, must be a valid Date.");
    }
    if (tags.creationTime !== void 0 && tags.creationTime !== null && (!(tags.creationTime instanceof Date) || Number.isNaN(tags.creationTime.getTime()))) {
      throw new TypeError("tags.creationTime, when provided, must be a valid Date or null.");
    }
    if (tags.beatsPerMinute !== void 0 && (!Number.isInteger(tags.beatsPerMinute) || tags.beatsPerMinute <= 0)) {
      throw new TypeError("tags.beatsPerMinute, when provided, must be a positive integer.");
    }
    if (tags.lyrics !== void 0 && typeof tags.lyrics !== "string") {
      throw new TypeError("tags.lyrics, when provided, must be a string.");
    }
    if (tags.images !== void 0) {
      if (!Array.isArray(tags.images)) {
        throw new TypeError("tags.images, when provided, must be an array.");
      }
      for (const image of tags.images) {
        if (!image || typeof image !== "object") {
          throw new TypeError("Each image in tags.images must be an object.");
        }
        if (!(image.data instanceof Uint8Array)) {
          throw new TypeError("Each image.data must be a Uint8Array.");
        }
        if (typeof image.mimeType !== "string") {
          throw new TypeError("Each image.mimeType must be a string.");
        }
        if (!["coverFront", "coverBack", "unknown"].includes(image.kind)) {
          throw new TypeError("Each image.kind must be 'coverFront', 'coverBack', or 'unknown'.");
        }
        if (image.name !== void 0 && typeof image.name !== "string") {
          throw new TypeError("Each image.name, when provided, must be a string.");
        }
        if (image.description !== void 0 && typeof image.description !== "string") {
          throw new TypeError("Each image.description, when provided, must be a string.");
        }
      }
    }
    if (tags.comment !== void 0 && typeof tags.comment !== "string") {
      throw new TypeError("tags.comment, when provided, must be a string.");
    }
    if (tags.raw !== void 0) {
      if (!tags.raw || typeof tags.raw !== "object") {
        throw new TypeError("tags.raw, when provided, must be an object.");
      }
      for (const value of Object.values(tags.raw)) {
        if (value !== null && typeof value !== "string" && !(Array.isArray(value) && value.every((x) => typeof x === "string")) && !(value instanceof Uint8Array) && !(Array.isArray(value) && value.every((x) => x instanceof Uint8Array)) && !(value instanceof RichImageData) && !(value instanceof AttachedFile) && !isRecordStringString(value)) {
          throw new TypeError("Each value in tags.raw must be a string, string array, Uint8Array, Uint8Array array, RichImageData, AttachedFile, Record<string, string>, or null.");
        }
      }
    }
  };
  var DEFAULT_TRACK_DISPOSITION = {
    default: true,
    primary: true,
    forced: false,
    original: false,
    commentary: false,
    hearingImpaired: false,
    visuallyImpaired: false
  };
  var validateTrackDisposition = (disposition) => {
    if (!disposition || typeof disposition !== "object") {
      throw new TypeError("disposition must be an object.");
    }
    if (disposition.default !== void 0 && typeof disposition.default !== "boolean") {
      throw new TypeError("disposition.default must be a boolean.");
    }
    if (disposition.primary !== void 0 && typeof disposition.primary !== "boolean") {
      throw new TypeError("disposition.primary must be a boolean.");
    }
    if (disposition.forced !== void 0 && typeof disposition.forced !== "boolean") {
      throw new TypeError("disposition.forced must be a boolean.");
    }
    if (disposition.original !== void 0 && typeof disposition.original !== "boolean") {
      throw new TypeError("disposition.original must be a boolean.");
    }
    if (disposition.commentary !== void 0 && typeof disposition.commentary !== "boolean") {
      throw new TypeError("disposition.commentary must be a boolean.");
    }
    if (disposition.hearingImpaired !== void 0 && typeof disposition.hearingImpaired !== "boolean") {
      throw new TypeError("disposition.hearingImpaired must be a boolean.");
    }
    if (disposition.visuallyImpaired !== void 0 && typeof disposition.visuallyImpaired !== "boolean") {
      throw new TypeError("disposition.visuallyImpaired must be a boolean.");
    }
  };

  // node_modules/mediabunny/dist/modules/shared/bitstream.js
  var Bitstream = class _Bitstream {
    constructor(bytes) {
      this.bytes = bytes;
      this.pos = 0;
    }
    seekToByte(byteOffset) {
      this.pos = 8 * byteOffset;
    }
    readBit() {
      const byteIndex = Math.floor(this.pos / 8);
      const byte = this.bytes[byteIndex] ?? 0;
      const bitIndex = 7 - (this.pos & 7);
      const bit = (byte & 1 << bitIndex) >> bitIndex;
      this.pos++;
      return bit;
    }
    readBits(n) {
      if (n === 1) {
        return this.readBit();
      }
      let result = 0;
      for (let i = 0; i < n; i++) {
        result = 2 * result + this.readBit();
      }
      return result;
    }
    writeBits(n, value) {
      const end = this.pos + n;
      for (let i = this.pos; i < end; i++) {
        const byteIndex = Math.floor(i / 8);
        let byte = this.bytes[byteIndex];
        const bitIndex = 7 - (i & 7);
        const bit = Math.floor(value / 2 ** (end - i - 1)) & 1;
        byte &= ~(1 << bitIndex);
        byte |= bit << bitIndex;
        this.bytes[byteIndex] = byte;
      }
      this.pos = end;
    }
    copyBits(n, other) {
      let i = 0;
      for (i; i < n - 7; i += 8) {
        this.writeBits(8, other.readBits(8));
      }
      const leftover = n - i;
      if (leftover > 0) {
        this.writeBits(leftover, other.readBits(leftover));
      }
    }
    readAlignedByte() {
      if (this.pos % 8 !== 0) {
        throw new Error("Bitstream is not byte-aligned.");
      }
      const byteIndex = this.pos / 8;
      const byte = this.bytes[byteIndex] ?? 0;
      this.pos += 8;
      return byte;
    }
    skipBits(n) {
      this.pos += n;
    }
    getBitsLeft() {
      return this.bytes.length * 8 - this.pos;
    }
    clone() {
      const clone = new _Bitstream(this.bytes);
      clone.pos = this.pos;
      return clone;
    }
  };

  // node_modules/mediabunny/dist/modules/shared/aac-misc.js
  var aacFrequencyTable = [
    96e3,
    88200,
    64e3,
    48e3,
    44100,
    32e3,
    24e3,
    22050,
    16e3,
    12e3,
    11025,
    8e3,
    7350
  ];
  var aacChannelMap = [-1, 1, 2, 3, 4, 5, 6, 8];
  var generalAudioObjectTypes = [1, 2, 3, 4, 6, 7, 17, 19, 20, 21, 22];
  var parseAacAudioSpecificConfig = (bytes) => {
    if (!bytes || bytes.byteLength < 2) {
      throw new TypeError("AAC description must be at least 2 bytes long.");
    }
    const bitstream = new Bitstream(bytes);
    const objectType = readAacObjectType(bitstream);
    const { frequencyIndex, sampleRate } = readAacSamplingFrequency(bitstream);
    const channelConfiguration = bitstream.readBits(4);
    let numberOfChannels = null;
    if (channelConfiguration >= 1 && channelConfiguration <= 7) {
      numberOfChannels = aacChannelMap[channelConfiguration];
    }
    let coreObjectType = objectType;
    let sbrPresent = objectType === 5 || objectType === 29;
    let psPresent = false;
    let outputSampleRate = sampleRate;
    if (objectType === 5 || objectType === 29) {
      psPresent = objectType === 29;
      outputSampleRate = readAacSamplingFrequency(bitstream).sampleRate;
      coreObjectType = readAacObjectType(bitstream);
      if (coreObjectType === 22) {
        bitstream.skipBits(4);
      }
    }
    let frameLength = 1024;
    let programConfigElement = null;
    if (generalAudioObjectTypes.includes(coreObjectType)) {
      frameLength = bitstream.readBits(1) ? 960 : 1024;
      if (channelConfiguration === 0) {
        if (bitstream.readBits(1)) {
          bitstream.skipBits(14);
        }
        bitstream.skipBits(1);
        programConfigElement = readAacProgramConfigElement(bitstream);
        numberOfChannels = getAacProgramConfigElementChannelCount(programConfigElement);
      }
    }
    if (objectType !== 5 && objectType !== 29) {
      while (bitstream.getBitsLeft() > 15) {
        const searchStart = bitstream.pos;
        if (bitstream.readBits(11) !== 695) {
          bitstream.pos = searchStart + 1;
          continue;
        }
        if (readAacObjectType(bitstream) === 5 && bitstream.readBits(1)) {
          sbrPresent = true;
          outputSampleRate = readAacSamplingFrequency(bitstream).sampleRate;
          if (bitstream.getBitsLeft() > 11 && bitstream.readBits(11) === 1352) {
            psPresent = !!bitstream.readBits(1);
          }
        }
        break;
      }
    }
    if (numberOfChannels !== null && numberOfChannels > 1) {
      psPresent = false;
    }
    return {
      objectType,
      coreObjectType,
      frequencyIndex,
      channelConfiguration,
      coreSampleRate: sampleRate,
      outputSampleRate,
      outputNumberOfChannels: psPresent && numberOfChannels === 1 ? 2 : numberOfChannels,
      frameLength,
      sbrPresent,
      programConfigElement
    };
  };
  var readAacObjectType = (bitstream) => {
    const objectType = bitstream.readBits(5);
    return objectType === 31 ? 32 + bitstream.readBits(6) : objectType;
  };
  var readAacSamplingFrequency = (bitstream) => {
    const frequencyIndex = bitstream.readBits(4);
    if (frequencyIndex === 15) {
      return {
        frequencyIndex,
        sampleRate: bitstream.readBits(24)
      };
    }
    return {
      frequencyIndex,
      sampleRate: frequencyIndex < aacFrequencyTable.length ? aacFrequencyTable[frequencyIndex] : null
    };
  };
  var buildAacAudioSpecificConfig = (config) => {
    const usesSbr = config.objectType === 5 || config.objectType === 29;
    const usesPs = config.objectType === 29;
    const coreSampleRate = usesSbr ? config.outputSampleRate / 2 : config.outputSampleRate;
    const coreNumberOfChannels = usesPs ? 1 : config.outputNumberOfChannels;
    const channelConfiguration = config.programConfigElement ? 0 : aacChannelMap.indexOf(coreNumberOfChannels);
    if (channelConfiguration === -1) {
      throw new TypeError(`Unsupported number of channels: ${config.outputNumberOfChannels}`);
    }
    let bitCount = 5 + 4 + 4 + 3;
    if (config.objectType >= 32) {
      bitCount += 6;
    }
    if (findAacFrequencyIndex(coreSampleRate) === 15) {
      bitCount += 24;
    }
    if (usesSbr) {
      bitCount += 4 + 5;
      if (findAacFrequencyIndex(config.outputSampleRate) === 15) {
        bitCount += 24;
      }
    }
    const byteCount = Math.ceil(bitCount / 8) + (config.programConfigElement ? getMaxPceByteLength(config.programConfigElement) : 0);
    const bytes = new Uint8Array(byteCount);
    const bitstream = new Bitstream(bytes);
    writeAacObjectType(bitstream, config.objectType);
    writeAacSamplingFrequency(bitstream, coreSampleRate);
    bitstream.writeBits(4, channelConfiguration);
    if (usesSbr) {
      writeAacSamplingFrequency(bitstream, config.outputSampleRate);
      writeAacObjectType(bitstream, 2);
    }
    bitstream.writeBits(3, 0);
    if (config.programConfigElement) {
      writeAacProgramConfigElement(bitstream, config.programConfigElement);
    }
    return bytes.subarray(0, Math.ceil(bitstream.pos / 8));
  };
  var writeAacObjectType = (bitstream, objectType) => {
    if (objectType < 32) {
      bitstream.writeBits(5, objectType);
    } else {
      bitstream.writeBits(5, 31);
      bitstream.writeBits(6, objectType - 32);
    }
  };
  var writeAacSamplingFrequency = (bitstream, sampleRate) => {
    const frequencyIndex = findAacFrequencyIndex(sampleRate);
    bitstream.writeBits(4, frequencyIndex);
    if (frequencyIndex === 15) {
      bitstream.writeBits(24, sampleRate);
    }
  };
  var findAacFrequencyIndex = (sampleRate) => {
    const index = aacFrequencyTable.indexOf(sampleRate);
    return index === -1 ? 15 : index;
  };
  var getMaxPceByteLength = (programConfigElement) => {
    return 64 + programConfigElement.comment.byteLength;
  };
  var writeAacProgramConfigElement = (bitstream, pce) => {
    bitstream.writeBits(4, pce.elementInstanceTag);
    bitstream.writeBits(2, pce.objectType);
    bitstream.writeBits(4, pce.samplingFrequencyIndex);
    bitstream.writeBits(4, pce.frontElements.length);
    bitstream.writeBits(4, pce.sideElements.length);
    bitstream.writeBits(4, pce.backElements.length);
    bitstream.writeBits(2, pce.lfeElementTags.length);
    bitstream.writeBits(3, pce.assocDataElementTags.length);
    bitstream.writeBits(4, pce.ccElements.length);
    bitstream.writeBits(1, +(pce.monoMixdownElementNumber !== null));
    if (pce.monoMixdownElementNumber !== null) {
      bitstream.writeBits(4, pce.monoMixdownElementNumber);
    }
    bitstream.writeBits(1, +(pce.stereoMixdownElementNumber !== null));
    if (pce.stereoMixdownElementNumber !== null) {
      bitstream.writeBits(4, pce.stereoMixdownElementNumber);
    }
    bitstream.writeBits(1, +(pce.matrixMixdown !== null));
    if (pce.matrixMixdown) {
      bitstream.writeBits(2, pce.matrixMixdown.index);
      bitstream.writeBits(1, +pce.matrixMixdown.pseudoSurroundEnabled);
    }
    for (const element of [...pce.frontElements, ...pce.sideElements, ...pce.backElements]) {
      bitstream.writeBits(1, +element.isCpe);
      bitstream.writeBits(4, element.tagSelect);
    }
    for (const tag of [...pce.lfeElementTags, ...pce.assocDataElementTags]) {
      bitstream.writeBits(4, tag);
    }
    for (const element of pce.ccElements) {
      bitstream.writeBits(1, +element.isIndependentlySwitched);
      bitstream.writeBits(4, element.tagSelect);
    }
    bitstream.pos = 8 * Math.ceil(bitstream.pos / 8);
    bitstream.writeBits(8, pce.comment.byteLength);
    bitstream.bytes.set(pce.comment, bitstream.pos / 8);
    bitstream.pos += 8 * pce.comment.byteLength;
  };
  var readAdtsProgramConfigElement = (rawDataBlock) => {
    const bitstream = new Bitstream(rawDataBlock);
    if (bitstream.readBits(3) !== 5) {
      return null;
    }
    const programConfigElement = readAacProgramConfigElement(bitstream);
    const size = bitstream.pos / 8;
    if (size > rawDataBlock.byteLength) {
      throw new Error("Invalid ADTS frame: its program config element extends past the end of the frame.");
    }
    return {
      programConfigElement,
      size
      // In bytes, within the raw data block
    };
  };
  var readAacProgramConfigElement = (bitstream) => {
    const elementInstanceTag = bitstream.readBits(4);
    const objectType = bitstream.readBits(2);
    const samplingFrequencyIndex = bitstream.readBits(4);
    const frontElementCount = bitstream.readBits(4);
    const sideElementCount = bitstream.readBits(4);
    const backElementCount = bitstream.readBits(4);
    const lfeElementCount = bitstream.readBits(2);
    const assocDataElementCount = bitstream.readBits(3);
    const ccElementCount = bitstream.readBits(4);
    const monoMixdownElementNumber = bitstream.readBits(1) ? bitstream.readBits(4) : null;
    const stereoMixdownElementNumber = bitstream.readBits(1) ? bitstream.readBits(4) : null;
    const matrixMixdown = bitstream.readBits(1) ? {
      index: bitstream.readBits(2),
      pseudoSurroundEnabled: !!bitstream.readBits(1)
    } : null;
    const readChannelElements = (count) => Array.from({ length: count }, () => ({
      isCpe: !!bitstream.readBits(1),
      tagSelect: bitstream.readBits(4)
    }));
    const frontElements = readChannelElements(frontElementCount);
    const sideElements = readChannelElements(sideElementCount);
    const backElements = readChannelElements(backElementCount);
    const lfeElementTags = Array.from({ length: lfeElementCount }, () => bitstream.readBits(4));
    const assocDataElementTags = Array.from({ length: assocDataElementCount }, () => bitstream.readBits(4));
    const ccElements = Array.from({ length: ccElementCount }, () => ({
      isIndependentlySwitched: !!bitstream.readBits(1),
      tagSelect: bitstream.readBits(4)
    }));
    bitstream.pos = 8 * Math.ceil(bitstream.pos / 8);
    const commentLength = bitstream.readBits(8);
    const comment = bitstream.bytes.slice(bitstream.pos / 8, bitstream.pos / 8 + commentLength);
    bitstream.pos += 8 * commentLength;
    return {
      elementInstanceTag,
      objectType,
      samplingFrequencyIndex,
      frontElements,
      sideElements,
      backElements,
      lfeElementTags,
      assocDataElementTags,
      ccElements,
      monoMixdownElementNumber,
      stereoMixdownElementNumber,
      matrixMixdown,
      comment
    };
  };
  var getAacProgramConfigElementChannelCount = (pce) => {
    const elements = [...pce.frontElements, ...pce.sideElements, ...pce.backElements];
    return elements.reduce((count, element) => count + (element.isCpe ? 2 : 1), pce.lfeElementTags.length);
  };

  // node_modules/mediabunny/dist/modules/shared/mp3-misc.js
  var MP3_FRAME_HEADER_SIZE = 4;
  var SAMPLING_RATES = [44100, 48e3, 32e3];
  var KILOBIT_RATES = [
    // lowSamplingFrequency === 0
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    // layer = 0
    -1,
    32,
    40,
    48,
    56,
    64,
    80,
    96,
    112,
    128,
    160,
    192,
    224,
    256,
    320,
    -1,
    // layer 1
    -1,
    32,
    48,
    56,
    64,
    80,
    96,
    112,
    128,
    160,
    192,
    224,
    256,
    320,
    384,
    -1,
    // layer = 2
    -1,
    32,
    64,
    96,
    128,
    160,
    192,
    224,
    256,
    288,
    320,
    352,
    384,
    416,
    448,
    -1,
    // layer = 3
    // lowSamplingFrequency === 1
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    // layer = 0
    -1,
    8,
    16,
    24,
    32,
    40,
    48,
    56,
    64,
    80,
    96,
    112,
    128,
    144,
    160,
    -1,
    // layer = 1
    -1,
    8,
    16,
    24,
    32,
    40,
    48,
    56,
    64,
    80,
    96,
    112,
    128,
    144,
    160,
    -1,
    // layer = 2
    -1,
    32,
    48,
    56,
    64,
    80,
    96,
    112,
    128,
    144,
    160,
    176,
    192,
    224,
    256,
    -1
    // layer = 3
  ];
  var computeMp3FrameSize = (lowSamplingFrequency, layer, bitrate, sampleRate, padding) => {
    if (layer === 0) {
      return 0;
    } else if (layer === 1) {
      return Math.floor(144 * bitrate / (sampleRate << lowSamplingFrequency)) + padding;
    } else if (layer === 2) {
      return Math.floor(144 * bitrate / sampleRate) + padding;
    } else {
      return (Math.floor(12 * bitrate / sampleRate) + padding) * 4;
    }
  };
  var readMp3FrameHeader = (word, remainingBytes) => {
    const firstByte = word >>> 24;
    const secondByte = word >>> 16 & 255;
    const thirdByte = word >>> 8 & 255;
    const fourthByte = word & 255;
    if (firstByte !== 255 && secondByte !== 255 && thirdByte !== 255 && fourthByte !== 255) {
      return {
        header: null,
        bytesAdvanced: 4
      };
    }
    if (firstByte !== 255) {
      return { header: null, bytesAdvanced: 1 };
    }
    if ((secondByte & 224) !== 224) {
      return { header: null, bytesAdvanced: 1 };
    }
    let lowSamplingFrequency = 0;
    let mpeg25 = 0;
    if (secondByte & 1 << 4) {
      lowSamplingFrequency = secondByte & 1 << 3 ? 0 : 1;
    } else {
      lowSamplingFrequency = 1;
      mpeg25 = 1;
    }
    const mpegVersionId = secondByte >> 3 & 3;
    const layer = secondByte >> 1 & 3;
    const bitrateIndex = thirdByte >> 4 & 15;
    const frequencyIndex = thirdByte >> 2 & 3;
    if (mpegVersionId === 1 || frequencyIndex === 3) {
      return { header: null, bytesAdvanced: 1 };
    }
    const padding = thirdByte >> 1 & 1;
    const channel = fourthByte >> 6 & 3;
    const modeExtension = fourthByte >> 4 & 3;
    const copyright = fourthByte >> 3 & 1;
    const original = fourthByte >> 2 & 1;
    const emphasis = fourthByte & 3;
    const kilobitRate = KILOBIT_RATES[lowSamplingFrequency * 16 * 4 + layer * 16 + bitrateIndex];
    if (kilobitRate === -1) {
      return { header: null, bytesAdvanced: 1 };
    }
    const bitrate = kilobitRate * 1e3;
    const sampleRate = SAMPLING_RATES[frequencyIndex] >> lowSamplingFrequency + mpeg25;
    const frameLength = computeMp3FrameSize(lowSamplingFrequency, layer, bitrate, sampleRate, padding);
    if (remainingBytes !== null && remainingBytes < frameLength) {
      return { header: null, bytesAdvanced: 1 };
    }
    let audioSamplesInFrame;
    if (mpegVersionId === 3) {
      audioSamplesInFrame = layer === 3 ? 384 : 1152;
    } else {
      if (layer === 3) {
        audioSamplesInFrame = 384;
      } else if (layer === 2) {
        audioSamplesInFrame = 1152;
      } else {
        audioSamplesInFrame = 576;
      }
    }
    return {
      header: {
        totalSize: frameLength,
        mpegVersionId,
        lowSamplingFrequency,
        layer,
        bitrate,
        frequencyIndex,
        sampleRate,
        channel,
        modeExtension,
        copyright,
        original,
        emphasis,
        audioSamplesInFrame
      },
      bytesAdvanced: 1
    };
  };
  var XingFlags;
  (function(XingFlags2) {
    XingFlags2[XingFlags2["FrameCount"] = 1] = "FrameCount";
    XingFlags2[XingFlags2["FileSize"] = 2] = "FileSize";
    XingFlags2[XingFlags2["Toc"] = 4] = "Toc";
    XingFlags2[XingFlags2["Quality"] = 8] = "Quality";
  })(XingFlags || (XingFlags = {}));

  // node_modules/mediabunny/dist/modules/shared/ac3-misc.js
  var AC3_SAMPLE_RATES = [48e3, 44100, 32e3];
  var EAC3_REDUCED_SAMPLE_RATES = [24e3, 22050, 16e3];

  // node_modules/mediabunny/dist/modules/shared/truehd-misc.js
  var TRUEHD_MAJOR_SYNC_WORD = 4168249274;

  // node_modules/mediabunny/dist/modules/src/version.js
  var VERSION = "1.66.8";
  var VERSIONED_NAME = `Mediabunny v${VERSION}`;

  // node_modules/mediabunny/dist/modules/src/demuxer.js
  var Demuxer = class {
    constructor(input) {
      this.input = input;
    }
    dispose() {
    }
  };

  // node_modules/mediabunny/dist/modules/src/packet.js
  var PLACEHOLDER_DATA = /* @__PURE__ */ new Uint8Array(0);
  var EncodedPacket = class _EncodedPacket {
    /** Creates a new {@link EncodedPacket} from raw bytes and timing information. */
    constructor(data, type, timestamp, duration, sequenceNumber = -1, byteLength, sideData) {
      this.data = data;
      this.type = type;
      this.timestamp = timestamp;
      this.duration = duration;
      this.sequenceNumber = sequenceNumber;
      if (data === PLACEHOLDER_DATA && byteLength === void 0) {
        throw new Error("Internal error: byteLength must be explicitly provided when constructing metadata-only packets.");
      }
      if (byteLength === void 0) {
        byteLength = data.byteLength;
      }
      if (!(data instanceof Uint8Array)) {
        throw new TypeError("data must be a Uint8Array.");
      }
      if (type !== "key" && type !== "delta") {
        throw new TypeError('type must be either "key" or "delta".');
      }
      if (!Number.isFinite(timestamp)) {
        throw new TypeError("timestamp must be a number.");
      }
      if (!Number.isFinite(duration) || duration < 0) {
        throw new TypeError("duration must be a non-negative number.");
      }
      if (!Number.isFinite(sequenceNumber)) {
        throw new TypeError("sequenceNumber must be a number.");
      }
      if (!Number.isInteger(byteLength) || byteLength < 0) {
        throw new TypeError("byteLength must be a non-negative integer.");
      }
      if (sideData !== void 0 && (typeof sideData !== "object" || !sideData)) {
        throw new TypeError("sideData, when provided, must be an object.");
      }
      if (sideData?.alpha !== void 0 && !(sideData.alpha instanceof Uint8Array)) {
        throw new TypeError("sideData.alpha, when provided, must be a Uint8Array.");
      }
      if (sideData?.alphaByteLength !== void 0 && (!Number.isInteger(sideData.alphaByteLength) || sideData.alphaByteLength < 0)) {
        throw new TypeError("sideData.alphaByteLength, when provided, must be a non-negative integer.");
      }
      this.byteLength = byteLength;
      this.sideData = sideData ?? {};
      if (this.sideData.alpha && this.sideData.alphaByteLength === void 0) {
        this.sideData.alphaByteLength = this.sideData.alpha.byteLength;
      }
    }
    /**
     * If this packet is a metadata-only packet. Metadata-only packets don't contain their packet data. They are the
     * result of retrieving packets with {@link PacketRetrievalOptions.metadataOnly} set to `true`.
     */
    get isMetadataOnly() {
      return this.data === PLACEHOLDER_DATA;
    }
    /** The timestamp of this packet in microseconds. */
    get microsecondTimestamp() {
      return Math.trunc(SECOND_TO_MICROSECOND_FACTOR * this.timestamp);
    }
    /** The duration of this packet in microseconds. */
    get microsecondDuration() {
      return Math.trunc(SECOND_TO_MICROSECOND_FACTOR * this.duration);
    }
    /** Converts this packet to an
     * [`EncodedVideoChunk`](https://developer.mozilla.org/en-US/docs/Web/API/EncodedVideoChunk) for use with the
     * WebCodecs API. */
    toEncodedVideoChunk() {
      if (this.isMetadataOnly) {
        throw new TypeError("Metadata-only packets cannot be converted to a video chunk.");
      }
      if (typeof EncodedVideoChunk === "undefined") {
        throw new Error("EncodedVideoChunk is not available in this environment.");
      }
      return new EncodedVideoChunk({
        data: this.data,
        type: this.type,
        timestamp: this.microsecondTimestamp,
        duration: this.microsecondDuration
      });
    }
    /**
     * Converts this packet to an
     * [`EncodedVideoChunk`](https://developer.mozilla.org/en-US/docs/Web/API/EncodedVideoChunk) for use with the
     * WebCodecs API, using the alpha side data instead of the color data. Throws if no alpha side data is defined.
     */
    alphaToEncodedVideoChunk(type = this.type) {
      if (!this.sideData.alpha) {
        throw new TypeError("This packet does not contain alpha side data.");
      }
      if (this.isMetadataOnly) {
        throw new TypeError("Metadata-only packets cannot be converted to a video chunk.");
      }
      if (typeof EncodedVideoChunk === "undefined") {
        throw new Error("EncodedVideoChunk is not available in this environment.");
      }
      return new EncodedVideoChunk({
        data: this.sideData.alpha,
        type,
        timestamp: this.microsecondTimestamp,
        duration: this.microsecondDuration
      });
    }
    /** Converts this packet to an
     * [`EncodedAudioChunk`](https://developer.mozilla.org/en-US/docs/Web/API/EncodedAudioChunk) for use with the
     * WebCodecs API. */
    toEncodedAudioChunk() {
      if (this.isMetadataOnly) {
        throw new TypeError("Metadata-only packets cannot be converted to an audio chunk.");
      }
      if (typeof EncodedAudioChunk === "undefined") {
        throw new Error("EncodedAudioChunk is not available in this environment.");
      }
      return new EncodedAudioChunk({
        data: this.data,
        type: this.type,
        timestamp: this.microsecondTimestamp,
        duration: this.microsecondDuration
      });
    }
    /**
     * Creates an {@link EncodedPacket} from an
     * [`EncodedVideoChunk`](https://developer.mozilla.org/en-US/docs/Web/API/EncodedVideoChunk) or
     * [`EncodedAudioChunk`](https://developer.mozilla.org/en-US/docs/Web/API/EncodedAudioChunk). This method is useful
     * for converting chunks from the WebCodecs API to `EncodedPacket` instances.
     */
    static fromEncodedChunk(chunk, sideData) {
      if (!(chunk instanceof EncodedVideoChunk || chunk instanceof EncodedAudioChunk)) {
        throw new TypeError("chunk must be an EncodedVideoChunk or EncodedAudioChunk.");
      }
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      return new _EncodedPacket(data, chunk.type, chunk.timestamp / 1e6, (chunk.duration ?? 0) / 1e6, void 0, void 0, sideData);
    }
    /** Clones this packet while optionally modifying the new packet's data. */
    clone(options) {
      if (options !== void 0 && (typeof options !== "object" || options === null)) {
        throw new TypeError("options, when provided, must be an object.");
      }
      if (options?.data !== void 0 && !(options.data instanceof Uint8Array)) {
        throw new TypeError("options.data, when provided, must be a Uint8Array.");
      }
      if (options?.type !== void 0 && options.type !== "key" && options.type !== "delta") {
        throw new TypeError('options.type, when provided, must be either "key" or "delta".');
      }
      if (options?.timestamp !== void 0 && !Number.isFinite(options.timestamp)) {
        throw new TypeError("options.timestamp, when provided, must be a number.");
      }
      if (options?.duration !== void 0 && !Number.isFinite(options.duration)) {
        throw new TypeError("options.duration, when provided, must be a number.");
      }
      if (options?.sequenceNumber !== void 0 && !Number.isFinite(options.sequenceNumber)) {
        throw new TypeError("options.sequenceNumber, when provided, must be a number.");
      }
      if (options?.sideData !== void 0 && (typeof options.sideData !== "object" || options.sideData === null)) {
        throw new TypeError("options.sideData, when provided, must be an object.");
      }
      return new _EncodedPacket(options?.data ?? this.data, options?.type ?? this.type, options?.timestamp ?? this.timestamp, options?.duration ?? this.duration, options?.sequenceNumber ?? this.sequenceNumber, options?.data?.byteLength ?? this.byteLength, options?.sideData ?? this.sideData);
    }
  };

  // node_modules/mediabunny/dist/modules/src/isobmff/isobmff-misc.js
  var TIMESTAMP_OFFSET = 2082844800;
  var buildIsobmffMimeType = (info) => {
    const base = info.hasVideo ? "video/" : info.hasAudio ? "audio/" : "application/";
    let string = base + (info.isQuickTime ? "quicktime" : "mp4");
    if (info.codecStrings.length > 0) {
      const uniqueCodecMimeTypes = [...new Set(info.codecStrings)];
      string += `; codecs="${uniqueCodecMimeTypes.join(", ")}"`;
    }
    return string;
  };
  var parsePsshBoxContents = (contents) => {
    if (contents.length < 24) {
      throw new Error("Invalid pssh box: too small.");
    }
    const view = toDataView(contents);
    let pos = 0;
    const version = view.getUint8(pos);
    pos += 1;
    pos += 3;
    const systemId = bytesToHexString(contents.subarray(pos, pos + 16));
    pos += 16;
    let keyIds = null;
    if (version > 0) {
      const kidCount = view.getUint32(pos);
      pos += 4;
      if (pos + 16 * kidCount + 4 > contents.length) {
        throw new Error("Invalid pssh box: key ID count exceeds box size.");
      }
      if (kidCount > 0) {
        keyIds = [];
        for (let i = 0; i < kidCount; i++) {
          keyIds.push(bytesToHexString(contents.subarray(pos, pos + 16)));
          pos += 16;
        }
      }
    }
    const dataSize = view.getUint32(pos);
    pos += 4;
    return {
      systemId,
      keyIds,
      data: contents.slice(pos, pos + dataSize)
    };
  };
  var psshBoxesAreEqual = (a, b) => {
    if (a.systemId !== b.systemId || !uint8ArraysAreEqual(a.data, b.data)) {
      return false;
    }
    const aKeyIds = a.keyIds;
    const bKeyIds = b.keyIds;
    if (!aKeyIds || !bKeyIds) {
      return aKeyIds === bKeyIds;
    }
    return aKeyIds.length === bKeyIds.length && aKeyIds.every((keyId, i) => keyId === bKeyIds[i]);
  };

  // node_modules/mediabunny/dist/modules/src/isobmff/isobmff-reader.js
  var MIN_BOX_HEADER_SIZE = 8;
  var MAX_BOX_HEADER_SIZE = 16;
  var readBoxHeader = (slice) => {
    let totalSize = readU32Be(slice);
    const name = readAscii(slice, 4);
    let headerSize = 8;
    const hasLargeSize = totalSize === 1;
    if (hasLargeSize) {
      totalSize = readU64Be(slice);
      headerSize = 16;
    }
    const contentSize = totalSize - headerSize;
    if (contentSize < 0) {
      return null;
    }
    return { name, totalSize, headerSize, contentSize };
  };
  var readFixed_16_16 = (slice) => {
    return readI32Be(slice) / 65536;
  };
  var readFixed_2_30 = (slice) => {
    return readI32Be(slice) / 1073741824;
  };
  var readIsomVariableInteger = (slice) => {
    let result = 0;
    for (let i = 0; i < 4; i++) {
      result <<= 7;
      const nextByte = readU8(slice);
      result |= nextByte & 127;
      if ((nextByte & 128) === 0) {
        break;
      }
    }
    return result;
  };
  var readEsDescriptor = (slice) => {
    const tag = readU8(slice);
    if (tag !== 3) {
      throw new Error("Invalid esds: expected ES_Descriptor.");
    }
    readIsomVariableInteger(slice);
    slice.skip(2);
    const mixed = readU8(slice);
    const streamDependenceFlag = (mixed & 128) !== 0;
    const urlFlag = (mixed & 64) !== 0;
    const ocrStreamFlag = (mixed & 32) !== 0;
    if (streamDependenceFlag) {
      slice.skip(2);
    }
    if (urlFlag) {
      const urlLength = readU8(slice);
      slice.skip(urlLength);
    }
    if (ocrStreamFlag) {
      slice.skip(2);
    }
    const decoderConfigTag = readU8(slice);
    if (decoderConfigTag !== 4) {
      throw new Error("Invalid esds: expected DecoderConfigDescriptor.");
    }
    const decoderConfigDescriptorLength = readIsomVariableInteger(slice);
    const payloadStart = slice.filePos;
    const objectTypeIndication = readU8(slice);
    slice.skip(1 + 3 + 4 + 4);
    let decoderSpecificInfo = null;
    if (decoderConfigDescriptorLength > slice.filePos - payloadStart) {
      const decoderSpecificInfoTag = readU8(slice);
      if (decoderSpecificInfoTag !== 5) {
        throw new Error("Invalid esds: expected DecoderSpecificInfo.");
      }
      const decoderSpecificInfoLength = readIsomVariableInteger(slice);
      decoderSpecificInfo = readBytes(slice, decoderSpecificInfoLength);
    }
    return {
      objectTypeIndication,
      decoderSpecificInfo
    };
  };
  var readMetadataStringShort = (slice) => {
    let stringLength = readU16Be(slice);
    slice.skip(2);
    stringLength = Math.min(stringLength, slice.remainingLength);
    return textDecoder.decode(readBytes(slice, stringLength));
  };
  var readDataBox = (slice) => {
    const header = readBoxHeader(slice);
    if (!header || header.name !== "data") {
      return null;
    }
    if (header.contentSize < 8 || slice.remainingLength < 8) {
      return null;
    }
    const typeIndicator = readU32Be(slice);
    slice.skip(4);
    const data = readBytes(slice, header.contentSize - 8);
    switch (typeIndicator) {
      case 1:
        return textDecoder.decode(data);
      // UTF-8
      case 2:
        return new TextDecoder("utf-16be").decode(data);
      // UTF-16-BE
      case 13:
        return new RichImageData(data, "image/jpeg");
      case 14:
        return new RichImageData(data, "image/png");
      case 27:
        return new RichImageData(data, "image/bmp");
      default:
        return data;
    }
  };

  // node_modules/mediabunny/dist/modules/src/aes.js
  var AES_128_BLOCK_SIZE = 16;
  var Te4 = new Uint32Array(256);
  var Td0 = new Uint32Array(256);
  var Td1 = new Uint32Array(256);
  var Td2 = new Uint32Array(256);
  var Td3 = new Uint32Array(256);
  var Td4 = new Uint32Array(256);
  var rcon = new Uint32Array(10);
  var tablesGenerated = false;
  var generateAesTables = () => {
    const sbox = new Uint8Array(256);
    const log = new Uint8Array(256);
    const pow = new Uint8Array(256);
    for (let i = 0, p = 1; i < 256; i++) {
      pow[i] = p;
      log[p] = i;
      p = p ^ p << 1 ^ (p & 128 ? 283 : 0);
    }
    const mul = (a, b) => a && b ? pow[(log[a] + log[b]) % 255] : 0;
    sbox[0] = 99;
    for (let i = 1; i < 256; i++) {
      const x = pow[255 - log[i]];
      let s = x ^ x << 1 ^ x << 2 ^ x << 3 ^ x << 4;
      s = s >>> 8 ^ s & 255 ^ 99;
      sbox[i] = s;
    }
    for (let i = 0; i < 256; i++) {
      const s = sbox[i];
      const is = sbox.indexOf(i);
      Te4[i] = s << 24 | s << 16 | s << 8 | s;
      Td4[i] = is << 24 | is << 16 | is << 8 | is;
      const b0 = mul(is, 14);
      const b1 = mul(is, 9);
      const b2 = mul(is, 13);
      const b3 = mul(is, 11);
      const w = b0 << 24 | b1 << 16 | b2 << 8 | b3;
      Td0[i] = w;
      Td1[i] = w >>> 8 | w << 24;
      Td2[i] = w >>> 16 | w << 16;
      Td3[i] = w >>> 24 | w << 8;
    }
    let r = 1;
    for (let i = 0; i < 10; i++) {
      rcon[i] = r << 24;
      r = r << 1 ^ (r & 128 ? 283 : 0);
    }
    tablesGenerated = true;
  };
  var Aes128CbcContext = class {
    constructor() {
      this.roundkey = new Uint32Array(44);
      this.iv = new Uint32Array(AES_128_BLOCK_SIZE / Uint32Array.BYTES_PER_ELEMENT);
      this.in = new Uint8Array(AES_128_BLOCK_SIZE);
      this.out = new Uint8Array(AES_128_BLOCK_SIZE);
      this.inView = new DataView(this.in.buffer);
      this.outView = new DataView(this.out.buffer);
    }
    init({ key, iv }) {
      assert(key.byteLength === 16);
      assert(iv.byteLength === 16);
      if (!tablesGenerated) {
        generateAesTables();
      }
      const keyView = new DataView(key.buffer, key.byteOffset, key.byteLength);
      const ivView = new DataView(iv.buffer, iv.byteOffset, iv.byteLength);
      this.roundkey[0] = keyView.getUint32(0, false);
      this.roundkey[1] = keyView.getUint32(4, false);
      this.roundkey[2] = keyView.getUint32(8, false);
      this.roundkey[3] = keyView.getUint32(12, false);
      this.iv[0] = ivView.getUint32(0, false);
      this.iv[1] = ivView.getUint32(4, false);
      this.iv[2] = ivView.getUint32(8, false);
      this.iv[3] = ivView.getUint32(12, false);
      for (let index = 4; index < 44; index += 4) {
        const temp = this.roundkey[index - 1];
        this.roundkey[index] = this.roundkey[index - 4] ^ Te4[temp >>> 16 & 255] & 4278190080 ^ Te4[temp >>> 8 & 255] & 16711680 ^ Te4[temp >>> 0 & 255] & 65280 ^ Te4[temp >>> 24 & 255] & 255 ^ rcon[index / 4 - 1];
        this.roundkey[index + 1] = this.roundkey[index - 3] ^ this.roundkey[index];
        this.roundkey[index + 2] = this.roundkey[index - 2] ^ this.roundkey[index + 1];
        this.roundkey[index + 3] = this.roundkey[index - 1] ^ this.roundkey[index + 2];
      }
      for (let i = 0, j = 40; i < j; i += 4, j -= 4) {
        for (let k = 0; k < 4; k++) {
          const temp = this.roundkey[i + k];
          this.roundkey[i + k] = this.roundkey[j + k];
          this.roundkey[j + k] = temp;
        }
      }
      for (let index = 4; index < 40; index += 4) {
        for (let k = 0; k < 4; k++) {
          const rk = this.roundkey[index + k];
          this.roundkey[index + k] = Td0[Te4[rk >>> 24 & 255] & 255] ^ Td1[Te4[rk >>> 16 & 255] & 255] ^ Td2[Te4[rk >>> 8 & 255] & 255] ^ Td3[Te4[rk >>> 0 & 255] & 255];
        }
      }
    }
    decrypt() {
      let s0 = this.inView.getUint32(0, false) ^ this.roundkey[0];
      let s1 = this.inView.getUint32(4, false) ^ this.roundkey[1];
      let s2 = this.inView.getUint32(8, false) ^ this.roundkey[2];
      let s3 = this.inView.getUint32(12, false) ^ this.roundkey[3];
      const temp0 = this.inView.getUint32(0, false);
      const temp1 = this.inView.getUint32(4, false);
      const temp2 = this.inView.getUint32(8, false);
      const temp3 = this.inView.getUint32(12, false);
      let t0, t1, t2, t3;
      for (let round = 1; round < 10; round++) {
        const offset = round * 4;
        t0 = Td0[s0 >>> 24] ^ Td1[s3 >>> 16 & 255] ^ Td2[s2 >>> 8 & 255] ^ Td3[s1 & 255] ^ this.roundkey[offset];
        t1 = Td0[s1 >>> 24] ^ Td1[s0 >>> 16 & 255] ^ Td2[s3 >>> 8 & 255] ^ Td3[s2 & 255] ^ this.roundkey[offset + 1];
        t2 = Td0[s2 >>> 24] ^ Td1[s1 >>> 16 & 255] ^ Td2[s0 >>> 8 & 255] ^ Td3[s3 & 255] ^ this.roundkey[offset + 2];
        t3 = Td0[s3 >>> 24] ^ Td1[s2 >>> 16 & 255] ^ Td2[s1 >>> 8 & 255] ^ Td3[s0 & 255] ^ this.roundkey[offset + 3];
        s0 = t0;
        s1 = t1;
        s2 = t2;
        s3 = t3;
      }
      const f0 = Td4[s0 >>> 24 & 255] & 4278190080 ^ Td4[s3 >>> 16 & 255] & 16711680 ^ Td4[s2 >>> 8 & 255] & 65280 ^ Td4[s1 >>> 0 & 255] & 255 ^ this.roundkey[40];
      const f1 = Td4[s1 >>> 24 & 255] & 4278190080 ^ Td4[s0 >>> 16 & 255] & 16711680 ^ Td4[s3 >>> 8 & 255] & 65280 ^ Td4[s2 >>> 0 & 255] & 255 ^ this.roundkey[41];
      const f2 = Td4[s2 >>> 24 & 255] & 4278190080 ^ Td4[s1 >>> 16 & 255] & 16711680 ^ Td4[s0 >>> 8 & 255] & 65280 ^ Td4[s3 >>> 0 & 255] & 255 ^ this.roundkey[42];
      const f3 = Td4[s3 >>> 24 & 255] & 4278190080 ^ Td4[s2 >>> 16 & 255] & 16711680 ^ Td4[s1 >>> 8 & 255] & 65280 ^ Td4[s0 >>> 0 & 255] & 255 ^ this.roundkey[43];
      this.outView.setUint32(0, f0 ^ this.iv[0], false);
      this.outView.setUint32(4, f1 ^ this.iv[1], false);
      this.outView.setUint32(8, f2 ^ this.iv[2], false);
      this.outView.setUint32(12, f3 ^ this.iv[3], false);
      this.iv[0] = temp0;
      this.iv[1] = temp1;
      this.iv[2] = temp2;
      this.iv[3] = temp3;
    }
  };

  // node_modules/mediabunny/dist/modules/src/isobmff/isobmff-demuxer.js
  var TRUEHD_CHANNEL_ASSIGNMENT_COUNTS = [2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 1, 1];
  var MAX_BOX_NESTING_DEPTH = 64;
  var IsobmffDemuxer = class _IsobmffDemuxer extends Demuxer {
    constructor(input) {
      super(input);
      this.moovSlice = null;
      this.currentTrack = null;
      this.tracks = [];
      this.idToTrack = /* @__PURE__ */ new Map();
      this.metadataPromise = null;
      this.movieTimescale = -1;
      this.movieDurationInTimescale = -1;
      this.movieMatrix = IDENTITY_MATRIX;
      this.isQuickTime = false;
      this.metadataTags = {};
      this.currentMetadataKeys = null;
      this.isFragmented = false;
      this.fragmentTrackDefaults = /* @__PURE__ */ new Map();
      this.psshBoxes = [];
      this.currentFragment = null;
      this.isReadingTraf = false;
      this.currentFragmentTrackState = null;
      this.lastReadFragment = null;
      this.fragmentSummaries = /* @__PURE__ */ new Map();
      this.decryptionKeyCache = /* @__PURE__ */ new Map();
      this.boxNestingDepth = 0;
      this.reader = input._reader;
    }
    async getTrackBackings() {
      await this.readMetadata();
      return this.tracks.map((track) => track.trackBacking);
    }
    async getMimeType() {
      await this.readMetadata();
      const backings = await this.getTrackBackings();
      const codecStrings = await Promise.all(backings.map((x) => x.getDecoderConfig().then((c) => c?.codec ?? null)));
      return buildIsobmffMimeType({
        isQuickTime: this.isQuickTime,
        hasVideo: this.tracks.some((x) => x.info?.type === "video"),
        hasAudio: this.tracks.some((x) => x.info?.type === "audio"),
        codecStrings: codecStrings.filter(Boolean)
      });
    }
    async getMetadataTags() {
      await this.readMetadata();
      return this.metadataTags;
    }
    readMetadata() {
      return this.metadataPromise ??= (async () => {
        let currentPos = 0;
        let lookForMfraBox = false;
        let foundMovieBoxes = false;
        while (true) {
          let slice = this.reader.requestSliceRange(currentPos, MIN_BOX_HEADER_SIZE, MAX_BOX_HEADER_SIZE);
          if (isThenable(slice))
            slice = await slice;
          if (!slice)
            break;
          const startPos = currentPos;
          const boxInfo = readBoxHeader(slice);
          if (!boxInfo) {
            break;
          }
          if ((boxInfo.name === "ftyp" || boxInfo.name === "styp") && slice.remainingLength >= 4) {
            const majorBrand = readAscii(slice, 4);
            this.isQuickTime = majorBrand === "qt  ";
          } else if (boxInfo.name === "moov") {
            let moovSlice = this.reader.requestSlice(slice.filePos, boxInfo.contentSize);
            if (isThenable(moovSlice))
              moovSlice = await moovSlice;
            if (!moovSlice)
              break;
            this.moovSlice = moovSlice;
            this.readContiguousBoxes(this.moovSlice);
            if (this.movieTimescale === -1) {
              throw new Error("Invalid moov box: missing mvhd box.");
            }
            const iTunSmpb = this.metadataTags.raw?.["iTunSMPB"];
            for (const track of this.tracks) {
              if (typeof iTunSmpb === "string" && track.info?.type === "audio" && track.info.codec === "aac" && track.timestampOffset === 0) {
                const priming = Number.parseInt(iTunSmpb.trim().split(/\s+/)[1] ?? "", 16);
                if (priming > 0) {
                  const primingInSeconds = priming / track.info.sampleRate;
                  track.timestampOffset = Math.round(primingInSeconds * track.timescale);
                }
              }
              const previousSegmentDurationsInSeconds = track.editListPreviousSegmentDurations / this.movieTimescale;
              track.timestampOffset -= Math.round(previousSegmentDurationsInSeconds * track.timescale);
            }
            lookForMfraBox = this.isFragmented && this.reader.fileSize !== null && this.reader.fileSize > startPos + boxInfo.totalSize;
            foundMovieBoxes = true;
            break;
          } else if (boxInfo.name === "moof") {
            if (!this.input._initInput) {
              throw new Error('"moof" box encountered with no "moov" box present; this file is likely a Segment as described in ISO/IEC 14496-12 Section 8.16. A separate init file that contains a "moov" box is required to read this file, please provide it using InputOptions.initInput.');
            }
            await this.copyMetadataFromInitInput(this.input._initInput);
            lookForMfraBox = false;
            foundMovieBoxes = true;
            break;
          }
          currentPos = startPos + boxInfo.totalSize;
        }
        if (!foundMovieBoxes) {
          if (!this.input._initInput) {
            throw new Error('No "moov" box found; the file is invalid or incomplete.');
          }
          await this.copyMetadataFromInitInput(this.input._initInput);
        }
        if (lookForMfraBox) {
          assert(this.reader.fileSize !== null);
          let lastWordSlice = this.reader.requestSlice(this.reader.fileSize - 4, 4);
          if (isThenable(lastWordSlice))
            lastWordSlice = await lastWordSlice;
          assert(lastWordSlice);
          const lastWord = readU32Be(lastWordSlice);
          const potentialMfraPos = this.reader.fileSize - lastWord;
          if (potentialMfraPos >= 0 && potentialMfraPos <= this.reader.fileSize - MAX_BOX_HEADER_SIZE) {
            let mfraHeaderSlice = this.reader.requestSliceRange(potentialMfraPos, MIN_BOX_HEADER_SIZE, MAX_BOX_HEADER_SIZE);
            if (isThenable(mfraHeaderSlice))
              mfraHeaderSlice = await mfraHeaderSlice;
            if (mfraHeaderSlice) {
              const boxInfo = readBoxHeader(mfraHeaderSlice);
              if (boxInfo && boxInfo.name === "mfra") {
                let mfraSlice = this.reader.requestSlice(mfraHeaderSlice.filePos, boxInfo.contentSize);
                if (isThenable(mfraSlice))
                  mfraSlice = await mfraSlice;
                if (mfraSlice) {
                  this.readContiguousBoxes(mfraSlice);
                }
              }
            }
          }
        }
        for (const track of this.tracks) {
          const table = track.fragmentLookupTable;
          table.sort((a, b) => a.timestamp - b.timestamp);
          let writeIndex = 0;
          for (const entry of table) {
            if (writeIndex === 0 || entry.timestamp !== table[writeIndex - 1].timestamp) {
              table[writeIndex++] = entry;
            }
          }
          table.length = writeIndex;
        }
      })();
    }
    async copyMetadataFromInitInput(initInput) {
      const initDemuxer = await initInput._getDemuxer();
      if (initDemuxer.constructor !== _IsobmffDemuxer) {
        throw new Error("Init input must match the input's format.");
      }
      await initDemuxer.readMetadata();
      this.movieTimescale = initDemuxer.movieTimescale;
      this.movieDurationInTimescale = initDemuxer.movieDurationInTimescale;
      this.movieMatrix = initDemuxer.movieMatrix;
      this.metadataTags = initDemuxer.metadataTags;
      this.isFragmented = true;
      this.fragmentTrackDefaults = initDemuxer.fragmentTrackDefaults;
      this.psshBoxes = initDemuxer.psshBoxes;
      for (const foreignTrack of initDemuxer.tracks) {
        const track = {
          id: foreignTrack.id,
          demuxer: this,
          trackBacking: null,
          disposition: foreignTrack.disposition,
          timescale: foreignTrack.timescale,
          durationInMediaTimescale: foreignTrack.durationInMediaTimescale,
          durationInMovieTimescale: foreignTrack.durationInMovieTimescale,
          matrix: foreignTrack.matrix,
          internalCodecId: foreignTrack.internalCodecId,
          name: foreignTrack.name,
          languageCode: foreignTrack.languageCode,
          sampleTableByteOffset: null,
          sampleTable: null,
          fragmentLookupTable: [],
          fragmentPositionCache: [],
          editListPreviousSegmentDurations: foreignTrack.editListPreviousSegmentDurations,
          timestampOffset: foreignTrack.timestampOffset,
          encryptionInfo: foreignTrack.encryptionInfo,
          encryptionAuxInfo: null,
          frmaCodecString: null,
          maxBitrate: foreignTrack.maxBitrate,
          avgBitrate: foreignTrack.avgBitrate,
          info: foreignTrack.info
        };
        if (foreignTrack.trackBacking) {
          assert(track.info);
          if (track.info.type === "video" && track.info.width !== -1) {
            const videoTrack = track;
            track.trackBacking = new IsobmffVideoTrackBacking(videoTrack);
            this.tracks.push(track);
            this.idToTrack.set(track.id, track);
          } else if (track.info.type === "audio" && track.info.numberOfChannels !== -1) {
            const audioTrack = track;
            track.trackBacking = new IsobmffAudioTrackBacking(audioTrack);
            this.tracks.push(track);
            this.idToTrack.set(track.id, track);
          }
        } else {
        }
      }
    }
    getSampleTableForTrack(internalTrack) {
      if (internalTrack.sampleTable) {
        return internalTrack.sampleTable;
      }
      const sampleTable = {
        sampleTimingEntries: [],
        sampleCompositionTimeOffsets: [],
        sampleSizes: [],
        sampleCount: 0,
        cumulativeSampleSizes: null,
        keySampleIndices: null,
        chunkOffsets: [],
        sampleToChunk: [],
        sortedCompositionTimeOffsets: null
      };
      internalTrack.sampleTable = sampleTable;
      if (internalTrack.sampleTableByteOffset === null) {
        return sampleTable;
      }
      assert(this.moovSlice);
      const stblContainerSlice = this.moovSlice.slice(internalTrack.sampleTableByteOffset);
      this.currentTrack = internalTrack;
      try {
        this.traverseBox(stblContainerSlice);
      } catch (error) {
        internalTrack.sampleTable = null;
        throw error;
      } finally {
        this.currentTrack = null;
      }
      const lastTimingEntry = last(sampleTable.sampleTimingEntries);
      const lastChunkEntryIndex = binarySearchLessOrEqual(sampleTable.sampleToChunk, sampleTable.chunkOffsets.length - 1, (x) => x.startChunkIndex);
      const lastChunkEntry = sampleTable.sampleToChunk[lastChunkEntryIndex];
      sampleTable.sampleCount = Math.min(sampleTable.sampleCount, lastTimingEntry ? lastTimingEntry.startIndex + lastTimingEntry.count : 0, lastChunkEntry ? lastChunkEntry.startSampleIndex + (sampleTable.chunkOffsets.length - lastChunkEntry.startChunkIndex) * lastChunkEntry.samplesPerChunk : 0);
      capEntryCounts(sampleTable.sampleTimingEntries, sampleTable.sampleCount);
      capEntryCounts(sampleTable.sampleCompositionTimeOffsets, sampleTable.sampleCount);
      const isPcmCodec = internalTrack.info?.type === "audio" && internalTrack.info.codec && PCM_AUDIO_CODECS.includes(internalTrack.info.codec);
      if (isPcmCodec && sampleTable.sampleCompositionTimeOffsets.length === 0 && sampleTable.sampleTimingEntries.length > 0) {
        assert(internalTrack.info?.type === "audio");
        const pcmInfo = parsePcmCodec(internalTrack.info.codec);
        const newSampleTimingEntries = [];
        const newSampleSizes = [];
        for (let i = 0; i < sampleTable.sampleToChunk.length; i++) {
          const chunkEntry = sampleTable.sampleToChunk[i];
          const nextEntry = sampleTable.sampleToChunk[i + 1];
          const chunkCount = Math.min(nextEntry ? nextEntry.startChunkIndex : Infinity, sampleTable.chunkOffsets.length) - chunkEntry.startChunkIndex;
          const newStartSampleIndex = newSampleSizes.length;
          for (let j = 0; j < chunkCount; j++) {
            const startSampleIndex = chunkEntry.startSampleIndex + j * chunkEntry.samplesPerChunk;
            const endSampleIndex = startSampleIndex + chunkEntry.samplesPerChunk;
            const startTimingEntryIndex = binarySearchLessOrEqual(sampleTable.sampleTimingEntries, startSampleIndex, (x) => x.startIndex);
            const startTimingEntry = sampleTable.sampleTimingEntries[startTimingEntryIndex];
            const endTimingEntryIndex = binarySearchLessOrEqual(sampleTable.sampleTimingEntries, endSampleIndex, (x) => x.startIndex);
            const endTimingEntry = sampleTable.sampleTimingEntries[endTimingEntryIndex];
            const firstSampleTimestamp = startTimingEntry.startDecodeTimestamp + (startSampleIndex - startTimingEntry.startIndex) * startTimingEntry.delta;
            const lastSampleTimestamp = endTimingEntry.startDecodeTimestamp + (endSampleIndex - endTimingEntry.startIndex) * endTimingEntry.delta;
            const delta = lastSampleTimestamp - firstSampleTimestamp;
            const lastSampleTimingEntry = last(newSampleTimingEntries);
            if (lastSampleTimingEntry && lastSampleTimingEntry.delta === delta) {
              lastSampleTimingEntry.count++;
            } else {
              newSampleTimingEntries.push({
                startIndex: newSampleSizes.length,
                startDecodeTimestamp: firstSampleTimestamp,
                count: 1,
                delta
              });
            }
            const frameCount = Math.round(delta * internalTrack.info.sampleRate / internalTrack.timescale);
            const chunkSize = frameCount * pcmInfo.sampleSize * internalTrack.info.numberOfChannels;
            newSampleSizes.push(chunkSize);
          }
          chunkEntry.startSampleIndex = newStartSampleIndex;
          chunkEntry.samplesPerChunk = 1;
        }
        sampleTable.sampleTimingEntries = newSampleTimingEntries;
        sampleTable.sampleSizes = newSampleSizes;
        sampleTable.sampleCount = newSampleSizes.length;
      }
      if (sampleTable.sampleCompositionTimeOffsets.length > 0) {
        const entries = sampleTable.sampleCompositionTimeOffsets;
        const lastEntry = last(entries);
        const coveredSampleCount = lastEntry.startIndex + lastEntry.count;
        if (coveredSampleCount < sampleTable.sampleCount) {
          entries.push({
            startIndex: coveredSampleCount,
            count: sampleTable.sampleCount - coveredSampleCount,
            offset: 0,
            startTimestamp: -1,
            lastTimestamp: -1,
            maxLastTimestamp: -1
          });
        }
        const sortedEntries = entries.filter((entry) => entry.count > 0);
        const timingEntries = sampleTable.sampleTimingEntries;
        let timingEntryIndex = 0;
        const getDecodeTimestampAhead = (sampleIndex) => {
          while (timingEntryIndex + 1 < timingEntries.length && timingEntries[timingEntryIndex + 1].startIndex <= sampleIndex) {
            timingEntryIndex++;
          }
          const timingEntry = timingEntries[timingEntryIndex];
          return timingEntry.startDecodeTimestamp + (sampleIndex - timingEntry.startIndex) * timingEntry.delta;
        };
        for (const entry of sortedEntries) {
          const lastSampleIndex = entry.startIndex + entry.count - 1;
          entry.startTimestamp = getDecodeTimestampAhead(entry.startIndex) + entry.offset;
          entry.lastTimestamp = getDecodeTimestampAhead(lastSampleIndex) + entry.offset;
        }
        sortedEntries.sort((a, b) => a.startTimestamp - b.startTimestamp || a.startIndex - b.startIndex);
        let maxLastTimestamp = -Infinity;
        for (const entry of sortedEntries) {
          maxLastTimestamp = Math.max(maxLastTimestamp, entry.lastTimestamp);
          entry.maxLastTimestamp = maxLastTimestamp;
        }
        sampleTable.sortedCompositionTimeOffsets = sortedEntries;
      } else {
      }
      if (sampleTable.sampleSizes.length > 1) {
        sampleTable.cumulativeSampleSizes = [0];
        for (let i = 0; i < sampleTable.sampleSizes.length; i++) {
          sampleTable.cumulativeSampleSizes.push(sampleTable.cumulativeSampleSizes[i] + sampleTable.sampleSizes[i]);
        }
      }
      return sampleTable;
    }
    readFragment(startPos) {
      if (this.lastReadFragment?.moofOffset === startPos) {
        return this.lastReadFragment.promise;
      }
      const promise = (async () => {
        let headerSlice = this.reader.requestSliceRange(startPos, MIN_BOX_HEADER_SIZE, MAX_BOX_HEADER_SIZE);
        if (isThenable(headerSlice))
          headerSlice = await headerSlice;
        assert(headerSlice);
        const moofBoxInfo = readBoxHeader(headerSlice);
        assert(moofBoxInfo?.name === "moof");
        let entireSlice = this.reader.requestSlice(startPos, moofBoxInfo.totalSize);
        if (isThenable(entireSlice))
          entireSlice = await entireSlice;
        if (!entireSlice)
          return null;
        this.traverseBox(entireSlice);
        const fragment = this.currentFragment;
        assert(fragment && fragment.moofOffset === startPos);
        this.currentFragment = null;
        this.fragmentSummaries.set(startPos, {
          moofSize: fragment.moofSize,
          trackIds: new Set(fragment.trackData.keys())
        });
        for (const [, trackData] of fragment.trackData) {
          const track = trackData.track;
          const { fragmentPositionCache } = track;
          if (!trackData.startTimestampIsFinal) {
            const lookupEntryIndex = binarySearchExact(track.fragmentLookupTable, fragment.moofOffset, (x) => x.moofOffset);
            const lookupEntry = track.fragmentLookupTable[lookupEntryIndex];
            const lookupEntryIsValid = lookupEntry && trackData.trunSampleCounts.length >= lookupEntry.trunNumber && trackData.trunSampleCounts[lookupEntry.trunNumber - 1] >= lookupEntry.sampleNumber;
            if (lookupEntryIsValid) {
              let sampleIndex = 0;
              for (let i = 1; i < lookupEntry.trunNumber; i++) {
                sampleIndex += trackData.trunSampleCounts[i - 1];
              }
              sampleIndex += lookupEntry.sampleNumber - 1;
              const sample = trackData.samples[sampleIndex];
              assert(sample);
              const timestampOffset = lookupEntry.timestamp - sample.presentationTimestamp;
              offsetFragmentTrackDataByTimestamp(trackData, timestampOffset);
            } else {
              const lastCacheIndex = binarySearchLessOrEqual(fragmentPositionCache, fragment.moofOffset - 1, (x) => x.moofOffset);
              if (lastCacheIndex !== -1) {
                const lastCache = fragmentPositionCache[lastCacheIndex];
                offsetFragmentTrackDataByTimestamp(trackData, lastCache.endDecodeTimestamp);
              } else {
                const lastTimingEntry = last(this.getSampleTableForTrack(track).sampleTimingEntries);
                if (lastTimingEntry) {
                  const { startDecodeTimestamp, count, delta } = lastTimingEntry;
                  offsetFragmentTrackDataByTimestamp(trackData, startDecodeTimestamp + count * delta);
                }
              }
            }
            trackData.startTimestampIsFinal = true;
          }
          const insertionIndex = binarySearchLessOrEqual(fragmentPositionCache, trackData.startTimestamp, (x) => x.startTimestamp);
          const previousEntry = fragmentPositionCache[insertionIndex];
          const nextEntry = fragmentPositionCache[insertionIndex + 1];
          if ((!previousEntry || previousEntry.moofOffset < fragment.moofOffset) && (!nextEntry || nextEntry.moofOffset > fragment.moofOffset)) {
            fragmentPositionCache.splice(insertionIndex + 1, 0, {
              moofOffset: fragment.moofOffset,
              startTimestamp: trackData.startTimestamp,
              endDecodeTimestamp: trackData.endDecodeTimestamp,
              hasKeyFrame: trackData.firstKeyFrameTimestamp !== null
            });
          }
          if (trackData.encryptionAuxInfo && track.encryptionInfo) {
            const entries = await resolveEncryptionAuxInfo(this.reader, track.encryptionInfo, trackData.encryptionAuxInfo);
            for (let i = 0; i < Math.min(trackData.samples.length, entries.length); i++) {
              const entry = entries[i];
              trackData.samples[i].encryption = entry;
            }
          }
        }
        return fragment;
      })();
      this.lastReadFragment = {
        moofOffset: startPos,
        promise
      };
      promise.catch(() => {
        if (this.lastReadFragment?.promise === promise) {
          this.lastReadFragment = null;
        }
      });
      return promise;
    }
    readContiguousBoxes(slice) {
      if (this.boxNestingDepth === MAX_BOX_NESTING_DEPTH) {
        throw new Error("Invalid file: boxes are nested too deeply.");
      }
      const startIndex = slice.filePos;
      this.boxNestingDepth++;
      try {
        while (slice.filePos - startIndex <= slice.length - MIN_BOX_HEADER_SIZE) {
          const foundBox = this.traverseBox(slice);
          if (!foundBox) {
            break;
          }
        }
      } finally {
        this.boxNestingDepth--;
      }
    }
    // eslint-disable-next-line @stylistic/generator-star-spacing
    *iterateContiguousBoxes(slice) {
      const startIndex = slice.filePos;
      while (slice.filePos - startIndex <= slice.length - MIN_BOX_HEADER_SIZE) {
        const startPos = slice.filePos;
        const boxInfo = readBoxHeader(slice);
        if (!boxInfo) {
          break;
        }
        yield { boxInfo, slice };
        slice.filePos = startPos + boxInfo.totalSize;
      }
    }
    traverseBox(slice) {
      const startPos = slice.filePos;
      const boxInfo = readBoxHeader(slice);
      if (!boxInfo) {
        return false;
      }
      const contentStartPos = slice.filePos;
      const boxEndPos = startPos + boxInfo.totalSize;
      switch (boxInfo.name) {
        case "mdia":
        case "minf":
        case "dinf":
        case "mfra":
        case "edts":
        case "sinf":
        case "schi":
          {
            this.readContiguousBoxes(slice.slice(contentStartPos, boxInfo.contentSize));
          }
          ;
          break;
        case "mvhd":
          {
            const version = readU8(slice);
            slice.skip(3);
            let creationTime;
            if (version === 1) {
              creationTime = readU64Be(slice);
              slice.skip(8);
              this.movieTimescale = readU32Be(slice);
              this.movieDurationInTimescale = readU64Be(slice);
            } else {
              creationTime = readU32Be(slice);
              slice.skip(4);
              this.movieTimescale = readU32Be(slice);
              this.movieDurationInTimescale = readU32Be(slice);
            }
            if (creationTime !== 0) {
              this.metadataTags.creationTime = new Date(1e3 * (creationTime - TIMESTAMP_OFFSET));
            } else {
            }
            if (this.movieTimescale === 0) {
              throw new Error("Invalid mvhd box: timescale must not be 0.");
            }
            slice.skip(4 + 2 + 2 + 2 * 4);
            this.movieMatrix = readMatrix(slice);
          }
          ;
          break;
        case "trak":
          {
            if (this.currentFragment || this.currentTrack) {
              break;
            }
            const track = {
              id: -1,
              demuxer: this,
              trackBacking: null,
              disposition: {
                ...DEFAULT_TRACK_DISPOSITION,
                primary: false
              },
              info: null,
              timescale: -1,
              durationInMovieTimescale: -1,
              durationInMediaTimescale: -1,
              matrix: IDENTITY_MATRIX,
              internalCodecId: null,
              name: null,
              languageCode: UNDETERMINED_LANGUAGE,
              sampleTableByteOffset: -1,
              sampleTable: null,
              fragmentLookupTable: [],
              fragmentPositionCache: [],
              editListPreviousSegmentDurations: 0,
              timestampOffset: 0,
              encryptionInfo: null,
              encryptionAuxInfo: null,
              frmaCodecString: null,
              maxBitrate: null,
              avgBitrate: null
            };
            this.currentTrack = track;
            this.readContiguousBoxes(slice.slice(contentStartPos, boxInfo.contentSize));
            if (track.id !== -1 && track.timescale !== -1 && track.info !== null && track.sampleTableByteOffset !== -1) {
              if (track.info.type === "video" && track.info.width !== -1) {
                const videoTrack = track;
                track.trackBacking = new IsobmffVideoTrackBacking(videoTrack);
                this.tracks.push(track);
                this.idToTrack.set(track.id, track);
              } else if (track.info.type === "audio" && track.info.numberOfChannels !== -1) {
                const audioTrack = track;
                track.trackBacking = new IsobmffAudioTrackBacking(audioTrack);
                this.tracks.push(track);
                this.idToTrack.set(track.id, track);
              }
            }
            this.currentTrack = null;
          }
          ;
          break;
        case "tkhd":
          {
            const track = this.currentTrack;
            if (!track || this.currentFragment) {
              break;
            }
            const version = readU8(slice);
            const flags = readU24Be(slice);
            const trackEnabled = !!(flags & 1);
            track.disposition.default = trackEnabled;
            if (version === 0) {
              slice.skip(8);
              track.id = readU32Be(slice);
              slice.skip(4);
              track.durationInMovieTimescale = readU32Be(slice);
            } else if (version === 1) {
              slice.skip(16);
              track.id = readU32Be(slice);
              slice.skip(4);
              track.durationInMovieTimescale = readU64Be(slice);
            } else {
              throw new Error(`Incorrect track header version ${version}.`);
            }
            slice.skip(2 * 4 + 2 + 2 + 2 + 2);
            const trackMatrix = readMatrix(slice);
            track.matrix = multiplyMatrices(trackMatrix, this.movieMatrix);
          }
          ;
          break;
        case "elst":
          {
            const track = this.currentTrack;
            if (!track) {
              break;
            }
            const version = readU8(slice);
            slice.skip(3);
            let relevantEntryFound = false;
            let previousSegmentDurations = 0;
            const entryCount = readU32Be(slice);
            for (let i = 0; i < entryCount; i++) {
              const segmentDuration = version === 1 ? readU64Be(slice) : readU32Be(slice);
              const mediaTime = version === 1 ? readI64Be(slice) : readI32Be(slice);
              const mediaRate = readFixed_16_16(slice);
              if (relevantEntryFound) {
                Logging._warn("Unsupported edit list: multiple edits are not currently supported. Only using first edit.");
                break;
              }
              if (mediaTime === -1) {
                previousSegmentDurations += segmentDuration;
                continue;
              }
              if (mediaRate !== 1) {
                Logging._warn("Unsupported edit list entry: media rate must be 1.");
                break;
              }
              track.editListPreviousSegmentDurations = previousSegmentDurations;
              track.timestampOffset = mediaTime;
              relevantEntryFound = true;
            }
          }
          ;
          break;
        case "mdhd":
          {
            const track = this.currentTrack;
            if (!track) {
              break;
            }
            const version = readU8(slice);
            slice.skip(3);
            if (version === 0) {
              slice.skip(8);
              track.timescale = readU32Be(slice);
              track.durationInMediaTimescale = readU32Be(slice);
            } else if (version === 1) {
              slice.skip(16);
              track.timescale = readU32Be(slice);
              track.durationInMediaTimescale = readU64Be(slice);
            }
            if (track.durationInMediaTimescale === 2 ** (version === 1 ? 64 : 32) - 1) {
              track.durationInMediaTimescale = -1;
            }
            if (track.timescale === 0) {
              throw new Error("Invalid mdhd box: timescale must not be 0.");
            }
            let language = readU16Be(slice);
            if (language > 0) {
              track.languageCode = "";
              for (let i = 0; i < 3; i++) {
                track.languageCode = String.fromCharCode(96 + (language & 31)) + track.languageCode;
                language >>= 5;
              }
              if (!isIso639Dash2LanguageCode(track.languageCode)) {
                track.languageCode = UNDETERMINED_LANGUAGE;
              }
            }
          }
          ;
          break;
        case "hdlr":
          {
            const track = this.currentTrack;
            if (!track) {
              break;
            }
            slice.skip(8);
            const handlerType = readAscii(slice, 4);
            if (handlerType === "vide") {
              track.info = {
                type: "video",
                width: -1,
                height: -1,
                squarePixelWidth: -1,
                squarePixelHeight: -1,
                codec: null,
                codecDescription: null,
                colorSpace: { ...EMPTY_COLOR_SPACE },
                avcType: null,
                avcCodecInfo: null,
                hevcType: null,
                hevcCodecInfo: null,
                vp9CodecInfo: null,
                av1CodecInfo: null,
                proresCodecInfo: null,
                proresFormat: null
              };
            } else if (handlerType === "soun") {
              track.info = {
                type: "audio",
                numberOfChannels: -1,
                sampleRate: -1,
                codec: null,
                codecDescription: null,
                aacCodecInfo: null,
                dtsFormat: null,
                pcmLittleEndian: false,
                pcmSampleSize: null
              };
            }
          }
          ;
          break;
        case "stbl":
          {
            const track = this.currentTrack;
            if (!track) {
              break;
            }
            track.sampleTableByteOffset = startPos;
            this.readContiguousBoxes(slice.slice(contentStartPos, boxInfo.contentSize));
          }
          ;
          break;
        case "stsd":
          {
            const track = this.currentTrack;
            if (!track) {
              break;
            }
            if (track.info === null || track.sampleTable) {
              break;
            }
            const stsdVersion = readU8(slice);
            slice.skip(3);
            const entries = readU32Be(slice);
            for (let i = 0; i < entries; i++) {
              const sampleBoxStartPos = slice.filePos;
              const sampleBoxInfo = readBoxHeader(slice);
              if (!sampleBoxInfo) {
                break;
              }
              track.internalCodecId = sampleBoxInfo.name;
              const lowercaseBoxName = sampleBoxInfo.name.toLowerCase();
              if (track.info.type === "video") {
                slice.skip(6 * 1 + 2 + 2 + 2 + 3 * 4);
                track.info.width = readU16Be(slice);
                track.info.height = readU16Be(slice);
                track.info.squarePixelWidth = track.info.width;
                track.info.squarePixelHeight = track.info.height;
                slice.skip(4 + 4 + 4 + 2 + 32 + 2 + 2);
                track.frmaCodecString = null;
                this.readContiguousBoxes(slice.slice(slice.filePos, sampleBoxStartPos + sampleBoxInfo.totalSize - slice.filePos));
                const codecName = lowercaseBoxName === "encv" ? track.frmaCodecString : lowercaseBoxName;
                track.frmaCodecString = null;
                if (codecName === "avc1" || codecName === "avc3" || codecName === "aivx" || codecName === "xalg" || codecName === "avlg") {
                  track.info.codec = "avc";
                  track.info.avcType = codecName === "avc3" || codecName === "aivx" ? 3 : 1;
                } else if (codecName === "hvc1" || codecName === "hev1") {
                  track.info.codec = "hevc";
                  track.info.hevcType = codecName;
                } else if (codecName === "vp08") {
                  track.info.codec = "vp8";
                } else if (codecName === "vp09") {
                  track.info.codec = "vp9";
                } else if (codecName === "av01") {
                  track.info.codec = "av1";
                } else if (PRORES_FOURCCS.includes(lowercaseBoxName)) {
                  track.info.codec = "prores";
                  track.info.proresFormat = lowercaseBoxName;
                } else if (codecName === null) {
                  Logging._warn(`Unknown encrypted video codec due to missing frma box.`);
                } else {
                  Logging._warn(`Unsupported video codec (sample entry type '${sampleBoxInfo.name}').`);
                }
              } else {
                slice.skip(6 * 1 + 2);
                const version = readU16Be(slice);
                slice.skip(3 * 2);
                let channelCount = readU16Be(slice);
                let sampleSize = readU16Be(slice);
                slice.skip(2 * 2);
                let sampleRate = readU32Be(slice) / 65536;
                let lpcmFlags = null;
                if (stsdVersion === 0 && version > 0) {
                  if (version === 1) {
                    slice.skip(4);
                    sampleSize = 8 * readU32Be(slice);
                    slice.skip(2 * 4);
                  } else if (version === 2) {
                    slice.skip(4);
                    sampleRate = readF64Be(slice);
                    channelCount = readU32Be(slice);
                    slice.skip(4);
                    sampleSize = readU32Be(slice);
                    lpcmFlags = readU32Be(slice);
                    slice.skip(2 * 4);
                  }
                }
                track.info.numberOfChannels = channelCount;
                track.info.sampleRate = sampleRate || track.timescale;
                track.frmaCodecString = null;
                this.readContiguousBoxes(slice.slice(slice.filePos, sampleBoxStartPos + sampleBoxInfo.totalSize - slice.filePos));
                const codecName = lowercaseBoxName === "enca" ? track.frmaCodecString : lowercaseBoxName;
                track.frmaCodecString = null;
                if (codecName === "mp4a") {
                } else if (codecName === ".mp3") {
                  track.info.codec = "mp3";
                } else if (codecName === "opus") {
                  track.info.codec = "opus";
                  track.info.sampleRate = OPUS_SAMPLE_RATE;
                } else if (codecName === "flac") {
                  track.info.codec = "flac";
                } else if (codecName === "ulaw") {
                  track.info.codec = "ulaw";
                } else if (codecName === "alaw") {
                  track.info.codec = "alaw";
                } else if (codecName === "ac-3") {
                  track.info.codec = "ac3";
                } else if (codecName === "ec-3") {
                  track.info.codec = "eac3";
                } else if (DTS_FOURCCS.includes(codecName)) {
                  track.info.codec = "dts";
                  track.info.dtsFormat = codecName;
                } else if (codecName === "mlpa") {
                  track.info.codec = "truehd";
                } else if (codecName === "twos") {
                  if (sampleSize === 8) {
                    track.info.codec = "pcm-s8";
                  } else if (sampleSize === 16) {
                    track.info.codec = track.info.pcmLittleEndian ? "pcm-s16" : "pcm-s16be";
                  } else {
                    Logging._warn(`Unsupported sample size ${sampleSize} for codec 'twos'.`);
                    track.info.codec = null;
                  }
                } else if (codecName === "sowt") {
                  if (sampleSize === 8) {
                    track.info.codec = "pcm-s8";
                  } else if (sampleSize === 16) {
                    track.info.codec = "pcm-s16";
                  } else {
                    Logging._warn(`Unsupported sample size ${sampleSize} for codec 'sowt'.`);
                    track.info.codec = null;
                  }
                } else if (codecName === "raw ") {
                  track.info.codec = "pcm-u8";
                } else if (codecName === "in24") {
                  track.info.codec = track.info.pcmLittleEndian ? "pcm-s24" : "pcm-s24be";
                } else if (codecName === "in32") {
                  track.info.codec = track.info.pcmLittleEndian ? "pcm-s32" : "pcm-s32be";
                } else if (codecName === "fl32") {
                  track.info.codec = track.info.pcmLittleEndian ? "pcm-f32" : "pcm-f32be";
                } else if (codecName === "fl64") {
                  track.info.codec = track.info.pcmLittleEndian ? "pcm-f64" : "pcm-f64be";
                } else if (codecName === "ipcm") {
                  const pcmSampleSize = track.info.pcmSampleSize;
                  if (track.info.pcmLittleEndian) {
                    if (pcmSampleSize === 16) {
                      track.info.codec = "pcm-s16";
                    } else if (pcmSampleSize === 24) {
                      track.info.codec = "pcm-s24";
                    } else if (pcmSampleSize === 32) {
                      track.info.codec = "pcm-s32";
                    } else {
                      Logging._warn(`Invalid ipcm sample size ${pcmSampleSize}.`);
                      track.info.codec = null;
                    }
                  } else {
                    if (pcmSampleSize === 16) {
                      track.info.codec = "pcm-s16be";
                    } else if (pcmSampleSize === 24) {
                      track.info.codec = "pcm-s24be";
                    } else if (pcmSampleSize === 32) {
                      track.info.codec = "pcm-s32be";
                    } else {
                      Logging._warn(`Invalid ipcm sample size ${pcmSampleSize}.`);
                      track.info.codec = null;
                    }
                  }
                } else if (codecName === "fpcm") {
                  const pcmSampleSize = track.info.pcmSampleSize;
                  if (track.info.pcmLittleEndian) {
                    if (pcmSampleSize === 32) {
                      track.info.codec = "pcm-f32";
                    } else if (pcmSampleSize === 64) {
                      track.info.codec = "pcm-f64";
                    } else {
                      Logging._warn(`Invalid fpcm sample size ${pcmSampleSize}.`);
                      track.info.codec = null;
                    }
                  } else {
                    if (pcmSampleSize === 32) {
                      track.info.codec = "pcm-f32be";
                    } else if (pcmSampleSize === 64) {
                      track.info.codec = "pcm-f64be";
                    } else {
                      Logging._warn(`Invalid fpcm sample size ${pcmSampleSize}.`);
                      track.info.codec = null;
                    }
                  }
                } else if (codecName === "lpcm" && lpcmFlags !== null) {
                  const bytesPerSample = sampleSize + 7 >> 3;
                  const isFloat = Boolean(lpcmFlags & 1);
                  const isBigEndian = Boolean(lpcmFlags & 2);
                  const sFlags = lpcmFlags & 4 ? -1 : 0;
                  if (sampleSize > 0 && sampleSize <= 64) {
                    if (isFloat) {
                      if (sampleSize === 32) {
                        track.info.codec = isBigEndian ? "pcm-f32be" : "pcm-f32";
                      } else if (sampleSize === 64) {
                        track.info.codec = isBigEndian ? "pcm-f64be" : "pcm-f64";
                      }
                    } else {
                      if (sFlags & 1 << bytesPerSample - 1) {
                        if (bytesPerSample === 1) {
                          track.info.codec = "pcm-s8";
                        } else if (bytesPerSample === 2) {
                          track.info.codec = isBigEndian ? "pcm-s16be" : "pcm-s16";
                        } else if (bytesPerSample === 3) {
                          track.info.codec = isBigEndian ? "pcm-s24be" : "pcm-s24";
                        } else if (bytesPerSample === 4) {
                          track.info.codec = isBigEndian ? "pcm-s32be" : "pcm-s32";
                        }
                      } else {
                        if (bytesPerSample === 1) {
                          track.info.codec = "pcm-u8";
                        }
                      }
                    }
                  }
                  if (track.info.codec === null) {
                    Logging._warn("Unsupported PCM format.");
                  }
                } else if (codecName === null) {
                  Logging._warn(`Unknown encrypted audio codec due to missing frma box.`);
                } else {
                  Logging._warn(`Unsupported audio codec (sample entry type '${sampleBoxInfo.name}').`);
                }
              }
              slice.filePos = sampleBoxStartPos + sampleBoxInfo.totalSize;
            }
          }
          ;
          break;
        case "frma":
          {
            const track = this.currentTrack;
            if (!track) {
              break;
            }
            const format = readAscii(slice, 4);
            const lowercase = format.toLowerCase();
            track.frmaCodecString = lowercase;
          }
          ;
          break;
        case "schm":
          {
            const track = this.currentTrack;
            if (!track) {
              break;
            }
            slice.skip(4);
            const schemeType = readAscii(slice, 4);
            if (schemeType === "cenc" || schemeType === "cens" || schemeType === "cbcs") {
              track.encryptionInfo = {
                scheme: schemeType,
                defaultKid: null,
                defaultIsProtected: null,
                defaultPerSampleIvSize: null,
                defaultConstantIv: null,
                defaultCryptByteBlock: null,
                defaultSkipByteBlock: null
              };
            } else {
              Logging._warn(`Unsupported encryption scheme '${schemeType}'.`);
            }
          }
          ;
          break;
        case "tenc":
          {
            const track = this.currentTrack;
            if (!track || !track.encryptionInfo) {
              break;
            }
            const version = readU8(slice);
            slice.skip(3);
            slice.skip(1);
            const patternByte = readU8(slice);
            if (version > 0) {
              track.encryptionInfo.defaultCryptByteBlock = patternByte >> 4;
              track.encryptionInfo.defaultSkipByteBlock = patternByte & 15;
            } else {
              track.encryptionInfo.defaultCryptByteBlock = 0;
              track.encryptionInfo.defaultSkipByteBlock = 0;
            }
            track.encryptionInfo.defaultIsProtected = readU8(slice) !== 0;
            track.encryptionInfo.defaultPerSampleIvSize = readU8(slice);
            track.encryptionInfo.defaultKid = bytesToHexString(readBytes(slice, 16));
            if (track.encryptionInfo.defaultPerSampleIvSize > 16) {
              throw new Error("Invalid tenc box: IV size must not exceed 16 bytes.");
            }
            if (track.encryptionInfo.defaultIsProtected && track.encryptionInfo.defaultPerSampleIvSize === 0) {
              const constantIvSize = readU8(slice);
              if (constantIvSize > 16) {
                throw new Error("Invalid tenc box: IV size must not exceed 16 bytes.");
              }
              const constantIv = new Uint8Array(16);
              constantIv.set(readBytes(slice, constantIvSize), 0);
              track.encryptionInfo.defaultConstantIv = constantIv;
            }
          }
          ;
          break;
        case "avcC":
          {
            const track = this.currentTrack;
            if (!track || track.info?.type !== "video") {
              break;
            }
            if (boxInfo.contentSize === 0) {
              break;
            }
            track.info.codecDescription = readBytes(slice, boxInfo.contentSize);
            const sps = deserializeAvcDecoderConfigurationRecord(track.info.codecDescription)?.sequenceParameterSets[0];
            const spsInfo = sps && parseAvcSps(sps);
            if (spsInfo) {
              applySpsPixelAspectRatio(track, spsInfo.pixelAspectRatio);
            }
          }
          ;
          break;
        case "hvcC":
          {
            const track = this.currentTrack;
            if (!track || track.info?.type !== "video") {
              break;
            }
            if (boxInfo.contentSize === 0) {
              break;
            }
            track.info.codecDescription = readBytes(slice, boxInfo.contentSize);
            const sps = deserializeHevcDecoderConfigurationRecord(track.info.codecDescription)?.arrays.find((x) => x.nalUnitType === HevcNalUnitType.SPS_NUT)?.nalUnits[0];
            const spsInfo = sps && parseHevcSps(sps);
            if (spsInfo) {
              applySpsPixelAspectRatio(track, spsInfo.pixelAspectRatio);
            }
          }
          ;
          break;
        case "vpcC":
          {
            const track = this.currentTrack;
            if (!track || track.info?.type !== "video") {
              break;
            }
            slice.skip(4);
            const profile = readU8(slice);
            const level = readU8(slice);
            const thirdByte = readU8(slice);
            const bitDepth = thirdByte >> 4;
            const chromaSubsampling = thirdByte >> 1 & 7;
            const videoFullRangeFlag = thirdByte & 1;
            const colourPrimaries = readU8(slice);
            const transferCharacteristics = readU8(slice);
            const matrixCoefficients = readU8(slice);
            track.info.vp9CodecInfo = {
              profile,
              level,
              bitDepth,
              chromaSubsampling,
              videoFullRangeFlag,
              colourPrimaries,
              transferCharacteristics,
              matrixCoefficients
            };
          }
          ;
          break;
        case "av1C":
          {
            const track = this.currentTrack;
            if (!track || track.info?.type !== "video") {
              break;
            }
            slice.skip(1);
            const secondByte = readU8(slice);
            const profile = secondByte >> 5;
            const level = secondByte & 31;
            const thirdByte = readU8(slice);
            const tier = thirdByte >> 7;
            const highBitDepth = thirdByte >> 6 & 1;
            const twelveBit = thirdByte >> 5 & 1;
            const monochrome = thirdByte >> 4 & 1;
            const chromaSubsamplingX = thirdByte >> 3 & 1;
            const chromaSubsamplingY = thirdByte >> 2 & 1;
            const chromaSamplePosition = thirdByte & 3;
            const bitDepth = profile === 2 && highBitDepth ? twelveBit ? 12 : 10 : highBitDepth ? 10 : 8;
            slice.skip(1);
            const configObus = readBytes(slice, boxInfo.contentSize - 4);
            const configObuInfo = extractAv1CodecInfoFromPacket(configObus);
            track.info.av1CodecInfo = {
              profile,
              level,
              tier,
              bitDepth,
              monochrome,
              chromaSubsamplingX,
              chromaSubsamplingY,
              chromaSamplePosition,
              videoFullRangeFlag: configObuInfo?.videoFullRangeFlag ?? 0,
              colourPrimaries: configObuInfo?.colourPrimaries ?? 2,
              transferCharacteristics: configObuInfo?.transferCharacteristics ?? 2,
              matrixCoefficients: configObuInfo?.matrixCoefficients ?? 2
            };
          }
          ;
          break;
        case "colr":
          {
            const track = this.currentTrack;
            if (!track || track.info?.type !== "video") {
              break;
            }
            const colourType = readAscii(slice, 4);
            if (colourType !== "nclx" && colourType !== "nclc") {
              break;
            }
            const colourPrimaries = readU16Be(slice);
            const transferCharacteristics = readU16Be(slice);
            const matrixCoefficients = readU16Be(slice);
            let fullRange = void 0;
            if (colourType === "nclx") {
              fullRange = Boolean(readU8(slice) & 128);
            }
            track.info.colorSpace = {
              primaries: COLOR_PRIMARIES_MAP_INVERSE[colourPrimaries],
              transfer: TRANSFER_CHARACTERISTICS_MAP_INVERSE[transferCharacteristics],
              matrix: MATRIX_COEFFICIENTS_MAP_INVERSE[matrixCoefficients],
              fullRange
            };
          }
          ;
          break;
        case "pasp":
          {
            const track = this.currentTrack;
            if (!track || track.info?.type !== "video") {
              break;
            }
            const num = readU32Be(slice);
            const den = readU32Be(slice);
            if (num > 0 && den > 0) {
              track.info.squarePixelWidth = track.info.width;
              track.info.squarePixelHeight = track.info.height;
              if (num > den) {
                track.info.squarePixelWidth = Math.round(track.info.width * num / den);
              } else {
                track.info.squarePixelHeight = Math.round(track.info.height * den / num);
              }
            }
          }
          ;
          break;
        case "btrt":
          {
            const track = this.currentTrack;
            if (!track) {
              break;
            }
            slice.skip(4);
            const maxBitrate = readU32Be(slice);
            const avgBitrate = readU32Be(slice);
            track.maxBitrate = maxBitrate > 0 ? maxBitrate : null;
            track.avgBitrate = avgBitrate > 0 ? avgBitrate : null;
          }
          ;
          break;
        case "wave":
          {
            this.readContiguousBoxes(slice.slice(contentStartPos, boxInfo.contentSize));
          }
          ;
          break;
        case "esds":
          {
            const track = this.currentTrack;
            if (!track || track.info?.type !== "audio") {
              break;
            }
            slice.skip(4);
            const { objectTypeIndication, decoderSpecificInfo } = readEsDescriptor(slice);
            if (objectTypeIndication === 64 || objectTypeIndication === 103) {
              track.info.codec = "aac";
              track.info.aacCodecInfo = {
                isMpeg2: objectTypeIndication === 103,
                objectType: null
              };
            } else if (objectTypeIndication === 105 || objectTypeIndication === 107) {
              track.info.codec = "mp3";
            } else if (objectTypeIndication === 221) {
              track.info.codec = "vorbis";
            } else if (objectTypeIndication === 169) {
              track.info.codec = "dts";
            } else {
              Logging._warn(`Unsupported audio codec (objectTypeIndication ${objectTypeIndication}) - discarding track.`);
            }
            if (decoderSpecificInfo) {
              track.info.codecDescription = decoderSpecificInfo;
              if (track.info.codec === "aac") {
                const audioSpecificConfig = parseAacAudioSpecificConfig(track.info.codecDescription);
                if (audioSpecificConfig.outputNumberOfChannels !== null) {
                  track.info.numberOfChannels = audioSpecificConfig.outputNumberOfChannels;
                }
                if (audioSpecificConfig.outputSampleRate !== null) {
                  track.info.sampleRate = audioSpecificConfig.outputSampleRate;
                }
              }
            }
          }
          ;
          break;
        case "enda":
          {
            const track = this.currentTrack;
            if (!track || track.info?.type !== "audio") {
              break;
            }
            track.info.pcmLittleEndian = !!(readU16Be(slice) & 255);
          }
          ;
          break;
        case "pcmC":
          {
            const track = this.currentTrack;
            if (!track || track.info?.type !== "audio") {
              break;
            }
            slice.skip(1 + 3);
            const formatFlags = readU8(slice);
            track.info.pcmLittleEndian = Boolean(formatFlags & 1);
            track.info.pcmSampleSize = readU8(slice);
          }
          ;
          break;
        case "srat":
          {
            const track = this.currentTrack;
            if (!track || track.info?.type !== "audio") {
              break;
            }
            slice.skip(4);
            track.info.sampleRate = readU32Be(slice);
          }
          ;
          break;
        case "dOps":
          {
            const track = this.currentTrack;
            if (!track || track.info?.type !== "audio") {
              break;
            }
            slice.skip(1);
            const outputChannelCount = readU8(slice);
            const preSkip = readU16Be(slice);
            const inputSampleRate = readU32Be(slice);
            const outputGain = readI16Be(slice);
            const channelMappingFamily = readU8(slice);
            const channelMappingTable = channelMappingFamily !== 0 ? readBytes(slice, boxInfo.contentSize - 11) : new Uint8Array(0);
            const description = new Uint8Array(8 + 1 + 1 + 2 + 4 + 2 + 1 + channelMappingTable.byteLength);
            const view = new DataView(description.buffer);
            view.setUint32(0, 1332770163, false);
            view.setUint32(4, 1214603620, false);
            view.setUint8(8, 1);
            view.setUint8(9, outputChannelCount);
            view.setUint16(10, preSkip, true);
            view.setUint32(12, inputSampleRate, true);
            view.setInt16(16, outputGain, true);
            view.setUint8(18, channelMappingFamily);
            description.set(channelMappingTable, 19);
            track.info.codecDescription = description;
            track.info.numberOfChannels = outputChannelCount;
          }
          ;
          break;
        case "dfLa":
          {
            const track = this.currentTrack;
            if (!track || track.info?.type !== "audio") {
              break;
            }
            slice.skip(4);
            const BLOCK_TYPE_MASK = 127;
            const LAST_METADATA_BLOCK_FLAG_MASK = 128;
            const startPos2 = slice.filePos;
            while (slice.filePos < boxEndPos) {
              const flagAndType = readU8(slice);
              const metadataBlockLength = readU24Be(slice);
              const type = flagAndType & BLOCK_TYPE_MASK;
              if (type === FlacBlockType.STREAMINFO) {
                slice.skip(10);
                const word = readU32Be(slice);
                const sampleRate = word >>> 12;
                const numberOfChannels = (word >> 9 & 7) + 1;
                track.info.sampleRate = sampleRate;
                track.info.numberOfChannels = numberOfChannels;
                slice.skip(20);
              } else {
                slice.skip(metadataBlockLength);
              }
              if (flagAndType & LAST_METADATA_BLOCK_FLAG_MASK) {
                break;
              }
            }
            const endPos = slice.filePos;
            slice.filePos = startPos2;
            const bytes = readBytes(slice, endPos - startPos2);
            const description = new Uint8Array(4 + bytes.byteLength);
            const view = new DataView(description.buffer);
            view.setUint32(0, 1716281667, false);
            description.set(bytes, 4);
            track.info.codecDescription = description;
          }
          ;
          break;
        case "dac3":
          {
            const track = this.currentTrack;
            if (!track || track.info?.type !== "audio") {
              break;
            }
            const bytes = readBytes(slice, 3);
            const bitstream = new Bitstream(bytes);
            const fscod = bitstream.readBits(2);
            bitstream.skipBits(5 + 3);
            const acmod = bitstream.readBits(3);
            const lfeon = bitstream.readBits(1);
            if (fscod < 3) {
              track.info.sampleRate = AC3_SAMPLE_RATES[fscod];
            }
            track.info.numberOfChannels = AC3_ACMOD_CHANNEL_COUNTS[acmod] + lfeon;
          }
          ;
          break;
        case "dec3":
          {
            const track = this.currentTrack;
            if (!track || track.info?.type !== "audio") {
              break;
            }
            const bytes = readBytes(slice, boxInfo.contentSize);
            const config = parseEac3Config(bytes);
            if (!config) {
              Logging._warn("Invalid dec3 box contents, ignoring.");
              break;
            }
            const sampleRate = getEac3SampleRate(config);
            if (sampleRate !== null) {
              track.info.sampleRate = sampleRate;
            }
            track.info.numberOfChannels = getEac3ChannelCount(config);
          }
          ;
          break;
        case "ddts":
          {
            const track = this.currentTrack;
            if (!track || track.info?.type !== "audio") {
              break;
            }
            const bytes = readBytes(slice, Math.min(boxInfo.contentSize, DTS_SPECIFIC_BOX_SIZE));
            const config = parseDtsSpecificBox(bytes);
            if (!config) {
              Logging._warn("Invalid ddts box contents, ignoring.");
              break;
            }
            track.info.sampleRate = config.sampleRate;
            if (config.numberOfChannels !== null) {
              track.info.numberOfChannels = config.numberOfChannels;
            }
          }
          ;
          break;
        case "dmlp":
          {
            const track = this.currentTrack;
            if (!track || track.info?.type !== "audio") {
              break;
            }
            const formatInfo = readU32Be(slice);
            const rateBits = formatInfo >>> 28;
            if (rateBits === 15) {
              Logging._warn("Invalid dmlp box contents, ignoring.");
              break;
            }
            track.info.sampleRate = (rateBits & 8 ? 44100 : 48e3) << (rateBits & 7);
            const sixChannelAssignment = formatInfo >>> 15 & 31;
            const eightChannelAssignment = formatInfo & 8191;
            const channelAssignment = eightChannelAssignment || sixChannelAssignment;
            let numberOfChannels = 0;
            for (let i = 0; i < TRUEHD_CHANNEL_ASSIGNMENT_COUNTS.length; i++) {
              if (channelAssignment & 1 << i) {
                numberOfChannels += TRUEHD_CHANNEL_ASSIGNMENT_COUNTS[i];
              }
            }
            track.info.numberOfChannels = numberOfChannels;
          }
          ;
          break;
        case "stts":
          {
            const track = this.currentTrack;
            if (!track) {
              break;
            }
            if (!track.sampleTable) {
              break;
            }
            slice.skip(4);
            const entryCount = readU32Be(slice);
            let currentIndex = 0;
            let currentTimestamp = 0;
            for (let i = 0; i < entryCount; i++) {
              const sampleCount = readU32Be(slice);
              const sampleDelta = readU32Be(slice);
              track.sampleTable.sampleTimingEntries.push({
                startIndex: currentIndex,
                startDecodeTimestamp: currentTimestamp,
                count: sampleCount,
                delta: sampleDelta
              });
              currentIndex += sampleCount;
              currentTimestamp += sampleCount * sampleDelta;
            }
          }
          ;
          break;
        case "ctts":
          {
            const track = this.currentTrack;
            if (!track) {
              break;
            }
            if (!track.sampleTable) {
              break;
            }
            slice.skip(1 + 3);
            const entryCount = readU32Be(slice);
            let sampleIndex = 0;
            for (let i = 0; i < entryCount; i++) {
              const sampleCount = readU32Be(slice);
              const sampleOffset = readI32Be(slice);
              track.sampleTable.sampleCompositionTimeOffsets.push({
                startIndex: sampleIndex,
                count: sampleCount,
                offset: sampleOffset,
                startTimestamp: -1,
                lastTimestamp: -1,
                maxLastTimestamp: -1
              });
              sampleIndex += sampleCount;
            }
          }
          ;
          break;
        case "stsz":
          {
            const track = this.currentTrack;
            if (!track) {
              break;
            }
            if (!track.sampleTable) {
              break;
            }
            slice.skip(4);
            const sampleSize = readU32Be(slice);
            const sampleCount = readU32Be(slice);
            if (sampleSize === 0) {
              for (let i = 0; i < sampleCount; i++) {
                const sampleSize2 = readU32Be(slice);
                track.sampleTable.sampleSizes.push(sampleSize2);
              }
            } else {
              track.sampleTable.sampleSizes.push(sampleSize);
            }
            track.sampleTable.sampleCount = sampleCount;
          }
          ;
          break;
        case "stz2":
          {
            const track = this.currentTrack;
            if (!track) {
              break;
            }
            if (!track.sampleTable) {
              break;
            }
            slice.skip(4);
            slice.skip(3);
            const fieldSize = readU8(slice);
            const sampleCount = readU32Be(slice);
            if (fieldSize !== 4 && fieldSize !== 8 && fieldSize !== 16) {
              throw new Error(`Invalid stz2 box: unsupported field size ${fieldSize}.`);
            }
            const bytes = readBytes(slice, Math.ceil(sampleCount * fieldSize / 8));
            const bitstream = new Bitstream(bytes);
            for (let i = 0; i < sampleCount; i++) {
              const sampleSize = bitstream.readBits(fieldSize);
              track.sampleTable.sampleSizes.push(sampleSize);
            }
            track.sampleTable.sampleCount = sampleCount;
          }
          ;
          break;
        case "stss":
          {
            const track = this.currentTrack;
            if (!track) {
              break;
            }
            if (!track.sampleTable) {
              break;
            }
            slice.skip(4);
            track.sampleTable.keySampleIndices = [];
            const entryCount = readU32Be(slice);
            for (let i = 0; i < entryCount; i++) {
              const sampleIndex = readU32Be(slice) - 1;
              track.sampleTable.keySampleIndices.push(sampleIndex);
            }
            track.sampleTable.keySampleIndices.sort((a, b) => a - b);
            if (track.sampleTable.keySampleIndices[0] !== 0) {
              track.sampleTable.keySampleIndices.unshift(0);
            }
          }
          ;
          break;
        case "stsc":
          {
            const track = this.currentTrack;
            if (!track) {
              break;
            }
            if (!track.sampleTable) {
              break;
            }
            slice.skip(4);
            const entryCount = readU32Be(slice);
            let skippedEntryCount = 0;
            for (let i = 0; i < entryCount; i++) {
              const startChunkIndex = readU32Be(slice) - 1;
              const samplesPerChunk = readU32Be(slice);
              const sampleDescriptionIndex = readU32Be(slice);
              const lastEntry = last(track.sampleTable.sampleToChunk);
              if (lastEntry && startChunkIndex <= lastEntry.startChunkIndex) {
                skippedEntryCount++;
                continue;
              }
              track.sampleTable.sampleToChunk.push({
                startSampleIndex: -1,
                startChunkIndex,
                samplesPerChunk,
                sampleDescriptionIndex
              });
            }
            if (skippedEntryCount > 0) {
              Logging._warn(`Skipped ${skippedEntryCount} invalid stsc entries whose chunk indices weren't strictly increasing.`);
            }
            let startSampleIndex = 0;
            for (let i = 0; i < track.sampleTable.sampleToChunk.length; i++) {
              track.sampleTable.sampleToChunk[i].startSampleIndex = startSampleIndex;
              if (i < track.sampleTable.sampleToChunk.length - 1) {
                const nextChunk = track.sampleTable.sampleToChunk[i + 1];
                const chunkCount = nextChunk.startChunkIndex - track.sampleTable.sampleToChunk[i].startChunkIndex;
                startSampleIndex += chunkCount * track.sampleTable.sampleToChunk[i].samplesPerChunk;
              }
            }
          }
          ;
          break;
        case "stco":
          {
            const track = this.currentTrack;
            if (!track) {
              break;
            }
            if (!track.sampleTable) {
              break;
            }
            slice.skip(4);
            const entryCount = readU32Be(slice);
            for (let i = 0; i < entryCount; i++) {
              const chunkOffset = readU32Be(slice);
              track.sampleTable.chunkOffsets.push(chunkOffset);
            }
          }
          ;
          break;
        case "co64":
          {
            const track = this.currentTrack;
            if (!track) {
              break;
            }
            if (!track.sampleTable) {
              break;
            }
            slice.skip(4);
            const entryCount = readU32Be(slice);
            for (let i = 0; i < entryCount; i++) {
              const chunkOffset = readU64Be(slice);
              track.sampleTable.chunkOffsets.push(chunkOffset);
            }
          }
          ;
          break;
        case "mvex":
          {
            this.isFragmented = true;
            this.readContiguousBoxes(slice.slice(contentStartPos, boxInfo.contentSize));
          }
          ;
          break;
        case "mehd":
          {
            const version = readU8(slice);
            slice.skip(3);
            const fragmentDuration = version === 1 ? readU64Be(slice) : readU32Be(slice);
            this.movieDurationInTimescale = fragmentDuration;
          }
          ;
          break;
        case "trex":
          {
            slice.skip(4);
            const trackId = readU32Be(slice);
            const defaultSampleDescriptionIndex = readU32Be(slice);
            const defaultSampleDuration = readU32Be(slice);
            const defaultSampleSize = readU32Be(slice);
            const defaultSampleFlags = readU32Be(slice);
            this.fragmentTrackDefaults.set(trackId, {
              trackId,
              defaultSampleDescriptionIndex,
              defaultSampleDuration,
              defaultSampleSize,
              defaultSampleFlags
            });
          }
          ;
          break;
        case "tfra":
          {
            const version = readU8(slice);
            slice.skip(3);
            const trackId = readU32Be(slice);
            const track = this.idToTrack.get(trackId);
            if (!track) {
              break;
            }
            const word = readU32Be(slice);
            const lengthSizeOfTrafNum = (word & 48) >> 4;
            const lengthSizeOfTrunNum = (word & 12) >> 2;
            const lengthSizeOfSampleNum = word & 3;
            const functions = [readU8, readU16Be, readU24Be, readU32Be];
            const readTrafNum = functions[lengthSizeOfTrafNum];
            const readTrunNum = functions[lengthSizeOfTrunNum];
            const readSampleNum = functions[lengthSizeOfSampleNum];
            const numberOfEntries = readU32Be(slice);
            for (let i = 0; i < numberOfEntries; i++) {
              const time = version === 1 ? readU64Be(slice) : readU32Be(slice);
              const moofOffset = version === 1 ? readU64Be(slice) : readU32Be(slice);
              readTrafNum(slice);
              const trunNumber = readTrunNum(slice);
              const sampleNumber = readSampleNum(slice);
              if (trunNumber >= 1 && sampleNumber >= 1) {
                track.fragmentLookupTable.push({
                  timestamp: time,
                  moofOffset,
                  trunNumber,
                  sampleNumber
                });
              } else {
              }
            }
          }
          ;
          break;
        case "moof":
          {
            if (this.currentFragment) {
              break;
            }
            this.currentFragment = {
              moofOffset: startPos,
              moofSize: boxInfo.totalSize,
              implicitBaseDataOffset: startPos,
              trackData: /* @__PURE__ */ new Map(),
              psshBoxes: [],
              sampleCount: 0
            };
            try {
              this.readContiguousBoxes(slice.slice(contentStartPos, boxInfo.contentSize));
            } catch (error) {
              this.currentFragment = null;
              throw error;
            } finally {
              this.currentTrack = null;
              this.currentFragmentTrackState = null;
            }
          }
          ;
          break;
        case "traf":
          {
            if (!this.currentFragment || this.isReadingTraf) {
              break;
            }
            this.isReadingTraf = true;
            try {
              this.readContiguousBoxes(slice.slice(contentStartPos, boxInfo.contentSize));
            } finally {
              this.isReadingTraf = false;
            }
            const fragmentTrackState = this.currentFragmentTrackState;
            this.currentFragmentTrackState = null;
            if (this.currentTrack) {
              assert(fragmentTrackState);
              const trackData = this.currentFragment.trackData.get(this.currentTrack.id);
              cond: if (trackData) {
                if (trackData.samples.length === 0) {
                  this.currentFragment.trackData.delete(this.currentTrack.id);
                  break cond;
                }
                trackData.presentationTimestamps = trackData.samples.map((x, i) => ({ presentationTimestamp: x.presentationTimestamp, sampleIndex: i })).sort((a, b) => a.presentationTimestamp - b.presentationTimestamp);
                for (let i = 0; i < trackData.presentationTimestamps.length; i++) {
                  const currentEntry = trackData.presentationTimestamps[i];
                  const currentSample = trackData.samples[currentEntry.sampleIndex];
                  if (trackData.firstKeyFrameTimestamp === null && currentSample.isKeyFrame) {
                    trackData.firstKeyFrameTimestamp = currentSample.presentationTimestamp;
                  }
                  if (i < trackData.presentationTimestamps.length - 1) {
                    const nextEntry = trackData.presentationTimestamps[i + 1];
                    const duration = nextEntry.presentationTimestamp - currentEntry.presentationTimestamp;
                    currentSample.duration = duration;
                  }
                }
                const firstSample = trackData.samples[trackData.presentationTimestamps[0].sampleIndex];
                const lastSample = trackData.samples[last(trackData.presentationTimestamps).sampleIndex];
                trackData.startTimestamp = firstSample.presentationTimestamp;
                trackData.endTimestamp = lastSample.presentationTimestamp + lastSample.duration;
                trackData.endDecodeTimestamp = fragmentTrackState.currentTimestamp;
                if (fragmentTrackState.startTimestamp !== null) {
                  offsetFragmentTrackDataByTimestamp(trackData, fragmentTrackState.startTimestamp);
                  trackData.startTimestampIsFinal = true;
                }
                if (fragmentTrackState.encryptionAuxInfo && !trackData.samples[0].encryption) {
                  trackData.encryptionAuxInfo = fragmentTrackState.encryptionAuxInfo;
                }
              }
              this.currentTrack = null;
            }
          }
          ;
          break;
        case "pssh":
          {
            if (this.input._formatOptions.isobmff?._suppressPsshParsing) {
              break;
            }
            const psshBox = parsePsshBoxContents(readBytes(slice, boxInfo.contentSize));
            if (this.currentFragment) {
              this.currentFragment.psshBoxes.push(psshBox);
            } else if (!this.currentTrack) {
              this.psshBoxes.push(psshBox);
            }
          }
          ;
          break;
        case "tfhd":
          {
            if (!this.currentFragment || !this.isReadingTraf || this.currentFragmentTrackState) {
              break;
            }
            slice.skip(1);
            const flags = readU24Be(slice);
            const baseDataOffsetPresent = Boolean(flags & 1);
            const sampleDescriptionIndexPresent = Boolean(flags & 2);
            const defaultSampleDurationPresent = Boolean(flags & 8);
            const defaultSampleSizePresent = Boolean(flags & 16);
            const defaultSampleFlagsPresent = Boolean(flags & 32);
            const durationIsEmpty = Boolean(flags & 65536);
            const defaultBaseIsMoof = Boolean(flags & 131072);
            const trackId = readU32Be(slice);
            const defaults = this.fragmentTrackDefaults.get(trackId);
            const fragmentTrackState = {
              baseDataOffset: this.currentFragment.implicitBaseDataOffset,
              sampleDescriptionIndex: defaults?.defaultSampleDescriptionIndex ?? null,
              defaultSampleDuration: defaults?.defaultSampleDuration ?? null,
              defaultSampleSize: defaults?.defaultSampleSize ?? null,
              defaultSampleFlags: defaults?.defaultSampleFlags ?? null,
              startTimestamp: null,
              encryptionAuxInfo: null,
              currentOffset: null,
              currentTimestamp: 0
            };
            this.currentFragmentTrackState = fragmentTrackState;
            if (baseDataOffsetPresent) {
              fragmentTrackState.baseDataOffset = readU64Be(slice);
            } else if (defaultBaseIsMoof) {
              fragmentTrackState.baseDataOffset = this.currentFragment.moofOffset;
            }
            if (sampleDescriptionIndexPresent) {
              fragmentTrackState.sampleDescriptionIndex = readU32Be(slice);
            }
            if (defaultSampleDurationPresent) {
              fragmentTrackState.defaultSampleDuration = readU32Be(slice);
            }
            if (defaultSampleSizePresent) {
              fragmentTrackState.defaultSampleSize = readU32Be(slice);
            }
            if (defaultSampleFlagsPresent) {
              fragmentTrackState.defaultSampleFlags = readU32Be(slice);
            }
            if (durationIsEmpty) {
              fragmentTrackState.defaultSampleDuration = 0;
            }
            const track = this.idToTrack.get(trackId);
            if (!track) {
              break;
            }
            if (this.currentFragment.trackData.has(trackId)) {
              Logging._warn(`Multiple traf boxes for track ${trackId} in the same moof box; ignoring the samples of all but the first.`);
              break;
            }
            this.currentTrack = track;
          }
          ;
          break;
        case "tfdt":
          {
            if (!this.currentFragmentTrackState) {
              break;
            }
            const version = readU8(slice);
            slice.skip(3);
            const baseMediaDecodeTime = version === 0 ? readU32Be(slice) : readU64Be(slice);
            this.currentFragmentTrackState.startTimestamp = baseMediaDecodeTime;
          }
          ;
          break;
        case "trun":
          {
            const fragmentTrackState = this.currentFragmentTrackState;
            if (!fragmentTrackState || !this.currentFragment) {
              break;
            }
            const track = this.currentTrack;
            slice.skip(1);
            const flags = readU24Be(slice);
            const dataOffsetPresent = Boolean(flags & 1);
            const firstSampleFlagsPresent = Boolean(flags & 4);
            const sampleDurationPresent = Boolean(flags & 256);
            const sampleSizePresent = Boolean(flags & 512);
            const sampleFlagsPresent = Boolean(flags & 1024);
            const sampleCompositionTimeOffsetsPresent = Boolean(flags & 2048);
            const sampleCount = readU32Be(slice);
            const { defaultSampleDuration, defaultSampleSize, defaultSampleFlags } = fragmentTrackState;
            if (sampleCount > 0 && (!sampleDurationPresent && defaultSampleDuration === null || !sampleSizePresent && defaultSampleSize === null || !sampleFlagsPresent && defaultSampleFlags === null)) {
              throw new Error("Invalid trun box: sample values are missing and there are no defaults.");
            }
            this.currentFragment.sampleCount += sampleCount;
            if (this.currentFragment.sampleCount > 2 ** 20) {
              throw new Error("Too many (> 2^20) samples in fragment.");
            }
            let dataOffset = null;
            if (dataOffsetPresent) {
              dataOffset = readI32Be(slice);
            }
            let firstSampleFlags = null;
            if (firstSampleFlagsPresent) {
              firstSampleFlags = readU32Be(slice);
            }
            let currentOffset = dataOffset !== null ? fragmentTrackState.baseDataOffset + dataOffset : fragmentTrackState.currentOffset ?? fragmentTrackState.baseDataOffset;
            let trackData = null;
            if (track) {
              trackData = this.currentFragment.trackData.get(track.id) ?? null;
              if (!trackData) {
                trackData = {
                  track,
                  startTimestamp: 0,
                  endTimestamp: 0,
                  endDecodeTimestamp: 0,
                  firstKeyFrameTimestamp: null,
                  samples: [],
                  presentationTimestamps: [],
                  startTimestampIsFinal: false,
                  trunSampleCounts: [],
                  encryptionAuxInfo: null
                };
                this.currentFragment.trackData.set(track.id, trackData);
              }
              trackData.trunSampleCounts.push(sampleCount);
            }
            for (let i = 0; i < sampleCount; i++) {
              let sampleDuration;
              if (sampleDurationPresent) {
                sampleDuration = readU32Be(slice);
              } else {
                sampleDuration = defaultSampleDuration;
              }
              let sampleSize;
              if (sampleSizePresent) {
                sampleSize = readU32Be(slice);
              } else {
                sampleSize = defaultSampleSize;
              }
              let sampleFlags;
              if (sampleFlagsPresent) {
                sampleFlags = readU32Be(slice);
              } else {
                sampleFlags = defaultSampleFlags;
              }
              if (i === 0 && firstSampleFlags !== null) {
                sampleFlags = firstSampleFlags;
              }
              let sampleCompositionTimeOffset = 0;
              if (sampleCompositionTimeOffsetsPresent) {
                sampleCompositionTimeOffset = readI32Be(slice);
              }
              trackData?.samples.push({
                presentationTimestamp: fragmentTrackState.currentTimestamp + sampleCompositionTimeOffset,
                duration: sampleDuration,
                byteOffset: currentOffset,
                byteSize: sampleSize,
                isKeyFrame: !(sampleFlags & 65536),
                encryption: null
              });
              currentOffset += sampleSize;
              fragmentTrackState.currentTimestamp += sampleDuration;
            }
            fragmentTrackState.currentOffset = currentOffset;
            this.currentFragment.implicitBaseDataOffset = currentOffset;
          }
          ;
          break;
        case "saiz":
          {
            const track = this.currentTrack;
            if (!track || !track.encryptionInfo) {
              break;
            }
            slice.skip(1);
            const flags = readU24Be(slice);
            if (flags & 1) {
              const auxInfoType = readAscii(slice, 4);
              const auxInfoTypeParam = readU32Be(slice);
              if (auxInfoType !== track.encryptionInfo.scheme || auxInfoTypeParam !== 0) {
                break;
              }
            }
            const defaultSampleInfoSize = readU8(slice);
            const sampleCount = readU32Be(slice);
            let sampleSizes = null;
            if (defaultSampleInfoSize === 0 && sampleCount > 0) {
              sampleSizes = readBytes(slice, sampleCount);
            }
            const aux = getOrCreateEncryptionAuxInfo(track, this.currentFragmentTrackState);
            aux.defaultSampleInfoSize = defaultSampleInfoSize;
            aux.sampleSizes = sampleSizes;
            aux.sampleCount = sampleCount;
          }
          ;
          break;
        case "saio":
          {
            const track = this.currentTrack;
            if (!track || !track.encryptionInfo) {
              break;
            }
            const version = readU8(slice);
            const flags = readU24Be(slice);
            if (flags & 1) {
              const auxInfoType = readAscii(slice, 4);
              const auxInfoTypeParam = readU32Be(slice);
              if (auxInfoType !== track.encryptionInfo.scheme || auxInfoTypeParam !== 0) {
                break;
              }
            }
            const entryCount = readU32Be(slice);
            if (entryCount === 0) {
              break;
            }
            if (entryCount > 1) {
              Logging._warn("Multiple saio entries are not supported; using the first offset only.");
            }
            let offset = version === 0 ? readU32Be(slice) : Number(readU64Be(slice));
            if (this.currentFragment) {
              assert(this.currentFragmentTrackState);
              offset += this.currentFragmentTrackState.baseDataOffset;
            }
            const aux = getOrCreateEncryptionAuxInfo(track, this.currentFragmentTrackState);
            aux.offset = offset;
          }
          ;
          break;
        case "senc":
          {
            const track = this.currentTrack;
            if (!track || !track.encryptionInfo) {
              break;
            }
            const trackData = this.currentFragment?.trackData.get(track.id);
            if (!trackData) {
              break;
            }
            slice.skip(1);
            const flags = readU24Be(slice);
            const useSubsamples = Boolean(flags & 2);
            const sampleCount = readU32Be(slice);
            const ivSize = track.encryptionInfo.defaultPerSampleIvSize;
            if (ivSize === null) {
              throw new Error("Invalid file: encrypted track is missing its tenc box.");
            }
            for (let i = 0; i < Math.min(sampleCount, trackData.samples.length); i++) {
              const iv = new Uint8Array(16);
              if (ivSize > 0) {
                iv.set(readBytes(slice, ivSize), 0);
              } else if (track.encryptionInfo.defaultConstantIv) {
                iv.set(track.encryptionInfo.defaultConstantIv, 0);
              } else {
                throw new Error("Invalid file: encrypted sample has no IV.");
              }
              let subsamples = null;
              if (useSubsamples) {
                const subsampleCount = readU16Be(slice);
                subsamples = [];
                for (let j = 0; j < subsampleCount; j++) {
                  const clearLen = readU16Be(slice);
                  const protectedLen = readU32Be(slice);
                  subsamples.push({ clearLen, protectedLen });
                }
              }
              const sample = trackData.samples[i];
              sample.encryption = { iv, subsamples };
            }
          }
          ;
          break;
        // Metadata section
        // https://exiftool.org/TagNames/QuickTime.html
        // https://mp4workshop.com/about
        case "udta":
          {
            const iterator = this.iterateContiguousBoxes(slice.slice(contentStartPos, boxInfo.contentSize));
            for (const { boxInfo: boxInfo2, slice: slice2 } of iterator) {
              if (boxInfo2.name !== "meta" && !this.currentTrack) {
                const startPos2 = slice2.filePos;
                this.metadataTags.raw ??= {};
                if (boxInfo2.name[0] === "\xA9") {
                  this.metadataTags.raw[boxInfo2.name] ??= readMetadataStringShort(slice2);
                } else {
                  this.metadataTags.raw[boxInfo2.name] ??= readBytes(slice2, boxInfo2.contentSize);
                }
                slice2.filePos = startPos2;
              }
              switch (boxInfo2.name) {
                case "meta":
                  {
                    slice2.skip(-boxInfo2.headerSize);
                    this.traverseBox(slice2);
                  }
                  ;
                  break;
                case "\xA9nam":
                  {
                    if (this.currentTrack) {
                      this.currentTrack.name = readMetadataStringShort(slice2);
                    } else {
                      this.metadataTags.title ??= readMetadataStringShort(slice2);
                    }
                  }
                  ;
                  break;
                case "name":
                  {
                    if (this.currentTrack) {
                      this.currentTrack.name = textDecoder.decode(readBytes(slice2, boxInfo2.contentSize));
                    } else {
                      this.metadataTags.title ??= readMetadataStringShort(slice2);
                    }
                  }
                  ;
                  break;
                case "\xA9des":
                  {
                    if (!this.currentTrack) {
                      this.metadataTags.description ??= readMetadataStringShort(slice2);
                    }
                  }
                  ;
                  break;
                case "\xA9ART":
                  {
                    if (!this.currentTrack) {
                      this.metadataTags.artist ??= readMetadataStringShort(slice2);
                    }
                  }
                  ;
                  break;
                case "\xA9alb":
                  {
                    if (!this.currentTrack) {
                      this.metadataTags.album ??= readMetadataStringShort(slice2);
                    }
                  }
                  ;
                  break;
                case "albr":
                  {
                    if (!this.currentTrack) {
                      this.metadataTags.albumArtist ??= readMetadataStringShort(slice2);
                    }
                  }
                  ;
                  break;
                case "\xA9gen":
                  {
                    if (!this.currentTrack) {
                      this.metadataTags.genre ??= readMetadataStringShort(slice2);
                    }
                  }
                  ;
                  break;
                case "\xA9day":
                  {
                    if (!this.currentTrack) {
                      const date = parseIsoSuffix(readMetadataStringShort(slice2));
                      if (date) {
                        this.metadataTags.date ??= date;
                      }
                    }
                  }
                  ;
                  break;
                case "\xA9cmt":
                  {
                    if (!this.currentTrack) {
                      this.metadataTags.comment ??= readMetadataStringShort(slice2);
                    }
                  }
                  ;
                  break;
                case "\xA9lyr":
                  {
                    if (!this.currentTrack) {
                      this.metadataTags.lyrics ??= readMetadataStringShort(slice2);
                    }
                  }
                  ;
                  break;
              }
            }
          }
          ;
          break;
        case "meta":
          {
            if (this.currentTrack) {
              break;
            }
            const word = readU32Be(slice);
            const isQuickTime = word !== 0;
            this.currentMetadataKeys = /* @__PURE__ */ new Map();
            if (isQuickTime) {
              this.readContiguousBoxes(slice.slice(contentStartPos, boxInfo.contentSize));
            } else {
              this.readContiguousBoxes(slice.slice(contentStartPos + 4, boxInfo.contentSize - 4));
            }
            this.currentMetadataKeys = null;
          }
          ;
          break;
        case "keys":
          {
            if (!this.currentMetadataKeys) {
              break;
            }
            slice.skip(4);
            const entryCount = readU32Be(slice);
            for (let i = 0; i < entryCount; i++) {
              const keySize = readU32Be(slice);
              if (keySize < 8) {
                throw new Error("Invalid keys box: key size must be at least 8.");
              }
              slice.skip(4);
              const keyName = textDecoder.decode(readBytes(slice, keySize - 8));
              this.currentMetadataKeys.set(i + 1, keyName);
            }
          }
          ;
          break;
        case "ilst":
          {
            if (!this.currentMetadataKeys) {
              break;
            }
            const iterator = this.iterateContiguousBoxes(slice.slice(contentStartPos, boxInfo.contentSize));
            for (const { boxInfo: boxInfo2, slice: slice2 } of iterator) {
              let metadataKey = boxInfo2.name;
              const nameAsNumber = (metadataKey.charCodeAt(0) << 24) + (metadataKey.charCodeAt(1) << 16) + (metadataKey.charCodeAt(2) << 8) + metadataKey.charCodeAt(3);
              if (this.currentMetadataKeys.has(nameAsNumber)) {
                metadataKey = this.currentMetadataKeys.get(nameAsNumber);
              }
              let data = null;
              if (metadataKey === "----") {
                let name = null;
                const freeformSlice = slice2.slice(slice2.filePos, boxInfo2.contentSize);
                const childIterator = this.iterateContiguousBoxes(freeformSlice);
                for (const { boxInfo: childBoxInfo, slice: childSlice } of childIterator) {
                  if (childBoxInfo.name === "name" && name === null) {
                    if (childBoxInfo.contentSize < 4) {
                      throw new Error("Invalid 'name' box: too small.");
                    }
                    childSlice.skip(4);
                    name = textDecoder.decode(readBytes(childSlice, childBoxInfo.contentSize - 4));
                  } else if (childBoxInfo.name === "data" && data === null) {
                    childSlice.filePos -= childBoxInfo.headerSize;
                    data = readDataBox(childSlice);
                  }
                }
                if (name === null) {
                  continue;
                }
                metadataKey = name;
              } else {
                data = readDataBox(slice2);
              }
              this.metadataTags.raw ??= {};
              this.metadataTags.raw[metadataKey] ??= data;
              switch (metadataKey) {
                case "\xA9nam":
                case "titl":
                case "com.apple.quicktime.title":
                case "title":
                  {
                    if (typeof data === "string") {
                      this.metadataTags.title ??= data;
                    }
                  }
                  ;
                  break;
                case "\xA9des":
                case "desc":
                case "dscp":
                case "com.apple.quicktime.description":
                case "description":
                  {
                    if (typeof data === "string") {
                      this.metadataTags.description ??= data;
                    }
                  }
                  ;
                  break;
                case "\xA9ART":
                case "com.apple.quicktime.artist":
                case "artist":
                  {
                    if (typeof data === "string") {
                      this.metadataTags.artist ??= data;
                    }
                  }
                  ;
                  break;
                case "\xA9alb":
                case "albm":
                case "com.apple.quicktime.album":
                case "album":
                  {
                    if (typeof data === "string") {
                      this.metadataTags.album ??= data;
                    }
                  }
                  ;
                  break;
                case "aART":
                case "album_artist":
                  {
                    if (typeof data === "string") {
                      this.metadataTags.albumArtist ??= data;
                    }
                  }
                  ;
                  break;
                case "\xA9cmt":
                case "com.apple.quicktime.comment":
                case "comment":
                  {
                    if (typeof data === "string") {
                      this.metadataTags.comment ??= data;
                    }
                  }
                  ;
                  break;
                case "\xA9gen":
                case "gnre":
                case "com.apple.quicktime.genre":
                case "genre":
                  {
                    if (typeof data === "string") {
                      this.metadataTags.genre ??= data;
                    }
                  }
                  ;
                  break;
                case "\xA9lyr":
                case "lyrics":
                  {
                    if (typeof data === "string") {
                      this.metadataTags.lyrics ??= data;
                    }
                  }
                  ;
                  break;
                case "\xA9day":
                case "rldt":
                case "com.apple.quicktime.creationdate":
                case "date":
                  {
                    if (typeof data === "string") {
                      const date = parseIsoSuffix(data);
                      if (date) {
                        this.metadataTags.date ??= date;
                      }
                    }
                  }
                  ;
                  break;
                case "tmpo":
                  {
                    if (data instanceof Uint8Array && data.length >= 2) {
                      const bpm = toDataView(data).getInt16(0, false);
                      if (bpm > 0) {
                        this.metadataTags.beatsPerMinute ??= bpm;
                      }
                    }
                  }
                  ;
                  break;
                case "covr":
                case "com.apple.quicktime.artwork":
                  {
                    if (data instanceof RichImageData) {
                      this.metadataTags.images ??= [];
                      this.metadataTags.images.push({
                        data: data.data,
                        kind: "coverFront",
                        mimeType: data.mimeType
                      });
                    } else if (data instanceof Uint8Array) {
                      this.metadataTags.images ??= [];
                      this.metadataTags.images.push({
                        data,
                        kind: "coverFront",
                        mimeType: "image/*"
                      });
                    }
                  }
                  ;
                  break;
                case "track":
                  {
                    if (typeof data === "string") {
                      const parts = data.split("/");
                      const trackNum = Number.parseInt(parts[0], 10);
                      const tracksTotal = parts[1] && Number.parseInt(parts[1], 10);
                      if (Number.isInteger(trackNum) && trackNum > 0) {
                        this.metadataTags.trackNumber ??= trackNum;
                      }
                      if (tracksTotal && Number.isInteger(tracksTotal) && tracksTotal > 0) {
                        this.metadataTags.tracksTotal ??= tracksTotal;
                      }
                    }
                  }
                  ;
                  break;
                case "trkn":
                  {
                    if (data instanceof Uint8Array && data.length >= 6) {
                      const view = toDataView(data);
                      const trackNumber = view.getUint16(2, false);
                      const tracksTotal = view.getUint16(4, false);
                      if (trackNumber > 0) {
                        this.metadataTags.trackNumber ??= trackNumber;
                      }
                      if (tracksTotal > 0) {
                        this.metadataTags.tracksTotal ??= tracksTotal;
                      }
                    }
                  }
                  ;
                  break;
                case "disc":
                case "disk":
                  {
                    if (data instanceof Uint8Array && data.length >= 6) {
                      const view = toDataView(data);
                      const discNumber = view.getUint16(2, false);
                      const discNumberMax = view.getUint16(4, false);
                      if (discNumber > 0) {
                        this.metadataTags.discNumber ??= discNumber;
                      }
                      if (discNumberMax > 0) {
                        this.metadataTags.discsTotal ??= discNumberMax;
                      }
                    }
                  }
                  ;
                  break;
              }
            }
          }
          ;
          break;
      }
      slice.filePos = boxEndPos;
      return true;
    }
  };
  var IsobmffTrackBacking = class {
    constructor(internalTrack) {
      this.internalTrack = internalTrack;
      this.packetToSampleIndex = /* @__PURE__ */ new WeakMap();
      this.packetToFragmentLocation = /* @__PURE__ */ new WeakMap();
      this.nextEac3Frames = /* @__PURE__ */ new WeakMap();
      this.inFileSampleCount = null;
    }
    getNumber() {
      const demuxer = this.internalTrack.demuxer;
      const trackType = this.internalTrack.trackBacking.getType();
      let number = 0;
      for (const track of demuxer.tracks) {
        if (track.trackBacking.getType() === trackType) {
          number++;
        }
        if (track === this.internalTrack) {
          break;
        }
      }
      return number;
    }
    getCodec() {
      throw new Error("Not implemented on base class.");
    }
    getInternalCodecId() {
      return this.internalTrack.internalCodecId;
    }
    getName() {
      return this.internalTrack.name;
    }
    getLanguageCode() {
      return this.internalTrack.languageCode;
    }
    getTimeResolution() {
      return this.internalTrack.timescale;
    }
    isRelativeToUnixEpoch() {
      return false;
    }
    getUnixTimeForTimestamp() {
      return null;
    }
    getDisposition() {
      return this.internalTrack.disposition;
    }
    getPairingMask() {
      return 1n;
    }
    getBitrate() {
      return this.internalTrack.maxBitrate;
    }
    getAverageBitrate() {
      return this.internalTrack.avgBitrate;
    }
    async getDurationFromMetadata() {
      const track = this.internalTrack;
      if (track.durationInMediaTimescale <= 0) {
        return null;
      }
      if (track.demuxer.isFragmented && track.demuxer.getSampleTableForTrack(track).sampleCount > 0) {
        return null;
      }
      assert(track.trackBacking);
      const firstPacket = await track.trackBacking.getFirstPacket({ metadataOnly: true });
      return (firstPacket?.timestamp ?? 0) + track.durationInMediaTimescale / track.timescale;
    }
    async getLiveRefreshInterval() {
      return null;
    }
    async getFirstPacket(options) {
      const regularPacket = await this.fetchPacketForSampleIndex(0, options);
      if (regularPacket || !this.internalTrack.demuxer.isFragmented) {
        return regularPacket;
      }
      return this.fetchFirstFragmentedPacket(false, options);
    }
    mapTimestampIntoTimescale(timestamp) {
      return roundIfAlmostInteger(timestamp * this.internalTrack.timescale) + this.internalTrack.timestampOffset;
    }
    async getPacket(timestamp, options) {
      const timestampInTimescale = this.mapTimestampIntoTimescale(timestamp);
      const regularPacket = await this.fetchPacketForTimestamp(timestampInTimescale, options, getSampleIndexForTimestamp);
      if (!this.internalTrack.demuxer.isFragmented) {
        return regularPacket;
      }
      const fileSizeWasKnown = this.internalTrack.demuxer.reader.fileSize !== null;
      const lookUpFragmentedPacket = () => this.performFragmentedLookup(null, (fragment) => {
        const trackData = fragment.trackData.get(this.internalTrack.id);
        if (!trackData) {
          return { sampleIndex: -1, correctSampleFound: false };
        }
        let index = binarySearchLessOrEqual(trackData.presentationTimestamps, timestampInTimescale, (x) => x.presentationTimestamp);
        while (index !== -1) {
          const sample = trackData.samples[trackData.presentationTimestamps[index].sampleIndex];
          if (this.isFragmentSampleInFile(sample)) {
            break;
          }
          index--;
        }
        const sampleIndex = index !== -1 ? trackData.presentationTimestamps[index].sampleIndex : -1;
        const correctSampleFound = index !== -1 && timestampInTimescale < trackData.endTimestamp;
        return { sampleIndex, correctSampleFound };
      }, timestampInTimescale, timestampInTimescale, options);
      let fragmentedPacket = await lookUpFragmentedPacket();
      if (!fragmentedPacket && !fileSizeWasKnown && this.internalTrack.demuxer.reader.fileSize !== null) {
        fragmentedPacket = await lookUpFragmentedPacket();
      }
      if (!regularPacket || !fragmentedPacket) {
        return regularPacket ?? fragmentedPacket;
      }
      return regularPacket.timestamp > fragmentedPacket.timestamp ? regularPacket : fragmentedPacket;
    }
    async getNextPacket(packet, options) {
      const nextEac3Frame = this.nextEac3Frames.get(packet);
      if (nextEac3Frame) {
        return nextEac3Frame;
      }
      const regularSampleIndex = this.packetToSampleIndex.get(packet);
      if (regularSampleIndex !== void 0) {
        const regularPacket = await this.fetchPacketForSampleIndex(regularSampleIndex + 1, options);
        if (regularPacket || !this.internalTrack.demuxer.isFragmented) {
          return regularPacket;
        }
        return this.fetchFirstFragmentedPacket(false, options);
      }
      const locationInFragment = this.packetToFragmentLocation.get(packet);
      if (locationInFragment === void 0) {
        throw new Error("Packet was not created from this track.");
      }
      return this.performFragmentedLookup(
        locationInFragment.fragment,
        (fragment) => {
          if (fragment === locationInFragment.fragment) {
            const trackData = fragment.trackData.get(this.internalTrack.id);
            if (locationInFragment.sampleIndex + 1 < trackData.samples.length) {
              return {
                sampleIndex: locationInFragment.sampleIndex + 1,
                correctSampleFound: true
              };
            }
          } else {
            const trackData = fragment.trackData.get(this.internalTrack.id);
            if (trackData) {
              return {
                sampleIndex: 0,
                correctSampleFound: true
              };
            }
          }
          return {
            sampleIndex: -1,
            correctSampleFound: false
          };
        },
        -Infinity,
        // Use -Infinity as a search timestamp to avoid using the lookup entries
        Infinity,
        options
      );
    }
    async getKeyPacket(timestamp, options) {
      const timestampInTimescale = this.mapTimestampIntoTimescale(timestamp);
      const regularPacket = await this.fetchPacketForTimestamp(timestampInTimescale, options, getKeyframeSampleIndexForTimestamp);
      if (!this.internalTrack.demuxer.isFragmented) {
        return regularPacket;
      }
      const fileSizeWasKnown = this.internalTrack.demuxer.reader.fileSize !== null;
      const lookUpFragmentedPacket = () => this.performFragmentedLookup(null, (fragment) => {
        const trackData = fragment.trackData.get(this.internalTrack.id);
        if (!trackData) {
          return { sampleIndex: -1, correctSampleFound: false };
        }
        const index = findLastIndex(trackData.presentationTimestamps, (x) => {
          const sample = trackData.samples[x.sampleIndex];
          return sample.isKeyFrame && x.presentationTimestamp <= timestampInTimescale && this.isFragmentSampleInFile(sample);
        });
        const sampleIndex = index !== -1 ? trackData.presentationTimestamps[index].sampleIndex : -1;
        const correctSampleFound = index !== -1 && timestampInTimescale < trackData.endTimestamp;
        return { sampleIndex, correctSampleFound };
      }, timestampInTimescale, timestampInTimescale, options, true);
      let fragmentedPacket = await lookUpFragmentedPacket();
      if (!fragmentedPacket && !fileSizeWasKnown && this.internalTrack.demuxer.reader.fileSize !== null) {
        fragmentedPacket = await lookUpFragmentedPacket();
      }
      if (!regularPacket || !fragmentedPacket) {
        return regularPacket ?? fragmentedPacket;
      }
      return regularPacket.timestamp > fragmentedPacket.timestamp ? regularPacket : fragmentedPacket;
    }
    async getNextKeyPacket(packet, options) {
      const nextEac3Frame = this.nextEac3Frames.get(packet);
      if (nextEac3Frame) {
        return nextEac3Frame;
      }
      const regularSampleIndex = this.packetToSampleIndex.get(packet);
      if (regularSampleIndex !== void 0) {
        const sampleTable = this.internalTrack.demuxer.getSampleTableForTrack(this.internalTrack);
        const nextKeyFrameSampleIndex = getNextKeyframeIndexForSample(sampleTable, regularSampleIndex);
        const regularPacket = await this.fetchPacketForSampleIndex(nextKeyFrameSampleIndex, options);
        if (regularPacket || !this.internalTrack.demuxer.isFragmented) {
          return regularPacket;
        }
        return this.fetchFirstFragmentedPacket(true, options);
      }
      const locationInFragment = this.packetToFragmentLocation.get(packet);
      if (locationInFragment === void 0) {
        throw new Error("Packet was not created from this track.");
      }
      return this.performFragmentedLookup(
        locationInFragment.fragment,
        (fragment) => {
          if (fragment === locationInFragment.fragment) {
            const trackData = fragment.trackData.get(this.internalTrack.id);
            for (let i = locationInFragment.sampleIndex + 1; i < trackData.samples.length; i++) {
              if (trackData.samples[i].isKeyFrame) {
                return {
                  sampleIndex: i,
                  correctSampleFound: true
                };
              }
            }
          } else {
            const trackData = fragment.trackData.get(this.internalTrack.id);
            if (trackData && trackData.firstKeyFrameTimestamp !== null) {
              const keyFrameIndex = trackData.samples.findIndex((x) => x.isKeyFrame);
              assert(keyFrameIndex !== -1);
              return {
                sampleIndex: keyFrameIndex,
                correctSampleFound: true
              };
            }
          }
          return {
            sampleIndex: -1,
            correctSampleFound: false
          };
        },
        -Infinity,
        // Use -Infinity as a search timestamp to avoid using the lookup entries
        Infinity,
        options
      );
    }
    fetchFirstFragmentedPacket(keyPacketsOnly, options) {
      return this.performFragmentedLookup(
        null,
        (fragment) => {
          const trackData = fragment.trackData.get(this.internalTrack.id);
          const sampleIndex = trackData?.samples.findIndex((x) => !keyPacketsOnly || x.isKeyFrame) ?? -1;
          return {
            sampleIndex,
            correctSampleFound: sampleIndex !== -1
          };
        },
        -Infinity,
        // Use -Infinity as a search timestamp to avoid using the lookup entries
        Infinity,
        options
      );
    }
    async fetchPacketForTimestamp(timestampInTimescale, options, getSampleIndex) {
      const sampleTable = this.internalTrack.demuxer.getSampleTableForTrack(this.internalTrack);
      const sampleIndex = getSampleIndex(sampleTable, timestampInTimescale, sampleTable.sampleCount);
      const packet = await this.fetchPacketForSampleIndex(sampleIndex, options, timestampInTimescale);
      const fileSize = this.internalTrack.demuxer.reader.fileSize;
      if (packet || sampleIndex === -1 || fileSize === null) {
        return packet;
      }
      this.inFileSampleCount ??= getInFileSampleCount(sampleTable, fileSize);
      return this.fetchPacketForSampleIndex(getSampleIndex(sampleTable, timestampInTimescale, this.inFileSampleCount), options, timestampInTimescale);
    }
    async fetchPacketForSampleIndex(sampleIndex, options, searchTimestamp = -Infinity) {
      if (sampleIndex === -1) {
        return null;
      }
      const sampleTable = this.internalTrack.demuxer.getSampleTableForTrack(this.internalTrack);
      const sampleInfo = getSampleInfo(sampleTable, sampleIndex);
      if (!sampleInfo) {
        return null;
      }
      const fileSize = this.internalTrack.demuxer.reader.fileSize;
      if (fileSize !== null && sampleInfo.sampleOffset + sampleInfo.sampleSize > fileSize) {
        return null;
      }
      let data;
      if (options.metadataOnly && this.internalTrack.info?.codec !== "eac3") {
        data = PLACEHOLDER_DATA;
      } else {
        let slice = this.internalTrack.demuxer.reader.requestSlice(sampleInfo.sampleOffset, sampleInfo.sampleSize);
        if (isThenable(slice))
          slice = await slice;
        if (!slice) {
          return null;
        }
        data = readBytes(slice, sampleInfo.sampleSize);
        if (this.internalTrack.encryptionInfo) {
          let sampleEncryption = null;
          if (this.internalTrack.encryptionAuxInfo) {
            const entries = await resolveEncryptionAuxInfo(this.internalTrack.demuxer.reader, this.internalTrack.encryptionInfo, this.internalTrack.encryptionAuxInfo);
            if (sampleIndex < entries.length) {
              sampleEncryption = entries[sampleIndex];
            }
          }
          sampleEncryption ??= getDefaultSampleEncryption(this.internalTrack.encryptionInfo);
          if (sampleEncryption) {
            data = await decryptSample(this.internalTrack, sampleEncryption, data, null);
          }
        }
      }
      const timestamp = (sampleInfo.presentationTimestamp - this.internalTrack.timestampOffset) / this.internalTrack.timescale;
      const duration = sampleInfo.duration / this.internalTrack.timescale;
      const packet = new EncodedPacket(data, sampleInfo.isKeyFrame ? "key" : "delta", timestamp, duration, sampleIndex, sampleInfo.sampleSize);
      if (this.internalTrack.info?.codec === "eac3") {
        return this.splitEac3Sample(packet, options, searchTimestamp, this.packetToSampleIndex, sampleIndex);
      }
      this.packetToSampleIndex.set(packet, sampleIndex);
      return packet;
    }
    async fetchPacketInFragment(fragment, sampleIndex, options, searchTimestamp) {
      if (sampleIndex === -1) {
        return null;
      }
      const trackData = fragment.trackData.get(this.internalTrack.id);
      const fragmentSample = trackData.samples[sampleIndex];
      assert(fragmentSample);
      if (!this.isFragmentSampleInFile(fragmentSample)) {
        return null;
      }
      let data;
      if (options.metadataOnly && this.internalTrack.info?.codec !== "eac3") {
        data = PLACEHOLDER_DATA;
      } else {
        let slice = this.internalTrack.demuxer.reader.requestSlice(fragmentSample.byteOffset, fragmentSample.byteSize);
        if (isThenable(slice))
          slice = await slice;
        if (!slice) {
          return null;
        }
        data = readBytes(slice, fragmentSample.byteSize);
        if (this.internalTrack.encryptionInfo) {
          const sampleEncryption = fragmentSample.encryption ?? getDefaultSampleEncryption(this.internalTrack.encryptionInfo);
          if (sampleEncryption) {
            data = await decryptSample(this.internalTrack, sampleEncryption, data, fragment);
          }
        }
      }
      const timestamp = (fragmentSample.presentationTimestamp - this.internalTrack.timestampOffset) / this.internalTrack.timescale;
      const duration = fragmentSample.duration / this.internalTrack.timescale;
      const packet = new EncodedPacket(data, fragmentSample.isKeyFrame ? "key" : "delta", timestamp, duration, fragment.moofOffset + sampleIndex, fragmentSample.byteSize);
      if (this.internalTrack.info?.codec === "eac3") {
        return this.splitEac3Sample(packet, options, searchTimestamp, this.packetToFragmentLocation, {
          fragment,
          sampleIndex
        });
      }
      this.packetToFragmentLocation.set(packet, { fragment, sampleIndex });
      return packet;
    }
    isFragmentSampleInFile(sample) {
      const fileSize = this.internalTrack.demuxer.reader.fileSize;
      return fileSize === null || sample.byteOffset + sample.byteSize <= fileSize;
    }
    /** Looks for a packet in the fragments while trying to load as few fragments as possible to retrieve it. */
    async performFragmentedLookup(startFragment, getMatchInFragment, searchTimestamp, latestTimestamp, options, requireKeyFrame = false) {
      const { demuxer, fragmentLookupTable, fragmentPositionCache } = this.internalTrack;
      let bestFragment = null;
      let bestSampleIndex = -1;
      if (startFragment) {
        const { sampleIndex, correctSampleFound } = getMatchInFragment(startFragment);
        if (correctSampleFound) {
          return this.fetchPacketInFragment(startFragment, sampleIndex, options, searchTimestamp);
        }
        if (sampleIndex !== -1) {
          bestFragment = startFragment;
          bestSampleIndex = sampleIndex;
        }
      }
      let lookupEntryIndex = binarySearchLessOrEqual(fragmentLookupTable, searchTimestamp, (x) => x.timestamp);
      let positionCacheIndex = binarySearchLessOrEqual(fragmentPositionCache, searchTimestamp, (x) => x.startTimestamp);
      let stopPos = Infinity;
      while (true) {
        while (lookupEntryIndex !== -1 && fragmentLookupTable[lookupEntryIndex].moofOffset >= stopPos) {
          lookupEntryIndex--;
        }
        while (positionCacheIndex !== -1 && (fragmentPositionCache[positionCacheIndex].moofOffset >= stopPos || requireKeyFrame && !fragmentPositionCache[positionCacheIndex].hasKeyFrame)) {
          positionCacheIndex--;
        }
        const lookupEntryPosition = Math.max(fragmentLookupTable[lookupEntryIndex]?.moofOffset ?? 0, fragmentPositionCache[positionCacheIndex]?.moofOffset ?? 0) || null;
        let currentPos;
        let currentFragment = null;
        if (!startFragment) {
          currentPos = lookupEntryPosition ?? 0;
        } else {
          if (lookupEntryPosition === null || startFragment.moofOffset >= lookupEntryPosition) {
            currentPos = startFragment.moofOffset + startFragment.moofSize;
            currentFragment = startFragment;
          } else {
            currentPos = lookupEntryPosition;
          }
        }
        const scanStartPos = currentFragment ? currentFragment.moofOffset : currentPos;
        while (currentPos < stopPos) {
          if (currentFragment) {
            const trackData = currentFragment.trackData.get(this.internalTrack.id);
            if (trackData && trackData.startTimestamp > latestTimestamp) {
              break;
            }
            currentFragment = null;
          }
          const summary = demuxer.fragmentSummaries.get(currentPos);
          if (summary && !summary.trackIds.has(this.internalTrack.id)) {
            currentPos += summary.moofSize;
            continue;
          }
          let slice = demuxer.reader.requestSliceRange(currentPos, MIN_BOX_HEADER_SIZE, MAX_BOX_HEADER_SIZE);
          if (isThenable(slice))
            slice = await slice;
          if (!slice)
            break;
          const boxStartPos = currentPos;
          const boxInfo = readBoxHeader(slice);
          if (!boxInfo) {
            break;
          }
          if (boxInfo.name === "moof") {
            currentFragment = await demuxer.readFragment(boxStartPos);
            if (!currentFragment) {
              break;
            }
            const { sampleIndex, correctSampleFound } = getMatchInFragment(currentFragment);
            if (correctSampleFound) {
              return this.fetchPacketInFragment(currentFragment, sampleIndex, options, searchTimestamp);
            }
            if (sampleIndex !== -1) {
              bestFragment = currentFragment;
              bestSampleIndex = sampleIndex;
            }
          }
          currentPos = boxStartPos + boxInfo.totalSize;
        }
        if (lookupEntryPosition === null || bestFragment && bestFragment.moofOffset >= lookupEntryPosition) {
          break;
        }
        stopPos = scanStartPos;
        startFragment = null;
      }
      if (bestFragment) {
        return this.fetchPacketInFragment(bestFragment, bestSampleIndex, options, searchTimestamp);
      }
      return null;
    }
    splitEac3Sample(samplePacket, options, searchTimestamp, locations, location2) {
      const info = this.internalTrack.info;
      assert(info?.type === "audio");
      const frames = splitEac3AudioFrames(samplePacket.data) ?? [{
        offset: 0,
        size: samplePacket.data.byteLength,
        blockCount: 6
      }];
      const searchTimestampInSeconds = (searchTimestamp - this.internalTrack.timestampOffset) / this.internalTrack.timescale;
      let match = null;
      let previousPacket = null;
      let blocksBefore = 0;
      for (let i = 0; i < frames.length; i++) {
        const frame = frames[i];
        const timestamp = samplePacket.timestamp + 256 * blocksBefore / info.sampleRate;
        const duration = frames.length === 1 ? samplePacket.duration : 256 * frame.blockCount / info.sampleRate;
        const packet = new EncodedPacket(options.metadataOnly ? PLACEHOLDER_DATA : samplePacket.data.subarray(frame.offset, frame.offset + frame.size), "key", timestamp, duration, 8 * samplePacket.sequenceNumber + i, frame.size);
        locations.set(packet, location2);
        if (previousPacket) {
          this.nextEac3Frames.set(previousPacket, packet);
        }
        if (i === 0 || timestamp <= searchTimestampInSeconds) {
          match = packet;
        }
        previousPacket = packet;
        blocksBefore += frame.blockCount;
      }
      assert(match);
      return match;
    }
  };
  var IsobmffVideoTrackBacking = class extends IsobmffTrackBacking {
    constructor(internalTrack) {
      super(internalTrack);
      this.decoderConfigPromise = null;
    }
    getType() {
      return "video";
    }
    getCodec() {
      return this.internalTrack.info.codec;
    }
    getCodedWidth() {
      return this.internalTrack.info.width;
    }
    getCodedHeight() {
      return this.internalTrack.info.height;
    }
    getSquarePixelWidth() {
      return this.internalTrack.info.squarePixelWidth;
    }
    getSquarePixelHeight() {
      return this.internalTrack.info.squarePixelHeight;
    }
    getTransformationMatrix() {
      return [...this.internalTrack.matrix];
    }
    async getColorSpace() {
      const decoderConfig = await this.getDecoderConfig();
      if (!decoderConfig) {
        return this.internalTrack.info.colorSpace;
      }
      return {
        primaries: decoderConfig.colorSpace?.primaries,
        transfer: decoderConfig.colorSpace?.transfer,
        matrix: decoderConfig.colorSpace?.matrix,
        fullRange: decoderConfig.colorSpace?.fullRange
      };
    }
    async canBeTransparent() {
      return this.internalTrack.info.codec === "prores" && (this.internalTrack.info.proresFormat === "ap4h" || this.internalTrack.info.proresFormat === "ap4x");
    }
    async getDecoderConfig() {
      if (!this.internalTrack.info.codec) {
        return null;
      }
      return this.decoderConfigPromise ??= (async () => {
        if (this.internalTrack.info.codec === "avc" && !this.internalTrack.info.codecDescription) {
          const firstPacket = await this.getFirstPacket({});
          this.internalTrack.info.avcCodecInfo = firstPacket && extractAvcDecoderConfigurationRecord(firstPacket.data);
        } else if (this.internalTrack.info.codec === "hevc" && !this.internalTrack.info.codecDescription) {
          const firstPacket = await this.getFirstPacket({});
          this.internalTrack.info.hevcCodecInfo = firstPacket && extractHevcDecoderConfigurationRecord(firstPacket.data);
        } else if (this.internalTrack.info.codec === "vp9" && (!this.internalTrack.info.vp9CodecInfo || !vp9CodecInfoHasColorInfo(this.internalTrack.info.vp9CodecInfo))) {
          const firstPacket = await this.getFirstPacket({});
          const packetInfo = firstPacket && extractVp9CodecInfoFromPacket(firstPacket.data);
          if (packetInfo) {
            this.internalTrack.info.vp9CodecInfo = {
              ...this.internalTrack.info.vp9CodecInfo ?? packetInfo,
              videoFullRangeFlag: packetInfo.videoFullRangeFlag,
              colourPrimaries: packetInfo.colourPrimaries,
              transferCharacteristics: packetInfo.transferCharacteristics,
              matrixCoefficients: packetInfo.matrixCoefficients
            };
          }
        } else if (this.internalTrack.info.codec === "av1" && (!this.internalTrack.info.av1CodecInfo || !av1CodecInfoHasColorInfo(this.internalTrack.info.av1CodecInfo))) {
          const firstPacket = await this.getFirstPacket({});
          const packetInfo = firstPacket && extractAv1CodecInfoFromPacket(firstPacket.data);
          if (packetInfo) {
            this.internalTrack.info.av1CodecInfo = packetInfo;
          }
        } else if (this.internalTrack.info.codec === "prores" && !this.internalTrack.info.proresCodecInfo) {
          const firstPacket = await this.getFirstPacket({});
          this.internalTrack.info.proresCodecInfo = firstPacket && extractProresCodecInfoFromPacket(firstPacket.data);
        }
        if (!colorSpaceIsComplete(this.internalTrack.info.colorSpace)) {
          const colorSpace = extractColorSpace(this.internalTrack.info);
          this.internalTrack.info.colorSpace.primaries ??= colorSpace.primaries;
          this.internalTrack.info.colorSpace.transfer ??= colorSpace.transfer;
          this.internalTrack.info.colorSpace.matrix ??= colorSpace.matrix;
          this.internalTrack.info.colorSpace.fullRange ??= colorSpace.fullRange;
        }
        const config = {
          codec: extractVideoCodecString(this.internalTrack.info),
          codedWidth: this.internalTrack.info.width,
          codedHeight: this.internalTrack.info.height,
          description: this.internalTrack.info.codecDescription ?? void 0,
          colorSpace: this.internalTrack.info.colorSpace
        };
        if (this.internalTrack.info.width !== this.internalTrack.info.squarePixelWidth || this.internalTrack.info.height !== this.internalTrack.info.squarePixelHeight) {
          config.displayAspectWidth = this.internalTrack.info.squarePixelWidth;
          config.displayAspectHeight = this.internalTrack.info.squarePixelHeight;
        }
        return config;
      })();
    }
  };
  var IsobmffAudioTrackBacking = class extends IsobmffTrackBacking {
    constructor(internalTrack) {
      super(internalTrack);
      this.decoderConfigPromise = null;
    }
    getType() {
      return "audio";
    }
    getCodec() {
      return this.internalTrack.info.codec;
    }
    getNumberOfChannels() {
      return this.internalTrack.info.numberOfChannels;
    }
    getSampleRate() {
      return this.internalTrack.info.sampleRate;
    }
    async getDecoderConfig() {
      if (!this.internalTrack.info.codec) {
        return null;
      }
      return this.decoderConfigPromise ??= (async () => {
        if (this.internalTrack.info.codec === "dts" && !this.internalTrack.info.dtsFormat) {
          const firstPacket = await this.getFirstPacket({});
          this.internalTrack.info.dtsFormat = firstPacket && extractDtsFourCcFromPacket(firstPacket.data);
        }
        return {
          codec: extractAudioCodecString(this.internalTrack.info),
          numberOfChannels: this.internalTrack.info.numberOfChannels,
          sampleRate: this.internalTrack.info.sampleRate,
          description: this.internalTrack.info.codecDescription ?? void 0
        };
      })();
    }
  };
  var getSampleIndexForTimestamp = (sampleTable, timescaleUnits, sampleCount) => {
    if (sampleTable.sortedCompositionTimeOffsets) {
      return performPresentationTimeLookup(sampleTable, timescaleUnits, false, sampleCount);
    } else {
      const index = binarySearchLessOrEqual(sampleTable.sampleTimingEntries, timescaleUnits, (x) => x.startDecodeTimestamp);
      if (index === -1) {
        return -1;
      }
      const entry = sampleTable.sampleTimingEntries[index];
      const sampleIndex = entry.delta === 0 ? entry.startIndex + entry.count - 1 : entry.startIndex + Math.min(Math.floor((timescaleUnits - entry.startDecodeTimestamp) / entry.delta), entry.count - 1);
      return Math.min(sampleIndex, sampleCount - 1);
    }
  };
  var getKeyframeSampleIndexForTimestamp = (sampleTable, timescaleUnits, sampleCount) => {
    if (!sampleTable.keySampleIndices) {
      return getSampleIndexForTimestamp(sampleTable, timescaleUnits, sampleCount);
    }
    if (sampleTable.sortedCompositionTimeOffsets) {
      return performPresentationTimeLookup(sampleTable, timescaleUnits, true, sampleCount);
    } else {
      const sampleIndex = getSampleIndexForTimestamp(sampleTable, timescaleUnits, sampleCount);
      const index = binarySearchLessOrEqual(sampleTable.keySampleIndices, sampleIndex, (x) => x);
      return sampleTable.keySampleIndices[index] ?? -1;
    }
  };
  var getInFileSampleCount = (sampleTable, fileSize) => {
    let low = 0;
    let high = sampleTable.sampleCount;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      const sampleInfo = getSampleInfo(sampleTable, mid);
      assert(sampleInfo);
      if (sampleInfo.sampleOffset + sampleInfo.sampleSize <= fileSize) {
        low = mid + 1;
      } else {
        high = mid;
      }
    }
    return low;
  };
  var getSampleInfo = (sampleTable, sampleIndex) => {
    if (sampleIndex >= sampleTable.sampleCount) {
      return null;
    }
    const timingEntryIndex = binarySearchLessOrEqual(sampleTable.sampleTimingEntries, sampleIndex, (x) => x.startIndex);
    const timingEntry = sampleTable.sampleTimingEntries[timingEntryIndex];
    const decodeTimestamp = timingEntry.startDecodeTimestamp + (sampleIndex - timingEntry.startIndex) * timingEntry.delta;
    let presentationTimestamp = decodeTimestamp;
    const offsetEntryIndex = binarySearchLessOrEqual(sampleTable.sampleCompositionTimeOffsets, sampleIndex, (x) => x.startIndex);
    const offsetEntry = sampleTable.sampleCompositionTimeOffsets[offsetEntryIndex];
    if (offsetEntry && sampleIndex - offsetEntry.startIndex < offsetEntry.count) {
      presentationTimestamp += offsetEntry.offset;
    }
    const sampleSize = sampleTable.sampleSizes[Math.min(sampleIndex, sampleTable.sampleSizes.length - 1)];
    const chunkEntryIndex = binarySearchLessOrEqual(sampleTable.sampleToChunk, sampleIndex, (x) => x.startSampleIndex);
    const chunkEntry = sampleTable.sampleToChunk[chunkEntryIndex];
    const chunkIndex = chunkEntry.startChunkIndex + Math.floor((sampleIndex - chunkEntry.startSampleIndex) / chunkEntry.samplesPerChunk);
    const chunkOffset = sampleTable.chunkOffsets[chunkIndex];
    const startSampleIndexOfChunk = chunkEntry.startSampleIndex + (chunkIndex - chunkEntry.startChunkIndex) * chunkEntry.samplesPerChunk;
    let sampleOffset = chunkOffset;
    if (sampleTable.sampleSizes.length === 1) {
      sampleOffset += sampleSize * (sampleIndex - startSampleIndexOfChunk);
    } else {
      sampleOffset += sampleTable.cumulativeSampleSizes[sampleIndex] - sampleTable.cumulativeSampleSizes[startSampleIndexOfChunk];
    }
    let duration = timingEntry.delta;
    if (sampleTable.sortedCompositionTimeOffsets) {
      const nextPresentationTimestamp = getNextPresentationTimestamp(sampleTable, sampleIndex, presentationTimestamp);
      if (nextPresentationTimestamp !== null) {
        duration = nextPresentationTimestamp - presentationTimestamp;
      }
    }
    return {
      presentationTimestamp,
      duration,
      sampleOffset,
      sampleSize,
      chunkOffset,
      isKeyFrame: sampleTable.keySampleIndices ? binarySearchExact(sampleTable.keySampleIndices, sampleIndex, (x) => x) !== -1 : true
    };
  };
  var performPresentationTimeLookup = (sampleTable, timestamp, keyFramesOnly, sampleCount) => {
    const entries = sampleTable.sortedCompositionTimeOffsets;
    let bestSampleIndex = -1;
    let bestTimestamp = -Infinity;
    const startIndex = binarySearchLessOrEqual(entries, timestamp, (x) => x.startTimestamp);
    for (let i = startIndex; i >= 0; i--) {
      const entry = entries[i];
      if (entry.maxLastTimestamp < bestTimestamp) {
        break;
      }
      let sampleIndex = Math.min(entry.lastTimestamp <= timestamp ? entry.startIndex + entry.count - 1 : findFirstSampleInEntry(sampleTable, entry, (_, otherTimestamp) => otherTimestamp > timestamp) - 1, sampleCount - 1);
      if (keyFramesOnly) {
        const keySampleIndex = binarySearchLessOrEqual(sampleTable.keySampleIndices, sampleIndex, (x) => x);
        sampleIndex = sampleTable.keySampleIndices[keySampleIndex] ?? -1;
      }
      if (sampleIndex < entry.startIndex) {
        continue;
      }
      const presentationTimestamp = getDecodeTimestamp(sampleTable, sampleIndex) + entry.offset;
      if (presentationTimestamp > bestTimestamp || presentationTimestamp === bestTimestamp && sampleIndex > bestSampleIndex) {
        bestSampleIndex = sampleIndex;
        bestTimestamp = presentationTimestamp;
      }
    }
    return bestSampleIndex;
  };
  var getNextPresentationTimestamp = (sampleTable, sampleIndex, presentationTimestamp) => {
    const entries = sampleTable.sortedCompositionTimeOffsets;
    const lastStartedEntryIndex = binarySearchLessOrEqual(entries, presentationTimestamp, (x) => x.startTimestamp);
    let nextTimestamp = entries[lastStartedEntryIndex + 1]?.startTimestamp ?? null;
    for (let i = lastStartedEntryIndex; i >= 0; i--) {
      const entry = entries[i];
      if (entry.maxLastTimestamp < presentationTimestamp) {
        break;
      }
      const nextSampleIndex = findFirstSampleInEntry(sampleTable, entry, (otherSampleIndex, otherTimestamp) => otherTimestamp > presentationTimestamp || otherTimestamp === presentationTimestamp && otherSampleIndex > sampleIndex);
      if (nextSampleIndex === entry.startIndex + entry.count) {
        continue;
      }
      const timestamp = getDecodeTimestamp(sampleTable, nextSampleIndex) + entry.offset;
      if (nextTimestamp === null || timestamp < nextTimestamp) {
        nextTimestamp = timestamp;
      }
    }
    return nextTimestamp;
  };
  var findFirstSampleInEntry = (sampleTable, entry, predicate) => {
    let low = entry.startIndex;
    let high = entry.startIndex + entry.count;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      if (predicate(mid, getDecodeTimestamp(sampleTable, mid) + entry.offset)) {
        high = mid;
      } else {
        low = mid + 1;
      }
    }
    return low;
  };
  var getDecodeTimestamp = (sampleTable, sampleIndex) => {
    const timingEntryIndex = binarySearchLessOrEqual(sampleTable.sampleTimingEntries, sampleIndex, (x) => x.startIndex);
    const timingEntry = sampleTable.sampleTimingEntries[timingEntryIndex];
    return timingEntry.startDecodeTimestamp + (sampleIndex - timingEntry.startIndex) * timingEntry.delta;
  };
  var getNextKeyframeIndexForSample = (sampleTable, sampleIndex) => {
    if (!sampleTable.keySampleIndices) {
      return sampleIndex + 1;
    }
    const index = binarySearchLessOrEqual(sampleTable.keySampleIndices, sampleIndex, (x) => x);
    return sampleTable.keySampleIndices[index + 1] ?? -1;
  };
  var offsetFragmentTrackDataByTimestamp = (trackData, timestamp) => {
    trackData.startTimestamp += timestamp;
    trackData.endTimestamp += timestamp;
    trackData.endDecodeTimestamp += timestamp;
    for (const sample of trackData.samples) {
      sample.presentationTimestamp += timestamp;
    }
    for (const entry of trackData.presentationTimestamps) {
      entry.presentationTimestamp += timestamp;
    }
  };
  var readMatrix = (slice) => {
    return [
      readFixed_16_16(slice),
      readFixed_16_16(slice),
      readFixed_2_30(slice),
      readFixed_16_16(slice),
      readFixed_16_16(slice),
      readFixed_2_30(slice),
      readFixed_16_16(slice),
      readFixed_16_16(slice),
      readFixed_2_30(slice)
    ];
  };
  var applySpsPixelAspectRatio = (track, pixelAspectRatio) => {
    const info = track.info;
    if (info.type !== "video") {
      return;
    }
    const { num, den } = pixelAspectRatio;
    if (!(num > 0 && den > 0) || num === den) {
      return;
    }
    if (num > den) {
      info.squarePixelWidth = Math.round(info.width * num / den);
      info.squarePixelHeight = info.height;
    } else {
      info.squarePixelWidth = info.width;
      info.squarePixelHeight = Math.round(info.height * den / num);
    }
  };
  var capEntryCounts = (entries, sampleCount) => {
    while (entries.length > 0 && last(entries).startIndex >= sampleCount) {
      entries.pop();
    }
    const lastEntry = last(entries);
    if (lastEntry) {
      lastEntry.count = Math.min(lastEntry.count, sampleCount - lastEntry.startIndex);
    }
  };
  var getOrCreateEncryptionAuxInfo = (track, fragmentTrackState) => {
    if (fragmentTrackState) {
      return fragmentTrackState.encryptionAuxInfo ??= {
        defaultSampleInfoSize: 0,
        sampleSizes: null,
        sampleCount: 0,
        offset: null,
        resolved: null
      };
    } else {
      return track.encryptionAuxInfo ??= {
        defaultSampleInfoSize: 0,
        sampleSizes: null,
        sampleCount: 0,
        offset: null,
        resolved: null
      };
    }
  };
  var resolveEncryptionAuxInfo = async (reader, encryptionInfo, aux) => {
    if (aux.resolved) {
      return aux.resolved;
    }
    if (aux.offset === null || aux.sampleCount === 0) {
      throw new Error("Incomplete saiz/saio info; cannot resolve encryption data.");
    }
    let totalSize = 0;
    if (aux.defaultSampleInfoSize > 0) {
      totalSize = aux.defaultSampleInfoSize * aux.sampleCount;
    } else {
      assert(aux.sampleSizes);
      for (let i = 0; i < aux.sampleCount; i++) {
        totalSize += aux.sampleSizes[i];
      }
    }
    let slice = reader.requestSlice(aux.offset, totalSize);
    if (isThenable(slice))
      slice = await slice;
    if (!slice) {
      throw new Error("Failed to read auxiliary encryption info.");
    }
    const ivSize = encryptionInfo.defaultPerSampleIvSize;
    if (ivSize === null) {
      throw new Error("Invalid file: encrypted track is missing its tenc box.");
    }
    const entries = [];
    for (let i = 0; i < aux.sampleCount; i++) {
      const entrySize = aux.defaultSampleInfoSize > 0 ? aux.defaultSampleInfoSize : aux.sampleSizes[i];
      const iv = new Uint8Array(16);
      if (ivSize > 0) {
        iv.set(readBytes(slice, ivSize), 0);
      } else if (encryptionInfo.defaultConstantIv) {
        iv.set(encryptionInfo.defaultConstantIv, 0);
      } else {
        throw new Error("Invalid file: encrypted sample has no IV.");
      }
      let subsamples = null;
      if (entrySize > ivSize) {
        const subsampleCount = readU16Be(slice);
        subsamples = [];
        for (let j = 0; j < subsampleCount; j++) {
          const clearLen = readU16Be(slice);
          const protectedLen = readU32Be(slice);
          subsamples.push({ clearLen, protectedLen });
        }
      }
      entries.push({ iv, subsamples });
    }
    aux.resolved = entries;
    return entries;
  };
  var getDefaultSampleEncryption = (encryptionInfo) => {
    if (!encryptionInfo.defaultConstantIv) {
      return null;
    }
    return {
      iv: encryptionInfo.defaultConstantIv,
      subsamples: null
    };
  };
  var decryptSample = async (track, sampleEncryption, data, fragment) => {
    assert(track.encryptionInfo);
    const encryptionInfo = track.encryptionInfo;
    if (encryptionInfo.defaultKid === null) {
      throw new Error("Invalid file: encrypted track is missing its tenc box.");
    }
    const keyId = encryptionInfo.defaultKid;
    let keyBytes;
    const cacheEntry = track.demuxer.decryptionKeyCache.get(keyId);
    if (cacheEntry) {
      keyBytes = await cacheEntry;
    } else {
      if (!track.demuxer.input._formatOptions.isobmff?.resolveKeyId) {
        throw new Error("Encrypted media samples encountered. To decrypt them, please provide a callback for InputOptions.formatOptions.isobmff.resolveKeyId.");
      }
      const promise = (async () => {
        let psshBoxes = track.demuxer.psshBoxes;
        if (fragment) {
          psshBoxes = [
            ...psshBoxes,
            ...fragment.psshBoxes
          ].filter((x) => x.keyIds === null || x.keyIds.includes(keyId));
          for (let i = 0; i < psshBoxes.length - 1; i++) {
            for (let j = i + 1; j < psshBoxes.length; j++) {
              if (psshBoxesAreEqual(psshBoxes[i], psshBoxes[j])) {
                psshBoxes.splice(j, 1);
                j--;
              }
            }
          }
        }
        const keyResult = await track.demuxer.input._formatOptions.isobmff.resolveKeyId({ keyId, psshBoxes });
        if (!(typeof keyResult === "string" && keyResult.length === 32 && HEX_STRING_REGEX.test(keyResult) || keyResult instanceof Uint8Array && keyResult.byteLength === 16)) {
          throw new TypeError("resolveKeyId must return a 32-character hex string or a 16-byte Uint8Array containing the decryption key.");
        }
        return keyResult instanceof Uint8Array ? keyResult : hexStringToBytes(keyResult);
      })();
      track.demuxer.decryptionKeyCache.set(keyId, promise);
      keyBytes = await promise;
    }
    if (encryptionInfo.scheme === "cenc" || encryptionInfo.scheme === "cens") {
      return decryptCtr(keyBytes, encryptionInfo, sampleEncryption, data);
    } else {
      return decryptCbcs(keyBytes, encryptionInfo, sampleEncryption, data);
    }
  };
  var decryptCtr = async (key, encryptionInfo, sampleEncryption, data) => {
    const counter = new Uint8Array(16);
    counter.set(sampleEncryption.iv, 0);
    const cryptoKey = await crypto.subtle.importKey("raw", key, { name: "AES-CTR" }, false, ["decrypt"]);
    const cryptApply = async (input) => {
      const plaintext = await crypto.subtle.decrypt({ name: "AES-CTR", counter, length: 64 }, cryptoKey, input);
      return new Uint8Array(plaintext);
    };
    if (!sampleEncryption.subsamples) {
      return cryptApply(data);
    }
    assert(encryptionInfo.defaultCryptByteBlock !== null && encryptionInfo.defaultSkipByteBlock !== null);
    const cryptRanges = collectCryptRanges(sampleEncryption.subsamples, encryptionInfo.defaultCryptByteBlock, encryptionInfo.defaultSkipByteBlock, data.length);
    let totalCryptLen = 0;
    for (const range of cryptRanges) {
      for (const seg of range.perSubsample) {
        totalCryptLen += seg.length;
      }
    }
    const cryptBuffer = new Uint8Array(totalCryptLen);
    let writePos = 0;
    for (const range of cryptRanges) {
      for (const seg of range.perSubsample) {
        cryptBuffer.set(data.subarray(seg.offset, seg.offset + seg.length), writePos);
        writePos += seg.length;
      }
    }
    const plain = await cryptApply(cryptBuffer);
    const output = new Uint8Array(data);
    let readPos = 0;
    for (const range of cryptRanges) {
      for (const seg of range.perSubsample) {
        output.set(plain.subarray(readPos, readPos + seg.length), seg.offset);
        readPos += seg.length;
      }
    }
    return output;
  };
  var decryptCbcs = (key, encryptionInfo, sampleEncryption, data) => {
    const ctx = new Aes128CbcContext();
    ctx.init({ key, iv: sampleEncryption.iv });
    const cryptByteBlock = encryptionInfo.defaultCryptByteBlock;
    const skipByteBlock = encryptionInfo.defaultSkipByteBlock;
    assert(cryptByteBlock !== null && skipByteBlock !== null);
    if (!sampleEncryption.subsamples) {
      const output2 = new Uint8Array(data);
      const numBlocks = Math.floor(data.length / 16);
      for (let b = 0; b < numBlocks; b++) {
        const off = b * 16;
        ctx.in.set(data.subarray(off, off + 16));
        ctx.decrypt();
        output2.set(ctx.out, off);
      }
      return output2;
    }
    if (cryptByteBlock === 0 && skipByteBlock === 0) {
      throw new Error("cbcs with subsamples requires pattern encryption.");
    }
    const output = new Uint8Array(data);
    const cryptRanges = collectCryptRanges(sampleEncryption.subsamples, cryptByteBlock, skipByteBlock, data.length);
    const ivView = new DataView(sampleEncryption.iv.buffer, sampleEncryption.iv.byteOffset, 16);
    for (const range of cryptRanges) {
      ctx.iv[0] = ivView.getUint32(0, false);
      ctx.iv[1] = ivView.getUint32(4, false);
      ctx.iv[2] = ivView.getUint32(8, false);
      ctx.iv[3] = ivView.getUint32(12, false);
      for (const seg of range.perSubsample) {
        const numBlocks = seg.length / 16;
        for (let b = 0; b < numBlocks; b++) {
          const offset = seg.offset + b * 16;
          ctx.in.set(data.subarray(offset, offset + 16));
          ctx.decrypt();
          output.set(ctx.out, offset);
        }
      }
    }
    return output;
  };
  var collectCryptRanges = (subsamples, cryptByteBlock, skipByteBlock, dataLength) => {
    const ranges = [];
    const hasPattern = cryptByteBlock !== 0 || skipByteBlock !== 0;
    let cursor = 0;
    for (const subsample of subsamples) {
      if (cursor + subsample.clearLen + subsample.protectedLen > dataLength) {
        throw new Error("Invalid encryption info: subsamples exceed the sample size.");
      }
      cursor += subsample.clearLen;
      const perSubsample = [];
      if (!hasPattern) {
        if (subsample.protectedLen > 0) {
          perSubsample.push({ offset: cursor, length: subsample.protectedLen });
        }
        cursor += subsample.protectedLen;
      } else {
        let remaining = subsample.protectedLen;
        let pos = cursor;
        while (remaining > 0) {
          if (remaining < 16 * cryptByteBlock) {
            break;
          }
          const cryptBytes = 16 * cryptByteBlock;
          perSubsample.push({ offset: pos, length: cryptBytes });
          pos += cryptBytes;
          remaining -= cryptBytes;
          const skipBytes = Math.min(16 * skipByteBlock, remaining);
          pos += skipBytes;
          remaining -= skipBytes;
        }
        cursor += subsample.protectedLen;
      }
      ranges.push({ perSubsample });
    }
    return ranges;
  };

  // node_modules/mediabunny/dist/modules/src/matroska/ebml.js
  var EBMLFloat32 = class {
    constructor(value) {
      this.value = value;
    }
  };
  var EBMLFloat64 = class {
    constructor(value) {
      this.value = value;
    }
  };
  var EBMLSignedInt = class {
    constructor(value) {
      this.value = value;
    }
  };
  var EBMLUnicodeString = class {
    constructor(value) {
      this.value = value;
    }
  };
  var EBMLId;
  (function(EBMLId2) {
    EBMLId2[EBMLId2["EBML"] = 440786851] = "EBML";
    EBMLId2[EBMLId2["EBMLVersion"] = 17030] = "EBMLVersion";
    EBMLId2[EBMLId2["EBMLReadVersion"] = 17143] = "EBMLReadVersion";
    EBMLId2[EBMLId2["EBMLMaxIDLength"] = 17138] = "EBMLMaxIDLength";
    EBMLId2[EBMLId2["EBMLMaxSizeLength"] = 17139] = "EBMLMaxSizeLength";
    EBMLId2[EBMLId2["DocType"] = 17026] = "DocType";
    EBMLId2[EBMLId2["DocTypeVersion"] = 17031] = "DocTypeVersion";
    EBMLId2[EBMLId2["DocTypeReadVersion"] = 17029] = "DocTypeReadVersion";
    EBMLId2[EBMLId2["Void"] = 236] = "Void";
    EBMLId2[EBMLId2["Segment"] = 408125543] = "Segment";
    EBMLId2[EBMLId2["SeekHead"] = 290298740] = "SeekHead";
    EBMLId2[EBMLId2["Seek"] = 19899] = "Seek";
    EBMLId2[EBMLId2["SeekID"] = 21419] = "SeekID";
    EBMLId2[EBMLId2["SeekPosition"] = 21420] = "SeekPosition";
    EBMLId2[EBMLId2["Duration"] = 17545] = "Duration";
    EBMLId2[EBMLId2["Info"] = 357149030] = "Info";
    EBMLId2[EBMLId2["TimestampScale"] = 2807729] = "TimestampScale";
    EBMLId2[EBMLId2["DateUTC"] = 17505] = "DateUTC";
    EBMLId2[EBMLId2["Title"] = 31657] = "Title";
    EBMLId2[EBMLId2["MuxingApp"] = 19840] = "MuxingApp";
    EBMLId2[EBMLId2["WritingApp"] = 22337] = "WritingApp";
    EBMLId2[EBMLId2["Tracks"] = 374648427] = "Tracks";
    EBMLId2[EBMLId2["TrackEntry"] = 174] = "TrackEntry";
    EBMLId2[EBMLId2["TrackNumber"] = 215] = "TrackNumber";
    EBMLId2[EBMLId2["TrackUID"] = 29637] = "TrackUID";
    EBMLId2[EBMLId2["TrackType"] = 131] = "TrackType";
    EBMLId2[EBMLId2["FlagEnabled"] = 185] = "FlagEnabled";
    EBMLId2[EBMLId2["FlagDefault"] = 136] = "FlagDefault";
    EBMLId2[EBMLId2["FlagForced"] = 21930] = "FlagForced";
    EBMLId2[EBMLId2["FlagOriginal"] = 21934] = "FlagOriginal";
    EBMLId2[EBMLId2["FlagHearingImpaired"] = 21931] = "FlagHearingImpaired";
    EBMLId2[EBMLId2["FlagVisualImpaired"] = 21932] = "FlagVisualImpaired";
    EBMLId2[EBMLId2["FlagCommentary"] = 21935] = "FlagCommentary";
    EBMLId2[EBMLId2["FlagLacing"] = 156] = "FlagLacing";
    EBMLId2[EBMLId2["MaxBlockAdditionID"] = 21998] = "MaxBlockAdditionID";
    EBMLId2[EBMLId2["Name"] = 21358] = "Name";
    EBMLId2[EBMLId2["Language"] = 2274716] = "Language";
    EBMLId2[EBMLId2["LanguageBCP47"] = 2274717] = "LanguageBCP47";
    EBMLId2[EBMLId2["CodecID"] = 134] = "CodecID";
    EBMLId2[EBMLId2["CodecPrivate"] = 25506] = "CodecPrivate";
    EBMLId2[EBMLId2["CodecDelay"] = 22186] = "CodecDelay";
    EBMLId2[EBMLId2["SeekPreRoll"] = 22203] = "SeekPreRoll";
    EBMLId2[EBMLId2["DefaultDuration"] = 2352003] = "DefaultDuration";
    EBMLId2[EBMLId2["Video"] = 224] = "Video";
    EBMLId2[EBMLId2["PixelWidth"] = 176] = "PixelWidth";
    EBMLId2[EBMLId2["PixelHeight"] = 186] = "PixelHeight";
    EBMLId2[EBMLId2["DisplayWidth"] = 21680] = "DisplayWidth";
    EBMLId2[EBMLId2["DisplayHeight"] = 21690] = "DisplayHeight";
    EBMLId2[EBMLId2["DisplayUnit"] = 21682] = "DisplayUnit";
    EBMLId2[EBMLId2["StereoMode"] = 21432] = "StereoMode";
    EBMLId2[EBMLId2["AlphaMode"] = 21440] = "AlphaMode";
    EBMLId2[EBMLId2["Audio"] = 225] = "Audio";
    EBMLId2[EBMLId2["SamplingFrequency"] = 181] = "SamplingFrequency";
    EBMLId2[EBMLId2["OutputSamplingFrequency"] = 30901] = "OutputSamplingFrequency";
    EBMLId2[EBMLId2["Channels"] = 159] = "Channels";
    EBMLId2[EBMLId2["BitDepth"] = 25188] = "BitDepth";
    EBMLId2[EBMLId2["SimpleBlock"] = 163] = "SimpleBlock";
    EBMLId2[EBMLId2["BlockGroup"] = 160] = "BlockGroup";
    EBMLId2[EBMLId2["Block"] = 161] = "Block";
    EBMLId2[EBMLId2["BlockAdditions"] = 30113] = "BlockAdditions";
    EBMLId2[EBMLId2["BlockMore"] = 166] = "BlockMore";
    EBMLId2[EBMLId2["BlockAdditional"] = 165] = "BlockAdditional";
    EBMLId2[EBMLId2["BlockAddID"] = 238] = "BlockAddID";
    EBMLId2[EBMLId2["BlockDuration"] = 155] = "BlockDuration";
    EBMLId2[EBMLId2["ReferenceBlock"] = 251] = "ReferenceBlock";
    EBMLId2[EBMLId2["Cluster"] = 524531317] = "Cluster";
    EBMLId2[EBMLId2["Timestamp"] = 231] = "Timestamp";
    EBMLId2[EBMLId2["Cues"] = 475249515] = "Cues";
    EBMLId2[EBMLId2["CuePoint"] = 187] = "CuePoint";
    EBMLId2[EBMLId2["CueTime"] = 179] = "CueTime";
    EBMLId2[EBMLId2["CueTrackPositions"] = 183] = "CueTrackPositions";
    EBMLId2[EBMLId2["CueTrack"] = 247] = "CueTrack";
    EBMLId2[EBMLId2["CueClusterPosition"] = 241] = "CueClusterPosition";
    EBMLId2[EBMLId2["CueRelativePosition"] = 240] = "CueRelativePosition";
    EBMLId2[EBMLId2["Colour"] = 21936] = "Colour";
    EBMLId2[EBMLId2["MatrixCoefficients"] = 21937] = "MatrixCoefficients";
    EBMLId2[EBMLId2["TransferCharacteristics"] = 21946] = "TransferCharacteristics";
    EBMLId2[EBMLId2["Primaries"] = 21947] = "Primaries";
    EBMLId2[EBMLId2["Range"] = 21945] = "Range";
    EBMLId2[EBMLId2["Projection"] = 30320] = "Projection";
    EBMLId2[EBMLId2["ProjectionType"] = 30321] = "ProjectionType";
    EBMLId2[EBMLId2["ProjectionPoseYaw"] = 30323] = "ProjectionPoseYaw";
    EBMLId2[EBMLId2["ProjectionPosePitch"] = 30324] = "ProjectionPosePitch";
    EBMLId2[EBMLId2["ProjectionPoseRoll"] = 30325] = "ProjectionPoseRoll";
    EBMLId2[EBMLId2["Attachments"] = 423732329] = "Attachments";
    EBMLId2[EBMLId2["AttachedFile"] = 24999] = "AttachedFile";
    EBMLId2[EBMLId2["FileDescription"] = 18046] = "FileDescription";
    EBMLId2[EBMLId2["FileName"] = 18030] = "FileName";
    EBMLId2[EBMLId2["FileMediaType"] = 18016] = "FileMediaType";
    EBMLId2[EBMLId2["FileData"] = 18012] = "FileData";
    EBMLId2[EBMLId2["FileUID"] = 18094] = "FileUID";
    EBMLId2[EBMLId2["Chapters"] = 272869232] = "Chapters";
    EBMLId2[EBMLId2["Tags"] = 307544935] = "Tags";
    EBMLId2[EBMLId2["Tag"] = 29555] = "Tag";
    EBMLId2[EBMLId2["Targets"] = 25536] = "Targets";
    EBMLId2[EBMLId2["TargetTypeValue"] = 26826] = "TargetTypeValue";
    EBMLId2[EBMLId2["TargetType"] = 25546] = "TargetType";
    EBMLId2[EBMLId2["TagTrackUID"] = 25541] = "TagTrackUID";
    EBMLId2[EBMLId2["TagEditionUID"] = 25545] = "TagEditionUID";
    EBMLId2[EBMLId2["TagChapterUID"] = 25540] = "TagChapterUID";
    EBMLId2[EBMLId2["TagAttachmentUID"] = 25542] = "TagAttachmentUID";
    EBMLId2[EBMLId2["SimpleTag"] = 26568] = "SimpleTag";
    EBMLId2[EBMLId2["TagName"] = 17827] = "TagName";
    EBMLId2[EBMLId2["TagLanguage"] = 17530] = "TagLanguage";
    EBMLId2[EBMLId2["TagString"] = 17543] = "TagString";
    EBMLId2[EBMLId2["TagBinary"] = 17541] = "TagBinary";
    EBMLId2[EBMLId2["ContentEncodings"] = 28032] = "ContentEncodings";
    EBMLId2[EBMLId2["ContentEncoding"] = 25152] = "ContentEncoding";
    EBMLId2[EBMLId2["ContentEncodingOrder"] = 20529] = "ContentEncodingOrder";
    EBMLId2[EBMLId2["ContentEncodingScope"] = 20530] = "ContentEncodingScope";
    EBMLId2[EBMLId2["ContentCompression"] = 20532] = "ContentCompression";
    EBMLId2[EBMLId2["ContentCompAlgo"] = 16980] = "ContentCompAlgo";
    EBMLId2[EBMLId2["ContentCompSettings"] = 16981] = "ContentCompSettings";
    EBMLId2[EBMLId2["ContentEncryption"] = 20533] = "ContentEncryption";
  })(EBMLId || (EBMLId = {}));
  var LEVEL_0_EBML_IDS = [
    EBMLId.EBML,
    EBMLId.Segment
  ];
  var LEVEL_1_EBML_IDS = [
    EBMLId.SeekHead,
    EBMLId.Info,
    EBMLId.Cluster,
    EBMLId.Tracks,
    EBMLId.Cues,
    EBMLId.Attachments,
    EBMLId.Chapters,
    EBMLId.Tags
  ];
  var LEVEL_0_AND_1_EBML_IDS = [
    ...LEVEL_0_EBML_IDS,
    ...LEVEL_1_EBML_IDS
  ];
  var measureUnsignedInt = (value) => {
    if (value < 1 << 8) {
      return 1;
    } else if (value < 1 << 16) {
      return 2;
    } else if (value < 1 << 24) {
      return 3;
    } else if (value < 2 ** 32) {
      return 4;
    } else if (value < 2 ** 40) {
      return 5;
    } else {
      return 6;
    }
  };
  var measureUnsignedBigInt = (value) => {
    if (value < 1n << 8n) {
      return 1;
    } else if (value < 1n << 16n) {
      return 2;
    } else if (value < 1n << 24n) {
      return 3;
    } else if (value < 1n << 32n) {
      return 4;
    } else if (value < 1n << 40n) {
      return 5;
    } else if (value < 1n << 48n) {
      return 6;
    } else if (value < 1n << 56n) {
      return 7;
    } else {
      return 8;
    }
  };
  var measureSignedInt = (value) => {
    if (value >= -(1 << 6) && value < 1 << 6) {
      return 1;
    } else if (value >= -(1 << 13) && value < 1 << 13) {
      return 2;
    } else if (value >= -(1 << 20) && value < 1 << 20) {
      return 3;
    } else if (value >= -(1 << 27) && value < 1 << 27) {
      return 4;
    } else if (value >= -(2 ** 34) && value < 2 ** 34) {
      return 5;
    } else {
      return 6;
    }
  };
  var measureVarInt = (value) => {
    if (value < (1 << 7) - 1) {
      return 1;
    } else if (value < (1 << 14) - 1) {
      return 2;
    } else if (value < (1 << 21) - 1) {
      return 3;
    } else if (value < (1 << 28) - 1) {
      return 4;
    } else if (value < 2 ** 35 - 1) {
      return 5;
    } else if (value < 2 ** 42 - 1) {
      return 6;
    } else {
      throw new Error("EBML varint size not supported " + value);
    }
  };
  var EBMLWriter = class {
    constructor(writer) {
      this.writer = writer;
      this.helper = new Uint8Array(8);
      this.helperView = new DataView(this.helper.buffer);
      this.offsets = /* @__PURE__ */ new WeakMap();
      this.dataOffsets = /* @__PURE__ */ new WeakMap();
    }
    writeByte(value) {
      this.helperView.setUint8(0, value);
      this.writer.write(this.helper.subarray(0, 1));
    }
    writeFloat32(value) {
      this.helperView.setFloat32(0, value, false);
      this.writer.write(this.helper.subarray(0, 4));
    }
    writeFloat64(value) {
      this.helperView.setFloat64(0, value, false);
      this.writer.write(this.helper);
    }
    writeUnsignedInt(value, width = measureUnsignedInt(value)) {
      let pos = 0;
      switch (width) {
        case 6:
          this.helperView.setUint8(pos++, value / 2 ** 40 | 0);
        // eslint-disable-next-line no-fallthrough
        case 5:
          this.helperView.setUint8(pos++, value / 2 ** 32 | 0);
        // eslint-disable-next-line no-fallthrough
        case 4:
          this.helperView.setUint8(pos++, value >> 24);
        // eslint-disable-next-line no-fallthrough
        case 3:
          this.helperView.setUint8(pos++, value >> 16);
        // eslint-disable-next-line no-fallthrough
        case 2:
          this.helperView.setUint8(pos++, value >> 8);
        // eslint-disable-next-line no-fallthrough
        case 1:
          this.helperView.setUint8(pos++, value);
          break;
        default:
          throw new Error("Bad unsigned int size " + width);
      }
      this.writer.write(this.helper.subarray(0, pos));
    }
    writeUnsignedBigInt(value, width = measureUnsignedBigInt(value)) {
      let pos = 0;
      for (let i = width - 1; i >= 0; i--) {
        this.helperView.setUint8(pos++, Number(value >> BigInt(i * 8) & 0xffn));
      }
      this.writer.write(this.helper.subarray(0, pos));
    }
    writeSignedInt(value, width = measureSignedInt(value)) {
      if (value < 0) {
        value += 2 ** (width * 8);
      }
      this.writeUnsignedInt(value, width);
    }
    writeVarInt(value, width = measureVarInt(value)) {
      if (value >= 2 ** (7 * width) - 1) {
        throw new Error(`EBML variable-size integer ${value} doesn't fit into ${width} bytes.`);
      }
      let pos = 0;
      switch (width) {
        case 1:
          this.helperView.setUint8(pos++, 1 << 7 | value);
          break;
        case 2:
          this.helperView.setUint8(pos++, 1 << 6 | value >> 8);
          this.helperView.setUint8(pos++, value);
          break;
        case 3:
          this.helperView.setUint8(pos++, 1 << 5 | value >> 16);
          this.helperView.setUint8(pos++, value >> 8);
          this.helperView.setUint8(pos++, value);
          break;
        case 4:
          this.helperView.setUint8(pos++, 1 << 4 | value >> 24);
          this.helperView.setUint8(pos++, value >> 16);
          this.helperView.setUint8(pos++, value >> 8);
          this.helperView.setUint8(pos++, value);
          break;
        case 5:
          this.helperView.setUint8(pos++, 1 << 3 | value / 2 ** 32 & 7);
          this.helperView.setUint8(pos++, value >> 24);
          this.helperView.setUint8(pos++, value >> 16);
          this.helperView.setUint8(pos++, value >> 8);
          this.helperView.setUint8(pos++, value);
          break;
        case 6:
          this.helperView.setUint8(pos++, 1 << 2 | value / 2 ** 40 & 3);
          this.helperView.setUint8(pos++, value / 2 ** 32 | 0);
          this.helperView.setUint8(pos++, value >> 24);
          this.helperView.setUint8(pos++, value >> 16);
          this.helperView.setUint8(pos++, value >> 8);
          this.helperView.setUint8(pos++, value);
          break;
        default:
          throw new Error("Bad EBML varint size " + width);
      }
      this.writer.write(this.helper.subarray(0, pos));
    }
    writeAsciiString(str) {
      this.writer.write(new Uint8Array(str.split("").map((x) => x.charCodeAt(0))));
    }
    writeEBML(data) {
      if (data === null)
        return;
      if (data instanceof Uint8Array) {
        this.writer.write(data);
      } else if (Array.isArray(data)) {
        for (const elem of data) {
          this.writeEBML(elem);
        }
      } else {
        this.offsets.set(data, this.writer.getPos());
        this.writeUnsignedInt(data.id);
        if (Array.isArray(data.data)) {
          if (data.size === void 0) {
            this.writeVarInt(measureEBML(data.data));
            this.dataOffsets.set(data, this.writer.getPos());
            this.writeEBML(data.data);
          } else {
            const sizePos = this.writer.getPos();
            const sizeSize = data.size === -1 ? 1 : data.size;
            if (data.size === -1) {
              this.writeByte(255);
            } else {
              this.writer.seek(this.writer.getPos() + sizeSize);
            }
            const startPos = this.writer.getPos();
            this.dataOffsets.set(data, startPos);
            this.writeEBML(data.data);
            if (data.size !== -1) {
              const size = this.writer.getPos() - startPos;
              const endPos = this.writer.getPos();
              this.writer.seek(sizePos);
              this.writeVarInt(size, sizeSize);
              this.writer.seek(endPos);
            }
          }
        } else if (typeof data.data === "number") {
          const size = data.size ?? measureUnsignedInt(data.data);
          this.writeVarInt(size);
          this.writeUnsignedInt(data.data, size);
        } else if (typeof data.data === "bigint") {
          const size = data.size ?? measureUnsignedBigInt(data.data);
          this.writeVarInt(size);
          this.writeUnsignedBigInt(data.data, size);
        } else if (typeof data.data === "string") {
          this.writeVarInt(data.data.length);
          this.writeAsciiString(data.data);
        } else if (data.data instanceof Uint8Array) {
          this.writeVarInt(data.data.byteLength, data.size);
          this.writer.write(data.data);
        } else if (data.data instanceof EBMLFloat32) {
          this.writeVarInt(4);
          this.writeFloat32(data.data.value);
        } else if (data.data instanceof EBMLFloat64) {
          this.writeVarInt(8);
          this.writeFloat64(data.data.value);
        } else if (data.data instanceof EBMLSignedInt) {
          const size = data.size ?? measureSignedInt(data.data.value);
          this.writeVarInt(size);
          this.writeSignedInt(data.data.value, size);
        } else if (data.data instanceof EBMLUnicodeString) {
          const bytes = textEncoder.encode(data.data.value);
          this.writeVarInt(bytes.length);
          this.writer.write(bytes);
        } else {
          assertNever(data.data);
        }
      }
    }
  };
  var measureEBML = (data) => {
    if (data === null) {
      return 0;
    } else if (data instanceof Uint8Array) {
      return data.byteLength;
    } else if (Array.isArray(data)) {
      return data.reduce((sum, elem) => sum + measureEBML(elem), 0);
    }
    let contentSize;
    let sizeSize;
    if (Array.isArray(data.data)) {
      contentSize = measureEBML(data.data);
      sizeSize = data.size === void 0 ? measureVarInt(contentSize) : data.size === -1 ? 1 : data.size;
    } else if (typeof data.data === "number") {
      contentSize = data.size ?? measureUnsignedInt(data.data);
      sizeSize = measureVarInt(contentSize);
    } else if (typeof data.data === "bigint") {
      contentSize = data.size ?? measureUnsignedBigInt(data.data);
      sizeSize = measureVarInt(contentSize);
    } else if (typeof data.data === "string") {
      contentSize = data.data.length;
      sizeSize = measureVarInt(contentSize);
    } else if (data.data instanceof Uint8Array) {
      contentSize = data.data.byteLength;
      sizeSize = data.size ?? measureVarInt(contentSize);
    } else if (data.data instanceof EBMLFloat32) {
      contentSize = 4;
      sizeSize = 1;
    } else if (data.data instanceof EBMLFloat64) {
      contentSize = 8;
      sizeSize = 1;
    } else if (data.data instanceof EBMLSignedInt) {
      contentSize = data.size ?? measureSignedInt(data.data.value);
      sizeSize = measureVarInt(contentSize);
    } else {
      assert(data.data instanceof EBMLUnicodeString);
      contentSize = textEncoder.encode(data.data.value).length;
      sizeSize = measureVarInt(contentSize);
    }
    return measureUnsignedInt(data.id) + sizeSize + contentSize;
  };
  var EBML_DATE_EPOCH = Date.UTC(2001, 0, 1);
  var MAX_VAR_INT_SIZE = 8;
  var MIN_HEADER_SIZE = 2;
  var MAX_HEADER_SIZE = 2 * MAX_VAR_INT_SIZE;
  var readVarIntSize = (slice) => {
    if (slice.remainingLength < 1) {
      return null;
    }
    const firstByte = readU8(slice);
    slice.skip(-1);
    if (firstByte === 0) {
      return null;
    }
    let width = 1;
    let mask = 128;
    while ((firstByte & mask) === 0) {
      width++;
      mask >>= 1;
    }
    if (slice.remainingLength < width) {
      return null;
    }
    return width;
  };
  var readVarInt = (slice) => {
    if (slice.remainingLength < 1) {
      return null;
    }
    const firstByte = readU8(slice);
    if (firstByte === 0) {
      return null;
    }
    let width = 1;
    let mask = 1 << 7;
    while ((firstByte & mask) === 0) {
      width++;
      mask >>= 1;
    }
    if (slice.remainingLength < width - 1) {
      return null;
    }
    let value = firstByte & mask - 1;
    for (let i = 1; i < width; i++) {
      value *= 1 << 8;
      value += readU8(slice);
    }
    return value;
  };
  var readUnsignedInt = (slice, width) => {
    if (width > 8) {
      throw new Error("Bad unsigned int size " + width);
    }
    let value = 0;
    for (let i = 0; i < width; i++) {
      value *= 1 << 8;
      value += readU8(slice);
    }
    return value;
  };
  var readUnsignedBigInt = (slice, width) => {
    if (width > 8) {
      throw new Error("Bad unsigned int size " + width);
    }
    let value = 0n;
    for (let i = 0; i < width; i++) {
      value <<= 8n;
      value += BigInt(readU8(slice));
    }
    return value;
  };
  var readSignedBigInt = (slice, width) => {
    if (width === 0) {
      return 0n;
    }
    return BigInt.asIntN(8 * width, readUnsignedBigInt(slice, width));
  };
  var readElementId = (slice) => {
    const size = readVarIntSize(slice);
    if (size === null) {
      return null;
    }
    if (slice.remainingLength < size) {
      return null;
    }
    const id = readUnsignedInt(slice, size);
    return id;
  };
  var readElementSize = (slice) => {
    const startPos = slice.filePos;
    const size = readVarInt(slice);
    if (size === null) {
      return null;
    }
    const width = slice.filePos - startPos;
    if (size === 2 ** (7 * width) - 1) {
      return void 0;
    }
    return size;
  };
  var readElementHeader = (slice) => {
    assert(slice.remainingLength >= MIN_HEADER_SIZE);
    const id = readElementId(slice);
    if (id === null) {
      return null;
    }
    const size = readElementSize(slice);
    if (size === null) {
      return null;
    }
    return { id, size };
  };
  var readAsciiString = (slice, length) => {
    const bytes = readBytes(slice, length);
    let str = "";
    for (let i = 0; i < length && bytes[i] !== 0; i++) {
      str += String.fromCharCode(bytes[i]);
    }
    return str;
  };
  var readUnicodeString = (slice, length) => {
    const bytes = readBytes(slice, length);
    let strLength = 0;
    while (strLength < length && bytes[strLength] !== 0) {
      strLength += 1;
    }
    return textDecoder.decode(bytes.subarray(0, strLength));
  };
  var readFloat = (slice, width) => {
    if (width === 0) {
      return 0;
    }
    if (width !== 4 && width !== 8) {
      throw new Error("Bad float size " + width);
    }
    return width === 4 ? readF32Be(slice) : readF64Be(slice);
  };
  var searchForNextElementId = async (reader, startPos, ids, until) => {
    const idsSet = new Set(ids);
    let currentPos = startPos;
    while (until === null || currentPos < until) {
      let slice = reader.requestSliceRange(currentPos, MIN_HEADER_SIZE, MAX_HEADER_SIZE);
      if (isThenable(slice))
        slice = await slice;
      if (!slice)
        break;
      const elementHeader = readElementHeader(slice);
      if (!elementHeader) {
        break;
      }
      if (idsSet.has(elementHeader.id)) {
        return { pos: currentPos, found: true };
      }
      assertDefinedSize(elementHeader.size);
      currentPos = slice.filePos + elementHeader.size;
    }
    return { pos: until !== null && until > currentPos ? until : currentPos, found: false };
  };
  var resync = async (reader, startPos, ids, until) => {
    const CHUNK_SIZE = 2 ** 16;
    const idsSet = new Set(ids);
    let currentPos = startPos;
    while (currentPos < until) {
      let slice = reader.requestSliceRange(currentPos, 0, Math.min(CHUNK_SIZE, until - currentPos));
      if (isThenable(slice))
        slice = await slice;
      if (!slice || slice.length === 0)
        break;
      const positionsToCheck = Math.max(slice.length - MAX_VAR_INT_SIZE, 1);
      for (let i = 0; i < positionsToCheck; i++) {
        slice.filePos = currentPos;
        const elementId = readElementId(slice);
        if (elementId !== null && idsSet.has(elementId)) {
          return currentPos;
        }
        currentPos++;
      }
    }
    return null;
  };
  var CODEC_STRING_MAP = {
    "avc": "V_MPEG4/ISO/AVC",
    "hevc": "V_MPEGH/ISO/HEVC",
    "vp8": "V_VP8",
    "vp9": "V_VP9",
    "av1": "V_AV1",
    "prores": "V_PRORES",
    "aac": "A_AAC",
    "mp3": "A_MPEG/L3",
    "opus": "A_OPUS",
    "vorbis": "A_VORBIS",
    "flac": "A_FLAC",
    "ac3": "A_AC3",
    "eac3": "A_EAC3",
    "dts": "A_DTS",
    "truehd": "A_TRUEHD",
    "pcm-u8": "A_PCM/INT/LIT",
    "pcm-s16": "A_PCM/INT/LIT",
    "pcm-s16be": "A_PCM/INT/BIG",
    "pcm-s24": "A_PCM/INT/LIT",
    "pcm-s24be": "A_PCM/INT/BIG",
    "pcm-s32": "A_PCM/INT/LIT",
    "pcm-s32be": "A_PCM/INT/BIG",
    "pcm-f32": "A_PCM/FLOAT/IEEE",
    "pcm-f64": "A_PCM/FLOAT/IEEE",
    "webvtt": "S_TEXT/WEBVTT"
  };
  function assertDefinedSize(size) {
    if (size === void 0) {
      throw new Error("Undefined element size is used in a place where it is not supported.");
    }
  }

  // node_modules/mediabunny/dist/modules/src/matroska/matroska-misc.js
  var buildMatroskaMimeType = (info) => {
    const base = info.hasVideo ? "video/" : info.hasAudio ? "audio/" : "application/";
    let string = base + (info.isWebM ? "webm" : "x-matroska");
    if (info.codecStrings.length > 0) {
      const uniqueCodecMimeTypes = [...new Set(info.codecStrings.filter(Boolean))];
      string += `; codecs="${uniqueCodecMimeTypes.join(", ")}"`;
    }
    return string;
  };

  // node_modules/mediabunny/dist/modules/src/matroska/matroska-demuxer.js
  var BlockLacing;
  (function(BlockLacing2) {
    BlockLacing2[BlockLacing2["None"] = 0] = "None";
    BlockLacing2[BlockLacing2["Xiph"] = 1] = "Xiph";
    BlockLacing2[BlockLacing2["FixedSize"] = 2] = "FixedSize";
    BlockLacing2[BlockLacing2["Ebml"] = 3] = "Ebml";
  })(BlockLacing || (BlockLacing = {}));
  var ContentEncodingScope;
  (function(ContentEncodingScope2) {
    ContentEncodingScope2[ContentEncodingScope2["Block"] = 1] = "Block";
    ContentEncodingScope2[ContentEncodingScope2["Private"] = 2] = "Private";
    ContentEncodingScope2[ContentEncodingScope2["Next"] = 4] = "Next";
  })(ContentEncodingScope || (ContentEncodingScope = {}));
  var ContentCompAlgo;
  (function(ContentCompAlgo2) {
    ContentCompAlgo2[ContentCompAlgo2["Zlib"] = 0] = "Zlib";
    ContentCompAlgo2[ContentCompAlgo2["Bzlib"] = 1] = "Bzlib";
    ContentCompAlgo2[ContentCompAlgo2["lzo1x"] = 2] = "lzo1x";
    ContentCompAlgo2[ContentCompAlgo2["HeaderStripping"] = 3] = "HeaderStripping";
  })(ContentCompAlgo || (ContentCompAlgo = {}));
  var METADATA_ELEMENTS = [
    { id: EBMLId.SeekHead, flag: "seekHeadSeen" },
    { id: EBMLId.Info, flag: "infoSeen" },
    { id: EBMLId.Tracks, flag: "tracksSeen" },
    { id: EBMLId.Cues, flag: "cuesSeen" }
  ];
  var MAX_RESYNC_LENGTH = 10 * 2 ** 20;
  var MAX_ELEMENT_NESTING_DEPTH = 64;
  var MatroskaDemuxer = class extends Demuxer {
    constructor(input) {
      super(input);
      this.readMetadataPromise = null;
      this.segments = [];
      this.currentSegment = null;
      this.currentTrack = null;
      this.currentCluster = null;
      this.currentBlock = null;
      this.currentBlockAdditional = null;
      this.currentCueTime = null;
      this.currentDecodingInstruction = null;
      this.currentProjection = null;
      this.currentTagTargetIsMovie = true;
      this.currentSimpleTagName = null;
      this.currentAttachedFile = null;
      this.isWebM = false;
      this.claimedSeekTargets = /* @__PURE__ */ new Set();
      this.elementNestingDepth = 0;
      this.reader = input._reader;
    }
    async getTrackBackings() {
      await this.readMetadata();
      return this.segments.flatMap((segment) => segment.tracks.map((track) => track.trackBacking));
    }
    async getMimeType() {
      await this.readMetadata();
      const backings = await this.getTrackBackings();
      const codecStrings = await Promise.all(backings.map((x) => x.getDecoderConfig().then((c) => c?.codec ?? null)));
      return buildMatroskaMimeType({
        isWebM: this.isWebM,
        hasVideo: this.segments.some((segment) => segment.tracks.some((x) => x.info?.type === "video")),
        hasAudio: this.segments.some((segment) => segment.tracks.some((x) => x.info?.type === "audio")),
        codecStrings: codecStrings.filter(Boolean)
      });
    }
    async getMetadataTags() {
      await this.readMetadata();
      for (const segment of this.segments) {
        if (!segment.metadataTagsPromise) {
          if (this.reader.fileSize !== null) {
            segment.metadataTagsPromise = this.loadSegmentMetadata(segment);
          } else {
            segment.metadataTagsPromise = Promise.resolve();
          }
        }
        await segment.metadataTagsPromise;
      }
      let metadataTags = {};
      for (const segment of this.segments) {
        metadataTags = { ...metadataTags, ...segment.metadataTags };
      }
      return metadataTags;
    }
    readMetadata() {
      return this.readMetadataPromise ??= (async () => {
        let currentPos = 0;
        while (true) {
          let slice = this.reader.requestSliceRange(currentPos, MIN_HEADER_SIZE, MAX_HEADER_SIZE);
          if (isThenable(slice))
            slice = await slice;
          if (!slice)
            break;
          const header = readElementHeader(slice);
          if (!header) {
            break;
          }
          const id = header.id;
          let size = header.size;
          const dataStartPos = slice.filePos;
          if (id === EBMLId.EBML) {
            assertDefinedSize(size);
            let slice2 = this.reader.requestSlice(dataStartPos, size);
            if (isThenable(slice2))
              slice2 = await slice2;
            if (!slice2)
              break;
            this.readContiguousElements(slice2);
          } else if (id === EBMLId.Segment) {
            await this.readSegment(dataStartPos, size);
            if (size === void 0) {
              break;
            }
            if (this.reader.fileSize === null) {
              break;
            }
          } else if (id === EBMLId.Cluster) {
            if (this.reader.fileSize === null) {
              break;
            }
            if (size === void 0) {
              const nextElementPos = await searchForNextElementId(this.reader, dataStartPos, LEVEL_0_AND_1_EBML_IDS, this.reader.fileSize);
              size = nextElementPos.pos - dataStartPos;
            }
            const lastSegment = last(this.segments);
            if (lastSegment) {
              lastSegment.elementEndPos = dataStartPos + size;
            }
          }
          assertDefinedSize(size);
          currentPos = dataStartPos + size;
        }
        if (this.segments.length === 0) {
          throw new Error("No Segment element found; the file is invalid or incomplete.");
        }
      })();
    }
    async readSegment(segmentDataStart, dataSize) {
      this.currentSegment = {
        seekHeadSeen: false,
        infoSeen: false,
        tracksSeen: false,
        cuesSeen: false,
        tagsSeen: false,
        attachmentsSeen: false,
        timestampScale: -1,
        timestampFactor: -1,
        duration: -1,
        seekEntries: [],
        tracks: [],
        idToTrack: /* @__PURE__ */ new Map(),
        cuePoints: [],
        dataStartPos: segmentDataStart,
        elementEndPos: dataSize === void 0 ? null : segmentDataStart + dataSize,
        clusterSeekStartPos: segmentDataStart,
        lastReadCluster: null,
        clusterSummaries: /* @__PURE__ */ new Map(),
        metadataTags: {},
        metadataTagsPromise: null
      };
      this.segments.push(this.currentSegment);
      let currentPos = segmentDataStart;
      const visitedSeekHeadPositions = /* @__PURE__ */ new Set();
      while (this.currentSegment.elementEndPos === null || currentPos < this.currentSegment.elementEndPos) {
        let slice = this.reader.requestSliceRange(currentPos, MIN_HEADER_SIZE, MAX_HEADER_SIZE);
        if (isThenable(slice))
          slice = await slice;
        if (!slice)
          break;
        const elementStartPos = currentPos;
        const header = readElementHeader(slice);
        if (!header || !LEVEL_1_EBML_IDS.includes(header.id) && header.id !== EBMLId.Void) {
          const nextPos = await resync(this.reader, elementStartPos + 1, LEVEL_1_EBML_IDS, Math.min(this.currentSegment.elementEndPos ?? Infinity, elementStartPos + MAX_RESYNC_LENGTH));
          if (nextPos) {
            currentPos = nextPos;
            continue;
          } else {
            break;
          }
        }
        const { id, size } = header;
        const dataStartPos = slice.filePos;
        const metadataElementIndex = METADATA_ELEMENTS.findIndex((x) => x.id === id);
        if (metadataElementIndex !== -1) {
          const field = METADATA_ELEMENTS[metadataElementIndex].flag;
          this.currentSegment[field] = true;
          if (id === EBMLId.SeekHead) {
            visitedSeekHeadPositions.add(elementStartPos - segmentDataStart);
          }
          assertDefinedSize(size);
          let slice2 = this.reader.requestSlice(dataStartPos, size);
          if (isThenable(slice2))
            slice2 = await slice2;
          if (slice2) {
            this.readContiguousElements(slice2);
          }
        } else if (id === EBMLId.Tags || id === EBMLId.Attachments) {
          if (id === EBMLId.Tags) {
            this.currentSegment.tagsSeen = true;
          } else {
            this.currentSegment.attachmentsSeen = true;
          }
          assertDefinedSize(size);
          let slice2 = this.reader.requestSlice(dataStartPos, size);
          if (isThenable(slice2))
            slice2 = await slice2;
          if (slice2) {
            this.readContiguousElements(slice2);
          }
        } else if (id === EBMLId.Cluster) {
          this.currentSegment.clusterSeekStartPos = elementStartPos;
          break;
        }
        if (size === void 0) {
          break;
        } else {
          currentPos = dataStartPos + size;
        }
      }
      if (this.reader.fileSize !== null) {
        for (let i = 0; i < this.currentSegment.seekEntries.length; i++) {
          const seekEntry = this.currentSegment.seekEntries[i];
          if (seekEntry.id !== EBMLId.SeekHead || visitedSeekHeadPositions.has(seekEntry.segmentPosition)) {
            continue;
          }
          visitedSeekHeadPositions.add(seekEntry.segmentPosition);
          if (!this.claimSeekTarget(segmentDataStart + seekEntry.segmentPosition)) {
            continue;
          }
          let slice = this.reader.requestSliceRange(segmentDataStart + seekEntry.segmentPosition, MIN_HEADER_SIZE, MAX_HEADER_SIZE);
          if (isThenable(slice))
            slice = await slice;
          if (!slice)
            continue;
          const header = readElementHeader(slice);
          if (!header || header.id !== EBMLId.SeekHead)
            continue;
          const { size } = header;
          assertDefinedSize(size);
          let dataSlice = this.reader.requestSlice(slice.filePos, size);
          if (isThenable(dataSlice))
            dataSlice = await dataSlice;
          if (!dataSlice)
            continue;
          this.readContiguousElements(dataSlice);
        }
      }
      this.currentSegment.seekEntries.sort((a, b) => a.segmentPosition - b.segmentPosition);
      if (this.reader.fileSize !== null) {
        for (const seekEntry of this.currentSegment.seekEntries) {
          const target = METADATA_ELEMENTS.find((x) => x.id === seekEntry.id);
          if (!target) {
            continue;
          }
          if (this.currentSegment[target.flag])
            continue;
          if (!this.claimSeekTarget(segmentDataStart + seekEntry.segmentPosition))
            continue;
          let slice = this.reader.requestSliceRange(segmentDataStart + seekEntry.segmentPosition, MIN_HEADER_SIZE, MAX_HEADER_SIZE);
          if (isThenable(slice))
            slice = await slice;
          if (!slice)
            continue;
          const header = readElementHeader(slice);
          if (!header)
            continue;
          const { id, size } = header;
          if (id !== target.id)
            continue;
          assertDefinedSize(size);
          this.currentSegment[target.flag] = true;
          let dataSlice = this.reader.requestSlice(slice.filePos, size);
          if (isThenable(dataSlice))
            dataSlice = await dataSlice;
          if (!dataSlice)
            continue;
          this.readContiguousElements(dataSlice);
        }
      }
      if (this.currentSegment.timestampScale === -1) {
        this.currentSegment.timestampScale = 1e6;
        this.currentSegment.timestampFactor = 1e9 / 1e6;
      }
      for (const track of this.currentSegment.tracks) {
        if (track.defaultDurationNs !== null) {
          track.defaultDuration = this.currentSegment.timestampFactor * track.defaultDurationNs / 1e9;
        }
        track.codecDelay = Math.round(this.currentSegment.timestampFactor * track.codecDelayNs / 1e9);
      }
      for (const cuePoint of this.currentSegment.cuePoints) {
        const track = this.currentSegment.idToTrack.get(cuePoint.trackId);
        if (track) {
          track.cuePoints.push(cuePoint);
        }
      }
      for (const track of this.currentSegment.tracks) {
        const cuePoints = track.cuePoints;
        cuePoints.sort((a, b) => a.time - b.time);
        let writeIndex = 0;
        for (const cuePoint of cuePoints) {
          if (writeIndex === 0 || cuePoint.time !== cuePoints[writeIndex - 1].time) {
            cuePoints[writeIndex++] = cuePoint;
          }
        }
        cuePoints.length = writeIndex;
      }
      let trackWithMostCuePoints = null;
      let maxCuePointCount = -Infinity;
      for (const track of this.currentSegment.tracks) {
        if (track.cuePoints.length > maxCuePointCount) {
          maxCuePointCount = track.cuePoints.length;
          trackWithMostCuePoints = track;
        }
      }
      for (const track of this.currentSegment.tracks) {
        if (track.cuePoints.length === 0) {
          track.cuePoints = trackWithMostCuePoints.cuePoints;
        }
      }
      this.currentSegment = null;
    }
    async readCluster(startPos, segment) {
      if (segment.lastReadCluster?.elementStartPos === startPos) {
        return segment.lastReadCluster;
      }
      let headerSlice = this.reader.requestSliceRange(startPos, MIN_HEADER_SIZE, MAX_HEADER_SIZE);
      if (isThenable(headerSlice))
        headerSlice = await headerSlice;
      assert(headerSlice);
      const elementStartPos = startPos;
      const elementHeader = readElementHeader(headerSlice);
      assert(elementHeader);
      const id = elementHeader.id;
      assert(id === EBMLId.Cluster);
      let size = elementHeader.size;
      const dataStartPos = headerSlice.filePos;
      if (size === void 0) {
        const nextElementPos = await searchForNextElementId(this.reader, dataStartPos, LEVEL_0_AND_1_EBML_IDS, segment.elementEndPos);
        size = nextElementPos.pos - dataStartPos;
      }
      let dataSlice = this.reader.requestSliceRange(dataStartPos, 0, size);
      if (isThenable(dataSlice))
        dataSlice = await dataSlice;
      const cluster = {
        segment,
        elementStartPos,
        elementEndPos: dataStartPos + size,
        dataStartPos,
        timestamp: -1,
        trackData: /* @__PURE__ */ new Map()
      };
      if (dataSlice) {
        this.currentCluster = cluster;
        try {
          const endPos = this.readContiguousElements(dataSlice, LEVEL_0_AND_1_EBML_IDS);
          cluster.elementEndPos = endPos;
        } finally {
          this.currentCluster = null;
          this.currentBlock = null;
        }
      }
      for (const [, trackData] of cluster.trackData) {
        const track = trackData.track;
        assert(trackData.blocks.length > 0);
        const audioCodec = track.info?.type === "audio" ? track.info.codec : null;
        const framesDetermineKeyFrames = audioCodec !== null && (track.decodingInstructions.length === 0 || !AUDIO_CODECS_WITH_DELTA_PACKETS.includes(audioCodec));
        for (const block of trackData.blocks) {
          block.timestamp += cluster.timestamp;
          block.frames = this.getBlockFrames(block);
          if (framesDetermineKeyFrames) {
            block.isKeyFrame = false;
            for (const frame of block.frames) {
              const frameData = block.data.subarray(frame.offset, frame.offset + frame.size);
              frame.isKeyFrame = determineAudioPacketType(audioCodec, frameData) === "key";
              block.isKeyFrame ||= frame.isKeyFrame;
            }
          }
          trackData.hasKeyFrame ||= block.isKeyFrame;
        }
        trackData.presentationTimestamps = trackData.blocks.map((block, i) => ({ timestamp: block.timestamp, blockIndex: i })).sort((a, b) => a.timestamp - b.timestamp);
        for (let i = 0; i < trackData.presentationTimestamps.length; i++) {
          const currentEntry = trackData.presentationTimestamps[i];
          const currentBlock = trackData.blocks[currentEntry.blockIndex];
          if (i < trackData.presentationTimestamps.length - 1) {
            const nextEntry2 = trackData.presentationTimestamps[i + 1];
            currentBlock.duration = nextEntry2.timestamp - currentBlock.timestamp;
          } else if (currentBlock.duration === 0) {
            if (track.defaultDuration != null) {
              currentBlock.duration = Math.round(currentBlock.frames.length * track.defaultDuration);
            }
          }
        }
        const firstBlock = trackData.blocks[trackData.presentationTimestamps[0].blockIndex];
        const lastBlock = trackData.blocks[last(trackData.presentationTimestamps).blockIndex];
        trackData.startTimestamp = firstBlock.timestamp;
        trackData.endTimestamp = lastBlock.timestamp + lastBlock.duration;
        const insertionIndex = binarySearchLessOrEqual(track.clusterPositionCache, trackData.startTimestamp, (x) => x.startTimestamp);
        const previousEntry = track.clusterPositionCache[insertionIndex];
        const nextEntry = track.clusterPositionCache[insertionIndex + 1];
        if ((!previousEntry || previousEntry.elementStartPos < elementStartPos) && (!nextEntry || nextEntry.elementStartPos > elementStartPos)) {
          track.clusterPositionCache.splice(insertionIndex + 1, 0, {
            elementStartPos: cluster.elementStartPos,
            startTimestamp: trackData.startTimestamp,
            hasKeyFrame: trackData.hasKeyFrame
          });
        }
      }
      segment.lastReadCluster = cluster;
      segment.clusterSummaries.set(startPos, {
        elementEndPos: cluster.elementEndPos,
        trackIds: new Set(cluster.trackData.keys())
      });
      return cluster;
    }
    getTrackDataInCluster(cluster, trackNumber) {
      let trackData = cluster.trackData.get(trackNumber);
      if (!trackData) {
        const track = cluster.segment.idToTrack.get(trackNumber);
        if (!track) {
          return null;
        }
        trackData = {
          track,
          startTimestamp: 0,
          endTimestamp: 0,
          hasKeyFrame: false,
          blocks: [],
          presentationTimestamps: [],
          lastBlockDurationResolved: false
        };
        cluster.trackData.set(trackNumber, trackData);
      }
      return trackData;
    }
    getBlockFrames(block) {
      if (block.lacing === BlockLacing.None) {
        return [{
          offset: 0,
          size: block.data.byteLength,
          filePos: block.dataFilePos,
          isKeyFrame: block.isKeyFrame
        }];
      }
      const slice = FileSlice.tempFromBytes(block.data);
      if (slice.length === 0) {
        throw new Error("Invalid laced block: no data.");
      }
      const frameSizes = [];
      const frameCount = readU8(slice) + 1;
      switch (block.lacing) {
        case BlockLacing.Xiph:
          {
            let totalUsedSize = 0;
            for (let i = 0; i < frameCount - 1; i++) {
              let frameSize = 0;
              while (slice.bufferPos < slice.length) {
                const value = readU8(slice);
                frameSize += value;
                if (value < 255) {
                  frameSizes.push(frameSize);
                  totalUsedSize += frameSize;
                  break;
                }
              }
            }
            frameSizes.push(slice.length - (slice.bufferPos + totalUsedSize));
          }
          ;
          break;
        case BlockLacing.FixedSize:
          {
            const totalDataSize = slice.length - 1;
            const frameSize = Math.floor(totalDataSize / frameCount);
            for (let i = 0; i < frameCount; i++) {
              frameSizes.push(frameSize);
            }
          }
          ;
          break;
        case BlockLacing.Ebml:
          {
            if (frameCount === 1) {
              frameSizes.push(slice.length - slice.bufferPos);
              break;
            }
            const firstResult = readVarInt(slice);
            if (firstResult === null) {
              throw new Error("Invalid EBML lacing: bad frame size.");
            }
            let currentSize = firstResult;
            frameSizes.push(currentSize);
            let totalUsedSize = currentSize;
            for (let i = 1; i < frameCount - 1; i++) {
              const startPos = slice.bufferPos;
              const diffResult = readVarInt(slice);
              if (diffResult === null) {
                throw new Error("Invalid EBML lacing: bad frame size.");
              }
              const unsignedDiff = diffResult;
              const width = slice.bufferPos - startPos;
              const bias = (1 << width * 7 - 1) - 1;
              const diff = unsignedDiff - bias;
              currentSize += diff;
              frameSizes.push(currentSize);
              totalUsedSize += currentSize;
            }
            frameSizes.push(slice.length - (slice.bufferPos + totalUsedSize));
          }
          ;
          break;
        default:
          assert(false);
      }
      if (frameSizes.length !== frameCount || frameSizes.some((x) => x <= 0)) {
        throw new Error("Invalid block lacing: frame sizes don't match the block.");
      }
      const frames = [];
      let offset = slice.bufferPos;
      for (const frameSize of frameSizes) {
        frames.push({
          offset,
          size: frameSize,
          filePos: block.dataFilePos + offset,
          isKeyFrame: block.isKeyFrame
        });
        offset += frameSize;
      }
      return frames;
    }
    async loadSegmentMetadata(segment) {
      for (const seekEntry of segment.seekEntries) {
        if (seekEntry.id === EBMLId.Tags && !segment.tagsSeen) {
        } else if (seekEntry.id === EBMLId.Attachments && !segment.attachmentsSeen) {
        } else {
          continue;
        }
        if (!this.claimSeekTarget(segment.dataStartPos + seekEntry.segmentPosition)) {
          continue;
        }
        let slice = this.reader.requestSliceRange(segment.dataStartPos + seekEntry.segmentPosition, MIN_HEADER_SIZE, MAX_HEADER_SIZE);
        if (isThenable(slice))
          slice = await slice;
        if (!slice)
          continue;
        const header = readElementHeader(slice);
        if (!header || header.id !== seekEntry.id)
          continue;
        const { size } = header;
        assertDefinedSize(size);
        let dataSlice = this.reader.requestSlice(slice.filePos, size);
        if (isThenable(dataSlice))
          dataSlice = await dataSlice;
        if (dataSlice) {
          assert(!this.currentSegment);
          this.currentSegment = segment;
          try {
            this.readContiguousElements(dataSlice);
          } finally {
            this.currentSegment = null;
          }
        }
        if (seekEntry.id === EBMLId.Tags) {
          segment.tagsSeen = true;
        } else if (seekEntry.id === EBMLId.Attachments) {
          segment.attachmentsSeen = true;
        }
      }
    }
    claimSeekTarget(position) {
      if (this.claimedSeekTargets.has(position)) {
        return false;
      }
      this.claimedSeekTargets.add(position);
      return true;
    }
    readContiguousElements(slice, stopIds) {
      if (this.elementNestingDepth === MAX_ELEMENT_NESTING_DEPTH) {
        throw new Error("Invalid file: elements are nested too deeply.");
      }
      this.elementNestingDepth++;
      try {
        while (slice.remainingLength >= MIN_HEADER_SIZE) {
          const startPos = slice.filePos;
          const foundElement = this.traverseElement(slice, stopIds);
          if (!foundElement) {
            return startPos;
          }
        }
        return slice.filePos;
      } finally {
        this.elementNestingDepth--;
      }
    }
    traverseElement(slice, stopIds) {
      const header = readElementHeader(slice);
      if (!header) {
        return false;
      }
      if (stopIds && stopIds.includes(header.id)) {
        return false;
      }
      const { id, size } = header;
      const dataStartPos = slice.filePos;
      assertDefinedSize(size);
      if (dataStartPos + size > slice.end) {
        return false;
      }
      switch (id) {
        case EBMLId.DocType:
          {
            this.isWebM = readAsciiString(slice, size) === "webm";
          }
          ;
          break;
        case EBMLId.Seek:
          {
            if (!this.currentSegment)
              break;
            const seekEntry = { id: -1, segmentPosition: -1 };
            this.currentSegment.seekEntries.push(seekEntry);
            this.readContiguousElements(slice.slice(dataStartPos, size));
            if (seekEntry.id === -1 || seekEntry.segmentPosition === -1) {
              this.currentSegment.seekEntries.pop();
            }
          }
          ;
          break;
        case EBMLId.SeekID:
          {
            const lastSeekEntry = this.currentSegment?.seekEntries[this.currentSegment.seekEntries.length - 1];
            if (!lastSeekEntry)
              break;
            lastSeekEntry.id = readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.SeekPosition:
          {
            const lastSeekEntry = this.currentSegment?.seekEntries[this.currentSegment.seekEntries.length - 1];
            if (!lastSeekEntry)
              break;
            lastSeekEntry.segmentPosition = readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.TimestampScale:
          {
            if (!this.currentSegment)
              break;
            const timestampScale = size === 0 ? 1e6 : readUnsignedInt(slice, size);
            if (timestampScale === 0) {
              throw new Error("Invalid TimestampScale element: must not be 0.");
            }
            this.currentSegment.timestampScale = timestampScale;
            this.currentSegment.timestampFactor = 1e9 / timestampScale;
          }
          ;
          break;
        case EBMLId.Duration:
          {
            if (!this.currentSegment)
              break;
            this.currentSegment.duration = readFloat(slice, size);
          }
          ;
          break;
        case EBMLId.DateUTC:
          {
            if (!this.currentSegment)
              break;
            const nanoseconds = readSignedBigInt(slice, size);
            this.currentSegment.metadataTags.creationTime = new Date(EBML_DATE_EPOCH + Number(nanoseconds / 1000000n));
          }
          ;
          break;
        case EBMLId.Title:
          {
            if (!this.currentSegment)
              break;
            this.currentSegment.metadataTags.title ??= readUnicodeString(slice, size);
          }
          ;
          break;
        case EBMLId.TrackEntry:
          {
            if (!this.currentSegment)
              break;
            this.currentTrack = {
              id: -1,
              segment: this.currentSegment,
              demuxer: this,
              clusterPositionCache: [],
              cuePoints: [],
              disposition: {
                ...DEFAULT_TRACK_DISPOSITION,
                primary: false
              },
              trackBacking: null,
              codecId: null,
              codecPrivate: null,
              defaultDuration: null,
              defaultDurationNs: null,
              codecDelay: 0,
              codecDelayNs: 0,
              name: null,
              languageCode: "eng",
              // The default in Matroska
              hasLanguageBcp47: false,
              decodingInstructions: [],
              info: null
            };
            this.readContiguousElements(slice.slice(dataStartPos, size));
            if (!this.currentTrack) {
              break;
            }
            if (this.currentTrack.decodingInstructions.some((instruction) => {
              return instruction.data?.type !== "decompress" || instruction.scope !== ContentEncodingScope.Block || instruction.data.algorithm !== ContentCompAlgo.HeaderStripping;
            })) {
              Logging._warn(`Track #${this.currentTrack.id} has an unsupported content encoding; dropping.`);
              this.currentTrack = null;
            }
            if (this.currentTrack && this.currentSegment.idToTrack.has(this.currentTrack.id)) {
              Logging._warn(`Track #${this.currentTrack.id} is defined more than once; dropping.`);
              this.currentTrack = null;
            }
            if (this.currentTrack && this.currentTrack.id !== -1 && this.currentTrack.codecId && this.currentTrack.info) {
              const slashIndex = this.currentTrack.codecId.indexOf("/");
              const codecIdWithoutSuffix = slashIndex === -1 ? this.currentTrack.codecId : this.currentTrack.codecId.slice(0, slashIndex);
              if (this.currentTrack.info.type === "video" && this.currentTrack.info.width !== -1 && this.currentTrack.info.height !== -1) {
                this.currentTrack.info.squarePixelWidth = this.currentTrack.info.width;
                this.currentTrack.info.squarePixelHeight = this.currentTrack.info.height;
                let displayWidth = this.currentTrack.info.displayWidth;
                let displayHeight = this.currentTrack.info.displayHeight;
                const stereoMode = this.currentTrack.info.stereoMode;
                if (displayWidth !== null && [1, 8, 9, 11].includes(stereoMode)) {
                  displayWidth *= 2;
                }
                if (displayHeight !== null && [2, 3, 6, 7].includes(stereoMode)) {
                  displayHeight *= 2;
                }
                if (this.currentTrack.info.displayUnit === 0) {
                  displayWidth ??= this.currentTrack.info.width;
                  displayHeight ??= this.currentTrack.info.height;
                }
                if (this.currentTrack.info.displayUnit !== 4 && displayWidth !== null && displayHeight !== null) {
                  const num = displayWidth * this.currentTrack.info.height;
                  const den = displayHeight * this.currentTrack.info.width;
                  if (num > 0 && den > 0) {
                    if (num > den) {
                      this.currentTrack.info.squarePixelWidth = Math.round(this.currentTrack.info.width * num / den);
                    } else {
                      this.currentTrack.info.squarePixelHeight = Math.round(this.currentTrack.info.height * den / num);
                    }
                  }
                }
                if (this.currentTrack.codecId === CODEC_STRING_MAP.avc) {
                  this.currentTrack.info.codec = "avc";
                  this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate;
                } else if (this.currentTrack.codecId === CODEC_STRING_MAP.hevc) {
                  this.currentTrack.info.codec = "hevc";
                  this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate;
                } else if (codecIdWithoutSuffix === CODEC_STRING_MAP.vp8) {
                  this.currentTrack.info.codec = "vp8";
                } else if (codecIdWithoutSuffix === CODEC_STRING_MAP.vp9) {
                  this.currentTrack.info.codec = "vp9";
                } else if (codecIdWithoutSuffix === CODEC_STRING_MAP.av1) {
                  this.currentTrack.info.codec = "av1";
                } else if (codecIdWithoutSuffix === CODEC_STRING_MAP.prores) {
                  const format = this.currentTrack.codecPrivate ? textDecoder.decode(this.currentTrack.codecPrivate) : "";
                  if (PRORES_FOURCCS.includes(format)) {
                    this.currentTrack.info.codec = "prores";
                    this.currentTrack.info.proresFormat = format;
                  } else {
                  }
                }
                const videoTrack = this.currentTrack;
                this.currentTrack.trackBacking = new MatroskaVideoTrackBacking(videoTrack);
                this.currentSegment.tracks.push(this.currentTrack);
                this.currentSegment.idToTrack.set(this.currentTrack.id, this.currentTrack);
              } else if (this.currentTrack.info.type === "audio") {
                if (this.currentTrack.info.outputSampleRate !== null) {
                  this.currentTrack.info.sampleRate = this.currentTrack.info.outputSampleRate;
                }
                if (codecIdWithoutSuffix === CODEC_STRING_MAP.aac) {
                  this.currentTrack.info.codec = "aac";
                  this.currentTrack.info.aacCodecInfo = {
                    isMpeg2: this.currentTrack.codecId.includes("MPEG2"),
                    objectType: null
                  };
                  this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate;
                  if (!this.currentTrack.codecPrivate && this.currentTrack.codecId !== CODEC_STRING_MAP.aac) {
                    const profile = this.currentTrack.codecId.split("/")[2] ?? "";
                    const objectType = ["MAIN", "LC", "SSR", "LTP"].indexOf(profile) + 1;
                    if (objectType === 0) {
                      throw new Error(`Unknown Matroska AAC codec ID '${this.currentTrack.codecId}'.`);
                    }
                    const usesSbr = this.currentTrack.codecId.endsWith("/SBR");
                    if (usesSbr && this.currentTrack.info.outputSampleRate === null) {
                      this.currentTrack.info.sampleRate *= 2;
                    }
                    this.currentTrack.info.codecDescription = buildAacAudioSpecificConfig({
                      objectType: usesSbr ? 5 : objectType,
                      outputSampleRate: this.currentTrack.info.sampleRate,
                      outputNumberOfChannels: this.currentTrack.info.numberOfChannels,
                      programConfigElement: null
                    });
                  }
                } else if (this.currentTrack.codecId === CODEC_STRING_MAP.mp3) {
                  this.currentTrack.info.codec = "mp3";
                } else if (codecIdWithoutSuffix === CODEC_STRING_MAP.opus) {
                  this.currentTrack.info.codec = "opus";
                  this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate;
                  this.currentTrack.info.sampleRate = OPUS_SAMPLE_RATE;
                } else if (codecIdWithoutSuffix === CODEC_STRING_MAP.vorbis) {
                  this.currentTrack.info.codec = "vorbis";
                  this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate;
                } else if (codecIdWithoutSuffix === CODEC_STRING_MAP.flac) {
                  this.currentTrack.info.codec = "flac";
                  this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate;
                } else if (codecIdWithoutSuffix === CODEC_STRING_MAP.ac3) {
                  this.currentTrack.info.codec = "ac3";
                  this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate;
                } else if (codecIdWithoutSuffix === CODEC_STRING_MAP.eac3) {
                  this.currentTrack.info.codec = "eac3";
                  this.currentTrack.info.codecDescription = this.currentTrack.codecPrivate;
                } else if (codecIdWithoutSuffix === CODEC_STRING_MAP.dts) {
                  this.currentTrack.info.codec = "dts";
                  if (this.currentTrack.codecId === "A_DTS/EXPRESS") {
                    this.currentTrack.info.dtsFormat = "dtse";
                  } else if (this.currentTrack.codecId === "A_DTS/LOSSLESS") {
                    this.currentTrack.info.dtsFormat = "dtsl";
                  }
                } else if (codecIdWithoutSuffix === CODEC_STRING_MAP.truehd) {
                  this.currentTrack.info.codec = "truehd";
                } else if (this.currentTrack.codecId === "A_PCM/INT/LIT") {
                  if (this.currentTrack.info.bitDepth === 8) {
                    this.currentTrack.info.codec = "pcm-u8";
                  } else if (this.currentTrack.info.bitDepth === 16) {
                    this.currentTrack.info.codec = "pcm-s16";
                  } else if (this.currentTrack.info.bitDepth === 24) {
                    this.currentTrack.info.codec = "pcm-s24";
                  } else if (this.currentTrack.info.bitDepth === 32) {
                    this.currentTrack.info.codec = "pcm-s32";
                  }
                } else if (this.currentTrack.codecId === "A_PCM/INT/BIG") {
                  if (this.currentTrack.info.bitDepth === 8) {
                    this.currentTrack.info.codec = "pcm-u8";
                  } else if (this.currentTrack.info.bitDepth === 16) {
                    this.currentTrack.info.codec = "pcm-s16be";
                  } else if (this.currentTrack.info.bitDepth === 24) {
                    this.currentTrack.info.codec = "pcm-s24be";
                  } else if (this.currentTrack.info.bitDepth === 32) {
                    this.currentTrack.info.codec = "pcm-s32be";
                  }
                } else if (this.currentTrack.codecId === "A_PCM/FLOAT/IEEE") {
                  if (this.currentTrack.info.bitDepth === 32) {
                    this.currentTrack.info.codec = "pcm-f32";
                  } else if (this.currentTrack.info.bitDepth === 64) {
                    this.currentTrack.info.codec = "pcm-f64";
                  }
                }
                const audioTrack = this.currentTrack;
                this.currentTrack.trackBacking = new MatroskaAudioTrackBacking(audioTrack);
                this.currentSegment.tracks.push(this.currentTrack);
                this.currentSegment.idToTrack.set(this.currentTrack.id, this.currentTrack);
              }
            }
            this.currentTrack = null;
          }
          ;
          break;
        case EBMLId.TrackNumber:
          {
            if (!this.currentTrack)
              break;
            this.currentTrack.id = readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.TrackType:
          {
            if (!this.currentTrack)
              break;
            const type = readUnsignedInt(slice, size);
            if (type === 1) {
              this.currentTrack.info = {
                type: "video",
                width: -1,
                height: -1,
                displayWidth: null,
                displayHeight: null,
                displayUnit: 0,
                // Pixels
                stereoMode: 0,
                // Mono
                squarePixelWidth: -1,
                squarePixelHeight: -1,
                horizontalScale: 1,
                verticalScale: 1,
                rotation: 0,
                codec: null,
                codecDescription: null,
                colorSpace: { ...EMPTY_COLOR_SPACE },
                alphaMode: false,
                proresFormat: null
              };
            } else if (type === 2) {
              this.currentTrack.info = {
                type: "audio",
                numberOfChannels: 1,
                // Default value
                sampleRate: 8e3,
                // Default value
                outputSampleRate: null,
                bitDepth: -1,
                codec: null,
                codecDescription: null,
                aacCodecInfo: null,
                dtsFormat: null
              };
            }
          }
          ;
          break;
        case EBMLId.FlagEnabled:
          {
            if (!this.currentTrack)
              break;
            const enabled = size === 0 ? 1 : readUnsignedInt(slice, size);
            if (!enabled) {
              this.currentTrack = null;
            }
          }
          ;
          break;
        case EBMLId.FlagDefault:
          {
            if (!this.currentTrack)
              break;
            this.currentTrack.disposition.default = size === 0 || !!readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.FlagForced:
          {
            if (!this.currentTrack)
              break;
            this.currentTrack.disposition.forced = !!readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.FlagOriginal:
          {
            if (!this.currentTrack)
              break;
            this.currentTrack.disposition.original = !!readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.FlagHearingImpaired:
          {
            if (!this.currentTrack)
              break;
            this.currentTrack.disposition.hearingImpaired = !!readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.FlagVisualImpaired:
          {
            if (!this.currentTrack)
              break;
            this.currentTrack.disposition.visuallyImpaired = !!readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.FlagCommentary:
          {
            if (!this.currentTrack)
              break;
            this.currentTrack.disposition.commentary = !!readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.CodecID:
          {
            if (!this.currentTrack)
              break;
            this.currentTrack.codecId = readAsciiString(slice, size);
          }
          ;
          break;
        case EBMLId.CodecPrivate:
          {
            if (!this.currentTrack)
              break;
            this.currentTrack.codecPrivate = readBytes(slice, size);
          }
          ;
          break;
        case EBMLId.DefaultDuration:
          {
            if (!this.currentTrack)
              break;
            this.currentTrack.defaultDurationNs = readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.CodecDelay:
          {
            if (!this.currentTrack)
              break;
            this.currentTrack.codecDelayNs = readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.Name:
          {
            if (!this.currentTrack)
              break;
            this.currentTrack.name = readUnicodeString(slice, size);
          }
          ;
          break;
        case EBMLId.Language:
          {
            if (!this.currentTrack)
              break;
            if (this.currentTrack.hasLanguageBcp47) {
              break;
            }
            this.currentTrack.languageCode = size === 0 ? "eng" : readAsciiString(slice, size);
            if (!isIso639Dash2LanguageCode(this.currentTrack.languageCode)) {
              this.currentTrack.languageCode = UNDETERMINED_LANGUAGE;
            }
          }
          ;
          break;
        case EBMLId.LanguageBCP47:
          {
            if (!this.currentTrack)
              break;
            const bcp47 = readAsciiString(slice, size);
            const languageSubtag = bcp47.split("-")[0];
            if (languageSubtag) {
              this.currentTrack.languageCode = languageSubtag;
            } else {
              this.currentTrack.languageCode = UNDETERMINED_LANGUAGE;
            }
            this.currentTrack.hasLanguageBcp47 = true;
          }
          ;
          break;
        case EBMLId.Video:
          {
            if (this.currentTrack?.info?.type !== "video")
              break;
            this.readContiguousElements(slice.slice(dataStartPos, size));
          }
          ;
          break;
        case EBMLId.PixelWidth:
          {
            if (this.currentTrack?.info?.type !== "video")
              break;
            this.currentTrack.info.width = readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.PixelHeight:
          {
            if (this.currentTrack?.info?.type !== "video")
              break;
            this.currentTrack.info.height = readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.DisplayWidth:
          {
            if (this.currentTrack?.info?.type !== "video")
              break;
            this.currentTrack.info.displayWidth = readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.DisplayHeight:
          {
            if (this.currentTrack?.info?.type !== "video")
              break;
            this.currentTrack.info.displayHeight = readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.DisplayUnit:
          {
            if (this.currentTrack?.info?.type !== "video")
              break;
            this.currentTrack.info.displayUnit = readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.StereoMode:
          {
            if (this.currentTrack?.info?.type !== "video")
              break;
            this.currentTrack.info.stereoMode = readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.AlphaMode:
          {
            if (this.currentTrack?.info?.type !== "video")
              break;
            this.currentTrack.info.alphaMode = readUnsignedInt(slice, size) === 1;
          }
          ;
          break;
        case EBMLId.Colour:
          {
            if (this.currentTrack?.info?.type !== "video")
              break;
            this.readContiguousElements(slice.slice(dataStartPos, size));
          }
          ;
          break;
        case EBMLId.MatrixCoefficients:
          {
            if (this.currentTrack?.info?.type !== "video")
              break;
            const matrixCoefficients = size === 0 ? 2 : readUnsignedInt(slice, size);
            const mapped = MATRIX_COEFFICIENTS_MAP_INVERSE[matrixCoefficients];
            this.currentTrack.info.colorSpace.matrix = mapped;
          }
          ;
          break;
        case EBMLId.Range:
          {
            if (this.currentTrack?.info?.type !== "video")
              break;
            const range = readUnsignedInt(slice, size);
            this.currentTrack.info.colorSpace.fullRange = range === 1 || range === 2 ? range === 2 : void 0;
          }
          ;
          break;
        case EBMLId.TransferCharacteristics:
          {
            if (this.currentTrack?.info?.type !== "video")
              break;
            const transferCharacteristics = size === 0 ? 2 : readUnsignedInt(slice, size);
            const mapped = TRANSFER_CHARACTERISTICS_MAP_INVERSE[transferCharacteristics];
            this.currentTrack.info.colorSpace.transfer = mapped;
          }
          ;
          break;
        case EBMLId.Primaries:
          {
            if (this.currentTrack?.info?.type !== "video")
              break;
            const primaries = size === 0 ? 2 : readUnsignedInt(slice, size);
            const mapped = COLOR_PRIMARIES_MAP_INVERSE[primaries];
            this.currentTrack.info.colorSpace.primaries = mapped;
          }
          ;
          break;
        case EBMLId.Projection:
          {
            if (this.currentTrack?.info?.type !== "video")
              break;
            const info = this.currentTrack.info;
            const projection = {
              type: 0,
              // Rectangular
              yaw: 0,
              pitch: 0,
              roll: 0
            };
            this.currentProjection = projection;
            this.readContiguousElements(slice.slice(dataStartPos, size));
            this.currentProjection = null;
            if (projection.type !== 0)
              break;
            const angleToScale = (angle) => {
              try {
                return Math.round(Math.cos(normalizeRotation(angle) * DEG_TO_RAD));
              } catch {
                return 1;
              }
            };
            info.horizontalScale = angleToScale(projection.yaw);
            info.verticalScale = angleToScale(projection.pitch);
            try {
              info.rotation = normalizeRotation(-projection.roll);
            } catch {
            }
          }
          ;
          break;
        case EBMLId.ProjectionType:
          {
            if (!this.currentProjection)
              break;
            this.currentProjection.type = readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.ProjectionPoseYaw:
          {
            if (!this.currentProjection)
              break;
            this.currentProjection.yaw = readFloat(slice, size);
          }
          ;
          break;
        case EBMLId.ProjectionPosePitch:
          {
            if (!this.currentProjection)
              break;
            this.currentProjection.pitch = readFloat(slice, size);
          }
          ;
          break;
        case EBMLId.ProjectionPoseRoll:
          {
            if (!this.currentProjection)
              break;
            this.currentProjection.roll = readFloat(slice, size);
          }
          ;
          break;
        case EBMLId.Audio:
          {
            if (this.currentTrack?.info?.type !== "audio")
              break;
            this.readContiguousElements(slice.slice(dataStartPos, size));
          }
          ;
          break;
        case EBMLId.SamplingFrequency:
          {
            if (this.currentTrack?.info?.type !== "audio")
              break;
            const sampleRate = size === 0 ? 8e3 : readFloat(slice, size);
            if (!(sampleRate > 0) || !Number.isFinite(sampleRate)) {
              throw new Error("Invalid SamplingFrequency element: must be a positive, finite number.");
            }
            this.currentTrack.info.sampleRate = sampleRate;
          }
          ;
          break;
        case EBMLId.OutputSamplingFrequency:
          {
            if (this.currentTrack?.info?.type !== "audio")
              break;
            const outputSampleRate = readFloat(slice, size);
            if (!(outputSampleRate > 0) || !Number.isFinite(outputSampleRate)) {
              throw new Error("Invalid OutputSamplingFrequency element: must be a positive, finite number.");
            }
            this.currentTrack.info.outputSampleRate = outputSampleRate;
          }
          ;
          break;
        case EBMLId.Channels:
          {
            if (this.currentTrack?.info?.type !== "audio")
              break;
            const numberOfChannels = size === 0 ? 1 : readUnsignedInt(slice, size);
            if (numberOfChannels === 0) {
              throw new Error("Invalid Channels element: must not be 0.");
            }
            this.currentTrack.info.numberOfChannels = numberOfChannels;
          }
          ;
          break;
        case EBMLId.BitDepth:
          {
            if (this.currentTrack?.info?.type !== "audio")
              break;
            this.currentTrack.info.bitDepth = readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.CuePoint:
          {
            if (!this.currentSegment)
              break;
            this.readContiguousElements(slice.slice(dataStartPos, size));
            this.currentCueTime = null;
          }
          ;
          break;
        case EBMLId.CueTime:
          {
            this.currentCueTime = readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.CueTrackPositions:
          {
            if (this.currentCueTime === null || !this.currentSegment)
              break;
            const cuePoint = { time: this.currentCueTime, trackId: -1, clusterPosition: -1 };
            this.currentSegment.cuePoints.push(cuePoint);
            this.readContiguousElements(slice.slice(dataStartPos, size));
            if (cuePoint.trackId === -1 || cuePoint.clusterPosition === -1) {
              this.currentSegment.cuePoints.pop();
            }
          }
          ;
          break;
        case EBMLId.CueTrack:
          {
            const lastCuePoint = this.currentSegment?.cuePoints[this.currentSegment.cuePoints.length - 1];
            if (!lastCuePoint)
              break;
            lastCuePoint.trackId = readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.CueClusterPosition:
          {
            const lastCuePoint = this.currentSegment?.cuePoints[this.currentSegment.cuePoints.length - 1];
            if (!lastCuePoint)
              break;
            assert(this.currentSegment);
            lastCuePoint.clusterPosition = this.currentSegment.dataStartPos + readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.Timestamp:
          {
            if (!this.currentCluster)
              break;
            this.currentCluster.timestamp = readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.SimpleBlock:
          {
            if (!this.currentCluster)
              break;
            const blockSlice = slice.slice(dataStartPos, size);
            const trackNumber = readVarInt(blockSlice);
            if (trackNumber === null || blockSlice.remainingLength < 3)
              break;
            const trackData = this.getTrackDataInCluster(this.currentCluster, trackNumber);
            if (!trackData)
              break;
            const relativeTimestamp = readI16Be(blockSlice);
            const flags = readU8(blockSlice);
            const lacing = flags >> 1 & 3;
            const isKeyFrame = !!(flags & 128);
            const dataFilePos = blockSlice.filePos;
            const blockData = readBytes(blockSlice, blockSlice.remainingLength);
            trackData.blocks.push({
              timestamp: relativeTimestamp,
              // We'll add the cluster's timestamp to this later
              duration: 0,
              // Will set later
              isKeyFrame,
              data: blockData,
              dataFilePos,
              lacing,
              frames: [],
              // Will set later
              processed: false,
              mainAdditional: null
            });
          }
          ;
          break;
        case EBMLId.BlockGroup:
          {
            if (!this.currentCluster)
              break;
            this.readContiguousElements(slice.slice(dataStartPos, size));
            this.currentBlock = null;
          }
          ;
          break;
        case EBMLId.Block:
          {
            if (!this.currentCluster)
              break;
            const blockSlice = slice.slice(dataStartPos, size);
            const trackNumber = readVarInt(blockSlice);
            if (trackNumber === null || blockSlice.remainingLength < 3)
              break;
            const trackData = this.getTrackDataInCluster(this.currentCluster, trackNumber);
            if (!trackData)
              break;
            const relativeTimestamp = readI16Be(blockSlice);
            const flags = readU8(blockSlice);
            const lacing = flags >> 1 & 3;
            const dataFilePos = blockSlice.filePos;
            const blockData = readBytes(blockSlice, blockSlice.remainingLength);
            this.currentBlock = {
              timestamp: relativeTimestamp,
              // We'll add the cluster's timestamp to this later
              duration: 0,
              // Will set later
              isKeyFrame: true,
              data: blockData,
              dataFilePos,
              lacing,
              frames: [],
              // Will set later
              processed: false,
              mainAdditional: null
            };
            trackData.blocks.push(this.currentBlock);
          }
          ;
          break;
        case EBMLId.BlockAdditions:
          {
            this.readContiguousElements(slice.slice(dataStartPos, size));
          }
          ;
          break;
        case EBMLId.BlockMore:
          {
            const block = this.currentBlock;
            if (!block)
              break;
            const blockAdditional = {
              addId: 1,
              data: null
            };
            this.currentBlockAdditional = blockAdditional;
            this.readContiguousElements(slice.slice(dataStartPos, size));
            if (blockAdditional.data && blockAdditional.addId === 1) {
              block.mainAdditional = blockAdditional.data;
            }
            this.currentBlockAdditional = null;
          }
          ;
          break;
        case EBMLId.BlockAdditional:
          {
            if (!this.currentBlockAdditional)
              break;
            this.currentBlockAdditional.data = readBytes(slice, size);
          }
          ;
          break;
        case EBMLId.BlockAddID:
          {
            if (!this.currentBlockAdditional)
              break;
            this.currentBlockAdditional.addId = size === 0 ? 1 : readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.BlockDuration:
          {
            if (!this.currentBlock)
              break;
            this.currentBlock.duration = readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.ReferenceBlock:
          {
            if (!this.currentBlock)
              break;
            this.currentBlock.isKeyFrame = false;
          }
          ;
          break;
        case EBMLId.Tag:
          {
            this.currentTagTargetIsMovie = true;
            this.readContiguousElements(slice.slice(dataStartPos, size));
          }
          ;
          break;
        case EBMLId.Targets:
          {
            this.readContiguousElements(slice.slice(dataStartPos, size));
          }
          ;
          break;
        case EBMLId.TargetTypeValue:
          {
            const targetTypeValue = size === 0 ? 50 : readUnsignedInt(slice, size);
            if (targetTypeValue !== 50) {
              this.currentTagTargetIsMovie = false;
            }
          }
          ;
          break;
        case EBMLId.TagTrackUID:
        case EBMLId.TagEditionUID:
        case EBMLId.TagChapterUID:
        case EBMLId.TagAttachmentUID:
          {
            this.currentTagTargetIsMovie = false;
          }
          ;
          break;
        case EBMLId.SimpleTag:
          {
            if (!this.currentTagTargetIsMovie)
              break;
            this.currentSimpleTagName = null;
            this.readContiguousElements(slice.slice(dataStartPos, size));
          }
          ;
          break;
        case EBMLId.TagName:
          {
            this.currentSimpleTagName = readUnicodeString(slice, size);
          }
          ;
          break;
        case EBMLId.TagString:
          {
            if (!this.currentSimpleTagName)
              break;
            const value = readUnicodeString(slice, size);
            this.processTagValue(this.currentSimpleTagName, value);
          }
          ;
          break;
        case EBMLId.TagBinary:
          {
            if (!this.currentSimpleTagName)
              break;
            const value = readBytes(slice, size);
            this.processTagValue(this.currentSimpleTagName, value);
          }
          ;
          break;
        case EBMLId.AttachedFile:
          {
            if (!this.currentSegment || this.currentAttachedFile)
              break;
            this.currentAttachedFile = {
              fileUid: null,
              fileName: null,
              fileMediaType: null,
              fileData: null,
              fileDescription: null
            };
            this.readContiguousElements(slice.slice(dataStartPos, size));
            const tags = this.currentSegment.metadataTags;
            if (this.currentAttachedFile.fileUid && this.currentAttachedFile.fileData) {
              tags.raw ??= {};
              tags.raw[this.currentAttachedFile.fileUid.toString()] = new AttachedFile(this.currentAttachedFile.fileData, this.currentAttachedFile.fileMediaType ?? void 0, this.currentAttachedFile.fileName ?? void 0, this.currentAttachedFile.fileDescription ?? void 0);
            }
            if (this.currentAttachedFile.fileMediaType?.startsWith("image/") && this.currentAttachedFile.fileData) {
              const fileName = this.currentAttachedFile.fileName;
              let kind = "unknown";
              if (fileName) {
                const lowerName = fileName.toLowerCase();
                if (lowerName.startsWith("cover.")) {
                  kind = "coverFront";
                } else if (lowerName.startsWith("back.")) {
                  kind = "coverBack";
                }
              }
              tags.images ??= [];
              tags.images.push({
                data: this.currentAttachedFile.fileData,
                mimeType: this.currentAttachedFile.fileMediaType,
                kind,
                name: this.currentAttachedFile.fileName ?? void 0,
                description: this.currentAttachedFile.fileDescription ?? void 0
              });
            }
            this.currentAttachedFile = null;
          }
          ;
          break;
        case EBMLId.FileUID:
          {
            if (!this.currentAttachedFile)
              break;
            this.currentAttachedFile.fileUid = readUnsignedBigInt(slice, size);
          }
          ;
          break;
        case EBMLId.FileName:
          {
            if (!this.currentAttachedFile)
              break;
            this.currentAttachedFile.fileName = readUnicodeString(slice, size);
          }
          ;
          break;
        case EBMLId.FileMediaType:
          {
            if (!this.currentAttachedFile)
              break;
            this.currentAttachedFile.fileMediaType = readAsciiString(slice, size);
          }
          ;
          break;
        case EBMLId.FileData:
          {
            if (!this.currentAttachedFile)
              break;
            this.currentAttachedFile.fileData = readBytes(slice, size);
          }
          ;
          break;
        case EBMLId.FileDescription:
          {
            if (!this.currentAttachedFile)
              break;
            this.currentAttachedFile.fileDescription = readUnicodeString(slice, size);
          }
          ;
          break;
        case EBMLId.ContentEncodings:
          {
            const track = this.currentTrack;
            if (!track)
              break;
            this.readContiguousElements(slice.slice(dataStartPos, size));
            track.decodingInstructions.sort((a, b) => b.order - a.order);
          }
          ;
          break;
        case EBMLId.ContentEncoding:
          {
            const track = this.currentTrack;
            if (!track)
              break;
            const instruction = {
              order: 0,
              scope: ContentEncodingScope.Block,
              data: null
            };
            this.currentDecodingInstruction = instruction;
            this.readContiguousElements(slice.slice(dataStartPos, size));
            if (instruction.data) {
              track.decodingInstructions.push(instruction);
            }
            this.currentDecodingInstruction = null;
          }
          ;
          break;
        case EBMLId.ContentEncodingOrder:
          {
            if (!this.currentDecodingInstruction)
              break;
            this.currentDecodingInstruction.order = readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.ContentEncodingScope:
          {
            if (!this.currentDecodingInstruction)
              break;
            this.currentDecodingInstruction.scope = size === 0 ? ContentEncodingScope.Block : readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.ContentCompression:
          {
            if (!this.currentDecodingInstruction)
              break;
            this.currentDecodingInstruction.data = {
              type: "decompress",
              algorithm: ContentCompAlgo.Zlib,
              settings: null
            };
            this.readContiguousElements(slice.slice(dataStartPos, size));
          }
          ;
          break;
        case EBMLId.ContentCompAlgo:
          {
            if (this.currentDecodingInstruction?.data?.type !== "decompress")
              break;
            this.currentDecodingInstruction.data.algorithm = readUnsignedInt(slice, size);
          }
          ;
          break;
        case EBMLId.ContentCompSettings:
          {
            if (this.currentDecodingInstruction?.data?.type !== "decompress")
              break;
            this.currentDecodingInstruction.data.settings = readBytes(slice, size);
          }
          ;
          break;
        case EBMLId.ContentEncryption:
          {
            if (!this.currentDecodingInstruction)
              break;
            this.currentDecodingInstruction.data = {
              type: "decrypt"
            };
          }
          ;
          break;
      }
      slice.filePos = dataStartPos + size;
      return true;
    }
    decodeBlockData(track, rawData) {
      assert(track.decodingInstructions.length > 0);
      let currentData = rawData;
      for (const instruction of track.decodingInstructions) {
        assert(instruction.data);
        switch (instruction.data.type) {
          case "decompress":
            {
              switch (instruction.data.algorithm) {
                case ContentCompAlgo.HeaderStripping:
                  {
                    if (instruction.data.settings && instruction.data.settings.length > 0) {
                      const prefix = instruction.data.settings;
                      const newData = new Uint8Array(prefix.length + currentData.length);
                      newData.set(prefix, 0);
                      newData.set(currentData, prefix.length);
                      currentData = newData;
                    }
                  }
                  ;
                  break;
                default:
                  {
                  }
                  ;
              }
            }
            ;
            break;
          default:
            {
            }
            ;
        }
      }
      return currentData;
    }
    processTagValue(name, value) {
      if (!this.currentSegment?.metadataTags)
        return;
      const metadataTags = this.currentSegment.metadataTags;
      metadataTags.raw ??= {};
      metadataTags.raw[name] ??= value;
      if (typeof value === "string") {
        switch (name.toLowerCase()) {
          case "title":
            {
              metadataTags.title ??= value;
            }
            ;
            break;
          case "description":
            {
              metadataTags.description ??= value;
            }
            ;
            break;
          case "artist":
            {
              metadataTags.artist ??= value;
            }
            ;
            break;
          case "album":
            {
              metadataTags.album ??= value;
            }
            ;
            break;
          case "album_artist":
            {
              metadataTags.albumArtist ??= value;
            }
            ;
            break;
          case "genre":
            {
              metadataTags.genre ??= value;
            }
            ;
            break;
          case "bpm":
            {
              const bpm = Number.parseInt(value, 10);
              if (Number.isInteger(bpm) && bpm > 0) {
                metadataTags.beatsPerMinute ??= bpm;
              }
            }
            ;
            break;
          case "comment":
            {
              metadataTags.comment ??= value;
            }
            ;
            break;
          case "lyrics":
            {
              metadataTags.lyrics ??= value;
            }
            ;
            break;
          case "date":
            {
              const date = parseIsoSuffix(value);
              if (date) {
                metadataTags.date ??= date;
              }
            }
            ;
            break;
          case "track_number":
          case "part_number":
            {
              const parts = value.split("/");
              const trackNum = Number.parseInt(parts[0], 10);
              const tracksTotal = parts[1] && Number.parseInt(parts[1], 10);
              if (Number.isInteger(trackNum) && trackNum > 0) {
                metadataTags.trackNumber ??= trackNum;
              }
              if (tracksTotal && Number.isInteger(tracksTotal) && tracksTotal > 0) {
                metadataTags.tracksTotal ??= tracksTotal;
              }
            }
            ;
            break;
          case "disc_number":
          case "disc":
            {
              const discParts = value.split("/");
              const discNum = Number.parseInt(discParts[0], 10);
              const discsTotal = discParts[1] && Number.parseInt(discParts[1], 10);
              if (Number.isInteger(discNum) && discNum > 0) {
                metadataTags.discNumber ??= discNum;
              }
              if (discsTotal && Number.isInteger(discsTotal) && discsTotal > 0) {
                metadataTags.discsTotal ??= discsTotal;
              }
            }
            ;
            break;
        }
      }
    }
    getDurationFromMetadata(segment) {
      if (segment.duration <= 0) {
        return null;
      }
      const minCodecDelay = Math.min(...segment.tracks.map((x) => x.codecDelay));
      return (segment.duration - minCodecDelay) / segment.timestampFactor;
    }
  };
  var MatroskaTrackBacking = class {
    constructor(internalTrack) {
      this.internalTrack = internalTrack;
      this.packetToClusterLocation = /* @__PURE__ */ new WeakMap();
    }
    getNumber() {
      const demuxer = this.internalTrack.demuxer;
      const trackType = this.internalTrack.trackBacking.getType();
      let number = 0;
      for (const segment of demuxer.segments) {
        for (const track of segment.tracks) {
          if (track.trackBacking.getType() === trackType) {
            number++;
          }
          if (track === this.internalTrack) {
            return number;
          }
        }
      }
      assert(false);
    }
    getCodec() {
      throw new Error("Not implemented on base class.");
    }
    getInternalCodecId() {
      return this.internalTrack.codecId;
    }
    getName() {
      return this.internalTrack.name;
    }
    getLanguageCode() {
      return this.internalTrack.languageCode;
    }
    getTimeResolution() {
      return this.internalTrack.segment.timestampFactor;
    }
    isRelativeToUnixEpoch() {
      return false;
    }
    getUnixTimeForTimestamp() {
      return null;
    }
    getDisposition() {
      return this.internalTrack.disposition;
    }
    getPairingMask() {
      return 1n;
    }
    getBitrate() {
      return null;
    }
    getAverageBitrate() {
      return null;
    }
    async getDurationFromMetadata() {
      return this.internalTrack.demuxer.getDurationFromMetadata(this.internalTrack.segment);
    }
    async getLiveRefreshInterval() {
      return null;
    }
    async getFirstPacket(options) {
      return this.doPacketLookup(
        null,
        (cluster) => {
          const trackData = cluster.trackData.get(this.internalTrack.id);
          if (trackData) {
            return {
              blockIndex: 0,
              correctBlockFound: true
            };
          }
          return {
            blockIndex: -1,
            correctBlockFound: false
          };
        },
        -Infinity,
        // Use -Infinity as a search timestamp to avoid using the cues
        Infinity,
        () => 0,
        options
      );
    }
    intoTimescale(timestamp) {
      return roundIfAlmostInteger(timestamp * this.internalTrack.segment.timestampFactor) + this.internalTrack.codecDelay;
    }
    async getPacket(timestamp, options) {
      const timestampInTimescale = this.intoTimescale(timestamp);
      return this.doPacketLookup(null, (cluster) => {
        const trackData = cluster.trackData.get(this.internalTrack.id);
        if (!trackData) {
          return { blockIndex: -1, correctBlockFound: false };
        }
        const index = binarySearchLessOrEqual(trackData.presentationTimestamps, timestampInTimescale, (x) => x.timestamp);
        const blockIndex = index !== -1 ? trackData.presentationTimestamps[index].blockIndex : -1;
        const correctBlockFound = index !== -1 && timestampInTimescale < trackData.endTimestamp;
        return { blockIndex, correctBlockFound };
      }, timestampInTimescale, timestampInTimescale, (block) => {
        let frameIndex = block.frames.length - 1;
        while (frameIndex > 0 && getBlockFrameTimestamp(block, frameIndex) > timestampInTimescale) {
          frameIndex--;
        }
        return frameIndex;
      }, options);
    }
    async getNextPacket(packet, options) {
      const locationInCluster = this.packetToClusterLocation.get(packet);
      if (locationInCluster === void 0) {
        throw new Error("Packet was not created from this track.");
      }
      const { cluster, blockIndex, frameIndex } = locationInCluster;
      const block = cluster.trackData.get(this.internalTrack.id).blocks[blockIndex];
      if (frameIndex + 1 < block.frames.length) {
        return this.fetchPacketInCluster(cluster, blockIndex, () => frameIndex + 1, options);
      }
      return this.doPacketLookup(
        locationInCluster.cluster,
        (cluster2) => {
          if (cluster2 === locationInCluster.cluster) {
            const trackData = cluster2.trackData.get(this.internalTrack.id);
            if (locationInCluster.blockIndex + 1 < trackData.blocks.length) {
              return {
                blockIndex: locationInCluster.blockIndex + 1,
                correctBlockFound: true
              };
            }
          } else {
            const trackData = cluster2.trackData.get(this.internalTrack.id);
            if (trackData) {
              return {
                blockIndex: 0,
                correctBlockFound: true
              };
            }
          }
          return {
            blockIndex: -1,
            correctBlockFound: false
          };
        },
        -Infinity,
        // Use -Infinity as a search timestamp to avoid using the cues
        Infinity,
        () => 0,
        options
      );
    }
    async getKeyPacket(timestamp, options) {
      const timestampInTimescale = this.intoTimescale(timestamp);
      return this.doPacketLookup(null, (cluster) => {
        const trackData = cluster.trackData.get(this.internalTrack.id);
        if (!trackData) {
          return { blockIndex: -1, correctBlockFound: false };
        }
        const index = findLastIndex(trackData.presentationTimestamps, (x) => {
          const block = trackData.blocks[x.blockIndex];
          return block.isKeyFrame && x.timestamp <= timestampInTimescale;
        });
        const blockIndex = index !== -1 ? trackData.presentationTimestamps[index].blockIndex : -1;
        const correctBlockFound = index !== -1 && timestampInTimescale < trackData.endTimestamp;
        return { blockIndex, correctBlockFound };
      }, timestampInTimescale, timestampInTimescale, (block) => {
        for (let i = block.frames.length - 1; i > 0; i--) {
          if (block.frames[i].isKeyFrame && getBlockFrameTimestamp(block, i) <= timestampInTimescale) {
            return i;
          }
        }
        return block.frames.findIndex((x) => x.isKeyFrame);
      }, options, true);
    }
    async getNextKeyPacket(packet, options) {
      const locationInCluster = this.packetToClusterLocation.get(packet);
      if (locationInCluster === void 0) {
        throw new Error("Packet was not created from this track.");
      }
      const { cluster, blockIndex, frameIndex } = locationInCluster;
      const block = cluster.trackData.get(this.internalTrack.id).blocks[blockIndex];
      const nextKeyFrameIndex = block.frames.findIndex((x, i) => i > frameIndex && x.isKeyFrame);
      if (nextKeyFrameIndex !== -1) {
        return this.fetchPacketInCluster(cluster, blockIndex, () => nextKeyFrameIndex, options);
      }
      return this.doPacketLookup(
        locationInCluster.cluster,
        (cluster2) => {
          if (cluster2 === locationInCluster.cluster) {
            const trackData = cluster2.trackData.get(this.internalTrack.id);
            for (let i = locationInCluster.blockIndex + 1; i < trackData.blocks.length; i++) {
              if (trackData.blocks[i].isKeyFrame) {
                return {
                  blockIndex: i,
                  correctBlockFound: true
                };
              }
            }
          } else {
            const trackData = cluster2.trackData.get(this.internalTrack.id);
            if (trackData && trackData.hasKeyFrame) {
              const keyFrameIndex = trackData.blocks.findIndex((x) => x.isKeyFrame);
              assert(keyFrameIndex !== -1);
              return {
                blockIndex: keyFrameIndex,
                correctBlockFound: true
              };
            }
          }
          return {
            blockIndex: -1,
            correctBlockFound: false
          };
        },
        -Infinity,
        // Use -Infinity as a search timestamp to avoid using the cues
        Infinity,
        (block2) => block2.frames.findIndex((x) => x.isKeyFrame),
        options
      );
    }
    async doPacketLookup(startCluster, getMatchInCluster, searchTimestamp, latestTimestamp, getFrameIndex, options, requireKeyFrame = false) {
      const location2 = await this.performClusterLookup(startCluster, getMatchInCluster, searchTimestamp, latestTimestamp, requireKeyFrame);
      return location2 && this.fetchPacketInCluster(location2.cluster, location2.blockIndex, getFrameIndex, options);
    }
    async fetchPacketInCluster(cluster, blockIndex, getFrameIndex, options) {
      const trackData = cluster.trackData.get(this.internalTrack.id);
      const block = trackData.blocks[blockIndex];
      assert(block);
      const { demuxer, decodingInstructions, info } = this.internalTrack;
      const isProres = info?.codec === "prores";
      if (!block.processed && (decodingInstructions.length > 0 || isProres)) {
        const frameDatas = block.frames.map((frame2) => {
          let frameData2 = block.data.subarray(frame2.offset, frame2.offset + frame2.size);
          if (decodingInstructions.length > 0) {
            frameData2 = demuxer.decodeBlockData(this.internalTrack, frameData2);
          }
          if (isProres) {
            const hasFrameContainer = frameData2.length >= 8 && frameData2[4] === 105 && frameData2[5] === 99 && frameData2[6] === 112 && frameData2[7] === 102;
            if (!hasFrameContainer) {
              const newData = new Uint8Array(frameData2.length + 8);
              const newDataView = toDataView(newData);
              newDataView.setUint32(0, newData.length, false);
              newData[4] = 105;
              newData[5] = 99;
              newData[6] = 112;
              newData[7] = 102;
              newData.set(frameData2, 8);
              frameData2 = newData;
            }
          }
          return frameData2;
        });
        let offset = 0;
        for (let i = 0; i < frameDatas.length; i++) {
          block.frames[i].offset = offset;
          block.frames[i].size = frameDatas[i].byteLength;
          offset += frameDatas[i].byteLength;
        }
        if (frameDatas.length === 1) {
          block.data = frameDatas[0];
        } else {
          block.data = new Uint8Array(offset);
          for (let i = 0; i < frameDatas.length; i++) {
            block.data.set(frameDatas[i], block.frames[i].offset);
          }
        }
      }
      block.processed = true;
      if (!trackData.lastBlockDurationResolved && block.duration === 0 && blockIndex === last(trackData.presentationTimestamps).blockIndex) {
        const nextLocation = await this.performClusterLookup(
          cluster,
          (otherCluster) => {
            if (otherCluster !== cluster && otherCluster.trackData.has(this.internalTrack.id)) {
              return {
                blockIndex: 0,
                correctBlockFound: true
              };
            }
            return {
              blockIndex: -1,
              correctBlockFound: false
            };
          },
          -Infinity,
          // Use -Infinity as a search timestamp to avoid using the cues
          Infinity
        );
        if (nextLocation) {
          const nextTimestamp = nextLocation.cluster.trackData.get(this.internalTrack.id).startTimestamp;
          if (nextTimestamp > block.timestamp) {
            block.duration = nextTimestamp - block.timestamp;
            trackData.endTimestamp = nextTimestamp;
          }
        } else if (info?.type === "audio" && info.codec) {
          const decoderConfig = {
            codec: extractAudioCodecString(info),
            numberOfChannels: info.numberOfChannels,
            sampleRate: info.sampleRate,
            description: info.codecDescription ?? void 0
          };
          try {
            let durationInSeconds = 0;
            let previousData = null;
            for (const frame2 of block.frames) {
              const frameData2 = block.data.subarray(frame2.offset, frame2.offset + frame2.size);
              durationInSeconds += getAudioPacketDuration(info.codec, decoderConfig, frameData2, previousData);
              previousData = frameData2;
            }
            block.duration = Math.round(this.internalTrack.segment.timestampFactor * durationInSeconds);
            trackData.endTimestamp = block.timestamp + block.duration;
          } catch {
          }
        }
        trackData.lastBlockDurationResolved = true;
      }
      const frameIndex = getFrameIndex(block);
      const frame = block.frames[frameIndex];
      assert(frame);
      const frameData = block.data.subarray(frame.offset, frame.offset + frame.size);
      const data = options.metadataOnly ? PLACEHOLDER_DATA : frameData;
      const { codecDelay, segment } = this.internalTrack;
      const frameTimestamp = getBlockFrameTimestamp(block, frameIndex);
      const timestamp = (frameTimestamp - codecDelay) / segment.timestampFactor;
      const duration = (getBlockFrameTimestamp(block, frameIndex + 1) - frameTimestamp) / segment.timestampFactor;
      const sideData = {};
      if (block.mainAdditional && info?.type === "video" && info.alphaMode) {
        sideData.alpha = options.metadataOnly ? PLACEHOLDER_DATA : block.mainAdditional;
        sideData.alphaByteLength = block.mainAdditional.byteLength;
      }
      const packet = new EncodedPacket(
        data,
        frame.isKeyFrame ? "key" : "delta",
        timestamp,
        duration,
        frame.filePos,
        // Makes for a unique sequence number
        frameData.byteLength,
        sideData
      );
      this.packetToClusterLocation.set(packet, {
        cluster,
        blockIndex,
        frameIndex
      });
      return packet;
    }
    /** Looks for a block in the clusters while trying to load as few clusters as possible to retrieve it. */
    async performClusterLookup(startCluster, getMatchInCluster, searchTimestamp, latestTimestamp, requireKeyFrame = false) {
      const { demuxer, segment, cuePoints, clusterPositionCache } = this.internalTrack;
      let bestCluster = null;
      let bestBlockIndex = -1;
      if (startCluster) {
        const { blockIndex, correctBlockFound } = getMatchInCluster(startCluster);
        if (correctBlockFound) {
          return {
            cluster: startCluster,
            blockIndex
          };
        }
        if (blockIndex !== -1) {
          bestCluster = startCluster;
          bestBlockIndex = blockIndex;
        }
      }
      let cuePointIndex = binarySearchLessOrEqual(cuePoints, searchTimestamp, (x) => x.time);
      let positionCacheIndex = binarySearchLessOrEqual(clusterPositionCache, searchTimestamp, (x) => x.startTimestamp);
      let stopPos = Infinity;
      while (true) {
        while (cuePointIndex !== -1 && cuePoints[cuePointIndex].clusterPosition >= stopPos) {
          cuePointIndex--;
        }
        while (positionCacheIndex !== -1 && (clusterPositionCache[positionCacheIndex].elementStartPos >= stopPos || requireKeyFrame && !clusterPositionCache[positionCacheIndex].hasKeyFrame)) {
          positionCacheIndex--;
        }
        const lookupEntryPosition = Math.max(cuePoints[cuePointIndex]?.clusterPosition ?? 0, clusterPositionCache[positionCacheIndex]?.elementStartPos ?? 0) || null;
        let currentPos;
        let currentCluster = null;
        if (!startCluster) {
          currentPos = lookupEntryPosition ?? segment.clusterSeekStartPos;
        } else {
          if (lookupEntryPosition === null || startCluster.elementStartPos >= lookupEntryPosition) {
            currentPos = startCluster.elementEndPos;
            currentCluster = startCluster;
          } else {
            currentPos = lookupEntryPosition;
          }
        }
        const scanStartPos = currentCluster ? currentCluster.elementStartPos : currentPos;
        while ((segment.elementEndPos === null || currentPos <= segment.elementEndPos - MIN_HEADER_SIZE) && currentPos < stopPos) {
          if (currentCluster) {
            const trackData = currentCluster.trackData.get(this.internalTrack.id);
            if (trackData && trackData.startTimestamp > latestTimestamp) {
              break;
            }
            currentCluster = null;
          }
          const summary = segment.clusterSummaries.get(currentPos);
          if (summary && !summary.trackIds.has(this.internalTrack.id)) {
            currentPos = summary.elementEndPos;
            continue;
          }
          let slice = demuxer.reader.requestSliceRange(currentPos, MIN_HEADER_SIZE, MAX_HEADER_SIZE);
          if (isThenable(slice))
            slice = await slice;
          if (!slice)
            break;
          const elementStartPos = currentPos;
          const elementHeader = readElementHeader(slice);
          if (segment.elementEndPos === null && elementHeader && LEVEL_0_EBML_IDS.includes(elementHeader.id)) {
            segment.elementEndPos = elementStartPos;
            break;
          }
          if (!elementHeader || !LEVEL_1_EBML_IDS.includes(elementHeader.id) && elementHeader.id !== EBMLId.Void) {
            const nextPos = await resync(demuxer.reader, elementStartPos + 1, LEVEL_1_EBML_IDS, Math.min(segment.elementEndPos ?? Infinity, elementStartPos + MAX_RESYNC_LENGTH));
            if (nextPos) {
              currentPos = nextPos;
              continue;
            } else {
              break;
            }
          }
          const id = elementHeader.id;
          let size = elementHeader.size;
          const dataStartPos = slice.filePos;
          if (id === EBMLId.Cluster) {
            currentCluster = await demuxer.readCluster(elementStartPos, segment);
            size = currentCluster.elementEndPos - dataStartPos;
            const { blockIndex, correctBlockFound } = getMatchInCluster(currentCluster);
            if (correctBlockFound) {
              return {
                cluster: currentCluster,
                blockIndex
              };
            }
            if (blockIndex !== -1) {
              bestCluster = currentCluster;
              bestBlockIndex = blockIndex;
            }
          }
          if (size === void 0) {
            assert(id !== EBMLId.Cluster);
            const nextElementPos = await searchForNextElementId(demuxer.reader, dataStartPos, LEVEL_0_AND_1_EBML_IDS, segment.elementEndPos);
            size = nextElementPos.pos - dataStartPos;
          }
          currentPos = dataStartPos + size;
        }
        if (lookupEntryPosition === null || bestCluster && bestCluster.elementStartPos >= lookupEntryPosition) {
          break;
        }
        stopPos = scanStartPos;
        startCluster = null;
      }
      if (bestCluster) {
        return {
          cluster: bestCluster,
          blockIndex: bestBlockIndex
        };
      }
      return null;
    }
  };
  var getBlockFrameTimestamp = (block, frameIndex) => {
    return block.timestamp + Math.floor(block.duration * frameIndex / block.frames.length);
  };
  var MatroskaVideoTrackBacking = class extends MatroskaTrackBacking {
    constructor(internalTrack) {
      super(internalTrack);
      this.decoderConfigPromise = null;
    }
    getType() {
      return "video";
    }
    getCodec() {
      return this.internalTrack.info.codec;
    }
    getCodedWidth() {
      return this.internalTrack.info.width;
    }
    getCodedHeight() {
      return this.internalTrack.info.height;
    }
    getSquarePixelWidth() {
      return this.internalTrack.info.squarePixelWidth;
    }
    getSquarePixelHeight() {
      return this.internalTrack.info.squarePixelHeight;
    }
    getTransformationMatrix() {
      const info = this.internalTrack.info;
      const linear = multiplyMatrices(scaleMatrix(info.horizontalScale, info.verticalScale), rotationMatrix(info.rotation));
      return centeredTransformationMatrix(linear, info.width, info.height);
    }
    async getColorSpace() {
      const decoderConfig = await this.getDecoderConfig();
      if (!decoderConfig) {
        return this.internalTrack.info.colorSpace;
      }
      return {
        primaries: decoderConfig.colorSpace?.primaries,
        transfer: decoderConfig.colorSpace?.transfer,
        matrix: decoderConfig.colorSpace?.matrix,
        fullRange: decoderConfig.colorSpace?.fullRange
      };
    }
    async canBeTransparent() {
      return this.internalTrack.info.alphaMode || this.internalTrack.info.codec === "prores" && (this.internalTrack.info.proresFormat === "ap4h" || this.internalTrack.info.proresFormat === "ap4x");
    }
    async getDecoderConfig() {
      if (!this.internalTrack.info.codec) {
        return null;
      }
      return this.decoderConfigPromise ??= (async () => {
        const codecPrivate = this.internalTrack.codecPrivate;
        let av1CodecInfo = this.internalTrack.info.codec === "av1" && codecPrivate ? extractAv1CodecInfoFromPacket(codecPrivate.subarray(4)) : null;
        let firstPacket = null;
        const needsPacketForAdditionalInfo = this.internalTrack.info.codec === "vp9" || this.internalTrack.info.codec === "av1" && !av1CodecInfo || this.internalTrack.info.codec === "prores" || this.internalTrack.info.codec === "avc" && !this.internalTrack.info.codecDescription || this.internalTrack.info.codec === "hevc" && !this.internalTrack.info.codecDescription;
        if (needsPacketForAdditionalInfo) {
          firstPacket = await this.getFirstPacket({});
        }
        if (this.internalTrack.info.codec === "av1" && firstPacket) {
          av1CodecInfo = extractAv1CodecInfoFromPacket(firstPacket.data);
        }
        const codecInfo = {
          width: this.internalTrack.info.width,
          height: this.internalTrack.info.height,
          codec: this.internalTrack.info.codec,
          codecDescription: this.internalTrack.info.codecDescription,
          colorSpace: this.internalTrack.info.colorSpace,
          avcType: 1,
          // We don't know better (or do we?) so just assume 'avc1'
          avcCodecInfo: this.internalTrack.info.codec === "avc" && firstPacket ? extractAvcDecoderConfigurationRecord(firstPacket.data) : null,
          hevcType: "hev1",
          // Matroska doesn't promise that parameter sets stay out of the blocks
          hevcCodecInfo: this.internalTrack.info.codec === "hevc" && firstPacket ? extractHevcDecoderConfigurationRecord(firstPacket.data) : null,
          vp9CodecInfo: this.internalTrack.info.codec === "vp9" && firstPacket ? extractVp9CodecInfoFromPacket(firstPacket.data) : null,
          av1CodecInfo,
          proresCodecInfo: this.internalTrack.info.codec === "prores" && firstPacket ? extractProresCodecInfoFromPacket(firstPacket.data) : null,
          proresFormat: this.internalTrack.info.proresFormat
        };
        if (!colorSpaceIsComplete(this.internalTrack.info.colorSpace)) {
          const colorSpace = extractColorSpace(codecInfo);
          this.internalTrack.info.colorSpace.primaries ??= colorSpace.primaries;
          this.internalTrack.info.colorSpace.transfer ??= colorSpace.transfer;
          this.internalTrack.info.colorSpace.matrix ??= colorSpace.matrix;
          this.internalTrack.info.colorSpace.fullRange ??= colorSpace.fullRange;
        }
        const config = {
          codec: extractVideoCodecString(codecInfo),
          codedWidth: this.internalTrack.info.width,
          codedHeight: this.internalTrack.info.height,
          description: this.internalTrack.info.codecDescription ?? void 0,
          colorSpace: this.internalTrack.info.colorSpace
        };
        if (this.internalTrack.info.width !== this.internalTrack.info.squarePixelWidth || this.internalTrack.info.height !== this.internalTrack.info.squarePixelHeight) {
          config.displayAspectWidth = this.internalTrack.info.squarePixelWidth;
          config.displayAspectHeight = this.internalTrack.info.squarePixelHeight;
        }
        return config;
      })();
    }
  };
  var MatroskaAudioTrackBacking = class extends MatroskaTrackBacking {
    constructor(internalTrack) {
      super(internalTrack);
      this.decoderConfigPromise = null;
    }
    getType() {
      return "audio";
    }
    getCodec() {
      return this.internalTrack.info.codec;
    }
    getNumberOfChannels() {
      return this.internalTrack.info.numberOfChannels;
    }
    getSampleRate() {
      return this.internalTrack.info.sampleRate;
    }
    async getDecoderConfig() {
      if (!this.internalTrack.info.codec) {
        return null;
      }
      return this.decoderConfigPromise ??= (async () => {
        if (this.internalTrack.info.codec === "dts" && !this.internalTrack.info.dtsFormat) {
          const firstPacket = await this.getFirstPacket({});
          this.internalTrack.info.dtsFormat = firstPacket && extractDtsFourCcFromPacket(firstPacket.data);
        }
        return {
          codec: extractAudioCodecString({
            codec: this.internalTrack.info.codec,
            codecDescription: this.internalTrack.info.codecDescription,
            aacCodecInfo: this.internalTrack.info.aacCodecInfo,
            dtsFormat: this.internalTrack.info.dtsFormat
          }),
          numberOfChannels: this.internalTrack.info.numberOfChannels,
          sampleRate: this.internalTrack.info.sampleRate,
          description: this.internalTrack.info.codecDescription ?? void 0
        };
      })();
    }
  };

  // node_modules/mediabunny/dist/modules/src/ogg/ogg-misc.js
  var OGG_CRC_POLYNOMIAL = 79764919;
  var OGG_CRC_TABLE = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let crc = n << 24;
    for (let k = 0; k < 8; k++) {
      crc = crc & 2147483648 ? crc << 1 ^ OGG_CRC_POLYNOMIAL : crc << 1;
    }
    OGG_CRC_TABLE[n] = crc >>> 0 & 4294967295;
  }
  var extractSampleMetadata = (data, codecInfo, vorbisLastBlocksize) => {
    let durationInSamples = 0;
    let currentBlocksize = null;
    if (data.length > 0) {
      if (codecInfo.codec === "vorbis") {
        assert(codecInfo.vorbisInfo);
        const vorbisModeCount = codecInfo.vorbisInfo.modeBlockflags.length;
        const bitCount = ilog(vorbisModeCount - 1);
        const modeMask = (1 << bitCount) - 1 << 1;
        const modeNumber = (data[0] & modeMask) >> 1;
        if (modeNumber >= codecInfo.vorbisInfo.modeBlockflags.length) {
          throw new Error("Invalid mode number.");
        }
        let prevBlocksize = vorbisLastBlocksize ?? codecInfo.vorbisInfo.blocksizes[0];
        const blockflag = codecInfo.vorbisInfo.modeBlockflags[modeNumber];
        currentBlocksize = codecInfo.vorbisInfo.blocksizes[blockflag];
        if (blockflag === 1) {
          const prevMask = (modeMask | 1) + 1;
          const flag = data[0] & prevMask ? 1 : 0;
          prevBlocksize = codecInfo.vorbisInfo.blocksizes[flag];
        }
        durationInSamples = prevBlocksize + currentBlocksize >> 2;
      } else if (codecInfo.codec === "opus") {
        const toc = parseOpusTocByte(data);
        durationInSamples = toc.durationInSamples;
      }
    }
    return {
      durationInSamples,
      vorbisBlockSize: currentBlocksize
    };
  };

  // node_modules/mediabunny/dist/modules/src/flac/flac-misc.js
  var getBlockSizeOrUncommon = (bits) => {
    if (bits === 0) {
      return null;
    } else if (bits === 1) {
      return 192;
    } else if (bits >= 2 && bits <= 5) {
      return 144 * 2 ** bits;
    } else if (bits === 6) {
      return "uncommon-u8";
    } else if (bits === 7) {
      return "uncommon-u16";
    } else if (bits >= 8 && bits <= 15) {
      return 2 ** bits;
    } else {
      return null;
    }
  };
  var getSampleRateOrUncommon = (sampleRateBits, streamInfoSampleRate) => {
    switch (sampleRateBits) {
      case 0:
        return streamInfoSampleRate;
      case 1:
        return 88200;
      case 2:
        return 176400;
      case 3:
        return 192e3;
      case 4:
        return 8e3;
      case 5:
        return 16e3;
      case 6:
        return 22050;
      case 7:
        return 24e3;
      case 8:
        return 32e3;
      case 9:
        return 44100;
      case 10:
        return 48e3;
      case 11:
        return 96e3;
      case 12:
        return "uncommon-u8";
      case 13:
        return "uncommon-u16";
      case 14:
        return "uncommon-u16-10";
      default:
        return null;
    }
  };
  var readCodedNumber = (fileSlice) => {
    let ones = 0;
    const bitstream1 = new Bitstream(readBytes(fileSlice, 1));
    while (bitstream1.readBits(1) === 1) {
      ones++;
    }
    if (ones === 0) {
      return bitstream1.readBits(7);
    }
    const bitArray = [];
    const extraBytes = ones - 1;
    const bitstream2 = new Bitstream(readBytes(fileSlice, extraBytes));
    const firstByteBits = 8 - ones - 1;
    for (let i = 0; i < firstByteBits; i++) {
      bitArray.unshift(bitstream1.readBits(1));
    }
    for (let i = 0; i < extraBytes; i++) {
      for (let j = 0; j < 8; j++) {
        const val = bitstream2.readBits(1);
        if (j < 2) {
          continue;
        }
        bitArray.unshift(val);
      }
    }
    const encoded = bitArray.reduce((acc, bit, index) => {
      return acc + bit * 2 ** index;
    }, 0);
    return encoded;
  };
  var readBlockSize = (slice, blockSizeBits) => {
    if (blockSizeBits === "uncommon-u16") {
      return readU16Be(slice) + 1;
    } else if (blockSizeBits === "uncommon-u8") {
      return readU8(slice) + 1;
    } else if (typeof blockSizeBits === "number") {
      return blockSizeBits;
    } else {
      assertNever(blockSizeBits);
      assert(false);
    }
  };
  var readSampleRate = (slice, sampleRateOrUncommon) => {
    if (sampleRateOrUncommon === "uncommon-u16") {
      return readU16Be(slice);
    }
    if (sampleRateOrUncommon === "uncommon-u16-10") {
      return readU16Be(slice) * 10;
    }
    if (sampleRateOrUncommon === "uncommon-u8") {
      return 1e3 * readU8(slice);
    }
    if (typeof sampleRateOrUncommon === "number") {
      return sampleRateOrUncommon;
    }
    return null;
  };

  // node_modules/mediabunny/dist/modules/src/source.js
  polyfillSymbolDispose();
  var DEFAULT_MIN_READ_POSITION = 0;
  var DEFAULT_MAX_READ_POSITION = Infinity;
  var Source = class extends EventEmitter {
    constructor() {
      super();
      this._disposed = false;
      this._refCount = 0;
      this._usedForHls = false;
      this._refFinalizationRegistry = null;
      this._sizePromise = null;
      this.onread = null;
      if (typeof FinalizationRegistry !== "undefined") {
        this._refFinalizationRegistry = new FinalizationRegistry((source) => {
          source._decrementRefCount();
        });
      }
    }
    /**
     * Resolves with the total size of the file in bytes. This function is memoized, meaning only the first call
     * will retrieve the size.
     *
     * Returns null if the source is unsized.
     */
    async getSizeOrNull() {
      if (this._disposed) {
        throw new InputDisposedError();
      }
      return this._sizePromise ??= (async () => {
        let size = this._getFileSize();
        if (size !== void 0) {
          return size;
        }
        await this._read(0, 1, DEFAULT_MIN_READ_POSITION, DEFAULT_MAX_READ_POSITION);
        size = this._getFileSize();
        assert(size !== void 0);
        return size;
      })();
    }
    /**
     * Resolves with the total size of the file in bytes. This function is memoized, meaning only the first call
     * will retrieve the size.
     *
     * Throws an error if the source is unsized.
     */
    async getSize() {
      if (this._disposed) {
        throw new InputDisposedError();
      }
      const result = await this.getSizeOrNull();
      if (result === null) {
        throw new Error("Cannot determine the size of an unsized source.");
      }
      return result;
    }
    /**
     * Returns a new {@link RangedSource} that maps data onto this source using the given offset and length. If a length
     * is not provided, the ranged source spans until the end of this source's data.
     *
     * Useful for reading files that are embedded within larger files.
     */
    slice(offset, length) {
      if (!Number.isInteger(offset) || offset < 0) {
        throw new TypeError("offset must be a non-negative integer.");
      }
      if (length !== void 0 && (!Number.isInteger(length) || length < 0)) {
        throw new TypeError("length, when provided, must be a non-negative integer.");
      }
      return new RangedSource(this, offset, length);
    }
    /** @internal */
    _dispatchRead(start, end) {
      this.onread?.(start, end);
      this._emit("read", { start, end });
    }
    /**
     * Creates a new `SourceRef` pointing to this source. You are expected to call `.free()` on said `SourceRef` when
     * you're done with it.
     */
    ref() {
      return new SourceRef(this);
    }
    /** @internal */
    _incrementRefCount() {
      this._refCount++;
    }
    /** @internal */
    _decrementRefCount() {
      this._refCount--;
      if (this._refCount === 0) {
        this._dispose();
        this._disposed = true;
      }
    }
  };
  var SourceRef = class {
    /** @internal */
    constructor(source) {
      this._freed = false;
      if (source._disposed) {
        throw new Error("Cannot ref a disposed source.");
      }
      source._incrementRefCount();
      source._refFinalizationRegistry?.register(this, source, this);
      this._source = source;
    }
    /** The {@link Source} this ref references. Accessing this field throws an error after having freed the ref. */
    get source() {
      if (!this._source) {
        throw new Error("Can't get source; ref has already been freed.");
      }
      return this._source;
    }
    /** Whether or not this reference has been freed via {@link SourceRef.free}. */
    get freed() {
      return this._freed;
    }
    /**
     * Frees the ref, decrementing the source's internal reference count. If the source's internal reference count
     * reaches zero, it gets disposed. To catch bugs, this method throws if the ref is already freed.
     */
    free() {
      if (this._freed) {
        throw new Error("Illegal operation: double free on SourceRef.");
      }
      const source = this.source;
      assert(source._refCount > 0);
      source._decrementRefCount();
      source._refFinalizationRegistry?.unregister(this);
      this._freed = true;
      this._source = null;
    }
    /**
     * Calls {@link SourceRef.free}.
     */
    [Symbol.dispose]() {
      if (!this.freed) {
        this.free();
      }
    }
  };
  var PathedSource = class extends Source {
    constructor(rootPath, requestHandler) {
      if (typeof rootPath !== "string") {
        throw new TypeError("rootPath must be a string.");
      }
      if (typeof requestHandler !== "function") {
        throw new TypeError("requestHandler must be a function.");
      }
      super();
      this.rootPath = rootPath;
      this.requestHandler = requestHandler;
    }
    /** @internal */
    _resolveRequest(request) {
      const result = this.requestHandler(request);
      const handle = (result2) => {
        if (!(result2 instanceof Source || result2 instanceof SourceRef)) {
          throw new TypeError("requestHandler must return or resolve to a Source or SourceRef.");
        }
        const ref = result2 instanceof Source ? result2.ref() : result2;
        ref.source._usedForHls ||= this._usedForHls;
        return ref;
      };
      if (isThenable(result)) {
        return result.then(handle);
      } else {
        return handle(result);
      }
    }
  };
  var sourceRequestsAreEqual = (a, b) => {
    return a.path === b.path;
  };
  var blobReaderRegistry = typeof FinalizationRegistry !== "undefined" ? new FinalizationRegistry((reader) => {
    void reader.cancel().catch(() => {
    });
  }) : null;
  var BlobSource = class extends Source {
    /**
     * Creates a new {@link BlobSource} backed by the specified
     * [`Blob`](https://developer.mozilla.org/en-US/docs/Web/API/Blob).
     */
    constructor(blob, options = {}) {
      if (!(blob instanceof Blob)) {
        throw new TypeError("blob must be a Blob.");
      }
      if (!options || typeof options !== "object") {
        throw new TypeError("options must be an object.");
      }
      if (options.maxCacheSize !== void 0 && (!isNumber(options.maxCacheSize) || options.maxCacheSize < 0)) {
        throw new TypeError("options.maxCacheSize, when provided, must be a non-negative number.");
      }
      if (options.useStreamReader !== void 0 && typeof options.useStreamReader !== "boolean") {
        throw new TypeError("options.useStreamReader, when provided, must be a boolean.");
      }
      if (options.handleUnhandledError !== void 0 && typeof options.handleUnhandledError !== "function") {
        throw new TypeError("options.handleUnhandledError, when provided, must be a function.");
      }
      super();
      this._readers = /* @__PURE__ */ new WeakMap();
      this._blob = blob;
      this._options = options;
      this._orchestrator = new ReadOrchestrator({
        maxCacheSize: options.maxCacheSize ?? 8 * 2 ** 20,
        maxWorkerCount: 4,
        runWorker: this._runWorker.bind(this),
        onIdleWorkerRemoved: (worker) => {
          const reader = this._readers.get(worker);
          if (reader) {
            this._readers.delete(worker);
            blobReaderRegistry?.unregister(worker);
            void reader.cancel().catch(() => {
            });
          }
        },
        prefetchProfile: PREFETCH_PROFILES.fileSystem,
        handleUnhandledError: options.handleUnhandledError
      });
      this._orchestrator.fileSize = blob.size;
    }
    /** @internal */
    _getFileSize() {
      return this._orchestrator.fileSize;
    }
    /** @internal */
    _read(start, end, minReadPosition, maxReadPosition) {
      return this._orchestrator.read(start, end, minReadPosition, maxReadPosition);
    }
    /** @internal */
    async _runWorker(worker) {
      assert(worker.strictTarget);
      let reader = this._readers.get(worker);
      if (reader === void 0) {
        if ("stream" in this._blob && !isWebKit() && this._options.useStreamReader !== false) {
          const slice = this._blob.slice(worker.currentPos);
          reader = slice.stream().getReader();
          blobReaderRegistry?.register(worker, reader, worker);
        } else {
          reader = null;
        }
        this._readers.set(worker, reader);
      }
      while (worker.currentPos < worker.targetPos && !worker.aborted) {
        if (reader) {
          const { done, value } = await reader.read();
          if (done) {
            this._orchestrator.onWorkerFinished(worker);
            throw new Error("Blob reader stopped unexpectedly before all requested data was read.");
          }
          if (worker.aborted) {
            break;
          }
          this._dispatchRead(worker.currentPos, worker.currentPos + value.length);
          this._orchestrator.supplyWorkerData(worker, value);
        } else {
          const data = await this._blob.slice(worker.currentPos, worker.targetPos).arrayBuffer();
          if (worker.aborted) {
            break;
          }
          this._dispatchRead(worker.currentPos, worker.currentPos + data.byteLength);
          this._orchestrator.supplyWorkerData(worker, new Uint8Array(data));
        }
      }
      this._orchestrator.signalWorkerStoppedRunning(worker);
      if (worker.aborted) {
        await reader?.cancel().catch(() => {
        });
      }
    }
    /** @internal */
    _dispose() {
      this._orchestrator.dispose();
    }
  };
  var URL_SOURCE_MIN_LOAD_AMOUNT = 0.5 * 2 ** 20;
  var filePathSourceFinalizationRegistry = null;
  if (typeof FinalizationRegistry !== "undefined") {
    filePathSourceFinalizationRegistry = new FinalizationRegistry((fileHandle) => {
      void fileHandle.close();
    });
  }
  var PREFETCH_PROFILES = {
    none: (start, end) => ({ start, end }),
    fileSystem: (start, end) => {
      const padding = 2 ** 16;
      start = Math.floor((start - padding) / padding) * padding;
      end = Math.ceil((end + padding) / padding) * padding;
      return { start, end };
    },
    network: (start, end, workers) => {
      const paddingStart = 2 ** 16;
      start = Math.max(0, Math.floor((start - paddingStart) / paddingStart) * paddingStart);
      for (const worker of workers) {
        const maxExtensionAmount = 8 * 2 ** 20;
        const thresholdPoint = Math.max((worker.startPos + worker.targetPos) / 2, worker.targetPos - maxExtensionAmount);
        if (closedIntervalsOverlap(start, end, thresholdPoint, worker.targetPos)) {
          const size = worker.targetPos - worker.startPos;
          const a = Math.ceil((size + 1) / maxExtensionAmount) * maxExtensionAmount;
          const b = 2 ** Math.ceil(Math.log2(size + 1));
          const extent = Math.min(b, a);
          end = Math.max(end, worker.startPos + extent);
        }
      }
      end = Math.max(end, start + URL_SOURCE_MIN_LOAD_AMOUNT);
      return {
        start,
        end
      };
    }
  };
  var ReadOrchestrator = class {
    constructor(options) {
      this.options = options;
      this.fileSize = null;
      this.nextAge = 0;
      this.workers = [];
      this.cache = [];
      this.currentCacheSize = 0;
      this.disposed = false;
      this.queuedReads = [];
    }
    read(innerStart, innerEnd, minReadPosition, maxReadPosition) {
      assert(!this.disposed);
      const prefetchRange = this.options.prefetchProfile(innerStart, innerEnd, this.workers);
      const outerStart = Math.max(prefetchRange.start, minReadPosition);
      const outerEnd = Math.min(prefetchRange.end, this.fileSize ?? Infinity, maxReadPosition);
      assert(outerStart <= innerStart && innerEnd <= outerEnd);
      let result = null;
      const innerCacheStartIndex = binarySearchLessOrEqual(this.cache, innerStart, (x) => x.start);
      const innerStartEntry = innerCacheStartIndex !== -1 ? this.cache[innerCacheStartIndex] : null;
      if (innerStartEntry && innerStartEntry.start <= innerStart && innerEnd <= innerStartEntry.end) {
        innerStartEntry.age = this.nextAge++;
        result = {
          bytes: innerStartEntry.bytes,
          view: innerStartEntry.view,
          offset: innerStartEntry.start
        };
      }
      const outerCacheStartIndex = binarySearchLessOrEqual(this.cache, outerStart, (x) => x.start);
      const bytes = result ? null : new Uint8Array(innerEnd - innerStart);
      let contiguousBytesWriteEnd = 0;
      let lastEnd = outerStart;
      const outerHoles = [];
      if (outerCacheStartIndex !== -1) {
        for (let i = outerCacheStartIndex; i < this.cache.length; i++) {
          const entry = this.cache[i];
          if (entry.start >= outerEnd) {
            break;
          }
          if (entry.end <= outerStart) {
            continue;
          }
          const cappedOuterStart = Math.max(outerStart, entry.start);
          const cappedOuterEnd = Math.min(outerEnd, entry.end);
          assert(cappedOuterStart <= cappedOuterEnd);
          if (lastEnd < cappedOuterStart) {
            outerHoles.push({ start: lastEnd, end: cappedOuterStart });
          }
          lastEnd = cappedOuterEnd;
          if (bytes) {
            const cappedInnerStart = Math.max(innerStart, entry.start);
            const cappedInnerEnd = Math.min(innerEnd, entry.end);
            if (cappedInnerStart < cappedInnerEnd) {
              const relativeOffset = cappedInnerStart - innerStart;
              bytes.set(entry.bytes.subarray(cappedInnerStart - entry.start, cappedInnerEnd - entry.start), relativeOffset);
              if (relativeOffset === contiguousBytesWriteEnd) {
                contiguousBytesWriteEnd = cappedInnerEnd - innerStart;
              }
            }
          }
          entry.age = this.nextAge++;
        }
        if (lastEnd < outerEnd) {
          outerHoles.push({ start: lastEnd, end: outerEnd });
        }
      } else {
        outerHoles.push({ start: outerStart, end: outerEnd });
      }
      if (bytes && contiguousBytesWriteEnd >= bytes.length) {
        result = {
          bytes,
          view: toDataView(bytes),
          offset: innerStart
        };
      }
      if (outerHoles.length === 0) {
        assert(result);
        return result;
      }
      const { promise, resolve, reject } = promiseWithResolvers();
      const innerHoles = [];
      for (const outerHole of outerHoles) {
        const cappedStart = Math.max(innerStart, outerHole.start);
        const cappedEnd = Math.min(innerEnd, outerHole.end);
        if (cappedStart === outerHole.start && cappedEnd === outerHole.end) {
          innerHoles.push(outerHole);
        } else if (cappedStart < cappedEnd) {
          innerHoles.push({ start: cappedStart, end: cappedEnd });
        }
      }
      const pendingSlice = bytes && {
        start: innerStart,
        bytes,
        holes: innerHoles,
        resolve,
        reject
      };
      outer: for (const outerHole of outerHoles) {
        for (const worker of this.workers) {
          const addedToWorker = this.checkHoleAgainstWorker(worker, outerHole, pendingSlice ? [pendingSlice] : []);
          if (addedToWorker) {
            this.checkQueuedReadsAgainstWorker(worker);
            continue outer;
          }
        }
        const strictTarget = outerHole.end < outerEnd || this.fileSize !== null;
        const newWorker = this.createWorker(outerHole.start, outerHole.end, strictTarget);
        if (newWorker) {
          if (pendingSlice) {
            newWorker.pendingSlices = [pendingSlice];
          }
          this.runWorker(newWorker);
        } else {
          let index = binarySearchLessOrEqual(this.queuedReads, outerHole.start, (x) => x.hole.start);
          let entry = index !== -1 ? this.queuedReads[index] : null;
          if (entry && outerHole.start <= entry.hole.end) {
            entry.hole.end = Math.max(entry.hole.end, outerHole.end);
            entry.strictTarget &&= strictTarget;
            if (pendingSlice) {
              entry.pendingSlices.push(pendingSlice);
            }
          } else {
            index++;
            entry = {
              hole: {
                // Clone the hole because it might be mutated later
                start: outerHole.start,
                end: outerHole.end
              },
              strictTarget,
              pendingSlices: pendingSlice ? [pendingSlice] : [],
              age: this.nextAge++
            };
            this.queuedReads.splice(index, 0, entry);
          }
          while (index + 1 < this.queuedReads.length) {
            const nextEntry = this.queuedReads[index + 1];
            if (nextEntry.hole.start > entry.hole.end) {
              break;
            }
            entry.hole.end = Math.max(entry.hole.end, nextEntry.hole.end);
            entry.pendingSlices.push(...nextEntry.pendingSlices);
            entry.strictTarget &&= nextEntry.strictTarget;
            entry.age = Math.min(entry.age, nextEntry.age);
            this.queuedReads.splice(index + 1, 1);
          }
        }
      }
      if (!result) {
        assert(bytes);
        result = promise.then((bytes2) => bytes2 && {
          bytes: bytes2,
          view: toDataView(bytes2),
          offset: innerStart
        });
      } else {
        promise.catch((error) => {
          if (this.disposed) {
            return;
          }
          if (this.options.handleUnhandledError) {
            this.options.handleUnhandledError(error);
          } else {
            throw error;
          }
        });
      }
      return result;
    }
    checkHoleAgainstWorker(worker, hole, pendingSlices) {
      const gapTolerance = 2 ** 17;
      if (closedIntervalsOverlap(hole.start - gapTolerance, hole.start, worker.currentPos, worker.targetPos)) {
        worker.targetPos = Math.max(worker.targetPos, hole.end);
        for (let i = 0; i < pendingSlices.length; i++) {
          const pendingSlice = pendingSlices[i];
          if (!worker.pendingSlices.includes(pendingSlice)) {
            worker.pendingSlices.push(pendingSlice);
          }
        }
        if (!worker.running) {
          this.runWorker(worker);
        }
        return true;
      }
      return false;
    }
    checkQueuedReadsAgainstWorker(worker) {
      let wasTrueOnce = false;
      for (let i = 0; i < this.queuedReads.length; i++) {
        const queuedRead = this.queuedReads[i];
        const result = this.checkHoleAgainstWorker(worker, queuedRead.hole, queuedRead.pendingSlices);
        if (result) {
          this.queuedReads.splice(i, 1);
          i--;
          wasTrueOnce = true;
        } else if (wasTrueOnce) {
          break;
        }
      }
    }
    createWorker(startPos, targetPos, strictTarget) {
      if (this.workers.length >= this.options.maxWorkerCount) {
        let oldestWorker = null;
        let oldestIndex = null;
        for (let i = 0; i < this.workers.length; i++) {
          const worker2 = this.workers[i];
          if (!worker2.running && worker2.pendingSlices.length === 0 && (!oldestWorker || worker2.age < oldestWorker.age)) {
            oldestIndex = i;
            oldestWorker = worker2;
          }
        }
        if (oldestWorker) {
          assert(oldestIndex !== null);
          assert(oldestWorker.pendingSlices.length === 0);
          this.workers.splice(oldestIndex, 1);
          this.options.onIdleWorkerRemoved?.(oldestWorker);
        } else {
          return null;
        }
      }
      const worker = {
        startPos,
        currentPos: startPos,
        targetPos,
        strictTarget,
        running: false,
        // Due to async shenanigans, it can happen that workers are started after disposal. In this case, instead of
        // simply not creating the worker, we allow it to run but immediately label it as aborted, so it can then
        // shut itself down.
        aborted: this.disposed,
        pendingSlices: [],
        age: this.nextAge++
      };
      this.workers.push(worker);
      return worker;
    }
    runWorker(worker) {
      assert(!worker.running);
      assert(worker.currentPos < worker.targetPos);
      worker.running = true;
      worker.age = this.nextAge++;
      void this.options.runWorker(worker).catch((error) => {
        worker.running = false;
        if (worker.pendingSlices.length > 0) {
          worker.pendingSlices.forEach((x) => x.reject(error));
          worker.pendingSlices.length = 0;
        } else if (!worker.aborted && !this.disposed) {
          if (this.options.handleUnhandledError) {
            this.options.handleUnhandledError(error);
          } else {
            throw error;
          }
        }
      }).finally(() => {
        if (worker.running) {
          return;
        }
        if (this.queuedReads.length > 0) {
          let oldestIndex = 0;
          for (let i = 1; i < this.queuedReads.length; i++) {
            const queuedRead2 = this.queuedReads[i];
            if (queuedRead2.age < this.queuedReads[oldestIndex].age) {
              oldestIndex = i;
            }
          }
          const queuedRead = this.queuedReads[oldestIndex];
          const newWorker = this.createWorker(queuedRead.hole.start, queuedRead.hole.end, queuedRead.strictTarget);
          if (!newWorker) {
            return;
          }
          this.queuedReads.splice(oldestIndex, 1);
          newWorker.pendingSlices = queuedRead.pendingSlices;
          this.runWorker(newWorker);
        }
      });
    }
    /** Called by a worker when it has read some data. */
    supplyWorkerData(worker, bytes) {
      assert(!worker.aborted);
      const start = worker.currentPos;
      const end = start + bytes.length;
      this.insertIntoCache({
        start,
        end,
        bytes,
        view: toDataView(bytes),
        age: this.nextAge++
      });
      worker.currentPos += bytes.length;
      if (worker.currentPos > worker.targetPos) {
        worker.targetPos = worker.currentPos;
        this.checkQueuedReadsAgainstWorker(worker);
      }
      for (let i = 0; i < worker.pendingSlices.length; i++) {
        const pendingSlice = worker.pendingSlices[i];
        const clampedStart = Math.max(start, pendingSlice.start);
        const clampedEnd = Math.min(end, pendingSlice.start + pendingSlice.bytes.length);
        if (clampedStart < clampedEnd) {
          pendingSlice.bytes.set(bytes.subarray(clampedStart - start, clampedEnd - start), clampedStart - pendingSlice.start);
        }
        for (let j = 0; j < pendingSlice.holes.length; j++) {
          const hole = pendingSlice.holes[j];
          if (start <= hole.start && end > hole.start) {
            hole.start = end;
          }
          if (hole.end <= hole.start) {
            pendingSlice.holes.splice(j, 1);
            j--;
          }
        }
        if (pendingSlice.holes.length === 0) {
          pendingSlice.resolve(pendingSlice.bytes);
          worker.pendingSlices.splice(i, 1);
          i--;
        }
      }
      for (let i = 0; i < this.workers.length; i++) {
        const otherWorker = this.workers[i];
        if (worker === otherWorker || otherWorker.running) {
          continue;
        }
        if (closedIntervalsOverlap(start, end, otherWorker.currentPos, otherWorker.targetPos)) {
          this.workers.splice(i, 1);
          this.options.onIdleWorkerRemoved?.(otherWorker);
          i--;
        }
      }
    }
    supplyFileSize(size) {
      assert(this.fileSize === null);
      this.fileSize = size;
      for (const worker of this.workers) {
        worker.targetPos = Math.min(worker.targetPos, size);
        worker.strictTarget = true;
        for (let i = 0; i < worker.pendingSlices.length; i++) {
          const pendingSlice = worker.pendingSlices[i];
          for (const hole of pendingSlice.holes) {
            if (hole.end > size) {
              pendingSlice.resolve(null);
              worker.pendingSlices.splice(i, 1);
              i--;
              break;
            }
          }
        }
      }
      for (let i = 0; i < this.queuedReads.length; i++) {
        const queuedRead = this.queuedReads[i];
        for (let j = 0; j < queuedRead.pendingSlices.length; j++) {
          const slice = queuedRead.pendingSlices[j];
          if (slice.start + slice.bytes.length > size) {
            slice.resolve(null);
            queuedRead.pendingSlices.splice(j, 1);
            j--;
          }
        }
        if (queuedRead.hole.start >= size) {
          this.queuedReads.splice(i, 1);
          i--;
        } else {
          queuedRead.hole.end = Math.min(queuedRead.hole.end, size);
          queuedRead.strictTarget = true;
        }
      }
    }
    signalWorkerStoppedRunning(worker) {
      worker.running = false;
      if (!worker.aborted) {
        worker.pendingSlices.length = 0;
      }
    }
    /** Called when a worker reaches the end of the underlying data and must be cleaned up. */
    onWorkerFinished(worker) {
      const index = this.workers.indexOf(worker);
      assert(index !== -1);
      worker.running = false;
      this.workers.splice(index, 1);
      this.options.onIdleWorkerRemoved?.(worker);
      if (this.fileSize === null) {
        this.supplyFileSize(worker.currentPos);
      }
      for (const pendingSlice of worker.pendingSlices) {
        if (pendingSlice.start + pendingSlice.bytes.length > worker.currentPos) {
          pendingSlice.resolve(null);
        }
      }
    }
    insertIntoCache(entry) {
      if (this.options.maxCacheSize === 0) {
        return;
      }
      let insertionIndex = binarySearchLessOrEqual(this.cache, entry.start, (x) => x.start) + 1;
      if (insertionIndex > 0) {
        const previous = this.cache[insertionIndex - 1];
        if (previous.end >= entry.end) {
          return;
        }
        if (previous.end > entry.start) {
          const joined = new Uint8Array(entry.end - previous.start);
          joined.set(previous.bytes, 0);
          joined.set(entry.bytes, entry.start - previous.start);
          this.currentCacheSize += entry.end - previous.end;
          previous.bytes = joined;
          previous.view = toDataView(joined);
          previous.end = entry.end;
          insertionIndex--;
          entry = previous;
        } else {
          this.cache.splice(insertionIndex, 0, entry);
          this.currentCacheSize += entry.bytes.length;
        }
      } else {
        this.cache.splice(insertionIndex, 0, entry);
        this.currentCacheSize += entry.bytes.length;
      }
      for (let i = insertionIndex + 1; i < this.cache.length; i++) {
        const next = this.cache[i];
        if (entry.end <= next.start) {
          break;
        }
        if (entry.end >= next.end) {
          this.cache.splice(i, 1);
          this.currentCacheSize -= next.bytes.length;
          i--;
          continue;
        }
        const joined = new Uint8Array(next.end - entry.start);
        joined.set(entry.bytes, 0);
        joined.set(next.bytes, next.start - entry.start);
        this.currentCacheSize -= entry.end - next.start;
        entry.bytes = joined;
        entry.view = toDataView(joined);
        entry.end = next.end;
        this.cache.splice(i, 1);
        break;
      }
      while (this.currentCacheSize > this.options.maxCacheSize) {
        let oldestIndex = 0;
        let oldestEntry = this.cache[0];
        for (let i = 1; i < this.cache.length; i++) {
          const entry2 = this.cache[i];
          if (entry2.age < oldestEntry.age) {
            oldestIndex = i;
            oldestEntry = entry2;
          }
        }
        if (this.currentCacheSize - oldestEntry.bytes.length <= this.options.maxCacheSize) {
          break;
        }
        this.cache.splice(oldestIndex, 1);
        this.currentCacheSize -= oldestEntry.bytes.length;
      }
    }
    dispose() {
      for (const worker of this.workers) {
        for (const slice of worker.pendingSlices) {
          slice.reject(new InputDisposedError());
        }
        worker.pendingSlices.length = 0;
        worker.aborted = true;
        if (!worker.running) {
          this.options.onIdleWorkerRemoved?.(worker);
        }
      }
      for (const queuedRead of this.queuedReads) {
        for (const slice of queuedRead.pendingSlices) {
          slice.reject(new InputDisposedError());
        }
      }
      this.workers.length = 0;
      this.cache.length = 0;
      this.queuedReads.length = 0;
      this.disposed = true;
    }
  };
  var RangedSource = class extends Source {
    /** @internal */
    constructor(baseSource, offset, length) {
      super();
      this._ref = null;
      this._removeReadListener = null;
      if (baseSource._disposed) {
        throw new Error("Cannot create a slice of a disposed source.");
      }
      this._baseSource = baseSource;
      this._offset = offset;
      this._length = length ?? null;
    }
    /** @internal */
    _getFileSize() {
      if (this._length !== null) {
        return this._length;
      }
      const baseSize = this._baseSource._getFileSize();
      if (baseSize === void 0 || baseSize === null) {
        return baseSize;
      }
      return Math.max(baseSize - this._offset, 0);
    }
    /** @internal */
    _read(start, end, minReadPosition, maxReadPosition) {
      if (this._length !== null && end > this._length) {
        return null;
      }
      const baseSize = this._baseSource._getFileSize();
      const result = typeof baseSize === "number" && this._offset + end > baseSize ? null : this._baseSource._read(this._offset + start, this._offset + end, this._offset + minReadPosition, this._offset + Math.min(maxReadPosition, this._length ?? Infinity));
      const processResult = (result2) => {
        if (!result2) {
          if (this._length !== null) {
            const expectedLength = this._offset + this._length;
            throw new Error(`Underlying data too short, expected a length of at least ${expectedLength} bytes.`);
          }
          return null;
        }
        result2.offset -= this._offset;
        return result2;
      };
      if (isThenable(result)) {
        return result.then(processResult);
      } else {
        return processResult(result);
      }
    }
    /** @internal */
    _dispose() {
      this._ref?.free();
      this._removeReadListener?.();
    }
    ref() {
      if (!this._ref) {
        this._ref = this._baseSource.ref();
        this._removeReadListener = this._baseSource.on("read", ({ start, end }) => {
          const sliceStart = Math.max(start - this._offset, 0);
          const sliceEnd = Math.min(end - this._offset, this._length ?? Infinity);
          if (sliceStart < sliceEnd) {
            this._dispatchRead(sliceStart, sliceEnd);
          }
        });
      }
      return super.ref();
    }
  };

  // node_modules/mediabunny/dist/modules/src/input-format.js
  var InputFormat = class {
    constructor() {
      this._isIsobmff = false;
    }
  };
  var IsobmffInputFormat = class extends InputFormat {
    constructor() {
      super(...arguments);
      this._isIsobmff = true;
    }
    /** @internal */
    async _findMajorBrand(input) {
      let pos = 0;
      for (let iter = 0; iter < 10; iter++) {
        let slice = input._reader.requestSlice(pos, 8);
        if (isThenable(slice))
          slice = await slice;
        if (!slice)
          return null;
        let size = readU32Be(slice);
        let headerSize = 8;
        if (size === 1) {
          let sizeExtensionSlice = input._reader.requestSlice(pos + 8, 8);
          if (isThenable(sizeExtensionSlice))
            sizeExtensionSlice = await sizeExtensionSlice;
          if (!sizeExtensionSlice)
            return null;
          size = readU64Be(sizeExtensionSlice);
          headerSize = 16;
        }
        if (size < headerSize) {
          return null;
        }
        const fourCc = readAscii(slice, 4);
        if (fourCc === "ftyp" || fourCc === "styp") {
          let brandSlice = input._reader.requestSlice(pos + headerSize, 4);
          if (isThenable(brandSlice))
            brandSlice = await brandSlice;
          if (!brandSlice)
            return null;
          return { majorBrand: readAscii(brandSlice, 4) };
        } else if (
          // Seen in HLS for example, or in normal files without an ftyp box
          fourCc === "moof" || fourCc === "sidx" || fourCc === "moov" || fourCc === "mdat"
        ) {
          return { majorBrand: null };
        } else if (fourCc === "emsg" || fourCc === "prft" || fourCc === "free" || fourCc === "skip" || fourCc === "wide") {
          pos += size;
        } else {
          return null;
        }
      }
      return null;
    }
    /** @internal */
    _createDemuxer(input) {
      return new IsobmffDemuxer(input);
    }
    get supportsTimestampedMediaData() {
      return true;
    }
  };
  var Mp4InputFormat = class extends IsobmffInputFormat {
    /** @internal */
    async _getMatchPosition(input) {
      const result = await this._findMajorBrand(input);
      return result && result.majorBrand !== "qt  " ? 0 : null;
    }
    get name() {
      return "MP4";
    }
    get mimeType() {
      return "video/mp4";
    }
  };
  var MatroskaInputFormat = class extends InputFormat {
    /** @internal */
    async isSupportedEBMLOfDocType(input, desiredDocType) {
      let headerSlice = input._reader.requestSlice(0, MAX_HEADER_SIZE);
      if (isThenable(headerSlice))
        headerSlice = await headerSlice;
      if (!headerSlice)
        return false;
      const varIntSize = readVarIntSize(headerSlice);
      if (varIntSize === null) {
        return false;
      }
      if (varIntSize < 1 || varIntSize > 8) {
        return false;
      }
      const id = readUnsignedInt(headerSlice, varIntSize);
      if (id !== EBMLId.EBML) {
        return false;
      }
      const dataSize = readElementSize(headerSlice);
      if (typeof dataSize !== "number") {
        return false;
      }
      let dataSlice = input._reader.requestSlice(headerSlice.filePos, dataSize);
      if (isThenable(dataSlice))
        dataSlice = await dataSlice;
      if (!dataSlice)
        return false;
      const startPos = headerSlice.filePos;
      while (dataSlice.filePos <= startPos + dataSize - MIN_HEADER_SIZE) {
        const header = readElementHeader(dataSlice);
        if (!header)
          break;
        const { id: id2, size } = header;
        const dataStartPos = dataSlice.filePos;
        if (size === void 0)
          return false;
        if (dataStartPos + size > startPos + dataSize || size > 8 && id2 !== EBMLId.DocType) {
          return false;
        }
        switch (id2) {
          case EBMLId.EBMLReadVersion:
            {
              const ebmlReadVersion = readUnsignedInt(dataSlice, size);
              if (ebmlReadVersion !== 1) {
                return false;
              }
            }
            ;
            break;
          case EBMLId.DocType:
            {
              const docType = readAsciiString(dataSlice, size);
              if (docType !== desiredDocType) {
                return false;
              }
            }
            ;
            break;
          case EBMLId.DocTypeReadVersion:
            {
              const docTypeReadVersion = readUnsignedInt(dataSlice, size);
              if (docTypeReadVersion > 4) {
                return false;
              }
            }
            ;
            break;
        }
        dataSlice.filePos = dataStartPos + size;
      }
      return true;
    }
    /** @internal */
    async _getMatchPosition(input) {
      return await this.isSupportedEBMLOfDocType(input, "matroska") ? 0 : null;
    }
    /** @internal */
    _createDemuxer(input) {
      return new MatroskaDemuxer(input);
    }
    get name() {
      return "Matroska";
    }
    get mimeType() {
      return "video/x-matroska";
    }
    get supportsTimestampedMediaData() {
      return true;
    }
  };
  var WebMInputFormat = class extends MatroskaInputFormat {
    /** @internal */
    async _getMatchPosition(input) {
      return await this.isSupportedEBMLOfDocType(input, "webm") ? 0 : null;
    }
    get name() {
      return "WebM";
    }
    get mimeType() {
      return "video/webm";
    }
  };
  var MP4 = /* @__PURE__ */ new Mp4InputFormat();
  var WEBM = /* @__PURE__ */ new WebMInputFormat();
  var validateInputFormatOptions = (options, prefix) => {
    if (!options || typeof options !== "object") {
      throw new TypeError(`${prefix}, when provided, must be an object.`);
    }
    if (options.isobmff !== void 0) {
      if (!options.isobmff || typeof options.isobmff !== "object") {
        throw new TypeError(`${prefix}.isobmff, when provided, must be an object.`);
      }
      if (options.isobmff.resolveKeyId !== void 0 && typeof options.isobmff.resolveKeyId !== "function") {
        throw new TypeError(`${prefix}.isobmff.resolveKeyId, when provided, must be a function.`);
      }
    }
    if (options.hls !== void 0) {
      if (!options.hls || typeof options.hls !== "object") {
        throw new TypeError(`${prefix}.hls, when provided, must be an object.`);
      }
      if (options.hls.offsetTimestampsByDateTime !== void 0 && typeof options.hls.offsetTimestampsByDateTime !== "boolean") {
        throw new TypeError(`${prefix}.hls.offsetTimestampsByDateTime, when provided, must be a boolean.`);
      }
    }
  };

  // node_modules/mediabunny/dist/modules/src/custom-coder.js
  var customVideoDecoders = [];
  var customAudioDecoders = [];

  // node_modules/mediabunny/dist/modules/src/media-sink.js
  var validatePacketRetrievalOptions = (options) => {
    if (!options || typeof options !== "object") {
      throw new TypeError("options must be an object.");
    }
    if (options.metadataOnly !== void 0 && typeof options.metadataOnly !== "boolean") {
      throw new TypeError("options.metadataOnly, when defined, must be a boolean.");
    }
    if (options.verifyKeyPackets !== void 0 && typeof options.verifyKeyPackets !== "boolean") {
      throw new TypeError("options.verifyKeyPackets, when defined, must be a boolean.");
    }
    if (options.verifyKeyPackets && options.metadataOnly) {
      throw new TypeError("options.verifyKeyPackets and options.metadataOnly cannot be enabled together.");
    }
    if (options.skipLiveWait !== void 0 && typeof options.skipLiveWait !== "boolean") {
      throw new TypeError("options.skipLiveWait, when defined, must be a boolean.");
    }
  };
  var validateTimestamp = (timestamp) => {
    if (!isNumber(timestamp)) {
      throw new TypeError("timestamp must be a number.");
    }
  };
  var maybeFixPacketType = (track, promise, options) => {
    if (options.verifyKeyPackets) {
      return promise.then(async (packet) => {
        if (!packet || packet.type === "delta") {
          return packet;
        }
        const determinedType = await track.determinePacketType(packet);
        if (determinedType) {
          packet.type = determinedType;
        }
        return packet;
      });
    } else {
      return promise;
    }
  };
  var EncodedPacketSink = class {
    /** Creates a new {@link EncodedPacketSink} for the given {@link InputTrack}. */
    constructor(track) {
      if (!(track instanceof InputTrack)) {
        throw new TypeError("track must be an InputTrack.");
      }
      this._track = track;
    }
    /**
     * Retrieves the track's first packet (in decode order), or null if it has no packets. The first packet is very
     * likely to be a key packet, but it doesn't have to be.
     */
    async getFirstPacket(options = {}) {
      validatePacketRetrievalOptions(options);
      if (this._track.input._disposed) {
        throw new InputDisposedError();
      }
      return maybeFixPacketType(this._track, this._track._backing.getFirstPacket(options), options);
    }
    /** Retrieves the track's first key packet (in decode order), or null if it has no key packets. */
    async getFirstKeyPacket(options = {}) {
      validatePacketRetrievalOptions(options);
      const firstPacket = await this.getFirstPacket(options);
      if (!firstPacket) {
        return null;
      }
      if (firstPacket.type === "key") {
        return firstPacket;
      }
      return this.getNextKeyPacket(firstPacket, options);
    }
    /**
     * Retrieves the packet corresponding to the given timestamp, in seconds. More specifically, returns the last packet
     * (in presentation order) with a start timestamp less than or equal to the given timestamp. This method can be
     * used to retrieve a track's last packet using `getPacket(Infinity)`. The method returns null if the timestamp
     * is before the first packet in the track.
     *
     * @param timestamp - The timestamp used for retrieval, in seconds.
     */
    async getPacket(timestamp, options = {}) {
      validateTimestamp(timestamp);
      validatePacketRetrievalOptions(options);
      if (this._track.input._disposed) {
        throw new InputDisposedError();
      }
      return maybeFixPacketType(this._track, this._track._backing.getPacket(timestamp, options), options);
    }
    /**
     * Retrieves the packet following the given packet (in decode order), or null if the given packet is the
     * last packet.
     */
    async getNextPacket(packet, options = {}) {
      if (!(packet instanceof EncodedPacket)) {
        throw new TypeError("packet must be an EncodedPacket.");
      }
      validatePacketRetrievalOptions(options);
      if (this._track.input._disposed) {
        throw new InputDisposedError();
      }
      return maybeFixPacketType(this._track, this._track._backing.getNextPacket(packet, options), options);
    }
    /**
     * Retrieves the key packet corresponding to the given timestamp, in seconds. More specifically, returns the last
     * key packet (in presentation order) with a start timestamp less than or equal to the given timestamp. A key packet
     * is a packet that doesn't require previous packets to be decoded. This method can be used to retrieve a track's
     * last key packet using `getKeyPacket(Infinity)`. The method returns null if the timestamp is before the first
     * key packet in the track.
     *
     * To ensure that the returned packet is guaranteed to be a real key frame, enable `options.verifyKeyPackets`.
     *
     * @param timestamp - The timestamp used for retrieval, in seconds.
     */
    async getKeyPacket(timestamp, options = {}) {
      validateTimestamp(timestamp);
      validatePacketRetrievalOptions(options);
      if (this._track.input._disposed) {
        throw new InputDisposedError();
      }
      if (!options.verifyKeyPackets) {
        return this._track._backing.getKeyPacket(timestamp, options);
      }
      let packet = await this._track._backing.getKeyPacket(timestamp, options);
      while (packet) {
        assert(packet.type === "key");
        const determinedType = await this._track.determinePacketType(packet);
        if (determinedType !== "delta") {
          return packet;
        }
        let step = 1 / await this._track.getTimeResolution();
        let previousPacket;
        while (true) {
          previousPacket = await this._track._backing.getKeyPacket(packet.timestamp - step, options);
          if (!previousPacket || previousPacket.timestamp < packet.timestamp) {
            break;
          }
          step *= 2;
        }
        packet = previousPacket;
      }
      return null;
    }
    /**
     * Retrieves the key packet following the given packet (in decode order), or null if the given packet is the last
     * key packet.
     *
     * To ensure that the returned packet is guaranteed to be a real key frame, enable `options.verifyKeyPackets`.
     */
    async getNextKeyPacket(packet, options = {}) {
      if (!(packet instanceof EncodedPacket)) {
        throw new TypeError("packet must be an EncodedPacket.");
      }
      validatePacketRetrievalOptions(options);
      if (this._track.input._disposed) {
        throw new InputDisposedError();
      }
      if (!options.verifyKeyPackets) {
        return this._track._backing.getNextKeyPacket(packet, options);
      }
      let nextPacket = await this._track._backing.getNextKeyPacket(packet, options);
      while (nextPacket) {
        assert(nextPacket.type === "key");
        const determinedType = await this._track.determinePacketType(nextPacket);
        if (determinedType !== "delta") {
          return nextPacket;
        }
        nextPacket = await this._track._backing.getNextKeyPacket(nextPacket, options);
      }
      return null;
    }
    /**
     * Creates an async iterator that yields the packets in this track in decode order. To enable fast iteration, this
     * method will intelligently preload packets based on the speed of the consumer.
     *
     * @param startPacket - (optional) The packet from which iteration should begin. This packet will also be yielded.
     * @param endPacket - (optional) The packet at which iteration should end. This packet will _not_ be yielded.
     */
    packets(startPacket, endPacket, options = {}) {
      if (startPacket !== void 0 && !(startPacket instanceof EncodedPacket)) {
        throw new TypeError("startPacket must be an EncodedPacket.");
      }
      if (startPacket !== void 0 && startPacket.isMetadataOnly && !options?.metadataOnly) {
        throw new TypeError("startPacket can only be metadata-only if options.metadataOnly is enabled.");
      }
      if (endPacket !== void 0 && !(endPacket instanceof EncodedPacket)) {
        throw new TypeError("endPacket must be an EncodedPacket.");
      }
      validatePacketRetrievalOptions(options);
      if (this._track.input._disposed) {
        throw new InputDisposedError();
      }
      const packetQueue = [];
      let { promise: queueNotEmpty, resolve: onQueueNotEmpty } = promiseWithResolvers();
      let { promise: queueDequeue, resolve: onQueueDequeue } = promiseWithResolvers();
      let ended = false;
      let terminated = false;
      let outOfBandError = null;
      let hasOutOfBandError = false;
      const isQueueFull = () => {
        if (packetQueue.length >= 128) {
          return true;
        } else if (packetQueue.length < 8) {
          return false;
        }
        let minTimestamp = Infinity;
        let maxTimestamp = -Infinity;
        for (const packet of packetQueue) {
          minTimestamp = Math.min(minTimestamp, packet.timestamp);
          maxTimestamp = Math.max(maxTimestamp, packet.timestamp);
        }
        return maxTimestamp - minTimestamp >= 1;
      };
      (async () => {
        let packet = startPacket ?? await this.getFirstPacket(options);
        while (packet && !terminated && !this._track.input._disposed) {
          if (endPacket && packet.sequenceNumber >= endPacket?.sequenceNumber) {
            break;
          }
          if (isQueueFull()) {
            ({ promise: queueDequeue, resolve: onQueueDequeue } = promiseWithResolvers());
            await queueDequeue;
            continue;
          }
          packetQueue.push(packet);
          onQueueNotEmpty();
          ({ promise: queueNotEmpty, resolve: onQueueNotEmpty } = promiseWithResolvers());
          packet = await this.getNextPacket(packet, options);
        }
        ended = true;
        onQueueNotEmpty();
      })().catch((error) => {
        if (!hasOutOfBandError) {
          outOfBandError = error;
          hasOutOfBandError = true;
          onQueueNotEmpty();
        }
      });
      const track = this._track;
      return {
        async next() {
          while (true) {
            if (track.input._disposed) {
              throw new InputDisposedError();
            } else if (terminated) {
              return { value: void 0, done: true };
            } else if (hasOutOfBandError) {
              throw outOfBandError;
            } else if (packetQueue.length > 0) {
              const value = packetQueue.shift();
              onQueueDequeue();
              return { value, done: false };
            } else if (ended) {
              return { value: void 0, done: true };
            } else {
              await queueNotEmpty;
            }
          }
        },
        async return() {
          terminated = true;
          onQueueDequeue();
          onQueueNotEmpty();
          return { value: void 0, done: true };
        },
        async throw(error) {
          throw error;
        },
        [Symbol.asyncIterator]() {
          return this;
        }
      };
    }
  };

  // node_modules/mediabunny/dist/modules/src/input-track.js
  var InputTrack = class _InputTrack {
    /** @internal */
    constructor(input, backing) {
      this.input = input;
      this._backing = backing;
    }
    /** Returns true if and only if this track is a video track. */
    isVideoTrack() {
      return this instanceof InputVideoTrack;
    }
    /** Returns true if and only if this track is an audio track. */
    isAudioTrack() {
      return this instanceof InputAudioTrack;
    }
    /**
     * The unique ID of this track in the input file, which is its 1-based index in the list of tracks returned by
     * {@link Input.getTracks}.
     */
    get id() {
      const backings = this.input._trackBackingsCache;
      assert(backings);
      const index = backings.indexOf(this._backing);
      assert(index !== -1);
      return index + 1;
    }
    /**
     * The 1-based index of this track among all tracks of the same type in the input file. For example, the first
     * video track has number 1, the second video track has number 2, and so on. The index refers to the order in
     * which the tracks are returned by {@link Input.getTracks}.
     */
    get number() {
      return this._backing.getNumber();
    }
    /**
     * Returns the identifier of the codec used internally by the container. It is not homogenized by Mediabunny
     * and depends entirely on the container format.
     *
     * This method can be used to determine the codec of a track in case Mediabunny doesn't know that codec.
     *
     * - For ISOBMFF files, this resolves to the name of the Sample Description Box (e.g. `'avc1'`).
     * - For Matroska files, this resolves to the value of the `CodecID` element.
     * - For WAVE files, this resolves to the value of the format tag in the `'fmt '` chunk.
     * - For ADTS files, this resolves to the `MPEG-4 Audio Object Type`.
     * - For MPEG-TS files, this resolves to the `streamType` value from the Program Map Table.
     * - In all other cases, this resolves to `null`.
     */
    async getInternalCodecId() {
      return this._backing.getInternalCodecId();
    }
    /**
     * See {@link InputTrack.getInternalCodecId}.
     * @deprecated Use {@link InputTrack.getInternalCodecId} instead.
     */
    get internalCodecId() {
      return requireSync(this._backing.getInternalCodecId(), "internalCodecId", "getInternalCodecId");
    }
    /**
     * Returns the ISO 639-2/T language code for this track. If the language is unknown, this resolves to `'und'`
     * (undetermined).
     */
    async getLanguageCode() {
      return this._backing.getLanguageCode();
    }
    /**
     * The ISO 639-2/T language code for this track. If the language is unknown, this field is `'und'` (undetermined).
     * @deprecated Use {@link InputTrack.getLanguageCode} instead.
     */
    get languageCode() {
      return requireSync(this._backing.getLanguageCode(), "languageCode", "getLanguageCode");
    }
    /** Returns the user-defined name for this track. */
    async getName() {
      return this._backing.getName();
    }
    /**
     * A user-defined name for this track.
     * @deprecated Use {@link InputTrack.getName} instead.
     */
    get name() {
      return requireSync(this._backing.getName(), "name", "getName");
    }
    /**
     * Returns a positive number x such that all timestamps and durations of all packets of this track are
     * integer multiples of 1/x.
     */
    async getTimeResolution() {
      return this._backing.getTimeResolution();
    }
    /**
     * A positive number x such that all timestamps and durations of all packets of this track are
     * integer multiples of 1/x.
     * @deprecated Use {@link InputTrack.getTimeResolution} instead.
     */
    get timeResolution() {
      return requireSync(this._backing.getTimeResolution(), "timeResolution", "getTimeResolution");
    }
    /**
     * Returns whether the timestamps of this track are relative to the Unix epoch (January 1, 1970 00:00:00 UTC).
     * When `true`, each timestamp maps to a definitive point in time.
     */
    async isRelativeToUnixEpoch() {
      return this._backing.isRelativeToUnixEpoch();
    }
    /**
     * Returns the Unix time (in seconds since January 1, 1970 00:00:00 UTC) that the given track timestamp (in seconds)
     * maps to, or `null` if there is no such mapping. This provides a piecewise-continuous mapping from this track's
     * timestamp space into wall-clock time. Such mapping exists, for example, for HLS playlists with
     * `#EXT-X-PROGRAM-DATE-TIME` tags present.
     *
     * This mapping can be available even when {@link InputTrack.isRelativeToUnixEpoch} is `false`, for example for HLS
     * streams with program date time information but with {@link HlsInputFormatOptions.offsetTimestampsByDateTime}
     * set to `false`.
     */
    async getUnixTimeForTimestamp(timestamp) {
      return this._backing.getUnixTimeForTimestamp(timestamp);
    }
    /**
     * Whether the track's timestamps can be mapped to Unix wall clock time via
     * {@link InputTrack.getUnixTimeForTimestamp}.
     */
    async hasUnixTimeMapping() {
      return await this._backing.getUnixTimeForTimestamp(await this.getFirstTimestamp()) !== null;
    }
    /** Returns the track's disposition, i.e. information about its intended usage. */
    async getDisposition() {
      return this._backing.getDisposition();
    }
    /**
     * The track's disposition, i.e. information about its intended usage.
     * @deprecated Use {@link InputTrack.getDisposition} instead.
     */
    get disposition() {
      return requireSync(this._backing.getDisposition(), "disposition", "getDisposition");
    }
    /**
     * Returns the peak bitrate of the track in bits per second, as specified in the track's metadata. This might not
     * match the actual media data's bitrate.
     */
    async getBitrate() {
      return this._backing.getBitrate();
    }
    /**
     * Returns the average bitrate of the track in bits per second, as specified in the track's metadata. This might
     * not match the actual media data's bitrate.
     */
    async getAverageBitrate() {
      return this._backing.getAverageBitrate();
    }
    /**
     * Returns the start timestamp of the first packet of this track, in seconds. While often near zero, this value
     * may be positive or even negative. A negative starting timestamp means the track's timing has been offset. Samples
     * with a negative timestamp should not be presented.
     *
     * Returns 0 if the track has no packets. Use {@link InputTrack.getFirstTimestampOrNull} to have it
     * return `null` instead.
     */
    async getFirstTimestamp() {
      return await this.getFirstTimestampOrNull() ?? 0;
    }
    /**
     * Like {@link InputTrack.getFirstTimestamp}, but returns `null` when the track has no packets.
     */
    async getFirstTimestampOrNull() {
      const firstPacket = await this._backing.getFirstPacket({ metadataOnly: true });
      return firstPacket?.timestamp ?? null;
    }
    /**
     * Returns the end timestamp of the last packet of this track, in seconds.
     *
     * By default, when the underlying media is live, this method will only resolve once the live stream ends. If you
     * want to query the current end timestamp of the stream, set {@link PacketRetrievalOptions.skipLiveWait} to `true`
     * in the options.
     *
     * Returns 0 if the track has no packets. Use {@link InputTrack.computeDurationOrNull} to have it
     * return `null` instead.
     */
    async computeDuration(options) {
      return await this.computeDurationOrNull(options) ?? 0;
    }
    /**
     * Like {@link InputTrack.computeDuration}, but returns `null` when the track has no packets.
     */
    async computeDurationOrNull(options) {
      const lastPacket = await this._backing.getPacket(Infinity, { metadataOnly: true, ...options });
      if (!lastPacket) {
        return null;
      }
      return roundToDivisor(lastPacket.timestamp + lastPacket.duration, await this.getTimeResolution());
    }
    /**
     * Gets the duration (end timestamp) in seconds of this track from metadata stored in the file. This value may be
     * approximate or diverge from the actual, precise duration returned by `.computeDuration()`, but compared to that
     * method, this method is cheaper. When the duration cannot be determined from the file metadata, `null`
     * is returned.
     *
     * By default, when the underlying media is live, this method will only resolve once the live stream
     * ends. If you want to query the current duration of the media, set
     * {@link DurationMetadataRequestOptions.skipLiveWait} to `true` in the options.
     */
    async getDurationFromMetadata(options = {}) {
      return this._backing.getDurationFromMetadata(options);
    }
    /**
     * Computes aggregate packet statistics for this track, such as average packet rate or bitrate.
     *
     * @param targetPacketCount - This optional parameter sets a target for how many packets this method must have
     * looked at before it can return early; this means, you can use it to aggregate only a subset (prefix) of all
     * packets. This is very useful for getting a great estimate of video frame rate without having to scan through the
     * entire file.
     *
     * By default, when the underlying media is live and `targetPacketCount` is not set, this method will only resolve
     * once the live stream ends. If you want to query the current packet statistics of the stream, set
     * {@link PacketRetrievalOptions.skipLiveWait} to `true` in the options.
     */
    async computePacketStats(targetPacketCount = Infinity, options) {
      const sink = new EncodedPacketSink(this);
      let startTimestamp = Infinity;
      let endTimestamp = -Infinity;
      let packetCount = 0;
      let totalPacketBytes = 0;
      for await (const packet of sink.packets(void 0, void 0, { metadataOnly: true, ...options })) {
        if (packetCount >= targetPacketCount && packet.timestamp >= endTimestamp && endTimestamp > startTimestamp) {
          break;
        }
        startTimestamp = Math.min(startTimestamp, packet.timestamp);
        endTimestamp = Math.max(endTimestamp, packet.timestamp + packet.duration);
        packetCount++;
        totalPacketBytes += packet.byteLength;
      }
      const timeSpan = endTimestamp - startTimestamp;
      return {
        packetCount,
        averagePacketRate: packetCount > 0 ? Number((packetCount / timeSpan).toPrecision(16)) : 0,
        averageBitrate: totalPacketBytes > 0 ? Number((8 * totalPacketBytes / timeSpan).toPrecision(16)) : 0
      };
    }
    /**
     * Whether or not this track is currently live, meaning the media's end is still unknown.
     *
     * The value returned by this method may change over time as the track stops being live. To keep track of the
     * track's live status, poll this method at the track's refresh interval
     * via {@link InputTrack.getLiveRefreshInterval}.
     */
    async isLive() {
      return await this._backing.getLiveRefreshInterval() !== null;
    }
    /**
     * Returns the track's live refresh interval in seconds, or `null` if the track is not live. This interval describes
     * the time it takes, on average, for new live media data to become available.
     */
    async getLiveRefreshInterval() {
      return this._backing.getLiveRefreshInterval();
    }
    /**
     * Returns `true` if this track can be paired with the given track. Two tracks being pairable means they can be
     * presented (displayed) together.
     *
     * Returns `false` if `other` equals `this`.
     */
    canBePairedWith(other) {
      if (!(other instanceof _InputTrack)) {
        throw new TypeError("other must be an InputTrack.");
      }
      if (this.input !== other.input || this === other) {
        return false;
      }
      return (this._backing.getPairingMask() & other._backing.getPairingMask()) !== 0n;
    }
    /**
     * Gets the list of other tracks that can be paired with this track. An optional query can be provided to narrow
     * down the results.
     */
    async getPairableTracks(query) {
      return this.input.getTracks(mergeInputTrackQueries({
        filter: (t) => t.canBePairedWith(this)
      }, query));
    }
    /**
     * Gets the list of other video tracks that can be paired with this track. An optional query can be provided to
     * narrow down the results.
     */
    async getPairableVideoTracks(query) {
      return this.input.getVideoTracks(mergeInputTrackQueries({
        filter: (t) => t.canBePairedWith(this)
      }, query));
    }
    /**
     * Gets the list of other audio tracks that can be paired with this track. An optional query can be provided to
     * narrow down the results.
     */
    async getPairableAudioTracks(query) {
      return this.input.getAudioTracks(mergeInputTrackQueries({
        filter: (t) => t.canBePairedWith(this)
      }, query));
    }
    /** Returns the primary track that can be paired with this track, optionally steered by the provided query. */
    async getPrimaryPairableVideoTrack(query) {
      return this.input.getPrimaryVideoTrack(mergeInputTrackQueries({
        filter: (t) => t.canBePairedWith(this)
      }, query));
    }
    /** Returns the primary track that can be paired with this track, optionally steered by the provided query. */
    async getPrimaryPairableAudioTrack(query) {
      return this.input.getPrimaryAudioTrack(mergeInputTrackQueries({
        filter: (t) => t.canBePairedWith(this)
      }, query));
    }
    /** Returns `true` if there is another track that can be paired with this track. */
    async hasPairableTrack(predicate) {
      predicate &&= toValidatedPredicate(predicate);
      const tracks = await this.input.getTracks();
      for (const track of tracks) {
        if (!this.canBePairedWith(track)) {
          continue;
        }
        if (!predicate || await predicate(track)) {
          return true;
        }
      }
      return false;
    }
    /** Returns `true` if there is a video track that can be paired with this track. */
    hasPairableVideoTrack(predicate) {
      predicate &&= toValidatedPredicate(predicate);
      return this.hasPairableTrack(async (x) => x.isVideoTrack() && (!predicate || await predicate(x)));
    }
    /** Returns `true` if there is an audio track that can be paired with this track. */
    hasPairableAudioTrack(predicate) {
      predicate &&= toValidatedPredicate(predicate);
      return this.hasPairableTrack(async (x) => x.isAudioTrack() && (!predicate || await predicate(x)));
    }
  };
  var requireSync = (value, getterName, asyncName) => {
    if (isThenable(value)) {
      throw new Error(`'${getterName}' is deprecated and not available synchronously for this track. Use the preferred '${asyncName}()' instead.`);
    }
    return value;
  };
  var toValidatedPredicate = (predicate) => {
    if (predicate !== void 0 && typeof predicate !== "function") {
      throw new TypeError("predicate, when provided, must be a function.");
    }
    return predicate ? (track) => {
      const handle = (result2) => {
        if (typeof result2 !== "boolean") {
          throw new TypeError("predicate must return or resolve to a boolean value.");
        }
        return result2;
      };
      const result = predicate(track);
      if (isThenable(result)) {
        return result.then(handle);
      }
      return handle(result);
    } : void 0;
  };
  var InputVideoTrack = class extends InputTrack {
    /** @internal */
    constructor(input, backing) {
      super(input, backing);
      this._pixelAspectRatioCache = null;
    }
    get type() {
      return "video";
    }
    /** The codec of the track's packets. */
    async getCodec() {
      return this._backing.getCodec();
    }
    /**
     * The codec of the track's packets.
     * @deprecated Use {@link InputVideoTrack.getCodec} instead.
     */
    get codec() {
      return requireSync(this._backing.getCodec(), "codec", "getCodec");
    }
    async hasOnlyKeyPackets() {
      return await this._backing.getHasOnlyKeyPackets?.() ?? await this._backing.getCodec() === "prores";
    }
    /** Returns the width in pixels of the track's coded samples, before any transformations or rotations. */
    async getCodedWidth() {
      return this._backing.getCodedWidth();
    }
    /**
     * The width in pixels of the track's coded samples, before any transformations or rotations.
     * @deprecated Use {@link InputVideoTrack.getCodedWidth} instead.
     */
    get codedWidth() {
      return requireSync(this._backing.getCodedWidth(), "codedWidth", "getCodedWidth");
    }
    /** Returns the height in pixels of the track's coded samples, before any transformations or rotations. */
    async getCodedHeight() {
      return this._backing.getCodedHeight();
    }
    /**
     * The height in pixels of the track's coded samples, before any transformations or rotations.
     * @deprecated Use {@link InputVideoTrack.getCodedHeight} instead.
     */
    get codedHeight() {
      return requireSync(this._backing.getCodedHeight(), "codedHeight", "getCodedHeight");
    }
    /**
     * Returns the row-major 3x3 affine transformation matrix that is used to transform the raw video frames before they
     * are displayed. The raw frames are assumed to be placed with their top-left corner at the origin (0,0).
     *
     * Usually, this matrix models a rotation and a flip. Depending on the file, it may also contain a translation
     * component. When displaying video, you should typically ignore the translation component and display the center of
     * the transformed frame in the center of the viewport.
     */
    async getTransformationMatrix() {
      return this._backing.getTransformationMatrix();
    }
    /**
     * Returns the angle in degrees by which the track's frames should be rotated (clockwise). The rotation is
     * applied before flipping.
     */
    async getRotation() {
      return extractRotationFromMatrix(await this._backing.getTransformationMatrix());
    }
    /**
     * The angle in degrees by which the track's frames should be rotated (clockwise).
     * @deprecated Use {@link InputVideoTrack.getRotation} instead.
     */
    get rotation() {
      return extractRotationFromMatrix(requireSync(this._backing.getTransformationMatrix(), "rotation", "getRotation"));
    }
    /**
     * Returns whether the track's frames should be flipped horizontally (about the vertical axis), after rotation.
     */
    async getFlip() {
      return matrixIsFlipped(await this._backing.getTransformationMatrix());
    }
    /**
     * Returns the width of the track's frames in square pixels, adjusted for pixel aspect ratio but before rotation.
     */
    async getSquarePixelWidth() {
      return this._backing.getSquarePixelWidth();
    }
    /**
     * The width of the track's frames in square pixels, adjusted for pixel aspect ratio but before rotation.
     * @deprecated Use {@link InputVideoTrack.getSquarePixelWidth} instead.
     */
    get squarePixelWidth() {
      return requireSync(this._backing.getSquarePixelWidth(), "squarePixelWidth", "getSquarePixelWidth");
    }
    /**
     * Returns the height of the track's frames in square pixels, adjusted for pixel aspect ratio but before rotation.
     */
    async getSquarePixelHeight() {
      return this._backing.getSquarePixelHeight();
    }
    /**
     * The height of the track's frames in square pixels, adjusted for pixel aspect ratio but before rotation.
     * @deprecated Use {@link InputVideoTrack.getSquarePixelHeight} instead.
     */
    get squarePixelHeight() {
      return requireSync(this._backing.getSquarePixelHeight(), "squarePixelHeight", "getSquarePixelHeight");
    }
    /**
     * Returns the pixel aspect ratio of the track's frames as a rational number in its reduced form. Most videos use
     * square pixels (1:1).
     */
    async getPixelAspectRatio() {
      return this._pixelAspectRatioCache ??= toPixelAspectRatio(await this.getSquarePixelWidth() * await this.getCodedHeight(), await this.getSquarePixelHeight() * await this.getCodedWidth());
    }
    /**
     * The pixel aspect ratio of the track's frames, as a rational number in its reduced form. Most videos use
     * square pixels (1:1).
     * @deprecated Use {@link InputVideoTrack.getPixelAspectRatio} instead.
     */
    get pixelAspectRatio() {
      return this._pixelAspectRatioCache ??= toPixelAspectRatio(requireSync(this._backing.getSquarePixelWidth(), "pixelAspectRatio", "getPixelAspectRatio") * requireSync(this._backing.getCodedHeight(), "pixelAspectRatio", "getPixelAspectRatio"), requireSync(this._backing.getSquarePixelHeight(), "pixelAspectRatio", "getPixelAspectRatio") * requireSync(this._backing.getCodedWidth(), "pixelAspectRatio", "getPixelAspectRatio"));
    }
    /** Returns the display width of the track's frames in pixels, after aspect ratio adjustment and rotation. */
    async getDisplayWidth() {
      const metadata = await this._backing.getMetadataDisplayWidth?.();
      if (metadata != null) {
        return metadata;
      }
      const rotation = await this.getRotation();
      return rotation % 180 === 0 ? this.getSquarePixelWidth() : this.getSquarePixelHeight();
    }
    /**
     * The display width of the track's frames in pixels, after aspect ratio adjustment and rotation.
     * @deprecated Use {@link InputVideoTrack.getDisplayWidth} instead.
     */
    get displayWidth() {
      const metadataRaw = this._backing.getMetadataDisplayWidth?.();
      if (metadataRaw !== void 0) {
        const metadata = requireSync(metadataRaw, "displayWidth", "getDisplayWidth");
        if (metadata !== null) {
          return metadata;
        }
      }
      const rotation = extractRotationFromMatrix(requireSync(this._backing.getTransformationMatrix(), "displayWidth", "getDisplayWidth"));
      const value = rotation % 180 === 0 ? this._backing.getSquarePixelWidth() : this._backing.getSquarePixelHeight();
      return requireSync(value, "displayWidth", "getDisplayWidth");
    }
    /** Returns the display height of the track's frames in pixels, after aspect ratio adjustment and rotation. */
    async getDisplayHeight() {
      const metadata = await this._backing.getMetadataDisplayHeight?.();
      if (metadata != null) {
        return metadata;
      }
      const rotation = await this.getRotation();
      return rotation % 180 === 0 ? this.getSquarePixelHeight() : this.getSquarePixelWidth();
    }
    /**
     * The display height of the track's frames in pixels, after aspect ratio adjustment and rotation.
     * @deprecated Use {@link InputVideoTrack.getDisplayHeight} instead.
     */
    get displayHeight() {
      const metadataRaw = this._backing.getMetadataDisplayHeight?.();
      if (metadataRaw !== void 0) {
        const metadata = requireSync(metadataRaw, "displayHeight", "getDisplayHeight");
        if (metadata !== null) {
          return metadata;
        }
      }
      const rotation = extractRotationFromMatrix(requireSync(this._backing.getTransformationMatrix(), "displayHeight", "getDisplayHeight"));
      const value = rotation % 180 === 0 ? this._backing.getSquarePixelHeight() : this._backing.getSquarePixelWidth();
      return requireSync(value, "displayHeight", "getDisplayHeight");
    }
    /** Returns the color space of the track's samples. */
    async getColorSpace() {
      return this._backing.getColorSpace();
    }
    /** If this method returns true, the track's samples use a high dynamic range (HDR). */
    async hasHighDynamicRange() {
      const colorSpace = await this._backing.getColorSpace();
      return colorSpace.transfer === "pq" || colorSpace.transfer === "hlg";
    }
    /** Checks if this track may contain transparent samples with alpha data. */
    async canBeTransparent() {
      return this._backing.canBeTransparent();
    }
    /**
     * Returns the [decoder configuration](https://www.w3.org/TR/webcodecs/#video-decoder-config) for decoding the
     * track's packets using a [`VideoDecoder`](https://developer.mozilla.org/en-US/docs/Web/API/VideoDecoder). Returns
     * null if the track's codec is unknown.
     */
    async getDecoderConfig() {
      return this._backing.getDecoderConfig();
    }
    async getCodecParameterString() {
      const fromMetadata = await this._backing.getMetadataCodecParameterString?.();
      if (fromMetadata != null) {
        return fromMetadata;
      }
      const decoderConfig = await this._backing.getDecoderConfig();
      return decoderConfig?.codec ?? null;
    }
    async canDecode() {
      try {
        const decoderConfig = await this._backing.getDecoderConfig();
        if (!decoderConfig) {
          return false;
        }
        const codec = await this._backing.getCodec();
        assert(codec !== null);
        if (customVideoDecoders.some((x) => x.supports(codec, decoderConfig))) {
          return true;
        }
        if (typeof VideoDecoder === "undefined") {
          return false;
        }
        const support = await VideoDecoder.isConfigSupported(decoderConfig);
        return support.supported === true;
      } catch (error) {
        Logging._error("Error during decodability check:", error);
        return false;
      }
    }
    async determinePacketType(packet) {
      if (!(packet instanceof EncodedPacket)) {
        throw new TypeError("packet must be an EncodedPacket.");
      }
      if (packet.isMetadataOnly) {
        throw new TypeError("packet must not be metadata-only to determine its type.");
      }
      const codec = await this.getCodec();
      if (codec === null) {
        return null;
      }
      const decoderConfig = await this.getDecoderConfig();
      assert(decoderConfig);
      return determineVideoPacketType(codec, decoderConfig, packet.data);
    }
    /**
     * Computes frame rate metrics for this video track, i.e. estimates the video's frame rate. Frame rate is never
     * determined from file metadata (which is unreliable) but is always deduced directly from the actual frame
     * timestamps.
     */
    async computeFrameRateMetrics(options = {}) {
      if (!options || typeof options !== "object") {
        throw new TypeError("options must be an object.");
      }
      if (options.targetPacketCount !== void 0 && (!isNumber(options.targetPacketCount) || options.targetPacketCount < 0)) {
        throw new TypeError("options.targetPacketCount must be a non-negative number.");
      }
      const timeResolution = await this.getTimeResolution();
      const targetPacketCount = options.targetPacketCount ?? 256;
      const sink = new EncodedPacketSink(this);
      const timestamps = [];
      let maxTimestamp = -Infinity;
      let probedPacketCount = 0;
      for await (const packet of sink.packets(void 0, void 0, { metadataOnly: true })) {
        if (timestamps.length >= targetPacketCount && packet.timestamp >= maxTimestamp) {
          break;
        }
        timestamps.push(packet.timestamp);
        maxTimestamp = Math.max(maxTimestamp, packet.timestamp);
        probedPacketCount++;
      }
      const ticks = new Float64Array(timestamps.length);
      for (let i = 0; i < timestamps.length; i++) {
        ticks[i] = Math.round(timestamps[i] * timeResolution);
      }
      ticks.sort();
      let n = 1;
      for (let i = 1; i < ticks.length; i++) {
        if (ticks[i] !== ticks[n - 1]) {
          ticks[n++] = ticks[i];
        }
      }
      if (n < 2) {
        return {
          underlyingFrameRate: null,
          bestGuessFrameRate: timeResolution,
          minFrameRate: timeResolution,
          maxFrameRate: timeResolution,
          averageFrameRate: timeResolution,
          medianFrameRate: timeResolution,
          frameRateIsConstant: true,
          probedPacketCount
        };
      }
      const activeTicks = ticks.subarray(0, n);
      const underlyingFrameRate = findUnderlyingFrameRate(activeTicks, timeResolution);
      const unitRate = underlyingFrameRate ?? timeResolution;
      const ticksPerFrame = underlyingFrameRate !== null ? timeResolution / underlyingFrameRate : null;
      const histogram = /* @__PURE__ */ new Map();
      let minDifference = Infinity;
      let maxDifference = -Infinity;
      let totalDifference = 0;
      for (let i = 1; i < n; i++) {
        const tickDifference = activeTicks[i] - activeTicks[i - 1];
        const difference = ticksPerFrame !== null ? Math.max(1, Math.round(tickDifference / ticksPerFrame)) : tickDifference;
        histogram.set(difference, (histogram.get(difference) ?? 0) + 1);
        minDifference = Math.min(minDifference, difference);
        maxDifference = Math.max(maxDifference, difference);
        totalDifference += difference;
      }
      const differenceCount = n - 1;
      const sortedDifferences = [...histogram.keys()].sort((a, b) => a - b);
      const middleA = differenceCount - 1 >> 1;
      const middleB = differenceCount >> 1;
      let medianDifferenceA = 0;
      let medianDifferenceB = 0;
      let cumulativeCount = 0;
      for (const difference of sortedDifferences) {
        cumulativeCount += histogram.get(difference);
        if (medianDifferenceA === 0 && cumulativeCount > middleA) {
          medianDifferenceA = difference;
        }
        if (cumulativeCount > middleB) {
          medianDifferenceB = difference;
          break;
        }
      }
      const medianFrameRate = (unitRate / medianDifferenceA + unitRate / medianDifferenceB) / 2;
      return {
        underlyingFrameRate,
        bestGuessFrameRate: underlyingFrameRate !== null ? underlyingFrameRate : getBestGuessFrameRate(medianFrameRate),
        minFrameRate: unitRate / maxDifference,
        maxFrameRate: unitRate / minDifference,
        averageFrameRate: unitRate * differenceCount / totalDifference,
        medianFrameRate,
        frameRateIsConstant: underlyingFrameRate !== null && minDifference === 1 && maxDifference === 1,
        probedPacketCount
      };
    }
  };
  var toPixelAspectRatio = (num, den) => {
    if (num === 0 || den === 0) {
      return { num: 1, den: 1 };
    }
    return simplifyRational({ num, den });
  };
  var InputAudioTrack = class extends InputTrack {
    /** @internal */
    constructor(input, backing) {
      super(input, backing);
    }
    get type() {
      return "audio";
    }
    /** The codec of the track's packets. */
    async getCodec() {
      return this._backing.getCodec();
    }
    /**
     * The codec of the track's packets.
     * @deprecated Use {@link InputAudioTrack.getCodec} instead.
     */
    get codec() {
      return requireSync(this._backing.getCodec(), "codec", "getCodec");
    }
    async hasOnlyKeyPackets() {
      const codec = await this._backing.getCodec();
      return await this._backing.getHasOnlyKeyPackets?.() ?? (codec === null || !AUDIO_CODECS_WITH_DELTA_PACKETS.includes(codec));
    }
    /** Returns the number of audio channels in the track. */
    async getNumberOfChannels() {
      return this._backing.getNumberOfChannels();
    }
    /**
     * The number of audio channels in the track.
     * @deprecated Use {@link InputAudioTrack.getNumberOfChannels} instead.
     */
    get numberOfChannels() {
      return requireSync(this._backing.getNumberOfChannels(), "numberOfChannels", "getNumberOfChannels");
    }
    /** Returns the track's audio sample rate in hertz. */
    async getSampleRate() {
      return this._backing.getSampleRate();
    }
    /**
     * The track's audio sample rate in hertz.
     * @deprecated Use {@link InputAudioTrack.getSampleRate} instead.
     */
    get sampleRate() {
      return requireSync(this._backing.getSampleRate(), "sampleRate", "getSampleRate");
    }
    /**
     * Returns the [decoder configuration](https://www.w3.org/TR/webcodecs/#audio-decoder-config) for decoding the
     * track's packets using an [`AudioDecoder`](https://developer.mozilla.org/en-US/docs/Web/API/AudioDecoder). Returns
     * null if the track's codec is unknown.
     */
    async getDecoderConfig() {
      return this._backing.getDecoderConfig();
    }
    async getCodecParameterString() {
      const fromMetadata = await this._backing.getMetadataCodecParameterString?.();
      if (fromMetadata != null) {
        return fromMetadata;
      }
      const decoderConfig = await this._backing.getDecoderConfig();
      return decoderConfig?.codec ?? null;
    }
    /**
     * Returns the decoder pre-roll duration for this track. It specifies how far ahead of any given timestamp,
     * in seconds, decoding must start so that the audio at that timestamp comes out correctly and the codec state has
     * properly converged. Returns `null` if the track's codec is unknown.
     */
    async getPreRollDuration() {
      const codec = await this._backing.getCodec();
      if (codec === null) {
        return null;
      }
      const decoderConfig = await this._backing.getDecoderConfig();
      assert(decoderConfig);
      return getAudioPreRollDuration(codec, decoderConfig);
    }
    async canDecode() {
      try {
        const decoderConfig = await this._backing.getDecoderConfig();
        if (!decoderConfig) {
          return false;
        }
        const codec = await this._backing.getCodec();
        assert(codec !== null);
        if (customAudioDecoders.some((x) => x.supports(codec, decoderConfig))) {
          return true;
        }
        if (PCM_AUDIO_CODECS.includes(decoderConfig.codec)) {
          return true;
        } else {
          if (typeof AudioDecoder === "undefined") {
            return false;
          }
          const support = await AudioDecoder.isConfigSupported(decoderConfig);
          return support.supported === true;
        }
      } catch (error) {
        Logging._error("Error during decodability check:", error);
        return false;
      }
    }
    async determinePacketType(packet) {
      if (!(packet instanceof EncodedPacket)) {
        throw new TypeError("packet must be an EncodedPacket.");
      }
      if (packet.isMetadataOnly) {
        throw new TypeError("packet must not be metadata-only to determine its type.");
      }
      const codec = await this.getCodec();
      if (codec === null) {
        return null;
      }
      return determineAudioPacketType(codec, packet.data);
    }
  };
  var desc = (value) => {
    return -(value ?? -Infinity);
  };
  var prefer = (value) => {
    return -value;
  };
  var toValidatedInputTrackQuery = (query) => {
    if (typeof query !== "object" || !query) {
      throw new TypeError("query must be an object.");
    }
    if (query.filter !== void 0 && typeof query.filter !== "function") {
      throw new TypeError("query.filter, when provided, must be a function.");
    }
    if (query.sortBy !== void 0 && typeof query.sortBy !== "function") {
      throw new TypeError("query.sortBy, when provided, must be a function.");
    }
    return {
      filter: query.filter ? (track) => {
        const handle = (bool) => {
          if (typeof bool !== "boolean") {
            throw new TypeError("query.filter must return or resolve to a boolean.");
          }
          return bool;
        };
        const result = query.filter(track);
        if (isThenable(result)) {
          return result.then(handle);
        } else {
          return handle(result);
        }
      } : void 0,
      sortBy: query.sortBy ? (track) => {
        const handle = (value) => {
          if (typeof value !== "number" && (!Array.isArray(value) || !value.every((x) => typeof x === "number"))) {
            throw new TypeError("query.sortBy must return or resolve to a number or an array of numbers.");
          }
          return value;
        };
        const result = query.sortBy(track);
        if (isThenable(result)) {
          return result.then(handle);
        } else {
          return handle(result);
        }
      } : void 0
    };
  };
  var mergeInputTrackQueries = (queryA, queryB) => {
    return {
      filter: queryA?.filter || queryB?.filter ? (track) => {
        const resultA = queryA?.filter?.(track) ?? true;
        const handleResultA = (resultA2) => {
          if (resultA2 === false) {
            return false;
          }
          return queryB?.filter?.(track) ?? true;
        };
        if (isThenable(resultA)) {
          return resultA.then(handleResultA);
        } else {
          return handleResultA(resultA);
        }
      } : void 0,
      sortBy: queryA?.sortBy || queryB?.sortBy ? (track) => {
        const resultA = queryA?.sortBy?.(track) ?? [];
        const resultB = queryB?.sortBy?.(track) ?? [];
        const join = (resultA2, resultB2) => {
          return [
            ...Array.isArray(resultA2) ? resultA2 : [resultA2],
            ...Array.isArray(resultB2) ? resultB2 : [resultB2]
          ];
        };
        if (isThenable(resultA) || isThenable(resultB)) {
          return Promise.all([resultA, resultB]).then(([resultA2, resultB2]) => {
            return join(resultA2, resultB2);
          });
        } else {
          return join(resultA, resultB);
        }
      } : void 0
    };
  };
  var queryInputTracks = async (tracks, query) => {
    let matched = tracks;
    if (query?.filter) {
      const filterMatches = tracks.map((t) => query.filter(t));
      const hasAsyncFilter = filterMatches.some((x) => isThenable(x));
      if (hasAsyncFilter) {
        const resolvedFilterMatches = await Promise.all(filterMatches);
        matched = tracks.filter((_, i) => resolvedFilterMatches[i]);
      } else {
        matched = tracks.filter((_, i) => filterMatches[i]);
      }
    }
    if (!query?.sortBy) {
      return matched;
    }
    const sortValues = matched.map((t) => query.sortBy(t));
    const hasAsyncSort = sortValues.some((x) => isThenable(x));
    const resolvedSortValues = hasAsyncSort ? await Promise.all(sortValues) : sortValues;
    return matched.map((track, i) => ({ track, sortValue: resolvedSortValues[i] })).sort((a, b) => {
      const aValues = Array.isArray(a.sortValue) ? a.sortValue : [a.sortValue];
      const bValues = Array.isArray(b.sortValue) ? b.sortValue : [b.sortValue];
      const maxLength = Math.max(aValues.length, bValues.length);
      for (let i = 0; i < maxLength; i++) {
        const aValue = aValues[i] ?? 0;
        const bValue = bValues[i] ?? 0;
        if (aValue === bValue) {
          continue;
        }
        return aValue - bValue;
      }
      return 0;
    }).map((x) => x.track);
  };
  var findUnderlyingFrameRate = (ticks, resolution) => {
    const MAX_DENOMINATOR = 1e6;
    const MIN_INLIER_RATIO = 0.98;
    const DELTA_TOLERANCE = 1 + 1e-9;
    const MAX_EFFECTIVE_FRAME_SPAN = 1e3;
    const KNOWN_FRAME_RATES = [
      12,
      15,
      20,
      24e3 / 1001,
      24,
      25,
      3e4 / 1001,
      30,
      48,
      50,
      6e4 / 1001,
      60,
      100,
      12e4 / 1001,
      120,
      144,
      240
    ];
    if (ticks.length < 2) {
      return null;
    }
    const gaps = new Float64Array(ticks.length - 1);
    for (let i = 1; i < ticks.length; i++) {
      const gap = ticks[i] - ticks[i - 1];
      if (!(gap > 0)) {
        return null;
      }
      gaps[i - 1] = gap;
    }
    const sortedGaps = gaps.slice();
    sortedGaps.sort();
    let period = sortedGaps[Math.floor(sortedGaps.length * 0.05)];
    let periodUncertainty = 1;
    for (let iteration = 0; iteration < 6; iteration++) {
      let totalTicks2 = 0;
      let totalFrames2 = 0;
      for (const gap of gaps) {
        const multiple = Math.max(1, Math.round(gap / period));
        if (Math.abs(gap - multiple * period) >= DELTA_TOLERANCE + multiple * periodUncertainty) {
          continue;
        }
        totalTicks2 += gap;
        totalFrames2 += multiple;
      }
      if (totalFrames2 === 0) {
        return null;
      }
      const refinedPeriod = totalTicks2 / totalFrames2;
      periodUncertainty = 1 / Math.min(totalFrames2, MAX_EFFECTIVE_FRAME_SPAN);
      if (Math.abs(refinedPeriod - period) <= 1e-12 * Math.max(1, period)) {
        period = refinedPeriod;
        break;
      }
      period = refinedPeriod;
    }
    let inlierCount = 0;
    let totalTicks = 0;
    let totalFrames = 0;
    for (const gap of gaps) {
      const multiple = Math.max(1, Math.round(gap / period));
      if (Math.abs(gap - multiple * period) >= DELTA_TOLERANCE + multiple * periodUncertainty) {
        continue;
      }
      inlierCount++;
      totalTicks += gap;
      totalFrames += multiple;
    }
    if (inlierCount / gaps.length < MIN_INLIER_RATIO) {
      return null;
    }
    period = totalTicks / totalFrames;
    const uncertainty = 1 / Math.min(totalFrames, MAX_EFFECTIVE_FRAME_SPAN);
    const periodLo = Math.max(Number.EPSILON, period - uncertainty);
    const periodHi = period + uncertainty;
    const fpsLo = resolution / periodHi;
    const fpsHi = resolution / periodLo;
    const fittedFps = resolution / period;
    let fps = null;
    let bestKnownError = Infinity;
    for (const candidate of KNOWN_FRAME_RATES) {
      if (candidate < fpsLo || candidate > fpsHi) {
        continue;
      }
      const error = Math.abs(candidate / fittedFps - 1);
      if (error < bestKnownError) {
        fps = candidate;
        bestKnownError = error;
      }
    }
    if (fps === null) {
      const periodFraction = simplestFractionBetween(periodLo, periodHi, MAX_DENOMINATOR);
      const fpsFraction = simplestFractionBetween(fpsLo, fpsHi, MAX_DENOMINATOR);
      if (fpsFraction && (!periodFraction || fpsFraction.den < periodFraction.den || fpsFraction.den === periodFraction.den && fpsFraction.num <= periodFraction.num)) {
        fps = fpsFraction.num / fpsFraction.den;
      } else if (periodFraction) {
        fps = resolution * periodFraction.den / periodFraction.num;
      } else {
        return null;
      }
    }
    const finalPeriod = resolution / fps;
    let finalInlierCount = 0;
    for (const gap of gaps) {
      const multiple = Math.max(1, Math.round(gap / finalPeriod));
      if (Math.abs(gap - multiple * finalPeriod) < DELTA_TOLERANCE) {
        finalInlierCount++;
      }
    }
    if (finalInlierCount / gaps.length < MIN_INLIER_RATIO) {
      return null;
    }
    return fps;
  };
  var simplestFractionBetween = (lo, hi, maxDenominator) => {
    for (let den = 1; den <= maxDenominator; den++) {
      const num = Math.floor(lo * den) + 1;
      if (num / den < hi) {
        return simplifyRational({ num, den });
      }
    }
    return null;
  };
  var getBestGuessFrameRate = (frameRate) => {
    const SPECIAL_FRAME_RATES = [
      24 / 1.001,
      30 / 1.001,
      60 / 1.001,
      120 / 1.001
    ];
    const COMMON_FRAME_RATES = [
      12,
      15,
      20,
      24,
      25,
      30,
      48,
      50,
      60,
      100,
      120,
      144,
      240
    ];
    const SPECIAL_TOLERANCE = 5e-4;
    const COMMON_TOLERANCE = 0.025;
    for (const candidate of SPECIAL_FRAME_RATES) {
      if (Math.abs(candidate / frameRate - 1) <= SPECIAL_TOLERANCE) {
        return candidate;
      }
    }
    let best = frameRate;
    let bestError = Infinity;
    for (const candidate of COMMON_FRAME_RATES) {
      const error = Math.abs(candidate / frameRate - 1);
      if (error <= COMMON_TOLERANCE && error < bestError) {
        best = candidate;
        bestError = error;
      }
    }
    return best;
  };

  // node_modules/mediabunny/dist/modules/src/input.js
  polyfillSymbolDispose();
  var DEFAULT_SOURCE_CACHE_GROUP = 1;
  var Input = class _Input extends EventEmitter {
    /** True if the input has been disposed. */
    get disposed() {
      return this._disposed;
    }
    /**
     * Creates a new input file from the specified options. No reading operations will be performed until methods are
     * called on this instance.
     */
    constructor(options) {
      super();
      this._demuxerPromise = null;
      this._format = null;
      this._trackBackingsCache = null;
      this._backingToTrack = /* @__PURE__ */ new Map();
      this._disposed = false;
      this._disposeCallbacks = /* @__PURE__ */ new Set();
      this._nextSourceCacheAge = 0;
      this._sourceRefs = [];
      this._sourceCache = [];
      this._sourceCachePromises = [];
      this._onFormatDetermined = null;
      if (!options || typeof options !== "object") {
        throw new TypeError("options must be an object.");
      }
      if (!Array.isArray(options.formats) || options.formats.some((x) => !(x instanceof InputFormat))) {
        throw new TypeError("options.formats must be an array of InputFormat.");
      }
      if (!(options.source instanceof Source || options.source instanceof SourceRef)) {
        throw new TypeError("options.source must be a Source or SourceRef.");
      }
      if (options.source instanceof Source && options.source._disposed) {
        throw new TypeError("options.source must not be a disposed Source.");
      }
      if (options.initInput !== void 0 && !(options.initInput instanceof _Input)) {
        throw new TypeError("options.initInput, when provided, must be an Input.");
      }
      if (options.formatOptions !== void 0) {
        validateInputFormatOptions(options.formatOptions, "formatOptions");
      }
      this._formats = options.formats;
      this._initInput = options.initInput ?? null;
      this._formatOptions = options.formatOptions ?? {};
      if (options.source instanceof Source) {
        this._rootRef = options.source.ref();
      } else {
        this._rootRef = options.source;
      }
      this._sourceRefs.push(this._rootRef);
    }
    /** @internal */
    get _rootSource() {
      if (this._disposed) {
        throw new InputDisposedError();
      }
      return this._rootRef.source;
    }
    /** @internal */
    async _getSourceUncached(request) {
      assert(this._rootSource instanceof PathedSource);
      const ref = await this._rootSource._resolveRequest(request);
      this._emit("source", { source: ref.source, request, isRoot: request.isRoot });
      return ref;
    }
    /** @internal */
    _getSourceCached(request, cacheGroup = DEFAULT_SOURCE_CACHE_GROUP) {
      const cachedEntry = this._sourceCache.find((x) => x.cacheGroup === cacheGroup && sourceRequestsAreEqual(x.request, request));
      if (cachedEntry) {
        cachedEntry.age = this._nextSourceCacheAge++;
        return Promise.resolve(cachedEntry.sourceRef.source.ref());
      }
      const cachedPromiseEntry = this._sourceCachePromises.find((x) => x.cacheGroup === cacheGroup && sourceRequestsAreEqual(x.request, request));
      if (cachedPromiseEntry) {
        return cachedPromiseEntry.promise.then((x) => x.sourceRef.source.ref());
      }
      const promise = (async () => {
        let sourceRef;
        try {
          sourceRef = await this._getSourceUncached(request);
        } finally {
          const promiseIndex = this._sourceCachePromises.findIndex((x) => x.request === request);
          assert(promiseIndex !== -1);
          this._sourceCachePromises.splice(promiseIndex, 1);
        }
        if (this._disposed) {
          sourceRef.free();
          throw new InputDisposedError();
        }
        const MAX_SOURCE_CACHE_SIZE = 4;
        const count = arrayCount(this._sourceCache, (x) => x.cacheGroup === cacheGroup && x.sourceRef.source._refCount === 1);
        if (count >= MAX_SOURCE_CACHE_SIZE) {
          const minAgeIndex = arrayArgmin(this._sourceCache, (x) => x.cacheGroup === cacheGroup && x.sourceRef.source._refCount === 1 ? x.age : Infinity);
          assert(minAgeIndex !== -1);
          const entry = this._sourceCache[minAgeIndex];
          this._sourceCache.splice(minAgeIndex, 1);
          entry.sourceRef.free();
          removeItem(this._sourceRefs, entry.sourceRef);
        }
        this._sourceRefs.push(sourceRef);
        const cacheEntry = {
          request,
          sourceRef,
          age: this._nextSourceCacheAge++,
          cacheGroup
        };
        return cacheEntry;
      })();
      this._sourceCachePromises.push({
        request,
        cacheGroup,
        promise
      });
      return promise.then((entry) => {
        const ref = entry.sourceRef.source.ref();
        this._sourceCache.push(entry);
        return ref;
      });
    }
    /** @internal */
    _getDemuxer() {
      return this._demuxerPromise ??= (async () => {
        this._reader = new Reader(this._rootSource);
        this._emit("source", { source: this._rootSource, request: null, isRoot: true });
        let bestFormat = null;
        let bestMatchPosition = Infinity;
        for (const format of this._formats) {
          const matchPosition = await format._getMatchPosition(this);
          if (matchPosition !== null && matchPosition < bestMatchPosition) {
            bestFormat = format;
            bestMatchPosition = matchPosition;
            if (matchPosition === 0) {
              break;
            }
          }
        }
        if (!bestFormat) {
          throw new UnsupportedInputFormatError();
        }
        this._format = bestFormat;
        this._onFormatDetermined?.(bestFormat);
        return bestFormat._createDemuxer(this);
      })();
    }
    /**
     * Returns the source from which this input file reads data for the root path.
     */
    get source() {
      return this._rootSource;
    }
    /**
     * Returns the format of the input file. You can compare this result directly to the {@link InputFormat} singletons
     * or use `instanceof` checks for subset-aware logic (for example, `format instanceof MatroskaInputFormat` is true
     * for both MKV and WebM).
     */
    async getFormat() {
      await this._getDemuxer();
      assert(this._format);
      return this._format;
    }
    /** Returns `true` if the format of the input file is known and the file can be read, `false` otherwise. */
    async canRead() {
      try {
        await this._getDemuxer();
        return true;
      } catch (error) {
        if (error instanceof UnsupportedInputFormatError) {
          return false;
        }
        throw error;
      }
    }
    /**
     * Returns the timestamp at which the input file starts. More precisely, returns the smallest starting timestamp
     * among all tracks.
     *
     * Optionally, you can pass in the list of tracks for which you want to compute the starting timestamp.
     *
     * Note that this method is potentially expensive for inputs with many tracks (such as HLS manifests), since it
     * probes every track.
     */
    async getFirstTimestamp(tracks) {
      tracks ??= await this.getTracks();
      const filtered = tracks.filter((x) => x !== null);
      if (filtered.length === 0) {
        return 0;
      }
      const firstTimestamps = await Promise.all(filtered.map((x) => x.getFirstTimestampOrNull()));
      const result = Math.min(...firstTimestamps.map((x) => x ?? Infinity));
      return result === Infinity ? 0 : result;
    }
    /**
     * Computes the duration of the input file, in seconds. More precisely, returns the largest end timestamp among
     * all tracks.
     *
     * Optionally, you can pass in the list of tracks for which you want to compute the duration.
     *
     * This method can be potentially expensive depending on the underlying file format, because it returns the most
     * accurate duration possible and must check all tracks. Use {@link Input.getDurationFromMetadata} for a faster but
     * less accurate estimate of duration.
     *
     * By default, when any track in the underlying media is live, this method will only resolve once the live stream
     * ends. If you want to query the current duration of the media, set {@link PacketRetrievalOptions.skipLiveWait}
     * to `true` in the options.
     */
    async computeDuration(tracks, options) {
      tracks ??= await this.getTracks();
      const filtered = tracks.filter((x) => x !== null);
      if (filtered.length === 0) {
        return 0;
      }
      const tracksDurations = await Promise.all(filtered.map((x) => x.computeDurationOrNull(options)));
      const result = Math.max(...tracksDurations.map((x) => x ?? -Infinity));
      return result === -Infinity ? 0 : result;
    }
    /**
     * Gets the duration (end timestamp) in seconds of the input file from metadata stored in the file. This value may
     * be approximate or diverge from the actual, precise duration returned by `.computeDuration()`, but compared to
     * that method, this method is cheaper. When the duration cannot be determined from the file metadata, `null`
     * is returned.
     *
     * Optionally, you can pass in the list of tracks for which you want to get the duration from metadata.
     *
     * By default, when the underlying media is live, this method will only resolve once the live stream
     * ends. If you want to query the current duration of the media, set
     * {@link DurationMetadataRequestOptions.skipLiveWait} to `true` in the options.
     */
    async getDurationFromMetadata(tracks, options) {
      tracks ??= await this.getTracks();
      const filtered = tracks.filter((x) => x !== null);
      const tracksDurations = await Promise.all(filtered.map((x) => x.getDurationFromMetadata(options)));
      const nonNullDurations = tracksDurations.filter((x) => x !== null);
      if (nonNullDurations.length === 0) {
        return null;
      }
      return Math.max(...nonNullDurations);
    }
    /**
     * Returns the list of all tracks of this input file in the order in which they appear in the file. An optional
     * query can be provided.
     */
    async getTracks(query) {
      query &&= toValidatedInputTrackQuery(query);
      const backings = await this._getTrackBackings();
      const tracks = backings.map((backing) => this._wrapBackingAsTrack(backing));
      return queryInputTracks(tracks, query);
    }
    /** Returns the list of all video tracks of this input file. An optional query can be provided. */
    async getVideoTracks(query) {
      query &&= toValidatedInputTrackQuery(query);
      const tracks = await this.getTracks();
      const videoTracks = tracks.filter((x) => x.isVideoTrack());
      return queryInputTracks(videoTracks, query);
    }
    /** Returns the list of all audio tracks of this input file. An optional query can be provided. */
    async getAudioTracks(query) {
      query &&= toValidatedInputTrackQuery(query);
      const tracks = await this.getTracks();
      const audioTracks = tracks.filter((x) => x.isAudioTrack());
      return queryInputTracks(audioTracks, query);
    }
    /**
     * Returns the primary video track of this input file, or null if there are no video tracks.
     *
     * Multiple factors determine which track is considered primary, including its position in the file, disposition,
     * bitrate (higher bitrate is preferred), and if it can be paired with an audio track.
     */
    async getPrimaryVideoTrack(query) {
      query &&= toValidatedInputTrackQuery(query);
      const merged = mergeInputTrackQueries(query, {
        sortBy: async (t) => [
          prefer((await t.getDisposition()).default),
          prefer(await t.hasPairableAudioTrack()),
          prefer(!await t.hasOnlyKeyPackets()),
          desc(await t.getBitrate())
        ]
      });
      const sorted = await this.getVideoTracks(merged);
      return sorted[0] ?? null;
    }
    /**
     * Returns the primary audio track of this input file, or null if there are no audio tracks.
     *
     * Multiple factors determine which track is considered primary, including its position in the file, disposition,
     * bitrate (higher bitrate is preferred), and if it can be paired with the primary video track.
     */
    async getPrimaryAudioTrack(query) {
      query &&= toValidatedInputTrackQuery(query);
      const primaryVideoTrack = await this.getPrimaryVideoTrack();
      const merged = mergeInputTrackQueries(query, {
        sortBy: async (t) => [
          prefer(!primaryVideoTrack || t.canBePairedWith(primaryVideoTrack)),
          prefer((await t.getDisposition()).default),
          desc(await t.getBitrate())
        ]
      });
      const sorted = await this.getAudioTracks(merged);
      return sorted[0] ?? null;
    }
    /** @internal */
    async _getTrackBackings() {
      const demuxer = await this._getDemuxer();
      return this._trackBackingsCache ??= await demuxer.getTrackBackings();
    }
    /** @internal */
    _wrapBackingAsTrack(backing) {
      const existing = this._backingToTrack.get(backing);
      if (existing) {
        return existing;
      }
      const type = backing.getType();
      const track = type === "video" ? new InputVideoTrack(this, backing) : new InputAudioTrack(this, backing);
      this._backingToTrack.set(backing, track);
      return track;
    }
    /** Returns the full MIME type of this input file, including track codecs. */
    async getMimeType() {
      const demuxer = await this._getDemuxer();
      return demuxer.getMimeType();
    }
    /**
     * Returns descriptive metadata tags about the media file, such as title, author, date, cover art, or other
     * attached files.
     */
    async getMetadataTags() {
      const demuxer = await this._getDemuxer();
      return demuxer.getMetadataTags();
    }
    /**
     * Disposes this input and frees connected resources. When an input is disposed, ongoing read operations will be
     * canceled, all future read operations will fail, any open decoders will be closed, and all ongoing media sink
     * operations will be canceled. Disallowed and canceled operations will throw an {@link InputDisposedError}.
     *
     * You are expected not to use an input after disposing it. While some operations may still work, it is not
     * specified and may change in any future update.
     */
    dispose() {
      if (this._disposed) {
        return;
      }
      this._disposed = true;
      for (const callback of this._disposeCallbacks) {
        callback();
      }
      this._disposeCallbacks.clear();
      for (const ref of this._sourceRefs) {
        ref.free();
      }
      this._sourceRefs.length = 0;
      this._sourceCache.length = 0;
      if (this._demuxerPromise) {
        void this._demuxerPromise.then((demuxer) => demuxer.dispose()).catch(() => {
        });
      }
    }
    /**
     * Calls `.dispose()` on the input, implementing the `Disposable` interface for use with
     * JavaScript Explicit Resource Management features.
     */
    [Symbol.dispose]() {
      this.dispose();
    }
  };
  var UnsupportedInputFormatError = class extends Error {
    /** Creates a new {@link UnsupportedInputFormatError}. */
    constructor(message = "Input has an unsupported or unrecognizable format.") {
      super(message);
      this.name = "UnsupportedInputFormatError";
    }
  };
  var InputDisposedError = class extends Error {
    /** Creates a new {@link InputDisposedError}. */
    constructor(message = "Input has been disposed.") {
      super(message);
      this.name = "InputDisposedError";
    }
  };

  // node_modules/mediabunny/dist/modules/src/reader.js
  var Reader = class {
    constructor(source) {
      this.source = source;
    }
    get fileSize() {
      const size = this.source._getFileSize();
      if (size === void 0) {
        throw new Error("Reading file size too early; read required first.");
      }
      return size;
    }
    get fileSizeNonStrict() {
      return this.source._getFileSize() ?? null;
    }
    requestSlice(start, length) {
      if (this.source._disposed) {
        throw new InputDisposedError();
      }
      if (start < 0) {
        return null;
      }
      if (this.fileSizeNonStrict !== null && start + length > this.fileSizeNonStrict) {
        return null;
      }
      if (length === 0) {
        const buffer = new Uint8Array(0);
        return new FileSlice(buffer, toDataView(buffer), 0, start, start);
      }
      const end = start + length;
      const result = this.source._read(start, end, DEFAULT_MIN_READ_POSITION, DEFAULT_MAX_READ_POSITION);
      if (isThenable(result)) {
        return result.then((x) => {
          if (!x) {
            return null;
          }
          return new FileSlice(x.bytes, x.view, x.offset, start, end);
        });
      } else {
        if (!result) {
          return null;
        }
        return new FileSlice(result.bytes, result.view, result.offset, start, end);
      }
    }
    requestSliceRange(start, minLength, maxLength) {
      if (this.source._disposed) {
        throw new InputDisposedError();
      }
      if (start < 0) {
        return null;
      }
      if (this.fileSizeNonStrict !== null) {
        return this.requestSlice(start, clamp(this.fileSizeNonStrict - start, minLength, maxLength));
      } else {
        const promisedAttempt = this.requestSlice(start, maxLength);
        const handleAttempt = (attempt) => {
          if (attempt) {
            return attempt;
          }
          assert(this.fileSizeNonStrict !== null);
          return this.requestSlice(start, clamp(this.fileSizeNonStrict - start, minLength, maxLength));
        };
        if (isThenable(promisedAttempt)) {
          return promisedAttempt.then(handleAttempt);
        } else {
          return handleAttempt(promisedAttempt);
        }
      }
    }
    requestEntireFile() {
      if (this.fileSizeNonStrict !== null) {
        return this.requestSlice(0, this.fileSizeNonStrict);
      }
      const CHUNK_SIZE = 1024;
      return (async () => {
        const chunks = [];
        let currentSize = 0;
        while (true) {
          if (chunks.length === 1 && this.fileSizeNonStrict !== null) {
            return this.requestSlice(0, this.fileSizeNonStrict);
          }
          let slice = this.requestSliceRange(currentSize, 0, CHUNK_SIZE);
          if (isThenable(slice))
            slice = await slice;
          if (!slice || slice.length === 0) {
            break;
          }
          const chunk = readBytes(slice, slice.length);
          chunks.push(chunk);
          currentSize += slice.length;
        }
        const joined = new Uint8Array(currentSize);
        let offset = 0;
        for (const chunk of chunks) {
          joined.set(chunk, offset);
          offset += chunk.length;
        }
        return new FileSlice(joined, toDataView(joined), 0, 0, currentSize);
      })();
    }
  };
  var FileSlice = class _FileSlice {
    constructor(bytes, view, offset, start, end) {
      this.bytes = bytes;
      this.view = view;
      this.offset = offset;
      this.start = start;
      this.end = end;
      this.bufferPos = start - offset;
    }
    static tempFromBytes(bytes) {
      return new _FileSlice(bytes, toDataView(bytes), 0, 0, bytes.length);
    }
    get length() {
      return this.end - this.start;
    }
    get filePos() {
      return this.offset + this.bufferPos;
    }
    set filePos(value) {
      this.bufferPos = value - this.offset;
    }
    /** The number of bytes left from the current pos to the end of the slice. */
    get remainingLength() {
      return Math.max(this.end - this.filePos, 0);
    }
    skip(byteCount) {
      this.bufferPos += byteCount;
    }
    /** Creates a new subslice of this slice whose byte range must be contained within this slice. */
    slice(filePos, length = this.end - filePos) {
      if (filePos < this.start || filePos + length > this.end) {
        throw new RangeError("Slicing outside of original slice.");
      }
      return new _FileSlice(this.bytes, this.view, this.offset, filePos, filePos + length);
    }
  };
  var checkIsInRange = (slice, bytesToRead) => {
    if (bytesToRead < 0 || slice.filePos < slice.start || slice.filePos + bytesToRead > slice.end) {
      throw new RangeError(`Tried reading [${slice.filePos}, ${slice.filePos + bytesToRead}), but slice is [${slice.start}, ${slice.end}). This is likely an internal error, please report it alongside the file that caused it.`);
    }
  };
  var readBytes = (slice, length) => {
    checkIsInRange(slice, length);
    const bytes = slice.bytes.subarray(slice.bufferPos, slice.bufferPos + length);
    slice.bufferPos += length;
    return bytes;
  };
  var readU8 = (slice) => {
    checkIsInRange(slice, 1);
    return slice.view.getUint8(slice.bufferPos++);
  };
  var readU16Be = (slice) => {
    checkIsInRange(slice, 2);
    const value = slice.view.getUint16(slice.bufferPos, false);
    slice.bufferPos += 2;
    return value;
  };
  var readU24Be = (slice) => {
    checkIsInRange(slice, 3);
    const value = getUint24(slice.view, slice.bufferPos, false);
    slice.bufferPos += 3;
    return value;
  };
  var readI16Be = (slice) => {
    checkIsInRange(slice, 2);
    const value = slice.view.getInt16(slice.bufferPos, false);
    slice.bufferPos += 2;
    return value;
  };
  var readU32Be = (slice) => {
    checkIsInRange(slice, 4);
    const value = slice.view.getUint32(slice.bufferPos, false);
    slice.bufferPos += 4;
    return value;
  };
  var readI32Be = (slice) => {
    checkIsInRange(slice, 4);
    const value = slice.view.getInt32(slice.bufferPos, false);
    slice.bufferPos += 4;
    return value;
  };
  var readU64Be = (slice) => {
    const high = readU32Be(slice);
    const low = readU32Be(slice);
    return high * 4294967296 + low;
  };
  var readI64Be = (slice) => {
    const high = readI32Be(slice);
    const low = readU32Be(slice);
    return high * 4294967296 + low;
  };
  var readF32Be = (slice) => {
    checkIsInRange(slice, 4);
    const value = slice.view.getFloat32(slice.bufferPos, false);
    slice.bufferPos += 4;
    return value;
  };
  var readF64Be = (slice) => {
    checkIsInRange(slice, 8);
    const value = slice.view.getFloat64(slice.bufferPos, false);
    slice.bufferPos += 8;
    return value;
  };
  var readAscii = (slice, length) => {
    checkIsInRange(slice, length);
    let str = "";
    for (let i = 0; i < length; i++) {
      str += String.fromCharCode(slice.bytes[slice.bufferPos++]);
    }
    return str;
  };

  // node_modules/mediabunny/dist/modules/src/adts/adts-reader.js
  var MIN_ADTS_FRAME_HEADER_SIZE = 7;
  var MAX_ADTS_FRAME_HEADER_SIZE = 9;
  var readAdtsFrameHeader = (slice) => {
    const startPos = slice.filePos;
    if (slice.remainingLength < MIN_ADTS_FRAME_HEADER_SIZE) {
      return null;
    }
    const bytes = readBytes(slice, MIN_ADTS_FRAME_HEADER_SIZE);
    const bitstream = new Bitstream(bytes);
    const syncword = bitstream.readBits(12);
    if (syncword !== 4095) {
      return null;
    }
    bitstream.skipBits(1);
    const layer = bitstream.readBits(2);
    if (layer !== 0) {
      return null;
    }
    const protectionAbsence = bitstream.readBits(1);
    const objectType = bitstream.readBits(2) + 1;
    const samplingFrequencyIndex = bitstream.readBits(4);
    if (samplingFrequencyIndex >= aacFrequencyTable.length) {
      return null;
    }
    bitstream.skipBits(1);
    const channelConfiguration = bitstream.readBits(3);
    bitstream.skipBits(1);
    bitstream.skipBits(1);
    bitstream.skipBits(1);
    bitstream.skipBits(1);
    const frameLength = bitstream.readBits(13);
    bitstream.skipBits(11);
    const numberOfAacFrames = bitstream.readBits(2) + 1;
    if (numberOfAacFrames !== 1) {
      return null;
    }
    let crcCheck = null;
    if (protectionAbsence === 0) {
      if (slice.remainingLength < 2) {
        return null;
      }
      crcCheck = readU16Be(slice);
    }
    if (frameLength < slice.filePos - startPos) {
      return null;
    }
    return {
      objectType,
      samplingFrequencyIndex,
      channelConfiguration,
      frameLength,
      numberOfAacFrames,
      crcCheck,
      startPos
    };
  };

  // node_modules/mediabunny/dist/modules/src/codec-data.js
  var AvcNalUnitType;
  (function(AvcNalUnitType2) {
    AvcNalUnitType2[AvcNalUnitType2["NON_IDR_SLICE"] = 1] = "NON_IDR_SLICE";
    AvcNalUnitType2[AvcNalUnitType2["SLICE_DPA"] = 2] = "SLICE_DPA";
    AvcNalUnitType2[AvcNalUnitType2["SLICE_DPB"] = 3] = "SLICE_DPB";
    AvcNalUnitType2[AvcNalUnitType2["SLICE_DPC"] = 4] = "SLICE_DPC";
    AvcNalUnitType2[AvcNalUnitType2["IDR"] = 5] = "IDR";
    AvcNalUnitType2[AvcNalUnitType2["SEI"] = 6] = "SEI";
    AvcNalUnitType2[AvcNalUnitType2["SPS"] = 7] = "SPS";
    AvcNalUnitType2[AvcNalUnitType2["PPS"] = 8] = "PPS";
    AvcNalUnitType2[AvcNalUnitType2["AUD"] = 9] = "AUD";
    AvcNalUnitType2[AvcNalUnitType2["SPS_EXT"] = 13] = "SPS_EXT";
  })(AvcNalUnitType || (AvcNalUnitType = {}));
  var HevcNalUnitType;
  (function(HevcNalUnitType2) {
    HevcNalUnitType2[HevcNalUnitType2["RASL_N"] = 8] = "RASL_N";
    HevcNalUnitType2[HevcNalUnitType2["RASL_R"] = 9] = "RASL_R";
    HevcNalUnitType2[HevcNalUnitType2["BLA_W_LP"] = 16] = "BLA_W_LP";
    HevcNalUnitType2[HevcNalUnitType2["RSV_IRAP_VCL23"] = 23] = "RSV_IRAP_VCL23";
    HevcNalUnitType2[HevcNalUnitType2["VPS_NUT"] = 32] = "VPS_NUT";
    HevcNalUnitType2[HevcNalUnitType2["SPS_NUT"] = 33] = "SPS_NUT";
    HevcNalUnitType2[HevcNalUnitType2["PPS_NUT"] = 34] = "PPS_NUT";
    HevcNalUnitType2[HevcNalUnitType2["AUD_NUT"] = 35] = "AUD_NUT";
    HevcNalUnitType2[HevcNalUnitType2["PREFIX_SEI_NUT"] = 39] = "PREFIX_SEI_NUT";
    HevcNalUnitType2[HevcNalUnitType2["SUFFIX_SEI_NUT"] = 40] = "SUFFIX_SEI_NUT";
  })(HevcNalUnitType || (HevcNalUnitType = {}));
  var iterateNalUnitsInAnnexB = function* (packetData) {
    let i = 0;
    let nalStart = -1;
    while (i < packetData.length - 2) {
      const zeroIndex = packetData.indexOf(0, i);
      if (zeroIndex === -1 || zeroIndex >= packetData.length - 2) {
        break;
      }
      i = zeroIndex;
      let startCodeLength = 0;
      if (i + 3 < packetData.length && packetData[i + 1] === 0 && packetData[i + 2] === 0 && packetData[i + 3] === 1) {
        startCodeLength = 4;
      } else if (packetData[i + 1] === 0 && packetData[i + 2] === 1) {
        startCodeLength = 3;
      }
      if (startCodeLength === 0) {
        i++;
        continue;
      }
      if (nalStart !== -1 && i > nalStart) {
        yield {
          offset: nalStart,
          length: i - nalStart
        };
      }
      nalStart = i + startCodeLength;
      i = nalStart;
    }
    if (nalStart !== -1 && nalStart < packetData.length) {
      yield {
        offset: nalStart,
        length: packetData.length - nalStart
      };
    }
  };
  var iterateNalUnitsInLengthPrefixed = function* (packetData, lengthSize) {
    let offset = 0;
    const dataView = new DataView(packetData.buffer, packetData.byteOffset, packetData.byteLength);
    while (offset + lengthSize <= packetData.length) {
      let nalUnitLength;
      if (lengthSize === 1) {
        nalUnitLength = dataView.getUint8(offset);
      } else if (lengthSize === 2) {
        nalUnitLength = dataView.getUint16(offset, false);
      } else if (lengthSize === 3) {
        nalUnitLength = getUint24(dataView, offset, false);
      } else {
        assert(lengthSize === 4);
        nalUnitLength = dataView.getUint32(offset, false);
      }
      offset += lengthSize;
      yield {
        offset,
        length: nalUnitLength
      };
      offset += nalUnitLength;
    }
  };
  var iterateAvcNalUnits = (packetData, decoderConfig) => {
    if (decoderConfig.description) {
      const bytes = toUint8Array(decoderConfig.description);
      const lengthSizeMinusOne = bytes[4] & 3;
      const lengthSize = lengthSizeMinusOne + 1;
      return iterateNalUnitsInLengthPrefixed(packetData, lengthSize);
    } else {
      return iterateNalUnitsInAnnexB(packetData);
    }
  };
  var extractNalUnitTypeForAvc = (byte) => {
    return byte & 31;
  };
  var removeEmulationPreventionBytes = (data) => {
    const result = new Uint8Array(data.length);
    const len = data.length;
    let resultLength = 0;
    for (let i = 0; i < len; i++) {
      if (i + 2 < len && data[i] === 0 && data[i + 1] === 0 && data[i + 2] === 3) {
        result[resultLength++] = 0;
        result[resultLength++] = 0;
        i += 2;
      } else {
        result[resultLength++] = data[i];
      }
    }
    return result.subarray(0, resultLength);
  };
  var ANNEX_B_START_CODE = new Uint8Array([0, 0, 0, 1]);
  var extractAvcDecoderConfigurationRecord = (packetData) => {
    try {
      const spsUnits = [];
      const ppsUnits = [];
      const spsExtUnits = [];
      for (const loc of iterateNalUnitsInAnnexB(packetData)) {
        const nalUnit = packetData.subarray(loc.offset, loc.offset + loc.length);
        const type = extractNalUnitTypeForAvc(nalUnit[0]);
        if (type === AvcNalUnitType.SPS && spsUnits.length < 31) {
          spsUnits.push(nalUnit);
        } else if (type === AvcNalUnitType.PPS && ppsUnits.length < 255) {
          ppsUnits.push(nalUnit);
        } else if (type === AvcNalUnitType.SPS_EXT && spsExtUnits.length < 255) {
          spsExtUnits.push(nalUnit);
        }
      }
      if (spsUnits.length === 0) {
        return null;
      }
      if (ppsUnits.length === 0) {
        return null;
      }
      const spsData = spsUnits[0];
      const spsInfo = parseAvcSps(spsData);
      if (!spsInfo) {
        return null;
      }
      const hasExtendedData = avcProfileHasExtendedConfigurationData(spsInfo.profileIdc);
      return {
        configurationVersion: 1,
        avcProfileIndication: spsInfo.profileIdc,
        profileCompatibility: spsInfo.constraintFlags,
        avcLevelIndication: spsInfo.levelIdc,
        lengthSizeMinusOne: 3,
        // Typically 4 bytes for length field
        sequenceParameterSets: spsUnits,
        pictureParameterSets: ppsUnits,
        chromaFormat: hasExtendedData ? spsInfo.chromaFormatIdc : null,
        bitDepthLumaMinus8: hasExtendedData ? spsInfo.bitDepthLumaMinus8 : null,
        bitDepthChromaMinus8: hasExtendedData ? spsInfo.bitDepthChromaMinus8 : null,
        sequenceParameterSetExt: hasExtendedData ? spsExtUnits : null
      };
    } catch (error) {
      Logging._error("Error building AVC Decoder Configuration Record:", error);
      return null;
    }
  };
  var deserializeAvcDecoderConfigurationRecord = (data) => {
    try {
      const view = toDataView(data);
      let offset = 0;
      const configurationVersion = view.getUint8(offset++);
      const avcProfileIndication = view.getUint8(offset++);
      const profileCompatibility = view.getUint8(offset++);
      const avcLevelIndication = view.getUint8(offset++);
      const lengthSizeMinusOne = view.getUint8(offset++) & 3;
      const numOfSequenceParameterSets = view.getUint8(offset++) & 31;
      const sequenceParameterSets = [];
      for (let i = 0; i < numOfSequenceParameterSets; i++) {
        const length = view.getUint16(offset, false);
        offset += 2;
        sequenceParameterSets.push(data.subarray(offset, offset + length));
        offset += length;
      }
      const numOfPictureParameterSets = view.getUint8(offset++);
      const pictureParameterSets = [];
      for (let i = 0; i < numOfPictureParameterSets; i++) {
        const length = view.getUint16(offset, false);
        offset += 2;
        pictureParameterSets.push(data.subarray(offset, offset + length));
        offset += length;
      }
      const record = {
        configurationVersion,
        avcProfileIndication,
        profileCompatibility,
        avcLevelIndication,
        lengthSizeMinusOne,
        sequenceParameterSets,
        pictureParameterSets,
        chromaFormat: null,
        bitDepthLumaMinus8: null,
        bitDepthChromaMinus8: null,
        sequenceParameterSetExt: null
      };
      if (avcProfileHasExtendedConfigurationData(avcProfileIndication) && offset + 4 <= data.length) {
        const chromaFormat = view.getUint8(offset++) & 3;
        const bitDepthLumaMinus8 = view.getUint8(offset++) & 7;
        const bitDepthChromaMinus8 = view.getUint8(offset++) & 7;
        const numOfSequenceParameterSetExt = view.getUint8(offset++);
        record.chromaFormat = chromaFormat;
        record.bitDepthLumaMinus8 = bitDepthLumaMinus8;
        record.bitDepthChromaMinus8 = bitDepthChromaMinus8;
        const sequenceParameterSetExt = [];
        for (let i = 0; i < numOfSequenceParameterSetExt; i++) {
          const length = view.getUint16(offset, false);
          offset += 2;
          sequenceParameterSetExt.push(data.subarray(offset, offset + length));
          offset += length;
        }
        record.sequenceParameterSetExt = sequenceParameterSetExt;
      }
      return record;
    } catch (error) {
      Logging._error("Error deserializing AVC Decoder Configuration Record:", error);
      return null;
    }
  };
  var avcProfileHasExtendedConfigurationData = (profileIdc) => {
    return profileIdc !== 66 && profileIdc !== 77 && profileIdc !== 88;
  };
  var AVC_HEVC_ASPECT_RATIO_IDC_TABLE = {
    1: { num: 1, den: 1 },
    2: { num: 12, den: 11 },
    3: { num: 10, den: 11 },
    4: { num: 16, den: 11 },
    5: { num: 40, den: 33 },
    6: { num: 24, den: 11 },
    7: { num: 20, den: 11 },
    8: { num: 32, den: 11 },
    9: { num: 80, den: 33 },
    10: { num: 18, den: 11 },
    11: { num: 15, den: 11 },
    12: { num: 64, den: 33 },
    13: { num: 160, den: 99 },
    14: { num: 4, den: 3 },
    15: { num: 3, den: 2 },
    16: { num: 2, den: 1 }
  };
  var parseAvcSps = (sps) => {
    try {
      const emulationUnpreventedBytes = removeEmulationPreventionBytes(sps);
      const bitstream = new Bitstream(emulationUnpreventedBytes);
      bitstream.skipBits(1);
      bitstream.skipBits(2);
      const nalUnitType = bitstream.readBits(5);
      if (nalUnitType !== 7) {
        return null;
      }
      const profileIdc = bitstream.readAlignedByte();
      const constraintFlags = bitstream.readAlignedByte();
      const levelIdc = bitstream.readAlignedByte();
      readExpGolomb(bitstream);
      let chromaFormatIdc = 1;
      let bitDepthLumaMinus8 = 0;
      let bitDepthChromaMinus8 = 0;
      let separateColourPlaneFlag = 0;
      if (profileIdc === 100 || profileIdc === 110 || profileIdc === 122 || profileIdc === 244 || profileIdc === 44 || profileIdc === 83 || profileIdc === 86 || profileIdc === 118 || profileIdc === 128 || profileIdc === 138 || profileIdc === 139 || profileIdc === 134 || profileIdc === 135 || profileIdc === 144) {
        chromaFormatIdc = readExpGolomb(bitstream);
        if (chromaFormatIdc === 3) {
          separateColourPlaneFlag = bitstream.readBits(1);
        }
        bitDepthLumaMinus8 = readExpGolomb(bitstream);
        bitDepthChromaMinus8 = readExpGolomb(bitstream);
        bitstream.skipBits(1);
        const seqScalingMatrixPresentFlag = bitstream.readBits(1);
        if (seqScalingMatrixPresentFlag) {
          for (let i = 0; i < (chromaFormatIdc !== 3 ? 8 : 12); i++) {
            const seqScalingListPresentFlag = bitstream.readBits(1);
            if (seqScalingListPresentFlag) {
              const sizeOfScalingList = i < 6 ? 16 : 64;
              let lastScale = 8;
              let nextScale = 8;
              for (let j = 0; j < sizeOfScalingList; j++) {
                if (nextScale !== 0) {
                  const deltaScale = readSignedExpGolomb(bitstream);
                  nextScale = (lastScale + deltaScale + 256) % 256;
                }
                lastScale = nextScale === 0 ? lastScale : nextScale;
              }
            }
          }
        }
      }
      readExpGolomb(bitstream);
      const picOrderCntType = readExpGolomb(bitstream);
      if (picOrderCntType === 0) {
        readExpGolomb(bitstream);
      } else if (picOrderCntType === 1) {
        bitstream.skipBits(1);
        readSignedExpGolomb(bitstream);
        readSignedExpGolomb(bitstream);
        const numRefFramesInPicOrderCntCycle = readExpGolomb(bitstream);
        for (let i = 0; i < numRefFramesInPicOrderCntCycle; i++) {
          readSignedExpGolomb(bitstream);
        }
      }
      const maxNumRefFrames = readExpGolomb(bitstream);
      bitstream.skipBits(1);
      const picWidthInMbsMinus1 = readExpGolomb(bitstream);
      const picHeightInMapUnitsMinus1 = readExpGolomb(bitstream);
      const frameMbsOnlyFlag = bitstream.readBits(1);
      if (!frameMbsOnlyFlag) {
        bitstream.skipBits(1);
      }
      const codedWidth = 16 * (picWidthInMbsMinus1 + 1);
      const codedHeight = 16 * (2 - frameMbsOnlyFlag) * (picHeightInMapUnitsMinus1 + 1);
      let displayWidth = codedWidth;
      let displayHeight = codedHeight;
      bitstream.skipBits(1);
      const frameCroppingFlag = bitstream.readBits(1);
      if (frameCroppingFlag) {
        const frameCropLeftOffset = readExpGolomb(bitstream);
        const frameCropRightOffset = readExpGolomb(bitstream);
        const frameCropTopOffset = readExpGolomb(bitstream);
        const frameCropBottomOffset = readExpGolomb(bitstream);
        let cropUnitX;
        let cropUnitY;
        const chromaArrayType = separateColourPlaneFlag === 0 ? chromaFormatIdc : 0;
        if (chromaArrayType === 0) {
          cropUnitX = 1;
          cropUnitY = 2 - frameMbsOnlyFlag;
        } else {
          const subWidthC = chromaFormatIdc === 3 ? 1 : 2;
          const subHeightC = chromaFormatIdc === 1 ? 2 : 1;
          cropUnitX = subWidthC;
          cropUnitY = subHeightC * (2 - frameMbsOnlyFlag);
        }
        displayWidth -= cropUnitX * (frameCropLeftOffset + frameCropRightOffset);
        displayHeight -= cropUnitY * (frameCropTopOffset + frameCropBottomOffset);
      }
      if (displayWidth <= 0 || displayHeight <= 0) {
        return null;
      }
      let colourPrimaries = 2;
      let transferCharacteristics = 2;
      let matrixCoefficients = 2;
      let fullRangeFlag = 0;
      let pixelAspectRatio = { num: 1, den: 1 };
      let numReorderFrames = null;
      let maxDecFrameBuffering = null;
      let bitstreamRestrictionFlagBitOffset = null;
      let bitstreamRestrictionFlag = null;
      const vuiParametersFlagBitOffset = bitstream.pos;
      const vuiParametersPresentFlag = bitstream.readBits(1);
      if (vuiParametersPresentFlag) {
        const aspectRatioInfoPresentFlag = bitstream.readBits(1);
        if (aspectRatioInfoPresentFlag) {
          const aspectRatioIdc = bitstream.readBits(8);
          if (aspectRatioIdc === 255) {
            pixelAspectRatio = {
              num: bitstream.readBits(16),
              den: bitstream.readBits(16)
            };
          } else {
            const aspectRatio = AVC_HEVC_ASPECT_RATIO_IDC_TABLE[aspectRatioIdc];
            if (aspectRatio) {
              pixelAspectRatio = aspectRatio;
            }
          }
        }
        const overscanInfoPresentFlag = bitstream.readBits(1);
        if (overscanInfoPresentFlag) {
          bitstream.skipBits(1);
        }
        const videoSignalTypePresentFlag = bitstream.readBits(1);
        if (videoSignalTypePresentFlag) {
          bitstream.skipBits(3);
          fullRangeFlag = bitstream.readBits(1);
          const colourDescriptionPresentFlag = bitstream.readBits(1);
          if (colourDescriptionPresentFlag) {
            colourPrimaries = bitstream.readBits(8);
            transferCharacteristics = bitstream.readBits(8);
            matrixCoefficients = bitstream.readBits(8);
          }
        }
        const chromaLocInfoPresentFlag = bitstream.readBits(1);
        if (chromaLocInfoPresentFlag) {
          readExpGolomb(bitstream);
          readExpGolomb(bitstream);
        }
        const timingInfoPresentFlag = bitstream.readBits(1);
        if (timingInfoPresentFlag) {
          bitstream.skipBits(32);
          bitstream.skipBits(32);
          bitstream.skipBits(1);
        }
        const nalHrdParametersPresentFlag = bitstream.readBits(1);
        if (nalHrdParametersPresentFlag) {
          skipAvcHrdParameters(bitstream);
        }
        const vclHrdParametersPresentFlag = bitstream.readBits(1);
        if (vclHrdParametersPresentFlag) {
          skipAvcHrdParameters(bitstream);
        }
        if (nalHrdParametersPresentFlag || vclHrdParametersPresentFlag) {
          bitstream.skipBits(1);
        }
        bitstream.skipBits(1);
        bitstreamRestrictionFlagBitOffset = bitstream.pos;
        bitstreamRestrictionFlag = bitstream.readBits(1);
        if (bitstreamRestrictionFlag) {
          bitstream.skipBits(1);
          readExpGolomb(bitstream);
          readExpGolomb(bitstream);
          readExpGolomb(bitstream);
          readExpGolomb(bitstream);
          numReorderFrames = Math.min(readExpGolomb(bitstream), 16);
          maxDecFrameBuffering = Math.min(readExpGolomb(bitstream), 16);
        }
      }
      if (numReorderFrames === null) {
        assert(maxDecFrameBuffering === null);
        const constraintSet3Flag = constraintFlags & 16;
        if ((profileIdc === 44 || profileIdc === 86 || profileIdc === 100 || profileIdc === 110 || profileIdc === 122 || profileIdc === 244) && constraintSet3Flag) {
          numReorderFrames = 0;
          maxDecFrameBuffering = 0;
        } else {
          const picWidthInMbs = picWidthInMbsMinus1 + 1;
          const picHeightInMapUnits = picHeightInMapUnitsMinus1 + 1;
          const frameHeightInMbs = (2 - frameMbsOnlyFlag) * picHeightInMapUnits;
          const isLevel1b = levelIdc === 11 && constraintSet3Flag && (profileIdc === 66 || profileIdc === 77 || profileIdc === 88);
          const levelInfo = AVC_LEVEL_TABLE.find((x) => x.level >= (isLevel1b ? 10 : levelIdc)) ?? last(AVC_LEVEL_TABLE);
          const maxDpbFrames = Math.min(Math.floor(levelInfo.maxDpbMbs / (picWidthInMbs * frameHeightInMbs)), 16);
          numReorderFrames = maxDpbFrames;
          maxDecFrameBuffering = Math.min(Math.max(maxDpbFrames, maxNumRefFrames), 16);
        }
      }
      assert(maxDecFrameBuffering !== null);
      return {
        emulationUnpreventedBytes,
        profileIdc,
        constraintFlags,
        levelIdc,
        frameMbsOnlyFlag,
        chromaFormatIdc,
        bitDepthLumaMinus8,
        bitDepthChromaMinus8,
        codedWidth,
        codedHeight,
        displayWidth,
        displayHeight,
        pixelAspectRatio,
        colourPrimaries,
        matrixCoefficients,
        transferCharacteristics,
        fullRangeFlag,
        numReorderFrames,
        maxDecFrameBuffering,
        vuiParametersFlagBitOffset,
        bitstreamRestrictionFlagBitOffset,
        bitstreamRestrictionFlag
      };
    } catch (error) {
      Logging._error("Error parsing AVC SPS:", error);
      return null;
    }
  };
  var skipAvcHrdParameters = (bitstream) => {
    const cpb_cnt_minus1 = readExpGolomb(bitstream);
    bitstream.skipBits(4);
    bitstream.skipBits(4);
    for (let i = 0; i <= cpb_cnt_minus1; i++) {
      readExpGolomb(bitstream);
      readExpGolomb(bitstream);
      bitstream.skipBits(1);
    }
    bitstream.skipBits(5);
    bitstream.skipBits(5);
    bitstream.skipBits(5);
    bitstream.skipBits(5);
  };
  var iterateHevcNalUnits = (packetData, decoderConfig) => {
    if (decoderConfig.description) {
      const bytes = toUint8Array(decoderConfig.description);
      const lengthSizeMinusOne = bytes[21] & 3;
      const lengthSize = lengthSizeMinusOne + 1;
      return iterateNalUnitsInLengthPrefixed(packetData, lengthSize);
    } else {
      return iterateNalUnitsInAnnexB(packetData);
    }
  };
  var extractNalUnitTypeForHevc = (byte) => {
    return byte >> 1 & 63;
  };
  var parseHevcSps = (sps) => {
    try {
      const bitstream = new Bitstream(removeEmulationPreventionBytes(sps));
      bitstream.skipBits(16);
      bitstream.readBits(4);
      const spsMaxSubLayersMinus1 = bitstream.readBits(3);
      const spsTemporalIdNestingFlag = bitstream.readBits(1);
      const { general_profile_space, general_tier_flag, general_profile_idc, general_profile_compatibility_flags, general_constraint_indicator_flags, general_level_idc } = parseProfileTierLevel(bitstream, spsMaxSubLayersMinus1);
      readExpGolomb(bitstream);
      const chromaFormatIdc = readExpGolomb(bitstream);
      let separateColourPlaneFlag = 0;
      if (chromaFormatIdc === 3) {
        separateColourPlaneFlag = bitstream.readBits(1);
      }
      const picWidthInLumaSamples = readExpGolomb(bitstream);
      const picHeightInLumaSamples = readExpGolomb(bitstream);
      let displayWidth = picWidthInLumaSamples;
      let displayHeight = picHeightInLumaSamples;
      if (bitstream.readBits(1)) {
        const confWinLeftOffset = readExpGolomb(bitstream);
        const confWinRightOffset = readExpGolomb(bitstream);
        const confWinTopOffset = readExpGolomb(bitstream);
        const confWinBottomOffset = readExpGolomb(bitstream);
        let subWidthC = 1;
        let subHeightC = 1;
        const chromaArrayType = separateColourPlaneFlag === 0 ? chromaFormatIdc : 0;
        if (chromaArrayType === 1) {
          subWidthC = 2;
          subHeightC = 2;
        } else if (chromaArrayType === 2) {
          subWidthC = 2;
          subHeightC = 1;
        }
        displayWidth -= (confWinLeftOffset + confWinRightOffset) * subWidthC;
        displayHeight -= (confWinTopOffset + confWinBottomOffset) * subHeightC;
      }
      if (displayWidth <= 0 || displayHeight <= 0) {
        return null;
      }
      const bitDepthLumaMinus8 = readExpGolomb(bitstream);
      const bitDepthChromaMinus8 = readExpGolomb(bitstream);
      const log2MaxPicOrderCntLsbMinus4 = readExpGolomb(bitstream);
      const spsSubLayerOrderingInfoPresentFlag = bitstream.readBits(1);
      const startI = spsSubLayerOrderingInfoPresentFlag ? 0 : spsMaxSubLayersMinus1;
      let spsMaxNumReorderPics = 0;
      for (let i = startI; i <= spsMaxSubLayersMinus1; i++) {
        readExpGolomb(bitstream);
        spsMaxNumReorderPics = readExpGolomb(bitstream);
        readExpGolomb(bitstream);
      }
      readExpGolomb(bitstream);
      readExpGolomb(bitstream);
      readExpGolomb(bitstream);
      readExpGolomb(bitstream);
      readExpGolomb(bitstream);
      readExpGolomb(bitstream);
      if (bitstream.readBits(1)) {
        if (bitstream.readBits(1)) {
          skipScalingListData(bitstream);
        }
      }
      bitstream.skipBits(1);
      bitstream.skipBits(1);
      if (bitstream.readBits(1)) {
        bitstream.skipBits(4);
        bitstream.skipBits(4);
        readExpGolomb(bitstream);
        readExpGolomb(bitstream);
        bitstream.skipBits(1);
      }
      const numShortTermRefPicSets = readExpGolomb(bitstream);
      skipAllStRefPicSets(bitstream, numShortTermRefPicSets);
      if (bitstream.readBits(1)) {
        const numLongTermRefPicsSps = readExpGolomb(bitstream);
        for (let i = 0; i < numLongTermRefPicsSps; i++) {
          bitstream.skipBits(log2MaxPicOrderCntLsbMinus4 + 4);
          bitstream.skipBits(1);
        }
      }
      bitstream.skipBits(1);
      bitstream.skipBits(1);
      let colourPrimaries = 2;
      let transferCharacteristics = 2;
      let matrixCoefficients = 2;
      let fullRangeFlag = 0;
      let minSpatialSegmentationIdc = 0;
      let pixelAspectRatio = { num: 1, den: 1 };
      if (bitstream.readBits(1)) {
        const vui = parseHevcVui(bitstream, spsMaxSubLayersMinus1);
        pixelAspectRatio = vui.pixelAspectRatio;
        colourPrimaries = vui.colourPrimaries;
        transferCharacteristics = vui.transferCharacteristics;
        matrixCoefficients = vui.matrixCoefficients;
        fullRangeFlag = vui.fullRangeFlag;
        minSpatialSegmentationIdc = vui.minSpatialSegmentationIdc;
      }
      return {
        displayWidth,
        displayHeight,
        pixelAspectRatio,
        colourPrimaries,
        transferCharacteristics,
        matrixCoefficients,
        fullRangeFlag,
        // Can't exceed MaxDpbSize, which is at most 16. Bigger values would make us buffer absurd amounts of
        // frames
        maxDecFrameBuffering: Math.min(spsMaxNumReorderPics + 1, 16),
        spsMaxSubLayersMinus1,
        spsTemporalIdNestingFlag,
        generalProfileSpace: general_profile_space,
        generalTierFlag: general_tier_flag,
        generalProfileIdc: general_profile_idc,
        generalProfileCompatibilityFlags: general_profile_compatibility_flags,
        generalConstraintIndicatorFlags: general_constraint_indicator_flags,
        generalLevelIdc: general_level_idc,
        chromaFormatIdc,
        bitDepthLumaMinus8,
        bitDepthChromaMinus8,
        minSpatialSegmentationIdc
      };
    } catch (error) {
      Logging._error("Error parsing HEVC SPS:", error);
      return null;
    }
  };
  var extractHevcDecoderConfigurationRecord = (packetData) => {
    try {
      const vpsUnits = [];
      const spsUnits = [];
      const ppsUnits = [];
      const prefixSeiUnits = [];
      const suffixSeiUnits = [];
      const MAX_NAL_UNITS_PER_ARRAY = 65535;
      for (const loc of iterateNalUnitsInAnnexB(packetData)) {
        const nalUnit = packetData.subarray(loc.offset, loc.offset + loc.length);
        const type = extractNalUnitTypeForHevc(nalUnit[0]);
        if (type === HevcNalUnitType.VPS_NUT && vpsUnits.length < MAX_NAL_UNITS_PER_ARRAY) {
          vpsUnits.push(nalUnit);
        } else if (type === HevcNalUnitType.SPS_NUT && spsUnits.length < MAX_NAL_UNITS_PER_ARRAY) {
          spsUnits.push(nalUnit);
        } else if (type === HevcNalUnitType.PPS_NUT && ppsUnits.length < MAX_NAL_UNITS_PER_ARRAY) {
          ppsUnits.push(nalUnit);
        } else if (type === HevcNalUnitType.PREFIX_SEI_NUT && prefixSeiUnits.length < MAX_NAL_UNITS_PER_ARRAY) {
          prefixSeiUnits.push(nalUnit);
        } else if (type === HevcNalUnitType.SUFFIX_SEI_NUT && suffixSeiUnits.length < MAX_NAL_UNITS_PER_ARRAY) {
          suffixSeiUnits.push(nalUnit);
        }
      }
      if (spsUnits.length === 0 || ppsUnits.length === 0)
        return null;
      const spsInfo = parseHevcSps(spsUnits[0]);
      if (!spsInfo)
        return null;
      let parallelismType = 0;
      if (ppsUnits.length > 0) {
        const pps = ppsUnits[0];
        const ppsBitstream = new Bitstream(removeEmulationPreventionBytes(pps));
        ppsBitstream.skipBits(16);
        readExpGolomb(ppsBitstream);
        readExpGolomb(ppsBitstream);
        ppsBitstream.skipBits(1);
        ppsBitstream.skipBits(1);
        ppsBitstream.skipBits(3);
        ppsBitstream.skipBits(1);
        ppsBitstream.skipBits(1);
        readExpGolomb(ppsBitstream);
        readExpGolomb(ppsBitstream);
        readSignedExpGolomb(ppsBitstream);
        ppsBitstream.skipBits(1);
        ppsBitstream.skipBits(1);
        if (ppsBitstream.readBits(1)) {
          readExpGolomb(ppsBitstream);
        }
        readSignedExpGolomb(ppsBitstream);
        readSignedExpGolomb(ppsBitstream);
        ppsBitstream.skipBits(1);
        ppsBitstream.skipBits(1);
        ppsBitstream.skipBits(1);
        ppsBitstream.skipBits(1);
        const tiles_enabled_flag = ppsBitstream.readBits(1);
        const entropy_coding_sync_enabled_flag = ppsBitstream.readBits(1);
        if (!tiles_enabled_flag && !entropy_coding_sync_enabled_flag)
          parallelismType = 0;
        else if (tiles_enabled_flag && !entropy_coding_sync_enabled_flag)
          parallelismType = 2;
        else if (!tiles_enabled_flag && entropy_coding_sync_enabled_flag)
          parallelismType = 3;
        else
          parallelismType = 0;
      }
      const arrays = [
        ...vpsUnits.length ? [
          {
            arrayCompleteness: 1,
            nalUnitType: HevcNalUnitType.VPS_NUT,
            nalUnits: vpsUnits
          }
        ] : [],
        ...spsUnits.length ? [
          {
            arrayCompleteness: 1,
            nalUnitType: HevcNalUnitType.SPS_NUT,
            nalUnits: spsUnits
          }
        ] : [],
        ...ppsUnits.length ? [
          {
            arrayCompleteness: 1,
            nalUnitType: HevcNalUnitType.PPS_NUT,
            nalUnits: ppsUnits
          }
        ] : [],
        // "array_completeness is 1 for arrays of all types of parameter sets, and 0 for all other arrays"
        ...prefixSeiUnits.length ? [
          {
            arrayCompleteness: 0,
            nalUnitType: HevcNalUnitType.PREFIX_SEI_NUT,
            nalUnits: prefixSeiUnits
          }
        ] : [],
        ...suffixSeiUnits.length ? [
          {
            arrayCompleteness: 0,
            nalUnitType: HevcNalUnitType.SUFFIX_SEI_NUT,
            nalUnits: suffixSeiUnits
          }
        ] : []
      ];
      const record = {
        configurationVersion: 1,
        generalProfileSpace: spsInfo.generalProfileSpace,
        generalTierFlag: spsInfo.generalTierFlag,
        generalProfileIdc: spsInfo.generalProfileIdc,
        generalProfileCompatibilityFlags: spsInfo.generalProfileCompatibilityFlags,
        generalConstraintIndicatorFlags: spsInfo.generalConstraintIndicatorFlags,
        generalLevelIdc: spsInfo.generalLevelIdc,
        minSpatialSegmentationIdc: spsInfo.minSpatialSegmentationIdc,
        parallelismType,
        chromaFormatIdc: spsInfo.chromaFormatIdc,
        bitDepthLumaMinus8: spsInfo.bitDepthLumaMinus8,
        bitDepthChromaMinus8: spsInfo.bitDepthChromaMinus8,
        avgFrameRate: 0,
        constantFrameRate: 0,
        numTemporalLayers: spsInfo.spsMaxSubLayersMinus1 + 1,
        temporalIdNested: spsInfo.spsTemporalIdNestingFlag,
        lengthSizeMinusOne: 3,
        arrays
      };
      return record;
    } catch (error) {
      Logging._error("Error building HEVC Decoder Configuration Record:", error);
      return null;
    }
  };
  var parseProfileTierLevel = (bitstream, maxNumSubLayersMinus1) => {
    const general_profile_space = bitstream.readBits(2);
    const general_tier_flag = bitstream.readBits(1);
    const general_profile_idc = bitstream.readBits(5);
    let general_profile_compatibility_flags = 0;
    for (let i = 0; i < 32; i++) {
      general_profile_compatibility_flags = general_profile_compatibility_flags << 1 | bitstream.readBits(1);
    }
    const general_constraint_indicator_flags = new Uint8Array(6);
    for (let i = 0; i < 6; i++) {
      general_constraint_indicator_flags[i] = bitstream.readBits(8);
    }
    const general_level_idc = bitstream.readBits(8);
    const sub_layer_profile_present_flag = [];
    const sub_layer_level_present_flag = [];
    for (let i = 0; i < maxNumSubLayersMinus1; i++) {
      sub_layer_profile_present_flag.push(bitstream.readBits(1));
      sub_layer_level_present_flag.push(bitstream.readBits(1));
    }
    if (maxNumSubLayersMinus1 > 0) {
      for (let i = maxNumSubLayersMinus1; i < 8; i++) {
        bitstream.skipBits(2);
      }
    }
    for (let i = 0; i < maxNumSubLayersMinus1; i++) {
      if (sub_layer_profile_present_flag[i])
        bitstream.skipBits(88);
      if (sub_layer_level_present_flag[i])
        bitstream.skipBits(8);
    }
    return {
      general_profile_space,
      general_tier_flag,
      general_profile_idc,
      general_profile_compatibility_flags,
      general_constraint_indicator_flags,
      general_level_idc
    };
  };
  var skipScalingListData = (bitstream) => {
    for (let sizeId = 0; sizeId < 4; sizeId++) {
      for (let matrixId = 0; matrixId < (sizeId === 3 ? 2 : 6); matrixId++) {
        const scaling_list_pred_mode_flag = bitstream.readBits(1);
        if (!scaling_list_pred_mode_flag) {
          readExpGolomb(bitstream);
        } else {
          const coefNum = Math.min(64, 1 << 4 + (sizeId << 1));
          if (sizeId > 1) {
            readSignedExpGolomb(bitstream);
          }
          for (let i = 0; i < coefNum; i++) {
            readSignedExpGolomb(bitstream);
          }
        }
      }
    }
  };
  var skipAllStRefPicSets = (bitstream, num_short_term_ref_pic_sets) => {
    const NumDeltaPocs = [];
    for (let stRpsIdx = 0; stRpsIdx < num_short_term_ref_pic_sets; stRpsIdx++) {
      NumDeltaPocs[stRpsIdx] = skipStRefPicSet(bitstream, stRpsIdx, num_short_term_ref_pic_sets, NumDeltaPocs);
    }
  };
  var skipStRefPicSet = (bitstream, stRpsIdx, num_short_term_ref_pic_sets, NumDeltaPocs) => {
    let NumDeltaPocsThis = 0;
    let inter_ref_pic_set_prediction_flag = 0;
    let RefRpsIdx = 0;
    if (stRpsIdx !== 0) {
      inter_ref_pic_set_prediction_flag = bitstream.readBits(1);
    }
    if (inter_ref_pic_set_prediction_flag) {
      if (stRpsIdx === num_short_term_ref_pic_sets) {
        const delta_idx_minus1 = readExpGolomb(bitstream);
        RefRpsIdx = stRpsIdx - (delta_idx_minus1 + 1);
      } else {
        RefRpsIdx = stRpsIdx - 1;
      }
      bitstream.readBits(1);
      readExpGolomb(bitstream);
      const numDelta = NumDeltaPocs[RefRpsIdx] ?? 0;
      for (let j = 0; j <= numDelta; j++) {
        const used_by_curr_pic_flag = bitstream.readBits(1);
        const use_delta_flag = used_by_curr_pic_flag || bitstream.readBits(1);
        if (use_delta_flag) {
          NumDeltaPocsThis++;
        }
      }
    } else {
      const num_negative_pics = readExpGolomb(bitstream);
      const num_positive_pics = readExpGolomb(bitstream);
      for (let i = 0; i < num_negative_pics; i++) {
        readExpGolomb(bitstream);
        bitstream.readBits(1);
      }
      for (let i = 0; i < num_positive_pics; i++) {
        readExpGolomb(bitstream);
        bitstream.readBits(1);
      }
      NumDeltaPocsThis = num_negative_pics + num_positive_pics;
    }
    return NumDeltaPocsThis;
  };
  var parseHevcVui = (bitstream, sps_max_sub_layers_minus1) => {
    let colourPrimaries = 2;
    let transferCharacteristics = 2;
    let matrixCoefficients = 2;
    let fullRangeFlag = 0;
    let minSpatialSegmentationIdc = 0;
    let pixelAspectRatio = { num: 1, den: 1 };
    if (bitstream.readBits(1)) {
      const aspect_ratio_idc = bitstream.readBits(8);
      if (aspect_ratio_idc === 255) {
        pixelAspectRatio = {
          num: bitstream.readBits(16),
          den: bitstream.readBits(16)
        };
      } else {
        const aspectRatio = AVC_HEVC_ASPECT_RATIO_IDC_TABLE[aspect_ratio_idc];
        if (aspectRatio) {
          pixelAspectRatio = aspectRatio;
        }
      }
    }
    if (bitstream.readBits(1)) {
      bitstream.readBits(1);
    }
    if (bitstream.readBits(1)) {
      bitstream.readBits(3);
      fullRangeFlag = bitstream.readBits(1);
      if (bitstream.readBits(1)) {
        colourPrimaries = bitstream.readBits(8);
        transferCharacteristics = bitstream.readBits(8);
        matrixCoefficients = bitstream.readBits(8);
      }
    }
    if (bitstream.readBits(1)) {
      readExpGolomb(bitstream);
      readExpGolomb(bitstream);
    }
    bitstream.readBits(1);
    bitstream.readBits(1);
    bitstream.readBits(1);
    if (bitstream.readBits(1)) {
      readExpGolomb(bitstream);
      readExpGolomb(bitstream);
      readExpGolomb(bitstream);
      readExpGolomb(bitstream);
    }
    if (bitstream.readBits(1)) {
      bitstream.readBits(32);
      bitstream.readBits(32);
      if (bitstream.readBits(1)) {
        readExpGolomb(bitstream);
      }
      if (bitstream.readBits(1)) {
        skipHevcHrdParameters(bitstream, true, sps_max_sub_layers_minus1);
      }
    }
    if (bitstream.readBits(1)) {
      bitstream.readBits(1);
      bitstream.readBits(1);
      bitstream.readBits(1);
      minSpatialSegmentationIdc = readExpGolomb(bitstream);
      readExpGolomb(bitstream);
      readExpGolomb(bitstream);
      readExpGolomb(bitstream);
      readExpGolomb(bitstream);
    }
    return {
      pixelAspectRatio,
      colourPrimaries,
      transferCharacteristics,
      matrixCoefficients,
      fullRangeFlag,
      minSpatialSegmentationIdc
    };
  };
  var skipHevcHrdParameters = (bitstream, commonInfPresentFlag, maxNumSubLayersMinus1) => {
    let nal_hrd_parameters_present_flag = false;
    let vcl_hrd_parameters_present_flag = false;
    let sub_pic_hrd_params_present_flag = false;
    if (commonInfPresentFlag) {
      nal_hrd_parameters_present_flag = bitstream.readBits(1) === 1;
      vcl_hrd_parameters_present_flag = bitstream.readBits(1) === 1;
      if (nal_hrd_parameters_present_flag || vcl_hrd_parameters_present_flag) {
        sub_pic_hrd_params_present_flag = bitstream.readBits(1) === 1;
        if (sub_pic_hrd_params_present_flag) {
          bitstream.readBits(8);
          bitstream.readBits(5);
          bitstream.readBits(1);
          bitstream.readBits(5);
        }
        bitstream.readBits(4);
        bitstream.readBits(4);
        if (sub_pic_hrd_params_present_flag) {
          bitstream.readBits(4);
        }
        bitstream.readBits(5);
        bitstream.readBits(5);
        bitstream.readBits(5);
      }
    }
    for (let i = 0; i <= maxNumSubLayersMinus1; i++) {
      const fixed_pic_rate_general_flag = bitstream.readBits(1) === 1;
      let fixed_pic_rate_within_cvs_flag = true;
      if (!fixed_pic_rate_general_flag) {
        fixed_pic_rate_within_cvs_flag = bitstream.readBits(1) === 1;
      }
      let low_delay_hrd_flag = false;
      if (fixed_pic_rate_within_cvs_flag) {
        readExpGolomb(bitstream);
      } else {
        low_delay_hrd_flag = bitstream.readBits(1) === 1;
      }
      let CpbCnt = 1;
      if (!low_delay_hrd_flag) {
        const cpb_cnt_minus1 = readExpGolomb(bitstream);
        CpbCnt = cpb_cnt_minus1 + 1;
      }
      if (nal_hrd_parameters_present_flag) {
        skipSubLayerHrdParameters(bitstream, CpbCnt, sub_pic_hrd_params_present_flag);
      }
      if (vcl_hrd_parameters_present_flag) {
        skipSubLayerHrdParameters(bitstream, CpbCnt, sub_pic_hrd_params_present_flag);
      }
    }
  };
  var skipSubLayerHrdParameters = (bitstream, CpbCnt, sub_pic_hrd_params_present_flag) => {
    for (let i = 0; i < CpbCnt; i++) {
      readExpGolomb(bitstream);
      readExpGolomb(bitstream);
      if (sub_pic_hrd_params_present_flag) {
        readExpGolomb(bitstream);
        readExpGolomb(bitstream);
      }
      bitstream.readBits(1);
    }
  };
  var deserializeHevcDecoderConfigurationRecord = (data) => {
    try {
      const view = toDataView(data);
      let offset = 0;
      const configurationVersion = view.getUint8(offset++);
      const byte1 = view.getUint8(offset++);
      const generalProfileSpace = byte1 >> 6 & 3;
      const generalTierFlag = byte1 >> 5 & 1;
      const generalProfileIdc = byte1 & 31;
      const generalProfileCompatibilityFlags = view.getUint32(offset, false);
      offset += 4;
      const generalConstraintIndicatorFlags = data.subarray(offset, offset + 6);
      offset += 6;
      const generalLevelIdc = view.getUint8(offset++);
      const minSpatialSegmentationIdc = (view.getUint8(offset++) & 15) << 8 | view.getUint8(offset++);
      const parallelismType = view.getUint8(offset++) & 3;
      const chromaFormatIdc = view.getUint8(offset++) & 3;
      const bitDepthLumaMinus8 = view.getUint8(offset++) & 7;
      const bitDepthChromaMinus8 = view.getUint8(offset++) & 7;
      const avgFrameRate = view.getUint16(offset, false);
      offset += 2;
      const byte21 = view.getUint8(offset++);
      const constantFrameRate = byte21 >> 6 & 3;
      const numTemporalLayers = byte21 >> 3 & 7;
      const temporalIdNested = byte21 >> 2 & 1;
      const lengthSizeMinusOne = byte21 & 3;
      const numOfArrays = view.getUint8(offset++);
      const arrays = [];
      for (let i = 0; i < numOfArrays; i++) {
        const arrByte = view.getUint8(offset++);
        const arrayCompleteness = arrByte >> 7 & 1;
        const nalUnitType = arrByte & 63;
        const numNalus = view.getUint16(offset, false);
        offset += 2;
        const nalUnits = [];
        for (let j = 0; j < numNalus; j++) {
          const nalUnitLength = view.getUint16(offset, false);
          offset += 2;
          nalUnits.push(data.subarray(offset, offset + nalUnitLength));
          offset += nalUnitLength;
        }
        arrays.push({
          arrayCompleteness,
          nalUnitType,
          nalUnits
        });
      }
      return {
        configurationVersion,
        generalProfileSpace,
        generalTierFlag,
        generalProfileIdc,
        generalProfileCompatibilityFlags,
        generalConstraintIndicatorFlags,
        generalLevelIdc,
        minSpatialSegmentationIdc,
        parallelismType,
        chromaFormatIdc,
        bitDepthLumaMinus8,
        bitDepthChromaMinus8,
        avgFrameRate,
        constantFrameRate,
        numTemporalLayers,
        temporalIdNested,
        lengthSizeMinusOne,
        arrays
      };
    } catch (error) {
      Logging._error("Error deserializing HEVC Decoder Configuration Record:", error);
      return null;
    }
  };
  var HevcNaluOrderState;
  (function(HevcNaluOrderState2) {
    HevcNaluOrderState2[HevcNaluOrderState2["audAllowed"] = 0] = "audAllowed";
    HevcNaluOrderState2[HevcNaluOrderState2["beforeFirstVcl"] = 1] = "beforeFirstVcl";
    HevcNaluOrderState2[HevcNaluOrderState2["afterFirstVcl"] = 2] = "afterFirstVcl";
    HevcNaluOrderState2[HevcNaluOrderState2["eoBitstreamAllowed"] = 3] = "eoBitstreamAllowed";
    HevcNaluOrderState2[HevcNaluOrderState2["noMoreDataAllowed"] = 4] = "noMoreDataAllowed";
  })(HevcNaluOrderState || (HevcNaluOrderState = {}));
  var VP9_COLOR_SPACE_TABLE = {
    1: { colourPrimaries: 5, transferCharacteristics: 6, matrixCoefficients: 5 },
    // CS_BT_601
    2: { colourPrimaries: 1, transferCharacteristics: 1, matrixCoefficients: 1 },
    // CS_BT_709
    3: { colourPrimaries: 6, transferCharacteristics: 6, matrixCoefficients: 6 },
    // CS_SMPTE_170
    4: { colourPrimaries: 7, transferCharacteristics: 7, matrixCoefficients: 7 },
    // CS_SMPTE_240
    5: { colourPrimaries: 9, transferCharacteristics: 14, matrixCoefficients: 9 },
    // CS_BT_2020
    7: { colourPrimaries: 1, transferCharacteristics: 13, matrixCoefficients: 0 }
    // CS_RGB (sRGB)
  };
  var extractVp9CodecInfoFromPacket = (packet) => {
    const bitstream = new Bitstream(packet);
    const frameMarker = bitstream.readBits(2);
    if (frameMarker !== 2) {
      return null;
    }
    const profileLowBit = bitstream.readBits(1);
    const profileHighBit = bitstream.readBits(1);
    const profile = (profileHighBit << 1) + profileLowBit;
    if (profile === 3) {
      bitstream.skipBits(1);
    }
    const showExistingFrame = bitstream.readBits(1);
    if (showExistingFrame === 1) {
      return null;
    }
    const frameType = bitstream.readBits(1);
    if (frameType !== 0) {
      return null;
    }
    bitstream.skipBits(2);
    const syncCode = bitstream.readBits(24);
    if (syncCode !== 4817730) {
      return null;
    }
    let bitDepth = 8;
    if (profile >= 2) {
      const tenOrTwelveBit = bitstream.readBits(1);
      bitDepth = tenOrTwelveBit ? 12 : 10;
    }
    const colorSpace = bitstream.readBits(3);
    let chromaSubsampling = 0;
    let videoFullRangeFlag = 0;
    if (colorSpace !== 7) {
      const colorRange = bitstream.readBits(1);
      videoFullRangeFlag = colorRange;
      if (profile === 1 || profile === 3) {
        const subsamplingX = bitstream.readBits(1);
        const subsamplingY = bitstream.readBits(1);
        chromaSubsampling = !subsamplingX && !subsamplingY ? 3 : subsamplingX && !subsamplingY ? 2 : 1;
        bitstream.skipBits(1);
      } else {
        chromaSubsampling = 1;
      }
    } else {
      chromaSubsampling = 3;
      videoFullRangeFlag = 1;
      if (profile === 1 || profile === 3) {
        bitstream.skipBits(1);
      }
    }
    const widthMinusOne = bitstream.readBits(16);
    const heightMinusOne = bitstream.readBits(16);
    const width = widthMinusOne + 1;
    const height = heightMinusOne + 1;
    const pictureSize = width * height;
    let level = last(VP9_LEVEL_TABLE).level;
    for (const entry of VP9_LEVEL_TABLE) {
      if (pictureSize <= entry.maxPictureSize) {
        level = entry.level;
        break;
      }
    }
    const colorSpaceValues = VP9_COLOR_SPACE_TABLE[colorSpace];
    const colourPrimaries = colorSpaceValues?.colourPrimaries ?? 2;
    const transferCharacteristics = colorSpaceValues?.transferCharacteristics ?? 2;
    const matrixCoefficients = colorSpaceValues?.matrixCoefficients ?? 2;
    return {
      profile,
      level,
      bitDepth,
      chromaSubsampling,
      videoFullRangeFlag,
      colourPrimaries,
      transferCharacteristics,
      matrixCoefficients
    };
  };
  var vp9CodecInfoHasColorInfo = (info) => {
    return info.colourPrimaries !== 2 || info.transferCharacteristics !== 2 || info.matrixCoefficients !== 2;
  };
  var iterateAv1PacketObus = function* (packet) {
    const bitstream = new Bitstream(packet);
    const readLeb128 = () => {
      let value = 0;
      for (let i = 0; i < 8; i++) {
        const byte = bitstream.readAlignedByte();
        value += (byte & 127) * 2 ** (i * 7);
        if (!(byte & 128)) {
          break;
        }
        if (i === 7 && byte & 128) {
          return null;
        }
      }
      if (value > 2 ** 32 - 1) {
        return null;
      }
      return value;
    };
    while (bitstream.getBitsLeft() >= 8) {
      bitstream.skipBits(1);
      const obuType = bitstream.readBits(4);
      const obuExtension = bitstream.readBits(1);
      const obuHasSizeField = bitstream.readBits(1);
      bitstream.skipBits(1);
      if (obuExtension) {
        bitstream.skipBits(8);
      }
      let obuSize;
      if (obuHasSizeField) {
        const obuSizeValue = readLeb128();
        if (obuSizeValue === null)
          return;
        obuSize = obuSizeValue;
      } else {
        obuSize = Math.floor(bitstream.getBitsLeft() / 8);
      }
      assert(bitstream.pos % 8 === 0);
      yield {
        type: obuType,
        data: packet.subarray(bitstream.pos / 8, bitstream.pos / 8 + obuSize)
      };
      bitstream.skipBits(obuSize * 8);
    }
  };
  var extractAv1CodecInfoFromPacket = (packet) => {
    for (const { type, data } of iterateAv1PacketObus(packet)) {
      if (type !== 1) {
        continue;
      }
      const bitstream = new Bitstream(data);
      const seqProfile = bitstream.readBits(3);
      const stillPicture = bitstream.readBits(1);
      const reducedStillPictureHeader = bitstream.readBits(1);
      let seqLevel = 0;
      let seqTier = 0;
      let bufferDelayLengthMinus1 = 0;
      if (reducedStillPictureHeader) {
        seqLevel = bitstream.readBits(5);
      } else {
        const timingInfoPresentFlag = bitstream.readBits(1);
        let decoderModelInfoPresentFlag = 0;
        if (timingInfoPresentFlag) {
          bitstream.skipBits(32);
          bitstream.skipBits(32);
          const equalPictureInterval = bitstream.readBits(1);
          if (equalPictureInterval) {
            let leadingZeros = 0;
            while (leadingZeros < 32 && !bitstream.readBits(1)) {
              leadingZeros++;
            }
            if (leadingZeros < 32) {
              bitstream.skipBits(leadingZeros);
            }
          }
          decoderModelInfoPresentFlag = bitstream.readBits(1);
          if (decoderModelInfoPresentFlag) {
            bufferDelayLengthMinus1 = bitstream.readBits(5);
            bitstream.skipBits(32);
            bitstream.skipBits(5);
            bitstream.skipBits(5);
          }
        }
        const initialDisplayDelayPresentFlag = bitstream.readBits(1);
        const operatingPointsCntMinus1 = bitstream.readBits(5);
        for (let i = 0; i <= operatingPointsCntMinus1; i++) {
          bitstream.skipBits(12);
          const seqLevelIdx = bitstream.readBits(5);
          if (i === 0) {
            seqLevel = seqLevelIdx;
          }
          if (seqLevelIdx > 7) {
            const seqTierTemp = bitstream.readBits(1);
            if (i === 0) {
              seqTier = seqTierTemp;
            }
          }
          if (decoderModelInfoPresentFlag) {
            const decoderModelPresentForThisOp = bitstream.readBits(1);
            if (decoderModelPresentForThisOp) {
              const n = bufferDelayLengthMinus1 + 1;
              bitstream.skipBits(n);
              bitstream.skipBits(n);
              bitstream.skipBits(1);
            }
          }
          if (initialDisplayDelayPresentFlag) {
            const initialDisplayDelayPresentForThisOp = bitstream.readBits(1);
            if (initialDisplayDelayPresentForThisOp) {
              bitstream.skipBits(4);
            }
          }
        }
      }
      const frameWidthBitsMinus1 = bitstream.readBits(4);
      const frameHeightBitsMinus1 = bitstream.readBits(4);
      const n1 = frameWidthBitsMinus1 + 1;
      bitstream.skipBits(n1);
      const n2 = frameHeightBitsMinus1 + 1;
      bitstream.skipBits(n2);
      let frameIdNumbersPresentFlag = 0;
      if (reducedStillPictureHeader) {
        frameIdNumbersPresentFlag = 0;
      } else {
        frameIdNumbersPresentFlag = bitstream.readBits(1);
      }
      if (frameIdNumbersPresentFlag) {
        bitstream.skipBits(4);
        bitstream.skipBits(3);
      }
      bitstream.skipBits(1);
      bitstream.skipBits(1);
      bitstream.skipBits(1);
      if (!reducedStillPictureHeader) {
        bitstream.skipBits(1);
        bitstream.skipBits(1);
        bitstream.skipBits(1);
        bitstream.skipBits(1);
        const enableOrderHint = bitstream.readBits(1);
        if (enableOrderHint) {
          bitstream.skipBits(1);
          bitstream.skipBits(1);
        }
        const seqChooseScreenContentTools = bitstream.readBits(1);
        let seqForceScreenContentTools = 0;
        if (seqChooseScreenContentTools) {
          seqForceScreenContentTools = 2;
        } else {
          seqForceScreenContentTools = bitstream.readBits(1);
        }
        if (seqForceScreenContentTools > 0) {
          const seqChooseIntegerMv = bitstream.readBits(1);
          if (!seqChooseIntegerMv) {
            bitstream.skipBits(1);
          }
        }
        if (enableOrderHint) {
          bitstream.skipBits(3);
        }
      }
      bitstream.skipBits(1);
      bitstream.skipBits(1);
      bitstream.skipBits(1);
      const highBitdepth = bitstream.readBits(1);
      let bitDepth = 8;
      if (seqProfile === 2 && highBitdepth) {
        const twelveBit = bitstream.readBits(1);
        bitDepth = twelveBit ? 12 : 10;
      } else if (seqProfile <= 2) {
        bitDepth = highBitdepth ? 10 : 8;
      }
      let monochrome = 0;
      if (seqProfile !== 1) {
        monochrome = bitstream.readBits(1);
      }
      let colourPrimaries = 2;
      let transferCharacteristics = 2;
      let matrixCoefficients = 2;
      const colorDescriptionPresentFlag = bitstream.readBits(1);
      if (colorDescriptionPresentFlag) {
        colourPrimaries = bitstream.readBits(8);
        transferCharacteristics = bitstream.readBits(8);
        matrixCoefficients = bitstream.readBits(8);
      }
      let videoFullRangeFlag = 0;
      let chromaSubsamplingX = 1;
      let chromaSubsamplingY = 1;
      let chromaSamplePosition = 0;
      if (monochrome) {
        videoFullRangeFlag = bitstream.readBits(1);
      } else if (colourPrimaries === 1 && transferCharacteristics === 13 && matrixCoefficients === 0) {
        videoFullRangeFlag = 1;
        chromaSubsamplingX = 0;
        chromaSubsamplingY = 0;
      } else {
        videoFullRangeFlag = bitstream.readBits(1);
        if (seqProfile === 0) {
          chromaSubsamplingX = 1;
          chromaSubsamplingY = 1;
        } else if (seqProfile === 1) {
          chromaSubsamplingX = 0;
          chromaSubsamplingY = 0;
        } else {
          if (bitDepth === 12) {
            chromaSubsamplingX = bitstream.readBits(1);
            chromaSubsamplingY = chromaSubsamplingX ? bitstream.readBits(1) : 0;
          } else {
            chromaSubsamplingX = 1;
            chromaSubsamplingY = 0;
          }
        }
        if (chromaSubsamplingX && chromaSubsamplingY) {
          chromaSamplePosition = bitstream.readBits(2);
        }
      }
      return {
        profile: seqProfile,
        level: seqLevel,
        tier: seqTier,
        bitDepth,
        monochrome,
        chromaSubsamplingX,
        chromaSubsamplingY,
        chromaSamplePosition,
        videoFullRangeFlag,
        colourPrimaries,
        transferCharacteristics,
        matrixCoefficients
      };
    }
    return null;
  };
  var av1CodecInfoHasColorInfo = (info) => {
    return info.colourPrimaries !== 2 || info.transferCharacteristics !== 2 || info.matrixCoefficients !== 2;
  };
  var extractProresCodecInfoFromPacket = (packet) => {
    const frameHeaderStart = 8;
    if (packet.length < frameHeaderStart + 20) {
      return null;
    }
    const view = toDataView(packet);
    if (view.getUint32(4) !== 1768124518) {
      return null;
    }
    const headerSize = view.getUint16(frameHeaderStart);
    if (headerSize < 20) {
      return null;
    }
    return {
      fullRange: false,
      // ProRes is always limited range
      colourPrimaries: view.getUint8(frameHeaderStart + 14),
      transferCharacteristics: view.getUint8(frameHeaderStart + 15),
      matrixCoefficients: view.getUint8(frameHeaderStart + 16)
    };
  };
  var OPUS_FRAME_DURATION_TABLE = [
    480,
    960,
    1920,
    2880,
    480,
    960,
    1920,
    2880,
    480,
    960,
    1920,
    2880,
    480,
    960,
    480,
    960,
    120,
    240,
    480,
    960,
    120,
    240,
    480,
    960,
    120,
    240,
    480,
    960,
    120,
    240,
    480,
    960
  ];
  var parseOpusTocByte = (packet) => {
    const config = packet[0] >> 3;
    const code = packet[0] & 3;
    let frameCount;
    if (code === 0) {
      frameCount = 1;
    } else if (code === 1 || code === 2) {
      frameCount = 2;
    } else {
      frameCount = packet[1] & 63;
    }
    return {
      durationInSamples: OPUS_FRAME_DURATION_TABLE[config] * frameCount
    };
  };
  var parseModesFromVorbisSetupPacket = (setupHeader) => {
    if (setupHeader.length < 7) {
      throw new Error("Setup header is too short.");
    }
    if (setupHeader[0] !== 5) {
      throw new Error("Wrong packet type in Setup header.");
    }
    const signature = String.fromCharCode(...setupHeader.slice(1, 7));
    if (signature !== "vorbis") {
      throw new Error("Invalid packet signature in Setup header.");
    }
    const bufSize = setupHeader.length;
    const revBuffer = new Uint8Array(bufSize);
    for (let i = 0; i < bufSize; i++) {
      revBuffer[i] = setupHeader[bufSize - 1 - i];
    }
    const bitstream = new Bitstream(revBuffer);
    let gotFramingBit = 0;
    while (bitstream.getBitsLeft() > 97) {
      if (bitstream.readBits(1) === 1) {
        gotFramingBit = bitstream.pos;
        break;
      }
    }
    if (gotFramingBit === 0) {
      throw new Error("Invalid Setup header: framing bit not found.");
    }
    let modeCount = 0;
    let gotModeHeader = false;
    let lastModeCount = 0;
    while (bitstream.getBitsLeft() >= 97) {
      const tempPos = bitstream.pos;
      const a = bitstream.readBits(8);
      const b = bitstream.readBits(16);
      const c = bitstream.readBits(16);
      if (a > 63 || b !== 0 || c !== 0) {
        bitstream.pos = tempPos;
        break;
      }
      bitstream.skipBits(1);
      modeCount++;
      if (modeCount > 64) {
        break;
      }
      const bsClone = bitstream.clone();
      const candidate = bsClone.readBits(6) + 1;
      if (candidate === modeCount) {
        gotModeHeader = true;
        lastModeCount = modeCount;
      }
    }
    if (!gotModeHeader) {
      throw new Error("Invalid Setup header: mode header not found.");
    }
    if (lastModeCount > 63) {
      throw new Error(`Unsupported mode count: ${lastModeCount}.`);
    }
    const finalModeCount = lastModeCount;
    bitstream.pos = 0;
    bitstream.skipBits(gotFramingBit);
    const modeBlockflags = Array(finalModeCount).fill(0);
    for (let i = finalModeCount - 1; i >= 0; i--) {
      bitstream.skipBits(40);
      modeBlockflags[i] = bitstream.readBits(1);
    }
    return { modeBlockflags };
  };
  var determineVideoPacketType = (codec, decoderConfig, packetData) => {
    switch (codec) {
      case "avc":
        {
          for (const loc of iterateAvcNalUnits(packetData, decoderConfig)) {
            const nalTypeByte = packetData[loc.offset];
            const type = extractNalUnitTypeForAvc(nalTypeByte);
            if (type >= AvcNalUnitType.NON_IDR_SLICE && type <= AvcNalUnitType.SLICE_DPC) {
              return "delta";
            }
            if (type === AvcNalUnitType.IDR) {
              return "key";
            }
            if (type === AvcNalUnitType.SEI && !isChromium()) {
              const nalUnit = packetData.subarray(loc.offset, loc.offset + loc.length);
              const bytes = removeEmulationPreventionBytes(nalUnit);
              let pos = 1;
              do {
                let payloadType = 0;
                while (true) {
                  const nextByte = bytes[pos++];
                  if (nextByte === void 0)
                    break;
                  payloadType += nextByte;
                  if (nextByte < 255) {
                    break;
                  }
                }
                let payloadSize = 0;
                while (true) {
                  const nextByte = bytes[pos++];
                  if (nextByte === void 0)
                    break;
                  payloadSize += nextByte;
                  if (nextByte < 255) {
                    break;
                  }
                }
                const PAYLOAD_TYPE_RECOVERY_POINT = 6;
                if (payloadType === PAYLOAD_TYPE_RECOVERY_POINT) {
                  const bitstream = new Bitstream(bytes);
                  bitstream.pos = 8 * pos;
                  let recoveryFrameCount = -1;
                  try {
                    recoveryFrameCount = readExpGolomb(bitstream);
                  } catch {
                  }
                  const exactMatchFlag = bitstream.readBits(1);
                  if (recoveryFrameCount === 0 && exactMatchFlag === 1) {
                    return "key";
                  }
                }
                pos += payloadSize;
              } while (pos < bytes.length - 1);
            }
          }
          return "delta";
        }
        ;
      case "hevc":
        {
          for (const loc of iterateHevcNalUnits(packetData, decoderConfig)) {
            const type = extractNalUnitTypeForHevc(packetData[loc.offset]);
            if (type < HevcNalUnitType.BLA_W_LP) {
              return "delta";
            }
            if (type <= HevcNalUnitType.RSV_IRAP_VCL23) {
              return "key";
            }
          }
          return "delta";
        }
        ;
      case "vp8":
        {
          const frameType = packetData[0] & 1;
          return frameType === 0 ? "key" : "delta";
        }
        ;
      case "vp9":
        {
          const bitstream = new Bitstream(packetData);
          if (bitstream.readBits(2) !== 2) {
            return null;
          }
          ;
          const profileLowBit = bitstream.readBits(1);
          const profileHighBit = bitstream.readBits(1);
          const profile = (profileHighBit << 1) + profileLowBit;
          if (profile === 3) {
            bitstream.skipBits(1);
          }
          const showExistingFrame = bitstream.readBits(1);
          if (showExistingFrame) {
            return null;
          }
          const frameType = bitstream.readBits(1);
          return frameType === 0 ? "key" : "delta";
        }
        ;
      case "av1":
        {
          let reducedStillPictureHeader = false;
          for (const { type, data } of iterateAv1PacketObus(packetData)) {
            if (type === 1) {
              const bitstream = new Bitstream(data);
              bitstream.skipBits(4);
              reducedStillPictureHeader = !!bitstream.readBits(1);
            } else if (type === 3 || type === 6 || type === 7) {
              if (reducedStillPictureHeader) {
                return "key";
              }
              const bitstream = new Bitstream(data);
              const showExistingFrame = bitstream.readBits(1);
              if (showExistingFrame) {
                return null;
              }
              const frameType = bitstream.readBits(2);
              const showFrame = bitstream.readBits(1);
              return frameType === 0 && showFrame === 1 ? "key" : "delta";
            }
          }
          return null;
        }
        ;
      case "prores":
        {
          return "key";
        }
        ;
      default:
        {
          assertNever(codec);
          assert(false);
        }
        ;
    }
  };
  var determineAudioPacketType = (codec, packetData) => {
    if (codec === "truehd") {
      const syncWord = packetData.byteLength >= 8 ? toDataView(packetData).getUint32(4) : null;
      return syncWord === TRUEHD_MAJOR_SYNC_WORD ? "key" : "delta";
    } else {
      return "key";
    }
  };
  var getAudioPacketDuration = (codec, decoderConfig, packetData, previousPacketData) => {
    const { sampleRate, numberOfChannels } = decoderConfig;
    if (packetData.length === 0) {
      return 0;
    }
    switch (codec) {
      case "aac": {
        if (decoderConfig.description) {
          const audioSpecificConfig = parseAacAudioSpecificConfig(toUint8Array(decoderConfig.description));
          if (audioSpecificConfig.coreSampleRate === null) {
            throw new Error("Invalid AAC sampling frequency index.");
          }
          return audioSpecificConfig.frameLength / audioSpecificConfig.coreSampleRate;
        }
        if (packetData.length < MIN_ADTS_FRAME_HEADER_SIZE || packetData[0] !== 255 || packetData[1] >> 4 !== 15) {
          throw new Error("Invalid ADTS frame header.");
        }
        const coreSampleRate = aacFrequencyTable[packetData[2] >> 2 & 15];
        if (coreSampleRate === void 0) {
          throw new Error("Invalid AAC sampling frequency index.");
        }
        const rawDataBlockCount = (packetData[6] & 3) + 1;
        return 1024 * rawDataBlockCount / coreSampleRate;
      }
      case "opus": {
        return parseOpusTocByte(packetData).durationInSamples / OPUS_SAMPLE_RATE;
      }
      case "mp3": {
        if (packetData.length < MP3_FRAME_HEADER_SIZE) {
          throw new Error("Invalid MP3 frame header.");
        }
        const word = toDataView(packetData).getUint32(0);
        const { header } = readMp3FrameHeader(word, null);
        if (!header) {
          throw new Error("Invalid MP3 frame header.");
        }
        return header.audioSamplesInFrame / header.sampleRate;
      }
      case "vorbis": {
        assert(decoderConfig.description);
        const description = toUint8Array(decoderConfig.description);
        let pos = 1;
        const headerLengths = [];
        for (let i = 0; i < 2; i++) {
          let length = 0;
          while (true) {
            const lacingValue = description[pos++];
            length += lacingValue;
            if (lacingValue < 255) {
              break;
            }
          }
          headerLengths.push(length);
        }
        const vorbisSampleRate = toDataView(description).getUint32(pos + 12, true);
        const blockSizeByte = description[pos + 28];
        const setupHeader = description.subarray(pos + headerLengths[0] + headerLengths[1]);
        const codecInfo = {
          codec: "vorbis",
          vorbisInfo: {
            blocksizes: [
              1 << (blockSizeByte & 15),
              1 << (blockSizeByte >> 4)
            ],
            modeBlockflags: parseModesFromVorbisSetupPacket(setupHeader).modeBlockflags
          },
          opusInfo: null
        };
        const previousBlockSize = previousPacketData ? extractSampleMetadata(previousPacketData, codecInfo, null).vorbisBlockSize : null;
        const { durationInSamples } = extractSampleMetadata(packetData, codecInfo, previousBlockSize);
        return durationInSamples / vorbisSampleRate;
      }
      case "flac": {
        if (packetData.length < 4 || (packetData[0] << 8 | packetData[1]) >> 1 !== 32764) {
          throw new Error("Invalid FLAC frame header.");
        }
        const blockSizeOrUncommon = getBlockSizeOrUncommon(packetData[2] >> 4);
        if (blockSizeOrUncommon === null) {
          throw new Error("Invalid FLAC block size.");
        }
        assert(decoderConfig.description);
        const description = toUint8Array(decoderConfig.description);
        const streamInfoSampleRate = description[18] << 12 | description[19] << 4 | description[20] >> 4;
        const sampleRateOrUncommon = getSampleRateOrUncommon(packetData[2] & 15, streamInfoSampleRate);
        if (sampleRateOrUncommon === null) {
          throw new Error("Invalid FLAC sample rate.");
        }
        const slice = FileSlice.tempFromBytes(packetData);
        slice.skip(4);
        readCodedNumber(slice);
        const blockSize = readBlockSize(slice, blockSizeOrUncommon);
        const flacSampleRate = readSampleRate(slice, sampleRateOrUncommon);
        if (!flacSampleRate) {
          throw new Error("Invalid FLAC sample rate.");
        }
        return blockSize / flacSampleRate;
      }
      case "ac3": {
        let duration = 0;
        let offset = 0;
        while (offset < packetData.length) {
          if (offset + 5 > packetData.length || packetData[offset] !== 11 || packetData[offset + 1] !== 119) {
            throw new Error("Invalid AC-3 syncframe.");
          }
          const fscod = packetData[offset + 4] >> 6;
          const frmsizecod = packetData[offset + 4] & 63;
          if (fscod === 3 || 3 * frmsizecod >= AC3_FRAME_SIZES.length) {
            throw new Error("Invalid AC-3 syncframe.");
          }
          duration += AC3_SAMPLES_PER_FRAME / AC3_SAMPLE_RATES[fscod];
          offset += AC3_FRAME_SIZES[3 * frmsizecod + fscod];
        }
        return duration;
      }
      case "eac3": {
        const frames = splitEac3AudioFrames(packetData);
        if (!frames) {
          throw new Error("Invalid E-AC-3 syncframes.");
        }
        const fscod = packetData[4] >> 6;
        const eac3SampleRate = fscod === 3 ? EAC3_REDUCED_SAMPLE_RATES[packetData[4] >> 4 & 3] : AC3_SAMPLE_RATES[fscod];
        if (eac3SampleRate === void 0) {
          throw new Error("Invalid E-AC-3 sample rate.");
        }
        const blockCount = frames.reduce((sum, frame) => sum + frame.blockCount, 0);
        return 256 * blockCount / eac3SampleRate;
      }
      case "dts": {
        if (packetData.length >= 9 && toDataView(packetData).getUint32(0) === DTS_CORE_SYNC_WORD) {
          const pcmBlockCount = ((packetData[4] & 1) << 6 | packetData[5] >> 2) + 1;
          const coreSampleRate = DTS_CORE_SAMPLE_RATES[packetData[8] >> 2 & 15];
          if (coreSampleRate === 0) {
            throw new Error("Invalid DTS sample rate.");
          }
          return DTS_PCM_BLOCK_SAMPLES * pcmBlockCount / coreSampleRate;
        }
        const frameInfo = parseDtsFrame(packetData);
        if (!frameInfo) {
          throw new Error("Invalid DTS frame.");
        }
        return frameInfo.sampleCount / frameInfo.sampleRate;
      }
      case "truehd": {
        const baseSampleRate = sampleRate % 44100 === 0 ? 44100 : 48e3;
        let duration = 0;
        let offset = 0;
        while (offset < packetData.length) {
          const accessUnitLength = offset + 2 <= packetData.length ? 2 * ((packetData[offset] & 15) << 8 | packetData[offset + 1]) : 0;
          if (accessUnitLength < 4 || offset + accessUnitLength > packetData.length) {
            throw new Error("Invalid TrueHD access unit.");
          }
          duration += 40 / baseSampleRate;
          offset += accessUnitLength;
        }
        return duration;
      }
      case "pcm-s16":
      case "pcm-s16be":
      case "pcm-s24":
      case "pcm-s24be":
      case "pcm-s32":
      case "pcm-s32be":
      case "pcm-f32":
      case "pcm-f32be":
      case "pcm-f64":
      case "pcm-f64be":
      case "pcm-u8":
      case "pcm-s8":
      case "ulaw":
      case "alaw": {
        return Math.floor(packetData.length / (parsePcmCodec(codec).sampleSize * numberOfChannels)) / sampleRate;
      }
      default: {
        assertNever(codec);
        assert(false);
      }
    }
  };
  var FlacBlockType;
  (function(FlacBlockType2) {
    FlacBlockType2[FlacBlockType2["STREAMINFO"] = 0] = "STREAMINFO";
    FlacBlockType2[FlacBlockType2["VORBIS_COMMENT"] = 4] = "VORBIS_COMMENT";
    FlacBlockType2[FlacBlockType2["PICTURE"] = 6] = "PICTURE";
  })(FlacBlockType || (FlacBlockType = {}));
  var AC3_ACMOD_CHANNEL_COUNTS = [2, 1, 2, 3, 3, 4, 4, 5];
  var AC3_FRAME_SIZES = [
    // frmsizecod, [48kHz, 44.1kHz, 32kHz] in bytes
    64 * 2,
    69 * 2,
    96 * 2,
    64 * 2,
    70 * 2,
    96 * 2,
    80 * 2,
    87 * 2,
    120 * 2,
    80 * 2,
    88 * 2,
    120 * 2,
    96 * 2,
    104 * 2,
    144 * 2,
    96 * 2,
    105 * 2,
    144 * 2,
    112 * 2,
    121 * 2,
    168 * 2,
    112 * 2,
    122 * 2,
    168 * 2,
    128 * 2,
    139 * 2,
    192 * 2,
    128 * 2,
    140 * 2,
    192 * 2,
    160 * 2,
    174 * 2,
    240 * 2,
    160 * 2,
    175 * 2,
    240 * 2,
    192 * 2,
    208 * 2,
    288 * 2,
    192 * 2,
    209 * 2,
    288 * 2,
    224 * 2,
    243 * 2,
    336 * 2,
    224 * 2,
    244 * 2,
    336 * 2,
    256 * 2,
    278 * 2,
    384 * 2,
    256 * 2,
    279 * 2,
    384 * 2,
    320 * 2,
    348 * 2,
    480 * 2,
    320 * 2,
    349 * 2,
    480 * 2,
    384 * 2,
    417 * 2,
    576 * 2,
    384 * 2,
    418 * 2,
    576 * 2,
    448 * 2,
    487 * 2,
    672 * 2,
    448 * 2,
    488 * 2,
    672 * 2,
    512 * 2,
    557 * 2,
    768 * 2,
    512 * 2,
    558 * 2,
    768 * 2,
    640 * 2,
    696 * 2,
    960 * 2,
    640 * 2,
    697 * 2,
    960 * 2,
    768 * 2,
    835 * 2,
    1152 * 2,
    768 * 2,
    836 * 2,
    1152 * 2,
    896 * 2,
    975 * 2,
    1344 * 2,
    896 * 2,
    976 * 2,
    1344 * 2,
    1024 * 2,
    1114 * 2,
    1536 * 2,
    1024 * 2,
    1115 * 2,
    1536 * 2,
    1152 * 2,
    1253 * 2,
    1728 * 2,
    1152 * 2,
    1254 * 2,
    1728 * 2,
    1280 * 2,
    1393 * 2,
    1920 * 2,
    1280 * 2,
    1394 * 2,
    1920 * 2
  ];
  var AC3_SAMPLES_PER_FRAME = 1536;
  var AC3_REGISTRATION_DESCRIPTOR = new Uint8Array([5, 4, 65, 67, 45, 51]);
  var EAC3_REGISTRATION_DESCRIPTOR = new Uint8Array([5, 4, 69, 65, 67, 51]);
  var EAC3_NUMBLKS_TABLE = [1, 2, 3, 6];
  var splitEac3AudioFrames = (data) => {
    const frames = [];
    let offset = 0;
    while (offset < data.length) {
      if (offset + 6 > data.length || data[offset] !== 11 || data[offset + 1] !== 119) {
        return null;
      }
      const strmtyp = data[offset + 2] >> 6;
      const frmsiz = (data[offset + 2] & 7) << 8 | data[offset + 3];
      const fscod = data[offset + 4] >> 6;
      const numblkscod = fscod === 3 ? 3 : data[offset + 4] >> 4 & 3;
      const bsid = data[offset + 5] >> 3;
      const size = 2 * (frmsiz + 1);
      if (bsid <= 10 || offset + size > data.length) {
        return null;
      }
      if (strmtyp === 1) {
        const lastFrame = last(frames);
        if (!lastFrame) {
          return null;
        }
        lastFrame.size += size;
      } else {
        frames.push({
          offset,
          size,
          blockCount: EAC3_NUMBLKS_TABLE[numblkscod]
        });
      }
      offset += size;
    }
    return frames;
  };
  var parseEac3Config = (data) => {
    if (data.length < 2) {
      return null;
    }
    const bitstream = new Bitstream(data);
    const dataRate = bitstream.readBits(13);
    const numIndSub = bitstream.readBits(3);
    const substreams = [];
    for (let i = 0; i <= numIndSub; i++) {
      if (Math.ceil(bitstream.pos / 8) + 3 > data.length) {
        break;
      }
      const fscod = bitstream.readBits(2);
      const bsid = bitstream.readBits(5);
      bitstream.skipBits(1);
      bitstream.skipBits(1);
      const bsmod = bitstream.readBits(3);
      const acmod = bitstream.readBits(3);
      const lfeon = bitstream.readBits(1);
      bitstream.skipBits(3);
      const numDepSub = bitstream.readBits(4);
      let chanLoc = 0;
      if (numDepSub > 0) {
        chanLoc = bitstream.readBits(9);
      } else {
        bitstream.skipBits(1);
      }
      substreams.push({
        fscod,
        fscod2: null,
        bsid,
        bsmod,
        acmod,
        lfeon,
        numDepSub,
        chanLoc
      });
    }
    if (substreams.length === 0) {
      return null;
    }
    return { dataRate, substreams };
  };
  var getEac3SampleRate = (config) => {
    const sub = config.substreams[0];
    assert(sub);
    if (sub.fscod < 3) {
      return AC3_SAMPLE_RATES[sub.fscod];
    } else if (sub.fscod2 !== null && sub.fscod2 < 3) {
      return EAC3_REDUCED_SAMPLE_RATES[sub.fscod2];
    }
    return null;
  };
  var getEac3ChannelCount = (config) => {
    const sub = config.substreams[0];
    assert(sub);
    let channels = AC3_ACMOD_CHANNEL_COUNTS[sub.acmod] + sub.lfeon;
    if (sub.numDepSub > 0) {
      const CHAN_LOC_COUNTS = [2, 2, 1, 1, 2, 2, 2, 1, 1];
      for (let bit = 0; bit < 9; bit++) {
        if (sub.chanLoc & 1 << bit) {
          channels += CHAN_LOC_COUNTS[bit];
        }
      }
    }
    return channels;
  };
  var DTS_CORE_SYNC_WORD = 2147385345;
  var DTS_EXSS_SYNC_WORD = 1683496997;
  var DTS_CORE_FRAME_HEADER_SIZE = 18;
  var DTS_EXSS_HEADER_PREFIX_SIZE = 10;
  var DTS_PCM_BLOCK_SAMPLES = 32;
  var DTS_SPECIFIC_BOX_SIZE = 20;
  var DTS_SUBBAND_SAMPLES = 8;
  var DTS_CORE_SAMPLE_RATES = [
    0,
    8e3,
    16e3,
    32e3,
    0,
    0,
    11025,
    22050,
    44100,
    0,
    0,
    12e3,
    24e3,
    48e3,
    96e3,
    192e3
  ];
  var DTS_CORE_BIT_RATES = [
    32e3,
    56e3,
    64e3,
    96e3,
    112e3,
    128e3,
    192e3,
    224e3,
    256e3,
    32e4,
    384e3,
    448e3,
    512e3,
    576e3,
    64e4,
    768e3,
    96e4,
    1024e3,
    1152e3,
    128e4,
    1344e3,
    1408e3,
    1411200,
    1472e3,
    1536e3,
    192e4,
    2048e3,
    3072e3,
    384e4,
    0,
    0,
    0
  ];
  var DTS_PCM_RESOLUTIONS = [16, 16, 20, 20, 0, 24, 24, 0];
  var DTS_AMODE_CHANNEL_COUNTS = [1, 2, 2, 2, 2, 3, 3, 4, 4, 5, 6, 6, 6, 7, 8, 8];
  var DTS_AMODE_CHANNEL_LAYOUTS = [
    1,
    2,
    2,
    2,
    2,
    3,
    18,
    19,
    6,
    7,
    518,
    323,
    83,
    519,
    582,
    535
  ];
  var DTS_CHANNEL_LAYOUT_LFE1 = 8;
  var DTS_CHANNEL_LAYOUT_PAIR_MASK = 44646;
  var DTS_EXSS_REF_CLOCKS = [32e3, 44100, 48e3, 0];
  var DTS_EXSS_SAMPLE_RATES = [
    8e3,
    16e3,
    32e3,
    64e3,
    128e3,
    22050,
    44100,
    88200,
    176400,
    352800,
    12e3,
    24e3,
    48e3,
    96e3,
    192e3,
    384e3
  ];
  var DTS_SPECIFIC_BOX_FRAME_DURATIONS = [512, 1024, 2048, 4096];
  var parseDtsFrame = (data) => {
    const core = parseDtsCoreFrameHeader(data);
    const view = toDataView(data);
    let offset = core ? Math.ceil(core.frameSize / 4) * 4 : 0;
    let firstExss = null;
    while (offset + 4 <= data.length && view.getUint32(offset) === DTS_EXSS_SYNC_WORD) {
      const exss = parseDtsExssHeader(data.subarray(offset));
      if (!exss) {
        break;
      }
      firstExss ??= exss;
      offset += exss.frameSize;
    }
    if (core) {
      return {
        frameSize: firstExss ? offset : core.frameSize,
        sampleRate: core.sampleRate,
        numberOfChannels: core.numberOfChannels,
        sampleCount: core.sampleCount,
        channelLayout: core.channelLayout,
        pcmResolution: core.pcmResolution,
        bitRate: core.bitRate,
        core,
        hasExtensions: firstExss !== null
      };
    }
    if (!firstExss?.asset) {
      return null;
    }
    const { asset } = firstExss;
    return {
      frameSize: offset,
      sampleRate: asset.sampleRate,
      numberOfChannels: asset.numberOfChannels,
      sampleCount: asset.sampleCount,
      channelLayout: asset.channelLayout,
      pcmResolution: asset.pcmResolution,
      bitRate: 0,
      core: null,
      hasExtensions: true
    };
  };
  var extractDtsFourCcFromPacket = (data) => {
    const frameInfo = parseDtsFrame(data);
    if (!frameInfo?.core) {
      return null;
    }
    return frameInfo.hasExtensions ? "dtsh" : "dtsc";
  };
  var parseDtsCoreFrameHeader = (data) => {
    if (data.length < DTS_CORE_FRAME_HEADER_SIZE) {
      return null;
    }
    if (data[0] !== 127 || data[1] !== 254 || data[2] !== 128 || data[3] !== 1) {
      return null;
    }
    const bitstream = new Bitstream(data);
    bitstream.skipBits(32);
    bitstream.skipBits(1);
    if (bitstream.readBits(5) !== DTS_PCM_BLOCK_SAMPLES - 1) {
      return null;
    }
    const cpf = bitstream.readBits(1);
    const npcmblocks = bitstream.readBits(7) + 1;
    if (npcmblocks % DTS_SUBBAND_SAMPLES !== 0) {
      return null;
    }
    const frameSize = bitstream.readBits(14) + 1;
    if (frameSize < 96) {
      return null;
    }
    const amode = bitstream.readBits(6);
    if (amode >= DTS_AMODE_CHANNEL_COUNTS.length) {
      return null;
    }
    const sampleRate = DTS_CORE_SAMPLE_RATES[bitstream.readBits(4)];
    if (sampleRate === 0) {
      return null;
    }
    const bitRate = DTS_CORE_BIT_RATES[bitstream.readBits(5)];
    if (bitstream.readBits(1) !== 0) {
      return null;
    }
    bitstream.skipBits(1 + 1 + 1 + 1);
    const extAudioId = bitstream.readBits(3);
    const extAudio = bitstream.readBits(1);
    bitstream.skipBits(1);
    const lff = bitstream.readBits(2);
    if (lff === 3) {
      return null;
    }
    bitstream.skipBits(1);
    if (cpf) {
      bitstream.skipBits(16);
    }
    bitstream.skipBits(1 + 4 + 2);
    const pcmResolution = DTS_PCM_RESOLUTIONS[bitstream.readBits(3)];
    if (pcmResolution === 0) {
      return null;
    }
    const lfePresent = lff !== 0;
    return {
      frameSize,
      sampleRate,
      numberOfChannels: DTS_AMODE_CHANNEL_COUNTS[amode] + (lfePresent ? 1 : 0),
      sampleCount: npcmblocks * DTS_PCM_BLOCK_SAMPLES,
      channelLayout: DTS_AMODE_CHANNEL_LAYOUTS[amode] | (lfePresent ? DTS_CHANNEL_LAYOUT_LFE1 : 0),
      amode,
      lfePresent,
      bitRate,
      pcmResolution,
      extAudioId: extAudio ? extAudioId : null
    };
  };
  var parseDtsExssHeader = (data) => {
    if (data.length < DTS_EXSS_HEADER_PREFIX_SIZE) {
      return null;
    }
    if (data[0] !== 100 || data[1] !== 88 || data[2] !== 32 || data[3] !== 37) {
      return null;
    }
    const bitstream = new Bitstream(data);
    bitstream.skipBits(32);
    bitstream.skipBits(8);
    const extSsIndex = bitstream.readBits(2);
    const wideHeader = bitstream.readBits(1);
    const headerSizeBits = 8 + 4 * wideHeader;
    const frameSizeBits = 16 + 4 * wideHeader;
    bitstream.skipBits(headerSizeBits);
    const frameSize = bitstream.readBits(frameSizeBits) + 1;
    const incomplete = { frameSize, asset: null };
    if (!bitstream.readBits(1)) {
      return incomplete;
    }
    const refClock = DTS_EXSS_REF_CLOCKS[bitstream.readBits(2)];
    const frameDurationCycles = 512 * (bitstream.readBits(3) + 1);
    if (bitstream.readBits(1)) {
      bitstream.skipBits(32 + 4);
    }
    const numAudioPresentations = bitstream.readBits(3) + 1;
    const numAssets = bitstream.readBits(3) + 1;
    const activeExssMasks = [];
    for (let i = 0; i < numAudioPresentations; i++) {
      activeExssMasks.push(bitstream.readBits(extSsIndex + 1));
    }
    for (const mask of activeExssMasks) {
      bitstream.skipBits(8 * popcount(mask));
    }
    if (bitstream.readBits(1)) {
      bitstream.skipBits(2);
      const spkrMaskBits = bitstream.readBits(2) + 1 << 2;
      const numMixOutConfigs = bitstream.readBits(2) + 1;
      bitstream.skipBits(numMixOutConfigs * spkrMaskBits);
    }
    for (let i = 0; i < numAssets; i++) {
      bitstream.skipBits(frameSizeBits);
    }
    bitstream.skipBits(9);
    bitstream.skipBits(3);
    if (bitstream.readBits(1)) {
      bitstream.skipBits(4);
    }
    if (bitstream.readBits(1)) {
      bitstream.skipBits(24);
    }
    if (bitstream.readBits(1)) {
      bitstream.skipBits(8 * (bitstream.readBits(10) + 1));
    }
    const pcmResolution = bitstream.readBits(5) + 1;
    const sampleRate = DTS_EXSS_SAMPLE_RATES[bitstream.readBits(4)];
    const numberOfChannels = bitstream.readBits(8) + 1;
    let channelLayout = 0;
    if (bitstream.readBits(1)) {
      if (numberOfChannels > 2) {
        bitstream.skipBits(1);
      }
      if (numberOfChannels > 6) {
        bitstream.skipBits(1);
      }
      if (bitstream.readBits(1)) {
        const spkrMaskBits = bitstream.readBits(2) + 1 << 2;
        channelLayout = bitstream.readBits(spkrMaskBits);
      }
    }
    if (refClock === 0 || bitstream.getBitsLeft() < 0) {
      return incomplete;
    }
    return {
      frameSize,
      asset: {
        sampleRate,
        numberOfChannels,
        sampleCount: Math.round(frameDurationCycles * sampleRate / refClock),
        channelLayout,
        pcmResolution
      }
    };
  };
  var parseDtsSpecificBox = (data) => {
    if (data.length < DTS_SPECIFIC_BOX_SIZE) {
      return null;
    }
    const view = toDataView(data);
    const sampleRate = view.getUint32(0);
    if (sampleRate === 0) {
      return null;
    }
    const bitstream = new Bitstream(data);
    bitstream.seekToByte(13);
    const frameDuration = bitstream.readBits(2);
    bitstream.skipBits(5);
    const coreLfePresent = bitstream.readBits(1);
    const coreLayout = bitstream.readBits(6);
    bitstream.skipBits(14);
    bitstream.skipBits(1);
    bitstream.skipBits(3);
    const channelLayout = bitstream.readBits(16);
    let numberOfChannels = null;
    if (channelLayout !== 0) {
      numberOfChannels = getDtsChannelCount(channelLayout);
    } else if (coreLayout < DTS_AMODE_CHANNEL_COUNTS.length) {
      numberOfChannels = DTS_AMODE_CHANNEL_COUNTS[coreLayout] + coreLfePresent;
    }
    return {
      sampleRate,
      maxBitrate: view.getUint32(4),
      avgBitrate: view.getUint32(8),
      pcmSampleDepth: data[12],
      sampleCount: DTS_SPECIFIC_BOX_FRAME_DURATIONS[frameDuration],
      channelLayout,
      numberOfChannels
    };
  };
  var getDtsChannelCount = (channelLayout) => {
    return popcount(channelLayout) + popcount(channelLayout & DTS_CHANNEL_LAYOUT_PAIR_MASK);
  };

  // node_modules/mediabunny/dist/modules/src/subtitles.js
  var inlineTimestampRegex = /<(?:(\d{2,}):)?(\d{2}):(\d{2}).(\d{3})>/g;
  var timestampRegex = /(?:(\d{2,}):)?(\d{2}):(\d{2}).(\d{3})/;
  var parseSubtitleTimestamp = (string) => {
    const match = timestampRegex.exec(string);
    if (!match)
      throw new Error("Expected match.");
    return 60 * 60 * 1e3 * Number(match[1] || "0") + 60 * 1e3 * Number(match[2]) + 1e3 * Number(match[3]) + Number(match[4]);
  };
  var formatSubtitleTimestamp = (timeInSeconds) => {
    const totalMilliseconds = Math.round(1e3 * timeInSeconds);
    const hours = Math.floor(totalMilliseconds / (60 * 60 * 1e3));
    const minutes = Math.floor(totalMilliseconds % (60 * 60 * 1e3) / (60 * 1e3));
    const seconds = Math.floor(totalMilliseconds % (60 * 1e3) / 1e3);
    const milliseconds = totalMilliseconds % 1e3;
    return hours.toString().padStart(2, "0") + ":" + minutes.toString().padStart(2, "0") + ":" + seconds.toString().padStart(2, "0") + "." + milliseconds.toString().padStart(3, "0");
  };

  // node_modules/mediabunny/dist/modules/src/media-source.js
  var MediaSource2 = class {
    constructor() {
      this._connectedTrack = null;
      this._closingPromise = null;
      this._nominalBitrate = null;
    }
    /** @internal */
    _ensureValidAdd() {
      if (!this._connectedTrack) {
        throw new Error("Source is not connected to an output track.");
      }
      if (this._connectedTrack.output.state === "canceled") {
        throw new Error("Output has been canceled.");
      }
      if (this._connectedTrack.output.state === "finalizing" || this._connectedTrack.output.state === "finalized") {
        throw new Error("Output has been finalized.");
      }
      if (this._connectedTrack.output.state === "pending") {
        throw new Error("Output has not started.");
      }
      if (this._closingPromise) {
        throw new Error("Source is closed.");
      }
    }
    /** @internal */
    async _start() {
    }
    /** @internal */
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    async _flushAndClose(forceClose) {
    }
    /**
     * Closes this source. This prevents future samples from being added and signals to the output file that no further
     * samples will come in for this track. Calling `.close()` is optional but recommended after adding the
     * last sample - for improved performance and reduced memory usage.
     */
    close() {
      if (this._closingPromise) {
        return;
      }
      const connectedTrack = this._connectedTrack;
      if (!connectedTrack) {
        throw new Error("Cannot call close without connecting the source to an output track.");
      }
      if (connectedTrack.output.state === "pending") {
        throw new Error("Cannot call close before output has been started.");
      }
      this._closingPromise = (async () => {
        await this._flushAndClose(false);
        if (connectedTrack.output.state === "finalizing" || connectedTrack.output.state === "finalized") {
          return;
        }
        await connectedTrack.output._muxer.onTrackClose(connectedTrack);
      })();
      this._closingPromise.catch(() => {
      });
    }
    /** @internal */
    async _flushOrWaitForOngoingClose(forceClose) {
      return this._closingPromise ??= this._flushAndClose(forceClose);
    }
  };
  var VideoSource = class extends MediaSource2 {
    /** Internal constructor. */
    constructor(codec) {
      super();
      if (!VIDEO_CODECS.includes(codec)) {
        throw new TypeError(`Invalid video codec '${codec}'. Must be one of: ${VIDEO_CODECS.join(", ")}.`);
      }
      this._codec = codec;
    }
  };
  var maybeEnsureIsKeyPacket = (track, packet) => {
    if (track.metadata.hasOnlyKeyPackets && packet.type !== "key") {
      throw new Error("Cannot add non-key packets to a hasOnlyKeyPackets video track.");
    }
  };
  var EncodedVideoPacketSource = class extends VideoSource {
    /** Creates a new {@link EncodedVideoPacketSource} whose packets are encoded using `codec`. */
    constructor(codec) {
      super(codec);
    }
    /**
     * Adds an encoded packet to the output video track. Packets must be added in *decode order*, while a packet's
     * timestamp must be its *presentation timestamp*. B-frames are handled automatically.
     *
     * @param meta - Additional metadata from the encoder. You should pass this for the first call, including a valid
     * decoder config.
     *
     * @returns A Promise that resolves once the output is ready to receive more samples. You should await this Promise
     * to respect writer and encoder backpressure.
     */
    add(packet, meta) {
      if (!(packet instanceof EncodedPacket)) {
        throw new TypeError("packet must be an EncodedPacket.");
      }
      if (packet.isMetadataOnly) {
        throw new TypeError("Metadata-only packets cannot be added.");
      }
      if (meta !== void 0 && (!meta || typeof meta !== "object")) {
        throw new TypeError("meta, when provided, must be an object.");
      }
      this._ensureValidAdd();
      maybeEnsureIsKeyPacket(this._connectedTrack, packet);
      return this._connectedTrack.output._muxer.addEncodedVideoPacket(this._connectedTrack, packet, meta);
    }
  };
  var AudioSource = class extends MediaSource2 {
    /** Internal constructor. */
    constructor(codec) {
      super();
      if (!AUDIO_CODECS.includes(codec)) {
        throw new TypeError(`Invalid audio codec '${codec}'. Must be one of: ${AUDIO_CODECS.join(", ")}.`);
      }
      this._codec = codec;
    }
  };
  var EncodedAudioPacketSource = class extends AudioSource {
    /** Creates a new {@link EncodedAudioPacketSource} whose packets are encoded using `codec`. */
    constructor(codec) {
      super(codec);
    }
    /**
     * Adds an encoded packet to the output audio track. Packets must be added in *decode order*.
     *
     * @param meta - Additional metadata from the encoder. You should pass this for the first call, including a valid
     * decoder config.
     *
     * @returns A Promise that resolves once the output is ready to receive more samples. You should await this Promise
     * to respect writer and encoder backpressure.
     */
    add(packet, meta) {
      if (!(packet instanceof EncodedPacket)) {
        throw new TypeError("packet must be an EncodedPacket.");
      }
      if (packet.isMetadataOnly) {
        throw new TypeError("Metadata-only packets cannot be added.");
      }
      if (meta !== void 0 && (!meta || typeof meta !== "object")) {
        throw new TypeError("meta, when provided, must be an object.");
      }
      this._ensureValidAdd();
      return this._connectedTrack.output._muxer.addEncodedAudioPacket(this._connectedTrack, packet, meta);
    }
  };
  var SubtitleSource = class extends MediaSource2 {
    /** Internal constructor. */
    constructor(codec) {
      super();
      if (!SUBTITLE_CODECS.includes(codec)) {
        throw new TypeError(`Invalid subtitle codec '${codec}'. Must be one of: ${SUBTITLE_CODECS.join(", ")}.`);
      }
      this._codec = codec;
    }
  };

  // node_modules/mediabunny/dist/modules/src/codec.js
  var VIDEO_CODECS = [
    "avc",
    "hevc",
    "vp9",
    "av1",
    "vp8",
    "prores"
  ];
  var PCM_AUDIO_CODECS = [
    "pcm-s16",
    // We don't prefix 'le' so we're compatible with the WebCodecs-registered PCM codec strings
    "pcm-s16be",
    "pcm-s24",
    "pcm-s24be",
    "pcm-s32",
    "pcm-s32be",
    "pcm-f32",
    "pcm-f32be",
    "pcm-f64",
    "pcm-f64be",
    "pcm-u8",
    "pcm-s8",
    "ulaw",
    "alaw"
  ];
  var NON_PCM_AUDIO_CODECS = [
    "aac",
    "opus",
    "mp3",
    "vorbis",
    "flac",
    "ac3",
    "eac3",
    "dts",
    "truehd"
  ];
  var AUDIO_CODECS = [
    ...NON_PCM_AUDIO_CODECS,
    ...PCM_AUDIO_CODECS
  ];
  var SUBTITLE_CODECS = [
    "webvtt"
  ];
  var AUDIO_CODECS_WITH_DELTA_PACKETS = ["truehd"];
  var AVC_LEVEL_TABLE = [
    { maxMacroblocks: 99, maxBitrate: 64e3, maxDpbMbs: 396, level: 10 },
    // Level 1
    { maxMacroblocks: 396, maxBitrate: 192e3, maxDpbMbs: 900, level: 11 },
    // Level 1.1
    { maxMacroblocks: 396, maxBitrate: 384e3, maxDpbMbs: 2376, level: 12 },
    // Level 1.2
    { maxMacroblocks: 396, maxBitrate: 768e3, maxDpbMbs: 2376, level: 13 },
    // Level 1.3
    { maxMacroblocks: 396, maxBitrate: 2e6, maxDpbMbs: 2376, level: 20 },
    // Level 2
    { maxMacroblocks: 792, maxBitrate: 4e6, maxDpbMbs: 4752, level: 21 },
    // Level 2.1
    { maxMacroblocks: 1620, maxBitrate: 4e6, maxDpbMbs: 8100, level: 22 },
    // Level 2.2
    { maxMacroblocks: 1620, maxBitrate: 1e7, maxDpbMbs: 8100, level: 30 },
    // Level 3
    { maxMacroblocks: 3600, maxBitrate: 14e6, maxDpbMbs: 18e3, level: 31 },
    // Level 3.1
    { maxMacroblocks: 5120, maxBitrate: 2e7, maxDpbMbs: 20480, level: 32 },
    // Level 3.2
    { maxMacroblocks: 8192, maxBitrate: 2e7, maxDpbMbs: 32768, level: 40 },
    // Level 4
    { maxMacroblocks: 8192, maxBitrate: 5e7, maxDpbMbs: 32768, level: 41 },
    // Level 4.1
    { maxMacroblocks: 8704, maxBitrate: 5e7, maxDpbMbs: 34816, level: 42 },
    // Level 4.2
    { maxMacroblocks: 22080, maxBitrate: 135e6, maxDpbMbs: 110400, level: 50 },
    // Level 5
    { maxMacroblocks: 36864, maxBitrate: 24e7, maxDpbMbs: 184320, level: 51 },
    // Level 5.1
    { maxMacroblocks: 36864, maxBitrate: 24e7, maxDpbMbs: 184320, level: 52 },
    // Level 5.2
    { maxMacroblocks: 139264, maxBitrate: 24e7, maxDpbMbs: 696320, level: 60 },
    // Level 6
    { maxMacroblocks: 139264, maxBitrate: 48e7, maxDpbMbs: 696320, level: 61 },
    // Level 6.1
    { maxMacroblocks: 139264, maxBitrate: 8e8, maxDpbMbs: 696320, level: 62 }
    // Level 6.2
  ];
  var VP9_LEVEL_TABLE = [
    { maxPictureSize: 36864, maxBitrate: 2e5, level: 10 },
    // Level 1
    { maxPictureSize: 73728, maxBitrate: 8e5, level: 11 },
    // Level 1.1
    { maxPictureSize: 122880, maxBitrate: 18e5, level: 20 },
    // Level 2
    { maxPictureSize: 245760, maxBitrate: 36e5, level: 21 },
    // Level 2.1
    { maxPictureSize: 552960, maxBitrate: 72e5, level: 30 },
    // Level 3
    { maxPictureSize: 983040, maxBitrate: 12e6, level: 31 },
    // Level 3.1
    { maxPictureSize: 2228224, maxBitrate: 18e6, level: 40 },
    // Level 4
    { maxPictureSize: 2228224, maxBitrate: 3e7, level: 41 },
    // Level 4.1
    { maxPictureSize: 8912896, maxBitrate: 6e7, level: 50 },
    // Level 5
    { maxPictureSize: 8912896, maxBitrate: 12e7, level: 51 },
    // Level 5.1
    { maxPictureSize: 8912896, maxBitrate: 18e7, level: 52 },
    // Level 5.2
    { maxPictureSize: 35651584, maxBitrate: 18e7, level: 60 },
    // Level 6
    { maxPictureSize: 35651584, maxBitrate: 24e7, level: 61 },
    // Level 6.1
    { maxPictureSize: 35651584, maxBitrate: 48e7, level: 62 }
    // Level 6.2
  ];
  var AV1_LEVEL_TABLE = [
    // Level 2.0 (Main Tier)
    { maxPictureSize: 147456, maxHSize: 2048, maxVSize: 1152, maxBitrate: 15e5, tier: "M", level: 0 },
    // Level 2.1 (Main Tier)
    { maxPictureSize: 278784, maxHSize: 2816, maxVSize: 1584, maxBitrate: 3e6, tier: "M", level: 1 },
    // Level 3.0 (Main Tier)
    { maxPictureSize: 665856, maxHSize: 4352, maxVSize: 2448, maxBitrate: 6e6, tier: "M", level: 4 },
    // Level 3.1 (Main Tier)
    { maxPictureSize: 1065024, maxHSize: 5504, maxVSize: 3096, maxBitrate: 1e7, tier: "M", level: 5 },
    // Level 4.0 (Main Tier)
    { maxPictureSize: 2359296, maxHSize: 6144, maxVSize: 3456, maxBitrate: 12e6, tier: "M", level: 8 },
    // Level 4.0 (High Tier)
    { maxPictureSize: 2359296, maxHSize: 6144, maxVSize: 3456, maxBitrate: 3e7, tier: "H", level: 8 },
    // Level 4.1 (Main Tier)
    { maxPictureSize: 2359296, maxHSize: 6144, maxVSize: 3456, maxBitrate: 2e7, tier: "M", level: 9 },
    // Level 4.1 (High Tier)
    { maxPictureSize: 2359296, maxHSize: 6144, maxVSize: 3456, maxBitrate: 5e7, tier: "H", level: 9 },
    // Level 5.0 (Main Tier)
    { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 3e7, tier: "M", level: 12 },
    // Level 5.0 (High Tier)
    { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 1e8, tier: "H", level: 12 },
    // Level 5.1 (Main Tier)
    { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 4e7, tier: "M", level: 13 },
    // Level 5.1 (High Tier)
    { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 16e7, tier: "H", level: 13 },
    // Level 5.2 (Main Tier)
    { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 6e7, tier: "M", level: 14 },
    // Level 5.2 (High Tier)
    { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 24e7, tier: "H", level: 14 },
    // Level 5.3 (Main Tier)
    { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 6e7, tier: "M", level: 15 },
    // Level 5.3 (High Tier)
    { maxPictureSize: 8912896, maxHSize: 8192, maxVSize: 4352, maxBitrate: 24e7, tier: "H", level: 15 },
    // Level 6.0 (Main Tier)
    { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 6e7, tier: "M", level: 16 },
    // Level 6.0 (High Tier)
    { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 24e7, tier: "H", level: 16 },
    // Level 6.1 (Main Tier)
    { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 1e8, tier: "M", level: 17 },
    // Level 6.1 (High Tier)
    { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 48e7, tier: "H", level: 17 },
    // Level 6.2 (Main Tier)
    { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 16e7, tier: "M", level: 18 },
    // Level 6.2 (High Tier)
    { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 8e8, tier: "H", level: 18 },
    // Level 6.3 (Main Tier)
    { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 16e7, tier: "M", level: 19 },
    // Level 6.3 (High Tier)
    { maxPictureSize: 35651584, maxHSize: 16384, maxVSize: 8704, maxBitrate: 8e8, tier: "H", level: 19 }
  ];
  var VP9_DEFAULT_SUFFIX = ".01.01.01.01.00";
  var AV1_DEFAULT_SUFFIX = ".0.110.01.01.01.0";
  var PRORES_FOURCCS = [
    "ap4x",
    // ProRes 4444 XQ
    "ap4h",
    // ProRes 4444
    "apch",
    // ProRes 422 High Quality
    "apcn",
    // ProRes 422 Standard Definition
    "apcs",
    // ProRes 422 LT
    "apco"
    // ProRes 422 Proxy
  ];
  var DTS_FOURCCS = [
    "dtsc",
    // DTS core
    "dtsh",
    // DTS-HD, core plus extension substreams
    "dtsl",
    // DTS-HD Lossless, no core
    "dtse"
    // DTS Express
  ];
  var generateVp9CodecConfigurationFromCodecString = (codecString) => {
    const parts = codecString.split(".");
    const profile = Number(parts[1]);
    const level = Number(parts[2]);
    const bitDepth = Number(parts[3]);
    const chromaSubsampling = parts[4] ? Number(parts[4]) : 1;
    return [
      1,
      1,
      profile,
      2,
      1,
      level,
      3,
      1,
      bitDepth,
      4,
      1,
      chromaSubsampling
    ];
  };
  var generateAv1CodecConfigurationFromCodecString = (codecString) => {
    const parts = codecString.split(".");
    const marker = 1;
    const version = 1;
    const firstByte = (marker << 7) + version;
    const profile = Number(parts[1]);
    const levelAndTier = parts[2];
    const level = Number(levelAndTier.slice(0, -1));
    const secondByte = (profile << 5) + level;
    const tier = levelAndTier.slice(-1) === "H" ? 1 : 0;
    const bitDepth = Number(parts[3]);
    const highBitDepth = bitDepth === 8 ? 0 : 1;
    const twelveBit = bitDepth === 12 ? 1 : 0;
    const monochrome = parts[4] ? Number(parts[4]) : 0;
    const chromaSubsamplingX = parts[5] ? Number(parts[5][0]) : 1;
    const chromaSubsamplingY = parts[5] ? Number(parts[5][1]) : 1;
    const chromaSamplePosition = parts[5] ? Number(parts[5][2]) : 0;
    const thirdByte = (tier << 7) + (highBitDepth << 6) + (twelveBit << 5) + (monochrome << 4) + (chromaSubsamplingX << 3) + (chromaSubsamplingY << 2) + chromaSamplePosition;
    const initialPresentationDelayPresent = 0;
    const fourthByte = initialPresentationDelayPresent;
    return [firstByte, secondByte, thirdByte, fourthByte];
  };
  var extractVideoCodecString = (trackInfo) => {
    const { codec, codecDescription, colorSpace, avcCodecInfo, hevcCodecInfo, vp9CodecInfo, av1CodecInfo, proresFormat } = trackInfo;
    if (codec === "avc") {
      assert(trackInfo.avcType !== null);
      if (avcCodecInfo) {
        const bytes = new Uint8Array([
          avcCodecInfo.avcProfileIndication,
          avcCodecInfo.profileCompatibility,
          avcCodecInfo.avcLevelIndication
        ]);
        return `avc${trackInfo.avcType}.${bytesToHexString(bytes)}`;
      }
      if (!codecDescription || codecDescription.byteLength < 4) {
        throw new TypeError("AVC decoder description is not provided or is not at least 4 bytes long.");
      }
      return `avc${trackInfo.avcType}.${bytesToHexString(codecDescription.subarray(1, 4))}`;
    } else if (codec === "hevc") {
      assert(trackInfo.hevcType !== null);
      let generalProfileSpace;
      let generalProfileIdc;
      let compatibilityFlags;
      let generalTierFlag;
      let generalLevelIdc;
      let constraintFlags;
      if (hevcCodecInfo) {
        generalProfileSpace = hevcCodecInfo.generalProfileSpace;
        generalProfileIdc = hevcCodecInfo.generalProfileIdc;
        compatibilityFlags = reverseBitsU32(hevcCodecInfo.generalProfileCompatibilityFlags);
        generalTierFlag = hevcCodecInfo.generalTierFlag;
        generalLevelIdc = hevcCodecInfo.generalLevelIdc;
        constraintFlags = [...hevcCodecInfo.generalConstraintIndicatorFlags];
      } else {
        if (!codecDescription || codecDescription.byteLength < 23) {
          throw new TypeError("HEVC decoder description is not provided or is not at least 23 bytes long.");
        }
        const view = toDataView(codecDescription);
        const profileByte = view.getUint8(1);
        generalProfileSpace = profileByte >> 6 & 3;
        generalProfileIdc = profileByte & 31;
        compatibilityFlags = reverseBitsU32(view.getUint32(2));
        generalTierFlag = profileByte >> 5 & 1;
        generalLevelIdc = view.getUint8(12);
        constraintFlags = [];
        for (let i = 0; i < 6; i++) {
          constraintFlags.push(view.getUint8(6 + i));
        }
      }
      let codecString = `${trackInfo.hevcType}.`;
      codecString += ["", "A", "B", "C"][generalProfileSpace] + generalProfileIdc;
      codecString += ".";
      codecString += compatibilityFlags.toString(16).toUpperCase();
      codecString += ".";
      codecString += generalTierFlag === 0 ? "L" : "H";
      codecString += generalLevelIdc;
      while (constraintFlags.length > 0 && constraintFlags[constraintFlags.length - 1] === 0) {
        constraintFlags.pop();
      }
      if (constraintFlags.length > 0) {
        codecString += ".";
        codecString += constraintFlags.map((x) => x.toString(16).toUpperCase()).join(".");
      }
      return codecString;
    } else if (codec === "vp8") {
      return "vp8";
    } else if (codec === "vp9") {
      const pictureSize = trackInfo.width * trackInfo.height;
      let levelFromSize = last(VP9_LEVEL_TABLE).level;
      for (const entry of VP9_LEVEL_TABLE) {
        if (pictureSize <= entry.maxPictureSize) {
          levelFromSize = entry.level;
          break;
        }
      }
      if (!vp9CodecInfo) {
        return `vp09.00.${levelFromSize.toString().padStart(2, "0")}.08`;
      }
      const profile = vp9CodecInfo.profile.toString().padStart(2, "0");
      const level = (vp9CodecInfo.level === 0 ? levelFromSize : vp9CodecInfo.level).toString().padStart(2, "0");
      const bitDepth = vp9CodecInfo.bitDepth.toString().padStart(2, "0");
      const chromaSubsampling = vp9CodecInfo.chromaSubsampling.toString().padStart(2, "0");
      const colourPrimaries = vp9CodecInfo.colourPrimaries.toString().padStart(2, "0");
      const transferCharacteristics = vp9CodecInfo.transferCharacteristics.toString().padStart(2, "0");
      const matrixCoefficients = vp9CodecInfo.matrixCoefficients.toString().padStart(2, "0");
      const videoFullRangeFlag = vp9CodecInfo.videoFullRangeFlag.toString().padStart(2, "0");
      let string = `vp09.${profile}.${level}.${bitDepth}.${chromaSubsampling}`;
      string += `.${colourPrimaries}.${transferCharacteristics}.${matrixCoefficients}.${videoFullRangeFlag}`;
      if (string.endsWith(VP9_DEFAULT_SUFFIX)) {
        string = string.slice(0, -VP9_DEFAULT_SUFFIX.length);
      }
      return string;
    } else if (codec === "av1") {
      if (!av1CodecInfo) {
        const pictureSize = trackInfo.width * trackInfo.height;
        let level2 = last(AV1_LEVEL_TABLE).level;
        for (const entry of AV1_LEVEL_TABLE) {
          if (pictureSize <= entry.maxPictureSize && trackInfo.width <= entry.maxHSize && trackInfo.height <= entry.maxVSize) {
            level2 = entry.level;
            break;
          }
        }
        return `av01.0.${level2.toString().padStart(2, "0")}M.08`;
      }
      const profile = av1CodecInfo.profile;
      const level = av1CodecInfo.level.toString().padStart(2, "0");
      const tier = av1CodecInfo.tier ? "H" : "M";
      const bitDepth = av1CodecInfo.bitDepth.toString().padStart(2, "0");
      const monochrome = av1CodecInfo.monochrome ? "1" : "0";
      const chromaSubsampling = 100 * av1CodecInfo.chromaSubsamplingX + 10 * av1CodecInfo.chromaSubsamplingY + 1 * (av1CodecInfo.chromaSubsamplingX && av1CodecInfo.chromaSubsamplingY ? av1CodecInfo.chromaSamplePosition : 0);
      let colorPrimaries;
      let transferCharacteristics;
      let matrixCoefficients;
      let videoFullRangeFlag;
      if (av1CodecInfoHasColorInfo(av1CodecInfo)) {
        colorPrimaries = av1CodecInfo.colourPrimaries;
        transferCharacteristics = av1CodecInfo.transferCharacteristics;
        matrixCoefficients = av1CodecInfo.matrixCoefficients;
        videoFullRangeFlag = av1CodecInfo.videoFullRangeFlag;
      } else {
        colorPrimaries = colorSpace?.primaries ? COLOR_PRIMARIES_MAP[colorSpace.primaries] : 1;
        transferCharacteristics = colorSpace?.transfer ? TRANSFER_CHARACTERISTICS_MAP[colorSpace.transfer] : 1;
        matrixCoefficients = colorSpace?.matrix ? MATRIX_COEFFICIENTS_MAP[colorSpace.matrix] : 1;
        videoFullRangeFlag = colorSpace?.fullRange ? 1 : 0;
      }
      let string = `av01.${profile}.${level}${tier}.${bitDepth}`;
      string += `.${monochrome}.${chromaSubsampling.toString().padStart(3, "0")}`;
      string += `.${colorPrimaries.toString().padStart(2, "0")}`;
      string += `.${transferCharacteristics.toString().padStart(2, "0")}`;
      string += `.${matrixCoefficients.toString().padStart(2, "0")}`;
      string += `.${videoFullRangeFlag}`;
      if (string.endsWith(AV1_DEFAULT_SUFFIX)) {
        string = string.slice(0, -AV1_DEFAULT_SUFFIX.length);
      }
      return string;
    } else if (codec === "prores") {
      return proresFormat ?? "apch";
    } else if (codec !== null) {
      assertNever(codec);
    }
    throw new TypeError(`Unhandled codec '${codec}'.`);
  };
  var extractColorSpace = (info) => {
    switch (info.codec) {
      case "avc":
        {
          let spsData = info.avcCodecInfo?.sequenceParameterSets[0];
          if (!spsData && info.codecDescription) {
            spsData = deserializeAvcDecoderConfigurationRecord(info.codecDescription)?.sequenceParameterSets[0];
          }
          if (spsData) {
            const spsInfo = parseAvcSps(spsData);
            if (spsInfo) {
              return {
                primaries: COLOR_PRIMARIES_MAP_INVERSE[spsInfo.colourPrimaries],
                transfer: TRANSFER_CHARACTERISTICS_MAP_INVERSE[spsInfo.transferCharacteristics],
                matrix: MATRIX_COEFFICIENTS_MAP_INVERSE[spsInfo.matrixCoefficients],
                fullRange: !!spsInfo.fullRangeFlag
              };
            }
          }
        }
        ;
        break;
      case "hevc":
        {
          let spsData = info.hevcCodecInfo?.arrays.find((x) => x.nalUnitType === HevcNalUnitType.SPS_NUT)?.nalUnits[0];
          if (!spsData && info.codecDescription) {
            spsData = deserializeHevcDecoderConfigurationRecord(info.codecDescription)?.arrays.find((x) => x.nalUnitType === HevcNalUnitType.SPS_NUT)?.nalUnits[0];
          }
          if (spsData) {
            const spsInfo = parseHevcSps(spsData);
            if (spsInfo) {
              return {
                primaries: COLOR_PRIMARIES_MAP_INVERSE[spsInfo.colourPrimaries],
                transfer: TRANSFER_CHARACTERISTICS_MAP_INVERSE[spsInfo.transferCharacteristics],
                matrix: MATRIX_COEFFICIENTS_MAP_INVERSE[spsInfo.matrixCoefficients],
                fullRange: !!spsInfo.fullRangeFlag
              };
            }
          }
        }
        ;
        break;
      case "vp8":
        {
        }
        ;
        break;
      case "vp9":
        {
          if (info.vp9CodecInfo) {
            return {
              primaries: COLOR_PRIMARIES_MAP_INVERSE[info.vp9CodecInfo.colourPrimaries],
              transfer: TRANSFER_CHARACTERISTICS_MAP_INVERSE[info.vp9CodecInfo.transferCharacteristics],
              matrix: MATRIX_COEFFICIENTS_MAP_INVERSE[info.vp9CodecInfo.matrixCoefficients],
              fullRange: !!info.vp9CodecInfo.videoFullRangeFlag
            };
          }
        }
        ;
        break;
      case "av1":
        {
          if (info.av1CodecInfo) {
            return {
              primaries: COLOR_PRIMARIES_MAP_INVERSE[info.av1CodecInfo.colourPrimaries],
              transfer: TRANSFER_CHARACTERISTICS_MAP_INVERSE[info.av1CodecInfo.transferCharacteristics],
              matrix: MATRIX_COEFFICIENTS_MAP_INVERSE[info.av1CodecInfo.matrixCoefficients],
              fullRange: !!info.av1CodecInfo.videoFullRangeFlag
            };
          }
        }
        ;
        break;
      case "prores":
        {
          if (info.proresCodecInfo) {
            return {
              primaries: COLOR_PRIMARIES_MAP_INVERSE[info.proresCodecInfo.colourPrimaries],
              transfer: TRANSFER_CHARACTERISTICS_MAP_INVERSE[info.proresCodecInfo.transferCharacteristics],
              matrix: info.proresCodecInfo.matrixCoefficients === 0 ? void 0 : MATRIX_COEFFICIENTS_MAP_INVERSE[info.proresCodecInfo.matrixCoefficients],
              fullRange: info.proresCodecInfo.fullRange
            };
          }
        }
        ;
        break;
    }
    return {
      primaries: void 0,
      transfer: void 0,
      matrix: void 0,
      fullRange: void 0
    };
  };
  var extractAudioCodecString = (trackInfo) => {
    const { codec, codecDescription, aacCodecInfo, dtsFormat } = trackInfo;
    if (codec === "aac") {
      if (!aacCodecInfo) {
        throw new TypeError("AAC codec info must be provided.");
      }
      if (aacCodecInfo.isMpeg2) {
        return "mp4a.67";
      } else {
        let objectType;
        if (aacCodecInfo.objectType !== null) {
          objectType = aacCodecInfo.objectType;
        } else {
          const audioSpecificConfig = parseAacAudioSpecificConfig(codecDescription);
          objectType = audioSpecificConfig.objectType;
        }
        return `mp4a.40.${objectType}`;
      }
    } else if (codec === "mp3") {
      return "mp3";
    } else if (codec === "opus") {
      return "opus";
    } else if (codec === "vorbis") {
      return "vorbis";
    } else if (codec === "flac") {
      return "flac";
    } else if (codec === "ac3") {
      return "ac-3";
    } else if (codec === "eac3") {
      return "ec-3";
    } else if (codec === "dts") {
      return dtsFormat ?? "dtsc";
    } else if (codec === "truehd") {
      return "mlpa";
    } else if (codec && PCM_AUDIO_CODECS.includes(codec)) {
      return codec;
    }
    throw new TypeError(`Unhandled codec '${codec}'.`);
  };
  var getAudioPreRollDuration = (codec, decoderConfig) => {
    switch (codec) {
      case "aac": {
        if (!decoderConfig.description) {
          return 1024 / decoderConfig.sampleRate;
        }
        const audioSpecificConfig = parseAacAudioSpecificConfig(toUint8Array(decoderConfig.description));
        if (audioSpecificConfig.coreSampleRate === null) {
          throw new Error("Invalid AAC sampling frequency index.");
        }
        const frameCount = audioSpecificConfig.sbrPresent ? 3 : 1;
        return frameCount * audioSpecificConfig.frameLength / audioSpecificConfig.coreSampleRate;
      }
      case "opus": {
        return OPUS_PRE_ROLL_DURATION;
      }
      case "mp3": {
        const { sampleRate, numberOfChannels } = decoderConfig;
        const isMpeg1 = sampleRate >= 32e3;
        const frameSamples = isMpeg1 ? 1152 : 576;
        const minBitrate = isMpeg1 ? 32e3 : 8e3;
        const maxMainDataBegin = isMpeg1 ? 511 : 255;
        const sideInfoSize = isMpeg1 ? numberOfChannels === 1 ? 17 : 32 : numberOfChannels === 1 ? 9 : 17;
        const minFrameSize = Math.floor(frameSamples / 8 * minBitrate / sampleRate);
        const minMainDataSize = minFrameSize - MP3_FRAME_HEADER_SIZE - sideInfoSize;
        const frameCount = 1 + Math.ceil(maxMainDataBegin / minMainDataSize);
        return frameCount * frameSamples / sampleRate;
      }
      case "vorbis": {
        assert(decoderConfig.description);
        const bytes = toUint8Array(decoderConfig.description);
        let pos = 1;
        let lacedLengthsLeft = 2;
        while (lacedLengthsLeft > 0) {
          if (bytes[pos++] < 255) {
            lacedLengthsLeft--;
          }
        }
        const blockSizeByte = bytes[pos + 28];
        const longBlockSize = 1 << (blockSizeByte >> 4);
        return longBlockSize / 2 / decoderConfig.sampleRate;
      }
      case "ac3":
      case "eac3": {
        return 256 / decoderConfig.sampleRate;
      }
      case "dts": {
        return 512 / decoderConfig.sampleRate;
      }
      case "flac":
      case "truehd":
      case "pcm-s16":
      case "pcm-s16be":
      case "pcm-s24":
      case "pcm-s24be":
      case "pcm-s32":
      case "pcm-s32be":
      case "pcm-f32":
      case "pcm-f32be":
      case "pcm-f64":
      case "pcm-f64be":
      case "pcm-u8":
      case "pcm-s8":
      case "ulaw":
      case "alaw": {
        return 0;
      }
      default: {
        assertNever(codec);
        assert(false);
      }
    }
  };
  var OPUS_SAMPLE_RATE = 48e3;
  var OPUS_PRE_ROLL_DURATION = 0.4;
  var PCM_CODEC_REGEX = /^pcm-([usf])(\d+)(be)?$/;
  var parsePcmCodec = (codec) => {
    assert(PCM_AUDIO_CODECS.includes(codec));
    if (codec === "ulaw") {
      return { dataType: "ulaw", sampleSize: 1, littleEndian: true, silentValue: 255 };
    } else if (codec === "alaw") {
      return { dataType: "alaw", sampleSize: 1, littleEndian: true, silentValue: 213 };
    }
    const match = PCM_CODEC_REGEX.exec(codec);
    assert(match);
    let dataType;
    if (match[1] === "u") {
      dataType = "unsigned";
    } else if (match[1] === "s") {
      dataType = "signed";
    } else {
      dataType = "float";
    }
    const sampleSize = Number(match[2]) / 8;
    const littleEndian = match[3] !== "be";
    const silentValue = codec === "pcm-u8" ? 2 ** 7 : 0;
    return { dataType, sampleSize, littleEndian, silentValue };
  };
  var inferCodecFromCodecString = (codecString) => {
    if (codecString.startsWith("avc1") || codecString.startsWith("avc3")) {
      return "avc";
    } else if (codecString.startsWith("hev1") || codecString.startsWith("hvc1")) {
      return "hevc";
    } else if (codecString === "vp8") {
      return "vp8";
    } else if (codecString.startsWith("vp09")) {
      return "vp9";
    } else if (codecString.startsWith("av01")) {
      return "av1";
    } else if (PRORES_FOURCCS.includes(codecString)) {
      return "prores";
    }
    if (codecString === "mp3" || codecString === "mp4a.69" || codecString === "mp4a.6B" || codecString === "mp4a.6b" || codecString === "mp4a.40.34") {
      return "mp3";
    } else if (codecString.startsWith("mp4a.40.") || codecString === "mp4a.67") {
      return "aac";
    } else if (codecString === "opus" || codecString === "Opus") {
      return "opus";
    } else if (codecString === "vorbis") {
      return "vorbis";
    } else if (codecString === "flac" || codecString === "fLaC") {
      return "flac";
    } else if (codecString === "ac-3" || codecString === "ac3") {
      return "ac3";
    } else if (codecString === "ec-3" || codecString === "eac3") {
      return "eac3";
    } else if (DTS_FOURCCS.includes(codecString)) {
      return "dts";
    } else if (codecString === "mlpa") {
      return "truehd";
    } else if (codecString === "ulaw") {
      return "ulaw";
    } else if (codecString === "alaw") {
      return "alaw";
    } else if (PCM_CODEC_REGEX.test(codecString)) {
      return codecString;
    }
    if (codecString === "webvtt") {
      return "webvtt";
    }
    return null;
  };
  var VALID_VIDEO_CODEC_STRING_PREFIXES = ["avc1", "avc3", "hev1", "hvc1", "vp8", "vp09", "av01", ...PRORES_FOURCCS];
  var AVC_CODEC_STRING_REGEX = /^(avc1|avc3)\.[0-9a-fA-F]{6}$/;
  var HEVC_CODEC_STRING_REGEX = /^(hev1|hvc1)\.(?:[ABC]?\d+)\.[0-9a-fA-F]{1,8}\.[LH]\d+(?:\.[0-9a-fA-F]{1,2}){0,6}$/;
  var VP9_CODEC_STRING_REGEX = /^vp09(?:\.\d{2}){3}(?:(?:\.\d{2}){5})?$/;
  var AV1_CODEC_STRING_REGEX = /^av01\.\d\.\d{2}[MH]\.\d{2}(?:\.\d\.\d{3}\.\d{2}\.\d{2}\.\d{2}\.\d)?$/;
  var validateVideoChunkMetadata = (metadata, trackCodec) => {
    if (!metadata) {
      throw new TypeError("Video chunk metadata must be provided.");
    }
    if (typeof metadata !== "object") {
      throw new TypeError("Video chunk metadata must be an object.");
    }
    if (!metadata.decoderConfig) {
      throw new TypeError("Video chunk metadata must include a decoder configuration.");
    }
    if (typeof metadata.decoderConfig !== "object") {
      throw new TypeError("Video chunk metadata decoder configuration must be an object.");
    }
    if (typeof metadata.decoderConfig.codec !== "string") {
      throw new TypeError("Video chunk metadata decoder configuration must specify a codec string.");
    }
    if (!VALID_VIDEO_CODEC_STRING_PREFIXES.some((prefix) => metadata.decoderConfig.codec.startsWith(prefix))) {
      throw new TypeError("Video chunk metadata decoder configuration codec string must be a valid video codec string as specified in the Mediabunny Codec Registry.");
    }
    if (!Number.isInteger(metadata.decoderConfig.codedWidth) || metadata.decoderConfig.codedWidth <= 0) {
      throw new TypeError("Video chunk metadata decoder configuration must specify a valid codedWidth (positive integer).");
    }
    if (!Number.isInteger(metadata.decoderConfig.codedHeight) || metadata.decoderConfig.codedHeight <= 0) {
      throw new TypeError("Video chunk metadata decoder configuration must specify a valid codedHeight (positive integer).");
    }
    if (metadata.decoderConfig.displayAspectWidth !== void 0 && (!Number.isInteger(metadata.decoderConfig.displayAspectWidth) || metadata.decoderConfig.displayAspectWidth <= 0)) {
      throw new TypeError("Video chunk metadata decoder configuration displayAspectWidth, when defined, must be a positive integer.");
    }
    if (metadata.decoderConfig.displayAspectHeight !== void 0 && (!Number.isInteger(metadata.decoderConfig.displayAspectHeight) || metadata.decoderConfig.displayAspectHeight <= 0)) {
      throw new TypeError("Video chunk metadata decoder configuration displayAspectHeight, when defined, must be a positive integer.");
    }
    if (metadata.decoderConfig.displayAspectWidth !== void 0 !== (metadata.decoderConfig.displayAspectHeight !== void 0)) {
      throw new TypeError("Video chunk metadata decoder configuration must specify both displayAspectWidth and displayAspectHeight, or neither.");
    }
    if (metadata.decoderConfig.description !== void 0) {
      if (!isAllowSharedBufferSource(metadata.decoderConfig.description)) {
        throw new TypeError("Video chunk metadata decoder configuration description, when defined, must be an ArrayBuffer or an ArrayBuffer view.");
      }
    }
    if (metadata.decoderConfig.colorSpace !== void 0) {
      const { colorSpace } = metadata.decoderConfig;
      if (typeof colorSpace !== "object") {
        throw new TypeError("Video chunk metadata decoder configuration colorSpace, when provided, must be an object.");
      }
      const primariesValues = Object.keys(COLOR_PRIMARIES_MAP);
      if (colorSpace.primaries != null && !primariesValues.includes(colorSpace.primaries)) {
        throw new TypeError(`Video chunk metadata decoder configuration colorSpace primaries, when defined, must be one of ${primariesValues.join(", ")}.`);
      }
      const transferValues = Object.keys(TRANSFER_CHARACTERISTICS_MAP);
      if (colorSpace.transfer != null && !transferValues.includes(colorSpace.transfer)) {
        throw new TypeError(`Video chunk metadata decoder configuration colorSpace transfer, when defined, must be one of ${transferValues.join(", ")}.`);
      }
      const matrixValues = Object.keys(MATRIX_COEFFICIENTS_MAP);
      if (colorSpace.matrix != null && !matrixValues.includes(colorSpace.matrix)) {
        throw new TypeError(`Video chunk metadata decoder configuration colorSpace matrix, when defined, must be one of ${matrixValues.join(", ")}.`);
      }
      if (colorSpace.fullRange != null && typeof colorSpace.fullRange !== "boolean") {
        throw new TypeError("Video chunk metadata decoder configuration colorSpace fullRange, when defined, must be a boolean.");
      }
    }
    if (metadata.decoderConfig.codec.startsWith("avc1") || metadata.decoderConfig.codec.startsWith("avc3")) {
      if (!AVC_CODEC_STRING_REGEX.test(metadata.decoderConfig.codec)) {
        throw new TypeError("Video chunk metadata decoder configuration codec string for AVC must be a valid AVC codec string as specified in Section 3.4 of RFC 6381.");
      }
    } else if (metadata.decoderConfig.codec.startsWith("hev1") || metadata.decoderConfig.codec.startsWith("hvc1")) {
      if (!HEVC_CODEC_STRING_REGEX.test(metadata.decoderConfig.codec)) {
        throw new TypeError("Video chunk metadata decoder configuration codec string for HEVC must be a valid HEVC codec string as specified in Section E.3 of ISO 14496-15.");
      }
    } else if (metadata.decoderConfig.codec.startsWith("vp8")) {
      if (metadata.decoderConfig.codec !== "vp8") {
        throw new TypeError('Video chunk metadata decoder configuration codec string for VP8 must be "vp8".');
      }
    } else if (metadata.decoderConfig.codec.startsWith("vp09")) {
      if (!VP9_CODEC_STRING_REGEX.test(metadata.decoderConfig.codec)) {
        throw new TypeError('Video chunk metadata decoder configuration codec string for VP9 must be a valid VP9 codec string as specified in Section "Codecs Parameter String" of https://www.webmproject.org/vp9/mp4/.');
      }
    } else if (metadata.decoderConfig.codec.startsWith("av01")) {
      if (!AV1_CODEC_STRING_REGEX.test(metadata.decoderConfig.codec)) {
        throw new TypeError('Video chunk metadata decoder configuration codec string for AV1 must be a valid AV1 codec string as specified in Section "Codecs Parameter String" of https://aomediacodec.github.io/av1-isobmff/.');
      }
    } else if (PRORES_FOURCCS.some((x) => metadata.decoderConfig.codec.startsWith(x))) {
      if (!PRORES_FOURCCS.some((x) => metadata.decoderConfig.codec === x)) {
        throw new TypeError(`Video chunk metadata decoder configuration codec string for ProRes must be one of the valid ProRes four-character codes: ${PRORES_FOURCCS.join(", ")}.`);
      }
    }
    if (trackCodec !== null && inferCodecFromCodecString(metadata.decoderConfig.codec) !== trackCodec) {
      throw new TypeError(`Video chunk metadata decoder configuration codec string '${metadata.decoderConfig.codec}' does not fit to the track codec '${trackCodec}'.`);
    }
  };
  var VALID_AUDIO_CODEC_STRING_PREFIXES = [
    "mp4a",
    "mp3",
    "opus",
    "vorbis",
    "flac",
    "ulaw",
    "alaw",
    "pcm",
    "ac-3",
    "ec-3",
    "dts",
    "mlpa"
  ];
  var validateAudioChunkMetadata = (metadata, trackCodec) => {
    if (!metadata) {
      throw new TypeError("Audio chunk metadata must be provided.");
    }
    if (typeof metadata !== "object") {
      throw new TypeError("Audio chunk metadata must be an object.");
    }
    if (!metadata.decoderConfig) {
      throw new TypeError("Audio chunk metadata must include a decoder configuration.");
    }
    if (typeof metadata.decoderConfig !== "object") {
      throw new TypeError("Audio chunk metadata decoder configuration must be an object.");
    }
    if (typeof metadata.decoderConfig.codec !== "string") {
      throw new TypeError("Audio chunk metadata decoder configuration must specify a codec string.");
    }
    if (!VALID_AUDIO_CODEC_STRING_PREFIXES.some((prefix) => metadata.decoderConfig.codec.startsWith(prefix))) {
      throw new TypeError("Audio chunk metadata decoder configuration codec string must be a valid audio codec string as specified in the Mediabunny Codec Registry.");
    }
    if (!Number.isInteger(metadata.decoderConfig.sampleRate) || metadata.decoderConfig.sampleRate <= 0) {
      throw new TypeError("Audio chunk metadata decoder configuration must specify a valid sampleRate (positive integer).");
    }
    if (!Number.isInteger(metadata.decoderConfig.numberOfChannels) || metadata.decoderConfig.numberOfChannels <= 0) {
      throw new TypeError("Audio chunk metadata decoder configuration must specify a valid numberOfChannels (positive integer).");
    }
    if (metadata.decoderConfig.description !== void 0) {
      if (!isAllowSharedBufferSource(metadata.decoderConfig.description)) {
        throw new TypeError("Audio chunk metadata decoder configuration description, when defined, must be an ArrayBuffer or an ArrayBuffer view.");
      }
    }
    if (metadata.decoderConfig.codec.startsWith("mp4a") && metadata.decoderConfig.codec !== "mp4a.69" && metadata.decoderConfig.codec !== "mp4a.6B" && metadata.decoderConfig.codec !== "mp4a.6b") {
      const validStrings = [
        "mp4a.40.2",
        "mp4a.40.02",
        "mp4a.40.5",
        "mp4a.40.05",
        "mp4a.40.29",
        "mp4a.40.42",
        "mp4a.67"
      ];
      if (!validStrings.includes(metadata.decoderConfig.codec)) {
        throw new TypeError("Audio chunk metadata decoder configuration codec string for AAC must be a valid AAC codec string as specified in https://www.w3.org/TR/webcodecs-aac-codec-registration/.");
      }
    } else if (metadata.decoderConfig.codec.startsWith("mp3") || metadata.decoderConfig.codec.startsWith("mp4a")) {
      if (metadata.decoderConfig.codec !== "mp3" && metadata.decoderConfig.codec !== "mp4a.69" && metadata.decoderConfig.codec !== "mp4a.6B" && metadata.decoderConfig.codec !== "mp4a.6b") {
        throw new TypeError('Audio chunk metadata decoder configuration codec string for MP3 must be "mp3", "mp4a.69" or "mp4a.6B".');
      }
    } else if (metadata.decoderConfig.codec.startsWith("opus")) {
      if (metadata.decoderConfig.codec !== "opus") {
        throw new TypeError('Audio chunk metadata decoder configuration codec string for Opus must be "opus".');
      }
      if (metadata.decoderConfig.description && metadata.decoderConfig.description.byteLength < 18) {
        throw new TypeError("Audio chunk metadata decoder configuration description, when specified, is expected to be an Identification Header as specified in Section 5.1 of RFC 7845.");
      }
    } else if (metadata.decoderConfig.codec.startsWith("vorbis")) {
      if (metadata.decoderConfig.codec !== "vorbis") {
        throw new TypeError('Audio chunk metadata decoder configuration codec string for Vorbis must be "vorbis".');
      }
      if (!metadata.decoderConfig.description) {
        throw new TypeError("Audio chunk metadata decoder configuration for Vorbis must include a description, which is expected to adhere to the format described in https://www.w3.org/TR/webcodecs-vorbis-codec-registration/.");
      }
    } else if (metadata.decoderConfig.codec.startsWith("flac")) {
      if (metadata.decoderConfig.codec !== "flac") {
        throw new TypeError('Audio chunk metadata decoder configuration codec string for FLAC must be "flac".');
      }
      const minDescriptionSize = 4 + 4 + 34;
      if (!metadata.decoderConfig.description || metadata.decoderConfig.description.byteLength < minDescriptionSize) {
        throw new TypeError("Audio chunk metadata decoder configuration for FLAC must include a description, which is expected to adhere to the format described in https://www.w3.org/TR/webcodecs-flac-codec-registration/.");
      }
    } else if (metadata.decoderConfig.codec.startsWith("ac-3") || metadata.decoderConfig.codec.startsWith("ac3")) {
      if (metadata.decoderConfig.codec !== "ac-3") {
        throw new TypeError('Audio chunk metadata decoder configuration codec string for AC-3 must be "ac-3".');
      }
    } else if (metadata.decoderConfig.codec.startsWith("ec-3") || metadata.decoderConfig.codec.startsWith("eac3")) {
      if (metadata.decoderConfig.codec !== "ec-3") {
        throw new TypeError('Audio chunk metadata decoder configuration codec string for EC-3 must be "ec-3".');
      }
    } else if (metadata.decoderConfig.codec.startsWith("dts")) {
      if (!DTS_FOURCCS.includes(metadata.decoderConfig.codec)) {
        throw new TypeError(`Audio chunk metadata decoder configuration codec string for DTS must be one of the following four-character codes: ${DTS_FOURCCS.join(", ")}.`);
      }
    } else if (metadata.decoderConfig.codec.startsWith("mlpa")) {
      if (metadata.decoderConfig.codec !== "mlpa") {
        throw new TypeError('Audio chunk metadata decoder configuration codec string for TrueHD must be "mlpa".');
      }
    } else if (metadata.decoderConfig.codec.startsWith("pcm") || metadata.decoderConfig.codec.startsWith("ulaw") || metadata.decoderConfig.codec.startsWith("alaw")) {
      if (!PCM_AUDIO_CODECS.includes(metadata.decoderConfig.codec)) {
        throw new TypeError(`Audio chunk metadata decoder configuration codec string for PCM must be one of the supported PCM codecs (${PCM_AUDIO_CODECS.join(", ")}).`);
      }
    }
    if (trackCodec !== null && inferCodecFromCodecString(metadata.decoderConfig.codec) !== trackCodec) {
      throw new TypeError(`Audio chunk metadata decoder configuration codec string '${metadata.decoderConfig.codec}' does not fit to the track codec '${trackCodec}'.`);
    }
  };
  var validateSubtitleMetadata = (metadata) => {
    if (!metadata) {
      throw new TypeError("Subtitle metadata must be provided.");
    }
    if (typeof metadata !== "object") {
      throw new TypeError("Subtitle metadata must be an object.");
    }
    if (!metadata.config) {
      throw new TypeError("Subtitle metadata must include a config object.");
    }
    if (typeof metadata.config !== "object") {
      throw new TypeError("Subtitle metadata config must be an object.");
    }
    if (typeof metadata.config.description !== "string") {
      throw new TypeError("Subtitle metadata config description must be a string.");
    }
  };

  // node_modules/mediabunny/dist/modules/src/muxer.js
  var Muxer = class {
    constructor(output) {
      this.mutex = new AsyncMutex();
      this.trackPacketOrderValidators = /* @__PURE__ */ new WeakMap();
      this.output = output;
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    async onTrackClose(track) {
    }
    validateTimestamp(track, timestampInSeconds, isKeyPacket) {
      let validator = this.trackPacketOrderValidators.get(track);
      if (!validator) {
        validator = new PacketOrderValidator();
        this.trackPacketOrderValidators.set(track, validator);
      }
      const type = isKeyPacket ? "key" : "delta";
      if (validator.digest(timestampInSeconds, type)) {
        return;
      }
      if (validator.maxTimestamp === null) {
        throw new Error("First packet must be a key packet.");
      }
      const largestTimestamp = type === "key" ? validator.maxTimestamp : validator.maxTimestampBeforeLastKeyPacket;
      throw new Error(`Timestamps cannot be smaller than the largest timestamp of the previous GOP (a GOP begins with a key packet and ends right before the next key packet). Got ${timestampInSeconds}s, but largest timestamp is ${largestTimestamp}s.`);
    }
  };
  var PacketOrderValidator = class {
    constructor() {
      this.maxTimestamp = null;
      this.maxTimestampBeforeLastKeyPacket = null;
    }
    check(timestamp, type) {
      if (this.maxTimestamp === null) {
        return type === "key";
      }
      const maxTimestampOfPreviousGop = type === "key" ? this.maxTimestamp : this.maxTimestampBeforeLastKeyPacket;
      return maxTimestampOfPreviousGop === null || timestamp >= maxTimestampOfPreviousGop;
    }
    digest(timestamp, type) {
      if (!this.check(timestamp, type)) {
        return false;
      }
      if (type === "key") {
        this.maxTimestampBeforeLastKeyPacket = this.maxTimestamp;
      }
      this.maxTimestamp = Math.max(this.maxTimestamp ?? -Infinity, timestamp);
      return true;
    }
  };

  // node_modules/mediabunny/dist/modules/src/writer.js
  var Writer = class {
    constructor(target, isMonotonic) {
      this.finalized = false;
      this.started = false;
      this.pos = 0;
      this.trackedWrites = null;
      this.trackedStart = -1;
      this.trackedEnd = -1;
      if (target._writerAcquired) {
        throw new Error("Can't have multiple Writers for the same Target.");
      }
      if (target._closed) {
        throw new Error("Can't create a Writer for a Target that has already been closed.");
      }
      this.target = target;
      target._setMonotonicity(isMonotonic);
      target._writerAcquired = true;
    }
    start() {
      assert(!this.started);
      this.target._start();
      this.started = true;
    }
    /** Writes the given data to the target, at the current position. */
    write(data) {
      assert(this.started && !this.finalized);
      this.maybeTrackWrites(data);
      this.target._write(data, this.pos);
      this.pos += data.byteLength;
    }
    /** Sets the current position for future writes to a new one. */
    seek(newPos) {
      this.pos = newPos;
    }
    /** Returns the current position. */
    getPos() {
      return this.pos;
    }
    /** Signals to the writer that it may be time to flush. */
    async flush() {
      assert(this.started && !this.finalized);
      return this.target._flush();
    }
    /** Called after muxing has finished. */
    async finalize() {
      assert(this.started && !this.finalized);
      await this.target._finalize();
      this.finalized = true;
    }
    maybeTrackWrites(data) {
      if (!this.trackedWrites) {
        return;
      }
      let pos = this.getPos();
      if (pos < this.trackedStart) {
        if (pos + data.byteLength <= this.trackedStart) {
          return;
        }
        data = data.subarray(this.trackedStart - pos);
        pos = this.trackedStart;
      }
      const neededSize = pos + data.byteLength - this.trackedStart;
      let newLength = this.trackedWrites.byteLength;
      while (newLength < neededSize) {
        newLength *= 2;
      }
      if (newLength !== this.trackedWrites.byteLength) {
        const copy = new Uint8Array(newLength);
        copy.set(this.trackedWrites, 0);
        this.trackedWrites = copy;
      }
      this.trackedWrites.set(data, pos - this.trackedStart);
      this.trackedEnd = Math.max(this.trackedEnd, pos + data.byteLength);
    }
    startTrackingWrites() {
      this.trackedWrites = new Uint8Array(2 ** 10);
      this.trackedStart = this.getPos();
      this.trackedEnd = this.trackedStart;
    }
    stopTrackingWrites() {
      if (!this.trackedWrites) {
        throw new Error("Internal error: Can't get tracked writes since nothing was tracked.");
      }
      const slice = this.trackedWrites.subarray(0, this.trackedEnd - this.trackedStart);
      const result = {
        data: slice,
        start: this.trackedStart,
        end: this.trackedEnd
      };
      this.trackedWrites = null;
      return result;
    }
  };

  // node_modules/mediabunny/dist/modules/src/target.js
  var Target = class extends EventEmitter {
    constructor() {
      super(...arguments);
      this._writerAcquired = false;
      this._closed = false;
      this._monotonicity = null;
      this.onwrite = null;
    }
    /** @internal */
    _close() {
      this._closed = true;
      return this._release();
    }
    /** @internal */
    _setMonotonicity(monotonicity) {
      if (this._monotonicity !== false) {
        this._monotonicity = monotonicity;
      } else {
      }
    }
    /** @internal */
    _dispatchWrite(start, end) {
      this.onwrite?.(start, end);
      this._emit("write", { start, end });
    }
    /**
     * Returns a new {@link RangedTarget} that writes data to this target using the given offset.
     *
     * Useful for writing a file into a section of a larger file.
     */
    slice(offset) {
      if (!Number.isInteger(offset) || offset < 0) {
        throw new TypeError("offset must be a non-negative integer.");
      }
      return new RangedTarget(this, offset);
    }
  };
  var ARRAY_BUFFER_INITIAL_SIZE = 2 ** 16;
  var ARRAY_BUFFER_MAX_SIZE = 2 ** 32;
  var BufferTarget = class extends Target {
    /** Creates a new {@link BufferTarget}. The buffer holding the data will be created and managed internally. */
    constructor(options = {}) {
      super();
      this.buffer = null;
      this._maxPos = 0;
      if (!options || typeof options !== "object") {
        throw new TypeError("BufferTarget options, when provided, must be an object.");
      }
      if (options.onFinalize !== void 0 && typeof options.onFinalize !== "function") {
        throw new TypeError("options.onFinalize, when provided, must be a function.");
      }
      this._options = options;
      this._supportsResize = "resize" in new ArrayBuffer(0);
      if (this._supportsResize) {
        try {
          this._buffer = new ArrayBuffer(ARRAY_BUFFER_INITIAL_SIZE, { maxByteLength: ARRAY_BUFFER_MAX_SIZE });
        } catch {
          this._buffer = new ArrayBuffer(ARRAY_BUFFER_INITIAL_SIZE);
          this._supportsResize = false;
        }
      } else {
        this._buffer = new ArrayBuffer(ARRAY_BUFFER_INITIAL_SIZE);
      }
      this._bytes = new Uint8Array(this._buffer);
    }
    /** @internal */
    _ensureSize(size) {
      assert(this._buffer);
      assert(this._bytes);
      let newLength = this._buffer.byteLength;
      while (newLength < size)
        newLength *= 2;
      if (newLength === this._buffer.byteLength)
        return;
      if (newLength > ARRAY_BUFFER_MAX_SIZE) {
        throw new Error(`ArrayBuffer exceeded maximum size of ${ARRAY_BUFFER_MAX_SIZE} bytes. Please consider using another target.`);
      }
      if (this._supportsResize) {
        this._buffer.resize(newLength);
      } else {
        const newBuffer = new ArrayBuffer(newLength);
        const newBytes = new Uint8Array(newBuffer);
        newBytes.set(this._bytes, 0);
        this._buffer = newBuffer;
        this._bytes = newBytes;
      }
    }
    /** @internal */
    _start() {
    }
    /** @internal */
    _write(data, pos) {
      assert(this._bytes);
      this._ensureSize(pos + data.byteLength);
      this._bytes.set(data, pos);
      this._maxPos = Math.max(this._maxPos, pos + data.byteLength);
      this._dispatchWrite(pos, pos + data.byteLength);
    }
    /** @internal */
    async _flush() {
    }
    /** @internal */
    async _finalize() {
      assert(this._buffer);
      if ("transferToFixedLength" in this._buffer) {
        this.buffer = this._buffer.transferToFixedLength(this._maxPos);
      } else {
        this.buffer = this._buffer.slice(0, this._maxPos);
      }
      this._buffer = null;
      this._bytes = null;
      if (this._options.onFinalize) {
        await this._options.onFinalize(this.buffer);
      }
      this._emit("finalized");
    }
    /** @internal */
    async _release() {
    }
    /** @internal */
    _getSlice(start, end) {
      assert(this._bytes);
      return this._bytes.slice(start, end);
    }
  };
  var DEFAULT_CHUNK_SIZE = 2 ** 24;
  var RangedTarget = class extends Target {
    /** @internal */
    constructor(baseTarget, offset) {
      super();
      this._baseTarget = baseTarget;
      this._offset = offset;
    }
    /** @internal */
    _start() {
    }
    /** @internal */
    _write(data, pos) {
      this._baseTarget._write(data, this._offset + pos);
      this._dispatchWrite(pos, pos + data.byteLength);
    }
    /** @internal */
    _flush() {
      return this._baseTarget._flush();
    }
    /** @internal */
    async _finalize() {
      this._emit("finalized");
    }
    /** @internal */
    async _release() {
    }
    /** @internal */
    _setMonotonicity(monotonicity) {
      super._setMonotonicity(monotonicity);
      this._baseTarget._setMonotonicity(monotonicity);
    }
  };
  var PathedTarget = class {
    /** Creates a new {@link PathedTarget} from a root path and a callback. */
    constructor(rootPath, getTarget) {
      this.rootPath = rootPath;
      this.getTarget = getTarget;
      if (typeof rootPath !== "string") {
        throw new TypeError("rootPath must be a string.");
      }
      if (typeof getTarget !== "function") {
        throw new TypeError("getTarget must be a function.");
      }
    }
  };

  // node_modules/mediabunny/dist/modules/src/matroska/matroska-muxer.js
  var MIN_CLUSTER_TIMESTAMP_MS = -(2 ** 15);
  var MAX_CLUSTER_TIMESTAMP_MS = 2 ** 15 - 1;
  var SEGMENT_SIZE_BYTES = 6;
  var CLUSTER_SIZE_BYTES = 6;
  var TRACK_TYPE_MAP = {
    video: 1,
    audio: 2,
    subtitle: 17
  };
  var MatroskaMuxer = class extends Muxer {
    constructor(output, format) {
      super(output);
      this.trackDatas = [];
      this.closedTracks = /* @__PURE__ */ new Set();
      this.allTracksKnown = promiseWithResolvers();
      this.segment = null;
      this.segmentInfo = null;
      this.seekHead = null;
      this.tracksElement = null;
      this.tagsElement = null;
      this.attachmentsElement = null;
      this.segmentDuration = null;
      this.cues = null;
      this.currentClusterBlocks = [];
      this.currentClusterStartMsTimestamp = null;
      this.currentClusterMaxMsTimestamp = null;
      this.endTimestamp = -Infinity;
      this.warnedAboutTooNegativeTimestamp = false;
      this.format = format;
    }
    async start() {
      const release = await this.mutex.acquire();
      try {
        this.writer = await this.output._getRootWriter(!!this.format._options.appendOnly);
        this.ebmlWriter = new EBMLWriter(this.writer);
        this.writeEBMLHeader();
        this.createSegmentInfo();
        this.createCues();
        await this.writer.flush();
        for (const track of this.output.tracks) {
          if (track.isVideoTrack() && track.metadata.decoderConfig) {
            this.getVideoTrackData(track, track.metadata.primingPacket ?? null, { decoderConfig: track.metadata.decoderConfig });
          } else if (track.isAudioTrack() && track.metadata.decoderConfig) {
            this.getAudioTrackData(track, track.metadata.primingPacket ?? null, { decoderConfig: track.metadata.decoderConfig });
          }
        }
      } finally {
        release();
      }
    }
    writeEBMLHeader() {
      if (this.format._options.onEbmlHeader) {
        this.writer.startTrackingWrites();
      }
      const ebmlHeader = { id: EBMLId.EBML, data: [
        { id: EBMLId.EBMLVersion, data: 1 },
        { id: EBMLId.EBMLReadVersion, data: 1 },
        { id: EBMLId.EBMLMaxIDLength, data: 4 },
        { id: EBMLId.EBMLMaxSizeLength, data: 8 },
        { id: EBMLId.DocType, data: this.format instanceof WebMOutputFormat ? "webm" : "matroska" },
        { id: EBMLId.DocTypeVersion, data: 4 },
        { id: EBMLId.DocTypeReadVersion, data: 2 }
      ] };
      this.ebmlWriter.writeEBML(ebmlHeader);
      if (this.format._options.onEbmlHeader) {
        const { data, start } = this.writer.stopTrackingWrites();
        this.format._options.onEbmlHeader(data, start);
      }
    }
    /**
     * Creates a SeekHead element which is positioned near the start of the file and allows the media player to seek to
     * relevant sections more easily. Since we don't know the positions of those sections yet, we'll set them later.
     */
    maybeCreateSeekHead(writeOffsets) {
      if (this.format._options.appendOnly) {
        return;
      }
      const kaxCues = new Uint8Array([28, 83, 187, 107]);
      const kaxInfo = new Uint8Array([21, 73, 169, 102]);
      const kaxTracks = new Uint8Array([22, 84, 174, 107]);
      const kaxAttachments = new Uint8Array([25, 65, 164, 105]);
      const kaxTags = new Uint8Array([18, 84, 195, 103]);
      const seekHead = { id: EBMLId.SeekHead, data: [
        { id: EBMLId.Seek, data: [
          { id: EBMLId.SeekID, data: kaxInfo },
          {
            id: EBMLId.SeekPosition,
            size: 5,
            data: writeOffsets ? this.ebmlWriter.offsets.get(this.segmentInfo) - this.segmentDataOffset : 0
          }
        ] },
        { id: EBMLId.Seek, data: [
          { id: EBMLId.SeekID, data: kaxTracks },
          {
            id: EBMLId.SeekPosition,
            size: 5,
            data: writeOffsets ? this.ebmlWriter.offsets.get(this.tracksElement) - this.segmentDataOffset : 0
          }
        ] },
        this.attachmentsElement ? { id: EBMLId.Seek, data: [
          { id: EBMLId.SeekID, data: kaxAttachments },
          {
            id: EBMLId.SeekPosition,
            size: 5,
            data: writeOffsets ? this.ebmlWriter.offsets.get(this.attachmentsElement) - this.segmentDataOffset : 0
          }
        ] } : null,
        this.tagsElement ? { id: EBMLId.Seek, data: [
          { id: EBMLId.SeekID, data: kaxTags },
          {
            id: EBMLId.SeekPosition,
            size: 5,
            data: writeOffsets ? this.ebmlWriter.offsets.get(this.tagsElement) - this.segmentDataOffset : 0
          }
        ] } : null,
        { id: EBMLId.Seek, data: [
          { id: EBMLId.SeekID, data: kaxCues },
          {
            id: EBMLId.SeekPosition,
            size: 5,
            data: writeOffsets ? this.ebmlWriter.offsets.get(this.cues) - this.segmentDataOffset : 0
          }
        ] }
      ] };
      this.seekHead = seekHead;
    }
    createSegmentInfo() {
      const segmentDuration = { id: EBMLId.Duration, data: new EBMLFloat64(0) };
      this.segmentDuration = segmentDuration;
      const creationDate = this.output._metadataTags.creationTime === void 0 ? /* @__PURE__ */ new Date() : this.output._metadataTags.creationTime;
      let dateUtc = null;
      if (creationDate) {
        const nanoseconds = 1000000n * BigInt(creationDate.getTime() - EBML_DATE_EPOCH);
        if (BigInt.asIntN(64, nanoseconds) !== nanoseconds) {
          throw new Error("creationTime is out of the range representable by Matroska files.");
        }
        dateUtc = { id: EBMLId.DateUTC, size: 8, data: BigInt.asUintN(64, nanoseconds) };
      }
      const segmentInfo = { id: EBMLId.Info, data: [
        { id: EBMLId.TimestampScale, data: 1e6 },
        !this.format._options.appendOnly ? segmentDuration : null,
        dateUtc,
        { id: EBMLId.MuxingApp, data: VERSIONED_NAME },
        { id: EBMLId.WritingApp, data: VERSIONED_NAME }
      ] };
      this.segmentInfo = segmentInfo;
    }
    createTracks() {
      const tracksElement = { id: EBMLId.Tracks, data: [] };
      this.tracksElement = tracksElement;
      for (const trackData of this.trackDatas) {
        let codecId = CODEC_STRING_MAP[trackData.track.source._codec];
        assert(codecId);
        if (trackData.type === "audio" && trackData.track.source._codec === "dts") {
          if (trackData.info.decoderConfig.codec === "dtse") {
            codecId = "A_DTS/EXPRESS";
          } else if (trackData.info.decoderConfig.codec === "dtsl") {
            codecId = "A_DTS/LOSSLESS";
          }
        } else if (trackData.type === "subtitle" && this.format instanceof WebMOutputFormat) {
          codecId = "D_WEBVTT/SUBTITLES";
        }
        let seekPreRollNs = 0;
        if (trackData.type === "audio") {
          const preRollDuration = getAudioPreRollDuration(trackData.track.source._codec, trackData.info.decoderConfig);
          seekPreRollNs = Math.round(1e9 * preRollDuration);
        }
        tracksElement.data.push({ id: EBMLId.TrackEntry, data: [
          { id: EBMLId.TrackNumber, data: trackData.track.id },
          { id: EBMLId.TrackUID, data: trackData.track.id },
          { id: EBMLId.TrackType, data: TRACK_TYPE_MAP[trackData.type] },
          trackData.track.metadata.disposition?.default === false ? { id: EBMLId.FlagDefault, data: 0 } : null,
          trackData.track.metadata.disposition?.forced ? { id: EBMLId.FlagForced, data: 1 } : null,
          trackData.track.metadata.disposition?.hearingImpaired ? { id: EBMLId.FlagHearingImpaired, data: 1 } : null,
          trackData.track.metadata.disposition?.visuallyImpaired ? { id: EBMLId.FlagVisualImpaired, data: 1 } : null,
          trackData.track.metadata.disposition?.original ? { id: EBMLId.FlagOriginal, data: 1 } : null,
          trackData.track.metadata.disposition?.commentary ? { id: EBMLId.FlagCommentary, data: 1 } : null,
          { id: EBMLId.FlagLacing, data: 0 },
          trackData.type === "video" && trackData.info.alphaMode || trackData.type === "subtitle" && !(this.format instanceof WebMOutputFormat) ? { id: EBMLId.MaxBlockAdditionID, data: 1 } : null,
          { id: EBMLId.Language, data: trackData.track.metadata.languageCode ?? UNDETERMINED_LANGUAGE },
          { id: EBMLId.CodecID, data: codecId },
          trackData.codecPrivate ? { id: EBMLId.CodecPrivate, data: toUint8Array(trackData.codecPrivate) } : null,
          trackData.type === "audio" && trackData.info.codecDelay ? { id: EBMLId.CodecDelay, data: Math.round(1e9 * trackData.info.codecDelay) } : null,
          seekPreRollNs > 0 ? { id: EBMLId.SeekPreRoll, data: seekPreRollNs } : null,
          trackData.track.metadata.name !== void 0 ? { id: EBMLId.Name, data: new EBMLUnicodeString(trackData.track.metadata.name) } : null,
          trackData.type === "video" ? this.videoSpecificTrackInfo(trackData) : null,
          trackData.type === "audio" ? this.audioSpecificTrackInfo(trackData) : null,
          trackData.type === "subtitle" ? this.subtitleSpecificTrackInfo(trackData) : null
        ] });
      }
    }
    videoSpecificTrackInfo(trackData) {
      const { frameRate, transformationMatrix } = trackData.track.metadata;
      const elements = [
        frameRate ? {
          id: EBMLId.DefaultDuration,
          data: Math.round(1e9 / frameRate)
        } : null
      ];
      let rotation;
      let horizontalScale;
      let verticalScale;
      if (transformationMatrix) {
        rotation = extractRotationFromMatrix(transformationMatrix);
        const unrotated = multiplyMatrices(rotationMatrix(-rotation), transformationMatrix);
        horizontalScale = Math.sign(unrotated[0]);
        verticalScale = Math.sign(unrotated[4]);
        if (verticalScale === -1) {
          verticalScale = 1;
          horizontalScale = -horizontalScale;
          rotation = normalizeRotation(rotation + 180);
        }
      } else {
        rotation = trackData.track.metadata.rotation ?? 0;
        horizontalScale = trackData.track.metadata.flip ? -1 : 1;
        verticalScale = 1;
      }
      const roll = rotation ? normalizeRotation(horizontalScale === -1 ? rotation : -rotation) : 0;
      const yaw = Math.round(Math.acos(horizontalScale) * RAD_TO_DEG);
      const pitch = Math.round(Math.acos(verticalScale) * RAD_TO_DEG);
      const hasNonSquarePixelAspectRatio = !!trackData.info.aspectRatio && trackData.info.aspectRatio.num * trackData.info.height !== trackData.info.aspectRatio.den * trackData.info.width;
      const colorSpace = trackData.info.decoderConfig.colorSpace;
      const videoElement = { id: EBMLId.Video, data: [
        { id: EBMLId.PixelWidth, data: trackData.info.width },
        { id: EBMLId.PixelHeight, data: trackData.info.height },
        hasNonSquarePixelAspectRatio ? { id: EBMLId.DisplayWidth, data: trackData.info.aspectRatio.num } : null,
        hasNonSquarePixelAspectRatio ? { id: EBMLId.DisplayHeight, data: trackData.info.aspectRatio.den } : null,
        hasNonSquarePixelAspectRatio ? { id: EBMLId.DisplayUnit, data: 3 } : null,
        // 3 = display aspect ratio
        trackData.info.alphaMode ? { id: EBMLId.AlphaMode, data: 1 } : null,
        colorSpaceIsEmpty(colorSpace) ? null : {
          id: EBMLId.Colour,
          data: [
            {
              id: EBMLId.MatrixCoefficients,
              data: colorSpace?.matrix != null ? MATRIX_COEFFICIENTS_MAP[colorSpace.matrix] : 2
            },
            {
              id: EBMLId.TransferCharacteristics,
              data: colorSpace?.transfer != null ? TRANSFER_CHARACTERISTICS_MAP[colorSpace.transfer] : 2
            },
            {
              id: EBMLId.Primaries,
              data: colorSpace?.primaries != null ? COLOR_PRIMARIES_MAP[colorSpace.primaries] : 2
            },
            {
              id: EBMLId.Range,
              data: colorSpace?.fullRange != null ? colorSpace.fullRange ? 2 : 1 : 0
            }
          ]
        },
        roll || yaw || pitch ? {
          id: EBMLId.Projection,
          data: [
            {
              id: EBMLId.ProjectionType,
              data: 0
              // rectangular
            },
            yaw ? {
              id: EBMLId.ProjectionPoseYaw,
              data: new EBMLFloat32(yaw)
            } : null,
            pitch ? {
              id: EBMLId.ProjectionPosePitch,
              data: new EBMLFloat32(pitch)
            } : null,
            roll ? {
              id: EBMLId.ProjectionPoseRoll,
              data: new EBMLFloat32((roll + 180) % 360 - 180)
              // [0, 270] -> [-180, 90]
            } : null
          ]
        } : null
      ] };
      elements.push(videoElement);
      return elements;
    }
    audioSpecificTrackInfo(trackData) {
      const pcmInfo = PCM_AUDIO_CODECS.includes(trackData.track.source._codec) ? parsePcmCodec(trackData.track.source._codec) : null;
      let samplingFrequency = trackData.info.sampleRate;
      if (trackData.track.source._codec === "aac") {
        assert(trackData.codecPrivate);
        const config = parseAacAudioSpecificConfig(toUint8Array(trackData.codecPrivate));
        samplingFrequency = config.coreSampleRate ?? samplingFrequency;
      }
      return [
        { id: EBMLId.Audio, data: [
          { id: EBMLId.SamplingFrequency, data: new EBMLFloat32(samplingFrequency) },
          samplingFrequency !== trackData.info.sampleRate ? { id: EBMLId.OutputSamplingFrequency, data: new EBMLFloat32(trackData.info.sampleRate) } : null,
          { id: EBMLId.Channels, data: trackData.info.numberOfChannels },
          pcmInfo ? { id: EBMLId.BitDepth, data: 8 * pcmInfo.sampleSize } : null
        ] }
      ];
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    subtitleSpecificTrackInfo(trackData) {
      return [];
    }
    maybeCreateTags() {
      const simpleTags = [];
      const addSimpleTag = (key, value) => {
        simpleTags.push({ id: EBMLId.SimpleTag, data: [
          { id: EBMLId.TagName, data: new EBMLUnicodeString(key) },
          typeof value === "string" ? { id: EBMLId.TagString, data: new EBMLUnicodeString(value) } : { id: EBMLId.TagBinary, data: value }
        ] });
      };
      const metadataTags = this.output._metadataTags;
      const writtenTags = /* @__PURE__ */ new Set();
      for (const { key, value } of keyValueIterator(metadataTags)) {
        switch (key) {
          case "title":
            {
              addSimpleTag("TITLE", value);
              writtenTags.add("TITLE");
            }
            ;
            break;
          case "description":
            {
              addSimpleTag("DESCRIPTION", value);
              writtenTags.add("DESCRIPTION");
            }
            ;
            break;
          case "artist":
            {
              addSimpleTag("ARTIST", value);
              writtenTags.add("ARTIST");
            }
            ;
            break;
          case "album":
            {
              addSimpleTag("ALBUM", value);
              writtenTags.add("ALBUM");
            }
            ;
            break;
          case "albumArtist":
            {
              addSimpleTag("ALBUM_ARTIST", value);
              writtenTags.add("ALBUM_ARTIST");
            }
            ;
            break;
          case "genre":
            {
              addSimpleTag("GENRE", value);
              writtenTags.add("GENRE");
            }
            ;
            break;
          case "beatsPerMinute":
            {
              addSimpleTag("BPM", value.toString());
              writtenTags.add("BPM");
            }
            ;
            break;
          case "comment":
            {
              addSimpleTag("COMMENT", value);
              writtenTags.add("COMMENT");
            }
            ;
            break;
          case "lyrics":
            {
              addSimpleTag("LYRICS", value);
              writtenTags.add("LYRICS");
            }
            ;
            break;
          case "date":
            {
              addSimpleTag("DATE", value.toISOString().slice(0, 10));
              writtenTags.add("DATE");
            }
            ;
            break;
          case "trackNumber":
            {
              const string = metadataTags.tracksTotal !== void 0 ? `${value}/${metadataTags.tracksTotal}` : value.toString();
              addSimpleTag("PART_NUMBER", string);
              writtenTags.add("PART_NUMBER");
            }
            ;
            break;
          case "discNumber":
            {
              const string = metadataTags.discsTotal !== void 0 ? `${value}/${metadataTags.discsTotal}` : value.toString();
              addSimpleTag("DISC", string);
              writtenTags.add("DISC");
            }
            ;
            break;
          case "tracksTotal":
          case "discsTotal":
            {
            }
            ;
            break;
          case "images":
          case "raw":
          case "creationTime":
            {
            }
            ;
            break;
          default:
            assertNever(key);
        }
      }
      if (metadataTags.raw) {
        for (const key in metadataTags.raw) {
          const value = metadataTags.raw[key];
          if (value == null || writtenTags.has(key)) {
            continue;
          }
          if (typeof value === "string" || value instanceof Uint8Array) {
            addSimpleTag(key, value);
          }
        }
      }
      if (simpleTags.length === 0) {
        return;
      }
      this.tagsElement = {
        id: EBMLId.Tags,
        data: [{ id: EBMLId.Tag, data: [
          { id: EBMLId.Targets, data: [
            { id: EBMLId.TargetTypeValue, data: 50 },
            { id: EBMLId.TargetType, data: "MOVIE" }
          ] },
          ...simpleTags
        ] }]
      };
    }
    maybeCreateAttachments() {
      const metadataTags = this.output._metadataTags;
      const elements = [];
      const existingFileUids = /* @__PURE__ */ new Set();
      const images = metadataTags.images ?? [];
      for (const image of images) {
        let imageName = image.name;
        if (imageName === void 0) {
          const baseName = image.kind === "coverFront" ? "cover" : image.kind === "coverBack" ? "back" : "image";
          imageName = baseName + (imageMimeTypeToExtension(image.mimeType) ?? "");
        }
        let fileUid;
        while (true) {
          fileUid = 0n;
          for (let i = 0; i < 8; i++) {
            fileUid <<= 8n;
            fileUid |= BigInt(Math.floor(Math.random() * 256));
          }
          if (fileUid !== 0n && !existingFileUids.has(fileUid)) {
            break;
          }
        }
        existingFileUids.add(fileUid);
        elements.push({
          id: EBMLId.AttachedFile,
          data: [
            image.description !== void 0 ? { id: EBMLId.FileDescription, data: new EBMLUnicodeString(image.description) } : null,
            { id: EBMLId.FileName, data: new EBMLUnicodeString(imageName) },
            { id: EBMLId.FileMediaType, data: image.mimeType },
            { id: EBMLId.FileData, data: image.data },
            { id: EBMLId.FileUID, data: fileUid }
          ]
        });
      }
      for (const [key, value] of Object.entries(metadataTags.raw ?? {})) {
        if (!(value instanceof AttachedFile)) {
          continue;
        }
        const keyIsNumeric = /^\d+$/.test(key);
        if (!keyIsNumeric) {
          continue;
        }
        if (images.find((x) => x.mimeType === value.mimeType && uint8ArraysAreEqual(x.data, value.data))) {
          continue;
        }
        elements.push({
          id: EBMLId.AttachedFile,
          data: [
            value.description !== void 0 ? { id: EBMLId.FileDescription, data: new EBMLUnicodeString(value.description) } : null,
            { id: EBMLId.FileName, data: new EBMLUnicodeString(value.name ?? "") },
            { id: EBMLId.FileMediaType, data: value.mimeType ?? "" },
            { id: EBMLId.FileData, data: value.data },
            { id: EBMLId.FileUID, data: BigInt(key) }
          ]
        });
      }
      if (elements.length === 0) {
        return;
      }
      this.attachmentsElement = { id: EBMLId.Attachments, data: elements };
    }
    createSegment() {
      this.createTracks();
      this.maybeCreateTags();
      this.maybeCreateAttachments();
      this.maybeCreateSeekHead(false);
      const segment = {
        id: EBMLId.Segment,
        size: this.format._options.appendOnly ? -1 : SEGMENT_SIZE_BYTES,
        data: [
          this.seekHead,
          // null if append-only
          this.segmentInfo,
          this.tracksElement,
          // Matroska spec says put this at the end of the file, but I think placing it before the first cluster
          // makes more sense, and FFmpeg agrees (argumentum ad ffmpegum fallacy)
          this.attachmentsElement,
          this.tagsElement
        ]
      };
      this.segment = segment;
      if (this.format._options.onSegmentHeader) {
        this.writer.startTrackingWrites();
      }
      this.ebmlWriter.writeEBML(segment);
      if (this.format._options.onSegmentHeader) {
        const { data, start } = this.writer.stopTrackingWrites();
        this.format._options.onSegmentHeader(data, start);
      }
    }
    createCues() {
      this.cues = { id: EBMLId.Cues, data: [] };
    }
    get segmentDataOffset() {
      assert(this.segment);
      return this.ebmlWriter.dataOffsets.get(this.segment);
    }
    allTracksAreKnown() {
      for (const track of this.output.tracks) {
        if (!this.closedTracks.has(track) && !this.trackDatas.some((x) => x.track === track)) {
          return false;
        }
      }
      return true;
    }
    async getMimeType() {
      await this.allTracksKnown.promise;
      const codecStrings = this.trackDatas.map((trackData) => {
        if (trackData.type === "video") {
          return trackData.info.decoderConfig.codec;
        } else if (trackData.type === "audio") {
          return trackData.info.decoderConfig.codec;
        } else {
          const map = {
            webvtt: "wvtt"
          };
          return map[trackData.track.source._codec];
        }
      });
      return buildMatroskaMimeType({
        isWebM: this.format instanceof WebMOutputFormat,
        hasVideo: this.trackDatas.some((x) => x.type === "video"),
        hasAudio: this.trackDatas.some((x) => x.type === "audio"),
        codecStrings
      });
    }
    getVideoTrackData(track, packet, meta) {
      const existingTrackData = this.trackDatas.find((x) => x.track === track);
      if (existingTrackData) {
        return existingTrackData;
      }
      validateVideoChunkMetadata(meta, track.source._codec);
      assert(meta);
      assert(meta.decoderConfig);
      assert(meta.decoderConfig.codedWidth !== void 0);
      assert(meta.decoderConfig.codedHeight !== void 0);
      const displayAspectWidth = meta.decoderConfig.displayAspectWidth;
      const displayAspectHeight = meta.decoderConfig.displayAspectHeight;
      const aspectRatio = displayAspectWidth === void 0 || displayAspectHeight === void 0 ? null : simplifyRational({
        num: displayAspectWidth,
        den: displayAspectHeight
      });
      const newTrackData = {
        track,
        type: "video",
        info: {
          width: meta.decoderConfig.codedWidth,
          height: meta.decoderConfig.codedHeight,
          aspectRatio,
          decoderConfig: meta.decoderConfig,
          alphaMode: track.metadata.canBeTransparent || (packet ? !!packet.sideData.alpha : null)
        },
        chunkQueue: [],
        lastWrittenMsTimestamp: null,
        codecPrivate: meta.decoderConfig.description ?? null
      };
      if (track.source._codec === "vp9") {
        newTrackData.codecPrivate = new Uint8Array(generateVp9CodecConfigurationFromCodecString(newTrackData.info.decoderConfig.codec));
      } else if (track.source._codec === "av1") {
        newTrackData.codecPrivate = new Uint8Array(generateAv1CodecConfigurationFromCodecString(newTrackData.info.decoderConfig.codec));
      } else if (track.source._codec === "prores") {
        newTrackData.codecPrivate = textEncoder.encode(meta.decoderConfig.codec);
      }
      this.trackDatas.push(newTrackData);
      this.trackDatas.sort((a, b) => a.track.id - b.track.id);
      if (this.allTracksAreKnown()) {
        this.allTracksKnown.resolve();
      }
      return newTrackData;
    }
    getAudioTrackData(track, packet, meta) {
      const existingTrackData = this.trackDatas.find((x) => x.track === track);
      if (existingTrackData) {
        return existingTrackData;
      }
      validateAudioChunkMetadata(meta, track.source._codec);
      assert(meta);
      assert(meta.decoderConfig);
      const decoderConfig = { ...meta.decoderConfig };
      let requiresAdtsStripping = false;
      if (track.source._codec === "aac" && !decoderConfig.description) {
        if (!packet) {
          throw new Error("No AAC description provided; you must therefore provide a priming packet.");
        }
        const adtsFrame = readAdtsFrameHeader(FileSlice.tempFromBytes(packet.data));
        if (!adtsFrame) {
          throw new Error("Couldn't parse ADTS header from the AAC packet. Make sure the packets are in ADTS format (as specified in ISO 13818-7) when not providing a description, or provide a description (must be an AudioSpecificConfig as specified in ISO 14496-3) and ensure the packets are raw AAC data.");
        }
        let numberOfChannels;
        let programConfigElement = null;
        if (adtsFrame.channelConfiguration === 0) {
          const headerSize = adtsFrame.crcCheck === null ? MIN_ADTS_FRAME_HEADER_SIZE : MAX_ADTS_FRAME_HEADER_SIZE;
          const result = readAdtsProgramConfigElement(packet.data.subarray(headerSize));
          if (!result) {
            throw new Error("ADTS frames with channel configuration 0 must begin with a program config element.");
          }
          programConfigElement = result.programConfigElement;
          numberOfChannels = getAacProgramConfigElementChannelCount(programConfigElement);
        } else {
          numberOfChannels = aacChannelMap[adtsFrame.channelConfiguration];
        }
        decoderConfig.description = buildAacAudioSpecificConfig({
          objectType: adtsFrame.objectType,
          outputSampleRate: aacFrequencyTable[adtsFrame.samplingFrequencyIndex],
          outputNumberOfChannels: numberOfChannels,
          programConfigElement
        });
        requiresAdtsStripping = true;
      }
      const newTrackData = {
        track,
        type: "audio",
        info: {
          numberOfChannels: meta.decoderConfig.numberOfChannels,
          sampleRate: meta.decoderConfig.sampleRate,
          decoderConfig,
          requiresAdtsStripping,
          codecDelay: null
        },
        chunkQueue: [],
        lastWrittenMsTimestamp: null,
        codecPrivate: decoderConfig.description ?? null
      };
      this.trackDatas.push(newTrackData);
      this.trackDatas.sort((a, b) => a.track.id - b.track.id);
      if (this.allTracksAreKnown()) {
        this.allTracksKnown.resolve();
      }
      return newTrackData;
    }
    getSubtitleTrackData(track, meta) {
      const existingTrackData = this.trackDatas.find((x) => x.track === track);
      if (existingTrackData) {
        return existingTrackData;
      }
      validateSubtitleMetadata(meta);
      assert(meta);
      assert(meta.config);
      const newTrackData = {
        track,
        type: "subtitle",
        info: {
          config: meta.config
        },
        chunkQueue: [],
        lastWrittenMsTimestamp: null,
        codecPrivate: textEncoder.encode(meta.config.description)
      };
      this.trackDatas.push(newTrackData);
      this.trackDatas.sort((a, b) => a.track.id - b.track.id);
      if (this.allTracksAreKnown()) {
        this.allTracksKnown.resolve();
      }
      return newTrackData;
    }
    async addEncodedVideoPacket(track, packet, meta) {
      const release = await this.mutex.acquire();
      try {
        const trackData = this.getVideoTrackData(track, packet, meta);
        trackData.info.alphaMode ??= !!packet.sideData.alpha;
        let packetData = packet.data;
        if (track.source._codec === "prores") {
          if (packetData.byteLength < 8) {
            throw new Error("ProRes packet too small, expected at least 8 bytes.");
          }
          packetData = packetData.subarray(8);
        }
        const isKeyFrame = packet.type === "key";
        this.validateTimestamp(trackData.track, packet.timestamp, isKeyFrame);
        let timestamp = packet.timestamp;
        let duration = packet.duration;
        if (track.metadata.frameRate !== void 0) {
          timestamp = roundToDivisor(timestamp, track.metadata.frameRate);
          duration = roundToDivisor(duration, track.metadata.frameRate);
        }
        const additions = trackData.info.alphaMode ? packet.sideData.alpha ?? null : null;
        const videoChunk = this.createInternalChunk(packetData, timestamp, duration, packet.type, additions);
        trackData.chunkQueue.push(videoChunk);
        await this.interleaveChunks();
      } finally {
        release();
      }
    }
    async addEncodedAudioPacket(track, packet, meta) {
      const release = await this.mutex.acquire();
      try {
        const trackData = this.getAudioTrackData(track, packet, meta);
        let packetData = packet.data;
        if (trackData.info.requiresAdtsStripping) {
          const adtsFrame = readAdtsFrameHeader(FileSlice.tempFromBytes(packetData));
          if (!adtsFrame) {
            throw new Error("Expected ADTS frame, didn't get one.");
          }
          const headerLength = adtsFrame.crcCheck === null ? MIN_ADTS_FRAME_HEADER_SIZE : MAX_ADTS_FRAME_HEADER_SIZE;
          packetData = packetData.subarray(headerLength);
          if (adtsFrame.channelConfiguration === 0) {
            const result = readAdtsProgramConfigElement(packetData);
            if (result) {
              packetData = packetData.subarray(result.size);
            }
          }
        }
        const isKeyFrame = packet.type === "key";
        this.validateTimestamp(trackData.track, packet.timestamp, isKeyFrame);
        trackData.info.codecDelay ??= Math.max(-packet.timestamp, 0);
        const audioChunk = this.createInternalChunk(packetData, packet.timestamp + trackData.info.codecDelay, packet.duration, packet.type);
        trackData.chunkQueue.push(audioChunk);
        await this.interleaveChunks();
      } finally {
        release();
      }
    }
    async addSubtitleCue(track, cue, meta) {
      const release = await this.mutex.acquire();
      try {
        const trackData = this.getSubtitleTrackData(track, meta);
        this.validateTimestamp(trackData.track, cue.timestamp, true);
        let bodyText = cue.text;
        const timestampMs = Math.round(cue.timestamp * 1e3);
        inlineTimestampRegex.lastIndex = 0;
        bodyText = bodyText.replace(inlineTimestampRegex, (match) => {
          const time = parseSubtitleTimestamp(match.slice(1, -1));
          const offsetTime = time - timestampMs;
          return `<${formatSubtitleTimestamp(offsetTime / 1e3)}>`;
        });
        let subtitleChunk;
        if (this.format instanceof WebMOutputFormat) {
          const body = textEncoder.encode(`${cue.identifier ?? ""}
${cue.settings ?? ""}
${bodyText}`);
          subtitleChunk = this.createInternalChunk(body, cue.timestamp, cue.duration, "key");
        } else {
          const body = textEncoder.encode(bodyText);
          const additions = `${cue.settings ?? ""}
${cue.identifier ?? ""}
${cue.notes ?? ""}`;
          subtitleChunk = this.createInternalChunk(body, cue.timestamp, cue.duration, "key", additions.trim() ? textEncoder.encode(additions) : null);
        }
        trackData.chunkQueue.push(subtitleChunk);
        await this.interleaveChunks();
      } finally {
        release();
      }
    }
    async interleaveChunks(isFinalCall = false) {
      if (!isFinalCall && !this.allTracksAreKnown()) {
        return;
      }
      outer: while (true) {
        let trackWithMinTimestamp = null;
        let minTimestamp = Infinity;
        for (const trackData of this.trackDatas) {
          if (!isFinalCall && trackData.chunkQueue.length === 0 && !this.closedTracks.has(trackData.track)) {
            break outer;
          }
          if (trackData.chunkQueue.length > 0 && trackData.chunkQueue[0].timestamp < minTimestamp) {
            trackWithMinTimestamp = trackData;
            minTimestamp = trackData.chunkQueue[0].timestamp;
          }
        }
        if (!trackWithMinTimestamp) {
          break;
        }
        const chunk = trackWithMinTimestamp.chunkQueue.shift();
        this.addBlock(trackWithMinTimestamp, chunk);
      }
      if (!isFinalCall) {
        await this.writer.flush();
      }
    }
    /** Converts a read-only external chunk into an internal one for easier use. */
    createInternalChunk(data, timestamp, duration, type, additions = null) {
      const internalChunk = {
        data,
        type,
        timestamp,
        duration,
        additions
      };
      return internalChunk;
    }
    /** Adds a block containing media data to the current cluster. */
    addBlock(trackData, chunk) {
      if (!this.segment) {
        this.createSegment();
      }
      const msTimestamp = Math.round(1e3 * chunk.timestamp);
      const keyFrameQueuedEverywhere = this.trackDatas.every((otherTrackData) => {
        if (trackData === otherTrackData) {
          return chunk.type === "key";
        }
        const firstQueuedSample = otherTrackData.chunkQueue[0];
        if (firstQueuedSample) {
          return firstQueuedSample.type === "key";
        }
        return this.closedTracks.has(otherTrackData.track);
      });
      let shouldCreateNewCluster = false;
      if (this.currentClusterStartMsTimestamp === null) {
        shouldCreateNewCluster = true;
      } else {
        assert(this.currentClusterMaxMsTimestamp !== null);
        const relativeTimestamp2 = msTimestamp - this.currentClusterStartMsTimestamp;
        shouldCreateNewCluster = keyFrameQueuedEverywhere && msTimestamp > this.currentClusterMaxMsTimestamp && relativeTimestamp2 >= 1e3 * (this.format._options.minimumClusterDuration ?? 1) || relativeTimestamp2 > MAX_CLUSTER_TIMESTAMP_MS;
      }
      if (shouldCreateNewCluster) {
        this.startNewCluster(msTimestamp);
      }
      const relativeTimestamp = msTimestamp - this.currentClusterStartMsTimestamp;
      if (relativeTimestamp < MIN_CLUSTER_TIMESTAMP_MS) {
        if (!this.warnedAboutTooNegativeTimestamp) {
          const formatName = this.format instanceof WebMOutputFormat ? "WebM" : "Matroska";
          Logging._warn(`Packets had to be discarded because their timestamp is too negative to represent in ${formatName}.`);
          this.warnedAboutTooNegativeTimestamp = true;
        }
        return;
      }
      this.currentClusterBlocks.push({
        trackData,
        chunk,
        msTimestamp,
        previousMsTimestamp: trackData.lastWrittenMsTimestamp
      });
      this.endTimestamp = Math.max(this.endTimestamp, msTimestamp + Math.round(1e3 * chunk.duration));
      trackData.lastWrittenMsTimestamp = msTimestamp;
      this.currentClusterMaxMsTimestamp = Math.max(this.currentClusterMaxMsTimestamp, msTimestamp);
    }
    /** Writes out the current cluster, if any, and begins a new one. */
    startNewCluster(msTimestamp) {
      if (this.currentClusterStartMsTimestamp !== null) {
        this.writeCurrentCluster();
      }
      const clusterMsTimestamp = Math.max(0, msTimestamp);
      this.currentClusterStartMsTimestamp = clusterMsTimestamp;
      this.currentClusterMaxMsTimestamp = clusterMsTimestamp;
    }
    /** Writes the current cluster with all of its blocks to the file. */
    writeCurrentCluster() {
      assert(this.currentClusterStartMsTimestamp !== null);
      const clusterMsTimestamp = this.currentClusterStartMsTimestamp;
      const firstKeyBlockPerTrack = /* @__PURE__ */ new Map();
      const lastBlockPerTrack = /* @__PURE__ */ new Map();
      for (const block of this.currentClusterBlocks) {
        if (block.chunk.type === "key" && !firstKeyBlockPerTrack.has(block.trackData)) {
          firstKeyBlockPerTrack.set(block.trackData, block);
        }
        const lastBlock = lastBlockPerTrack.get(block.trackData);
        if (!lastBlock || block.msTimestamp >= lastBlock.msTimestamp) {
          lastBlockPerTrack.set(block.trackData, block);
        }
      }
      const blockElements = /* @__PURE__ */ new Map();
      for (const block of this.currentClusterBlocks) {
        blockElements.set(block, this.createBlockElement(block, clusterMsTimestamp, lastBlockPerTrack.get(block.trackData) === block));
      }
      const cluster = {
        id: EBMLId.Cluster,
        size: this.format._options.appendOnly ? -1 : CLUSTER_SIZE_BYTES,
        data: [
          { id: EBMLId.Timestamp, data: clusterMsTimestamp },
          ...blockElements.values()
        ]
      };
      if (this.format._options.onCluster) {
        this.writer.startTrackingWrites();
      }
      this.ebmlWriter.writeEBML(cluster);
      this.currentClusterBlocks = [];
      if (this.format._options.onCluster) {
        const { data, start } = this.writer.stopTrackingWrites();
        this.format._options.onCluster(data, start, clusterMsTimestamp / 1e3);
      }
      const clusterOffsetFromSegment = this.ebmlWriter.offsets.get(cluster) - this.segmentDataOffset;
      const clusterDataOffset = this.ebmlWriter.dataOffsets.get(cluster);
      const groupedByTimestamp = /* @__PURE__ */ new Map();
      for (const block of firstKeyBlockPerTrack.values()) {
        if (!groupedByTimestamp.has(block.msTimestamp)) {
          groupedByTimestamp.set(block.msTimestamp, []);
        }
        groupedByTimestamp.get(block.msTimestamp).push(block);
      }
      const groupedAndSortedByTimestamp = [...groupedByTimestamp.entries()].sort((a, b) => a[0] - b[0]);
      for (const [msTimestamp, blocks] of groupedAndSortedByTimestamp) {
        assert(this.cues);
        this.cues.data.push({ id: EBMLId.CuePoint, data: [
          { id: EBMLId.CueTime, data: Math.max(0, msTimestamp) },
          // CueTime is unsigned
          // Create CueTrackPositions for each track whose first key packet is at this timestamp
          ...blocks.map((block) => {
            const blockOffset = this.ebmlWriter.offsets.get(blockElements.get(block));
            return { id: EBMLId.CueTrackPositions, data: [
              { id: EBMLId.CueTrack, data: block.trackData.track.id },
              { id: EBMLId.CueClusterPosition, data: clusterOffsetFromSegment },
              { id: EBMLId.CueRelativePosition, data: blockOffset - clusterDataOffset }
            ] };
          })
        ] });
      }
    }
    createBlockElement(block, clusterMsTimestamp, isLastOfTrack) {
      const { trackData, chunk, msTimestamp } = block;
      const prelude = new Uint8Array(4);
      const view = new DataView(prelude.buffer);
      view.setUint8(0, 128 | trackData.track.id);
      view.setInt16(1, msTimestamp - clusterMsTimestamp, false);
      const msDuration = Math.round(1e3 * chunk.duration);
      const needsBlockGroup = !!chunk.additions || trackData.type === "subtitle" || isLastOfTrack && msDuration > 0;
      if (!needsBlockGroup) {
        view.setUint8(3, Number(chunk.type === "key") << 7);
        return { id: EBMLId.SimpleBlock, data: [
          prelude,
          chunk.data
        ] };
      }
      return { id: EBMLId.BlockGroup, data: [
        { id: EBMLId.Block, data: [
          prelude,
          chunk.data
        ] },
        chunk.type === "delta" ? {
          id: EBMLId.ReferenceBlock,
          data: new EBMLSignedInt(block.previousMsTimestamp - msTimestamp)
        } : null,
        chunk.additions ? { id: EBMLId.BlockAdditions, data: [
          { id: EBMLId.BlockMore, data: [
            { id: EBMLId.BlockAddID, data: 1 },
            // Some players expect BlockAddID to come first
            { id: EBMLId.BlockAdditional, data: chunk.additions }
          ] }
        ] } : null,
        msDuration > 0 ? { id: EBMLId.BlockDuration, data: msDuration } : null
      ] };
    }
    async onTrackClose(track) {
      const release = await this.mutex.acquire();
      try {
        this.closedTracks.add(track);
        if (this.allTracksAreKnown()) {
          this.allTracksKnown.resolve();
        }
        await this.interleaveChunks();
      } finally {
        release();
      }
    }
    /** Finalizes the file, making it ready for use. Must be called after all media chunks have been added. */
    async finalize() {
      const release = await this.mutex.acquire();
      try {
        this.allTracksKnown.resolve();
        for (const trackData of this.trackDatas) {
          this.closedTracks.add(trackData.track);
        }
        if (!this.segment) {
          this.createSegment();
        }
        await this.interleaveChunks(true);
        if (this.currentClusterStartMsTimestamp !== null) {
          this.writeCurrentCluster();
        }
        assert(this.cues);
        this.ebmlWriter.writeEBML(this.cues);
        if (!this.format._options.appendOnly) {
          const segmentSize = this.writer.getPos() - this.segmentDataOffset;
          this.writer.seek(this.ebmlWriter.offsets.get(this.segment) + 4);
          this.ebmlWriter.writeVarInt(segmentSize, SEGMENT_SIZE_BYTES);
          const duration = Math.max(this.endTimestamp, 0);
          this.segmentDuration.data = new EBMLFloat64(duration);
          this.writer.seek(this.ebmlWriter.offsets.get(this.segmentDuration));
          this.ebmlWriter.writeEBML(this.segmentDuration);
          assert(this.seekHead);
          this.writer.seek(this.ebmlWriter.offsets.get(this.seekHead));
          this.maybeCreateSeekHead(true);
          this.ebmlWriter.writeEBML(this.seekHead);
        }
      } finally {
        release();
      }
    }
  };

  // node_modules/mediabunny/dist/modules/src/output-format.js
  var OutputFormat = class {
    /**
     * Whether this output format supports video rotation metadata.
     * @deprecated Use {@link OutputFormat.supportsVideoTransformationMetadata} instead.
     */
    get supportsVideoRotationMetadata() {
      return this.supportsVideoTransformationMetadata;
    }
    /**
     * Whether this output format, as configured, requires {@link BaseTrackMetadata.maximumPacketCount} to be set in
     * the metadata of every track added to it.
     */
    get requiresMaximumPacketCount() {
      return false;
    }
    /** Returns a list of video codecs that this output format can contain. */
    getSupportedVideoCodecs() {
      return this.getSupportedCodecs().filter((codec) => VIDEO_CODECS.includes(codec));
    }
    /** Returns a list of audio codecs that this output format can contain. */
    getSupportedAudioCodecs() {
      return this.getSupportedCodecs().filter((codec) => AUDIO_CODECS.includes(codec));
    }
    /** Returns a list of subtitle codecs that this output format can contain. */
    getSupportedSubtitleCodecs() {
      return this.getSupportedCodecs().filter((codec) => SUBTITLE_CODECS.includes(codec));
    }
    /** @internal */
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _codecUnsupportedHint(codec) {
      return "";
    }
    /** @internal */
    _isFragmentedIsobmff() {
      return false;
    }
    /** @internal */
    _withoutXingHeader() {
      return this;
    }
  };
  var MkvOutputFormat = class extends OutputFormat {
    /** Creates a new {@link MkvOutputFormat} configured with the specified `options`. */
    constructor(options = {}) {
      if (!options || typeof options !== "object") {
        throw new TypeError("options must be an object.");
      }
      if (options.appendOnly !== void 0 && typeof options.appendOnly !== "boolean") {
        throw new TypeError("options.appendOnly, when provided, must be a boolean.");
      }
      if (options.minimumClusterDuration !== void 0 && (!isNumber(options.minimumClusterDuration) || options.minimumClusterDuration < 0)) {
        throw new TypeError("options.minimumClusterDuration, when provided, must be a non-negative number.");
      }
      if (options.onEbmlHeader !== void 0 && typeof options.onEbmlHeader !== "function") {
        throw new TypeError("options.onEbmlHeader, when provided, must be a function.");
      }
      if (options.onSegmentHeader !== void 0 && typeof options.onSegmentHeader !== "function") {
        throw new TypeError("options.onSegmentHeader, when provided, must be a function.");
      }
      if (options.onCluster !== void 0 && typeof options.onCluster !== "function") {
        throw new TypeError("options.onCluster, when provided, must be a function.");
      }
      super();
      this._options = options;
    }
    /** @internal */
    _createMuxer(output) {
      return new MatroskaMuxer(output, this);
    }
    /** @internal */
    get _name() {
      return "Matroska";
    }
    getSupportedTrackCounts() {
      const max = 127;
      return {
        video: { min: 0, max },
        audio: { min: 0, max },
        subtitle: { min: 0, max },
        total: { min: 0, max }
      };
    }
    get fileExtension() {
      return ".mkv";
    }
    get mimeType() {
      return "video/x-matroska";
    }
    getSupportedCodecs() {
      return [
        ...VIDEO_CODECS,
        ...NON_PCM_AUDIO_CODECS,
        ...PCM_AUDIO_CODECS.filter((codec) => !["pcm-s8", "pcm-f32be", "pcm-f64be", "ulaw", "alaw"].includes(codec)),
        ...SUBTITLE_CODECS
      ];
    }
    get supportsVideoTransformationMetadata() {
      return false;
    }
    get supportsTimestampedMediaData() {
      return true;
    }
    get negativeTimestampSupport() {
      return "prefer-non-negative";
    }
  };
  var WebMOutputFormat = class extends MkvOutputFormat {
    /** Creates a new {@link WebMOutputFormat} configured with the specified `options`. */
    constructor(options) {
      super(options);
    }
    getSupportedCodecs() {
      return [
        ...VIDEO_CODECS.filter((codec) => ["vp8", "vp9", "av1"].includes(codec)),
        ...AUDIO_CODECS.filter((codec) => ["opus", "vorbis"].includes(codec)),
        ...SUBTITLE_CODECS
      ];
    }
    /** @internal */
    get _name() {
      return "WebM";
    }
    get fileExtension() {
      return ".webm";
    }
    get mimeType() {
      return "video/webm";
    }
    /** @internal */
    _codecUnsupportedHint(codec) {
      if (new MkvOutputFormat().getSupportedCodecs().includes(codec)) {
        return " Switching to MKV will grant support for this codec.";
      }
      return "";
    }
  };

  // node_modules/mediabunny/dist/modules/src/output.js
  var ALL_TRACK_TYPES = ["video", "audio", "subtitle"];
  var OutputTrack = class _OutputTrack {
    /** @internal */
    constructor(id, output, type, source, metadata) {
      this.id = id;
      this.output = output;
      this.type = type;
      this.source = source;
      this.metadata = metadata;
    }
    /** Returns true if and only if this track is a video track. */
    isVideoTrack() {
      return this.type === "video";
    }
    /** Returns true if and only if this track is an audio track. */
    isAudioTrack() {
      return this.type === "audio";
    }
    /** Returns true if and only if this track is a subtitle track. */
    isSubtitleTrack() {
      return this.type === "subtitle";
    }
    /**
     * Returns true if and only if this track can be paired with the given other track. Pairability can be set using
     * the {@link BaseTrackMetadata.group} option.
     */
    canBePairedWith(other) {
      if (!(other instanceof _OutputTrack)) {
        throw new TypeError("other must be an OutputTrack.");
      }
      if (this === other) {
        return false;
      }
      const thisGroups = toArray(this.metadata.group);
      const otherGroups = toArray(other.metadata.group);
      for (const aGroup of thisGroups) {
        const pairableInSameGroup = this.type !== other.type && otherGroups.some((bGroup) => aGroup === bGroup);
        if (pairableInSameGroup) {
          return true;
        }
        const pairableAcrossGroups = otherGroups.some((bGroup) => aGroup._pairedGroups.has(bGroup));
        if (pairableAcrossGroups) {
          return true;
        }
      }
      return false;
    }
  };
  var OutputVideoTrack = class extends OutputTrack {
    /** @internal */
    constructor(id, output, source, metadata) {
      super(id, output, "video", source, metadata);
    }
  };
  var OutputAudioTrack = class extends OutputTrack {
    /** @internal */
    constructor(id, output, source, metadata) {
      super(id, output, "audio", source, metadata);
    }
  };
  var OutputSubtitleTrack = class extends OutputTrack {
    /** @internal */
    constructor(id, output, source, metadata) {
      super(id, output, "subtitle", source, metadata);
    }
  };
  var OutputTrackGroup = class _OutputTrackGroup {
    /** Creates a new {@link OutputTrackGroup}. */
    constructor() {
      this._pairedGroups = /* @__PURE__ */ new Set();
    }
    /**
     * Marks this group as being pairable with another group, symmetrically. Output tracks where each track is assigned
     * to one half of a group pairing are then considered pairable.
     *
     * You cannot pair a group with itself.
     */
    pairWith(other) {
      if (!(other instanceof _OutputTrackGroup)) {
        throw new TypeError("other must be an OutputTrackGroup.");
      }
      if (this === other) {
        throw new TypeError("Cannot pair a group with itself.");
      }
      this._pairedGroups.add(other);
      other._pairedGroups.add(this);
    }
  };
  var validateBaseTrackMetadata = (metadata) => {
    if (!metadata || typeof metadata !== "object") {
      throw new TypeError("metadata must be an object.");
    }
    if (metadata.languageCode !== void 0 && !isIso639Dash2LanguageCode(metadata.languageCode)) {
      throw new TypeError("metadata.languageCode, when provided, must be a three-letter, ISO 639-2/T language code.");
    }
    if (metadata.name !== void 0 && typeof metadata.name !== "string") {
      throw new TypeError("metadata.name, when provided, must be a string.");
    }
    if (metadata.disposition !== void 0) {
      validateTrackDisposition(metadata.disposition);
    }
    if (metadata.maximumPacketCount !== void 0 && (!Number.isInteger(metadata.maximumPacketCount) || metadata.maximumPacketCount < 0)) {
      throw new TypeError("metadata.maximumPacketCount, when provided, must be a non-negative integer.");
    }
    if (metadata.bitrate !== void 0 && (!Number.isFinite(metadata.bitrate) || metadata.bitrate < 0)) {
      throw new TypeError("metadata.bitrate, when provided, must be a non-negative number.");
    }
    if (metadata.averageBitrate !== void 0 && (!Number.isFinite(metadata.averageBitrate) || metadata.averageBitrate < 0)) {
      throw new TypeError("metadata.averageBitrate, when provided, must be a non-negative number.");
    }
    if (metadata.group !== void 0 && !(metadata.group instanceof OutputTrackGroup) && (!Array.isArray(metadata.group) || metadata.group.some((group) => !(group instanceof OutputTrackGroup)))) {
      throw new TypeError("metadata.group, when provided, must be an OutputTrackGroup instance or an array of OutputTrackGroup instances.");
    }
  };
  var Output = class extends EventEmitter {
    /**
     * The target to which the root file will be written. Throws when using {@link PathedTarget} with an async callback;
     * prefer the `'target'` event for those cases.
     */
    get target() {
      const errorMessage = "Output.target cannot be used when using PathedTarget with an async callback. Use the 'target' event instead.";
      if (this._rootTargetPromise) {
        throw new TypeError(errorMessage);
      }
      const rootTargetResult = this._getRootTarget();
      if (isThenable(rootTargetResult)) {
        rootTargetResult.catch(() => {
        });
        throw new TypeError(errorMessage);
      }
      return rootTargetResult;
    }
    /**
     * Creates a new instance of {@link Output} which can then be used to create a new media file according to the
     * specified {@link OutputOptions}.
     */
    constructor(options) {
      super();
      this.state = "pending";
      this.defaultTrackGroup = new OutputTrackGroup();
      this.tracks = [];
      this._onFinalize = null;
      this._unfinalizedTargets = /* @__PURE__ */ new Set();
      this._targetsClosed = false;
      this._rootWriterPromise = null;
      this._startPromise = null;
      this._cancelPromise = null;
      this._canceled = promiseWithResolvers();
      this._finalizePromise = null;
      this._mutex = new AsyncMutex();
      this._metadataTags = {};
      this._rootTarget = null;
      this._rootTargetPromise = null;
      this._firstMediaStreamTimestamp = null;
      if (!options || typeof options !== "object") {
        throw new TypeError("options must be an object.");
      }
      if (!(options.format instanceof OutputFormat)) {
        throw new TypeError("options.format must be an OutputFormat.");
      }
      if (!(options.target instanceof Target || options.target instanceof PathedTarget)) {
        throw new TypeError("options.target must be a Target or a PathedTarget.");
      }
      if (options.target instanceof Target) {
        this._rememberTarget(options.target);
      }
      if (options.initTarget !== void 0 && !(options.initTarget instanceof Target) && typeof options.initTarget !== "function") {
        throw new Error("options.initTarget, when provided, must be a Target or a function that returns or resolves to a Target.");
      }
      if (options.onFinalize !== void 0 && typeof options.onFinalize !== "function") {
        throw new TypeError("options.onFinalize, when provided, must be a function.");
      }
      this.format = options.format;
      this._target = options.target;
      this._onFinalize = options.onFinalize ?? null;
      this._initTarget = options.initTarget ?? null;
      if (this._initTarget instanceof Target) {
        this._rememberTarget(this._initTarget);
      }
      this._muxer = options.format._createMuxer(this);
    }
    /** @internal */
    _getTargetValidated(request) {
      assert(this._target instanceof PathedTarget);
      const result = this._target.getTarget(request);
      const handleResult = (result2) => {
        if (!(result2 instanceof Target)) {
          throw new TypeError("getTarget must return a Target.");
        }
        return result2;
      };
      if (isThenable(result)) {
        return result.then(handleResult);
      } else {
        return handleResult(result);
      }
    }
    /** @internal */
    async _getTarget(request) {
      assert(this._target instanceof PathedTarget);
      const target = await this._getTargetValidated(request);
      this._emit("target", { target, request, isRoot: request.isRoot });
      if (this._targetsClosed) {
        await target._close();
        throw new Error(this.state === "canceled" ? "Output has been canceled." : "Output has already been finalized.");
      }
      this._rememberTarget(target);
      return target;
    }
    /** @internal */
    _rememberTarget(target) {
      this._unfinalizedTargets.add(target);
      target.on("finalized", () => this._unfinalizedTargets.delete(target), { once: true });
    }
    /** @internal */
    async _getInitTarget() {
      assert(this._initTarget !== null);
      if (this._initTarget instanceof Target) {
        return this._initTarget;
      }
      const target = await this._initTarget();
      if (!(target instanceof Target)) {
        throw new TypeError("initTarget must return or resolve to a Target.");
      }
      if (this._targetsClosed) {
        await target._close();
      } else {
        this._rememberTarget(target);
      }
      return target;
    }
    /** @internal */
    _hasInitTarget() {
      return this._initTarget !== null;
    }
    /** @internal */
    _getRootTarget() {
      if (this._rootTarget) {
        return this._rootTarget;
      }
      if (this._rootTargetPromise) {
        return this._rootTargetPromise;
      }
      if (this._target instanceof Target) {
        this._emit("target", { target: this._target, request: null, isRoot: true });
        this._rootTarget = this._target;
        return this._target;
      }
      const request = {
        path: this._target.rootPath,
        isRoot: true,
        mimeType: this.format.mimeType
      };
      const result = this._getTargetValidated(request);
      const handleResult = (target) => {
        if (this._targetsClosed) {
          target._close().catch(() => {
          });
        } else {
          this._rememberTarget(target);
        }
        this._emit("target", { target, request, isRoot: true });
        this._rootTarget = target;
        return target;
      };
      if (isThenable(result)) {
        return this._rootTargetPromise = result.then(handleResult);
      } else {
        return handleResult(result);
      }
    }
    /** @internal */
    _getRootWriter(isMonotonic) {
      return this._rootWriterPromise ??= (async () => {
        const target = await this._getRootTarget();
        const writer = new Writer(target, typeof isMonotonic === "boolean" ? isMonotonic : isMonotonic(target));
        writer.start();
        return writer;
      })();
    }
    /** Adds a video track to the output with the given source. Can only be called before the output is started. */
    addVideoTrack(source, metadata = {}) {
      if (!(source instanceof VideoSource)) {
        throw new TypeError("source must be a VideoSource.");
      }
      validateBaseTrackMetadata(metadata);
      if (metadata.rotation !== void 0 && ![0, 90, 180, 270].includes(metadata.rotation)) {
        throw new TypeError(`Invalid video rotation: ${metadata.rotation}. Has to be 0, 90, 180 or 270.`);
      }
      if (metadata.flip !== void 0 && typeof metadata.flip !== "boolean") {
        throw new TypeError("metadata.flip, when provided, must be a boolean.");
      }
      if (metadata.transformationMatrix !== void 0 && (!Array.isArray(metadata.transformationMatrix) || metadata.transformationMatrix.length !== 9 || !metadata.transformationMatrix.every((x) => Number.isFinite(x)))) {
        throw new TypeError("metadata.transformationMatrix, when provided, must be an array of 9 finite numbers.");
      }
      if (metadata.frameRate !== void 0 && (!Number.isFinite(metadata.frameRate) || metadata.frameRate <= 0)) {
        throw new TypeError(`Invalid video frame rate: ${metadata.frameRate}. Must be a positive number.`);
      }
      if (metadata.hasOnlyKeyPackets !== void 0 && typeof metadata.hasOnlyKeyPackets !== "boolean") {
        throw new TypeError("metadata.hasOnlyKeyPackets, when provided, must be a boolean.");
      }
      if (metadata.canBeTransparent !== void 0 && typeof metadata.canBeTransparent !== "boolean") {
        throw new TypeError("metadata.canBeTransparent, when provided, must be a boolean.");
      }
      if (metadata.decoderConfig !== void 0) {
        validateVideoChunkMetadata({ decoderConfig: metadata.decoderConfig }, source._codec);
      }
      if (metadata.primingPacket !== void 0) {
        if (!(metadata.primingPacket instanceof EncodedPacket)) {
          throw new TypeError("metadata.primingPacket, when provided, must be an EncodedPacket.");
        }
        if (metadata.decoderConfig === void 0) {
          throw new TypeError("metadata.primingPacket can only be provided alongside metadata.decoderConfig.");
        }
      }
      const metadataCopy = { ...metadata };
      metadataCopy.group ??= this.defaultTrackGroup;
      return this._addTrack(new OutputVideoTrack(this.tracks.length + 1, this, source, metadataCopy));
    }
    /** Adds an audio track to the output with the given source. Can only be called before the output is started. */
    addAudioTrack(source, metadata = {}) {
      if (!(source instanceof AudioSource)) {
        throw new TypeError("source must be an AudioSource.");
      }
      validateBaseTrackMetadata(metadata);
      if (metadata.decoderConfig !== void 0) {
        validateAudioChunkMetadata({ decoderConfig: metadata.decoderConfig }, source._codec);
      }
      if (metadata.primingPacket !== void 0) {
        if (!(metadata.primingPacket instanceof EncodedPacket)) {
          throw new TypeError("metadata.primingPacket, when provided, must be an EncodedPacket.");
        }
        if (metadata.decoderConfig === void 0) {
          throw new TypeError("metadata.primingPacket can only be provided alongside metadata.decoderConfig.");
        }
      }
      const metadataCopy = { ...metadata };
      metadataCopy.group ??= this.defaultTrackGroup;
      return this._addTrack(new OutputAudioTrack(this.tracks.length + 1, this, source, metadataCopy));
    }
    /** Adds a subtitle track to the output with the given source. Can only be called before the output is started. */
    addSubtitleTrack(source, metadata = {}) {
      if (!(source instanceof SubtitleSource)) {
        throw new TypeError("source must be a SubtitleSource.");
      }
      validateBaseTrackMetadata(metadata);
      const metadataCopy = { ...metadata };
      metadataCopy.group ??= this.defaultTrackGroup;
      return this._addTrack(new OutputSubtitleTrack(this.tracks.length + 1, this, source, metadataCopy));
    }
    /**
     * Sets descriptive metadata tags about the media file, such as title, author, date, or cover art. When called
     * multiple times, only the metadata from the last call will be used.
     *
     * Can only be called before the output is started.
     */
    setMetadataTags(tags) {
      validateMetadataTags(tags);
      if (this.state !== "pending") {
        throw new Error("Cannot set metadata tags after output has been started or canceled.");
      }
      this._metadataTags = tags;
    }
    /** @internal */
    _addTrack(track) {
      if (this.state !== "pending") {
        throw new Error("Cannot add track after output has been started or canceled.");
      }
      if (track.source._connectedTrack) {
        throw new Error("Source is already used for a track.");
      }
      const supportedTrackCounts = this.format.getSupportedTrackCounts();
      const presentTracksOfThisType = this.tracks.reduce((count, t) => count + (t.type === track.type ? 1 : 0), 0);
      const maxCount = supportedTrackCounts[track.type].max;
      if (presentTracksOfThisType === maxCount) {
        throw new Error(maxCount === 0 ? `${this.format._name} does not support ${track.type} tracks.` : `${this.format._name} does not support more than ${maxCount} ${track.type} track${maxCount === 1 ? "" : "s"}.`);
      }
      const maxTotalCount = supportedTrackCounts.total.max;
      if (this.tracks.length === maxTotalCount) {
        throw new Error(`${this.format._name} does not support more than ${maxTotalCount} track${maxTotalCount === 1 ? "" : "s"} in total.`);
      }
      if (track.isVideoTrack()) {
        const supportedVideoCodecs = this.format.getSupportedVideoCodecs();
        if (supportedVideoCodecs.length === 0) {
          throw new Error(`${this.format._name} does not support video tracks.` + this.format._codecUnsupportedHint(track.source._codec));
        } else if (!supportedVideoCodecs.includes(track.source._codec)) {
          throw new Error(`Codec '${track.source._codec}' cannot be contained within ${this.format._name}. Supported video codecs are: ${supportedVideoCodecs.map((codec) => `'${codec}'`).join(", ")}.` + this.format._codecUnsupportedHint(track.source._codec));
        }
      } else if (track.isAudioTrack()) {
        const supportedAudioCodecs = this.format.getSupportedAudioCodecs();
        if (supportedAudioCodecs.length === 0) {
          throw new Error(`${this.format._name} does not support audio tracks.` + this.format._codecUnsupportedHint(track.source._codec));
        } else if (!supportedAudioCodecs.includes(track.source._codec)) {
          throw new Error(`Codec '${track.source._codec}' cannot be contained within ${this.format._name}. Supported audio codecs are: ${supportedAudioCodecs.map((codec) => `'${codec}'`).join(", ")}.` + this.format._codecUnsupportedHint(track.source._codec));
        }
      } else if (track.isSubtitleTrack()) {
        const supportedSubtitleCodecs = this.format.getSupportedSubtitleCodecs();
        if (supportedSubtitleCodecs.length === 0) {
          throw new Error(`${this.format._name} does not support subtitle tracks.` + this.format._codecUnsupportedHint(track.source._codec));
        } else if (!supportedSubtitleCodecs.includes(track.source._codec)) {
          throw new Error(`Codec '${track.source._codec}' cannot be contained within ${this.format._name}. Supported subtitle codecs are: ${supportedSubtitleCodecs.map((codec) => `'${codec}'`).join(", ")}.` + this.format._codecUnsupportedHint(track.source._codec));
        }
      }
      this.tracks.push(track);
      track.source._connectedTrack = track;
      return track;
    }
    /**
     * Whether the output has enough tracks (of the correct type) to be started, based on the requirements of the output
     * format.
     */
    hasEnoughTracks() {
      const supportedTrackCounts = this.format.getSupportedTrackCounts();
      for (const trackType of ALL_TRACK_TYPES) {
        const presentTracksOfThisType = this.tracks.reduce((count, track) => count + (track.type === trackType ? 1 : 0), 0);
        const minCount = supportedTrackCounts[trackType].min;
        if (presentTracksOfThisType < minCount) {
          return false;
        }
      }
      const totalMinCount = supportedTrackCounts.total.min;
      if (this.tracks.length < totalMinCount) {
        return false;
      }
      return true;
    }
    /**
     * Starts the creation of the output file. This method should be called after all tracks have been added. Only after
     * the output has started can media samples be added to the tracks.
     *
     * @returns A promise that resolves when the output has successfully started and is ready to receive media samples.
     */
    async start() {
      const supportedTrackCounts = this.format.getSupportedTrackCounts();
      for (const trackType of ALL_TRACK_TYPES) {
        const presentTracksOfThisType = this.tracks.reduce((count, track) => count + (track.type === trackType ? 1 : 0), 0);
        const minCount = supportedTrackCounts[trackType].min;
        if (presentTracksOfThisType < minCount) {
          throw new Error(minCount === supportedTrackCounts[trackType].max ? `${this.format._name} requires exactly ${minCount} ${trackType} track${minCount === 1 ? "" : "s"}.` : `${this.format._name} requires at least ${minCount} ${trackType} track${minCount === 1 ? "" : "s"}.`);
        }
      }
      const totalMinCount = supportedTrackCounts.total.min;
      if (this.tracks.length < totalMinCount) {
        throw new Error(totalMinCount === supportedTrackCounts.total.max ? `${this.format._name} requires exactly ${totalMinCount} track${totalMinCount === 1 ? "" : "s"}.` : `${this.format._name} requires at least ${totalMinCount} track${totalMinCount === 1 ? "" : "s"}.`);
      }
      if (this._cancelPromise || this.state === "canceled") {
        throw new Error("Output has been canceled.");
      }
      if (this._startPromise) {
        Logging._warn("Output has already been started.");
        return this._startPromise;
      }
      return this._startPromise = (async () => {
        this.state = "started";
        const releasePromise = this._mutex.acquire();
        try {
          try {
            await this._muxer.start();
            const promises = this.tracks.map((track) => track.source._start());
            await Promise.all(promises);
          } finally {
            (await releasePromise)();
          }
        } catch (error) {
          await this.cancel();
          throw error;
        }
      })();
    }
    /**
     * Resolves with the full MIME type of the output file, including track codecs.
     *
     * The returned promise will resolve only once the precise codec strings of all tracks are known. If the output is
     * canceled before that, the promise rejects.
     */
    getMimeType() {
      return Promise.race([
        this._muxer.getMimeType(),
        this._canceled.promise.then(() => {
          throw new Error("Output has been canceled.");
        })
      ]);
    }
    /**
     * Cancels the creation of the output file, releasing internal resources like encoders and preventing further
     * samples from being added.
     *
     * @returns A promise that resolves once all internal resources have been released.
     */
    async cancel() {
      if (this._cancelPromise || this.state === "canceled") {
        return this._cancelPromise ?? void 0;
      } else if (this.state === "finalized") {
        Logging._warn("Output has already been finalized.");
        return;
      } else if (this._finalizePromise) {
        return this._finalizePromise.catch(() => {
        });
      }
      return this._cancelPromise = (async () => {
        const release = await this._mutex.acquire();
        try {
          this.state = "canceled";
          this._canceled.resolve();
          const promises = this.tracks.map((x) => x.source._flushOrWaitForOngoingClose(true).catch(() => {
          }));
          await Promise.all(promises);
          this._targetsClosed = true;
          await Promise.all([...this._unfinalizedTargets].map((target) => target._close().catch(() => {
          })));
          this._unfinalizedTargets.clear();
        } finally {
          release();
        }
      })();
    }
    /**
     * Finalizes the output file. This method must be called after all media samples across all tracks have been added.
     * Once the Promise returned by this method completes, the output file is ready.
     */
    async finalize() {
      if (this.state === "pending") {
        throw new Error("Cannot finalize before starting.");
      }
      if (this._cancelPromise || this.state === "canceled") {
        throw new Error("Cannot finalize after canceling.");
      }
      if (this._finalizePromise) {
        Logging._warn("Output has already been finalized.");
        return this._finalizePromise;
      }
      return this._finalizePromise = (async () => {
        const release = await this._mutex.acquire();
        try {
          this.state = "finalizing";
          const promises = this.tracks.map((x) => x.source._flushOrWaitForOngoingClose(false));
          await Promise.all(promises);
          await this._muxer.finalize();
          if (this._rootWriterPromise) {
            const rootWriter = await this._rootWriterPromise;
            if (!rootWriter.finalized) {
              await rootWriter.flush();
              await rootWriter.finalize();
            }
          }
          if (this._onFinalize) {
            await this._onFinalize();
          }
          this.state = "finalized";
        } catch (error) {
          this.state = "canceled";
          this._canceled.resolve();
          throw error;
        } finally {
          this._targetsClosed = true;
          await Promise.all([...this._unfinalizedTargets].map((target) => target._close().catch(() => {
          })));
          this._unfinalizedTargets.clear();
          release();
        }
      })();
    }
  };

  // node_modules/mediabunny/dist/modules/src/index.js
  var MEDIABUNNY_LOADED_SYMBOL = /* @__PURE__ */ Symbol.for("mediabunny loaded");
  if (globalThis[MEDIABUNNY_LOADED_SYMBOL]) {
    Logging._error("[WARNING]\nMediabunny was loaded twice. This will likely cause Mediabunny not to work correctly. Check if multiple dependencies are importing different versions of Mediabunny, or if something is being bundled incorrectly.");
  }
  globalThis[MEDIABUNNY_LOADED_SYMBOL] = true;

  // combine.mjs
  async function combine(video, audio) {
    const inputs = [video, audio].map((blob) => new Input({
      source: new BlobSource(blob),
      formats: [MP4, WEBM]
    }));
    try {
      const tracks = await Promise.all([inputs[0].getPrimaryVideoTrack(), inputs[1].getPrimaryAudioTrack()]);
      const output = new Output({ format: new MkvOutputFormat(), target: new BufferTarget() });
      const sources = [
        new EncodedVideoPacketSource(await tracks[0].getCodec()),
        new EncodedAudioPacketSource(await tracks[1].getCodec())
      ];
      output.addVideoTrack(sources[0]);
      output.addAudioTrack(sources[1]);
      await output.start();
      const spans = await Promise.all(tracks.map(async (track, i) => {
        const decoderConfig = await track.getDecoderConfig();
        let first, end = 0;
        for await (const packet of new EncodedPacketSink(track).packets()) {
          await sources[i].add(packet, first === void 0 ? { decoderConfig } : void 0);
          first ??= packet.timestamp;
          end = Math.max(end, packet.timestamp + packet.duration);
        }
        sources[i].close();
        if (first === void 0) throw Error("\u041F\u0443\u0441\u0442\u0430\u044F \u0434\u043E\u0440\u043E\u0436\u043A\u0430");
        return { first, end };
      }));
      await output.finalize();
      return { spans, file: new Blob([output.target.buffer], { type: "video/x-matroska" }) };
    } finally {
      inputs.forEach((input) => input.dispose());
    }
  }

  // lesson.mjs
  var lesson = () => new URL(location.href).searchParams.get("v") === "r1XB9-VrdOk";
  if (lesson() && window.MediaSource) collect();
  function collect() {
    const groups = /* @__PURE__ */ new Map();
    const button = document.createElement("button");
    button.style.cssText = "position:fixed;top:64px;right:16px;z-index:2147483647;background:#153b41;color:white;border:1px solid #61cab7;border-radius:12px;padding:12px;font:14px system-ui;cursor:pointer;max-width:330px";
    const mount = () => document.documentElement.append(button);
    if (document.documentElement) mount();
    else document.addEventListener("DOMContentLoaded", mount, { once: true });
    const original = MediaSource.prototype.addSourceBuffer;
    let stopped = false, busy = false;
    function stop(message) {
      stopped = true;
      if (MediaSource.prototype.addSourceBuffer === add) MediaSource.prototype.addSourceBuffer = original;
      groups.clear();
      button.textContent = message;
      button.disabled = true;
    }
    for (const event of ["encrypted", "waitingforkey"]) {
      document.addEventListener(event, () => stop("\u0417\u0430\u0448\u0438\u0444\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0439 \u043F\u043E\u0442\u043E\u043A. \u0421\u0431\u043E\u0440 \u043E\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D."), true);
    }
    function add(type) {
      const buffer = original.call(this, type);
      const kind = type.split("/")[0];
      if (!lesson() || !["audio", "video"].includes(kind)) return buffer;
      const group = groups.get(this) || { audio: [], video: [], size: 0 };
      groups.set(this, group);
      const append = buffer.appendBuffer;
      buffer.appendBuffer = function(data) {
        if (stopped || !lesson()) return append.call(this, data);
        let part;
        try {
          part = new Blob([data]);
        } catch {
          stop("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0444\u0440\u0430\u0433\u043C\u0435\u043D\u0442.");
          return append.call(this, data);
        }
        const result = append.call(this, data);
        group[kind].push(part);
        group.size += part.size;
        if (group.size > 1200 * 1024 ** 2) stop("\u041F\u0440\u0435\u0432\u044B\u0448\u0435\u043D \u043B\u0438\u043C\u0438\u0442 1200 \u041C\u0411. \u0421\u0431\u043E\u0440 \u043E\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D.");
        return result;
      };
      buffer.addEventListener("error", () => stop("\u041E\u0448\u0438\u0431\u043A\u0430 \u0431\u0443\u0444\u0435\u0440\u0430. \u041F\u0435\u0440\u0435\u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u0435 \u0443\u0440\u043E\u043A."));
      return buffer;
    }
    MediaSource.prototype.addSourceBuffer = add;
    const best = () => [...groups.values()].filter((g) => g.video.length && g.audio.length).sort((a, b) => b.size - a.size)[0];
    function update() {
      if (busy || stopped) return;
      const group = best();
      button.disabled = !group;
      button.textContent = group ? "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C MKV \xB7 " + (group.size / 1048576).toFixed(1) + " \u041C\u0411" : "\u0416\u0434\u0443 \u0432\u0438\u0434\u0435\u043E \u0438 \u0437\u0432\u0443\u043A\u2026";
    }
    update();
    const timer = setInterval(() => {
      if (stopped) clearInterval(timer);
      else if (!lesson()) {
        if (MediaSource.prototype.addSourceBuffer === add) MediaSource.prototype.addSourceBuffer = original;
        clearInterval(timer);
        update();
      } else update();
    }, 1e3);
    button.onclick = async (event) => {
      if (!event.isTrusted || busy || stopped) return;
      const group = best();
      if (!group) return;
      busy = true;
      button.textContent = "\u0421\u043E\u0431\u0438\u0440\u0430\u044E \u0434\u043E\u0440\u043E\u0436\u043A\u0438\u2026";
      try {
        const { file, spans } = await combine(new Blob(group.video), new Blob(group.audio));
        if (stopped) return;
        const partial = spans.some((s) => s.first > 1 || s.end < 2626 || s.end > 2629);
        if (partial && !confirm("\u0414\u043E\u0440\u043E\u0436\u043A\u0438 \u043D\u0435 \u043E\u0445\u0432\u0430\u0442\u044B\u0432\u0430\u044E\u0442 \u0432\u0435\u0441\u044C \u0443\u0440\u043E\u043A. \u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0443\u044E \u0447\u0430\u0441\u0442\u044C?")) return;
        const link = document.createElement("a");
        link.download = "06-root-folders" + (partial ? "-partial" : "") + ".mkv";
        link.href = URL.createObjectURL(file);
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 6e4);
      } catch (error) {
        alert("\u041E\u0448\u0438\u0431\u043A\u0430 \u0441\u0431\u043E\u0440\u043A\u0438: " + error.message);
      } finally {
        busy = false;
        update();
      }
    };
  }
})();
/*! Bundled license information:

mediabunny/dist/modules/src/misc.js:
mediabunny/dist/modules/src/logging.js:
mediabunny/dist/modules/src/metadata.js:
mediabunny/dist/modules/shared/bitstream.js:
mediabunny/dist/modules/shared/aac-misc.js:
mediabunny/dist/modules/shared/mp3-misc.js:
mediabunny/dist/modules/shared/ac3-misc.js:
mediabunny/dist/modules/shared/truehd-misc.js:
mediabunny/dist/modules/src/version.js:
mediabunny/dist/modules/src/demuxer.js:
mediabunny/dist/modules/src/packet.js:
mediabunny/dist/modules/src/isobmff/isobmff-misc.js:
mediabunny/dist/modules/src/isobmff/isobmff-reader.js:
mediabunny/dist/modules/src/aes.js:
mediabunny/dist/modules/src/isobmff/isobmff-demuxer.js:
mediabunny/dist/modules/src/matroska/ebml.js:
mediabunny/dist/modules/src/matroska/matroska-misc.js:
mediabunny/dist/modules/src/matroska/matroska-demuxer.js:
mediabunny/dist/modules/src/ogg/ogg-misc.js:
mediabunny/dist/modules/src/flac/flac-misc.js:
mediabunny/dist/modules/src/source.js:
mediabunny/dist/modules/src/input-format.js:
mediabunny/dist/modules/src/custom-coder.js:
mediabunny/dist/modules/src/media-sink.js:
mediabunny/dist/modules/src/input-track.js:
mediabunny/dist/modules/src/input.js:
mediabunny/dist/modules/src/reader.js:
mediabunny/dist/modules/src/adts/adts-reader.js:
mediabunny/dist/modules/src/codec-data.js:
mediabunny/dist/modules/src/subtitles.js:
mediabunny/dist/modules/src/media-source.js:
mediabunny/dist/modules/src/codec.js:
mediabunny/dist/modules/src/muxer.js:
mediabunny/dist/modules/src/writer.js:
mediabunny/dist/modules/src/target.js:
mediabunny/dist/modules/src/matroska/matroska-muxer.js:
mediabunny/dist/modules/src/output-format.js:
mediabunny/dist/modules/src/output.js:
mediabunny/dist/modules/src/index.js:
  (*!
   * Copyright (c) 2026-present, Vanilagy and contributors
   *
   * This Source Code Form is subject to the terms of the Mozilla Public
   * License, v. 2.0. If a copy of the MPL was not distributed with this
   * file, You can obtain one at https://mozilla.org/MPL/2.0/.
   *)
*/
