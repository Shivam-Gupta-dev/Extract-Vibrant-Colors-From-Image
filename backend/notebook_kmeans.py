import matplotlib.image as mpimg
import numpy as np
from sklearn.cluster import KMeans


def read_Image(file):
    source = getattr(file, 'stream', file)
    filename = getattr(file, 'filename', '')
    image_format = filename.rsplit('.', 1)[-1].lower() if '.' in filename else None

    if image_format == 'jpg':
        image_format = 'jpeg'

    if hasattr(source, 'seek'):
        source.seek(0)

    img = mpimg.imread(source, format=image_format)

    if img.ndim == 2:
        img = np.stack((img, img, img), axis=-1)

    if img.shape[2] > 3:
        img = img[:, :, :3]

    if img.max() <= 1:
        img = img * 255

    return img.reshape(-1, 3)


def set_No_Of_Clusters(n):
    return int(n)


def fit_KMeans(img_values, no_of_clusters):
    no_of_clusters = min(no_of_clusters, len(np.unique(img_values, axis=0)))
    kmeans = KMeans(n_clusters=no_of_clusters, n_init='auto', random_state=42)
    kmeans.fit(img_values)

    return kmeans


def get_Cluster_Centroid(kmeans):
    return kmeans.cluster_centers_


def rgb_to_int(rgb):
    red, green, blue = [int(round(value)) for value in rgb]

    return (red << 16) + (green << 8) + blue


def rgb_to_hex(rgb):
    return f'#{rgb_to_int(rgb):06x}'


def rgb_to_list(rgb):
    return [int(round(value)) for value in rgb]


def vibrance_score(rgb):
    rgb = rgb / 255
    max_channel = max(rgb)
    min_channel = min(rgb)
    saturation = 0 if max_channel == 0 else (max_channel - min_channel) / max_channel

    return saturation


def get_Cluster_Colors(file, cluster_count):
    img_values = read_Image(file)
    no_of_clusters = set_No_Of_Clusters(cluster_count)
    kmeans = fit_KMeans(img_values, no_of_clusters)
    centroids = get_Cluster_Centroid(kmeans)

    colors = []
    for index, centroid in enumerate(centroids):
        colors.append(
            {
                'color': rgb_to_int(centroid),
                'hex': rgb_to_hex(centroid),
                'rgb': rgb_to_list(centroid),
            }
        )

    colors.sort(key=lambda color: vibrance_score(np.array(color['rgb'])), reverse=True)
    vibrant_index = max(range(len(centroids)), key=lambda i: vibrance_score(centroids[i]))

    return colors, centroids[vibrant_index], len(centroids)


def get_Vibrant_Color(file, cluster_count):
    _, vibrant_color, _ = get_Cluster_Colors(file, cluster_count)

    return vibrant_color
