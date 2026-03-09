module.exports = class PongRacket {
    constructor(position) {
        if (position === "left")
            this.x = 5
        else if (position === "right")
            this.x = 143
        this.y = 40

        this.width = 2
        this.height = 15

        this.speedY = 0
    }

    move() {
        this.y += this.speedY * 2
        if (this.y < 0) this.y = 0
        if (this.y > 85) this.y = 85
    }

    show(ctx) {
        ctx.fillRect(this.x, this.y, this.width, this.height)
    }

    setVerticalVelocity(speedY) {
        this.speedY = speedY
    }
}