# **App Name**: AmigoLink Frontend

## Core Features:

- Firebase Authentication: Authenticate users using Firebase Auth (email/password), including registration and login.
- Backend JWT Exchange: Exchange the Firebase Auth JWT with the ASP.NET backend for a backend-specific JWT after login/registration, then store and use the ASP.NET backend's JWT for subsequent API requests.
- Game Creation: Allow users to create new games by providing a name, date, time, location, and minimum/maximum price, via form that submits to the /api/games endpoint.
- Game Invitation: Allow the game creator to send invites to other users by email and store invites.
- Real-time Game Updates: Display real-time game status updates, and show current game status by integrating with a SignalR hub to reflect changes such as accepted invitations, drawn participants, and viewed results.
- Gift Wish Management: Enable participants to update their gift wishes. This data will be available after the draw is complete to each person to remind them of what gifts their Amigo expects.
- Result Revelation Prompt: AI tool determines if the draw has been completed and if the current user has viewed their result, it will prompt user to 'reveal my Amigo Secreto'. This will get and display a draw results. And provide the drawn user's name, plus a list of possible gift ideas.

## Style Guidelines:

- Primary color: Bright blue (#42A5F5), inspired by the feelings of happiness and excitement that match AmigoLink's intention to facilitate happy social exchange.
- Background color: Light gray (#F5F5F5), providing a clean, non-distracting background for the warm colors to stand out.
- Accent color: Yellow-orange (#FFB74D), drawing from colors that evoke warm feelings, for a color which will create high contrast for buttons and highlights, making the app user-friendly.
- Body and headline font: 'PT Sans', a sans-serif font that combines a modern look and some warmth.
- Note: currently only Google Fonts are supported.
- Use simple and clear icons to represent game actions, participant status, and result visibility, aligning with the clean and intuitive UI.
- Employ a responsive layout with clear sections for game details, participant lists, and status updates, ensuring readability and ease of use on all devices.
- Use subtle animations, transitions for state changes like accepting invites, drawing results, and updating wishes. And to not overwhelm users make it light and smooth.