import { z } from "zod";
import { BadRequestException, NotFoundException } from "@nestjs/common";
import { uuid } from "../modules/shopping/compare";
export const paging = {
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: uuid.optional(),
};
export function page<T extends { id: string }>(
  rows: T[],
  q: { limit: number; cursor?: string },
) {
  const start = q.cursor ? rows.findIndex((x) => x.id === q.cursor) + 1 : 0;
  if (q.cursor && !start) throw new BadRequestException();
  const data = rows.slice(start, start + q.limit);
  return {
    data,
    meta: {
      limit: q.limit,
      nextCursor: start + q.limit < rows.length ? data.at(-1)?.id : null,
    },
  };
}
export function found<T>(row: T | null) {
  if (!row) throw new NotFoundException();
  return row;
}
