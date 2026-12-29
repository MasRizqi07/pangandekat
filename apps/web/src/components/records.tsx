import { useEffect, useState, type ReactNode } from "react";
import { readPage } from "../lib/api";

type Props<T> = {
  path: string;
  empty: string;
  children: (row: T) => ReactNode;
};

export function Records<T extends { id: string }>({
  path,
  empty,
  children,
}: Props<T>) {
  const [rows, setRows] = useState<T[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [cursor, setCursor] = useState<string>();
  const [retry, setRetry] = useState(0);
  const [state, setState] = useState<"loading" | "error" | "ready">("loading");
  useEffect(() => {
    let live = true;
    readPage<T>(path, cursor)
      .then(({ data, meta }) => {
        if (!live) return;
        setRows((old) => (cursor ? [...old, ...data] : data));
        setNext(meta.nextCursor);
        setState("ready");
      })
      .catch(() => {
        if (live) setState("error");
      });
    return () => {
      live = false;
    };
  }, [path, cursor, retry]);
  return (
    <>
      {rows.map(children)}
      {state === "loading" ? (
        <p role="status">Memuat catatan…</p>
      ) : state === "error" ? (
        <div role="alert">
          Catatan belum dapat dimuat.{" "}
          <button
            onClick={() => {
              setState("loading");
              setRetry((n) => n + 1);
            }}
          >
            Coba lagi
          </button>
        </div>
      ) : !rows.length ? (
        <p>{empty}</p>
      ) : next ? (
        <button
          className="light"
          onClick={() => {
            setState("loading");
            setCursor(next);
          }}
        >
          Muat catatan berikutnya
        </button>
      ) : null}
    </>
  );
}
