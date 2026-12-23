import "./styles.css";
import { Player } from "./Player.js"
import hitSound from "./hit.mp3"
import missSound from "./miss.mp3"

let mode = 1;
let setupPhase = false;

const leftBoard = document.getElementById('left-board');
const rightBoard = document.getElementById('right-board');

const player1 = new Player("V", 5, "Human", leftBoard);
const player2 = new Player("Computer", 5, "Bot", rightBoard);
const p1Name = document.getElementById("p1-name");
const p2Name = document.getElementById("p2-name")
const leftPlayerInfo = document.getElementById("left-under")
const rightPlayerInfo = document.getElementById("right-under")
const playerInfo = document.getElementById('player-info')
const gameInfo = document.getElementById('game-info')

const hideShow = document.getElementById('hide-show');
const passTurn = document.getElementById('pass-turn');
const reset = document.getElementById('reset');
const orientation = document.getElementById('orientation');

const modeButtons = document.querySelectorAll('.one-p, .two-p');
const modes = document.querySelectorAll('#one-p-mode, #two-p-mode')

let hidden = false;
reset.hidden = true;
let gameIsOver = false;

let cpuMovesMade = []
let cpuHits = []
let cpuKilling = false

const players = [player1, player2];
let currentPlayer = players[0];
let opposingPlayer = players[1];
let boardClickable = false;
let passable = false;
let orientShips = 'Horizontal'
const shipLengths = [5, 4, 3, 3, 2]
let setupIndex = 0

const hitFX = new Audio(hitSound);
const missFX = new Audio(missSound);

hideShow.hidden = true
passTurn.hidden = true

player1.drawBoard(leftBoard, true)
player2.drawBoard(rightBoard, true)
hide(rightBoard)
/*
player1.gameboard.placeShipHorizontally(5, "A1")
player1.gameboard.placeShipHorizontally(4, "C1")
player1.gameboard.placeShipHorizontally(3, "E1")
player1.gameboard.placeShipHorizontally(3, "G1")
player1.gameboard.placeShipHorizontally(2, "I1")

player2.gameboard.placeShipHorizontally(5, "A6")
player2.gameboard.placeShipHorizontally(4, "C7")
player2.gameboard.placeShipHorizontally(3, "E8")
player2.gameboard.placeShipHorizontally(3, "G8")
player2.gameboard.placeShipHorizontally(2, "I9")
*/

function setupShips() {
    setupPhase = true;
    gameInfo.textContent = `${currentPlayer.playerName}, please place your ships`
    /*
    player1.gameboard.placeShipHorizontally(5, "A1")
    player1.gameboard.placeShipHorizontally(4, "C1")
    player1.gameboard.placeShipHorizontally(3, "E1")
    player1.gameboard.placeShipHorizontally(3, "G1")
    player1.gameboard.placeShipHorizontally(2, "I1")
    */
    player1.drawBoard(leftBoard, true)
}

function gameOver() {
    gameIsOver = true
    boardClickable = false
    passable = false
    hideShow.hidden = true
    passTurn.hidden = true
    player1.drawBoard(leftBoard, true)
    player2.drawBoard(rightBoard, true)
    playerInfo.textContent = `${currentPlayer.playerName} Wins!`
    gameInfo.textContent = 'Game Over'
    reset.hidden = false
}

function swapControl() {
    if(currentPlayer === players[0]) {
        currentPlayer = players[1];
        opposingPlayer = players[0];
    } else {
        currentPlayer = players[0];
        opposingPlayer = players[1]
    }
}

function hide(board) {
    for(let square of board.querySelectorAll('.space')) {
        square.classList.add('hidden')
    }
}

