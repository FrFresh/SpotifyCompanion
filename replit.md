# SpotifyChat - AI Music Assistant

## Overview

SpotifyChat is a conversational AI application that allows users to interact with Spotify's music catalog through natural language. The application provides a chat interface where users can search for playlists, discover music, and explore Spotify content using conversational queries.

## System Architecture

The application follows a full-stack architecture with clear separation between frontend and backend:

### Frontend Architecture
- **Framework**: React with TypeScript
- **Styling**: Tailwind CSS with shadcn/ui component library
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for client-side routing
- **Build Tool**: Vite for development and build processes

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM
- **External APIs**: Spotify Web API integration
- **Development**: Hot reload with Vite middleware integration

## Key Components

### Database Schema
The application uses four main tables:
- **Users**: Basic user authentication (username/password)
- **Messages**: Chat conversation history with role-based storage
- **Playlists**: Spotify playlist metadata cache
- **Tracks**: Individual track information linked to playlists

### API Integration
- **Spotify Web API**: Client credentials flow for public playlist access
- **Authentication**: Token-based authentication with automatic refresh
- **Rate Limiting**: Built-in token management to prevent API limits

### Chat System
- **Conversational Interface**: Natural language processing for music queries
- **Message History**: Persistent chat history with user/assistant roles
- **Playlist Integration**: Embedded playlist cards with metadata display
- **Real-time Updates**: Optimistic updates with TanStack Query

### UI Components
- **Modern Design**: Clean, card-based layout with green accent colors
- **Responsive Layout**: Mobile-first design with Tailwind CSS
- **Interactive Elements**: Playlist cards, track lists, and suggested prompts
- **Loading States**: Typing indicators and skeleton loaders

## Data Flow

1. **User Input**: User types a music-related query in the chat interface
2. **Message Processing**: Frontend sends message to backend API endpoint
3. **Spotify Search**: Backend queries Spotify API based on user intent
4. **Data Storage**: Results are cached in PostgreSQL database
5. **Response Generation**: AI assistant generates contextual response
6. **UI Updates**: Frontend displays both user message and assistant response with embedded content

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database driver
- **drizzle-orm**: Type-safe database ORM
- **@tanstack/react-query**: Server state management
- **@radix-ui/***: Accessible UI component primitives
- **wouter**: Lightweight client-side routing

### Development Tools
- **Vite**: Build tool and development server
- **TypeScript**: Type safety and developer experience
- **Tailwind CSS**: Utility-first CSS framework
- **ESBuild**: Fast JavaScript bundler for production

### Spotify Integration
- **Client Credentials Flow**: Server-to-server authentication
- **Public Playlist Access**: Search and retrieve playlist metadata
- **Rate Limiting**: Automatic token refresh and error handling

## Deployment Strategy

### Replit Configuration
- **Runtime**: Node.js 20 with PostgreSQL 16
- **Development**: `npm run dev` for hot reload development
- **Production Build**: `npm run build` followed by `npm run start`
- **Database**: Automatic PostgreSQL provisioning through Replit

### Build Process
- **Client Build**: Vite bundles React application to `dist/public`
- **Server Build**: ESBuild compiles TypeScript server to `dist/index.js`
- **Static Assets**: Express serves built client files in production

### Environment Variables
- **DATABASE_URL**: PostgreSQL connection string (auto-provisioned)
- **SPOTIFY_CLIENT_ID**: Spotify application client ID
- **SPOTIFY_CLIENT_SECRET**: Spotify application client secret

## Changelog

```
Changelog:
- June 26, 2025. Initial setup
```

## User Preferences

```
Preferred communication style: Simple, everyday language.
```