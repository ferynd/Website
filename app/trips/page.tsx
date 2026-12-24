import Nav from '@/components/Nav';
import CatalogCard from '@/components/CatalogCard';
import { catalogueItems } from '@/app/lib/productManifest';

export default function TripsPage() {
  const trips = catalogueItems('trips');
  return (
    <main className="bg-bg text-text min-h-dvh">
      <Nav />
      <section className="container-tight py-16 sm:py-24">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-semibold bg-gradient-to-r from-accent to-purple text-transparent bg-clip-text">Trips</h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-text-2">Published travel retrospectives and itineraries.</p>
        </div>

        <div className="space-y-8">
          {trips.map((trip) => (
            <CatalogCard key={trip.id} item={trip} />
          ))}
        </div>
      </section>
    </main>
  );
}
