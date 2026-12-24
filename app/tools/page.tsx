import Nav from '@/components/Nav';
import CatalogCard from '@/components/CatalogCard';
import { catalogueItems } from '@/app/lib/productManifest';

export default function ToolsPage() {
  const tools = catalogueItems('tools');
  return (
    <main className="bg-bg text-text min-h-dvh">
      <Nav />
      <section className="container-tight py-16 sm:py-24">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-semibold bg-gradient-to-r from-accent to-purple text-transparent bg-clip-text">Tools &amp; Utilities</h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-text-2">A collection of useful apps I&apos;ve built.</p>
        </div>

        <div className="space-y-8">
          {tools.map((tool) => (
            <CatalogCard key={tool.id} item={tool} />
          ))}
        </div>
      </section>
    </main>
  );
}
