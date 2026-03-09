const {App, Window} = require("skia-canvas")
const PongRacket = require("./PongRacket");
const PongBall = require("./PongBall");

App["fps"] = 30

module.exports = class PongGame {
    constructor(ai1, ai2, autoRestart = true, train = false) {
        this._startGameLoop()

        this.window = new Window(600, 400, {resizable: false})
        this.window.title = "Pong Game"

        this.leftRacket = new PongRacket("left")
        this.rightRacket = new PongRacket("right")
        this.ball = new PongBall()

        this.window.once("draw", this.drawInit.bind(this))
        this.window.on("draw", this.draw.bind(this))
        this.window.on("keydown", this.keyDown.bind(this))
        this.window.on("keyup", this.keyUp.bind(this))

        this.running = true
        this.winner = 0
        this.isTraining = false
        this.autoRestart = autoRestart
        this.player1Victorys = 0
        this.player2Victorys = 0

        this.train = train
        this.ai1 = ai1
        this.ai1enabled = ai1 != null
        this.ai2 = ai2
        this.ai2enabled = ai2 != null
    }

    _startGameLoop() {
        console.log("startGameLoop called")
        this._gameLoop = setInterval(async () => {
            console.log("Game Loop")
            if (this.isTraining || !this.running) return

            const ballResult = this.ball.move(this.leftRacket, this.rightRacket)
            this.winner = ballResult

            if (ballResult > 0) {
                this.running = false
                if (this.train) {
                    this.isTraining = true
                    await this._doTraining(ballResult)
                    this.isTraining = false
                }
                if (this.autoRestart) this._restart()
                return
            }

            if (this.ai1enabled) this.leftRacket.setVerticalVelocity(this.ai1.action(this, 1, this.train))
            if (this.ai2enabled) this.rightRacket.setVerticalVelocity(this.ai2.action(this, -1, this.train))
            this.leftRacket.move()
            this.rightRacket.move()
        }, 1000 / 30)
    }

    async _doTraining(ballResult) {
        console.log("Training...")
        if (ballResult === 1) {
            this.player1Victorys += 1
            await this.ai1.train(1, 0.99)
            await this.ai2.train(-1, 0.99)
        } else {
            this.player2Victorys += 1
            await this.ai1.train(-1, 0.99)
            await this.ai2.train(1, 0.99)
        }
        console.log("Training done!")
    }

    _restart() {
        this.running = true
        this.ball = new PongBall()
        this.leftRacket = new PongRacket("left")
        this.rightRacket = new PongRacket("right")
        this.winner = 0
        this.window.title = "Pong Game - " + this.player1Victorys + " | " + this.player2Victorys
    }

    /**
     * @param player 1 for player 1; -1 for player 2
     * @return The input states for a NN as an array
     */
    generateInputArray(player) {
        let inputArray = []

        inputArray.push(player)

        inputArray.push(this.leftRacket.x)
        inputArray.push(this.leftRacket.y)
        inputArray.push(this.leftRacket.x + this.leftRacket.width)
        inputArray.push(this.leftRacket.y)
        inputArray.push(this.leftRacket.x)
        inputArray.push(this.leftRacket.y + this.leftRacket.height)
        inputArray.push(this.leftRacket.x + this.leftRacket.width)
        inputArray.push(this.leftRacket.y + this.leftRacket.height)
        inputArray.push(this.leftRacket.speedY)

        inputArray.push(this.rightRacket.x)
        inputArray.push(this.rightRacket.y)
        inputArray.push(this.rightRacket.x + this.rightRacket.width)
        inputArray.push(this.rightRacket.y)
        inputArray.push(this.rightRacket.x)
        inputArray.push(this.rightRacket.y + this.rightRacket.height)
        inputArray.push(this.rightRacket.x + this.rightRacket.width)
        inputArray.push(this.rightRacket.y + this.rightRacket.height)
        inputArray.push(this.rightRacket.speedY)

        inputArray.push(this.ball.x)
        inputArray.push(this.ball.y)
        inputArray.push(this.ball.speedX)
        inputArray.push(this.ball.speedY)

        return inputArray
    }

    drawInit(e) {
        const canvas = e.target.canvas
        canvas.width = 150
        canvas.height = 100
    }

    draw(e) {
        let ctx = e.target.canvas.getContext("2d")
        this.leftRacket.show(ctx)
        this.rightRacket.show(ctx)
        this.ball.show(ctx)
    }

    keyDown(e) {
        const key = e.key
        if (!this.ai1enabled && key === "w") this.leftRacket.setVerticalVelocity(-1)
        if (!this.ai1enabled && key === "s") this.leftRacket.setVerticalVelocity(1)
        if (!this.ai2enabled && key === "ArrowUp") this.rightRacket.setVerticalVelocity(-1)
        if (!this.ai2enabled && key === "ArrowDown") this.rightRacket.setVerticalVelocity(1)
    }

    keyUp(e) {
        const key = e.key
        if (!this.ai1enabled && key === "w" || key === "s") this.leftRacket.setVerticalVelocity(0)
        if (!this.ai2enabled && key === "ArrowUp" || key === "ArrowDown") this.rightRacket.setVerticalVelocity(0)
    }
}
