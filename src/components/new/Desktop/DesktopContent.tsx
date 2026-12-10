import React, { useState, useRef } from "react";
import { useDrop } from "react-dnd";
import { Trash2, Share, Tag, Settings, Smartphone } from "lucide-react";
import Apps from "../Apps/Apps";
import { AboutMeApp } from "../about-me/AboutMeApp";
import AWS from "../AWS/AWS";
import Resume from "../Resume/Resume";
import ContactMe from "../contact-me/ContactMe";
import ProjectsFolder from "../projects-folder/projectsFolder";
import type { FinderView } from "../projects-folder/projectsFolder";
import GAIB from "../GAIB/GAIB";
import WorkExperience from "../work-experience/WorkExperience";
import SkillsApp from "../skills-app/SkillsApp";
import FigmaClone from "../figma-clone/FigmaClone";
import ProjectApp from "../project-app/ProjectApp";
import { projectApps, projectAppIds } from "../project-app/projects-data";
const GRID_SIZE = 10;

type AppItem = {
    id: string;
    iconSrc: string;
    title: string;
    position: { x: number; y: number };
    location: string;
};

const snapToGrid = (x: number, y: number) => ({
    x: Math.round(x / GRID_SIZE) * GRID_SIZE,
    y: Math.round(y / GRID_SIZE) * GRID_SIZE,
});

