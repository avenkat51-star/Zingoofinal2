# Sphere Social - Project Documentation

## 1. Application Overview
**Sphere Social** is a next-generation social media platform built with React, TypeScript, and Tailwind CSS. It integrates advanced Artificial Intelligence (Gemini API) to provide features like mood-based feeds, AI companions, real-time translation, and smart content creation.

## 2. User Interface & Navigation Structure

The application uses a responsive layout with three main areas:

1.  **Sidebar (Desktop) / Bottom Bar (Mobile):** Primary navigation.
2.  **Main Feed (Center):** The core content stream and feature views.
3.  **Right Bar (Desktop):** Search, Trending Topics, and Friend Suggestions.

---

## 3. Icon Dictionary & visual Guide
This section details every icon used in the application, its visual representation, and its specific function. We use the **Lucide React** icon library.

### Primary Navigation Icons
| Icon Name | Visual | Function / View | Description |
| :--- | :--- | :--- | :--- |
| **Home** | 🏠 House | **Home Feed** | The main dashboard displaying Stories, Ticker, and Posts. |
| **Hash** | #️⃣ Hashtag | **Explore** | Discover News, Jobs, and Trending content. |
| **Users** | 👥 Group | **Communities** | Groups and forums (e.g., "Tech Innovators"). |
| **MapPin** | 📍 Pin | **Geo-Circles** | Location-based activity, emergency alerts, and pop-up events. |
| **Radio** | 📻 Radio | **Voice Rooms** | Live audio conversations (Clubhouse-style). |
| **Film** | 🎞️ Film Strip | **Memory Lane** | AI-curated retrospective of user memories and photos. |
| **ShoppingBag** | 🛍️ Bag | **Marketplace** | Buy and sell products with multi-currency support. |
| **Glasses** | 👓 Glasses | **Mixed Reality** | AR experiences, local games, and virtual overlays. |
| **Bot** | 🤖 Robot | **AI Companion** | Settings for your personal AI twin and auto-posting agent. |
| **Fingerprint** | 👆 Fingerprint | **Digital ID** | Identity Wallet for managing verified credentials/documents. |
| **Bell** | 🔔 Bell | **Notifications** | Alerts for likes, comments, and follows. |
| **MessageSquare**| 💬 Bubble | **Messages** | Direct messaging and live video/audio calls. |
| **User** | 👤 Person | **Profile** | User profile, reputation score, and badges. |

### Feature & Action Icons
| Icon Name | Function | Context |
| :--- | :--- | :--- |
| **Zap** (⚡) | **Logo / Quick Actions** | Used as the main app logo and for "Quick Action" buttons. |
| **Ghost** (👻) | **Stealth Mode** | Allows creating posts that only appear after specific conditions (e.g., 3 profile visits). |
| **Shield** (🛡️) | **Safe Mode / ID** | Toggles NSFW content filtering; indicates verified identity. |
| **Leaf** (🍃) | **Relax Mood** | Filters feed for calming content. |
| **Flame** (🔥) | **Inspire Mood** | Filters feed for motivational content. |
| **Brain** (🧠) | **Focus Mood** | Filters feed for educational/tech content. |
| **Sparkles** (✨)| **AI Assist** | Triggers AI generation for captions, comments, or summaries. |
| **Lock** (🔒) | **Vault / Privacy** | Indicates private content in Memory Lane or Identity Wallet. |
| **ScanLine** | **Scanner** | Used in Identity Wallet to scan QR codes or documents. |

---

## 4. Key Features & Logic

### A. The Feed Engine & Moods
*   **Logic:** The `AppContext` filters posts based on the selected **Mood** (Relax, Inspire, Focus).
*   **AI Scoring:** Posts are assigned a relevance score based on the user's `FeedPreferences` (Art, Tech, Life weights).
*   **Safe Mode:** Uses `isNSFW` flags and keyword detection to hide sensitive content.

### B. Interactions
*   **Live Call:** Users can initiate WebRTC-simulated calls (Video/Audio) via the `LiveCallModal`.
*   **Voice Posts:** Users can record audio messages which are auto-transcribed by the Gemini API.
*   **Stealth Posts:** Content is hidden until the viewer meets specific criteria (e.g., visiting the author's profile 3 times).

### C. Specialized Views
1.  **Identity Wallet:** A secure view to manage government IDs. It features a "Lock" mechanism requiring a PIN.
2.  **Geo-Circles:** Uses the browser's Geolocation API to find "Circles" (Events, Emergencies) within a radius.
3.  **Mixed Reality:** Simulates an AR camera view to find virtual objects or events in the real world.

### D. AI Companion
*   **Concept:** A "Digital Twin" that learns from the user.
*   **Functionality:** It can auto-post on the user's behalf, summarize the daily feed, and suggest replies in chats.

## 5. Visual Design System
*   **Colors:**
    *   *Primary:* Indigo (`bg-indigo-600`) to Purple (`bg-purple-600`) gradients.
    *   *Background:* Slate 50 (Light) / Slate 950 (Dark).
    *   *Accents:* Emerald (Success), Red (Destructive/Live), Yellow (Warnings/Games).
*   **Typography:** Inter font family.
*   **Effects:** Heavy use of `backdrop-blur`, `shadow-xl`, and smooth CSS transitions.

## 6. Technical Architecture
*   **State Management:** React Context API (`AppContext.tsx`).
*   **Data Source:** Mock data constants (`constants.ts`) + Gemini API for dynamic text/analysis.
*   **Routing:** Conditional rendering based on `ViewState` enum (Single Page Application).
