// Auto-generated code, DO NOT EDIT DIRECTLY!
// To edit this generated file you have to edit `tasks/ast_tools/src/generators/lazy_estree.rs`.

let uint8,
  int32,
  float64,
  ast = null,
  building = 0;

const textDecoder = new TextDecoder("utf-8", { ignoreBOM: true }),
  decodeStr = textDecoder.decode.bind(textDecoder),
  unset = Symbol(),
  built = [];

export function deserialize(memory, pos, sourceText, sourceStart, sourceByteLength) {
  let state = {
    program: null,
    nodes: /* @__PURE__ */ new Map(),
    memory,
    sourceText,
    sourceStart,
    sourceEnd: sourceStart + sourceByteLength,
    sourceIsAscii: sourceText.length === sourceByteLength,
  };
  enter(state);
  building++;
  try {
    state.program = deserializeProgram(pos);
    built.push(state.program);
  } finally {
    settle();
  }
  return state;
}

function enter(state) {
  if (state.nodes === null) throw TypeError();
  ast = state;
  let { buffer } = state.memory;
  if (uint8 === void 0 || uint8.buffer !== buffer) {
    uint8 = new Uint8Array(buffer);
    int32 = new Int32Array(buffer);
    float64 = new Float64Array(buffer);
  }
}

function settle() {
  if (--building !== 0) return;
  for (; built.length !== 0;) freeze(built.pop());
}

function freeze(value) {
  if (typeof value != "object" || !value) return;
  if (Object.isFrozen(value)) return;
  let prototype = Object.getPrototypeOf(value);
  if (prototype !== Array.prototype && prototype !== Object.prototype) return;
  Object.freeze(value);
  for (let child of Object.values(value)) freeze(child);
}

function assign(value) {
  if (building === 0) throw TypeError();
  built.push(value);
}

function deserializeProgram(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  if (node === void 0) {
    node = buildProgram(pos);
    nodes.set(key, node);
    built.push(node);
  }
  return node;
}

function buildProgram(pos) {
  let start = deserializeI32(pos),
    end = deserializeI32(pos + 4),
    program = {
      type: "Program",
      body: null,
      sourceType: deserializeModuleKind(pos + 93),
      hashbang: null,
      start,
      end,
    };
  program.hashbang = deserializeOptionHashbang(pos + 40);
  let body = (program.body = deserializeVecDirective(pos + 60));
  deserializeVecStatement(pos + 76, body);
  return program;
}

function deserializeExpression(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxBooleanLiteral(pos + 4);
    case 1:
      return deserializeBoxNullLiteral(pos + 4);
    case 2:
      return deserializeBoxNumericLiteral(pos + 4);
    case 3:
      return deserializeBoxBigIntLiteral(pos + 4);
    case 4:
      return deserializeBoxRegExpLiteral(pos + 4);
    case 5:
      return deserializeBoxStringLiteral(pos + 4);
    case 6:
      return deserializeBoxTemplateLiteral(pos + 4);
    case 7:
      return deserializeBoxIdentifierReference(pos + 4);
    case 8:
      return deserializeBoxSuper(pos + 4);
    case 9:
      return deserializeBoxArrayExpression(pos + 4);
    case 10:
      return deserializeBoxArrowFunctionExpression(pos + 4);
    case 11:
      return deserializeBoxAssignmentExpression(pos + 4);
    case 12:
      return deserializeBoxAwaitExpression(pos + 4);
    case 13:
      return deserializeBoxBinaryExpression(pos + 4);
    case 14:
      return deserializeBoxCallExpression(pos + 4);
    case 15:
      return deserializeBoxChainExpression(pos + 4);
    case 16:
      return deserializeBoxClass(pos + 4);
    case 17:
      return deserializeBoxConditionalExpression(pos + 4);
    case 18:
      return deserializeBoxFunction(pos + 4);
    case 19:
      return deserializeBoxImportExpression(pos + 4);
    case 20:
      return deserializeBoxLogicalExpression(pos + 4);
    case 21:
      return deserializeBoxNewExpression(pos + 4);
    case 22:
      return deserializeBoxObjectExpression(pos + 4);
    case 23:
      return deserializeBoxParenthesizedExpression(pos + 4);
    case 24:
      return deserializeBoxSequenceExpression(pos + 4);
    case 25:
      return deserializeBoxTaggedTemplateExpression(pos + 4);
    case 26:
      return deserializeBoxThisExpression(pos + 4);
    case 27:
      return deserializeBoxUnaryExpression(pos + 4);
    case 28:
      return deserializeBoxUpdateExpression(pos + 4);
    case 29:
      return deserializeBoxYieldExpression(pos + 4);
    case 30:
      return deserializeBoxPrivateInExpression(pos + 4);
    case 31:
      return deserializeBoxImportMeta(pos + 4);
    case 32:
      return deserializeBoxNewTarget(pos + 4);
    case 33:
      return deserializeBoxJSXElement(pos + 4);
    case 34:
      return deserializeBoxJSXFragment(pos + 4);
    case 35:
      return deserializeBoxTSAsExpression(pos + 4);
    case 36:
      return deserializeBoxTSSatisfiesExpression(pos + 4);
    case 37:
      return deserializeBoxTSTypeAssertion(pos + 4);
    case 38:
      return deserializeBoxTSNonNullExpression(pos + 4);
    case 39:
      return deserializeBoxTSInstantiationExpression(pos + 4);
    case 40:
      return deserializeBoxV8IntrinsicExpression(pos + 4);
    case 48:
      return deserializeBoxComputedMemberExpression(pos + 4);
    case 49:
      return deserializeBoxStaticMemberExpression(pos + 4);
    case 50:
      return deserializeBoxPrivateFieldExpression(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for Expression`);
  }
}

function deserializeIdentifierName(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyIdentifierName(pos, ast)));
  return node;
}

class LazyIdentifierName {
  #pos;
  #state;
  #type = unset;
  #decorators = unset;
  #name = unset;
  #optional = unset;
  #typeAnnotation = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "Identifier";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    decorators: {
      enumerable: true,
      get() {
        if (this.#decorators === unset) {
          enter(this.#state);
          building++;
          try {
            this.#decorators = [];
            built.push(this.#decorators);
          } finally {
            settle();
          }
        }
        return this.#decorators;
      },
      set(value) {
        assign(value);
        this.#decorators = value;
      },
    },
    name: {
      enumerable: true,
      get() {
        if (this.#name === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#name = deserializeStr(pos + 12);
            built.push(this.#name);
          } finally {
            settle();
          }
        }
        return this.#name;
      },
      set(value) {
        assign(value);
        this.#name = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            this.#optional = false;
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            this.#typeAnnotation = null;
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyIdentifierName.#descriptors);
    Object.freeze(this);
  }
}

function deserializeIdentifierReference(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyIdentifierReference(pos, ast)));
  return node;
}

class LazyIdentifierReference {
  #pos;
  #state;
  #type = unset;
  #decorators = unset;
  #name = unset;
  #optional = unset;
  #typeAnnotation = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "Identifier";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    decorators: {
      enumerable: true,
      get() {
        if (this.#decorators === unset) {
          enter(this.#state);
          building++;
          try {
            this.#decorators = [];
            built.push(this.#decorators);
          } finally {
            settle();
          }
        }
        return this.#decorators;
      },
      set(value) {
        assign(value);
        this.#decorators = value;
      },
    },
    name: {
      enumerable: true,
      get() {
        if (this.#name === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#name = deserializeStr(pos + 16);
            built.push(this.#name);
          } finally {
            settle();
          }
        }
        return this.#name;
      },
      set(value) {
        assign(value);
        this.#name = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            this.#optional = false;
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            this.#typeAnnotation = null;
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyIdentifierReference.#descriptors);
    Object.freeze(this);
  }
}

function deserializeBindingIdentifier(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyBindingIdentifier(pos, ast)));
  return node;
}

class LazyBindingIdentifier {
  #pos;
  #state;
  #type = unset;
  #decorators = unset;
  #name = unset;
  #optional = unset;
  #typeAnnotation = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "Identifier";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    decorators: {
      enumerable: true,
      get() {
        if (this.#decorators === unset) {
          enter(this.#state);
          building++;
          try {
            this.#decorators = [];
            built.push(this.#decorators);
          } finally {
            settle();
          }
        }
        return this.#decorators;
      },
      set(value) {
        assign(value);
        this.#decorators = value;
      },
    },
    name: {
      enumerable: true,
      get() {
        if (this.#name === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#name = deserializeStr(pos + 16);
            built.push(this.#name);
          } finally {
            settle();
          }
        }
        return this.#name;
      },
      set(value) {
        assign(value);
        this.#name = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            this.#optional = false;
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            this.#typeAnnotation = null;
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyBindingIdentifier.#descriptors);
    Object.freeze(this);
  }
}

function deserializeLabelIdentifier(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyLabelIdentifier(pos, ast)));
  return node;
}

class LazyLabelIdentifier {
  #pos;
  #state;
  #type = unset;
  #decorators = unset;
  #name = unset;
  #optional = unset;
  #typeAnnotation = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "Identifier";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    decorators: {
      enumerable: true,
      get() {
        if (this.#decorators === unset) {
          enter(this.#state);
          building++;
          try {
            this.#decorators = [];
            built.push(this.#decorators);
          } finally {
            settle();
          }
        }
        return this.#decorators;
      },
      set(value) {
        assign(value);
        this.#decorators = value;
      },
    },
    name: {
      enumerable: true,
      get() {
        if (this.#name === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#name = deserializeStr(pos + 16);
            built.push(this.#name);
          } finally {
            settle();
          }
        }
        return this.#name;
      },
      set(value) {
        assign(value);
        this.#name = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            this.#optional = false;
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            this.#typeAnnotation = null;
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyLabelIdentifier.#descriptors);
    Object.freeze(this);
  }
}

function deserializeThisExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyThisExpression(pos, ast)));
  return node;
}

class LazyThisExpression {
  #pos;
  #state;
  #type = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ThisExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyThisExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeArrayExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyArrayExpression(pos, ast)));
  return node;
}

class LazyArrayExpression {
  #pos;
  #state;
  #type = unset;
  #elements = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ArrayExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    elements: {
      enumerable: true,
      get() {
        if (this.#elements === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#elements = deserializeVecArrayExpressionElement(pos + 12);
            built.push(this.#elements);
          } finally {
            settle();
          }
        }
        return this.#elements;
      },
      set(value) {
        assign(value);
        this.#elements = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyArrayExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeArrayExpressionElement(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxBooleanLiteral(pos + 4);
    case 1:
      return deserializeBoxNullLiteral(pos + 4);
    case 2:
      return deserializeBoxNumericLiteral(pos + 4);
    case 3:
      return deserializeBoxBigIntLiteral(pos + 4);
    case 4:
      return deserializeBoxRegExpLiteral(pos + 4);
    case 5:
      return deserializeBoxStringLiteral(pos + 4);
    case 6:
      return deserializeBoxTemplateLiteral(pos + 4);
    case 7:
      return deserializeBoxIdentifierReference(pos + 4);
    case 8:
      return deserializeBoxSuper(pos + 4);
    case 9:
      return deserializeBoxArrayExpression(pos + 4);
    case 10:
      return deserializeBoxArrowFunctionExpression(pos + 4);
    case 11:
      return deserializeBoxAssignmentExpression(pos + 4);
    case 12:
      return deserializeBoxAwaitExpression(pos + 4);
    case 13:
      return deserializeBoxBinaryExpression(pos + 4);
    case 14:
      return deserializeBoxCallExpression(pos + 4);
    case 15:
      return deserializeBoxChainExpression(pos + 4);
    case 16:
      return deserializeBoxClass(pos + 4);
    case 17:
      return deserializeBoxConditionalExpression(pos + 4);
    case 18:
      return deserializeBoxFunction(pos + 4);
    case 19:
      return deserializeBoxImportExpression(pos + 4);
    case 20:
      return deserializeBoxLogicalExpression(pos + 4);
    case 21:
      return deserializeBoxNewExpression(pos + 4);
    case 22:
      return deserializeBoxObjectExpression(pos + 4);
    case 23:
      return deserializeBoxParenthesizedExpression(pos + 4);
    case 24:
      return deserializeBoxSequenceExpression(pos + 4);
    case 25:
      return deserializeBoxTaggedTemplateExpression(pos + 4);
    case 26:
      return deserializeBoxThisExpression(pos + 4);
    case 27:
      return deserializeBoxUnaryExpression(pos + 4);
    case 28:
      return deserializeBoxUpdateExpression(pos + 4);
    case 29:
      return deserializeBoxYieldExpression(pos + 4);
    case 30:
      return deserializeBoxPrivateInExpression(pos + 4);
    case 31:
      return deserializeBoxImportMeta(pos + 4);
    case 32:
      return deserializeBoxNewTarget(pos + 4);
    case 33:
      return deserializeBoxJSXElement(pos + 4);
    case 34:
      return deserializeBoxJSXFragment(pos + 4);
    case 35:
      return deserializeBoxTSAsExpression(pos + 4);
    case 36:
      return deserializeBoxTSSatisfiesExpression(pos + 4);
    case 37:
      return deserializeBoxTSTypeAssertion(pos + 4);
    case 38:
      return deserializeBoxTSNonNullExpression(pos + 4);
    case 39:
      return deserializeBoxTSInstantiationExpression(pos + 4);
    case 40:
      return deserializeBoxV8IntrinsicExpression(pos + 4);
    case 48:
      return deserializeBoxComputedMemberExpression(pos + 4);
    case 49:
      return deserializeBoxStaticMemberExpression(pos + 4);
    case 50:
      return deserializeBoxPrivateFieldExpression(pos + 4);
    case 64:
      return deserializeBoxSpreadElement(pos + 4);
    case 65:
      return deserializeBoxElision(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for ArrayExpressionElement`);
  }
}

function deserializeElision(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  if (node === void 0) {
    node = buildElision(pos);
    nodes.set(key, node);
    built.push(node);
  }
  return node;
}

function buildElision(pos) {
  return null;
}

function deserializeObjectExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyObjectExpression(pos, ast)));
  return node;
}

class LazyObjectExpression {
  #pos;
  #state;
  #type = unset;
  #properties = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ObjectExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    properties: {
      enumerable: true,
      get() {
        if (this.#properties === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#properties = deserializeVecObjectPropertyKind(pos + 12);
            built.push(this.#properties);
          } finally {
            settle();
          }
        }
        return this.#properties;
      },
      set(value) {
        assign(value);
        this.#properties = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyObjectExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeObjectPropertyKind(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxObjectProperty(pos + 4);
    case 1:
      return deserializeBoxObjectMethodProperty(pos + 4);
    case 2:
      return deserializeBoxSpreadElement(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for ObjectPropertyKind`);
  }
}

function deserializeObjectProperty(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyObjectProperty(pos, ast)));
  return node;
}

class LazyObjectProperty {
  #pos;
  #state;
  #type = unset;
  #kind = unset;
  #key = unset;
  #value = unset;
  #method = unset;
  #shorthand = unset;
  #computed = unset;
  #optional = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "Property";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    kind: {
      enumerable: true,
      get() {
        if (this.#kind === unset) {
          enter(this.#state);
          building++;
          try {
            this.#kind = "init";
            built.push(this.#kind);
          } finally {
            settle();
          }
        }
        return this.#kind;
      },
      set(value) {
        assign(value);
        this.#kind = value;
      },
    },
    key: {
      enumerable: true,
      get() {
        if (this.#key === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#key = deserializePropertyKey(pos + 16);
            built.push(this.#key);
          } finally {
            settle();
          }
        }
        return this.#key;
      },
      set(value) {
        assign(value);
        this.#key = value;
      },
    },
    value: {
      enumerable: true,
      get() {
        if (this.#value === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#value = deserializeExpression(pos + 24);
            built.push(this.#value);
          } finally {
            settle();
          }
        }
        return this.#value;
      },
      set(value) {
        assign(value);
        this.#value = value;
      },
    },
    method: {
      enumerable: true,
      get() {
        if (this.#method === unset) {
          enter(this.#state);
          building++;
          try {
            this.#method = false;
            built.push(this.#method);
          } finally {
            settle();
          }
        }
        return this.#method;
      },
      set(value) {
        assign(value);
        this.#method = value;
      },
    },
    shorthand: {
      enumerable: true,
      get() {
        if (this.#shorthand === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#shorthand = deserializeBool(pos + 12);
            built.push(this.#shorthand);
          } finally {
            settle();
          }
        }
        return this.#shorthand;
      },
      set(value) {
        assign(value);
        this.#shorthand = value;
      },
    },
    computed: {
      enumerable: true,
      get() {
        if (this.#computed === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#computed = uint8[pos + 16] < 64;
            built.push(this.#computed);
          } finally {
            settle();
          }
        }
        return this.#computed;
      },
      set(value) {
        assign(value);
        this.#computed = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            this.#optional = false;
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyObjectProperty.#descriptors);
    Object.freeze(this);
  }
}

function deserializeObjectMethodProperty(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyObjectMethodProperty(pos, ast)));
  return node;
}

class LazyObjectMethodProperty {
  #pos;
  #state;
  #type = unset;
  #kind = unset;
  #key = unset;
  #value = unset;
  #method = unset;
  #shorthand = unset;
  #computed = unset;
  #optional = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "Property";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    kind: {
      enumerable: true,
      get() {
        if (this.#kind === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#kind = deserializeObjectMethodKind(pos + 12);
            built.push(this.#kind);
          } finally {
            settle();
          }
        }
        return this.#kind;
      },
      set(value) {
        assign(value);
        this.#kind = value;
      },
    },
    key: {
      enumerable: true,
      get() {
        if (this.#key === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#key = deserializePropertyKey(pos + 16);
            built.push(this.#key);
          } finally {
            settle();
          }
        }
        return this.#key;
      },
      set(value) {
        assign(value);
        this.#key = value;
      },
    },
    value: {
      enumerable: true,
      get() {
        if (this.#value === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#value = deserializeBoxFunction(pos + 24);
            built.push(this.#value);
          } finally {
            settle();
          }
        }
        return this.#value;
      },
      set(value) {
        assign(value);
        this.#value = value;
      },
    },
    method: {
      enumerable: true,
      get() {
        if (this.#method === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#method = uint8[pos + 12] === 0;
            built.push(this.#method);
          } finally {
            settle();
          }
        }
        return this.#method;
      },
      set(value) {
        assign(value);
        this.#method = value;
      },
    },
    shorthand: {
      enumerable: true,
      get() {
        if (this.#shorthand === unset) {
          enter(this.#state);
          building++;
          try {
            this.#shorthand = false;
            built.push(this.#shorthand);
          } finally {
            settle();
          }
        }
        return this.#shorthand;
      },
      set(value) {
        assign(value);
        this.#shorthand = value;
      },
    },
    computed: {
      enumerable: true,
      get() {
        if (this.#computed === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#computed = uint8[pos + 16] < 64;
            built.push(this.#computed);
          } finally {
            settle();
          }
        }
        return this.#computed;
      },
      set(value) {
        assign(value);
        this.#computed = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            this.#optional = false;
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyObjectMethodProperty.#descriptors);
    Object.freeze(this);
  }
}

function deserializeObjectMethodKind(pos) {
  switch (uint8[pos]) {
    case 0:
      return "init";
    case 1:
      return "get";
    case 2:
      return "set";
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for ObjectMethodKind`);
  }
}

function deserializePropertyKey(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxBooleanLiteral(pos + 4);
    case 1:
      return deserializeBoxNullLiteral(pos + 4);
    case 2:
      return deserializeBoxNumericLiteral(pos + 4);
    case 3:
      return deserializeBoxBigIntLiteral(pos + 4);
    case 4:
      return deserializeBoxRegExpLiteral(pos + 4);
    case 5:
      return deserializeBoxStringLiteral(pos + 4);
    case 6:
      return deserializeBoxTemplateLiteral(pos + 4);
    case 7:
      return deserializeBoxIdentifierReference(pos + 4);
    case 8:
      return deserializeBoxSuper(pos + 4);
    case 9:
      return deserializeBoxArrayExpression(pos + 4);
    case 10:
      return deserializeBoxArrowFunctionExpression(pos + 4);
    case 11:
      return deserializeBoxAssignmentExpression(pos + 4);
    case 12:
      return deserializeBoxAwaitExpression(pos + 4);
    case 13:
      return deserializeBoxBinaryExpression(pos + 4);
    case 14:
      return deserializeBoxCallExpression(pos + 4);
    case 15:
      return deserializeBoxChainExpression(pos + 4);
    case 16:
      return deserializeBoxClass(pos + 4);
    case 17:
      return deserializeBoxConditionalExpression(pos + 4);
    case 18:
      return deserializeBoxFunction(pos + 4);
    case 19:
      return deserializeBoxImportExpression(pos + 4);
    case 20:
      return deserializeBoxLogicalExpression(pos + 4);
    case 21:
      return deserializeBoxNewExpression(pos + 4);
    case 22:
      return deserializeBoxObjectExpression(pos + 4);
    case 23:
      return deserializeBoxParenthesizedExpression(pos + 4);
    case 24:
      return deserializeBoxSequenceExpression(pos + 4);
    case 25:
      return deserializeBoxTaggedTemplateExpression(pos + 4);
    case 26:
      return deserializeBoxThisExpression(pos + 4);
    case 27:
      return deserializeBoxUnaryExpression(pos + 4);
    case 28:
      return deserializeBoxUpdateExpression(pos + 4);
    case 29:
      return deserializeBoxYieldExpression(pos + 4);
    case 30:
      return deserializeBoxPrivateInExpression(pos + 4);
    case 31:
      return deserializeBoxImportMeta(pos + 4);
    case 32:
      return deserializeBoxNewTarget(pos + 4);
    case 33:
      return deserializeBoxJSXElement(pos + 4);
    case 34:
      return deserializeBoxJSXFragment(pos + 4);
    case 35:
      return deserializeBoxTSAsExpression(pos + 4);
    case 36:
      return deserializeBoxTSSatisfiesExpression(pos + 4);
    case 37:
      return deserializeBoxTSTypeAssertion(pos + 4);
    case 38:
      return deserializeBoxTSNonNullExpression(pos + 4);
    case 39:
      return deserializeBoxTSInstantiationExpression(pos + 4);
    case 40:
      return deserializeBoxV8IntrinsicExpression(pos + 4);
    case 48:
      return deserializeBoxComputedMemberExpression(pos + 4);
    case 49:
      return deserializeBoxStaticMemberExpression(pos + 4);
    case 50:
      return deserializeBoxPrivateFieldExpression(pos + 4);
    case 64:
      return deserializeBoxIdentifierName(pos + 4);
    case 65:
      return deserializeBoxStringLiteral(pos + 4);
    case 66:
      return deserializeBoxNumericLiteral(pos + 4);
    case 67:
      return deserializeBoxBigIntLiteral(pos + 4);
    case 68:
      return deserializeBoxPrivateIdentifier(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for PropertyKey`);
  }
}

function deserializeTemplateLiteral(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTemplateLiteral(pos, ast)));
  return node;
}

class LazyTemplateLiteral {
  #pos;
  #state;
  #type = unset;
  #quasis = unset;
  #expressions = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TemplateLiteral";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    quasis: {
      enumerable: true,
      get() {
        if (this.#quasis === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#quasis = deserializeVecTemplateElement(pos + 12);
            built.push(this.#quasis);
          } finally {
            settle();
          }
        }
        return this.#quasis;
      },
      set(value) {
        assign(value);
        this.#quasis = value;
      },
    },
    expressions: {
      enumerable: true,
      get() {
        if (this.#expressions === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#expressions = deserializeVecExpression(pos + 28);
            built.push(this.#expressions);
          } finally {
            settle();
          }
        }
        return this.#expressions;
      },
      set(value) {
        assign(value);
        this.#expressions = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTemplateLiteral.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTaggedTemplateExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTaggedTemplateExpression(pos, ast)));
  return node;
}

class LazyTaggedTemplateExpression {
  #pos;
  #state;
  #type = unset;
  #tag = unset;
  #typeArguments = unset;
  #quasi = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TaggedTemplateExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    tag: {
      enumerable: true,
      get() {
        if (this.#tag === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#tag = deserializeExpression(pos + 12);
            built.push(this.#tag);
          } finally {
            settle();
          }
        }
        return this.#tag;
      },
      set(value) {
        assign(value);
        this.#tag = value;
      },
    },
    typeArguments: {
      enumerable: true,
      get() {
        if (this.#typeArguments === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeArguments = deserializeOptionBoxTSTypeParameterInstantiation(pos + 20);
            built.push(this.#typeArguments);
          } finally {
            settle();
          }
        }
        return this.#typeArguments;
      },
      set(value) {
        assign(value);
        this.#typeArguments = value;
      },
    },
    quasi: {
      enumerable: true,
      get() {
        if (this.#quasi === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#quasi = deserializeTemplateLiteral(pos + 24);
            built.push(this.#quasi);
          } finally {
            settle();
          }
        }
        return this.#quasi;
      },
      set(value) {
        assign(value);
        this.#quasi = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTaggedTemplateExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTemplateElement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  if (node === void 0) {
    node = buildTemplateElement(pos);
    nodes.set(key, node);
    built.push(node);
  }
  return node;
}

function buildTemplateElement(pos) {
  let tail = deserializeBool(pos + 12),
    start = deserializeI32(pos) - 1,
    end = deserializeI32(pos + 4) + 2 - tail;
  return {
    type: "TemplateElement",
    value: deserializeTemplateElementValue(pos + 16),
    tail,
    start,
    end,
  };
}

function deserializeTemplateElementValue(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTemplateElementValue(pos, ast)));
  return node;
}

class LazyTemplateElementValue {
  #pos;
  #state;
  #raw = unset;
  #cooked = unset;
  static #descriptors = {
    raw: {
      enumerable: true,
      get() {
        if (this.#raw === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#raw = deserializeStr(pos);
            built.push(this.#raw);
          } finally {
            settle();
          }
        }
        return this.#raw;
      },
      set(value) {
        assign(value);
        this.#raw = value;
      },
    },
    cooked: {
      enumerable: true,
      get() {
        if (this.#cooked === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#cooked = deserializeOptionJSStr(pos + 8);
            built.push(this.#cooked);
          } finally {
            settle();
          }
        }
        return this.#cooked;
      },
      set(value) {
        assign(value);
        this.#cooked = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTemplateElementValue.#descriptors);
    Object.freeze(this);
  }
}

function deserializeComputedMemberExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyComputedMemberExpression(pos, ast)));
  return node;
}

class LazyComputedMemberExpression {
  #pos;
  #state;
  #type = unset;
  #object = unset;
  #property = unset;
  #optional = unset;
  #computed = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "MemberExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    object: {
      enumerable: true,
      get() {
        if (this.#object === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#object = deserializeExpression(pos + 16);
            built.push(this.#object);
          } finally {
            settle();
          }
        }
        return this.#object;
      },
      set(value) {
        assign(value);
        this.#object = value;
      },
    },
    property: {
      enumerable: true,
      get() {
        if (this.#property === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#property = deserializeExpression(pos + 24);
            built.push(this.#property);
          } finally {
            settle();
          }
        }
        return this.#property;
      },
      set(value) {
        assign(value);
        this.#property = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#optional = deserializeBool(pos + 12);
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    computed: {
      enumerable: true,
      get() {
        if (this.#computed === unset) {
          enter(this.#state);
          building++;
          try {
            this.#computed = true;
            built.push(this.#computed);
          } finally {
            settle();
          }
        }
        return this.#computed;
      },
      set(value) {
        assign(value);
        this.#computed = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyComputedMemberExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeStaticMemberExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyStaticMemberExpression(pos, ast)));
  return node;
}

class LazyStaticMemberExpression {
  #pos;
  #state;
  #type = unset;
  #object = unset;
  #property = unset;
  #optional = unset;
  #computed = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "MemberExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    object: {
      enumerable: true,
      get() {
        if (this.#object === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#object = deserializeExpression(pos + 16);
            built.push(this.#object);
          } finally {
            settle();
          }
        }
        return this.#object;
      },
      set(value) {
        assign(value);
        this.#object = value;
      },
    },
    property: {
      enumerable: true,
      get() {
        if (this.#property === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#property = deserializeIdentifierName(pos + 24);
            built.push(this.#property);
          } finally {
            settle();
          }
        }
        return this.#property;
      },
      set(value) {
        assign(value);
        this.#property = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#optional = deserializeBool(pos + 12);
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    computed: {
      enumerable: true,
      get() {
        if (this.#computed === unset) {
          enter(this.#state);
          building++;
          try {
            this.#computed = false;
            built.push(this.#computed);
          } finally {
            settle();
          }
        }
        return this.#computed;
      },
      set(value) {
        assign(value);
        this.#computed = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyStaticMemberExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializePrivateFieldExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyPrivateFieldExpression(pos, ast)));
  return node;
}

class LazyPrivateFieldExpression {
  #pos;
  #state;
  #type = unset;
  #object = unset;
  #property = unset;
  #optional = unset;
  #computed = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "MemberExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    object: {
      enumerable: true,
      get() {
        if (this.#object === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#object = deserializeExpression(pos + 16);
            built.push(this.#object);
          } finally {
            settle();
          }
        }
        return this.#object;
      },
      set(value) {
        assign(value);
        this.#object = value;
      },
    },
    property: {
      enumerable: true,
      get() {
        if (this.#property === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#property = deserializePrivateIdentifier(pos + 24);
            built.push(this.#property);
          } finally {
            settle();
          }
        }
        return this.#property;
      },
      set(value) {
        assign(value);
        this.#property = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#optional = deserializeBool(pos + 12);
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    computed: {
      enumerable: true,
      get() {
        if (this.#computed === unset) {
          enter(this.#state);
          building++;
          try {
            this.#computed = false;
            built.push(this.#computed);
          } finally {
            settle();
          }
        }
        return this.#computed;
      },
      set(value) {
        assign(value);
        this.#computed = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyPrivateFieldExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeCallExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyCallExpression(pos, ast)));
  return node;
}

class LazyCallExpression {
  #pos;
  #state;
  #type = unset;
  #callee = unset;
  #typeArguments = unset;
  #arguments = unset;
  #optional = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "CallExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    callee: {
      enumerable: true,
      get() {
        if (this.#callee === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#callee = deserializeExpression(pos + 16);
            built.push(this.#callee);
          } finally {
            settle();
          }
        }
        return this.#callee;
      },
      set(value) {
        assign(value);
        this.#callee = value;
      },
    },
    typeArguments: {
      enumerable: true,
      get() {
        if (this.#typeArguments === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeArguments = deserializeOptionBoxTSTypeParameterInstantiation(pos + 24);
            built.push(this.#typeArguments);
          } finally {
            settle();
          }
        }
        return this.#typeArguments;
      },
      set(value) {
        assign(value);
        this.#typeArguments = value;
      },
    },
    arguments: {
      enumerable: true,
      get() {
        if (this.#arguments === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#arguments = deserializeVecArgument(pos + 28);
            built.push(this.#arguments);
          } finally {
            settle();
          }
        }
        return this.#arguments;
      },
      set(value) {
        assign(value);
        this.#arguments = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#optional = deserializeBool(pos + 12);
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyCallExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeNewExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyNewExpression(pos, ast)));
  return node;
}

class LazyNewExpression {
  #pos;
  #state;
  #type = unset;
  #callee = unset;
  #typeArguments = unset;
  #arguments = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "NewExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    callee: {
      enumerable: true,
      get() {
        if (this.#callee === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#callee = deserializeExpression(pos + 16);
            built.push(this.#callee);
          } finally {
            settle();
          }
        }
        return this.#callee;
      },
      set(value) {
        assign(value);
        this.#callee = value;
      },
    },
    typeArguments: {
      enumerable: true,
      get() {
        if (this.#typeArguments === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeArguments = deserializeOptionBoxTSTypeParameterInstantiation(pos + 24);
            built.push(this.#typeArguments);
          } finally {
            settle();
          }
        }
        return this.#typeArguments;
      },
      set(value) {
        assign(value);
        this.#typeArguments = value;
      },
    },
    arguments: {
      enumerable: true,
      get() {
        if (this.#arguments === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#arguments = deserializeVecArgument(pos + 28);
            built.push(this.#arguments);
          } finally {
            settle();
          }
        }
        return this.#arguments;
      },
      set(value) {
        assign(value);
        this.#arguments = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyNewExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeImportMeta(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyImportMeta(pos, ast)));
  return node;
}

class LazyImportMeta {
  #pos;
  #state;
  #type = unset;
  #meta = unset;
  #property = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "MetaProperty";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    meta: {
      enumerable: true,
      get() {
        if (this.#meta === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos,
              importStart = deserializeI32(pos),
              importIdent = {
                type: "Identifier",
                decorators: [],
                name: "import",
                optional: false,
                typeAnnotation: null,
                start: importStart,
                end: deserializeI32(pos + 4) === 0 ? 0 : importStart + 6,
              };
            this.#meta = importIdent;
            built.push(this.#meta);
          } finally {
            settle();
          }
        }
        return this.#meta;
      },
      set(value) {
        assign(value);
        this.#meta = value;
      },
    },
    property: {
      enumerable: true,
      get() {
        if (this.#property === unset) {
          enter(this.#state);
          building++;
          try {
            let metaEnd = deserializeI32(this.#pos + 4),
              metaIdent = {
                type: "Identifier",
                decorators: [],
                name: "meta",
                optional: false,
                typeAnnotation: null,
                start: metaEnd === 0 ? 0 : metaEnd - 4,
                end: metaEnd,
              };
            this.#property = metaIdent;
            built.push(this.#property);
          } finally {
            settle();
          }
        }
        return this.#property;
      },
      set(value) {
        assign(value);
        this.#property = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyImportMeta.#descriptors);
    Object.freeze(this);
  }
}

function deserializeNewTarget(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyNewTarget(pos, ast)));
  return node;
}

class LazyNewTarget {
  #pos;
  #state;
  #type = unset;
  #meta = unset;
  #property = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "MetaProperty";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    meta: {
      enumerable: true,
      get() {
        if (this.#meta === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos,
              newStart = deserializeI32(pos),
              newIdent = {
                type: "Identifier",
                decorators: [],
                name: "new",
                optional: false,
                typeAnnotation: null,
                start: newStart,
                end: deserializeI32(pos + 4) === 0 ? 0 : newStart + 3,
              };
            this.#meta = newIdent;
            built.push(this.#meta);
          } finally {
            settle();
          }
        }
        return this.#meta;
      },
      set(value) {
        assign(value);
        this.#meta = value;
      },
    },
    property: {
      enumerable: true,
      get() {
        if (this.#property === unset) {
          enter(this.#state);
          building++;
          try {
            let targetEnd = deserializeI32(this.#pos + 4),
              targetIdent = {
                type: "Identifier",
                decorators: [],
                name: "target",
                optional: false,
                typeAnnotation: null,
                start: targetEnd === 0 ? 0 : targetEnd - 6,
                end: targetEnd,
              };
            this.#property = targetIdent;
            built.push(this.#property);
          } finally {
            settle();
          }
        }
        return this.#property;
      },
      set(value) {
        assign(value);
        this.#property = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyNewTarget.#descriptors);
    Object.freeze(this);
  }
}

function deserializeSpreadElement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazySpreadElement(pos, ast)));
  return node;
}

class LazySpreadElement {
  #pos;
  #state;
  #type = unset;
  #argument = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "SpreadElement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    argument: {
      enumerable: true,
      get() {
        if (this.#argument === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#argument = deserializeExpression(pos + 12);
            built.push(this.#argument);
          } finally {
            settle();
          }
        }
        return this.#argument;
      },
      set(value) {
        assign(value);
        this.#argument = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazySpreadElement.#descriptors);
    Object.freeze(this);
  }
}

function deserializeArgument(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxBooleanLiteral(pos + 4);
    case 1:
      return deserializeBoxNullLiteral(pos + 4);
    case 2:
      return deserializeBoxNumericLiteral(pos + 4);
    case 3:
      return deserializeBoxBigIntLiteral(pos + 4);
    case 4:
      return deserializeBoxRegExpLiteral(pos + 4);
    case 5:
      return deserializeBoxStringLiteral(pos + 4);
    case 6:
      return deserializeBoxTemplateLiteral(pos + 4);
    case 7:
      return deserializeBoxIdentifierReference(pos + 4);
    case 8:
      return deserializeBoxSuper(pos + 4);
    case 9:
      return deserializeBoxArrayExpression(pos + 4);
    case 10:
      return deserializeBoxArrowFunctionExpression(pos + 4);
    case 11:
      return deserializeBoxAssignmentExpression(pos + 4);
    case 12:
      return deserializeBoxAwaitExpression(pos + 4);
    case 13:
      return deserializeBoxBinaryExpression(pos + 4);
    case 14:
      return deserializeBoxCallExpression(pos + 4);
    case 15:
      return deserializeBoxChainExpression(pos + 4);
    case 16:
      return deserializeBoxClass(pos + 4);
    case 17:
      return deserializeBoxConditionalExpression(pos + 4);
    case 18:
      return deserializeBoxFunction(pos + 4);
    case 19:
      return deserializeBoxImportExpression(pos + 4);
    case 20:
      return deserializeBoxLogicalExpression(pos + 4);
    case 21:
      return deserializeBoxNewExpression(pos + 4);
    case 22:
      return deserializeBoxObjectExpression(pos + 4);
    case 23:
      return deserializeBoxParenthesizedExpression(pos + 4);
    case 24:
      return deserializeBoxSequenceExpression(pos + 4);
    case 25:
      return deserializeBoxTaggedTemplateExpression(pos + 4);
    case 26:
      return deserializeBoxThisExpression(pos + 4);
    case 27:
      return deserializeBoxUnaryExpression(pos + 4);
    case 28:
      return deserializeBoxUpdateExpression(pos + 4);
    case 29:
      return deserializeBoxYieldExpression(pos + 4);
    case 30:
      return deserializeBoxPrivateInExpression(pos + 4);
    case 31:
      return deserializeBoxImportMeta(pos + 4);
    case 32:
      return deserializeBoxNewTarget(pos + 4);
    case 33:
      return deserializeBoxJSXElement(pos + 4);
    case 34:
      return deserializeBoxJSXFragment(pos + 4);
    case 35:
      return deserializeBoxTSAsExpression(pos + 4);
    case 36:
      return deserializeBoxTSSatisfiesExpression(pos + 4);
    case 37:
      return deserializeBoxTSTypeAssertion(pos + 4);
    case 38:
      return deserializeBoxTSNonNullExpression(pos + 4);
    case 39:
      return deserializeBoxTSInstantiationExpression(pos + 4);
    case 40:
      return deserializeBoxV8IntrinsicExpression(pos + 4);
    case 48:
      return deserializeBoxComputedMemberExpression(pos + 4);
    case 49:
      return deserializeBoxStaticMemberExpression(pos + 4);
    case 50:
      return deserializeBoxPrivateFieldExpression(pos + 4);
    case 64:
      return deserializeBoxSpreadElement(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for Argument`);
  }
}

function deserializeUpdateExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyUpdateExpression(pos, ast)));
  return node;
}

class LazyUpdateExpression {
  #pos;
  #state;
  #type = unset;
  #operator = unset;
  #prefix = unset;
  #argument = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "UpdateExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    operator: {
      enumerable: true,
      get() {
        if (this.#operator === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#operator = deserializeUpdateOperator(pos + 12);
            built.push(this.#operator);
          } finally {
            settle();
          }
        }
        return this.#operator;
      },
      set(value) {
        assign(value);
        this.#operator = value;
      },
    },
    prefix: {
      enumerable: true,
      get() {
        if (this.#prefix === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#prefix = deserializeBool(pos + 13);
            built.push(this.#prefix);
          } finally {
            settle();
          }
        }
        return this.#prefix;
      },
      set(value) {
        assign(value);
        this.#prefix = value;
      },
    },
    argument: {
      enumerable: true,
      get() {
        if (this.#argument === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#argument = deserializeSimpleAssignmentTarget(pos + 16);
            built.push(this.#argument);
          } finally {
            settle();
          }
        }
        return this.#argument;
      },
      set(value) {
        assign(value);
        this.#argument = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyUpdateExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeUnaryExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyUnaryExpression(pos, ast)));
  return node;
}

class LazyUnaryExpression {
  #pos;
  #state;
  #type = unset;
  #operator = unset;
  #argument = unset;
  #prefix = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "UnaryExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    operator: {
      enumerable: true,
      get() {
        if (this.#operator === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#operator = deserializeUnaryOperator(pos + 12);
            built.push(this.#operator);
          } finally {
            settle();
          }
        }
        return this.#operator;
      },
      set(value) {
        assign(value);
        this.#operator = value;
      },
    },
    argument: {
      enumerable: true,
      get() {
        if (this.#argument === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#argument = deserializeExpression(pos + 16);
            built.push(this.#argument);
          } finally {
            settle();
          }
        }
        return this.#argument;
      },
      set(value) {
        assign(value);
        this.#argument = value;
      },
    },
    prefix: {
      enumerable: true,
      get() {
        if (this.#prefix === unset) {
          enter(this.#state);
          building++;
          try {
            this.#prefix = true;
            built.push(this.#prefix);
          } finally {
            settle();
          }
        }
        return this.#prefix;
      },
      set(value) {
        assign(value);
        this.#prefix = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyUnaryExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeBinaryExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyBinaryExpression(pos, ast)));
  return node;
}

class LazyBinaryExpression {
  #pos;
  #state;
  #type = unset;
  #left = unset;
  #operator = unset;
  #right = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "BinaryExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    left: {
      enumerable: true,
      get() {
        if (this.#left === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#left = deserializeExpression(pos + 16);
            built.push(this.#left);
          } finally {
            settle();
          }
        }
        return this.#left;
      },
      set(value) {
        assign(value);
        this.#left = value;
      },
    },
    operator: {
      enumerable: true,
      get() {
        if (this.#operator === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#operator = deserializeBinaryOperator(pos + 12);
            built.push(this.#operator);
          } finally {
            settle();
          }
        }
        return this.#operator;
      },
      set(value) {
        assign(value);
        this.#operator = value;
      },
    },
    right: {
      enumerable: true,
      get() {
        if (this.#right === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#right = deserializeExpression(pos + 24);
            built.push(this.#right);
          } finally {
            settle();
          }
        }
        return this.#right;
      },
      set(value) {
        assign(value);
        this.#right = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyBinaryExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializePrivateInExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyPrivateInExpression(pos, ast)));
  return node;
}

class LazyPrivateInExpression {
  #pos;
  #state;
  #type = unset;
  #left = unset;
  #operator = unset;
  #right = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "BinaryExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    left: {
      enumerable: true,
      get() {
        if (this.#left === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#left = deserializePrivateIdentifier(pos + 12);
            built.push(this.#left);
          } finally {
            settle();
          }
        }
        return this.#left;
      },
      set(value) {
        assign(value);
        this.#left = value;
      },
    },
    operator: {
      enumerable: true,
      get() {
        if (this.#operator === unset) {
          enter(this.#state);
          building++;
          try {
            this.#operator = "in";
            built.push(this.#operator);
          } finally {
            settle();
          }
        }
        return this.#operator;
      },
      set(value) {
        assign(value);
        this.#operator = value;
      },
    },
    right: {
      enumerable: true,
      get() {
        if (this.#right === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#right = deserializeExpression(pos + 36);
            built.push(this.#right);
          } finally {
            settle();
          }
        }
        return this.#right;
      },
      set(value) {
        assign(value);
        this.#right = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyPrivateInExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeLogicalExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyLogicalExpression(pos, ast)));
  return node;
}

class LazyLogicalExpression {
  #pos;
  #state;
  #type = unset;
  #left = unset;
  #operator = unset;
  #right = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "LogicalExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    left: {
      enumerable: true,
      get() {
        if (this.#left === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#left = deserializeExpression(pos + 16);
            built.push(this.#left);
          } finally {
            settle();
          }
        }
        return this.#left;
      },
      set(value) {
        assign(value);
        this.#left = value;
      },
    },
    operator: {
      enumerable: true,
      get() {
        if (this.#operator === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#operator = deserializeLogicalOperator(pos + 12);
            built.push(this.#operator);
          } finally {
            settle();
          }
        }
        return this.#operator;
      },
      set(value) {
        assign(value);
        this.#operator = value;
      },
    },
    right: {
      enumerable: true,
      get() {
        if (this.#right === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#right = deserializeExpression(pos + 24);
            built.push(this.#right);
          } finally {
            settle();
          }
        }
        return this.#right;
      },
      set(value) {
        assign(value);
        this.#right = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyLogicalExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeConditionalExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyConditionalExpression(pos, ast)));
  return node;
}

class LazyConditionalExpression {
  #pos;
  #state;
  #type = unset;
  #test = unset;
  #consequent = unset;
  #alternate = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ConditionalExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    test: {
      enumerable: true,
      get() {
        if (this.#test === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#test = deserializeExpression(pos + 12);
            built.push(this.#test);
          } finally {
            settle();
          }
        }
        return this.#test;
      },
      set(value) {
        assign(value);
        this.#test = value;
      },
    },
    consequent: {
      enumerable: true,
      get() {
        if (this.#consequent === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#consequent = deserializeExpression(pos + 20);
            built.push(this.#consequent);
          } finally {
            settle();
          }
        }
        return this.#consequent;
      },
      set(value) {
        assign(value);
        this.#consequent = value;
      },
    },
    alternate: {
      enumerable: true,
      get() {
        if (this.#alternate === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#alternate = deserializeExpression(pos + 28);
            built.push(this.#alternate);
          } finally {
            settle();
          }
        }
        return this.#alternate;
      },
      set(value) {
        assign(value);
        this.#alternate = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyConditionalExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeAssignmentExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyAssignmentExpression(pos, ast)));
  return node;
}

class LazyAssignmentExpression {
  #pos;
  #state;
  #type = unset;
  #operator = unset;
  #left = unset;
  #right = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "AssignmentExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    operator: {
      enumerable: true,
      get() {
        if (this.#operator === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#operator = deserializeAssignmentOperator(pos + 12);
            built.push(this.#operator);
          } finally {
            settle();
          }
        }
        return this.#operator;
      },
      set(value) {
        assign(value);
        this.#operator = value;
      },
    },
    left: {
      enumerable: true,
      get() {
        if (this.#left === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#left = deserializeAssignmentTarget(pos + 16);
            built.push(this.#left);
          } finally {
            settle();
          }
        }
        return this.#left;
      },
      set(value) {
        assign(value);
        this.#left = value;
      },
    },
    right: {
      enumerable: true,
      get() {
        if (this.#right === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#right = deserializeExpression(pos + 24);
            built.push(this.#right);
          } finally {
            settle();
          }
        }
        return this.#right;
      },
      set(value) {
        assign(value);
        this.#right = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyAssignmentExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeAssignmentTarget(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxIdentifierReference(pos + 4);
    case 1:
      return deserializeBoxTSAsExpression(pos + 4);
    case 2:
      return deserializeBoxTSSatisfiesExpression(pos + 4);
    case 3:
      return deserializeBoxTSNonNullExpression(pos + 4);
    case 4:
      return deserializeBoxTSTypeAssertion(pos + 4);
    case 8:
      return deserializeBoxArrayAssignmentTarget(pos + 4);
    case 9:
      return deserializeBoxObjectAssignmentTarget(pos + 4);
    case 48:
      return deserializeBoxComputedMemberExpression(pos + 4);
    case 49:
      return deserializeBoxStaticMemberExpression(pos + 4);
    case 50:
      return deserializeBoxPrivateFieldExpression(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for AssignmentTarget`);
  }
}

function deserializeSimpleAssignmentTarget(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxIdentifierReference(pos + 4);
    case 1:
      return deserializeBoxTSAsExpression(pos + 4);
    case 2:
      return deserializeBoxTSSatisfiesExpression(pos + 4);
    case 3:
      return deserializeBoxTSNonNullExpression(pos + 4);
    case 4:
      return deserializeBoxTSTypeAssertion(pos + 4);
    case 48:
      return deserializeBoxComputedMemberExpression(pos + 4);
    case 49:
      return deserializeBoxStaticMemberExpression(pos + 4);
    case 50:
      return deserializeBoxPrivateFieldExpression(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for SimpleAssignmentTarget`);
  }
}

function deserializeArrayAssignmentTarget(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyArrayAssignmentTarget(pos, ast)));
  return node;
}

class LazyArrayAssignmentTarget {
  #pos;
  #state;
  #type = unset;
  #decorators = unset;
  #elements = unset;
  #optional = unset;
  #typeAnnotation = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ArrayPattern";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    decorators: {
      enumerable: true,
      get() {
        if (this.#decorators === unset) {
          enter(this.#state);
          building++;
          try {
            this.#decorators = [];
            built.push(this.#decorators);
          } finally {
            settle();
          }
        }
        return this.#decorators;
      },
      set(value) {
        assign(value);
        this.#decorators = value;
      },
    },
    elements: {
      enumerable: true,
      get() {
        if (this.#elements === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos,
              elements = deserializeVecArrayAssignmentTargetElement(pos + 12),
              rest = deserializeOptionBoxAssignmentTargetRest(pos + 28);
            rest !== null && elements.push(rest);
            this.#elements = elements;
            built.push(this.#elements);
          } finally {
            settle();
          }
        }
        return this.#elements;
      },
      set(value) {
        assign(value);
        this.#elements = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            this.#optional = false;
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            this.#typeAnnotation = null;
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyArrayAssignmentTarget.#descriptors);
    Object.freeze(this);
  }
}

function deserializeObjectAssignmentTarget(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyObjectAssignmentTarget(pos, ast)));
  return node;
}

class LazyObjectAssignmentTarget {
  #pos;
  #state;
  #type = unset;
  #decorators = unset;
  #properties = unset;
  #optional = unset;
  #typeAnnotation = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ObjectPattern";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    decorators: {
      enumerable: true,
      get() {
        if (this.#decorators === unset) {
          enter(this.#state);
          building++;
          try {
            this.#decorators = [];
            built.push(this.#decorators);
          } finally {
            settle();
          }
        }
        return this.#decorators;
      },
      set(value) {
        assign(value);
        this.#decorators = value;
      },
    },
    properties: {
      enumerable: true,
      get() {
        if (this.#properties === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos,
              properties = deserializeVecAssignmentTargetProperty(pos + 12),
              rest = deserializeOptionBoxAssignmentTargetRest(pos + 28);
            rest !== null && properties.push(rest);
            this.#properties = properties;
            built.push(this.#properties);
          } finally {
            settle();
          }
        }
        return this.#properties;
      },
      set(value) {
        assign(value);
        this.#properties = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            this.#optional = false;
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            this.#typeAnnotation = null;
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyObjectAssignmentTarget.#descriptors);
    Object.freeze(this);
  }
}

function deserializeAssignmentTargetRest(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyAssignmentTargetRest(pos, ast)));
  return node;
}

class LazyAssignmentTargetRest {
  #pos;
  #state;
  #type = unset;
  #decorators = unset;
  #argument = unset;
  #optional = unset;
  #typeAnnotation = unset;
  #value = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "RestElement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    decorators: {
      enumerable: true,
      get() {
        if (this.#decorators === unset) {
          enter(this.#state);
          building++;
          try {
            this.#decorators = [];
            built.push(this.#decorators);
          } finally {
            settle();
          }
        }
        return this.#decorators;
      },
      set(value) {
        assign(value);
        this.#decorators = value;
      },
    },
    argument: {
      enumerable: true,
      get() {
        if (this.#argument === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#argument = deserializeAssignmentTarget(pos + 12);
            built.push(this.#argument);
          } finally {
            settle();
          }
        }
        return this.#argument;
      },
      set(value) {
        assign(value);
        this.#argument = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            this.#optional = false;
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            this.#typeAnnotation = null;
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    value: {
      enumerable: true,
      get() {
        if (this.#value === unset) {
          enter(this.#state);
          building++;
          try {
            this.#value = null;
            built.push(this.#value);
          } finally {
            settle();
          }
        }
        return this.#value;
      },
      set(value) {
        assign(value);
        this.#value = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyAssignmentTargetRest.#descriptors);
    Object.freeze(this);
  }
}

function deserializeArrayAssignmentTargetElement(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxIdentifierReference(pos + 4);
    case 1:
      return deserializeBoxTSAsExpression(pos + 4);
    case 2:
      return deserializeBoxTSSatisfiesExpression(pos + 4);
    case 3:
      return deserializeBoxTSNonNullExpression(pos + 4);
    case 4:
      return deserializeBoxTSTypeAssertion(pos + 4);
    case 8:
      return deserializeBoxArrayAssignmentTarget(pos + 4);
    case 9:
      return deserializeBoxObjectAssignmentTarget(pos + 4);
    case 16:
      return deserializeBoxAssignmentTargetWithDefault(pos + 4);
    case 48:
      return deserializeBoxComputedMemberExpression(pos + 4);
    case 49:
      return deserializeBoxStaticMemberExpression(pos + 4);
    case 50:
      return deserializeBoxPrivateFieldExpression(pos + 4);
    case 65:
      return deserializeBoxElision(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for ArrayAssignmentTargetElement`);
  }
}

function deserializeAssignmentTargetMaybeDefault(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxIdentifierReference(pos + 4);
    case 1:
      return deserializeBoxTSAsExpression(pos + 4);
    case 2:
      return deserializeBoxTSSatisfiesExpression(pos + 4);
    case 3:
      return deserializeBoxTSNonNullExpression(pos + 4);
    case 4:
      return deserializeBoxTSTypeAssertion(pos + 4);
    case 8:
      return deserializeBoxArrayAssignmentTarget(pos + 4);
    case 9:
      return deserializeBoxObjectAssignmentTarget(pos + 4);
    case 16:
      return deserializeBoxAssignmentTargetWithDefault(pos + 4);
    case 48:
      return deserializeBoxComputedMemberExpression(pos + 4);
    case 49:
      return deserializeBoxStaticMemberExpression(pos + 4);
    case 50:
      return deserializeBoxPrivateFieldExpression(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for AssignmentTargetMaybeDefault`);
  }
}

function deserializeAssignmentTargetWithDefault(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyAssignmentTargetWithDefault(pos, ast)));
  return node;
}

class LazyAssignmentTargetWithDefault {
  #pos;
  #state;
  #type = unset;
  #decorators = unset;
  #left = unset;
  #right = unset;
  #optional = unset;
  #typeAnnotation = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "AssignmentPattern";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    decorators: {
      enumerable: true,
      get() {
        if (this.#decorators === unset) {
          enter(this.#state);
          building++;
          try {
            this.#decorators = [];
            built.push(this.#decorators);
          } finally {
            settle();
          }
        }
        return this.#decorators;
      },
      set(value) {
        assign(value);
        this.#decorators = value;
      },
    },
    left: {
      enumerable: true,
      get() {
        if (this.#left === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#left = deserializeAssignmentTarget(pos + 12);
            built.push(this.#left);
          } finally {
            settle();
          }
        }
        return this.#left;
      },
      set(value) {
        assign(value);
        this.#left = value;
      },
    },
    right: {
      enumerable: true,
      get() {
        if (this.#right === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#right = deserializeExpression(pos + 20);
            built.push(this.#right);
          } finally {
            settle();
          }
        }
        return this.#right;
      },
      set(value) {
        assign(value);
        this.#right = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            this.#optional = false;
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            this.#typeAnnotation = null;
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyAssignmentTargetWithDefault.#descriptors);
    Object.freeze(this);
  }
}

function deserializeAssignmentTargetProperty(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxAssignmentTargetPropertyIdentifier(pos + 4);
    case 1:
      return deserializeBoxAssignmentTargetPropertyProperty(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for AssignmentTargetProperty`);
  }
}

function deserializeAssignmentTargetPropertyIdentifier(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyAssignmentTargetPropertyIdentifier(pos, ast)));
  return node;
}

class LazyAssignmentTargetPropertyIdentifier {
  #pos;
  #state;
  #type = unset;
  #kind = unset;
  #key = unset;
  #value = unset;
  #method = unset;
  #shorthand = unset;
  #computed = unset;
  #optional = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "Property";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    kind: {
      enumerable: true,
      get() {
        if (this.#kind === unset) {
          enter(this.#state);
          building++;
          try {
            this.#kind = "init";
            built.push(this.#kind);
          } finally {
            settle();
          }
        }
        return this.#kind;
      },
      set(value) {
        assign(value);
        this.#kind = value;
      },
    },
    key: {
      enumerable: true,
      get() {
        if (this.#key === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#key = deserializeIdentifierReference(pos + 12);
            built.push(this.#key);
          } finally {
            settle();
          }
        }
        return this.#key;
      },
      set(value) {
        assign(value);
        this.#key = value;
      },
    },
    value: {
      enumerable: true,
      get() {
        if (this.#value === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos,
              value = {
                type: "Identifier",
                decorators: [],
                name: this.key.name,
                optional: false,
                typeAnnotation: null,
                start: this.key.start,
                end: this.key.end,
              },
              init = deserializeOptionExpression(pos + 40);
            init !== null &&
              (value = {
                type: "AssignmentPattern",
                decorators: [],
                left: value,
                right: init,
                optional: false,
                typeAnnotation: null,
                start: this.start,
                end: this.end,
              });
            this.#value = value;
            built.push(this.#value);
          } finally {
            settle();
          }
        }
        return this.#value;
      },
      set(value) {
        assign(value);
        this.#value = value;
      },
    },
    method: {
      enumerable: true,
      get() {
        if (this.#method === unset) {
          enter(this.#state);
          building++;
          try {
            this.#method = false;
            built.push(this.#method);
          } finally {
            settle();
          }
        }
        return this.#method;
      },
      set(value) {
        assign(value);
        this.#method = value;
      },
    },
    shorthand: {
      enumerable: true,
      get() {
        if (this.#shorthand === unset) {
          enter(this.#state);
          building++;
          try {
            this.#shorthand = true;
            built.push(this.#shorthand);
          } finally {
            settle();
          }
        }
        return this.#shorthand;
      },
      set(value) {
        assign(value);
        this.#shorthand = value;
      },
    },
    computed: {
      enumerable: true,
      get() {
        if (this.#computed === unset) {
          enter(this.#state);
          building++;
          try {
            this.#computed = false;
            built.push(this.#computed);
          } finally {
            settle();
          }
        }
        return this.#computed;
      },
      set(value) {
        assign(value);
        this.#computed = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            this.#optional = false;
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyAssignmentTargetPropertyIdentifier.#descriptors);
    Object.freeze(this);
  }
}

function deserializeAssignmentTargetPropertyProperty(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyAssignmentTargetPropertyProperty(pos, ast)));
  return node;
}

class LazyAssignmentTargetPropertyProperty {
  #pos;
  #state;
  #type = unset;
  #kind = unset;
  #key = unset;
  #value = unset;
  #method = unset;
  #shorthand = unset;
  #computed = unset;
  #optional = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "Property";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    kind: {
      enumerable: true,
      get() {
        if (this.#kind === unset) {
          enter(this.#state);
          building++;
          try {
            this.#kind = "init";
            built.push(this.#kind);
          } finally {
            settle();
          }
        }
        return this.#kind;
      },
      set(value) {
        assign(value);
        this.#kind = value;
      },
    },
    key: {
      enumerable: true,
      get() {
        if (this.#key === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#key = deserializePropertyKey(pos + 12);
            built.push(this.#key);
          } finally {
            settle();
          }
        }
        return this.#key;
      },
      set(value) {
        assign(value);
        this.#key = value;
      },
    },
    value: {
      enumerable: true,
      get() {
        if (this.#value === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#value = deserializeAssignmentTargetMaybeDefault(pos + 20);
            built.push(this.#value);
          } finally {
            settle();
          }
        }
        return this.#value;
      },
      set(value) {
        assign(value);
        this.#value = value;
      },
    },
    method: {
      enumerable: true,
      get() {
        if (this.#method === unset) {
          enter(this.#state);
          building++;
          try {
            this.#method = false;
            built.push(this.#method);
          } finally {
            settle();
          }
        }
        return this.#method;
      },
      set(value) {
        assign(value);
        this.#method = value;
      },
    },
    shorthand: {
      enumerable: true,
      get() {
        if (this.#shorthand === unset) {
          enter(this.#state);
          building++;
          try {
            this.#shorthand = false;
            built.push(this.#shorthand);
          } finally {
            settle();
          }
        }
        return this.#shorthand;
      },
      set(value) {
        assign(value);
        this.#shorthand = value;
      },
    },
    computed: {
      enumerable: true,
      get() {
        if (this.#computed === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#computed = uint8[pos + 12] < 64;
            built.push(this.#computed);
          } finally {
            settle();
          }
        }
        return this.#computed;
      },
      set(value) {
        assign(value);
        this.#computed = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            this.#optional = false;
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyAssignmentTargetPropertyProperty.#descriptors);
    Object.freeze(this);
  }
}

function deserializeSequenceExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazySequenceExpression(pos, ast)));
  return node;
}

class LazySequenceExpression {
  #pos;
  #state;
  #type = unset;
  #expressions = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "SequenceExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    expressions: {
      enumerable: true,
      get() {
        if (this.#expressions === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#expressions = deserializeVecExpression(pos + 12);
            built.push(this.#expressions);
          } finally {
            settle();
          }
        }
        return this.#expressions;
      },
      set(value) {
        assign(value);
        this.#expressions = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazySequenceExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeSuper(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazySuper(pos, ast)));
  return node;
}

class LazySuper {
  #pos;
  #state;
  #type = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "Super";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazySuper.#descriptors);
    Object.freeze(this);
  }
}

function deserializeAwaitExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyAwaitExpression(pos, ast)));
  return node;
}

class LazyAwaitExpression {
  #pos;
  #state;
  #type = unset;
  #argument = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "AwaitExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    argument: {
      enumerable: true,
      get() {
        if (this.#argument === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#argument = deserializeExpression(pos + 12);
            built.push(this.#argument);
          } finally {
            settle();
          }
        }
        return this.#argument;
      },
      set(value) {
        assign(value);
        this.#argument = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyAwaitExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeChainExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyChainExpression(pos, ast)));
  return node;
}

class LazyChainExpression {
  #pos;
  #state;
  #type = unset;
  #expression = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ChainExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    expression: {
      enumerable: true,
      get() {
        if (this.#expression === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#expression = deserializeChainElement(pos + 12);
            built.push(this.#expression);
          } finally {
            settle();
          }
        }
        return this.#expression;
      },
      set(value) {
        assign(value);
        this.#expression = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyChainExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeChainElement(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxCallExpression(pos + 4);
    case 1:
      return deserializeBoxTSNonNullExpression(pos + 4);
    case 48:
      return deserializeBoxComputedMemberExpression(pos + 4);
    case 49:
      return deserializeBoxStaticMemberExpression(pos + 4);
    case 50:
      return deserializeBoxPrivateFieldExpression(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for ChainElement`);
  }
}

function deserializeParenthesizedExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  if (node === void 0) {
    node = buildParenthesizedExpression(pos);
    nodes.set(key, node);
    built.push(node);
  }
  return node;
}

function buildParenthesizedExpression(pos) {
  let node;
  node = {
    type: "ParenthesizedExpression",
    expression: null,
    start: deserializeI32(pos),
    end: deserializeI32(pos + 4),
  };
  node.expression = deserializeExpression(pos + 12);
  return node;
}

function deserializeStatement(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxBlockStatement(pos + 4);
    case 1:
      return deserializeBoxBreakStatement(pos + 4);
    case 2:
      return deserializeBoxContinueStatement(pos + 4);
    case 3:
      return deserializeBoxDebuggerStatement(pos + 4);
    case 4:
      return deserializeBoxDoWhileStatement(pos + 4);
    case 5:
      return deserializeBoxEmptyStatement(pos + 4);
    case 6:
      return deserializeBoxExpressionStatement(pos + 4);
    case 7:
      return deserializeBoxForInStatement(pos + 4);
    case 8:
      return deserializeBoxForOfStatement(pos + 4);
    case 9:
      return deserializeBoxForStatement(pos + 4);
    case 10:
      return deserializeBoxIfStatement(pos + 4);
    case 11:
      return deserializeBoxLabeledStatement(pos + 4);
    case 12:
      return deserializeBoxReturnStatement(pos + 4);
    case 13:
      return deserializeBoxSwitchStatement(pos + 4);
    case 14:
      return deserializeBoxThrowStatement(pos + 4);
    case 15:
      return deserializeBoxTryStatement(pos + 4);
    case 16:
      return deserializeBoxWhileStatement(pos + 4);
    case 17:
      return deserializeBoxWithStatement(pos + 4);
    case 32:
      return deserializeBoxVariableDeclaration(pos + 4);
    case 33:
      return deserializeBoxFunction(pos + 4);
    case 34:
      return deserializeBoxClass(pos + 4);
    case 35:
      return deserializeBoxTSTypeAliasDeclaration(pos + 4);
    case 36:
      return deserializeBoxTSInterfaceDeclaration(pos + 4);
    case 37:
      return deserializeBoxTSEnumDeclaration(pos + 4);
    case 38:
      return deserializeBoxTSExternalModuleDeclaration(pos + 4);
    case 39:
      return deserializeBoxTSNamespaceDeclaration(pos + 4);
    case 40:
      return deserializeBoxTSGlobalDeclaration(pos + 4);
    case 41:
      return deserializeBoxTSImportEqualsDeclaration(pos + 4);
    case 64:
      return deserializeBoxImportDeclaration(pos + 4);
    case 65:
      return deserializeBoxExportAllDeclaration(pos + 4);
    case 66:
      return deserializeBoxExportDefaultDeclaration(pos + 4);
    case 67:
      return deserializeBoxExportDeclaration(pos + 4);
    case 68:
      return deserializeBoxExportNamedDeclaration(pos + 4);
    case 69:
      return deserializeBoxExportFromDeclaration(pos + 4);
    case 70:
      return deserializeBoxTSExportAssignment(pos + 4);
    case 71:
      return deserializeBoxTSNamespaceExportDeclaration(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for Statement`);
  }
}

function deserializeDirective(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyDirective(pos, ast)));
  return node;
}

class LazyDirective {
  #pos;
  #state;
  #type = unset;
  #expression = unset;
  #directive = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ExpressionStatement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    expression: {
      enumerable: true,
      get() {
        if (this.#expression === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#expression = deserializeStringLiteral(pos + 12);
            built.push(this.#expression);
          } finally {
            settle();
          }
        }
        return this.#expression;
      },
      set(value) {
        assign(value);
        this.#expression = value;
      },
    },
    directive: {
      enumerable: true,
      get() {
        if (this.#directive === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#directive = deserializeStr(pos + 44);
            built.push(this.#directive);
          } finally {
            settle();
          }
        }
        return this.#directive;
      },
      set(value) {
        assign(value);
        this.#directive = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyDirective.#descriptors);
    Object.freeze(this);
  }
}

function deserializeHashbang(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyHashbang(pos, ast)));
  return node;
}

class LazyHashbang {
  #pos;
  #state;
  #type = unset;
  #value = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "Hashbang";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    value: {
      enumerable: true,
      get() {
        if (this.#value === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#value = deserializeStr(pos + 12);
            built.push(this.#value);
          } finally {
            settle();
          }
        }
        return this.#value;
      },
      set(value) {
        assign(value);
        this.#value = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyHashbang.#descriptors);
    Object.freeze(this);
  }
}

function deserializeBlockStatement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyBlockStatement(pos, ast)));
  return node;
}

class LazyBlockStatement {
  #pos;
  #state;
  #type = unset;
  #body = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "BlockStatement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    body: {
      enumerable: true,
      get() {
        if (this.#body === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#body = deserializeVecStatement(pos + 16);
            built.push(this.#body);
          } finally {
            settle();
          }
        }
        return this.#body;
      },
      set(value) {
        assign(value);
        this.#body = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyBlockStatement.#descriptors);
    Object.freeze(this);
  }
}

function deserializeDeclaration(pos) {
  switch (uint8[pos]) {
    case 32:
      return deserializeBoxVariableDeclaration(pos + 4);
    case 33:
      return deserializeBoxFunction(pos + 4);
    case 34:
      return deserializeBoxClass(pos + 4);
    case 35:
      return deserializeBoxTSTypeAliasDeclaration(pos + 4);
    case 36:
      return deserializeBoxTSInterfaceDeclaration(pos + 4);
    case 37:
      return deserializeBoxTSEnumDeclaration(pos + 4);
    case 38:
      return deserializeBoxTSExternalModuleDeclaration(pos + 4);
    case 39:
      return deserializeBoxTSNamespaceDeclaration(pos + 4);
    case 40:
      return deserializeBoxTSGlobalDeclaration(pos + 4);
    case 41:
      return deserializeBoxTSImportEqualsDeclaration(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for Declaration`);
  }
}

function deserializeVariableDeclaration(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyVariableDeclaration(pos, ast)));
  return node;
}

class LazyVariableDeclaration {
  #pos;
  #state;
  #type = unset;
  #kind = unset;
  #declarations = unset;
  #declare = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "VariableDeclaration";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    kind: {
      enumerable: true,
      get() {
        if (this.#kind === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#kind = deserializeVariableDeclarationKind(pos + 12);
            built.push(this.#kind);
          } finally {
            settle();
          }
        }
        return this.#kind;
      },
      set(value) {
        assign(value);
        this.#kind = value;
      },
    },
    declarations: {
      enumerable: true,
      get() {
        if (this.#declarations === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#declarations = deserializeVecVariableDeclarator(pos + 16);
            built.push(this.#declarations);
          } finally {
            settle();
          }
        }
        return this.#declarations;
      },
      set(value) {
        assign(value);
        this.#declarations = value;
      },
    },
    declare: {
      enumerable: true,
      get() {
        if (this.#declare === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#declare = deserializeBool(pos + 13);
            built.push(this.#declare);
          } finally {
            settle();
          }
        }
        return this.#declare;
      },
      set(value) {
        assign(value);
        this.#declare = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyVariableDeclaration.#descriptors);
    Object.freeze(this);
  }
}

function deserializeVariableDeclarationKind(pos) {
  switch (uint8[pos]) {
    case 0:
      return "var";
    case 1:
      return "let";
    case 2:
      return "const";
    case 3:
      return "using";
    case 4:
      return "await using";
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for VariableDeclarationKind`);
  }
}

function deserializeVariableDeclarator(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyVariableDeclarator(pos, ast)));
  return node;
}

class LazyVariableDeclarator {
  #pos;
  #state;
  #type = unset;
  #id = unset;
  #init = unset;
  #definite = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "VariableDeclarator";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    id: {
      enumerable: true,
      get() {
        if (this.#id === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos,
              pattern = deserializeBindingPattern(pos + 16);
            {
              let typeAnnotation = deserializeOptionBoxTSTypeAnnotation(pos + 24);
              if (typeAnnotation !== null) {
                pattern.typeAnnotation = typeAnnotation;
                pattern.end = typeAnnotation.end;
              }
            }
            this.#id = pattern;
            built.push(this.#id);
          } finally {
            settle();
          }
        }
        return this.#id;
      },
      set(value) {
        assign(value);
        this.#id = value;
      },
    },
    init: {
      enumerable: true,
      get() {
        if (this.#init === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#init = deserializeOptionExpression(pos + 28);
            built.push(this.#init);
          } finally {
            settle();
          }
        }
        return this.#init;
      },
      set(value) {
        assign(value);
        this.#init = value;
      },
    },
    definite: {
      enumerable: true,
      get() {
        if (this.#definite === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#definite = deserializeBool(pos + 12);
            built.push(this.#definite);
          } finally {
            settle();
          }
        }
        return this.#definite;
      },
      set(value) {
        assign(value);
        this.#definite = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyVariableDeclarator.#descriptors);
    Object.freeze(this);
  }
}

function deserializeEmptyStatement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyEmptyStatement(pos, ast)));
  return node;
}

class LazyEmptyStatement {
  #pos;
  #state;
  #type = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "EmptyStatement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyEmptyStatement.#descriptors);
    Object.freeze(this);
  }
}

function deserializeExpressionStatement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyExpressionStatement(pos, ast)));
  return node;
}

class LazyExpressionStatement {
  #pos;
  #state;
  #type = unset;
  #expression = unset;
  #directive = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ExpressionStatement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    expression: {
      enumerable: true,
      get() {
        if (this.#expression === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#expression = deserializeExpression(pos + 12);
            built.push(this.#expression);
          } finally {
            settle();
          }
        }
        return this.#expression;
      },
      set(value) {
        assign(value);
        this.#expression = value;
      },
    },
    directive: {
      enumerable: true,
      get() {
        if (this.#directive === unset) {
          enter(this.#state);
          building++;
          try {
            this.#directive = null;
            built.push(this.#directive);
          } finally {
            settle();
          }
        }
        return this.#directive;
      },
      set(value) {
        assign(value);
        this.#directive = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyExpressionStatement.#descriptors);
    Object.freeze(this);
  }
}

function deserializeIfStatement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyIfStatement(pos, ast)));
  return node;
}

class LazyIfStatement {
  #pos;
  #state;
  #type = unset;
  #test = unset;
  #consequent = unset;
  #alternate = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "IfStatement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    test: {
      enumerable: true,
      get() {
        if (this.#test === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#test = deserializeExpression(pos + 12);
            built.push(this.#test);
          } finally {
            settle();
          }
        }
        return this.#test;
      },
      set(value) {
        assign(value);
        this.#test = value;
      },
    },
    consequent: {
      enumerable: true,
      get() {
        if (this.#consequent === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#consequent = deserializeStatement(pos + 20);
            built.push(this.#consequent);
          } finally {
            settle();
          }
        }
        return this.#consequent;
      },
      set(value) {
        assign(value);
        this.#consequent = value;
      },
    },
    alternate: {
      enumerable: true,
      get() {
        if (this.#alternate === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#alternate = deserializeOptionStatement(pos + 28);
            built.push(this.#alternate);
          } finally {
            settle();
          }
        }
        return this.#alternate;
      },
      set(value) {
        assign(value);
        this.#alternate = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyIfStatement.#descriptors);
    Object.freeze(this);
  }
}

function deserializeDoWhileStatement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyDoWhileStatement(pos, ast)));
  return node;
}

class LazyDoWhileStatement {
  #pos;
  #state;
  #type = unset;
  #body = unset;
  #test = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "DoWhileStatement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    body: {
      enumerable: true,
      get() {
        if (this.#body === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#body = deserializeStatement(pos + 12);
            built.push(this.#body);
          } finally {
            settle();
          }
        }
        return this.#body;
      },
      set(value) {
        assign(value);
        this.#body = value;
      },
    },
    test: {
      enumerable: true,
      get() {
        if (this.#test === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#test = deserializeExpression(pos + 20);
            built.push(this.#test);
          } finally {
            settle();
          }
        }
        return this.#test;
      },
      set(value) {
        assign(value);
        this.#test = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyDoWhileStatement.#descriptors);
    Object.freeze(this);
  }
}

function deserializeWhileStatement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyWhileStatement(pos, ast)));
  return node;
}

class LazyWhileStatement {
  #pos;
  #state;
  #type = unset;
  #test = unset;
  #body = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "WhileStatement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    test: {
      enumerable: true,
      get() {
        if (this.#test === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#test = deserializeExpression(pos + 12);
            built.push(this.#test);
          } finally {
            settle();
          }
        }
        return this.#test;
      },
      set(value) {
        assign(value);
        this.#test = value;
      },
    },
    body: {
      enumerable: true,
      get() {
        if (this.#body === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#body = deserializeStatement(pos + 20);
            built.push(this.#body);
          } finally {
            settle();
          }
        }
        return this.#body;
      },
      set(value) {
        assign(value);
        this.#body = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyWhileStatement.#descriptors);
    Object.freeze(this);
  }
}

function deserializeForStatement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyForStatement(pos, ast)));
  return node;
}

class LazyForStatement {
  #pos;
  #state;
  #type = unset;
  #init = unset;
  #test = unset;
  #update = unset;
  #body = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ForStatement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    init: {
      enumerable: true,
      get() {
        if (this.#init === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#init = deserializeOptionForStatementInit(pos + 16);
            built.push(this.#init);
          } finally {
            settle();
          }
        }
        return this.#init;
      },
      set(value) {
        assign(value);
        this.#init = value;
      },
    },
    test: {
      enumerable: true,
      get() {
        if (this.#test === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#test = deserializeOptionExpression(pos + 24);
            built.push(this.#test);
          } finally {
            settle();
          }
        }
        return this.#test;
      },
      set(value) {
        assign(value);
        this.#test = value;
      },
    },
    update: {
      enumerable: true,
      get() {
        if (this.#update === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#update = deserializeOptionExpression(pos + 32);
            built.push(this.#update);
          } finally {
            settle();
          }
        }
        return this.#update;
      },
      set(value) {
        assign(value);
        this.#update = value;
      },
    },
    body: {
      enumerable: true,
      get() {
        if (this.#body === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#body = deserializeStatement(pos + 40);
            built.push(this.#body);
          } finally {
            settle();
          }
        }
        return this.#body;
      },
      set(value) {
        assign(value);
        this.#body = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyForStatement.#descriptors);
    Object.freeze(this);
  }
}

function deserializeForStatementInit(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxBooleanLiteral(pos + 4);
    case 1:
      return deserializeBoxNullLiteral(pos + 4);
    case 2:
      return deserializeBoxNumericLiteral(pos + 4);
    case 3:
      return deserializeBoxBigIntLiteral(pos + 4);
    case 4:
      return deserializeBoxRegExpLiteral(pos + 4);
    case 5:
      return deserializeBoxStringLiteral(pos + 4);
    case 6:
      return deserializeBoxTemplateLiteral(pos + 4);
    case 7:
      return deserializeBoxIdentifierReference(pos + 4);
    case 8:
      return deserializeBoxSuper(pos + 4);
    case 9:
      return deserializeBoxArrayExpression(pos + 4);
    case 10:
      return deserializeBoxArrowFunctionExpression(pos + 4);
    case 11:
      return deserializeBoxAssignmentExpression(pos + 4);
    case 12:
      return deserializeBoxAwaitExpression(pos + 4);
    case 13:
      return deserializeBoxBinaryExpression(pos + 4);
    case 14:
      return deserializeBoxCallExpression(pos + 4);
    case 15:
      return deserializeBoxChainExpression(pos + 4);
    case 16:
      return deserializeBoxClass(pos + 4);
    case 17:
      return deserializeBoxConditionalExpression(pos + 4);
    case 18:
      return deserializeBoxFunction(pos + 4);
    case 19:
      return deserializeBoxImportExpression(pos + 4);
    case 20:
      return deserializeBoxLogicalExpression(pos + 4);
    case 21:
      return deserializeBoxNewExpression(pos + 4);
    case 22:
      return deserializeBoxObjectExpression(pos + 4);
    case 23:
      return deserializeBoxParenthesizedExpression(pos + 4);
    case 24:
      return deserializeBoxSequenceExpression(pos + 4);
    case 25:
      return deserializeBoxTaggedTemplateExpression(pos + 4);
    case 26:
      return deserializeBoxThisExpression(pos + 4);
    case 27:
      return deserializeBoxUnaryExpression(pos + 4);
    case 28:
      return deserializeBoxUpdateExpression(pos + 4);
    case 29:
      return deserializeBoxYieldExpression(pos + 4);
    case 30:
      return deserializeBoxPrivateInExpression(pos + 4);
    case 31:
      return deserializeBoxImportMeta(pos + 4);
    case 32:
      return deserializeBoxNewTarget(pos + 4);
    case 33:
      return deserializeBoxJSXElement(pos + 4);
    case 34:
      return deserializeBoxJSXFragment(pos + 4);
    case 35:
      return deserializeBoxTSAsExpression(pos + 4);
    case 36:
      return deserializeBoxTSSatisfiesExpression(pos + 4);
    case 37:
      return deserializeBoxTSTypeAssertion(pos + 4);
    case 38:
      return deserializeBoxTSNonNullExpression(pos + 4);
    case 39:
      return deserializeBoxTSInstantiationExpression(pos + 4);
    case 40:
      return deserializeBoxV8IntrinsicExpression(pos + 4);
    case 48:
      return deserializeBoxComputedMemberExpression(pos + 4);
    case 49:
      return deserializeBoxStaticMemberExpression(pos + 4);
    case 50:
      return deserializeBoxPrivateFieldExpression(pos + 4);
    case 64:
      return deserializeBoxVariableDeclaration(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for ForStatementInit`);
  }
}

function deserializeForInStatement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyForInStatement(pos, ast)));
  return node;
}

class LazyForInStatement {
  #pos;
  #state;
  #type = unset;
  #left = unset;
  #right = unset;
  #body = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ForInStatement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    left: {
      enumerable: true,
      get() {
        if (this.#left === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#left = deserializeForStatementLeft(pos + 16);
            built.push(this.#left);
          } finally {
            settle();
          }
        }
        return this.#left;
      },
      set(value) {
        assign(value);
        this.#left = value;
      },
    },
    right: {
      enumerable: true,
      get() {
        if (this.#right === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#right = deserializeExpression(pos + 24);
            built.push(this.#right);
          } finally {
            settle();
          }
        }
        return this.#right;
      },
      set(value) {
        assign(value);
        this.#right = value;
      },
    },
    body: {
      enumerable: true,
      get() {
        if (this.#body === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#body = deserializeStatement(pos + 32);
            built.push(this.#body);
          } finally {
            settle();
          }
        }
        return this.#body;
      },
      set(value) {
        assign(value);
        this.#body = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyForInStatement.#descriptors);
    Object.freeze(this);
  }
}

function deserializeForStatementLeft(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxIdentifierReference(pos + 4);
    case 1:
      return deserializeBoxTSAsExpression(pos + 4);
    case 2:
      return deserializeBoxTSSatisfiesExpression(pos + 4);
    case 3:
      return deserializeBoxTSNonNullExpression(pos + 4);
    case 4:
      return deserializeBoxTSTypeAssertion(pos + 4);
    case 8:
      return deserializeBoxArrayAssignmentTarget(pos + 4);
    case 9:
      return deserializeBoxObjectAssignmentTarget(pos + 4);
    case 16:
      return deserializeBoxVariableDeclaration(pos + 4);
    case 48:
      return deserializeBoxComputedMemberExpression(pos + 4);
    case 49:
      return deserializeBoxStaticMemberExpression(pos + 4);
    case 50:
      return deserializeBoxPrivateFieldExpression(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for ForStatementLeft`);
  }
}

function deserializeForOfStatement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyForOfStatement(pos, ast)));
  return node;
}

class LazyForOfStatement {
  #pos;
  #state;
  #type = unset;
  #await = unset;
  #left = unset;
  #right = unset;
  #body = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ForOfStatement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    await: {
      enumerable: true,
      get() {
        if (this.#await === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#await = deserializeBool(pos + 40);
            built.push(this.#await);
          } finally {
            settle();
          }
        }
        return this.#await;
      },
      set(value) {
        assign(value);
        this.#await = value;
      },
    },
    left: {
      enumerable: true,
      get() {
        if (this.#left === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#left = deserializeForStatementLeft(pos + 16);
            built.push(this.#left);
          } finally {
            settle();
          }
        }
        return this.#left;
      },
      set(value) {
        assign(value);
        this.#left = value;
      },
    },
    right: {
      enumerable: true,
      get() {
        if (this.#right === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#right = deserializeExpression(pos + 24);
            built.push(this.#right);
          } finally {
            settle();
          }
        }
        return this.#right;
      },
      set(value) {
        assign(value);
        this.#right = value;
      },
    },
    body: {
      enumerable: true,
      get() {
        if (this.#body === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#body = deserializeStatement(pos + 32);
            built.push(this.#body);
          } finally {
            settle();
          }
        }
        return this.#body;
      },
      set(value) {
        assign(value);
        this.#body = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyForOfStatement.#descriptors);
    Object.freeze(this);
  }
}

function deserializeContinueStatement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyContinueStatement(pos, ast)));
  return node;
}

class LazyContinueStatement {
  #pos;
  #state;
  #type = unset;
  #label = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ContinueStatement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    label: {
      enumerable: true,
      get() {
        if (this.#label === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#label = deserializeOptionLabelIdentifier(pos + 12);
            built.push(this.#label);
          } finally {
            settle();
          }
        }
        return this.#label;
      },
      set(value) {
        assign(value);
        this.#label = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyContinueStatement.#descriptors);
    Object.freeze(this);
  }
}

function deserializeBreakStatement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyBreakStatement(pos, ast)));
  return node;
}

class LazyBreakStatement {
  #pos;
  #state;
  #type = unset;
  #label = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "BreakStatement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    label: {
      enumerable: true,
      get() {
        if (this.#label === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#label = deserializeOptionLabelIdentifier(pos + 12);
            built.push(this.#label);
          } finally {
            settle();
          }
        }
        return this.#label;
      },
      set(value) {
        assign(value);
        this.#label = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyBreakStatement.#descriptors);
    Object.freeze(this);
  }
}

function deserializeReturnStatement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyReturnStatement(pos, ast)));
  return node;
}

class LazyReturnStatement {
  #pos;
  #state;
  #type = unset;
  #argument = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ReturnStatement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    argument: {
      enumerable: true,
      get() {
        if (this.#argument === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#argument = deserializeOptionExpression(pos + 12);
            built.push(this.#argument);
          } finally {
            settle();
          }
        }
        return this.#argument;
      },
      set(value) {
        assign(value);
        this.#argument = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyReturnStatement.#descriptors);
    Object.freeze(this);
  }
}

function deserializeWithStatement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyWithStatement(pos, ast)));
  return node;
}

class LazyWithStatement {
  #pos;
  #state;
  #type = unset;
  #object = unset;
  #body = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "WithStatement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    object: {
      enumerable: true,
      get() {
        if (this.#object === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#object = deserializeExpression(pos + 16);
            built.push(this.#object);
          } finally {
            settle();
          }
        }
        return this.#object;
      },
      set(value) {
        assign(value);
        this.#object = value;
      },
    },
    body: {
      enumerable: true,
      get() {
        if (this.#body === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#body = deserializeStatement(pos + 24);
            built.push(this.#body);
          } finally {
            settle();
          }
        }
        return this.#body;
      },
      set(value) {
        assign(value);
        this.#body = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyWithStatement.#descriptors);
    Object.freeze(this);
  }
}

function deserializeSwitchStatement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazySwitchStatement(pos, ast)));
  return node;
}

class LazySwitchStatement {
  #pos;
  #state;
  #type = unset;
  #discriminant = unset;
  #cases = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "SwitchStatement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    discriminant: {
      enumerable: true,
      get() {
        if (this.#discriminant === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#discriminant = deserializeExpression(pos + 16);
            built.push(this.#discriminant);
          } finally {
            settle();
          }
        }
        return this.#discriminant;
      },
      set(value) {
        assign(value);
        this.#discriminant = value;
      },
    },
    cases: {
      enumerable: true,
      get() {
        if (this.#cases === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#cases = deserializeVecSwitchCase(pos + 24);
            built.push(this.#cases);
          } finally {
            settle();
          }
        }
        return this.#cases;
      },
      set(value) {
        assign(value);
        this.#cases = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazySwitchStatement.#descriptors);
    Object.freeze(this);
  }
}

function deserializeSwitchCase(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazySwitchCase(pos, ast)));
  return node;
}

class LazySwitchCase {
  #pos;
  #state;
  #type = unset;
  #test = unset;
  #consequent = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "SwitchCase";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    test: {
      enumerable: true,
      get() {
        if (this.#test === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#test = deserializeOptionExpression(pos + 12);
            built.push(this.#test);
          } finally {
            settle();
          }
        }
        return this.#test;
      },
      set(value) {
        assign(value);
        this.#test = value;
      },
    },
    consequent: {
      enumerable: true,
      get() {
        if (this.#consequent === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#consequent = deserializeVecStatement(pos + 20);
            built.push(this.#consequent);
          } finally {
            settle();
          }
        }
        return this.#consequent;
      },
      set(value) {
        assign(value);
        this.#consequent = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazySwitchCase.#descriptors);
    Object.freeze(this);
  }
}

function deserializeLabeledStatement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyLabeledStatement(pos, ast)));
  return node;
}

class LazyLabeledStatement {
  #pos;
  #state;
  #type = unset;
  #label = unset;
  #body = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "LabeledStatement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    label: {
      enumerable: true,
      get() {
        if (this.#label === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#label = deserializeLabelIdentifier(pos + 12);
            built.push(this.#label);
          } finally {
            settle();
          }
        }
        return this.#label;
      },
      set(value) {
        assign(value);
        this.#label = value;
      },
    },
    body: {
      enumerable: true,
      get() {
        if (this.#body === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#body = deserializeStatement(pos + 40);
            built.push(this.#body);
          } finally {
            settle();
          }
        }
        return this.#body;
      },
      set(value) {
        assign(value);
        this.#body = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyLabeledStatement.#descriptors);
    Object.freeze(this);
  }
}

function deserializeThrowStatement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyThrowStatement(pos, ast)));
  return node;
}

class LazyThrowStatement {
  #pos;
  #state;
  #type = unset;
  #argument = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ThrowStatement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    argument: {
      enumerable: true,
      get() {
        if (this.#argument === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#argument = deserializeExpression(pos + 12);
            built.push(this.#argument);
          } finally {
            settle();
          }
        }
        return this.#argument;
      },
      set(value) {
        assign(value);
        this.#argument = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyThrowStatement.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTryStatement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTryStatement(pos, ast)));
  return node;
}

class LazyTryStatement {
  #pos;
  #state;
  #type = unset;
  #block = unset;
  #handler = unset;
  #finalizer = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TryStatement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    block: {
      enumerable: true,
      get() {
        if (this.#block === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#block = deserializeBoxBlockStatement(pos + 12);
            built.push(this.#block);
          } finally {
            settle();
          }
        }
        return this.#block;
      },
      set(value) {
        assign(value);
        this.#block = value;
      },
    },
    handler: {
      enumerable: true,
      get() {
        if (this.#handler === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#handler = deserializeOptionBoxCatchClause(pos + 16);
            built.push(this.#handler);
          } finally {
            settle();
          }
        }
        return this.#handler;
      },
      set(value) {
        assign(value);
        this.#handler = value;
      },
    },
    finalizer: {
      enumerable: true,
      get() {
        if (this.#finalizer === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#finalizer = deserializeOptionBoxBlockStatement(pos + 20);
            built.push(this.#finalizer);
          } finally {
            settle();
          }
        }
        return this.#finalizer;
      },
      set(value) {
        assign(value);
        this.#finalizer = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTryStatement.#descriptors);
    Object.freeze(this);
  }
}

function deserializeCatchClause(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyCatchClause(pos, ast)));
  return node;
}

class LazyCatchClause {
  #pos;
  #state;
  #type = unset;
  #param = unset;
  #body = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "CatchClause";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    param: {
      enumerable: true,
      get() {
        if (this.#param === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#param = deserializeOptionCatchParameter(pos + 16);
            built.push(this.#param);
          } finally {
            settle();
          }
        }
        return this.#param;
      },
      set(value) {
        assign(value);
        this.#param = value;
      },
    },
    body: {
      enumerable: true,
      get() {
        if (this.#body === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#body = deserializeBoxBlockStatement(pos + 40);
            built.push(this.#body);
          } finally {
            settle();
          }
        }
        return this.#body;
      },
      set(value) {
        assign(value);
        this.#body = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyCatchClause.#descriptors);
    Object.freeze(this);
  }
}

function deserializeCatchParameter(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  if (node === void 0) {
    node = buildCatchParameter(pos);
    nodes.set(key, node);
    built.push(node);
  }
  return node;
}

function buildCatchParameter(pos) {
  let pattern = deserializeBindingPattern(pos + 12);
  {
    let typeAnnotation = deserializeOptionBoxTSTypeAnnotation(pos + 20);
    pattern.typeAnnotation = typeAnnotation;
    typeAnnotation !== null && (pattern.end = typeAnnotation.end);
  }
  return pattern;
}

function deserializeDebuggerStatement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyDebuggerStatement(pos, ast)));
  return node;
}

class LazyDebuggerStatement {
  #pos;
  #state;
  #type = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "DebuggerStatement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyDebuggerStatement.#descriptors);
    Object.freeze(this);
  }
}

function deserializeBindingPattern(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxBindingIdentifier(pos + 4);
    case 1:
      return deserializeBoxObjectPattern(pos + 4);
    case 2:
      return deserializeBoxArrayPattern(pos + 4);
    case 3:
      return deserializeBoxAssignmentPattern(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for BindingPattern`);
  }
}

function deserializeAssignmentPattern(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyAssignmentPattern(pos, ast)));
  return node;
}

class LazyAssignmentPattern {
  #pos;
  #state;
  #type = unset;
  #decorators = unset;
  #left = unset;
  #right = unset;
  #optional = unset;
  #typeAnnotation = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "AssignmentPattern";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    decorators: {
      enumerable: true,
      get() {
        if (this.#decorators === unset) {
          enter(this.#state);
          building++;
          try {
            this.#decorators = [];
            built.push(this.#decorators);
          } finally {
            settle();
          }
        }
        return this.#decorators;
      },
      set(value) {
        assign(value);
        this.#decorators = value;
      },
    },
    left: {
      enumerable: true,
      get() {
        if (this.#left === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#left = deserializeBindingPattern(pos + 12);
            built.push(this.#left);
          } finally {
            settle();
          }
        }
        return this.#left;
      },
      set(value) {
        assign(value);
        this.#left = value;
      },
    },
    right: {
      enumerable: true,
      get() {
        if (this.#right === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#right = deserializeExpression(pos + 20);
            built.push(this.#right);
          } finally {
            settle();
          }
        }
        return this.#right;
      },
      set(value) {
        assign(value);
        this.#right = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            this.#optional = false;
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            this.#typeAnnotation = null;
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyAssignmentPattern.#descriptors);
    Object.freeze(this);
  }
}

function deserializeObjectPattern(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyObjectPattern(pos, ast)));
  return node;
}

class LazyObjectPattern {
  #pos;
  #state;
  #type = unset;
  #decorators = unset;
  #properties = unset;
  #optional = unset;
  #typeAnnotation = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ObjectPattern";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    decorators: {
      enumerable: true,
      get() {
        if (this.#decorators === unset) {
          enter(this.#state);
          building++;
          try {
            this.#decorators = [];
            built.push(this.#decorators);
          } finally {
            settle();
          }
        }
        return this.#decorators;
      },
      set(value) {
        assign(value);
        this.#decorators = value;
      },
    },
    properties: {
      enumerable: true,
      get() {
        if (this.#properties === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos,
              properties = deserializeVecBindingProperty(pos + 12),
              rest = deserializeOptionBoxBindingRestElement(pos + 28);
            rest !== null && properties.push(rest);
            this.#properties = properties;
            built.push(this.#properties);
          } finally {
            settle();
          }
        }
        return this.#properties;
      },
      set(value) {
        assign(value);
        this.#properties = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            this.#optional = false;
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            this.#typeAnnotation = null;
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyObjectPattern.#descriptors);
    Object.freeze(this);
  }
}

function deserializeBindingProperty(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyBindingProperty(pos, ast)));
  return node;
}

class LazyBindingProperty {
  #pos;
  #state;
  #type = unset;
  #kind = unset;
  #key = unset;
  #value = unset;
  #method = unset;
  #shorthand = unset;
  #computed = unset;
  #optional = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "Property";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    kind: {
      enumerable: true,
      get() {
        if (this.#kind === unset) {
          enter(this.#state);
          building++;
          try {
            this.#kind = "init";
            built.push(this.#kind);
          } finally {
            settle();
          }
        }
        return this.#kind;
      },
      set(value) {
        assign(value);
        this.#kind = value;
      },
    },
    key: {
      enumerable: true,
      get() {
        if (this.#key === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#key = deserializePropertyKey(pos + 16);
            built.push(this.#key);
          } finally {
            settle();
          }
        }
        return this.#key;
      },
      set(value) {
        assign(value);
        this.#key = value;
      },
    },
    value: {
      enumerable: true,
      get() {
        if (this.#value === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#value = deserializeBindingPattern(pos + 24);
            built.push(this.#value);
          } finally {
            settle();
          }
        }
        return this.#value;
      },
      set(value) {
        assign(value);
        this.#value = value;
      },
    },
    method: {
      enumerable: true,
      get() {
        if (this.#method === unset) {
          enter(this.#state);
          building++;
          try {
            this.#method = false;
            built.push(this.#method);
          } finally {
            settle();
          }
        }
        return this.#method;
      },
      set(value) {
        assign(value);
        this.#method = value;
      },
    },
    shorthand: {
      enumerable: true,
      get() {
        if (this.#shorthand === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#shorthand = deserializeBool(pos + 12);
            built.push(this.#shorthand);
          } finally {
            settle();
          }
        }
        return this.#shorthand;
      },
      set(value) {
        assign(value);
        this.#shorthand = value;
      },
    },
    computed: {
      enumerable: true,
      get() {
        if (this.#computed === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#computed = uint8[pos + 16] < 64;
            built.push(this.#computed);
          } finally {
            settle();
          }
        }
        return this.#computed;
      },
      set(value) {
        assign(value);
        this.#computed = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            this.#optional = false;
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyBindingProperty.#descriptors);
    Object.freeze(this);
  }
}

function deserializeArrayPattern(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyArrayPattern(pos, ast)));
  return node;
}

class LazyArrayPattern {
  #pos;
  #state;
  #type = unset;
  #decorators = unset;
  #elements = unset;
  #optional = unset;
  #typeAnnotation = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ArrayPattern";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    decorators: {
      enumerable: true,
      get() {
        if (this.#decorators === unset) {
          enter(this.#state);
          building++;
          try {
            this.#decorators = [];
            built.push(this.#decorators);
          } finally {
            settle();
          }
        }
        return this.#decorators;
      },
      set(value) {
        assign(value);
        this.#decorators = value;
      },
    },
    elements: {
      enumerable: true,
      get() {
        if (this.#elements === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos,
              elements = deserializeVecArrayPatternElement(pos + 12),
              rest = deserializeOptionBoxBindingRestElement(pos + 28);
            rest !== null && elements.push(rest);
            this.#elements = elements;
            built.push(this.#elements);
          } finally {
            settle();
          }
        }
        return this.#elements;
      },
      set(value) {
        assign(value);
        this.#elements = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            this.#optional = false;
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            this.#typeAnnotation = null;
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyArrayPattern.#descriptors);
    Object.freeze(this);
  }
}

function deserializeArrayPatternElement(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxBindingIdentifier(pos + 4);
    case 1:
      return deserializeBoxObjectPattern(pos + 4);
    case 2:
      return deserializeBoxArrayPattern(pos + 4);
    case 3:
      return deserializeBoxAssignmentPattern(pos + 4);
    case 65:
      return deserializeBoxElision(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for ArrayPatternElement`);
  }
}

function deserializeBindingRestElement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyBindingRestElement(pos, ast)));
  return node;
}

class LazyBindingRestElement {
  #pos;
  #state;
  #type = unset;
  #decorators = unset;
  #argument = unset;
  #optional = unset;
  #typeAnnotation = unset;
  #value = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "RestElement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    decorators: {
      enumerable: true,
      get() {
        if (this.#decorators === unset) {
          enter(this.#state);
          building++;
          try {
            this.#decorators = [];
            built.push(this.#decorators);
          } finally {
            settle();
          }
        }
        return this.#decorators;
      },
      set(value) {
        assign(value);
        this.#decorators = value;
      },
    },
    argument: {
      enumerable: true,
      get() {
        if (this.#argument === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#argument = deserializeBindingPattern(pos + 12);
            built.push(this.#argument);
          } finally {
            settle();
          }
        }
        return this.#argument;
      },
      set(value) {
        assign(value);
        this.#argument = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            this.#optional = false;
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            this.#typeAnnotation = null;
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    value: {
      enumerable: true,
      get() {
        if (this.#value === unset) {
          enter(this.#state);
          building++;
          try {
            this.#value = null;
            built.push(this.#value);
          } finally {
            settle();
          }
        }
        return this.#value;
      },
      set(value) {
        assign(value);
        this.#value = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyBindingRestElement.#descriptors);
    Object.freeze(this);
  }
}

function deserializeFunction(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyFunction(pos, ast)));
  return node;
}

class LazyFunction {
  #pos;
  #state;
  #type = unset;
  #id = unset;
  #generator = unset;
  #async = unset;
  #declare = unset;
  #typeParameters = unset;
  #params = unset;
  #returnType = unset;
  #body = unset;
  #expression = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#type = deserializeFunctionType(pos + 64);
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    id: {
      enumerable: true,
      get() {
        if (this.#id === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#id = deserializeOptionBindingIdentifier(pos + 16);
            built.push(this.#id);
          } finally {
            settle();
          }
        }
        return this.#id;
      },
      set(value) {
        assign(value);
        this.#id = value;
      },
    },
    generator: {
      enumerable: true,
      get() {
        if (this.#generator === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#generator = deserializeBool(pos + 65);
            built.push(this.#generator);
          } finally {
            settle();
          }
        }
        return this.#generator;
      },
      set(value) {
        assign(value);
        this.#generator = value;
      },
    },
    async: {
      enumerable: true,
      get() {
        if (this.#async === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#async = deserializeBool(pos + 66);
            built.push(this.#async);
          } finally {
            settle();
          }
        }
        return this.#async;
      },
      set(value) {
        assign(value);
        this.#async = value;
      },
    },
    declare: {
      enumerable: true,
      get() {
        if (this.#declare === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#declare = deserializeBool(pos + 67);
            built.push(this.#declare);
          } finally {
            settle();
          }
        }
        return this.#declare;
      },
      set(value) {
        assign(value);
        this.#declare = value;
      },
    },
    typeParameters: {
      enumerable: true,
      get() {
        if (this.#typeParameters === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeParameters = deserializeOptionBoxTSTypeParameterDeclaration(pos + 44);
            built.push(this.#typeParameters);
          } finally {
            settle();
          }
        }
        return this.#typeParameters;
      },
      set(value) {
        assign(value);
        this.#typeParameters = value;
      },
    },
    params: {
      enumerable: true,
      get() {
        if (this.#params === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos,
              params = deserializeBoxFormalParameters(pos + 52);
            {
              let thisParam = deserializeOptionBoxTSThisParameter(pos + 48);
              thisParam !== null && params.unshift(thisParam);
            }
            this.#params = params;
            built.push(this.#params);
          } finally {
            settle();
          }
        }
        return this.#params;
      },
      set(value) {
        assign(value);
        this.#params = value;
      },
    },
    returnType: {
      enumerable: true,
      get() {
        if (this.#returnType === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#returnType = deserializeOptionBoxTSTypeAnnotation(pos + 56);
            built.push(this.#returnType);
          } finally {
            settle();
          }
        }
        return this.#returnType;
      },
      set(value) {
        assign(value);
        this.#returnType = value;
      },
    },
    body: {
      enumerable: true,
      get() {
        if (this.#body === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#body = deserializeOptionBoxFunctionBody(pos + 60);
            built.push(this.#body);
          } finally {
            settle();
          }
        }
        return this.#body;
      },
      set(value) {
        assign(value);
        this.#body = value;
      },
    },
    expression: {
      enumerable: true,
      get() {
        if (this.#expression === unset) {
          enter(this.#state);
          building++;
          try {
            this.#expression = false;
            built.push(this.#expression);
          } finally {
            settle();
          }
        }
        return this.#expression;
      },
      set(value) {
        assign(value);
        this.#expression = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyFunction.#descriptors);
    Object.freeze(this);
  }
}

function deserializeFunctionType(pos) {
  switch (uint8[pos]) {
    case 0:
      return "FunctionDeclaration";
    case 1:
      return "FunctionExpression";
    case 2:
      return "TSDeclareFunction";
    case 3:
      return "TSEmptyBodyFunctionExpression";
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for FunctionType`);
  }
}

function deserializeFormalParameters(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  if (node === void 0) {
    node = buildFormalParameters(pos);
    nodes.set(key, node);
    built.push(node);
  }
  return node;
}

function buildFormalParameters(pos) {
  let params = deserializeVecFormalParameter(pos + 16);
  if (int32[(pos >> 2) + 8] !== 0) {
    pos = int32[(pos >> 2) + 8];
    let start,
      end,
      rest = {
        type: "RestElement",
        decorators: [],
        argument: null,
        optional: false,
        typeAnnotation: null,
        value: null,
        start: (start = deserializeI32(pos + 28)),
        end: (end = deserializeI32(pos + 32)),
      };
    rest.argument = deserializeBindingPattern(pos + 40);
    rest.decorators = deserializeVecDecorator(pos + 12);
    rest.decorators.length !== 0 && (start = rest.decorators[0].start);
    rest.typeAnnotation = deserializeOptionBoxTSTypeAnnotation(pos + 48);
    rest.typeAnnotation !== null && (end = rest.typeAnnotation.end);
    rest.start = start;
    rest.end = end;
    params.push(rest);
  }
  return params;
}

function deserializeFormalParameter(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  if (node === void 0) {
    node = buildFormalParameter(pos);
    nodes.set(key, node);
    built.push(node);
  }
  return node;
}

function buildFormalParameter(pos) {
  let param,
    hasInitializer = int32[(pos >> 2) + 11] !== 0;
  {
    let accessibility = deserializeOptionTSAccessibility(pos + 13),
      readonly = deserializeBool(pos + 14),
      override = deserializeBool(pos + 15);
    if (accessibility === null && !readonly && !override) {
      let optional = deserializeBool(pos + 12);
      if (hasInitializer) {
        param = {
          type: "AssignmentPattern",
          decorators: null,
          left: null,
          right: null,
          optional,
          typeAnnotation: null,
          start: deserializeI32(pos),
          end: deserializeI32(pos + 4),
        };
        param.decorators = deserializeVecDecorator(pos + 16);
        param.left = deserializeBindingPattern(pos + 32);
        param.left.decorators = [];
        param.left.optional = false;
        let leftTypeAnnotation = deserializeOptionBoxTSTypeAnnotation(pos + 40);
        param.left.typeAnnotation = leftTypeAnnotation;
        leftTypeAnnotation !== null && (param.left.end = leftTypeAnnotation.end);
        param.right = deserializeOptionBoxExpression(pos + 44);
      } else {
        param = deserializeBindingPattern(pos + 32);
        param.decorators = deserializeVecDecorator(pos + 16);
        param.optional = optional;
        let typeAnnotation = deserializeOptionBoxTSTypeAnnotation(pos + 40);
        param.typeAnnotation = typeAnnotation;
        typeAnnotation === null
          ? optional && (param.end = deserializeI32(pos + 4))
          : (param.end = typeAnnotation.end);
      }
    } else {
      param = {
        type: "TSParameterProperty",
        accessibility,
        decorators: null,
        override,
        parameter: null,
        readonly,
        static: false,
        start: deserializeI32(pos),
        end: deserializeI32(pos + 4),
      };
      param.decorators = deserializeVecDecorator(pos + 16);
      if (hasInitializer) {
        let pattern = deserializeBindingPattern(pos + 32),
          initializer = deserializeOptionBoxExpression(pos + 44),
          assignParam = {
            type: "AssignmentPattern",
            decorators: [],
            left: null,
            right: null,
            optional: false,
            typeAnnotation: null,
            start: pattern.start,
            end: initializer.end,
          };
        assignParam.left = pattern;
        pattern.decorators = [];
        pattern.optional = false;
        let patternTypeAnnotation = deserializeOptionBoxTSTypeAnnotation(pos + 40);
        pattern.typeAnnotation = patternTypeAnnotation;
        patternTypeAnnotation !== null && (pattern.end = patternTypeAnnotation.end);
        assignParam.right = initializer;
        param.parameter = assignParam;
      } else {
        param.parameter = deserializeBindingPattern(pos + 32);
        param.parameter.decorators = [];
        let paramOptional = deserializeBool(pos + 12);
        param.parameter.optional = paramOptional;
        let paramTypeAnnotation = deserializeOptionBoxTSTypeAnnotation(pos + 40);
        param.parameter.typeAnnotation = paramTypeAnnotation;
        if (paramTypeAnnotation !== null) param.parameter.end = paramTypeAnnotation.end;
        else if (paramOptional) {
          let paramEnd = deserializeI32(pos + 4);
          param.parameter.end = paramEnd;
        }
      }
    }
  }
  return param;
}

function deserializeFunctionBody(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyFunctionBody(pos, ast)));
  return node;
}

class LazyFunctionBody {
  #pos;
  #state;
  #type = unset;
  #body = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "BlockStatement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    body: {
      enumerable: true,
      get() {
        if (this.#body === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos,
              body = deserializeVecDirective(pos + 12);
            deserializeVecStatement(pos + 28, body);
            this.#body = body;
            built.push(this.#body);
          } finally {
            settle();
          }
        }
        return this.#body;
      },
      set(value) {
        assign(value);
        this.#body = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyFunctionBody.#descriptors);
    Object.freeze(this);
  }
}

function deserializeArrowFunctionBody(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxBooleanLiteral(pos + 4);
    case 1:
      return deserializeBoxNullLiteral(pos + 4);
    case 2:
      return deserializeBoxNumericLiteral(pos + 4);
    case 3:
      return deserializeBoxBigIntLiteral(pos + 4);
    case 4:
      return deserializeBoxRegExpLiteral(pos + 4);
    case 5:
      return deserializeBoxStringLiteral(pos + 4);
    case 6:
      return deserializeBoxTemplateLiteral(pos + 4);
    case 7:
      return deserializeBoxIdentifierReference(pos + 4);
    case 8:
      return deserializeBoxSuper(pos + 4);
    case 9:
      return deserializeBoxArrayExpression(pos + 4);
    case 10:
      return deserializeBoxArrowFunctionExpression(pos + 4);
    case 11:
      return deserializeBoxAssignmentExpression(pos + 4);
    case 12:
      return deserializeBoxAwaitExpression(pos + 4);
    case 13:
      return deserializeBoxBinaryExpression(pos + 4);
    case 14:
      return deserializeBoxCallExpression(pos + 4);
    case 15:
      return deserializeBoxChainExpression(pos + 4);
    case 16:
      return deserializeBoxClass(pos + 4);
    case 17:
      return deserializeBoxConditionalExpression(pos + 4);
    case 18:
      return deserializeBoxFunction(pos + 4);
    case 19:
      return deserializeBoxImportExpression(pos + 4);
    case 20:
      return deserializeBoxLogicalExpression(pos + 4);
    case 21:
      return deserializeBoxNewExpression(pos + 4);
    case 22:
      return deserializeBoxObjectExpression(pos + 4);
    case 23:
      return deserializeBoxParenthesizedExpression(pos + 4);
    case 24:
      return deserializeBoxSequenceExpression(pos + 4);
    case 25:
      return deserializeBoxTaggedTemplateExpression(pos + 4);
    case 26:
      return deserializeBoxThisExpression(pos + 4);
    case 27:
      return deserializeBoxUnaryExpression(pos + 4);
    case 28:
      return deserializeBoxUpdateExpression(pos + 4);
    case 29:
      return deserializeBoxYieldExpression(pos + 4);
    case 30:
      return deserializeBoxPrivateInExpression(pos + 4);
    case 31:
      return deserializeBoxImportMeta(pos + 4);
    case 32:
      return deserializeBoxNewTarget(pos + 4);
    case 33:
      return deserializeBoxJSXElement(pos + 4);
    case 34:
      return deserializeBoxJSXFragment(pos + 4);
    case 35:
      return deserializeBoxTSAsExpression(pos + 4);
    case 36:
      return deserializeBoxTSSatisfiesExpression(pos + 4);
    case 37:
      return deserializeBoxTSTypeAssertion(pos + 4);
    case 38:
      return deserializeBoxTSNonNullExpression(pos + 4);
    case 39:
      return deserializeBoxTSInstantiationExpression(pos + 4);
    case 40:
      return deserializeBoxV8IntrinsicExpression(pos + 4);
    case 48:
      return deserializeBoxComputedMemberExpression(pos + 4);
    case 49:
      return deserializeBoxStaticMemberExpression(pos + 4);
    case 50:
      return deserializeBoxPrivateFieldExpression(pos + 4);
    case 64:
      return deserializeBoxFunctionBody(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for ArrowFunctionBody`);
  }
}

function deserializeArrowFunctionExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyArrowFunctionExpression(pos, ast)));
  return node;
}

class LazyArrowFunctionExpression {
  #pos;
  #state;
  #type = unset;
  #expression = unset;
  #async = unset;
  #typeParameters = unset;
  #params = unset;
  #returnType = unset;
  #body = unset;
  #id = unset;
  #generator = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ArrowFunctionExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    expression: {
      enumerable: true,
      get() {
        if (this.#expression === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#expression = uint8[pos + 28] !== 64;
            built.push(this.#expression);
          } finally {
            settle();
          }
        }
        return this.#expression;
      },
      set(value) {
        assign(value);
        this.#expression = value;
      },
    },
    async: {
      enumerable: true,
      get() {
        if (this.#async === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#async = deserializeBool(pos + 36);
            built.push(this.#async);
          } finally {
            settle();
          }
        }
        return this.#async;
      },
      set(value) {
        assign(value);
        this.#async = value;
      },
    },
    typeParameters: {
      enumerable: true,
      get() {
        if (this.#typeParameters === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeParameters = deserializeOptionBoxTSTypeParameterDeclaration(pos + 16);
            built.push(this.#typeParameters);
          } finally {
            settle();
          }
        }
        return this.#typeParameters;
      },
      set(value) {
        assign(value);
        this.#typeParameters = value;
      },
    },
    params: {
      enumerable: true,
      get() {
        if (this.#params === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#params = deserializeBoxFormalParameters(pos + 20);
            built.push(this.#params);
          } finally {
            settle();
          }
        }
        return this.#params;
      },
      set(value) {
        assign(value);
        this.#params = value;
      },
    },
    returnType: {
      enumerable: true,
      get() {
        if (this.#returnType === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#returnType = deserializeOptionBoxTSTypeAnnotation(pos + 24);
            built.push(this.#returnType);
          } finally {
            settle();
          }
        }
        return this.#returnType;
      },
      set(value) {
        assign(value);
        this.#returnType = value;
      },
    },
    body: {
      enumerable: true,
      get() {
        if (this.#body === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#body = deserializeArrowFunctionBody(pos + 28);
            built.push(this.#body);
          } finally {
            settle();
          }
        }
        return this.#body;
      },
      set(value) {
        assign(value);
        this.#body = value;
      },
    },
    id: {
      enumerable: true,
      get() {
        if (this.#id === unset) {
          enter(this.#state);
          building++;
          try {
            this.#id = null;
            built.push(this.#id);
          } finally {
            settle();
          }
        }
        return this.#id;
      },
      set(value) {
        assign(value);
        this.#id = value;
      },
    },
    generator: {
      enumerable: true,
      get() {
        if (this.#generator === unset) {
          enter(this.#state);
          building++;
          try {
            this.#generator = false;
            built.push(this.#generator);
          } finally {
            settle();
          }
        }
        return this.#generator;
      },
      set(value) {
        assign(value);
        this.#generator = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyArrowFunctionExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeYieldExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyYieldExpression(pos, ast)));
  return node;
}

class LazyYieldExpression {
  #pos;
  #state;
  #type = unset;
  #delegate = unset;
  #argument = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "YieldExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    delegate: {
      enumerable: true,
      get() {
        if (this.#delegate === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#delegate = deserializeBool(pos + 12);
            built.push(this.#delegate);
          } finally {
            settle();
          }
        }
        return this.#delegate;
      },
      set(value) {
        assign(value);
        this.#delegate = value;
      },
    },
    argument: {
      enumerable: true,
      get() {
        if (this.#argument === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#argument = deserializeOptionExpression(pos + 16);
            built.push(this.#argument);
          } finally {
            settle();
          }
        }
        return this.#argument;
      },
      set(value) {
        assign(value);
        this.#argument = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyYieldExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeClass(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyClass(pos, ast)));
  return node;
}

class LazyClass {
  #pos;
  #state;
  #type = unset;
  #decorators = unset;
  #id = unset;
  #typeParameters = unset;
  #superClass = unset;
  #superTypeArguments = unset;
  #implements = unset;
  #body = unset;
  #abstract = unset;
  #declare = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#type = deserializeClassType(pos + 96);
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    decorators: {
      enumerable: true,
      get() {
        if (this.#decorators === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#decorators = deserializeVecDecorator(pos + 16);
            built.push(this.#decorators);
          } finally {
            settle();
          }
        }
        return this.#decorators;
      },
      set(value) {
        assign(value);
        this.#decorators = value;
      },
    },
    id: {
      enumerable: true,
      get() {
        if (this.#id === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#id = deserializeOptionBindingIdentifier(pos + 32);
            built.push(this.#id);
          } finally {
            settle();
          }
        }
        return this.#id;
      },
      set(value) {
        assign(value);
        this.#id = value;
      },
    },
    typeParameters: {
      enumerable: true,
      get() {
        if (this.#typeParameters === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeParameters = deserializeOptionBoxTSTypeParameterDeclaration(pos + 60);
            built.push(this.#typeParameters);
          } finally {
            settle();
          }
        }
        return this.#typeParameters;
      },
      set(value) {
        assign(value);
        this.#typeParameters = value;
      },
    },
    superClass: {
      enumerable: true,
      get() {
        if (this.#superClass === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#superClass = deserializeOptionExpression(pos + 64);
            built.push(this.#superClass);
          } finally {
            settle();
          }
        }
        return this.#superClass;
      },
      set(value) {
        assign(value);
        this.#superClass = value;
      },
    },
    superTypeArguments: {
      enumerable: true,
      get() {
        if (this.#superTypeArguments === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#superTypeArguments =
              this.superClass === null
                ? null
                : deserializeOptionBoxTSTypeParameterInstantiation(pos + 64 + (pos + 8 - pos));
            built.push(this.#superTypeArguments);
          } finally {
            settle();
          }
        }
        return this.#superTypeArguments;
      },
      set(value) {
        assign(value);
        this.#superTypeArguments = value;
      },
    },
    implements: {
      enumerable: true,
      get() {
        if (this.#implements === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#implements = deserializeVecTSClassImplements(pos + 76);
            built.push(this.#implements);
          } finally {
            settle();
          }
        }
        return this.#implements;
      },
      set(value) {
        assign(value);
        this.#implements = value;
      },
    },
    body: {
      enumerable: true,
      get() {
        if (this.#body === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#body = deserializeBoxClassBody(pos + 92);
            built.push(this.#body);
          } finally {
            settle();
          }
        }
        return this.#body;
      },
      set(value) {
        assign(value);
        this.#body = value;
      },
    },
    abstract: {
      enumerable: true,
      get() {
        if (this.#abstract === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#abstract = deserializeBool(pos + 97);
            built.push(this.#abstract);
          } finally {
            settle();
          }
        }
        return this.#abstract;
      },
      set(value) {
        assign(value);
        this.#abstract = value;
      },
    },
    declare: {
      enumerable: true,
      get() {
        if (this.#declare === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#declare = deserializeBool(pos + 98);
            built.push(this.#declare);
          } finally {
            settle();
          }
        }
        return this.#declare;
      },
      set(value) {
        assign(value);
        this.#declare = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyClass.#descriptors);
    Object.freeze(this);
  }
}

function deserializeClassType(pos) {
  switch (uint8[pos]) {
    case 0:
      return "ClassDeclaration";
    case 1:
      return "ClassExpression";
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for ClassType`);
  }
}

function deserializeClassBody(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyClassBody(pos, ast)));
  return node;
}

