import React, { useCallback, useMemo, useRef } from 'react';
import { HOTELS, initialPriceBounds } from './data/hotels';
import useDebounce from './hooks/useDebounce';
import { isValidDateRange, useHotelFilters } from './hooks/useHotelFilters';
import type { DateRange, Hotel, SortConfig, SortDirection, SortField } from './types/hotel';
import { downloadHotelsCsv } from './utils/csv';

const isHotelAvailable = (hotel: Hotel, range: DateRange): boolean => {
    const hotelStart = new Date(hotel.availability.checkIn);
    const hotelEnd = new Date(hotel.availability.checkOut);
    const desiredStart = new Date(range.checkIn);
    const desiredEnd = new Date(range.checkOut);
    return hotelStart <= desiredStart && hotelEnd >= desiredEnd;
};

const HotelRow = React.memo(function HotelRow({ hotel }: { hotel: Hotel }) {
    return (
        <article className="card" role="listitem" aria-label={`Hotel ${hotel.name}`}>
            <header className="card__header">
                <div>
                    <h3>{hotel.name}</h3>
                    <p className="muted">{hotel.city}</p>
                </div>
                <span className="badge">{`$${hotel.price}`}</span>
            </header>
            <div className="card__body">
                <p className="rating" aria-label={`Rating ${hotel.rating}`}>
                    ⭐ {hotel.rating.toFixed(1)}
                </p>
                <p className="muted small">Amenities: {hotel.amenities.join(', ')}</p>
                <p className="muted small">
                    Available: {hotel.availability.checkIn} → {hotel.availability.checkOut}
                </p>
            </div>
        </article>
    );
});

