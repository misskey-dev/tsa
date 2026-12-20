import type { Node } from "@misskey-dev/tsa-runtime";
import { Rule } from "./rule.tsa";

export class Sub extends Rule {
  tag(node: Node): "x" {
    return node ? "x" : "x";
  }
}
