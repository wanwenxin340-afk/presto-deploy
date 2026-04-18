# UI/UX Design Decisions

## Color Palette
- **Primary (#1a73e8)**: A professional blue used for primary actions, branding, and navigation.
- **Surface (#ffffff)**: Clean white backgrounds for cards and modals to maintain focus.
- **Background (#f8f9fa)**: A soft grey for the main application background to reduce eye strain.

## Typography
- Using system font stacks for optimal performance and a native feel across platforms.
- Clear hierarchy with bold titles and subtle grey secondary text for metadata.

## Component Library
- **Styled-components**: Chosen for its "CSS-in-JS" approach, allowing for dynamic styling based on props (e.g., element positioning, background types).
- **Lucide-react**: Used for consistent, lightweight iconography.

## Interaction Design
- **Modals**: Used for creation and editing tasks to keep the user in context without full page reloads.
- **Transitions**: Implemented slide-to-slide animations using `framer-motion` to provide a more "app-like" and professional experience.
- **Responsiveness**: The Dashboard uses a CSS Grid `auto-fill` layout to adapt the presentation cards to different screen sizes.