function DesktopContent() {
    const [openAboutMe, setOpenAboutMe] = useState(false);
    const [openAWS, setOpenAWS] = useState(false);
    const [openMyResume, setOpenMyResume] = useState(false);
    const [openContactMe, setOpenContactMe] = useState(false);
    const [openFolder, setOpenFolder] = useState(false);
    const [finderView, setFinderView] = useState<FinderView>("folder");
    const [openGaib, setOpenGaib] = useState(false);
    const [openWork, setOpenWork] = useState(false);
    const [openSkills, setOpenSkills] = useState(false);
    const [openFigma, setOpenFigma] = useState(false);
    const [openProjects, setOpenProjects] = useState<Record<string, boolean>>({});
    const [focusTokens, setFocusTokens] = useState<Record<string, number>>({});
    const handleAppClick = (id: string) => {
        setFocusTokens((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
        if (projectAppIds.includes(id))
            setOpenProjects((prev) => ({ ...prev, [id]: true }));
        if (id === "about-me") setOpenAboutMe(true);
        if (id === "figma") setOpenFigma(true);
        if (id === "Skills") setOpenSkills(true);
        if (id === "AWS") setOpenAWS(true);
        if (id === "Resume") setOpenMyResume(true);
        if (id === "Contact") setOpenContactMe(true);
        if (id === "folder") {
            setFinderView("folder");
            setOpenFolder(true);
        }
        if (id === "trash") {
            setFinderView("trash");
            setOpenFolder(true);
        }
        if (id.startsWith("folder-")) {
            setFinderView(id);
            setOpenFolder(true);
        }
        if (id === "GAIB") setOpenGaib(true);
        if (id === "work") setOpenWork(true);
    };

    const handleDesktopOpen = (id: string) => {
        const ids =
            selectedIds.includes(id) && selectedIds.length > 1
                ? selectedIds
                : [id];
        ids.forEach((appId) => handleAppClick(appId));
    };

    const [apps, setApps] = useState<AppItem[]>([
        {
            id: "about-me",
            iconSrc: "/Banner.png",
            title: "About Me",
            position: { x: 25, y: 40 },
            location: "desktop",
        },
        {
            id: "Skills",
            iconSrc: "/Skills.png",
            title: "Skills",
            position: { x: 25, y: 120 },
            location: "desktop",
        },
        {
            id: "work",
            iconSrc: "/Experience.png",
            title: "Relevant Work Experience",
            position: { x: 25, y: 200 },
            location: "desktop",
        },
        {
            id: "GAIB",
            iconSrc: "/GAIB.png",
            title: "GAIB",
            position: { x: 25, y: 280 },
            location: "folder",
        },
        {
            id: "AWS",
            iconSrc: "/AWS.png",
            title: "AWS Certification",
            position: { x: 25, y: 280 },
            location: "desktop",
        },
        {
            id: "Resume",
            iconSrc: "/resume.png",
            title: "My Resume",
            position: { x: 25, y: 360 },
            location: "desktop",
        },
        {
            id: "Contact",
            iconSrc: "/ContactMe.png",
            title: "Contact Me",
            position: { x: 25, y: 440 },
            location: "desktop",
        },
        {
            id: "folder",
            iconSrc: "/folder.png",
            title: "Selected Projects",
            position: { x: 25, y: 520 },
            location: "desktop",
        },
        {
            id: "figma",
            iconSrc: "/figma.svg",
            title: "Figma Clone",
            position: { x: 25, y: 680 },
            location: "folder",
        },
        {
            id: "bracket",
            iconSrc: "/bracket.svg",
            title: "Bracket Maker",
            position: { x: 115, y: 40 },
            location: "folder",
        },
        {
            id: "book-tracker",
            iconSrc: "/book-tracker.svg",
            title: "Book Tracker",
            position: { x: 115, y: 120 },
            location: "folder",
        },
        {
            id: "angle",
            iconSrc: "/angle.svg",
            title: "Angle Management",
            position: { x: 115, y: 200 },
            location: "folder",
        },
        {
            id: "checkers",
            iconSrc: "/checkers.svg",
            title: "Checkers",
            position: { x: 115, y: 280 },
            location: "folder",
        },
        {
            id: "youtube-downloader",
            iconSrc: "/youtube.svg",
            title: "YouTube Downloader",
            position: { x: 115, y: 360 },
            location: "folder",
        },
        {
            id: "trash",
            iconSrc: "/trash.svg",
            title: "Trash",
            position: { x: 25, y: 600 },
            location: "desktop",
        },
    ]);

    const findFreeDesktopSpot = (occupied: { x: number; y: number }[]) => {
        const cols = [25, 125, 225, 325, 425];
        const maxY = Math.max(280, window.innerHeight - 140);
        const slots: { x: number; y: number }[] = [];
        for (const x of cols) {
            for (let y = 40; y <= maxY; y += 80) {
                slots.push({ x, y });
            }
        }
        const free = slots.filter(
            (s) =>
                !occupied.some(
                    (o) =>
                        Math.abs(o.x - s.x) < 70 && Math.abs(o.y - s.y) < 70
                )
        );
        if (free.length === 0) {
            return {
                x: cols[Math.floor(Math.random() * cols.length)],
                y: 40 + Math.floor(Math.random() * 7) * 80,
            };
        }
        return free[Math.floor(Math.random() * free.length)];
    };

    const moveSelectedTo = (draggedId: string, destination: FinderView) => {
        const movingIds = (
            selectedIds.includes(draggedId) ? selectedIds : [draggedId]
        ).filter((id) => id !== "folder" && id !== "trash");
        if (movingIds.length === 0) return;
        setApps((prev) => {
            if (destination !== "desktop") {
                return prev.map((app) =>
                    movingIds.includes(app.id)
                        ? { ...app, location: destination }
                        : app
                );
            }
            const occupied = prev
                .filter(
                    (app) =>
                        app.location === "desktop" &&
                        !movingIds.includes(app.id)
                )
                .map((app) => ({ ...app.position }));
            return prev.map((app) => {
                if (!movingIds.includes(app.id)) return app;
                if (app.location === "desktop") return app;
                const spot = findFreeDesktopSpot(occupied);
                occupied.push(spot);
                return { ...app, location: "desktop", position: spot };
            });
        });
        setSelectedIds([]);
    };

    const moveToFolder = (draggedId: string) => moveSelectedTo(draggedId, "folder");
    const moveToTrash = (draggedId: string) => moveSelectedTo(draggedId, "trash");
    const moveToView = (draggedId: string) => moveSelectedTo(draggedId, finderView);

    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
    const [iconMenu, setIconMenu] = useState<{
        x: number;
        y: number;
        id: string;
    } | null>(null);
    const [openSub, setOpenSub] = useState<string | null>(null);
    const [renamingId, setRenamingId] = useState<string | null>(null);

    const renameApp = (id: string, title: string) => {
        setApps((prev) =>
            prev.map((app) => (app.id === id ? { ...app, title } : app))
        );
        setRenamingId(null);
    };
    const [marquee, setMarquee] = useState<{
        x: number;
        y: number;
        w: number;
        h: number;
    } | null>(null);
    const marqueeStart = useRef<{ x: number; y: number } | null>(null);
    const containerRef = useRef<HTMLDivElement | null>(null);

    const handleSelect = (id: string, additive: boolean) => {
        setSelectedIds((prev) => {
            if (additive) {
                return prev.includes(id)
                    ? prev.filter((p) => p !== id)
                    : [...prev, id];
            }
            if (prev.includes(id)) return prev;
            return [id];
        });
    };

    const onDesktopMouseDown = (e: React.MouseEvent) => {
        if (e.button !== 0) return;
        setMarquee(null);
        const start = { x: e.clientX, y: e.clientY };
        marqueeStart.current = start;
        if (!e.shiftKey && !e.metaKey) setSelectedIds([]);

        const onMove = (ev: MouseEvent) => {
            if (!marqueeStart.current) return;
            const s = marqueeStart.current;
            const rect = {
                x: Math.min(s.x, ev.clientX),
                y: Math.min(s.y, ev.clientY),
                w: Math.abs(ev.clientX - s.x),
                h: Math.abs(ev.clientY - s.y),
            };
            setMarquee(rect);

            const hits: string[] = [];
            containerRef.current
                ?.querySelectorAll<HTMLElement>("[data-app-id]")
                .forEach((el) => {
                    const b = el.getBoundingClientRect();
                    const intersects =
                        b.left < rect.x + rect.w &&
                        b.right > rect.x &&
                        b.top < rect.y + rect.h &&
                        b.bottom > rect.y;
                    if (intersects) {
                        const id = el.getAttribute("data-app-id");
                        if (id) hits.push(id);
                    }
                });
            setSelectedIds(hits);
        };

        const onUp = () => {
            marqueeStart.current = null;
            setMarquee(null);
            window.removeEventListener("mousemove", onMove);
            window.removeEventListener("mouseup", onUp);
            window.removeEventListener("blur", onUp);
        };

        window.addEventListener("mousemove", onMove);
        window.addEventListener("mouseup", onUp);
        window.addEventListener("blur", onUp);
    };

    const isOccupied = (x: number, y: number, draggingId: string) => {
        return apps.some(
            (app) =>
                app.id !== draggingId &&
                app.position.x === x &&
                app.position.y === y
        );
    };

    const findNextFreeSpot = (
        startX: number,
        startY: number,
        draggingId: string
    ) => {
        const maxY = window.innerHeight - GRID_SIZE;
        const maxX = window.innerWidth - GRID_SIZE;
        let x = startX;
        let y = startY;

        while (isOccupied(x, y, draggingId)) {
            y += GRID_SIZE;

            if (y > maxY) {
                y = 0;
                x += GRID_SIZE;

                if (x > maxX) {
                    console.warn("No space left for icon!");
                    break;
                }
            }
        }

        return { x, y };
    };

    const openMenu = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const menuW = 300;
        const menuH = 430;
        const x = Math.max(
            8,
            Math.min(e.clientX, window.innerWidth - menuW - 8)
        );
        const y = Math.max(
            8,
            Math.min(e.clientY, window.innerHeight - menuH - 8)
        );
        setMenu({ x, y });
        setOpenSub(null);
    };

    const openIconMenu = (id: string, e: React.MouseEvent) => {
        setMenu(null);
        setOpenSub(null);
        handleSelect(id, false);
        const menuW = 300;
        const menuH = isFolderId(id) ? 720 : 540;
        const x = Math.max(
            8,
            Math.min(e.clientX, window.innerWidth - menuW - 8)
        );
        const y = Math.max(
            8,
            Math.min(e.clientY, window.innerHeight - menuH - 8)
        );
        setIconMenu({ x, y, id });
    };

    const closeMenu = () => {
        setMenu(null);
        setIconMenu(null);
        setOpenSub(null);
    };

    React.useEffect(() => {
        if (!menu && !iconMenu) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") closeMenu();
        };
        window.addEventListener("keydown", onKey);
        window.addEventListener("resize", closeMenu);
        return () => {
            window.removeEventListener("keydown", onKey);
            window.removeEventListener("resize", closeMenu);
        };
    }, [menu, iconMenu]);

    const desktopGridSpots = () => {
        const cols = [25, 115, 205, 295, 385, 475];
        const maxY = Math.max(360, window.innerHeight - 160);
        const spots: { x: number; y: number }[] = [];
        for (const x of cols) {
            for (let y = 40; y <= maxY; y += 80) spots.push({ x, y });
        }
        return spots;
    };

    const repositionDesktop = (orderedIds: string[]) => {
        const spots = desktopGridSpots();
        const byId: Record<string, { x: number; y: number }> = {};
        orderedIds.forEach((id, i) => {
            if (spots[i]) byId[id] = spots[i];
        });
        setApps((prev) =>
            prev.map((app) =>
                app.location === "desktop" && byId[app.id]
                    ? { ...app, position: byId[app.id] }
                    : app
            )
        );
    };

    const cleanUp = () => {
        const ordered = apps
            .filter((app) => app.location === "desktop")
            .sort(
                (a, b) =>
                    a.position.x - b.position.x || a.position.y - b.position.y
            )
            .map((app) => app.id);
        repositionDesktop(ordered);
    };

    const isFolderId = (id: string) =>
        id === "folder" || id.startsWith("folder-");

    const nextFolderName = (existing: AppItem[]) => {
        const taken = new Set(
            existing
                .filter((app) => app.id.startsWith("folder-"))
                .map((app) => app.title)
        );
        if (!taken.has("untitled folder")) return "untitled folder";
        let n = 1;
        while (taken.has(`untitled folder ${n}`)) n += 1;
        return `untitled folder ${n}`;
    };

    const createFolder = () => {
        const id = `folder-${Date.now()}`;
        setApps((prev) => {
            const occupied = prev
                .filter((app) => app.location === "desktop")
                .map((app) => ({ ...app.position }));
            const spot = findFreeDesktopSpot(occupied);
            return [
                ...prev,
                {
                    id,
                    iconSrc: "/folder.png",
                    title: nextFolderName(prev),
                    position: spot,
                    location: "desktop",
                },
            ];
        });
        setRenamingId(id);
    };

    const sortBy = (key: "name" | "kind" | "date") => {
        const base = apps.filter((app) => app.location === "desktop");
        const ordered = [...base]
            .sort((a, b) => {
                if (key === "name") return a.title.localeCompare(b.title);
                if (key === "kind") return a.id.localeCompare(b.id);
                return 0;
            })
            .map((app) => app.id);
        repositionDesktop(ordered);
    };

    const [, dropRef] = useDrop(
        () => ({
            accept: "APP_ICON",
            drop: (item: { id: string }, monitor) => {
                if (monitor.didDrop()) return;

                const dragged = apps.find((app) => app.id === item.id);

                if (dragged && dragged.location !== "desktop") {
                    const clientOffset = monitor.getClientOffset();
                    const position = clientOffset
                        ? snapToGrid(clientOffset.x - 30, clientOffset.y - 30)
                        : dragged.position;
                    setApps((prev) =>
                        prev.map((app) =>
                            app.id === item.id
                                ? { ...app, location: "desktop", position }
                                : app
                        )
                    );
                    return;
                }

                const diff = monitor.getDifferenceFromInitialOffset();
                if (!diff) return;

                const movingIds = selectedIds.includes(item.id)
                    ? selectedIds
                    : [item.id];

                setApps((prev) =>
                    prev.map((app) =>
                        movingIds.includes(app.id) && app.location === "desktop"
                            ? {
                                  ...app,
                                  position: snapToGrid(
                                      app.position.x + diff.x,
                                      app.position.y + diff.y
                                  ),
                              }
                            : app
                    )
                );
            },
        }),
        [selectedIds, apps]
    );

    return (
        <div
            className="Desktop-container"
            ref={(node) => {
                dropRef(node);
                containerRef.current = node;
            }}
            onMouseDown={onDesktopMouseDown}
            onContextMenu={openMenu}
        >
            <div className="wallpaper" />
            <div className="desktop-surface">
                {apps
                    .filter((app) => app.location === "desktop")
                    .map((app) => (
                        <Apps
                            key={app.id}
                            id={app.id}
                            iconSrc={app.iconSrc}
                            title={app.title}
                            onClick={() => handleDesktopOpen(app.id)}
                            position={app.position}
                            selected={selectedIds.includes(app.id)}
                            onSelect={handleSelect}
                            onDropApp={
                                app.id === "folder"
                                    ? moveToFolder
                                    : app.id === "trash"
                                    ? moveToTrash
                                    : app.id.startsWith("folder-")
                                    ? (draggedId: string) =>
                                          moveSelectedTo(draggedId, app.id)
                                    : undefined
                            }
                            onContextMenu={openIconMenu}
                            renaming={renamingId === app.id}
                            onRenameCommit={renameApp}
                        />
                    ))}
                {marquee && (
                    <div
                        className="marquee-selection"
                        style={{
                            left: marquee.x,
                            top: marquee.y,
                            width: marquee.w,
                            height: marquee.h,
                        }}
                    />
                )}
                {openAboutMe && (
                    <AboutMeApp
                        isOpen={openAboutMe}
                        onClose={() => setOpenAboutMe(false)}
                        focusToken={focusTokens["about-me"]}
                    />
                )}
                {openAWS && (
                    <AWS
                        isOpen={openAWS}
                        onClose={() => setOpenAWS(false)}
                        focusToken={focusTokens["AWS"]}
                    />
                )}
                {openMyResume && (
                    <Resume
                        isOpen={openMyResume}
                        onClose={() => setOpenMyResume(false)}
                        focusToken={focusTokens["Resume"]}
                    />
                )}
                {openContactMe && (
                    <ContactMe
                        isOpen={openContactMe}
                        onClose={() => setOpenContactMe(false)}
                        focusToken={focusTokens["Contact"]}
                    />
                )}
                {openFolder && (
                    <ProjectsFolder
                        isOpen={openFolder}
                        onClose={() => setOpenFolder(false)}
                        apps={apps}
                        view={finderView}
                        onViewChange={setFinderView}
                        onOpenApp={handleAppClick}
                        onDropInView={moveToView}
                        onMoveTo={moveSelectedTo}
                        folders={apps
                            .filter((app) => app.id.startsWith("folder-"))
                            .map((app) => ({ id: app.id, title: app.title }))}
                        focusToken={focusTokens[finderView]}
                    />
                )}
                {openGaib && (
                    <GAIB
                        isOpen={openGaib}
                        onClose={() => setOpenGaib(false)}
                        focusToken={focusTokens["GAIB"]}
                    />
                )}
                {openWork && (
                    <WorkExperience
                        isOpen={openWork}
                        onClose={() => setOpenWork(false)}
                        focusToken={focusTokens["work"]}
                    />
                )}
                {openSkills && (
                    <SkillsApp
                        isOpen={openSkills}
                        onClose={() => setOpenSkills(false)}
                        focusToken={focusTokens["Skills"]}
                    />
                )}
                {openFigma && (
                    <FigmaClone
                        isOpen={openFigma}
                        onClose={() => setOpenFigma(false)}
                        focusToken={focusTokens["figma"]}
                    />
                )}
                {projectApps
                    .filter((project) => openProjects[project.id])
                    .map((project) => (
                        <ProjectApp
                            key={project.id}
                            isOpen
                            onClose={() =>
                                setOpenProjects((prev) => ({
                                    ...prev,
                                    [project.id]: false,
                                }))
                            }
                            focusToken={focusTokens[project.id]}
                            project={project}
                        />
                    ))}
            </div>
            {menu && (
                <div
                    className="ctx-backdrop"
                    onMouseDown={closeMenu}
                    onContextMenu={openMenu}
                >
                    <div
                        className="ctx-menu"
                        style={{ left: menu.x, top: menu.y }}
                        onMouseDown={(e) => e.stopPropagation()}
                        onContextMenu={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                        }}
                    >
                        <button
                            className="ctx-item"
                            onClick={() => {
                                createFolder();
                                closeMenu();
                            }}
                            onMouseEnter={() => setOpenSub(null)}
                        >
                            New Folder
                        </button>
                        <button
                            className="ctx-item ctx-disabled"
                            onClick={closeMenu}
                            onMouseEnter={() => setOpenSub(null)}
                        >
                            Paste Item
                        </button>
                        <div className="ctx-divider" />
                        <button
                            className="ctx-item"
                            onClick={closeMenu}
                            onMouseEnter={() => setOpenSub(null)}
                        >
                            Get Info
                        </button>
                        <button
                            className="ctx-item"
                            onClick={closeMenu}
                            onMouseEnter={() => setOpenSub(null)}
                        >
                            Change Wallpaper…
                        </button>
                        <button
                            className="ctx-item"
                            onClick={closeMenu}
                            onMouseEnter={() => setOpenSub(null)}
                        >
                            Edit Widgets…
                        </button>
                        <div className="ctx-divider" />
                        <button
                            className="ctx-item"
                            onClick={closeMenu}
                            onMouseEnter={() => setOpenSub(null)}
                        >
                            Use Stacks
                        </button>
                        <div
                            className="ctx-sub"
                            onMouseEnter={() => setOpenSub("sort")}
                        >
                            <button className="ctx-item ctx-has-sub">
                                <span>Sort By</span>
                                <span className="ctx-arrow">›</span>
                            </button>
                            {openSub === "sort" && (
                                <div className="ctx-menu ctx-submenu">
                                    <button
                                        className="ctx-item"
                                        onClick={closeMenu}
                                    >
                                        None
                                    </button>
                                    <div className="ctx-divider" />
                                    <button
                                        className="ctx-item"
                                        onClick={() => {
                                            sortBy("name");
                                            closeMenu();
                                        }}
                                    >
                                        Name
                                    </button>
                                    <button
                                        className="ctx-item"
                                        onClick={() => {
                                            sortBy("kind");
                                            closeMenu();
                                        }}
                                    >
                                        Kind
                                    </button>
                                    <button
                                        className="ctx-item"
                                        onClick={() => {
                                            sortBy("date");
                                            closeMenu();
                                        }}
                                    >
                                        Date Added
                                    </button>
                                    <button
                                        className="ctx-item"
                                        onClick={closeMenu}
                                    >
                                        Size
                                    </button>
                                    <button
                                        className="ctx-item"
                                        onClick={closeMenu}
                                    >
                                        Tags
                                    </button>
                                </div>
                            )}
                        </div>
                        <button
                            className="ctx-item"
                            onClick={() => {
                                cleanUp();
                                closeMenu();
                            }}
                            onMouseEnter={() => setOpenSub(null)}
                        >
                            Clean Up
                        </button>
                        <div
                            className="ctx-sub"
                            onMouseEnter={() => setOpenSub("cleanby")}
                        >
                            <button className="ctx-item ctx-has-sub">
                                <span>Clean Up By</span>
                                <span className="ctx-arrow">›</span>
                            </button>
                            {openSub === "cleanby" && (
                                <div className="ctx-menu ctx-submenu">
                                    <button
                                        className="ctx-item"
                                        onClick={() => {
                                            sortBy("name");
                                            closeMenu();
                                        }}
                                    >
                                        Name
                                    </button>
                                    <button
                                        className="ctx-item"
                                        onClick={() => {
                                            sortBy("kind");
                                            closeMenu();
                                        }}
                                    >
                                        Kind
                                    </button>
                                    <button
                                        className="ctx-item"
                                        onClick={() => {
                                            cleanUp();
                                            closeMenu();
                                        }}
                                    >
                                        Date Added
                                    </button>
                                    <button
                                        className="ctx-item"
                                        onClick={() => {
                                            cleanUp();
                                            closeMenu();
                                        }}
                                    >
                                        Size
                                    </button>
                                    <button
                                        className="ctx-item"
                                        onClick={() => {
                                            cleanUp();
                                            closeMenu();
                                        }}
                                    >
                                        Tags
                                    </button>
                                </div>
                            )}
                        </div>
                        <button
                            className="ctx-item"
                            onClick={closeMenu}
                            onMouseEnter={() => setOpenSub(null)}
                        >
                            Show View Options
                        </button>
                        <div className="ctx-divider" />
                        <div
                            className="ctx-sub"
                            onMouseEnter={() => setOpenSub("import")}
                        >
                            <button className="ctx-item ctx-has-sub">
                                <span className="ctx-import">
                                    <span className="ctx-phone">􀟜</span>
                                    Import from iPhone or iPad
                                </span>
                                <span className="ctx-arrow">›</span>
                            </button>
                            {openSub === "import" && (
                                <div className="ctx-menu ctx-submenu">
                                    <button
                                        className="ctx-item"
                                        onClick={closeMenu}
                                    >
                                        Take Photo
                                    </button>
                                    <button
                                        className="ctx-item"
                                        onClick={closeMenu}
                                    >
                                        Scan Documents
                                    </button>
                                    <button
                                        className="ctx-item"
                                        onClick={closeMenu}
                                    >
                                        Add Sketch
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
            {iconMenu && (
                <div
                    className="ctx-backdrop"
                    onMouseDown={closeMenu}
                    onContextMenu={(e) => {
                        e.preventDefault();
                        closeMenu();
                    }}
                >
                    <div
                        className="ctx-menu"
                        style={{ left: iconMenu.x, top: iconMenu.y }}
                        onMouseDown={(e) => e.stopPropagation()}
                        onContextMenu={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                        }}
                    >
                        <button
                            className="ctx-item"
                            onClick={() => {
                                handleAppClick(iconMenu.id);
                                closeMenu();
                            }}
                            onMouseEnter={() => setOpenSub(null)}
                        >
                            Open
                        </button>
                        {isFolderId(iconMenu.id) ? (
                            <button
                                className="ctx-item"
                                onClick={closeMenu}
                                onMouseEnter={() => setOpenSub(null)}
                            >
                                Paste Item
                            </button>
                        ) : (
                            <div
                                className="ctx-sub"
                                onMouseEnter={() => setOpenSub("openwith")}
                            >
                                <button className="ctx-item ctx-has-sub">
                                    <span>Open With</span>
                                    <span className="ctx-arrow">›</span>
                                </button>
                                {openSub === "openwith" && (
                                    <div className="ctx-menu ctx-submenu">
                                        <button
                                            className="ctx-item"
                                            onClick={() => {
                                                handleAppClick(iconMenu.id);
                                                closeMenu();
                                            }}
                                        >
                                            Preview
                                        </button>
                                        <button
                                            className="ctx-item"
                                            onClick={closeMenu}
                                        >
                                            App Store…
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                        <div className="ctx-divider" />
                        <button
                            className="ctx-item ctx-icon-row"
                            onClick={() => {
                                moveToTrash(iconMenu.id);
                                closeMenu();
                            }}
                            onMouseEnter={() => setOpenSub(null)}
                        >
                            <Trash2 className="ctx-glyph" size={15} />
                            <span>Move to Trash</span>
                        </button>
                        <div className="ctx-divider" />
                        <button
                            className="ctx-item"
                            onClick={closeMenu}
                            onMouseEnter={() => setOpenSub(null)}
                        >
                            Get Info
                        </button>
                        <button
                            className="ctx-item"
                            onClick={() => {
                                setRenamingId(iconMenu.id);
                                closeMenu();
                            }}
                            onMouseEnter={() => setOpenSub(null)}
                        >
                            Rename
                        </button>
                        <button
                            className="ctx-item"
                            onClick={closeMenu}
                            onMouseEnter={() => setOpenSub(null)}
                        >
                            Compress “
                            {apps.find((a) => a.id === iconMenu.id)?.title}”
                        </button>
                        <button
                            className="ctx-item"
                            onClick={closeMenu}
                            onMouseEnter={() => setOpenSub(null)}
                        >
                            Duplicate
                        </button>
                        <button
                            className="ctx-item"
                            onClick={closeMenu}
                            onMouseEnter={() => setOpenSub(null)}
                        >
                            Make Alias
                        </button>
                        <button
                            className="ctx-item"
                            onClick={() => {
                                handleAppClick(iconMenu.id);
                                closeMenu();
                            }}
                            onMouseEnter={() => setOpenSub(null)}
                        >
                            Quick Look
                        </button>
                        <button
                            className="ctx-item"
                            onClick={closeMenu}
                            onMouseEnter={() => setOpenSub(null)}
                        >
                            Copy
                        </button>
                        <div className="ctx-divider" />
                        <button
                            className="ctx-item ctx-icon-row"
                            onClick={closeMenu}
                            onMouseEnter={() => setOpenSub(null)}
                        >
                            <Share className="ctx-glyph" size={15} />
                            <span>Share…</span>
                        </button>
                        <div className="ctx-divider" />
                        <div
                            className="ctx-tags"
                            onMouseEnter={() => setOpenSub(null)}
                        >
                            {[
                                "#ff5f57",
                                "#febc2e",
                                "#ffd60a",
                                "#28c840",
                                "#0a84ff",
                                "#bf5af2",
                                "#8e8e93",
                            ].map((c) => (
                                <button
                                    key={c}
                                    className="ctx-dot"
                                    style={{ background: c }}
                                    onClick={closeMenu}
                                />
                            ))}
                        </div>
                        <button
                            className="ctx-item ctx-icon-row"
                            onClick={closeMenu}
                            onMouseEnter={() => setOpenSub(null)}
                        >
                            <Tag className="ctx-glyph" size={15} />
                            <span>
                                {isFolderId(iconMenu.id)
                                    ? "Customize Folder…"
                                    : "Tags…"}
                            </span>
                        </button>
                        <div className="ctx-divider" />
                        {isFolderId(iconMenu.id) && (
                            <div
                                className="ctx-sub"
                                onMouseEnter={() => setOpenSub("import")}
                            >
                                <button className="ctx-item ctx-has-sub ctx-icon-row">
                                    <Smartphone
                                        className="ctx-glyph"
                                        size={15}
                                    />
                                    <span className="ctx-grow">
                                        Import from iPhone or iPad
                                    </span>
                                    <span className="ctx-arrow">›</span>
                                </button>
                                {openSub === "import" && (
                                    <div className="ctx-menu ctx-submenu">
                                        <button
                                            className="ctx-item"
                                            onClick={closeMenu}
                                        >
                                            Take Photo
                                        </button>
                                        <button
                                            className="ctx-item"
                                            onClick={closeMenu}
                                        >
                                            Scan Documents
                                        </button>
                                        <button
                                            className="ctx-item"
                                            onClick={closeMenu}
                                        >
                                            Add Sketch
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                        <div
                            className="ctx-sub"
                            onMouseEnter={() => setOpenSub("quick")}
                        >
                            <button className="ctx-item ctx-has-sub ctx-icon-row">
                                <Settings className="ctx-glyph" size={15} />
                                <span className="ctx-grow">Quick Actions</span>
                                <span className="ctx-arrow">›</span>
                            </button>
                            {openSub === "quick" && (
                                <div className="ctx-menu ctx-submenu">
                                    <button
                                        className="ctx-item"
                                        onClick={closeMenu}
                                    >
                                        Rotate Left
                                    </button>
                                    <button
                                        className="ctx-item"
                                        onClick={closeMenu}
                                    >
                                        Markup
                                    </button>
                                    <button
                                        className="ctx-item"
                                        onClick={closeMenu}
                                    >
                                        Create PDF
                                    </button>
                                </div>
                            )}
                        </div>
                        {isFolderId(iconMenu.id) && (
                            <>
                                <div className="ctx-divider" />
                                <button
                                    className="ctx-item"
                                    onClick={closeMenu}
                                    onMouseEnter={() => setOpenSub(null)}
                                >
                                    Folder Actions Setup…
                                </button>
                                <button
                                    className="ctx-item"
                                    onClick={closeMenu}
                                    onMouseEnter={() => setOpenSub(null)}
                                >
                                    New Terminal at Folder
                                </button>
                                <button
                                    className="ctx-item"
                                    onClick={closeMenu}
                                    onMouseEnter={() => setOpenSub(null)}
                                >
                                    New Terminal Tab at Folder
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default DesktopContent;
