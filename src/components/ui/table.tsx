import * as React from "react"

import { TableVerticalBordersContext } from "@/components/ui/table-context"
import { cn } from "@/lib/utils"

type TableSelection = {
  /** IDs of rows rendered on the current page. */
  rowIds: readonly string[]
  /** IDs selected across all pages. */
  selectedIds: readonly string[]
  /** Called when selection changes in the current page. */
  onSelectedIdsChange: (selectedIds: string[]) => void
}

type TableColumn = {
  /** Unique key shared by the header and all cells in a column. */
  key: string
  /** Horizontal alignment applied to every cell in the column. */
  alignment?: "left" | "center" | "right"
  /** Minimum width in pixels, shared by the header and body cells. */
  minWidth?: number
}

type TableProps = React.ComponentProps<"div"> & {
  /** Adds the standard table border. */
  bordered?: boolean
  /** Adds vertical borders between cells. */
  verticalBorders?: boolean
  /** Shared settings for table columns. */
  columns?: readonly TableColumn[]
  /** Minimum table width before horizontal scrolling is used. */
  minWidth?: React.CSSProperties["minWidth"]
  /** Enables selection of rows and of all rows on the current page. */
  selection?: TableSelection
  /** Allows a sticky header to remain visible while the page scrolls. */
  stickyHeader?: boolean
  /** Distance between the sticky header and the top of the viewport. */
  stickyHeaderOffset?: React.CSSProperties["top"]
}

const TableSelectionContext = React.createContext<TableSelection | null>(null)
const TableColumnsContext = React.createContext<readonly TableColumn[]>([])

function useTableSelection() {
  return React.useContext(TableSelectionContext)
}

function useTableColumns() {
  return React.useContext(TableColumnsContext)
}

/** Container for header and body rows composed from TableCell instances. */
function Table({ bordered = false, children, className, columns = [], minWidth, selection, stickyHeader = false, stickyHeaderOffset = 0, verticalBorders = false, style, ...props }: TableProps) {
  const stickyHeaderContentRef = React.useRef<HTMLDivElement>(null)
  const stickyHeaderRef = React.useRef<HTMLDivElement>(null)
  const bodyScrollRef = React.useRef<HTMLDivElement>(null)
  const tableChildren = React.Children.toArray(children)
  const stickyHeaderContent = stickyHeader ? tableChildren[0] : null
  const bodyChildren = stickyHeader ? tableChildren.slice(1) : tableChildren
  const resolvedMinWidth = minWidth ?? (
    columns.length > 0 && columns.every(column => column.minWidth !== undefined)
      ? columns.reduce((total, column) => total + column.minWidth!, bordered ? 2 : 0)
      : undefined
  )

  React.useLayoutEffect(() => {
    const header = stickyHeaderRef.current
    const body = bodyScrollRef.current
    if (!stickyHeader || !header || !body) return
    let frame = 0
    const update = () => {
      frame = 0
      const bodyRect = body.getBoundingClientRect()
      const inset = Math.min(bodyRect.height, Math.max(0, header.getBoundingClientRect().top - bodyRect.top))
      body.style.clipPath = inset > 0 ? `inset(${inset}px 0 0 0)` : ""
    }
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update) }
    const observer = new ResizeObserver(schedule)
    observer.observe(header)
    observer.observe(body)
    window.addEventListener("scroll", schedule, true)
    window.addEventListener("resize", schedule)
    update()
    return () => {
      observer.disconnect()
      window.removeEventListener("scroll", schedule, true)
      window.removeEventListener("resize", schedule)
      window.cancelAnimationFrame(frame)
      body.style.removeProperty("clip-path")
    }
  }, [stickyHeader, stickyHeaderOffset])

  return (
    <TableSelectionContext.Provider value={selection ?? null}>
      <TableColumnsContext.Provider value={columns}>
        <TableVerticalBordersContext.Provider value={verticalBorders}>
        {stickyHeader ? (
          <div
            {...props}
            className={cn("min-w-0", className)}
            role="table"
            style={style}
          >
            {stickyHeaderContent && (
              <div
                ref={stickyHeaderRef}
                className={cn(
                  "sticky z-20 overflow-x-clip bg-[color-mix(in_srgb,var(--rh-theme-fill-contrast-static)_75%,transparent)] backdrop-blur-[12px]",
                )}
                style={{ top: stickyHeaderOffset }}
              >
                <div
                  ref={stickyHeaderContentRef}
                  className={cn(
                    bordered && "rounded-t-[var(--rh-sizing-common-input-shape-border-radius)] border-x border-t border-b border-[var(--parser-border-light)]",
                  )}
                  style={{
                    minWidth: resolvedMinWidth,
                  }}
                >
                  {stickyHeaderContent}
                </div>
              </div>
            )}
            <div
              ref={bodyScrollRef}
              className="w-full overflow-x-auto"
              onScroll={(event) => {
                if (stickyHeaderContentRef.current) {
                  stickyHeaderContentRef.current.style.transform = `translateX(-${event.currentTarget.scrollLeft}px)`
                }
              }}
            >
              <div
                className={cn(
                  "flex min-w-max flex-col items-stretch rounded-b-[var(--rh-sizing-common-input-shape-border-radius)] overflow-visible [&>[role=row]:last-child]:overflow-hidden [&>[role=row]:last-child]:rounded-b-[var(--rh-sizing-common-input-shape-border-radius)]",
                  bordered && "border border-t-0 border-[var(--parser-border-light)]",
                )}
                style={{ ...style, minWidth: resolvedMinWidth }}
              >
                {bodyChildren}
              </div>
            </div>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <div
              {...props}
              className={cn(
                "flex min-w-max flex-col items-stretch rounded-[var(--rh-sizing-common-input-shape-border-radius)] overflow-hidden",
                bordered && "border border-[var(--parser-border-light)]",
                className,
              )}
              role="table"
              style={{ ...style, minWidth: resolvedMinWidth }}
            >
              {children}
            </div>
          </div>
        )}
        </TableVerticalBordersContext.Provider>
      </TableColumnsContext.Provider>
    </TableSelectionContext.Provider>
  )
}

export { Table }
export { useTableColumns, useTableSelection }
export type { TableColumn, TableProps, TableSelection }
