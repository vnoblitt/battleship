import { Gameboard } from "./Gameboard.js";

class Player {
    constructor(playerName, ships, type) {
        this.playerName = playerName;
        this.ships = ships;
        this.type = type;
        this.gameboard = new Gameboard();
        this.moves = []
        this.setup = false
    }

    clearBoard() {
        this.gameboard = new Gameboard();
    }

    allSunk() {
        return this.gameboard.allSunk()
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