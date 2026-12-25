import {
  AxiosError,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import seed from "@/db.json";
import type {
  ITaskApiRecord,
  ITaskJsonServerPageResponse,
  ITaskPayload,
} from "@/interfaces/task.interface";

/*~~~~~~~~$ Demo API $~~~~~~~~*/
// Answers the same requests as json-server, but keeps the tasks in the
// visitor's browser. The deployed demo uses it, so it needs no backend.

const STORAGE_KEY = "kanban-demo-tasks";

export interface IDemoRequest {
  method: string;
  url: string;
  params?: Record<string, string | number | undefined>;
  body?: unknown;
}

export interface IDemoResult {
  status: number;
  data: unknown;
  tasks: ITaskApiRecord[];
}

/*~~~~~~~~$ Pure Request Handler $~~~~~~~~*/
export function handleDemoRequest(
  tasks: ITaskApiRecord[],
  request: IDemoRequest,
  createId: () => string = () => crypto.randomUUID(),
): IDemoResult {
  const taskId = request.url.match(/^\/tasks\/([^/]+)$/)?.[1];

  if (request.method === "get" && request.url === "/tasks") {
    return { status: 200, data: listTasks(tasks, request.params ?? {}), tasks };
  }

  if (request.method === "post" && request.url === "/tasks") {
    const task = { ...(request.body as ITaskPayload), id: createId() };
    return { status: 201, data: task, tasks: [...tasks, task] };
  }

  const task = tasks.find((item) => String(item.id) === taskId);

  if (!task) {
    return { status: 404, data: { message: "Task not found" }, tasks };
  }

  if (request.method === "patch") {
    const updated = {
      ...task,
      ...(request.body as Partial<ITaskPayload>),
      id: task.id,
    };
    return {
      status: 200,
      data: updated,
      tasks: tasks.map((item) => (item === task ? updated : item)),
    };
  }

  if (request.method === "delete") {
    return { status: 200, data: task, tasks: tasks.filter((item) => item !== task) };
  }

  return { status: 405, data: { message: "Method not allowed" }, tasks };
}

function listTasks(
  tasks: ITaskApiRecord[],
  params: NonNullable<IDemoRequest["params"]>,
): ITaskJsonServerPageResponse {
  const where = params._where ? JSON.parse(String(params._where)) : null;
  const column = where ? where.column.eq : params.column;
  const term = where
    ? String(where.or[0].title.contains).toLowerCase()
    : "";

  const matches = tasks
    .filter((task) => !column || task.column === column)
    .filter(
      (task) =>
        !term ||
        task.title.toLowerCase().includes(term) ||
        task.description.toLowerCase().includes(term),
    )
    .sort((first, second) => (first.order ?? 0) - (second.order ?? 0));

  const page = Number(params._page ?? 1);
  const perPage = Number(params._per_page ?? 10);
  const pages = Math.max(1, Math.ceil(matches.length / perPage));

  return {
    first: 1,
    prev: page > 1 ? page - 1 : null,
    next: page < pages ? page + 1 : null,
    last: pages,
    pages,
    items: matches.length,
    data: matches.slice((page - 1) * perPage, page * perPage),
  };
}

/*~~~~~~~~$ Browser Storage $~~~~~~~~*/
function readTasks(): ITaskApiRecord[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved) as ITaskApiRecord[];
    }
  } catch {
    // Storage is blocked or holds broken data: start from the sample tasks.
  }

  return seed.tasks as ITaskApiRecord[];
}

function writeTasks(tasks: ITaskApiRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Storage is blocked: the change is lost, but the board keeps working.
  }
}

/*~~~~~~~~$ Axios Adapter $~~~~~~~~*/
export const demoAdapter: AxiosAdapter = async (
  config: InternalAxiosRequestConfig,
) => {
  const result = handleDemoRequest(readTasks(), {
    method: (config.method ?? "get").toLowerCase(),
    url: config.url ?? "",
    params: config.params,
    body:
      typeof config.data === "string" ? JSON.parse(config.data) : config.data,
  });

  const response: AxiosResponse = {
    data: result.data,
    status: result.status,
    statusText: "",
    headers: {},
    config,
  };

  if (result.status >= 400) {
    throw new AxiosError(
      `Request failed with status code ${result.status}`,
      AxiosError.ERR_BAD_REQUEST,
      config,
      null,
      response,
    );
  }

  writeTasks(result.tasks);
  return response;
};
