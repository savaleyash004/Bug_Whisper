# 🐛 BugWhisperer - AI-Powered Bug Analysis Platform

A full-stack web application that leverages AI to help developers analyze, understand, and fix bugs in their code. Built with React, Node.js, MongoDB, and OpenAI GPT-4.

## 🚀 Features

### **AI-Powered Bug Analysis**
- **Reproduction Steps**: Clear step-by-step instructions to reproduce the bug
- **Root Cause Analysis**: Deep technical explanation of the issue
- **Code Patches**: Before/after code comparison with fixes
- **Test Cases**: Automated test suggestions for validation
- **Confidence Scoring**: AI confidence level in the analysis
- **Tag Suggestions**: Automatic categorization of bug reports

### **User Management**
- **Authentication**: JWT-based secure authentication
- **Role-based Access**: Admin and Developer roles
- **User Profiles**: Customizable user information
- **Session Management**: Persistent login sessions

### **Bug Management**
- **Submit Bugs**: Comprehensive bug submission with AI analysis
- **View Reports**: Filter and search through bug reports
- **Update Status**: Track bug resolution progress
- **Comments System**: Collaborative discussion on bugs
- **Statistics**: Analytics and insights

### **Security & Performance**
- **Rate Limiting**: Prevents API abuse
- **Input Validation**: Comprehensive data validation
- **CORS Protection**: Secure cross-origin requests
- **Error Handling**: Graceful error management

## 🏗️ Architecture

```
BugWhisperer/
├── frontend/          # React + TypeScript + Vite
│   ├── src/
│   │   ├── components/    # UI components
│   │   ├── pages/         # Page components
│   │   ├── contexts/      # React contexts
│   │   ├── services/      # API services
│   │   └── hooks/         # Custom hooks
│   └── public/        # Static assets
└── backend/           # Node.js + Express + MongoDB
    ├── models/        # Database models
    ├── routes/        # API routes
    ├── middleware/    # Custom middleware
    ├── services/      # Business logic (OpenAI)
    └── server.js      # Main server file
```

## 🛠️ Tech Stack

### **Frontend**
- **React 18** with TypeScript
- **Vite** for build tooling
- **React Router DOM** for routing
- **Tailwind CSS** for styling
- **shadcn/ui** component library
- **React Hook Form** with Zod validation
- **TanStack Query** for data fetching

### **Backend**
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcrypt** for password hashing
- **OpenAI GPT-4** for AI analysis
- **express-validator** for input validation
- **helmet** for security headers

## 📋 Prerequisites

- **Node.js** (v16 or higher)
- **MongoDB** (local or MongoDB Atlas)
- **OpenAI API Key** (for AI analysis)

## 🚀 Quick Start

### **1. Clone the Repository**
```bash
git clone <repository-url>
cd BugWhisperer
```

### **2. Backend Setup**
```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Copy environment file
copy env.example .env

# Edit .env with your values
# - MongoDB connection string
# - OpenAI API key
# - JWT secret

# Start MongoDB (if local)
net start MongoDB

# Start the backend
npm run dev
```

### **3. Frontend Setup**
```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start the frontend
npm run dev
```

### **4. Access the Application**
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/api/health

## ⚙️ Configuration

### **Backend Environment Variables**
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/bugwhisperer

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d

# OpenAI Configuration
OPENAI_API_KEY=your-openai-api-key

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# CORS Configuration
FRONTEND_URL=http://localhost:3000
```

## 📚 API Documentation

### **Authentication**
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### **Bug Reports**
- `POST /api/bugs` - Submit bug with AI analysis
- `GET /api/bugs` - Get all bugs (with filtering)
- `GET /api/bugs/:id` - Get specific bug
- `PUT /api/bugs/:id` - Update bug
- `DELETE /api/bugs/:id` - Delete bug
- `POST /api/bugs/:id/reanalyze` - Re-analyze with AI

### **Comments**
- `GET /api/comments/bug/:bugId` - Get bug comments
- `POST /api/comments` - Create comment
- `PUT /api/comments/:id` - Update comment
- `DELETE /api/comments/:id` - Delete comment

### **Users (Admin)**
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user details
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

## 🔧 Development

### **Running in Development**
```bash
# Backend (with auto-restart)
cd backend && npm run dev

# Frontend (with hot reload)
cd frontend && npm run dev
```

### **Building for Production**
```bash
# Backend
cd backend && npm start

# Frontend
cd frontend && npm run build
```

### **Testing**
```bash
# Backend tests
cd backend && npm test

# Frontend linting
cd frontend && npm run lint
```

## 🐛 Troubleshooting

### **Common Issues**

1. **MongoDB Connection Failed**
   - Check if MongoDB is running
   - Verify connection string in `.env`

2. **OpenAI API Errors**
   - Verify API key is correct
   - Check API quota/limits

3. **CORS Errors**
   - Ensure FRONTEND_URL is set correctly
   - Check if frontend is running on correct port

4. **JWT Token Issues**
   - Verify JWT_SECRET is set
   - Check token expiration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support or questions:
- Check the documentation
- Review the troubleshooting section
- Create an issue in the repository

## 🎯 Roadmap

- [ ] Real-time notifications
- [ ] File upload support
- [ ] Advanced filtering and search
- [ ] Team collaboration features
- [ ] Mobile app
- [ ] Integration with GitHub/GitLab
- [ ] Advanced analytics dashboard
- [ ] Multi-language support

---

**Built with ❤️ for developers who want to debug smarter, not harder.**
