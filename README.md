# tsa

A more human-and-agent-friendly approach to manipulating TypeScript AST.
It also supports the ECMA-262 standard (JavaScript), which is effectively
just a subset of TypeScript.

## Introduction

Code input and output opportunities are absolutely diverse, from dynamic code
generation and static analysis all the way through to toolchains (bundlers,
linters, etc.). When you're generating input in particular, when you're looking
for a target location, the code can get quite complex for the task at hand.
The same is true of output (the code you're generating as output). To avoid
that, you'll often resort to template strings, which aren't necessarily safe.
tsa enables you to deal with all of that in a vastly simpler way by simply
adding a few syntax elements to TypeScript.

## Usage

Code written with tsa lives in `.tsa` files. Each tool that reads your code
understands them through one of the tsa packages.

### Type Checking

TypeScript 7 checks `.tsa` files through the tsa content mapper.

Add it to `tsconfig.json`:

```json
{
  "include": ["src"],
  "contentMappers": [
    {
      "package": "@misskey-dev/tsa-content-mapper"
    }
  ]
}
```

The compiler starts the content mapper when you pass `--runExternalCode`:

```sh
tsc --runExternalCode
```

In Visual Studio Code, install the tsa extension together with
[TypeScript 7](https://marketplace.visualstudio.com/items?itemName=TypeScriptTeam.native-preview).
The extension highlights and formats `.tsa` files and lets TypeScript check
them as you type.

### Running

Translated code imports the packages of its connections, such as
`@misskey-dev/tsa-oxc`, and the node types of `@misskey-dev/tsa-runtime`, so
add them to your dependencies. Then load `.tsa` files with
`@misskey-dev/tsa-loader`.

On Node.js, register its module hooks:

```sh
node --import @misskey-dev/tsa-loader/node main.ts
```

With Vite or Rolldown, add its plugin:

```ts
import { tsa } from "@misskey-dev/tsa-loader/vite";

export default {
  plugins: [tsa()],
};
```

With esbuild, add its plugin:

```ts
import { build } from "esbuild";
import { tsa } from "@misskey-dev/tsa-loader/esbuild";

await build({
  bundle: true,
  entryPoints: ["main.ts"],
  plugins: [tsa()],
});
```

### Formatting

Prettier formats `.tsa` files with the tsa plugin:

```json
{
  "plugins": ["@misskey-dev/tsa-prettier-plugin"]
}
```

The editor extension formats with the plugin and the Prettier configuration of
your project.

### Searching

The editor extension has a Structural Search view that finds TypeScript code by
its form and replaces it.

## Syntax

### Connections

The syntax of tsa is written in the bodies and initializers of class members. A
class that writes the syntax or calls `this.walk` extends `Tsa` from
`@misskey-dev/tsa-runtime`, and a connection implements the abstract members of
`Tsa`. A connection gives the syntax its meaning. `oxc` from
`@misskey-dev/tsa-oxc`, applied as a decorator to a subclass, connects the
subclass to the AST that oxc produces. Within the class, the node types imported
from `@misskey-dev/tsa-runtime` name the nodes of the connection.

```ts
import { oxc } from "@misskey-dev/tsa-oxc";
import { type Expression, type Statement, Tsa } from "@misskey-dev/tsa-runtime";

export abstract class Snippets extends Tsa {
  hello = #<Statement>{
    console.log("hello");
  };

  call(callee: Expression, args: readonly Expression[]) {
    return #<Expression>{ #(callee)(#(...args)) };
  }
}

@oxc
export class Oxc extends Snippets {}

export const snippets = new Oxc();
```

Outside the class, the members of a connected subclass take and return the
nodes of its connection, so `snippets.call` takes and returns the expressions
of oxc, which `@misskey-dev/tsa-oxc` exports as types. The members that the
subclass inherits through the classes in between, its static members, and its
constructor do the same. The subclass writes the members it implements or
overrides with those types, and the type checker reports an abstract member it
leaves out against the class it extends. The classes in between are written in
`.tsa` files, even those without the syntax of tsa: of a class in between
written in a `.ts` file, the subclass sees only the public members, and sees
them as properties rather than methods.

```ts
import { oxc } from "@misskey-dev/tsa-oxc";
import type * as ESTree from "@misskey-dev/tsa-oxc";
import type { Node } from "@misskey-dev/tsa-runtime";

export abstract class Names {
  abstract name(node: Node): string;
}

@oxc
export class Oxc extends Names {
  name(node: ESTree.Node): string {
    return node.type;
  }
}
```

### Building Nodes

`#<T>{ ... }` is an expression that creates a node of type `T` (such as
`Expression`, `Statement`, or `TSType`) from the code within the braces. To
generate an array of nodes, use `#<T[]>{ ... }`, which collects multiple `T`
nodes into a list. Without `[]`, the braces hold exactly one `T`. `T` names a
node type exported by `@misskey-dev/tsa-runtime`.

```ts
export abstract class Steps extends Tsa {
  steps = #<Statement[]>{
    const a = 1;
    console.log(a);
  };
}
```

### Holes

Within the braces, `#(e)` inserts node `e` at that location. To expand an array
of nodes, use `#(...e)`, which unfolds its elements into a list, such as a list
of arguments or statements. With `#<T>(e)`, a node of type `T` is inserted. If
`T` is a name or string literal, such as `IdentifierName` or `StringLiteral`,
`e` should be the string value, and in `#<T[]>(...e)`, an array of strings; a
string that is not a valid name throws `InvalidTerminal` when the code runs.
You can also nest `#<T>{ ... }` expressions through holes. If an inserted node
does not fit its position, the type checker reports an error.

```ts
export abstract class Imports extends Tsa {
  pick(names: readonly string[], path: string) {
    return #<Statement>{
      import { #(...names.map((name) => #<ImportSpecifier>{ #<IdentifierName>(name) })) } from #<StringLiteral>(path);
    };
  }
}
```

Specify `<T>` when the node type is ambiguous, as when a string could be a name
or a string literal:

```ts
export abstract class Logs extends Tsa {
  log(name: string) {
    return #<Statement>{
      console.log(#<StringLiteral>(name), #<IdentifierReference>(name));
    };
  }
}
```

`print` from `@misskey-dev/tsa-oxc/parser` reads the code it prints back and
throws `UnprintableNode` when the code does not give the same tree.

A hole can carry a label, a variable that holds a symbol. `#(l: e)` inserts `e`
as `#(e)` does, and `#(l: void)` inserts an identifier whose name is the
symbol `l`, so the identifiers given the same symbol stand for the same
binding. `print` writes each symbol as a temporary name, such as `_a`, that the
printed code does not otherwise use. In a pattern, `#(l: void)` matches the
identifiers whose name is the symbol `l`. The label is how
`@declare(#{ ... })` refers to the hole.

### Matching

A match expression has the form `subject #= #<T>{ ... }` and succeeds when
`subject` is a `T` with the shape described inside the braces. Within the
pattern, `#(const x)` and `#(let x)` match any node and bind it to `x`, and
`#(void)` matches any node without binding it. A hole with a value compares
names and string literals: `#<IdentifierReference>(name)` matches an identifier
whose name is the string `name`.

For list patterns, `#(...const xs)` at the end captures all remaining elements
in `xs`; `#(...)` at the end matches the remaining elements without capturing
them. To restrict a match to a particular node type, write the type on the
hole, as in `#<T>(const x)`, `#<T>(void)`, or `#<T>(...)`. For names and string
literals, such as `#<IdentifierName>(const name)`, matching binds the string
that the node holds as its name or value, the same string that the hole takes
when it builds the node.

Parentheses in a pattern follow the trees that the connection reads. oxc keeps
parentheses as `ParenthesizedExpression` nodes, so with `@oxc`,
`(#(const a) + #(const b)) * c` matches where the tree has those parentheses
and no others. `@oxc({ preserveParens: false })` connects a class to trees
read without them, such as the trees that Rolldown parses, and the parentheses
of a pattern then only group it. Quotes build parentheses in the same way, and
`parse` from `@misskey-dev/tsa-oxc/parser` takes the same option.

A failed match evaluates to `false` without throwing an error. A match that
binds names is used as an `if` condition, either on its own or combined with
`&&`, and the names are available in the rest of the condition and in the `if`
body.

```ts
import { type Node, Tsa } from "@misskey-dev/tsa-runtime";

export abstract class Modernize extends Tsa {
  includes(node: Node) {
    if (node #= #<Expression>{ #(const list).indexOf(#(const item)) !== -1 }) {
      return #<Expression>{ #(list).includes(#(item)) };
    }
    return node;
  }

  callsWith(node: Node, name: string) {
    return node #= #<Expression>{ #<IdentifierReference>(name)(#(void), #(...)) };
  }
}
```

### Declarations

`@declare(#{ ... })` on a member or a class, with `declare` imported from
`@misskey-dev/tsa-runtime`, gives the quotes within it declarations to be
checked against. The braces hold statements, a position that decides the node
type, so the quote is written as `#{ ... }` without `<T>`. The declarations
take part in type checking only, and translated code leaves the decorator out.
A hole in them stands for a module name, or with `#(l: void)`, for the holes
labeled `l`: `let #(l: void): Point;` declares them as `Point`. Within the
quotes, the type checker checks the statements that use these declarations,
directly or through variables initialized from them. A name that neither the
quote nor the declarations declare refers to the globals of the project, such
as `Record`, and a name that the project does not declare either is left
unchecked.

```ts
import { Tsa, declare } from "@misskey-dev/tsa-runtime";

export abstract class Aliases extends Tsa {
  @declare(#{
    declare module #<StringLiteral>(path) {
      interface components {
        schemas: Record<string, unknown>;
      }
    }
  })
  schemas(path: string, names: readonly string[]) {
    return #<Statement[]>{
      import type { components } from #<StringLiteral>(path);
      #(...names.map((name) => #<Statement>{
        export type #<BindingIdentifier>(name) = components["schemas"][#<StringLiteral>(name)];
      }))
    };
  }
}
```

## Transforming Code

The oxc connection gives a connected class `this.walk(tree, visit)`. `walk` calls
`visit` on each node from the root down. Returning a node replaces the node,
returning an array of nodes replaces it with those nodes in its list, and
returning `undefined` keeps it and goes on to its children. `walk` returns a
new tree, and the parts of the tree that `visit` leaves alone stay the same
objects. A match within `walk` also looks at where the node stands:
`#<Expression>{ x }` matches the `x` of `x + 1` and leaves the one in
`export { x }`.

```ts
import { oxc } from "@misskey-dev/tsa-oxc";
import { edits, parse } from "@misskey-dev/tsa-oxc/parser";
import { type Program, Tsa } from "@misskey-dev/tsa-runtime";

export abstract class PreferIncludes extends Tsa {
  rewrite(ast: Program) {
    return this.walk(ast, (node) => {
      if (node #= #<Expression>{ #(const list).indexOf(#(const item)) !== -1 }) {
        return #<Expression>{ #(list).includes(#(item)) };
      }
      return undefined;
    });
  }
}

@oxc
export class Oxc extends PreferIncludes {}

const text = "if (names.indexOf(name) !== -1) greet(name);";
const { program } = parse(text);
export const changes = edits(text, program, new Oxc().rewrite(program), parse);
```

`@misskey-dev/tsa-oxc/parser` parses source text into a tree with `parse`, prints a
tree as code with `print`, and computes with `edits` the text edits that turn
the source into a rewritten tree, leaving the rest of the source as written.

## License

Licensed under either of

- Apache License, Version 2.0 ([LICENSE-APACHE](LICENSE-APACHE) or
  <http://www.apache.org/licenses/LICENSE-2.0>)
- MIT License ([LICENSE-MIT](LICENSE-MIT) or
  <http://opensource.org/licenses/MIT>)

at your option.

## Contribution

Unless you explicitly state otherwise, any contribution intentionally submitted
for inclusion in the work by you, as defined in the Apache-2.0 license, shall
be dual licensed as above, without any additional terms or conditions.
