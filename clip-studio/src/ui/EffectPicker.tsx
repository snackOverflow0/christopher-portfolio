import { Ban } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { asset } from "../asset";
import { EFFECTS, type EffectGroup, findEffect, GROUPS } from "../ar/effects";

type Props = { effect: string | null; onEffect: (slug: string | null) => void; onlyColors: boolean; loading: boolean };

export function EffectPicker({ effect, onEffect, onlyColors, loading }: Props) {
  const groups = onlyColors ? GROUPS.filter((g) => g.id === "looks") : GROUPS;
  const [group, setGroup] = useState<EffectGroup>(() => findEffect(effect)?.group ?? groups[0].id);
  const list = useMemo(() => EFFECTS.filter((e) => e.group === group), [group]);
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    row.current?.querySelector<HTMLElement>("[aria-pressed=true]")?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [effect, group]);

  return (
    <section className="picker" aria-label="Effects">
      <div className="tabs" role="group" aria-label="Kinds of effects">
        {groups.map((g) => (
          <button key={g.id} type="button" aria-pressed={g.id === group} onClick={() => setGroup(g.id)}>{g.name}</button>
        ))}
      </div>
      <div className="effects" ref={row}>
        <button type="button" className="effect" aria-pressed={effect === null} onClick={() => onEffect(null)}>
          <span className="thumb none"><Ban aria-hidden /></span>
          <span>None</span>
        </button>
        {list.map((e) => (
          <button key={e.slug} type="button" className="effect" aria-pressed={effect === e.slug} onClick={() => onEffect(effect === e.slug ? null : e.slug)}>
            <span className="thumb" data-loading={(loading && effect === e.slug) || undefined} style={{ background: `linear-gradient(145deg, ${e.colors[0]}, ${e.colors[1]})` }}>
              <img src={asset(`effects/${e.slug}.webp`)} alt="" width="120" height="120" loading="lazy" onError={(event) => { event.currentTarget.hidden = true; }} />
            </span>
            <span>{e.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