class LazyClassBody {
  #pos;
  #state;
  #type = unset;
  #body = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ClassBody";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    body: {
      enumerable: true,
      get() {
        if (this.#body === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#body = deserializeVecClassElement(pos + 12);
            built.push(this.#body);
          } finally {
            settle();
          }
        }
        return this.#body;
      },
      set(value) {
        assign(value);
        this.#body = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyClassBody.#descriptors);
    Object.freeze(this);
  }
}

function deserializeClassElement(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxStaticBlock(pos + 4);
    case 1:
      return deserializeBoxMethodDefinition(pos + 4);
    case 2:
      return deserializeBoxPropertyDefinition(pos + 4);
    case 3:
      return deserializeBoxAccessorProperty(pos + 4);
    case 4:
      return deserializeBoxTSIndexSignature(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for ClassElement`);
  }
}

function deserializeMethodDefinition(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyMethodDefinition(pos, ast)));
  return node;
}

class LazyMethodDefinition {
  #pos;
  #state;
  #type = unset;
  #decorators = unset;
  #key = unset;
  #value = unset;
  #kind = unset;
  #computed = unset;
  #static = unset;
  #override = unset;
  #optional = unset;
  #accessibility = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#type = deserializeMethodDefinitionType(pos + 12);
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    decorators: {
      enumerable: true,
      get() {
        if (this.#decorators === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#decorators = deserializeVecDecorator(pos + 16);
            built.push(this.#decorators);
          } finally {
            settle();
          }
        }
        return this.#decorators;
      },
      set(value) {
        assign(value);
        this.#decorators = value;
      },
    },
    key: {
      enumerable: true,
      get() {
        if (this.#key === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#key = deserializePropertyKey(pos + 32);
            built.push(this.#key);
          } finally {
            settle();
          }
        }
        return this.#key;
      },
      set(value) {
        assign(value);
        this.#key = value;
      },
    },
    value: {
      enumerable: true,
      get() {
        if (this.#value === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#value = deserializeBoxFunction(pos + 40);
            built.push(this.#value);
          } finally {
            settle();
          }
        }
        return this.#value;
      },
      set(value) {
        assign(value);
        this.#value = value;
      },
    },
    kind: {
      enumerable: true,
      get() {
        if (this.#kind === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#kind = deserializeMethodDefinitionKind(pos + 13);
            built.push(this.#kind);
          } finally {
            settle();
          }
        }
        return this.#kind;
      },
      set(value) {
        assign(value);
        this.#kind = value;
      },
    },
    computed: {
      enumerable: true,
      get() {
        if (this.#computed === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#computed = uint8[pos + 32] < 64;
            built.push(this.#computed);
          } finally {
            settle();
          }
        }
        return this.#computed;
      },
      set(value) {
        assign(value);
        this.#computed = value;
      },
    },
    static: {
      enumerable: true,
      get() {
        if (this.#static === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#static = deserializeBool(pos + 14);
            built.push(this.#static);
          } finally {
            settle();
          }
        }
        return this.#static;
      },
      set(value) {
        assign(value);
        this.#static = value;
      },
    },
    override: {
      enumerable: true,
      get() {
        if (this.#override === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#override = deserializeBool(pos + 15);
            built.push(this.#override);
          } finally {
            settle();
          }
        }
        return this.#override;
      },
      set(value) {
        assign(value);
        this.#override = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#optional = deserializeBool(pos + 44);
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    accessibility: {
      enumerable: true,
      get() {
        if (this.#accessibility === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#accessibility = deserializeOptionTSAccessibility(pos + 45);
            built.push(this.#accessibility);
          } finally {
            settle();
          }
        }
        return this.#accessibility;
      },
      set(value) {
        assign(value);
        this.#accessibility = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyMethodDefinition.#descriptors);
    Object.freeze(this);
  }
}

function deserializeMethodDefinitionType(pos) {
  switch (uint8[pos]) {
    case 0:
      return "MethodDefinition";
    case 1:
      return "TSAbstractMethodDefinition";
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for MethodDefinitionType`);
  }
}

