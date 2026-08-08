import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import sessionRoutes from "./routes/session";
import { sentry, logger, metrics } from "@sentry/hono/bun";


const app = new Hono()

app.use(
    sentry(app, {
        dsn: "https://c0cded90578703cb998837abaff59f1b@o4511869545086976.ingest.us.sentry.io/4511874228027392",
        tracesSampleRate: 1.0,
        enableLogs: true,
    }),
)

app.get("/debug-sentry", () => {
    logger.info('User triggered test error', {
        action: 'test_error_endpoint',
    })

    metrics.count('test_counter', 1);
    throw new Error("My first Sentry error!");
});

app.get("/", (c) => {
    return c.text("Hello Bun!")
})

app.onError((err, c) => {
    if (err instanceof HTTPException) {
        logger.warn("Handled HTTP error", {
            status: err.status,
            message: err.message || "Request failed",
            path: c.req.path,
            method: c.req.method
        })

        return c.json({
            error: err.message || "Request failed"
        }, err.status)
    }

    logger.error("Unhandled server error", {
        message: err instanceof Error ? err.message : "Unknown error",
        path: c.req.path,
        method: c.req.method
    })

    return c.json({
        error: "Internal server error"
    }, 500)
})

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const routes = app.route("/sessions", sessionRoutes)

export type AppType = typeof routes

export default { port: 3000, fetch: app.fetch, idleTimeout: 255 }
