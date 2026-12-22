import { useVeyLocale } from "../../locale";
import React from "react";
import { VeyIcon } from "../VeyIcon/VeyIcon";
import "../../../../shared/menu.css";

export interface MenuItem {
  key: string;
  label: string;
  icon?: string;
  count?: number;
  disabled?: boolean;
}

export interface MenuCategory {
  key: string;
  label: string;
  children: MenuItem[];
}

export interface VeyMenuProps extends Omit<
  React.HTMLAttributes<HTMLElement>,
  "onChange" | "onSelect"
> {
  renderItem?: (item: MenuItem, selected: boolean) => React.ReactNode;
  ariaLabel?: string;
  /** 当前选中的菜单项 key */
  value: string;
  /** 菜单项列表 (带分组) */
  items: MenuCategory[];
  /** 绑定值改变事件 */
  onChange?: (key: string) => void;
}

export const VeyMenu: React.FC<VeyMenuProps> = ({
  ariaLabel,
  renderItem,
  onKeyDown,
  value,
  items = [],
  onChange,
  className = "",
  ...rest
}) => {
  const { messages } = useVeyLocale();

  const handleSelect = (key: string) => {
    onChange?.(key);
  };
  /** 仅在可用按钮之间移动焦点，不改变当前选中项。 */
  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const buttons = [
      ...event.currentTarget.querySelectorAll<HTMLButtonElement>(
        ".vl-menu-item-button:not(:disabled)",
      ),
    ];
    if (!buttons.length) return;
    const current = buttons.indexOf(
      document.activeElement as HTMLButtonElement,
    );
    const index =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? buttons.length - 1
          : (current + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) %
            buttons.length;
    event.preventDefault();
    buttons[index]?.focus();
  };

  return (
    <nav
      className={`vl-menu ${className}`.trim()}
      aria-label={ariaLabel ?? messages.controls.menu}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {items.map((category) => (
        <div key={category.key} className="vl-menu-group">
          <div className="vl-menu-group-title">{category.label}</div>
          <ul className="vl-menu-items">
            {category.children.map((item) => (
              <li
                key={item.key}
                className={`vl-menu-item ${item.disabled ? "is-disabled" : ""} ${value === item.key ? "is-active" : ""}`.trim()}
              >
                <button
                  type="button"
                  className="vl-menu-item-button"
                  aria-current={value === item.key ? "page" : undefined}
                  disabled={item.disabled}
                  data-key={item.key}
                  onClick={() => handleSelect(item.key)}
                >
                  {renderItem ? (
                    renderItem(item, value === item.key)
                  ) : (
                    <>
                      {item.icon && (
                        <VeyIcon
                          className="vl-menu-item-icon"
                          name={item.icon}
                          size={16}
                          decorative
                        />
                      )}
                      <span className="vl-menu-item-label">{item.label}</span>
                      {item.count != null && (
                        <span className="vl-menu-item-count">{item.count}</span>
                      )}
                    </>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
};
