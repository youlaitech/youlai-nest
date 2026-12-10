import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiSecurity, ApiTags } from "@nestjs/swagger";
import { Public } from "../../common/decorators/auth.decorator";
import { ResultDto } from "../../common/dto/result.dto";

/**
 * 系统健康检查接口
 */
@ApiTags("00.系统健康检查")
@Controller("health")
export class HealthController {
  @Public()
  @ApiSecurity({})
  @Get()
  @ApiOperation({ summary: "健康检查", description: "返回 ok，供限流测试与探针使用" })
  @ApiOkResponse({ type: ResultDto, description: "成功" })
  health() {
    return "ok";
  }
}
