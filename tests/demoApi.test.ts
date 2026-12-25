import { describe, expect, it } from "vitest";
import { buildTaskQueryParams } from "@/handlers/task.handlers";
import type { ITaskApiRecord, ITaskJsonServerPageResponse } from "@/interfaces/task.interface";
import { handleDemoRequest } from "@/lib/demoApi";

const task = (id: string, column: ITaskApiRecord["column"], order: number, title = `Task ${id}`): ITaskApiRecord => ({
  id, title, description: `Details ${id}`, column, order,
});

const list = (tasks: ITaskApiRecord[], query: Parameters<typeof buildTaskQueryParams>[0]) =>
  handleDemoRequest(tasks, { method: "get", url: "/tasks", params: buildTaskQueryParams(query) })
    .data as ITaskJsonServerPageResponse;

describe("demo API", () => {
  const tasks = [
    task("1", "backlog", 3000),
    task("2", "backlog", 1000, "Fix webhook retry"),
    task("3", "done", 1000),
    task("4", "backlog", 2000),
  ];

  it("lists one column in order, page by page", () => {
    const first = list(tasks, { column: "backlog", searchTerm: "", page: 1, limit: 2 });
    expect(first.data.map((item) => item.id)).toEqual(["2", "4"]);
    expect([first.items, first.next]).toEqual([3, 2]);

    const second = list(tasks, { column: "backlog", searchTerm: "", page: 2, limit: 2 });
    expect(second.data.map((item) => item.id)).toEqual(["1"]);
    expect(second.next).toBeNull();
  });

  it("searches title and details inside one column, ignoring case", () => {
    const query = { column: "backlog", page: 1, limit: 6 } as const;
    expect(list(tasks, { ...query, searchTerm: "WEBHOOK" }).data.map((item) => item.id)).toEqual(["2"]);
    expect(list(tasks, { ...query, searchTerm: "details 4" }).data.map((item) => item.id)).toEqual(["4"]);
    expect(list(tasks, { ...query, searchTerm: "Task 3" }).items).toBe(0);
  });

  it("creates, moves and deletes a task without touching the others", () => {
    const body = { title: "New", description: "", column: "review", order: 1000 };
    const created = handleDemoRequest(tasks, { method: "post", url: "/tasks", body }, () => "9");
    expect(created.status).toBe(201);
    expect(created.tasks).toHaveLength(5);

    const moved = handleDemoRequest(created.tasks, { method: "patch", url: "/tasks/9", body: { column: "done" } });
    expect(moved.data).toMatchObject({ id: "9", title: "New", column: "done" });

    const removed = handleDemoRequest(moved.tasks, { method: "delete", url: "/tasks/9" });
    expect(removed.tasks).toEqual(tasks);
  });

  it("answers 404 for a task that does not exist", () => {
    expect(handleDemoRequest(tasks, { method: "patch", url: "/tasks/404", body: {} }).status).toBe(404);
  });
});
