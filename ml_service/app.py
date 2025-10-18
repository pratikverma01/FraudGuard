from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from dotenv import load_dotenv
from fraud_model import FraudDetectionModel
import pandas as pd
import numpy as np

load_dotenv()

app = Flask(__name__)
CORS(app)

# Initialize model
fraud_model = FraudDetectionModel()
model_path = os.getenv('MODEL_PATH', './models/improved_fraud_model.joblib')

# Try to load existing model
if not fraud_model.load_model(model_path):
    print("No existing model found. Training with sample data...")
    # Create diverse sample training data
    sample_data = []
    np.random.seed(42)
    
    countries = ['US', 'GB', 'DE', 'FR', 'JP', 'CN', 'AF', 'IR', 'KP', 'CA', 'AU']
    high_risk_countries = ['AF', 'IR', 'KP', 'SY']
    payment_types = ['WIRE', 'ACH', 'SWIFT', 'CASH', 'CHECK']
    
    for i in range(2000):  # More training data
        # Generate diverse transaction amounts
        if i % 10 == 0:  # 10% high value
            amount = np.random.uniform(500000, 5000000)
        elif i % 5 == 0:  # 20% medium value
            amount = np.random.uniform(50000, 500000)
        else:  # 70% normal value
            amount = np.random.lognormal(8, 1.5)
            
        beneficiary_country = np.random.choice(countries)
        # Bias towards high-risk countries for some transactions
        if i % 20 == 0:
            beneficiary_country = np.random.choice(high_risk_countries)
            
        # Generate rule scores with realistic distribution
        if beneficiary_country in high_risk_countries:
            rule_score = np.random.randint(8, 20)
        elif amount > 1000000:
            rule_score = np.random.randint(3, 12)
        elif amount > 100000:
            rule_score = np.random.randint(0, 8)
        else:
            rule_score = np.random.randint(0, 5)
            
        sample_data.append({
            'transaction_id': f'TX{i:06d}',
            'amount_usd': amount,
            'originator_country': np.random.choice(countries),
            'beneficiary_country': beneficiary_country,
            'payment_type': np.random.choice(payment_types),
            'transaction_date': pd.Timestamp.now() - pd.Timedelta(days=np.random.randint(0, 365)),
            'rule_score': rule_score,
            'is_weekend': np.random.choice([0, 1], p=[0.7, 0.3])
        })
    
    # Train model
    training_result = fraud_model.train(sample_data)
    print(f"Model trained with accuracy: {training_result['accuracy']:.3f}")
    
    # Save model
    os.makedirs(os.path.dirname(model_path), exist_ok=True)
    fraud_model.save_model(model_path)
    print(f"Model saved to {model_path}")

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'OK', 'service': 'ML Fraud Detection'})

@app.route('/predict', methods=['POST'])
def predict_fraud():
    try:
        data = request.get_json()
        transaction_data = data.get('transaction_data', {})
        
        if not transaction_data:
            return jsonify({'error': 'No transaction data provided'}), 400
        
        # Make prediction
        result = fraud_model.predict(transaction_data)
        
        return jsonify(result)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/train', methods=['POST'])
def train_model():
    try:
        data = request.get_json()
        training_data = data.get('training_data', [])
        
        if not training_data:
            return jsonify({'error': 'No training data provided'}), 400
        
        # Train model
        result = fraud_model.train(training_data)
        
        # Save updated model
        fraud_model.save_model(model_path)
        
        return jsonify({
            'message': 'Model trained successfully',
            'accuracy': result['accuracy'],
            'feature_importance': result['feature_importance']
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/model/info', methods=['GET'])
def model_info():
    try:
        return jsonify({
            'feature_columns': fraud_model.feature_columns,
            'model_type': 'RandomForestClassifier',
            'status': 'ready'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    port = int(os.getenv('FLASK_PORT', 5001))
    app.run(host='0.0.0.0', port=port, debug=True)