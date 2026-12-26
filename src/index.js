import "./styles.css";
import { drawBoard } from "./render.js";
import { Player } from "./Player.js"
import { Computer } from "./Computer.js"
import hitSound from "./hit.mp3"
import missSound from "./miss.mp3"
import hooraySound from "./hooray.mp3"

let mode = 1;

const leftBoard = document.getElementById('left-board');
const rightBoard = document.getElementById('right-board');

const player1 = new Player("V", 5, "Human");
const player2 = new Player("Computer", 5, "Bot");
const computer = new Computer();
const p1Name = document.getElementById("p1-name");
const p2Name = document.getElementById("p2-name")
const leftInfo = document.getElementById("left-under")
const rightInfo = document.getElementById("right-under")
const playerInfo = document.getElementById('player-info')
const gameInfo = document.getElementById('game-info')

const hideShow = document.getElementById('hide-show');
const passTurn = document.getElementById('pass-turn');
const randomize = document.getElementById('randomize');
const clearBoard = document.getElementById('clear-board');
const reset = document.getElementById('reset');
const orientation = document.getElementById('orientation');
const modes = document.querySelectorAll('#one-p-mode, #two-p-mode')

const players = [player1, player2];
let currentPlayer = players[0];
let opposingPlayer = players[1];
let boardClickable = false;
let passable = false;
let hidden = false;
let gameIsOver = false;
let setupPhase = false;
let orientShips = 'Horizontal'
const shipLengths = [5, 4, 3, 3, 2]
let setupIndex = 0

const hitFX = new Audio(hitSound);
const missFX = new Audio(missSound);
const hoorayFX = new Audio(hooraySound);

drawBoard(leftBoard, player1.gameboard, true)
drawBoard(rightBoard, player2.gameboard, true)
hide(rightBoard)

async function gameOver() {
    drawBoard(leftBoard, player1.gameboard, true)
    drawBoard(rightBoard, player2.gameboard, true)
    await sleep(1500)
    hoorayFX.play()
    gameIsOver = true
    boardClickable = false
    passable = false
    hideShow.disabled = true
    passTurn.disabled = true
    orientation.disabled = true

    playerInfo.textContent = `${currentPlayer.playerName} Wins!`
    gameInfo.textContent = 'Game Over'
    reset.disabled = false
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

async function computerMove(player, cpu) {
    await sleep(1500)
    
    const move = computer.nextMove()
    const position = player.gameboard.getBoard()[move].position
    
    const shipsBefore = player.shipsRemaining()
    const wasHit = cpu.attack(player, position)
    const sankShip = player.shipsRemaining() < shipsBefore

    computer.recordResult(move, wasHit, sankShip)

    drawBoard(leftBoard, player.gameboard, true)
    drawBoard(rightBoard, cpu.gameboard, false)
    leftInfo.textContent =`${player1.playerName} Ships Remaining: ${player1.shipsRemaining()}`

    if(player.allSunk()) {
        hitFX.play()
        currentPlayer = player2
        gameOver()
    } else if(wasHit) {
        hitFX.play()
        computerMove(player, cpu)
    } else {
        missFX.play()
        playerInfo.textContent =`Current Player: ${currentPlayer.playerName}`
        passable = false
        boardClickable = true
    }
   
}

leftBoard.addEventListener('click', (event) => {
    if(gameIsOver) return
    if(setupPhase) {
        gameInfo.textContent = `Your next ship is ${shipLengths[setupIndex]} squares long`
        if(!event.target.classList.contains('ship') && setupIndex < 5) {
            if(orientShips === 'Horizontal') {
                if(currentPlayer.gameboard.placeShipHorizontally(shipLengths[setupIndex], event.target.id) !== undefined) {
                    drawBoard(leftBoard, currentPlayer.gameboard, true)
                    if(hidden) {
                        hide(leftBoard)
                    }
                    setupIndex++
                }
            } else {
                if(currentPlayer.gameboard.placeShipVertically(shipLengths[setupIndex], event.target.id) !== undefined) {
                    drawBoard(leftBoard, currentPlayer.gameboard, true)
                    if(hidden) {
                        hide(leftBoard)
                    }
                    setupIndex++
                }            
            }
            gameInfo.textContent = `Your next ship is ${shipLengths[setupIndex]} squares long`
        } else {
            gameInfo.textContent = 'Space occupied'
        }
        if(setupIndex >= 5) {
            gameInfo.textContent = `${currentPlayer.playerName} please hide the screen and finalize setup`
            finishSetup()
        }
    }
})

rightBoard.addEventListener("click", (event) => {
    if(gameIsOver) return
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
            gameInfo.textContent = `${event.target.id} is a miss`
            boardClickable = false;
            if(mode == 2) {
                passable = true
            } else {
                playerInfo.textContent = `Current Player: ${opposingPlayer.playerName}`
                computerMove(player1, player2, false)
            }
        } else {
            hitFX.play()
            gameInfo.textContent = `${event.target.id} is a hit, go again`
            leftInfo.textContent =`${currentPlayer.playerName} Ships Remaining: ${currentPlayer.shipsRemaining()}`
            rightInfo.textContent =`${opposingPlayer.playerName} Ships Remaining: ${opposingPlayer.shipsRemaining()}`
            if(player1.shipsRemaining() === 0 || player2.shipsRemaining() === 0) {
                return gameOver();
            }
        }
        drawBoard(leftBoard, currentPlayer.gameboard, true)
        drawBoard(rightBoard, opposingPlayer.gameboard, false)
        
    } else {
        gameInfo.textContent = `${currentPlayer.playerName} has already taken their turn`
    }
        //swapControl();
})

