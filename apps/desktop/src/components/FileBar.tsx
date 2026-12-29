import { useDocumentStore, type SavedDocument } from '@/stores/documentStore';
import { useTabStore } from '@/stores/tabStore';
import { FileBarHeader } from './FileBarHeader';
import { SortableFileBarItem } from './FileBarItem';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { Modifier } from '@dnd-kit/core';

const restrictToVerticalAxis: Modifier = ({ transform }) => ({
  ...transform,
  x: 0,
});

export function FileBar() {
  const documents = useDocumentStore((s) => s.documents);
  const loaded = useDocumentStore((s) => s.loaded);
  const removeDoc = useDocumentStore((s) => s.remove);
  const renameDoc = useDocumentStore((s) => s.rename);
  const reorderDocs = useDocumentStore((s) => s.reorder);
  const tabs = useTabStore((s) => s.tabs);
  const activeTabId = useTabStore((s) => s.activeTabId);
  const setActiveTab = useTabStore((s) => s.setActiveTab);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const openDocument = (doc: SavedDocument) => {
    const existingTab = tabs.find((t) => t.id === doc.id);
    if (existingTab) {
      setActiveTab(existingTab.id);
      return;
    }
    const store = useTabStore.getState();
    store.tabs.push({
      id: doc.id,
      label: doc.name,
      customLabel: true,
      inputs: doc.inputs,
      output: doc.output,
      selectedTransformId: doc.selectedTransformId,
      lastExecMs: null,
    });
    useTabStore.setState({ tabs: [...store.tabs], activeTabId: doc.id });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const fromIndex = documents.findIndex((d) => d.id === active.id);
    const toIndex = documents.findIndex((d) => d.id === over.id);
    if (fromIndex !== -1 && toIndex !== -1) {
      reorderDocs(fromIndex, toIndex);
    }
  };

  return (
    <div className="h-full w-full flex flex-col bg-bg-titlebar select-none">
      <FileBarHeader />

      {/* File list */}
      <div className="flex-1 overflow-y-auto pb-2">
        {!loaded && (
          <div className="px-3 py-8 text-center">
            <div className="text-[11px] text-text-faint animate-pulse">Loading...</div>
          </div>
        )}

        {loaded && documents.length === 0 && (
          <div className="px-4 py-10 text-center">
            <div className="flex items-center justify-center mx-auto mb-3 w-9 h-9 rounded-xl bg-white/[0.03] border border-white/[0.06]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-text-faint/50">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </div>
            <p className="text-[11px] text-text-muted">No saved files</p>
            <p className="text-[10px] text-text-muted/60 mt-1">Press ⌘S to save</p>
          </div>
        )}

        {loaded && documents.length > 0 && (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
            modifiers={[restrictToVerticalAxis]}
          >
            <SortableContext items={documents.map((d) => d.id)} strategy={verticalListSortingStrategy}>
              {documents.map((doc) => (
                <SortableFileBarItem
                  key={doc.id}
                  doc={doc}
                  isActive={activeTabId === doc.id}
                  onOpen={() => openDocument(doc)}
                  onRename={(name) => renameDoc(doc.id, name)}
                  onDelete={() => removeDoc(doc.id)}
                />
              ))}
            </SortableContext>
          </DndContext>
        )}
      </div>
    </div>
  );
}
