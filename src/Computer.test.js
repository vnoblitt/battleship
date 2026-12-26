import { Computer } from './Computer.js'

test('Computer.hits is an array', () => {
    const computer = new Computer();
    expect(computer.hits).toEqual([]);
});

test('Move Up subtracts 10 from the hit', () => {
    const computer = new Computer();
    expect(computer.moveUp(32)).toEqual(22);
});

test('Move Down adds 10 to the hit', () => {
    const computer = new Computer();
    expect(computer.moveDown(32)).toEqual(42);
});

test('Move Left subtracts 1 from the hit', () => {
    const computer = new Computer();
    expect(computer.moveLeft(32)).toEqual(31);
});

test('Move Right adds 1 to the hit', () => {
    const computer = new Computer();
    expect(computer.moveRight(32)).toEqual(33);
});

test('Out of bounds returns undefined', () => {
    const computer = new Computer();
    expect(computer.moveUp(0)).toEqual(undefined);
});
