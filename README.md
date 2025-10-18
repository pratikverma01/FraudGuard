# Fraud & AML Transaction Monitoring System

A complete full-stack web application for fraud detection and Anti-Money Laundering (AML) transaction monitoring with real-time analytics, rule-based risk scoring, and machine learning integration.

## 🏗️ Architecture

- **Frontend**: React.js + TailwindCSS + Chart.js
- **Backend**: Node.js + Express + MongoDB
- **ML Service**: Python + Flask + scikit-learn
- **Real-time**: Socket.io
- **Authentication**: JWT with role-based access control
- **Currency**: Live exchange rate integration

## 🚀 Features

### Core Functionality
- **Transaction Monitoring**: Submit and track financial transactions
- **Risk Scoring**: Rule-based fraud detection with configurable thresholds
- **ML Integration**: Machine learning fraud prediction using RandomForest
- **Currency Conversion**: Real-time USD conversion with caching
- **Real-time Updates**: Live dashboard updates via WebSocket
- **Role-based Access**: User and Admin roles with different permissions

### Dashboard & Analytics
- **User Dashboard**: Personal transaction overview and submission
- **Admin Dashboard**: Comprehensive analytics with charts and flagged transactions
- **Interactive Charts**: Pie charts, bar charts, and trend analysis
- **Risk Distribution**: Visual representation of risk score patterns

### Security & Compliance
- **JWT Authentication**: Secure token-based authentication with refresh tokens
- **Input Validation**: Comprehensive data validation and sanitization
- **Audit Trail**: Complete transaction logging and monitoring
- **High-risk Country Detection**: Configurable country risk assessment

## 📋 Prerequisites

- Node.js 18+ and npm
- Python 3.9+ and pip
- MongoDB 7.0+
- Docker and Docker Compose (optional)

## 🛠️ Installation & Setup

### Option 1: Local Development

#### 1. Clone the repository
```bash
git clone <repository-url>
cd BNP-Hackthon
```

#### 2. Backend Setup
```bash
cd server
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

#### 3. ML Service Setup
```bash
cd ../ml_service
pip install -r requirements.txt
python app.py
```

#### 4. Frontend Setup
```bash
cd ../client
npm install
npm run dev
```

#### 5. Database Setup
```bash
# Start MongoDB locally or use MongoDB Atlas
# Seed sample data
cd ../server
node seedData.js
```

### Option 2: Docker Deployment

```bash
# Build and start all services
docker-compose up --build

# Seed sample data (after containers are running)
docker-compose exec backend node seedData.js
```

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/fraud_aml
JWT_SECRET=your_jwt_secret_key_here
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key_here
EXCHANGE_API_KEY=your_exchange_api_key_here
EXCHANGE_API_URL=https://api.exchangerate-api.com/v4/latest
ML_SERVICE_URL=http://localhost:5001
GEMINI_API_KEY=your_gemini_api_key_here
```

#### ML Service (.env)
```env
FLASK_PORT=5001
FLASK_ENV=development
MODEL_PATH=./models/fraud_model.joblib
```

#### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

## 🎯 Usage

### Demo Credentials
- **Admin**: admin@demo.com / admin123
- **User**: user@demo.com / user123

### API Endpoints

#### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh JWT token

#### Transactions
- `GET /api/transactions` - Get user transactions
- `POST /api/transactions` - Submit new transaction
- `GET /api/transactions/:id` - Get specific transaction

#### Currency
- `GET /api/currency/convert` - Convert currency amounts
- `GET /api/currency/rates` - Get exchange rates

#### Dashboard (Admin only)
- `GET /api/dashboard` - Get dashboard analytics
- `GET /api/dashboard/flagged` - Get flagged transactions
- `GET /api/dashboard/filtered` - Get filtered transactions
- `GET /api/dashboard/country-analytics` - Get country analytics

#### Chatbot (Admin only)
- `POST /api/chatbot/chat` - Send chat message to AI assistant

#### ML Service
- `POST /predict` - Fraud prediction
- `POST /train` - Model training
- `GET /model/info` - Model information

## 🧮 Risk Scoring Rules

The system uses the following rule-based scoring:

1. **High-risk beneficiary country**: +10 points
2. **Suspicious keywords in payment instruction**: +3 points
3. **Amount > $1M USD**: +3 points
4. **Potential structuring (9K-10K range)**: +5 points
5. **Rounded/repetitive amounts**: +2 points

**Threshold**: Total score ≥ 3 = Suspicious transaction

## 🤖 Machine Learning

The ML service uses a RandomForest classifier trained on:
- Transaction amount (USD)
- Rule-based risk score
- Country encodings
- Payment type
- Time-based features (hour, day of week, weekend)

Features are automatically scaled and categorical variables are encoded.

## 📊 Currency Integration

- **Live Exchange Rates**: Integration with ExchangeRate-API
- **Caching**: 1-hour cache to minimize API calls
- **Fallback Rates**: Backup rates if API is unavailable
- **USD Normalization**: All transactions converted to USD for analysis

## 🔄 Real-time Features

- **WebSocket Connection**: Live dashboard updates
- **Transaction Alerts**: Real-time suspicious transaction notifications
- **Status Updates**: Instant transaction status changes

## 🐳 Docker Services

- **mongodb**: MongoDB database
- **backend**: Node.js API server
- **ml-service**: Python ML service
- **frontend**: React application with Nginx

## 📈 Monitoring & Analytics

### User Dashboard
- Personal transaction overview
- Transaction submission form
- Real-time USD conversion
- Risk indicators

### Admin Dashboard
- System-wide analytics
- Interactive charts and graphs
- Flagged transaction management
- Risk distribution analysis
- Country-based statistics
- Trend analysis over time

## 🔒 Security Features

- **JWT Authentication**: Secure token-based auth
- **Role-based Access Control**: User/Admin permissions
- **Input Validation**: Comprehensive data validation
- **SQL Injection Prevention**: MongoDB with proper queries
- **XSS Protection**: Input sanitization
- **CORS Configuration**: Proper cross-origin setup

## 🧪 Testing

```bash
# Backend tests
cd server
npm test

# Frontend tests
cd client
npm test

# ML service tests
cd ml_service
python -m pytest
```

## 📝 API Documentation

Detailed API documentation is available at `/api/docs` when running the backend server.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## 🔮 Future Enhancements

- Advanced ML models (Deep Learning, Ensemble methods)
- Graph-based fraud detection
- Enhanced real-time streaming with Kafka
- Advanced visualization with D3.js
- Mobile application
- API rate limiting and throttling
- Advanced audit logging
- Integration with external AML databases