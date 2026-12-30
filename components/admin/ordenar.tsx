"use client";

import { useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import { Boton } from "@/components/admin/piezas";

interface Item {
  id: string;
  titulo: string;
}

const claseFlecha =
  "flex min-h-12 items-center gap-1.5 rounded-xl bg-[var(--p-carta2)] px-3.5 text-base font-bold shadow-[inset_0_0_0_2px_var(--p-linea)] disabled:opacity-35";

function Fila({
  item,
  posicion,
  total,
  onMover,
}: {
  item: Item;
  posicion: number;
  total: number;
  onMover: (a: number) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id });

  return (
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 10 : undefined,
        opacity: isDragging ? 0.75 : 1,
      }}
      className="p-carta relative flex flex-wrap items-center gap-3 !rounded-[22px] p-3"
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Arrastrar ${item.titulo}`}
        className="flex h-12 w-10 shrink-0 cursor-grab touch-none items-center justify-center rounded-xl text-[var(--p-suave)] active:cursor-grabbing"
      >
        <GripVertical className="h-6 w-6" aria-hidden />
      </button>
      <span className="min-w-0 flex-1 basis-40 font-bold leading-snug [overflow-wrap:anywhere]">
        {posicion + 1}. {item.titulo}
      </span>
      <span className="flex gap-2">
        <button
          type="button"
          className={claseFlecha}
          disabled={posicion === 0}
          onClick={() => onMover(posicion - 1)}
          aria-label={`Subir ${item.titulo}`}
        >
          <ArrowUp className="h-5 w-5" aria-hidden /> Subir
        </button>
        <button
          type="button"
          className={claseFlecha}
          disabled={posicion === total - 1}
          onClick={() => onMover(posicion + 1)}
          aria-label={`Bajar ${item.titulo}`}
        >
          <ArrowDown className="h-5 w-5" aria-hidden /> Bajar
        </button>
      </span>
    </li>
  );
}

function Lista({
  items,
  onCambio,
}: {
  items: Item[];
  onCambio: (items: Item[]) => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function alSoltar({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const de = items.findIndex((i) => i.id === active.id);
    const a = items.findIndex((i) => i.id === over.id);
    if (de >= 0 && a >= 0) onCambio(arrayMove(items, de, a));
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={alSoltar}
    >
      <SortableContext
        items={items.map((i) => i.id)}
        strategy={verticalListSortingStrategy}
      >
        <ol className="space-y-3">
          {items.map((item, i) => (
            <Fila
              key={item.id}
              item={item}
              posicion={i}
              total={items.length}
              onMover={(a) => onCambio(arrayMove(items, i, a))}
            />
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  );
}

/**
 * Cambiar el orden es un modo aparte, con su boton de guardar. Antes bastaba
 * arrastrar una tarjeta para reordenar lo que ven los alumnos, y eso pasaba
 * tambien sin querer.
 */
export function Ordenar({
  grupos,
  onGuardar,
  onCancelar,
  onTocado,
}: {
  grupos: { titulo?: string; items: Item[] }[];
  /** Todos los ids en su nuevo orden. */
  onGuardar: (ids: string[]) => Promise<void>;
  onCancelar: () => void;
  onTocado: () => void;
}) {
  const [listas, setListas] = useState(grupos);
  const [guardando, setGuardando] = useState(false);

  return (
    <section className="p-vidrio rounded-[30px] p-5 sm:p-6">
      <h2 className="text-2xl font-extrabold">Cambiar el orden</h2>
      <p className="mt-1 text-[var(--p-suave)]">
        Use los botones Subir y Bajar, o arrastre desde los puntitos. Los
        alumnos lo verán en este orden cuando guarde.
      </p>
      {listas.map((g, i) => (
        <div key={g.titulo ?? i} className="mt-5">
          {g.titulo && (
            <h3 className="mb-3 text-xl font-extrabold">{g.titulo}</h3>
          )}
          <Lista
            items={g.items}
            onCambio={(items) => {
              onTocado();
              setListas(listas.map((x, j) => (j === i ? { ...x, items } : x)));
            }}
          />
        </div>
      ))}
      <div className="mt-6 flex flex-wrap gap-3">
        <Boton
          disabled={guardando}
          onClick={async () => {
            setGuardando(true);
            await onGuardar(listas.flatMap((g) => g.items.map((x) => x.id)));
            setGuardando(false);
          }}
        >
          {guardando ? "Guardando…" : "Guardar este orden"}
        </Boton>
        <Boton tipo="suave" onClick={onCancelar} disabled={guardando}>
          Dejar como estaba
        </Boton>
      </div>
    </section>
  );
}
