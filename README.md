# Rips Atlas

An interactive computational topology lab for exploring Vietoris–Rips persistent homology of small 2D point clouds.

## Run

Requires Node.js 20 or later. No dependencies are needed.

```bash
npm start
```

Open http://127.0.0.1:3000. Set the PORT environment variable to choose another port.

## Explore

- Choose a point cloud or click the plot to add points.
- Move the filtration radius to see edges and filled triangles appear.
- Switch between H₀ components and H₁ loops in the barcode.
- Select an interval to inspect its lifetime and, for H₁, a representative cycle.
- Undo the last point or clear the cloud to start a custom example.

## Method

The implementation constructs vertices, edges and triangles of the Vietoris–Rips filtration. An edge enters at its Euclidean length and a triangle at its longest edge length. Simplices are ordered by filtration value, then dimension, then vertex order. Boundary columns are reduced over F₂ using symmetric difference. The resulting pivot pairs define persistence intervals. Zero-length intervals are omitted from the display.

H₀ and H₁ require simplices through dimension 2. Higher homology is outside the scope of this lab. The full filtration is computed for at most 40 points, so this is an educational explorer for small clouds. A displayed cycle is one representative at its birth and may not be geometrically unique.

## Tests

```bash
npm test
```

Tests cover a square's known loop interval, a filled triangle, duplicate points, empty input and the terminal homology of the presets.

## Files

```text
src/persistence.mjs   Filtration and matrix reduction
src/examples.mjs      Deterministic point clouds
src/app.mjs           Interactive SVG and barcode
tests/                Mathematical regression tests
server.mjs            Local HTTP server
```