function deserializePropertyDefinition(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyPropertyDefinition(pos, ast)));
  return node;
}

class LazyPropertyDefinition {
  #pos;
  #state;
  #type = unset;
  #decorators = unset;
  #key = unset;
  #typeAnnotation = unset;
  #value = unset;
  #computed = unset;
  #static = unset;
  #declare = unset;
  #override = unset;
  #optional = unset;
  #definite = unset;
  #readonly = unset;
  #accessibility = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#type = deserializePropertyDefinitionType(pos + 12);
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    decorators: {
      enumerable: true,
      get() {
        if (this.#decorators === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#decorators = deserializeVecDecorator(pos + 16);
            built.push(this.#decorators);
          } finally {
            settle();
          }
        }
        return this.#decorators;
      },
      set(value) {
        assign(value);
        this.#decorators = value;
      },
    },
    key: {
      enumerable: true,
      get() {
        if (this.#key === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#key = deserializePropertyKey(pos + 32);
            built.push(this.#key);
          } finally {
            settle();
          }
        }
        return this.#key;
      },
      set(value) {
        assign(value);
        this.#key = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeAnnotation = deserializeOptionBoxTSTypeAnnotation(pos + 40);
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    value: {
      enumerable: true,
      get() {
        if (this.#value === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#value = deserializeOptionExpression(pos + 44);
            built.push(this.#value);
          } finally {
            settle();
          }
        }
        return this.#value;
      },
      set(value) {
        assign(value);
        this.#value = value;
      },
    },
    computed: {
      enumerable: true,
      get() {
        if (this.#computed === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#computed = uint8[pos + 32] < 64;
            built.push(this.#computed);
          } finally {
            settle();
          }
        }
        return this.#computed;
      },
      set(value) {
        assign(value);
        this.#computed = value;
      },
    },
    static: {
      enumerable: true,
      get() {
        if (this.#static === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#static = deserializeBool(pos + 13);
            built.push(this.#static);
          } finally {
            settle();
          }
        }
        return this.#static;
      },
      set(value) {
        assign(value);
        this.#static = value;
      },
    },
    declare: {
      enumerable: true,
      get() {
        if (this.#declare === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#declare = deserializeBool(pos + 14);
            built.push(this.#declare);
          } finally {
            settle();
          }
        }
        return this.#declare;
      },
      set(value) {
        assign(value);
        this.#declare = value;
      },
    },
    override: {
      enumerable: true,
      get() {
        if (this.#override === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#override = deserializeBool(pos + 15);
            built.push(this.#override);
          } finally {
            settle();
          }
        }
        return this.#override;
      },
      set(value) {
        assign(value);
        this.#override = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#optional = deserializeBool(pos + 52);
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    definite: {
      enumerable: true,
      get() {
        if (this.#definite === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#definite = deserializeBool(pos + 53);
            built.push(this.#definite);
          } finally {
            settle();
          }
        }
        return this.#definite;
      },
      set(value) {
        assign(value);
        this.#definite = value;
      },
    },
    readonly: {
      enumerable: true,
      get() {
        if (this.#readonly === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#readonly = deserializeBool(pos + 54);
            built.push(this.#readonly);
          } finally {
            settle();
          }
        }
        return this.#readonly;
      },
      set(value) {
        assign(value);
        this.#readonly = value;
      },
    },
    accessibility: {
      enumerable: true,
      get() {
        if (this.#accessibility === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#accessibility = deserializeOptionTSAccessibility(pos + 55);
            built.push(this.#accessibility);
          } finally {
            settle();
          }
        }
        return this.#accessibility;
      },
      set(value) {
        assign(value);
        this.#accessibility = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyPropertyDefinition.#descriptors);
    Object.freeze(this);
  }
}

function deserializePropertyDefinitionType(pos) {
  switch (uint8[pos]) {
    case 0:
      return "PropertyDefinition";
    case 1:
      return "TSAbstractPropertyDefinition";
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for PropertyDefinitionType`);
  }
}

function deserializeMethodDefinitionKind(pos) {
  switch (uint8[pos]) {
    case 0:
      return "constructor";
    case 1:
      return "method";
    case 2:
      return "get";
    case 3:
      return "set";
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for MethodDefinitionKind`);
  }
}

function deserializePrivateIdentifier(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyPrivateIdentifier(pos, ast)));
  return node;
}

class LazyPrivateIdentifier {
  #pos;
  #state;
  #type = unset;
  #name = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "PrivateIdentifier";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    name: {
      enumerable: true,
      get() {
        if (this.#name === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#name = deserializeStr(pos + 12);
            built.push(this.#name);
          } finally {
            settle();
          }
        }
        return this.#name;
      },
      set(value) {
        assign(value);
        this.#name = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyPrivateIdentifier.#descriptors);
    Object.freeze(this);
  }
}

function deserializeStaticBlock(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyStaticBlock(pos, ast)));
  return node;
}

class LazyStaticBlock {
  #pos;
  #state;
  #type = unset;
  #body = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "StaticBlock";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    body: {
      enumerable: true,
      get() {
        if (this.#body === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#body = deserializeVecStatement(pos + 16);
            built.push(this.#body);
          } finally {
            settle();
          }
        }
        return this.#body;
      },
      set(value) {
        assign(value);
        this.#body = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyStaticBlock.#descriptors);
    Object.freeze(this);
  }
}

function deserializeAccessorPropertyType(pos) {
  switch (uint8[pos]) {
    case 0:
      return "AccessorProperty";
    case 1:
      return "TSAbstractAccessorProperty";
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for AccessorPropertyType`);
  }
}

function deserializeAccessorProperty(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyAccessorProperty(pos, ast)));
  return node;
}

class LazyAccessorProperty {
  #pos;
  #state;
  #type = unset;
  #decorators = unset;
  #key = unset;
  #typeAnnotation = unset;
  #value = unset;
  #computed = unset;
  #static = unset;
  #override = unset;
  #definite = unset;
  #accessibility = unset;
  #declare = unset;
  #optional = unset;
  #readonly = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#type = deserializeAccessorPropertyType(pos + 12);
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    decorators: {
      enumerable: true,
      get() {
        if (this.#decorators === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#decorators = deserializeVecDecorator(pos + 16);
            built.push(this.#decorators);
          } finally {
            settle();
          }
        }
        return this.#decorators;
      },
      set(value) {
        assign(value);
        this.#decorators = value;
      },
    },
    key: {
      enumerable: true,
      get() {
        if (this.#key === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#key = deserializePropertyKey(pos + 32);
            built.push(this.#key);
          } finally {
            settle();
          }
        }
        return this.#key;
      },
      set(value) {
        assign(value);
        this.#key = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeAnnotation = deserializeOptionBoxTSTypeAnnotation(pos + 40);
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    value: {
      enumerable: true,
      get() {
        if (this.#value === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#value = deserializeOptionExpression(pos + 44);
            built.push(this.#value);
          } finally {
            settle();
          }
        }
        return this.#value;
      },
      set(value) {
        assign(value);
        this.#value = value;
      },
    },
    computed: {
      enumerable: true,
      get() {
        if (this.#computed === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#computed = uint8[pos + 32] < 64;
            built.push(this.#computed);
          } finally {
            settle();
          }
        }
        return this.#computed;
      },
      set(value) {
        assign(value);
        this.#computed = value;
      },
    },
    static: {
      enumerable: true,
      get() {
        if (this.#static === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#static = deserializeBool(pos + 13);
            built.push(this.#static);
          } finally {
            settle();
          }
        }
        return this.#static;
      },
      set(value) {
        assign(value);
        this.#static = value;
      },
    },
    override: {
      enumerable: true,
      get() {
        if (this.#override === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#override = deserializeBool(pos + 14);
            built.push(this.#override);
          } finally {
            settle();
          }
        }
        return this.#override;
      },
      set(value) {
        assign(value);
        this.#override = value;
      },
    },
    definite: {
      enumerable: true,
      get() {
        if (this.#definite === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#definite = deserializeBool(pos + 15);
            built.push(this.#definite);
          } finally {
            settle();
          }
        }
        return this.#definite;
      },
      set(value) {
        assign(value);
        this.#definite = value;
      },
    },
    accessibility: {
      enumerable: true,
      get() {
        if (this.#accessibility === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#accessibility = deserializeOptionTSAccessibility(pos + 52);
            built.push(this.#accessibility);
          } finally {
            settle();
          }
        }
        return this.#accessibility;
      },
      set(value) {
        assign(value);
        this.#accessibility = value;
      },
    },
    declare: {
      enumerable: true,
      get() {
        if (this.#declare === unset) {
          enter(this.#state);
          building++;
          try {
            this.#declare = false;
            built.push(this.#declare);
          } finally {
            settle();
          }
        }
        return this.#declare;
      },
      set(value) {
        assign(value);
        this.#declare = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            this.#optional = false;
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    readonly: {
      enumerable: true,
      get() {
        if (this.#readonly === unset) {
          enter(this.#state);
          building++;
          try {
            this.#readonly = false;
            built.push(this.#readonly);
          } finally {
            settle();
          }
        }
        return this.#readonly;
      },
      set(value) {
        assign(value);
        this.#readonly = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyAccessorProperty.#descriptors);
    Object.freeze(this);
  }
}

function deserializeImportExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyImportExpression(pos, ast)));
  return node;
}

class LazyImportExpression {
  #pos;
  #state;
  #type = unset;
  #source = unset;
  #options = unset;
  #phase = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ImportExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    source: {
      enumerable: true,
      get() {
        if (this.#source === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#source = deserializeExpression(pos + 16);
            built.push(this.#source);
          } finally {
            settle();
          }
        }
        return this.#source;
      },
      set(value) {
        assign(value);
        this.#source = value;
      },
    },
    options: {
      enumerable: true,
      get() {
        if (this.#options === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#options = deserializeOptionExpression(pos + 24);
            built.push(this.#options);
          } finally {
            settle();
          }
        }
        return this.#options;
      },
      set(value) {
        assign(value);
        this.#options = value;
      },
    },
    phase: {
      enumerable: true,
      get() {
        if (this.#phase === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#phase = deserializeOptionImportPhase(pos + 12);
            built.push(this.#phase);
          } finally {
            settle();
          }
        }
        return this.#phase;
      },
      set(value) {
        assign(value);
        this.#phase = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyImportExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeImportDeclaration(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyImportDeclaration(pos, ast)));
  return node;
}

class LazyImportDeclaration {
  #pos;
  #state;
  #type = unset;
  #specifiers = unset;
  #source = unset;
  #phase = unset;
  #attributes = unset;
  #importKind = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ImportDeclaration";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    specifiers: {
      enumerable: true,
      get() {
        if (this.#specifiers === unset) {
          enter(this.#state);
          building++;
          try {
            let specifiers = deserializeOptionVecImportDeclarationSpecifier(this.#pos + 16);
            specifiers === null && (specifiers = []);
            this.#specifiers = specifiers;
            built.push(this.#specifiers);
          } finally {
            settle();
          }
        }
        return this.#specifiers;
      },
      set(value) {
        assign(value);
        this.#specifiers = value;
      },
    },
    source: {
      enumerable: true,
      get() {
        if (this.#source === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#source = deserializeStringLiteral(pos + 32);
            built.push(this.#source);
          } finally {
            settle();
          }
        }
        return this.#source;
      },
      set(value) {
        assign(value);
        this.#source = value;
      },
    },
    phase: {
      enumerable: true,
      get() {
        if (this.#phase === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#phase = deserializeOptionImportPhase(pos + 12);
            built.push(this.#phase);
          } finally {
            settle();
          }
        }
        return this.#phase;
      },
      set(value) {
        assign(value);
        this.#phase = value;
      },
    },
    attributes: {
      enumerable: true,
      get() {
        if (this.#attributes === unset) {
          enter(this.#state);
          building++;
          try {
            let withClause = deserializeOptionBoxWithClause(this.#pos + 64);
            this.#attributes = withClause === null ? [] : withClause.attributes;
            built.push(this.#attributes);
          } finally {
            settle();
          }
        }
        return this.#attributes;
      },
      set(value) {
        assign(value);
        this.#attributes = value;
      },
    },
    importKind: {
      enumerable: true,
      get() {
        if (this.#importKind === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#importKind = deserializeImportOrExportKind(pos + 13);
            built.push(this.#importKind);
          } finally {
            settle();
          }
        }
        return this.#importKind;
      },
      set(value) {
        assign(value);
        this.#importKind = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyImportDeclaration.#descriptors);
    Object.freeze(this);
  }
}

function deserializeImportPhase(pos) {
  switch (uint8[pos]) {
    case 0:
      return "source";
    case 1:
      return "defer";
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for ImportPhase`);
  }
}

function deserializeImportDeclarationSpecifier(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxImportSpecifier(pos + 4);
    case 1:
      return deserializeBoxImportDefaultSpecifier(pos + 4);
    case 2:
      return deserializeBoxImportNamespaceSpecifier(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for ImportDeclarationSpecifier`);
  }
}

function deserializeImportSpecifier(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyImportSpecifier(pos, ast)));
  return node;
}

class LazyImportSpecifier {
  #pos;
  #state;
  #type = unset;
  #imported = unset;
  #local = unset;
  #importKind = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ImportSpecifier";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    imported: {
      enumerable: true,
      get() {
        if (this.#imported === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#imported = deserializeModuleExportName(pos + 16);
            built.push(this.#imported);
          } finally {
            settle();
          }
        }
        return this.#imported;
      },
      set(value) {
        assign(value);
        this.#imported = value;
      },
    },
    local: {
      enumerable: true,
      get() {
        if (this.#local === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#local = deserializeBindingIdentifier(pos + 52);
            built.push(this.#local);
          } finally {
            settle();
          }
        }
        return this.#local;
      },
      set(value) {
        assign(value);
        this.#local = value;
      },
    },
    importKind: {
      enumerable: true,
      get() {
        if (this.#importKind === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#importKind = deserializeImportOrExportKind(pos + 12);
            built.push(this.#importKind);
          } finally {
            settle();
          }
        }
        return this.#importKind;
      },
      set(value) {
        assign(value);
        this.#importKind = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyImportSpecifier.#descriptors);
    Object.freeze(this);
  }
}

function deserializeImportDefaultSpecifier(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyImportDefaultSpecifier(pos, ast)));
  return node;
}

class LazyImportDefaultSpecifier {
  #pos;
  #state;
  #type = unset;
  #local = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ImportDefaultSpecifier";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    local: {
      enumerable: true,
      get() {
        if (this.#local === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#local = deserializeBindingIdentifier(pos + 12);
            built.push(this.#local);
          } finally {
            settle();
          }
        }
        return this.#local;
      },
      set(value) {
        assign(value);
        this.#local = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyImportDefaultSpecifier.#descriptors);
    Object.freeze(this);
  }
}

function deserializeImportNamespaceSpecifier(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyImportNamespaceSpecifier(pos, ast)));
  return node;
}

class LazyImportNamespaceSpecifier {
  #pos;
  #state;
  #type = unset;
  #local = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ImportNamespaceSpecifier";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    local: {
      enumerable: true,
      get() {
        if (this.#local === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#local = deserializeBindingIdentifier(pos + 12);
            built.push(this.#local);
          } finally {
            settle();
          }
        }
        return this.#local;
      },
      set(value) {
        assign(value);
        this.#local = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyImportNamespaceSpecifier.#descriptors);
    Object.freeze(this);
  }
}

function deserializeWithClause(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyWithClause(pos, ast)));
  return node;
}

class LazyWithClause {
  #pos;
  #state;
  #attributes = unset;
  static #descriptors = {
    attributes: {
      enumerable: true,
      get() {
        if (this.#attributes === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#attributes = deserializeVecImportAttribute(pos + 16);
            built.push(this.#attributes);
          } finally {
            settle();
          }
        }
        return this.#attributes;
      },
      set(value) {
        assign(value);
        this.#attributes = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyWithClause.#descriptors);
    Object.freeze(this);
  }
}

function deserializeImportAttribute(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyImportAttribute(pos, ast)));
  return node;
}

class LazyImportAttribute {
  #pos;
  #state;
  #type = unset;
  #key = unset;
  #value = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ImportAttribute";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    key: {
      enumerable: true,
      get() {
        if (this.#key === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#key = deserializeImportAttributeKey(pos + 12);
            built.push(this.#key);
          } finally {
            settle();
          }
        }
        return this.#key;
      },
      set(value) {
        assign(value);
        this.#key = value;
      },
    },
    value: {
      enumerable: true,
      get() {
        if (this.#value === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#value = deserializeStringLiteral(pos + 48);
            built.push(this.#value);
          } finally {
            settle();
          }
        }
        return this.#value;
      },
      set(value) {
        assign(value);
        this.#value = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyImportAttribute.#descriptors);
    Object.freeze(this);
  }
}

function deserializeImportAttributeKey(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeIdentifierName(pos + 4);
    case 1:
      return deserializeStringLiteral(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for ImportAttributeKey`);
  }
}

function deserializeExportDeclaration(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyExportDeclaration(pos, ast)));
  return node;
}

