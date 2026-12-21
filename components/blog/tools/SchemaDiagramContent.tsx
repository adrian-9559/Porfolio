"use client";
import { useMemo, useRef, useState } from "react";

// ── Modelo ────────────────────────────────────────────────────────────────────
interface Column {
  id: string;
  name: string;
  type: string;
  pk: boolean;
  nullable: boolean;
  fkTableId?: string;
  fkColumnId?: string;
}

interface Table {
  id: string;
  name: string;
  color: string;
  columns: Column[];
}

interface Pos {
  x: number;
  y: number;
}

const COLORS = [
  "#7c3aed",
  "#2563eb",
  "#059669",
  "#d97706",
  "#dc2626",
  "#0891b2",
  "#db2777",
  "#4f46e5",
];
const NODE_W = 224;
const HEADER_H = 40;
const ROW_H = 30;
const TYPES = [
  "uuid",
  "serial",
  "int",
  "bigint",
  "smallint",
  "text",
  "varchar(255)",
  "boolean",
  "timestamptz",
  "date",
  "numeric(12,2)",
  "jsonb",
  "bytea",
];

function uid(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2, 10);
}

function col(name: string, type: string, extra: Partial<Column> = {}): Column {
  return { id: uid(), name, type, pk: false, nullable: true, ...extra };
}

function exampleSchema(): { tables: Table[]; positions: Record<string, Pos> } {
  const usersId = col("id", "uuid", { pk: true, nullable: false });
  const postsId = col("id", "uuid", { pk: true, nullable: false });
  const users: Table = {
    id: uid(),
    name: "users",
    color: COLORS[0],
    columns: [
      usersId,
      col("name", "text", { nullable: false }),
      col("email", "text", { nullable: false }),
      col("created_at", "timestamptz"),
    ],
  };
  const posts: Table = {
    id: uid(),
    name: "posts",
    color: COLORS[1],
    columns: [
      postsId,
      col("author_id", "uuid", {
        nullable: false,
        fkTableId: users.id,
        fkColumnId: usersId.id,
      }),
      col("title", "text", { nullable: false }),
      col("body", "text"),
    ],
  };
  const comments: Table = {
    id: uid(),
    name: "comments",
    color: COLORS[2],
    columns: [
      col("id", "uuid", { pk: true, nullable: false }),
      col("post_id", "uuid", {
        nullable: false,
        fkTableId: posts.id,
        fkColumnId: postsId.id,
      }),
      col("author_id", "uuid", {
        nullable: false,
        fkTableId: users.id,
        fkColumnId: usersId.id,
      }),
      col("body", "text", { nullable: false }),
    ],
  };

  return {
    tables: [users, posts, comments],
    positions: {
      [users.id]: { x: 24, y: 40 },
      [posts.id]: { x: 276, y: 40 },
      [comments.id]: { x: 276, y: 300 },
    },
  };
}

function gridPositions(tables: Table[]): Record<string, Pos> {
  const out: Record<string, Pos> = {};

  tables.forEach((table, idx) => {
    out[table.id] = {
      x: 40 + (idx % 3) * 300,
      y: 40 + Math.floor(idx / 3) * 260,
    };
  });

  return out;
}

function nodeHeight(table: Table): number {
  return HEADER_H + table.columns.length * ROW_H + 10;
}

// ── Exportaciones ─────────────────────────────────────────────────────────────
function toSql(tables: Table[]): string {
  const byId = new Map(tables.map((t) => [t.id, t]));
  const creates = tables.map((table) => {
    const lines = table.columns.map((c) => {
      const bits = [`  ${c.name} ${c.type || "text"}`];

      if (c.pk) bits.push("PRIMARY KEY");
      else if (!c.nullable) bits.push("NOT NULL");

      return bits.join(" ");
    });

    return `CREATE TABLE ${table.name || "unnamed"} (\n${lines.join(",\n")}\n);`;
  });
  const fks: string[] = [];

  tables.forEach((table) => {
    table.columns.forEach((c) => {
      if (c.fkTableId && c.fkColumnId) {
        const refTable = byId.get(c.fkTableId);
        const refCol = refTable?.columns.find((rc) => rc.id === c.fkColumnId);

        if (refTable && refCol) {
          fks.push(
            `ALTER TABLE ${table.name} ADD CONSTRAINT fk_${table.name}_${c.name} FOREIGN KEY (${c.name}) REFERENCES ${refTable.name}(${refCol.name});`,
          );
        }
      }
    });
  });

  return [...creates, ...(fks.length ? ["", ...fks] : [])].join("\n\n");
}

