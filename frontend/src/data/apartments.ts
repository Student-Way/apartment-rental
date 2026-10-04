import type { ApartmentCardData } from '@/components/ApartmentCard/apartmentCard.types';

export const apartments: ApartmentCardData[] = [
  {
    id: 1,
    title: 'Светлая квартира в центре',
    city: 'Москва',
    address: 'Арбат · ул. Новый Арбат',
    rooms: 2,
    area: 52,
    guests: 4,
    price: 4500,
    rating: 4.9,
    parking: true,
    description:
      'Светлая современная квартира в центре Москвы. Рядом метро, кафе, рестораны и основные достопримечательности.',
    image:
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 2,
    title: 'Современная квартира у парка',
    city: 'Москва',
    address: 'Сокол · Ленинградский проспект',
    rooms: 1,
    area: 38,
    guests: 2,
    price: 3800,
    rating: 4.8,
    parking: false,
    description:
      'Уютная квартира рядом с зелёным парком. Подходит для одного или двух гостей.',
    image:
      'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 3,
    title: 'Просторная квартира для семьи',
    city: 'Москва',
    address: 'Хамовники · ул. Усачёва',
    rooms: 3,
    area: 78,
    guests: 6,
    price: 6200,
    rating: 5.0,
    parking: true,
    description:
      'Большая квартира для семьи или компании. Просторная гостиная, три комнаты и удобное расположение.',
    image:
      'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 4,
    title: 'Уютная квартира рядом с метро',
    city: 'Москва',
    address: 'Таганка · ул. Земляной Вал',
    rooms: 2,
    area: 49,
    guests: 4,
    price: 4200,
    rating: 4.7,
    parking: false,
    description:
      'Уютная квартира рядом с метро и историческим центром города.',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 5,
    title: 'Минималистичная студия',
    city: 'Москва',
    address: 'Пресненский · ул. Красная Пресня',
    rooms: 1,
    area: 31,
    guests: 2,
    price: 3500,
    rating: 4.9,
    parking: false,
    description:
      'Компактная студия в современном стиле. Отличный вариант для короткой поездки.',
    image:
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 6,
    title: 'Большая квартира с видом',
    city: 'Москва',
    address: 'Замоскворечье · ул. Большая Татарская',
    rooms: 3,
    area: 84,
    guests: 6,
    price: 7100,
    rating: 4.9,
    parking: true,
    description:
      'Просторная квартира с красивым видом и всем необходимым для длительного проживания.',
    image:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
  },
];