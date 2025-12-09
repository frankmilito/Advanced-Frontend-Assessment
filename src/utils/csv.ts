import type { Hotel } from '../types/hotel';

const escapeCsv = (value: string | number): string => {
    const str = String(value ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
};

export const downloadHotelsCsv = (hotels: Hotel[], filename = 'hotels.csv'): void => {
    if (!hotels.length) return;

    const headers = ['Name', 'City', 'Price', 'Rating', 'Amenities', 'Check-in', 'Check-out'];
    const rows = hotels.map((hotel) =>
        [
            escapeCsv(hotel.name),
            escapeCsv(hotel.city),
            escapeCsv(hotel.price),
            escapeCsv(hotel.rating.toFixed(1)),
            escapeCsv(hotel.amenities.join(' | ')),
            escapeCsv(hotel.availability.checkIn),
            escapeCsv(hotel.availability.checkOut),
        ].join(','),
    );

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
};

