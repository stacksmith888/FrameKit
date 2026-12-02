// The timing every component spec carries. Only zod: importable without Remotion
// (`@framekit/kit/schemas/timing`).
import { z } from "zod";

/** Animation length and start delay in seconds; adapters turn them into ms or frames. */
export const timingSchema = z.object({
  duration: z.number().min(0.2).max(10),
  delay: z.number().min(0).max(5),
});
export type Timing = z.infer<typeof timingSchema>;
