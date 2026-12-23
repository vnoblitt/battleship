class Ship {
    constructor(length, head, hits=0, sunk=false) {
        this.length = length;
        this.head = head;
        this.hits = hits;
        this.sunk = sunk;
    }

    hit() {
        this.hits += 1
    }

    isSunk() {
        return this.hits >= this.length
    }
}

export { Ship }