function show(board) {
    for(let square of board.querySelectorAll('.space')) {
        square.classList.remove('hidden')
    }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
function shuffleArray(array) {
    // Fisher Yates shuffle to pick a random direction for the cpu
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}
async function computerMove(player, cpu, recursively) {
    if(!recursively) await sleep(1500)
    if(cpuKilling) {
        const hit = cpuHits.at(-1)
        const col = hit % 10
        const shipsRemaining = player.shipsRemaining()

        let potentialMoves = [hit-10, hit+10]
        if (col > 0) potentialMoves.push(hit - 1)
        if (col < 9) potentialMoves.push(hit + 1)

        potentialMoves = potentialMoves.filter(
            (move) => move >= 0 && move < 100 && !cpuMovesMade.includes(move)
        ) 
        potentialMoves = shuffleArray(potentialMoves)
        if(potentialMoves.length == 0) {
            cpuHits.pop();
            if(cpuHits.length == 0) {
                cpuKilling = false
            }
            computerMove(player, cpu, true)
        } else {
            let attacking = true
            const position = player.gameboard.getBoard()[potentialMoves[0]].position
            attacking = cpu.attack(player, position)
            cpuMovesMade.push(potentialMoves[0])
            player.drawBoard(leftBoard, true)
            cpu.drawBoard(rightBoard, false)
            if(attacking) {
                hitFX.play()
                leftPlayerInfo.textContent =`${player1.playerName} Ships Remaining: ${player1.shipsRemaining()}`
                cpuHits.push(potentialMoves[0])
                if(shipsRemaining !== player.shipsRemaining()) {
                    cpuKilling = false
                }
                if(player.shipsRemaining() === 0) {
                    gameOver()
                } else {
                    computerMove(player, cpu, false)
                }
            } else {
                missFX.play()
                playerInfo.textContent =`Current Player: ${currentPlayer.playerName}`
                passable = false
                boardClickable = true
            }
        }
    } else {
        let rand;
        const shipsRemaining = player.shipsRemaining()
        let attacking = true;
        do {
            rand = Math.floor(Math.random() * 100)
            console.log(rand)
        } while(cpuMovesMade.includes(rand)) 
        cpuMovesMade.push(rand)  
        
        const position = player.gameboard.getBoard()[rand].position

        attacking = cpu.attack(player, position)
        player.drawBoard(leftBoard, true)
        cpu.drawBoard(rightBoard, false)
        if(attacking) {
            hitFX.play()
            leftPlayerInfo.textContent =`${player1.playerName} Ships Remaining: ${player1.shipsRemaining()}`
            cpuHits.push(rand)
            if(shipsRemaining === player.shipsRemaining()) {
                cpuKilling = true
            }
            if(player.shipsRemaining() === 0) {
                gameOver();
            } else {
                computerMove(player, cpu)
            }
        } else {
            missFX.play()
            passable = false
            boardClickable = true
            playerInfo.textContent =`Current Player: ${currentPlayer.playerName}`
        }
    }
}

function randomizeBoard(player, shipsToPlace) {
    for(let i = 0; i < shipsToPlace; i++) {
        let placed = false;
        while(!placed) {
            const position = player.gameboard.getBoard()[Math.floor(Math.random() * 100)].position;
            let ship;
            if(Math.random() < 0.5) {
                ship = player.gameboard.placeShipHorizontally(shipLengths[i], position)
            } else {
                ship = player.gameboard.placeShipVertically(shipLengths[i], position)
            }
            placed = ship !== undefined
        }
    }
}

leftBoard.addEventListener('click', (event) => {
    gameInfo.textContent = `${currentPlayer.playerName}, please place your ships`
    if(setupPhase) {
        if(!event.target.classList.contains('ship') && setupIndex < 5) {
            if(orientShips === 'Horizontal') {
                if(currentPlayer.gameboard.placeShipHorizontally(shipLengths[setupIndex], event.target.id) !== undefined) {
                    currentPlayer.drawBoard(leftBoard, true)
                    setupIndex++
                }
            } else {
                if(currentPlayer.gameboard.placeShipVertically(shipLengths[setupIndex], event.target.id) !== undefined) {
                    currentPlayer.drawBoard(leftBoard, true)
                    setupIndex++
                }            
            }
        } else {
            gameInfo.textContent = 'Space occupied'
        }
        if(setupIndex >= 5) {
            currentPlayer.setup = true
            orientation.hidden = true
            hideShow.hidden = false
            passTurn.textContent = 'Finalize'
            passTurn.hidden = false
            passable = true
            gameInfo.textContent = `${currentPlayer.playerName} please hide the screen and finalize setup`
        }
    console.log(setupIndex)
    }
})

rightBoard.addEventListener("click", (event) => {
    if(boardClickable) {
        let hit
        try {
            hit = currentPlayer.attack(opposingPlayer, event.target.id)
        } catch(error) {
            gameInfo.textContent = error.message
            return
        }
        if(!hit) {
            missFX.play()
            boardClickable = false;
            if(mode == 2) {
                passable = true
            } else {
                playerInfo.textContent = `Current Player: ${opposingPlayer.playerName}`
                computerMove(player1, player2, false)
            }
        } else {
            hitFX.play()
            leftPlayerInfo.textContent =`${currentPlayer.playerName} Ships Remaining: ${currentPlayer.shipsRemaining()}`
            rightPlayerInfo.textContent =`${opposingPlayer.playerName} Ships Remaining: ${opposingPlayer.shipsRemaining()}`
            if(player1.shipsRemaining() === 0 || player2.shipsRemaining() === 0) {
                return gameOver();
            }
        }
        currentPlayer.drawBoard(leftBoard, true)
        opposingPlayer.drawBoard(rightBoard, false)
        
    } else {
        gameInfo.textContent = `${currentPlayer.playerName} has already taken their turn`
    }
        //swapControl();
})

hideShow.addEventListener('click', () => {
    if(setupPhase) {
        if(!hidden) {
            hide(leftBoard)
            hideShow.textContent = 'Show'
            hidden = true
        } else {
            show(leftBoard)
            hideShow.textContent = 'Hide'
            hidden = false
        }
    } else {
        if(!hidden) {
            hide(leftBoard)
            hide(rightBoard)
            gameInfo.textContent = ''
            hideShow.textContent = 'Show'
            hidden = true;
        } else {
            show(leftBoard)
            show(rightBoard)
            hideShow.textContent = 'Hide'
            hidden = false
        }
    }
})

passTurn.addEventListener('click', () => {
    //console.log(mode)
    if(setupPhase) {
        if(!hidden) {
            gameInfo.textContent = 'Please hide the boards first'
        } else if(!passable) {
            gameInfo.textContent = 'You cannot pass yet'
        } else {
            if(!opposingPlayer.setup && mode == 1) {
                swapControl();
                randomizeBoard(currentPlayer, 5);
                swapControl();
                currentPlayer.drawBoard(leftBoard, true)
                opposingPlayer.drawBoard(rightBoard, false)
                boardClickable = true
            } else if(!opposingPlayer.setup && mode == 2) {
                swapControl();
                orientation.hidden = false
                passTurn.hidden = true
                setupIndex = 0
                playerInfo.textContent = `Current Player: ${currentPlayer.playerName}`
                leftPlayerInfo.textContent =`${currentPlayer.playerName}`
                rightPlayerInfo.textContent =`${opposingPlayer.playerName}`
                passable = false
                currentPlayer.drawBoard(leftBoard, true)
                hide(leftBoard)
            } else {
                setupPhase = false
                hidden = false
                swapControl()
                passTurn.textContent = 'Pass'
                playerInfo.textContent = `Current Player: ${currentPlayer.playerName}`
                leftPlayerInfo.textContent =`${currentPlayer.playerName}`
                rightPlayerInfo.textContent =`${opposingPlayer.playerName}`
                gameInfo.textContent = 'Start Game'
                hideShow.textContent = 'Hide'
                currentPlayer.drawBoard(leftBoard, true)
                opposingPlayer.drawBoard(rightBoard, false)
                passable = false
                boardClickable = true
            }
        }
    } else if(mode == 2) {    
        if(!hidden) {
            gameInfo.textContent = 'Please hide the boards first'
        } else {
            if(!passable) {
                gameInfo.textContent = `${currentPlayer.playerName} needs to make a move before passing`
            } else {
                swapControl()
                playerInfo.textContent = `Current Player: ${currentPlayer.playerName}`
                passable = false
                currentPlayer.drawBoard(leftBoard, true)
                opposingPlayer.drawBoard(rightBoard, false)
                hide(leftBoard)
                hide(rightBoard)
                leftPlayerInfo.textContent =`${currentPlayer.playerName}`
                rightPlayerInfo.textContent =`${opposingPlayer.playerName}`
                boardClickable = true
            }
        }
    } else {
        if(passable) {
            computerMove(player1, player2)
        }
    }
});

modeButtons.forEach((button) => {
    button.addEventListener('click', () => {
        if(gameIsOver) return

        if(button.classList.contains("one-p")) {
            mode = 1
            hideShow.hidden = true
            passTurn.hidden = true
        } else {
            mode = 2
            hideShow.hidden = false
            passTurn.hidden = false
        }
        modeButtons.forEach((b) => b.classList.remove('active'))
        button.classList.add('active')
    })
})

modes.forEach((button) => {
    button.addEventListener('click', () => {
        if(button.classList.contains('single')) {
            console.log('single')
            p2Name.value = "CPU"
            mode = 1
        } else {
            p2Name.value = ""
            mode = 2
        }
        modes.forEach((b) => b.classList.remove('active'))
        button.classList.add('active')
    })
})

reset.addEventListener('click', () => {
    window.location.reload()
})

orientation.addEventListener('click', () => {
    if(orientShips === 'Horizontal') {
        orientShips = 'Vertical'
        orientation.textContent = 'Vertical'
    } else {
        orientShips = 'Horizontal'
        orientation.textContent = 'Horizontal'
    }
})
window.addEventListener("DOMContentLoaded", () => {
    const modal = document.getElementById("modal");
    modal.showModal();

    const submit = document.getElementById("submit");
    
    console.log(mode)
    submit.addEventListener("click", () => {
        p1Name.addEventListener("input", () => p1Name.classList.remove("invalid"))
        p2Name.addEventListener("input", () => p2Name.classList.remove("invalid"))
        const name1 = p1Name.value.trim()
        const name2 = p2Name.value.trim()
        if(name1 === "") {
            p1Name.classList.add('invalid')
            return
        }
        if(name2 === "") {
            p2Name.classList.add('invalid')
            return
        }
        player1.playerName = p1Name.value
        player2.playerName = p2Name.value
        playerInfo.textContent = `Current Player: ${currentPlayer.playerName}`
        leftPlayerInfo.textContent =`${currentPlayer.playerName}`
        rightPlayerInfo.textContent =`${opposingPlayer.playerName}`
        modal.close();
        setupShips();
    })
});

/*
player1.playerName = 'v'
player2.playerName = 'bobo'
playerInfo.textContent = `Current Player: ${currentPlayer.playerName}`
player1Info.textContent =`${player1.playerName} Ships to Place: ${player1.shipsRemaining()}`
player2Info.textContent =`${player2.playerName} Ships to Place: ${player2.shipsRemaining()}`
setupShips()
*/