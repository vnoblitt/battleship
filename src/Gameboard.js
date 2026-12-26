import { Ship } from "./Ship.js";

class Gameboard {
    constructor() {
        let row;
        let board = []
        for(let i = 0; i < 10; i++) {
            row = String.fromCharCode(65 + i);
            for(let j = 0; j < 10; j++) {
                const space = new Space(`${row}${j+1}`)
                board.push(space)
            }
        }

        this.board = board
        this.ships = 0
    }

    getBoard() {
        return this.board
    }

    allSunk() {
        return this.ships === 0
    }
     
    getSquareState(space, revealShips) {
        if(space.shot) {
            if(space.ship !== null) {
                return 'hit'
            } else {
                return 'miss'
            }
        }
        if(space.ship !== null && revealShips) {
            return 'ship'
        } else {
            return 'empty'
        }
    }

    getSpaceIndex(position) {
        const space = this.board.find((space) => space.position == position)
        return this.board.indexOf(space)
    }
    
    shipAt(position) {
        const space = this.board.find((space) => space.position == position)

        if(space.ship === null) {
            return null
        } else {
            return space.ship
        }
    }

    placeShipHorizontally(length, position) {
        let space = this.board.find((space) => space.position == position)
        let index = this.getSpaceIndex(space.position)
        const ship = new Ship(length, position);

        if(this.checkEmptyHorizontal(length, position)) {
            for(let i = 0; i < length; i++) {
                space.ship = ship;
                index++;
                space = this.board[index]
            }
            this.ships += 1
            return ship;
        } 
        else return undefined;
    }

    placeShipVertically(length, position) {
        let space = this.board.find((space) => space.position == position)
        let index = this.getSpaceIndex(space.position)
        const ship = new Ship(length, position);

        if(this.checkEmptyVertical(length, position)) {
            for(let i = 0; i < length; i++) {
                space.ship = ship;
                index += 10;
                if(i + 1 === length) {
                    continue
                }
                space = this.board[index]
            }
            this.ships += 1
            return ship;
        } 
        else return undefined;
    }

    checkEmptyHorizontal(length, position) {
        let space = this.board.find((space) => space.position == position)
        let index = this.getSpaceIndex(space.position)
        const row = space.position.at(0)
        for(let i = 0; i < length; i++) {
            if(!space || space.ship !== null || row !== space.position.at(0)) {
                return false
            }
            index++;
            space = this.board[index]
        }
        return true
    }

    checkEmptyVertical(length, position) {
        let space = this.board.find((space) => space.position == position)
        let index = this.getSpaceIndex(space.position)
        const column = space.position.slice(1)
        const max = this.board.length

        for(let i = 0; i < length; i++) {
            if(!space || space.ship !== null || column !== space.position.slice(1)) {
                return false
            }
            index += 10
            if(i + 1 === length) {
                continue
            } else if(index >= max) {
                return false
            }
            space = this.board[index]
        }
        return true
    }

    receiveAttack(position) {
        const space = this.board.find((space) => space.position == position)
        if(space.shot) {
            // if the space has already been shot it should throw an error
            return "Already shot"
        } else {
            space.shot = true
            if(space.ship !== null) {
                space.ship.hit()
                if(space.ship.isSunk()) {
                    this.ships -= 1;
                }
                return 'hit'
            } else return 'miss'
            // hit should probably be true and miss false.
        }
    }

    randomizeBoard(shipsToPlace) {
        const shipLengths = [5, 4, 3, 3, 2];
        for(let i = 0; i < shipsToPlace; i++) {
            let placed = false;
            while(!placed) {
                const position = this.getBoard()[Math.floor(Math.random() * 100)].position;
                let ship;
                if(Math.random() < 0.5) {
                    ship = this.placeShipHorizontally(shipLengths[i], position);
                } else {
                    ship = this.placeShipVertically(shipLengths[i], position);
                }
                placed = ship !== undefined;
            }
        }
    }
}

class Space {
    constructor(position) {
        this.position = position;
        this.shot = false;
        this.ship = null;
    }
}

export { Gameboard }
