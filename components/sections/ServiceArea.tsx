import { SITE_CONFIG } from '@/lib/constants';
import { SERVICE_AREAS } from '@/lib/service-area';

/** Type moment: the four counties set large, each with its towns from SERVICE_AREAS. */
export default function ServiceArea() {
  return (
    <section className="py-20 lg:py-28" data-testid="home-service-area" aria-labelledby="area-heading">
      <div className="wrap">
        <h2 id="area-heading" className="max-w-[18ch]">
          Four counties from our base in {SITE_CONFIG.address.city}
        </h2>
        <ul className="mt-12 border-t border-cmg-ink/15">
          {SERVICE_AREAS.map((area) => (
            <li
              key={area.county}
              id={area.anchor}
              data-testid={area.anchor}
              className="grid gap-2 border-b border-cmg-ink/15 py-6 lg:grid-cols-12 lg:items-baseline lg:gap-6"
            >
              <h3 className="font-display text-5xl font-normal leading-none tracking-[-0.04em] text-cmg-ink sm:text-6xl lg:col-span-6 lg:text-[5.5rem]">
                {area.county.replace(' County', '')}
                <span className="sr-only"> County, NJ</span>
              </h3>
              <p className="text-base text-cmg-gray lg:col-span-6">{area.towns.join(', ')}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
