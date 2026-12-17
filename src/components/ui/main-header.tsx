import * as React from "react";
import { Menu as MenuIcon } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { IconButton } from "@/components/ui/icon-button";
import { Menu } from "@/components/ui/menu";
import { MenuDivider } from "@/components/ui/menu-divider";
import { MenuItemSingleSelect } from "@/components/ui/menu-item-single-select";
import { Tab } from "@/components/ui/tab";
import { TabBar } from "@/components/ui/tab-bar";
import { useMenuOpen } from "@/hooks/use-menu-open";
import { cn } from "@/lib/utils";

const logoSrc = "/Rhood/assets/rhood-logo.svg";

type MainHeaderNavItem = {
  active?: boolean;
  href?: string;
  label: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  propNew?: boolean;
  state?: "default" | "hovered";
};

type MainHeaderProps = React.ComponentProps<"header"> & {
  appearance?: "default" | "overlay";
  button?: boolean;
  /** Controls the horizontal width of the header content. */
  contentWidth?: "full" | "container";
  controls?: boolean;
  logoHref?: string;
  navAlign?: "start" | "center" | "end";
  navItems?: MainHeaderNavItem[];
  resp?: "mob" | "desk";
};

const defaultNavItems: MainHeaderNavItem[] = [
  { active: true, label: "Набор базы" },
  { label: "Мои объекты" },
  { label: "Подборки" },
  { label: "Избранное" },
  { label: "Расширение" },
];

