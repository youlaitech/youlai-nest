import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { NestFactory, Reflector } from "@nestjs/core";
import { WsAdapter } from "@nestjs/platform-ws";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { apishow, type OpenApiDocument } from "@apishow/apishow";
import { AppModule } from "./app.module";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { ValidationPipe, HttpStatus } from "@nestjs/common";
import { ResponseInterceptor } from "./common/interceptors/response.interceptor";
import { ConfigService } from "@nestjs/config";
import type { ValidationError } from "class-validator";
import { BusinessException } from "./common/exceptions/business.exception";
import { ErrorCode } from "./common/enums/error-code.enum";
import { Logger } from "@nestjs/common";

async function bootstrap() {
  const logger = new Logger("Bootstrap");
  if (typeof (BigInt.prototype as any).toJSON !== "function") {
    (BigInt.prototype as any).toJSON = function () {
      return this.toString();
    };
  }

  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const configService = app.get(ConfigService);

  // 使用原生 WebSocket 适配器
  app.useWebSocketAdapter(new WsAdapter(app));

  // 全局前缀
  app.setGlobalPrefix("/api/v1");

  // 跨域设置：来源由 CORS_ALLOWED_ORIGINS 控制（逗号分隔），未配置时仅放行本地开发前端
  const allowedOrigins = (configService.get<string>("CORS_ALLOWED_ORIGINS") || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  app.enableCors({
    origin:
      allowedOrigins.length > 0
        ? allowedOrigins
        : ["http://localhost:5173", "http://127.0.0.1:5173"],
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
    credentials: true,
  });

  // 全局拦截器
  // 传入 ConfigService 以支持日期格式化配置
  app.useGlobalInterceptors(new ResponseInterceptor(app.get(Reflector), configService));

  // 全局验证管道
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      whitelist: true,
      forbidNonWhitelisted: false,
      exceptionFactory: (errors: ValidationError[]) => {
        const collect = (es: ValidationError[]): string[] => {
          const out: string[] = [];
          for (const e of es) {
            if (e.constraints) {
              out.push(...Object.values(e.constraints));
            }
            if (e.children && e.children.length > 0) {
              out.push(...collect(e.children));
            }
          }
          return out;
        };

        const messages = collect(errors)
          .map((m) => String(m).trim())
          .filter(Boolean);
        const msg = messages[0] || ErrorCode.USER_REQUEST_PARAMETER_ERROR.msg;
        return new BusinessException({
          code: ErrorCode.USER_REQUEST_PARAMETER_ERROR.code,
          msg,
          httpStatus: HttpStatus.BAD_REQUEST,
        });
      },
    })
  );

  // Swagger 配置
  const config = new DocumentBuilder()
    .setTitle("youlai-nest 接口文档")
    .setDescription(`youlai 全家桶（Node/Nest 11）权限管理后台接口文档`)
    .setVersion("2.4.0")
    .addBearerAuth()
    .addSecurityRequirements("bearer")
    .build();
  const document = SwaggerModule.createDocument(app, config);
  // 使用 alpha 排序
  SwaggerModule.setup("api-docs", app, document, {
    swaggerOptions: {
      tagsSorter: "alpha",
    },
  });

  // 文档入口 /doc.html：返回界面 index.html；静态资源由 apishow 中间件在 /apishow/ 下提供
  const expressApp = app.getHttpAdapter().getInstance();
  const apishowRoot = resolve(dirname(require.resolve("@apishow/apishow")), "..");
  const docsHtml = readFileSync(join(apishowRoot, "ui", "index.html"), "utf8");
  expressApp.get("/doc.html", (_req, res) => {
    res.setHeader("Cache-Control", "no-cache");
    res.type("html").send(docsHtml);
  });
  expressApp.use(apishow({ document: document as unknown as OpenApiDocument }));

  // 端口通过环境变量 SERVER_PORT 配置（默认 8000）
  const portRaw = configService.get("APP_PORT") ?? configService.get("SERVER_PORT") ?? 8000;
  const port = Number(portRaw) || 8000;
  await app.listen(port);
  logger.log(`应用已启动: http://localhost:${port}`);
  logger.log(`接口文档: http://localhost:${port}/doc.html`);
  logger.log(`Swagger UI: http://localhost:${port}/api-docs`);
}

void bootstrap();
