/**
 * Server-rendered JSON-LD. Unlike next/script with strategy="afterInteractive", this lands in the
 * initial HTML, so every crawler (not only JavaScript-rendering ones) can read the structured data.
 */
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // Escape "<" so page content can never close the script tag early.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\u003c') }}
    />
  );
}
