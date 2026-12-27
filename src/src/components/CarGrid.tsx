import type { Car } from '../types/car';
import { CarCard } from './CarCard';

interface CarGridProps {
  cars: Car[];
  sidebarVisible?: boolean;
}

export function CarGrid({ cars, sidebarVisible = false }: CarGridProps) {
  const gridCols = sidebarVisible
    ? 'grid-cols-1 md:grid-cols-2'
    : 'grid-cols-1 md:grid-cols-2 2xl:grid-cols-3';

  return (
    <div className={`grid gap-6 ${gridCols}`}>
      {cars.map((car) => (
        <CarCard key={car.id} car={car} />
      ))}
    </div>
  );
}
