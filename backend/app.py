from flask import Flask, jsonify, request
from flask_cors import CORS

from notebook_kmeans import (
    get_Cluster_Colors,
    rgb_to_hex,
    rgb_to_int,
    rgb_to_list,
)


app = Flask(__name__)
CORS(app)


@app.post('/')
def find_vibrant_color():
    image = request.files.get('image')
    count = request.form.get('count', '5')

    if image is None:
        return jsonify({'message': 'Missing image file.'}), 400

    try:
        cluster_count = int(count)
    except ValueError:
        return jsonify({'message': 'Count must be an integer.'}), 400

    if cluster_count < 1:
        return jsonify({'message': 'Count must be greater than zero.'}), 400

    try:
        colors, vibrant_rgb, fitted_cluster_count = get_Cluster_Colors(
            image,
            cluster_count,
        )
    except Exception as error:
        return jsonify({'message': f'Could not process image: {error}'}), 400

    color_integer = rgb_to_int(vibrant_rgb)

    return jsonify(
        {
            'color': color_integer,
            'hex': rgb_to_hex(vibrant_rgb),
            'rgb': rgb_to_list(vibrant_rgb),
            'colors': colors,
            'clusters': fitted_cluster_count,
            'requestedClusters': cluster_count,
        }
    )


if __name__ == '__main__':
    app.run(host='localhost', port=3000, debug=True)
