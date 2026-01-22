# Tulaks Wiki - Project Overview

## What You've Built

A complete, production-ready, self-hosted wiki and knowledge base application similar to OneNote/Notion, with an integrated PowerShell module for scripts and utilities. This is a full-stack web application that you can run on your home network or server to serve as your personal wiki, knowledge base, and development tools repository.

## Key Features

### User Features
- **Secure Authentication**: User registration and login with JWT tokens
- **Rich Text Editor**: Full-featured editor with formatting, lists, links, images, code blocks
- **Notebooks**: Organize notes into folders/categories
- **Search**: Fast full-text search across all notes
- **Favorites & Archive**: Mark important notes and archive old ones
- **Auto-save**: Changes save automatically as you type
- **Responsive Design**: Works on desktop, tablet, and mobile
- **PowerShell Module**: Integrated module for managing scripts and utilities

### Technical Features
- **Modern Stack**: React, Node.js, PostgreSQL
- **Containerized**: Docker setup for easy deployment
- **RESTful API**: Clean API architecture
- **Database Migrations**: Structured database setup
- **State Management**: Zustand for efficient React state
- **Type Safety**: Prepared for TypeScript migration
- **Production Ready**: Nginx, environment configs, health checks

## Architecture

```
┌─────────────────────────────────────────────┐
│              User's Browser                 │
│         (React Frontend - Port 80)          │
└────────────────┬────────────────────────────┘
                 │
                 ├─── Static Files (HTML/CSS/JS)
                 │
                 └─── API Calls (/api/*)
                      │
┌─────────────────────┴────────────────────────┐
│           Nginx (Reverse Proxy)             │
│  - Serves frontend                          │
│  - Proxies API to backend                   │
└────────────────┬────────────────────────────┘
                 │
┌─────────────────┴────────────────────────────┐
│        Node.js Backend (Port 5000)          │
│  - Express REST API                         │
│  - JWT Authentication                       │
│  - Business Logic                           │
└────────────────┬────────────────────────────┘
                 │
┌─────────────────┴────────────────────────────┐
│      PostgreSQL Database (Port 5432)        │
│  - User data                                │
│  - Notes & notebooks                        │
│  - Full-text search indexes                 │
└─────────────────────────────────────────────┘
```

## File Structure

```
TulaksWiki/
├── backend/                 # Node.js/Express API
│   ├── src/
│   │   ├── db/             # Database config & migrations
│   │   ├── middleware/     # Auth & validation
│   │   └── routes/         # API endpoints
│   ├── server.js           # Main server file
│   ├── package.json        # Dependencies
│   └── Dockerfile          # Backend container
│
├── frontend/               # React application
│   ├── src/
│   │   ├── api/           # API client
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── store/         # State management
│   │   └── App.jsx        # Main app component
│   ├── package.json       # Dependencies
│   └── Dockerfile         # Frontend container
│
├── PowerShellModule/      # PowerShell utilities
│   └── TulaksWiki/       # Module files
│       ├── TulaksWiki.psd1   # Module manifest
│       ├── TulaksWiki.psm1   # Module loader
│       ├── Public/           # Public functions
│       ├── Private/          # Private functions
│       ├── Scripts/          # Standalone scripts
│       └── Docs/             # Script documentation
│
├── docker-compose.yml     # Orchestration config
├── README.md              # Full documentation
├── QUICK_START.md        # Setup guide
└── setup.sh/bat          # Automated setup scripts
```

## Technology Decisions & Rationale

### Frontend: React + Vite
- **React**: Industry standard, large ecosystem, excellent for interactive UIs
- **Vite**: Fast development server, modern build tool
- **TipTap**: Extensible, well-maintained rich text editor
- **Tailwind CSS**: Rapid UI development, small bundle size
- **Zustand**: Lightweight state management, simpler than Redux

### Backend: Node.js + Express
- **Node.js**: JavaScript everywhere, great async performance
- **Express**: Minimal, flexible, well-documented
- **PostgreSQL**: Robust, ACID compliant, excellent full-text search
- **JWT**: Stateless authentication, works well for SPAs

### Deployment: Docker
- **Consistency**: Same environment dev to production
- **Isolation**: Each service in its own container
- **Portability**: Run anywhere Docker runs
- **Easy setup**: One command to start everything

## Database Schema Highlights

### Core Tables
- **users**: Authentication and user profiles
- **notebooks**: Hierarchical organization (supports nesting)
- **notes**: Content storage with plain text for search
- **tags**: Categorization system
- **attachments**: File uploads (ready for implementation)

### Performance Features
- Indexes on frequently queried fields
- Full-text search indexes on notes
- Automatic timestamp updates
- Foreign key constraints for data integrity

## Security Features

### Implemented
- Password hashing with bcrypt (salt rounds: 10)
- JWT token authentication
- SQL injection protection (parameterized queries)
- XSS protection (React escapes by default)
- CORS configuration
- Input validation

### Recommended for Production
- HTTPS/SSL encryption
- Rate limiting on API endpoints
- CSRF tokens for state-changing operations
- Security headers (helmet.js)
- Regular security updates

## Development Workflow

### Starting Development
```bash
# Backend
cd backend
npm install
cp .env.example .env
npm run dev

# Frontend (separate terminal)
cd frontend
npm install
npm run dev
```

