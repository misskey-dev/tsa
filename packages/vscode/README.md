# tsa for Visual Studio Code

Language support for `.tsa` files, TypeScript with the syntax of tsa.

- Highlights `.tsa` files, including `#<T>{ ... }`, holes, and `#=`.
- Lets TypeScript 7 check `.tsa` files as you type.
- Formats `.tsa` files with the tsa Prettier plugin.
- Finds and replaces TypeScript code by its form in the Structural Search view.

## Requirements

[TypeScript 7](https://marketplace.visualstudio.com/items?itemName=TypeScriptTeam.native-preview)
is installed together with this extension. When the installed version cannot
check `.tsa` files, the extension shows a warning.

For type checking, add the tsa content mapper to `tsconfig.json`:

```json
{
  "include": ["src"],
  "contentMappers": [{ "package": "@misskey-dev/tsa-content-mapper" }]
}
```

For formatting, install `@misskey-dev/tsa-prettier-plugin` in your project. The
extension formats each file with the plugin and the Prettier configuration that
the file's location resolves, as the Prettier CLI does.

## Structural Search

The Structural Search view takes what you would write inside `#{ ... }`, and
finds the code in the workspace that has that form where it stands. `x` finds
the identifier `x` wherever it stands, and `foo(#(const a));`, with its
semicolon, finds statements. In the search field, `#(const a)` matches any node,
and in the replace field, `#(a)` inserts the node that it matched:

```
#(const list).indexOf(#(const item)) !== -1
```

```
#(list).includes(#(item))
```

Where one hit contains another, the view finds and replaces the outer one. A hit
where the replacement does not fit has no replacement.

Of the files on disk that the Search view of VS Code searches, the view searches
the JavaScript and TypeScript files, and the scripts of the Vue, Svelte, and
Astro files where oxlint finds them. It reads each the way oxc reads a file of
its extension, and reads the field with JSX for the files that oxc reads with
JSX.
