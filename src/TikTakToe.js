module.exports = class TikTakToe {
    constructor() {
        // 1: Player 1
        //-1: Player 2
        this.field = [
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0],
        ]
        this.running = true
        this.player = 1
        this.victory = false
    }

    /**
     *
     * @param x The x coordinate in the ttt-field
     * @param y The y coordinate in the ttt-field
     * @returns {boolean} If the action was valid
     */
    play(x, y) {
        if (this.field[y][x] !== 0) return false
        this.field[y][x] = this.player
        const victory = this.checkWin()
        if (!victory) this.player *= -1
        else {
            this.running = false
            this.victory = true
        }
        if (this.gameFull()) this.running = false
        return true
    }

    gameFull() {
        let full = true
        for (let i = 0; i < 3; i ++) {
            for (let j = 0; j < 3; j ++) {
                if (this.field[i][j] === 0) full = false
            }
        }
        return full
    }

    checkWin() {
        for (let i = 0; i < 3; i++) {
            if (
                this.field[i][0] === this.player
                && this.field[i][1] === this.player
                && this.field[i][2] === this.player
            ) return true
            else if (
                this.field[0][i] === this.player
                && this.field[1][i] === this.player
                && this.field[2][i] === this.player
            ) return true
        }
        if (
            this.field[0][0] === this.player
            && this.field[1][1] === this.player
            && this.field[2][2] === this.player
        ) return true
        else if (
            this.field[0][2] === this.player
            && this.field[1][1] === this.player
            && this.field[2][0] === this.player
        ) return true
        return false
    }

    print() {
        let out = "GameField\n"
        for (let i = 0; i < this.field.length; i++) {
            for (let j = 0; j < this.field[i].length; j++) {
                if (this.field[i][j] === 0) out += "."
                else if (this.field[i][j] === 1) out += "X"
                else if (this.field[i][j] === -1) out += "O"
            }
            out += "\n"
        }
        console.log(out)
    }

    inputVector() {
        const res = [this.player]
        res.push(...this.field[0])
        res.push(...this.field[1])
        res.push(...this.field[2])
        return res
    }
}