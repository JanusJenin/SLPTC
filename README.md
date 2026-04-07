# SLPCT - Student Learning Pattern Consistency Tool

This is a full-stack educational analytics platform that detects student persistence and engagement using pure machine learning logic over dynamic statistics.

## How to Run This Application

1. **Prerequisites**: Make sure you have [Node.js](https://nodejs.org/) installed on your computer.
2. **Install**: Open a terminal in this folder and install dependencies by running:
   ```bash
   npm run install-all
   npm install
   ```
3. **Database (Crucial!)**: 
   * Navigate to the `Backend/` folder.
   * Rename the `.env.example` file (if provided) to `.env` or create a new `.env` file.
   * Inside the `.env` file, add your MongoDB connection string like this:
     `MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/`
4. **Boot**: From the root folder of this project, simply type:
   ```bash
   npm start
   ```
   *This command will launch both the backend node server (Port 4000) and the frontend UI (Port 5000) simultaneously!*

5. Go to your browser and open **http://localhost:5000** to start using the app!
