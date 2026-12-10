import { Controller, Post, Get, Body, Query, Req } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiSecurity, ApiTags } from "@nestjs/swagger";

import { QrCodeAuthService } from "./qr-code-auth.service";
import { Public } from "../../common/decorators/auth.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { LoginResultDto } from "../dto/login-result.dto";
import { ResultDto } from "../../common/dto/result.dto";

/**
 * 扫码登录接口
 */
@ApiTags("01.认证中心")
@Controller("auth/qr-code")
export class QrCodeAuthController {
  constructor(private readonly qrCodeAuthService: QrCodeAuthService) {}

  @ApiOperation({ summary: "生成扫码登录票据" })
  @ApiOkResponse({ type: ResultDto, description: "成功" })
  @Public()
  @ApiSecurity({})
  @Post("generate")
  async generate(@Req() req: any) {
    const clientIp =
      (req.headers["x-forwarded-for"] ?? "").split(",")[0].trim() ||
      (req.headers["x-real-ip"] ?? "").trim() ||
      (req.ip ?? "unknown");
    return this.qrCodeAuthService.generate(clientIp);
  }

  @ApiOperation({ summary: "查询扫码状态" })
  @ApiOkResponse({ type: ResultDto, description: "成功" })
  @Public()
  @ApiSecurity({})
  @Get("status")
  async status(@Query("ticket") ticket: string) {
    return this.qrCodeAuthService.status(ticket);
  }

  @ApiOperation({ summary: "APP 标记已扫码" })
  @ApiOkResponse({ type: ResultDto, description: "成功" })
  @Post("scan")
  async scan(@Body("ticket") ticket: string, @CurrentUser("userId") userId: number) {
    return this.qrCodeAuthService.scan(ticket, userId);
  }

  @ApiOperation({ summary: "APP 确认登录" })
  @ApiOkResponse({ type: ResultDto, description: "成功" })
  @Post("confirm")
  async confirm(@Body("ticket") ticket: string, @CurrentUser("userId") userId: number) {
    return this.qrCodeAuthService.confirm(ticket, userId);
  }

  @ApiOperation({ summary: "APP 取消登录" })
  @ApiOkResponse({ type: ResultDto, description: "成功" })
  @Post("cancel")
  async cancel(@Body("ticket") ticket: string, @CurrentUser("userId") userId: number) {
    return this.qrCodeAuthService.cancel(ticket, userId);
  }

  @ApiOperation({ summary: "PC 端换取会话令牌" })
  @ApiOkResponse({ type: LoginResultDto })
  @Public()
  @ApiSecurity({})
  @Post("login")
  async login(@Body("ticket") ticket: string) {
    return this.qrCodeAuthService.login(ticket);
  }
}
