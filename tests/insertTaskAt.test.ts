import { describe, expect, it } from "vitest";
import { insertTaskAt, sortTasksByOrder } from "@/handlers/task.handlers";
import type { ITask } from "@/interfaces/task.interface";

const task = (id: string, order: number): ITask => ({
  id, title: id, description: "", column: "backlog", order,
});

// The board sorts by order when it draws, so the new order must survive a sort.
const idsAfterSort = (tasks: ITask[]) => sortTasksByOrder(tasks).map((item) => item.id);

describe("insertTaskAt", () => {
  const items = [task("a", 1000), task("b", 2000), task("c", 3000)];

  it("moves a task down inside its column", () => {
    expect(idsAfterSort(insertTaskAt(items, items[0], 2))).toEqual(["b", "a", "c"]);
    expect(idsAfterSort(insertTaskAt(items, items[0], 3))).toEqual(["b", "c", "a"]);
  });

  it("moves a task up inside its column", () => {
    expect(idsAfterSort(insertTaskAt(items, items[2], 0))).toEqual(["c", "a", "b"]);
    expect(idsAfterSort(insertTaskAt(items, items[2], 1))).toEqual(["a", "c", "b"]);
  });

  it("leaves the order alone when a task is dropped where it was", () => {
    expect(idsAfterSort(insertTaskAt(items, items[1], 1))).toEqual(["a", "b", "c"]);
    expect(idsAfterSort(insertTaskAt(items, items[1], 2))).toEqual(["a", "b", "c"]);
  });

  it("adds a task from another column, also into an empty one", () => {
    expect(idsAfterSort(insertTaskAt(items, task("x", 9000), 1))).toEqual(["a", "x", "b", "c"]);
    expect(insertTaskAt([], task("x", 9000), 0)[0].order).toBe(1000);
  });
});
