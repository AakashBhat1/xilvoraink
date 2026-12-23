import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export interface TabItem {
  id: string;
  label: string;
  count?: number;
  content: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  activeId?: string;
  defaultActiveId?: string;
  onChange?: (id: string) => void;
  ariaLabel: string;
  className?: string;
}

export function Tabs({
  items,
  activeId,
  defaultActiveId,
  onChange,
  ariaLabel,
  className = '',
}: TabsProps) {
  const baseId = useId();
  const [internalActiveId, setInternalActiveId] = useState<string>(
    () => defaultActiveId ?? items[0]?.id ?? '',
  );
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const resolvedActiveId =
    activeId !== undefined
      ? activeId
      : items.some((item) => item.id === internalActiveId)
        ? internalActiveId
        : (items[0]?.id ?? '');

  const selectTab = (id: string, focusIndex?: number) => {
    if (activeId === undefined) {
      setInternalActiveId(id);
    }
    onChange?.(id);
    if (focusIndex !== undefined) {
      const btn = tabRefs.current[focusIndex];
      if (btn) {
        btn.focus();
        btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (items.length === 0) return;

    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % items.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + items.length) % items.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = items.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const target = items[nextIndex];
      if (target) {
        selectTab(target.id, nextIndex);
      }
    }
  };

  if (items.length === 0) {
    return null;
  }

  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex flex-nowrap items-stretch gap-1 overflow-x-auto border-b border-border"
      >
        {items.map((item, index) => {
          const isSelected = item.id === resolvedActiveId;
          const tabDomId = `${baseId}-tab-${item.id}`;
          const panelDomId = `${baseId}-panel-${item.id}`;

          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={tabDomId}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={panelDomId}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => selectTab(item.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={`relative inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2.5 text-sm transition-colors ${
                isSelected
                  ? 'border-lime font-bold text-ink'
                  : 'border-transparent font-medium text-muted hover:border-border hover:text-ink'
              }`}
            >
              <span>{item.label}</span>
              {typeof item.count === 'number' && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                    isSelected
                      ? 'bg-lime text-ink'
                      : 'bg-surface text-muted'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="pt-5">
        {items.map((item) => {
          const isSelected = item.id === resolvedActiveId;
          const tabDomId = `${baseId}-tab-${item.id}`;
          const panelDomId = `${baseId}-panel-${item.id}`;

          return (
            <div
              key={item.id}
              id={panelDomId}
              role="tabpanel"
              aria-labelledby={tabDomId}
              tabIndex={isSelected ? 0 : undefined}
              hidden={!isSelected}
              className="focus-visible:outline-none"
            >
              {isSelected ? <div>{item.content}</div> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Tabs;
