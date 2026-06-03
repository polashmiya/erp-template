import React, { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, AlertCircle } from "lucide-react";
import * as LucideIcons from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

function getLucideIcon(iconName) {
  if (!iconName) return LucideIcons.LayoutGrid;
  const cleaned = iconName.replace(/[^a-zA-Z0-9]/g, "");
  return LucideIcons[cleaned] || LucideIcons.LayoutGrid;
}

function SidebarSkeleton() {
  return (
    <div className="flex flex-col gap-0.5 px-2 pt-2">
      {Array.from({ length: 7 }).map((_, i) => (
        <Skeleton key={i} className="h-8 w-full rounded-lg" />
      ))}
    </div>
  );
}

function SidebarError({ message }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-6 text-center">
      <AlertCircle className="h-7 w-7 text-destructive" />
      <p className="text-xs text-muted-foreground">{message}</p>
    </div>
  );
}

function CollapsedFlyout({ item, pos, onClose, onMouseEnter, onMouseLeave }) {
  const navigate = useNavigate();
  const location = useLocation();
  const children = item.secondLabelMenuList || [];

  return createPortal(
    <div
      style={{ top: pos.top, left: pos.left }}
      className="fixed z-50 min-w-44 rounded-lg border border-sidebar-border bg-sidebar shadow-lg py-1"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/50">
        {item.label}
      </div>
      {children.map((child) => {
        const isActive = location.pathname === child.strTo;
        return (
          <button
            key={child.intSecondLabelId}
            onClick={() => { navigate(child.strTo); onClose(); }}
            className={cn(
              "flex w-full items-center gap-2 px-3 py-1.5 text-[13px] transition-colors",
              isActive
                ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium"
                : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            )}
          >
            <span className={cn(
              "h-1 w-1 rounded-full shrink-0",
              isActive ? "bg-current" : "bg-sidebar-foreground/40"
            )} />
            {child.strLabel}
          </button>
        );
      })}
    </div>,
    document.body
  );
}

function NavItem({ item, collapsed, depth = 0 }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [flyoutOpen, setFlyoutOpen] = useState(false);
  const [flyoutPos, setFlyoutPos] = useState({ top: 0, left: 0 });
  const wrapperRef = useRef(null);
  const closeTimerRef = useRef(null);

  const children = item.secondLabelMenuList || [];
  const hasChildren = children.length > 0;
  const IconComp = getLucideIcon(item.iconName);

  const isActiveParent = children.some((c) => location.pathname === c.strTo);
  const isActive = !hasChildren && location.pathname === item.strTo;
  const highlighted = isActive || isActiveParent;

  function handleClick() {
    if (hasChildren) setOpen((p) => !p);
    else if (item.strTo) navigate(item.strTo);
  }

  function openFlyout() {
    clearTimeout(closeTimerRef.current);
    if (wrapperRef.current) {
      const rect = wrapperRef.current.getBoundingClientRect();
      setFlyoutPos({ top: rect.top, left: rect.right });
    }
    setFlyoutOpen(true);
  }

  function scheduleFlyoutClose() {
    closeTimerRef.current = setTimeout(() => setFlyoutOpen(false), 120);
  }

  function cancelFlyoutClose() {
    clearTimeout(closeTimerRef.current);
  }

  if (collapsed) {
    if (hasChildren) {
      return (
        <div ref={wrapperRef} onMouseEnter={openFlyout} onMouseLeave={scheduleFlyoutClose}>
          <button
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-lg transition-colors",
              isActiveParent
                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            )}
          >
            <IconComp className="h-4 w-4 shrink-0" />
          </button>
          {flyoutOpen && (
            <CollapsedFlyout
              item={item}
              pos={flyoutPos}
              onClose={() => setFlyoutOpen(false)}
              onMouseEnter={cancelFlyoutClose}
              onMouseLeave={scheduleFlyoutClose}
            />
          )}
        </div>
      );
    }

    return (
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={handleClick}
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-lg transition-colors",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <IconComp className="h-4 w-4 shrink-0" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right" className="text-xs font-medium">
            {item.label}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  if (depth > 0) {
    return (
      <button
        onClick={handleClick}
        className={cn(
          "flex w-full items-center gap-2 rounded-lg py-1.5 pr-3 text-[13px] transition-colors",
          "pl-[46px]",
          isActive
            ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium"
            : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground"
        )}
      >
        <span className={cn(
          "h-1 w-1 rounded-full shrink-0",
          isActive ? "bg-current" : "bg-sidebar-foreground/30"
        )} />
        <span className="flex-1 truncate text-left">{item.label || item.strLabel}</span>
      </button>
    );
  }

  return (
    <div>
      <button
        onClick={handleClick}
        className={cn(
          "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] font-medium transition-colors",
          highlighted
            ? "bg-sidebar-primary text-sidebar-primary-foreground"
            : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        )}
      >
        <span className={cn(
          "flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-md",
          highlighted ? "bg-white/20" : "bg-sidebar-accent"
        )}>
          <IconComp className="h-3.5 w-3.5" />
        </span>

        <span className="flex-1 truncate text-left">{item.label || item.strLabel}</span>

        {hasChildren && (
          <ChevronDown className={cn(
            "h-3.5 w-3.5 shrink-0 transition-transform duration-200",
            open && "rotate-180"
          )} />
        )}
      </button>

      {hasChildren && open && (
        <div className="mt-0.5 mb-0.5">
          {children.map((child) => (
            <NavItem
              key={child.intSecondLabelId}
              item={{ ...child, label: child.strLabel }}
              collapsed={false}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function Sidebar({ collapsed }) {
  const { menus, menusLoading, menusError } = useAuth();

  return (
    <aside
      className={cn(
        "flex flex-col bg-sidebar border-r border-sidebar-border transition-all duration-300 overflow-hidden shrink-0",
        collapsed ? "w-14" : "w-52"
      )}
    >
      <nav className="flex-1 overflow-y-auto py-2 px-2 flex flex-col gap-0.5">
        {menusLoading && <SidebarSkeleton />}

        {!menusLoading && menusError && <SidebarError message={menusError} />}

        {!menusLoading && !menusError && menus.length === 0 && !collapsed && (
          <p className="px-3 py-4 text-xs text-sidebar-foreground/50 text-center">
            No menu items found.
          </p>
        )}

        {!menusLoading &&
          !menusError &&
          menus.map((item) => (
            <NavItem key={item.firstLabelId} item={item} collapsed={collapsed} />
          ))}
      </nav>
    </aside>
  );
}
