"use client";

import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { FileText, Heading, Image as ImageIcon, Link2, Music, Users } from "lucide-react";
import type { Block, PageDocument } from "@/lib/pages/document";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { BlockCard } from "./block-card";
import type { EditorLink } from "./editor";
import { ImagePicker } from "./image-picker";

type Props = {
  doc: PageDocument;
  update: (change: (d: PageDocument) => PageDocument) => void;
  links: EditorLink[];
  setLinks: React.Dispatch<React.SetStateAction<EditorLink[]>>;
  images: Record<string, string>;
  setImages: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  host: string;
};

const base = () => ({ id: crypto.randomUUID(), hidden: false, featured: false, sensitive: false, showFrom: null, hideAfter: null });

const ADD: { type: Block["type"]; label: string; icon: typeof Link2; make: (links: EditorLink[]) => Block }[] = [
  { type: "link", label: "Link", icon: Link2, make: (links) => ({ ...base(), type: "link", linkId: links[0]?.id ?? "", label: links[0] ? links[0].slug : "", thumbnailUploadId: null }) as Block },
  { type: "heading", label: "Heading", icon: Heading, make: () => ({ ...base(), type: "heading", text: "New section" }) },
  { type: "text", label: "Text", icon: FileText, make: () => ({ ...base(), type: "text", text: "Say something about yourself." }) },
  { type: "social", label: "Social icons", icon: Users, make: () => ({ ...base(), type: "social", items: [{ platform: "instagram", url: "" }] }) },
  { type: "embed", label: "Video or music", icon: Music, make: () => ({ ...base(), type: "embed", provider: "youtube", url: "" }) as unknown as Block },
  { type: "image", label: "Image", icon: ImageIcon, make: () => ({ ...base(), type: "image", uploadId: "", alt: "", linkId: null }) as unknown as Block },
];

export function ContentPanel({ doc, update, links, setLinks, images, setImages, host }: Props) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const setProfile = (patch: Partial<PageDocument["profile"]>) => update((d) => ({ ...d, profile: { ...d.profile, ...patch } }));
  const setBlock = (id: string, next: Block | null) =>
    update((d) => ({ ...d, blocks: next ? d.blocks.map((b) => (b.id === id ? next : b)) : d.blocks.filter((b) => b.id !== id) }));
  const move = (from: number, to: number) => update((d) => ({ ...d, blocks: arrayMove(d.blocks, from, to) }));

  function onDragEnd(e: DragEndEvent) {
    if (!e.over || e.active.id === e.over.id) return;
    const from = doc.blocks.findIndex((b) => b.id === e.active.id);
    const to = doc.blocks.findIndex((b) => b.id === e.over?.id);
    if (from >= 0 && to >= 0) move(from, to);
  }

  return (
    <div className="flex flex-col gap-6 p-4">
      <section className="flex flex-col gap-3">
        <h3 className="text-[13.5px] font-bold">Profile</h3>
        <ImagePicker label="Photo" purpose="avatar" value={doc.profile.avatarUploadId} images={images} setImages={setImages} onChange={(id) => setProfile({ avatarUploadId: id })} round />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="profile-name" className="text-[13px] font-semibold">Name</label>
          <Input id="profile-name" value={doc.profile.displayName} maxLength={80} onChange={(e) => setProfile({ displayName: e.target.value })} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="profile-bio" className="text-[13px] font-semibold">Bio <span className="font-normal text-muted-foreground">({300 - doc.profile.bio.length} left)</span></label>
          <Textarea id="profile-bio" value={doc.profile.bio} maxLength={300} rows={3} onChange={(e) => setProfile({ bio: e.target.value })} />
        </div>
      </section>

      <section className="flex flex-col gap-2.5">
        <h3 className="text-[13.5px] font-bold">Blocks <span className="font-normal text-muted-foreground">· drag, or use the arrows</span></h3>
        {doc.blocks.length === 0 && <p className="rounded-xl border border-dashed p-4 text-center text-sm text-muted-foreground">Add your first block below. Links are the most popular.</p>}
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={doc.blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
            <ol className="flex flex-col gap-2">
              {doc.blocks.map((b, i) => (
                <BlockCard
                  key={b.id}
                  block={b}
                  index={i}
                  count={doc.blocks.length}
                  onChange={(next) => setBlock(b.id, next)}
                  onPatch={(fn) => update((d) => ({ ...d, blocks: d.blocks.map((x) => (x.id === b.id ? fn(x) : x)) }))}
                  onMove={(to) => move(i, to)}
                  links={links}
                  setLinks={setLinks}
                  images={images}
                  setImages={setImages}
                  host={host}
                />
              ))}
            </ol>
          </SortableContext>
        </DndContext>
        <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Add a block">
          {ADD.map(({ type, label, icon: Icon, make }) => (
            <button key={type} type="button" onClick={() => update((d) => ({ ...d, blocks: [...d.blocks, make(links)] }))} className="flex flex-col items-center gap-1.5 rounded-[10px] border border-dashed border-line-2 px-2 py-2.5 text-[12px] font-semibold text-ink-2 transition-colors hover:border-ink hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
              <Icon className="size-4" aria-hidden />
              {label}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
