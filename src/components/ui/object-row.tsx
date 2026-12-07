import * as React from "react";
import { createPortal } from "react-dom";
import { Copy, Flame, MessageSquareText, MoreHorizontal, Phone, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Chip } from "@/components/ui/chip";
import { ButtonFavorite } from "@/components/ui/button-favorite";
import { IconButton } from "@/components/ui/icon-button";
import { Link } from "@/components/ui/link";
import { Menu } from "@/components/ui/menu";
import { MenuItemSingleSelect } from "@/components/ui/menu-item-single-select";
import { ObjectPriceCell, type ObjectPriceColor } from "@/components/ui/object-price-cell";
import type { PriceHistoryEntry } from "@/components/ui/price-history";
import { ObjectIndicatorContent } from "@/components/ui/object-indicator-content";
import { objectTableColumnWidths } from "@/components/ui/object-table-columns";
import { TableCell } from "@/components/ui/table-cell";
import { TableRow } from "@/components/ui/table-row";

type ObjectRowColumn =
  | "address"
  | "rooms"
  | "area"
  | "landArea"
  | "floor"
  | "buyer"
  | "call"
  | "price"
  | "pricePerM2"
  | "pricePerSotka"
  | "liquidity"
  | "source"
  | "author"
  | "publishedAt"
  | "actualizedAt"
  | "status"
  | "duplicates"
  | "savedAt"
  | "crmStatus"
  | "id"
  | "actions";

type ObjectRowPriceColor = ObjectPriceColor;

type ObjectRowIndicator = {
  icon: "flame" | "—";
  traits: string[];
};

type ObjectRowProps = {
  children?: React.ReactNode;
  id: string;
  specs: string;
  address: string;
  buyerCount: number;
  price: number;
  pricePerArea: number;
  priceColor?: ObjectRowPriceColor;
  priceHistory?: readonly PriceHistoryEntry[];
  liquidity: string;
  source: string;
  sourceHref: string;
  author: string;
  publishedAt: string;
  status: string;
  indicator?: ObjectRowIndicator;
  selected?: boolean;
  viewed?: boolean;
  hiddenColumns?: ReadonlySet<ObjectRowColumn>;
  onOpen?: () => void;
  onHover?: () => void;
  onCall?: () => void;
  showCall?: boolean;
  showActions?: boolean;
  commentsCount?: number;
  onCommentsClick?: () => void;
};


