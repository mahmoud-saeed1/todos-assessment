import { z } from "zod";
import { TASK_COLUMNS } from "@/types/task.types";

/*~~~~~~~~$ Task Form Schema $~~~~~~~~*/
export const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title needs at least 3 letters")
    .max(80, "Title can be up to 80 letters"),
  description: z
    .string()
    .trim()
    .min(5, "Description needs at least 5 letters")
    .max(250, "Description can be up to 250 letters"),
  column: z.enum(TASK_COLUMNS),
});
