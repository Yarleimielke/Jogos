const GRID_SIZE = 8;
const gridElement = document.getElementById('grid');
const piecesContainer = document.getElementById('pieces-container');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const statusElement = document.getElementById('status');
const hintElement = document.getElementById('hint');
const gameOverElement = document.getElementById('game-over');
const finalScoreElement = document.getElementById('final-score');

const PIECE_TYPES = [
    [[1]], [[1, 1]], [[1, 1, 1]], [[1, 1, 1, 1]],
    [[1], [1]], [[1], [1], [1]], [[1], [1], [1], [1]],
    [[1, 1], [1, 1]], [[1, 0], [1, 1]], [[0, 1], [1, 1]],
    [[1, 1, 1], [0, 1, 0]], [[1, 1, 0], [0, 1, 1]]
];

let board;
let pieces;
let score;
let highScore = Number(localStorage.getItem('blockBlastHighScore')) || 0;
let selectedPieceIndex = null;
let preview = null;

function newBoard() {
    return Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null));
}

function createPieces() {
    return Array.from({ length: 3 }, () => PIECE_TYPES[Math.floor(Math.random() * PIECE_TYPES.length)]);
}

function startGame() {
    board = newBoard();
    pieces = createPieces();
    score = 0;
    selectedPieceIndex = null;
    preview = null;
    updateScore();
    gameOverElement.hidden = true;
    statusElement.textContent = 'Pronto';
    hintElement.textContent = 'Clique em uma peça e depois em uma casa.';
    render();
}

function updateScore() {
    scoreElement.textContent = score;
    highScoreElement.textContent = highScore;
}

function render() {
    renderBoard();
    renderPieces();
}

function renderBoard() {
    gridElement.innerHTML = '';
    for (let row = 0; row < GRID_SIZE; row += 1) {
        for (let col = 0; col < GRID_SIZE; col += 1) {
            const cell = document.createElement('button');
            cell.type = 'button';
            cell.className = 'cell';
            cell.setAttribute('role', 'gridcell');
            cell.setAttribute('aria-label', `Linha ${row + 1}, coluna ${col + 1}`);
            cell.dataset.row = row;
            cell.dataset.col = col;
            if (board[row][col]) cell.classList.add('filled');
            if (preview && selectedPieceIndex !== null) {
                const selected = pieces[selectedPieceIndex];
                if (isPartOfPreview(row, col, selected, preview.row, preview.col)) {
                    cell.classList.add('preview');
                    if (!canPlace(selected, preview.row, preview.col)) cell.classList.add('invalid');
                }
            }
            gridElement.appendChild(cell);
        }
    }
}

function renderPieces() {
    piecesContainer.innerHTML = '';
    pieces.forEach((shape, index) => {
        const piece = document.createElement('button');
        piece.type = 'button';
        piece.className = `piece${selectedPieceIndex === index ? ' selected' : ''}`;
        piece.setAttribute('aria-label', `Selecionar peça ${index + 1}`);
        const pieceGrid = document.createElement('span');
        pieceGrid.className = 'piece-grid';
        pieceGrid.style.gridTemplateColumns = `repeat(${shape[0].length}, 1fr)`;
        shape.forEach(row => row.forEach(value => {
            const block = document.createElement('span');
            block.className = `piece-cell ${value ? 'block' : 'empty'}`;
            pieceGrid.appendChild(block);
        }));
        piece.appendChild(pieceGrid);
        piece.addEventListener('click', () => selectPiece(index));
        piecesContainer.appendChild(piece);
    });
}

function selectPiece(index) {
    selectedPieceIndex = selectedPieceIndex === index ? null : index;
    preview = null;
    statusElement.textContent = selectedPieceIndex === null ? 'Pronto' : 'Selecionada';
    hintElement.textContent = selectedPieceIndex === null ? 'Clique em uma peça e depois em uma casa.' : 'Agora escolha onde encaixar.';
    render();
}