function ObjectRow({
  children,
  id,
  specs,
  address,
  buyerCount,
  price,
  pricePerArea,
  priceColor = "neutral",
  priceHistory = [],
  liquidity,
  source,
  sourceHref,
  author,
  publishedAt,
  status,
  indicator,
  selected = false,
  viewed = false,
  hiddenColumns = new Set(),
  onOpen,
  onHover,
  onCall,
  showCall = true,
  showActions = false,
  commentsCount,
  onCommentsClick,
}: ObjectRowProps) {
  const [isFavorite, setIsFavorite] = React.useState(false);
  const [isDuplicate, setIsDuplicate] = React.useState(false);
  const [isActionsMenuOpen, setIsActionsMenuOpen] = React.useState(false);
  const [actionsMenuPosition, setActionsMenuPosition] = React.useState<{ top: number; right: number } | null>(null);
  const actionsTriggerRef = React.useRef<HTMLButtonElement>(null);
  const actionsMenuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!isActionsMenuOpen) return;

    function handlePointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (actionsTriggerRef.current?.contains(target) || actionsMenuRef.current?.contains(target)) return;
      setIsActionsMenuOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsActionsMenuOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isActionsMenuOpen]);

  function toggleActionsMenu() {
    if (isActionsMenuOpen) {
      setIsActionsMenuOpen(false);
      return;
    }

    const rect = actionsTriggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setActionsMenuPosition({ top: rect.bottom + 4, right: window.innerWidth - rect.right });
    setIsActionsMenuOpen(true);
  }

  return (
      <TableRow
        aria-selected={selected || undefined}
        className={selected ? "bg-[var(--rh-theme-fill-brand-selected)] hover:bg-[var(--rh-theme-surface-neutral-hover)]" : undefined}
        hover={Boolean(onOpen)}
        onClick={onOpen}
        onFocus={onHover}
        onMouseEnter={onHover}
      >
      <TableCell
        column="selection"
        onClick={(event) => event.stopPropagation()}
        paddingX
        role="body"
        rowId={id}
        type="checkbox"
        width={objectTableColumnWidths.selection}
      />

      <TableCell
        className="min-w-[300px]"
        column="address"
        helpIcon={indicator?.icon === "flame"}
        helpTooltip={indicator?.icon === "flame" ? (
          <ObjectIndicatorContent traits={indicator.traits} />
        ) : undefined}
        custom
        role="body"
        type="text"
        width="fill"
      >
        <div className="flex min-h-5 min-w-0 w-full flex-col rh-typography-b2">
          <div className="flex min-h-5 items-center gap-1">
            {indicator?.icon === "flame" && <Flame aria-label="Огонь" className="size-[var(--rh-sizing-typography-line-height-sm)] shrink-0 text-[#C09D7A]" fill="currentColor" />}
            <Link
              href="#object-info"
              onClick={(event) => {
                event.stopPropagation();
                if (onOpen) {
                  event.preventDefault();
                  onOpen();
                }
              }}
              tone={viewed ? "secondary" : "neutral"}
              size="b2m"
            >
              {specs}
            </Link>
            {viewed && <Badge appearance="muted" className="shrink-0" color="neutral">Просмотрен</Badge>}
          </div>
          <p className="truncate text-[var(--rh-theme-text-neutral-secondary)]" title={address}>{address}</p>
        </div>
      </TableCell>

      {!hiddenColumns.has("buyer") && (
        <TableCell column="buyer" custom role="body" type="number" width={objectTableColumnWidths.buyer}>
          <p className="w-full rh-typography-b2-mono text-right">{buyerCount}</p>
        </TableCell>
      )}

      {showCall && <TableCell buttonSize="xsm" column="call" custom role="body" type="button" verticalAlign="top" width={objectTableColumnWidths.call}>
        <div className="grid">
          <IconButton
            appearance="contrast"
            aria-label="Позвонить"
            className="col-start-1 row-start-1 justify-self-center"
            icon={<Phone aria-hidden="true" strokeWidth={2} />}
            onClick={(event) => {
              event.stopPropagation();
              onCall?.();
            }}
            size="xsm"
          />
        </div>
      </TableCell>}

      {!hiddenColumns.has("price") && (
        <ObjectPriceCell
          price={price}
          priceColor={priceColor}
          priceHistory={priceHistory}
          pricePerArea={pricePerArea}
        />
      )}

      {!hiddenColumns.has("liquidity") && (
        <TableCell column="liquidity" custom role="body" type="chip" width={152}>
          <Chip appearance="muted" className="self-start" color="neutral" icon={false} propDelete={false} size="sm">
            {liquidity}
          </Chip>
        </TableCell>
      )}

      {!hiddenColumns.has("source") && (
        <TableCell column="source" custom role="body" type="text" width={objectTableColumnWidths.source}>
          <div className="flex min-h-5 min-w-0 flex-col rh-typography-b2">
            <Link href={sourceHref} onClick={(event) => event.stopPropagation()} rel="noreferrer" size="b2" tone="secondary" target="_blank">
              {source}
            </Link>
            <p className="truncate text-[var(--parser-text-neutral-secondary)]" title={author}>{author}</p>
          </div>
        </TableCell>
      )}

      {!hiddenColumns.has("publishedAt") && (
        <TableCell className="tabular-nums" column="publishedAt" custom role="body" type="text" width={objectTableColumnWidths.publishedAt}>
          <p className="rh-typography-b2 whitespace-nowrap text-[var(--rh-theme-text-neutral-secondary)]" title={publishedAt}>
            {publishedAt.split(", ").map((part, index) => <React.Fragment key={index}>{index > 0 && <br />}{part}</React.Fragment>)}
          </p>
        </TableCell>
      )}

      {!hiddenColumns.has("status") && (
        <TableCell column="status" custom role="body" type="text" width={objectTableColumnWidths.status}>
          <p className="rh-typography-b2 text-[var(--rh-theme-text-neutral-secondary)]" title={status}>
            {status === "Еще не звонили из Rhood" ? "Ещё не звонили" : status}
          </p>
        </TableCell>
      )}
      {showActions && (
        <TableCell column="actions" custom role="body" type="button" width={objectTableColumnWidths.actions}>
          <ButtonFavorite
            aria-label={isFavorite ? "Убрать из избранного" : "Добавить в избранное"}
            checked={isFavorite}
            iconOnly
            onClick={(event) => {
              event.stopPropagation();
              setIsFavorite((value) => !value);
            }}
            size="xsm"
          />
          <Button
            aria-label={commentsCount === undefined ? "Посмотреть комментарии" : `Посмотреть комментарии: ${commentsCount}`}
            appearance="ghost"
            endIcon={false}
            iconOnly={commentsCount === undefined}
            startIcon={<MessageSquareText aria-hidden="true" />}
            onClick={(event) => {
              event.stopPropagation();
              onCommentsClick?.();
            }}
            size="xsm"
          >
            {commentsCount}
          </Button>
          <IconButton
            aria-expanded={isActionsMenuOpen}
            aria-haspopup="menu"
            aria-label="Дополнительные действия"
            appearance="contrast"
            className="p-[var(--spacing)]"
            icon={<MoreHorizontal aria-hidden="true" />}
            onClick={(event) => {
              event.stopPropagation();
              toggleActionsMenu();
            }}
            ref={actionsTriggerRef}
            size="xsm"
          />
          {isActionsMenuOpen && actionsMenuPosition && createPortal(
            <Menu
              align="right"
              aria-label="Действия с объектом"
              className="fixed z-50"
              ref={actionsMenuRef}
              role="menu"
              style={actionsMenuPosition}
            >
              <MenuItemSingleSelect
                icon={<Copy aria-hidden="true" className="size-5" />}
                onClick={() => {
                  void navigator.clipboard?.writeText(id);
                  setIsActionsMenuOpen(false);
                }}
                role="menuitem"
                rightSlot={false}
                secondaryText={false}
                selected={false}
              >
                Скопировать код
              </MenuItemSingleSelect>
              <MenuItemSingleSelect
                icon={<TriangleAlert aria-hidden="true" className="size-5" />}
                onClick={() => {
                  setIsDuplicate((value) => !value);
                  setIsActionsMenuOpen(false);
                }}
                role="menuitem"
                rightSlot={false}
                secondaryText={false}
                selected={false}
              >
                {isDuplicate ? "Убрать отметку дубля" : "Дубль"}
              </MenuItemSingleSelect>
            </Menu>,
            document.body,
          )}
        </TableCell>
      )}
      {children}
      </TableRow>
  );
}

export { ObjectRow };
export type { ObjectRowColumn, ObjectRowPriceColor, ObjectRowProps };