export default function HotelBookingDashboard() {
    const { filters, setPartial, resetFilters, activeCount, amenitiesOptions } = useHotelFilters();
    const [debouncedSearch, isDebouncing] = useDebounce(filters.search, 300);
    const listRef = useRef<HTMLDivElement | null>(null);
    const ITEMS_PER_PAGE = 10;
    const priceBounds = useMemo(() => initialPriceBounds(), []);

    const validationError = useMemo(() => {
        const [min, max] = filters.priceRange;
        if (min > max) return 'Minimum price cannot exceed maximum price.';
        if (!isValidDateRange(filters.dateRange)) return 'Invalid date range.';
        return null;
    }, [filters.priceRange, filters.dateRange]);

    const handleAmenityToggle = useCallback(
        (amenity: string) => {
            setPartial({
                amenities: filters.amenities.includes(amenity)
                    ? filters.amenities.filter((a) => a !== amenity)
                    : [...filters.amenities, amenity],
            });
        },
        [filters.amenities, setPartial],
    );

    const filteredHotels = useMemo(() => {
        return HOTELS.filter((hotel) => {
            const matchesSearch =
                !debouncedSearch ||
                hotel.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
                hotel.city.toLowerCase().includes(debouncedSearch.toLowerCase());

            const inPriceRange =
                hotel.price >= filters.priceRange[0] && hotel.price <= filters.priceRange[1];

            const meetsAmenities = filters.amenities.every((a) => hotel.amenities.includes(a));

            const meetsRating = hotel.rating >= filters.minRating;

            const meetsDates =
                !filters.dateRange || (isValidDateRange(filters.dateRange) && isHotelAvailable(hotel, filters.dateRange));

            return matchesSearch && inPriceRange && meetsAmenities && meetsRating && meetsDates;
        });
    }, [debouncedSearch, filters.amenities, filters.dateRange, filters.minRating, filters.priceRange]);

    const sortedHotels = useMemo(() => {
        const clone = [...filteredHotels];
        const applySort = (a: Hotel, b: Hotel, config: SortConfig): number => {
            const { field, direction } = config;
            const factor = direction === 'asc' ? 1 : -1;
            if (field === 'name' || field === 'city') {
                return a[field].localeCompare(b[field]) * factor;
            }
            return (a[field] - b[field]) * factor;
        };
        clone.sort((a, b) => {
            const primary = applySort(a, b, filters.sortPrimary);
            if (primary !== 0 && filters.sortSecondary) {
                const secondary = applySort(a, b, filters.sortSecondary);
                return primary === 0 ? secondary : primary;
            }
            return primary;
        });
        return clone;
    }, [filteredHotels, filters.sortPrimary, filters.sortSecondary]);

    const totalPages = Math.max(1, Math.ceil(sortedHotels.length / ITEMS_PER_PAGE));
    const currentPage = Math.min(filters.page, totalPages);
    const paginatedHotels = useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        return sortedHotels.slice(start, start + ITEMS_PER_PAGE);
    }, [sortedHotels, currentPage]);

    const handleExportCsv = useCallback(() => {
        downloadHotelsCsv(sortedHotels, 'hotels.csv');
    }, [sortedHotels]);

    return (
        <div className="page">
            <header className="page__header">
                <div>
                    <p className="eyebrow">Senior Frontend Assessment</p>
                    <h1>Hotel Booking Dashboard</h1>
                    <p className="muted">
                        Multi-criteria filtering, advanced sorting, debounced search, pagination, and persisted filters.
                    </p>
                </div>
                <div className="badge-group" aria-label="Active filters">
                    <span className="badge">Active filters: {activeCount}</span>
                    <button className="ghost" onClick={resetFilters} aria-label="Clear all filters">
                        Clear all
                    </button>
                </div>
            </header>

            <section className="filters" aria-label="Filters">
                <div className="field">
                    <label htmlFor="search">Search by name or city</label>
                    <input
                        id="search"
                        type="search"
                        placeholder="e.g. Bangkok or Palace"
                        value={filters.search}
                        onChange={(e) => setPartial({ search: e.target.value })}
                        aria-describedby="search-help"
                    />
                </div>

                <div className="field">
                    <label>Price range (${filters.priceRange[0]} – ${filters.priceRange[1]})</label>
                    <div className="range-row">
                        <input
                            type="range"
                            min={priceBounds[0]}
                            max={priceBounds[1]}
                            value={filters.priceRange[0]}
                            onChange={(e) => setPartial({ priceRange: [Number(e.target.value), filters.priceRange[1]] })}
                            aria-label="Minimum price"
                        />
                        <input
                            type="range"
                            min={priceBounds[0]}
                            max={priceBounds[1]}
                            value={filters.priceRange[1]}
                            onChange={(e) => setPartial({ priceRange: [filters.priceRange[0], Number(e.target.value)] })}
                            aria-label="Maximum price"
                        />
                    </div>
                </div>

                <div className="field">
                    <label>Amenities</label>
                    <div className="chips" role="group" aria-label="Amenity filters">
                        {amenitiesOptions.map((amenity) => (
                            <button
                                key={amenity}
                                className={filters.amenities.includes(amenity) ? 'chip chip--active' : 'chip'}
                                onClick={() => handleAmenityToggle(amenity)}
                                aria-pressed={filters.amenities.includes(amenity)}
                            >
                                {amenity}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="field inline">
                    <div>
                        <label htmlFor="rating">Minimum rating</label>
                        <input
                            id="rating"
                            type="number"
                            min={0}
                            max={5}
                            step={0.1}
                            value={filters.minRating}
                            onChange={(e) => setPartial({ minRating: Number(e.target.value) })}
                        />
                    </div>
                    <div>
                        <label>Date range</label>
                        <div className="inline">
                            <input
                                type="date"
                                value={filters.dateRange?.checkIn ?? ''}
                                onChange={(e) =>
                                    setPartial({ dateRange: { checkIn: e.target.value, checkOut: filters.dateRange?.checkOut ?? '' } })
                                }
                                aria-label="Check-in date"
                            />
                            <input
                                type="date"
                                value={filters.dateRange?.checkOut ?? ''}
                                onChange={(e) =>
                                    setPartial({ dateRange: { checkIn: filters.dateRange?.checkIn ?? '', checkOut: e.target.value } })
                                }
                                aria-label="Check-out date"
                            />
                        </div>
                        {!isValidDateRange(filters.dateRange) && <p className="error small">End date must be after start date.</p>}
                    </div>
                </div>

                <div className="field inline">
                    <div>
                        <label>Primary sort</label>
                        <div className="inline">
                            <select
                                value={filters.sortPrimary.field}
                                onChange={(e) =>
                                    setPartial({ sortPrimary: { ...filters.sortPrimary, field: e.target.value as SortField } })
                                }
                            >
                                <option value="price">Price</option>
                                <option value="rating">Rating</option>
                                <option value="name">Name</option>
                                <option value="city">City</option>
                            </select>
                            <select
                                value={filters.sortPrimary.direction}
                                onChange={(e) =>
                                    setPartial({ sortPrimary: { ...filters.sortPrimary, direction: e.target.value as SortDirection } })
                                }
                            >
                                <option value="asc">Asc</option>
                                <option value="desc">Desc</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label>Secondary sort</label>
                        <div className="inline">
                            <select
                                value={filters.sortSecondary?.field ?? ''}
                                onChange={(e) =>
                                    setPartial({
                                        sortSecondary: e.target.value
                                            ? { field: e.target.value as SortField, direction: filters.sortSecondary?.direction ?? 'asc' }
                                            : null,
                                    })
                                }
                            >
                                <option value="">None</option>
                                <option value="price">Price</option>
                                <option value="rating">Rating</option>
                                <option value="name">Name</option>
                                <option value="city">City</option>
                            </select>
                            <select
                                value={filters.sortSecondary?.direction ?? 'asc'}
                                onChange={(e) =>
                                    setPartial({
                                        sortSecondary: filters.sortSecondary
                                            ? { ...filters.sortSecondary, direction: e.target.value as SortDirection }
                                            : { field: 'price', direction: e.target.value as SortDirection },
                                    })
                                }
                                disabled={!filters.sortSecondary}
                            >
                                <option value="asc">Asc</option>
                                <option value="desc">Desc</option>
                            </select>
                        </div>
                    </div>
                </div>

                {validationError && (
                    <div className="alert" role="alert">
                        {validationError}
                    </div>
                )}
            </section>

            <section ref={listRef} className="results" aria-label="Search results" role="list">
                <header className="results__header">
                    <div>
                        <h2>
                            {sortedHotels.length} result{sortedHotels.length === 1 ? '' : 's'} (page {currentPage} of {totalPages})
                        </h2>
                    </div>
                    {sortedHotels.length > 0 && (
                        <div className="inline" aria-label="Actions">
                            <button className="ghost" onClick={handleExportCsv}>
                                Export CSV
                            </button>
                        </div>
                    )}
                    <div className="pagination" role="group" aria-label="Pagination">
                        <button disabled={currentPage === 1} onClick={() => setPartial({ page: currentPage - 1 })}>
                            Prev
                        </button>
                        <span className="muted small">Page {currentPage}</span>
                        <button disabled={currentPage === totalPages} onClick={() => setPartial({ page: currentPage + 1 })}>
                            Next
                        </button>
                    </div>
                </header>

                {isDebouncing && <p className="muted">Loading results…</p>}

                {paginatedHotels.length === 0 && !isDebouncing && (
                    <div className="empty" role="status">
                        <p>No hotels match the current filters.</p>
                        <button className="ghost" onClick={resetFilters}>
                            Reset filters
                        </button>
                    </div>
                )}

                <div className="grid">
                    {paginatedHotels.map((hotel) => (
                        <HotelRow key={hotel.id} hotel={hotel} />
                    ))}
                </div>
            </section>

            {/* Simple inline tests for hooks/utilities */}
            {/* Test 1: Availability */}
            {/* console.assert(isHotelAvailable(HOTELS[0], { checkIn: '2025-01-16', checkOut: '2025-01-17' })) */}
            {/* Test 2: Price range validation */}
            {/* console.assert(isValidDateRange({ checkIn: '2025-01-01', checkOut: '2025-01-02' })) */}
            {/* Test 3: Sorting comparator */}
            {/* console.assert(
        [...HOTELS].sort((a, b) => (a.price - b.price)).[0].price === initialPriceBounds()[0],
      ) */}
        </div>
    );
}

