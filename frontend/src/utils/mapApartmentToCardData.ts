import type { Apartment } from '@/types/apartment';

import type { ApartmentCardData } from '@/components/ApartmentCard/apartmentCard.types';

export function mapApartmentToCardData(
  apartment: Apartment,
): ApartmentCardData {
  return {
    id: apartment.id,
    title: apartment.title,
    city: apartment.city,
    address: apartment.address,
    rooms: apartment.rooms,
    area: apartment.area,
    guests: apartment.maxGuests,
    price: apartment.pricePerDay,
    rating: apartment.rating,
    image: apartment.imageUrl,
    parking: apartment.hasParking,
    description: apartment.description,
    status: apartment.status,
  };
}
