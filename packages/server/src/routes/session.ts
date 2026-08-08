import { zValidator } from "@hono/zod-validator"
import { db } from "@karmagent/database/client"
import { MessageStatus, Mode, Role } from "@karmagent/database/enums"
import { findSupportedChatModel } from "@karmagent/shared"
import { logger } from "@sentry/bun"
import { Hono } from "hono"
import z from "zod"


const createSessionSchema = z.object({
    title: z.string(),
    cwd: z.string().optional(),
    initialMessage: z.object({
        role: z.enum(Role),
        mode: z.enum(Mode),
        content: z.string(),
        model: z.string().refine((id) => !!findSupportedChatModel(id), "Unsupported model")
    }).optional()
})

const createSessionValidator = zValidator(
    "json", createSessionSchema, (res, c) => {
        if (!res.success) {
            logger.warn("Session creation validation failed", {
                path: c.req.path,
                issues: res.error.issues.length
            })

            return c.json({ error: "Invalid request body" }, 400)
        }
    }
)

const app = new Hono()
    .get("/", async (c) => {
        const sessions = await db.session.findMany({
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                title: true,
                createdAt: true
            }
        })

        logger.info("Listed sessions", {
            count: sessions.length
        })

        return c.json(sessions)
    })
    .get("/:id", async (c) => {
        const id = c.req.param("id")

        const session = await db.session.findUnique({
            where: { id },
            include: {
                messages: {
                    orderBy: { createdAt: "asc" }
                }
            }
        })

        if (!session) {
            logger.warn("Session not found", {
                sessionId: id,
                userId: "Mock-user-3123123"
            })

            return c.json({
                error: "Session not found"
            }, 404)
        }

        return c.json(session)
    })
    .post("/", createSessionValidator, async (c) => {
        const { initialMessage, ...data } = c.req.valid("json")

        const session = await db.session.create({
            data: {
                ...data,
                userId: "Mock-User124",
                ...(initialMessage && {
                    messages: {
                        create: {
                            ...initialMessage,
                            status: MessageStatus.COMPLETE
                        }
                    }
                })
            },
            include: {
                messages: true
            }
        })

        logger.info("Created session", {
            sessionId: session.id,
            title: session.title
        })

        return c.json(session, 201)
    })

export default app