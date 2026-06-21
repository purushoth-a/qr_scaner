# Warehouse Management & QR Scanner System

A full-stack web application designed for warehouse inventory management with QR code scanning capabilities.

## Project Structure

This project is divided into two parts:

- **[frontend](file:///Users/purushoth/Desktop/qr%20scaner/frontend)**: A React + Vite application for scanning QR codes, managing products, inventory tracking, dispatching items, and user auth.
- **[backend](file:///Users/purushoth/Desktop/qr%20scaner/backend)**: An Express + SQLite API that manages user authorization, inventory states, racks layout, products, and dispatch logs.

## Getting Started

### 1. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   *Default API endpoint is `http://localhost:5001`.*

### 2. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite server:
   ```bash
   npm run dev
   ```
   *Default frontend runs on `http://localhost:5173`.*

## Default Credentials
- **Admin**: Username: `admin` | Password: `admin123`
- **Worker**: Username: `worker` | Password: `worker123`
