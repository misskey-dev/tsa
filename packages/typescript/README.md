# @misskey-dev/tsa-typescript

The connection that `@typescript` gives a class, whose nodes are the AST of the
`typescript` compiler API. Connected classes build, match, walk, and rewrite
`ts.Node` trees with it, and print them with the printer of `typescript`. A
quote that builds a node the compiler API has no form for throws
`UnrepresentableNode`.
