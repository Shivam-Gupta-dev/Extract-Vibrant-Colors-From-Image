# Extract-Vibrant-Colors

Small toolkit and backend service to extract the most vibrant colors from images using K-means clustering.

## Overview

- **Purpose:** Analyze an image and return the dominant/vibrant colors (integer, hex, and RGB) along with the full palette of cluster colors.
- **Backend:** Lightweight Flask service that exposes a single POST endpoint for processing images.
- **Notebooks:** Included Jupyter notebook demonstrating the K-means approach and visualizations.

## Repository Structure

- `backend/` — Flask app and supporting scripts.
  - [backend/app.py](Extract-Vibrant-Colors/backend/app.py#L1-L200)
  - [backend/notebook_kmeans.py](Extract-Vibrant-Colors/backend/notebook_kmeans.py#L1-L200)
- `notebook.ipynb` — example notebook showing clustering and color extraction.

## Requirements

The backend dependencies are listed in `backend/requirements.txt` and include:

- `flask`
- `flask-cors`
- `matplotlib`
- `numpy`
- `pillow`
- `scikit-learn`

## Installation & Run (local)

1. Create a virtual environment and activate it:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

2. Install dependencies:

```powershell
python -m pip install --upgrade pip
python -m pip install -r backend/requirements.txt
```

3. Run the backend service:

```powershell
python backend\app.py
```

By default the service runs on `http://localhost:3000`.

## API

POST `/` (form-data)

- Parameters:
  - `image` (file, required) — the image to analyze
  - `count` (int, optional) — number of clusters (default: 5)

- Response (JSON):

```json
{
  "color": 16711680,
  "hex": "#ff0000",
  "rgb": [255, 0, 0],
  "colors": [[...], ...],
  "clusters": 5,
  "requestedClusters": 5
}
```

Example curl request:

```bash
curl -X POST \
  -F "image=@/path/to/image.jpg" \
  -F "count=5" \
  http://localhost:3000/
```

## Notebooks & Examples

- Interactive exploration and visualization are available in `notebook.ipynb` and `backend/notebook_kmeans.py`.
