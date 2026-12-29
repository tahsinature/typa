import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { CATEGORY_META, getTransform } from '@typa/engine';
import type { SavedDocument } from '@/stores/documentStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useTabStore } from '@/stores/tabStore';
import { DragHandleIcon } from './Icons';

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function getDocMeta(doc: SavedDocument) {
  const transformId = doc.selectedTransformId ?? 'calculator';
  const transform = transformId !== 'calculator' ? getTransform(transformId) : null;
  const category = transform?.category ?? 'Math';
  const { color, iconPath } = CATEGORY_META[category];
  if (transformId === 'calculator') {
    return {
      transformName: 'Calculator',
      color: '#bd96ed',
      iconPath: 'M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM4 9h16M8 13h.2M12 13h.2M16 13h.2M8 17h.2M12 17h.2M16 17h.2',
    };
  }
  if (transformId === 'timestamp-to-date' || transformId === 'date-to-timestamp') {
    return { transformName: transform?.name ?? transformId, color: '#58c7a8', iconPath: 'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 6v6l4 2' };
  }
  return { transformName: transform?.name ?? transformId, color, iconPath };
}

interface FileBarItemProps {
  doc: SavedDocument;
  isActive: boolean;
  onOpen: () => void;
  onRename: (name: string) => void;
  onDelete: () => void;
}

export function SortableFileBarItem({ doc, isActive, onOpen, onRename, onDelete }: FileBarItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: doc.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
    opacity: isDragging ? 0.85 : undefined,
  };

  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [name, setName] = useState(doc.name);
  const compact = useSettingsStore((s) => s.sidebarView === 'compact');
  const { transformName, color, iconPath } = getDocMeta(doc);
  const updated = timeAgo(doc.updatedAt);
  const openTab = useTabStore((s) => s.tabs.find((t) => t.id === doc.id));
  const isModified = openTab && (
    openTab.inputs.join('\0') !== doc.inputs.join('\0') ||
    openTab.output !== doc.output ||
    openTab.selectedTransformId !== doc.selectedTransformId
  );

  const handleSubmit = () => {
    const trimmed = name.trim();
    if (trimmed && trimmed !== doc.name) {
      onRename(trimmed);
    } else {
      setName(doc.name);
    }
    setEditing(false);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      aria-current={isActive ? 'page' : undefined}
      title={`${doc.name} · ${transformName} · ${updated}`}
      className={`group relative flex items-center gap-2.5 mx-1.5 mb-1 px-2.5 rounded-lg cursor-default transition-colors ${compact ? 'h-8' : 'h-12'} ${
        isDragging
          ? 'bg-bg-elevated shadow-lg ring-1 ring-accent/20'
          : isActive
            ? 'bg-accent/16'
            : 'hover:bg-bg-hover/55'
      }`}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen();
        }
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        setName(doc.name);
        setEditing(true);
      }}
    >
      <span className="relative grid size-4 shrink-0 place-items-center cursor-grab active:cursor-grabbing"
        title="Drag to reorder" {...listeners}>
        <svg className="peer hover:opacity-0" width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke={`color-mix(in srgb, ${color} 70%, var(--text))`} strokeWidth="1.8"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d={iconPath} />
        </svg>
        <span className="pointer-events-none absolute hidden peer-hover:block text-text-secondary">
          <DragHandleIcon />
        </span>
        {isModified && <span className="absolute -top-0.5 -right-1 size-1.5 rounded-full bg-accent" title="Unsaved changes" />}
      </span>

      <div className="min-w-0 flex-1">
        {editing ? (
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={handleSubmit}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === 'Enter') handleSubmit();
              if (e.key === 'Escape') {
                setName(doc.name);
                setEditing(false);
              }
            }}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-bg-input border border-accent/30 rounded-md px-1.5 py-0.5 text-[11px] text-text focus:outline-none -ml-1.5 -mt-0.5"
          />
        ) : (
          <>
            <div className="truncate text-[13px] font-medium leading-[18px] text-text">{doc.name}</div>
            {!compact && (
              <div className="flex items-center gap-1 leading-4 text-[11px] text-text-secondary">
                <span className="truncate">{transformName}</span>
                <span>·</span>
                <span className="shrink-0">{updated}</span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Delete — click once to arm, click again to confirm */}
      {!editing && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (confirmDelete) {
              onDelete();
              setConfirmDelete(false);
            } else {
              setConfirmDelete(true);
              setTimeout(() => setConfirmDelete(false), 2000);
            }
          }}
          onMouseLeave={() => setConfirmDelete(false)}
          onDoubleClick={(event) => event.stopPropagation()}
          aria-label={`Delete ${doc.name}`}
          className={`hidden group-hover:flex focus:flex group-focus-visible:flex items-center justify-center size-5 rounded-md shrink-0 cursor-pointer ${
            confirmDelete
              ? 'opacity-100 bg-danger/15 text-danger'
              : 'text-text-muted hover:text-danger hover:bg-danger/10'
          }`}
          title={confirmDelete ? 'Click again to delete' : 'Delete'}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
          </svg>
        </button>
      )}
    </div>
  );
}
