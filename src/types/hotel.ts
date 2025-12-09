export type Hotel = {
    id: number;
    name: string;
    city: string;
    price: number;
    rating: number;
    amenities: string[];
    availability: {
        checkIn: string; // ISO date string
        checkOut: string;
    };
};

export type SortDirection = 'asc' | 'desc';
export type SortField = 'price' | 'rating' | 'name' | 'city';

export type SortConfig = {
    field: SortField;
    direction: SortDirection;
};

export type DateRange = { checkIn: string; checkOut: string };

export type FiltersState = {
    search: string;
    priceRange: [number, number];
    amenities: string[];
    minRating: number;
    dateRange: DateRange | null;
    sortPrimary: SortConfig;
    sortSecondary: SortConfig | null;
    page: number;
};

