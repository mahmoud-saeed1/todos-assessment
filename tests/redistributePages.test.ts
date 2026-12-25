import { describe, expect, it } from "vitest";
import { redistributePages } from "@/handlers/task.handlers";
import type { ITask, ITaskPageResponse } from "@/interfaces/task.interface";

const task = (id: string): ITask => ({ id, title: id, description: "", column: "done", order: 1000 });
const page = (ids: string[], totalCount: number, number = 1): ITaskPageResponse => ({
  items: ids.map(task), page: number, limit: 2, totalCount, nextPage: null,
});
const ids = (pages: ITaskPageResponse[]) => pages.map((item) => item.items.map((entry) => entry.id));

describe("redistributePages", () => {
  it("shows a task moved into an empty column at once", () => {
    const pages = redistributePages([page([], 0)], [task("x")]);
    expect(ids(pages)).toEqual([["x"]]);
    expect(pages[0].totalCount).toBe(1);
  });

  it("keeps every task when one is added after the last loaded page", () => {
    const pages = redistributePages([page(["a", "b"], 3), page(["c"], 3, 2)], ["a", "b", "c", "x"].map(task));
    expect(ids(pages)).toEqual([["a", "b"], ["c", "x"]]);
    expect(pages[1].totalCount).toBe(4);
  });

  it("shrinks the last page when a task leaves the column", () => {
    const pages = redistributePages([page(["a", "b"], 5), page(["c", "d"], 5, 2)], ["b", "c", "d"].map(task));
    expect(ids(pages)).toEqual([["b", "c"], ["d"]]);
    expect(pages[0].totalCount).toBe(4);
  });
});