function toSvg(tables: Table[], positions: Record<string, Pos>): string {
  const byId = new Map(tables.map((t) => [t.id, t]));
  const maxX = Math.max(
    400,
    ...tables.map((t) => (positions[t.id]?.x ?? 0) + NODE_W + 60),
  );
  const maxY = Math.max(
    300,
    ...tables.map((t) => (positions[t.id]?.y ?? 0) + nodeHeight(t) + 60),
  );
  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${maxX}" height="${maxY}" viewBox="0 0 ${maxX} ${maxY}">`,
    `<rect width="100%" height="100%" fill="#ffffff"/>`,
  ];

  tables.forEach((table) => {
    const pos = positions[table.id] ?? { x: 40, y: 40 };

    table.columns.forEach((c, idx) => {
      if (!c.fkTableId || !c.fkColumnId) return;
      const refTable = byId.get(c.fkTableId);
      const refPos = refTable ? positions[refTable.id] : undefined;

      if (!refTable || !refPos) return;
      const refIdx = refTable.columns.findIndex((rc) => rc.id === c.fkColumnId);
      const y1 = pos.y + HEADER_H + idx * ROW_H + ROW_H / 2;
      const y2 = refPos.y + HEADER_H + Math.max(refIdx, 0) * ROW_H + ROW_H / 2;
      const right = refPos.x >= pos.x;
      const x1 = right ? pos.x + NODE_W : pos.x;
      const x2 = right ? refPos.x : refPos.x + NODE_W;

      parts.push(
        `<path d="M${x1} ${y1} C ${x1 + (right ? 60 : -60)} ${y1}, ${x2 + (right ? -60 : 60)} ${y2}, ${x2} ${y2}" fill="none" stroke="#7c3aed" stroke-width="2"/>`,
      );
    });
  });

  tables.forEach((table) => {
    const pos = positions[table.id] ?? { x: 40, y: 40 };

    parts.push(
      `<rect x="${pos.x}" y="${pos.y}" width="${NODE_W}" height="${nodeHeight(table)}" rx="10" fill="#ffffff" stroke="#d4d4d8"/>`,
      `<rect x="${pos.x}" y="${pos.y}" width="${NODE_W}" height="${HEADER_H}" rx="10" fill="${table.color}"/>`,
      `<text x="${pos.x + 14}" y="${pos.y + 26}" font-family="monospace" font-size="15" font-weight="bold" fill="#ffffff">${esc(table.name)}</text>`,
    );
    table.columns.forEach((c, idx) => {
      const y = pos.y + HEADER_H + idx * ROW_H;

      parts.push(
        `<text x="${pos.x + 14}" y="${y + 20}" font-family="monospace" font-size="13" fill="#27272a">${esc(c.pk ? "PK " : "")}${esc(c.name)} <tspan fill="#a1a1aa">${esc(c.type)}</tspan></text>`,
      );
    });
  });

  parts.push("</svg>");

  return parts.join("\n");
}

