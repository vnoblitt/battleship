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
    }

    getBoard() {
        return this.board
    }

    getSpaceIndex(position) {
        const space = this.board.find((space) => space.position == position)
        return this.board.indexOf(space)
    }
    
    placeShip(length, space) {
        
    }
}

class Space {
    constructor(position) {
        this.position = position;
        this.hit = false;
    }
}

export { Gameboard }
