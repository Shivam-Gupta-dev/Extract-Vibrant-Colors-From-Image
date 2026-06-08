import { useEffect, useMemo, useState } from 'react';
import './App.css';

const formatFileSize = (bytes) => {
  if (!bytes) {
    return '0 KB';
  }

  const units = ['bytes', 'KB', 'MB', 'GB'];
  const unitIndex = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  const value = bytes / 1024 ** unitIndex;

  return `${value.toFixed(value >= 10 || unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
};

const parseColorValue = (value) => {
  if (typeof value === 'number' && Number.isInteger(value)) {
    return `#${value.toString(16).padStart(6, '0').slice(-6)}`;
  }

  if (typeof value === 'string') {
    const trimmedValue = value.trim();

    if (/^#?[0-9a-f]{6}$/i.test(trimmedValue)) {
      return trimmedValue.startsWith('#') ? trimmedValue : `#${trimmedValue}`;
    }

    if (/^\d+$/.test(trimmedValue)) {
      return parseColorValue(Number(trimmedValue));
    }
  }

  return '';
};

const getColorFromResponse = (responseBody) => {
  if (typeof responseBody !== 'object' || responseBody === null) {
    return parseColorValue(responseBody);
  }

  return (
    parseColorValue(responseBody.color) ||
    parseColorValue(responseBody.vibrantColor) ||
    parseColorValue(responseBody.vibrant_color) ||
    parseColorValue(responseBody.value)
  );
};

const getColorsFromResponse = (responseBody) => {
  if (!Array.isArray(responseBody?.colors)) {
    return [];
  }

  return responseBody.colors
    .map((color) => ({
      hex:
        parseColorValue(color.hex) ||
        parseColorValue(color.color) ||
        parseColorValue(color.value),
    }))
    .filter((color) => color.hex);
};

function App() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [colorCount, setColorCount] = useState(5);
  const [resultColors, setResultColors] = useState([]);
  const [statusMessage, setStatusMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const canSubmit =
    selectedImage && Number.isInteger(colorCount) && colorCount > 0 && !isSubmitting;

  const previewUrl = useMemo(() => {
    if (!selectedImage) {
      return '';
    }

    return URL.createObjectURL(selectedImage);
  }, [selectedImage]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (file?.type.startsWith('image/')) {
      setSelectedImage(file);
      setResultColors([]);
      setStatusMessage('');
    }
  };

  const clearImage = () => {
    setSelectedImage(null);
    setResultColors([]);
    setStatusMessage('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!selectedImage) {
      setStatusMessage('Choose an image before uploading.');
      return;
    }

    if (!Number.isInteger(colorCount) || colorCount < 1) {
      setStatusMessage('Enter a positive integer parameter.');
      return;
    }

    const formData = new FormData();
    formData.append('image', selectedImage);
    formData.append('count', String(colorCount));

    setIsSubmitting(true);
    setResultColors([]);
    setStatusMessage('Uploading image...');

    try {
      const response = await fetch('http://localhost:3000', {
        method: 'POST',
        body: formData,
      });
      const contentType = response.headers.get('content-type') ?? '';
      const body = contentType.includes('application/json')
        ? await response.json()
        : await response.text();

      if (!response.ok) {
        throw new Error(
          typeof body === 'string' ? body : body.message || 'Upload failed.',
        );
      }

      const color = getColorFromResponse(body);
      const colors = getColorsFromResponse(body);
      setResultColors(colors.length > 0 ? colors : [{ hex: color }].filter(Boolean));
      setStatusMessage(
        colors.length > 0 || color ? 'Colors ready.' : 'Upload complete.',
      );
    } catch (error) {
      setStatusMessage(
        error instanceof Error ? error.message : 'Could not upload the image.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="app-shell">
      <section className="upload-panel" aria-labelledby="upload-title">
        <div className="intro">
          <p className="eyebrow">Vibrant color</p>
          <h1 id="upload-title">Extract colors from your image</h1>
          <p>
            Upload an image, choose how many colors you want, and generate a
            simple palette from your local color service.
          </p>
        </div>

        <form className="upload-form" onSubmit={handleSubmit}>
          <label className="drop-zone" htmlFor="image-input">
            <span className="drop-icon" aria-hidden="true">
              +
            </span>
            <span className="drop-title">
              {selectedImage ? 'Change image' : 'Select image'}
            </span>
            <span className="drop-copy">PNG, JPG, GIF, SVG, or WEBP</span>
          </label>
          <input
            accept="image/*"
            className="file-input"
            id="image-input"
            onChange={handleImageChange}
            type="file"
          />

          <label className="number-field" htmlFor="color-count">
            <span>Colors</span>
            <input
              id="color-count"
              min="1"
              onChange={(event) => setColorCount(Number(event.target.value))}
              step="1"
              type="number"
              value={colorCount}
            />
          </label>

          <button
            className="upload-button"
            disabled={!canSubmit}
            type="submit"
          >
            {isSubmitting ? 'Uploading...' : 'Upload'}
          </button>
        </form>

        {selectedImage && (
          <div className="details" aria-label="Selected image details">
            <span>{selectedImage.name}</span>
            <span>{formatFileSize(selectedImage.size)}</span>
            <button type="button" onClick={clearImage}>
              Clear
            </button>
          </div>
        )}

        {statusMessage && <p className="status-message">{statusMessage}</p>}

        {resultColors.length > 0 && (
          <div className="result-panel" aria-label="Extracted colors">
            <div className="palette-grid">
              {resultColors.map((color, index) => (
                <div className="palette-color" key={`${color.hex}-${index}`}>
                  <span
                    className="palette-swatch"
                    style={{ backgroundColor: color.hex }}
                    aria-hidden="true"
                  />
                  <span>{color.hex}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="preview-panel" aria-label="Image preview">
        {previewUrl ? (
          <img src={previewUrl} alt={`Preview of ${selectedImage.name}`} />
        ) : (
          <div className="empty-preview">
            <span>No image selected</span>
          </div>
        )}
      </section>
    </main>
  );
}

export default App;
