import { type KeyboardEvent, type ReactNode, useId, useLayoutEffect, useRef } from "react";
import { cx } from "../../internal/cx";
import { useIndicator } from "../../internal/useIndicator";
import type { SwitchOption } from "../SegmentedControl/SegmentedControl";

export interface TabsProps<T extends string> {
  tabs: readonly SwitchOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Names the tab list for assistive technologies. */
  label: string;
  /** One panel per tab, keyed by the tab's id. */
  panels: Readonly<Record<T, ReactNode>>;
  /**
   * Which panels are rendered. `all`, the default: every panel stays laid out, so the panels keep the tallest one's
   * height. `selected`: only the selected panel is rendered, and the panels take its height.
   */
  render?: "all" | "selected";
  className?: string;
}

/**
 * Tells the list whether its labels fit it. When they do not, the list gets `data-narrow`: its tabs may then shrink
 * below their labels. A label clipped by its tab ends with an ellipsis, and its tab offers the full label as tooltip.
 * A label's scroll width is its whole text, whatever box clips it, so the measure holds in both modes.
 */
function fitLabels(list: HTMLElement) {
  const tabs = [...list.querySelectorAll<HTMLElement>(".cpds-tabs__tab")];
  let natural = Math.max(tabs.length - 1, 0) * Number.parseFloat(getComputedStyle(list).columnGap);
  for (const tab of tabs) {
    const label = tab.querySelector<HTMLElement>(".cpds-tabs__label");
    if (label === null) continue;
    const style = getComputedStyle(tab);
    natural += label.scrollWidth + Number.parseFloat(style.paddingLeft) + Number.parseFloat(style.paddingRight);
  }
  if (natural > list.clientWidth) list.dataset["narrow"] = "";
  else delete list.dataset["narrow"];
  for (const tab of tabs) {
    const label = tab.querySelector<HTMLElement>(".cpds-tabs__label");
    if (label === null) continue;
    if (label.scrollWidth > label.clientWidth) tab.title = label.textContent;
    else tab.removeAttribute("title");
  }
}

/**
 * Tabs sharing the full width over their panels. With every panel rendered, the panels share one grid cell: only the
 * selected one shows, the others stay laid out but hidden and inert, so the cell keeps the tallest panel's height and
 * switching moves nothing below. With the selected panel only, the others are not rendered at all.
 */
export function Tabs<T extends string>({ tabs, value, onChange, label, panels, render = "all", className }: TabsProps<T>) {
  const prefix = useId();
  const list = useRef<HTMLDivElement>(null);
  // Declared before the indicator: the labels are fitted before the underline is placed on the tabs they set.
  useLayoutEffect(() => {
    const host = list.current;
    if (host === null) return;
    const observer = new ResizeObserver(() => {
      fitLabels(host);
    });
    observer.observe(host);
    return () => {
      observer.disconnect();
    };
  }, []);
  useLayoutEffect(() => {
    if (list.current !== null) fitLabels(list.current);
  }, [tabs]);
  useIndicator(list, '.cpds-tabs__tab[aria-selected="true"]', value, tabs);
  const move = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = tabs.length - 1;
    const target = { ArrowRight: index === last ? 0 : index + 1, ArrowLeft: index === 0 ? last : index - 1, Home: 0, End: last }[event.key];
    const next = target === undefined ? undefined : tabs[target];
    if (next === undefined) return;
    event.preventDefault();
    onChange(next.id);
    list.current?.querySelector<HTMLButtonElement>(`#${CSS.escape(`${prefix}-tab-${next.id}`)}`)?.focus();
  };
  return (
    <div className={cx("cpds-tabs", className)}>
      <div ref={list} role="tablist" aria-label={label} className="cpds-tabs__list">
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`${prefix}-tab-${tab.id}`}
            className="cpds-tabs__tab"
            aria-selected={tab.id === value}
            aria-controls={render === "all" || tab.id === value ? `${prefix}-panel-${tab.id}` : undefined}
            tabIndex={tab.id === value ? 0 : -1}
            onClick={() => {
              onChange(tab.id);
            }}
            onKeyDown={(event) => {
              move(event, index);
            }}
          >
            <span className="cpds-tabs__label">{tab.label}</span>
          </button>
        ))}
      </div>
      <div className="cpds-tabs__panels" data-render={render}>
        {tabs.filter((tab) => render === "all" || tab.id === value).map((tab) => (
          <div
            key={tab.id}
            role="tabpanel"
            id={`${prefix}-panel-${tab.id}`}
            aria-labelledby={`${prefix}-tab-${tab.id}`}
            className="cpds-tabs__panel"
            data-active={tab.id === value || undefined}
            inert={tab.id !== value}
          >
            {panels[tab.id]}
          </div>
        ))}
      </div>
    </div>
  );
}
