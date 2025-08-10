# BugWhisperer Backend

A Node.js/Express backend API for the BugWhisperer platform with AI-powered bug analysis using GPT-4.

## Features

- **Authentication**: JWT-based auth with bcrypt password hashing
- **User Management**: Role-based access (admin/developer)
- **Bug Reports**: Submit, view, update, and delete bug reports
- **AI Analysis**: GPT-4 integration for automatic bug analysis
- **Comments**: Full CRUD operations with nested replies
- **Statistics**: User and bug analytics
- **Security**: Rate limiting, CORS, helmet, input validation

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT + bcrypt
- **AI**: OpenAI GPT-4 API
- **Validation**: express-validator
- **Security**: helmet, cors, rate-limiting

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud)
- OpenAI API key

## Installation

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   # Copy the example file
   cp env.example .env
   
   # Edit .env with your actual values
   ```

4. **Configure your .env file**:
   ```env
   # Server Configuration
   PORT=5000
   NODE_ENV=development
   
   # MongoDB Configuration
   MONGODB_URI=mongodb://localhost:27017/bugwhisperer
   
   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRE=7d
   
   # OpenAI Configuration
   OPENAI_API_KEY=your-openai-api-key-here
   
   # Rate Limiting
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100
   
   # CORS Configuration
   FRONTEND_URL=http://localhost:3000
   ```

## Running the Backend

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:5000` (or your configured PORT).

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile

### Users (Admin)
- `GET /api/users` - Get all users (admin only)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user (admin only)
- `DELETE /api/users/:id` - Delete user (admin only)
- `GET /api/users/:id/bugs` - Get user's bug reports
- `GET /api/users/:id/stats` - Get user statistics

### Bug Reports
- `POST /api/bugs` - Submit new bug report with AI analysis
- `GET /api/bugs` - Get all bug reports (with filtering)
- `GET /api/bugs/:id` - Get bug report by ID
- `PUT /api/bugs/:id` - Update bug report
- `DELETE /api/bugs/:id` - Delete bug report
- `POST /api/bugs/:id/reanalyze` - Re-analyze bug with AI
- `GET /api/bugs/stats/overview` - Get bug statistics

### Comments
- `GET /api/comments/bug/:bugId` - Get comments for a bug
- `POST /api/comments` - Create new comment
- `PUT /api/comments/:id` - Update comment
- `DELETE /api/comments/:id` - Delete comment
- `POST /api/comments/:id/like` - Toggle like on comment
- `POST /api/comments/:id/dislike` - Toggle dislike on comment
- `POST /api/comments/:id/solution` - Mark comment as solution

### Health Check
- `GET /api/health` - Server health status

## Database Models

### User
- name, email, password (hashed)
- role (developer/admin)
- avatar, isVerified, lastLogin

### BugReport
- title, description, code, stackTrace
- language, framework, priority, status
- aiAnalysis (reproductionSteps, rootCause, patch, testCases, confidence)
- submittedBy, assignedTo, resolvedBy
- tags, viewCount, commentCount

### Comment
- message, user, bugReport
- parentComment (for nested replies)
- isSolution, isAccepted
- likes, dislikes, edited

## AI Analysis Features

The backend integrates with OpenAI GPT-4 to provide:

1. **Reproduction Steps**: Clear step-by-step instructions
2. **Root Cause Analysis**: Technical explanation of the issue
3. **Code Patches**: Before/after code comparison
4. **Test Cases**: Automated test suggestions
5. **Confidence Score**: AI confidence in the analysis
6. **Tag Suggestions**: Automatic tagging of bug reports

## Security Features

- **JWT Authentication**: Secure token-based auth
- **Password Hashing**: bcrypt with salt rounds
- **Input Validation**: express-validator for all inputs
- **Rate Limiting**: Prevents abuse
- **CORS**: Configured for frontend
- **Helmet**: Security headers
- **Role-based Access**: Admin/developer permissions

## Error Handling

Comprehensive error handling for:
- Validation errors
- Authentication failures
- Database errors
- OpenAI API errors
- JWT token issues

## Development

### Project Structure
```
backend/
├── models/          # Database models
├── routes/          # API route handlers
├── middleware/      # Custom middleware
├── services/        # Business logic (OpenAI)
├── server.js        # Main server file
├── package.json     # Dependencies
└── .env            # Environment variables
```

### Adding New Features

1. **Models**: Add new schemas in `models/`
2. **Routes**: Create route files in `routes/`
3. **Middleware**: Add custom middleware in `middleware/`
4. **Services**: Add business logic in `services/`

## Testing

```bash
npm test
```

## Production Deployment

1. Set `NODE_ENV=production`
2. Use a strong `JWT_SECRET`
3. Configure MongoDB connection string
4. Set up proper CORS origins
5. Use environment-specific rate limits

## Troubleshooting

### Common Issues

1. **MongoDB Connection Failed**
   - Check if MongoDB is running
   - Verify connection string in .env

2. **OpenAI API Errors**
   - Verify API key is correct
   - Check API quota/limits

3. **JWT Token Issues**
   - Ensure JWT_SECRET is set
   - Check token expiration

4. **CORS Errors**
   - Verify FRONTEND_URL in .env
   - Check frontend is running on correct port

## Support

For issues or questions, check the logs or create an issue in the repository. 