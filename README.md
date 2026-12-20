# Moss Run

Guide the fox through the forest. Collect every firefly and blue crystal before you lose three lives. Fireflies score 10 points. Crystals score 50 and freeze the bats for five seconds. You can pass through frozen bats. Your best score stays in this browser.

## Run

Open index.html in a browser, or run `python3 -m http.server 8000` in this directory and visit port 8000 on that machine. No build or packages are required.

Use the arrow keys, WASD or swipes. A direction stays queued until the fox can turn. Space starts, pauses or resumes. The circular arrow resets the round.

## Learn by changing one thing

- index.html holds the scoreboard, board and controls.
- style.css controls layout and colors.
- game.js contains the maze, movement, pixel art and rules. The maze uses # for walls, . for fireflies and * for crystals. Keep the border closed and the starting tile F at column 10 of row 10.
- Try changing batSpeed from 3.1 to 2.5. Reload and play the same route. Did you get farther? Keep the change if you prefer it.

After edits, test movement, pause, restart, crystal pickups and collisions. Check a phone-sized window too. Ask Codex to show the diff and explain what changed before committing. Push the commit to GitHub to make it available to other checkouts.
