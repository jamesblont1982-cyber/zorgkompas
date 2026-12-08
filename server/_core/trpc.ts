import { NOT_ADMIN_ERR_MSG, UNAUTHED_ERR_MSG } from '@shared/const';
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { TrpcContext } from "./context";
import { getPortalAccessByUserId } from "../db";
import { isPortalAdmin, resolvePortalAccess } from "../portalAccess";

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;

const requireUser = t.middleware(async opts => {
  const { ctx, next } = opts;

  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

export const protectedProcedure = t.procedure.use(requireUser);

const PORTAL_ACCESS_ERR_MSG = "Employee portal access required (10003)";
const PORTAL_ADMIN_ERR_MSG = "Employee portal administrator permission required (10004)";

async function getPortalDecision(ctx: TrpcContext) {
  if (!ctx.user) return null;
  const access =
    ctx.user.role === "admin"
      ? undefined
      : await getPortalAccessByUserId(ctx.user.id);
  return resolvePortalAccess(ctx.user, access);
}

const requirePortalUser = t.middleware(async opts => {
  const { ctx, next } = opts;
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }

  const portalAccess = await getPortalDecision(ctx);
  if (!portalAccess?.authorized) {
    throw new TRPCError({ code: "FORBIDDEN", message: PORTAL_ACCESS_ERR_MSG });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
      portalAccess,
    },
  });
});

export const portalProcedure = t.procedure.use(requirePortalUser);

const requirePortalAdmin = t.middleware(async opts => {
  const { ctx, next } = opts;
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }

  const portalAccess = await getPortalDecision(ctx);
  if (!portalAccess?.authorized || !isPortalAdmin(portalAccess)) {
    throw new TRPCError({ code: "FORBIDDEN", message: PORTAL_ADMIN_ERR_MSG });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
      portalAccess,
    },
  });
});

export const portalAdminProcedure = t.procedure.use(requirePortalAdmin);

export const adminProcedure = t.procedure.use(
  t.middleware(async opts => {
    const { ctx, next } = opts;

    if (!ctx.user || ctx.user.role !== 'admin') {
      throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }

    return next({
      ctx: {
        ...ctx,
        user: ctx.user,
      },
    });
  }),
);
