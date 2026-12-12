# Full Event Management System (CloudPulse Events)
A unified event management system for colleges and communities. Built for the AWS Event Hackathon.

## Features
**Participants:** explore and search events, view details, register, get a QR e-ticket, read announcements.

**Organisers:** create, edit and delete events, manage registrations, check in by ticket ID, post announcements, export CSV.

## Tech stack
React, Vite, Tailwind CSS, react-qr-code, lucide-react

## Run locally
    npm install
    npm run dev

## Current scope
This is a frontend MVP. Data is saved in the browser (localStorage), and the role switcher is for demo use without login.
The "AWS Architecture" tab is the planned scaling design (Cognito, API Gateway, Lambda, DynamoDB); it is not yet implemented.
DIRECT LINK [https://full-event-management-system.vercel.app/](https://full-event-management-system.vercel.app/)
