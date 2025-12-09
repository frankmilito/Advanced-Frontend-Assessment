import { useCallback, useEffect, useMemo, useState } from 'react';
import { ALL_AMENITIES, initialPriceBounds } from '../data/hotels';
import type { DateRange, FiltersState, SortConfig, SortDirection, SortField } from '../types/hotel';

const STORAGE_KEY = 'hotel_filters_v1';

const parseNumber = (value: string | null, fallback: number): number => {
    const num = Number(value);
    return Number.isFinite(num) ? num : fallback;
};

const parseSort = (value: string | null, fallback: SortConfig): SortConfig => {
    if (!value) return fallback;
    const [field, direction] = value.split(':');
    if (!field || (direction !== 'asc' && direction !== 'desc')) return fallback;
    if (!['price', 'rating', 'name', 'city'].includes(field)) return fallback;
    return { field: field as SortField, direction: direction as SortDirection };
};

export const isValidDateRange = (range: DateRange | null): boolean => {
    if (!range) return true;
    const { checkIn, checkOut } = range;
    if (!checkIn || !checkOut) return false;
    return new Date(checkIn) <= new Date(checkOut);
};

export const hydrateFilters = (defaultState: FiltersState): FiltersState => {
    const params = new URLSearchParams(window.location.search);
    const stored = localStorage.getItem(STORAGE_KEY);
    const fromStorage: Partial<FiltersState> | null = stored ? JSON.parse(stored) : null;

    const priceParam = params.get('price') || fromStorage?.priceRange?.join('-');
    const [minPriceDefault, maxPriceDefault] = defaultState.priceRange;
    const [minPrice, maxPrice] = priceParam?.split('-') ?? [];

    const dateRange: DateRange | null =
        params.get('checkIn') && params.get('checkOut')
            ? { checkIn: params.get('checkIn')!, checkOut: params.get('checkOut')! }
            : fromStorage?.dateRange ?? null;

    return {
        ...defaultState,
        ...fromStorage,
        search: params.get('q') ?? fromStorage?.search ?? defaultState.search,
        amenities: params.get('amenities')?.split(',').filter(Boolean) ?? fromStorage?.amenities ?? [],
        minRating: parseNumber(params.get('rating'), fromStorage?.minRating ?? defaultState.minRating),
        priceRange: [
            parseNumber(minPrice ?? null, minPriceDefault),
            parseNumber(maxPrice ?? null, maxPriceDefault),
        ],
        sortPrimary: parseSort(params.get('sort'), fromStorage?.sortPrimary ?? defaultState.sortPrimary),
        sortSecondary: parseSort(
            params.get('sort2'),
            fromStorage?.sortSecondary ?? defaultState.sortSecondary ?? defaultState.sortPrimary,
        ),
        dateRange,
        page: parseNumber(params.get('page'), fromStorage?.page ?? defaultState.page),
    };
};

const serializeFilters = (filters: FiltersState): URLSearchParams => {
    const params = new URLSearchParams();
    if (filters.search) params.set('q', filters.search);
    if (filters.amenities.length) params.set('amenities', filters.amenities.join(','));
    if (filters.minRating > 0) params.set('rating', String(filters.minRating));
    params.set('price', `${filters.priceRange[0]}-${filters.priceRange[1]}`);
    params.set('sort', `${filters.sortPrimary.field}:${filters.sortPrimary.direction}`);
    if (filters.sortSecondary) {
        params.set('sort2', `${filters.sortSecondary.field}:${filters.sortSecondary.direction}`);
    }
    if (filters.dateRange) {
        params.set('checkIn', filters.dateRange.checkIn);
        params.set('checkOut', filters.dateRange.checkOut);
    }
    if (filters.page > 1) params.set('page', String(filters.page));
    return params;
};

export function useHotelFilters() {
    console.log(initialPriceBounds())
    const defaultState: FiltersState = useMemo(
        () => ({
            search: '',
            priceRange: initialPriceBounds(),
            amenities: [],
            minRating: 0,
            dateRange: null,
            sortPrimary: { field: 'price', direction: 'asc' },
            sortSecondary: null,
            page: 1,
        }),
        [],
    );

    const [filters, setFilters] = useState<FiltersState>(() => hydrateFilters(defaultState));

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(filters));
        const params = serializeFilters(filters);
        const newUrl = `${window.location.pathname}?${params.toString()}`;
        window.history.replaceState(null, '', newUrl);
    }, [filters]);

    const setPartial = useCallback(
        (partial: Partial<FiltersState>) =>
            setFilters((prev) => ({
                ...prev,
                ...partial,
                page: partial.page ?? 1,
            })),
        [],
    );

    const resetFilters = useCallback(() => setFilters(defaultState), [defaultState]);

    const activeCount = useMemo(() => {
        let count = 0;
        if (filters.search) count += 1;
        if (filters.amenities.length) count += 1;
        if (filters.minRating > 0) count += 1;
        const [minDefault, maxDefault] = defaultState.priceRange;
        if (filters.priceRange[0] > minDefault || filters.priceRange[1] < maxDefault) count += 1;
        if (filters.dateRange) count += 1;
        if (filters.sortSecondary) count += 1;
        return count;
    }, [filters, defaultState.priceRange]);

    return { filters, setPartial, resetFilters, activeCount, amenitiesOptions: ALL_AMENITIES };
}

