# @misskey-dev/tsa-oxc

The connection that `@oxc` gives a class, whose nodes are the AST that oxc
produces and `@misskey-dev/tsa-runtime` describes. Connected classes walk and
rewrite trees with it. Its `./parser` entry also parses source text into the
tree, prints trees as code, and computes the text edits that turn the source
into a rewritten tree.
