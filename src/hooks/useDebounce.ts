import { useEffect, useState } from 'react';

export default function useDebounce<T>(value: T, delay = 300): [T, boolean] {
    const [debounced, setDebounced] = useState(value);

    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(timer);
    }, [value, delay]);

    const isDebouncing = debounced !== value;
    return [debounced, isDebouncing];
}