function MainHeader({
  appearance = "default",
  button = true,
  className,
  contentWidth = "full",
  controls = true,
  logoHref,
  navAlign = "center",
  navItems = defaultNavItems,
  resp = "desk",
  ...props
}: MainHeaderProps) {
  const isMobile = resp === "mob";
  const favoriteItem = navItems.find((item) => item.label === "Избранное");
  const primaryNavItems = [
    ...navItems.filter((item) => item.label === "Моя команда"),
    ...navItems.filter((item) => item.label !== "Избранное" && item.label !== "Моя команда"),
  ];
  const avatarItems: MainHeaderNavItem[] = [
    { label: "Профиль" },
    { label: "Статистика" },
    favoriteItem ?? { label: "Избранное" },
  ];
  function activateAvatarItem(item: MainHeaderNavItem) {
    setIsAvatarMenuOpen(false);
    if (item.href) window.location.href = item.href;
  }
  const contentWidthClass =
    contentWidth === "container"
      ? "rhood-layout-container"
      : "rhood-page-gutter";
  const avatarMenuRef = React.useRef<HTMLDivElement | null>(null);
  const [isAvatarMenuOpen, setIsAvatarMenuOpen] = useMenuOpen(avatarMenuRef);

  React.useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;

      if (!avatarMenuRef.current?.contains(target)) {
        setIsAvatarMenuOpen(false);
      }
    }

    if (isAvatarMenuOpen) {
      document.addEventListener("mousedown", handlePointerDown);
    }

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [isAvatarMenuOpen, setIsAvatarMenuOpen]);

  if (isMobile) {
    return (
      <header
        className={cn(
          "w-full overflow-hidden border-b border-[color:var(--rh-theme-border-light)]",
          appearance === "overlay" && "border-transparent bg-transparent",
          className,
        )}
        {...props}
      >
        <div
          className={cn(
            contentWidthClass,
            "flex h-14 items-center justify-between py-2",
          )}
        >
          {logoHref ? (
            <a aria-label="На главную" className="shrink-0" href={logoHref}>
              <img alt="Rhood" className={cn("h-6 w-auto", appearance === "overlay" && "brightness-0 invert")} src={logoSrc} />
            </a>
          ) : (
            <img alt="Rhood" className={cn("h-6 w-auto shrink-0", appearance === "overlay" && "brightness-0 invert")} src={logoSrc} />
          )}

          {button && (
            <IconButton
              appearance="inherit"
              aria-label="Open menu"
              className={appearance === "overlay" ? "text-[var(--rh-theme-text-neutral-primary-contrast)]" : "text-[var(--rh-theme-icon-neutral-primary)]"}
              icon={<MenuIcon aria-hidden="true" strokeWidth={2} />}
              size="md"
            />
          )}
        </div>
      </header>
    );
  }

  return (
    <header
      className={cn(
        "h-14 w-full border-b border-[color:var(--rh-theme-border-light)]",
        appearance === "overlay" && "border-transparent bg-transparent",
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          contentWidthClass,
          "relative flex h-full items-center gap-6",
        )}
      >
        <div className="flex shrink-0 items-center justify-start">
          {logoHref ? (
            <a aria-label="На главную" href={logoHref}>
              <img alt="Rhood" className={cn("h-7 w-auto", appearance === "overlay" && "brightness-0 invert")} src={logoSrc} />
            </a>
          ) : (
            <img
              alt="Rhood"
              className={cn("h-7 w-auto shrink-0", appearance === "overlay" && "brightness-0 invert")}
              src={logoSrc}
            />
          )}
        </div>

        <nav
          className={cn(
            "flex self-stretch",
            navAlign === "center" &&
              "absolute inset-y-0 left-1/2 -translate-x-1/2",
            navAlign === "end" && "ml-auto",
          )}
        >
          <TabBar className="h-full items-stretch border-b-0">
            {primaryNavItems.map((item) => {
              const label = (
                <span className="inline-flex items-center gap-1">
                  {item.label}
                  {item.propNew && (
                    <Badge>НОВОЕ</Badge>
                  )}
                </span>
              );
              const tab = (
                <Tab
                  appearance={appearance === "overlay" ? "contrast" : "default"}
                  className="h-full"
                  label={label}
                  selected={item.active}
                  state={item.state}
                />
              );

              return item.href ? (
                <a
                  aria-current={item.active ? "page" : undefined}
                  className="flex h-full cursor-pointer"
                  href={item.href}
                  key={item.label}
                >
                  {tab}
                </a>
              ) : (
                <button
                  aria-current={item.active ? "page" : undefined}
                  className="flex h-full cursor-pointer border-0 bg-transparent p-0"
                  key={item.label}
                  onClick={item.onClick}
                  type="button"
                >
                  {tab}
                </button>
              );
            })}
          </TabBar>
        </nav>

        {controls && (
          <div className="ml-auto flex h-[34px] shrink-0 items-center gap-2">
          <div ref={avatarMenuRef} className="relative shrink-0">
          <button
            aria-expanded={isAvatarMenuOpen}
            aria-haspopup="menu"
            aria-label="Профиль"
            className="cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rh-theme-text-brand)]"
            onClick={() => setIsAvatarMenuOpen((open) => !open)}
            type="button"
          >
            <Avatar size="32px" type="image" />
          </button>

          {isAvatarMenuOpen && (
            <Menu
              align="right"
              className="absolute right-0 top-full z-20 mt-1"
              role="menu"
            >
              {avatarItems.map((item) => (
                <MenuItemSingleSelect
                  icon={false}
                  key={item.label}
                  onClick={(event) => {
                    item.onClick?.(event as unknown as React.MouseEvent<HTMLButtonElement>);
                    activateAvatarItem(item);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      activateAvatarItem(item);
                    }
                  }}
                  rightSlot={false}
                  role="menuitem"
                  secondaryText={false}
                  selected={false}
                  tabIndex={0}
                >
                  {item.label}
                </MenuItemSingleSelect>
              ))}
              <MenuDivider className="w-full" />
              <MenuItemSingleSelect
                icon={false}
                onClick={() => setIsAvatarMenuOpen(false)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setIsAvatarMenuOpen(false);
                  }
                }}
                rightSlot={false}
                role="menuitem"
                secondaryText={false}
                selected={false}
                tabIndex={0}
              >
                Выход
              </MenuItemSingleSelect>
            </Menu>
          )}
          </div>
          </div>
        )}
      </div>
    </header>
  );
}

export { MainHeader };
export type { MainHeaderNavItem, MainHeaderProps };
