import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import sessionRoutes from "./routes/session";


const app = new Hono()

app.get("/", (c) => {
    return c.text("Hello Bun!")
})

app.onError((err, c) => {
    if (err instanceof HTTPException) {
        return c.json({
            error: err.message || "Request failed"
        }, err.status)
    }

    console.error("Unhandled server error", err)
    return c.json({
        error: "Internal server error"
    }, 500)
})

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const routes = app.route("/sessions", sessionRoutes)

export type AppType = typeof routes

export default { port: 3000, fetch: app.fetch, idleTimeout: 255 }
