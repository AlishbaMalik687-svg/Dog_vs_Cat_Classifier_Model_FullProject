from flask import Flask, request, jsonify
from flask_cors import CORS
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing.image import img_to_array
from PIL import Image
import numpy as np
import io
import base64

app = Flask(__name__)
CORS(app)

# Model load karo
import os
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
model = load_model(os.path.join(BASE_DIR, 'model', 'dog_cat_cnn (1).h5'))
# model = load_model('dog_cat_cnn.h5')
IMG_SIZE = (224, 224)

def prepare_image(image_bytes):
    img = Image.open(io.BytesIO(image_bytes)).convert('RGB')
    img = img.resize(IMG_SIZE)
    img = img_to_array(img) / 255.0
    img = np.expand_dims(img, axis=0)
    return img

@app.route('/predict', methods=['POST'])
def predict():
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400
    
    file = request.files['file']
    image_bytes = file.read()
    
    # Image preview ke liye base64
    img_base64 = base64.b64encode(image_bytes).decode('utf-8')
    
    # Prediction
    img = prepare_image(image_bytes)
    prediction = model.predict(img)[0][0]
    
    label = 'Dog' if prediction > 0.5 else 'Cat'
    confidence = float(prediction) if prediction > 0.5 else float(1 - prediction)
    
    return jsonify({
        'label': label,
        'confidence': round(confidence * 100, 2),
        'image': img_base64
    })

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'running'})

if __name__ == '__main__':
    app.run(debug=True, port=5000)