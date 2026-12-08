import "reflect-metadata";
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpException,
  Module,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
} from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import {
  FastifyAdapter,
  type NestFastifyApplication,
} from "@nestjs/platform-fastify";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import cookie from "@fastify/cookie";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import type { FastifyReply, FastifyRequest } from "fastify";
import { catalog, orderInput, statusSchema } from "@printcraft/shared";
import { z } from "zod";
import config from "./config";
import { advanceOrder, createOrder, listOrders, ready } from "./orders";
import { issueSession, validSession, verifyPassword } from "./session";

function parse<S extends z.ZodTypeAny>(schema: S, value: unknown): z.output<S> {
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw new HttpException(parsed.error.flatten(), 400);
  return parsed.data;
}
function requireStaff(request: FastifyRequest) {
  if (!validSession(request.cookies.printcraft_demo_staff ?? "")) {
    throw new HttpException("Staff sign-in required.", 401);
  }
}
function requireOrigin(request: FastifyRequest) {
  if (request.headers.origin !== config.MIGRATION_WEB_ORIGIN) {
    throw new HttpException("Invalid request origin.", 403);
  }
}
const options = {
  path: "/api",
  httpOnly: true,
  sameSite: "strict",
  maxAge: 3600,
} as const;

@Controller()
class ApiController {
  @Get("health")
  health() {
    return { status: "ok", mode: "demo" };
  }

  @Get("ready")
  async readiness() {
    try {
      return { status: "ready", repository: await ready() };
    } catch {
      throw new HttpException("Database unavailable.", 503);
    }
  }

  @Get("catalog")
  catalog() {
    return catalog;
  }

  @Post("staff/session")
  @HttpCode(200)
  login(
    @Body() value: unknown,
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) response: FastifyReply,
  ) {
    requireOrigin(request);
    const body = parse(
      z.object({ password: z.string().max(256) }).strict(),
      value,
    );
    if (!verifyPassword(body.password))
      throw new HttpException("Invalid password.", 401);
    response.setCookie("printcraft_demo_staff", issueSession(), options);
    return { authenticated: true };
  }

  @Post("orders")
  async order(@Body() value: unknown, @Req() request: FastifyRequest) {
    requireOrigin(request);
    const data = parse(orderInput, value);
    const key = parse(z.string().uuid(), request.headers["idempotency-key"]);
    try {
      const order = await createOrder(data, key);
      if (!order)
        throw new HttpException(
          "This request key belongs to another order.",
          409,
        );
      return order;
    } catch (error) {
      if (error instanceof RangeError)
        throw new HttpException(error.message, 422);
      throw error;
    }
  }

  @Get("staff/orders")
  async orders(@Req() request: FastifyRequest, @Query("limit") limit?: string) {
    requireStaff(request);
    return listOrders(
      parse(z.coerce.number().int().min(1).max(100).default(25), limit),
    );
  }

  @Patch("staff/orders/:id")
  async transition(
    @Req() request: FastifyRequest,
    @Param("id") rawId: string,
    @Body() value: unknown,
  ) {
    requireOrigin(request);
    requireStaff(request);
    const id = parse(z.string().uuid(), rawId);
    const { status } = parse(
      z.object({ status: statusSchema }).strict(),
      value,
    );
    const order = await advanceOrder(id, status);
    if (!order)
      throw new HttpException(
        "Order unavailable or transition not allowed.",
        409,
      );
    return order;
  }
}

@Module({ controllers: [ApiController] })
class ApiModule {}

async function start() {
  const app = await NestFactory.create<NestFastifyApplication>(
    ApiModule,
    new FastifyAdapter({ bodyLimit: 32_768, logger: true }),
  );
  app.setGlobalPrefix("api");
  await app.register(cookie);
  await app.register(helmet, { contentSecurityPolicy: false });
  await app.register(rateLimit, {
    global: true,
    max: 80,
    timeWindow: "1 minute",
  });
  app.enableCors({ origin: config.MIGRATION_WEB_ORIGIN, credentials: true });
  const swagger = new DocumentBuilder()
    .setTitle("PrintCraft isolated demo API")
    .setVersion("0.1")
    .addCookieAuth("printcraft_demo_staff")
    .build();
  SwaggerModule.setup("api/docs", app, () =>
    SwaggerModule.createDocument(app, swagger),
  );
  app.enableShutdownHooks();
  await app.listen(config.MIGRATION_PORT, config.MIGRATION_HOST);
}
void start();
