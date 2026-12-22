
# JANJUA TIKTOK SHOP
## Online Video Shopping & Order Management System

A mobile-friendly Urdu RTL video shopping website with product videos, customer orders, admin dashboard, music management and customizable branding.

## Website

https://thanksyou0339-jpg.github.io/JANJUA-TIKTOK-SHOP/

## Main Features

- Product images and videos
- Online product listing
- Customer order form
- Customer order management
- Admin login and dashboard
- Product management
- Music upload and management
- Shop name and tagline settings
- Shop logo upload
- Custom website colors
- Video branding settings
- Mobile-friendly design
- Progressive Web App (PWA) support

## Technology

- HTML5
- CSS3
- JavaScript
- Firebase Authentication
- Firebase Firestore
- Firebase Storage
- GitHub Pages

## Firebase Project

This project reuses the existing Firebase project:

`janjua-traders`

A new Firebase project is not required.

## Firebase Configuration

Firebase Web App configuration is stored in:

`firebase-config.js`

Required Firebase services:

1. Firebase Authentication
2. Cloud Firestore
3. Firebase Storage

Enable Email/Password authentication.

## Admin Setup

1. Create an admin account in Firebase Authentication.
2. Copy the admin user's UID.
3. Open Firestore Database.
4. Create a collection named `admins`.
5. Create a document using the admin UID.
6. Add this field:

`active: true`

Only authorized administrators should access the admin dashboard.

## Important Security

Before accepting real customer orders:

- Configure Firestore Security Rules.
- Configure Firebase Storage Rules.
- Allow only authorized admins to manage products and settings.
- Protect customer order records.
- Keep supplier links and private supplier information admin-only.
- Never use unrestricted public write permissions.

Frontend admin checks alone do not secure Firebase data. Firebase Rules are essential.

## GitHub Pages Deployment

1. Open the GitHub repository.
2. Go to Settings.
3. Open Pages.
4. Select Deploy from a branch.
5. Select the `main` branch.
6. Select the root folder `/`.
7. Save and wait for deployment.

## Project Files

All project files are kept in the repository root for easy management.

## Important Notes

- The website uses the existing `janjua-traders` Firebase project.
- Shop and company branding can be changed manually from admin settings.
- Upload only music and media that you own or have permission to use.
- Product availability and stock should be managed by the administrator.

## Project

JANJUA TIKTOK SHOP  
Online Video Shopping and Order Management System.
