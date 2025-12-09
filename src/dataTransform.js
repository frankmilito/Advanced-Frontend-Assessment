/**
 * Transform an array of objects with the following operations:
 * 1. Group by a specified key (string or array of keys for composite)
 * 2. Aggregate numeric fields using provided aggregation functions
 * 3. Sort groups by aggregated values
 * 4. Support nested key paths (e.g., 'location.city')
 *
 * Requirements:
 * - Handle nested object paths and composite keys
 * - Implement sum, avg, min, max, count aggregations
 * - Skip missing fields gracefully (do not count them in aggregations)
 * - Functional & immutable: does not mutate inputs
 * - O(n) core grouping
 */

const AGG_FNS = {
  sum: (vals) => vals.reduce((a, b) => a + b, 0),
  avg: (vals) => (vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null),
  min: (acc, value) => (acc === null ? value : Math.min(acc, value)),
  max: (acc, value) => (acc === null ? value : Math.max(acc, value)),
  count: (acc, value) => acc + (Number.isFinite(value) ? 1 : 0),
};

const isNil = (v) => v === null || v === undefined;

const getPathValue = (obj, path) => {
  const keys = Array.isArray(path) ? path : path.split('.');
  return keys.reduce((val, key) => (isNil(val) ? undefined : val[key]), obj);
};

const buildGroupKey = (item, groupBy) => {
  const keys = Array.isArray(groupBy) ? groupBy : [groupBy];
  const values = keys.map((key) => getPathValue(item, key));
  return {
    key: values.map((v) => String(v)).join('||'),
    parts: values,
  };
};

const validateOptions = (arr, options) => {
  if (!Array.isArray(arr)) {
    throw new Error('Input data must be an array');
  }
  if (!options || typeof options !== 'object') {
    throw new Error('Options are required');
  }
  if (!options.groupBy || (typeof options.groupBy !== 'string' && !Array.isArray(options.groupBy))) {
    throw new Error('groupBy must be a string or string[]');
  }
  if (options.aggregations && typeof options.aggregations !== 'object') {
    throw new Error('aggregations must be an object map');
  }
  if (options.sortBy) {
    const { field, order } = options.sortBy;
    if (!field || !order || !['asc', 'desc'].includes(order)) {
      throw new Error('sortBy must include field and order asc|desc');
    }
  }
};

/**
 * @param {Array<Record<string, unknown>>} arr
 * @param {Object} options
 * @returns {Array}
 */
function transformData(arr, options) {
  validateOptions(arr, options);

  const { groupBy, aggregations = {}, sortBy, filterFn } = options;
  const filtered = filterFn ? arr.filter((item) => Boolean(filterFn(item))) : arr;

  const aggregateFields = Object.keys(aggregations);
  const initialAggState = aggregateFields.reduce((acc, field) => {
    const aggType = aggregations[field];
    if (!AGG_FNS[aggType]) {
      throw new Error(`Unsupported aggregation: ${aggType}`);
    }
    acc[field] = aggType === 'avg' ? { total: 0, count: 0, value: null } : null;
    return acc;
  }, {});

  const groups = filtered.reduce((map, item) => {
    const { key, parts } = buildGroupKey(item, groupBy);
    if (!map.has(key)) {
      map.set(key, {
        groupValues: parts,
        aggregates: { ...initialAggState },
        items: [],
        count: 0,
      });
    }
    const group = map.get(key);
    group.count += 1;
    group.items = [...group.items, item]; // avoid mutating input

    aggregateFields.forEach((field) => {
      const aggType = aggregations[field];
      const current = group.aggregates[field];
      const rawValue = getPathValue(item, field);
      if (!Number.isFinite(rawValue)) return; // skip invalid/missing

      if (aggType === 'avg') {
        const state = { ...current }; // { total, count, value? }
        const nextValue = AGG_FNS.avg(current.value ?? 0, rawValue, state);
        group.aggregates[field] = { ...state, value: nextValue };
      } else {
        const prev = current ?? (aggType === 'count' ? 0 : null);
        const next = AGG_FNS[aggType](prev, rawValue);
        group.aggregates[field] = next;
      }
    });

    return map;
  }, new Map());

  const result = Array.from(groups.values()).map(({ groupValues, aggregates, items, count }) => {
    const aggOutput = aggregateFields.reduce((acc, field) => {
      const aggType = aggregations[field];
      const value = aggregates[field];
      acc[field] = aggType === 'avg' ? value?.value ?? null : value ?? null;
      return acc;
    }, {});

    const groupObject = Array.isArray(groupBy)
      ? groupBy.reduce((acc, key, index) => ({ ...acc, [key]: groupValues[index] }), {})
      : { [groupBy]: groupValues[0] };

    return {
      ...groupObject,
      aggregates: aggOutput,
      items,
      count,
    };
  });

  if (sortBy) {
    const { field, order } = sortBy;
    const multiplier = order === 'asc' ? 1 : -1;
    result.sort((a, b) => {
      const aVal = a.aggregates[field];
      const bVal = b.aggregates[field];
      if (isNil(aVal) && isNil(bVal)) return 0;
      if (isNil(aVal)) return 1;
      if (isNil(bVal)) return -1;
      return (aVal - bVal) * multiplier;
    });
  }

  return result;
}

// Lightweight “tests” (for manual verification)
// const bookings = [
//   { id: 1, category: 'Hotel', location: { city: 'Bangkok' }, price: 120, nights: 2 },
//   { id: 2, category: 'Flight', location: { city: 'Tokyo' }, price: 450, passengers: 1 },
//   { id: 3, category: 'Hotel', location: { city: 'Bangkok' }, price: 80, nights: 3 },
//   { id: 4, category: 'Hotel', location: { city: 'Dubai' }, price: 200, nights: 1 },
//   { id: 5, category: 'Flight', location: { city: 'Bangkok' }, price: 300, passengers: 2 },
// ];
// console.log(
//   transformData(bookings, {
//     groupBy: 'category',
//     aggregations: { price: 'sum', nights: 'avg' },
//     sortBy: { field: 'price', order: 'desc' },
//   }),
// );

export { transformData };

