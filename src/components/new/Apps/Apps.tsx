import React, { useEffect, useRef } from "react";
import { useDrag, useDrop } from "react-dnd";
import "./apps.css";

interface AppsProps {
    iconSrc: string;
    title: string;
    onClick: () => void;
    id: string;
    position?: { x: number; y: number };
    selected?: boolean;
    onSelect?: (id: string, additive: boolean) => void;
    variant?: "desktop" | "folder";
    onDropApp?: (draggedId: string) => void;
    onContextMenu?: (id: string, e: React.MouseEvent) => void;
    renaming?: boolean;
    onRenameCommit?: (id: string, title: string) => void;
}

const Apps: React.FC<AppsProps> = ({
    iconSrc,
    title,
    onClick,
    id,
    position,
    selected = false,
    onSelect,
    variant = "desktop",
    onDropApp,
    onContextMenu,
    renaming = false,
    onRenameCommit,
}) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const cancelRef = useRef(false);

    useEffect(() => {
        if (renaming) {
            const input = inputRef.current;
            if (input) {
                input.focus();
                input.select();
            }
        }
    }, [renaming]);

    const commitRename = (value: string) => {
        if (cancelRef.current) {
            cancelRef.current = false;
            onRenameCommit?.(id, title);
            return;
        }
        const next = value.trim();
        onRenameCommit?.(id, next.length > 0 ? next : title);
    };
    const [{ isDragging }, dragRef] = useDrag(
        () => ({
            type: "APP_ICON",
            item: { id },
            collect: (monitor) => ({
                isDragging: monitor.isDragging(),
            }),
        }),
        [id]
    );

    const [{ isOver, canDrop }, dropRef] = useDrop(
        () => ({
            accept: "APP_ICON",
            canDrop: (item: { id: string }) => !!onDropApp && item.id !== id,
            drop: (item: { id: string }) => {
                if (onDropApp && item.id !== id) onDropApp(item.id);
                return { droppedInFolder: true };
            },
            collect: (monitor) => ({
                isOver: monitor.isOver(),
                canDrop: monitor.canDrop(),
            }),
        }),
        [onDropApp, id]
    );

    const isFolderVariant = variant === "folder";
    const droppableHover = isOver && canDrop;

    const shouldTapOpen = () =>
        window.matchMedia("(max-width: 640px)").matches ||
        window.matchMedia("(pointer: coarse)").matches;

    const setRefs = (node: HTMLDivElement | null) => {
        dragRef(node);
        if (onDropApp) dropRef(node);
    };

    const style: React.CSSProperties = isFolderVariant
        ? {
              position: "relative",
              cursor: "grab",
              opacity: isDragging ? 0.5 : 1,
          }
        : {
              position: "absolute",
              left: position?.x ?? 0,
              top: position?.y ?? 0,
              cursor: "grab",
              opacity: isDragging ? 0.5 : 1,
              zIndex: 10,
          };

    return (
        <div
            ref={setRefs}
            className={`app-container ${
                isFolderVariant ? "app-container-folder" : ""
            } ${droppableHover ? "app-droppable" : ""}`}
            data-app-id={isFolderVariant ? undefined : id}
            style={style}
            onMouseDown={(e) => {
                if (isFolderVariant) return;
                e.stopPropagation();
                if (e.button === 2) return;
                onSelect?.(id, e.shiftKey || e.metaKey);
            }}
            onContextMenu={(e) => {
                if (!onContextMenu) return;
                e.preventDefault();
                e.stopPropagation();
                onContextMenu(id, e);
            }}
        >
            <button
                className={`apps-wrapper ${selected ? "apps-selected" : ""}`}
                onClick={() => {
                    if (shouldTapOpen()) onClick();
                }}
                onDoubleClick={onClick}
            >
                <img src={iconSrc} alt={title} className="apps-icon" />
                {renaming ? (
                    <input
                        ref={inputRef}
                        className="apps-title apps-title-input"
                        defaultValue={title}
                        spellCheck={false}
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                        onDoubleClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault();
                                inputRef.current?.blur();
                            } else if (e.key === "Escape") {
                                e.preventDefault();
                                cancelRef.current = true;
                                inputRef.current?.blur();
                            }
                        }}
                        onBlur={(e) => commitRename(e.currentTarget.value)}
                    />
                ) : (
                    <div className="apps-title">{title}</div>
                )}
            </button>
        </div>
    );
};

export default Apps;
