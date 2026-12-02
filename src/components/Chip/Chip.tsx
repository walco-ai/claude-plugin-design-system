import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../internal/cx";
import { IconButton } from "../IconButton/IconButton";
import { iconX } from "../Icon/icons";

export type ChipTone = "accent" | "neutral" | "outline";

export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  /** accent (something the user picked), neutral, or outline (on the surface, with a border). */
  tone?: ChipTone;
  /** Removes the chip; called by its remove button. */
  onRemove: () => void;
  /** The remove button's name, read by assistive technologies and shown as a tooltip, such as "Remove Invoice 42". */
  removeLabel: string;
  children: ReactNode;
}

/** A label joined to something, such as a selected item, with a button that removes it. */
export function Chip({ tone = "accent", onRemove, removeLabel, className, children, ...rest }: ChipProps) {
  return (
    <span className={cx("cpds-chip", `cpds-chip--${tone}`, className)} {...rest}>
      <span className="cpds-chip__label">{children}</span>
      <IconButton icon={iconX} label={removeLabel} className="cpds-chip__remove" onClick={onRemove} />
    </span>
  );
}