class LazyExportDeclaration {
  #pos;
  #state;
  #type = unset;
  #declaration = unset;
  #specifiers = unset;
  #source = unset;
  #exportKind = unset;
  #attributes = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ExportNamedDeclaration";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    declaration: {
      enumerable: true,
      get() {
        if (this.#declaration === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#declaration = deserializeDeclaration(pos + 12);
            built.push(this.#declaration);
          } finally {
            settle();
          }
        }
        return this.#declaration;
      },
      set(value) {
        assign(value);
        this.#declaration = value;
      },
    },
    specifiers: {
      enumerable: true,
      get() {
        if (this.#specifiers === unset) {
          enter(this.#state);
          building++;
          try {
            this.#specifiers = [];
            built.push(this.#specifiers);
          } finally {
            settle();
          }
        }
        return this.#specifiers;
      },
      set(value) {
        assign(value);
        this.#specifiers = value;
      },
    },
    source: {
      enumerable: true,
      get() {
        if (this.#source === unset) {
          enter(this.#state);
          building++;
          try {
            this.#source = null;
            built.push(this.#source);
          } finally {
            settle();
          }
        }
        return this.#source;
      },
      set(value) {
        assign(value);
        this.#source = value;
      },
    },
    exportKind: {
      enumerable: true,
      get() {
        if (this.#exportKind === unset) {
          enter(this.#state);
          building++;
          try {
            this.#exportKind =
              this.declaration.declare === true ||
              this.declaration.type === "TSTypeAliasDeclaration" ||
              this.declaration.type === "TSInterfaceDeclaration"
                ? "type"
                : "value";
            built.push(this.#exportKind);
          } finally {
            settle();
          }
        }
        return this.#exportKind;
      },
      set(value) {
        assign(value);
        this.#exportKind = value;
      },
    },
    attributes: {
      enumerable: true,
      get() {
        if (this.#attributes === unset) {
          enter(this.#state);
          building++;
          try {
            this.#attributes = [];
            built.push(this.#attributes);
          } finally {
            settle();
          }
        }
        return this.#attributes;
      },
      set(value) {
        assign(value);
        this.#attributes = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyExportDeclaration.#descriptors);
    Object.freeze(this);
  }
}

function deserializeExportNamedDeclaration(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyExportNamedDeclaration(pos, ast)));
  return node;
}

class LazyExportNamedDeclaration {
  #pos;
  #state;
  #type = unset;
  #declaration = unset;
  #specifiers = unset;
  #source = unset;
  #exportKind = unset;
  #attributes = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ExportNamedDeclaration";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    declaration: {
      enumerable: true,
      get() {
        if (this.#declaration === unset) {
          enter(this.#state);
          building++;
          try {
            this.#declaration = null;
            built.push(this.#declaration);
          } finally {
            settle();
          }
        }
        return this.#declaration;
      },
      set(value) {
        assign(value);
        this.#declaration = value;
      },
    },
    specifiers: {
      enumerable: true,
      get() {
        if (this.#specifiers === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#specifiers = deserializeVecExportSpecifier(pos + 16);
            built.push(this.#specifiers);
          } finally {
            settle();
          }
        }
        return this.#specifiers;
      },
      set(value) {
        assign(value);
        this.#specifiers = value;
      },
    },
    source: {
      enumerable: true,
      get() {
        if (this.#source === unset) {
          enter(this.#state);
          building++;
          try {
            this.#source = null;
            built.push(this.#source);
          } finally {
            settle();
          }
        }
        return this.#source;
      },
      set(value) {
        assign(value);
        this.#source = value;
      },
    },
    exportKind: {
      enumerable: true,
      get() {
        if (this.#exportKind === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#exportKind = deserializeImportOrExportKind(pos + 12);
            built.push(this.#exportKind);
          } finally {
            settle();
          }
        }
        return this.#exportKind;
      },
      set(value) {
        assign(value);
        this.#exportKind = value;
      },
    },
    attributes: {
      enumerable: true,
      get() {
        if (this.#attributes === unset) {
          enter(this.#state);
          building++;
          try {
            this.#attributes = [];
            built.push(this.#attributes);
          } finally {
            settle();
          }
        }
        return this.#attributes;
      },
      set(value) {
        assign(value);
        this.#attributes = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyExportNamedDeclaration.#descriptors);
    Object.freeze(this);
  }
}

function deserializeExportFromDeclaration(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyExportFromDeclaration(pos, ast)));
  return node;
}

class LazyExportFromDeclaration {
  #pos;
  #state;
  #type = unset;
  #declaration = unset;
  #specifiers = unset;
  #source = unset;
  #exportKind = unset;
  #attributes = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ExportNamedDeclaration";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    declaration: {
      enumerable: true,
      get() {
        if (this.#declaration === unset) {
          enter(this.#state);
          building++;
          try {
            this.#declaration = null;
            built.push(this.#declaration);
          } finally {
            settle();
          }
        }
        return this.#declaration;
      },
      set(value) {
        assign(value);
        this.#declaration = value;
      },
    },
    specifiers: {
      enumerable: true,
      get() {
        if (this.#specifiers === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#specifiers = deserializeVecExportSpecifier(pos + 16);
            built.push(this.#specifiers);
          } finally {
            settle();
          }
        }
        return this.#specifiers;
      },
      set(value) {
        assign(value);
        this.#specifiers = value;
      },
    },
    source: {
      enumerable: true,
      get() {
        if (this.#source === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#source = deserializeStringLiteral(pos + 32);
            built.push(this.#source);
          } finally {
            settle();
          }
        }
        return this.#source;
      },
      set(value) {
        assign(value);
        this.#source = value;
      },
    },
    exportKind: {
      enumerable: true,
      get() {
        if (this.#exportKind === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#exportKind = deserializeImportOrExportKind(pos + 12);
            built.push(this.#exportKind);
          } finally {
            settle();
          }
        }
        return this.#exportKind;
      },
      set(value) {
        assign(value);
        this.#exportKind = value;
      },
    },
    attributes: {
      enumerable: true,
      get() {
        if (this.#attributes === unset) {
          enter(this.#state);
          building++;
          try {
            let withClause = deserializeOptionBoxWithClause(this.#pos + 64);
            this.#attributes = withClause === null ? [] : withClause.attributes;
            built.push(this.#attributes);
          } finally {
            settle();
          }
        }
        return this.#attributes;
      },
      set(value) {
        assign(value);
        this.#attributes = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyExportFromDeclaration.#descriptors);
    Object.freeze(this);
  }
}

function deserializeExportDefaultDeclaration(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyExportDefaultDeclaration(pos, ast)));
  return node;
}

class LazyExportDefaultDeclaration {
  #pos;
  #state;
  #type = unset;
  #declaration = unset;
  #exportKind = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ExportDefaultDeclaration";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    declaration: {
      enumerable: true,
      get() {
        if (this.#declaration === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#declaration = deserializeExportDefaultDeclarationKind(pos + 12);
            built.push(this.#declaration);
          } finally {
            settle();
          }
        }
        return this.#declaration;
      },
      set(value) {
        assign(value);
        this.#declaration = value;
      },
    },
    exportKind: {
      enumerable: true,
      get() {
        if (this.#exportKind === unset) {
          enter(this.#state);
          building++;
          try {
            this.#exportKind = "value";
            built.push(this.#exportKind);
          } finally {
            settle();
          }
        }
        return this.#exportKind;
      },
      set(value) {
        assign(value);
        this.#exportKind = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyExportDefaultDeclaration.#descriptors);
    Object.freeze(this);
  }
}

function deserializeExportAllDeclaration(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyExportAllDeclaration(pos, ast)));
  return node;
}

class LazyExportAllDeclaration {
  #pos;
  #state;
  #type = unset;
  #exported = unset;
  #source = unset;
  #attributes = unset;
  #exportKind = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ExportAllDeclaration";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    exported: {
      enumerable: true,
      get() {
        if (this.#exported === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#exported = deserializeOptionModuleExportName(pos + 16);
            built.push(this.#exported);
          } finally {
            settle();
          }
        }
        return this.#exported;
      },
      set(value) {
        assign(value);
        this.#exported = value;
      },
    },
    source: {
      enumerable: true,
      get() {
        if (this.#source === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#source = deserializeStringLiteral(pos + 52);
            built.push(this.#source);
          } finally {
            settle();
          }
        }
        return this.#source;
      },
      set(value) {
        assign(value);
        this.#source = value;
      },
    },
    attributes: {
      enumerable: true,
      get() {
        if (this.#attributes === unset) {
          enter(this.#state);
          building++;
          try {
            let withClause = deserializeOptionBoxWithClause(this.#pos + 84);
            this.#attributes = withClause === null ? [] : withClause.attributes;
            built.push(this.#attributes);
          } finally {
            settle();
          }
        }
        return this.#attributes;
      },
      set(value) {
        assign(value);
        this.#attributes = value;
      },
    },
    exportKind: {
      enumerable: true,
      get() {
        if (this.#exportKind === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#exportKind = deserializeImportOrExportKind(pos + 12);
            built.push(this.#exportKind);
          } finally {
            settle();
          }
        }
        return this.#exportKind;
      },
      set(value) {
        assign(value);
        this.#exportKind = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyExportAllDeclaration.#descriptors);
    Object.freeze(this);
  }
}

function deserializeExportSpecifier(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyExportSpecifier(pos, ast)));
  return node;
}

class LazyExportSpecifier {
  #pos;
  #state;
  #type = unset;
  #local = unset;
  #exported = unset;
  #exportKind = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "ExportSpecifier";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    local: {
      enumerable: true,
      get() {
        if (this.#local === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#local = deserializeModuleExportName(pos + 16);
            built.push(this.#local);
          } finally {
            settle();
          }
        }
        return this.#local;
      },
      set(value) {
        assign(value);
        this.#local = value;
      },
    },
    exported: {
      enumerable: true,
      get() {
        if (this.#exported === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#exported = deserializeModuleExportName(pos + 52);
            built.push(this.#exported);
          } finally {
            settle();
          }
        }
        return this.#exported;
      },
      set(value) {
        assign(value);
        this.#exported = value;
      },
    },
    exportKind: {
      enumerable: true,
      get() {
        if (this.#exportKind === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#exportKind = deserializeImportOrExportKind(pos + 12);
            built.push(this.#exportKind);
          } finally {
            settle();
          }
        }
        return this.#exportKind;
      },
      set(value) {
        assign(value);
        this.#exportKind = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyExportSpecifier.#descriptors);
    Object.freeze(this);
  }
}

function deserializeExportDefaultDeclarationKind(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxBooleanLiteral(pos + 4);
    case 1:
      return deserializeBoxNullLiteral(pos + 4);
    case 2:
      return deserializeBoxNumericLiteral(pos + 4);
    case 3:
      return deserializeBoxBigIntLiteral(pos + 4);
    case 4:
      return deserializeBoxRegExpLiteral(pos + 4);
    case 5:
      return deserializeBoxStringLiteral(pos + 4);
    case 6:
      return deserializeBoxTemplateLiteral(pos + 4);
    case 7:
      return deserializeBoxIdentifierReference(pos + 4);
    case 8:
      return deserializeBoxSuper(pos + 4);
    case 9:
      return deserializeBoxArrayExpression(pos + 4);
    case 10:
      return deserializeBoxArrowFunctionExpression(pos + 4);
    case 11:
      return deserializeBoxAssignmentExpression(pos + 4);
    case 12:
      return deserializeBoxAwaitExpression(pos + 4);
    case 13:
      return deserializeBoxBinaryExpression(pos + 4);
    case 14:
      return deserializeBoxCallExpression(pos + 4);
    case 15:
      return deserializeBoxChainExpression(pos + 4);
    case 16:
      return deserializeBoxClass(pos + 4);
    case 17:
      return deserializeBoxConditionalExpression(pos + 4);
    case 18:
      return deserializeBoxFunction(pos + 4);
    case 19:
      return deserializeBoxImportExpression(pos + 4);
    case 20:
      return deserializeBoxLogicalExpression(pos + 4);
    case 21:
      return deserializeBoxNewExpression(pos + 4);
    case 22:
      return deserializeBoxObjectExpression(pos + 4);
    case 23:
      return deserializeBoxParenthesizedExpression(pos + 4);
    case 24:
      return deserializeBoxSequenceExpression(pos + 4);
    case 25:
      return deserializeBoxTaggedTemplateExpression(pos + 4);
    case 26:
      return deserializeBoxThisExpression(pos + 4);
    case 27:
      return deserializeBoxUnaryExpression(pos + 4);
    case 28:
      return deserializeBoxUpdateExpression(pos + 4);
    case 29:
      return deserializeBoxYieldExpression(pos + 4);
    case 30:
      return deserializeBoxPrivateInExpression(pos + 4);
    case 31:
      return deserializeBoxImportMeta(pos + 4);
    case 32:
      return deserializeBoxNewTarget(pos + 4);
    case 33:
      return deserializeBoxJSXElement(pos + 4);
    case 34:
      return deserializeBoxJSXFragment(pos + 4);
    case 35:
      return deserializeBoxTSAsExpression(pos + 4);
    case 36:
      return deserializeBoxTSSatisfiesExpression(pos + 4);
    case 37:
      return deserializeBoxTSTypeAssertion(pos + 4);
    case 38:
      return deserializeBoxTSNonNullExpression(pos + 4);
    case 39:
      return deserializeBoxTSInstantiationExpression(pos + 4);
    case 40:
      return deserializeBoxV8IntrinsicExpression(pos + 4);
    case 48:
      return deserializeBoxComputedMemberExpression(pos + 4);
    case 49:
      return deserializeBoxStaticMemberExpression(pos + 4);
    case 50:
      return deserializeBoxPrivateFieldExpression(pos + 4);
    case 64:
      return deserializeBoxFunction(pos + 4);
    case 65:
      return deserializeBoxClass(pos + 4);
    case 66:
      return deserializeBoxTSInterfaceDeclaration(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for ExportDefaultDeclarationKind`);
  }
}

function deserializeModuleExportName(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeIdentifierName(pos + 4);
    case 1:
      return deserializeIdentifierReference(pos + 4);
    case 2:
      return deserializeStringLiteral(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for ModuleExportName`);
  }
}

function deserializeV8IntrinsicExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyV8IntrinsicExpression(pos, ast)));
  return node;
}

class LazyV8IntrinsicExpression {
  #pos;
  #state;
  #type = unset;
  #name = unset;
  #arguments = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "V8IntrinsicExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    name: {
      enumerable: true,
      get() {
        if (this.#name === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#name = deserializeIdentifierName(pos + 12);
            built.push(this.#name);
          } finally {
            settle();
          }
        }
        return this.#name;
      },
      set(value) {
        assign(value);
        this.#name = value;
      },
    },
    arguments: {
      enumerable: true,
      get() {
        if (this.#arguments === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#arguments = deserializeVecArgument(pos + 36);
            built.push(this.#arguments);
          } finally {
            settle();
          }
        }
        return this.#arguments;
      },
      set(value) {
        assign(value);
        this.#arguments = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyV8IntrinsicExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeBooleanLiteral(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyBooleanLiteral(pos, ast)));
  return node;
}

class LazyBooleanLiteral {
  #pos;
  #state;
  #type = unset;
  #value = unset;
  #raw = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "Literal";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    value: {
      enumerable: true,
      get() {
        if (this.#value === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#value = deserializeBool(pos + 12);
            built.push(this.#value);
          } finally {
            settle();
          }
        }
        return this.#value;
      },
      set(value) {
        assign(value);
        this.#value = value;
      },
    },
    raw: {
      enumerable: true,
      get() {
        if (this.#raw === unset) {
          enter(this.#state);
          building++;
          try {
            this.#raw = this.start === 0 && this.end === 0 ? null : this.value + "";
            built.push(this.#raw);
          } finally {
            settle();
          }
        }
        return this.#raw;
      },
      set(value) {
        assign(value);
        this.#raw = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyBooleanLiteral.#descriptors);
    Object.freeze(this);
  }
}

function deserializeNullLiteral(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyNullLiteral(pos, ast)));
  return node;
}

class LazyNullLiteral {
  #pos;
  #state;
  #type = unset;
  #value = unset;
  #raw = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "Literal";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    value: {
      enumerable: true,
      get() {
        if (this.#value === unset) {
          enter(this.#state);
          building++;
          try {
            this.#value = null;
            built.push(this.#value);
          } finally {
            settle();
          }
        }
        return this.#value;
      },
      set(value) {
        assign(value);
        this.#value = value;
      },
    },
    raw: {
      enumerable: true,
      get() {
        if (this.#raw === unset) {
          enter(this.#state);
          building++;
          try {
            this.#raw = this.start === 0 && this.end === 0 ? null : "null";
            built.push(this.#raw);
          } finally {
            settle();
          }
        }
        return this.#raw;
      },
      set(value) {
        assign(value);
        this.#raw = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyNullLiteral.#descriptors);
    Object.freeze(this);
  }
}

function deserializeNumericLiteral(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyNumericLiteral(pos, ast)));
  return node;
}

class LazyNumericLiteral {
  #pos;
  #state;
  #type = unset;
  #value = unset;
  #raw = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "Literal";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    value: {
      enumerable: true,
      get() {
        if (this.#value === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#value = deserializeF64(pos + 24);
            built.push(this.#value);
          } finally {
            settle();
          }
        }
        return this.#value;
      },
      set(value) {
        assign(value);
        this.#value = value;
      },
    },
    raw: {
      enumerable: true,
      get() {
        if (this.#raw === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#raw =
              int32[(pos >> 2) + 3] === 0 ? null : ast.sourceText.slice(this.start, this.end);
            built.push(this.#raw);
          } finally {
            settle();
          }
        }
        return this.#raw;
      },
      set(value) {
        assign(value);
        this.#raw = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyNumericLiteral.#descriptors);
    Object.freeze(this);
  }
}

function deserializeStringLiteral(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyStringLiteral(pos, ast)));
  return node;
}

class LazyStringLiteral {
  #pos;
  #state;
  #type = unset;
  #value = unset;
  #raw = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "Literal";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    value: {
      enumerable: true,
      get() {
        if (this.#value === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#value = deserializeJSStr(pos + 12);
            built.push(this.#value);
          } finally {
            settle();
          }
        }
        return this.#value;
      },
      set(value) {
        assign(value);
        this.#value = value;
      },
    },
    raw: {
      enumerable: true,
      get() {
        if (this.#raw === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#raw =
              int32[(pos >> 2) + 6] === 0 ? null : ast.sourceText.slice(this.start, this.end);
            built.push(this.#raw);
          } finally {
            settle();
          }
        }
        return this.#raw;
      },
      set(value) {
        assign(value);
        this.#raw = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyStringLiteral.#descriptors);
    Object.freeze(this);
  }
}

function deserializeBigIntLiteral(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyBigIntLiteral(pos, ast)));
  return node;
}

class LazyBigIntLiteral {
  #pos;
  #state;
  #type = unset;
  #value = unset;
  #raw = unset;
  #bigint = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "Literal";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    value: {
      enumerable: true,
      get() {
        if (this.#value === unset) {
          enter(this.#state);
          building++;
          try {
            let bigint = deserializeStr(this.#pos + 12);
            this.#value = BigInt(bigint);
            built.push(this.#value);
          } finally {
            settle();
          }
        }
        return this.#value;
      },
      set(value) {
        assign(value);
        this.#value = value;
      },
    },
    raw: {
      enumerable: true,
      get() {
        if (this.#raw === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#raw =
              int32[(pos >> 2) + 5] === 0 ? null : ast.sourceText.slice(this.start, this.end);
            built.push(this.#raw);
          } finally {
            settle();
          }
        }
        return this.#raw;
      },
      set(value) {
        assign(value);
        this.#raw = value;
      },
    },
    bigint: {
      enumerable: true,
      get() {
        if (this.#bigint === unset) {
          enter(this.#state);
          building++;
          try {
            let bigint = deserializeStr(this.#pos + 12);
            this.#bigint = bigint;
            built.push(this.#bigint);
          } finally {
            settle();
          }
        }
        return this.#bigint;
      },
      set(value) {
        assign(value);
        this.#bigint = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyBigIntLiteral.#descriptors);
    Object.freeze(this);
  }
}

function deserializeRegExpLiteral(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyRegExpLiteral(pos, ast)));
  return node;
}

class LazyRegExpLiteral {
  #pos;
  #state;
  #type = unset;
  #value = unset;
  #raw = unset;
  #regex = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "Literal";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    value: {
      enumerable: true,
      get() {
        if (this.#value === unset) {
          enter(this.#state);
          building++;
          try {
            let value = null;
            try {
              value = new RegExp(this.regex.pattern, this.regex.flags);
            } catch {}
            this.#value = value;
            built.push(this.#value);
          } finally {
            settle();
          }
        }
        return this.#value;
      },
      set(value) {
        assign(value);
        this.#value = value;
      },
    },
    raw: {
      enumerable: true,
      get() {
        if (this.#raw === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#raw =
              int32[(pos >> 2) + 7] === 0 ? null : ast.sourceText.slice(this.start, this.end);
            built.push(this.#raw);
          } finally {
            settle();
          }
        }
        return this.#raw;
      },
      set(value) {
        assign(value);
        this.#raw = value;
      },
    },
    regex: {
      enumerable: true,
      get() {
        if (this.#regex === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#regex = deserializeRegExp(pos + 12);
            built.push(this.#regex);
          } finally {
            settle();
          }
        }
        return this.#regex;
      },
      set(value) {
        assign(value);
        this.#regex = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyRegExpLiteral.#descriptors);
    Object.freeze(this);
  }
}

function deserializeRegExp(pos) {
  let { nodes } = ast,
    key = pos + 1,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyRegExp(pos, ast)));
  return node;
}

class LazyRegExp {
  #pos;
  #state;
  #pattern = unset;
  #flags = unset;
  static #descriptors = {
    pattern: {
      enumerable: true,
      get() {
        if (this.#pattern === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#pattern = deserializeStr(pos);
            built.push(this.#pattern);
          } finally {
            settle();
          }
        }
        return this.#pattern;
      },
      set(value) {
        assign(value);
        this.#pattern = value;
      },
    },
    flags: {
      enumerable: true,
      get() {
        if (this.#flags === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#flags = deserializeRegExpFlags(pos + 12);
            built.push(this.#flags);
          } finally {
            settle();
          }
        }
        return this.#flags;
      },
      set(value) {
        assign(value);
        this.#flags = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyRegExp.#descriptors);
    Object.freeze(this);
  }
}

class LazyRegExpPattern {
  #pos;
  #state;
  #pattern = unset;
  static #descriptors = {
    pattern: {
      enumerable: true,
      get() {
        if (this.#pattern === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#pattern = deserializeStr(pos);
            built.push(this.#pattern);
          } finally {
            settle();
          }
        }
        return this.#pattern;
      },
      set(value) {
        assign(value);
        this.#pattern = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyRegExpPattern.#descriptors);
    Object.freeze(this);
  }
}

function deserializeRegExpFlags(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  if (node === void 0) {
    node = buildRegExpFlags(pos);
    nodes.set(key, node);
    built.push(node);
  }
  return node;
}

function buildRegExpFlags(pos) {
  let flagBits = deserializeU8(pos),
    flags = "";
  // Alphabetical order
  flagBits & 64 && (flags += "d");
  flagBits & 1 && (flags += "g");
  flagBits & 2 && (flags += "i");
  flagBits & 4 && (flags += "m");
  flagBits & 8 && (flags += "s");
  flagBits & 16 && (flags += "u");
  flagBits & 128 && (flags += "v");
  flagBits & 32 && (flags += "y");
  return flags;
}

function deserializeJSXElement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyJSXElement(pos, ast)));
  return node;
}

class LazyJSXElement {
  #pos;
  #state;
  #type = unset;
  #openingElement = unset;
  #children = unset;
  #closingElement = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "JSXElement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    openingElement: {
      enumerable: true,
      get() {
        if (this.#openingElement === unset) {
          enter(this.#state);
          building++;
          try {
            let openingElement = deserializeBoxJSXOpeningElement(this.#pos + 12);
            this.closingElement === null && (openingElement.selfClosing = true);
            this.#openingElement = openingElement;
            built.push(this.#openingElement);
          } finally {
            settle();
          }
        }
        return this.#openingElement;
      },
      set(value) {
        assign(value);
        this.#openingElement = value;
      },
    },
    children: {
      enumerable: true,
      get() {
        if (this.#children === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#children = deserializeVecJSXChild(pos + 16);
            built.push(this.#children);
          } finally {
            settle();
          }
        }
        return this.#children;
      },
      set(value) {
        assign(value);
        this.#children = value;
      },
    },
    closingElement: {
      enumerable: true,
      get() {
        if (this.#closingElement === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#closingElement = deserializeOptionBoxJSXClosingElement(pos + 32);
            built.push(this.#closingElement);
          } finally {
            settle();
          }
        }
        return this.#closingElement;
      },
      set(value) {
        assign(value);
        this.#closingElement = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyJSXElement.#descriptors);
    Object.freeze(this);
  }
}

function deserializeJSXOpeningElement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyJSXOpeningElement(pos, ast)));
  return node;
}

class LazyJSXOpeningElement {
  #pos;
  #state;
  #type = unset;
  #name = unset;
  #typeArguments = unset;
  #attributes = unset;
  #selfClosing = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "JSXOpeningElement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    name: {
      enumerable: true,
      get() {
        if (this.#name === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#name = deserializeJSXElementName(pos + 12);
            built.push(this.#name);
          } finally {
            settle();
          }
        }
        return this.#name;
      },
      set(value) {
        assign(value);
        this.#name = value;
      },
    },
    typeArguments: {
      enumerable: true,
      get() {
        if (this.#typeArguments === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeArguments = deserializeOptionBoxTSTypeParameterInstantiation(pos + 20);
            built.push(this.#typeArguments);
          } finally {
            settle();
          }
        }
        return this.#typeArguments;
      },
      set(value) {
        assign(value);
        this.#typeArguments = value;
      },
    },
    attributes: {
      enumerable: true,
      get() {
        if (this.#attributes === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#attributes = deserializeVecJSXAttributeItem(pos + 24);
            built.push(this.#attributes);
          } finally {
            settle();
          }
        }
        return this.#attributes;
      },
      set(value) {
        assign(value);
        this.#attributes = value;
      },
    },
    selfClosing: {
      enumerable: true,
      get() {
        if (this.#selfClosing === unset) {
          enter(this.#state);
          building++;
          try {
            this.#selfClosing = false;
            built.push(this.#selfClosing);
          } finally {
            settle();
          }
        }
        return this.#selfClosing;
      },
      set(value) {
        assign(value);
        this.#selfClosing = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyJSXOpeningElement.#descriptors);
    Object.freeze(this);
  }
}

function deserializeJSXClosingElement(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyJSXClosingElement(pos, ast)));
  return node;
}

class LazyJSXClosingElement {
  #pos;
  #state;
  #type = unset;
  #name = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "JSXClosingElement";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    name: {
      enumerable: true,
      get() {
        if (this.#name === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#name = deserializeJSXElementName(pos + 12);
            built.push(this.#name);
          } finally {
            settle();
          }
        }
        return this.#name;
      },
      set(value) {
        assign(value);
        this.#name = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyJSXClosingElement.#descriptors);
    Object.freeze(this);
  }
}

function deserializeJSXFragment(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyJSXFragment(pos, ast)));
  return node;
}

class LazyJSXFragment {
  #pos;
  #state;
  #type = unset;
  #openingFragment = unset;
  #children = unset;
  #closingFragment = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "JSXFragment";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    openingFragment: {
      enumerable: true,
      get() {
        if (this.#openingFragment === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#openingFragment = deserializeJSXOpeningFragment(pos + 12);
            built.push(this.#openingFragment);
          } finally {
            settle();
          }
        }
        return this.#openingFragment;
      },
      set(value) {
        assign(value);
        this.#openingFragment = value;
      },
    },
    children: {
      enumerable: true,
      get() {
        if (this.#children === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#children = deserializeVecJSXChild(pos + 24);
            built.push(this.#children);
          } finally {
            settle();
          }
        }
        return this.#children;
      },
      set(value) {
        assign(value);
        this.#children = value;
      },
    },
    closingFragment: {
      enumerable: true,
      get() {
        if (this.#closingFragment === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#closingFragment = deserializeJSXClosingFragment(pos + 40);
            built.push(this.#closingFragment);
          } finally {
            settle();
          }
        }
        return this.#closingFragment;
      },
      set(value) {
        assign(value);
        this.#closingFragment = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyJSXFragment.#descriptors);
    Object.freeze(this);
  }
}

function deserializeJSXOpeningFragment(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyJSXOpeningFragment(pos, ast)));
  return node;
}

class LazyJSXOpeningFragment {
  #pos;
  #state;
  #type = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "JSXOpeningFragment";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyJSXOpeningFragment.#descriptors);
    Object.freeze(this);
  }
}

function deserializeJSXClosingFragment(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyJSXClosingFragment(pos, ast)));
  return node;
}

class LazyJSXClosingFragment {
  #pos;
  #state;
  #type = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "JSXClosingFragment";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyJSXClosingFragment.#descriptors);
    Object.freeze(this);
  }
}

function deserializeJSXElementName(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxJSXIdentifier(pos + 4);
    case 1:
      let ident = deserializeBoxIdentifierReference(pos + 4);
      return {
        type: "JSXIdentifier",
        name: ident.name,
        start: ident.start,
        end: ident.end,
      };
    case 2:
      return deserializeBoxJSXNamespacedName(pos + 4);
    case 3:
      return deserializeBoxJSXMemberExpression(pos + 4);
    case 4:
      let thisExpr = deserializeBoxThisExpression(pos + 4);
      return {
        type: "JSXIdentifier",
        name: "this",
        start: thisExpr.start,
        end: thisExpr.end,
      };
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for JSXElementName`);
  }
}

function deserializeJSXNamespacedName(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyJSXNamespacedName(pos, ast)));
  return node;
}

class LazyJSXNamespacedName {
  #pos;
  #state;
  #type = unset;
  #namespace = unset;
  #name = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "JSXNamespacedName";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    namespace: {
      enumerable: true,
      get() {
        if (this.#namespace === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#namespace = deserializeJSXIdentifier(pos + 12);
            built.push(this.#namespace);
          } finally {
            settle();
          }
        }
        return this.#namespace;
      },
      set(value) {
        assign(value);
        this.#namespace = value;
      },
    },
    name: {
      enumerable: true,
      get() {
        if (this.#name === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#name = deserializeJSXIdentifier(pos + 32);
            built.push(this.#name);
          } finally {
            settle();
          }
        }
        return this.#name;
      },
      set(value) {
        assign(value);
        this.#name = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyJSXNamespacedName.#descriptors);
    Object.freeze(this);
  }
}

function deserializeJSXMemberExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyJSXMemberExpression(pos, ast)));
  return node;
}

class LazyJSXMemberExpression {
  #pos;
  #state;
  #type = unset;
  #object = unset;
  #property = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "JSXMemberExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    object: {
      enumerable: true,
      get() {
        if (this.#object === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#object = deserializeJSXMemberExpressionObject(pos + 12);
            built.push(this.#object);
          } finally {
            settle();
          }
        }
        return this.#object;
      },
      set(value) {
        assign(value);
        this.#object = value;
      },
    },
    property: {
      enumerable: true,
      get() {
        if (this.#property === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#property = deserializeJSXIdentifier(pos + 20);
            built.push(this.#property);
          } finally {
            settle();
          }
        }
        return this.#property;
      },
      set(value) {
        assign(value);
        this.#property = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyJSXMemberExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeJSXMemberExpressionObject(pos) {
  switch (uint8[pos]) {
    case 0:
      let ident = deserializeBoxIdentifierReference(pos + 4);
      return {
        type: "JSXIdentifier",
        name: ident.name,
        start: ident.start,
        end: ident.end,
      };
    case 1:
      return deserializeBoxJSXMemberExpression(pos + 4);
    case 2:
      let thisExpr = deserializeBoxThisExpression(pos + 4);
      return {
        type: "JSXIdentifier",
        name: "this",
        start: thisExpr.start,
        end: thisExpr.end,
      };
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for JSXMemberExpressionObject`);
  }
}

function deserializeJSXExpressionContainer(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyJSXExpressionContainer(pos, ast)));
  return node;
}

class LazyJSXExpressionContainer {
  #pos;
  #state;
  #type = unset;
  #expression = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "JSXExpressionContainer";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    expression: {
      enumerable: true,
      get() {
        if (this.#expression === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#expression = deserializeJSXExpression(pos + 12);
            built.push(this.#expression);
          } finally {
            settle();
          }
        }
        return this.#expression;
      },
      set(value) {
        assign(value);
        this.#expression = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyJSXExpressionContainer.#descriptors);
    Object.freeze(this);
  }
}

function deserializeJSXExpression(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxBooleanLiteral(pos + 4);
    case 1:
      return deserializeBoxNullLiteral(pos + 4);
    case 2:
      return deserializeBoxNumericLiteral(pos + 4);
    case 3:
      return deserializeBoxBigIntLiteral(pos + 4);
    case 4:
      return deserializeBoxRegExpLiteral(pos + 4);
    case 5:
      return deserializeBoxStringLiteral(pos + 4);
    case 6:
      return deserializeBoxTemplateLiteral(pos + 4);
    case 7:
      return deserializeBoxIdentifierReference(pos + 4);
    case 8:
      return deserializeBoxSuper(pos + 4);
    case 9:
      return deserializeBoxArrayExpression(pos + 4);
    case 10:
      return deserializeBoxArrowFunctionExpression(pos + 4);
    case 11:
      return deserializeBoxAssignmentExpression(pos + 4);
    case 12:
      return deserializeBoxAwaitExpression(pos + 4);
    case 13:
      return deserializeBoxBinaryExpression(pos + 4);
    case 14:
      return deserializeBoxCallExpression(pos + 4);
    case 15:
      return deserializeBoxChainExpression(pos + 4);
    case 16:
      return deserializeBoxClass(pos + 4);
    case 17:
      return deserializeBoxConditionalExpression(pos + 4);
    case 18:
      return deserializeBoxFunction(pos + 4);
    case 19:
      return deserializeBoxImportExpression(pos + 4);
    case 20:
      return deserializeBoxLogicalExpression(pos + 4);
    case 21:
      return deserializeBoxNewExpression(pos + 4);
    case 22:
      return deserializeBoxObjectExpression(pos + 4);
    case 23:
      return deserializeBoxParenthesizedExpression(pos + 4);
    case 24:
      return deserializeBoxSequenceExpression(pos + 4);
    case 25:
      return deserializeBoxTaggedTemplateExpression(pos + 4);
    case 26:
      return deserializeBoxThisExpression(pos + 4);
    case 27:
      return deserializeBoxUnaryExpression(pos + 4);
    case 28:
      return deserializeBoxUpdateExpression(pos + 4);
    case 29:
      return deserializeBoxYieldExpression(pos + 4);
    case 30:
      return deserializeBoxPrivateInExpression(pos + 4);
    case 31:
      return deserializeBoxImportMeta(pos + 4);
    case 32:
      return deserializeBoxNewTarget(pos + 4);
    case 33:
      return deserializeBoxJSXElement(pos + 4);
    case 34:
      return deserializeBoxJSXFragment(pos + 4);
    case 35:
      return deserializeBoxTSAsExpression(pos + 4);
    case 36:
      return deserializeBoxTSSatisfiesExpression(pos + 4);
    case 37:
      return deserializeBoxTSTypeAssertion(pos + 4);
    case 38:
      return deserializeBoxTSNonNullExpression(pos + 4);
    case 39:
      return deserializeBoxTSInstantiationExpression(pos + 4);
    case 40:
      return deserializeBoxV8IntrinsicExpression(pos + 4);
    case 48:
      return deserializeBoxComputedMemberExpression(pos + 4);
    case 49:
      return deserializeBoxStaticMemberExpression(pos + 4);
    case 50:
      return deserializeBoxPrivateFieldExpression(pos + 4);
    case 64:
      return deserializeBoxJSXEmptyExpression(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for JSXExpression`);
  }
}

function deserializeJSXEmptyExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyJSXEmptyExpression(pos, ast)));
  return node;
}

class LazyJSXEmptyExpression {
  #pos;
  #state;
  #type = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "JSXEmptyExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyJSXEmptyExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeJSXAttributeItem(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxJSXAttribute(pos + 4);
    case 1:
      return deserializeBoxJSXSpreadAttribute(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for JSXAttributeItem`);
  }
}

function deserializeJSXAttribute(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyJSXAttribute(pos, ast)));
  return node;
}

class LazyJSXAttribute {
  #pos;
  #state;
  #type = unset;
  #name = unset;
  #value = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "JSXAttribute";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    name: {
      enumerable: true,
      get() {
        if (this.#name === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#name = deserializeJSXAttributeName(pos + 12);
            built.push(this.#name);
          } finally {
            settle();
          }
        }
        return this.#name;
      },
      set(value) {
        assign(value);
        this.#name = value;
      },
    },
    value: {
      enumerable: true,
      get() {
        if (this.#value === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#value = deserializeOptionJSXAttributeValue(pos + 20);
            built.push(this.#value);
          } finally {
            settle();
          }
        }
        return this.#value;
      },
      set(value) {
        assign(value);
        this.#value = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyJSXAttribute.#descriptors);
    Object.freeze(this);
  }
}

function deserializeJSXSpreadAttribute(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyJSXSpreadAttribute(pos, ast)));
  return node;
}

class LazyJSXSpreadAttribute {
  #pos;
  #state;
  #type = unset;
  #argument = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "JSXSpreadAttribute";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    argument: {
      enumerable: true,
      get() {
        if (this.#argument === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#argument = deserializeExpression(pos + 12);
            built.push(this.#argument);
          } finally {
            settle();
          }
        }
        return this.#argument;
      },
      set(value) {
        assign(value);
        this.#argument = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyJSXSpreadAttribute.#descriptors);
    Object.freeze(this);
  }
}

function deserializeJSXAttributeName(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxJSXIdentifier(pos + 4);
    case 1:
      return deserializeBoxJSXNamespacedName(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for JSXAttributeName`);
  }
}

function deserializeJSXAttributeValue(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxStringLiteral(pos + 4);
    case 1:
      return deserializeBoxJSXExpressionContainer(pos + 4);
    case 2:
      return deserializeBoxJSXElement(pos + 4);
    case 3:
      return deserializeBoxJSXFragment(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for JSXAttributeValue`);
  }
}

function deserializeJSXIdentifier(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyJSXIdentifier(pos, ast)));
  return node;
}

class LazyJSXIdentifier {
  #pos;
  #state;
  #type = unset;
  #name = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "JSXIdentifier";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    name: {
      enumerable: true,
      get() {
        if (this.#name === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#name = deserializeStr(pos + 12);
            built.push(this.#name);
          } finally {
            settle();
          }
        }
        return this.#name;
      },
      set(value) {
        assign(value);
        this.#name = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyJSXIdentifier.#descriptors);
    Object.freeze(this);
  }
}

function deserializeJSXChild(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxJSXText(pos + 4);
    case 1:
      return deserializeBoxJSXElement(pos + 4);
    case 2:
      return deserializeBoxJSXFragment(pos + 4);
    case 3:
      return deserializeBoxJSXExpressionContainer(pos + 4);
    case 4:
      return deserializeBoxJSXSpreadChild(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for JSXChild`);
  }
}

function deserializeJSXSpreadChild(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyJSXSpreadChild(pos, ast)));
  return node;
}

class LazyJSXSpreadChild {
  #pos;
  #state;
  #type = unset;
  #expression = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "JSXSpreadChild";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    expression: {
      enumerable: true,
      get() {
        if (this.#expression === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#expression = deserializeExpression(pos + 12);
            built.push(this.#expression);
          } finally {
            settle();
          }
        }
        return this.#expression;
      },
      set(value) {
        assign(value);
        this.#expression = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyJSXSpreadChild.#descriptors);
    Object.freeze(this);
  }
}

function deserializeJSXText(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyJSXText(pos, ast)));
  return node;
}

class LazyJSXText {
  #pos;
  #state;
  #type = unset;
  #value = unset;
  #raw = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "JSXText";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    value: {
      enumerable: true,
      get() {
        if (this.#value === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#value = deserializeStr(pos + 12);
            built.push(this.#value);
          } finally {
            settle();
          }
        }
        return this.#value;
      },
      set(value) {
        assign(value);
        this.#value = value;
      },
    },
    raw: {
      enumerable: true,
      get() {
        if (this.#raw === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#raw =
              int32[(pos >> 2) + 5] === 0 ? null : ast.sourceText.slice(this.start, this.end);
            built.push(this.#raw);
          } finally {
            settle();
          }
        }
        return this.#raw;
      },
      set(value) {
        assign(value);
        this.#raw = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyJSXText.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSThisParameter(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSThisParameter(pos, ast)));
  return node;
}

class LazyTSThisParameter {
  #pos;
  #state;
  #type = unset;
  #decorators = unset;
  #name = unset;
  #optional = unset;
  #typeAnnotation = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "Identifier";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    decorators: {
      enumerable: true,
      get() {
        if (this.#decorators === unset) {
          enter(this.#state);
          building++;
          try {
            this.#decorators = [];
            built.push(this.#decorators);
          } finally {
            settle();
          }
        }
        return this.#decorators;
      },
      set(value) {
        assign(value);
        this.#decorators = value;
      },
    },
    name: {
      enumerable: true,
      get() {
        if (this.#name === unset) {
          enter(this.#state);
          building++;
          try {
            this.#name = "this";
            built.push(this.#name);
          } finally {
            settle();
          }
        }
        return this.#name;
      },
      set(value) {
        assign(value);
        this.#name = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            this.#optional = false;
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeAnnotation = deserializeOptionBoxTSTypeAnnotation(pos + 20);
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSThisParameter.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSEnumDeclaration(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSEnumDeclaration(pos, ast)));
  return node;
}

class LazyTSEnumDeclaration {
  #pos;
  #state;
  #type = unset;
  #id = unset;
  #body = unset;
  #const = unset;
  #declare = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSEnumDeclaration";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    id: {
      enumerable: true,
      get() {
        if (this.#id === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#id = deserializeBindingIdentifier(pos + 16);
            built.push(this.#id);
          } finally {
            settle();
          }
        }
        return this.#id;
      },
      set(value) {
        assign(value);
        this.#id = value;
      },
    },
    body: {
      enumerable: true,
      get() {
        if (this.#body === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#body = deserializeTSEnumBody(pos + 44);
            built.push(this.#body);
          } finally {
            settle();
          }
        }
        return this.#body;
      },
      set(value) {
        assign(value);
        this.#body = value;
      },
    },
    const: {
      enumerable: true,
      get() {
        if (this.#const === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#const = deserializeBool(pos + 12);
            built.push(this.#const);
          } finally {
            settle();
          }
        }
        return this.#const;
      },
      set(value) {
        assign(value);
        this.#const = value;
      },
    },
    declare: {
      enumerable: true,
      get() {
        if (this.#declare === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#declare = deserializeBool(pos + 13);
            built.push(this.#declare);
          } finally {
            settle();
          }
        }
        return this.#declare;
      },
      set(value) {
        assign(value);
        this.#declare = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSEnumDeclaration.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSEnumBody(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSEnumBody(pos, ast)));
  return node;
}

class LazyTSEnumBody {
  #pos;
  #state;
  #type = unset;
  #members = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSEnumBody";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    members: {
      enumerable: true,
      get() {
        if (this.#members === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#members = deserializeVecTSEnumMember(pos + 16);
            built.push(this.#members);
          } finally {
            settle();
          }
        }
        return this.#members;
      },
      set(value) {
        assign(value);
        this.#members = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSEnumBody.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSEnumMember(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSEnumMember(pos, ast)));
  return node;
}

class LazyTSEnumMember {
  #pos;
  #state;
  #type = unset;
  #id = unset;
  #initializer = unset;
  #computed = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSEnumMember";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    id: {
      enumerable: true,
      get() {
        if (this.#id === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#id = deserializeTSEnumMemberName(pos + 12);
            built.push(this.#id);
          } finally {
            settle();
          }
        }
        return this.#id;
      },
      set(value) {
        assign(value);
        this.#id = value;
      },
    },
    initializer: {
      enumerable: true,
      get() {
        if (this.#initializer === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#initializer = deserializeOptionExpression(pos + 20);
            built.push(this.#initializer);
          } finally {
            settle();
          }
        }
        return this.#initializer;
      },
      set(value) {
        assign(value);
        this.#initializer = value;
      },
    },
    computed: {
      enumerable: true,
      get() {
        if (this.#computed === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#computed = deserializeU8(pos + 12) > 1;
            built.push(this.#computed);
          } finally {
            settle();
          }
        }
        return this.#computed;
      },
      set(value) {
        assign(value);
        this.#computed = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSEnumMember.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSEnumMemberName(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxIdentifierName(pos + 4);
    case 1:
    case 2:
      return deserializeBoxStringLiteral(pos + 4);
    case 3:
      return deserializeBoxTemplateLiteral(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for TSEnumMemberName`);
  }
}

function deserializeTSTypeAnnotation(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSTypeAnnotation(pos, ast)));
  return node;
}

class LazyTSTypeAnnotation {
  #pos;
  #state;
  #type = unset;
  #typeAnnotation = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSTypeAnnotation";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeAnnotation = deserializeTSType(pos + 12);
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSTypeAnnotation.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSLiteralType(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSLiteralType(pos, ast)));
  return node;
}

class LazyTSLiteralType {
  #pos;
  #state;
  #type = unset;
  #literal = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSLiteralType";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    literal: {
      enumerable: true,
      get() {
        if (this.#literal === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#literal = deserializeTSLiteral(pos + 12);
            built.push(this.#literal);
          } finally {
            settle();
          }
        }
        return this.#literal;
      },
      set(value) {
        assign(value);
        this.#literal = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSLiteralType.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSLiteral(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxBooleanLiteral(pos + 4);
    case 1:
      return deserializeBoxNumericLiteral(pos + 4);
    case 2:
      return deserializeBoxBigIntLiteral(pos + 4);
    case 3:
      return deserializeBoxStringLiteral(pos + 4);
    case 4:
      return deserializeBoxTemplateLiteral(pos + 4);
    case 5:
      return deserializeBoxUnaryExpression(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for TSLiteral`);
  }
}

function deserializeTSType(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxTSAnyKeyword(pos + 4);
    case 1:
      return deserializeBoxTSBigIntKeyword(pos + 4);
    case 2:
      return deserializeBoxTSBooleanKeyword(pos + 4);
    case 3:
      return deserializeBoxTSIntrinsicKeyword(pos + 4);
    case 4:
      return deserializeBoxTSNeverKeyword(pos + 4);
    case 5:
      return deserializeBoxTSNullKeyword(pos + 4);
    case 6:
      return deserializeBoxTSNumberKeyword(pos + 4);
    case 7:
      return deserializeBoxTSObjectKeyword(pos + 4);
    case 8:
      return deserializeBoxTSStringKeyword(pos + 4);
    case 9:
      return deserializeBoxTSSymbolKeyword(pos + 4);
    case 10:
      return deserializeBoxTSThisType(pos + 4);
    case 11:
      return deserializeBoxTSUndefinedKeyword(pos + 4);
    case 12:
      return deserializeBoxTSUnknownKeyword(pos + 4);
    case 13:
      return deserializeBoxTSVoidKeyword(pos + 4);
    case 14:
      return deserializeBoxTSArrayType(pos + 4);
    case 15:
      return deserializeBoxTSConditionalType(pos + 4);
    case 16:
      return deserializeBoxTSConstructorType(pos + 4);
    case 17:
      return deserializeBoxTSFunctionType(pos + 4);
    case 18:
      return deserializeBoxTSImportType(pos + 4);
    case 19:
      return deserializeBoxTSIndexedAccessType(pos + 4);
    case 20:
      return deserializeBoxTSInferType(pos + 4);
    case 21:
      return deserializeBoxTSIntersectionType(pos + 4);
    case 22:
      return deserializeBoxTSLiteralType(pos + 4);
    case 23:
      return deserializeBoxTSMappedType(pos + 4);
    case 24:
      return deserializeBoxTSNamedTupleMember(pos + 4);
    case 26:
      return deserializeBoxTSTemplateLiteralType(pos + 4);
    case 27:
      return deserializeBoxTSTupleType(pos + 4);
    case 28:
      return deserializeBoxTSTypeLiteral(pos + 4);
    case 29:
      return deserializeBoxTSTypeOperator(pos + 4);
    case 30:
      return deserializeBoxTSTypePredicate(pos + 4);
    case 31:
      return deserializeBoxTSTypeQuery(pos + 4);
    case 32:
      return deserializeBoxTSTypeReference(pos + 4);
    case 33:
      return deserializeBoxTSUnionType(pos + 4);
    case 34:
      return deserializeBoxTSParenthesizedType(pos + 4);
    case 35:
      return deserializeBoxJSDocNullableType(pos + 4);
    case 36:
      return deserializeBoxJSDocNonNullableType(pos + 4);
    case 37:
      return deserializeBoxJSDocUnknownType(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for TSType`);
  }
}

function deserializeTSConditionalType(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSConditionalType(pos, ast)));
  return node;
}