### Making Changes
1. **Frontend**: Changes hot-reload automatically
2. **Backend**: Nodemon restarts on file changes
3. **Database**: Create migration scripts for schema changes
4. **API**: Test with Postman or curl

### Building for Production
```bash
# Using Docker
docker-compose up -d --build

# Manual
cd frontend && npm run build
cd backend && npm start
```

## Customization Ideas

### Easy Customizations
1. **Colors**: Edit `frontend/tailwind.config.js`
2. **Logo**: Replace icon in sidebar
3. **App name**: Already branded as "Tulaks Wiki"
4. **Editor toolbar**: Modify `MenuBar.jsx`
5. **PowerShell functions**: Add scripts to `PowerShellModule/TulaksWiki/Public/`

### Medium Difficulty
1. **Dark mode**: Add theme toggle and CSS
2. **More notebook colors**: Extend color picker
3. **Export notes**: Add PDF/Markdown export
4. **Keyboard shortcuts**: Add hotkeys for common actions

### Advanced Features
1. **Real-time collaboration**: Add WebSocket support
2. **File attachments**: Implement upload functionality
3. **Mobile apps**: Build with React Native
4. **End-to-end encryption**: Client-side encryption
5. **Version history**: Track note changes over time
6. **PowerShell script UI**: Build UI for managing and executing PowerShell scripts
7. **Script execution tracking**: Store PowerShell script run history in database

## Performance Considerations

### Current Optimizations
- Database indexes on common queries
- React component memoization where needed
- Debounced auto-save (1 second delay)
- Nginx gzip compression
- Static asset caching
- Connection pooling for database

### Future Optimizations
- Lazy loading for large note lists
- Virtual scrolling for performance
- CDN for static assets
- Redis caching layer
- Database query optimization

## Deployment Options

### 1. Home Server (Your Use Case)
- Run Docker Compose on a home PC/NAS
- Access via local network
- Optional: Expose via domain + port forwarding

### 2. VPS (DigitalOcean, Linode, etc.)
- Deploy Docker Compose on cloud VM
- Add SSL certificate
- Use cloud database for scaling

### 3. Kubernetes
- Container orchestration for high availability
- Auto-scaling based on load
- Rolling updates

### 4. Platform as a Service (Heroku, Render)
- Simplified deployment
- Managed database
- Auto SSL certificates

## Monitoring & Maintenance

### Health Checks
- Backend health endpoint: `/api/health`
- Database connection monitoring
- Docker container status

### Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f postgres
```

### Backups
Regular backups recommended:
- Database: `pg_dump` daily
- Uploaded files: Copy `backend/uploads/`
- Environment configs: Version control

### Updates
```bash
# Update dependencies
cd backend && npm update
cd frontend && npm update

# Rebuild containers
docker-compose up -d --build
```

## Cost Analysis

### Self-Hosted (Home)
- **Initial**: $0 (use existing computer)
- **Ongoing**: Minimal electricity costs
- **Domain**: $10-15/year (optional)

### Cloud Hosting
- **VPS**: $5-20/month (DigitalOcean, Linode)
- **Database**: Included or $7-15/month
- **Domain**: $10-15/year
- **SSL**: Free (Let's Encrypt)

## Comparison to Alternatives

### vs OneNote (Microsoft)
- ✅ Self-hosted (you own your data)
- ✅ Open source (customizable)
- ✅ No subscription fees
- ❌ Less features initially
- ❌ No mobile apps yet

### vs Notion
- ✅ Faster (no network latency)
- ✅ Private (your data never leaves)
- ✅ Free to use
- ❌ No collaboration features yet
- ❌ Simpler feature set

### vs Trilium/Joplin
- ✅ Modern web UI
- ✅ Built by you (full control)
- ✅ Easy to extend
- ❌ Fewer features out of box
- 🟰 Similar self-hosted approach

## Next Steps

### Immediate
1. Run the application
2. Create your first notes
3. Customize colors/branding

### Short Term
1. Set up domain access
2. Configure SSL
3. Set up automated backups
4. Invite family members

### Long Term
1. Add desired features
2. Mobile app development
3. Plugin system
4. Share with community

## Support & Resources

### Learning Resources
- React: https://react.dev
- Express: https://expressjs.com
- PostgreSQL: https://www.postgresql.org/docs
- Docker: https://docs.docker.com

### Debugging
1. Check Docker logs
2. Verify environment variables
3. Test API endpoints individually
4. Use browser DevTools

## Contributing

This is your personal project, but you can:
- Share with friends
- Fork for variations
- Contribute to TipTap, React, etc.
- Blog about your experience

## PowerShell Module

The integrated PowerShell module (`TulaksWiki`) provides a framework for organizing your PowerShell scripts and utilities:

### Structure
- **Public/**: Exported functions available when module is imported
- **Private/**: Helper functions used internally
- **Scripts/**: Standalone scripts for various tasks
- **Docs/**: Documentation for your scripts

### Usage
```powershell
# Import the module
Import-Module ".\PowerShellModule\TulaksWiki"

# Get module information
Get-WikiInfo

# List available functions
Get-Command -Module TulaksWiki
```

### Adding New Functions
1. Create `.ps1` files in `Public/` directory
2. Use PowerShell comment-based help
3. Module automatically exports all public functions
4. Organize related utilities together

---

**Congratulations!** You now have a fully functional, self-hosted wiki and knowledge base with integrated PowerShell tools. Enjoy your private, customizable alternative to commercial services!
