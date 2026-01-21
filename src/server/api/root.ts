import { authRouter } from "~/server/api/routers/auth";
import { userRouter } from "~/server/api/routers/user";
import { productRouter } from "~/server/api/routers/product";
import { pocRouter } from "~/server/api/routers/poc";
import { salesRouter } from "~/server/api/routers/sales";
import { marketingRouter } from "~/server/api/routers/marketing";
import { channelRouter } from "~/server/api/routers/channel";
import { keyAccountRouter } from "~/server/api/routers/keyAccount";
import { trainingRouter } from "~/server/api/routers/training";
import { challengeRouter } from "~/server/api/routers/challenge";
import { cpmRouter } from "~/server/api/routers/cpm";
import { reportsRouter } from "~/server/api/routers/reports";
import { createCallerFactory, createTRPCRouter } from "~/server/api/trpc";

/**
 * This is the primary router for your server.
 *
 * All routers added in /api/routers should be manually added here.
 */
export const appRouter = createTRPCRouter({
  auth: authRouter,
  user: userRouter,
  product: productRouter,
  poc: pocRouter,
  sales: salesRouter,
  marketing: marketingRouter,
  channel: channelRouter,
  keyAccount: keyAccountRouter,
  training: trainingRouter,
  challenge: challengeRouter,
  cpm: cpmRouter,
  reports: reportsRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;

/**
 * Create a server-side caller for the tRPC API.
 * @example
 * const trpc = createCaller(createContext);
 * const res = await trpc.post.all();
 *       ^? Post[]
 */
export const createCaller = createCallerFactory(appRouter);
