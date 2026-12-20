# @misskey-dev/tsa-loader

Loads `.tsa` files on Node.js, in Vite and Rolldown, and in esbuild, by
translating them into TypeScript. Translated code imports the packages of the
connections it derives, such as `@misskey-dev/tsa-oxc`, and the node types of
`@misskey-dev/tsa-runtime`, so add them to your dependencies.

```sh
node --import @misskey-dev/tsa-loader/node main.ts
```

```ts
import { tsa } from "@misskey-dev/tsa-loader/vite";

export default { plugins: [tsa()] };
```

```ts
import { build } from "esbuild";
import { tsa } from "@misskey-dev/tsa-loader/esbuild";

await build({ bundle: true, entryPoints: ["main.ts"], plugins: [tsa()] });
```
