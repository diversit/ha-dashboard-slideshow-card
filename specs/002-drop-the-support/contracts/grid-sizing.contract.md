# Contract: Grid Sizing (getGridOptions)

## Overview
Defines the interface contract for Sections view grid sizing via getGridOptions() method.

## Grid Options API

### getGridOptions()
**Operation**: Returns preferred minimum grid dimensions for Sections view

**Input**: None

**Output**:
```typescript
{
  min_columns: number,  // Value: 3
  min_rows: number      // Value: 2
}
```

**Contract**:
- MUST return object with min_columns and min_rows properties
- MUST return min_columns = 3
- MUST return min_rows = 2
- Values MUST be static constants (no dynamic calculation)
- MUST be available before card renders in Sections view
- Method MUST NOT throw errors

**Example**:
```typescript
getGridOptions(): GridOptions {
  return {
    min_columns: 3,
    min_rows: 2
  };
}
```

---

## Home Assistant Integration

### Sections View Sizing Contract
**HA Behavior**:
1. Calls getGridOptions() when card added to Sections view
2. Respects min_columns and min_rows as preferred dimensions
3. Allocates grid space based on availability
4. May provide less space if grid is smaller than minimum

**Card Behavior**:
- MUST implement getGridOptions() method
- MUST return consistent values
- MUST gracefully adapt if grid < minimum (per FR-012)
- MUST NOT enforce hard minimum (no errors)

---

## Grid Space Scenarios

### Scenario 1: Sufficient Grid Space
**Given**: Sections view grid ≥ 3 columns × 2 rows
**When**: getGridOptions() returns { min_columns: 3, min_rows: 2 }
**Then**: Card occupies 3×2 grid cells

**Contract**:
- Card renders at minimum preferred size
- No scaling needed
- Full functionality available

---

### Scenario 2: Insufficient Grid Space
**Given**: Sections view grid < 3 columns or < 2 rows
**When**: getGridOptions() returns { min_columns: 3, min_rows: 2 }
**Then**: Card uses available space (graceful degradation)

**Contract**:
- Card adapts to available columns/rows
- No error displayed to user
- Functionality maintained (may be cramped)

**Example**:
```typescript
// Grid is 2×1 (smaller than 3×2 minimum)
// Card receives: availableColumns = 2, availableRows = 1
// Card adapts: Uses full 2×1 space
```

---

### Scenario 3: User Resize
**Given**: User manually resizes card in Sections view editor
**When**: User attempts to resize below 3×2
**Then**: Card allows resize but maintains min if possible

**Contract**:
- SHOULD respect user resize intent
- MAY maintain minimum if dashboard allows
- MUST NOT block resize attempts

---

## Version Compatibility

### Minimum HA Version
**Required**: Home Assistant 2025.8.3+

**Contract**:
- getGridOptions() introduced in HA 2025.8.3
- Card MUST specify minimum HA version in metadata
- Card MUST NOT attempt backward compatibility
- HA validates version before loading card

**Metadata Example**:
```json
{
  "name": "Slideshow Card",
  "version": "2.0.0",
  "min_ha_version": "2025.8.3"
}
```

---

### Version Check
**Contract**:
- NO runtime version detection needed
- HA performs version check before card load
- Older HA versions will not load card
- Error shown by HA, not card

---

## Type Definitions

### GridOptions Interface
```typescript
interface GridOptions {
  min_columns: number;
  min_rows: number;
}
```

**Contract**:
- Interface MUST be exported
- Properties MUST be required (no optional)
- Values MUST be positive integers
- min_columns MUST be 3
- min_rows MUST be 2

---

### Card Implementation
```typescript
class SlideshowCard extends LitElement {
  // ... other properties

  getGridOptions(): GridOptions {
    return {
      min_columns: 3,
      min_rows: 2
    };
  }
}
```

**Contract**:
- Method MUST be public
- Return type MUST be GridOptions
- Implementation MUST match interface exactly

---

## Testing Contract

### Contract Test Requirements
1. **getGridOptions() exists**
   - MUST be callable on card instance
   - MUST return object

2. **Return value structure**
   - MUST have min_columns property
   - MUST have min_rows property
   - Both MUST be numbers

3. **Return value content**
   - min_columns MUST equal 3
   - min_rows MUST equal 2

4. **Consistency**
   - Multiple calls MUST return same values
   - No side effects allowed

**Test Example**:
```typescript
test('getGridOptions returns correct minimum grid size', () => {
  const card = new SlideshowCard();
  const options = card.getGridOptions();

  expect(options).toEqual({
    min_columns: 3,
    min_rows: 2
  });
});
```

---

## Integration Testing

### Sections View Integration
**Test Steps**:
1. Add card to Sections view dashboard (HA 2025.8.3+)
2. Verify card occupies 3×2 grid cells (if space available)
3. Resize grid to < 3×2
4. Verify card adapts to available space
5. No errors in console

**Expected**:
- ✅ Card renders at preferred size when space available
- ✅ Card gracefully degrades for smaller grids
- ✅ No runtime errors
- ✅ getGridOptions() called by HA

---

## Error Handling

### No Errors Expected
**Contract**:
- getGridOptions() MUST NOT throw
- Invalid return values not possible (static constants)
- HA handles version incompatibility (not card)

### Defensive Programming
```typescript
getGridOptions(): GridOptions {
  // No error handling needed - static return
  return {
    min_columns: 3,
    min_rows: 2
  };
}
```

**Contract**:
- Keep implementation simple
- No try-catch needed
- No validation needed (constants)
- No logging needed (no failure cases)