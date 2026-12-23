import { Gameboard } from "./Gameboard.js";

class Player {
    constructor(playerName, ships, type, div) {
        this.playerName = playerName;
        this.ships = ships;
        this.type = type;
        this.div = div;
        this.gameboard = new Gameboard();
        this.moves = []
        this.setup = false
    }

    drawBoard(div, showShips) {
        this.gameboard.drawBoard(div, showShips)
    }

    shipsRemaining() {
        return this.ships;
    }

    attack(player, position) {
        if(this.moves.includes(position)) {
            throw new Error(`${position} has already been attacked`)
        } else {
            this.moves.push(position)
            return player.receiveAttack(position)
        }
    }

    receiveAttack(position) {
        this.gameboard.receiveAttack(position)
        const ship = this.gameboard.shipAt(position) 
        if(ship === null) return false
        if(ship.isSunk()) {
            ship.sunk = true
            this.ships -= 1
        }
        return true
    }


}

export { Player }