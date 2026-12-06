/**
 * A 44px target around a control that is too small to be one, drawn without
 * changing how the control looks.
 *
 * The box is a fixed 44×44 centred on the control, not an inset around its
 * edges: an inset is arithmetic on the control's own size, so a 32px disc or a
 * 36px pill would silently shrink back under the minimum the day either changed
 * its height or border. The control's real box still counts — a 200px-wide link
 * keeps its full width and only gains height.
 *
 * The pseudo-element paints nothing, but pointer events on it belong to the
 * element that paints it. Two conditions on the caller:
 *
 *   - the element must be positioned (`relative` here, or `absolute` from the
 *     caller as on the save button — never both, since which wins is not the
 *     class order);
 *   - it must not already use `::before`, and the control must not stack two of
 *     these. `CardTitle`'s link is an `::after` overlay and takes no hit area.
 *
 * Where neighbours are closer than the box, its edges reach into the gap; check
 * the gap before using `hitArea` on a tightly packed row.
 */
export const hitArea =
  "before:absolute before:left-1/2 before:top-1/2 before:h-11 before:w-11 before:-translate-x-1/2 before:-translate-y-1/2 before:content-['']";

/**
 * The same target for a control that ends a block — a card's action line, a
 * photo credit under it. Growing downward only keeps the 14px the box would
 * otherwise take from the line above, which on a card is the description, and
 * the description sits under the card's own link.
 */
export const hitAreaBelow =
  "before:absolute before:left-1/2 before:top-0 before:h-11 before:w-11 before:-translate-x-1/2 before:content-['']";
