document.addEventListener('DOMContentLoaded', () => {
    // Canvas setup
    const canvas = document.getElementById('tetris');
    const context = canvas.getContext('2d');
    const nextPieceCanvas = document.getElementById('nextPiece');
    const nextPieceCtx = nextPieceCanvas.getContext('2d');
    
    // Scale up the canvas for better resolution
    const scale = 20;
    const rows = canvas.height / scale;
    const columns = canvas.width / scale;
    
    // Game state
    let score = 0;
    let level = 1;
    let gameSpeed = 1000; // Initial speed in ms
    let gameLoop;
    let isPaused = false;
    let gameOver = true;
    
    // Game board (0 = empty, 1 = filled)
    let board = createBoard(rows, columns);
    
    // Tetromino pieces with their different rotations
    const pieces = {
        'I': [
            [0, 0, 0, 0],
            [1, 1, 1, 1],
            [0, 0, 0, 0],
            [0, 0, 0, 0]
        ],
        'J': [
            [1, 0, 0],
            [1, 1, 1],
            [0, 0, 0]
        ],
        'L': [
            [0, 0, 1],
            [1, 1, 1],
            [0, 0, 0]
        ],
        'O': [
            [1, 1],
            [1, 1]
        ],
        'S': [
            [0, 1, 1],
            [1, 1, 0],
            [0, 0, 0]
        ],
        'T': [
            [0, 1, 0],
            [1, 1, 1],
            [0, 0, 0]
        ],
        'Z': [
            [1, 1, 0],
            [0, 1, 1],
            [0, 0, 0]
        ]
    };
    
    // Colors for each piece type
    const colors = {
        'I': '#00f0f0', // Cyan
        'O': '#f0f000', // Yellow
        'T': '#a000f0', // Purple
        'S': '#00f000', // Green
        'Z': '#f00000', // Red
        'J': '#0000f0', // Blue
        'L': '#f0a000'  // Orange
    };
    
    let currentPiece = null;
    let nextPiece = null;
    let currentX = 0;
    let currentY = 0;
    
    // Initialize the game
    function init() {
        document.getElementById('startButton').addEventListener('click', startGame);
        document.addEventListener('keydown', handleKeyPress);
        drawBoard();
        drawNextPieceCanvas();
    }
    
    // Create an empty game board
    function createBoard(rows, cols) {
        return Array(rows).fill().map(() => Array(cols).fill(0));
    }
    
    // Start a new game
    function startGame() {
        if (gameLoop) clearInterval(gameLoop);
        
        // Reset game state
        board = createBoard(rows, columns);
        score = 0;
        level = 1;
        gameSpeed = 1000;
        gameOver = false;
        isPaused = false;
        
        // Update UI
        updateScore();
        updateLevel();
        
        // Create first pieces
        if (!nextPiece) nextPiece = getRandomPiece();
        spawnPiece();
        
        // Start game loop
        gameLoop = setInterval(() => {
            if (!isPaused && !gameOver) {
                moveDown();
            }
        }, gameSpeed);
    }
    
    // Get a random Tetromino piece
    function getRandomPiece() {
        const pieceTypes = Object.keys(pieces);
        const randomType = pieceTypes[Math.floor(Math.random() * pieceTypes.length)];
        return {
            shape: JSON.parse(JSON.stringify(pieces[randomType])),
            color: colors[randomType],
            type: randomType
        };
    }
    
    // Spawn a new piece at the top of the board
    function spawnPiece() {
        currentPiece = nextPiece || getRandomPiece();
        nextPiece = getRandomPiece();
        
        // Start position (centered at the top)
        currentX = Math.floor(columns / 2) - Math.floor(currentPiece.shape[0].length / 2);
        currentY = 0;
        
        // Check if game over (no space for new piece)
        if (collision()) {
            gameOver = true;
            clearInterval(gameLoop);
            alert('¡Juego terminado! Puntuación: ' + score);
        }
        
        // Update next piece display
        drawNextPiece();
    }
    
    // Draw the game board
    function drawBoard() {
        // Clear the canvas
        context.fillStyle = '#0f3460';
        context.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw the grid
        context.strokeStyle = '#1a5a9a';
        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < columns; j++) {
                context.strokeRect(j * scale, i * scale, scale, scale);
            }
        }
        
        // Draw the pieces on the board
        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < columns; x++) {
                if (board[y][x]) {
                    drawSquare(x, y, board[y][x]);
                }
            }
        }
    }
    
    // Draw the next piece preview
    function drawNextPieceCanvas() {
        nextPieceCtx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        nextPieceCtx.fillRect(0, 0, nextPieceCanvas.width, nextPieceCanvas.height);
    }
    
    function drawNextPiece() {
        drawNextPieceCanvas();
        
        if (!nextPiece) return;
        
        const piece = nextPiece;
        const size = 25; // Size of each square in the next piece preview
        const offsetX = (nextPieceCanvas.width - piece.shape[0].length * size) / 2;
        const offsetY = (nextPieceCanvas.height - piece.shape.length * size) / 2;
        
        for (let y = 0; y < piece.shape.length; y++) {
            for (let x = 0; x < piece.shape[y].length; x++) {
                if (piece.shape[y][x]) {
                    nextPieceCtx.fillStyle = piece.color;
                    nextPieceCtx.fillRect(
                        offsetX + x * size,
                        offsetY + y * size,
                        size - 1,
                        size - 1
                    );
                    
                    // Add a highlight effect
                    nextPieceCtx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
                    nextPieceCtx.strokeRect(
                        offsetX + x * size,
                        offsetY + y * size,
                        size - 1,
                        size - 1
                    );
                }
            }
        }
    }
    
    // Draw a single square
    function drawSquare(x, y, color) {
        context.fillStyle = color;
        context.fillRect(x * scale, y * scale, scale - 1, scale - 1);
        
        // Add a highlight effect
        context.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        context.strokeRect(x * scale, y * scale, scale - 1, scale - 1);
    }
    
    // Draw the current piece
    function drawPiece() {
        for (let y = 0; y < currentPiece.shape.length; y++) {
            for (let x = 0; x < currentPiece.shape[y].length; x++) {
                if (currentPiece.shape[y][x]) {
                    drawSquare(currentX + x, currentY + y, currentPiece.color);
                }
            }
        }
    }
    
    // Check for collisions
    function collision(offsetX = 0, offsetY = 0, piece = currentPiece) {
        for (let y = 0; y < piece.shape.length; y++) {
            for (let x = 0; x < piece.shape[y].length; x++) {
                if (!piece.shape[y][x]) continue;
                
                const newX = currentX + x + offsetX;
                const newY = currentY + y + offsetY;
                
                // Check boundaries
                if (newX < 0 || newX >= columns || newY >= rows) {
                    return true;
                }
                
                // Check for collision with other pieces (skip check for negative Y)
                if (newY >= 0 && board[newY][newX]) {
                    return true;
                }
            }
        }
        return false;
    }
    
    // Merge the current piece with the board
    function merge() {
        for (let y = 0; y < currentPiece.shape.length; y++) {
            for (let x = 0; x < currentPiece.shape[y].length; x++) {
                if (currentPiece.shape[y][x]) {
                    // Only merge if within board bounds (in case of game over)
                    if (currentY + y >= 0) {
                        board[currentY + y][currentX + x] = currentPiece.color;
                    }
                }
            }
        }
    }
    
    // Clear completed lines and update score
    function clearLines() {
        let linesCleared = 0;
        
        for (let y = rows - 1; y >= 0; y--) {
            if (board[y].every(cell => cell !== 0)) {
                // Remove the line and add a new empty line at the top
                board.splice(y, 1);
                board.unshift(Array(columns).fill(0));
                linesCleared++;
                y++; // Check the same row again since we just moved everything down
            }
        }
        
        // Update score
        if (linesCleared > 0) {
            // Original Nintendo scoring system
            const points = [0, 40, 100, 300, 1200];
            score += points[linesCleared] * level;
            updateScore();
            
            // Level up every 10 lines (adjust as needed)
            const newLevel = Math.floor(score / 1000) + 1;
            if (newLevel > level) {
                level = newLevel;
                updateLevel();
                
                // Increase game speed (capped at 100ms)
                gameSpeed = Math.max(100, 1000 - (level - 1) * 100);
                
                // Update game loop with new speed
                if (gameLoop) {
                    clearInterval(gameLoop);
                    gameLoop = setInterval(() => {
                        if (!isPaused && !gameOver) {
                            moveDown();
                        }
                    }, gameSpeed);
                }
            }
        }
    }
    
    // Update the score display
    function updateScore() {
        document.getElementById('score').textContent = score;
    }
    
    // Update the level display
    function updateLevel() {
        document.getElementById('level').textContent = level;
    }
    
    // Move the current piece down
    function moveDown() {
        if (!collision(0, 1)) {
            currentY++;
            draw();
            return true;
        } else {
            // If we can't move down, merge the piece and check for completed lines
            merge();
            clearLines();
            spawnPiece();
            draw();
            return false;
        }
    }
    
    // Move the current piece left
    function moveLeft() {
        if (!collision(-1, 0)) {
            currentX--;
            draw();
        }
    }
    
    // Move the current piece right
    function moveRight() {
        if (!collision(1, 0)) {
            currentX++;
            draw();
        }
    }
    
    // Rotate the current piece
    function rotate() {
        const originalShape = JSON.parse(JSON.stringify(currentPiece.shape));
        const rows = currentPiece.shape.length;
        const cols = currentPiece.shape[0].length;
        
        // Create a new empty shape with swapped dimensions
        const newShape = Array(cols).fill().map(() => Array(rows).fill(0));
        
        // Rotate the shape 90 degrees clockwise
        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                newShape[x][rows - 1 - y] = currentPiece.shape[y][x];
            }
        }
        
        // Save the current shape and test the new rotation
        const originalPiece = { ...currentPiece };
        currentPiece.shape = newShape;
        
        // If the rotation causes a collision, try wall kicks
        if (collision()) {
            // Try moving left
            currentX--;
            if (collision()) {
                // Try moving right (original position + 1)
                currentX += 2;
                if (collision()) {
                    // Try moving left twice
                    currentX -= 3;
                    if (collision()) {
                        // Revert to original position and shape
                        currentX++;
                        currentPiece.shape = originalShape;
                        return;
                    }
                }
            }
        }
        
        draw();
    }
    
    // Drop the current piece to the bottom
    function drop() {
        while (moveDown()) {
            // Keep moving down until we can't anymore
        }
    }
    
    // Toggle pause
    function togglePause() {
        if (gameOver) return;
        
        isPaused = !isPaused;
        
        if (isPaused) {
            // Show pause message
            context.fillStyle = 'rgba(0, 0, 0, 0.75)';
            context.fillRect(0, canvas.height / 2 - 30, canvas.width, 60);
            
            context.fillStyle = '#fff';
            context.font = '20px "Press Start 2P", cursive';
            context.textAlign = 'center';
            context.fillText('PAUSA', canvas.width / 2, canvas.height / 2 + 5);
        } else {
            // Redraw the game
            draw();
        }
    }
    
    // Handle keyboard input
    function handleKeyPress(event) {
        if (gameOver) {
            if (event.key === 'Enter' || event.key === ' ') {
                startGame();
            }
            return;
        }
        
        if (isPaused && event.key.toLowerCase() !== 'p') {
            return; // Ignore other keys when paused
        }
        
        switch (event.key) {
            case 'ArrowLeft':
                moveLeft();
                break;
            case 'ArrowRight':
                moveRight();
                break;
            case 'ArrowDown':
                moveDown();
                break;
            case 'ArrowUp':
                rotate();
                break;
            case ' ':
                drop();
                break;
            case 'p':
            case 'P':
                togglePause();
                break;
        }
    }
    
    // Main draw function
    function draw() {
        drawBoard();
        drawPiece();
    }
    
    // Touch controls for mobile
    let touchStartX = 0;
    let touchStartY = 0;
    
    canvas.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        e.preventDefault();
    }, false);
    
    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
    }, { passive: false });
    
    canvas.addEventListener('touchend', (e) => {
        if (gameOver || isPaused) return;
        
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;
        
        const deltaX = touchEndX - touchStartX;
        const deltaY = touchEndY - touchStartY;
        
        // Minimum swipe distance (in pixels)
        const minSwipeDistance = 30;
        
        // Check if it's a horizontal swipe
        if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minSwipeDistance) {
            if (deltaX > 0) {
                moveRight();
            } else {
                moveLeft();
            }
        } 
        // Check if it's a vertical swipe down
        else if (deltaY > minSwipeDistance) {
            moveDown();
        }
        // Check if it's a tap (short press)
        else if (Math.abs(deltaX) < 5 && Math.abs(deltaY) < 5) {
            // Toggle rotation on tap
            rotate();
        }
        
        // Long press down for hard drop
        // This is handled by the touchstart and touchend timing
        
        e.preventDefault();
    }, false);
    
    // Double tap for hard drop
    let lastTap = 0;
    canvas.addEventListener('touchend', (e) => {
        if (gameOver || isPaused) return;
        
        const currentTime = new Date().getTime();
        const tapLength = currentTime - lastTap;
        
        if (tapLength < 300 && tapLength > 0) {
            // Double tap detected - hard drop
            drop();
            e.preventDefault();
        }
        
        lastTap = currentTime;
    }, false);
    
    // Handle long press for hard drop
    let longPressTimer;
    
    canvas.addEventListener('touchstart', (e) => {
        if (gameOver || isPaused) return;
        
        longPressTimer = setTimeout(() => {
            drop();
        }, 500); // 500ms for long press
        
        e.preventDefault();
    }, false);
    
    canvas.addEventListener('touchend', (e) => {
        clearTimeout(longPressTimer);
        e.preventDefault();
    }, false);
    
    // Initialize the game
    init();
    
    // Show start screen
    context.fillStyle = 'rgba(0, 0, 0, 0.85)';
    context.fillRect(0, 0, canvas.width, canvas.height);
    
    context.fillStyle = '#fff';
    context.font = '16px "Press Start 2P", cursive';
    context.textAlign = 'center';
    
    context.fillText('TETRIS', canvas.width / 2, canvas.height / 2 - 30);
    context.font = '10px "Press Start 2P", cursive';
    context.fillText('Presiona NUEVO JUEGO', canvas.width / 2, canvas.height / 2 + 10);
    context.fillText('o cualquier tecla para comenzar', canvas.width / 2, canvas.height / 2 + 30);
});
