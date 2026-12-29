import { useState } from 'react';
import { ItemIndicator, RadioGroup, RadioItem } from '@radix-ui/react-dropdown-menu';
import { useDocumentStore } from '@/stores/documentStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { IconButton } from './ui/icon-button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from './ui/dropdown-menu';

function FileOptions({ hasFiles }: { hasFiles: boolean }) {
  const view = useSettingsStore((s) => s.sidebarView);
  const setView = useSettingsStore((s) => s.setSidebarView);
  const removeAll = useDocumentStore((s) => s.removeAll);
  const [confirm, setConfirm] = useState(false);

  return (
    <DropdownMenu onOpenChange={() => setConfirm(false)}>
      <DropdownMenuTrigger asChild>
        <IconButton aria-label="File options" title="File options">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
            <circle cx="2.5" cy="8" r="1.2" />
            <circle cx="8" cy="8" r="1.2" />
            <circle cx="13.5" cy="8" r="1.2" />
          </svg>
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent collisionPadding={8}>
        <DropdownMenuLabel>Sidebar view</DropdownMenuLabel>
        <RadioGroup value={view} aria-label="Sidebar view">
          {(['compact', 'detailed'] as const).map((mode) => (
            <RadioItem key={mode} value={mode} onSelect={() => setView(mode)}
              className="flex items-center justify-between rounded-md px-2 py-1.5 text-xs capitalize text-text outline-none focus:bg-bg-hover">
              {mode}
              <ItemIndicator className="text-accent">✓</ItemIndicator>
            </RadioItem>
          ))}
        </RadioGroup>
        {hasFiles && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="!text-danger"
              onBlur={() => setConfirm(false)}
              onSelect={(event) => {
                if (confirm) {
                  void removeAll();
                } else {
                  event.preventDefault();
                  setConfirm(true);
                }
              }}
            >
              {confirm ? 'Confirm delete all' : 'Delete all files…'}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function FileBarHeader() {
  const count = useDocumentStore((s) => s.documents.length);
  const loaded = useDocumentStore((s) => s.loaded);
  const refresh = useDocumentStore((s) => s.refresh);
  const toggleSidebar = useSettingsStore((s) => s.toggleSidebar);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState(false);

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    setRefreshError(false);
    try {
      await refresh();
    } catch {
      setRefreshError(true);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="shrink-0">
      <div className="flex items-center h-10 pl-3.5 pr-2 gap-0.5">
        <h2 className="flex-1 text-[13px] font-semibold text-text">
          Files
          {loaded && <span className="ml-1.5 font-normal text-text-muted tabular-nums">{count}</span>}
        </h2>
        <IconButton onClick={handleRefresh} disabled={refreshing} aria-busy={refreshing}
          aria-label="Refresh saved files" tooltip={refreshing ? 'Refreshing…' : 'Refresh saved files'}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={refreshing ? 'animate-spin motion-reduce:animate-none' : undefined} aria-hidden>
            <path d="M3 11a9 9 0 0 1 15-5.7L21 8m0-5v5h-5M21 13a9 9 0 0 1-15 5.7L3 16m0 5v-5h5" />
          </svg>
        </IconButton>
        <FileOptions hasFiles={loaded && count > 0} />
        <IconButton onClick={toggleSidebar} aria-label="Close sidebar" tooltip="Close sidebar" shortcut="⌘B">
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M2 2v12M12 3 7 8l5 5" />
          </svg>
        </IconButton>
      </div>
      {refreshError && <p role="alert" className="px-3 py-2 text-[11px] text-danger">Couldn't refresh saved files. Try again.</p>}
    </div>
  );
}
