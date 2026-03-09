module.exports = class PongBall {
    constructor() {
        this.x = 75
        this.y = 40
        this.speedX = 2
        this.speedY = 0.125
    }

    move(leftRacket, rightRacket) {
        if (this.x < 1) return 2
        if (this.x > 149) return 1

        if (leftRacket.x <= this.x && this.x <= leftRacket.x + leftRacket.width + 1 &&
            leftRacket.y <= this.y && this.y <= leftRacket.y + leftRacket.height) {
            if (this.speedX < 0) this.speedX *= -1

            this.speedY = Math.max(Math.min(this.speedY + leftRacket.speedY, 0.825), -0.825)
            if (Math.abs(this.y - leftRacket.y) <= 2) this.speedY -= 0.5
            if (Math.abs(this.y - leftRacket.y - leftRacket.height) <= 2) this.speedY += 0.5
        }

        if (rightRacket.x - 1 <= this.x && this.x <= rightRacket.x + rightRacket.width &&
            rightRacket.y <= this.y && this.y <= rightRacket.y + rightRacket.height) {
            if (this.speedX > 0) this.speedX *= -1

            this.speedY = Math.max(Math.min(this.speedY + rightRacket.speedY, 0.825), -0.825)
            if (Math.abs(this.y - rightRacket.y) <= 2) this.speedY -= 0.5
            if (Math.abs(this.y - rightRacket.y - rightRacket.height) <= 2) this.speedY += 0.5
        }

        if (this.y < 0 && this.speedY < 0) this.speedY *= -1
        if (this.y > 100 && this.speedY > 0) this.speedY *= -1

        this.x += this.speedX
        this.y += this.speedY

        return 0
    }

    show(ctx) {
        ctx.beginPath()
        ctx.arc(this.x, this.y, 1, 0, 2 * Math.PI)
        ctx.stroke()
        ctx.fill()
    }
}