class LazyTSConditionalType {
  #pos;
  #state;
  #type = unset;
  #checkType = unset;
  #extendsType = unset;
  #trueType = unset;
  #falseType = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSConditionalType";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    checkType: {
      enumerable: true,
      get() {
        if (this.#checkType === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#checkType = deserializeTSType(pos + 16);
            built.push(this.#checkType);
          } finally {
            settle();
          }
        }
        return this.#checkType;
      },
      set(value) {
        assign(value);
        this.#checkType = value;
      },
    },
    extendsType: {
      enumerable: true,
      get() {
        if (this.#extendsType === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#extendsType = deserializeTSType(pos + 24);
            built.push(this.#extendsType);
          } finally {
            settle();
          }
        }
        return this.#extendsType;
      },
      set(value) {
        assign(value);
        this.#extendsType = value;
      },
    },
    trueType: {
      enumerable: true,
      get() {
        if (this.#trueType === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#trueType = deserializeTSType(pos + 32);
            built.push(this.#trueType);
          } finally {
            settle();
          }
        }
        return this.#trueType;
      },
      set(value) {
        assign(value);
        this.#trueType = value;
      },
    },
    falseType: {
      enumerable: true,
      get() {
        if (this.#falseType === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#falseType = deserializeTSType(pos + 40);
            built.push(this.#falseType);
          } finally {
            settle();
          }
        }
        return this.#falseType;
      },
      set(value) {
        assign(value);
        this.#falseType = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSConditionalType.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSUnionType(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSUnionType(pos, ast)));
  return node;
}

class LazyTSUnionType {
  #pos;
  #state;
  #type = unset;
  #types = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSUnionType";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    types: {
      enumerable: true,
      get() {
        if (this.#types === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#types = deserializeVecTSType(pos + 12);
            built.push(this.#types);
          } finally {
            settle();
          }
        }
        return this.#types;
      },
      set(value) {
        assign(value);
        this.#types = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSUnionType.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSIntersectionType(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSIntersectionType(pos, ast)));
  return node;
}

class LazyTSIntersectionType {
  #pos;
  #state;
  #type = unset;
  #types = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSIntersectionType";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    types: {
      enumerable: true,
      get() {
        if (this.#types === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#types = deserializeVecTSType(pos + 12);
            built.push(this.#types);
          } finally {
            settle();
          }
        }
        return this.#types;
      },
      set(value) {
        assign(value);
        this.#types = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSIntersectionType.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSParenthesizedType(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  if (node === void 0) {
    node = buildTSParenthesizedType(pos);
    nodes.set(key, node);
    built.push(node);
  }
  return node;
}

function buildTSParenthesizedType(pos) {
  let node;
  node = {
    type: "TSParenthesizedType",
    typeAnnotation: null,
    start: deserializeI32(pos),
    end: deserializeI32(pos + 4),
  };
  node.typeAnnotation = deserializeTSType(pos + 12);
  return node;
}

function deserializeTSTypeOperator(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSTypeOperator(pos, ast)));
  return node;
}

class LazyTSTypeOperator {
  #pos;
  #state;
  #type = unset;
  #operator = unset;
  #typeAnnotation = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSTypeOperator";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    operator: {
      enumerable: true,
      get() {
        if (this.#operator === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#operator = deserializeTSTypeOperatorOperator(pos + 12);
            built.push(this.#operator);
          } finally {
            settle();
          }
        }
        return this.#operator;
      },
      set(value) {
        assign(value);
        this.#operator = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeAnnotation = deserializeTSType(pos + 16);
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSTypeOperator.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSTypeOperatorOperator(pos) {
  switch (uint8[pos]) {
    case 0:
      return "keyof";
    case 1:
      return "unique";
    case 2:
      return "readonly";
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for TSTypeOperatorOperator`);
  }
}

function deserializeTSArrayType(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSArrayType(pos, ast)));
  return node;
}

class LazyTSArrayType {
  #pos;
  #state;
  #type = unset;
  #elementType = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSArrayType";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    elementType: {
      enumerable: true,
      get() {
        if (this.#elementType === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#elementType = deserializeTSType(pos + 12);
            built.push(this.#elementType);
          } finally {
            settle();
          }
        }
        return this.#elementType;
      },
      set(value) {
        assign(value);
        this.#elementType = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSArrayType.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSIndexedAccessType(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSIndexedAccessType(pos, ast)));
  return node;
}

class LazyTSIndexedAccessType {
  #pos;
  #state;
  #type = unset;
  #objectType = unset;
  #indexType = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSIndexedAccessType";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    objectType: {
      enumerable: true,
      get() {
        if (this.#objectType === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#objectType = deserializeTSType(pos + 12);
            built.push(this.#objectType);
          } finally {
            settle();
          }
        }
        return this.#objectType;
      },
      set(value) {
        assign(value);
        this.#objectType = value;
      },
    },
    indexType: {
      enumerable: true,
      get() {
        if (this.#indexType === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#indexType = deserializeTSType(pos + 20);
            built.push(this.#indexType);
          } finally {
            settle();
          }
        }
        return this.#indexType;
      },
      set(value) {
        assign(value);
        this.#indexType = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSIndexedAccessType.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSTupleType(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSTupleType(pos, ast)));
  return node;
}

class LazyTSTupleType {
  #pos;
  #state;
  #type = unset;
  #elementTypes = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSTupleType";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    elementTypes: {
      enumerable: true,
      get() {
        if (this.#elementTypes === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#elementTypes = deserializeVecTSTupleElement(pos + 12);
            built.push(this.#elementTypes);
          } finally {
            settle();
          }
        }
        return this.#elementTypes;
      },
      set(value) {
        assign(value);
        this.#elementTypes = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSTupleType.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSNamedTupleMember(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSNamedTupleMember(pos, ast)));
  return node;
}

class LazyTSNamedTupleMember {
  #pos;
  #state;
  #type = unset;
  #label = unset;
  #elementType = unset;
  #optional = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSNamedTupleMember";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    label: {
      enumerable: true,
      get() {
        if (this.#label === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#label = deserializeIdentifierName(pos + 16);
            built.push(this.#label);
          } finally {
            settle();
          }
        }
        return this.#label;
      },
      set(value) {
        assign(value);
        this.#label = value;
      },
    },
    elementType: {
      enumerable: true,
      get() {
        if (this.#elementType === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#elementType = deserializeTSTupleElement(pos + 40);
            built.push(this.#elementType);
          } finally {
            settle();
          }
        }
        return this.#elementType;
      },
      set(value) {
        assign(value);
        this.#elementType = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#optional = deserializeBool(pos + 12);
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSNamedTupleMember.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSOptionalType(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSOptionalType(pos, ast)));
  return node;
}

class LazyTSOptionalType {
  #pos;
  #state;
  #type = unset;
  #typeAnnotation = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSOptionalType";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeAnnotation = deserializeTSType(pos + 12);
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSOptionalType.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSRestType(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSRestType(pos, ast)));
  return node;
}

class LazyTSRestType {
  #pos;
  #state;
  #type = unset;
  #typeAnnotation = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSRestType";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeAnnotation = deserializeTSType(pos + 12);
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSRestType.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSTupleElement(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxTSAnyKeyword(pos + 4);
    case 1:
      return deserializeBoxTSBigIntKeyword(pos + 4);
    case 2:
      return deserializeBoxTSBooleanKeyword(pos + 4);
    case 3:
      return deserializeBoxTSIntrinsicKeyword(pos + 4);
    case 4:
      return deserializeBoxTSNeverKeyword(pos + 4);
    case 5:
      return deserializeBoxTSNullKeyword(pos + 4);
    case 6:
      return deserializeBoxTSNumberKeyword(pos + 4);
    case 7:
      return deserializeBoxTSObjectKeyword(pos + 4);
    case 8:
      return deserializeBoxTSStringKeyword(pos + 4);
    case 9:
      return deserializeBoxTSSymbolKeyword(pos + 4);
    case 10:
      return deserializeBoxTSThisType(pos + 4);
    case 11:
      return deserializeBoxTSUndefinedKeyword(pos + 4);
    case 12:
      return deserializeBoxTSUnknownKeyword(pos + 4);
    case 13:
      return deserializeBoxTSVoidKeyword(pos + 4);
    case 14:
      return deserializeBoxTSArrayType(pos + 4);
    case 15:
      return deserializeBoxTSConditionalType(pos + 4);
    case 16:
      return deserializeBoxTSConstructorType(pos + 4);
    case 17:
      return deserializeBoxTSFunctionType(pos + 4);
    case 18:
      return deserializeBoxTSImportType(pos + 4);
    case 19:
      return deserializeBoxTSIndexedAccessType(pos + 4);
    case 20:
      return deserializeBoxTSInferType(pos + 4);
    case 21:
      return deserializeBoxTSIntersectionType(pos + 4);
    case 22:
      return deserializeBoxTSLiteralType(pos + 4);
    case 23:
      return deserializeBoxTSMappedType(pos + 4);
    case 24:
      return deserializeBoxTSNamedTupleMember(pos + 4);
    case 26:
      return deserializeBoxTSTemplateLiteralType(pos + 4);
    case 27:
      return deserializeBoxTSTupleType(pos + 4);
    case 28:
      return deserializeBoxTSTypeLiteral(pos + 4);
    case 29:
      return deserializeBoxTSTypeOperator(pos + 4);
    case 30:
      return deserializeBoxTSTypePredicate(pos + 4);
    case 31:
      return deserializeBoxTSTypeQuery(pos + 4);
    case 32:
      return deserializeBoxTSTypeReference(pos + 4);
    case 33:
      return deserializeBoxTSUnionType(pos + 4);
    case 34:
      return deserializeBoxTSParenthesizedType(pos + 4);
    case 35:
      return deserializeBoxJSDocNullableType(pos + 4);
    case 36:
      return deserializeBoxJSDocNonNullableType(pos + 4);
    case 37:
      return deserializeBoxJSDocUnknownType(pos + 4);
    case 64:
      return deserializeBoxTSOptionalType(pos + 4);
    case 65:
      return deserializeBoxTSRestType(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for TSTupleElement`);
  }
}

function deserializeTSAnyKeyword(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSAnyKeyword(pos, ast)));
  return node;
}

class LazyTSAnyKeyword {
  #pos;
  #state;
  #type = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSAnyKeyword";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSAnyKeyword.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSStringKeyword(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSStringKeyword(pos, ast)));
  return node;
}

class LazyTSStringKeyword {
  #pos;
  #state;
  #type = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSStringKeyword";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSStringKeyword.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSBooleanKeyword(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSBooleanKeyword(pos, ast)));
  return node;
}

class LazyTSBooleanKeyword {
  #pos;
  #state;
  #type = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSBooleanKeyword";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSBooleanKeyword.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSNumberKeyword(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSNumberKeyword(pos, ast)));
  return node;
}

class LazyTSNumberKeyword {
  #pos;
  #state;
  #type = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSNumberKeyword";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSNumberKeyword.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSNeverKeyword(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSNeverKeyword(pos, ast)));
  return node;
}

class LazyTSNeverKeyword {
  #pos;
  #state;
  #type = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSNeverKeyword";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSNeverKeyword.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSIntrinsicKeyword(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSIntrinsicKeyword(pos, ast)));
  return node;
}

class LazyTSIntrinsicKeyword {
  #pos;
  #state;
  #type = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSIntrinsicKeyword";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSIntrinsicKeyword.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSUnknownKeyword(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSUnknownKeyword(pos, ast)));
  return node;
}

class LazyTSUnknownKeyword {
  #pos;
  #state;
  #type = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSUnknownKeyword";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSUnknownKeyword.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSNullKeyword(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSNullKeyword(pos, ast)));
  return node;
}

class LazyTSNullKeyword {
  #pos;
  #state;
  #type = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSNullKeyword";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSNullKeyword.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSUndefinedKeyword(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSUndefinedKeyword(pos, ast)));
  return node;
}

class LazyTSUndefinedKeyword {
  #pos;
  #state;
  #type = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSUndefinedKeyword";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSUndefinedKeyword.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSVoidKeyword(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSVoidKeyword(pos, ast)));
  return node;
}

class LazyTSVoidKeyword {
  #pos;
  #state;
  #type = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSVoidKeyword";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSVoidKeyword.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSSymbolKeyword(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSSymbolKeyword(pos, ast)));
  return node;
}

class LazyTSSymbolKeyword {
  #pos;
  #state;
  #type = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSSymbolKeyword";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSSymbolKeyword.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSThisType(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSThisType(pos, ast)));
  return node;
}

class LazyTSThisType {
  #pos;
  #state;
  #type = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSThisType";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSThisType.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSObjectKeyword(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSObjectKeyword(pos, ast)));
  return node;
}

class LazyTSObjectKeyword {
  #pos;
  #state;
  #type = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSObjectKeyword";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSObjectKeyword.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSBigIntKeyword(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSBigIntKeyword(pos, ast)));
  return node;
}

class LazyTSBigIntKeyword {
  #pos;
  #state;
  #type = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSBigIntKeyword";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSBigIntKeyword.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSTypeReference(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSTypeReference(pos, ast)));
  return node;
}

class LazyTSTypeReference {
  #pos;
  #state;
  #type = unset;
  #typeName = unset;
  #typeArguments = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSTypeReference";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    typeName: {
      enumerable: true,
      get() {
        if (this.#typeName === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeName = deserializeTSTypeName(pos + 12);
            built.push(this.#typeName);
          } finally {
            settle();
          }
        }
        return this.#typeName;
      },
      set(value) {
        assign(value);
        this.#typeName = value;
      },
    },
    typeArguments: {
      enumerable: true,
      get() {
        if (this.#typeArguments === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeArguments = deserializeOptionBoxTSTypeParameterInstantiation(pos + 20);
            built.push(this.#typeArguments);
          } finally {
            settle();
          }
        }
        return this.#typeArguments;
      },
      set(value) {
        assign(value);
        this.#typeArguments = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSTypeReference.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSTypeName(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxIdentifierReference(pos + 4);
    case 1:
      return deserializeBoxTSQualifiedName(pos + 4);
    case 2:
      return deserializeBoxThisExpression(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for TSTypeName`);
  }
}

function deserializeTSQualifiedName(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSQualifiedName(pos, ast)));
  return node;
}

class LazyTSQualifiedName {
  #pos;
  #state;
  #type = unset;
  #left = unset;
  #right = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSQualifiedName";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    left: {
      enumerable: true,
      get() {
        if (this.#left === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#left = deserializeTSTypeName(pos + 12);
            built.push(this.#left);
          } finally {
            settle();
          }
        }
        return this.#left;
      },
      set(value) {
        assign(value);
        this.#left = value;
      },
    },
    right: {
      enumerable: true,
      get() {
        if (this.#right === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#right = deserializeIdentifierName(pos + 20);
            built.push(this.#right);
          } finally {
            settle();
          }
        }
        return this.#right;
      },
      set(value) {
        assign(value);
        this.#right = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSQualifiedName.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSTypeParameterInstantiation(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSTypeParameterInstantiation(pos, ast)));
  return node;
}

class LazyTSTypeParameterInstantiation {
  #pos;
  #state;
  #type = unset;
  #params = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSTypeParameterInstantiation";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    params: {
      enumerable: true,
      get() {
        if (this.#params === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#params = deserializeVecTSType(pos + 12);
            built.push(this.#params);
          } finally {
            settle();
          }
        }
        return this.#params;
      },
      set(value) {
        assign(value);
        this.#params = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSTypeParameterInstantiation.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSTypeParameter(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSTypeParameter(pos, ast)));
  return node;
}

class LazyTSTypeParameter {
  #pos;
  #state;
  #type = unset;
  #name = unset;
  #constraint = unset;
  #default = unset;
  #in = unset;
  #out = unset;
  #const = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSTypeParameter";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    name: {
      enumerable: true,
      get() {
        if (this.#name === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#name = deserializeBindingIdentifier(pos + 16);
            built.push(this.#name);
          } finally {
            settle();
          }
        }
        return this.#name;
      },
      set(value) {
        assign(value);
        this.#name = value;
      },
    },
    constraint: {
      enumerable: true,
      get() {
        if (this.#constraint === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#constraint = deserializeOptionTSType(pos + 44);
            built.push(this.#constraint);
          } finally {
            settle();
          }
        }
        return this.#constraint;
      },
      set(value) {
        assign(value);
        this.#constraint = value;
      },
    },
    default: {
      enumerable: true,
      get() {
        if (this.#default === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#default = deserializeOptionTSType(pos + 52);
            built.push(this.#default);
          } finally {
            settle();
          }
        }
        return this.#default;
      },
      set(value) {
        assign(value);
        this.#default = value;
      },
    },
    in: {
      enumerable: true,
      get() {
        if (this.#in === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#in = deserializeBool(pos + 12);
            built.push(this.#in);
          } finally {
            settle();
          }
        }
        return this.#in;
      },
      set(value) {
        assign(value);
        this.#in = value;
      },
    },
    out: {
      enumerable: true,
      get() {
        if (this.#out === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#out = deserializeBool(pos + 13);
            built.push(this.#out);
          } finally {
            settle();
          }
        }
        return this.#out;
      },
      set(value) {
        assign(value);
        this.#out = value;
      },
    },
    const: {
      enumerable: true,
      get() {
        if (this.#const === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#const = deserializeBool(pos + 14);
            built.push(this.#const);
          } finally {
            settle();
          }
        }
        return this.#const;
      },
      set(value) {
        assign(value);
        this.#const = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSTypeParameter.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSTypeParameterDeclaration(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSTypeParameterDeclaration(pos, ast)));
  return node;
}

class LazyTSTypeParameterDeclaration {
  #pos;
  #state;
  #type = unset;
  #params = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSTypeParameterDeclaration";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    params: {
      enumerable: true,
      get() {
        if (this.#params === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#params = deserializeVecTSTypeParameter(pos + 12);
            built.push(this.#params);
          } finally {
            settle();
          }
        }
        return this.#params;
      },
      set(value) {
        assign(value);
        this.#params = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSTypeParameterDeclaration.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSTypeAliasDeclaration(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSTypeAliasDeclaration(pos, ast)));
  return node;
}

class LazyTSTypeAliasDeclaration {
  #pos;
  #state;
  #type = unset;
  #id = unset;
  #typeParameters = unset;
  #typeAnnotation = unset;
  #declare = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSTypeAliasDeclaration";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    id: {
      enumerable: true,
      get() {
        if (this.#id === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#id = deserializeBindingIdentifier(pos + 16);
            built.push(this.#id);
          } finally {
            settle();
          }
        }
        return this.#id;
      },
      set(value) {
        assign(value);
        this.#id = value;
      },
    },
    typeParameters: {
      enumerable: true,
      get() {
        if (this.#typeParameters === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeParameters = deserializeOptionBoxTSTypeParameterDeclaration(pos + 44);
            built.push(this.#typeParameters);
          } finally {
            settle();
          }
        }
        return this.#typeParameters;
      },
      set(value) {
        assign(value);
        this.#typeParameters = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeAnnotation = deserializeTSType(pos + 48);
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    declare: {
      enumerable: true,
      get() {
        if (this.#declare === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#declare = deserializeBool(pos + 56);
            built.push(this.#declare);
          } finally {
            settle();
          }
        }
        return this.#declare;
      },
      set(value) {
        assign(value);
        this.#declare = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSTypeAliasDeclaration.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSAccessibility(pos) {
  switch (uint8[pos]) {
    case 0:
      return "private";
    case 1:
      return "protected";
    case 2:
      return "public";
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for TSAccessibility`);
  }
}

function deserializeTSClassImplements(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSClassImplements(pos, ast)));
  return node;
}

