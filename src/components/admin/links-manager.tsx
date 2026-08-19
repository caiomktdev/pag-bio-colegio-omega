"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Copy, GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { ImageUpload } from "@/components/admin/image-upload";
import { PhonePreview } from "@/components/admin/phone-preview";
import { LinkIcon } from "@/components/icons";
import { ConfirmDialog } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { publishPublicPage } from "@/lib/actions";
import { LINK_ICONS } from "@/lib/defaults";
import { createClient } from "@/lib/supabase/client";
import type { LinkItem, LinkType, PagePayload } from "@/lib/types";
import { sanitizeUrl } from "@/lib/utils";
import { linkSchema } from "@/lib/validations";
import { toast } from "sonner";

type Draft = {
  title: string;
  description: string;
  url: string;
  icon: string;
  image_url: string | null;
  type: LinkType;
  is_active: boolean;
};

const emptyDraft = (): Draft => ({
  title: "",
  description: "",
  url: "",
  icon: "link",
  image_url: null,
  type: "default",
  is_active: true,
});

function SortableLink({
  link,
  onEdit,
  onDuplicate,
  onDelete,
  onToggle,
}: {
  link: LinkItem;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onToggle: (value: boolean) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: link.id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm"
      data-dragging={isDragging}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          className="mt-1 text-slate-muted"
          aria-label="Reordenar"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-5" />
        </button>
        <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-blue-dim text-brand-blue">
          <LinkIcon name={link.icon} className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-display font-bold">{link.title}</p>
            <div className="flex items-center gap-2">
              <Badge variant={link.is_active ? "success" : "muted"}>
                {link.is_active ? "● Ativo" : "○ Inativo"}
              </Badge>
              <Switch checked={link.is_active} onCheckedChange={onToggle} />
            </div>
          </div>
          {link.description ? (
            <p className="mt-1 text-sm text-slate-text">{link.description}</p>
          ) : null}
          <p className="mt-1 truncate text-xs text-slate-muted">URL: {link.url}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={onEdit}>
              <Pencil /> Editar
            </Button>
            <Button size="sm" variant="outline" onClick={onDuplicate}>
              <Copy /> Duplicar
            </Button>
            <Button size="sm" variant="ghost" onClick={onDelete}>
              <Trash2 /> Excluir
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LinksManager({ initial }: { initial: PagePayload }) {
  const [links, setLinks] = useState(initial.links);
  const [editing, setEditing] = useState<LinkItem | null>(null);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState<Draft>(emptyDraft());
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } })
  );

  const preview: PagePayload = useMemo(
    () => ({ ...initial, links: links.filter((l) => l.is_active) }),
    [initial, links]
  );

  const persistOrder = async (next: LinkItem[]) => {
    const supabase = createClient();
    const updates = next.map((link, index) =>
      supabase.from("links").update({ position: index }).eq("id", link.id)
    );
    const results = await Promise.all(updates);
    if (results.some((result) => result.error)) {
      toast.error("Não foi possível salvar a ordem.");
      return;
    }
    await publishPublicPage();
  };

  const onDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = links.findIndex((link) => link.id === active.id);
    const newIndex = links.findIndex((link) => link.id === over.id);
    const next = arrayMove(links, oldIndex, newIndex).map((link, index) => ({
      ...link,
      position: index,
    }));
    setLinks(next);
    await persistOrder(next);
  };

  const openCreate = () => {
    setEditing(null);
    setDraft(emptyDraft());
    setCreating(true);
  };

  const openEdit = (link: LinkItem) => {
    setCreating(false);
    setEditing(link);
    setDraft({
      title: link.title,
      description: link.description ?? "",
      url: link.url,
      icon: link.icon,
      image_url: link.image_url,
      type: link.type,
      is_active: link.is_active,
    });
  };

  const saveDraft = async () => {
    const parsed = linkSchema.safeParse({
      ...draft,
      description: draft.description || null,
      url: sanitizeUrl(draft.url) || draft.url,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Revise o link.");
      return;
    }

    const supabase = createClient();
    if (editing) {
      const { data, error } = await supabase
        .from("links")
        .update(parsed.data)
        .eq("id", editing.id)
        .select("*")
        .single();
      if (error || !data) {
        toast.error("Não foi possível salvar as alterações.");
        return;
      }
      setLinks((current) => current.map((link) => (link.id === data.id ? (data as LinkItem) : link)));
      toast.success("Alterações salvas com sucesso.");
    } else {
      const { data, error } = await supabase
        .from("links")
        .insert({ ...parsed.data, position: links.length })
        .select("*")
        .single();
      if (error || !data) {
        toast.error("Não foi possível criar o link.");
        return;
      }
      setLinks((current) => [...current, data as LinkItem]);
      toast.success("Link criado.");
    }
    await publishPublicPage();
    setEditing(null);
    setCreating(false);
  };

  const duplicate = async (link: LinkItem) => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("links")
      .insert({
        title: `${link.title} (cópia)`,
        description: link.description,
        url: link.url,
        icon: link.icon,
        image_url: link.image_url,
        type: link.type,
        is_active: false,
        position: links.length,
      })
      .select("*")
      .single();
    if (error || !data) {
      toast.error("Não foi possível duplicar o link.");
      return;
    }
    setLinks((current) => [...current, data as LinkItem]);
    await publishPublicPage();
    toast.success("Link duplicado. Ele está inativo até você revisar.");
  };

  const toggle = async (link: LinkItem, is_active: boolean) => {
    const supabase = createClient();
    const { error } = await supabase.from("links").update({ is_active }).eq("id", link.id);
    if (error) {
      toast.error("Não foi possível atualizar o status.");
      return;
    }
    setLinks((current) =>
      current.map((item) => (item.id === link.id ? { ...item, is_active } : item))
    );
    await publishPublicPage();
  };

  const remove = async () => {
    if (!deleteId) return;
    const supabase = createClient();
    const { error } = await supabase.from("links").delete().eq("id", deleteId);
    if (error) {
      toast.error("Não foi possível excluir o link.");
      return;
    }
    setLinks((current) => current.filter((link) => link.id !== deleteId));
    setDeleteId(null);
    await publishPublicPage();
    toast.success("Link removido.");
  };

  const dialogOpen = creating || Boolean(editing);

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-extrabold">Links</h1>
            <p className="mt-1 text-slate-text">Arraste para reordenar. Alterações entram na página pública.</p>
          </div>
          <Button onClick={openCreate}>
            <Plus /> Novo link
          </Button>
        </div>

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={links.map((link) => link.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-3">
              {links.map((link) => (
                <SortableLink
                  key={link.id}
                  link={link}
                  onEdit={() => openEdit(link)}
                  onDuplicate={() => duplicate(link)}
                  onDelete={() => setDeleteId(link.id)}
                  onToggle={(value) => toggle(link, value)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>
      <PhonePreview data={preview} />

      <Dialog open={dialogOpen} onOpenChange={(open) => !open && (setCreating(false), setEditing(null))}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Editar link" : "Novo link"}</DialogTitle>
            <DialogDescription>Esses dados são publicados na página pública ao salvar.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Título</Label>
              <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Descrição</Label>
              <Textarea
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>URL</Label>
              <Input value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Tipo</Label>
              <select
                className="h-11 w-full rounded-xl border border-input bg-white px-3 text-sm"
                value={draft.type}
                onChange={(e) => setDraft({ ...draft, type: e.target.value as LinkType })}
              >
                <option value="default">Padrão</option>
                <option value="featured">Destaque</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="external">Externo</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Ícone</Label>
              <div className="grid grid-cols-7 gap-2">
                {LINK_ICONS.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setDraft({ ...draft, icon })}
                    className={`flex size-9 items-center justify-center rounded-xl border ${
                      draft.icon === icon
                        ? "border-brand-blue bg-brand-blue-dim text-brand-blue"
                        : "border-slate-200 text-slate-text"
                    }`}
                  >
                    <LinkIcon name={icon} className="size-4" />
                  </button>
                ))}
              </div>
            </div>
            <ImageUpload
              label="Imagem opcional"
              value={draft.image_url}
              folder="links"
              onChange={(url) => setDraft({ ...draft, image_url: url })}
            />
            <div className="flex items-center justify-between">
              <Label>Ativo na página pública</Label>
              <Switch
                checked={draft.is_active}
                onCheckedChange={(is_active) => setDraft({ ...draft, is_active })}
              />
            </div>
            <Button className="w-full" onClick={saveDraft}>
              Salvar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Tem certeza que deseja excluir este link?"
        description="Ele sairá da página pública. Esta ação não pode ser desfeita."
        confirmLabel="Excluir"
        onConfirm={remove}
      />
    </div>
  );
}
