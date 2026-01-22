# Tulaks Wiki - Personal Knowledge Base & Tools Repository

A modern, feature-rich wiki and knowledge base application built with React, Node.js, Express, and PostgreSQL. Includes a PowerShell module for scripts and utilities. Similar to OneNote/Notion but self-hosted on your own infrastructure with integrated development tools.

## Features

- **Rich Text Editor**: Built with TipTap, supporting:
  - Text formatting (bold, italic, underline, strikethrough)
  - Headings (H1, H2, H3)
  - Lists (bullet, ordered, task lists)
  - Code blocks with syntax highlighting
  - Links and images
  - Blockquotes and highlights

- **Organization**:
  - Notebooks for grouping notes
  - Favorites and archive functionality
  - Tags support (database ready)

- **Search**: Full-text search across all notes
- **Authentication**: Secure user registration and login
- **Auto-save**: Notes automatically save as you type
- **Responsive Design**: Works on desktop and mobile
- **PowerShell Module**: Integrated PowerShell module for scripts and utilities

## Tech Stack

### Frontend
- React 18
- TipTap Editor
- Tailwind CSS
- Zustand (state management)
- Vite (build tool)
- React Router

### Backend
- Node.js
- Express
- PostgreSQL
- JWT Authentication
- bcryptjs

### Deployment
- Docker & Docker Compose
- Nginx (reverse proxy)

## Prerequisites

- **Docker & Docker Compose** (recommended) OR
- **Node.js 18+** and **PostgreSQL 15+** (for manual setup)

## Quick Start with Docker

1. **Clone/navigate to the project**:
   ```bash
   cd my-notes-app
   ```

2. **Start the application**:
   ```bash
   docker-compose up -d
   ```

3. **Run database migrations**:
   ```bash
   docker exec notes-backend npm run migrate
   ```

4. **Access the application**:
   - Open your browser to `http://localhost`
   - Create an account and start building your wiki!

5. **Stop the application**:
   ```bash
   docker-compose down
   ```

## Manual Setup (Without Docker)

### 1. Setup PostgreSQL Database

Install PostgreSQL and create a database:

```sql
CREATE DATABASE notesdb;
CREATE USER notesuser WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE notesdb TO notesuser;
```

### 2. Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Copy and configure environment variables
cp .env.example .env
# Edit .env with your database credentials and JWT secret

# Run database migrations
npm run migrate

# Start the server
npm run dev
```

The backend will run on `http://localhost:5000`

### 3. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will run on `http://localhost:3000`

## Configuration

### Backend Environment Variables

Edit `backend/.env`:

```env
PORT=5000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=notesdb
DB_USER=notesuser
DB_PASSWORD=your_secure_password

# JWT Secret (generate a random string)
JWT_SECRET=your_jwt_secret_key_change_this_in_production

# File Upload
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760
```

## Production Deployment

### Using Docker on Your Home Network

1. **Update docker-compose.yml** with secure passwords:
   - Change `POSTGRES_PASSWORD`
   - Change `JWT_SECRET`

2. **Build and start**:
   ```bash
   docker-compose up -d --build
   ```

3. **Run migrations**:
   ```bash
   docker exec notes-backend npm run migrate
   ```

4. **Configure your domain**:
   - Point your domain to your home server's IP
   - Configure port forwarding on your router (port 80 to your server)
   - Consider using SSL/TLS with Let's Encrypt

### Adding SSL with Let's Encrypt

1. Install Certbot on your server
2. Obtain certificates:
   ```bash
   certbot certonly --standalone -d your-domain.com
   ```
3. Update nginx configuration to use SSL
4. Update docker-compose to expose port 443

## Database Schema

The application uses the following main tables:
- `users` - User accounts
- `notebooks` - Organization folders
- `notes` - Note content and metadata
- `tags` - Tags for categorization
- `note_tags` - Many-to-many relationship
- `attachments` - File attachments

## Development

### Backend Structure
```
backend/
├── src/
│   ├── db/
│   │   ├── config.js       # Database connection
│   │   ├── schema.sql      # Database schema
│   │   └── migrate.js      # Migration script
│   ├── middleware/
│   │   └── auth.js         # JWT authentication
│   └── routes/
│       ├── auth.js         # Authentication endpoints
│       ├── notebooks.js    # Notebook CRUD
│       ├── notes.js        # Notes CRUD
│       └── search.js       # Search functionality
├── server.js               # Entry point
└── package.json
```

### Frontend Structure
```
frontend/
├── src/
│   ├── api/
│   │   ├── axios.js        # API client
│   │   └── notes.js        # API methods
│   ├── components/
│   │   ├── Editor/         # TipTap editor
│   │   ├── Notes/          # Notes list & editor
│   │   └── Sidebar/        # Navigation sidebar
│   ├── pages/
│   │   ├── LoginPage.jsx
│   │   ├── RegisterPage.jsx
│   │   └── NotesPage.jsx
│   ├── store/
│   │   ├── authStore.js    # Auth state
│   │   └── notesStore.js   # Notes state
│   ├── App.jsx
│   └── main.jsx
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Notes
- `GET /api/notes` - Get all notes
- `GET /api/notes/:id` - Get single note
- `POST /api/notes` - Create note
- `PUT /api/notes/:id` - Update note
- `DELETE /api/notes/:id` - Delete note

### Notebooks
- `GET /api/notebooks` - Get all notebooks
- `GET /api/notebooks/:id` - Get single notebook
- `POST /api/notebooks` - Create notebook
- `PUT /api/notebooks/:id` - Update notebook
- `DELETE /api/notebooks/:id` - Delete notebook

### Search
- `GET /api/search?q=query` - Search notes

## PowerShell Module

Tulaks Wiki includes a PowerShell module for managing scripts and utilities. See `PowerShellModule/TulaksWiki/README.md` for installation and usage instructions.

### Quick Install
```powershell
Import-Module ".\PowerShellModule\TulaksWiki"
Get-WikiInfo
```

## Future Enhancements

- [ ] File attachments upload
- [ ] Image paste/upload in editor
- [ ] Real-time collaboration
- [ ] Mobile apps (React Native)
- [ ] Dark mode (UI framework ready)
- [ ] Export to PDF/Markdown
- [ ] Version history
- [ ] Shared notebooks
- [ ] End-to-end encryption
- [ ] PowerShell script management UI
- [ ] Script execution and results tracking

## Troubleshooting

### Database connection errors
- Ensure PostgreSQL is running
- Check database credentials in `.env`
- Verify database exists

### Port conflicts
- Change ports in docker-compose.yml or .env files
- Ensure no other services are using ports 80, 5000, or 5432

### Migration errors
- Ensure database is running and accessible
- Check database user permissions

## License

MIT

## Support

For issues and questions, please check the documentation or create an issue in the repository.
