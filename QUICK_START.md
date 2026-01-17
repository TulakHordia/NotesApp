# Quick Start Guide

Get your self-hosted notes application running in minutes!

## Option 1: Automated Setup (Recommended)

### Windows
1. Ensure Docker Desktop is installed and running
2. Double-click `setup.bat`
3. Wait for setup to complete
4. Open http://localhost in your browser

### Mac/Linux
1. Ensure Docker is installed and running
2. Open terminal in the project directory
3. Run: `chmod +x setup.sh && ./setup.sh`
4. Open http://localhost in your browser

## Option 2: Manual Docker Setup

```bash
# 1. Create backend environment file
cp backend/.env.example backend/.env

# 2. Edit backend/.env and change JWT_SECRET to a random string

# 3. Start all services
docker-compose up -d

# 4. Wait 10 seconds for database to initialize

# 5. Run database migrations
docker exec notes-backend npm run migrate

# 6. Access the app
# Open http://localhost in your browser
```

## Option 3: Development Setup (No Docker)

### Prerequisites
- Node.js 18+
- PostgreSQL 15+

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database credentials
npm run migrate
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## First Time Usage

1. **Create Account**
   - Click "Sign up" on the login page
   - Enter username, email, and password
   - You'll be automatically logged in

2. **Create Your First Note**
   - Click "New Note" in the sidebar
   - Start typing in the editor
   - Notes auto-save as you type

3. **Organize with Notebooks**
   - Click the "+" next to "Notebooks" in sidebar
   - Create notebooks to organize your notes
   - Drag notes to notebooks or use the dropdown in the editor

4. **Use Rich Text Features**
   - Use the toolbar to format text
   - Add headings, lists, links, and images
   - Use markdown shortcuts (e.g., # for heading)

## Common Commands

### View logs
```bash
docker-compose logs -f
```

### Stop the application
```bash
docker-compose down
```

### Restart the application
```bash
docker-compose restart
```

### Backup your data
```bash
# Backup database
docker exec notes-db pg_dump -U notesuser notesdb > backup.sql

# Backup uploaded files
cp -r backend/uploads backup_uploads
```

### Restore from backup
```bash
# Restore database
cat backup.sql | docker exec -i notes-db psql -U notesuser notesdb

# Restore uploaded files
cp -r backup_uploads backend/uploads
```

## Accessing from Other Devices on Your Network

1. Find your server's local IP address:
   - Windows: `ipconfig` (look for IPv4 Address)
   - Mac/Linux: `ifconfig` or `ip addr`

2. Access from other devices on the same network:
   - Open browser and navigate to: `http://YOUR_SERVER_IP`
   - Example: `http://192.168.1.100`

## Setting Up Your Domain

### For Local Network (No Internet Access)
1. Edit your router's DNS settings
2. Point your domain to your server's local IP

### For Internet Access
1. Configure port forwarding on your router:
   - Forward port 80 to your server's local IP
2. Point your domain's A record to your public IP
3. Consider using SSL/TLS (see README.md for SSL setup)

## Troubleshooting

### Cannot access the app
- Check if containers are running: `docker-compose ps`
- All containers should show "Up" status
- Restart if needed: `docker-compose restart`

### Database errors
- Check database logs: `docker-compose logs postgres`
- Ensure migrations ran: `docker exec notes-backend npm run migrate`

### Port already in use
- Stop other services using port 80 or 5000
- Or modify ports in docker-compose.yml

## Security Considerations

For production use:
1. Change default passwords in docker-compose.yml
2. Use a strong JWT_SECRET
3. Enable HTTPS with SSL certificates
4. Set up firewall rules
5. Regular backups
6. Keep dependencies updated

## Need Help?

- Check the full README.md for detailed documentation
- View logs for error messages
- Ensure all prerequisites are met
