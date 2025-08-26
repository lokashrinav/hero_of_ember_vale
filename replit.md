# Overview

Hero of Ember Vale is a pixel art role-playing game built with modern web technologies. Players explore a compact overworld to tame elemental spirits, engage in turn-based battles, and collect relic shards to ultimately face the Demon King. The game follows a classic JRPG structure with exploration, creature collection, and strategic combat mechanics.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The application uses a React-based frontend with TypeScript for type safety. The game engine is built on Phaser.js for 2D game development, providing canvas rendering, physics simulation, and input handling. React components serve as overlay UI elements for game stats, battle interfaces, and menus, while Phaser handles the core game logic and rendering.

## Game Engine Design
The game follows a scene-based architecture with dedicated scenes for different game states: BootScene for asset loading, MainMenuScene for navigation, OverworldScene for exploration, BattleScene for combat, and CaptureScene for spirit taming. A centralized GameManager singleton coordinates scene transitions and maintains global game state.

## State Management
Game state is managed through a combination of Zustand stores for React UI state and a custom SaveSystem for persistent game data. The SaveSystem handles player progress including captured spirits, party composition, relic shards, and world position using browser localStorage.

## Asset Pipeline
The game uses a tile-based approach for world generation with 16x16 pixel sprites. Maps are created using Tiled editor and exported as JSON for consumption by Phaser. Asset loading is handled progressively through the BootScene with visual feedback.

## Audio System
Background music and sound effects are managed through Phaser's audio system with separate tracks for overworld exploration and battle sequences. Audio state is tracked through React hooks for mute/unmute functionality.

## Battle System
Turn-based combat follows a traditional JRPG pattern with player party management, elemental type effectiveness, and skill-based attacks. The BattleSystem class handles combat logic while React components provide the battle interface.

## Backend Architecture
The server uses Express.js with TypeScript for API endpoints, though the current implementation focuses primarily on the client-side game. The backend structure includes route registration, error handling middleware, and development tooling integration.

## Database Design
Uses Drizzle ORM with PostgreSQL for data persistence. The schema includes user tables with authentication fields, designed to support multiplayer features or cloud save functionality in future iterations.

## Build System
Vite provides the build pipeline with hot module replacement for development. The configuration supports React with TypeScript, custom path aliases, and asset handling for game files including GLSL shaders, 3D models, and audio files.

# External Dependencies

## Core Technologies
- **Phaser.js**: 2D game engine for canvas rendering, physics, and input handling
- **React**: Frontend framework for UI components and state management
- **TypeScript**: Type system for development safety and tooling
- **Vite**: Build tool and development server with hot reload

## UI Framework
- **Radix UI**: Accessible component primitives for React
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Lucide React**: Icon library for UI elements

## Database and ORM
- **Drizzle ORM**: TypeScript-first ORM for database operations
- **Neon Database**: Serverless PostgreSQL database service
- **PostgreSQL**: Primary database dialect

## State Management
- **Zustand**: Lightweight state management for React
- **TanStack Query**: Data fetching and caching library

## Development Tools
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind integration
- **TSX**: TypeScript execution for development server

## Audio and Graphics
- **Web Audio API**: Browser-native audio processing through Phaser
- **Canvas API**: 2D rendering through Phaser's WebGL/Canvas renderer
- **GLSL**: Shader support for advanced visual effects

## Additional Libraries
- **React Hook Form**: Form handling and validation
- **Date-fns**: Date manipulation utilities
- **Class Variance Authority**: Utility for component variant styling
- **CLSX**: Conditional CSS class composition