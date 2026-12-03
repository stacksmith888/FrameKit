import { zColor } from "@remotion/zod-types";
import { z } from "zod";

export const usersMapSchema = z
  .object({
    theme: z.enum(["light", "dark", "midnight", "sunset", "mono"]),
    accent: zColor().optional(),
    app: z.string().min(1).max(30),
    title: z.string().min(1).max(50),
    /** Always on screen: invented numbers must say so. */
    dataNote: z.string().min(1).max(60),
    /** The cities, in the order the pins drop. The first is home: routes run from it. */
    cities: z
      .array(
        z.object({
          name: z.string().min(1).max(24),
          lat: z.number().min(-90).max(90),
          lng: z.number().min(-180).max(180),
          users: z.number().int().min(0),
        }),
      )
      .min(2)
      .max(16),
    /** Draw a line from the first city to each of these, by position in `cities` from 0. */
    routesTo: z.array(z.number().int().min(1)).max(15),
  })
  .superRefine((p, ctx) => {
    p.routesTo.forEach((to, i) => {
      if (to >= p.cities.length) {
        ctx.addIssue({
          code: "custom",
          path: ["routesTo", i],
          message: `there is no city ${to}: cities run from 0 to ${p.cities.length - 1}`,
        });
      }
    });
  });

export type UsersMapProps = z.infer<typeof usersMapSchema>;

export const SECONDS = 15;

export const totalUsers = (p: Pick<UsersMapProps, "cities">) =>
  p.cities.reduce((sum, c) => sum + c.users, 0);

export const topCity = (p: Pick<UsersMapProps, "cities">) =>
  [...p.cities].sort((a, b) => b.users - a.users)[0]!;
