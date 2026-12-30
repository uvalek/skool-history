"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Link from "@tiptap/extension-link";
import { Markdown } from "tiptap-markdown";
import { useState } from "react";
import {
  Bold,
  Heading2,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Redo2,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { Boton } from "@/components/admin/piezas";
import { completarEnlace } from "@/lib/enlaces";
import { cn } from "@/lib/utils";

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

/** Con su nombre escrito: un icono suelto obliga a adivinar. */
function BotonBarra({
  texto,
  icono: Icono,
  activo = false,
  disabled = false,
  onClick,
}: {
  texto: string;
  icono: LucideIcon;
  activo?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={activo}
      // Sin esto el editor pierde el foco y con el la seleccion.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        "flex min-h-11 items-center gap-2 rounded-xl px-3 text-base font-bold disabled:opacity-40",
        activo
          ? "bg-[var(--p-acento)] text-white"
          : "hover:bg-[var(--p-carta2)]"
      )}
    >
      <Icono className="h-5 w-5 shrink-0" aria-hidden />
      {texto}
    </button>
  );
}

export function MarkdownEditor({
  value,
  onChange,
  placeholder,
}: MarkdownEditorProps) {
  // Nulo: cerrado. El campo va dentro de la pagina, no en una ventana aparte.
  const [enlace, setEnlace] = useState<string | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Placeholder.configure({
        placeholder: placeholder || "Escribe aquí...",
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "underline underline-offset-2",
        },
      }),
      Markdown.configure({
        html: false,
        transformPastedText: true,
        transformCopiedText: true,
      }),
    ],
    content: value || "",
    editorProps: {
      attributes: {
        class:
"focus:outline-none prose-ds",
      },
    },
    onUpdate: ({ editor }) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const md = (editor.storage as any).markdown.getMarkdown();
      onChange(md);
    },
  });

  if (!editor) return null;

  const cadena = () => editor.chain().focus();

  function ponerEnlace() {
    const url = completarEnlace(enlace ?? "");
    const c = cadena().extendMarkRange("link");
    if (!url) c.unsetLink().run();
    else if (editor!.state.selection.empty && !editor!.isActive("link"))
      // Sin texto seleccionado no habria nada que enlazar: se escribe la
      // direccion misma.
      cadena()
        .insertContent({
          type: "text",
          text: url,
          marks: [{ type: "link", attrs: { href: url } }],
        })
        .run();
    else c.setLink({ href: url }).run();
    setEnlace(null);
  }

  return (
    <div className="overflow-hidden rounded-[20px] bg-[var(--p-carta2)] shadow-[inset_0_0_0_2px_var(--p-linea)] focus-within:shadow-[inset_0_0_0_3px_var(--p-acento)]">
      <div className="flex flex-wrap gap-1 border-b-2 border-[var(--p-linea)] bg-[var(--p-pozo)] p-2">
        <BotonBarra
          texto="Negrita"
          icono={Bold}
          activo={editor.isActive("bold")}
          onClick={() => cadena().toggleBold().run()}
        />
        <BotonBarra
          texto="Cursiva"
          icono={Italic}
          activo={editor.isActive("italic")}
          onClick={() => cadena().toggleItalic().run()}
        />
        <BotonBarra
          texto="Título"
          icono={Heading2}
          activo={editor.isActive("heading")}
          onClick={() => cadena().toggleHeading({ level: 2 }).run()}
        />
        <BotonBarra
          texto="Lista"
          icono={List}
          activo={editor.isActive("bulletList")}
          onClick={() => cadena().toggleBulletList().run()}
        />
        <BotonBarra
          texto="Lista con números"
          icono={ListOrdered}
          activo={editor.isActive("orderedList")}
          onClick={() => cadena().toggleOrderedList().run()}
        />
        <BotonBarra
          texto="Enlace"
          icono={LinkIcon}
          activo={editor.isActive("link")}
          onClick={() =>
            setEnlace(
              enlace === null ? (editor.getAttributes("link").href ?? "") : null
            )
          }
        />
        <BotonBarra
          texto="Deshacer"
          icono={Undo2}
          disabled={!editor.can().undo()}
          onClick={() => cadena().undo().run()}
        />
        <BotonBarra
          texto="Rehacer"
          icono={Redo2}
          disabled={!editor.can().redo()}
          onClick={() => cadena().redo().run()}
        />
      </div>

      {enlace !== null && (
        <div className="flex flex-wrap gap-2 border-b-2 border-[var(--p-linea)] p-3">
          <input
            className="p-campo min-w-0 flex-1 basis-60"
            aria-label="Dirección del enlace"
            autoFocus
            value={enlace}
            placeholder="Pegue aquí la dirección"
            onChange={(e) => setEnlace(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              // Enter aqui pone el enlace; no guarda el formulario entero.
              e.preventDefault();
              ponerEnlace();
            }}
          />
          <Boton onClick={ponerEnlace}>
            {enlace ? "Poner enlace" : "Quitar enlace"}
          </Boton>
        </div>
      )}

      <EditorContent editor={editor} />
    </div>
  );
}
