/**
 * SERVICE_AREAS: the one curated list of towns CMG serves, grouped by county
 * (owner-approved list, 2026-12-15). Everything that names towns renders from
 * here: the home "Four counties" section, the About and Contact service-area
 * sections, the footer county links, and the JSON-LD `areaServed`. Edit the
 * list here only, so the visible copy and the structured data can't drift.
 */
export type ServiceCounty = {
  county: string;
  /** Anchor id of this county's group in the home page service-area section. */
  anchor: string;
  towns: readonly string[];
};

export const SERVICE_AREAS: readonly ServiceCounty[] = [
  {
    county: 'Morris County',
    anchor: 'towns-morris-county',
    towns: [
      'Randolph', 'Morristown', 'Madison', 'Chatham', 'Parsippany', 'Rockaway', 'Dover',
      'Mine Hill', 'Denville', 'Florham Park', 'Mendham',
    ],
  },
  {
    county: 'Essex County',
    anchor: 'towns-essex-county',
    towns: ['Livingston', 'West Orange', 'Montclair', 'Millburn', 'Caldwell', 'Verona'],
  },
  {
    county: 'Union County',
    anchor: 'towns-union-county',
    towns: ['Summit', 'Westfield', 'New Providence'],
  },
  {
    county: 'Sussex County',
    anchor: 'towns-sussex-county',
    towns: ['Sparta', 'Hopatcong', 'Byram', 'Newton'],
  },
];

/** County names in display order, e.g. "Morris County". */
export const SERVICE_COUNTIES = SERVICE_AREAS.map((area) => area.county);

/** Link to a county's town group, which lives in the home page section. */
export function countyHref(area: ServiceCounty): string {
  return `/#${area.anchor}`;
}

/**
 * JSON-LD `areaServed`: exactly the towns in SERVICE_AREAS, each as a City
 * contained in its county.
 */
export function buildAreaServed(): Record<string, unknown>[] {
  return SERVICE_AREAS.flatMap(({ county, towns }) =>
    towns.map((town) => ({
      '@type': 'City',
      name: `${town}, NJ`,
      containedInPlace: { '@type': 'AdministrativeArea', name: `${county}, NJ` },
    })),
  );
}
