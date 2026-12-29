import { z } from "zod";
import { BadRequestException, NotFoundException } from "@nestjs/common";
import { uuid } from "../modules/shopping/compare";
export const paging = {
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: uuid.optional(),
};
type Window = { limit: number; cursor?: string };
// Include the anchor itself so an out-of-scope cursor cannot silently restart the list.
export const windowArgs = (q: Window) => ({
  ...(q.cursor ? { cursor: { id: q.cursor } } : {}),
  take: q.limit + (q.cursor ? 2 : 1),
});
export function page<T extends { id: string }>(rows: T[], q: Window) {
  if (q.cursor && rows[0]?.id !== q.cursor) throw new BadRequestException();
  const start = q.cursor ? 1 : 0;
  const data = rows.slice(start, start + q.limit);
  return {
    data,
    meta: {
      limit: q.limit,
      nextCursor: rows.length > start + q.limit ? data.at(-1)?.id : null,
    },
  };
}
export function found<T>(row: T | null) {
  if (!row) throw new NotFoundException();
  return row;
}