hideShow.addEventListener('click', () => {
    if(setupPhase) {
        if(!hidden) {
            hide(leftBoard)
            gameInfo.textContent = `Please finalize the setup`
            hideShow.textContent = 'Show'
            hidden = true
        } else {
            show(leftBoard)
            gameInfo.textContent = `Your next ship is ${shipLengths[setupIndex]} squares long`
            hideShow.textContent = 'Hide'
            hidden = false
        }
    } else {
        if(!hidden) {
            hide(leftBoard)
            hide(rightBoard)
            gameInfo.textContent = 'Pass the turn'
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

function finalizeSinglePlayer() {
    setupPhase = false
    passable = false
    hidden = false
    hideShow.textContent = 'Hide'
    passTurn.textContent = 'Pass'
    opposingPlayer.gameboard.randomizeBoard(5)
    drawBoard(leftBoard, currentPlayer.gameboard, true)
    drawBoard(rightBoard, opposingPlayer.gameboard, false)
    boardClickable = true
    gameInfo.textContent = 'Click the right board to fire a shot'
    leftInfo.textContent =`${currentPlayer.playerName} Ships Remaining: ${currentPlayer.shipsRemaining()}`
    rightInfo.textContent =`${opposingPlayer.playerName} Ships Remaining: ${opposingPlayer.shipsRemaining()}`
}

function finishSetup() {
    currentPlayer.setup = true
    hideShow.disabled = false
    passTurn.textContent = 'Finalize'
    passTurn.disabled = false   
}

function setupShips(player) { 
    if(currentPlayer !== player) {
        swapControl()
    }
    gameInfo.textContent = `Place ships by clicking the left board. You can change the the orientation by pressing the button.`
    leftInfo.textContent =`${currentPlayer.playerName}`
    rightInfo.textContent =`${opposingPlayer.playerName}`
    drawBoard(leftBoard, currentPlayer.gameboard, true)
    if(hidden) {
        hide(leftBoard)
    }
    hideShow.disabled = false
    passTurn.disabled = true
    reset.disabled = true
}

function startGame() {
    passTurn.textContent = 'Pass Turn'
    setupPhase = false
    hidden = true
    orientation.disabled = true
    randomize.disabled = true
    clearBoard.disabled = true
    swapControl()
    playerInfo.textContent = `Current Player: ${currentPlayer.playerName}`
    leftInfo.textContent =`${currentPlayer.playerName} Ships Remaining: ${currentPlayer.shipsRemaining()}`
    rightInfo.textContent =`${opposingPlayer.playerName} Ships Remaining: ${opposingPlayer.shipsRemaining()}`
    gameInfo.textContent = 'Start Game'
    hideShow.textContent = 'Show'
    drawBoard(leftBoard, currentPlayer.gameboard, true)
    drawBoard(rightBoard, opposingPlayer.gameboard, false)
    hide(leftBoard)
    hide(rightBoard)
    passable = false
    boardClickable = true
}

function nextTurn() {
    swapControl()
    playerInfo.textContent = `Current Player: ${currentPlayer.playerName}`
    gameInfo.textContent = `Press show board to start your turn`
    passable = false
    drawBoard(leftBoard, currentPlayer.gameboard, true)
    drawBoard(rightBoard, opposingPlayer.gameboard, false)
    hide(leftBoard)
    hide(rightBoard)
    leftInfo.textContent =`${currentPlayer.playerName} Ships Remaining: ${currentPlayer.shipsRemaining()}`
    rightInfo.textContent =`${opposingPlayer.playerName} Ships Remaining: ${opposingPlayer.shipsRemaining()}`
    boardClickable = true
}

passTurn.addEventListener('click', () => {
    if(setupPhase) {
        if(mode === 1) {
            finalizeSinglePlayer()
        } else if(!hidden) {
            gameInfo.textContent = 'Please hide the boards first'
        } else if(currentPlayer === player1) {
            setupIndex = 0
            setupShips(player2)
            playerInfo.textContent = `Current Player: ${currentPlayer.playerName}`
            gameInfo.textContent = 'Show the board to begin placing ships'
        } else {
            startGame() 
        }
    } else if(!passable) {
        gameInfo.textContent = `${currentPlayer.playerName} needs to make a move before passing`
    } else if(!hidden) {
        gameInfo.textContent = 'Please hide the boards first'
    } else {
        nextTurn()
    }
});

modes.forEach((button) => {
    button.addEventListener('click', () => {
        if(button.classList.contains('single')) {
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

clearBoard.addEventListener('click', () => {
    if(setupPhase) {
        currentPlayer.clearBoard()
        currentPlayer.setup = false
        passable = false
        passTurn.disabled = true
        setupIndex = 0
        drawBoard(leftBoard, currentPlayer.gameboard, true)
        if(hidden) {
            hide(leftBoard)
        }
        gameInfo.textContent = `Your next ship is ${shipLengths[setupIndex]} squares long`
    }
})

randomize.addEventListener('click', () => {
    if(setupPhase) {
        currentPlayer.clearBoard()
        currentPlayer.gameboard.randomizeBoard(5);
        drawBoard(leftBoard, currentPlayer.gameboard, true)
        if(hidden) {
            hide(leftBoard)
        }
        setupIndex = 5
        finishSetup()
    }
})

window.addEventListener("DOMContentLoaded", () => {
    const modal = document.getElementById("modal");
    modal.showModal();

    const submit = document.getElementById("submit");
    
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
        leftInfo.textContent =`${currentPlayer.playerName}`
        rightInfo.textContent =`${opposingPlayer.playerName}`
        modal.close();
        setupPhase = true
        setupShips(player1);
    })
});