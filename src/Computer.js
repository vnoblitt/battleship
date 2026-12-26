function shuffleArray(array) {
    // Fisher Yates shuffle to pick a random direction for the cpu
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

/* I did not make logic for if a the computer hits a ship that's part of another ship it doesn't know about,
    Imagine an L shape made of two 3 length boats. If it starts at the bottom of the L and goes up it will 
    hit 4 squares and see that it has sunk the ship, forgetting the coordinates even if it has already killed 
    the 4 piece boat. There are several edge cases like this that I don't think are worth fixing.
*/

class Computer {
    constructor() {
        this.movesMade = [];
        this.hits = [];
        this.anchor = undefined;
        this.killing = false;
        this.direction = undefined;
    }

    hasAnchor() {
        return this.anchor !== undefined
    }

    hasDirection() {
        return this.direction !== undefined
    }

    chooseDirection(hit) {
        if(this.killing) {
            const options = this.adjacentMoves(hit)
            const directions = shuffleArray(Object.keys(options))
            if(directions.length > 0) {
                this.direction = directions[0]
                return options[this.direction]
            }
            this.hits.pop()
            if(this.hits.length === 0) {
                this.killing = false
            }
            return this.chooseDirection(this.hits.at(-1))
        }
        return this.randomMove()
    }

    fire() {
        switch(this.direction) {
            case 'up':
                return this.moveUp(this.hits.at(-1))
            case 'down':
                return this.moveDown(this.hits.at(-1))
            case 'left':
                return this.moveLeft(this.hits.at(-1))
            case 'right':
                return this.moveRight(this.hits.at(-1))
            default:
                return this.randomMove()
        }
    }

    nextMove() {
        let move
        if(!this.killing) {
            move = this.randomMove()
        } else if(this.hasDirection()) {
            move = this.fire()
            if(move === undefined) {
                this.direction = undefined
                move = this.chooseDirection(this.anchor)
            }
        } else {
            move = this.chooseDirection(this.anchor)
        }
        return move
    }

    moveUp(hit) {
        if(hit - 10 < 0) {
            return undefined
        } else if(this.movesMade.includes(hit - 10)) {
            return undefined
        } else {
            return hit - 10
        }
    }

    moveDown(hit) {
        if(hit + 10 >= 100) {
            return undefined
        } else if(this.movesMade.includes(hit + 10)) {
            return undefined
        } else {
            return hit + 10
        }
    }

    moveLeft(hit) {
        if(hit % 10 === 0) {
            return undefined
        } else if(this.movesMade.includes(hit - 1)) {
            return undefined
        } else {
            return hit - 1
        }
    }

    moveRight(hit) {
        if(hit % 10 === 9) {
            return undefined
        } else if(this.movesMade.includes(hit + 1)) {
            return undefined
        } else {
            return hit + 1
        }
    }

    randomMove() {
        let rand;
        do {
            rand = Math.floor(Math.random() * 100)
        } while(this.movesMade.includes(rand)) 
        return rand
    }

    adjacentMoves(hit) {
        const col = hit % 10
        let moves = {
            'up' : hit-10,
            'down': hit+10 }
        if(col > 0) {
            moves.left = hit - 1
        }
        if(col < 9) {
            moves.right = hit + 1
        }

        for(const direction in moves) {
            const move = moves[direction]
            if(move < 0 || move >= 100 || this.movesMade.includes(move)) {
                delete moves[direction]
            }
        }

        return moves
    }
 
    recordResult(move, wasHit, sankShip) {
        this.movesMade.push(move)
        if(!wasHit) {
            this.direction = undefined
            return 
        }
        if(sankShip) {
            this.direction = undefined
            this.anchor = undefined
            this.hits = []
            this.killing = false
        } else {
            if(this.hits.length === 0) {
                this.anchor = move
            }
            this.hits.push(move)
            this.killing = true
        }
    }
}

export { Computer, shuffleArray }