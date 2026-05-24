import { DishwareStatus } from "@/generated/prisma";

/** Prisma `where` fragment: only non-deleted inventory items. */
export const activeDishwareWhere = { status: DishwareStatus.active } as const;

export function isActiveDishware(status: DishwareStatus): boolean {
  return status === DishwareStatus.active;
}