function isPartOfPreview(row, col, shape, startRow, startCol) {
    const shapeRow = row - startRow;
    const shapeCol = col - startCol;
    return shapeRow >= 0 && shapeRow < shape.length && shapeCol >= 0 && shapeCol < shape[0].length && shape[shapeRow][shapeCol] === 1;
}

function canPlace(shape, startRow, startCol) {
    for (let rowIndex = 0; rowIndex < shape.length; rowIndex += 1) {
        for (let colIndex = 0; colIndex < shape[rowIndex].length; colIndex += 1) {
            if (shape[rowIndex][colIndex] !== 1) continue;
            const targetRow = startRow + rowIndex;
            const targetCol = startCol + colIndex;
            if (targetRow < 0 || targetRow >= GRID_SIZE || targetCol < 0 || targetCol >= GRID_SIZE) return false;
            if (board[targetRow][targetCol] === true) return false;
        }
    }
    return true;
}

function placeSelectedPiece(row, col) {
    if (selectedPieceIndex === null) {
        hintElement.textContent = 'Escolha uma peça primeiro.';
        return;
    }
    const shape = pieces[selectedPieceIndex];
    if (!canPlace(shape, row, col)) {
        statusElement.textContent = 'Não cabe aqui';
        hintElement.textContent = 'Tente uma casa diferente.';
        return;
    }
    shape.forEach((shapeRow, rowIndex) => shapeRow.forEach((value, colIndex) => {
        if (value) board[row + rowIndex][col + colIndex] = true;
    }));
    score += shape.flat().filter(Boolean).length;
    pieces.splice(selectedPieceIndex, 1);
    selectedPieceIndex = null;
    preview = null;
    clearLines();
    if (statusElement.textContent === 'Selecionada') statusElement.textContent = 'Jogando';
    if (pieces.length === 0) pieces = createPieces();
    render();
    checkGameOver();
}

function clearLines() {
    const fullRows = board.map((row, index) => row.every(Boolean) ? index : -1).filter(index => index >= 0);
    const fullColumns = Array.from({ length: GRID_SIZE }, (_, col) => col).filter(col => board.every(row => row[col]));
    const lines = fullRows.length + fullColumns.length;
    if (!lines) {
        updateScore();
        return;
    }
    const cellsToClear = new Set();
    fullRows.forEach(row => { for (let col = 0; col < GRID_SIZE; col += 1) cellsToClear.add(`${row},${col}`); });
    fullColumns.forEach(col => { for (let row = 0; row < GRID_SIZE; row += 1) cellsToClear.add(`${row},${col}`); });
    cellsToClear.forEach(key => { const [row, col] = key.split(',').map(Number); board[row][col] = null; });
    score += cellsToClear.size * 2 + lines * lines * 10;
    statusElement.textContent = `${lines} linha${lines > 1 ? 's' : ''} limpa${lines > 1 ? 's' : ''}!`;
    if (lines > 1) hintElement.textContent = 'Combo! Continue assim.';
    updateScore();
}

function checkGameOver() {
    const hasMove = pieces.some(shape => board.some((row, rowIndex) => row.some((_, colIndex) => canPlace(shape, rowIndex, colIndex))));
    if (hasMove) return;
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('blockBlastHighScore', highScore);
    }
    updateScore();
    finalScoreElement.textContent = score;
    statusElement.textContent = 'Fim de jogo';
    gameOverElement.hidden = false;
}

document.getElementById('new-game-button').addEventListener('click', startGame);
document.getElementById('restart-button').addEventListener('click', startGame);
gridElement.addEventListener('click', event => {
    const cell = event.target.closest('.cell');
    if (!cell) return;
    placeSelectedPiece(Number(cell.dataset.row), Number(cell.dataset.col));
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
        selectedPieceIndex = null;
        preview = null;
        render();
    }
});

startGame();
