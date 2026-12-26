import { Gameboard } from './Gameboard'

test('Gameboard is an array', () => {
    const gameboard = new Gameboard();
    expect(Array.isArray(gameboard.getBoard())).toBe(true);
});

test('Gameboard is an array of length 100', () => {
    const gameboard = new Gameboard();
    expect(gameboard.getBoard().length).toBe(100);
});

test('The first space is A1', () => {
    const gameboard = new Gameboard();
    expect(gameboard.getBoard()[0].position).toBe('A1');
});

test('The eleventh space is B1', () => {
    const gameboard = new Gameboard();
    expect(gameboard.getBoard()[10].position).toBe('B1');
});

test('A1 is the first space', () => {
    const gameboard = new Gameboard();
    expect(gameboard.getSpaceIndex('A1')).toBe(0);
});

test('J10 is the last space', () => {
    const gameboard = new Gameboard();
    expect(gameboard.getSpaceIndex('J10')).toBe(gameboard.getBoard().length-1);
});
/*
test('placeShip works as intended', () => {
    const gameboard = new Gameboard();
    expect(gameboard.placeShip(2, 'vert', 'A1')).toBe('A1')
});
*/
test('Ships check if they have horizontal room before placing', () => {
    const gameboard = new Gameboard();
    const index = gameboard.getSpaceIndex('A4')
    gameboard.board[index+1].ship = true
    expect(gameboard.checkEmptyHorizontal(7, 'A4')).toBe(false);
});

test('Ships check if they have vertical room before placing', () => {
    const gameboard = new Gameboard();
    expect(gameboard.checkEmptyVertical(8, 'C10')).toBe(true);
});

test('Ship placement works horizontally', () => {
    const gameboard = new Gameboard();
    const twoHitBoat = gameboard.placeShipHorizontally(2, 'A1');
    twoHitBoat.hit()
    expect(gameboard.getBoard()[1].ship.hits).toBe(1)
})

test('If there are multiple ships remaining allSunk returns false', () => {
    const gameboard = new Gameboard();
    const twoHitBoat = gameboard.placeShipHorizontally(2, 'A1');
    expect(gameboard.allSunk()).toBe(false)
})