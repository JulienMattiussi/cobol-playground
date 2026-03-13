# 🖥️ COBOL Playground

An online IDE for writing and executing COBOL code in your browser.
For fun or study only

DO NOT DEPLOY IN PRODUCTION
Risks are : 
- Kill your server
- Loose all your files
- Leak all your life
- Basically, every risk your can imagine if someone random has a backdoor access to your own server

## Features

- ✨ Write COBOL code with syntax-aware editor
- ▶️ Execute code instantly
- 📚 Example programs included
- 🎨 Modern, responsive UI
- 🔒 Safe sandboxed execution

<img width="1878" height="907" alt="image" src="https://github.com/user-attachments/assets/6c5ddc4f-9b23-49e3-a95a-84e5c2decb16" />


## Tech Stack

**Backend:**
- Node.js + Express
- GnuCOBOL compiler

**Frontend:**
- React 18
- Vite
- Axios

## Setup

### Prerequisites

- Node.js 18+ 
- GnuCOBOL installed (`sudo apt install gnucobol` on Ubuntu/Debian)

### Installation

1. **Clone and navigate:**
   ```bash
   cd cobol-playground
   ```

2. **Start Backend:**
   ```bash
   cd backend
   npm install
   npm start
   ```
   Backend runs on `http://localhost:3001`

3. **Start Frontend** (in new terminal):
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Frontend runs on `http://localhost:5173`

4. **Open browser:**
   Navigate to `http://localhost:5173`

## Usage

1. Write or select example COBOL code
2. Click "Run" button
3. View output in the terminal below

## API Endpoints

- `POST /api/execute` - Execute COBOL code
- `GET /api/examples` - Get example programs  
- `GET /api/health` - Health check

## Security Notes

⚠️ **Current implementation is for local development only.**

For production deployment, add:
- Rate limiting
- User authentication
- Docker containerization
- Resource quotas
- Input sanitization

## Project Structure

```
cobol-playground/
├── backend/
│   ├── server.js       # Express API server
│   ├── package.json
│   └── temp/           # Temporary execution directory
├── frontend/
│   ├── src/
│   │   ├── App.jsx     # Main React component
│   │   └── App.css     # Styles
│   └── package.json
└── README.md
```

## Contributing

This is a portfolio/learning project. Feel free to fork and enhance!

## License

MIT

---

Built with ❤️ for COBOL enthusiasts
