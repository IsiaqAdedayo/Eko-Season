import { hitAreaBelow } from "../lib/touch-target";
import { sections } from "../data/sections";
import { allDishes, type Dish } from "../lib/dishes";
import { getPlace } from "../lib/place";
import {
  Card,
  CardAction,
  CardCaption,
  CardEyebrow,
  CardGrid,
  CardLine,
  CardMedia,
  CardNote,
  CardTitle,
  photoZoom,
} from "./card";

const plates = allDishes.filter((dish) => dish.kind !== "snack");
const snacks = allDishes.filter((dish) => dish.kind === "snack");

function DishCard({ dish, index }: { dish: Dish; index: number }) {
  const place =
    dish.kind === "plate" && dish.place ? getPlace(dish.place) : undefined;

  // The card opens the dish's own page, where the venue and the recipe live.
  const href = `/eat/${dish.id}`;
  const where = place ? `Served at ${place.name}` : dish.kind === "snack" ? dish.where : null;
  const permitted = dish.imageCredit.license === "Used with permission";

  return (
    /* A place card with a plate on it: photo on the sand ground, caption below,
       no panel and no lift. */
    <Card>
      <CardMedia>
        <img
          src={dish.image}
          alt={dish.imageAlt}
          loading="lazy"
          className={`h-full w-full object-cover ${photoZoom}`}
        />
      </CardMedia>

      <CardCaption>
        <CardEyebrow>{String(index + 1).padStart(2, "0")}</CardEyebrow>

        {/* The title's inset overlay is what makes the whole card tappable, so
            the photograph and the caption are one target. */}
        <CardTitle href={href} label={`${dish.name} — read about it`}>
          {dish.name}
        </CardTitle>

        {where && <CardLine>{where}</CardLine>}

        <CardNote className="flex-1">{dish.note}</CardNote>

        {/* A label, not a second link: the card already has one destination. */}
        <CardAction arrow="→">Read about it</CardAction>

        <a
          href={dish.imageCredit.page}
          target="_blank"
          rel="noreferrer"
          className={`relative z-20 mt-1 text-[10px] leading-snug text-muted underline-offset-2 hover:text-ink hover:underline ${hitAreaBelow}`}
        >
          {permitted
            ? `Recipe & photo: ${dish.imageCredit.author}`
            : `Photo: ${dish.imageCredit.author} / ${dish.imageCredit.license}`}
          <span aria-hidden> ↗</span>
        </a>
      </CardCaption>
    </Card>
  );
}

export function Dishes() {
  return (
    <section id="eat" className="bg-sand/60 px-6 py-20 text-ink sm:px-10 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-gilt-500">
              {sections.dishes.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl">
              {sections.dishes.title}
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-muted">
            Eight plates to plan a day around, and eight snacks Lagos eats
            standing up — with somewhere to have each one.
          </p>
        </div>

        <CardGrid columns={4} className="mt-10">
          {plates.map((dish, index) => (
            <DishCard key={dish.id} dish={dish} index={index} />
          ))}
        </CardGrid>

        <div className="mt-14 flex flex-col gap-3 border-t border-ink/10 pt-8 sm:flex-row sm:items-end sm:justify-between">
          <h3 className="font-display text-2xl sm:text-3xl">Snacks</h3>
          <p className="max-w-md text-sm leading-relaxed text-muted">
            Between meals is when Lagos eats best. Puff-puff from the fryer,
            meat pie from the bakery shelf, chin chin in the glovebox.
          </p>
        </div>

        <CardGrid columns={4} className="mt-8">
          {snacks.map((dish, index) => (
            <DishCard key={dish.id} dish={dish} index={index} />
          ))}
        </CardGrid>
      </div>
    </section>
  );
}
