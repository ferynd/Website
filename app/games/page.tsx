import Nav from '@/components/Nav';
import CatalogCard from '@/components/CatalogCard';
import { catalogueItems } from '@/app/lib/productManifest';

export default function GamesPage() {
  const games = catalogueItems('games');
  return (
    <main className="bg-bg text-text min-h-dvh">
      <Nav />
      <section className="container-tight py-16 sm:py-24">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-semibold bg-gradient-to-r from-accent to-purple text-transparent bg-clip-text">Games</h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-text-2">A collection of interactive projects and games.</p>
        </div>

        <div className="space-y-8">
          {games.map((game) => (
            <CatalogCard key={game.id} item={game} />
          ))}
        </div>
      </section>
    </main>
  );
}
