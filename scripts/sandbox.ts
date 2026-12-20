import { tasks } from "./sandbox/tasks.ts";

const [, , name, ...args] = process.argv;
const task = tasks.get(name!);
if (task === undefined) {
  throw new Error(name);
}
process.exitCode = await task(args);
