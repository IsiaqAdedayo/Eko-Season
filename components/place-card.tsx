import { imageSrcSet, imageUrl } from "../lib/media";
import type { CardPlace } from "../lib/place-cards";
import { ShortlistButton } from "./shortlist";
import {
  Card,
  CardCaption,
  CardEyebrow,
  CardLine,
  CardMedia,
  CardNote,
  CardTitle,
  photoZoom,
} from "./card";

/**
 * One place, presented as a photograph with its caption beneath it.
 *
 * The card itself is not a box: there is no panel, border or drop shadow. A
 * single rounded photograph sits on the page's own ground, and the words sit
 * under it in the same type as every other section — so a grid of cards reads
 * as part of the page rather than four white tiles laid over it. What lifts a
 * card on hover is the photograph (a slow 1.05 zoom), not the whole tile
 * jumping, which keeps a wall of them calm.
 *
 * The price band stays on the photograph because it is the one fact worth
 * reading before the name; the name gets to be the loudest thing below it,
 * with the area above in the guide's gilt eyebrow and the note under it.
 */
export function PlaceCard({ place }: { place: CardPlace }) {
  return (
    <Card>
      <CardMedia ground="sand">
        <img
          src={imageUrl(place.gallery[0], 900)}
          srcSet={imageSrcSet(place.gallery[0])}
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
          alt={
            place.illustrativePhoto
              ? `Illustrative photo — not ${place.name}`
              : place.name
          }
          loading="lazy"
          decoding="async"
          /* Most of the gallery is portrait — a 2:3 phone photo in a 4:3 frame
             loses half its height — and the subject of a night-out photograph
             sits above the middle. Cropping from 42% instead of dead centre
             keeps heads and faces in frame; landscape shots are cropped
             sideways, so this moves nothing for them. */
          className={`h-full w-full object-cover object-[50%_42%] ${photoZoom}`}
        />

        {/* The band is the naira sign repeated (₦ … ₦₦₦₦), and at 11px the
            glyph's crossbars reach the edge of its own advance width — set
            tight, four of them join into one continuous rule and the price
            reads as struck-through text. A little tracking separates each
            sign without turning the band into a word. */}
        <span className="absolute left-3 top-3 rounded-full bg-cream/95 px-2.5 py-1 text-[11px] font-medium tracking-[0.1em] text-ink shadow-[0_1px_2px_rgba(23,16,11,0.18)]">
          {place.price}
        </span>

        {/* An illustrative picture gets a badge, not a paragraph: the venue name
            should be the loudest thing on the card, and the explanation is long
            enough to bury it. The full note stays in the tooltip, for screen
            readers, and on the detail page. */}
        {place.illustrativePhoto ? (
          <span
            title={place.imageNote}
            className="absolute bottom-3 left-3 rounded-full bg-ink/70 px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-cream/90 backdrop-blur-sm"
          >
            Illustrative photo
            {place.imageNote ? (
              <span className="sr-only"> — {place.imageNote}</span>
            ) : null}
          </span>
        ) : null}

        {/* The ring matters over bright photography: a cream disc on a sunlit
            plate or a white interior has almost no edge of its own, and this
            is the one control on the card that has to be findable. */}
        <ShortlistButton
          kind="place"
          id={place.id}
          name={place.name}
          className="absolute right-3 top-3 z-20 ring-1 ring-ink/20"
        />
      </CardMedia>

      <CardCaption>
        <CardEyebrow>{place.area}</CardEyebrow>

        {/* The title's inset overlay is what makes the whole card tappable, so
            the photograph and the caption are one target. */}
        <CardTitle
          href={`/places/${place.id}`}
          label={`${place.name}, ${place.area}`}
        >
          {place.name}
        </CardTitle>

        <CardLine>{place.tagline}</CardLine>

        <CardNote>{place.note}</CardNote>

        {!place.illustrativePhoto && place.imageNote ? (
          <p className="line-clamp-1 pt-1 text-[10px] uppercase tracking-[0.1em] text-alert">
            {place.imageNote}
          </p>
        ) : null}
      </CardCaption>
    </Card>
  );
}
