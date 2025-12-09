import type { Hotel } from '../types/hotel';

export const HOTELS: Hotel[] = [
    {
        id: 1,
        name: 'Agoda Palace',
        city: 'Bangkok',
        price: 120,
        rating: 4.5,
        amenities: ['WiFi', 'Pool', 'Gym'],
        availability: { checkIn: '2025-01-15', checkOut: '2025-01-20' },
    },
    {
        id: 2,
        name: 'Seaside View',
        city: 'Phuket',
        price: 80,
        rating: 4.2,
        amenities: ['WiFi', 'Beach'],
        availability: { checkIn: '2025-01-10', checkOut: '2025-01-25' },
    },
    {
        id: 3,
        name: 'Mountain Stay',
        city: 'Chiang Mai',
        price: 100,
        rating: 4.8,
        amenities: ['WiFi', 'Gym', 'Spa'],
        availability: { checkIn: '2025-01-05', checkOut: '2025-01-30' },
    },
    {
        id: 4,
        name: 'Urban Loft',
        city: 'Bangkok',
        price: 150,
        rating: 4.6,
        amenities: ['WiFi', 'Pool'],
        availability: { checkIn: '2025-01-12', checkOut: '2025-01-18' },
    },
    {
        id: 5,
        name: 'Tropical Resort',
        city: 'Phuket',
        price: 200,
        rating: 4.9,
        amenities: ['WiFi', 'Pool', 'Beach', 'Spa'],
        availability: { checkIn: '2025-01-08', checkOut: '2025-01-22' },
    },
    {
        id: 6,
        name: 'Riverfront Suites',
        city: 'Bangkok',
        price: 110,
        rating: 4.1,
        amenities: ['WiFi', 'Gym'],
        availability: { checkIn: '2025-01-03', checkOut: '2025-01-12' },
    },
    {
        id: 7,
        name: 'Lagoon Villas',
        city: 'Phuket',
        price: 130,
        rating: 4.4,
        amenities: ['WiFi', 'Pool', 'Beach'],
        availability: { checkIn: '2025-01-15', checkOut: '2025-01-28' },
    },
    {
        id: 8,
        name: 'City Central',
        city: 'Bangkok',
        price: 90,
        rating: 4.0,
        amenities: ['WiFi'],
        availability: { checkIn: '2025-01-18', checkOut: '2025-01-26' },
    },
    {
        id: 9,
        name: 'Hilltop Escape',
        city: 'Chiang Mai',
        price: 140,
        rating: 4.7,
        amenities: ['WiFi', 'Gym', 'Spa'],
        availability: { checkIn: '2025-01-02', checkOut: '2025-01-18' },
    },
    {
        id: 10,
        name: 'Garden Boutique',
        city: 'Chiang Mai',
        price: 95,
        rating: 4.3,
        amenities: ['WiFi', 'Spa'],
        availability: { checkIn: '2025-01-06', checkOut: '2025-01-24' },
    },
    {
        id: 11,
        name: 'Harbor Lights',
        city: 'Phuket',
        price: 175,
        rating: 4.5,
        amenities: ['WiFi', 'Pool', 'Beach', 'Gym'],
        availability: { checkIn: '2025-01-11', checkOut: '2025-01-21' },
    },
    {
        id: 12,
        name: 'Skyline Hotel',
        city: 'Bangkok',
        price: 160,
        rating: 4.4,
        amenities: ['WiFi', 'Pool'],
        availability: { checkIn: '2025-01-09', checkOut: '2025-01-19' },
    },
    {
        id: 13,
        name: 'Old Town Inn',
        city: 'Chiang Mai',
        price: 70,
        rating: 3.9,
        amenities: ['WiFi'],
        availability: { checkIn: '2025-01-01', checkOut: '2025-01-15' },
    },
];

export const ALL_AMENITIES = Array.from(new Set(HOTELS.flatMap((h) => h.amenities)));

export const initialPriceBounds = (): [number, number] => {
    const prices = HOTELS.map((h) => h.price);
    return [Math.min(...prices), Math.max(...prices)];
};

