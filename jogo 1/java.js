       const boardElement = document.getElementById('board');
        const statusElement = document.getElementById('status');
        const resetBtn = document.ico || document.getElementById('resetBtn');
        
        let board = ['', '', '', '', '', '', '', '', ''];
        let currentPlayer = 'X';
        let isGameActive = true;

        const winningConditions = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Linhas
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Colunas
            [0, 4, 8], [2, 4, 6]             // Diagonais
        ];

        function handleCellClick(e) {
            const cell = e.target;
            const index = cell.getAttribute('data-index');

            if (board[index] !== '' || !isGameActive) return;

            board[index] = currentPlayer;
            cell.textContent = currentPlayer;

            checkResult();
        }

        function checkResult() {
            let roundWon = false;

            for (let i = 0; i < winningConditions.length; i++) {
                const [a, b, c] = winningConditions[i];
                if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                    roundWon = true;
                    break;
                }
            }

            if (roundWon) {
                statusElement.textContent = `Jogador ${currentPlayer} venceu!`;
                isGameActive = false;
                return;
            }

            if (!board.includes('')) {
                statusElement.textContent = 'Empate!';
                isGameActive = false;
                return;
            }

            currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
            statusElement.textContent = `Vez do jogador: ${currentPlayer}`;
        }

        function resetGame() {
            board = ['', '', '', '', '', '', '', '', ''];
            isGameActive = true;
            currentPlayer = 'X';
            statusElement.textContent = `Vez do jogador: ${currentPlayer}`;
            document.querySelectorAll('.cell').forEach(cell => cell.textContent = '');
        }

        boardElement.addEventListener('click', handleCellClick);
        document.getElementById('resetBtn').addEventListener('click', resetGame);