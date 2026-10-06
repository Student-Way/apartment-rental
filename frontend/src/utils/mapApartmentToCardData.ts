import type { Apartment } from '@/types/apartment';

import type { ApartmentCardData } from '@/components/ApartmentCard/apartmentCard.types';

const apartmentPresentationData: Record<
  string,
  {
    rating: number;
    image: string;
    parking: boolean;
  }
> = {
  '1': {
    rating: 4.9,
    parking: true,
    image:
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=80',
  },
  '2': {
    rating: 4.8,
    parking: false,
    image:
      'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1000&q=80',
  },
  '3': {
    rating: 5.0,
    parking: true,
    image:
      'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=1000&q=80',
  },
  '4': {
    rating: 4.7,
    parking: false,
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=80',
  },
  '5': {
    rating: 4.9,
    parking: false,
    image:
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1000&q=80',
  },
  '6': {
    rating: 4.9,
    parking: true,
    image:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
  },
};

export function mapApartmentToCardData(
  apartment: Apartment,
): ApartmentCardData {
  const presentation =
    apartmentPresentationData[apartment.id];

  return {
    id: Number(apartment.id),
    title: apartment.title,
    city: apartment.city,
    address: apartment.address,
    rooms: apartment.rooms,
    area: apartment.area,
    guests: apartment.maxGuests,
    price: apartment.pricePerDay,
    rating: presentation?.rating ?? 0,
    image: presentation?.image ?? '',
    parking: presentation?.parking ?? false,
    description: apartment.description,
  };
}