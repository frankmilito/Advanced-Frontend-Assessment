# Advanced Frontend Assessment – Solution Notes

## Quick start
1) Install dependencies  
```bash
npm install
```

2) Run the app (Vite)  
```bash
npm run dev
```
The dev server will print a local URL (typically http://localhost:5173). Open it in your browser.

3) Build for production (optional)  
```bash
npm run build
```

4) Preview the production build (optional)  
```bash
npm run preview
```

## Files delivered
- `src/dataTransform.js` – core grouping/aggregation utility.
- `src/HotelBookingDashboard.tsx` – complete React + TypeScript dashboard.
- `src/App.tsx` + `src/index.css` – wiring and styling.

## Approach highlights
- **Functional data pipeline** (`transformData`): O(n) grouping with nested/composite keys, sum/avg/min/max/count aggregations, immutability, and defensive error handling.
- **State management**: custom `useHotelFilters` for all filter state, URL query syncing, and localStorage persistence. `useDebounce` for search typing UX.
- **Filtering & sorting**: search (debounced), min/max price slider, amenity multi-select, min rating, date availability, primary + secondary sort with indicators, AND logic across filters.
- **Performance**: heavy use of `useMemo`/`useCallback`, derived validation (no extra renders), pagination (10 per page) to keep renders lean, `React.memo` row component.
- **UX/accessibility**: semantic sections/roles, ARIA labels, loading hint during debounce, empty state, clear-all, active filter count badge, responsive grid layout.
- **Error handling**: invalid price bounds, invalid date ranges; graceful handling of missing numeric fields in aggregations.

## Assumptions
- Native inputs only (no external UI libs). Date availability is inclusive of start/end.
- Tests are lightweight inline console assertions (per assessment allowance) instead of a full runner.

## Notes for reviewers
- Sorting is stable enough for this dataset; secondary sort applies when primary ties.
- URL/query persistence uses `history.replaceState` to avoid cluttering navigation history.