class LazyTSClassImplements {
  #pos;
  #state;
  #type = unset;
  #expression = unset;
  #typeArguments = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSClassImplements";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    expression: {
      enumerable: true,
      get() {
        if (this.#expression === unset) {
          enter(this.#state);
          building++;
          try {
            let expression = deserializeTSTypeName(this.#pos + 12);
            if (expression.type === "TSQualifiedName") {
              let object = expression.left,
                { right } = expression,
                previous = (expression = {
                  type: "MemberExpression",
                  object,
                  property: right,
                  optional: false,
                  computed: false,
                  start: expression.start,
                  end: expression.end,
                });
              for (; object.type === "TSQualifiedName";) {
                let { left, right } = object;
                previous = previous.object = {
                  type: "MemberExpression",
                  object: left,
                  property: right,
                  optional: false,
                  computed: false,
                  start: object.start,
                  end: object.end,
                };
                object = left;
              }
            }
            this.#expression = expression;
            built.push(this.#expression);
          } finally {
            settle();
          }
        }
        return this.#expression;
      },
      set(value) {
        assign(value);
        this.#expression = value;
      },
    },
    typeArguments: {
      enumerable: true,
      get() {
        if (this.#typeArguments === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeArguments = deserializeOptionBoxTSTypeParameterInstantiation(pos + 20);
            built.push(this.#typeArguments);
          } finally {
            settle();
          }
        }
        return this.#typeArguments;
      },
      set(value) {
        assign(value);
        this.#typeArguments = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSClassImplements.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSInterfaceDeclaration(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSInterfaceDeclaration(pos, ast)));
  return node;
}

class LazyTSInterfaceDeclaration {
  #pos;
  #state;
  #type = unset;
  #id = unset;
  #typeParameters = unset;
  #extends = unset;
  #body = unset;
  #declare = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSInterfaceDeclaration";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    id: {
      enumerable: true,
      get() {
        if (this.#id === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#id = deserializeBindingIdentifier(pos + 16);
            built.push(this.#id);
          } finally {
            settle();
          }
        }
        return this.#id;
      },
      set(value) {
        assign(value);
        this.#id = value;
      },
    },
    typeParameters: {
      enumerable: true,
      get() {
        if (this.#typeParameters === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeParameters = deserializeOptionBoxTSTypeParameterDeclaration(pos + 44);
            built.push(this.#typeParameters);
          } finally {
            settle();
          }
        }
        return this.#typeParameters;
      },
      set(value) {
        assign(value);
        this.#typeParameters = value;
      },
    },
    extends: {
      enumerable: true,
      get() {
        if (this.#extends === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#extends = deserializeVecTSInterfaceHeritage(pos + 48);
            built.push(this.#extends);
          } finally {
            settle();
          }
        }
        return this.#extends;
      },
      set(value) {
        assign(value);
        this.#extends = value;
      },
    },
    body: {
      enumerable: true,
      get() {
        if (this.#body === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#body = deserializeBoxTSInterfaceBody(pos + 64);
            built.push(this.#body);
          } finally {
            settle();
          }
        }
        return this.#body;
      },
      set(value) {
        assign(value);
        this.#body = value;
      },
    },
    declare: {
      enumerable: true,
      get() {
        if (this.#declare === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#declare = deserializeBool(pos + 68);
            built.push(this.#declare);
          } finally {
            settle();
          }
        }
        return this.#declare;
      },
      set(value) {
        assign(value);
        this.#declare = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSInterfaceDeclaration.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSInterfaceBody(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSInterfaceBody(pos, ast)));
  return node;
}

class LazyTSInterfaceBody {
  #pos;
  #state;
  #type = unset;
  #body = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSInterfaceBody";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    body: {
      enumerable: true,
      get() {
        if (this.#body === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#body = deserializeVecTSSignature(pos + 12);
            built.push(this.#body);
          } finally {
            settle();
          }
        }
        return this.#body;
      },
      set(value) {
        assign(value);
        this.#body = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSInterfaceBody.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSPropertySignature(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSPropertySignature(pos, ast)));
  return node;
}

class LazyTSPropertySignature {
  #pos;
  #state;
  #type = unset;
  #computed = unset;
  #optional = unset;
  #readonly = unset;
  #key = unset;
  #typeAnnotation = unset;
  #accessibility = unset;
  #static = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSPropertySignature";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    computed: {
      enumerable: true,
      get() {
        if (this.#computed === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#computed = uint8[pos + 16] < 64;
            built.push(this.#computed);
          } finally {
            settle();
          }
        }
        return this.#computed;
      },
      set(value) {
        assign(value);
        this.#computed = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#optional = deserializeBool(pos + 12);
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    readonly: {
      enumerable: true,
      get() {
        if (this.#readonly === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#readonly = deserializeBool(pos + 13);
            built.push(this.#readonly);
          } finally {
            settle();
          }
        }
        return this.#readonly;
      },
      set(value) {
        assign(value);
        this.#readonly = value;
      },
    },
    key: {
      enumerable: true,
      get() {
        if (this.#key === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#key = deserializePropertyKey(pos + 16);
            built.push(this.#key);
          } finally {
            settle();
          }
        }
        return this.#key;
      },
      set(value) {
        assign(value);
        this.#key = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeAnnotation = deserializeOptionBoxTSTypeAnnotation(pos + 24);
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    accessibility: {
      enumerable: true,
      get() {
        if (this.#accessibility === unset) {
          enter(this.#state);
          building++;
          try {
            this.#accessibility = null;
            built.push(this.#accessibility);
          } finally {
            settle();
          }
        }
        return this.#accessibility;
      },
      set(value) {
        assign(value);
        this.#accessibility = value;
      },
    },
    static: {
      enumerable: true,
      get() {
        if (this.#static === unset) {
          enter(this.#state);
          building++;
          try {
            this.#static = false;
            built.push(this.#static);
          } finally {
            settle();
          }
        }
        return this.#static;
      },
      set(value) {
        assign(value);
        this.#static = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSPropertySignature.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSSignature(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxTSIndexSignature(pos + 4);
    case 1:
      return deserializeBoxTSPropertySignature(pos + 4);
    case 2:
      return deserializeBoxTSCallSignatureDeclaration(pos + 4);
    case 3:
      return deserializeBoxTSConstructSignatureDeclaration(pos + 4);
    case 4:
      return deserializeBoxTSMethodSignature(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for TSSignature`);
  }
}

function deserializeTSIndexSignature(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSIndexSignature(pos, ast)));
  return node;
}

class LazyTSIndexSignature {
  #pos;
  #state;
  #type = unset;
  #parameters = unset;
  #typeAnnotation = unset;
  #readonly = unset;
  #static = unset;
  #accessibility = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSIndexSignature";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    parameters: {
      enumerable: true,
      get() {
        if (this.#parameters === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#parameters = [deserializeTSIndexSignatureName(pos + 16)];
            built.push(this.#parameters);
          } finally {
            settle();
          }
        }
        return this.#parameters;
      },
      set(value) {
        assign(value);
        this.#parameters = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeAnnotation = deserializeBoxTSTypeAnnotation(pos + 44);
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    readonly: {
      enumerable: true,
      get() {
        if (this.#readonly === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#readonly = deserializeBool(pos + 12);
            built.push(this.#readonly);
          } finally {
            settle();
          }
        }
        return this.#readonly;
      },
      set(value) {
        assign(value);
        this.#readonly = value;
      },
    },
    static: {
      enumerable: true,
      get() {
        if (this.#static === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#static = deserializeBool(pos + 13);
            built.push(this.#static);
          } finally {
            settle();
          }
        }
        return this.#static;
      },
      set(value) {
        assign(value);
        this.#static = value;
      },
    },
    accessibility: {
      enumerable: true,
      get() {
        if (this.#accessibility === unset) {
          enter(this.#state);
          building++;
          try {
            this.#accessibility = null;
            built.push(this.#accessibility);
          } finally {
            settle();
          }
        }
        return this.#accessibility;
      },
      set(value) {
        assign(value);
        this.#accessibility = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSIndexSignature.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSCallSignatureDeclaration(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSCallSignatureDeclaration(pos, ast)));
  return node;
}

class LazyTSCallSignatureDeclaration {
  #pos;
  #state;
  #type = unset;
  #typeParameters = unset;
  #params = unset;
  #returnType = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSCallSignatureDeclaration";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    typeParameters: {
      enumerable: true,
      get() {
        if (this.#typeParameters === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeParameters = deserializeOptionBoxTSTypeParameterDeclaration(pos + 16);
            built.push(this.#typeParameters);
          } finally {
            settle();
          }
        }
        return this.#typeParameters;
      },
      set(value) {
        assign(value);
        this.#typeParameters = value;
      },
    },
    params: {
      enumerable: true,
      get() {
        if (this.#params === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos,
              params = deserializeBoxFormalParameters(pos + 24),
              thisParam = deserializeOptionBoxTSThisParameter(pos + 20);
            thisParam !== null && params.unshift(thisParam);
            this.#params = params;
            built.push(this.#params);
          } finally {
            settle();
          }
        }
        return this.#params;
      },
      set(value) {
        assign(value);
        this.#params = value;
      },
    },
    returnType: {
      enumerable: true,
      get() {
        if (this.#returnType === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#returnType = deserializeOptionBoxTSTypeAnnotation(pos + 28);
            built.push(this.#returnType);
          } finally {
            settle();
          }
        }
        return this.#returnType;
      },
      set(value) {
        assign(value);
        this.#returnType = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSCallSignatureDeclaration.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSMethodSignatureKind(pos) {
  switch (uint8[pos]) {
    case 0:
      return "method";
    case 1:
      return "get";
    case 2:
      return "set";
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for TSMethodSignatureKind`);
  }
}

function deserializeTSMethodSignature(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSMethodSignature(pos, ast)));
  return node;
}

class LazyTSMethodSignature {
  #pos;
  #state;
  #type = unset;
  #key = unset;
  #computed = unset;
  #optional = unset;
  #kind = unset;
  #typeParameters = unset;
  #params = unset;
  #returnType = unset;
  #accessibility = unset;
  #readonly = unset;
  #static = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSMethodSignature";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    key: {
      enumerable: true,
      get() {
        if (this.#key === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#key = deserializePropertyKey(pos + 16);
            built.push(this.#key);
          } finally {
            settle();
          }
        }
        return this.#key;
      },
      set(value) {
        assign(value);
        this.#key = value;
      },
    },
    computed: {
      enumerable: true,
      get() {
        if (this.#computed === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#computed = uint8[pos + 16] < 64;
            built.push(this.#computed);
          } finally {
            settle();
          }
        }
        return this.#computed;
      },
      set(value) {
        assign(value);
        this.#computed = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#optional = deserializeBool(pos + 40);
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    kind: {
      enumerable: true,
      get() {
        if (this.#kind === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#kind = deserializeTSMethodSignatureKind(pos + 41);
            built.push(this.#kind);
          } finally {
            settle();
          }
        }
        return this.#kind;
      },
      set(value) {
        assign(value);
        this.#kind = value;
      },
    },
    typeParameters: {
      enumerable: true,
      get() {
        if (this.#typeParameters === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeParameters = deserializeOptionBoxTSTypeParameterDeclaration(pos + 24);
            built.push(this.#typeParameters);
          } finally {
            settle();
          }
        }
        return this.#typeParameters;
      },
      set(value) {
        assign(value);
        this.#typeParameters = value;
      },
    },
    params: {
      enumerable: true,
      get() {
        if (this.#params === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos,
              params = deserializeBoxFormalParameters(pos + 32),
              thisParam = deserializeOptionBoxTSThisParameter(pos + 28);
            thisParam !== null && params.unshift(thisParam);
            this.#params = params;
            built.push(this.#params);
          } finally {
            settle();
          }
        }
        return this.#params;
      },
      set(value) {
        assign(value);
        this.#params = value;
      },
    },
    returnType: {
      enumerable: true,
      get() {
        if (this.#returnType === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#returnType = deserializeOptionBoxTSTypeAnnotation(pos + 36);
            built.push(this.#returnType);
          } finally {
            settle();
          }
        }
        return this.#returnType;
      },
      set(value) {
        assign(value);
        this.#returnType = value;
      },
    },
    accessibility: {
      enumerable: true,
      get() {
        if (this.#accessibility === unset) {
          enter(this.#state);
          building++;
          try {
            this.#accessibility = null;
            built.push(this.#accessibility);
          } finally {
            settle();
          }
        }
        return this.#accessibility;
      },
      set(value) {
        assign(value);
        this.#accessibility = value;
      },
    },
    readonly: {
      enumerable: true,
      get() {
        if (this.#readonly === unset) {
          enter(this.#state);
          building++;
          try {
            this.#readonly = false;
            built.push(this.#readonly);
          } finally {
            settle();
          }
        }
        return this.#readonly;
      },
      set(value) {
        assign(value);
        this.#readonly = value;
      },
    },
    static: {
      enumerable: true,
      get() {
        if (this.#static === unset) {
          enter(this.#state);
          building++;
          try {
            this.#static = false;
            built.push(this.#static);
          } finally {
            settle();
          }
        }
        return this.#static;
      },
      set(value) {
        assign(value);
        this.#static = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSMethodSignature.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSConstructSignatureDeclaration(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSConstructSignatureDeclaration(pos, ast)));
  return node;
}

class LazyTSConstructSignatureDeclaration {
  #pos;
  #state;
  #type = unset;
  #typeParameters = unset;
  #params = unset;
  #returnType = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSConstructSignatureDeclaration";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    typeParameters: {
      enumerable: true,
      get() {
        if (this.#typeParameters === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeParameters = deserializeOptionBoxTSTypeParameterDeclaration(pos + 16);
            built.push(this.#typeParameters);
          } finally {
            settle();
          }
        }
        return this.#typeParameters;
      },
      set(value) {
        assign(value);
        this.#typeParameters = value;
      },
    },
    params: {
      enumerable: true,
      get() {
        if (this.#params === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#params = deserializeBoxFormalParameters(pos + 20);
            built.push(this.#params);
          } finally {
            settle();
          }
        }
        return this.#params;
      },
      set(value) {
        assign(value);
        this.#params = value;
      },
    },
    returnType: {
      enumerable: true,
      get() {
        if (this.#returnType === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#returnType = deserializeOptionBoxTSTypeAnnotation(pos + 24);
            built.push(this.#returnType);
          } finally {
            settle();
          }
        }
        return this.#returnType;
      },
      set(value) {
        assign(value);
        this.#returnType = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSConstructSignatureDeclaration.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSIndexSignatureName(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSIndexSignatureName(pos, ast)));
  return node;
}

class LazyTSIndexSignatureName {
  #pos;
  #state;
  #type = unset;
  #decorators = unset;
  #name = unset;
  #optional = unset;
  #typeAnnotation = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "Identifier";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    decorators: {
      enumerable: true,
      get() {
        if (this.#decorators === unset) {
          enter(this.#state);
          building++;
          try {
            this.#decorators = [];
            built.push(this.#decorators);
          } finally {
            settle();
          }
        }
        return this.#decorators;
      },
      set(value) {
        assign(value);
        this.#decorators = value;
      },
    },
    name: {
      enumerable: true,
      get() {
        if (this.#name === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#name = deserializeStr(pos + 12);
            built.push(this.#name);
          } finally {
            settle();
          }
        }
        return this.#name;
      },
      set(value) {
        assign(value);
        this.#name = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            this.#optional = false;
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeAnnotation = deserializeBoxTSTypeAnnotation(pos + 24);
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSIndexSignatureName.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSInterfaceHeritage(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSInterfaceHeritage(pos, ast)));
  return node;
}

class LazyTSInterfaceHeritage {
  #pos;
  #state;
  #type = unset;
  #expression = unset;
  #typeArguments = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSInterfaceHeritage";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    expression: {
      enumerable: true,
      get() {
        if (this.#expression === unset) {
          enter(this.#state);
          building++;
          try {
            let expression = deserializeTSTypeName(this.#pos + 12);
            if (expression.type === "TSQualifiedName") {
              let object = expression.left,
                { right } = expression,
                previous = (expression = {
                  type: "MemberExpression",
                  object,
                  property: right,
                  optional: false,
                  computed: false,
                  start: expression.start,
                  end: expression.end,
                });
              for (; object.type === "TSQualifiedName";) {
                let { left, right } = object;
                previous = previous.object = {
                  type: "MemberExpression",
                  object: left,
                  property: right,
                  optional: false,
                  computed: false,
                  start: object.start,
                  end: object.end,
                };
                object = left;
              }
            }
            this.#expression = expression;
            built.push(this.#expression);
          } finally {
            settle();
          }
        }
        return this.#expression;
      },
      set(value) {
        assign(value);
        this.#expression = value;
      },
    },
    typeArguments: {
      enumerable: true,
      get() {
        if (this.#typeArguments === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeArguments = deserializeOptionBoxTSTypeParameterInstantiation(pos + 20);
            built.push(this.#typeArguments);
          } finally {
            settle();
          }
        }
        return this.#typeArguments;
      },
      set(value) {
        assign(value);
        this.#typeArguments = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSInterfaceHeritage.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSTypePredicate(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSTypePredicate(pos, ast)));
  return node;
}

class LazyTSTypePredicate {
  #pos;
  #state;
  #type = unset;
  #parameterName = unset;
  #asserts = unset;
  #typeAnnotation = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSTypePredicate";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    parameterName: {
      enumerable: true,
      get() {
        if (this.#parameterName === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#parameterName = deserializeTSTypePredicateName(pos + 16);
            built.push(this.#parameterName);
          } finally {
            settle();
          }
        }
        return this.#parameterName;
      },
      set(value) {
        assign(value);
        this.#parameterName = value;
      },
    },
    asserts: {
      enumerable: true,
      get() {
        if (this.#asserts === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#asserts = deserializeBool(pos + 12);
            built.push(this.#asserts);
          } finally {
            settle();
          }
        }
        return this.#asserts;
      },
      set(value) {
        assign(value);
        this.#asserts = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeAnnotation = deserializeOptionBoxTSTypeAnnotation(pos + 24);
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSTypePredicate.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSTypePredicateName(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxIdentifierName(pos + 4);
    case 1:
      return deserializeBoxTSThisType(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for TSTypePredicateName`);
  }
}

function deserializeTSExternalModuleDeclaration(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  if (node === void 0) {
    node = buildTSExternalModuleDeclaration(pos);
    nodes.set(key, node);
    built.push(node);
  }
  return node;
}

function buildTSExternalModuleDeclaration(pos) {
  let start = deserializeI32(pos),
    end = deserializeI32(pos + 4),
    declare = deserializeBool(pos + 56),
    withClause = deserializeOptionBoxWithClause(pos + 48),
    body = deserializeOptionBoxTSModuleBlock(pos + 52),
    node = {
      type: "TSModuleDeclaration",
      id: null,
      ...(withClause !== null && { attributes: withClause.attributes }),
      ...(body !== null && { body }),
      kind: "module",
      declare,
      global: false,
      start,
      end,
    };
  node.id = deserializeStringLiteral(pos + 16);
  return node;
}

function deserializeTSNamespaceDeclaration(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  if (node === void 0) {
    node = buildTSNamespaceDeclaration(pos);
    nodes.set(key, node);
    built.push(node);
  }
  return node;
}

function buildTSNamespaceDeclaration(pos) {
  let kind = deserializeTSNamespaceDeclarationKind(pos + 52),
    start = deserializeI32(pos),
    end = deserializeI32(pos + 4),
    declare = deserializeBool(pos + 53),
    body = deserializeTSNamespaceDeclarationBody(pos + 44),
    node = {
      type: "TSModuleDeclaration",
      id: null,
      body,
      kind,
      declare,
      global: false,
      start,
      end,
    },
    id = deserializeBindingIdentifier(pos + 16);
  if (body.type === "TSModuleBlock") node.id = id;
  else {
    let innerId = body.id;
    if (innerId.type === "Identifier")
      node.id = {
        type: "TSQualifiedName",
        left: id,
        right: innerId,
        start: id.start,
        end: innerId.end,
      };
    else {
      // Replace `left` of innermost `TSQualifiedName` with a nested `TSQualifiedName` with
      // `id` of this namespace on left, and previous `left` on right.
      node.id = innerId;
      let { start } = id;
      for (;;) {
        innerId.start = start;
        if (innerId.left.type === "Identifier") break;
        innerId = innerId.left;
      }
      let right = innerId.left;
      innerId.left = {
        type: "TSQualifiedName",
        left: id,
        right,
        start,
        end: right.end,
      };
    }
    body = body.body;
    node.body = body;
  }
  return node;
}

function deserializeTSNamespaceDeclarationKind(pos) {
  switch (uint8[pos]) {
    case 0:
      return "module";
    case 1:
      return "namespace";
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for TSNamespaceDeclarationKind`);
  }
}

function deserializeTSNamespaceDeclarationBody(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxTSNamespaceDeclaration(pos + 4);
    case 1:
      return deserializeBoxTSModuleBlock(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for TSNamespaceDeclarationBody`);
  }
}

function deserializeTSGlobalDeclaration(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSGlobalDeclaration(pos, ast)));
  return node;
}

class LazyTSGlobalDeclaration {
  #pos;
  #state;
  #type = unset;
  #id = unset;
  #body = unset;
  #kind = unset;
  #declare = unset;
  #global = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSModuleDeclaration";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    id: {
      enumerable: true,
      get() {
        if (this.#id === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos,
              ident = {
                type: "Identifier",
                decorators: [],
                name: "global",
                optional: false,
                typeAnnotation: null,
                start: deserializeI32(pos + 16),
                end: deserializeI32(pos + 20),
              };
            this.#id = ident;
            built.push(this.#id);
          } finally {
            settle();
          }
        }
        return this.#id;
      },
      set(value) {
        assign(value);
        this.#id = value;
      },
    },
    body: {
      enumerable: true,
      get() {
        if (this.#body === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#body = deserializeTSModuleBlock(pos + 24);
            built.push(this.#body);
          } finally {
            settle();
          }
        }
        return this.#body;
      },
      set(value) {
        assign(value);
        this.#body = value;
      },
    },
    kind: {
      enumerable: true,
      get() {
        if (this.#kind === unset) {
          enter(this.#state);
          building++;
          try {
            this.#kind = "global";
            built.push(this.#kind);
          } finally {
            settle();
          }
        }
        return this.#kind;
      },
      set(value) {
        assign(value);
        this.#kind = value;
      },
    },
    declare: {
      enumerable: true,
      get() {
        if (this.#declare === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#declare = deserializeBool(pos + 68);
            built.push(this.#declare);
          } finally {
            settle();
          }
        }
        return this.#declare;
      },
      set(value) {
        assign(value);
        this.#declare = value;
      },
    },
    global: {
      enumerable: true,
      get() {
        if (this.#global === unset) {
          enter(this.#state);
          building++;
          try {
            this.#global = true;
            built.push(this.#global);
          } finally {
            settle();
          }
        }
        return this.#global;
      },
      set(value) {
        assign(value);
        this.#global = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSGlobalDeclaration.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSModuleBlock(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSModuleBlock(pos, ast)));
  return node;
}

class LazyTSModuleBlock {
  #pos;
  #state;
  #type = unset;
  #body = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSModuleBlock";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    body: {
      enumerable: true,
      get() {
        if (this.#body === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos,
              body = deserializeVecDirective(pos + 12);
            deserializeVecStatement(pos + 28, body);
            this.#body = body;
            built.push(this.#body);
          } finally {
            settle();
          }
        }
        return this.#body;
      },
      set(value) {
        assign(value);
        this.#body = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSModuleBlock.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSTypeLiteral(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSTypeLiteral(pos, ast)));
  return node;
}

class LazyTSTypeLiteral {
  #pos;
  #state;
  #type = unset;
  #members = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSTypeLiteral";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    members: {
      enumerable: true,
      get() {
        if (this.#members === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#members = deserializeVecTSSignature(pos + 12);
            built.push(this.#members);
          } finally {
            settle();
          }
        }
        return this.#members;
      },
      set(value) {
        assign(value);
        this.#members = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSTypeLiteral.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSInferType(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSInferType(pos, ast)));
  return node;
}

class LazyTSInferType {
  #pos;
  #state;
  #type = unset;
  #typeParameter = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSInferType";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    typeParameter: {
      enumerable: true,
      get() {
        if (this.#typeParameter === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeParameter = deserializeBoxTSTypeParameter(pos + 12);
            built.push(this.#typeParameter);
          } finally {
            settle();
          }
        }
        return this.#typeParameter;
      },
      set(value) {
        assign(value);
        this.#typeParameter = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSInferType.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSTypeQuery(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSTypeQuery(pos, ast)));
  return node;
}

class LazyTSTypeQuery {
  #pos;
  #state;
  #type = unset;
  #exprName = unset;
  #typeArguments = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSTypeQuery";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    exprName: {
      enumerable: true,
      get() {
        if (this.#exprName === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#exprName = deserializeTSTypeQueryExprName(pos + 12);
            built.push(this.#exprName);
          } finally {
            settle();
          }
        }
        return this.#exprName;
      },
      set(value) {
        assign(value);
        this.#exprName = value;
      },
    },
    typeArguments: {
      enumerable: true,
      get() {
        if (this.#typeArguments === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeArguments = deserializeOptionBoxTSTypeParameterInstantiation(pos + 20);
            built.push(this.#typeArguments);
          } finally {
            settle();
          }
        }
        return this.#typeArguments;
      },
      set(value) {
        assign(value);
        this.#typeArguments = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSTypeQuery.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSTypeQueryExprName(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxIdentifierReference(pos + 4);
    case 1:
      return deserializeBoxTSQualifiedName(pos + 4);
    case 2:
      return deserializeBoxThisExpression(pos + 4);
    case 3:
      return deserializeBoxTSImportType(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for TSTypeQueryExprName`);
  }
}

function deserializeTSImportType(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSImportType(pos, ast)));
  return node;
}

class LazyTSImportType {
  #pos;
  #state;
  #type = unset;
  #source = unset;
  #options = unset;
  #qualifier = unset;
  #typeArguments = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSImportType";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    source: {
      enumerable: true,
      get() {
        if (this.#source === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#source = deserializeStringLiteral(pos + 12);
            built.push(this.#source);
          } finally {
            settle();
          }
        }
        return this.#source;
      },
      set(value) {
        assign(value);
        this.#source = value;
      },
    },
    options: {
      enumerable: true,
      get() {
        if (this.#options === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#options = deserializeOptionBoxObjectExpression(pos + 44);
            built.push(this.#options);
          } finally {
            settle();
          }
        }
        return this.#options;
      },
      set(value) {
        assign(value);
        this.#options = value;
      },
    },
    qualifier: {
      enumerable: true,
      get() {
        if (this.#qualifier === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#qualifier = deserializeOptionTSImportTypeQualifier(pos + 48);
            built.push(this.#qualifier);
          } finally {
            settle();
          }
        }
        return this.#qualifier;
      },
      set(value) {
        assign(value);
        this.#qualifier = value;
      },
    },
    typeArguments: {
      enumerable: true,
      get() {
        if (this.#typeArguments === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeArguments = deserializeOptionBoxTSTypeParameterInstantiation(pos + 56);
            built.push(this.#typeArguments);
          } finally {
            settle();
          }
        }
        return this.#typeArguments;
      },
      set(value) {
        assign(value);
        this.#typeArguments = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSImportType.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSImportTypeQualifier(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxIdentifierName(pos + 4);
    case 1:
      return deserializeBoxTSImportTypeQualifiedName(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for TSImportTypeQualifier`);
  }
}

function deserializeTSImportTypeQualifiedName(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSImportTypeQualifiedName(pos, ast)));
  return node;
}

class LazyTSImportTypeQualifiedName {
  #pos;
  #state;
  #type = unset;
  #left = unset;
  #right = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSQualifiedName";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    left: {
      enumerable: true,
      get() {
        if (this.#left === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#left = deserializeTSImportTypeQualifier(pos + 12);
            built.push(this.#left);
          } finally {
            settle();
          }
        }
        return this.#left;
      },
      set(value) {
        assign(value);
        this.#left = value;
      },
    },
    right: {
      enumerable: true,
      get() {
        if (this.#right === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#right = deserializeIdentifierName(pos + 20);
            built.push(this.#right);
          } finally {
            settle();
          }
        }
        return this.#right;
      },
      set(value) {
        assign(value);
        this.#right = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSImportTypeQualifiedName.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSFunctionType(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSFunctionType(pos, ast)));
  return node;
}

class LazyTSFunctionType {
  #pos;
  #state;
  #type = unset;
  #typeParameters = unset;
  #params = unset;
  #returnType = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSFunctionType";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    typeParameters: {
      enumerable: true,
      get() {
        if (this.#typeParameters === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeParameters = deserializeOptionBoxTSTypeParameterDeclaration(pos + 16);
            built.push(this.#typeParameters);
          } finally {
            settle();
          }
        }
        return this.#typeParameters;
      },
      set(value) {
        assign(value);
        this.#typeParameters = value;
      },
    },
    params: {
      enumerable: true,
      get() {
        if (this.#params === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos,
              params = deserializeBoxFormalParameters(pos + 24),
              thisParam = deserializeOptionBoxTSThisParameter(pos + 20);
            thisParam !== null && params.unshift(thisParam);
            this.#params = params;
            built.push(this.#params);
          } finally {
            settle();
          }
        }
        return this.#params;
      },
      set(value) {
        assign(value);
        this.#params = value;
      },
    },
    returnType: {
      enumerable: true,
      get() {
        if (this.#returnType === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#returnType = deserializeBoxTSTypeAnnotation(pos + 28);
            built.push(this.#returnType);
          } finally {
            settle();
          }
        }
        return this.#returnType;
      },
      set(value) {
        assign(value);
        this.#returnType = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSFunctionType.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSConstructorType(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSConstructorType(pos, ast)));
  return node;
}

class LazyTSConstructorType {
  #pos;
  #state;
  #type = unset;
  #abstract = unset;
  #typeParameters = unset;
  #params = unset;
  #returnType = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSConstructorType";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    abstract: {
      enumerable: true,
      get() {
        if (this.#abstract === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#abstract = deserializeBool(pos + 28);
            built.push(this.#abstract);
          } finally {
            settle();
          }
        }
        return this.#abstract;
      },
      set(value) {
        assign(value);
        this.#abstract = value;
      },
    },
    typeParameters: {
      enumerable: true,
      get() {
        if (this.#typeParameters === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeParameters = deserializeOptionBoxTSTypeParameterDeclaration(pos + 16);
            built.push(this.#typeParameters);
          } finally {
            settle();
          }
        }
        return this.#typeParameters;
      },
      set(value) {
        assign(value);
        this.#typeParameters = value;
      },
    },
    params: {
      enumerable: true,
      get() {
        if (this.#params === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#params = deserializeBoxFormalParameters(pos + 20);
            built.push(this.#params);
          } finally {
            settle();
          }
        }
        return this.#params;
      },
      set(value) {
        assign(value);
        this.#params = value;
      },
    },
    returnType: {
      enumerable: true,
      get() {
        if (this.#returnType === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#returnType = deserializeBoxTSTypeAnnotation(pos + 24);
            built.push(this.#returnType);
          } finally {
            settle();
          }
        }
        return this.#returnType;
      },
      set(value) {
        assign(value);
        this.#returnType = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSConstructorType.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSMappedType(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSMappedType(pos, ast)));
  return node;
}

class LazyTSMappedType {
  #pos;
  #state;
  #type = unset;
  #key = unset;
  #constraint = unset;
  #nameType = unset;
  #typeAnnotation = unset;
  #optional = unset;
  #readonly = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSMappedType";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    key: {
      enumerable: true,
      get() {
        if (this.#key === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#key = deserializeBindingIdentifier(pos + 16);
            built.push(this.#key);
          } finally {
            settle();
          }
        }
        return this.#key;
      },
      set(value) {
        assign(value);
        this.#key = value;
      },
    },
    constraint: {
      enumerable: true,
      get() {
        if (this.#constraint === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#constraint = deserializeTSType(pos + 44);
            built.push(this.#constraint);
          } finally {
            settle();
          }
        }
        return this.#constraint;
      },
      set(value) {
        assign(value);
        this.#constraint = value;
      },
    },
    nameType: {
      enumerable: true,
      get() {
        if (this.#nameType === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#nameType = deserializeOptionTSType(pos + 52);
            built.push(this.#nameType);
          } finally {
            settle();
          }
        }
        return this.#nameType;
      },
      set(value) {
        assign(value);
        this.#nameType = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeAnnotation = deserializeOptionTSType(pos + 60);
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    optional: {
      enumerable: true,
      get() {
        if (this.#optional === unset) {
          enter(this.#state);
          building++;
          try {
            let optional = deserializeOptionTSMappedTypeModifierOperator(this.#pos + 68);
            optional === null && (optional = false);
            this.#optional = optional;
            built.push(this.#optional);
          } finally {
            settle();
          }
        }
        return this.#optional;
      },
      set(value) {
        assign(value);
        this.#optional = value;
      },
    },
    readonly: {
      enumerable: true,
      get() {
        if (this.#readonly === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#readonly = deserializeOptionTSMappedTypeModifierOperator(pos + 69);
            built.push(this.#readonly);
          } finally {
            settle();
          }
        }
        return this.#readonly;
      },
      set(value) {
        assign(value);
        this.#readonly = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSMappedType.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSMappedTypeModifierOperator(pos) {
  switch (uint8[pos]) {
    case 0:
      return true;
    case 1:
      return "+";
    case 2:
      return "-";
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for TSMappedTypeModifierOperator`);
  }
}

function deserializeTSTemplateLiteralType(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSTemplateLiteralType(pos, ast)));
  return node;
}

class LazyTSTemplateLiteralType {
  #pos;
  #state;
  #type = unset;
  #quasis = unset;
  #types = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSTemplateLiteralType";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    quasis: {
      enumerable: true,
      get() {
        if (this.#quasis === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#quasis = deserializeVecTemplateElement(pos + 12);
            built.push(this.#quasis);
          } finally {
            settle();
          }
        }
        return this.#quasis;
      },
      set(value) {
        assign(value);
        this.#quasis = value;
      },
    },
    types: {
      enumerable: true,
      get() {
        if (this.#types === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#types = deserializeVecTSType(pos + 28);
            built.push(this.#types);
          } finally {
            settle();
          }
        }
        return this.#types;
      },
      set(value) {
        assign(value);
        this.#types = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSTemplateLiteralType.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSAsExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSAsExpression(pos, ast)));
  return node;
}

class LazyTSAsExpression {
  #pos;
  #state;
  #type = unset;
  #expression = unset;
  #typeAnnotation = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSAsExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    expression: {
      enumerable: true,
      get() {
        if (this.#expression === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#expression = deserializeExpression(pos + 12);
            built.push(this.#expression);
          } finally {
            settle();
          }
        }
        return this.#expression;
      },
      set(value) {
        assign(value);
        this.#expression = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeAnnotation = deserializeTSType(pos + 20);
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSAsExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSSatisfiesExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSSatisfiesExpression(pos, ast)));
  return node;
}

class LazyTSSatisfiesExpression {
  #pos;
  #state;
  #type = unset;
  #expression = unset;
  #typeAnnotation = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSSatisfiesExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    expression: {
      enumerable: true,
      get() {
        if (this.#expression === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#expression = deserializeExpression(pos + 12);
            built.push(this.#expression);
          } finally {
            settle();
          }
        }
        return this.#expression;
      },
      set(value) {
        assign(value);
        this.#expression = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeAnnotation = deserializeTSType(pos + 20);
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSSatisfiesExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSTypeAssertion(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSTypeAssertion(pos, ast)));
  return node;
}

class LazyTSTypeAssertion {
  #pos;
  #state;
  #type = unset;
  #typeAnnotation = unset;
  #expression = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSTypeAssertion";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeAnnotation = deserializeTSType(pos + 12);
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    expression: {
      enumerable: true,
      get() {
        if (this.#expression === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#expression = deserializeExpression(pos + 20);
            built.push(this.#expression);
          } finally {
            settle();
          }
        }
        return this.#expression;
      },
      set(value) {
        assign(value);
        this.#expression = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSTypeAssertion.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSImportEqualsDeclaration(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSImportEqualsDeclaration(pos, ast)));
  return node;
}

class LazyTSImportEqualsDeclaration {
  #pos;
  #state;
  #type = unset;
  #id = unset;
  #moduleReference = unset;
  #importKind = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSImportEqualsDeclaration";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    id: {
      enumerable: true,
      get() {
        if (this.#id === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#id = deserializeBindingIdentifier(pos + 16);
            built.push(this.#id);
          } finally {
            settle();
          }
        }
        return this.#id;
      },
      set(value) {
        assign(value);
        this.#id = value;
      },
    },
    moduleReference: {
      enumerable: true,
      get() {
        if (this.#moduleReference === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#moduleReference = deserializeTSModuleReference(pos + 44);
            built.push(this.#moduleReference);
          } finally {
            settle();
          }
        }
        return this.#moduleReference;
      },
      set(value) {
        assign(value);
        this.#moduleReference = value;
      },
    },
    importKind: {
      enumerable: true,
      get() {
        if (this.#importKind === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#importKind = deserializeImportOrExportKind(pos + 12);
            built.push(this.#importKind);
          } finally {
            settle();
          }
        }
        return this.#importKind;
      },
      set(value) {
        assign(value);
        this.#importKind = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSImportEqualsDeclaration.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSModuleReference(pos) {
  switch (uint8[pos]) {
    case 0:
      return deserializeBoxTSExternalModuleReference(pos + 4);
    case 1:
      return deserializeBoxIdentifierReference(pos + 4);
    case 2:
      return deserializeBoxTSQualifiedName(pos + 4);
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for TSModuleReference`);
  }
}

function deserializeTSExternalModuleReference(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSExternalModuleReference(pos, ast)));
  return node;
}

class LazyTSExternalModuleReference {
  #pos;
  #state;
  #type = unset;
  #expression = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSExternalModuleReference";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    expression: {
      enumerable: true,
      get() {
        if (this.#expression === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#expression = deserializeStringLiteral(pos + 12);
            built.push(this.#expression);
          } finally {
            settle();
          }
        }
        return this.#expression;
      },
      set(value) {
        assign(value);
        this.#expression = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSExternalModuleReference.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSNonNullExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSNonNullExpression(pos, ast)));
  return node;
}

class LazyTSNonNullExpression {
  #pos;
  #state;
  #type = unset;
  #expression = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSNonNullExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    expression: {
      enumerable: true,
      get() {
        if (this.#expression === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#expression = deserializeExpression(pos + 12);
            built.push(this.#expression);
          } finally {
            settle();
          }
        }
        return this.#expression;
      },
      set(value) {
        assign(value);
        this.#expression = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSNonNullExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeDecorator(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyDecorator(pos, ast)));
  return node;
}

class LazyDecorator {
  #pos;
  #state;
  #type = unset;
  #expression = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "Decorator";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    expression: {
      enumerable: true,
      get() {
        if (this.#expression === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#expression = deserializeExpression(pos + 12);
            built.push(this.#expression);
          } finally {
            settle();
          }
        }
        return this.#expression;
      },
      set(value) {
        assign(value);
        this.#expression = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyDecorator.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSExportAssignment(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSExportAssignment(pos, ast)));
  return node;
}

class LazyTSExportAssignment {
  #pos;
  #state;
  #type = unset;
  #expression = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSExportAssignment";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    expression: {
      enumerable: true,
      get() {
        if (this.#expression === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#expression = deserializeExpression(pos + 12);
            built.push(this.#expression);
          } finally {
            settle();
          }
        }
        return this.#expression;
      },
      set(value) {
        assign(value);
        this.#expression = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSExportAssignment.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSNamespaceExportDeclaration(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSNamespaceExportDeclaration(pos, ast)));
  return node;
}

class LazyTSNamespaceExportDeclaration {
  #pos;
  #state;
  #type = unset;
  #id = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSNamespaceExportDeclaration";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    id: {
      enumerable: true,
      get() {
        if (this.#id === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#id = deserializeIdentifierName(pos + 12);
            built.push(this.#id);
          } finally {
            settle();
          }
        }
        return this.#id;
      },
      set(value) {
        assign(value);
        this.#id = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSNamespaceExportDeclaration.#descriptors);
    Object.freeze(this);
  }
}

function deserializeTSInstantiationExpression(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyTSInstantiationExpression(pos, ast)));
  return node;
}

class LazyTSInstantiationExpression {
  #pos;
  #state;
  #type = unset;
  #expression = unset;
  #typeArguments = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSInstantiationExpression";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    expression: {
      enumerable: true,
      get() {
        if (this.#expression === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#expression = deserializeExpression(pos + 12);
            built.push(this.#expression);
          } finally {
            settle();
          }
        }
        return this.#expression;
      },
      set(value) {
        assign(value);
        this.#expression = value;
      },
    },
    typeArguments: {
      enumerable: true,
      get() {
        if (this.#typeArguments === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeArguments = deserializeBoxTSTypeParameterInstantiation(pos + 20);
            built.push(this.#typeArguments);
          } finally {
            settle();
          }
        }
        return this.#typeArguments;
      },
      set(value) {
        assign(value);
        this.#typeArguments = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyTSInstantiationExpression.#descriptors);
    Object.freeze(this);
  }
}

function deserializeImportOrExportKind(pos) {
  switch (uint8[pos]) {
    case 0:
      return "value";
    case 1:
      return "type";
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for ImportOrExportKind`);
  }
}

function deserializeJSDocNullableType(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyJSDocNullableType(pos, ast)));
  return node;
}

class LazyJSDocNullableType {
  #pos;
  #state;
  #type = unset;
  #typeAnnotation = unset;
  #postfix = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSJSDocNullableType";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeAnnotation = deserializeTSType(pos + 16);
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    postfix: {
      enumerable: true,
      get() {
        if (this.#postfix === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#postfix = deserializeBool(pos + 12);
            built.push(this.#postfix);
          } finally {
            settle();
          }
        }
        return this.#postfix;
      },
      set(value) {
        assign(value);
        this.#postfix = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyJSDocNullableType.#descriptors);
    Object.freeze(this);
  }
}

function deserializeJSDocNonNullableType(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyJSDocNonNullableType(pos, ast)));
  return node;
}

class LazyJSDocNonNullableType {
  #pos;
  #state;
  #type = unset;
  #typeAnnotation = unset;
  #postfix = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSJSDocNonNullableType";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    typeAnnotation: {
      enumerable: true,
      get() {
        if (this.#typeAnnotation === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#typeAnnotation = deserializeTSType(pos + 16);
            built.push(this.#typeAnnotation);
          } finally {
            settle();
          }
        }
        return this.#typeAnnotation;
      },
      set(value) {
        assign(value);
        this.#typeAnnotation = value;
      },
    },
    postfix: {
      enumerable: true,
      get() {
        if (this.#postfix === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#postfix = deserializeBool(pos + 12);
            built.push(this.#postfix);
          } finally {
            settle();
          }
        }
        return this.#postfix;
      },
      set(value) {
        assign(value);
        this.#postfix = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyJSDocNonNullableType.#descriptors);
    Object.freeze(this);
  }
}

function deserializeJSDocUnknownType(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyJSDocUnknownType(pos, ast)));
  return node;
}

class LazyJSDocUnknownType {
  #pos;
  #state;
  #type = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            this.#type = "TSJSDocUnknownType";
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyJSDocUnknownType.#descriptors);
    Object.freeze(this);
  }
}

function deserializeCommentKind(pos) {
  switch (uint8[pos]) {
    case 0:
      return "Line";
    case 1:
    case 2:
      return "Block";
    case 3:
    case 4:
      return "Line";
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for CommentKind`);
  }
}

function deserializeComment(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyComment(pos, ast)));
  return node;
}

class LazyComment {
  #pos;
  #state;
  #type = unset;
  #value = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    type: {
      enumerable: true,
      get() {
        if (this.#type === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#type = deserializeCommentKind(pos + 17);
            built.push(this.#type);
          } finally {
            settle();
          }
        }
        return this.#type;
      },
      set(value) {
        assign(value);
        this.#type = value;
      },
    },
    value: {
      enumerable: true,
      get() {
        if (this.#value === unset) {
          enter(this.#state);
          building++;
          try {
            // HTML comment discriminants equal their delimiter lengths (3 or 4).
            let kind = deserializeU8(this.#pos + 17);
            this.#value = ast.sourceText.slice(
              this.start + (kind < 3 ? 2 : kind),
              this.end - (this.type === "Line" ? 0 : 2),
            );
            built.push(this.#value);
          } finally {
            settle();
          }
        }
        return this.#value;
      },
      set(value) {
        assign(value);
        this.#value = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyComment.#descriptors);
    Object.freeze(this);
  }
}

class LazySourceType {
  #pos;
  #state;
  #sourceType = unset;
  static #descriptors = {
    sourceType: {
      enumerable: true,
      get() {
        if (this.#sourceType === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#sourceType = deserializeModuleKind(pos + 1);
            built.push(this.#sourceType);
          } finally {
            settle();
          }
        }
        return this.#sourceType;
      },
      set(value) {
        assign(value);
        this.#sourceType = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazySourceType.#descriptors);
    Object.freeze(this);
  }
}

function deserializeModuleKind(pos) {
  switch (uint8[pos]) {
    case 0:
      return "script";
    case 1:
      return "module";
    case 3:
      return "commonjs";
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for ModuleKind`);
  }
}

function deserializeSpan(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazySpan(pos, ast)));
  return node;
}

class LazySpan {
  #pos;
  #state;
  #start = unset;
  #end = unset;
  static #descriptors = {
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazySpan.#descriptors);
    Object.freeze(this);
  }
}

function deserializeNameSpan(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyNameSpan(pos, ast)));
  return node;
}

class LazyNameSpan {
  #pos;
  #state;
  #value = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    value: {
      enumerable: true,
      get() {
        if (this.#value === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#value = deserializeStr(pos + 8);
            built.push(this.#value);
          } finally {
            settle();
          }
        }
        return this.#value;
      },
      set(value) {
        assign(value);
        this.#value = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyNameSpan.#descriptors);
    Object.freeze(this);
  }
}

function deserializeImportEntry(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyImportEntry(pos, ast)));
  return node;
}

class LazyImportEntry {
  #pos;
  #state;
  #importName = unset;
  #localName = unset;
  #isType = unset;
  static #descriptors = {
    importName: {
      enumerable: true,
      get() {
        if (this.#importName === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#importName = deserializeImportImportName(pos + 24);
            built.push(this.#importName);
          } finally {
            settle();
          }
        }
        return this.#importName;
      },
      set(value) {
        assign(value);
        this.#importName = value;
      },
    },
    localName: {
      enumerable: true,
      get() {
        if (this.#localName === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#localName = deserializeNameSpan(pos + 44);
            built.push(this.#localName);
          } finally {
            settle();
          }
        }
        return this.#localName;
      },
      set(value) {
        assign(value);
        this.#localName = value;
      },
    },
    isType: {
      enumerable: true,
      get() {
        if (this.#isType === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#isType = deserializeBool(pos + 60);
            built.push(this.#isType);
          } finally {
            settle();
          }
        }
        return this.#isType;
      },
      set(value) {
        assign(value);
        this.#isType = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyImportEntry.#descriptors);
    Object.freeze(this);
  }
}

function deserializeImportImportName(pos) {
  switch (uint8[pos]) {
    case 0:
      var nameSpan = deserializeNameSpan(pos + 4);
      return {
        kind: "Name",
        name: nameSpan.value,
        start: nameSpan.start,
        end: nameSpan.end,
      };
    case 1:
      return {
        kind: "NamespaceObject",
        name: null,
        start: null,
        end: null,
      };
    case 2:
      var { start, end } = deserializeSpan(pos + 4);
      return {
        kind: "Default",
        name: null,
        start,
        end,
      };
    case 3:
      var { start, end } = deserializeSpan(pos + 4);
      return {
        kind: "Source",
        name: null,
        start,
        end,
      };
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for ImportImportName`);
  }
}

function deserializeExportEntry(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyExportEntry(pos, ast)));
  return node;
}

class LazyExportEntry {
  #pos;
  #state;
  #moduleRequest = unset;
  #importName = unset;
  #exportName = unset;
  #localName = unset;
  #isType = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    moduleRequest: {
      enumerable: true,
      get() {
        if (this.#moduleRequest === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#moduleRequest = deserializeOptionNameSpan(pos + 16);
            built.push(this.#moduleRequest);
          } finally {
            settle();
          }
        }
        return this.#moduleRequest;
      },
      set(value) {
        assign(value);
        this.#moduleRequest = value;
      },
    },
    importName: {
      enumerable: true,
      get() {
        if (this.#importName === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#importName = deserializeExportImportName(pos + 32);
            built.push(this.#importName);
          } finally {
            settle();
          }
        }
        return this.#importName;
      },
      set(value) {
        assign(value);
        this.#importName = value;
      },
    },
    exportName: {
      enumerable: true,
      get() {
        if (this.#exportName === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#exportName = deserializeExportExportName(pos + 52);
            built.push(this.#exportName);
          } finally {
            settle();
          }
        }
        return this.#exportName;
      },
      set(value) {
        assign(value);
        this.#exportName = value;
      },
    },
    localName: {
      enumerable: true,
      get() {
        if (this.#localName === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#localName = deserializeExportLocalName(pos + 72);
            built.push(this.#localName);
          } finally {
            settle();
          }
        }
        return this.#localName;
      },
      set(value) {
        assign(value);
        this.#localName = value;
      },
    },
    isType: {
      enumerable: true,
      get() {
        if (this.#isType === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#isType = deserializeBool(pos + 92);
            built.push(this.#isType);
          } finally {
            settle();
          }
        }
        return this.#isType;
      },
      set(value) {
        assign(value);
        this.#isType = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyExportEntry.#descriptors);
    Object.freeze(this);
  }
}

function deserializeExportImportName(pos) {
  switch (uint8[pos]) {
    case 0:
      var nameSpan = deserializeNameSpan(pos + 4);
      return {
        kind: "Name",
        name: nameSpan.value,
        start: nameSpan.start,
        end: nameSpan.end,
      };
    case 1:
      return {
        kind: "All",
        name: null,
        start: null,
        end: null,
      };
    case 2:
      return {
        kind: "AllButDefault",
        name: null,
        start: null,
        end: null,
      };
    case 3:
      return {
        kind: "None",
        name: null,
        start: null,
        end: null,
      };
    case 4:
      var { start, end } = deserializeSpan(pos + 4);
      return {
        kind: "Source",
        name: null,
        start,
        end,
      };
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for ExportImportName`);
  }
}

function deserializeExportExportName(pos) {
  switch (uint8[pos]) {
    case 0:
      var nameSpan = deserializeNameSpan(pos + 4);
      return {
        kind: "Name",
        name: nameSpan.value,
        start: nameSpan.start,
        end: nameSpan.end,
      };
    case 1:
      var { start, end } = deserializeSpan(pos + 4);
      return {
        kind: "Default",
        name: null,
        start,
        end,
      };
    case 2:
      return {
        kind: "None",
        name: null,
        start: null,
        end: null,
      };
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for ExportExportName`);
  }
}

function deserializeExportLocalName(pos) {
  switch (uint8[pos]) {
    case 0:
      var nameSpan = deserializeNameSpan(pos + 4);
      return {
        kind: "Name",
        name: nameSpan.value,
        start: nameSpan.start,
        end: nameSpan.end,
      };
    case 1:
      var nameSpan = deserializeNameSpan(pos + 4);
      return {
        kind: "Default",
        name: nameSpan.value,
        start: nameSpan.start,
        end: nameSpan.end,
      };
    case 2:
      return {
        kind: "None",
        name: null,
        start: null,
        end: null,
      };
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for ExportLocalName`);
  }
}

function deserializeDynamicImport(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyDynamicImport(pos, ast)));
  return node;
}

class LazyDynamicImport {
  #pos;
  #state;
  #moduleRequest = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    moduleRequest: {
      enumerable: true,
      get() {
        if (this.#moduleRequest === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#moduleRequest = deserializeSpan(pos + 8);
            built.push(this.#moduleRequest);
          } finally {
            settle();
          }
        }
        return this.#moduleRequest;
      },
      set(value) {
        assign(value);
        this.#moduleRequest = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyDynamicImport.#descriptors);
    Object.freeze(this);
  }
}

function deserializeAssignmentOperator(pos) {
  switch (uint8[pos]) {
    case 0:
      return "=";
    case 1:
      return "+=";
    case 2:
      return "-=";
    case 3:
      return "*=";
    case 4:
      return "/=";
    case 5:
      return "%=";
    case 6:
      return "**=";
    case 7:
      return "<<=";
    case 8:
      return ">>=";
    case 9:
      return ">>>=";
    case 10:
      return "|=";
    case 11:
      return "^=";
    case 12:
      return "&=";
    case 13:
      return "||=";
    case 14:
      return "&&=";
    case 15:
      return "??=";
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for AssignmentOperator`);
  }
}

function deserializeBinaryOperator(pos) {
  switch (uint8[pos]) {
    case 0:
      return "==";
    case 1:
      return "!=";
    case 2:
      return "===";
    case 3:
      return "!==";
    case 4:
      return "<";
    case 5:
      return "<=";
    case 6:
      return ">";
    case 7:
      return ">=";
    case 8:
      return "+";
    case 9:
      return "-";
    case 10:
      return "*";
    case 11:
      return "/";
    case 12:
      return "%";
    case 13:
      return "**";
    case 14:
      return "<<";
    case 15:
      return ">>";
    case 16:
      return ">>>";
    case 17:
      return "|";
    case 18:
      return "^";
    case 19:
      return "&";
    case 20:
      return "in";
    case 21:
      return "instanceof";
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for BinaryOperator`);
  }
}

function deserializeLogicalOperator(pos) {
  switch (uint8[pos]) {
    case 0:
      return "||";
    case 1:
      return "&&";
    case 2:
      return "??";
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for LogicalOperator`);
  }
}

function deserializeUnaryOperator(pos) {
  switch (uint8[pos]) {
    case 0:
      return "+";
    case 1:
      return "-";
    case 2:
      return "!";
    case 3:
      return "~";
    case 4:
      return "typeof";
    case 5:
      return "void";
    case 6:
      return "delete";
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for UnaryOperator`);
  }
}

function deserializeUpdateOperator(pos) {
  switch (uint8[pos]) {
    case 0:
      return "++";
    case 1:
      return "--";
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for UpdateOperator`);
  }
}

class LazyRawTransferData {
  #pos;
  #state;
  #program = unset;
  #comments = unset;
  #module = unset;
  #errors = unset;
  static #descriptors = {
    program: {
      enumerable: true,
      get() {
        if (this.#program === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#program = deserializeProgram(pos);
            built.push(this.#program);
          } finally {
            settle();
          }
        }
        return this.#program;
      },
      set(value) {
        assign(value);
        this.#program = value;
      },
    },
    comments: {
      enumerable: true,
      get() {
        if (this.#comments === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#comments = deserializeVecComment(pos + 96);
            built.push(this.#comments);
          } finally {
            settle();
          }
        }
        return this.#comments;
      },
      set(value) {
        assign(value);
        this.#comments = value;
      },
    },
    module: {
      enumerable: true,
      get() {
        if (this.#module === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#module = deserializeEcmaScriptModule(pos + 112);
            built.push(this.#module);
          } finally {
            settle();
          }
        }
        return this.#module;
      },
      set(value) {
        assign(value);
        this.#module = value;
      },
    },
    errors: {
      enumerable: true,
      get() {
        if (this.#errors === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#errors = deserializeVecError(pos + 180);
            built.push(this.#errors);
          } finally {
            settle();
          }
        }
        return this.#errors;
      },
      set(value) {
        assign(value);
        this.#errors = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyRawTransferData.#descriptors);
    Object.freeze(this);
  }
}

function deserializeError(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyError(pos, ast)));
  return node;
}

class LazyError {
  #pos;
  #state;
  #severity = unset;
  #message = unset;
  #labels = unset;
  #helpMessage = unset;
  #codeframe = unset;
  #code = unset;
  static #descriptors = {
    severity: {
      enumerable: true,
      get() {
        if (this.#severity === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#severity = deserializeErrorSeverity(pos + 44);
            built.push(this.#severity);
          } finally {
            settle();
          }
        }
        return this.#severity;
      },
      set(value) {
        assign(value);
        this.#severity = value;
      },
    },
    message: {
      enumerable: true,
      get() {
        if (this.#message === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#message = deserializeStr(pos);
            built.push(this.#message);
          } finally {
            settle();
          }
        }
        return this.#message;
      },
      set(value) {
        assign(value);
        this.#message = value;
      },
    },
    labels: {
      enumerable: true,
      get() {
        if (this.#labels === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#labels = deserializeVecErrorLabel(pos + 8);
            built.push(this.#labels);
          } finally {
            settle();
          }
        }
        return this.#labels;
      },
      set(value) {
        assign(value);
        this.#labels = value;
      },
    },
    helpMessage: {
      enumerable: true,
      get() {
        if (this.#helpMessage === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#helpMessage = deserializeOptionStr(pos + 24);
            built.push(this.#helpMessage);
          } finally {
            settle();
          }
        }
        return this.#helpMessage;
      },
      set(value) {
        assign(value);
        this.#helpMessage = value;
      },
    },
    codeframe: {
      enumerable: true,
      get() {
        if (this.#codeframe === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#codeframe = deserializeStr(pos + 32);
            built.push(this.#codeframe);
          } finally {
            settle();
          }
        }
        return this.#codeframe;
      },
      set(value) {
        assign(value);
        this.#codeframe = value;
      },
    },
    code: {
      enumerable: true,
      get() {
        if (this.#code === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#code = deserializeOptionBoxErrorCode(pos + 40);
            built.push(this.#code);
          } finally {
            settle();
          }
        }
        return this.#code;
      },
      set(value) {
        assign(value);
        this.#code = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyError.#descriptors);
    Object.freeze(this);
  }
}

function deserializeErrorCode(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyErrorCode(pos, ast)));
  return node;
}

class LazyErrorCode {
  #pos;
  #state;
  #scope = unset;
  #name = unset;
  static #descriptors = {
    scope: {
      enumerable: true,
      get() {
        if (this.#scope === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#scope = deserializeOptionStr(pos);
            built.push(this.#scope);
          } finally {
            settle();
          }
        }
        return this.#scope;
      },
      set(value) {
        assign(value);
        this.#scope = value;
      },
    },
    name: {
      enumerable: true,
      get() {
        if (this.#name === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#name = deserializeOptionStr(pos + 8);
            built.push(this.#name);
          } finally {
            settle();
          }
        }
        return this.#name;
      },
      set(value) {
        assign(value);
        this.#name = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyErrorCode.#descriptors);
    Object.freeze(this);
  }
}

function deserializeErrorSeverity(pos) {
  switch (uint8[pos]) {
    case 0:
      return "Error";
    case 1:
      return "Warning";
    case 2:
      return "Advice";
    default:
      throw Error(`Unexpected discriminant ${uint8[pos]} for ErrorSeverity`);
  }
}

function deserializeErrorLabel(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyErrorLabel(pos, ast)));
  return node;
}

class LazyErrorLabel {
  #pos;
  #state;
  #message = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    message: {
      enumerable: true,
      get() {
        if (this.#message === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#message = deserializeOptionStr(pos + 8);
            built.push(this.#message);
          } finally {
            settle();
          }
        }
        return this.#message;
      },
      set(value) {
        assign(value);
        this.#message = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyErrorLabel.#descriptors);
    Object.freeze(this);
  }
}

function deserializeEcmaScriptModule(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyEcmaScriptModule(pos, ast)));
  return node;
}

class LazyEcmaScriptModule {
  #pos;
  #state;
  #hasModuleSyntax = unset;
  #staticImports = unset;
  #staticExports = unset;
  #dynamicImports = unset;
  #importMetas = unset;
  static #descriptors = {
    hasModuleSyntax: {
      enumerable: true,
      get() {
        if (this.#hasModuleSyntax === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#hasModuleSyntax = deserializeBool(pos + 64);
            built.push(this.#hasModuleSyntax);
          } finally {
            settle();
          }
        }
        return this.#hasModuleSyntax;
      },
      set(value) {
        assign(value);
        this.#hasModuleSyntax = value;
      },
    },
    staticImports: {
      enumerable: true,
      get() {
        if (this.#staticImports === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#staticImports = deserializeVecStaticImport(pos);
            built.push(this.#staticImports);
          } finally {
            settle();
          }
        }
        return this.#staticImports;
      },
      set(value) {
        assign(value);
        this.#staticImports = value;
      },
    },
    staticExports: {
      enumerable: true,
      get() {
        if (this.#staticExports === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#staticExports = deserializeVecStaticExport(pos + 16);
            built.push(this.#staticExports);
          } finally {
            settle();
          }
        }
        return this.#staticExports;
      },
      set(value) {
        assign(value);
        this.#staticExports = value;
      },
    },
    dynamicImports: {
      enumerable: true,
      get() {
        if (this.#dynamicImports === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#dynamicImports = deserializeVecDynamicImport(pos + 32);
            built.push(this.#dynamicImports);
          } finally {
            settle();
          }
        }
        return this.#dynamicImports;
      },
      set(value) {
        assign(value);
        this.#dynamicImports = value;
      },
    },
    importMetas: {
      enumerable: true,
      get() {
        if (this.#importMetas === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#importMetas = deserializeVecSpan(pos + 48);
            built.push(this.#importMetas);
          } finally {
            settle();
          }
        }
        return this.#importMetas;
      },
      set(value) {
        assign(value);
        this.#importMetas = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyEcmaScriptModule.#descriptors);
    Object.freeze(this);
  }
}

function deserializeStaticImport(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyStaticImport(pos, ast)));
  return node;
}

class LazyStaticImport {
  #pos;
  #state;
  #moduleRequest = unset;
  #entries = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    moduleRequest: {
      enumerable: true,
      get() {
        if (this.#moduleRequest === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#moduleRequest = deserializeNameSpan(pos + 8);
            built.push(this.#moduleRequest);
          } finally {
            settle();
          }
        }
        return this.#moduleRequest;
      },
      set(value) {
        assign(value);
        this.#moduleRequest = value;
      },
    },
    entries: {
      enumerable: true,
      get() {
        if (this.#entries === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#entries = deserializeVecImportEntry(pos + 24);
            built.push(this.#entries);
          } finally {
            settle();
          }
        }
        return this.#entries;
      },
      set(value) {
        assign(value);
        this.#entries = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyStaticImport.#descriptors);
    Object.freeze(this);
  }
}

function deserializeStaticExport(pos) {
  let { nodes } = ast,
    key = pos,
    node = nodes.get(key);
  node === void 0 && nodes.set(key, (node = new LazyStaticExport(pos, ast)));
  return node;
}

class LazyStaticExport {
  #pos;
  #state;
  #entries = unset;
  #start = unset;
  #end = unset;
  static #descriptors = {
    entries: {
      enumerable: true,
      get() {
        if (this.#entries === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#entries = deserializeVecExportEntry(pos + 8);
            built.push(this.#entries);
          } finally {
            settle();
          }
        }
        return this.#entries;
      },
      set(value) {
        assign(value);
        this.#entries = value;
      },
    },
    start: {
      enumerable: true,
      get() {
        if (this.#start === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#start = deserializeI32(pos);
            built.push(this.#start);
          } finally {
            settle();
          }
        }
        return this.#start;
      },
      set(value) {
        assign(value);
        this.#start = value;
      },
    },
    end: {
      enumerable: true,
      get() {
        if (this.#end === unset) {
          enter(this.#state);
          building++;
          try {
            let pos = this.#pos;
            this.#end = deserializeI32(pos + 4);
            built.push(this.#end);
          } finally {
            settle();
          }
        }
        return this.#end;
      },
      set(value) {
        assign(value);
        this.#end = value;
      },
    },
  };
  constructor(pos, state) {
    this.#pos = pos;
    this.#state = state;
    Object.defineProperties(this, LazyStaticExport.#descriptors);
    Object.freeze(this);
  }
}

function deserializeStr(pos) {
  let pos32 = pos >> 2,
    len = int32[pos32 + 1];
  if (len === 0) return "";
  let start = int32[pos32],
    end = start + len;
  if (ast.sourceIsAscii && start >= ast.sourceStart && end <= ast.sourceEnd)
    return ast.sourceText.substr(start - ast.sourceStart, len);
  return decodeStr(uint8.subarray(start, end));
}

function deserializeVecComment(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeComment(ptr + index * 24));
  return arr;
}

function deserializeOptionHashbang(pos) {
  return int32[(pos >> 2) + 3] === 0 ? null : deserializeHashbang(pos);
}

function deserializeVecDirective(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeDirective(ptr + index * 52));
  return arr;
}

function deserializeVecStatement(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeStatement(ptr + index * 8));
  return arr;
}

function deserializeBoxBooleanLiteral(pos) {
  return deserializeBooleanLiteral(int32[pos >> 2]);
}

function deserializeBoxNullLiteral(pos) {
  return deserializeNullLiteral(int32[pos >> 2]);
}

function deserializeBoxNumericLiteral(pos) {
  return deserializeNumericLiteral(int32[pos >> 2]);
}

function deserializeBoxBigIntLiteral(pos) {
  return deserializeBigIntLiteral(int32[pos >> 2]);
}

function deserializeBoxRegExpLiteral(pos) {
  return deserializeRegExpLiteral(int32[pos >> 2]);
}

function deserializeBoxStringLiteral(pos) {
  return deserializeStringLiteral(int32[pos >> 2]);
}

function deserializeBoxTemplateLiteral(pos) {
  return deserializeTemplateLiteral(int32[pos >> 2]);
}

function deserializeBoxIdentifierReference(pos) {
  return deserializeIdentifierReference(int32[pos >> 2]);
}

function deserializeBoxSuper(pos) {
  return deserializeSuper(int32[pos >> 2]);
}

function deserializeBoxArrayExpression(pos) {
  return deserializeArrayExpression(int32[pos >> 2]);
}

function deserializeBoxArrowFunctionExpression(pos) {
  return deserializeArrowFunctionExpression(int32[pos >> 2]);
}

function deserializeBoxAssignmentExpression(pos) {
  return deserializeAssignmentExpression(int32[pos >> 2]);
}

function deserializeBoxAwaitExpression(pos) {
  return deserializeAwaitExpression(int32[pos >> 2]);
}

function deserializeBoxBinaryExpression(pos) {
  return deserializeBinaryExpression(int32[pos >> 2]);
}

function deserializeBoxCallExpression(pos) {
  return deserializeCallExpression(int32[pos >> 2]);
}

function deserializeBoxChainExpression(pos) {
  return deserializeChainExpression(int32[pos >> 2]);
}

function deserializeBoxClass(pos) {
  return deserializeClass(int32[pos >> 2]);
}

function deserializeBoxConditionalExpression(pos) {
  return deserializeConditionalExpression(int32[pos >> 2]);
}

function deserializeBoxFunction(pos) {
  return deserializeFunction(int32[pos >> 2]);
}

function deserializeBoxImportExpression(pos) {
  return deserializeImportExpression(int32[pos >> 2]);
}

function deserializeBoxLogicalExpression(pos) {
  return deserializeLogicalExpression(int32[pos >> 2]);
}

function deserializeBoxNewExpression(pos) {
  return deserializeNewExpression(int32[pos >> 2]);
}

function deserializeBoxObjectExpression(pos) {
  return deserializeObjectExpression(int32[pos >> 2]);
}

function deserializeBoxParenthesizedExpression(pos) {
  return deserializeParenthesizedExpression(int32[pos >> 2]);
}

function deserializeBoxSequenceExpression(pos) {
  return deserializeSequenceExpression(int32[pos >> 2]);
}

function deserializeBoxTaggedTemplateExpression(pos) {
  return deserializeTaggedTemplateExpression(int32[pos >> 2]);
}

function deserializeBoxThisExpression(pos) {
  return deserializeThisExpression(int32[pos >> 2]);
}

function deserializeBoxUnaryExpression(pos) {
  return deserializeUnaryExpression(int32[pos >> 2]);
}

function deserializeBoxUpdateExpression(pos) {
  return deserializeUpdateExpression(int32[pos >> 2]);
}

function deserializeBoxYieldExpression(pos) {
  return deserializeYieldExpression(int32[pos >> 2]);
}

function deserializeBoxPrivateInExpression(pos) {
  return deserializePrivateInExpression(int32[pos >> 2]);
}

function deserializeBoxImportMeta(pos) {
  return deserializeImportMeta(int32[pos >> 2]);
}

function deserializeBoxNewTarget(pos) {
  return deserializeNewTarget(int32[pos >> 2]);
}

function deserializeBoxJSXElement(pos) {
  return deserializeJSXElement(int32[pos >> 2]);
}

function deserializeBoxJSXFragment(pos) {
  return deserializeJSXFragment(int32[pos >> 2]);
}

function deserializeBoxTSAsExpression(pos) {
  return deserializeTSAsExpression(int32[pos >> 2]);
}

function deserializeBoxTSSatisfiesExpression(pos) {
  return deserializeTSSatisfiesExpression(int32[pos >> 2]);
}

function deserializeBoxTSTypeAssertion(pos) {
  return deserializeTSTypeAssertion(int32[pos >> 2]);
}

function deserializeBoxTSNonNullExpression(pos) {
  return deserializeTSNonNullExpression(int32[pos >> 2]);
}

function deserializeBoxTSInstantiationExpression(pos) {
  return deserializeTSInstantiationExpression(int32[pos >> 2]);
}

function deserializeBoxV8IntrinsicExpression(pos) {
  return deserializeV8IntrinsicExpression(int32[pos >> 2]);
}

function deserializeVecArrayExpressionElement(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++)
    arr.push(deserializeArrayExpressionElement(ptr + index * 8));
  return arr;
}

function deserializeBoxSpreadElement(pos) {
  return deserializeSpreadElement(int32[pos >> 2]);
}

function deserializeBoxElision(pos) {
  return deserializeElision(int32[pos >> 2]);
}

function deserializeVecObjectPropertyKind(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++)
    arr.push(deserializeObjectPropertyKind(ptr + index * 8));
  return arr;
}

function deserializeBoxObjectProperty(pos) {
  return deserializeObjectProperty(int32[pos >> 2]);
}

function deserializeBoxObjectMethodProperty(pos) {
  return deserializeObjectMethodProperty(int32[pos >> 2]);
}

function deserializeBool(pos) {
  return uint8[pos] === 1;
}

function deserializeBoxIdentifierName(pos) {
  return deserializeIdentifierName(int32[pos >> 2]);
}

function deserializeBoxPrivateIdentifier(pos) {
  return deserializePrivateIdentifier(int32[pos >> 2]);
}

function deserializeVecTemplateElement(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeTemplateElement(ptr + index * 36));
  return arr;
}

function deserializeVecExpression(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeExpression(ptr + index * 8));
  return arr;
}

function deserializeBoxTSTypeParameterInstantiation(pos) {
  return deserializeTSTypeParameterInstantiation(int32[pos >> 2]);
}

function deserializeOptionBoxTSTypeParameterInstantiation(pos) {
  return int32[pos >> 2] === 0 ? null : deserializeBoxTSTypeParameterInstantiation(pos);
}

function deserializeJSStr(pos) {
  if (uint8[pos + 8] === 0) return deserializeStr(pos);
  let buffer = uint8,
    pos32 = pos >> 2,
    len = int32[pos32 + 1];
  pos = int32[pos32];
  let end = pos + len,
    out = "";
  for (; pos < end;) {
    let first = buffer[pos++],
      codePoint;
    codePoint =
      first < 128
        ? first
        : first < 224
          ? ((first & 31) << 6) | (buffer[pos++] & 63)
          : first < 240
            ? ((first & 15) << 12) | ((buffer[pos++] & 63) << 6) | (buffer[pos++] & 63)
            : ((first & 7) << 18) |
              ((buffer[pos++] & 63) << 12) |
              ((buffer[pos++] & 63) << 6) |
              (buffer[pos++] & 63);
    // Unlike UTF-8 decoders, `fromCodePoint` preserves surrogate code points
    out += String.fromCodePoint(codePoint);
  }
  return out;
}

function deserializeOptionJSStr(pos) {
  return uint8[pos + 8] === 2 ? null : deserializeJSStr(pos);
}

function deserializeBoxComputedMemberExpression(pos) {
  return deserializeComputedMemberExpression(int32[pos >> 2]);
}

function deserializeBoxStaticMemberExpression(pos) {
  return deserializeStaticMemberExpression(int32[pos >> 2]);
}

function deserializeBoxPrivateFieldExpression(pos) {
  return deserializePrivateFieldExpression(int32[pos >> 2]);
}

function deserializeVecArgument(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeArgument(ptr + index * 8));
  return arr;
}

function deserializeBoxArrayAssignmentTarget(pos) {
  return deserializeArrayAssignmentTarget(int32[pos >> 2]);
}

function deserializeBoxObjectAssignmentTarget(pos) {
  return deserializeObjectAssignmentTarget(int32[pos >> 2]);
}

function deserializeVecArrayAssignmentTargetElement(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++)
    arr.push(deserializeArrayAssignmentTargetElement(ptr + index * 8));
  return arr;
}

function deserializeBoxAssignmentTargetRest(pos) {
  return deserializeAssignmentTargetRest(int32[pos >> 2]);
}

function deserializeOptionBoxAssignmentTargetRest(pos) {
  return int32[pos >> 2] === 0 ? null : deserializeBoxAssignmentTargetRest(pos);
}

function deserializeVecAssignmentTargetProperty(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++)
    arr.push(deserializeAssignmentTargetProperty(ptr + index * 8));
  return arr;
}

function deserializeBoxAssignmentTargetWithDefault(pos) {
  return deserializeAssignmentTargetWithDefault(int32[pos >> 2]);
}

function deserializeBoxAssignmentTargetPropertyIdentifier(pos) {
  return deserializeAssignmentTargetPropertyIdentifier(int32[pos >> 2]);
}

function deserializeBoxAssignmentTargetPropertyProperty(pos) {
  return deserializeAssignmentTargetPropertyProperty(int32[pos >> 2]);
}

function deserializeOptionExpression(pos) {
  return uint8[pos] === 255 ? null : deserializeExpression(pos);
}

function deserializeBoxBlockStatement(pos) {
  return deserializeBlockStatement(int32[pos >> 2]);
}

function deserializeBoxBreakStatement(pos) {
  return deserializeBreakStatement(int32[pos >> 2]);
}

function deserializeBoxContinueStatement(pos) {
  return deserializeContinueStatement(int32[pos >> 2]);
}

function deserializeBoxDebuggerStatement(pos) {
  return deserializeDebuggerStatement(int32[pos >> 2]);
}

function deserializeBoxDoWhileStatement(pos) {
  return deserializeDoWhileStatement(int32[pos >> 2]);
}

function deserializeBoxEmptyStatement(pos) {
  return deserializeEmptyStatement(int32[pos >> 2]);
}

function deserializeBoxExpressionStatement(pos) {
  return deserializeExpressionStatement(int32[pos >> 2]);
}

function deserializeBoxForInStatement(pos) {
  return deserializeForInStatement(int32[pos >> 2]);
}

function deserializeBoxForOfStatement(pos) {
  return deserializeForOfStatement(int32[pos >> 2]);
}

function deserializeBoxForStatement(pos) {
  return deserializeForStatement(int32[pos >> 2]);
}

function deserializeBoxIfStatement(pos) {
  return deserializeIfStatement(int32[pos >> 2]);
}

function deserializeBoxLabeledStatement(pos) {
  return deserializeLabeledStatement(int32[pos >> 2]);
}

function deserializeBoxReturnStatement(pos) {
  return deserializeReturnStatement(int32[pos >> 2]);
}

function deserializeBoxSwitchStatement(pos) {
  return deserializeSwitchStatement(int32[pos >> 2]);
}

function deserializeBoxThrowStatement(pos) {
  return deserializeThrowStatement(int32[pos >> 2]);
}

function deserializeBoxTryStatement(pos) {
  return deserializeTryStatement(int32[pos >> 2]);
}

function deserializeBoxWhileStatement(pos) {
  return deserializeWhileStatement(int32[pos >> 2]);
}

function deserializeBoxWithStatement(pos) {
  return deserializeWithStatement(int32[pos >> 2]);
}

function deserializeBoxVariableDeclaration(pos) {
  return deserializeVariableDeclaration(int32[pos >> 2]);
}

function deserializeBoxTSTypeAliasDeclaration(pos) {
  return deserializeTSTypeAliasDeclaration(int32[pos >> 2]);
}

function deserializeBoxTSInterfaceDeclaration(pos) {
  return deserializeTSInterfaceDeclaration(int32[pos >> 2]);
}

function deserializeBoxTSEnumDeclaration(pos) {
  return deserializeTSEnumDeclaration(int32[pos >> 2]);
}

function deserializeBoxTSExternalModuleDeclaration(pos) {
  return deserializeTSExternalModuleDeclaration(int32[pos >> 2]);
}

function deserializeBoxTSNamespaceDeclaration(pos) {
  return deserializeTSNamespaceDeclaration(int32[pos >> 2]);
}

function deserializeBoxTSGlobalDeclaration(pos) {
  return deserializeTSGlobalDeclaration(int32[pos >> 2]);
}

function deserializeBoxTSImportEqualsDeclaration(pos) {
  return deserializeTSImportEqualsDeclaration(int32[pos >> 2]);
}

function deserializeVecVariableDeclarator(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++)
    arr.push(deserializeVariableDeclarator(ptr + index * 36));
  return arr;
}

function deserializeBoxTSTypeAnnotation(pos) {
  return deserializeTSTypeAnnotation(int32[pos >> 2]);
}

function deserializeOptionBoxTSTypeAnnotation(pos) {
  return int32[pos >> 2] === 0 ? null : deserializeBoxTSTypeAnnotation(pos);
}

function deserializeOptionStatement(pos) {
  return uint8[pos] === 255 ? null : deserializeStatement(pos);
}

function deserializeOptionForStatementInit(pos) {
  return uint8[pos] === 255 ? null : deserializeForStatementInit(pos);
}

function deserializeOptionLabelIdentifier(pos) {
  return int32[(pos >> 2) + 4] === 0 ? null : deserializeLabelIdentifier(pos);
}

function deserializeVecSwitchCase(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeSwitchCase(ptr + index * 36));
  return arr;
}

function deserializeBoxCatchClause(pos) {
  return deserializeCatchClause(int32[pos >> 2]);
}

function deserializeOptionBoxCatchClause(pos) {
  return int32[pos >> 2] === 0 ? null : deserializeBoxCatchClause(pos);
}

function deserializeOptionBoxBlockStatement(pos) {
  return int32[pos >> 2] === 0 ? null : deserializeBoxBlockStatement(pos);
}

function deserializeOptionCatchParameter(pos) {
  return uint8[pos + 12] === 255 ? null : deserializeCatchParameter(pos);
}

function deserializeBoxBindingIdentifier(pos) {
  return deserializeBindingIdentifier(int32[pos >> 2]);
}

function deserializeBoxObjectPattern(pos) {
  return deserializeObjectPattern(int32[pos >> 2]);
}

function deserializeBoxArrayPattern(pos) {
  return deserializeArrayPattern(int32[pos >> 2]);
}

function deserializeBoxAssignmentPattern(pos) {
  return deserializeAssignmentPattern(int32[pos >> 2]);
}

function deserializeVecBindingProperty(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeBindingProperty(ptr + index * 32));
  return arr;
}

function deserializeBoxBindingRestElement(pos) {
  return deserializeBindingRestElement(int32[pos >> 2]);
}

function deserializeOptionBoxBindingRestElement(pos) {
  return int32[pos >> 2] === 0 ? null : deserializeBoxBindingRestElement(pos);
}

function deserializeVecArrayPatternElement(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++)
    arr.push(deserializeArrayPatternElement(ptr + index * 8));
  return arr;
}

function deserializeOptionBindingIdentifier(pos) {
  return int32[(pos >> 2) + 4] === 0 ? null : deserializeBindingIdentifier(pos);
}

function deserializeBoxTSTypeParameterDeclaration(pos) {
  return deserializeTSTypeParameterDeclaration(int32[pos >> 2]);
}

function deserializeOptionBoxTSTypeParameterDeclaration(pos) {
  return int32[pos >> 2] === 0 ? null : deserializeBoxTSTypeParameterDeclaration(pos);
}

function deserializeBoxTSThisParameter(pos) {
  return deserializeTSThisParameter(int32[pos >> 2]);
}

function deserializeOptionBoxTSThisParameter(pos) {
  return int32[pos >> 2] === 0 ? null : deserializeBoxTSThisParameter(pos);
}

function deserializeBoxFormalParameters(pos) {
  return deserializeFormalParameters(int32[pos >> 2]);
}

function deserializeBoxFunctionBody(pos) {
  return deserializeFunctionBody(int32[pos >> 2]);
}

function deserializeOptionBoxFunctionBody(pos) {
  return int32[pos >> 2] === 0 ? null : deserializeBoxFunctionBody(pos);
}

function deserializeVecFormalParameter(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeFormalParameter(ptr + index * 48));
  return arr;
}

function deserializeVecDecorator(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeDecorator(ptr + index * 20));
  return arr;
}

function deserializeBoxExpression(pos) {
  return deserializeExpression(int32[pos >> 2]);
}

function deserializeOptionBoxExpression(pos) {
  return int32[pos >> 2] === 0 ? null : deserializeBoxExpression(pos);
}

function deserializeOptionTSAccessibility(pos) {
  return uint8[pos] === 255 ? null : deserializeTSAccessibility(pos);
}

function deserializeVecTSClassImplements(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++)
    arr.push(deserializeTSClassImplements(ptr + index * 24));
  return arr;
}

function deserializeBoxClassBody(pos) {
  return deserializeClassBody(int32[pos >> 2]);
}

function deserializeVecClassElement(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeClassElement(ptr + index * 8));
  return arr;
}

function deserializeBoxStaticBlock(pos) {
  return deserializeStaticBlock(int32[pos >> 2]);
}

function deserializeBoxMethodDefinition(pos) {
  return deserializeMethodDefinition(int32[pos >> 2]);
}

function deserializeBoxPropertyDefinition(pos) {
  return deserializePropertyDefinition(int32[pos >> 2]);
}

function deserializeBoxAccessorProperty(pos) {
  return deserializeAccessorProperty(int32[pos >> 2]);
}

function deserializeBoxTSIndexSignature(pos) {
  return deserializeTSIndexSignature(int32[pos >> 2]);
}

function deserializeBoxImportDeclaration(pos) {
  return deserializeImportDeclaration(int32[pos >> 2]);
}

function deserializeBoxExportAllDeclaration(pos) {
  return deserializeExportAllDeclaration(int32[pos >> 2]);
}

function deserializeBoxExportDefaultDeclaration(pos) {
  return deserializeExportDefaultDeclaration(int32[pos >> 2]);
}

function deserializeBoxExportDeclaration(pos) {
  return deserializeExportDeclaration(int32[pos >> 2]);
}

function deserializeBoxExportNamedDeclaration(pos) {
  return deserializeExportNamedDeclaration(int32[pos >> 2]);
}

function deserializeBoxExportFromDeclaration(pos) {
  return deserializeExportFromDeclaration(int32[pos >> 2]);
}

function deserializeBoxTSExportAssignment(pos) {
  return deserializeTSExportAssignment(int32[pos >> 2]);
}

function deserializeBoxTSNamespaceExportDeclaration(pos) {
  return deserializeTSNamespaceExportDeclaration(int32[pos >> 2]);
}

function deserializeOptionImportPhase(pos) {
  return uint8[pos] === 2 ? null : deserializeImportPhase(pos);
}

function deserializeVecImportDeclarationSpecifier(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++)
    arr.push(deserializeImportDeclarationSpecifier(ptr + index * 8));
  return arr;
}

function deserializeOptionVecImportDeclarationSpecifier(pos) {
  return int32[pos >> 2] === 0 ? null : deserializeVecImportDeclarationSpecifier(pos);
}

function deserializeBoxWithClause(pos) {
  return deserializeWithClause(int32[pos >> 2]);
}

function deserializeOptionBoxWithClause(pos) {
  return int32[pos >> 2] === 0 ? null : deserializeBoxWithClause(pos);
}

function deserializeBoxImportSpecifier(pos) {
  return deserializeImportSpecifier(int32[pos >> 2]);
}

function deserializeBoxImportDefaultSpecifier(pos) {
  return deserializeImportDefaultSpecifier(int32[pos >> 2]);
}

function deserializeBoxImportNamespaceSpecifier(pos) {
  return deserializeImportNamespaceSpecifier(int32[pos >> 2]);
}

function deserializeVecImportAttribute(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeImportAttribute(ptr + index * 80));
  return arr;
}

function deserializeVecExportSpecifier(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeExportSpecifier(ptr + index * 88));
  return arr;
}

function deserializeOptionModuleExportName(pos) {
  return uint8[pos] === 255 ? null : deserializeModuleExportName(pos);
}

function deserializeF64(pos) {
  return float64[pos >> 3];
}

function deserializeOptionStr(pos) {
  return int32[pos >> 2] === 0 ? null : deserializeStr(pos);
}

function deserializeU8(pos) {
  return uint8[pos];
}

function deserializeBoxJSXOpeningElement(pos) {
  return deserializeJSXOpeningElement(int32[pos >> 2]);
}

function deserializeVecJSXChild(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeJSXChild(ptr + index * 8));
  return arr;
}

function deserializeBoxJSXClosingElement(pos) {
  return deserializeJSXClosingElement(int32[pos >> 2]);
}

function deserializeOptionBoxJSXClosingElement(pos) {
  return int32[pos >> 2] === 0 ? null : deserializeBoxJSXClosingElement(pos);
}

function deserializeVecJSXAttributeItem(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeJSXAttributeItem(ptr + index * 8));
  return arr;
}

function deserializeBoxJSXIdentifier(pos) {
  return deserializeJSXIdentifier(int32[pos >> 2]);
}

function deserializeBoxJSXNamespacedName(pos) {
  return deserializeJSXNamespacedName(int32[pos >> 2]);
}

function deserializeBoxJSXMemberExpression(pos) {
  return deserializeJSXMemberExpression(int32[pos >> 2]);
}

function deserializeBoxJSXEmptyExpression(pos) {
  return deserializeJSXEmptyExpression(int32[pos >> 2]);
}

function deserializeBoxJSXAttribute(pos) {
  return deserializeJSXAttribute(int32[pos >> 2]);
}

function deserializeBoxJSXSpreadAttribute(pos) {
  return deserializeJSXSpreadAttribute(int32[pos >> 2]);
}

function deserializeOptionJSXAttributeValue(pos) {
  return uint8[pos] === 255 ? null : deserializeJSXAttributeValue(pos);
}

function deserializeBoxJSXExpressionContainer(pos) {
  return deserializeJSXExpressionContainer(int32[pos >> 2]);
}

function deserializeBoxJSXText(pos) {
  return deserializeJSXText(int32[pos >> 2]);
}

function deserializeBoxJSXSpreadChild(pos) {
  return deserializeJSXSpreadChild(int32[pos >> 2]);
}

function deserializeVecTSEnumMember(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeTSEnumMember(ptr + index * 28));
  return arr;
}

function deserializeBoxTSAnyKeyword(pos) {
  return deserializeTSAnyKeyword(int32[pos >> 2]);
}

function deserializeBoxTSBigIntKeyword(pos) {
  return deserializeTSBigIntKeyword(int32[pos >> 2]);
}

function deserializeBoxTSBooleanKeyword(pos) {
  return deserializeTSBooleanKeyword(int32[pos >> 2]);
}

function deserializeBoxTSIntrinsicKeyword(pos) {
  return deserializeTSIntrinsicKeyword(int32[pos >> 2]);
}

function deserializeBoxTSNeverKeyword(pos) {
  return deserializeTSNeverKeyword(int32[pos >> 2]);
}

function deserializeBoxTSNullKeyword(pos) {
  return deserializeTSNullKeyword(int32[pos >> 2]);
}

function deserializeBoxTSNumberKeyword(pos) {
  return deserializeTSNumberKeyword(int32[pos >> 2]);
}

function deserializeBoxTSObjectKeyword(pos) {
  return deserializeTSObjectKeyword(int32[pos >> 2]);
}

function deserializeBoxTSStringKeyword(pos) {
  return deserializeTSStringKeyword(int32[pos >> 2]);
}

function deserializeBoxTSSymbolKeyword(pos) {
  return deserializeTSSymbolKeyword(int32[pos >> 2]);
}

function deserializeBoxTSUndefinedKeyword(pos) {
  return deserializeTSUndefinedKeyword(int32[pos >> 2]);
}

function deserializeBoxTSUnknownKeyword(pos) {
  return deserializeTSUnknownKeyword(int32[pos >> 2]);
}

function deserializeBoxTSVoidKeyword(pos) {
  return deserializeTSVoidKeyword(int32[pos >> 2]);
}

function deserializeBoxTSArrayType(pos) {
  return deserializeTSArrayType(int32[pos >> 2]);
}

function deserializeBoxTSConditionalType(pos) {
  return deserializeTSConditionalType(int32[pos >> 2]);
}

function deserializeBoxTSConstructorType(pos) {
  return deserializeTSConstructorType(int32[pos >> 2]);
}

function deserializeBoxTSFunctionType(pos) {
  return deserializeTSFunctionType(int32[pos >> 2]);
}

function deserializeBoxTSImportType(pos) {
  return deserializeTSImportType(int32[pos >> 2]);
}

function deserializeBoxTSIndexedAccessType(pos) {
  return deserializeTSIndexedAccessType(int32[pos >> 2]);
}

function deserializeBoxTSInferType(pos) {
  return deserializeTSInferType(int32[pos >> 2]);
}

function deserializeBoxTSIntersectionType(pos) {
  return deserializeTSIntersectionType(int32[pos >> 2]);
}

function deserializeBoxTSLiteralType(pos) {
  return deserializeTSLiteralType(int32[pos >> 2]);
}

function deserializeBoxTSMappedType(pos) {
  return deserializeTSMappedType(int32[pos >> 2]);
}

function deserializeBoxTSNamedTupleMember(pos) {
  return deserializeTSNamedTupleMember(int32[pos >> 2]);
}

function deserializeBoxTSTemplateLiteralType(pos) {
  return deserializeTSTemplateLiteralType(int32[pos >> 2]);
}

function deserializeBoxTSThisType(pos) {
  return deserializeTSThisType(int32[pos >> 2]);
}

function deserializeBoxTSTupleType(pos) {
  return deserializeTSTupleType(int32[pos >> 2]);
}

function deserializeBoxTSTypeLiteral(pos) {
  return deserializeTSTypeLiteral(int32[pos >> 2]);
}

function deserializeBoxTSTypeOperator(pos) {
  return deserializeTSTypeOperator(int32[pos >> 2]);
}

function deserializeBoxTSTypePredicate(pos) {
  return deserializeTSTypePredicate(int32[pos >> 2]);
}

function deserializeBoxTSTypeQuery(pos) {
  return deserializeTSTypeQuery(int32[pos >> 2]);
}

function deserializeBoxTSTypeReference(pos) {
  return deserializeTSTypeReference(int32[pos >> 2]);
}

function deserializeBoxTSUnionType(pos) {
  return deserializeTSUnionType(int32[pos >> 2]);
}

function deserializeBoxTSParenthesizedType(pos) {
  return deserializeTSParenthesizedType(int32[pos >> 2]);
}

function deserializeBoxJSDocNullableType(pos) {
  return deserializeJSDocNullableType(int32[pos >> 2]);
}

function deserializeBoxJSDocNonNullableType(pos) {
  return deserializeJSDocNonNullableType(int32[pos >> 2]);
}

function deserializeBoxJSDocUnknownType(pos) {
  return deserializeJSDocUnknownType(int32[pos >> 2]);
}

function deserializeVecTSType(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeTSType(ptr + index * 8));
  return arr;
}

function deserializeVecTSTupleElement(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeTSTupleElement(ptr + index * 8));
  return arr;
}

function deserializeBoxTSOptionalType(pos) {
  return deserializeTSOptionalType(int32[pos >> 2]);
}

function deserializeBoxTSRestType(pos) {
  return deserializeTSRestType(int32[pos >> 2]);
}

function deserializeBoxTSQualifiedName(pos) {
  return deserializeTSQualifiedName(int32[pos >> 2]);
}

function deserializeOptionTSType(pos) {
  return uint8[pos] === 255 ? null : deserializeTSType(pos);
}

function deserializeVecTSTypeParameter(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeTSTypeParameter(ptr + index * 60));
  return arr;
}

function deserializeVecTSInterfaceHeritage(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++)
    arr.push(deserializeTSInterfaceHeritage(ptr + index * 24));
  return arr;
}

function deserializeBoxTSInterfaceBody(pos) {
  return deserializeTSInterfaceBody(int32[pos >> 2]);
}

function deserializeVecTSSignature(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeTSSignature(ptr + index * 8));
  return arr;
}

function deserializeBoxTSPropertySignature(pos) {
  return deserializeTSPropertySignature(int32[pos >> 2]);
}

function deserializeBoxTSCallSignatureDeclaration(pos) {
  return deserializeTSCallSignatureDeclaration(int32[pos >> 2]);
}

function deserializeBoxTSConstructSignatureDeclaration(pos) {
  return deserializeTSConstructSignatureDeclaration(int32[pos >> 2]);
}

function deserializeBoxTSMethodSignature(pos) {
  return deserializeTSMethodSignature(int32[pos >> 2]);
}

function deserializeBoxTSModuleBlock(pos) {
  return deserializeTSModuleBlock(int32[pos >> 2]);
}

function deserializeOptionBoxTSModuleBlock(pos) {
  return int32[pos >> 2] === 0 ? null : deserializeBoxTSModuleBlock(pos);
}

function deserializeBoxTSTypeParameter(pos) {
  return deserializeTSTypeParameter(int32[pos >> 2]);
}

function deserializeOptionBoxObjectExpression(pos) {
  return int32[pos >> 2] === 0 ? null : deserializeBoxObjectExpression(pos);
}

function deserializeOptionTSImportTypeQualifier(pos) {
  return uint8[pos] === 2 ? null : deserializeTSImportTypeQualifier(pos);
}

function deserializeBoxTSImportTypeQualifiedName(pos) {
  return deserializeTSImportTypeQualifiedName(int32[pos >> 2]);
}

function deserializeOptionTSMappedTypeModifierOperator(pos) {
  return uint8[pos] === 255 ? null : deserializeTSMappedTypeModifierOperator(pos);
}

function deserializeBoxTSExternalModuleReference(pos) {
  return deserializeTSExternalModuleReference(int32[pos >> 2]);
}

function deserializeI32(pos) {
  return int32[pos >> 2];
}

function deserializeOptionNameSpan(pos) {
  return int32[(pos >> 2) + 2] === 0 ? null : deserializeNameSpan(pos);
}

function deserializeVecError(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeError(ptr + index * 48));
  return arr;
}

function deserializeVecErrorLabel(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeErrorLabel(ptr + index * 16));
  return arr;
}

function deserializeBoxErrorCode(pos) {
  return deserializeErrorCode(int32[pos >> 2]);
}

function deserializeOptionBoxErrorCode(pos) {
  return int32[pos >> 2] === 0 ? null : deserializeBoxErrorCode(pos);
}

function deserializeVecStaticImport(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeStaticImport(ptr + index * 40));
  return arr;
}

function deserializeVecStaticExport(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeStaticExport(ptr + index * 24));
  return arr;
}

function deserializeVecDynamicImport(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeDynamicImport(ptr + index * 16));
  return arr;
}

function deserializeVecSpan(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeSpan(ptr + index * 8));
  return arr;
}

function deserializeVecImportEntry(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeImportEntry(ptr + index * 64));
  return arr;
}

function deserializeVecExportEntry(pos, arr) {
  let pos32 = pos >> 2,
    ptr = int32[pos32],
    len = int32[pos32 + 1];
  arr === void 0 && (arr = []);
  for (let index = 0; index < len; index++) arr.push(deserializeExportEntry(ptr + index * 96));
  return arr;
}