// ── Importación SQL (parser básico de CREATE TABLE) ───────────────────────────
function parseSql(sql: string): Table[] {
  const tables: Table[] = [];
  const pendingFks: {
    table: Table;
    column: Column;
    refTable: string;
    refColumn: string;
  }[] = [];
  let searchFrom = 0;

  while (true) {
    const createIdx = sql.toUpperCase().indexOf("CREATE TABLE", searchFrom);

    if (createIdx === -1) break;
    const rest = sql.slice(createIdx + "CREATE TABLE".length);
    const nameMatch = rest.match(
      /^\s+(?:IF NOT EXISTS\s+)?["`]?([\w]+)["`]?\s*\(/i,
    );

    if (!nameMatch) {
      searchFrom = createIdx + 12;
      continue;
    }
    const openIdx = createIdx + "CREATE TABLE".length + nameMatch[0].length - 1;
    let depth = 0;
    let endIdx = -1;

    for (let i = openIdx; i < sql.length; i++) {
      if (sql[i] === "(") depth++;
      else if (sql[i] === ")") {
        depth--;

        if (depth === 0) {
          endIdx = i;
          break;
        }
      }
    }
    if (endIdx === -1) break;
    const body = sql.slice(openIdx + 1, endIdx);

    searchFrom = endIdx + 1;

    // Columnas separadas por comas de nivel superior
    const parts: string[] = [];
    let current = "";
    let level = 0;

    for (const ch of body) {
      if (ch === "(") level++;
      if (ch === ")") level--;
      if (ch === "," && level === 0) {
        parts.push(current);
        current = "";
      } else {
        current += ch;
      }
    }
    if (current.trim()) parts.push(current);

    const table: Table = {
      id: uid(),
      name: nameMatch[1],
      color: COLORS[tables.length % COLORS.length],
      columns: [],
    };
    const deferredPk: string[] = [];

    for (const rawPart of parts) {
      const part = rawPart.trim();

      if (!part) continue;
      const upper = part.toUpperCase();

      if (upper.startsWith("PRIMARY KEY")) {
        const cols = part.match(/[\w]+/g)?.slice(2) ?? [];

        deferredPk.push(...cols);
        continue;
      }
      if (upper.startsWith("FOREIGN KEY") || upper.startsWith("CONSTRAINT")) {
        const fkMatch = part.match(
          /\(\s*["`]?([\w]+)["`]?\s*\)\s*REFERENCES\s+["`]?([\w]+)["`]?\s*\(\s*["`]?([\w]+)["`]?\s*\)/i,
        );

        if (fkMatch) {
          pendingFks.push({
            table,
            column: {
              id: fkMatch[1],
              name: fkMatch[1],
              type: "",
              pk: false,
              nullable: true,
            },
            refTable: fkMatch[2],
            refColumn: fkMatch[3],
          });
        }
        continue;
      }
      if (["UNIQUE", "KEY", "INDEX", "CHECK"].includes(upper.split(/\s+/)[0]))
        continue;

      const colMatch = part.match(/^["`]?([\w]+)["`]?\s+([\s\S]+)$/);

      if (!colMatch) continue;
      const [, colName, def] = colMatch;
      const defUpper = def.toUpperCase();
      const typeMatch = def.match(
        /^([\w]+(?:\s*\(\s*[\d,\s]+\s*\))?(?:\s+DOUBLE\s+PRECISION)?)/i,
      );
      const column: Column = {
        id: uid(),
        name: colName,
        type: (typeMatch?.[1] ?? "text").trim(),
        pk: /\bPRIMARY\s+KEY\b/.test(defUpper),
        nullable: !/\bNOT\s+NULL\b/.test(defUpper),
      };

      const refMatch = def.match(
        /REFERENCES\s+["`]?([\w]+)["`]?\s*\(\s*["`]?([\w]+)["`]?\s*\)/i,
      );

      if (refMatch) {
        pendingFks.push({
          table,
          column,
          refTable: refMatch[1],
          refColumn: refMatch[2],
        });
      }
      table.columns.push(column);
    }
    deferredPk.forEach((pkName) => {
      const found = table.columns.find((c) => c.name === pkName);

      if (found) found.pk = true;
    });
    tables.push(table);
  }

  // Resolver FKs por nombre una vez existen todas las tablas
  pendingFks.forEach(({ table, column, refTable, refColumn }) => {
    const target = tables.find((t) => t.name === refTable);
    const targetCol = target?.columns.find((c) => c.name === refColumn);
    const local = table.columns.find(
      (c) => c.id === column.id || c.name === column.name,
    );

    if (target && targetCol && local) {
      local.fkTableId = target.id;
      local.fkColumnId = targetCol.id;
    }
  });

  return tables;
}

function parseJsonSchema(data: unknown): Table[] {
  const raw = (data as { tables?: unknown })?.tables;

  if (!Array.isArray(raw)) throw new Error("JSON sin array «tables»");

  const tables: Table[] = raw.map((entry, idx) => {
    const t = entry as { name?: string; columns?: Record<string, unknown>[] };

    return {
      id: uid(),
      name: typeof t.name === "string" && t.name ? t.name : `tabla_${idx + 1}`,
      color: COLORS[idx % COLORS.length],
      columns: (Array.isArray(t.columns) ? t.columns : []).map((c) => ({
        id: uid(),
        name: String(c.name ?? "columna"),
        type: String(c.type ?? "text"),
        pk: Boolean(c.pk),
        nullable: c.nullable !== false,
      })),
    };
  });
  const byName = new Map(tables.map((t) => [t.name, t]));

  // FKs por nombre (fkTable/fkColumn) o por ids del export anterior
  raw.forEach((entry, idx) => {
    const t = entry as { columns?: Record<string, unknown>[] };

    (t.columns ?? []).forEach((c, colIdx) => {
      const fkTableName = typeof c.fkTable === "string" ? c.fkTable : undefined;
      const fkColName = typeof c.fkColumn === "string" ? c.fkColumn : undefined;
      const target = fkTableName ? byName.get(fkTableName) : undefined;
      const targetCol = target?.columns.find((tc) => tc.name === fkColName);

      if (target && targetCol && tables[idx].columns[colIdx]) {
        tables[idx].columns[colIdx].fkTableId = target.id;
        tables[idx].columns[colIdx].fkColumnId = targetCol.id;
      }
    });
  });

  return tables;
}

// ── Componente ────────────────────────────────────────────────────────────────
export default function SchemaDiagramContent() {
  const initial = useMemo(exampleSchema, []);
  const [tables, setTables] = useState<Table[]>(initial.tables);
  const [positions, setPositions] = useState<Record<string, Pos>>(
    initial.positions,
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<Pos>({ x: 0, y: 0 });
  const [importError, setImportError] = useState("");
  const [copied, setCopied] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const canvasRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ tableId: string; dx: number; dy: number } | null>(
    null,
  );
  const panRef = useRef<{
    sx: number;
    sy: number;
    ox: number;
    oy: number;
  } | null>(null);

  const sql = useMemo(() => toSql(tables), [tables]);
  const relationCount = useMemo(
    () =>
      tables.reduce(
        (n, t) => n + t.columns.filter((c) => c.fkTableId).length,
        0,
      ),
    [tables],
  );
  const columnCount = useMemo(
    () => tables.reduce((n, t) => n + t.columns.length, 0),
    [tables],
  );

  // ── Mutaciones del modelo ──
  const updateTable = (id: string, patch: Partial<Table>) =>
    setTables((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    );

  const updateColumn = (
    tableId: string,
    colId: string,
    patch: Partial<Column>,
  ) =>
    setTables((prev) =>
      prev.map((t) =>
        t.id === tableId
          ? {
              ...t,
              columns: t.columns.map((c) =>
                c.id === colId ? { ...c, ...patch } : c,
              ),
            }
          : t,
      ),
    );

  const removeColumn = (tableId: string, colId: string) =>
    setTables((prev) =>
      prev.map((t) =>
        t.id === tableId
          ? { ...t, columns: t.columns.filter((c) => c.id !== colId) }
          : t,
      ),
    );

  const addTable = () => {
    const table: Table = {
      id: uid(),
      name: `tabla_${tables.length + 1}`,
      color: COLORS[tables.length % COLORS.length],
      columns: [col("id", "uuid", { pk: true, nullable: false })],
    };

    setTables((prev) => [...prev, table]);
    setPositions((prev) => ({
      ...prev,
      [table.id]: {
        x: 60 + ((prev && Object.keys(prev).length * 37) % 500),
        y: 60 + (Object.keys(prev).length % 4) * 150,
      },
    }));
    setSelectedId(table.id);
  };

  const removeTable = (id: string) => {
    setTables((prev) =>
      prev
        .filter((t) => t.id !== id)
        .map((t) => ({
          ...t,
          columns: t.columns.map((c) =>
            c.fkTableId === id
              ? { ...c, fkTableId: undefined, fkColumnId: undefined }
              : c,
          ),
        })),
    );
    setPositions((prev) => {
      const next = { ...prev };

      delete next[id];

      return next;
    });
    if (selectedId === id) setSelectedId(null);
  };

  const clearAll = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000);

      return;
    }
    setTables([]);
    setPositions({});
    setSelectedId(null);
    setConfirmClear(false);
  };

  const resetExample = () => {
    const fresh = exampleSchema();

    setTables(fresh.tables);
    setPositions(fresh.positions);
    setPan({ x: 0, y: 0 });
    setZoom(1);
  };

  // ── Importar / exportar archivos ──
  const handleFile = async (file: File) => {
    setImportError("");
    try {
      const text = await file.text();
      let imported: Table[];

      if (file.name.toLowerCase().endsWith(".json")) {
        imported = parseJsonSchema(JSON.parse(text));
      } else {
        imported = parseSql(text);
      }
      if (imported.length === 0) {
        throw new Error(
          "No se encontró ningún CREATE TABLE ni un JSON válido en el archivo.",
        );
      }
      setTables(imported);
      setPositions(gridPositions(imported));
      setPan({ x: 0, y: 0 });
      setZoom(1);
      setSelectedId(imported[0]?.id ?? null);
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : "No se pudo leer el archivo.",
      );
    }
  };

  const download = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportJson = () =>
    download(
      "esquema.json",
      JSON.stringify(
        {
          tables: tables.map((t) => ({
            name: t.name,
            columns: t.columns.map((c) => {
              const refTable = c.fkTableId
                ? tables.find((x) => x.id === c.fkTableId)
                : undefined;
              const refCol = refTable?.columns.find(
                (x) => x.id === c.fkColumnId,
              );

              return {
                name: c.name,
                type: c.type,
                pk: c.pk,
                nullable: c.nullable,
                ...(refTable && refCol
                  ? { fkTable: refTable.name, fkColumn: refCol.name }
                  : {}),
              };
            }),
          })),
        },
        null,
        2,
      ),
      "application/json",
    );

  const copySql = async () => {
    await navigator.clipboard.writeText(sql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // ── Lienzo: arrastrar nodos y desplazar vista ──
  const toWorld = (e: React.PointerEvent): Pos => {
    const rect = canvasRef.current?.getBoundingClientRect();

    if (!rect) return { x: 0, y: 0 };

    return {
      x: (e.clientX - rect.left - pan.x) / zoom,
      y: (e.clientY - rect.top - pan.y) / zoom,
    };
  };

  const onNodePointerDown = (e: React.PointerEvent, tableId: string) => {
    e.stopPropagation();
    setSelectedId(tableId);
    const world = toWorld(e);
    const pos = positions[tableId] ?? { x: 40, y: 40 };

    dragRef.current = { tableId, dx: world.x - pos.x, dy: world.y - pos.y };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const onCanvasPointerDown = (e: React.PointerEvent) => {
    panRef.current = { sx: e.clientX, sy: e.clientY, ox: pan.x, oy: pan.y };
    canvasRef.current?.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (dragRef.current) {
      const world = toWorld(e);
      const { tableId, dx, dy } = dragRef.current;

      setPositions((prev) => ({
        ...prev,
        [tableId]: { x: world.x - dx, y: world.y - dy },
      }));
    } else if (panRef.current) {
      setPan({
        x: panRef.current.ox + (e.clientX - panRef.current.sx),
        y: panRef.current.oy + (e.clientY - panRef.current.sy),
      });
    }
  };

  const endPointer = () => {
    dragRef.current = null;
    panRef.current = null;
  };

  const edges = useMemo(() => {
    const byId = new Map(tables.map((t) => [t.id, t]));
    const list: {
      key: string;
      d: string;
      label: string;
      lx: number;
      ly: number;
    }[] = [];

    tables.forEach((table) => {
      const from = positions[table.id] ?? { x: 40, y: 40 };

      table.columns.forEach((c, idx) => {
        if (!c.fkTableId || !c.fkColumnId) return;
        const refTable = byId.get(c.fkTableId);
        const refColIdx =
          refTable?.columns.findIndex((rc) => rc.id === c.fkColumnId) ?? -1;

        if (!refTable || refColIdx < 0) return;
        const to = positions[refTable.id] ?? { x: 40, y: 40 };
        const y1 = from.y + HEADER_H + idx * ROW_H + ROW_H / 2;
        const y2 = to.y + HEADER_H + refColIdx * ROW_H + ROW_H / 2;
        const right = to.x >= from.x;
        const x1 = right ? from.x + NODE_W : from.x;
        const x2 = right ? to.x : to.x + NODE_W;
        const bend = 70;

        list.push({
          key: `${table.id}-${c.id}`,
          d: `M ${x1} ${y1} C ${x1 + (right ? bend : -bend)} ${y1}, ${x2 + (right ? -bend : bend)} ${y2}, ${x2} ${y2}`,
          label: `${table.name}.${c.name} → ${refTable.name}.${refTable.columns[refColIdx].name}`,
          lx: (x1 + x2) / 2,
          ly: (y1 + y2) / 2 - 6,
        });
      });
    });

    return list;
  }, [tables, positions]);

  const btnClass =
    "inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-bold text-[var(--text-primary)] transition-all hover:border-[var(--border-hover)] hover:shadow-sm";
  const inputClass =
    "rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-sm text-[var(--text-primary)] transition-colors focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/25";

  return (
    <div className="space-y-4">
      {/* Barra de acciones */}
      <div className="flex flex-wrap items-center gap-2">
        <label className={`${btnClass} cursor-pointer`}>
          <svg
            aria-hidden="true"
            className="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <path d="m17 8-5-5-5 5" />
            <path d="M12 3v12" />
          </svg>{" "}
          Importar .sql/.json
          <input
            accept=".sql,.json,text/plain"
            className="hidden"
            type="file"
            onChange={(e) => {
              const file = e.target.files?.[0];

              if (file) void handleFile(file);
              e.target.value = "";
            }}
          />
        </label>
        <button
          className={btnClass}
          type="button"
          onClick={() => download("esquema.sql", sql, "text/sql")}
        >
          <svg
            aria-hidden="true"
            className="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <path d="m7 10 5 5 5-5" />
            <path d="M12 15V3" />
          </svg>{" "}
          SQL
        </button>
        <button className={btnClass} type="button" onClick={copySql}>
          {copied ? (
            "✓ ¡Copiado!"
          ) : (
            <>
              <svg
                aria-hidden="true"
                className="h-3.5 w-3.5"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <rect height="14" rx="2" width="14" x="8" y="8" />
                <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
              </svg>{" "}
              Copiar SQL
            </>
          )}
        </button>
        <button className={btnClass} type="button" onClick={exportJson}>
          <svg
            aria-hidden="true"
            className="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <path d="m7 10 5 5 5-5" />
            <path d="M12 15V3" />
          </svg>{" "}
          JSON
        </button>
        <button
          className={btnClass}
          type="button"
          onClick={() =>
            download("diagrama.svg", toSvg(tables, positions), "image/svg+xml")
          }
        >
          <svg
            aria-hidden="true"
            className="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <path d="m7 10 5 5 5-5" />
            <path d="M12 15V3" />
          </svg>{" "}
          SVG
        </button>
        <span
          aria-hidden="true"
          className="mx-1 hidden h-6 w-px bg-[var(--border-default)] sm:block"
        />
        <button
          className={btnClass}
          type="button"
          onClick={() => setZoom((z) => Math.max(0.4, +(z - 0.15).toFixed(2)))}
        >
          −
        </button>
        <span className="min-w-12 text-center text-xs font-bold tabular-nums text-[var(--text-secondary)]">
          {Math.round(zoom * 100)}%
        </span>
        <button
          className={btnClass}
          type="button"
          onClick={() => setZoom((z) => Math.min(2, +(z + 0.15).toFixed(2)))}
        >
          +
        </button>
        <button
          className={btnClass}
          type="button"
          onClick={() => {
            setPan({ x: 0, y: 0 });
            setZoom(1);
          }}
        >
          ⌖ Recentrar
        </button>
        <button className={btnClass} type="button" onClick={resetExample}>
          ↺ Ejemplo
        </button>
        <button
          className={`${btnClass} ${confirmClear ? "!border-red-400 !bg-red-50 !text-red-600 dark:!bg-red-950/30 dark:!text-red-400" : ""}`}
          type="button"
          onClick={clearAll}
        >
          {confirmClear ? (
            "¿Borrar todo? Pulsa otra vez"
          ) : (
            <>
              <svg
                aria-hidden="true"
                className="h-3.5 w-3.5"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M3 6h18" />
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
              </svg>{" "}
              Vaciar
            </>
          )}
        </button>
        <span className="ml-auto text-xs font-medium text-[var(--text-muted)]">
          {tables.length} tablas · {columnCount} columnas · {relationCount}{" "}
          relaciones
        </span>
      </div>

      {importError && (
        <p
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-800/50 dark:bg-red-950/30 dark:text-red-400"
          role="alert"
        >
          No se pudo importar: {importError}
        </p>
      )}

      <div className="flex flex-col gap-4 lg:flex-row">
        {/* Editor escrito (izquierda en escritorio) */}
        <div className="order-2 max-h-[560px] w-full shrink-0 space-y-3 overflow-y-auto pr-1 lg:order-1 lg:w-[340px]">
          <button
            className="w-full rounded-xl border border-dashed border-[var(--border-hover)] py-3 text-sm font-bold text-[var(--accent)] transition-colors hover:bg-[var(--accent-light)]"
            type="button"
            onClick={addTable}
          >
            + Añadir tabla
          </button>

          {tables.map((table) => {
            return (
              // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- atajo visual de selección; los controles internos son accesibles por teclado
              <article
                key={table.id}
                className={`rounded-2xl border bg-[var(--bg-card)] p-3 transition-colors ${
                  selectedId === table.id
                    ? "border-[var(--accent)] shadow-sm"
                    : "border-[var(--border-default)]"
                }`}
                onClick={() => setSelectedId(table.id)}
              >
                <div className="mb-2 flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 flex-shrink-0 rounded-full"
                    style={{ background: table.color }}
                  />
                  <input
                    aria-label="Nombre de la tabla"
                    className="min-w-0 flex-1 bg-transparent font-mono text-sm font-black text-[var(--text-primary)] focus:outline-none"
                    value={table.name}
                    onChange={(e) =>
                      updateTable(table.id, { name: e.target.value })
                    }
                  />
                  <button
                    aria-label={`Borrar tabla ${table.name}`}
                    className="text-xs font-bold text-[var(--text-muted)] transition-colors hover:text-red-500"
                    type="button"
                    onClick={() => removeTable(table.id)}
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-1.5">
                  {table.columns.map((c) => (
                    <div
                      key={c.id}
                      className="space-y-1.5 rounded-lg bg-[var(--bg-surface)]/60 p-1.5"
                    >
                      <div className="flex items-center gap-1.5">
                        <input
                          aria-label="Nombre de columna"
                          className={`${inputClass} min-w-0 flex-1 font-mono`}
                          value={c.name}
                          onChange={(e) =>
                            updateColumn(table.id, c.id, {
                              name: e.target.value,
                            })
                          }
                        />
                        <input
                          aria-label="Tipo de columna"
                          className={`${inputClass} w-28 flex-shrink-0 font-mono`}
                          list="schema-types"
                          value={c.type}
                          onChange={(e) =>
                            updateColumn(table.id, c.id, {
                              type: e.target.value,
                            })
                          }
                        />
                        <button
                          aria-label={`Borrar columna ${c.name}`}
                          className="flex-shrink-0 text-xs font-bold text-[var(--text-muted)] transition-colors hover:text-red-500"
                          type="button"
                          onClick={() => removeColumn(table.id, c.id)}
                        >
                          ✕
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          aria-pressed={c.pk}
                          className={`rounded-md px-1.5 py-1 text-[10px] font-black transition-colors ${
                            c.pk
                              ? "bg-amber-400 text-amber-950"
                              : "bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          }`}
                          title="Clave primaria"
                          type="button"
                          onClick={() =>
                            updateColumn(table.id, c.id, { pk: !c.pk })
                          }
                        >
                          PK
                        </button>
                        <button
                          aria-pressed={c.nullable}
                          className={`rounded-md px-1.5 py-1 text-[10px] font-black transition-colors ${
                            c.nullable
                              ? "bg-[var(--accent-light)] text-[var(--accent)]"
                              : "bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          }`}
                          title="Permite NULL"
                          type="button"
                          onClick={() =>
                            updateColumn(table.id, c.id, {
                              nullable: !c.nullable,
                            })
                          }
                        >
                          NULL
                        </button>
                        <select
                          aria-label="Referencia (clave foránea)"
                          className={`${inputClass} min-w-0 flex-1 text-xs [color-scheme:light_dark]`}
                          value={
                            c.fkTableId && c.fkColumnId
                              ? `${c.fkTableId}::${c.fkColumnId}`
                              : ""
                          }
                          onChange={(e) => {
                            const [fkTableId, fkColumnId] =
                              e.target.value.split("::");

                            updateColumn(table.id, c.id, {
                              fkTableId: fkTableId || undefined,
                              fkColumnId: fkColumnId || undefined,
                            });
                          }}
                        >
                          <option value="">FK: —</option>
                          {tables.map((refTable) => (
                            <optgroup key={refTable.id} label={refTable.name}>
                              {refTable.columns.map((rc) => (
                                <option
                                  key={rc.id}
                                  value={`${refTable.id}::${rc.id}`}
                                >
                                  {rc.name}
                                  {rc.pk ? " (PK)" : ""}
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  className="mt-2.5 w-full rounded-lg border border-dashed border-[var(--border-default)] py-1.5 text-xs font-bold text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  type="button"
                  onClick={() =>
                    updateTable(table.id, {
                      columns: [...table.columns, col("columna", "text")],
                    })
                  }
                >
                  + Columna
                </button>
              </article>
            );
          })}

          <datalist id="schema-types">
            {TYPES.map((type) => (
              <option key={type} value={type} />
            ))}
          </datalist>

          {tables.length === 0 && (
            <p className="rounded-xl border border-dashed border-[var(--border-default)] p-4 text-center text-sm text-[var(--text-secondary)]">
              Sin tablas. Añade una con el botón de arriba o importa un archivo
              .sql/.json.
            </p>
          )}
        </div>

        {/* Lienzo del diagrama */}
        <div
          ref={canvasRef}
          aria-label="Lienzo del diagrama: arrastra las tablas para moverlas y arrastra el fondo para desplazar la vista"
          className="relative order-1 h-[480px] flex-1 cursor-grab touch-none overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] lg:order-2 lg:h-[560px] active:cursor-grabbing"
          role="application"
          onPointerDown={onCanvasPointerDown}
          onPointerLeave={endPointer}
          onPointerMove={onPointerMove}
          onPointerUp={endPointer}
        >
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(circle, var(--border-hover) 1px, transparent 1.4px)",
              backgroundSize: "22px 22px",
              backgroundPosition: `${pan.x}px ${pan.y}px`,
            }}
          />
          <div
            className="absolute left-0 top-0"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: "0 0",
              width: 2400,
              height: 1600,
            }}
          >
            <svg
              className="absolute left-0 top-0 overflow-visible"
              height="1600"
              width="2400"
            >
              <defs>
                <marker
                  id="schema-arrow"
                  markerHeight="8"
                  markerWidth="8"
                  orient="auto"
                  refX="6"
                  refY="3"
                >
                  <path d="M0,0 L6,3 L0,6 z" fill="var(--accent)" />
                </marker>
              </defs>
              {edges.map((edge) => (
                <g key={edge.key}>
                  <path
                    d={edge.d}
                    fill="none"
                    markerEnd="url(#schema-arrow)"
                    stroke="var(--accent)"
                    strokeWidth="2"
                  />
                  <text
                    fill="var(--text-secondary)"
                    fontFamily="monospace"
                    fontSize="11"
                    paintOrder="stroke"
                    stroke="var(--bg-surface)"
                    strokeWidth="4"
                    textAnchor="middle"
                    x={edge.lx}
                    y={edge.ly}
                  >
                    {edge.label}
                  </text>
                </g>
              ))}
            </svg>

            {tables.map((table) => {
              const pos = positions[table.id] ?? { x: 40, y: 40 };

              return (
                <article
                  key={table.id}
                  className={`absolute select-none overflow-hidden rounded-xl border bg-[var(--bg-card)] shadow-md ${
                    selectedId === table.id
                      ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/30"
                      : "border-[var(--border-default)]"
                  }`}
                  style={{
                    left: pos.x,
                    top: pos.y,
                    width: NODE_W,
                    cursor: "grab",
                    touchAction: "none",
                  }}
                  onPointerDown={(e) => onNodePointerDown(e, table.id)}
                >
                  <header
                    className="flex items-center gap-2 px-3 text-white"
                    style={{ background: table.color, height: HEADER_H }}
                  >
                    <span className="truncate font-mono text-sm font-black">
                      {table.name || "sin_nombre"}
                    </span>
                    <span className="ml-auto text-[10px] font-bold uppercase tracking-wider opacity-80">
                      {table.columns.length} col
                    </span>
                  </header>
                  <div>
                    {table.columns.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center gap-2 border-b border-[var(--border-default)] px-3 font-mono text-[13px] text-[var(--text-primary)] last:border-b-0"
                        style={{ height: ROW_H }}
                      >
                        <span
                          aria-hidden="true"
                          className="w-4 text-center text-[11px]"
                        >
                          {c.pk ? (
                            <span className="rounded bg-amber-400 px-1 py-0.5 text-[8px] font-black leading-none text-amber-950">
                              PK
                            </span>
                          ) : c.fkTableId ? (
                            <span className="rounded bg-[var(--accent-light)] px-1 py-0.5 text-[8px] font-black leading-none text-[var(--accent)]">
                              FK
                            </span>
                          ) : null}
                        </span>
                        <span className="truncate font-semibold">{c.name}</span>
                        <span className="ml-auto flex-shrink-0 text-[var(--text-muted)]">
                          {c.type}
                        </span>
                        {!c.nullable && !c.pk && (
                          <span className="flex-shrink-0 text-[9px] font-black text-red-500">
                            NN
                          </span>
                        )}
                      </div>
                    ))}
                    {table.columns.length === 0 && (
                      <p
                        className="px-3 py-2 text-xs italic text-[var(--text-muted)]"
                        style={{ height: ROW_H }}
                      >
                        sin columnas
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {tables.length === 0 && (
            <p className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center text-sm font-medium text-[var(--text-secondary)]">
              Lienzo vacío: añade tablas desde el editor o importa un .sql/.json
              y aparecerán aquí.
            </p>
          )}
        </div>
      </div>

      {/* SQL generado */}
      <details className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-card)]">
        <summary className="cursor-pointer px-4 py-3 text-sm font-bold text-[var(--text-primary)]">
          SQL generado ({tables.length} tablas)
        </summary>
        <pre className="max-h-72 overflow-auto border-t border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-3 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
          {sql || "-- Sin tablas todavía"}
        </pre>
      </details>

      <p className="text-xs leading-relaxed text-[var(--text-muted)]">
        Arrastra las tablas para ordenar el diagrama; arrastra el fondo para
        desplazar la vista. El selector «FK» de cada columna crea la relación
        con la columna elegida (FK). Al importar un .sql se interpretan los
        CREATE TABLE, PRIMARY KEY y REFERENCES; al exportar, las claves foráneas
        van como ALTER TABLE para que el SQL funcione independientemente del
        orden de las tablas.
      </p>
    </div>
  );
}
