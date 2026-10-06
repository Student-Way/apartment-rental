import type { Apartment } from '@/types/apartment';

export const mockApartments: Apartment[] = [
  {
    id: '1',
    title: 'Светлая квартира в центре',
    description:
      'Светлая современная квартира в центре Москвы. Рядом метро, кафе, рестораны и основные достопримечательности.',
    city: 'Москва',
    address: 'Арбат · ул. Новый Арбат',
    rooms: 2,
    area: 52,
    maxGuests: 4,
    pricePerDay: 4500,
    status: 'AVAILABLE',
  },
  {
    id: '2',
    title: 'Современная квартира у парка',
    description:
      'Уютная квартира рядом с зелёным парком. Подходит для одного или двух гостей.',
    city: 'Москва',
    address: 'Сокол · Ленинградский проспект',
    rooms: 1,
    area: 38,
    maxGuests: 2,
    pricePerDay: 3800,
    status: 'AVAILABLE',
  },
  {
    id: '3',
    title: 'Просторная квартира для семьи',
    description:
      'Большая квартира для семьи или компании. Просторная гостиная, три комнаты и удобное расположение.',
    city: 'Москва',
    address: 'Хамовники · ул. Усачёва',
    rooms: 3,
    area: 78,
    maxGuests: 6,
    pricePerDay: 6200,
    status: 'AVAILABLE',
  },
  {
    id: '4',
    title: 'Уютная квартира рядом с метро',
    description:
      'Уютная квартира рядом с метро и историческим центром города.',
    city: 'Москва',
    address: 'Таганка · ул. Земляной Вал',
    rooms: 2,
    area: 49,
    maxGuests: 4,
    pricePerDay: 4200,
    status: 'AVAILABLE',
  },
  {
    id: '5',
    title: 'Минималистичная студия',
    description:
      'Компактная студия в современном стиле. Отличный вариант для короткой поездки.',
    city: 'Москва',
    address: 'Пресненский · ул. Красная Пресня',
    rooms: 1,
    area: 31,
    maxGuests: 2,
    pricePerDay: 3500,
    status: 'AVAILABLE',
  },
  {
    id: '6',
    title: 'Большая квартира с видом',
    description:
      'Просторная квартира с красивым видом и всем необходимым для длительного проживания.',
    city: 'Москва',
    address: 'Замоскворечье · ул. Большая Татарская',
    rooms: 3,
    area: 84,
    maxGuests: 6,
    pricePerDay: 7100,
    status: 'AVAILABLE',
  },
];