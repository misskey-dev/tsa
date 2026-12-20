# @misskey-dev/tsa-content-mapper

A content mapper that lets TypeScript 7 check `.tsa` files.

```json
{
  "include": ["src"],
  "contentMappers": [{ "package": "@misskey-dev/tsa-content-mapper" }]
}
```

TypeScript starts the content mapper when you pass `--runExternalCode`. The
content mapper translates each file in a sandbox where the platform has one, and
under the permissions of Node.js elsewhere.
